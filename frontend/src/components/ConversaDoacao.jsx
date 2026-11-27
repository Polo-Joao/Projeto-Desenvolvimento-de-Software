import { useEffect, useState } from "react";
import { enviarMensagem, listarMensagens } from "../services/api";

function ConversaDoacao({ doacaoId }) {
  const [aberto, setAberto] = useState(false);
  const [mensagens, setMensagens] = useState([]);
  const [texto, setTexto] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!aberto) return;
    let ativo = true;

    async function carregar() {
      setCarregando(true);
      setErro("");
      try {
        const dados = await listarMensagens(doacaoId);
        if (ativo) setMensagens(dados);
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
  }, [aberto, doacaoId]);

  async function enviar(evento) {
    evento.preventDefault();
    const limpo = texto.trim();
    if (!limpo) return;
    setEnviando(true);
    setErro("");
    try {
      const nova = await enviarMensagem(doacaoId, limpo);
      setMensagens((atual) => [...atual, nova]);
      setTexto("");
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={() => setAberto((atual) => !atual)}>
        {aberto ? "Fechar conversa" : "Conversar"}
      </button>

      {aberto && (
        <div>
          {carregando && <p>Carregando conversa...</p>}
          {erro && <p role="alert">{erro}</p>}

          {!carregando && mensagens.length === 0 && <p>Nenhuma mensagem ainda. Comece a conversa!</p>}

          {mensagens.length > 0 && (
            <ul>
              {mensagens.map((m) => (
                <li key={m.id}>
                  <strong>{m.autor_nome ?? "Vizinho"}:</strong> {m.texto}
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={enviar}>
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escreva uma mensagem..."
              maxLength={500}
              required
            />
            <button type="submit" disabled={enviando}>
              {enviando ? "Enviando..." : "Enviar"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default ConversaDoacao;
