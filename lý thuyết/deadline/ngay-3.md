# Báo cáo Ngày 3 & 3.5 — Dựng Frontend React + Tích hợp Webcam

**Ngày thực hiện**: 11/03/2026 — 14/03/2026  
**Mục tiêu**: Dựng Frontend React + kết nối Backend ngày 2 + hiển thị kết quả mock + tích hợp webcam.  
**Trạng thái**: Hoàn thành ✓ (vượt kế hoạch: CSS Module, hover effects, scrollbar, webcam capture)

---

## 1. Mục tiêu ngày 3

Xây dựng tầng **Frontend Web UI** hoạt động đầy đủ: trang upload ảnh, chọn model, chọn top-k, gọi API backend ngày 2 và hiển thị kết quả mock. Áp dụng **CSS Module** để tách style ra khỏi JSX, đảm bảo cấu trúc code dễ đọc và dễ bảo trì.

---

## 2. Cấu trúc thư mục đã xây dựng

```
frontend/
├── src/
│   ├── main.jsx                          → Điểm khởi động React, mount <App/>
│   ├── App.jsx                           → Render HomePage
│   ├── index.css                         → Reset CSS toàn cục + keyframe spin
│   │
│   ├── config/
│   │   └── apiConfig.jsx                 → BASE_URL trỏ đến Flask backend
│   │
│   ├── services/
│   │   └── apiClient.js                  → Hàm getModels() và predict()
│   │
│   ├── hooks/                            ← [MỚI — ngày 3.5]
│   │   └── useWebcam.js                  → Custom hook: getUserMedia, start/stop stream, captureFrame
│   │
│   ├── componets/
│   │   ├── ModelSelector.jsx             → Dropdown chọn model
│   │   ├── ModelSelector.module.css
│   │   ├── TopKSelector.jsx              → Dropdown chọn top-k (1–10)
│   │   ├── TopKSelector.module.css
│   │   ├── UploadPanel.jsx               → Dropzone upload ảnh + preview
│   │   ├── UploadPanel.module.css
│   │   ├── PredictionResult.jsx          → Hiển thị kết quả + bar chart + scrollbar
│   │   ├── PredictionResult.module.css
│   │   ├── WebcamCapture.jsx             ← [MỚI — ngày 3.5] Stream video + chụp frame
│   │   └── WebcamCapture.module.css      ← [MỚI — ngày 3.5]
│   │
│   └── pages/
│       ├── HomePage.jsx                  → Trang chính, quản lý toàn bộ state  [cập nhật]
│       └── HomePage.module.css           [cập nhật — thêm tab styles]
│
├── package.json
└── vite.config.js
```

---

## 3. Chi tiết từng file

### `config/apiConfig.jsx`

```javascript
export const API_BASE_URL = "http://localhost:5000/api";
```

Lưu địa chỉ backend vào 1 chỗ — nếu đổi port hay deploy lên server thật chỉ cần sửa file này.

---

### `services/apiClient.js`

```javascript
import axios from "axios";
import { API_BASE_URL } from "../config/apiConfig";

export async function getModels() {
  const response = await axios.get(`${API_BASE_URL}/models`);
  return response.data;
}

export async function predict(file, modelName, topK) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("model_name", modelName);
  formData.append("top_k", topK);

  const response = await axios.post(`${API_BASE_URL}/predict`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}
```

**Giải thích**:
- `getModels()` — gọi `GET /api/models`, trả về danh sách model cho dropdown.
- `predict()` — tạo `FormData` gửi file ảnh + tham số qua `POST /api/predict`. `multipart/form-data` là định dạng bắt buộc khi gửi file qua HTTP — backend Flask đọc bằng `request.files` và `request.form`.

---

### `pages/HomePage.jsx` — State Management

```javascript
const [modelList,     setModelList]     = useState([]);   // danh sách model từ API
const [selectedModel, setSelectedModel] = useState("resnet18_v1");
const [topK,          setTopK]          = useState(3);
const [selectedImage, setSelectedImage] = useState(null); // file/blob ảnh
const [result,        setResult]        = useState(null); // kết quả dự đoán
const [isLoading,     setIsLoading]     = useState(false);
const [error,         setError]         = useState(null);
```

`HomePage` là **single source of truth** — toàn bộ state tập trung tại đây, các component con chỉ nhận props và callback.

