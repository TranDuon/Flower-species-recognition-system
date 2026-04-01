# Báo cáo Ngày 2 — Dựng Flask Backend Skeleton

**Ngày thực hiện**: 11/03/2026  
**Mục tiêu**: Dựng Flask skeleton + 3 endpoint trả mock JSON (chưa cần model thật).  
**Trạng thái**: Hoàn thành ✓

---

## 1. Mục tiêu ngày 2

Xây dựng tầng **Flask Backend API** hoạt động đúng cấu trúc, có khả năng nhận request từ bất kỳ client nào và trả về JSON theo schema đã thiết kế từ ngày 1. Ở giai đoạn này, endpoint `/predict` trả dữ liệu **mock cứng** — chưa gọi model AI thật — nhằm xác nhận luồng HTTP hoạt động đúng trước khi tích hợp model.

---

## 2. Cấu trúc thư mục đã xây dựng

```
backend/
├── app.py                          → Khởi tạo Flask app, bật CORS, đăng ký Blueprint
├── api/
│   ├── __init__.py                 → Khai báo Blueprint "api"
│   └── routes.py                   → Định nghĩa 3 endpoint REST
├── config/
│   └── models_registry.json        → Danh sách model mock (cnn_v1, resnet18_v1)
└── requirements.txt                → Danh sách thư viện Python
```

---

## 3. Chi tiết từng file

### `app.py`

```python
from flask import Flask
from flask_cors import CORS
from api import api_blueprint

app = Flask(__name__)
CORS(app)

app.register_blueprint(api_blueprint, url_prefix="/api")

if __name__ == "__main__":
    app.run(debug=True, port=5000)
```

**Giải thích**:
- `Flask(__name__)` — khởi tạo ứng dụng Flask.
- `CORS(app)` — cho phép Frontend React (`localhost:5173`) gọi sang Backend (`localhost:5000`) mà không bị trình duyệt chặn do Same-Origin Policy.
- `register_blueprint(..., url_prefix="/api")` — toàn bộ route trong Blueprint sẽ có prefix `/api`, ví dụ `/api/health`, `/api/predict`.

---

### `api/__init__.py`

```python
from flask import Blueprint

api_blueprint = Blueprint("api", __name__)

from api import routes
```

**Giải thích**:  
Khai báo Blueprint `"api"`. Import `routes` ở cuối để tránh circular import — khi `routes.py` import `api_blueprint` từ `__init__.py`, Blueprint phải được tạo trước.

---

### `api/routes.py`

```python
import json
import os
import time
from flask import request, jsonify
from api import api_blueprint

REGISTRY_PATH = os.path.join(os.path.dirname(__file__), "..", "config", "models_registry.json")


@api_blueprint.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@api_blueprint.route("/models", methods=["GET"])
def get_models():
    with open(REGISTRY_PATH, encoding="utf-8") as f:
        data = json.load(f)
    return jsonify(data)


@api_blueprint.route("/predict", methods=["POST"])
def predict():
    if "file" not in request.files:
        return jsonify({"error": {"code": "MISSING_FILE", "message": "No file provided."}}), 400

    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": {"code": "EMPTY_FILE", "message": "File name is empty."}}), 400

    model_name = request.form.get("model_name", "resnet18_v1")
    top_k      = int(request.form.get("top_k", 3))

    # MOCK response — chưa có model thật
    start = time.time()
    time.sleep(0.04)
    latency = round((time.time() - start) * 1000)

    mock_predictions = [
        {"label": "daisy",     "prob": 0.72},
        {"label": "dandelion", "prob": 0.18},
        {"label": "sunflower", "prob": 0.06},
        {"label": "rose",      "prob": 0.03},
        {"label": "tulip",     "prob": 0.01},
    ]

    return jsonify({
        "model": {"name": model_name, "version": "1.0.0"},
        "predictions": mock_predictions[:top_k],
        "meta": {"latency_ms": latency, "top_k": top_k, "image_size": [224, 224]},
    })
```

---

### `config/models_registry.json`

```json
{
  "models": [
    { "name": "cnn_v1",      "version": "1.0.0", "framework": "pytorch" },
    { "name": "resnet18_v1", "version": "1.0.0", "framework": "pytorch" }
  ],
  "default": "resnet18_v1"
}
```

**Giải thích**:  
File cấu hình JSON khai báo danh sách model khả dụng. Endpoint `GET /api/models` đọc file này và trả về cho Frontend — Frontend không cần hardcode tên model, tự động cập nhật khi file thay đổi.

---

## 4. Ba endpoint REST API

### `GET /api/health`
- **Mục đích**: Kiểm tra server đang hoạt động.
- **Response 200**:
```json
{ "status": "ok" }
```

---

### `GET /api/models`
- **Mục đích**: Trả danh sách model cho Frontend dropdown.
- **Response 200**:
```json
{
  "models": [
    { "name": "cnn_v1",      "version": "1.0.0", "framework": "pytorch" },
    { "name": "resnet18_v1", "version": "1.0.0", "framework": "pytorch" }
  ],
  "default": "resnet18_v1"
}
```

---

