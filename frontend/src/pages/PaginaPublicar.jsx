import Botao from "../components/Botao/Botao";
import FormularioDoacao from "../components/FormularioDoacao/FormularioDoacao";
import Pagina from "../components/Pagina/Pagina";
import { criarDoacao } from "../services/api";

function PaginaPublicar({ usuario, aoNavegar }) {
  async function publicar(dados) {
    await criarDoacao(dados);
    aoNavegar("pesquisa");
  }

  return (
    <Pagina>
      <nav>
        <Botao variante="secundaria" onClick={() => aoNavegar("pesquisa")}>
          Voltar para pesquisa
        </Botao>
      </nav>

      <FormularioDoacao aoEnviar={publicar} regiaoPadrao={usuario.regiao ?? ""} />
    </Pagina>
  );
}

export default PaginaPublicar;
