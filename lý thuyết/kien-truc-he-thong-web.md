# Kiến trúc hệ thống website demo (đa model: CNN/ResNet/…)

Tài liệu này mô tả kiến trúc tổng quát cho website demo phân loại hoa từ ảnh thực tế, theo hướng **cắm được nhiều model** (CNN tự xây dựng, ResNet và các model khác sau này) mà không phải thay đổi nhiều ở frontend/backend.

---

## 1) Mục tiêu hệ thống

- **Demo dễ dùng**: người dùng tải ảnh lên, nhận kết quả dự đoán (top-k + xác suất).
- **Hỗ trợ chụp ảnh bằng webcam**: người dùng chụp trực tiếp từ camera máy tính và gửi ảnh đi dự đoán.
- **So sánh model**: chọn model (CNN/ResNet/Auto), xem độ tin cậy và thời gian suy luận.
- **Hỗ trợ ảnh có nhiều bông hoa (không tách từng bông)**: hệ thống dự đoán **top-k cho toàn ảnh**; kết quả thường nghiêng về loài “nổi bật nhất” trong ảnh.
- **Dễ mở rộng**: thêm model mới bằng cách đăng ký vào “model registry”.
- **Tách bạch train vs inference**: quá trình huấn luyện là offline; website chỉ dùng model đã train.
- **Catalog loài hoa (MongoDB)**: sau predict, frontend tra **`flowers-api`** để hiển thị mô tả tiếng Việt — tách khỏi Flask inference.

---

## 2) Kiến trúc tổng quan

### Docker Compose & Mongo catalog (cập nhật)

- **`mongo`**: một cụm MongoDB (Compose map host **27117** → container **27017**).
- **`backend`**: Flask + ModelService; DB **`deep_learning_app`** cho **operational logs** (tuỳ bật).
- **`flowers-api`**: Node + Mongoose; DB **`flower_catalog`**, collection **`flowers`** — chi tiết khối xem `lý thuyết/Khối/khoi-9-mongo-flowers-catalog.md`.
- **`frontend`**: nginx phục vụ static React + proxy **`/api`** → backend, **`/flowers-api`** → flowers-api.

Chi tiết từng **model inference**: **`lý thuyết/Model/`**.

### Các khối chính

- **Frontend (Web UI)**
  - Upload ảnh hoặc **chụp ảnh từ webcam** (WebRTC `getUserMedia`).
  - Lựa chọn model (CNN/ResNet/Auto).
  - Hiển thị top-k dự đoán cho **toàn ảnh**.
  - Gọi API bằng HTTP (REST).

- **Backend API (Flask)**
  - Endpoint nhận ảnh, validate, (tuỳ chọn) lưu ảnh, gọi tầng suy luận.
  - Chuẩn hoá output trả về cho frontend.

- **Model Service (Inference layer)**
  - **Classifier(s)**: CNN tự xây dựng, ResNet… (phân loại crop/toàn ảnh).
  - Load/cached model trong RAM.
  - Preprocess đúng theo cấu hình từng model.
  - Dự đoán và trả kết quả theo một schema thống nhất.

- **Storage**
  - **Model artifacts**: file model (`.pth`/`.pt` hoặc `.h5`), `class_names.json`, `preprocess.json` (input size, mean/std…).
  - **Uploads/Logs**: ảnh upload (tuỳ chọn), log request, thống kê.

- **Training pipeline (offline)**
  - Script/notebook train CNN/ResNet.
  - Xuất model + metrics (accuracy/loss/confusion matrix) để đưa vào báo cáo và triển khai inference.

---

## 3) Sơ đồ kiến trúc (mermaid)

```mermaid
flowchart LR
  U[User] -->|Upload image| FE[Frontend Web UI]
  U -->|Webcam capture| FE
  FE -->|POST /api/predict| API[Flask Backend API]
  FE -->|GET /api/models| API

  API -->|Predict request| MS[Model Service<br/>(Inference Layer)]
  MS -->|Load model + preprocess config| ART[(Model Artifacts<br/>.pt/.pth/.h5<br/>class_names.json<br/>preprocess.json)]
  MS -->|Optional save| UP[(Uploads/Logs)]
  API -->|JSON response| FE

  subgraph Offline
    TR[Training Pipeline<br/>(CNN/ResNet)] -->|Export| ART
    TR -->|Metrics/figures| REP[Report assets<br/>(plots/tables)]
  end
```

### 3.1) Sơ đồ kiến trúc (draw.io)

Bạn có thể sử dụng sơ đồ đã vẽ trên draw.io và export ra file PNG, lưu cùng thư mục với tài liệu này (ví dụ `so-do-kien-truc-web.png`), rồi tham chiếu trong báo cáo:

