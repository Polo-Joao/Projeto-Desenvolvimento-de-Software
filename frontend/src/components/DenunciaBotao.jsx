import { useState } from "react";
import { MOTIVOS_DENUNCIA } from "../constants/denuncias";
import Botao from "./Botao/Botao";
import CampoSelect from "./CampoSelect/CampoSelect";
import CampoTexto from "./CampoTexto/CampoTexto";
import styles from "./DenunciaBotao.module.css";

function DenunciaBotao({ rotulo = "Denunciar", aoEnviar }) {
  const [aberto, setAberto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [detalhes, setDetalhes] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");

  if (enviado) {
    return (
      <p className={styles.status} role="status">
        Denúncia enviada. Obrigado por avisar.
      </p>
    );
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
      <Botao variante="secundaria" onClick={() => setAberto(true)}>
        {rotulo}
      </Botao>
    );
  }

  return (
    <form className={styles.formulario} onSubmit={enviar}>
      <CampoSelect
        rotulo="Motivo da denúncia"
        value={motivo}
        onChange={(e) => setMotivo(e.target.value)}
        required
      >
        <option value="">Selecione um motivo</option>
        {MOTIVOS_DENUNCIA.map((m) => (
          <option key={m.valor} value={m.valor}>
            {m.rotulo}
          </option>
        ))}
      </CampoSelect>

      <CampoTexto
        rotulo="Detalhes (opcional)"
        value={detalhes}
        onChange={(e) => setDetalhes(e.target.value)}
        maxLength={300}
        multilinha
      />

      {erro && (
        <p className={styles.erro} role="alert">
          {erro}
        </p>
      )}

      <div className={styles.acoes}>
        <Botao type="submit" disabled={enviando}>
          {enviando ? "Enviando..." : "Enviar denúncia"}
        </Botao>
        <Botao variante="secundaria" onClick={cancelar}>
          Cancelar
        </Botao>
      </div>
    </form>
  );
}

export default DenunciaBotao;
