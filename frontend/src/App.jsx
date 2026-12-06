import { useEffect, useState } from "react";
import PaginaCadastro from "./pages/PaginaCadastro";
import PaginaLogin from "./pages/PaginaLogin";
import PaginaPerfil from "./pages/PaginaPerfil";
import PaginaPesquisa from "./pages/PaginaPesquisa";
import PaginaPublicar from "./pages/PaginaPublicar";
import { obterSessao, sairUsuario } from "./services/api";

function lerRotaDaUrl() {
  const caminho = window.location.pathname;
  if (caminho === "/login") return { pagina: "login", perfilId: null };
  if (caminho === "/cadastro") return { pagina: "cadastro", perfilId: null };
  if (caminho === "/publicar") return { pagina: "publicar", perfilId: null };
  const matchPerfil = caminho.match(/^\/perfil\/(\d+)$/);
  if (matchPerfil) return { pagina: "perfil", perfilId: Number(matchPerfil[1]) };
  return { pagina: "pesquisa", perfilId: null };
}

function App() {
  const [usuario, setUsuario] = useState(() => obterSessao()?.usuario ?? null);
  const [rota, setRota] = useState(lerRotaDaUrl);

  useEffect(() => {
    const aoVoltarOuAvancar = () => setRota(lerRotaDaUrl());
    window.addEventListener("popstate", aoVoltarOuAvancar);
    return () => window.removeEventListener("popstate", aoVoltarOuAvancar);
  }, []);

  function navegar(destino, perfilId = null) {
    const caminho =
      destino === "perfil" && perfilId
        ? `/perfil/${perfilId}`
        : destino === "pesquisa"
          ? "/"
          : `/${destino}`;
    if (window.location.pathname !== caminho) {
      window.history.pushState(null, "", caminho);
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

  if (rota.pagina === "publicar") {
    return usuario ? (
      <PaginaPublicar usuario={usuario} aoNavegar={navegar} />
    ) : (
      <PaginaLogin aoAutenticar={autenticar} aoNavegar={navegar} />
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
