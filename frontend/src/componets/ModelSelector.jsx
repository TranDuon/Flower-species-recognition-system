import styles from "./ModelSelector.module.css";

export default function ModelSelector({ models, selected, onChange }) {
  return (
    <div className={styles.group}>
      <label className={styles.label}>Chọn Model sử dụng</label>
      <select className={styles.select} value={selected} onChange={(e) => onChange(e.target.value)}>
        {models.map((m) => (
          <option key={m.name} value={m.name}>
            {m.name} — v{m.version}
          </option>
        ))}
      </select>
    </div>
  );
}