### `POST /api/predict`
- **Mục đích**: Nhận ảnh + tham số, trả kết quả dự đoán top-k.
- **Request** (`multipart/form-data`):
  - `file` — file ảnh
  - `model_name` (optional) — mặc định `resnet18_v1`
  - `top_k` (optional) — mặc định `3`
- **Response 200**:
```json
{
  "model": { "name": "resnet18_v1", "version": "1.0.0" },
  "predictions": [
    { "label": "daisy",     "prob": 0.72 },
    { "label": "dandelion", "prob": 0.18 },
    { "label": "sunflower", "prob": 0.06 }
  ],
  "meta": { "latency_ms": 41, "top_k": 3, "image_size": [224, 224] }
}
```
- **Response lỗi 400**:
```json
{ "error": { "code": "MISSING_FILE", "message": "No file provided." } }
```

---

## 5. Cách chạy

```powershell
# Từ folder backend/
cd "c:\project 2026\Deep-Learning\backend"
venv\Scripts\activate
python app.py
```

Server khởi động tại `http://localhost:5000`.

---

## 6. Kết quả kiểm tra

| Endpoint | Phương thức | Kết quả | Trạng thái |
|---|---|---|---|
| `/api/health` | GET | `{ "status": "ok" }` | ✓ |
| `/api/models` | GET | JSON 2 model | ✓ |
| `/api/predict` | POST (có file) | JSON mock top-k | ✓ |
| `/api/predict` | POST (không có file) | Lỗi 400 `MISSING_FILE` | ✓ |

---

## 7. Mô tả kiến trúc (dùng cho báo cáo)

Hệ thống backend được xây dựng trên nền tảng **Flask** — một micro web framework của Python. Toàn bộ logic API được tổ chức theo mô hình **Blueprint**, giúp tách biệt định nghĩa route khỏi điểm khởi động ứng dụng, đảm bảo khả năng mở rộng khi thêm module mới trong các giai đoạn tiếp theo.

Để cho phép Frontend React (chạy tại `localhost:5173`) giao tiếp với Backend Flask (chạy tại `localhost:5000`) mà không bị trình duyệt chặn do cơ chế **Same-Origin Policy**, hệ thống sử dụng thư viện **Flask-CORS** để bật Cross-Origin Resource Sharing ở tầng ứng dụng.

Backend cung cấp 3 endpoint theo chuẩn **REST**. Mọi response từ endpoint `/predict` đều tuân theo một schema JSON thống nhất — bất kể model nào được gọi — đảm bảo Frontend không cần thay đổi khi hệ thống tích hợp thêm model mới ở các giai đoạn sau.

Ở giai đoạn ngày 2, endpoint `/predict` trả về dữ liệu **mock cứng** nhằm xác nhận luồng HTTP end-to-end hoạt động đúng trước khi tích hợp model AI thật.

---

## 8. Tổng kết những gì đã làm được

### Đã xây dựng được

Một **Flask server chạy được hoàn chỉnh** tại `localhost:5000` với 4 file:

| File | Làm gì |
|---|---|
| `app.py` | Khởi động server, bật CORS, lắp Blueprint vào app |
| `api/__init__.py` | Khai báo Blueprint "api" |
| `api/routes.py` | Định nghĩa 3 endpoint xử lý request |
| `config/models_registry.json` | Danh sách model mock |

### 3 endpoint hoạt động được

```
GET  /api/health   → { "status": "ok" }
GET  /api/models   → danh sách cnn_v1, resnet18_v1
POST /api/predict  → JSON mock top-k đúng schema
```

### Kỹ thuật đã áp dụng

- **Blueprint** — tách route ra khỏi app, dễ mở rộng. `routes.py` không biết Flask app là gì, chỉ biết nhận request và trả response, đúng nguyên tắc Single Responsibility.
- **CORS** — cho phép Frontend (`localhost:5173`) gọi sang Backend (`localhost:5000`) khác port mà không bị trình duyệt chặn.
- **Validate đầu vào** — kiểm tra có file không, file có rỗng không trước khi xử lý.
- **Schema JSON chuẩn hoá** — mọi response đều cùng 1 cấu trúc `model / predictions / meta`, Frontend không cần thay đổi khi tích hợp model thật.
- **Mock response** — trả dữ liệu giả để xác nhận luồng HTTP end-to-end hoạt động đúng trước khi có model thật.

### Chưa làm được (để ngày sau)

| Việc | Ngày nào làm |
|---|---|
| Frontend React — giao diện upload, gọi API | Ngày 3 |
| Webcam capture | Ngày 3.5 |
| Model Service thật (load `.pth`, inference) | Ngày 4 |
| Xử lý lỗi đầy đủ, logging, validate file size | Ngày 5 |

### Một câu tóm tắt

> Ngày 2 xây xong **"bộ khung"** của backend — server chạy được, đúng cấu trúc thực tế, đúng schema API đã thiết kế từ ngày 1. Chưa có AI thật, nhưng mọi luồng HTTP từ client đến server đã hoạt động và có thể test được.

---

## 9. Việc cần làm ngày 3

- Dựng **Frontend React** với Vite.
- Trang chính: upload ảnh, dropdown chọn model, nút Predict.
- Gọi `GET /api/models` khi trang tải để điền dropdown.
- Gọi `POST /api/predict` khi nhấn Predict, hiển thị kết quả mock từ backend.
