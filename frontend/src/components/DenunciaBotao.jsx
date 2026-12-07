import { useState } from "react";
import { MOTIVOS_DENUNCIA } from "../constants/denuncias";

function DenunciaBotao({ rotulo = "Denunciar", aoEnviar }) {
  const [aberto, setAberto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [detalhes, setDetalhes] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");

  if (enviado) {
    return <p role="status">Denúncia enviada. Obrigado por avisar.</p>;
  }

  function cancelar() {
    setAberto(false);
    setErro("");
  }

  async function enviar(evento) {
    evento.preventDefault();
    setEnviando(true);
    setErro("");
    try {
      await aoEnviar({ motivo, detalhes: detalhes.trim() || null });
      setEnviado(true);
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  if (!aberto) {
    return (
      <button type="button" onClick={() => setAberto(true)}>
        {rotulo}
      </button>
    );
  }

  return (
    <form onSubmit={enviar}>
      <label>
        Motivo da denúncia
        <select value={motivo} onChange={(e) => setMotivo(e.target.value)} required>
          <option value="">Selecione um motivo</option>
          {MOTIVOS_DENUNCIA.map((m) => (
            <option key={m.valor} value={m.valor}>
              {m.rotulo}
            </option>
          ))}
        </select>
      </label>

      <label>
        Detalhes (opcional)
        <textarea value={detalhes} onChange={(e) => setDetalhes(e.target.value)} maxLength={300} />
      </label>

      {erro && <p role="alert">{erro}</p>}

      <button type="submit" disabled={enviando}>
        {enviando ? "Enviando..." : "Enviar denúncia"}
      </button>
      <button type="button" onClick={cancelar}>
        Cancelar
      </button>
    </form>
  );
}

export default DenunciaBotao;
