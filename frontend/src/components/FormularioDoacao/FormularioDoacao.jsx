import { useState } from "react";
import { CATEGORIAS_DOACAO } from "../../constants/categorias";
import { CIDADES_ABC } from "../../constants/regioes";
import Botao from "../Botao/Botao";
import CampoSelect from "../CampoSelect/CampoSelect";
import CampoTexto from "../CampoTexto/CampoTexto";
import styles from "./FormularioDoacao.module.css";

const VAZIO = { titulo: "", descricao: "", categoria: "", regiao: "", imagem: "" };
const LIMITE_IMAGEM = 1024 * 1024; // 1 MB, abaixo do limite do backend após o base64

// Limites iguais aos de Backend/app/schemas.py
function FormularioDoacao({ aoEnviar, regiaoPadrao = "" }) {
  const [campos, setCampos] = useState({ ...VAZIO, regiao: regiaoPadrao });
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  function atualizar(evento) {
    const { name, value } = evento.target;
    setCampos((atual) => ({ ...atual, [name]: value }));
  }

  function escolherImagem(evento) {
    const arquivo = evento.target.files[0];
    setCampos((atual) => ({ ...atual, imagem: "" }));
    if (!arquivo) return;
    if (arquivo.size > LIMITE_IMAGEM) {
      evento.target.value = "";
      setErro("A imagem deve ter no máximo 1 MB.");
      return;
    }

    setErro("");
    const leitor = new FileReader();
    leitor.onload = () => setCampos((atual) => ({ ...atual, imagem: leitor.result }));
    leitor.readAsDataURL(arquivo);
  }

  async function enviar(evento) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    if (!campos.imagem) {
      setErro("Escolha uma imagem para a doação.");
      return;
    }
    setEnviando(true);
    setErro("");
    try {
      await aoEnviar({
        titulo: campos.titulo.trim(),
        descricao: campos.descricao.trim(),
        categoria: campos.categoria.trim(),
        regiao: campos.regiao.trim() || null,
        imagem: campos.imagem,
      });
      setCampos({ ...VAZIO, regiao: regiaoPadrao });
      formulario.reset(); // limpa o campo de arquivo
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className={styles.painel} onSubmit={enviar}>
      <h1>Publicar doação</h1>

      <CampoTexto
        rotulo="Título"
        name="titulo"
        value={campos.titulo}
        onChange={atualizar}
        minLength={3}
        maxLength={100}
        required
      />

      <CampoTexto
        rotulo="Descrição"
        name="descricao"
        value={campos.descricao}
        onChange={atualizar}
        minLength={5}
        maxLength={500}
        multilinha
        required
      />

      <div className={styles.linhaDupla}>
        <CampoSelect
          rotulo="Categoria"
          name="categoria"
          value={campos.categoria}
          onChange={atualizar}
          required
        >
          <option value="">Selecione uma categoria</option>
          {CATEGORIAS_DOACAO.map((categoria) => (
            <option key={categoria} value={categoria}>
              {categoria}
            </option>
          ))}
        </CampoSelect>

        <CampoSelect
          rotulo="Região (opcional)"
          name="regiao"
          value={campos.regiao}
          onChange={atualizar}
        >
          <option value="">Não informar</option>
          {CIDADES_ABC.map((cidade) => (
            <option key={cidade} value={cidade}>
              {cidade}
            </option>
          ))}
        </CampoSelect>
      </div>

      <CampoTexto
        rotulo="Imagem (até 1 MB)"
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={escolherImagem}
        required
      />

      {campos.imagem && (
        <img className={styles.previa} src={campos.imagem} alt="Pré-visualização da doação" />
      )}

      {erro && (
        <p className={styles.erro} role="alert">
          {erro}
        </p>
      )}

      <Botao type="submit" disabled={enviando}>
        {enviando ? "Publicando..." : "Publicar"}
      </Botao>
    </form>
  );
}

export default FormularioDoacao;