**Khi trang tải** (`useEffect`):
```javascript
getModels()
  .then((data) => { setModelList(data.models); setSelectedModel(data.default); })
  .catch(() => setError("Không thể kết nối tới server."));
```

**Khi nhấn Predict**:
```javascript
async function handlePredict() {
  if (!selectedImage) { setError("Vui lòng chọn ảnh trước."); return; }
  setIsLoading(true); setError(null); setResult(null);
  try {
    const data = await predict(selectedImage, selectedModel, topK);
    setResult(data);
  } catch (err) {
    setError(err.response?.data?.error?.message || "Lỗi không xác định.");
  } finally {
    setIsLoading(false);
  }
}
```

---

## 4. Thiết kế 4 Component

| Component | Props nhận vào | Callback phát ra | State nội bộ |
|---|---|---|---|
| `ModelSelector` | `models`, `selected` | `onChange(modelName)` | Không |
| `TopKSelector` | `topK` | `onChange(value)` | Không |
| `UploadPanel` | — | `onImageSelect(file)` | `previewUrl` |
| `PredictionResult` | `result`, `isLoading`, `error` | — | Không |

**Nguyên tắc thiết kế**: `HomePage` giữ toàn bộ state, các component con chỉ nhận props và phát callback — đây là mô hình **Lifting State Up** chuẩn trong React.

---

## 5. CSS Module — Lý do áp dụng

Thay vì viết inline styles trực tiếp trong JSX:
```javascript
// Cách cũ — inline styles
const styles = { select: { padding: "10px", borderRadius: 8 } }
<select style={styles.select}>
```

Tách ra file `.module.css` riêng:
```css
/* ModelSelector.module.css */
.select { padding: 10px 14px; border-radius: 8px; }
.select:hover { border-color: #6366f1; }   /* ← inline styles không làm được */
.select:focus { box-shadow: 0 0 0 3px ... } /* ← inline styles không làm được */
```

```javascript
import styles from "./ModelSelector.module.css";
<select className={styles.select}>
```

**Lợi ích**:
- Dùng được pseudo-class `:hover`, `:focus`, `:active` — inline styles không hỗ trợ.
- Tên class tự động được **scope** theo component — không đụng chạm với component khác.
- File JSX chỉ còn logic, không lẫn style — dễ đọc khi review code.

---

## 6. Tính năng nổi bật

### Dropzone Upload (`UploadPanel`)
- Click vào vùng dropzone để chọn ảnh (không hiện input file xấu).
- Preview ảnh ngay sau khi chọn.
- Nút "Xoá ảnh" reset về trạng thái ban đầu.
- Hover đổi viền sang màu tím.

### Kết quả dạng Bar Chart (`PredictionResult`)
- Mỗi nhãn có thanh bar gradient tỉ lệ với xác suất.
- Chip hiển thị tên model, version, latency màu xanh lá.
- Spinner loading khi đang xử lý.
- Scrollbar mỏng tuỳ chỉnh khi kết quả vượt quá 10 dòng.

### Xử lý lỗi đầy đủ
- Không chọn ảnh → cảnh báo ngay không gọi API.
- Không kết nối được backend → hiển thị thông báo lỗi đỏ.
- API trả lỗi 400/500 → bắt và hiển thị message từ backend.

---

## 7. Cách chạy

```powershell
# Terminal 1 — Backend
cd "c:\project 2026\Deep-Learning\backend"
venv\Scripts\activate
python app.py          # chạy ở localhost:5000

# Terminal 2 — Frontend
cd "c:\project 2026\Deep-Learning\frontend"
npm run dev            # chạy ở localhost:5173
```

Mở trình duyệt tại `http://localhost:5173`.

---

## 8. Kết quả kiểm tra

| Kiểm tra | Kết quả | Trạng thái |
|---|---|---|
| Trang tải → dropdown tự điền model | `cnn_v1`, `resnet18_v1` từ `/api/models` | ✓ |
| Upload ảnh → hiển thị preview | Ảnh hiện trong dropzone | ✓ |
| Nhấn Predict → hiển thị kết quả mock | Bảng top-k với bar chart | ✓ |
| Predict khi chưa chọn ảnh | Thông báo lỗi đỏ | ✓ |
| Kết quả nhiều → thanh cuộn | Scroll mượt, max 10 dòng hiển thị | ✓ |
| Backend tắt → frontend báo lỗi | "Không thể kết nối tới server." | ✓ |

