# Frontend — ABCDoações

Interface em **React (JSX) + Vite + CSS Modules** que consome a API FastAPI do projeto. Para instruções completas de configuração (incluindo banco de dados e backend), consulte o [README principal](../README.md).

## Variáveis de ambiente

Copie `.env.example` para `.env` se precisar apontar para outra URL da API:

```env
VITE_API_URL=http://127.0.0.1:8000
```

## Comandos

```powershell
npm install                         # instala dependências (inclui fontes locais @fontsource)
npm run dev                         # inicia em http://localhost:5173
node --test src/services/api.test.js # executa os 10 testes da camada de API
npm run lint                        # verifica código com ESLint
npm run build                       # gera build de produção em dist/
```

## Estrutura (`src/`)

- `styles/`: `tokens.css` (paleta, tipografia, espaçamentos, raios e sombras) e `global.css` (reset e tipografia base com `Bricolage Grotesque` + `Atkinson Hyperlegible`).
- `pages/`: `PaginaPesquisa`, `PaginaLogin`, `PaginaCadastro`, `PaginaPublicar` e `PaginaPerfil` (roteamento via History API: `/`, `/login`, `/cadastro`, `/publicar`, `/perfil/{id}`).
- `components/`: `Pagina`, `Botao`, `Cabecalho`, `CampoSelect`, `CampoTexto`, `CardDoacao`, `ListaDoacoes`, `FiltroDoacoes`, `FormularioDoacao`, `ConversaDoacao` e `DenunciaBotao` (estilizados com CSS Modules).
- `hooks/`: `useDoacoes` (estado e sincronização da lista de doações).
- `services/`: `api.js` (chamadas HTTP, sessão em `localStorage` e URL do WebSocket) e `api.test.js`.
- `constants/`: `regioes.js` (7 cidades do ABC Paulista), `categorias.js` (10 categorias) e `denuncias.js` (motivos de denúncia).
