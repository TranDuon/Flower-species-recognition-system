# Chi tiết từng khối trong sơ đồ luồng hệ thống

> **Cập nhật kiến trúc**: Đã bổ sung **flowers-api + MongoDB `flower_catalog`**, và tài liệu **theo từng model** trong **`lý thuyết/Model/`**, **`Khối/khoi-9-mongo-flowers-catalog.md`**, **`Khối/00-tong-quan.md`**.  
> Các mục KHỐI bên dưới có thể vẫn dùng ví dụ cũ (CNN `.pth`); phần triển khai thực tế nhóm là **Keras + `aitraining/artifacts/`** như trong registry.

Tài liệu này giải thích chi tiết từng khối trong sơ đồ draw.io (`Luồng.drawio`):  
định nghĩa, file tương ứng, cách xây dựng, cách hoạt động, mục đích, vai trò, và tương tác với các khối khác.

---

## Tổng quan sơ đồ luồng

```
[Actor/User]
    │  Webcam capture / Upload image
    ▼
[Frontend Web UI]  ◄──────────────────── JSON response (top_k)
    │  POST /api/predict                         │
    │  GET /api/models                           │
    ▼                                            │
[Flask Backend API] ──────────────────────────►─┘
    │  Predict request
    ▼
[Models Service (Inference)]
    │  Load Model + preprocess config    │  Save log (optional)
    ▼                                    ▼
[Model Artifacts]               [Uploads/Logs]

─────────────── OFFLINE ───────────────
[CNN/ResNet Training]
    │  Export trained model     │  Export metrics/figures
    ▼                           ▼
[Model Artifacts]          [Report Assets]
```

---

## KHỐI 1 — Actor (User)

### Định nghĩa
Actor là người dùng cuối tương tác trực tiếp với hệ thống thông qua trình duyệt web.  
Không có code nào đại diện cho Actor — đây là điểm khởi đầu của mọi luồng dữ liệu.

### Vai trò
- Cung cấp **đầu vào** cho hệ thống: ảnh (qua upload hoặc webcam) và tham số (chọn model, top_k).
- Nhận **đầu ra** từ hệ thống: kết quả dự đoán top-k + xác suất + latency.

### Tương tác
- Gửi dữ liệu **duy nhất đến**: `Frontend Web UI`
- Nhận kết quả **duy nhất từ**: `Frontend Web UI`
- Không tương tác trực tiếp với backend, model, hay bất kỳ khối nào khác.

---

## KHỐI 2 — Frontend Web UI

### Định nghĩa
Giao diện web chạy trên trình duyệt, viết bằng **React.js**. Đây là tầng duy nhất mà người dùng nhìn thấy và tương tác. Frontend không xử lý AI — nó chỉ thu thập input, gửi lên backend, và hiển thị kết quả nhận về.

### File tương ứng

```
frontend/
├── src/
│   ├── main.jsx                   → Điểm khởi động React
│   ├── App.jsx                    → Layout bọc ngoài
│   ├── pages/
│   │   └── HomePage.jsx           → Trang chính, quản lý toàn bộ state
│   ├── components/
│   │   ├── UploadPanel.jsx        → Giao diện upload ảnh từ máy
│   │   ├── WebcamCapture.jsx      → Giao diện chụp ảnh từ webcam
│   │   ├── ModelSelector.jsx      → Dropdown chọn model
│   │   ├── TopKSelector.jsx       → Input chọn số lượng kết quả top-k
│   │   ├── PredictionResult.jsx   → Hiển thị kết quả dự đoán
│   │   └── NotificationBar.jsx    → Hiển thị lỗi / thông báo
│   ├── services/
│   │   └── apiClient.js           → Hàm gọi Flask API (getModels, predict)
│   ├── hooks/
│   │   └── useWebcam.js           → Hook quản lý luồng camera
│   └── config/
│       └── apiConfig.js           → BASE_URL của backend
└── package.json
```

### Cách xây dựng
1. Khởi tạo bằng Vite: `npm create vite@latest frontend -- --template react`
2. Cài thêm `axios` để gọi API: `npm install axios`
3. Tạo các component theo cây thư mục trên.
4. Cấu hình `apiConfig.js` trỏ đến `http://localhost:5000/api`.

### Cách hoạt động

