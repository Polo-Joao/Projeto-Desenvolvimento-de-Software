import styles from "./CampoSelect.module.css";

function CampoSelect({ rotulo, children, ...props }) {
  return (
    <label className={styles.campo}>
      <span>{rotulo}</span>
      <select className={styles.select} {...props}>
        {children}
      </select>
    </label>
  );
}

export default CampoSelect;
