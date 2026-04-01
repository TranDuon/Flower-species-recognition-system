# Khối 5 — Model Artifacts

> **Vị trí trong sơ đồ**: Hình trụ (database) ở giữa, nhận từ Training Pipeline, cấp cho Models Service.  
> **Loại**: Lưu trữ tĩnh — không có code logic, chỉ là kho file.

---

## Định nghĩa

Thư mục lưu trữ tĩnh chứa **toàn bộ tài nguyên cần thiết để chạy inference**: trọng số model đã train, danh sách nhãn phân loại, và cấu hình tiền xử lý ảnh. Đây là **sản phẩm đầu ra** của Training Pipeline và là **đầu vào** của Models Service.

Không có code nào chạy trong khối này — đây là kho file trung gian kết nối phần offline (training) với phần online (inference).

---

## File tương ứng

```
backend/
└── artifacts/
    ├── cnn_v1.pth              → Trọng số model CNN (PyTorch state_dict)
    ├── resnet18_v1.pth         → Trọng số model ResNet18 fine-tuned (PyTorch)
    ├── class_names.json        → Danh sách tên nhãn theo thứ tự index
    ├── cnn_preprocess.json     → Cấu hình tiền xử lý ảnh cho CNN
    └── resnet_preprocess.json  → Cấu hình tiền xử lý ảnh cho ResNet18
```

---

## Chi tiết từng file

### `*.pth` — Trọng số model (PyTorch)

File nhị phân chứa toàn bộ trọng số (weights & biases) của model sau khi train.  
Được tạo ra bởi:

```python
# Trong training notebook
torch.save(model.state_dict(), "cnn_v1.pth")
```

Được đọc bởi Models Service:

```python
model = torch.load("backend/artifacts/cnn_v1.pth", map_location="cpu")
model.eval()
```

---

### `class_names.json` — Danh sách nhãn

Ánh xạ từ **index** (số nguyên đầu ra của model) sang **tên nhãn** (chuỗi).

```json
["daisy", "dandelion", "rose", "sunflower", "tulip"]
```

- Index 0 → `"daisy"`, index 1 → `"dandelion"`, v.v.
- Thứ tự phải khớp chính xác với thứ tự nhãn trong dataset khi train.

---

### `cnn_preprocess.json` / `resnet_preprocess.json` — Cấu hình tiền xử lý

Mỗi model có thể yêu cầu input size và giá trị normalize khác nhau.  
Lưu vào JSON để Models Service đọc và áp đúng transform.

```json
{
  "input_size": 224,
  "resize": 256,
  "center_crop": 224,
  "normalize_mean": [0.485, 0.456, 0.406],
  "normalize_std":  [0.229, 0.224, 0.225],
  "color_mode": "RGB"
}
```

| Trường | Ý nghĩa |
|---|---|
| `resize` | Resize ảnh về chiều ngắn nhất = giá trị này |
| `center_crop` | Cắt giữa ảnh về kích thước vuông này |
| `normalize_mean` | Giá trị mean từng kênh RGB để normalize |
| `normalize_std` | Giá trị std từng kênh RGB để normalize |
| `color_mode` | Đảm bảo ảnh được chuyển sang RGB trước khi xử lý |

---

## Luồng bàn giao (Training → Backend)

```
training/train_cnn.ipynb  (chạy offline)
    │
    ├─ torch.save(model.state_dict(), "cnn_v1.pth")
    ├─ json.dump(class_names, open("class_names.json", "w"))
    └─ json.dump(preprocess_cfg, open("cnn_preprocess.json", "w"))
    │
    ▼
Copy 3 file vào: backend/artifacts/
    │
    ▼
Cập nhật backend/config/models_registry.json:
{
  "cnn_v1": {
    "artifact_path": "artifacts/cnn_v1.pth",
    "classes_path":  "artifacts/class_names.json",
    "preprocess_path": "artifacts/cnn_preprocess.json",
    "version": "1.0.0",
    "framework": "pytorch"
  }
}
    │
    ▼
Khởi động lại Flask → Models Service tự load khi có request đầu tiên
```

---

## Lưu ý quan trọng

- File `.pth` có thể **rất lớn** (ResNet18 ≈ 45MB, CNN tự build ≈ vài MB đến vài chục MB).  
  → Không commit file `.pth` vào git — thêm `artifacts/*.pth` vào `.gitignore`.
- `class_names.json` phải **khớp thứ tự** với `ImageFolder` hoặc `Dataset` khi train.  
  → Nếu sai thứ tự → model dự đoán sai nhãn dù accuracy trên tập test cao.

---

## Tương tác với các khối khác

| Khối | Chiều | Nội dung trao đổi |
|---|---|---|
| Models Service | → cấp cho | File `.pth`, `class_names.json`, `preprocess.json` (đọc lúc load model) |
| Training Pipeline | ← nhận từ | 3 file được xuất ra bởi notebook khi train xong |
