import { useState } from "react";
import Botao from "../components/Botao/Botao";
import CampoSelect from "../components/CampoSelect/CampoSelect";
import CampoTexto from "../components/CampoTexto/CampoTexto";
import Pagina from "../components/Pagina/Pagina";
import { CIDADES_ABC } from "../constants/regioes";
import { cadastrarUsuario } from "../services/api";
import styles from "./PaginaAuth.module.css";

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
    <Pagina>
      <section className={styles.painel}>
        <div className={styles.cabecalho}>
          <h1>Criar conta</h1>
          <p className={styles.subtitulo}>
            Cadastre-se para doar itens e trocar mensagens na comunidade.
          </p>
        </div>

        <form className={styles.formulario} onSubmit={enviar}>
          <CampoTexto
            rotulo="Nome"
            name="nome"
            value={campos.nome}
            onChange={atualizar}
            minLength={2}
            maxLength={100}
            required
          />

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

          <CampoSelect
            rotulo="Cidade (ABC Paulista)"
            name="regiao"
            value={campos.regiao}
            onChange={atualizar}
            required
          >
            <option value="">Selecione onde você mora</option>
            {CIDADES_ABC.map((cidade) => (
              <option key={cidade} value={cidade}>
                {cidade}
              </option>
            ))}
          </CampoSelect>

          {erro && (
            <p className={styles.erro} role="alert">
              {erro}
            </p>
          )}

          <Botao type="submit" disabled={enviando}>
            {enviando ? "Cadastrando..." : "Cadastrar"}
          </Botao>
        </form>

        <div className={styles.rodape}>
          <Botao variante="secundaria" onClick={() => aoNavegar("login")}>
            Já tenho conta
          </Botao>
          <Botao variante="secundaria" onClick={() => aoNavegar("pesquisa")}>
            Voltar para pesquisa
          </Botao>
        </div>
      </section>
    </Pagina>
  );
}

export default PaginaCadastro;
