import { useState } from "react";
import { loginUsuario } from "../services/api";

function PaginaLogin({ aoAutenticar, aoNavegar }) {
  const [campos, setCampos] = useState({ email: "", senha: "" });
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
      const sessao = await loginUsuario(campos);
      aoAutenticar(sessao.usuario);
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main>
      <h1>Entrar</h1>
      <p>Acesse sua conta para publicar doações e conversar com outros vizinhos.</p>

      <form onSubmit={enviar}>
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

        {erro && <p role="alert">{erro}</p>}

        <button type="submit" disabled={enviando}>
          {enviando ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <div>
        <button type="button" onClick={() => aoNavegar("cadastro")}>
          Criar uma conta
        </button>
        <button type="button" onClick={() => aoNavegar("pesquisa")}>
          Voltar para pesquisa
        </button>
      </div>
    </main>
  );
}

export default PaginaLogin;
