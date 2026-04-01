# Báo cáo — Model Service (tích hợp inference PyTorch)

**Ngày ghi nhận**: 25/03/2026  
**Mục tiêu**: Thay mock trong `/api/predict` bằng tầng **ModelService** — load model từ file `.pth`, preprocess, forward pass, trả top-k nhãn + xác suất.  
**Trạng thái**: Hoàn thành ✓ (cần đặt file trọng số trong `artifacts/` hoặc chạy script dummy để test)

> Ghi chú: Trong code tên class/file là **`ModelService`** / `model_service.py`. Tài liệu này dùng tên file **`module_service.md`** theo yêu cầu đặt tên báo cáo.

---

## 1. Mục tiêu kỹ thuật

- Tách hoàn toàn logic AI khỏi `routes.py`: Flask chỉ validate HTTP + gọi `predict(image, model_name, top_k)`.
- Đọc cấu hình model từ **`config/models_registry.json`** (đường dẫn weights, kiến trúc, nhãn).
- **Lazy load + cache**: lần đầu gọi model X mới `torch.load`; các request sau dùng model đã nằm RAM.
- `GET /api/models` chỉ trả field công khai (`name`, `version`, `framework`), không lộ đường dẫn file nội bộ.

---

## 2. Cấu trúc thư mục sau thay đổi

```
backend/
├── app.py                          → Khởi tạo ModelService, gắn app.config["MODEL_SERVICE"]
├── requirements.txt                → Thêm torch, torchvision, Pillow
├── config/
│   └── models_registry.json        → Mở rộng: architecture, weights_path, class_names_path, input_size
├── artifacts/
│   ├── class_names.json            → Danh sách nhãn (thứ tự = index class khi train)
│   ├── README.md                   → Hướng dẫn đặt file .pth
│   ├── cnn_v1.pth                  → (do người train cung cấp hoặc script dummy)
│   ├── cnn_v2.pth
│   └── resnet18_v1.pth
├── services/
│   ├── __init__.py
│   ├── model_service.py            → Class ModelService
│   └── model_arch.py               → SmallCNN (cnn_v1, cnn_v2)
├── utils/
│   ├── __init__.py
│   └── image_utils.py              → read_image_rgb(FileStorage) → PIL RGB
├── scripts/
│   └── export_dummy_weights.py     → Xuất .pth ngẫu nhiên để test E2E
└── api/
    └── routes.py                   → predict thật + lọc file; get_models qua ModelService
```

---

## 3. Chi tiết `models_registry.json`

Mỗi phần tử trong `models` có thêm:

| Field | Ý nghĩa |
|-------|---------|
| `architecture` | `"resnet18"` hoặc `"small_cnn"` |
| `weights_path` | Đường dẫn tương đối từ thư mục `backend/` tới file `.pth` |
| `class_names_path` | JSON mảng chuỗi nhãn |
| `input_size` | Cạnh ảnh vuông sau resize (mặc định 224) |

`default` vẫn dùng cho Frontend chọn model mặc định.

---

## 4. Class `ModelService` (`services/model_service.py`)

### API công khai

| Phương thức | Vai trò |
|-------------|---------|
| `list_public_models()` | Trả `{"models": [...], "default": "..."}` cho `GET /api/models` |
| `is_known_model(name)` | Kiểm tra `model_name` có trong registry |
| `get_model_version(name)` | Lấy `version` từ registry (cho JSON response) |
| `predict(image, model_name, top_k)` | Input: `PIL.Image` RGB. Output: `[{"label", "prob"}, ...]` |

### Luồng nội bộ `predict`

1. `_ensure_loaded(model_name)`  
   - Đọc `class_names.json` → `num_classes`  
   - `_build_model(architecture, num_classes)`  
   - `_load_weights(path)` — hỗ trợ `state_dict`, dict có key `state_dict`, hoặc cả `nn.Module` đã save  
   - Tạo `transforms`: Resize → ToTensor → Normalize ImageNet  
   - Lưu `(model, class_names, transform)` vào `_cache`
2. `tensor = transform(image).unsqueeze(0)`
3. `torch.no_grad()` → `logits` → `softmax` → `topk`
4. Ánh xạ index → chuỗi nhãn, làm tròn `prob` 4 chữ số thập phân

---

