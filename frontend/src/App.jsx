import { useEffect, useState } from "react";
import PaginaCadastro from "./pages/PaginaCadastro";
import PaginaLogin from "./pages/PaginaLogin";
import PaginaPesquisa from "./pages/PaginaPesquisa";
import { obterSessao, sairUsuario } from "./services/api";

const ROTAS = {
  "#/login": "login",
  "#/cadastro": "cadastro",
};

function lerPaginaDaUrl() {
  return ROTAS[window.location.hash] ?? "pesquisa";
}

function App() {
  const [usuario, setUsuario] = useState(() => obterSessao()?.usuario ?? null);
  const [pagina, setPagina] = useState(lerPaginaDaUrl);

  useEffect(() => {
    const aoMudarHash = () => setPagina(lerPaginaDaUrl());
    window.addEventListener("hashchange", aoMudarHash);
    return () => window.removeEventListener("hashchange", aoMudarHash);
  }, []);

  function navegar(destino) {
    const hash = destino === "pesquisa" ? "#/" : `#/${destino}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    setPagina(destino);
  }

  function autenticar(novoUsuario) {
    setUsuario(novoUsuario);
    navegar("pesquisa");
  }

  function sair() {
    sairUsuario();
    setUsuario(null);
    navegar("pesquisa");
  }

  if (!usuario && pagina === "login") {
    return <PaginaLogin aoAutenticar={autenticar} aoNavegar={navegar} />;
  }

  if (!usuario && pagina === "cadastro") {
    return <PaginaCadastro aoAutenticar={autenticar} aoNavegar={navegar} />;
  }

  return <PaginaPesquisa usuario={usuario} aoSair={sair} aoNavegar={navegar} />;
}

export default App;
