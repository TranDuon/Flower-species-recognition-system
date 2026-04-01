# AI Training — artifact từ teammate

Thư mục này **tách khỏi `backend/`**: chứa model đã train (Keras, v.v.) và nhãn. Flask mặc định đọc từ đây nếu tồn tại `aitraining/artifacts/`.

## Bạn cần copy vào `aitraining/artifacts/`

| File | Mô tả |
|------|--------|
| `best_model.keras` | Model Keras đã train |
| `class_index.csv` | Mapping index → tên class (giữ bản gốc) |
| `class_names.json` | **Sinh từ CSV** — backend chỉ đọc file này |

## Sinh `class_names.json` từ CSV

Từ thư mục `backend`:

```powershell
python scripts\csv_to_class_names.py --csv "..\aitraining\artifacts\class_index.csv" --out "..\aitraining\artifacts\class_names.json"
```

Chỉnh đường dẫn nếu cần. Script hỗ trợ CSV 2 cột `(index, label)` hoặc 1 cột nhãn theo thứ tự class 0,1,2…

## `module_test.py`

Có thể đặt trong `aitraining/scripts/` hoặc giữ ngoài repo — **không** bắt buộc để chạy API.

## PyTorch `.pth`

Nếu sau này có thêm file PyTorch, đặt cùng `aitraining/artifacts/` và khai báo trong `backend/config/models_registry.json`.

## Ghi đè thư mục artifact

```powershell
$env:MODEL_ARTIFACTS_ROOT = "D:\duong-khac\aitraining"
```

(Gốc phải là thư mục **cha** của `artifacts/`, tức cùng cấp với `artifacts/best_model.keras`.)
