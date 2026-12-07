import { useState } from "react";
import Botao from "../components/Botao/Botao";
import CampoTexto from "../components/CampoTexto/CampoTexto";
import Pagina from "../components/Pagina/Pagina";
import { loginUsuario } from "../services/api";
import styles from "./PaginaAuth.module.css";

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
    <Pagina>
      <section className={styles.painel}>
        <div className={styles.cabecalho}>
          <h1>Entrar</h1>
          <p className={styles.subtitulo}>
            Acesse sua conta para publicar doações e conversar com outros vizinhos.
          </p>
        </div>

        <form className={styles.formulario} onSubmit={enviar}>
          <CampoTexto
            rotulo="E-mail"
            type="email"
            name="email"
            value={campos.email}
            onChange={atualizar}
            maxLength={150}
            required
          />

          <CampoTexto
            rotulo="Senha"
            type="password"
            name="senha"
            value={campos.senha}
            onChange={atualizar}
            minLength={6}
            maxLength={100}
            required
          />

          {erro && (
            <p className={styles.erro} role="alert">
              {erro}
            </p>
          )}

          <Botao type="submit" disabled={enviando}>
            {enviando ? "Entrando..." : "Entrar"}
          </Botao>
        </form>

        <div className={styles.rodape}>
          <Botao variante="secundaria" onClick={() => aoNavegar("cadastro")}>
            Criar uma conta
          </Botao>
          <Botao variante="secundaria" onClick={() => aoNavegar("pesquisa")}>
            Voltar para pesquisa
          </Botao>
        </div>
      </section>
    </Pagina>
  );
}

export default PaginaLogin;
