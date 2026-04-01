import { useRef, useState } from "react";
import useWebcam from "../hooks/useWebcam";
import styles from "./WebcamCapture.module.css";

export default function WebcamCapture({ onCapture }) {
  const videoRef              = useRef(null);
  const [preview, setPreview] = useState(null);   // ObjectURL ảnh đã chụp
  const { isActive, error, startStream, stopStream, captureFrame } = useWebcam();

  async function handleStart() {
    setPreview(null);
    onCapture(null);
    await startStream(videoRef.current);
  }

  function handleStop() {
    stopStream(videoRef.current);
    setPreview(null);
    onCapture(null);
  }

  async function handleCapture() {
    const file = await captureFrame(videoRef.current);
    const url  = URL.createObjectURL(file);
    setPreview(url);
    onCapture(file);
  }

  function handleClearCapture() {
    setPreview(null);
    onCapture(null);
  }

  return (
    <div className={styles.group}>

      <div className={styles.viewport}>
        {/* Video stream — luôn render để ref tồn tại */}
        <video
          ref={videoRef}
          className={`${styles.video} ${(isActive && !preview) ? styles.visible : styles.hidden}`}
          playsInline
          muted
        />

        {/* Ảnh đã chụp */}
        {preview && (
          <img src={preview} alt="captured" className={styles.preview} />
        )}

        {/* Placeholder khi chưa bật camera và chưa có ảnh */}
        {!isActive && !preview && (
          <div className={styles.placeholder} onClick={handleStart}>
            <span className={styles.icon}>📷</span>
            <span className={styles.hint}>Nhấn để bật camera</span>
          </div>
        )}
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.controls}>
        {!isActive ? (
          <button className={styles.startBtn} onClick={handleStart}>
            Bật camera
          </button>
        ) : (
          <>
            <button className={styles.captureBtn} onClick={handleCapture}>
              Chụp ảnh
            </button>
            <button className={styles.stopBtn} onClick={handleStop}>
               Tắt camera
            </button>
          </>
        )}

        {preview && !isActive && (
          <button className={styles.clearBtn} onClick={handleClearCapture}>
            Xoá ảnh
          </button>
        )}
      </div>
    </div>
  );
}
