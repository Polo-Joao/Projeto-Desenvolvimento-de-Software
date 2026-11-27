import { useState } from "react";
import { cadastrarUsuario, loginUsuario } from "../services/api";

const VAZIO = { nome: "", email: "", senha: "" };

function PainelAuth({ usuario, aoAutenticar, aoSair }) {
  const [modo, setModo] = useState("login");
  const [campos, setCampos] = useState(VAZIO);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  if (usuario) {
    return (
      <section>
        <p>
          Olá, <strong>{usuario.nome}</strong> ({usuario.email})
        </p>
        <button type="button" onClick={aoSair}>
          Sair
        </button>
      </section>
    );
  }

  function atualizar(evento) {
    const { name, value } = evento.target;
    setCampos((atual) => ({ ...atual, [name]: value }));
  }

  function alternarModo(novoModo) {
    setModo(novoModo);
    setErro("");
  }

  async function enviar(evento) {
    evento.preventDefault();
    setEnviando(true);
    setErro("");
    try {
      const acao = modo === "cadastro" ? cadastrarUsuario : loginUsuario;
      const sessao = await acao(campos);
      setCampos(VAZIO);
      aoAutenticar(sessao.usuario);
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section>
      <h2>{modo === "cadastro" ? "Criar conta" : "Entrar"}</h2>
      <p>Faça login para publicar doações e conversar com outros vizinhos.</p>

      <form onSubmit={enviar}>
        {modo === "cadastro" && (
          <label>
            Nome
            <input name="nome" value={campos.nome} onChange={atualizar} minLength={2} maxLength={100} required />
          </label>
        )}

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
          {enviando ? "Aguarde..." : modo === "cadastro" ? "Cadastrar" : "Entrar"}
        </button>
      </form>

      {modo === "login" ? (
        <button type="button" onClick={() => alternarModo("cadastro")}>
          Criar nova conta
        </button>
      ) : (
        <button type="button" onClick={() => alternarModo("login")}>
          Já tenho conta
        </button>
      )}
    </section>
  );
}

export default PainelAuth;