---

## 9. Mô tả kiến trúc (dùng cho báo cáo)

Frontend được xây dựng bằng **React.js** với công cụ build **Vite**, chạy tại cổng `5173`. Giao diện được tổ chức theo mô hình **component-based**: mỗi thành phần UI độc lập (ModelSelector, TopKSelector, UploadPanel, PredictionResult) được tách thành file riêng, nhận dữ liệu qua props và phát sự kiện qua callback.

Toàn bộ state ứng dụng được tập trung quản lý tại `HomePage.jsx` theo nguyên tắc **Lifting State Up** của React — đảm bảo luồng dữ liệu một chiều, dễ debug và mở rộng.

Style được tổ chức theo **CSS Module** — mỗi component có file `.module.css` riêng, cho phép sử dụng pseudo-class (`:hover`, `:focus`) và đảm bảo tên class không xung đột giữa các component.

Giao tiếp với backend thông qua thư viện **Axios**, tập trung trong `services/apiClient.js`. Địa chỉ backend được cấu hình tại một chỗ duy nhất trong `config/apiConfig.jsx`, dễ thay đổi khi deploy.

---

---

## 10. Ngày 3.5 — Tích hợp Webcam

### 10.1 Hook `hooks/useWebcam.js`

Custom hook tách toàn bộ logic camera ra khỏi component:

```javascript
export default function useWebcam() {
  const [isActive, setIsActive] = useState(false);
  const [error,    setError]    = useState(null);
  const streamRef = useRef(null);

  const startStream = useCallback(async (videoEl) => { ... }, []);
  const stopStream  = useCallback((videoEl) => { ... }, []);
  const captureFrame = useCallback((videoEl) => { ... }, []);

  return { isActive, error, startStream, stopStream, captureFrame };
}
```

| Hàm | Vai trò |
|---|---|
| `startStream(videoEl)` | Gọi `navigator.mediaDevices.getUserMedia({ video: true })`, gán stream vào `videoEl.srcObject` |
| `stopStream(videoEl)` | Dừng tất cả track, set `srcObject = null`, reset state |
| `captureFrame(videoEl)` | Vẽ frame hiện tại lên `<canvas>`, trả về `Promise<File>` (image/png) |

**Xử lý lỗi theo tên**:
```javascript
err.name === "NotAllowedError"  → "Bạn chưa cấp quyền truy cập camera."
err.name === "NotFoundError"    → "Không tìm thấy thiết bị camera."
default                         → `Lỗi camera: ${err.message}`
```

**Tại sao dùng `useCallback`**: Ba hàm này được truyền vào component con — `useCallback` đảm bảo reference không thay đổi mỗi lần re-render, tránh re-render không cần thiết ở component nhận.

---

### 10.2 Component `WebcamCapture.jsx`

```javascript
export default function WebcamCapture({ onCapture }) {
  const videoRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const { isActive, error, startStream, stopStream, captureFrame } = useWebcam();
  ...
}
```

**3 trạng thái hiển thị trong `.viewport`**:

| Trạng thái | Điều kiện | Nội dung hiển thị |
|---|---|---|
| Placeholder | `!isActive && !preview` | Icon camera + text "Nhấn để bật camera" |
| Live stream | `isActive && !preview` | `<video>` stream trực tiếp |
| Ảnh đã chụp | `preview !== null` | `<img>` preview frame đã chụp |

**Luồng hoạt động**:
```
Nhấn placeholder / nút "Bật camera"
  → handleStart() → startStream() → video stream hiện
    → Nhấn "Chụp ảnh"
      → handleCapture() → captureFrame() → File(image/png)
      → setPreview(ObjectURL) + onCapture(file)
        → HomePage nhận file → xử lý giống hệt upload thường
```

**Kỹ thuật `visible`/`hidden`**:
```jsx
<video className={`${styles.video} ${(isActive && !preview) ? styles.visible : styles.hidden}`} />
```
Thẻ `<video>` luôn được render để `ref` tồn tại — chỉ ẩn/hiện bằng CSS, không unmount. Nếu unmount thì `videoRef.current` sẽ là `null` khi `startStream` cố gán `srcObject`.

---

### 10.3 Cập nhật `HomePage.jsx` — Tab switcher

Thêm state `inputMode` và hàm `switchMode`:

