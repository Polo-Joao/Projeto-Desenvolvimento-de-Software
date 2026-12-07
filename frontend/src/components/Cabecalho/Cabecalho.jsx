import Botao from "../Botao/Botao";
import styles from "./Cabecalho.module.css";

function Cabecalho({ usuario, aoNavegar, aoSair }) {
  return (
    <header className={styles.cabecalho}>
      <div className={styles.identidade}>
        <h1>ABCDoações</h1>
        <p className={styles.subtitulo}>Encontre itens disponíveis na sua comunidade.</p>
      </div>

      <nav className={styles.acoes} aria-label="Ações da conta">
        {usuario ? (
          <>
            <span className={styles.saudacao}>
              Olá, <strong>{usuario.nome}</strong>
            </span>
            <Botao variante="secundaria" onClick={() => aoNavegar("perfil", usuario.id)}>
              Meu perfil
            </Botao>
            <Botao onClick={() => aoNavegar("publicar")}>Criar publicação</Botao>
            <Botao variante="secundaria" onClick={aoSair}>
              Sair
            </Botao>
          </>
        ) : (
          <Botao onClick={() => aoNavegar("login")}>Entrar</Botao>
        )}
      </nav>
    </header>
  );
}

export default Cabecalho;
