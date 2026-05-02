# Tổng quan — Các khối trong sơ đồ luồng hệ thống

Folder `Khối/` chứa tài liệu chi tiết cho từng khối trong sơ đồ `Luồng.drawio`.  
Thư mục **`Model/`** (cùng cấp `Khối/`) mô tả **từng model inference** trong `backend/config/models_registry.json`.

---

## Sơ đồ luồng tổng quan (cập nhật — có Mongo catalog)

```
[Actor/User]
    │  Webcam / Upload
    ▼
[Frontend Web UI]
    │  POST /api/predict          GET /api/models
    │  GET /flowers-api/… → nginx → flowers-api
    ▼                              ▼
[Flask Backend API]          [flowers-api Node]
    │  Predict                      │  Mongo findOne
    ▼                               ▼
[Models Service]              [(MongoDB) flower_catalog.flowers]
    │
    ▼
[Model Artifacts — aitraining/artifacts]

─────────────── OFFLINE ───────────────
[CNN/ResNet Training]
    │  Export weights + class_names
    ▼
[Model Artifacts]
```

**Sơ đồ Draw.io (chỉnh sửa / export PNG):** `lý thuyết/Luồng.drawio` — hướng dẫn xuất: `lý thuyết/HUONG-DAN-export-Luong-PNG.md`. Bản Mermaid (xem trên GitHub): `lý thuyết/so-do-luong-tong-quan.md`.

---

## Danh sách file trong folder `Khối/`

| File | Khối | Công nghệ | Online/Offline |
|---|---|---|---|
| `khoi-1-actor.md` | Actor (User) | — | Online |
| `khoi-2-frontend-web-ui.md` | Frontend Web UI | React + Vite | Online |
| `khoi-3-flask-backend-api.md` | Flask Backend API | Python + Flask | Online |
| `khoi-4-models-service.md` | Models Service | PyTorch **và** TensorFlow/Keras | Online |
| `khoi-5-model-artifacts.md` | Model Artifacts | `.keras`/`.h5`/`.pth`, `class_names*.json` | Cầu nối |
| `khoi-6-uploads-logs.md` | Uploads / Logs | Mongo + filesystem | Online |
| `khoi-7-training-pipeline.md` | Training Pipeline | Notebook/script | Offline |
| `khoi-8-report-assets.md` | Report Assets | matplotlib | Offline |
| `khoi-9-mongo-flowers-catalog.md` | Flower Catalog API | Node + Mongoose | Online |

## Thư mục `Model/` (chi tiết từng model)

| File | Nội dung |
|---|---|
| `../Model/README.md` | Mục lục + luồng predict → Mongo |
| `../Model/model-flowers_team_best_model4.md` | Default Keras |
| `../Model/model-flowers_team_v7_softmax.md` | Keras + preprocess ResNet |
| `../Model/model-flowers_team_resnet50.md` | ResNet50 `.h5` |

---

## Bảng tương tác giữa tất cả các khối

| Từ khối | → Đến khối | Nội dung |
|---|---|---|
| Actor | Frontend Web UI | File ảnh, chọn model/top_k |
| Frontend Web UI | Flask Backend API | `POST /api/predict`, `GET /api/models` |
| Frontend Web UI | flowers-api (nginx `/flowers-api`) | Chi tiết loài (`GET /api/flowers/:name`) |
| Flask Backend API | Frontend Web UI | JSON response (predictions, meta) |
| Flask Backend API | Models Service | Gọi `predict(image, model_name, top_k)` |
| Flask Backend API | Uploads/Logs / Mongo | Log vận hành, ảnh (tuỳ cấu hình) |
| flowers-api | MongoDB `flower_catalog` | Collection `flowers` |
| Models Service | Flask Backend API | Trả `[{ label, prob }]` top-k |
| Models Service | Model Artifacts | Đọc `.keras`/`.h5`/`.pth`, `class_names*.json` |
| Training Pipeline | Model Artifacts | Xuất weights + file nhãn |
| Training Pipeline | Report Assets | Xuất biểu đồ loss/accuracy, confusion matrix |

---

## Ghi chú cấu trúc repo

```
Deep-Learning/
├── backend/                 → Flask + ModelService + registry
├── backend/mongo-flowers/    → Khối 9 (flowers-api)
├── frontend/               → Khối 2
├── aitraining/artifacts/    → Khối 5 (mount Docker)
└── docker-compose.yml
```

- **Artifact inference**: `aitraining/artifacts/` (`MODEL_ARTIFACTS_ROOT`).
- Mongo thường có **hai DB**: `deep_learning_app` (log Flask), `flower_catalog` (flowers-api).

---