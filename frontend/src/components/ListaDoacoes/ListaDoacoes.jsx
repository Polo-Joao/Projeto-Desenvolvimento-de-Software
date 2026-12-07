import CardDoacao from "../CardDoacao/CardDoacao";
import styles from "./ListaDoacoes.module.css";

function ListaDoacoes({
  doacoes,
  carregando = false,
  erro = "",
  usuario,
  aoExcluir,
  aoAbrirPerfil,
}) {
  if (carregando) {
    return (
      <section className={styles.grade} aria-busy="true" aria-label="Carregando doações">
        {[1, 2, 3].map((item) => (
          <div key={item} className={styles.esqueletoCard} aria-hidden="true">
            <div className={styles.esqueletoFoto} />
            <div className={styles.esqueletoCorpo}>
              <div className={styles.esqueletoLinhaCurta} />
              <div className={styles.esqueletoLinha} />
              <div className={styles.esqueletoLinha} />
            </div>
          </div>
        ))}
        <p className={styles.estadoTexto}>Carregando doações...</p>
      </section>
    );
  }

  if (erro) {
    return (
      <section className={styles.estadoErro} role="alert">
        <h3>Não foi possível carregar as doações</h3>
        <p className={styles.estadoMensagem}>{erro}</p>
        <p className={styles.estadoDica}>
          Verifique se o backend está ligado e tente recarregar a página.
        </p>
      </section>
    );
  }

  if (doacoes.length === 0) {
    return (
      <section className={styles.estadoVazio}>
        <h3>Nenhuma doação encontrada</h3>
        <p className={styles.estadoDica}>
          Limpe os filtros para ver todos os itens ou publique uma doação na comunidade.
        </p>
      </section>
    );
  }

  return (
    <section className={styles.grade} aria-label="Doações disponíveis">
      {doacoes.map((doacao) => (
        <CardDoacao
          key={doacao.id}
          doacao={doacao}
          usuario={usuario}
          aoExcluir={aoExcluir}
          aoAbrirPerfil={aoAbrirPerfil}
        />
      ))}
    </section>
  );
}

export default ListaDoacoes;
