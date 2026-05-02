# Khối 5 — Model Artifacts

> **Vị trí trong sơ đồ**: Kho file — nhận từ Training Pipeline (offline), cấp cho Models Service (online).  
> **Loại**: Lưu trữ tĩnh — không có logic runtime trong thư mục artifact.

---

## Định nghĩa

Tập file **trọng số model** và **metadata nhãn / preprocess** để inference. Trong repo hiện tại, inference đọc từ **`aitraining/artifacts/`** (biến môi trường **`MODEL_ARTIFACTS_ROOT`**).

Docker Compose **mount** `./aitraining:/app/aitraining:ro` vào backend → chỉnh `class_names.json` hoặc thêm weights **không cần rebuild image** (nhưng đăng ký model mới trong `models_registry.json` vẫn nằm trong image backend → **cần rebuild** khi đổi registry trong image).

---

## Cấu trúc điển hình (`aitraining/artifacts/`)

| Loại file | Ví dụ | Vai trò |
|-----------|-------|---------|
| Keras SavedModel | `team_best_model4.keras` | Weights model default |
| Keras HDF5 | `team_resnet50_flower.h5` | Weights ResNet50 |
| JSON nhãn Oxford | `class_names.json` | 102 nhãn tiếng Anh — seed Mongo + model default |
| JSON nhãn TF pipeline | `class_names_tf_image_dataset_order.json` | Nhãn cho model train theo `image_dataset_from_directory` |

Đường dẫn trong **`models_registry.json`** thường là `artifacts/<tên_file>` (relative to `MODEL_ARTIFACTS_ROOT`).

---

## Luồng bàn giao (Training → Deploy)

```
Notebook/script train (offline)
    → export *.keras / *.h5 / *.pth
    → export class_names*.json đúng thứ tự lớp
    → copy vào aitraining/artifacts/
    → cập nhật backend/config/models_registry.json
    → docker compose build backend (nếu đổi registry trong image)
    → docker compose run flowers-api seed.mjs (nếu đổi class_names dùng cho catalog)
```

---

## Lưu ý Git / nhóm

- File weights **rất lớn** → thường **không commit**; dùng Git LFS hoặc chia sẻ ngoài repo.
- Hai file **`class_names.json`** và **`class_names_tf_image_dataset_order.json`** có thể **khác thứ tự** → ảnh hưởng tra cứu Mongo catalog (xem `lý thuyết/Model/model-flowers_team_v7_softmax.md`).

---

## Tương tác

| Khối | Chiều |
|------|--------|
| Models Service | ← đọc weights + JSON nhãn |
| Training Pipeline | → xuất file vào `aitraining/artifacts/` |
| flowers-api (seed) | ← đọc `class_names.json` (theo `CLASS_NAMES_PATH` trong Compose) |