**Khi trang tải lần đầu (`HomePage.jsx`)**:
1. Gọi `apiClient.getModels()` → `GET /api/models`.
2. Nhận danh sách model → đổ vào `ModelSelector` dropdown.

**Khi người dùng upload ảnh (`UploadPanel.jsx`)**:
1. `<input type="file">` → người dùng chọn file.
2. `HomePage` lưu file vào state `selectedImage`.
3. Hiển thị preview ảnh.

**Khi người dùng chụp webcam (`WebcamCapture.jsx` + `useWebcam.js`)**:
1. `getUserMedia({ video: true })` → trình duyệt xin quyền camera.
2. Stream video hiển thị trong `<video>` tag.
3. Người dùng nhấn "Capture" → `canvas.toBlob()` → tạo ra file/blob.
4. `HomePage` nhận blob, lưu vào `selectedImage` — xử lý giống hệt upload.

**Khi người dùng nhấn "Predict"**:
1. `HomePage` gọi `apiClient.predict(file, modelName, topK)`.
2. Tạo `FormData` → `POST /api/predict` (multipart).
3. Set `isLoading = true` → hiển thị spinner.
4. Nhận JSON response → set `predictionResult`.
5. `PredictionResult.jsx` render danh sách label + xác suất + latency.

### Mục đích / Tác dụng
- Là **cầu nối duy nhất** giữa người dùng và hệ thống AI phía sau.
- Trừu tượng hoá toàn bộ độ phức tạp của backend — người dùng chỉ thấy giao diện đơn giản.
- Chuẩn hoá đầu vào (file, model_name, top_k) trước khi gửi lên backend.

### Tương tác với các khối khác
| Khối | Chiều | Nội dung |
|---|---|---|
| Actor | ← nhận | File ảnh, lựa chọn model/top_k |
| Actor | → gửi | Kết quả dự đoán (label, prob, latency) |
| Flask Backend API | → gửi | `POST /api/predict` (FormData), `GET /api/models` |
| Flask Backend API | ← nhận | JSON response (predictions, model info, meta) |

---

## KHỐI 3 — Flask Backend API

### Định nghĩa
Server HTTP viết bằng **Python + Flask**, đóng vai trò **cổng vào** duy nhất của hệ thống backend. Nhận request từ frontend, validate, điều phối sang Model Service, và trả kết quả chuẩn hoá về.

### File tương ứng

```
backend/
├── app.py                  → Khởi tạo Flask app, đăng ký Blueprint, chạy server
├── api/
│   ├── __init__.py         → Khai báo Blueprint "api"
│   └── routes.py           → Định nghĩa 3 endpoint (health, models, predict)
└── config/
    ├── __init__.py
    ├── models_registry.json → Danh sách model có sẵn
    └── settings.py          → Cấu hình đường dẫn, giới hạn file size, v.v.
```

### Cách xây dựng
1. Tạo môi trường ảo: `python -m venv venv` → `venv\Scripts\activate`
2. Cài Flask: `pip install flask flask-cors`
3. Viết `app.py`:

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

4. Viết `api/routes.py` với 3 endpoint.

### 3 Endpoint chính

#### `GET /api/health`
- Mục đích: kiểm tra server đang sống.
- Trả về: `{ "status": "ok" }`

#### `GET /api/models`
- Mục đích: cung cấp danh sách model cho Frontend dropdown.
- Đọc từ `config/models_registry.json`.
- Trả về: `{ "models": [...], "default": "resnet18_v1" }`

#### `POST /api/predict`
- Nhận: `multipart/form-data` gồm `file` + `model_name` + `top_k`.
- Xử lý:
  1. Validate file (kiểm tra đúng định dạng jpg/png/jpeg/webp, kích thước hợp lệ).
  2. Đọc ảnh từ request → chuyển sang RGB bằng `image_utils.py`.
  3. Gọi `model_service.predict(image, model_name, top_k)`.
  4. Đo `latency_ms`.
  5. Chuẩn hoá JSON → trả về.
- Trả về schema chuẩn:
```json
{
  "model": { "name": "resnet18_v1", "version": "1.0.0" },
  "predictions": [
    { "label": "daisy", "prob": 0.72 },
    { "label": "dandelion", "prob": 0.18 }
  ],
  "meta": { "latency_ms": 41, "top_k": 3, "image_size": [224, 224] }
}
```

