# Thư mục `lý thuyết/` — chỉ mục tài liệu

Tài liệu mô tả kiến trúc và luồng hệ thống nhận diện hoa (đồng bộ code trong repo).

| Đường dẫn | Nội dung |
|-----------|----------|
| **[Model/README.md](./Model/README.md)** | **Theo từng model inference** đăng ký trong `models_registry.json` |
| **[Luồng.drawio](./Luồng.drawio)** | Sơ đồ Draw.io (đồng bộ `00-tong-quan.md`) — **export PNG**: [HUONG-DAN-export-Luong-PNG.md](./HUONG-DAN-export-Luong-PNG.md) |
| **[so-do-luong-tong-quan.md](./so-do-luong-tong-quan.md)** | Cùng nội dung dạng **Mermaid** (xem trên GitHub) |
| **[Khối/00-tong-quan.md](./Khối/00-tong-quan.md)** | Tổng quan các khối + sơ đồ ASCII cập nhật |
| **[Khối/khoi-9-mongo-flowers-catalog.md](./Khối/khoi-9-mongo-flowers-catalog.md)** | Service **flowers-api** + MongoDB `flower_catalog` |
| **[kien-truc-he-thong-web.md](./kien-truc-he-thong-web.md)** | Kiến trúc web, API spec (một phần ví dụ lịch sử), Docker stack |
| **[chi-tiet-tung-khoi.md](./chi-tiet-tung-khoi.md)** | Giải thích dài theo từng khối (có đoạn ví dụ cũ — đối chiếu `Model/` và khối 9) |
| **`Khối/khoi-*.md`** | Chi tiết từng khối (1–8 + 9) |
| **`deadline/`**, **`Khối/`** báo cáo | Tài liệu theo giai đoạn nhóm |

**Cập nhật gần nhất**: bổ sung Docker (**mongo**, **backend**, **flowers-api**, **frontend**), Mongo hai DB (`deep_learning_app`, `flower_catalog`), và ba model Keras trong `Model/`.