![Sơ đồ kiến trúc hệ thống](so-do-kien-truc-web.png)

---

## 4) Luồng dữ liệu chính (end-to-end)

1. Người dùng mở web → chọn **model** (CNN/ResNet/Auto) → upload ảnh hoặc chụp webcam.
2. Frontend gửi `POST /api/predict` (multipart: `file`, kèm `model_name`, `top_k` nếu có).
3. Flask:
   - Validate file (định dạng, dung lượng).
   - Đọc ảnh → chuyển sang RGB → chuyển cho Model Service.
4. Model Service:
   - Preprocess (resize/crop/normalize) → classifier → softmax → top-k.
5. Flask trả JSON → Frontend hiển thị kết quả và latency.

---

## 5) Thiết kế “đa model” (cắm được mọi model)

### 5.1. Model Registry (danh sách model)

Mỗi model có một entry (tối thiểu):

- `name`: ví dụ `cnn_v1`, `resnet18_v1`
- `framework`: `pytorch` hoặc `tensorflow`
- `artifact_path`: đường dẫn file model
- `classes_path`: `class_names.json`
- `preprocess_path`: `preprocess.json`
- `version`: semantic version hoặc timestamp

### 5.2. Chuẩn hoá output (bất kể model nào)

Backend luôn trả về cùng một schema:

- `model`: `{ name, version }`
- `predictions`: danh sách `{ label, prob }` (top-k)
- `meta`: `{ latency_ms, top_k, image_size }`
- `error` (nếu có): `{ code, message }`

### 5.3. Chuẩn hoá preprocess bằng config

Mỗi model có thể khác preprocess. Vì vậy nên lưu `preprocess.json` cho từng model:

- `input_size`: 224 (hoặc (H, W))
- `resize`: 256
- `center_crop`: 224 (hoặc random crop nếu demo muốn)
- `normalize_mean`: [0.485, 0.456, 0.406]
- `normalize_std`:  [0.229, 0.224, 0.225]
- `color_mode`: RGB

---

## 6) API spec (đủ để frontend + báo cáo)

### 6.1. `GET /api/health`

**Mục tiêu**: kiểm tra server sống.

**Response 200**

```json
{ "status": "ok" }
```

### 6.2. `GET /api/models`

**Mục tiêu**: liệt kê model sẵn sàng dùng.

**Response 200**

```json
{
  "models": [
    { "name": "cnn_v1", "version": "1.0.0", "framework": "pytorch" },
    { "name": "resnet18_v1", "version": "1.0.0", "framework": "pytorch" }
  ],
  "default": "resnet18_v1"
}
```

### 6.3. `POST /api/predict`

**Mục tiêu**: dự đoán từ ảnh upload.

**Request (multipart/form-data)**
- `file`: ảnh (`jpg/png/jpeg/webp`… tuỳ quyết định)
- `model_name` (optional): `cnn_v1` | `resnet18_v1` | `auto`
- `top_k` (optional): mặc định 3 hoặc 5

**Response 200**

```json
{
  "model": { "name": "resnet18_v1", "version": "1.0.0" },
  "predictions": [
    { "label": "daisy", "prob": 0.72 },
    { "label": "dandelion", "prob": 0.18 },
    { "label": "sunflower", "prob": 0.06 }
  ],
  "meta": { "latency_ms": 41, "top_k": 3, "image_size": [224, 224] }
}
```

**Response lỗi (ví dụ 400/500)**

```json
{
  "error": { "code": "INVALID_FILE", "message": "File is not a valid image." }
}
```

---

## 7) Kế hoạch công việc theo ngày (gợi ý cho Trần Đăng Dương)

Mục tiêu của bạn: **đảm bảo demo chạy được + API/Frontend ổn định + tài liệu/báo cáo đầy đủ**.

### Tuần 1 — dựng khung hệ thống

- **Ngày 1**: Chốt API spec + schema JSON + sơ đồ kiến trúc (dùng chính file này).
- **Ngày 2**: Dựng Flask skeleton + `POST /predict` trả mock JSON (chưa cần model).
- **Ngày 3**: Dựng Frontend trang upload + gọi API + hiển thị kết quả (mock).
- **Ngày 3.5 (thêm theo gợi ý GV)**: Thêm **webcam capture** (chụp ảnh từ camera → gửi như upload).
- **Ngày 4**: Tạo “Model Service interface” + model registry (chưa cần weights thật).
- **Ngày 5**: Hoàn thiện xử lý lỗi, validate file, logging cơ bản, README hướng dẫn chạy local.

### Tuần 2 — tích hợp model thật + đóng gói demo

