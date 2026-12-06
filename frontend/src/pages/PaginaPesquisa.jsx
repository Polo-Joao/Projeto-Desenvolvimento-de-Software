import FiltroDoacoes from "../components/FiltroDoacoes";
import ListaDoacoes from "../components/ListaDoacoes";
import { useDoacoes } from "../hooks/useDoacoes";

function PaginaPesquisa({ usuario, aoSair, aoNavegar }) {
  const { doacoes, carregando, erro, filtros, setFiltros, remover } = useDoacoes();

  return (
    <main>
      <header>
        <h1>ABCDoações</h1>
        <p>Encontre itens disponíveis na sua comunidade.</p>

        <nav>
          {usuario ? (
            <>
              <span>
                Olá, <strong>{usuario.nome}</strong>
              </span>
              <button type="button" onClick={() => aoNavegar("perfil", usuario.id)}>
                Meu perfil
              </button>
              <button type="button" onClick={() => aoNavegar("publicar")}>
                Criar publicação
              </button>
              <button type="button" onClick={aoSair}>
                Sair
              </button>
            </>
          ) : (
            <button type="button" onClick={() => aoNavegar("login")}>
              Entrar
            </button>
          )}
        </nav>
      </header>

      <FiltroDoacoes filtros={filtros} aoMudar={setFiltros} />

      {carregando && <p>Carregando doações...</p>}
      {erro && <p role="alert">{erro}</p>}
      {!carregando && !erro && (
        <ListaDoacoes
          doacoes={doacoes}
          usuario={usuario}
          aoExcluir={remover}
          aoAbrirPerfil={(id) => aoNavegar("perfil", id)}
        />
      )}
    </main>
  );
}

export default PaginaPesquisa;
