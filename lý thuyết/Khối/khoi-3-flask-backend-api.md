# Khối 3 — Flask Backend API

> **Vị trí trong sơ đồ**: Hộp trung tâm, nhận từ Frontend và điều phối sang Models Service.  
> **Công nghệ**: Python + Flask  
> **Loại**: Online — chạy liên tục, lắng nghe HTTP request.

---

## Định nghĩa

Server HTTP viết bằng **Python + Flask**, đóng vai trò **cổng vào duy nhất** của hệ thống backend. Nhận request từ Frontend, validate đầu vào, điều phối sang Model Service để chạy inference, đo latency, và trả kết quả chuẩn hoá về Frontend.

---

## File tương ứng

```
backend/
├── app.py                      → Khởi tạo Flask app, đăng ký Blueprint, chạy server
├── api/
│   ├── __init__.py             → Khai báo Blueprint "api"
│   └── routes.py               → Định nghĩa 3 endpoint: health, models, predict
└── config/
    ├── __init__.py
    ├── models_registry.json    → Danh sách model có sẵn (tên, đường dẫn, version)
    └── settings.py             → Cấu hình: đường dẫn artifacts, giới hạn file size, v.v.
```

---

## Cách xây dựng

```bash
# 1. Tạo môi trường ảo Python
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Linux/Mac

# 2. Cài Flask và CORS
pip install flask flask-cors

# 3. Lưu dependencies
pip freeze > requirements.txt
```

### `app.py` — Điểm khởi động server

```python
from flask import Flask
from flask_cors import CORS
from api import api_blueprint

app = Flask(__name__)
CORS(app)  # cho phép React (localhost:5173) gọi sang Flask (localhost:5000)
app.register_blueprint(api_blueprint, url_prefix="/api")

if __name__ == "__main__":
    app.run(debug=True, port=5000)
```

### `api/routes.py` — Định nghĩa endpoint

```python
from flask import Blueprint, request, jsonify
import time

api_blueprint = Blueprint("api", __name__)

@api_blueprint.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})

@api_blueprint.route("/models", methods=["GET"])
def get_models():
    # Đọc từ models_registry.json
    ...

@api_blueprint.route("/predict", methods=["POST"])
def predict():
    # Validate → preprocess → gọi model_service → trả JSON
    ...
```

---

## 3 Endpoint chính

### `GET /api/health`
- **Mục đích**: kiểm tra server đang sống, dùng khi debug hoặc health-check.
- **Request**: không có body.
- **Response 200**:
```json
{ "status": "ok" }
```

---

### `GET /api/models`
- **Mục đích**: cung cấp danh sách model cho Frontend dropdown khi trang tải.
- **Nguồn dữ liệu**: đọc từ `config/models_registry.json`.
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
- **Mục đích**: nhận ảnh + tham số → chạy inference → trả kết quả top-k.
- **Request** (`multipart/form-data`):
  - `file`: ảnh (jpg / png / jpeg / webp)
  - `model_name` (optional): `cnn_v1` | `resnet18_v1` | `auto`
  - `top_k` (optional): số nguyên 1–10, mặc định 3

- **Quy trình xử lý**:
```
1. Validate file:
   - Kiểm tra file có tồn tại không.
   - Kiểm tra định dạng (jpg/png/jpeg/webp).
   - Kiểm tra kích thước (ví dụ < 10MB).
       ↓
2. Đọc ảnh từ request:
   - image_utils.read_image(request.files["file"]) → PIL Image (RGB)
       ↓
3. Gọi model_service.predict(image, model_name, top_k)
       ↓
4. Đo latency_ms (thời gian từ bước 3 đến khi có kết quả)
       ↓
5. Đóng gói JSON response chuẩn → trả về
```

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

- **Response lỗi (400/500)**:
```json
{
  "error": { "code": "INVALID_FILE", "message": "File is not a valid image." }
}
```

---

## Cách hoạt động (runtime)

1. Chạy `python app.py` → Flask bind port 5000, đăng ký tất cả route.
2. Giữ nguyên trạng thái chờ — lắng nghe HTTP request.
3. Khi nhận request từ Frontend:
   - `routes.py` nhận, validate đầu vào.
   - Gọi `model_service.predict()` → nhận kết quả thô.
   - Đóng gói JSON chuẩn → trả về với status 200.
4. Nếu có lỗi bất kỳ bước nào → trả JSON lỗi với status 400 hoặc 500.
5. (Optional) Gọi `logging_utils` ghi log request vào `logs/`.

---

## Vai trò trong hệ thống

| Vai trò | Mô tả |
|---|---|
| **Gatekeeper** | Chặn request không hợp lệ (sai định dạng, quá lớn) trước khi chạm vào model |
| **Orchestrator** | Điều phối giữa Frontend, Models Service và Storage |
| **Normalizer** | Đảm bảo mọi response về Frontend đều cùng 1 schema, bất kể model nào |
| **Timer** | Đo latency từng request để trả về cho Frontend hiển thị |

---

## Tương tác với các khối khác

| Khối | Chiều | Nội dung trao đổi |
|---|---|---|
| Frontend Web UI | ← nhận từ | HTTP request: `POST /api/predict`, `GET /api/models` |
| Frontend Web UI | → gửi đến | JSON response chuẩn hoá |
| Models Service | → gọi | `predict(image_rgb, model_name, top_k)` |
| Models Service | ← nhận từ | List `[{ label, prob }]` top-k kết quả thô |
| Uploads/Logs | → ghi vào | Lưu ảnh upload + ghi log request (optional) |
