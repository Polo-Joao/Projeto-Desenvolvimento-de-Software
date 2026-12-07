import styles from "./Botao.module.css";

const VARIANTES = {
  primaria: styles.primaria,
  secundaria: styles.secundaria,
  perigo: styles.perigo,
};

function Botao({ variante = "primaria", type = "button", children, ...props }) {
  return (
    <button type={type} className={VARIANTES[variante] ?? styles.primaria} {...props}>
      {children}
    </button>
  );
}

export default Botao;
