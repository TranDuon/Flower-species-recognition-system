# Deep-Learning — Web nhận diện ảnh

Ứng dụng gồm **React (Vite)** + **Flask API**, hỗ trợ inference **PyTorch** và **Keras/TensorFlow** theo cấu hình registry.

## Yêu cầu

- **Cách khuyến nghị:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows nên bật WSL 2 nếu được gợi ý).
- **Phát triển local (không Docker):** Python 3.11+, Node.js 20+, và các thư viện ML (PyTorch, TensorFlow, v.v.) tương thích với `backend/services/model_service.py`.

## Chạy nhanh bằng Docker

Trong thư mục gốc của repo (có file `docker-compose.yml`):

```bash
docker compose build
docker compose up
```

- **Giao diện web:** http://localhost:8080  
- **API trực tiếp:** http://localhost:5000/api/health  

Frontend trong Docker gọi API qua đường dẫn `/api` (nginx proxy tới backend), không cần chỉnh CORS thủ công.

Dừng stack:

```bash
docker compose down
```

Chạy nền:

```bash
docker compose up -d
```

### File model (bắt buộc để dự đoán hoạt động)

Backend đọc đường dẫn trong `backend/config/models_registry.json`, file thực tế nằm dưới **`aitraining/artifacts/`** (ví dụ `artifacts/best_model.keras` → `aitraining/artifacts/best_model.keras`).

Đảm bảo có đủ file trọng số (`.keras`, `.pth`, …) và `class_names.json` khớp registry. Các file model thường rất nặng; nếu không đưa lên Git, người dùng cần **tự copy** vào `aitraining/artifacts/` trước khi `docker compose build` hoặc `up`.

## Phát triển local (không Docker)

### Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt
# Cài thêm: torch, torchvision, tensorflow (hoặc tensorflow-cpu), numpy, Pillow — đúng với môi trường của bạn
python app.py
```

API mặc định: http://localhost:5000/api  

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Mặc định frontend gọi `http://localhost:5000/api` (xem `src/config/apiConfig.jsx`). Đổi bằng biến môi trường Vite:

```bash
# ví dụ .env trong frontend/
VITE_API_BASE_URL=http://localhost:5000/api
```

## Cấu trúc thư mục (rút gọn)

| Thư mục / file | Vai trò |
|----------------|---------|
| `frontend/` | UI React, build Vite |
| `backend/` | Flask, `app.py`, blueprint `/api` |
| `backend/config/models_registry.json` | Danh sách model, đường dẫn weights, model mặc định |
| `aitraining/artifacts/` | Trọng số + `class_names.json` (khi dùng Docker: mount logic qua `MODEL_ARTIFACTS_ROOT`) |
| `docker-compose.yml` | Backend + frontend production-like |
| `backend/Dockerfile` | Image API (Gunicorn, PyTorch CPU, TensorFlow CPU) |
| `frontend/Dockerfile` + `nginx.conf` | Build static + proxy `/api` → backend |

## API (tham khảo)

| Phương thức | Đường dẫn | Mô tả |
|-------------|-----------|--------|
| GET | `/api/health` | Kiểm tra sống |
| GET | `/api/models` | Danh sách model công khai |
| POST | `/api/predict` | Form: `file`, `model_name`, `top_k` |

## Ghi chú

- Lần **`docker compose build` đầu tiên** có thể mất nhiều phút và tải vài GB (TensorFlow, PyTorch).
- Image backend dự kiến chạy trên **Linux containers** (Docker Desktop Windows/macOS thường dùng sẵn kiến trúc này).

Chi tiết huấn luyện / pipeline: xem `aitraining/README.md`.  
**Tài liệu lý thuyết / kiến trúc / theo từng model**: xem thư mục **`lý thuyết/`** (`lý thuyết/README.md`, `lý thuyết/Model/`).