### Cách hoạt động
1. `app.py` chạy → Flask bind port 5000, đăng ký tất cả route.
2. Nhận HTTP request từ Frontend.
3. `routes.py` xử lý validate + gọi service.
4. Đóng gói JSON response chuẩn → trả về.
5. Nếu lỗi → trả về `{ "error": { "code": "...", "message": "..." } }` với status 400/500.

### Vai trò
- **Gatekeeper**: chặn request không hợp lệ trước khi chạm vào model.
- **Orchestrator**: điều phối giữa frontend, model service, và storage.
- **Normalizer**: đảm bảo mọi response về frontend đều cùng 1 schema, bất kể model nào được dùng.

### Tương tác với các khối khác
| Khối | Chiều | Nội dung |
|---|---|---|
| Frontend Web UI | ← nhận | HTTP request (POST predict / GET models) |
| Frontend Web UI | → gửi | JSON response |
| Models Service | → gọi | `predict(image, model_name, top_k)` |
| Models Service | ← nhận | Kết quả dự đoán thô |
| Uploads/Logs | → ghi | Lưu ảnh upload + log request (optional) |

---

## KHỐI 4 — Models Service (Inference Layer)

### Định nghĩa
Tầng xử lý AI, viết bằng **Python + PyTorch**. Chịu trách nhiệm load model, preprocess ảnh đúng theo từng model, chạy inference, và trả top-k kết quả. Đây là "bộ não" của hệ thống.

### File tương ứng

```
backend/
├── services/
│   ├── __init__.py
│   └── model_service.py    → Class ModelService: load, cache, predict
└── utils/
    ├── __init__.py
    ├── image_utils.py       → Đọc ảnh từ bytes, resize, normalize
    └── logging_utils.py     → Ghi log thời gian inference
```

### Cách xây dựng
1. Cài dependencies: `pip install torch torchvision pillow`
2. Viết class `ModelService` trong `model_service.py`:

```python
class ModelService:
    def __init__(self, registry_path):
        self.registry = load_json(registry_path)
        self.model_cache = {}      # cache model đã load vào RAM

    def _load_model(self, model_name):
        if model_name not in self.model_cache:
            config = self.registry[model_name]
            model = torch.load(config["artifact_path"])
            model.eval()
            self.model_cache[model_name] = (model, config)
        return self.model_cache[model_name]

    def predict(self, image_rgb, model_name, top_k=3):
        model, config = self._load_model(model_name)
        tensor = preprocess(image_rgb, config["preprocess"])
        with torch.no_grad():
            logits = model(tensor)
            probs = softmax(logits)
        return get_top_k(probs, config["class_names"], top_k)
```

### Cách hoạt động
1. Khi Flask khởi động → `ModelService` được khởi tạo, đọc `models_registry.json`.
2. Lần đầu predict với model X → load file `.pth` từ `artifacts/` vào RAM → cache lại.
3. Những lần sau với cùng model X → dùng cache, không load lại → nhanh hơn.
4. Với mỗi request predict:
   - Đọc `preprocess.json` của model → resize ảnh đúng kích thước, normalize đúng mean/std.
   - Chuyển ảnh thành `torch.Tensor` → đưa qua model → nhận logits.
   - Áp `softmax` → lấy top-k nhãn + xác suất.
   - Trả list `[{ "label": "daisy", "prob": 0.72 }, ...]`.

### Mục đích / Tác dụng
- **Tách bạch inference ra khỏi API**: `routes.py` không cần biết PyTorch hay TensorFlow.
- **Hỗ trợ đa model**: chỉ cần đăng ký model mới vào registry, không sửa code.
- **Tối ưu hiệu suất**: cache model trong RAM → không load lại mỗi request.
- **Chuẩn hoá output**: bất kể model nào, đầu ra luôn là `[{ label, prob }]`.

### Tương tác với các khối khác
| Khối | Chiều | Nội dung |
|---|---|---|
| Flask Backend API | ← nhận | `image_rgb`, `model_name`, `top_k` |
| Flask Backend API | → trả | `[{ label, prob }]` top-k |
| Model Artifacts | ← đọc | File `.pth`, `class_names.json`, `preprocess.json` |
| Uploads/Logs | → ghi | Log latency, tên model dùng (optional) |

---

