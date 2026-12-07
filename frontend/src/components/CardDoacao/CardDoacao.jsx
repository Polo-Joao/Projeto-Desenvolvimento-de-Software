import { useState } from "react";
import Botao from "../Botao/Botao";
import ConversaDoacao from "../ConversaDoacao";
import styles from "./CardDoacao.module.css";

function CardDoacao({ doacao, usuario, aoExcluir, aoAbrirPerfil }) {
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);

  function abrirPerfil(evento) {
    evento.preventDefault();
    aoAbrirPerfil(doacao.usuario_id);
  }

  function confirmarExclusao() {
    setConfirmandoExclusao(false);
    aoExcluir(doacao.id);
  }

  return (
    <article className={styles.card}>
      <div className={styles.fotoWrap}>
        {doacao.imagem ? (
          <img className={styles.foto} src={doacao.imagem} alt={doacao.titulo} />
        ) : (
          <span className={styles.semFoto}>Sem imagem disponível</span>
        )}
      </div>

      <div className={styles.corpo}>
        <div className={styles.metaTopo}>
          <span className={styles.pilula}>{doacao.categoria}</span>
          {doacao.regiao && <span className={styles.regiao}>{doacao.regiao}</span>}
        </div>

        <h3 className={styles.titulo}>{doacao.titulo}</h3>
        <p className={styles.descricao}>{doacao.descricao}</p>

        {doacao.autor_nome && (
          <p className={styles.doador}>
            Doador:{" "}
            {doacao.usuario_id && aoAbrirPerfil ? (
              <a href={`/perfil/${doacao.usuario_id}`} onClick={abrirPerfil}>
                {doacao.autor_nome}
              </a>
            ) : (
              doacao.autor_nome
            )}
          </p>
        )}

        {usuario && (
          <div className={styles.acoes}>
            <ConversaDoacao doacaoId={doacao.id} usuarioId={usuario.id} />

            {doacao.usuario_id === usuario.id && (
              <div className={styles.zonaPerigo}>
                {confirmandoExclusao ? (
                  <>
                    <span className={styles.confirmacaoTexto}>
                      Tem certeza que deseja excluir?
                    </span>
                    <Botao variante="perigo" onClick={confirmarExclusao}>
                      Confirmar exclusão
                    </Botao>
                    <Botao variante="secundaria" onClick={() => setConfirmandoExclusao(false)}>
                      Cancelar
                    </Botao>
                  </>
                ) : (
                  <Botao variante="perigo" onClick={() => setConfirmandoExclusao(true)}>
                    Excluir
                  </Botao>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export default CardDoacao;
