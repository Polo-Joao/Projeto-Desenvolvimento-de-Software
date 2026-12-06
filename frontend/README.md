# Frontend — ABCDoações

Interface em **React (JSX) + Vite** que consome a API FastAPI do projeto. Para instruções completas de configuração (incluindo banco de dados e backend), consulte o [README principal](../README.md).

## Variáveis de ambiente

Copie `.env.example` para `.env` se precisar apontar para outra URL da API:

```env
VITE_API_URL=http://127.0.0.1:8000
```

## Comandos

```powershell
npm install                       # instala dependências
npm run dev                       # inicia em http://localhost:5173
node --test src/services/api.test.js  # testes da camada de API
npm run lint                      # verifica código com ESLint
npm run build                     # gera build de produção em dist/
```

## Estrutura (`src/`)

- `pages/`: `PaginaPesquisa`, `PaginaLogin`, `PaginaCadastro`, `PaginaPublicar` e `PaginaPerfil` (roteamento via History API: `/`, `/login`, `/cadastro`, `/publicar`, `/perfil/{id}`).
- `components/`: `FiltroDoacoes`, `FormularioDoacao`, `ListaDoacoes` e `ConversaDoacao`.
- `hooks/`: `useDoacoes` (estado e sincronização da lista de doações).
- `services/`: `api.js` (chamadas HTTP, sessão em `localStorage` e URL do WebSocket) e `api.test.js`.
- `constants/`: `regioes.js` (as 7 cidades do ABC Paulista).
