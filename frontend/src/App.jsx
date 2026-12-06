import { useEffect, useState } from "react";
import PaginaCadastro from "./pages/PaginaCadastro";
import PaginaLogin from "./pages/PaginaLogin";
import PaginaPerfil from "./pages/PaginaPerfil";
import PaginaPesquisa from "./pages/PaginaPesquisa";
import { obterSessao, sairUsuario } from "./services/api";

function lerRotaDaUrl() {
  const hash = window.location.hash;
  if (hash === "#/login") return { pagina: "login", perfilId: null };
  if (hash === "#/cadastro") return { pagina: "cadastro", perfilId: null };
  const matchPerfil = hash.match(/^#\/perfil\/(\d+)$/);
  if (matchPerfil) return { pagina: "perfil", perfilId: Number(matchPerfil[1]) };
  return { pagina: "pesquisa", perfilId: null };
}

function App() {
  const [usuario, setUsuario] = useState(() => obterSessao()?.usuario ?? null);
  const [rota, setRota] = useState(lerRotaDaUrl);

  useEffect(() => {
    const aoMudarHash = () => setRota(lerRotaDaUrl());
    window.addEventListener("hashchange", aoMudarHash);
    return () => window.removeEventListener("hashchange", aoMudarHash);
  }, []);

  function navegar(destino, perfilId = null) {
    const hash =
      destino === "perfil" && perfilId
        ? `#/perfil/${perfilId}`
        : destino === "pesquisa"
          ? "#/"
          : `#/${destino}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    setRota({ pagina: destino, perfilId });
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

  if (rota.pagina === "perfil" && rota.perfilId) {
    return (
      <PaginaPerfil
        key={rota.perfilId}
        perfilId={rota.perfilId}
        usuario={usuario}
        aoNavegar={navegar}
      />
    );
  }

  if (!usuario && rota.pagina === "login") {
    return <PaginaLogin aoAutenticar={autenticar} aoNavegar={navegar} />;
  }

  if (!usuario && rota.pagina === "cadastro") {
    return <PaginaCadastro aoAutenticar={autenticar} aoNavegar={navegar} />;
  }

  return <PaginaPesquisa usuario={usuario} aoSair={sair} aoNavegar={navegar} />;
}

export default App;
