# Khối 8 — Report Assets

> **Vị trí trong sơ đồ**: Hộp phía trên bên phải, nhận từ Training Pipeline.  
> **Loại**: Lưu trữ tĩnh offline — không có code chạy, chỉ là kho ảnh biểu đồ.

---

## Định nghĩa

Thư mục chứa **ảnh biểu đồ và bảng số liệu** được xuất ra từ Training Pipeline dùng `matplotlib.savefig()`. Mục đích duy nhất là phục vụ **báo cáo đồ án** — đưa vào Word/LaTeX để minh hoạ quá trình và kết quả huấn luyện.

Không có code nào chạy trong khối này. Không liên quan đến web server hay inference.

---

## File tương ứng

```
training/
└── plots/
    ├── cnn_loss_accuracy.png       → Biểu đồ train/val loss và accuracy theo epoch (CNN)
    ├── cnn_confusion_matrix.png    → Ma trận nhầm lẫn trên test set (CNN)
    ├── resnet_loss_accuracy.png    → Biểu đồ train/val loss và accuracy theo epoch (ResNet18)
    └── resnet_confusion_matrix.png → Ma trận nhầm lẫn trên test set (ResNet18)
```

---

## Cách tạo ra các file này

Trong notebook training, sau khi train xong:

### Biểu đồ Loss / Accuracy

```python
import matplotlib.pyplot as plt

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 4))

# Loss
ax1.plot(train_losses, label="Train Loss")
ax1.plot(val_losses,   label="Val Loss")
ax1.set_title("Loss theo epoch")
ax1.set_xlabel("Epoch")
ax1.legend()

# Accuracy
ax2.plot(train_accs, label="Train Acc")
ax2.plot(val_accs,   label="Val Acc")
ax2.set_title("Accuracy theo epoch")
ax2.set_xlabel("Epoch")
ax2.legend()

plt.tight_layout()
plt.savefig("plots/cnn_loss_accuracy.png", dpi=150)
plt.show()
```

### Confusion Matrix

```python
from sklearn.metrics import confusion_matrix, ConfusionMatrixDisplay

cm = confusion_matrix(all_labels, all_preds)
disp = ConfusionMatrixDisplay(confusion_matrix=cm, display_labels=class_names)

fig, ax = plt.subplots(figsize=(10, 10))
disp.plot(ax=ax, xticks_rotation=45)
plt.title("Confusion Matrix — CNN (Test Set)")
plt.tight_layout()
plt.savefig("plots/cnn_confusion_matrix.png", dpi=150)
plt.show()
```

---

## Ý nghĩa từng biểu đồ

### Biểu đồ Loss / Accuracy (`*_loss_accuracy.png`)

| Đường | Ý nghĩa |
|---|---|
| Train Loss ↘ | Model đang học được từ dữ liệu |
| Val Loss ↘ cùng | Model tổng quát hoá tốt |
| Val Loss ↗ khi Train Loss ↘ | Dấu hiệu **overfitting** — cần dropout / data augmentation |
| Accuracy ↗ | Model ngày càng đoán đúng hơn |

### Confusion Matrix (`*_confusion_matrix.png`)

- Hàng = nhãn thật, Cột = nhãn dự đoán.
- **Đường chéo chính**: số lần dự đoán đúng — càng cao càng tốt.
- **Ô ngoài đường chéo**: số lần nhầm lẫn — ô lớn = cặp nhãn hay bị nhầm nhau.
- Ví dụ: model hay nhầm `daisy` thành `dandelion` → cần thêm data 2 nhãn này.

---

## Mục đích / Tác dụng

- **Bằng chứng trực quan** trong báo cáo: cho thấy model đã được train thật, không chỉ nói suông.
- **Phân tích kết quả**: nhận xét model nào tốt hơn (CNN vs ResNet), epoch nào bắt đầu overfit.
- **Trả lời câu hỏi giảng viên**: "Tại sao chọn model này?" → chỉ vào biểu đồ accuracy.

---

## Tương tác với các khối khác

| Khối | Chiều | Nội dung trao đổi |
|---|---|---|
| Training Pipeline | ← nhận từ | File ảnh được `matplotlib.savefig()` tạo ra khi train xong |
