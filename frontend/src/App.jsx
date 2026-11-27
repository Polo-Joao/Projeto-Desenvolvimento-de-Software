import { useState } from "react";
import FiltroDoacoes from "./components/FiltroDoacoes";
import FormularioDoacao from "./components/FormularioDoacao";
import ListaDoacoes from "./components/ListaDoacoes";
import PainelAuth from "./components/PainelAuth";
import { useDoacoes } from "./hooks/useDoacoes";
import { obterSessao, sairUsuario } from "./services/api";

function App() {
  const [usuario, setUsuario] = useState(() => obterSessao()?.usuario ?? null);
  const { doacoes, carregando, erro, filtros, setFiltros, adicionar, remover } = useDoacoes();

  function sair() {
    sairUsuario();
    setUsuario(null);
  }

  return (
    <main>
      <h1>Doações entre Vizinhos</h1>
      <p>Encontre itens disponíveis na sua comunidade.</p>

      <PainelAuth usuario={usuario} aoAutenticar={setUsuario} aoSair={sair} />

      {usuario && <FormularioDoacao aoEnviar={adicionar} />}
      <FiltroDoacoes filtros={filtros} aoMudar={setFiltros} />

      {carregando && <p>Carregando doações...</p>}
      {erro && <p role="alert">{erro}</p>}
      {!carregando && !erro && (
        <ListaDoacoes doacoes={doacoes} usuario={usuario} aoExcluir={remover} />
      )}
    </main>
  );
}

export default App;
