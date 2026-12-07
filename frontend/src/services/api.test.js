import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  criarDoacao,
  denunciarMensagem,
  denunciarPerfil,
  enviarMensagem,
  excluirDoacao,
  listarDoacoes,
  listarMensagens,
  loginUsuario,
  obterPerfil,
  obterSessao,
  sairUsuario,
  urlWebSocket,
} from "./api.js";

const fetchOriginal = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = fetchOriginal;
  sairUsuario();
});

describe("services/api", () => {
  it("listarDoacoes retorna lista JSON", async () => {
    const lista = [{ id: 1, titulo: "Mesa", descricao: "Madeira", categoria: "Móveis", regiao: null }];
    globalThis.fetch = async () => ({ ok: true, json: async () => lista });

    assert.deepEqual(await listarDoacoes(), lista);
  });

  it("listarDoacoes envia filtros como query string", async () => {
    let urlChamada;
    globalThis.fetch = async (url) => {
      urlChamada = url;
      return { ok: true, json: async () => [] };
    };

    await listarDoacoes({ categoria: "Livros", regiao: "" });
    assert.match(urlChamada, /\/doacoes\?categoria=Livros$/);
  });

  it("listarDoacoes envia usuario_id e obterPerfil consulta /usuarios/{id}", async () => {
    const urls = [];
    globalThis.fetch = async (url) => {
      urls.push(url);
      return { ok: true, json: async () => ({ id: 3, nome: "Ana" }) };
    };

    await listarDoacoes({ usuario_id: 3 });
    await obterPerfil(3);

    assert.match(urls[0], /\/doacoes\?usuario_id=3$/);
    assert.match(urls[1], /\/usuarios\/3$/);
  });

  it("loginUsuario salva sessao e envia token Bearer nas proximas chamadas", async () => {
    const chamadas = [];
    globalThis.fetch = async (url, opcoes) => {
      chamadas.push({ url, opcoes });
      if (url.endsWith("/auth/login")) {
        return {
          ok: true,
          json: async () => ({ token: "1.abc", usuario: { id: 1, nome: "Ana", email: "ana@teste.com" } }),
        };
      }
      return { ok: true, json: async () => ({ id: 10 }) };
    };

    await loginUsuario({ email: "ana@teste.com", senha: "123456" });
    assert.equal(obterSessao().usuario.nome, "Ana");

    await criarDoacao({ titulo: "Livro", descricao: "Bom estado", categoria: "Livros" });
    assert.equal(chamadas[1].opcoes.headers.Authorization, "Bearer 1.abc");
  });

  it("listarMensagens e enviarMensagem usam rota da doacao", async () => {
    const chamadas = [];
    globalThis.fetch = async (url, opcoes) => {
      chamadas.push({ url, opcoes });
      return { ok: true, json: async () => [{ id: 1, texto: "Oi" }] };
    };

    await listarMensagens(5);
    await enviarMensagem(5, "Ainda tem?");

    assert.match(chamadas[0].url, /\/doacoes\/5\/mensagens$/);
    assert.match(chamadas[1].url, /\/doacoes\/5\/mensagens$/);
    assert.equal(chamadas[1].opcoes.method, "POST");
  });

  it("urlWebSocket converte para ws e inclui o token da sessao", async () => {
    globalThis.fetch = async () => ({
      ok: true,
      json: async () => ({ token: "2.xyz", usuario: { id: 2, nome: "Beto", email: "b@t.com" } }),
    });
    await loginUsuario({ email: "b@t.com", senha: "123456" });

    const wsUrl = urlWebSocket("/ws/doacoes/5/mensagens");
    assert.match(wsUrl, /^ws:\/\/.*\/ws\/doacoes\/5\/mensagens\?token=2\.xyz$/);
  });

  it("denunciarPerfil e denunciarMensagem enviam POST com motivo", async () => {
    const chamadas = [];
    globalThis.fetch = async (url, opcoes) => {
      chamadas.push({ url, opcoes });
      return { ok: true, json: async () => ({ id: 1, tipo: "perfil", motivo: "spam" }) };
    };

    await denunciarPerfil(2, { motivo: "spam", detalhes: null });
    await denunciarMensagem(9, { motivo: "ofensivo", detalhes: "xingou" });

    assert.match(chamadas[0].url, /\/usuarios\/2\/denuncias$/);
    assert.match(chamadas[1].url, /\/mensagens\/9\/denuncias$/);
    assert.equal(chamadas[1].opcoes.method, "POST");
    assert.deepEqual(JSON.parse(chamadas[1].opcoes.body), { motivo: "ofensivo", detalhes: "xingou" });
  });

  it("excluirDoacao envia DELETE e aceita resposta 204", async () => {
    let chamado;
    globalThis.fetch = async (url, opcoes) => {
      chamado = { url, opcoes };
      return { ok: true, status: 204 };
    };

    assert.equal(await excluirDoacao(7), null);
    assert.equal(chamado.opcoes.method, "DELETE");
    assert.match(chamado.url, /\/doacoes\/7$/);
  });

  it("formata erros 422 do FastAPI em texto legivel", async () => {
    globalThis.fetch = async () => ({
      ok: false,
      status: 422,
      json: async () => ({ detail: [{ loc: ["body", "titulo"], msg: "too short" }] }),
    });

    await assert.rejects(() => criarDoacao({}), /titulo: too short/);
  });

  it("retorna mensagem amigavel quando a API esta fora do ar", async () => {
    globalThis.fetch = async () => {
      throw new TypeError("fetch failed");
    };

    await assert.rejects(() => listarDoacoes(), /Não foi possível conectar à API/);
  });
});
