# Khối 6 — Uploads / Logs (Optional)

> **Vị trí trong sơ đồ**: Hình trụ bên phải, nhận từ Models Service.  
> **Loại**: Lưu trữ phụ — tuỳ chọn, không ảnh hưởng đến luồng chính.

---

## Định nghĩa

Thư mục lưu trữ phụ, **hoàn toàn tuỳ chọn**. Ghi lại ảnh người dùng đã upload và log các request (model dùng, latency, kết quả, lỗi) để phục vụ debug, thống kê, và trình bày demo.

Hệ thống **vẫn hoạt động bình thường** nếu không có khối này — luồng predict vẫn chạy từ đầu đến cuối.

---

## File tương ứng

```
backend/
├── uploads/                    → Ảnh người dùng upload (lưu nếu bật tính năng này)
│   └── 2026-03-11_143022.jpg   → Tên file theo timestamp để tránh trùng
│
├── logs/                       → File log text
│   └── app.log                 → Ghi log theo định dạng chuẩn Python logging
│
└── utils/
    └── logging_utils.py        → Hàm setup Python logging handler
```

---

## Cách xây dựng

### `utils/logging_utils.py`

```python
import logging
import os

def setup_logger(log_dir: str = "logs", log_file: str = "app.log"):
    os.makedirs(log_dir, exist_ok=True)
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s | %(levelname)s | %(message)s",
        handlers=[
            logging.FileHandler(os.path.join(log_dir, log_file)),
            logging.StreamHandler()   # cũng in ra terminal
        ]
    )
    return logging.getLogger(__name__)

logger = setup_logger()
```

### Ghi log trong `routes.py`

```python
from utils.logging_utils import logger

@api_blueprint.route("/predict", methods=["POST"])
def predict():
    start = time.time()
    # ... xử lý ...
    latency = round((time.time() - start) * 1000)

    logger.info(f"model={model_name} | top_k={top_k} | latency={latency}ms | top1={result[0]['label']}")
    return jsonify(response)
```

### Lưu ảnh upload trong `routes.py`

```python
import uuid
from datetime import datetime

def save_upload(file):
    os.makedirs("uploads", exist_ok=True)
    filename = f"{datetime.now().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:6]}.jpg"
    file.save(os.path.join("uploads", filename))
```

---

## Cách hoạt động

### Phần Uploads
1. Sau khi validate ảnh thành công trong `routes.py`.
2. Gọi `save_upload(file)` — lưu ảnh vào `uploads/` với tên file = timestamp + uuid.
3. Không ảnh hưởng đến tốc độ response (ghi file rất nhanh, dưới 5ms).

### Phần Logs
Log được ghi **tự động** sau mỗi request. Mỗi dòng log chứa:
- Thời điểm (timestamp).
- Tên model được gọi.
- Giá trị top_k.
- Latency (ms).
- Kết quả dự đoán top-1.
- Lỗi nếu có (INVALID_FILE, MODEL_NOT_FOUND, v.v.).

Ví dụ nội dung file `app.log`:
```
2026-03-11 14:30:22 | INFO  | model=resnet18_v1 | top_k=3 | latency=41ms | top1=daisy
2026-03-11 14:31:05 | INFO  | model=cnn_v1      | top_k=5 | latency=18ms | top1=rose
2026-03-11 14:31:44 | ERROR | INVALID_FILE: File size exceeds 10MB limit
```

---

## Mục đích / Tác dụng

| Mục đích | Giải thích |
|---|---|
| **Debug** | Khi có lỗi, xem lại ảnh người dùng đã gửi và kết quả tại thời điểm đó |
| **Thống kê** | Biết model nào được dùng nhiều nhất, ảnh nào model hay nhầm |
| **Demo** | Trình bày file log cho thấy hệ thống đã chạy thật với nhiều request |
| **Cải thiện dataset** | Ảnh trong `uploads/` có thể dùng để mở rộng tập train sau này |

---

## Tương tác với các khối khác

| Khối | Chiều | Nội dung trao đổi |
|---|---|---|
| Flask Backend API | ← nhận lệnh từ | Lưu ảnh upload sau khi validate thành công |
| Models Service | ← nhận lệnh từ | Ghi log latency + kết quả inference |
