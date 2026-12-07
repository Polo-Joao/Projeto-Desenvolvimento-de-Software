import { useEffect, useState } from "react";
import DenunciaBotao from "../components/DenunciaBotao";
import ListaDoacoes from "../components/ListaDoacoes";
import { useDoacoes } from "../hooks/useDoacoes";
import { denunciarPerfil, obterPerfil } from "../services/api";

function PaginaPerfil({ perfilId, usuario, aoNavegar }) {
  const [perfil, setPerfil] = useState(null);
  const [carregandoPerfil, setCarregandoPerfil] = useState(true);
  const [erroPerfil, setErroPerfil] = useState("");
  const { doacoes, carregando: carregandoDoacoes, erro: erroDoacoes, remover } = useDoacoes({
    usuario_id: perfilId,
  });

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      try {
        const dados = await obterPerfil(perfilId);
        if (ativo) setPerfil(dados);
      } catch (e) {
        if (ativo) setErroPerfil(e.message);
      } finally {
        if (ativo) setCarregandoPerfil(false);
      }
    }

    carregar();
    return () => {
      ativo = false;
    };
  }, [perfilId]);

  const totalDoacoes = carregandoDoacoes ? perfil?.total_doacoes : doacoes.length;

  return (
    <main>
      <nav>
        <button type="button" onClick={() => aoNavegar("pesquisa")}>
          Voltar para pesquisa
        </button>
      </nav>

      {carregandoPerfil && <p>Carregando perfil...</p>}
      {erroPerfil && <p role="alert">{erroPerfil}</p>}

      {perfil && (
        <>
          <section>
            <h1>{perfil.nome}</h1>
            <p>Cidade: {perfil.regiao ?? "Não informada"}</p>
            <p>Doações publicadas: {totalDoacoes}</p>
            {usuario && usuario.id !== perfil.id && (
              <DenunciaBotao
                rotulo="Denunciar perfil"
                aoEnviar={(dados) => denunciarPerfil(perfil.id, dados)}
              />
            )}
          </section>

          <section>
            <h2>Publicações atuais</h2>
            {carregandoDoacoes && <p>Carregando publicações...</p>}
            {erroDoacoes && <p role="alert">{erroDoacoes}</p>}
            {!carregandoDoacoes && !erroDoacoes && (
              <ListaDoacoes doacoes={doacoes} usuario={usuario} aoExcluir={remover} />
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default PaginaPerfil;
