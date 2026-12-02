import { useState } from "react";
import { CIDADES_ABC } from "../constants/regioes";
import { cadastrarUsuario } from "../services/api";

function PaginaCadastro({ aoAutenticar, aoNavegar }) {
  const [campos, setCampos] = useState({ nome: "", email: "", senha: "", regiao: "" });
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  function atualizar(evento) {
    const { name, value } = evento.target;
    setCampos((atual) => ({ ...atual, [name]: value }));
  }

  async function enviar(evento) {
    evento.preventDefault();
    setEnviando(true);
    setErro("");
    try {
      const sessao = await cadastrarUsuario(campos);
      aoAutenticar(sessao.usuario);
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main>
      <h1>Criar conta</h1>
      <p>Cadastre-se para doar itens e trocar mensagens na comunidade.</p>

      <form onSubmit={enviar}>
        <label>
          Nome
          <input name="nome" value={campos.nome} onChange={atualizar} minLength={2} maxLength={100} required />
        </label>

        <label>
          E-mail
          <input type="email" name="email" value={campos.email} onChange={atualizar} maxLength={150} required />
        </label>

        <label>
          Senha
          <input
            type="password"
            name="senha"
            value={campos.senha}
            onChange={atualizar}
            minLength={6}
            maxLength={100}
            required
          />
        </label>

        <label>
          Cidade (ABC Paulista)
          <select name="regiao" value={campos.regiao} onChange={atualizar} required>
            <option value="">Selecione onde você mora</option>
            {CIDADES_ABC.map((cidade) => (
              <option key={cidade} value={cidade}>
                {cidade}
              </option>
            ))}
          </select>
        </label>

        {erro && <p role="alert">{erro}</p>}

        <button type="submit" disabled={enviando}>
          {enviando ? "Cadastrando..." : "Cadastrar"}
        </button>
      </form>

      <div>
        <button type="button" onClick={() => aoNavegar("login")}>
          Já tenho conta
        </button>
        <button type="button" onClick={() => aoNavegar("pesquisa")}>
          Voltar para pesquisa
        </button>
      </div>
    </main>
  );
}

export default PaginaCadastro;
