# Khối 2 — Frontend Web UI

> **Vị trí trong sơ đồ**: Hộp trung tâm bên trái, nhận input từ Actor và giao tiếp với Flask.  
> **Công nghệ**: React.js + Vite  
> **Loại**: Online — chạy trên trình duyệt của người dùng.

---

## Định nghĩa

Giao diện web chạy trên trình duyệt, viết bằng **React.js**. Đây là tầng duy nhất mà người dùng nhìn thấy và tương tác trực tiếp. Frontend **không xử lý AI** — nó chỉ thu thập input từ người dùng, gửi lên backend qua HTTP, và hiển thị kết quả nhận về.

---

## File tương ứng

```
frontend/
├── src/
│   ├── main.jsx                   → Điểm khởi động React, mount <App/> vào DOM
│   ├── App.jsx                    → Layout bọc ngoài, render HomePage
│   ├── pages/
│   │   └── HomePage.jsx           → Trang chính, quản lý toàn bộ state ứng dụng
│   ├── components/
│   │   ├── UploadPanel.jsx        → Giao diện upload ảnh từ máy
│   │   ├── WebcamCapture.jsx      → Giao diện chụp ảnh từ webcam
│   │   ├── ModelSelector.jsx      → Dropdown chọn model (CNN/ResNet/Auto)
│   │   ├── TopKSelector.jsx       → Input chọn số lượng kết quả top-k (1–5)
│   │   ├── PredictionResult.jsx   → Hiển thị kết quả dự đoán (label + prob + latency)
│   │   └── NotificationBar.jsx    → Hiển thị lỗi / thông báo trạng thái
│   ├── services/
│   │   └── apiClient.js           → Hàm gọi Flask API: getModels(), predict()
│   ├── hooks/
│   │   └── useWebcam.js           → Custom hook quản lý luồng camera (getUserMedia)
│   └── config/
│       └── apiConfig.js           → BASE_URL của backend (http://localhost:5000/api)
└── package.json                   → Dependencies: react, react-dom, axios, vite
```

---

## Cách xây dựng

```bash
# 1. Khởi tạo project React bằng Vite
npm create vite@latest frontend -- --template react

# 2. Vào folder và cài dependencies
cd frontend
npm install

# 3. Cài thêm axios để gọi API
npm install axios

# 4. Chạy dev server
npm run dev   # mặc định chạy ở http://localhost:5173
```

Sau khi khởi tạo, tạo thêm các folder/file theo cấu trúc trên trong `src/`.

---

## Cách hoạt động

### Khi trang tải lần đầu (`HomePage.jsx`)
1. `useEffect` gọi `apiClient.getModels()` → `GET /api/models`.
2. Nhận danh sách model từ backend → đổ vào `<ModelSelector>` dropdown.
3. Set model mặc định (`resnet18_v1`) vào state.

### Khi người dùng upload ảnh (`UploadPanel.jsx`)
1. `<input type="file" accept="image/*">` → người dùng chọn file.
2. `onChange` → `HomePage` nhận file, lưu vào state `selectedImage`.
3. Tạo `URL.createObjectURL(file)` → hiển thị preview ảnh.

### Khi người dùng chụp webcam (`WebcamCapture.jsx` + `useWebcam.js`)
1. `getUserMedia({ video: true })` → trình duyệt xin quyền camera.
2. Stream video đổ vào `<video>` tag — người dùng thấy hình ảnh camera trực tiếp.
3. Người dùng nhấn **"Capture"**:
   - Vẽ frame hiện tại từ `<video>` lên `<canvas>`.
   - `canvas.toBlob()` → tạo ra blob (tương đương file ảnh).
4. `HomePage` nhận blob, lưu vào `selectedImage` — **xử lý giống hệt khi upload file**.

### Khi người dùng nhấn "Predict"
1. `HomePage` gọi `apiClient.predict(file, modelName, topK)`.
2. Trong `apiClient.js`:
   - Tạo `FormData`, append `file`, `model_name`, `top_k`.
   - Gửi `POST /api/predict` với `Content-Type: multipart/form-data`.
3. Set `isLoading = true` → hiển thị spinner cho người dùng.
4. Nhận JSON response:
   - Set `predictionResult` → `<PredictionResult>` render danh sách label + xác suất.
   - Set `isLoading = false`.
5. Nếu lỗi → set `error` → `<NotificationBar>` hiển thị thông báo lỗi.

### State được quản lý tại `HomePage.jsx`
```javascript
const [selectedImage, setSelectedImage] = useState(null);   // file/blob ảnh
const [modelList, setModelList]         = useState([]);      // danh sách model từ API
const [selectedModel, setSelectedModel] = useState("auto"); // model đang chọn
const [topK, setTopK]                   = useState(3);       // số kết quả
const [predictionResult, setResult]     = useState(null);   // kết quả dự đoán
const [isLoading, setIsLoading]         = useState(false);  // trạng thái loading
const [error, setError]                 = useState(null);   // thông báo lỗi
```

---

## Mục đích / Tác dụng

- **Cầu nối duy nhất** giữa người dùng và hệ thống AI phía sau.
- **Trừu tượng hoá** toàn bộ độ phức tạp của backend — người dùng chỉ thấy giao diện đơn giản.
- **Chuẩn hoá đầu vào**: dù upload hay chụp webcam, cuối cùng đều tạo ra cùng 1 dạng dữ liệu (file/blob) trước khi gửi lên backend.
- **Phản hồi tức thì**: spinner loading, thông báo lỗi, preview ảnh — giúp người dùng hiểu hệ thống đang làm gì.

---

## Tương tác với các khối khác

| Khối | Chiều | Nội dung trao đổi |
|---|---|---|
| Actor | ← nhận từ | File ảnh (upload hoặc webcam blob), lựa chọn model/top_k |
| Actor | → gửi đến | Kết quả dự đoán hiển thị trên UI (label, prob, latency) |
| Flask Backend API | → gửi đến | `POST /api/predict` (FormData: file + model_name + top_k) |
| Flask Backend API | → gửi đến | `GET /api/models` (lấy danh sách model) |
| Flask Backend API | ← nhận từ | JSON response chứa predictions + model info + meta |