## 5. Kiến trúc mạng (`services/model_arch.py`)

- **`SmallCNN`**: CNN nhỏ nhiều lớp Conv + BN + ReLU + AdaptiveAvgPool + Linear. Dùng cho `cnn_v1`, `cnn_v2` khi `architecture` là `small_cnn`.
- **`resnet18`**: `torchvision.models.resnet18(weights=None)`, thay `fc` thành `Linear(512, num_classes)`.

**Lưu ý**: Kiến trúc trong repo phải **khớp** với lúc train; nếu khác, cần sửa `model_arch.py` hoặc đổi `architecture` / pipeline load cho đúng checkpoint.

---

## 6. `utils/image_utils.py`

- `read_image_rgb(file_storage)`: `Image.open(stream).convert("RGB")` — dùng cho upload multipart từ Flask.

---

## 7. Thay đổi `api/routes.py`

### `GET /api/models`

- Trước: đọc trực tiếp file JSON registry.  
- Sau: `jsonify(_model_svc().list_public_models())` — ẩn field nội bộ.

### `POST /api/predict`

- Kiểm tra: có file, tên file không rỗng, đuôi trong `{jpg, jpeg, png, webp}`, kích thước ≤ 10MB.
- `top_k` parse int, lỗi → `INVALID_TOP_K`.
- `model_name` phải `is_known_model`.
- Đọc ảnh PIL + `image.load()` — lỗi → `INVALID_IMAGE`.
- Gọi `svc.predict(image, model_name, top_k)`:
  - `FileNotFoundError` → **503** `MODEL_WEIGHTS_MISSING`
  - `ValueError` → **400** `PREDICT_ERROR`
  - `RuntimeError` (vd. `load_state_dict`) → **500** `MODEL_LOAD_ERROR`
- Response giữ schema: `model`, `predictions`, `meta.latency_ms`, `meta.top_k`, `meta.image_size`.

---

## 8. Thay đổi `app.py`

```python
from services.model_service import ModelService

BASE = os.path.dirname(os.path.abspath(__file__))
REGISTRY = os.path.join(BASE, "config", "models_registry.json")
app.config["MODEL_SERVICE"] = ModelService(REGISTRY, BASE)
```

---

## 9. Dependencies (`requirements.txt`)

Đã thêm (tối thiểu):

- `Pillow`
- `torch>=2.0.0`
- `torchvision>=0.15.0`

---

## 10. Script test nhanh (`scripts/export_dummy_weights.py`)

- Đọc `models_registry.json` + `artifacts/class_names.json`.
- Với từng model, build mạng tương ứng và `torch.save(state_dict)` ra đúng `weights_path`.
- **Không** thay thế model đã train — chỉ để kiểm tra luồng API khi chưa có file thật.

Chạy từ thư mục `backend`:

```powershell
python scripts/export_dummy_weights.py
```

---

## 11. Cách chạy

```powershell
cd "c:\project 2026\Deep-Learning\backend"
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Đảm bảo đủ file `.pth` trong `artifacts/` (hoặc chạy script dummy ở mục 10).

---

## 12. Kiểm tra nhanh

| Kiểm tra | Kỳ vọng |
|-----------|---------|
| `GET /api/models` | Chỉ có `name`, `version`, `framework` + `default` |
| `POST /api/predict` không có `.pth` | 503 `MODEL_WEIGHTS_MISSING` |
| `POST /api/predict` có `.pth` + ảnh hợp lệ | 200 + `predictions` top-k |
| Upload sai định dạng / quá 10MB | 400 với mã lỗi tương ứng |

---

## 13. Mô tả kiến trúc (dùng cho báo cáo)

**ModelService** là tầng inference Python + PyTorch nằm trong cùng process với Flask. Nó đọc cấu hình tập trung từ registry, load trọng số theo từng `model_name`, chuẩn hóa ảnh theo chuẩn ImageNet và trả về danh sách xác suất đã softmax. Flask đóng vai **orchestrator**: validate request multipart, chuyển bytes thành PIL Image, gọi service, đo thời gian và đóng gói JSON thống nhất cho Frontend. Việc tách lớp giúp sau này thay đổi kiến trúc mạng hoặc đường dẫn artifact mà không cần sửa logic HTTP chi tiết trong nhiều endpoint.
