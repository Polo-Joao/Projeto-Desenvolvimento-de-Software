const API_URL = import.meta.env?.VITE_API_URL ?? "http://127.0.0.1:8000";
const CHAVE_SESSAO = "abcdoacoes_sessao";
let sessaoMemoria = null;

export function obterSessao() {
  try {
    const salvo = globalThis.localStorage?.getItem(CHAVE_SESSAO);
    if (salvo) return JSON.parse(salvo);
  } catch {
    // ambiente sem localStorage (ex.: testes no Node)
  }
  return sessaoMemoria;
}

export function salvarSessao(sessao) {
  sessaoMemoria = sessao;
  try {
    if (sessao)
      globalThis.localStorage?.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
    else globalThis.localStorage?.removeItem(CHAVE_SESSAO);
  } catch {
    // ambiente sem localStorage
  }
}

async function requisitar(caminho, opcoes = {}) {
  const sessao = obterSessao();
  const headers = { ...opcoes.headers };
  if (sessao?.token) {
    headers.Authorization = `Bearer ${sessao.token}`;
  }

  let resposta;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, { ...opcoes, headers });
  } catch {
    throw new Error(
      "Não foi possível conectar à API. Verifique se o backend está funcionando.",
    );
  }

  if (!resposta.ok) {
    throw new Error(await extrairMensagemErro(resposta));
  }
  if (resposta.status === 204) return null; // DELETE não devolve corpo
  return resposta.json();
}

// O FastAPI devolve erros 422 como lista em `detail`; os demais, como texto.
async function extrairMensagemErro(resposta) {
  try {
    const { detail } = await resposta.json();
    if (Array.isArray(detail)) {
      return detail.map((d) => `${d.loc.at(-1)}: ${d.msg}`).join("; ");
    }
    if (typeof detail === "string") return detail;
  } catch {
    // corpo sem JSON: cai na mensagem padrão abaixo
  }
  return `Erro ${resposta.status} ao falar com a API.`;
}

export const cadastrarUsuario = async (dados) => {
  const sessao = await requisitar("/auth/cadastro", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
  salvarSessao(sessao);
  return sessao;
};

export const loginUsuario = async (dados) => {
  const sessao = await requisitar("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
  salvarSessao(sessao);
  return sessao;
};

export const sairUsuario = () => salvarSessao(null);

export const obterPerfil = (id) => requisitar(`/usuarios/${id}`);

export const listarDoacoes = ({
  categoria = "",
  regiao = "",
  usuario_id = "",
} = {}) => {
  const params = new URLSearchParams();
  if (categoria) params.set("categoria", categoria);
  if (regiao) params.set("regiao", regiao);
  if (usuario_id !== "" && usuario_id !== null && usuario_id !== undefined) {
    params.set("usuario_id", String(usuario_id));
  }
  const query = params.toString();
  return requisitar(query ? `/doacoes?${query}` : "/doacoes");
};

export const excluirDoacao = (id) =>
  requisitar(`/doacoes/${id}`, { method: "DELETE" });

export const criarDoacao = (dados) =>
  requisitar("/doacoes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });

export const listarMensagens = (doacaoId) =>
  requisitar(`/doacoes/${doacaoId}/mensagens`);

export const enviarMensagem = (doacaoId, texto) =>
  requisitar(`/doacoes/${doacaoId}/mensagens`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ texto }),
  });

const enviarDenuncia = (caminho, dados) =>
  requisitar(caminho, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });

export const denunciarPerfil = (usuarioId, dados) =>
  enviarDenuncia(`/usuarios/${usuarioId}/denuncias`, dados);

export const denunciarMensagem = (mensagemId, dados) =>
  enviarDenuncia(`/mensagens/${mensagemId}/denuncias`, dados);

export function urlWebSocket(caminho) {
  const token = obterSessao()?.token;
  const base = API_URL.replace(/^http/, "ws");
  const separador = caminho.includes("?") ? "&" : "?";
  return token
    ? `${base}${caminho}${separador}token=${encodeURIComponent(token)}`
    : `${base}${caminho}`;
}
