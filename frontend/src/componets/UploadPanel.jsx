import { useState, useRef } from "react";
import styles from "./UploadPanel.module.css";

export default function UploadPanel({ onImageSelect }) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const inputRef = useRef();

  function handleChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setPreviewUrl(URL.createObjectURL(file));
    onImageSelect(file);
  }

  function handleClear() {
    setPreviewUrl(null);
    onImageSelect(null);
    inputRef.current.value = "";
  }

  return (
    <div className={styles.group}>

      <div className={styles.dropzone} onClick={() => inputRef.current.click()}>
        {previewUrl ? (
          <img src={previewUrl} alt="preview" className={styles.preview} />
        ) : (
          <div className={styles.placeholder}>
            <span className={styles.icon}>🖼️</span>
            <span className={styles.hint}>Click để chọn ảnh</span>
            <span className={styles.sub}>JPG, PNG, WEBP</span>
          </div>
        )}
      </div>

      <input ref={inputRef} type="file" accept="image/*" onChange={handleChange} style={{ display: "none" }} />

      {previewUrl && (
        <div className={styles.clearWrap}>
          <button type="button" className={styles.clearBtn} onClick={handleClear}>
            Xoá ảnh
          </button>
        </div>
      )}
    </div>
  );
}
