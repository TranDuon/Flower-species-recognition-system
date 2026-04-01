# Khối 4 — Models Service (Inference Layer)

> **Vị trí trong sơ đồ**: Hộp bên phải, nhận từ Flask và đọc từ Model Artifacts.  
> **Công nghệ**: Python + PyTorch  
> **Loại**: Online — được khởi tạo khi Flask server khởi động, chạy cùng server.

---

## Định nghĩa

Tầng xử lý AI, viết bằng **Python + PyTorch**. Chịu trách nhiệm load model từ file `.pth`, preprocess ảnh đúng theo cấu hình từng model, chạy inference (forward pass), áp softmax, và trả về top-k kết quả. Đây là **"bộ não"** của hệ thống — nơi duy nhất thực sự "hiểu" ảnh.

---

## File tương ứng

```
backend/
├── services/
│   ├── __init__.py
│   └── model_service.py    → Class ModelService: load, cache, preprocess, predict
└── utils/
    ├── __init__.py
    ├── image_utils.py       → Đọc ảnh từ bytes/PIL, resize, chuyển Tensor
    └── logging_utils.py     → Ghi log latency, tên model, kết quả top-1
```

---

## Cách xây dựng

```bash
# Cài dependencies cần thiết
pip install torch torchvision pillow
```

### `services/model_service.py` — Class chính

```python
import json
import torch
import torch.nn.functional as F
from torchvision import transforms
from PIL import Image

class ModelService:
    def __init__(self, registry_path: str):
        with open(registry_path) as f:
            self.registry = json.load(f)
        self.model_cache = {}      # { model_name: (model, config) }

    def _load_model(self, model_name: str):
        """Load model lần đầu và cache vào RAM."""
        if model_name not in self.model_cache:
            config = self.registry[model_name]
            model = torch.load(config["artifact_path"], map_location="cpu")
            model.eval()
            self.model_cache[model_name] = (model, config)
        return self.model_cache[model_name]

    def predict(self, image: Image.Image, model_name: str, top_k: int = 3):
        model, config = self._load_model(model_name)

        # Preprocess theo config của từng model
        tensor = self._preprocess(image, config["preprocess"])

        # Inference
        with torch.no_grad():
            logits = model(tensor.unsqueeze(0))   # [1, num_classes]
            probs  = F.softmax(logits, dim=1)[0]  # [num_classes]

        # Lấy top-k
        top_probs, top_idxs = torch.topk(probs, top_k)
        class_names = config["class_names"]
        return [
            { "label": class_names[i], "prob": round(p.item(), 4) }
            for i, p in zip(top_idxs, top_probs)
        ]

    def _preprocess(self, image: Image.Image, cfg: dict) -> torch.Tensor:
        transform = transforms.Compose([
            transforms.Resize(cfg["resize"]),
            transforms.CenterCrop(cfg["center_crop"]),
            transforms.ToTensor(),
            transforms.Normalize(cfg["normalize_mean"], cfg["normalize_std"]),
        ])
        return transform(image.convert(cfg["color_mode"]))
```

---

## Cách hoạt động

### Khởi động (một lần duy nhất khi Flask start)
1. `app.py` tạo instance: `model_svc = ModelService("config/models_registry.json")`.
2. Đọc `models_registry.json` → biết có những model nào và đường dẫn file `.pth`.
3. **Chưa load model vào RAM** — chờ khi có request thực sự.

### Lần đầu nhận predict với model X
1. `_load_model("cnn_v1")` → `torch.load("artifacts/cnn_v1.pth")`.
2. Gọi `model.eval()` → chuyển sang chế độ inference (tắt dropout, batchnorm dùng running stats).
3. Lưu vào `self.model_cache["cnn_v1"]`.
4. **Lần sau dùng lại** — lấy từ cache, không đọc file nữa → nhanh hơn đáng kể.

### Mỗi request predict
```
image_rgb (PIL Image)
    ↓
_preprocess():
  - Resize(256) → CenterCrop(224) → ToTensor() → Normalize(mean, std)
    ↓
tensor shape: [1, 3, 224, 224]  (batch=1, channel=3, H=224, W=224)
    ↓
model(tensor) → logits shape: [1, num_classes]  (ví dụ [1, 102])
    ↓
softmax(logits) → probs: [num_classes]  (tổng = 1.0)
    ↓
torch.topk(probs, k=3) → top 3 chỉ số + xác suất
    ↓
class_names[idx] → nhãn tiếng Anh
    ↓
return [{"label": "daisy", "prob": 0.72}, ...]
```

---

## Mục đích / Tác dụng

| Mục đích | Giải thích |
|---|---|
| **Tách bạch AI khỏi API** | `routes.py` chỉ cần gọi `predict()`, không cần biết PyTorch hay TensorFlow |
| **Hỗ trợ đa model** | Thêm model mới chỉ cần đăng ký vào registry, không sửa code service |
| **Tối ưu hiệu suất** | Cache model trong RAM — request từ thứ 2 trở đi không tốn thời gian load file |
| **Chuẩn hoá output** | Bất kể model nào, đầu ra luôn là `[{ label, prob }]` — Flask không cần biết chi tiết |
| **Preprocess đúng model** | Mỗi model có thể dùng input size, mean/std khác nhau — đọc từ `preprocess.json` |

---

## Tương tác với các khối khác

| Khối | Chiều | Nội dung trao đổi |
|---|---|---|
| Flask Backend API | ← nhận từ | `image_rgb` (PIL Image), `model_name` (str), `top_k` (int) |
| Flask Backend API | → trả về | `[{ "label": str, "prob": float }]` — list top-k |
| Model Artifacts | ← đọc từ | File `.pth` (trọng số), `class_names.json`, `preprocess.json` |
| Uploads/Logs | → ghi vào | Log latency inference, model đã dùng (optional) |
