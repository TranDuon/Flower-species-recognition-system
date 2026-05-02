# Khối 4 — Models Service (Inference Layer)

> **Vị trí trong sơ đồ**: Giữa Flask và Model Artifacts; nhận PIL Image + `model_name`, trả top-k nhãn.  
> **Công nghệ**: **Python — PyTorch và TensorFlow/Keras** (chọn nhánh theo `framework` trong registry).  
> **Loại**: Online — singleton/cache trong tiến trình Gunicorn.

---

## Định nghĩa

`ModelService` (`backend/services/model_service.py`) đọc **`backend/config/models_registry.json`**, resolve đường dẫn file dưới **`MODEL_ARTIFACTS_ROOT`** (local hoặc Docker: **`/app/aitraining`**).  
Với mỗi model:

- **PyTorch**: load `.pth`, transform torchvision, softmax, top-k.
- **Keras**: load `.keras` hoặc `.h5`, preprocess theo `keras_preprocess` (scale / ImageNet ResNet / ResNet50), softmax nếu cần, top-k.

Đầu ra luôn chuẩn hoá: **`[{"label": str, "prob": float}, ...]`**.

Chi tiết **từng model đăng ký** (preprocess, file nhãn, artifact): xem **`lý thuyết/Model/`**.

---

## File tương ứng

```
backend/
├── services/
│   ├── model_service.py    → ModelService: registry, cache torch/keras, predict
│   └── model_arch.py       → Kiến trúc CNN nhỏ (PyTorch) khi dùng
├── config/
│   └── models_registry.json → Danh sách model (name, framework, weights_path, …)
└── utils/
    └── image_utils.py       → Đọc ảnh multipart → PIL RGB
```

---

## Registry — các trường quan trọng

| Trường | Ý nghĩa |
|--------|---------|
| `name` | `model_name` gửi từ frontend |
| `framework` | `pytorch` hoặc `keras` |
| `weights_path` | Đường dẫn tương đối trong `MODEL_ARTIFACTS_ROOT` (vd. `artifacts/team_best_model4.keras`) |
| `class_names_path` | JSON mảng nhãn theo đúng thứ tự output |
| `input_size` | Cạnh vuông input (thường 224) |
| `keras_preprocess` | Tuỳ chọn: `imagenet_resnet`, `imagenet_resnet50`; không có → nhánh scale `/255` |

---

## Cách hoạt động (tóm tắt)

1. Flask `POST /api/predict` → đọc ảnh → `ModelService.predict(image, model_name, top_k)`.
2. Lần đầu với model X: load weights + class names vào cache RAM.
3. Nhánh PyTorch hoặc Keras → logits/prob → map index → **`label`** tiếng Anh.

---

## Mục đích

| Mục đích | Giải thích |
|----------|------------|
| Đa framework | Cùng API Flask, khác backend inference |
| Cache | Giảm latency sau request đầu |
| Chuẩn hoá output | Frontend không phụ thuộc TensorFlow hay PyTorch |

---

## Tương tác

| Khối | Trao đổi |
|------|-----------|
| Flask Backend API | PIL Image, `model_name`, `top_k` → list predictions |
| Model Artifacts | Đọc file weights + `class_names*.json` |
| Flower Catalog (Mongo) | **Gián tiếp**: nhãn predict được frontend gửi sang `flowers-api` (không qua ModelService) |

---

## Tham chiếu

- **`lý thuyết/Model/README.md`** — mục lục model.
- **`model-flowers_team_*.md`** — chi tiết từng entry hiện có trong registry.
