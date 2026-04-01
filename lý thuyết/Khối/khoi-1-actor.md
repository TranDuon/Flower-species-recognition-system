# Khối 1 — Actor (User)

> **Vị trí trong sơ đồ**: Điểm khởi đầu bên trái, biểu tượng người dùng.  
> **Loại**: Tác nhân bên ngoài — không có code đại diện.

---

## Định nghĩa

Actor là người dùng cuối tương tác trực tiếp với hệ thống thông qua trình duyệt web.  
Không có code nào đại diện cho Actor — đây là điểm khởi đầu của mọi luồng dữ liệu trong hệ thống.

---

## Vai trò

- Cung cấp **đầu vào** cho hệ thống:
  - Ảnh (qua upload file hoặc chụp webcam).
  - Tham số lựa chọn: tên model (CNN/ResNet/Auto), số lượng top-k.
- Nhận **đầu ra** từ hệ thống:
  - Danh sách top-k nhãn + xác suất.
  - Thông tin model đã dùng + latency (ms).

---

## Cách tương tác với hệ thống

Actor **không tương tác trực tiếp** với backend, model, hay bất kỳ khối nào khác ngoài Frontend.  
Mọi thao tác của Actor đều đi qua giao diện trình duyệt (Frontend Web UI).

```
Actor
  ──[Upload image]──────────► Frontend Web UI
  ──[Webcam capture]────────► Frontend Web UI
                               │
                               └──► (xử lý nội bộ hệ thống)
                               │
  ◄──[Kết quả dự đoán top-k]── Frontend Web UI
```

---

## Tương tác với các khối khác

| Khối | Chiều | Nội dung trao đổi |
|---|---|---|
| Frontend Web UI | → gửi đến | File ảnh, lựa chọn model, top_k |
| Frontend Web UI | ← nhận từ | Kết quả dự đoán (label, prob, latency) |

Actor **không** tương tác với: Flask Backend API, Models Service, Model Artifacts, Uploads/Logs, Training Pipeline.
