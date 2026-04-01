# Khối 7 — Training Pipeline / CNN/ResNet (Offline)

> **Vị trí trong sơ đồ**: Hộp phía trên bên phải, trong vùng "Offline".  
> **Công nghệ**: Python + PyTorch + Jupyter Notebook  
> **Loại**: Offline — chạy một lần để tạo model, không liên quan đến web server.

---

## Định nghĩa

Pipeline huấn luyện model chạy **hoàn toàn offline**, độc lập với Flask server và React frontend. Viết bằng **Python + PyTorch** trong Jupyter Notebook. Đây là nơi model được "học" từ dữ liệu trước khi đưa vào hệ thống web.

Training Pipeline **không bao giờ được gọi** trong quá trình demo web — nó chỉ chạy một lần để sản sinh ra file `.pth`.

---

## File tương ứng

```
training/
├── train_cnn.ipynb         → Notebook train CNN tự xây dựng từ đầu
├── train_resnet.ipynb      → Notebook fine-tune ResNet18 pretrained
└── plots/                  → Biểu đồ loss/accuracy, confusion matrix xuất ra
```

---

## Cách xây dựng

```bash
# Cài dependencies cho training
pip install torch torchvision matplotlib scikit-learn jupyter

# Mở Jupyter Notebook
jupyter notebook
# Hoặc mở trực tiếp trong Cursor/VS Code với extension Jupyter
```

---

## Quy trình huấn luyện (9 bước)

```
Bước 1: Load dataset
  - Dùng torchvision.datasets.ImageFolder
  - Cấu trúc thư mục: data/train/daisy/, data/train/rose/, ...
        ↓
Bước 2: Chia train / val / test
  - Ví dụ: 70% train, 15% val, 15% test
  - Dùng torch.utils.data.random_split
        ↓
Bước 3: Định nghĩa transform (augmentation + normalize)
  - Train: RandomResizedCrop, RandomHorizontalFlip, ToTensor, Normalize
  - Val/Test: Resize(256), CenterCrop(224), ToTensor, Normalize
        ↓
Bước 4: Định nghĩa model
  - CNN: tự viết các lớp Conv2d → BatchNorm → ReLU → MaxPool → FC
  - ResNet: torchvision.models.resnet18(pretrained=True) → thay FC layer
        ↓
Bước 5: Train loop (nhiều epoch)
  for epoch in range(num_epochs):
      for batch in train_loader:
          optimizer.zero_grad()
          outputs = model(images)
          loss = criterion(outputs, labels)   # CrossEntropyLoss
          loss.backward()
          optimizer.step()
      → Ghi train_loss, val_loss, val_accuracy mỗi epoch
        ↓
Bước 6: Vẽ biểu đồ loss / accuracy
  - matplotlib → plots/cnn_loss_accuracy.png
        ↓
Bước 7: Đánh giá trên test set
  - Tính accuracy, precision, recall, F1
  - Vẽ confusion matrix → plots/cnn_confusion_matrix.png
        ↓
Bước 8: Xuất model + metadata
  torch.save(model.state_dict(), "cnn_v1.pth")
  json.dump(class_names, open("class_names.json", "w"))
  json.dump(preprocess_cfg, open("cnn_preprocess.json", "w"))
        ↓
Bước 9: Bàn giao sang backend
  Copy 3 file → backend/artifacts/
  Cập nhật backend/config/models_registry.json
```

---

## Chi tiết từng notebook

### `train_cnn.ipynb` — CNN tự xây dựng

Xây model từ đầu bằng các lớp PyTorch cơ bản:

```python
class CNN(nn.Module):
    def __init__(self, num_classes):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 32, 3, padding=1), nn.BatchNorm2d(32), nn.ReLU(),
            nn.MaxPool2d(2),
            nn.Conv2d(32, 64, 3, padding=1), nn.BatchNorm2d(64), nn.ReLU(),
            nn.MaxPool2d(2),
            nn.Conv2d(64, 128, 3, padding=1), nn.BatchNorm2d(128), nn.ReLU(),
            nn.AdaptiveAvgPool2d((4, 4))
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Linear(128 * 4 * 4, 256), nn.ReLU(), nn.Dropout(0.5),
            nn.Linear(256, num_classes)
        )

    def forward(self, x):
        return self.classifier(self.features(x))
```

---

### `train_resnet.ipynb` — Fine-tune ResNet18

Dùng model pretrained trên ImageNet, thay đổi lớp cuối:

```python
from torchvision import models

model = models.resnet18(pretrained=True)

# Đóng băng tất cả tầng (chỉ train FC layer mới)
for param in model.parameters():
    param.requires_grad = False

# Thay FC layer cuối
model.fc = nn.Linear(model.fc.in_features, num_classes)
# Chỉ param trong model.fc mới được cập nhật
```

**Ưu điểm**: nhanh hơn nhiều vì không cần học lại feature extractor từ đầu.

---

## Mục đích / Tác dụng

| Mục đích | Giải thích |
|---|---|
| **Tạo trọng số model** | File `.pth` là thứ duy nhất web server cần từ training |
| **Tạo metrics cho báo cáo** | Biểu đồ loss/accuracy, confusion matrix, accuracy số liệu |
| **Độc lập hoàn toàn** | Có thể train trên máy khác (GPU server, Google Colab) rồi copy file sang |
| **Tách bạch train vs deploy** | Backend không cần dataset, không cần trainer — chỉ cần file `.pth` |

---

## Tương tác với các khối khác

| Khối | Chiều | Nội dung trao đổi |
|---|---|---|
| Model Artifacts | → xuất sang | `*.pth`, `class_names.json`, `*_preprocess.json` |
| Report Assets | → xuất sang | `plots/*.png` — biểu đồ loss, accuracy, confusion matrix |
