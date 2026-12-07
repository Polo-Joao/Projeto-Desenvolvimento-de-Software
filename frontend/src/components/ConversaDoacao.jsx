import { useEffect, useRef, useState } from "react";
import { denunciarMensagem, enviarMensagem, listarMensagens, urlWebSocket } from "../services/api";
import DenunciaBotao from "./DenunciaBotao";
import styles from "./ConversaDoacao.module.css";

function adicionarSemDuplicar(lista, nova) {
  return lista.some((m) => m.id === nova.id) ? lista : [...lista, nova];
}

function ConversaDoacao({ doacaoId, usuarioId }) {
  const [aberto, setAberto] = useState(false);
  const [mensagens, setMensagens] = useState([]);
  const [texto, setTexto] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const listaRef = useRef(null);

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

    const ws = new WebSocket(urlWebSocket(`/ws/doacoes/${doacaoId}/mensagens`));
    ws.onmessage = (evento) => {
      if (!ativo) return;
      try {
        const nova = JSON.parse(evento.data);
        setMensagens((atual) => adicionarSemDuplicar(atual, nova));
      } catch {
        // ignora mensagens fora do formato esperado
      }
    };

    return () => {
      ativo = false;
      ws.close();
    };
  }, [aberto, doacaoId]);

  useEffect(() => {
    if (aberto && listaRef.current) {
      listaRef.current.scrollTop = listaRef.current.scrollHeight;
    }
  }, [aberto, mensagens.length]);

  async function enviar(evento) {
    evento.preventDefault();
    const limpo = texto.trim();
    if (!limpo) return;
    setEnviando(true);
    setErro("");
    try {
      const nova = await enviarMensagem(doacaoId, limpo);
      setMensagens((atual) => adicionarSemDuplicar(atual, nova));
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
        {aberto ? "Fechar dúvidas e perguntas" : "Dúvidas e perguntas"}
      </button>

      {aberto && (
        <div>
          {carregando && <p>Carregando conversa...</p>}
          {erro && <p role="alert">{erro}</p>}

          {!carregando && mensagens.length === 0 && <p>Nenhuma mensagem ainda. Comece a conversa!</p>}

          {mensagens.length > 0 && (
            <ul ref={listaRef} className={styles.listaMensagens}>
              {mensagens.map((m) => (
                <li key={m.id} className={styles.itemMensagem}>
                  <strong>{m.autor_nome ?? "Vizinho"}:</strong> {m.texto}
                  {m.autor_id !== usuarioId && (
                    <DenunciaBotao
                      rotulo="Denunciar mensagem"
                      aoEnviar={(dados) => denunciarMensagem(m.id, dados)}
                    />
                  )}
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