```javascript
const [inputMode, setInputMode] = useState("upload"); // "upload" | "webcam"

function switchMode(mode) {
  setInputMode(mode);
  setSelectedImage(null);
  setResult(null);
  setError(null);
}
```

Tab switcher trong JSX:
```jsx
<div className={styles.tabs}>
  <button className={`${styles.tab} ${inputMode === "upload" ? styles.tabActive : ""}`}
    onClick={() => switchMode("upload")}>🖼️ Upload ảnh</button>
  <button className={`${styles.tab} ${inputMode === "webcam" ? styles.tabActive : ""}`}
    onClick={() => switchMode("webcam")}>📷 Webcam</button>
</div>

{inputMode === "upload"
  ? <UploadPanel    onImageSelect={handleImageSelect} />
  : <WebcamCapture  onCapture={handleImageSelect} />}
```

Cả `UploadPanel.onImageSelect` và `WebcamCapture.onCapture` đều trỏ về cùng `handleImageSelect` — đảm bảo một luồng `predict()` duy nhất xử lý cả hai nguồn ảnh.

---

### 10.4 Thiết kế CSS — `WebcamCapture.module.css`

**Hệ thống 4 nút theo màu ngữ nghĩa**:

| Class | Màu | Trạng thái mặc định | Hover |
|---|---|---|---|
| `.startBtn` | Xanh lá `#10b981` | Gradient đặc | Mờ nhẹ |
| `.captureBtn` | Xanh lá `#10b981` | Outline (trong suốt + viền) | Fill xanh lá |
| `.stopBtn` | Đỏ `#ef4444` | Outline | Fill đỏ |
| `.clearBtn` | Đỏ `#ef4444` | Outline | Fill đỏ |

**Vấn đề `!important` trên border**: Rule chung cho tất cả nút đặt `border: none` — các nút outline phải dùng `!important` để ghi đè:
```css
.captureBtn { border: 1px solid #10b981 !important; }
.stopBtn    { border: 1px solid #ef4444 !important; }
.clearBtn   { border: 1px solid #ef4444 !important; }
```

**Placeholder click được** — hover animation:
```css
.placeholder:hover .icon { transform: scale(1.15); }
.placeholder:hover .hint { color: #a5b4fc; }
```

---

### 10.5 Kết quả kiểm tra ngày 3.5

| Kiểm tra | Kết quả | Trạng thái |
|---|---|---|
| Tab "Upload ảnh" → vẫn hoạt động như cũ | Dropzone, preview, predict bình thường | ✓ |
| Tab "Webcam" → bật camera | Stream video hiện trong viewport | ✓ |
| Chụp ảnh → preview + Predict | File PNG gửi lên backend, kết quả mock hiển thị | ✓ |
| Nhấn placeholder → bật camera | `handleStart()` gọi đúng | ✓ |
| Tắt camera → stream dừng hẳn | Tracks bị stop, `srcObject = null` | ✓ |
| Chưa cấp quyền camera | Hiển thị "Bạn chưa cấp quyền truy cập camera." | ✓ |
| Đổi tab → clear ảnh + kết quả | State reset đúng | ✓ |

---

## 11. Mô tả kiến trúc (dùng cho báo cáo)

Frontend được mở rộng thêm tính năng **nhập ảnh qua webcam** bên cạnh upload file. Tính năng này được tổ chức thành hai lớp:

**Lớp logic** — hook `useWebcam.js`: tách biệt hoàn toàn việc quản lý `MediaStream` khỏi UI. Hook gọi `navigator.mediaDevices.getUserMedia` để lấy stream từ camera, cung cấp ba hàm `startStream`, `stopStream`, `captureFrame` cho component sử dụng. `captureFrame` dùng `<canvas>` để vẽ frame video hiện tại rồi xuất ra `File(image/png)` — định dạng giống hệt file upload thông thường.

**Lớp UI** — component `WebcamCapture.jsx`: quản lý ba trạng thái hiển thị (placeholder / stream / preview) trong một khung viewport duy nhất. Thẻ `<video>` được giữ luôn trong DOM và chỉ ẩn/hiện bằng CSS để `ref` không bị mất khi chuyển trạng thái.

**Tích hợp** — `HomePage.jsx` thêm tab switcher "Upload ảnh / Webcam". Cả hai nguồn ảnh đều đưa kết quả về cùng một hàm `handleImageSelect`, sau đó đi qua cùng một luồng `predict()` — đảm bảo không cần viết lại logic xử lý.
