## Khung project frontend (React.js + Flask API + Mongo catalog API)

Khung này tương ứng với box **Frontend web UI** trong sơ đồ kiến trúc.  
Mục tiêu: upload/chụp ảnh, chọn model, gọi Flask predict; sau đó tra **flowers-api** (đường dùng chung `/flowers-api` trong Docker) để hiển thị chi tiết loài hoa tiếng Việt.

Chi tiết gọi catalog: `src/services/flowerDetailService.js`, `src/config/apiConfig.jsx` (`FLOWERS_API_BASE_URL`).

```text
Deep-Learning/
└─ frontend/
   ├─ public/
   │   ├─ index.html           → Trang HTML gốc (root div cho React, include favicon,…)
   │   └─ assets/              → Logo, icon, ảnh minh hoạ
   │
+  ├─ src/
   │   ├─ main.jsx             → Điểm vào React, mount `<App />` vào DOM
   │   │
   │   ├─ App.jsx              → Bọc layout chính, render `HomePage`
   │   │
   │   ├─ pages/
   │   │   └─ HomePage.jsx     → Trang chính:
   │   │                         - Lấy danh sách model từ backend (GET /api/models)
   │   │                         - Quản lý state: file ảnh, model đang chọn, kết quả dự đoán, loading, error
   │   │                         - Kết hợp các component: UploadPanel, WebcamCapture, ModelSelector, PredictionResult
   │   │
   │   ├─ components/
   │   │   ├─ UploadPanel.jsx        → Khối “Upload image”:
   │   │   │                           - Input chọn file
   │   │   │                           - Preview ảnh (nếu muốn)
   │   │   ├─ WebcamCapture.jsx      → Khối “Webcam capture”:
   │   │   │                           - Hiển thị video từ camera
   │   │   │                           - Nút “Capture” để chụp frame → trả về blob/file cho HomePage
   │   │   ├─ ModelSelector.jsx      → Dropdown chọn model:
   │   │   │                           - Nhận `models` từ HomePage
   │   │   │                           - OnChange → set model được chọn
   │   │   ├─ TopKSelector.jsx       → Input chọn `top_k` (ví dụ 1–5)
   │   │   ├─ PredictionResult.jsx   → Hiển thị kết quả trả về từ API:
   │   │   │                           - Danh sách label + xác suất
   │   │   │                           - Thông tin model (name, version) + latency
   │   │   └─ NotificationBar.jsx    → Hiển thị thông báo lỗi/thành công (optional)
   │   │
   │   ├─ services/
   │   │   ├─ apiClient.js       → Flask: GET /api/models, POST /api/predict
   │   │   └─ flowerDetailService.js → Mongo catalog: GET flowers-api `/flowers/:name`
   │   │
   │   ├─ hooks/                # (tuỳ chọn, nếu bạn muốn tách logic)
   │   │   └─ useWebcam.js      → Hook xử lý getUserMedia, start/stop stream, capture frame
   │   │
   │   ├─ config/
   │   │   └─ apiConfig.js      → BASE_URL backend, ví dụ:
   │   │                           - `export const API_BASE_URL = "http://localhost:5000/api";`
   │   │
   │   ├─ styles/
   │   │   └─ main.css          → Style chung: layout, button, card kết quả
   │   │
   │   └─ index.css / assets khác (tuỳ template React/Vite bạn dùng)
   │
   ├─ package.json              → Thông tin project, dependencies (react, react-dom, vite/create-react-app,…)
   └─ README.md                 → Hướng dẫn:
                                 - `npm install`
                                 - `npm run dev` (hoặc tương đương)
                                 - Backend Flask cần chạy ở `http://localhost:5000`
```

### Gợi ý nhiệm vụ chính của Frontend

- **Kết nối Flask API** qua `services/apiClient.js` dùng `fetch` hoặc `axios`.
- **Quản lý state** ở `HomePage.jsx`:
  - `selectedModel`, `topK`, `selectedImage`, `predictionResult`, `isLoading`, `error`.
- **Webcam capture** chỉ là cách khác để sinh ra `file`/`blob` giống upload:
  - Dùng `getUserMedia` → `<video>` stream → `canvas.toBlob()` → gửi cho `predict()`.