- **Ngày 6**: Tích hợp CNN inference (load + preprocess + predict) theo schema chuẩn.
- **Ngày 7**: Tích hợp ResNet inference + thêm `GET /models`.
- **Ngày 8**: Nâng UI: chọn model, top-k, hiển thị latency, preview ảnh.
- **Ngày 9**: Đóng gói deploy local (venv/requirements) + test nhiều ảnh + ghi lại ảnh chụp màn hình.
- **Ngày 10**: Viết báo cáo phần hệ thống: kiến trúc, luồng dữ liệu, API, hình UI, cách chạy demo.

---

## 8) Deliverables (để “đủ bài”)

- **Sơ đồ kiến trúc**: mermaid (hoặc vẽ draw.io) + mô tả luồng.
- **API spec**: request/response mẫu (copy từ mục 6).
- **Demo UI**: upload ảnh + chọn model + hiển thị top-k.
- **Hướng dẫn chạy**: cài env, chạy backend, chạy frontend.
- **Minh hoạ kết quả**: ảnh chụp UI + bảng/biểu đồ metrics từ nhóm train.

---

## 9) Trách nhiệm trong nhóm (gợi ý theo kiến trúc)

Phần “gợi ý của giảng viên” chia ra như sau (theo scope **không làm Detector**):

- **Webcam capture**: thuộc **Frontend/Web** → *thường là trách nhiệm của bạn* (Trần Đăng Dương).
- **Tìm thêm dữ liệu**: thuộc **data/train** → *thường do team train phối hợp*; bạn cần **cập nhật web** để hỗ trợ model version mới (ví dụ `resnet18_v2`).
- **Ảnh nhiều bông**: hệ thống chỉ thực hiện **top-k cho toàn ảnh**, *không tách/không định vị từng bông*.

---

## 10) Khung project tổng thể (root level)

Khung này map trực tiếp với các box trong sơ đồ kiến trúc (draw.io + mermaid).  
`training/` được tách ra root vì là pipeline **offline**, không thuộc web server.

```text
Deep-Learning/
├─ backend/                      ← Flask server + inference (online)
│  ├─ app.py                     → Khởi tạo Flask app, đăng ký route, chạy server
│  │
│  ├─ api/                      # Box: Flask backend API
│  │   ├─ __init__.py
│  │   └─ routes.py             → Định nghĩa 3 endpoint:
│  │                              - GET  /api/health
│  │                              - GET  /api/models
│  │                              - POST /api/predict
│  │
│  ├─ services/                 # Box: Models Service (Inference)
│  │   ├─ __init__.py
│  │   └─ model_service.py      → Đọc registry, load CNN/ResNet, hàm predict()
│  │
│  ├─ config/                   # Cấu hình & metadata
│  │   ├─ __init__.py
│  │   ├─ models_registry.json  → Danh sách model (tên, đường dẫn .pth, preprocess,…)
│  │   └─ settings.py           → Các biến đường dẫn: artifacts, uploads, logs
│  │
│  ├─ artifacts/                # Box: Model Artifacts
│  │   ├─ cnn_v1.pth            → (team train xuất ra rồi copy vào đây)
│  │   ├─ resnet18_v1.pth
│  │   ├─ class_names.json
│  │   ├─ cnn_preprocess.json
│  │   └─ resnet_preprocess.json
│  │
│  ├─ uploads/                  # Lưu ảnh upload (optional)
│  ├─ logs/                     # Lưu file log (optional)
│  │
│  └─ utils/
│      ├─ __init__.py
│      ├─ image_utils.py        → Đọc ảnh từ request, chuyển RGB, resize
│      └─ logging_utils.py      → Setup logging
│
├─ frontend/                     ← React app (online)
│  ├─ public/
│  ├─ src/
│  │   ├─ main.jsx
│  │   ├─ App.jsx
│  │   ├─ pages/HomePage.jsx
│  │   ├─ components/
│  │   ├─ services/apiClient.js
│  │   ├─ hooks/useWebcam.js
│  │   ├─ config/apiConfig.js
│  │   └─ styles/main.css
│  └─ package.json
│
└─ training/                     ← Pipeline offline (không chạy trong web)
   ├─ train_cnn.ipynb            → Notebook train CNN
   ├─ train_resnet.ipynb         → Notebook train ResNet
   └─ plots/                     → Biểu đồ loss/accuracy, confusion matrix (cho báo cáo)
```

> **Luồng bàn giao model**: team train chạy notebook trong `training/` → xuất `.pth` + `class_names.json` + `preprocess.json` → copy vào `backend/artifacts/` → backend tự load khi khởi động.

