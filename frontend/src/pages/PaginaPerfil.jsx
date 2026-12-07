import { useEffect, useState } from "react";
import Botao from "../components/Botao/Botao";
import DenunciaBotao from "../components/DenunciaBotao";
import ListaDoacoes from "../components/ListaDoacoes/ListaDoacoes";
import Pagina from "../components/Pagina/Pagina";
import { useDoacoes } from "../hooks/useDoacoes";
import { denunciarPerfil, obterPerfil } from "../services/api";
import styles from "./PaginaPerfil.module.css";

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
    <Pagina>
      <nav>
        <Botao variante="secundaria" onClick={() => aoNavegar("pesquisa")}>
          Voltar para pesquisa
        </Botao>
      </nav>

      {carregandoPerfil && <p className={styles.estado}>Carregando perfil...</p>}
      {erroPerfil && (
        <p className={styles.erro} role="alert">
          {erroPerfil}
        </p>
      )}

      {perfil && (
        <>
          <section className={styles.cartaoPerfil}>
            <h1>{perfil.nome}</h1>
            <div className={styles.metadados}>
              <span>Cidade: {perfil.regiao ?? "Não informada"}</span>
              <span>Doações publicadas: {totalDoacoes}</span>
            </div>
            {usuario && usuario.id !== perfil.id && (
              <DenunciaBotao
                rotulo="Denunciar perfil"
                aoEnviar={(dados) => denunciarPerfil(perfil.id, dados)}
              />
            )}
          </section>

          <section className={styles.secaoPublicacoes}>
            <h2>Publicações atuais</h2>
            <ListaDoacoes
              doacoes={doacoes}
              carregando={carregandoDoacoes}
              erro={erroDoacoes}
              usuario={usuario}
              aoExcluir={remover}
            />
          </section>
        </>
      )}
    </Pagina>
  );
}

export default PaginaPerfil;
