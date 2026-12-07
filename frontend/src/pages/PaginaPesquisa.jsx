import Cabecalho from "../components/Cabecalho/Cabecalho";
import FiltroDoacoes from "../components/FiltroDoacoes/FiltroDoacoes";
import ListaDoacoes from "../components/ListaDoacoes/ListaDoacoes";
import Pagina from "../components/Pagina/Pagina";
import { useDoacoes } from "../hooks/useDoacoes";

function PaginaPesquisa({ usuario, aoSair, aoNavegar }) {
  const { doacoes, carregando, erro, filtros, setFiltros, remover } = useDoacoes();

  return (
    <Pagina>
      <Cabecalho usuario={usuario} aoNavegar={aoNavegar} aoSair={aoSair} />

      <FiltroDoacoes filtros={filtros} aoMudar={setFiltros} />

      <ListaDoacoes
        doacoes={doacoes}
        carregando={carregando}
        erro={erro}
        usuario={usuario}
        aoExcluir={remover}
        aoAbrirPerfil={(id) => aoNavegar("perfil", id)}
      />
    </Pagina>
  );
}

export default PaginaPesquisa;