## KHỐI 5 — Model Artifacts

### Định nghĩa
Thư mục lưu trữ tĩnh chứa **toàn bộ tài nguyên cần thiết để chạy inference**: trọng số model đã train, danh sách nhãn, và cấu hình tiền xử lý. Đây là **sản phẩm đầu ra của Training Pipeline** và là **đầu vào của Models Service**.

### File tương ứng

```
backend/
└── artifacts/
    ├── cnn_v1.pth              → Trọng số CNN (PyTorch)
    ├── resnet18_v1.pth         → Trọng số ResNet18 (PyTorch)
    ├── class_names.json        → ["daisy", "dandelion", "rose", "sunflower", "tulip"]
    ├── cnn_preprocess.json     → Cấu hình preprocess cho CNN
    └── resnet_preprocess.json  → Cấu hình preprocess cho ResNet
```

#### Cấu trúc `preprocess.json` (ví dụ):
```json
{
  "input_size": 224,
  "resize": 256,
  "center_crop": 224,
  "normalize_mean": [0.485, 0.456, 0.406],
  "normalize_std":  [0.229, 0.224, 0.225],
  "color_mode": "RGB"
}
```

#### Cấu trúc `class_names.json`:
```json
["daisy", "dandelion", "rose", "sunflower", "tulip"]
```

### Cách hoạt động
- Không có code logic — đây là **kho lưu trữ file tĩnh**.
- `Models Service` đọc file từ đường dẫn được khai báo trong `models_registry.json`.
- File `.pth` được load một lần vào RAM, sau đó không đọc lại.

### Luồng bàn giao (quan trọng)
```
training/train_cnn.ipynb
    → torch.save(model.state_dict(), "cnn_v1.pth")
    → json.dump(class_names, "class_names.json")
    → json.dump(preprocess_config, "cnn_preprocess.json")
        ↓
    Copy 3 file trên vào backend/artifacts/
        ↓
    Cập nhật models_registry.json với đường dẫn mới
        ↓
    Khởi động lại Flask → Models Service tự load
```

### Tương tác với các khối khác
| Khối | Chiều | Nội dung |
|---|---|---|
| Models Service | → cấp | File `.pth`, `class_names.json`, `preprocess.json` |
| Training Pipeline | ← nhận | File được xuất ra từ notebook train |

---

## KHỐI 6 — Uploads / Logs (optional)

### Định nghĩa
Thư mục lưu trữ phụ, hoàn toàn **tuỳ chọn**. Ghi lại ảnh người dùng đã upload và log các request để debug hoặc thống kê về sau.

### File tương ứng

```
backend/
├── uploads/            → Ảnh upload từ người dùng (lưu nếu muốn)
├── logs/               → File log text (request, lỗi, latency)
└── utils/
    └── logging_utils.py → Hàm setup Python logging
```

### Cách hoạt động
- **Uploads**: sau khi validate ảnh trong `routes.py`, nếu muốn lưu lại thì gọi `file.save(path)`.
- **Logs**: dùng Python `logging` module, ghi vào file trong `logs/`:
  - Thời điểm request.
  - Model được gọi, top_k.
  - Latency (ms).
  - Kết quả dự đoán top-1.
  - Lỗi nếu có.

### Mục đích / Tác dụng
- **Debug**: khi có lỗi, xem lại ảnh người dùng đã gửi và kết quả tại thời điểm đó.
- **Thống kê**: biết model nào được dùng nhiều nhất, ảnh nào model hay nhầm.
- **Demo**: có thể trình bày log cho giảng viên thấy hệ thống đã chạy thật.

### Tương tác với các khối khác
| Khối | Chiều | Nội dung |
|---|---|---|
| Flask Backend API | ← nhận | Lệnh lưu ảnh sau khi validate |
| Models Service | ← nhận | Lệnh log kết quả + latency |

---

## KHỐI 7 — Training Pipeline / CNN/ResNet (Offline)

### Định nghĩa
Pipeline huấn luyện model chạy **hoàn toàn offline**, không liên quan đến web server. Viết bằng **Python + PyTorch** trong Jupyter Notebook. Đây là nơi model được tạo ra trước khi đưa vào hệ thống web.

### File tương ứng

