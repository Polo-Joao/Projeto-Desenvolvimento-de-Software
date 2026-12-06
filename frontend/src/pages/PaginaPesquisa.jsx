import { useState } from "react";
import FiltroDoacoes from "../components/FiltroDoacoes";
import FormularioDoacao from "../components/FormularioDoacao";
import ListaDoacoes from "../components/ListaDoacoes";
import { useDoacoes } from "../hooks/useDoacoes";

function PaginaPesquisa({ usuario, aoSair, aoNavegar }) {
  const { doacoes, carregando, erro, filtros, setFiltros, adicionar, remover } = useDoacoes();
  const [mostrandoFormulario, setMostrandoFormulario] = useState(false);

  async function publicar(dados) {
    await adicionar(dados);
    setMostrandoFormulario(false);
  }

  return (
    <main>
      <header>
        <h1>Doações entre Vizinhos</h1>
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
              <button type="button" onClick={() => setMostrandoFormulario((atual) => !atual)}>
                {mostrandoFormulario ? "Fechar publicação" : "Criar publicação"}
              </button>
              <button type="button" onClick={aoSair}>
                Sair
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => aoNavegar("login")}>
                Entrar
              </button>
              <button type="button" onClick={() => aoNavegar("cadastro")}>
                Criar uma conta
              </button>
            </>
          )}
        </nav>
      </header>

      {usuario && mostrandoFormulario && (
        <FormularioDoacao aoEnviar={publicar} regiaoPadrao={usuario.regiao ?? ""} />
      )}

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
