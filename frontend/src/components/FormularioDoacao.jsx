import { useState } from "react";
import { CATEGORIAS_DOACAO } from "../constants/categorias";
import { CIDADES_ABC } from "../constants/regioes";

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
    <form onSubmit={enviar}>
      <h2>Publicar doação</h2>

      <label>
        Título
        <input name="titulo" value={campos.titulo} onChange={atualizar} minLength={3} maxLength={100} required />
      </label>

      <label>
        Descrição
        <textarea name="descricao" value={campos.descricao} onChange={atualizar} minLength={5} maxLength={500} required />
      </label>

      <label>
        Categoria
        <select name="categoria" value={campos.categoria} onChange={atualizar} required>
          <option value="">Selecione uma categoria</option>
          {CATEGORIAS_DOACAO.map((categoria) => (
            <option key={categoria} value={categoria}>
              {categoria}
            </option>
          ))}
        </select>
      </label>

      <label>
        Região (opcional)
        <select name="regiao" value={campos.regiao} onChange={atualizar}>
          <option value="">Não informar</option>
          {CIDADES_ABC.map((cidade) => (
            <option key={cidade} value={cidade}>
              {cidade}
            </option>
          ))}
        </select>
      </label>

      <label>
        Imagem
        <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={escolherImagem} required />
      </label>

      {campos.imagem && <img src={campos.imagem} alt="Pré-visualização" width="120" />}

      {erro && <p role="alert">{erro}</p>}

      <button type="submit" disabled={enviando}>
        {enviando ? "Publicando..." : "Publicar"}
      </button>
    </form>
  );
}

export default FormularioDoacao;
