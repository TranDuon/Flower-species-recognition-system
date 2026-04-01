import { useState, useEffect } from "react";
import { getModels, predict } from "../services/apiClient";
import ModelSelector         from "../componets/ModelSelector";
import TopKSelector          from "../componets/TopKSelector";
import UploadPanel           from "../componets/UploadPanel";
import WebcamCapture         from "../componets/WebcamCapture";
import PredictionResult      from "../componets/PredictionResult";
import styles from "./HomePage.module.css";

export default function HomePage() {
  const [modelList,     setModelList]     = useState([]);
  const [selectedModel, setSelectedModel] = useState("resnet18_v1");
  const [topK,          setTopK]          = useState(3);
  const [selectedImage, setSelectedImage] = useState(null);
  const [result,        setResult]        = useState(null);
  const [isLoading,     setIsLoading]     = useState(false);
  const [error,         setError]         = useState(null);
  const [modelsLoading, setModelsLoading] = useState(true);
  const [modelsError,   setModelsError]   = useState(null);
  const [inputMode,     setInputMode]     = useState("upload"); // "upload" | "webcam"

  useEffect(() => {
    setModelsLoading(true);
    setModelsError(null);
    getModels()
      .then((data) => {
        setModelList(data.models ?? []);
        if (data.default) setSelectedModel(data.default);
      })
      .catch(() => {
        setModelsError(
          "Không tải được danh sách model. Hãy chạy Flask backend: cd backend → venv\\Scripts\\activate → python app.py (cổng 5000)."
        );
      })
      .finally(() => setModelsLoading(false));
  }, []);

  function switchMode(mode) {
    setInputMode(mode);
    setSelectedImage(null);
    setResult(null);
    setError(null);
  }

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

  function handleImageSelect(file) {
    setSelectedImage(file);
    setResult(null);
    setError(null);
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>

        <div className={styles.header}>
          <span className={styles.badge}> Deep Learning Demo</span>
          <h1 className={styles.title}>Nhận diện loài hoa</h1>
          <p className={styles.subtitle}>Upload ảnh hoặc dùng webcam để phân loại</p>
        </div>

        <div className={styles.controls}>
          <ModelSelector
            models={modelList}
            selected={selectedModel}
            onChange={setSelectedModel}
            emptyLabel={
              modelsLoading
                ? "Đang tải danh sách model..."
                : (modelsError || "Chưa có model — kiểm tra backend http://localhost:5000/api/models")
            }
          />
          <TopKSelector topK={topK} onChange={setTopK} />
        </div>
        {modelsError && !modelsLoading && (
          <p className={styles.modelsHint}>{modelsError}</p>
        )}

        {/* Tab switcher */}
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${inputMode === "upload" ? styles.tabActive : ""}`}
            onClick={() => switchMode("upload")}
          >
            🖼️ Upload ảnh
          </button>
          <button
            className={`${styles.tab} ${inputMode === "webcam" ? styles.tabActive : ""}`}
            onClick={() => switchMode("webcam")}
          >
            📷 Webcam
          </button>
        </div>

        {inputMode === "upload" ? (
          <UploadPanel onImageSelect={handleImageSelect} />
        ) : (
          <WebcamCapture onCapture={handleImageSelect} />
        )}

        <button
          className={styles.predictBtn}
          onClick={handlePredict}
          disabled={isLoading || modelList.length === 0}
        >
          {isLoading ? "Đang xử lý..." : "🔍 Predict"}
        </button>

        <div className={styles.divider} />

        <PredictionResult result={result} isLoading={isLoading} error={error} />

      </div>
    </div>
  );
}
