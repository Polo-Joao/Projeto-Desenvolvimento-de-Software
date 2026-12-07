import styles from "./CampoTexto.module.css";

function CampoTexto({ rotulo, multilinha = false, ...props }) {
  return (
    <label className={styles.campo}>
      <span>{rotulo}</span>
      {multilinha ? (
        <textarea className={styles.area} {...props} />
      ) : (
        <input className={styles.controle} {...props} />
      )}
    </label>
  );
}

export default CampoTexto;
