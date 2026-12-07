import { CATEGORIAS_DOACAO } from "../../constants/categorias";
import { CIDADES_ABC } from "../../constants/regioes";
import CampoSelect from "../CampoSelect/CampoSelect";
import styles from "./FiltroDoacoes.module.css";

function FiltroDoacoes({ filtros, aoMudar }) {
  function atualizar(evento) {
    const { name, value } = evento.target;
    aoMudar({ ...filtros, [name]: value });
  }

  return (
    <form className={styles.barra} role="search" onSubmit={(e) => e.preventDefault()}>
      <h2 className={styles.srOnly}>Filtrar doações</h2>

      <CampoSelect rotulo="Categoria" name="categoria" value={filtros.categoria} onChange={atualizar}>
        <option value="">Todas as categorias</option>
        {CATEGORIAS_DOACAO.map((categoria) => (
          <option key={categoria} value={categoria}>
            {categoria}
          </option>
        ))}
      </CampoSelect>

      <CampoSelect rotulo="Região" name="regiao" value={filtros.regiao} onChange={atualizar}>
        <option value="">Todas as cidades</option>
        {CIDADES_ABC.map((cidade) => (
          <option key={cidade} value={cidade}>
            {cidade}
          </option>
        ))}
      </CampoSelect>
    </form>
  );
}

export default FiltroDoacoes;
