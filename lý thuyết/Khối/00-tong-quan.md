# Tổng quan — Các khối trong sơ đồ luồng hệ thống

Folder này chứa tài liệu chi tiết cho từng khối trong sơ đồ `Luồng.drawio`.  
Mỗi file mô tả: định nghĩa, file tương ứng, cách xây dựng, cách hoạt động, mục đích, và tương tác.

---

## Sơ đồ luồng tổng quan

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

## Danh sách file trong folder này

| File | Khối | Công nghệ | Online/Offline |
|---|---|---|---|
| `khoi-1-actor.md` | Actor (User) | — | Online |
| `khoi-2-frontend-web-ui.md` | Frontend Web UI | React.js + Vite | Online |
| `khoi-3-flask-backend-api.md` | Flask Backend API | Python + Flask | Online |
| `khoi-4-models-service.md` | Models Service (Inference) | Python + PyTorch | Online |
| `khoi-5-model-artifacts.md` | Model Artifacts | File tĩnh (.pth, .json) | Cầu nối |
| `khoi-6-uploads-logs.md` | Uploads / Logs | Python logging | Online (ghi) |
| `khoi-7-training-pipeline.md` | Training Pipeline (CNN/ResNet) | Python + Jupyter | Offline |
| `khoi-8-report-assets.md` | Report Assets | matplotlib | Offline |

---

## Bảng tương tác giữa tất cả các khối

| Từ khối | → Đến khối | Nội dung |
|---|---|---|
| Actor | Frontend Web UI | File ảnh, chọn model/top_k |
| Frontend Web UI | Flask Backend API | `POST /api/predict`, `GET /api/models` |
| Flask Backend API | Frontend Web UI | JSON response (predictions, meta) |
| Flask Backend API | Models Service | Gọi `predict(image, model_name, top_k)` |
| Flask Backend API | Uploads/Logs | Lưu ảnh upload (optional) |
| Models Service | Flask Backend API | Trả `[{ label, prob }]` top-k |
| Models Service | Model Artifacts | Đọc `.pth`, `class_names.json`, `preprocess.json` |
| Models Service | Uploads/Logs | Ghi log latency (optional) |
| Training Pipeline | Model Artifacts | Xuất `.pth`, `class_names.json`, `preprocess.json` |
| Training Pipeline | Report Assets | Xuất biểu đồ loss/accuracy, confusion matrix |

---

## Ghi chú về folder `training/` vs `backend/`

```
Deep-Learning/
├── backend/      → Khối 3 + 4 + 5 + 6  (online, chạy khi demo)
├── frontend/     → Khối 2               (online, chạy khi demo)
└── training/     → Khối 7 + 8           (offline, chạy trước khi demo)
```

- **Online**: cần chạy cùng lúc khi demo.  
- **Offline**: chạy một lần trước, xuất file, không cần giữ chạy.  
- **Model Artifacts** (`backend/artifacts/`) là điểm giao nhau duy nhất giữa offline và online.
