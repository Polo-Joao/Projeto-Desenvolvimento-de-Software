import FormularioDoacao from "../components/FormularioDoacao";
import { criarDoacao } from "../services/api";

function PaginaPublicar({ usuario, aoNavegar }) {
  async function publicar(dados) {
    await criarDoacao(dados);
    aoNavegar("pesquisa");
  }

  return (
    <main>
      <nav>
        <button type="button" onClick={() => aoNavegar("pesquisa")}>
          Voltar para pesquisa
        </button>
      </nav>

      <FormularioDoacao aoEnviar={publicar} regiaoPadrao={usuario.regiao ?? ""} />
    </main>
  );
}

export default PaginaPublicar;
