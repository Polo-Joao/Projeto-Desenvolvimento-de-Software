import { useEffect, useState } from "react";
import { criarDoacao, excluirDoacao, listarDoacoes } from "../services/api";

export function useDoacoes(filtrosIniciais = {}) {
  const [doacoes, setDoacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [filtros, setFiltros] = useState({
    categoria: "",
    regiao: "",
    ...filtrosIniciais,
  });

  useEffect(() => {
    let ativo = true; // evita atualizar estado se o componente já foi desmontado ou o filtro mudou

    async function carregar() {
      try {
        const dados = await listarDoacoes(filtros);
        if (ativo) {
          setDoacoes(dados);
          setErro("");
        }
      } catch (e) {
        if (ativo) setErro(e.message);
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregar();
    return () => {
      ativo = false;
    };
  }, [filtros]);

  // Deixa o erro subir: quem chama (o formulário) decide como mostrá-lo.
  async function adicionar(dados) {
    const nova = await criarDoacao(dados);
    setDoacoes((atual) => [...atual, nova]);
  }

  async function remover(id) {
    try {
      await excluirDoacao(id);
      setDoacoes((atual) => atual.filter((d) => d.id !== id));
    } catch (e) {
      setErro(e.message);
    }
  }

  return { doacoes, carregando, erro, filtros, setFiltros, adicionar, remover };
}
