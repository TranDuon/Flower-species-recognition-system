## Khung project backend (tổng quát, chưa có code chi tiết)

Khung này map trực tiếp với các box trong sơ đồ kiến trúc (draw.io + mermaid).  
Bạn có thể mở file này riêng khi tạo thư mục/backend để dễ theo dõi.

> **Lưu ý kiến trúc**: `training/` được đặt ở root (`Deep-Learning/training/`), **không** nằm trong `backend/`.  
> Lý do: training là pipeline offline, hoàn toàn độc lập với web server — tách ra để rõ vai trò và dễ phân công nhóm.

```text
Deep-Learning/
├─ backend/                      ← Flask server + inference (online)
│  ├─ app.py
│  │   → Khởi tạo Flask app, đăng ký các route API, chạy server.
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
│  │   └─ model_service.py      → Lớp chịu trách nhiệm:
│  │                              - Đọc model registry
│  │                              - Load CNN/ResNet
│  │                              - Hàm predict(image, model_name, top_k)
│  │
│  ├─ config/                   # Cấu hình & metadata
│  │   ├─ __init__.py
│  │   ├─ models_registry.json  → Danh sách model (cnn_v1, resnet18_v1, đường dẫn .pth, preprocess,…)
│  │   └─ settings.py           → Các biến đường dẫn: thư mục artifacts, uploads, logs,...
│  │
│  ├─ artifacts/                # Box: Model Artifacts (.pt/.pth/.h5, class_names.json, preprocess.json)
│  │   ├─ cnn_v1.pth            → (team train xuất ra rồi copy vào đây)
│  │   ├─ resnet18_v1.pth
│  │   ├─ class_names.json
│  │   ├─ cnn_preprocess.json
│  │   └─ resnet_preprocess.json
│  │
│  ├─ uploads/                  # Box: Uploads/Logs (optional – lưu ảnh upload nếu muốn)
│  │
│  ├─ logs/                     # Lưu file log text (optional)
│  │
│  └─ utils/                    # Tiện ích chung
│      ├─ __init__.py
│      ├─ image_utils.py        → Hàm đọc ảnh từ request, chuyển RGB, resize…
│      └─ logging_utils.py      → Hàm setup logging
│
└─ training/                     ← Pipeline offline (không chạy trong web)
   ├─ train_cnn.ipynb            → Notebook train CNN
   ├─ train_resnet.ipynb         → Notebook train ResNet
   └─ plots/                     → Biểu đồ loss/accuracy, confusion matrix (dùng cho báo cáo)
```

> **Triển khai hiện tại (nhóm)**  
> - Artifact inference nằm dưới **`aitraining/artifacts/`** (Compose mount vào backend qua `MODEL_ARTIFACTS_ROOT`).  
> - Catalog loài hoa (MongoDB) do service **`backend/mongo-flowers/`** (Docker `flowers-api`), không nằm trong Flask app chính.  
> - Registry thực tế: **`backend/config/models_registry.json`** — có thể trỏ tới `.keras`/`.h5` và TensorFlow/Keras preprocess.

> **Luồng bàn giao model**: notebook/script train → xuất weights + `class_names*.json` → đặt vào **`aitraining/artifacts/`** → cập nhật **`models_registry.json`** → rebuild image backend khi đổi registry.

