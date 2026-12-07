import ConversaDoacao from "./ConversaDoacao";

function ListaDoacoes({ doacoes, usuario, aoExcluir, aoAbrirPerfil }) {
  if (doacoes.length === 0) {
    return <p>Nenhuma doação disponível no momento.</p>;
  }

  return (
    <section>
      {doacoes.map((doacao) => (
        <article key={doacao.id}>
          {doacao.imagem && <img src={doacao.imagem} alt={doacao.titulo} width="200" />}
          <h2>{doacao.titulo}</h2>
          <p>{doacao.descricao}</p>
          <p>Categoria: {doacao.categoria}</p>
          {doacao.regiao && <p>Região: {doacao.regiao}</p>}
          {doacao.autor_nome && (
            <p>
              Doador:{" "}
              {doacao.usuario_id && aoAbrirPerfil ? (
                <button type="button" onClick={() => aoAbrirPerfil(doacao.usuario_id)}>
                  {doacao.autor_nome}
                </button>
              ) : (
                doacao.autor_nome
              )}
            </p>
          )}

          {usuario && (
            <>
              <ConversaDoacao doacaoId={doacao.id} usuarioId={usuario.id} />
              {doacao.usuario_id === usuario.id && (
                <button type="button" onClick={() => aoExcluir(doacao.id)}>
                  Excluir
                </button>
              )}
            </>
          )}
        </article>
      ))}
    </section>
  );
}

export default ListaDoacoes;
