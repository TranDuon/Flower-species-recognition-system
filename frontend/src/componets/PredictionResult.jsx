import styles from "./PredictionResult.module.css";

export default function PredictionResult({ result, isLoading, error }) {
  if (isLoading) return (
    <div className={styles.center}>
      <span className={styles.spinner} />
      <p className={styles.spinnerText}>Đang xử lý...</p>
    </div>
  );

  if (error) return (
    <div className={styles.error}>⚠️ {error}</div>
  );

  if (!result) return (
    <div className={styles.empty}>
      <span className={styles.emptyIcon}>🌸</span>
      <p>Chưa có kết quả. Hãy upload ảnh và nhấn Predict.</p>
    </div>
  );

  const max = result.predictions[0]?.prob ?? 1;

  return (
    <div className={styles.box}>
      <div className={styles.meta}>
        <span className={styles.chip}>{result.model.name}</span>
        <span className={styles.chip}>v{result.model.version}</span>
        <span className={styles.chipGreen}>⚡ {result.meta.latency_ms}ms</span>
      </div>

      <div className={styles.list}>
        {result.predictions.map((p, i) => (
          <div key={p.label}>
            <div className={styles.row}>
              <span className={styles.rank}>#{i + 1}</span>
              <span className={styles.name}>{p.label}</span>
              <span className={styles.prob}>{(p.prob * 100).toFixed(1)}%</span>
            </div>
            <div className={styles.barBg}>
              <div
                className={styles.barFill}
                style={{ width: `${(p.prob / max) * 100}%`, opacity: 1 - i * 0.15 }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
