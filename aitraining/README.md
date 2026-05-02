# AI Training — artifact từ teammate

Thư mục này **tách khỏi `backend/`**: chứa model đã train (Keras, v.v.) và nhãn. Flask mặc định đọc từ đây nếu tồn tại `aitraining/artifacts/`.

## Bạn cần copy vào `aitraining/artifacts/`

| File | Mô tả |
|------|--------|
| `best_model.keras` | Model Keras đã train |
| `class_names.json` | Danh sách nhãn — thứ tự phần tử = index class khi train; backend chỉ đọc file này |

## PyTorch `.pth`

Nếu sau này có thêm file PyTorch, đặt cùng `aitraining/artifacts/` và khai báo trong `backend/config/models_registry.json`.

## Ghi đè thư mục artifact

```powershell
$env:MODEL_ARTIFACTS_ROOT = "D:\duong-khac\aitraining"
```

(Gốc phải là thư mục **cha** của `artifacts/`, tức cùng cấp với `artifacts/best_model.keras`.)
