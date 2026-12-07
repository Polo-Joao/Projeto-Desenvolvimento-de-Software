import styles from "./Pagina.module.css";

function Pagina({ children }) {
  return <main className={styles.pagina}>{children}</main>;
}

export default Pagina;
