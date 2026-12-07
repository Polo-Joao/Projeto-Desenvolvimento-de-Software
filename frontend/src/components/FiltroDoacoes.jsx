import { CATEGORIAS_DOACAO } from "../constants/categorias";
import { CIDADES_ABC } from "../constants/regioes";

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
        <select name="categoria" value={filtros.categoria} onChange={atualizar}>
          <option value="">Todas as categorias</option>
          {CATEGORIAS_DOACAO.map((categoria) => (
            <option key={categoria} value={categoria}>
              {categoria}
            </option>
          ))}
        </select>
      </label>

      <label>
        Região
        <select name="regiao" value={filtros.regiao} onChange={atualizar}>
          <option value="">Todas as cidades</option>
          {CIDADES_ABC.map((cidade) => (
            <option key={cidade} value={cidade}>
              {cidade}
            </option>
          ))}
        </select>
      </label>
    </form>
  );
}

export default FiltroDoacoes;
