# Khối 9 — MongoDB Flower Catalog API (`flowers-api`)

> **Vị trí trong sơ đồ**: Tách khỏi Flask — frontend (hoặc bất kỳ client nào) có thể tra cứu **hồ sơ loài hoa** sau khi đã có nhãn từ model.  
> **Công nghệ**: Node.js + Express + Mongoose  
> **Loại**: Online — container Docker `flowers-api`, cổng **5001** trong mạng nội bộ Compose.

---

## Định nghĩa

Microservice nhẹ lưu và phục vụ **metadata tiếng Việt** (và nhãn tiếng Anh khoa học nếu có) cho ~102 loài, khớp pipeline Oxford/class list. Không chứa **trọng số model** — chỉ dữ liệu mô tả phục vụ UI và báo cáo.

---

## File / thư mục tương ứng

```
backend/mongo-flowers/
├── src/
│   ├── index.js           → bootstrap server
│   ├── app.js             → Express, CORS, mount /api
│   ├── db.js              → mongoose.connect + FLOWERS_DB_NAME
│   ├── models/Flower.js   → schema + index trường *_norm
│   └── routes/flowers.js  → GET /flowers/:name + cache TTL ngắn
├── scripts/
│   ├── seed.mjs           → nạp 102 doc từ class_names + VI_ORDERED
│   └── seedViOrdered.mjs
├── Dockerfile
└── package.json
```

Docker Compose: service **`flowers-api`**, env `MONGODB_URI`, `FLOWERS_DB_NAME=flower_catalog`, `CLASS_NAMES_PATH` trỏ `class_names.json` trong volume `aitraining`.

---

## API chính

| Phương thức | Đường dẫn | Mô tả |
|-------------|-----------|--------|
| GET | `/api/health` | Kiểm tra service |
| GET | `/api/flowers/:name` | Tra không phân biệt hoa thường: ưu tiên `name_vi`, sau `name_en`, sau `scientific_name` |

404: `{ "message": "Không có thông tin về loài hoa này" }`.

---

## Tương tác với các khối khác

| Khối | Chiều | Nội dung |
|------|--------|----------|
| Frontend | → | HTTP(S) qua nginx prefix `/flowers-api` → upstream `flowers-api:5001` |
| MongoDB | ↔ | Database `flower_catalog`, collection `flowers` |
| Model Artifacts | ← (seed) | `class_names.json` + script seed để đồng bộ thứ tự nhãn với `VI_ORDERED` |
| Flask Backend | — | Không gọi trực tiếp flowers-api; predict vẫn qua Flask |

---

## Vận hành Docker

- **Host**: compose có thể map `5002:5001` nếu cổng 5001 máy host bận — truy cập trực tiếp từ host: `http://localhost:5002/api/health`.
- **Seed** (sau clone DB trống):  
  `docker compose run --rm flowers-api node scripts/seed.mjs`

---

## Ghi chú nhóm / báo cáo

- Nếu model inference dùng **`class_names_tf_image_dataset_order.json`** khác thứ tự với **`class_names.json`** đã seed → tra cứu Mongo có thể miss hoặc sai mapping — cần thống nhất một nguồn nhãn hoặc seed riêng (xem thư mục `lý thuyết/Model/`).
