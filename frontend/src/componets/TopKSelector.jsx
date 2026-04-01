import styles from "./TopKSelector.module.css";

export default function TopKSelector({ topK, onChange }) {
  return (
    <div className={styles.group}>
      <label className={styles.label}>Số kết quả</label>
      <select
        className={styles.select}
        value={topK}
        onChange={(e) => onChange(Number(e.target.value))}
      >
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => (
          <option key={k} value={k}>{k}</option>
        ))}
      </select>
    </div>
  );
}
