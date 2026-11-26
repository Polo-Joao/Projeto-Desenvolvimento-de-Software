function FiltroDoacoes({ filtros, aoMudar }) {
  function atualizar(evento) {
    const { name, value } = evento.target;
    aoMudar({ ...filtros, [name]: value });
  }

  return (
    <form role="search" onSubmit={(e) => e.preventDefault()}>
      <h2>Filtrar doações</h2>

      <label>
        Categoria
        <input name="categoria" value={filtros.categoria} onChange={atualizar} />
      </label>

      <label>
        Região
        <input name="regiao" value={filtros.regiao} onChange={atualizar} />
      </label>
    </form>
  );
}

export default FiltroDoacoes;