```
training/
├── train_cnn.ipynb         → Notebook train CNN tự xây dựng
├── train_resnet.ipynb      → Notebook fine-tune ResNet18
└── plots/                  → Biểu đồ loss, accuracy, confusion matrix
```

### Cách hoạt động (quy trình notebook)

```
1. Load dataset (Oxford 102 Flowers hoặc dataset tự thu thập)
       ↓
2. Chia train/val/test (ví dụ 70/15/15)
       ↓
3. Định nghĩa transform (resize, augmentation, normalize)
       ↓
4. Định nghĩa model (CNN tự viết hoặc torchvision.models.resnet18)
       ↓
5. Train loop:
   - Forward pass → tính loss (CrossEntropyLoss)
   - Backward pass → cập nhật trọng số (Adam/SGD)
   - Ghi loss/accuracy theo epoch
       ↓
6. Vẽ biểu đồ loss/accuracy → lưu vào plots/
       ↓
7. Đánh giá trên test set → confusion matrix → lưu vào plots/
       ↓
8. Xuất model:
   torch.save(model.state_dict(), "cnn_v1.pth")
   json.dump(class_names, open("class_names.json","w"))
   json.dump(preprocess_cfg, open("cnn_preprocess.json","w"))
       ↓
9. Copy 3 file → backend/artifacts/
```

### Mục đích / Tác dụng
- Tạo ra **trọng số model** (file `.pth`) — thứ duy nhất mà web server cần từ training.
- Tạo ra **biểu đồ/metrics** phục vụ báo cáo.
- Tách hoàn toàn khỏi server → có thể train trên máy khác (GPU server, Colab) rồi copy file sang.

### Tương tác với các khối khác
| Khối | Chiều | Nội dung |
|---|---|---|
| Model Artifacts | → xuất | `.pth`, `class_names.json`, `preprocess.json` |
| Report Assets | → xuất | Biểu đồ loss/accuracy, confusion matrix |

---

## KHỐI 8 — Report Assets

### Định nghĩa
Thư mục chứa **ảnh biểu đồ và bảng số liệu** được xuất ra từ Training Pipeline, dùng để đưa vào báo cáo đồ án. Không có code chạy ở đây.

### File tương ứng

```
training/
└── plots/
    ├── cnn_loss_accuracy.png       → Biểu đồ train/val loss và accuracy theo epoch
    ├── cnn_confusion_matrix.png    → Ma trận nhầm lẫn trên test set
    ├── resnet_loss_accuracy.png
    └── resnet_confusion_matrix.png
```

### Tương tác với các khối khác
| Khối | Chiều | Nội dung |
|---|---|---|
| Training Pipeline | ← nhận | File ảnh biểu đồ được `matplotlib.savefig()` |

---

## Tổng hợp tương tác giữa tất cả các khối

```
Actor
  ──upload/webcam──► Frontend Web UI ──GET /api/models──► Flask Backend API
                          ▲                                       │
                          │ JSON (top_k)                          │ predict()
                          └───────────────────────────────────────┤
                                                                   ▼
                                                        Models Service (Inference)
                                                           │              │
                                              load .pth    │              │ log (opt)
                                                           ▼              ▼
                                                     Model Artifacts   Uploads/Logs

─────────────────────────────── OFFLINE ──────────────────────────────────
Training Pipeline (CNN/ResNet)
  ──export .pth──► Model Artifacts
  ──export plots──► Report Assets
```

---

## Bảng tóm tắt nhanh

| Khối | Folder | Ngôn ngữ | Online/Offline | Vai trò 1 câu |
|---|---|---|---|---|
| Actor | — | — | Online | Người dùng cuối |
| Frontend Web UI | `frontend/src/` | React.js | Online | Giao diện người dùng, gọi API |
| Flask Backend API | `backend/api/` | Python/Flask | Online | Nhận request, validate, điều phối |
| Models Service | `backend/services/` | Python/PyTorch | Online | Load model, preprocess, inference |
| Model Artifacts | `backend/artifacts/` | File tĩnh | Online (đọc) | Lưu trọng số + config model |
| Uploads/Logs | `backend/uploads/logs/` | File tĩnh | Online (ghi) | Lưu log và ảnh (optional) |
| Training Pipeline | `training/` | Python/Jupyter | Offline | Train và xuất model |
| Report Assets | `training/plots/` | File tĩnh | Offline | Biểu đồ cho báo cáo |
