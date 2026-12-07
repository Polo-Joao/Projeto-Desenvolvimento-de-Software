# ABCDoações

Aplicação web para conectar moradores das **7 cidades do ABC Paulista** (*Santo André, São Bernardo do Campo, São Caetano do Sul, Diadema, Mauá, Ribeirão Pires e Rio Grande da Serra*) que querem doar ou receber itens na comunidade.

## Funcionalidades

- **Vitrine e pesquisa (`/`):** aberta para visitantes e usuários logados, em grade responsiva (1, 2 ou 3 colunas) com filtro por **categoria** (10 opções fixas) e por **cidade do ABC Paulista**, tratando estados de carregamento (esqueletos), vazio e erro.
- **Cadastro e login (`/cadastro` e `/login`):** autenticação por token assinado (HMAC) com senha em hash (`scrypt`). No cadastro, o usuário escolhe em qual cidade do ABC mora.
- **Publicação com imagem obrigatória (`/publicar`):** apenas usuários logados podem publicar itens; a imagem (`png`, `jpeg`, `webp` ou `gif`, até 1 MB) e a categoria são obrigatórias.
- **Exclusão restrita ao dono:** apenas quem publicou a doação pode removê-la, com confirmação antes de apagar.
- **Dúvidas e perguntas em tempo real:** usuários logados podem trocar mensagens em cada publicação com entrega instantânea via WebSocket e lista com barra de rolagem.
- **Perfil público (`/perfil/{id}`):** exibe nome, cidade, total de doações e as publicações atuais do usuário (sem expor o e-mail).
- **Denúncias:** usuários logados podem denunciar perfis e mensagens de outros usuários escolhendo o motivo e detalhes opcionais (as denúncias ficam salvas no banco; ainda não há tela de moderação).

## Tecnologias

- **Backend:** Python, FastAPI, Uvicorn, SQLAlchemy, Pydantic, Psycopg (PostgreSQL) e WebSockets.
- **Frontend:** React (JSX), Vite, CSS Modules, fontes locais (`@fontsource/bricolage-grotesque` e `@fontsource/atkinson-hyperlegible`) e Fetch/WebSocket nativos.

## Estrutura do projeto

```text
Projeto-1/
├── Backend/
│   ├── app/
│   │   ├── auth.py        # Hash de senha (scrypt) e validação de token (HMAC)
│   │   ├── database.py    # Conexão PostgreSQL e sessão SQLAlchemy
│   │   ├── main.py        # Rotas REST e WebSocket da API
│   │   ├── models.py      # Tabelas: usuarios, doacoes, mensagens e denuncias
│   │   ├── schemas.py     # Validações Pydantic, cidades do ABC e categorias
│   │   └── seed.py        # 3 doações iniciais de exemplo (quando o banco está vazio)
│   ├── tests/
│   │   └── test_api.py    # 16 testes automatizados da API (SQLite em memória)
│   ├── create_tables.py   # Cria tabelas, colunas novas e dados iniciais
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/    # Pagina, Botao, Cabecalho, CampoSelect, CampoTexto,
    │   │                  # CardDoacao, ListaDoacoes, FiltroDoacoes,
    │   │                  # FormularioDoacao, ConversaDoacao, DenunciaBotao
    │   ├── constants/     # Cidades do ABC, categorias e motivos de denúncia
    │   ├── hooks/         # useDoacoes
    │   ├── pages/         # PaginaPesquisa, PaginaLogin, PaginaCadastro,
    │   │                  # PaginaPublicar, PaginaPerfil
    │   ├── services/      # api.js e api.test.js (10 testes unitários)
    │   └── styles/        # tokens.css e global.css
    └── .env.example
```

## Como rodar localmente

### 1. Backend (FastAPI + PostgreSQL)

1. Crie o arquivo `Backend/.env` baseado em `Backend/.env.example`:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=seu_banco
   DB_USER=seu_usuario
   DB_PASSWORD=sua_senha
   ```
   *(Opcional: defina `SECRET_KEY` para assinar os tokens de sessão.)*
2. Ative o ambiente virtual e instale as dependências:
   ```powershell
   cd Backend
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   ```
3. Crie as tabelas e os 3 itens iniciais de exemplo:
   ```powershell
   .\.venv\Scripts\python.exe create_tables.py
   ```
4. Suba a API:
   ```powershell
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
   ```
   - API: `http://127.0.0.1:8000`
   - Documentação interativa (Swagger): `http://127.0.0.1:8000/docs`

### 2. Frontend (React + Vite)

1. *(Opcional)* Crie `frontend/.env` baseado em `frontend/.env.example` caso a API rode em outro endereço (`VITE_API_URL=http://127.0.0.1:8000`).
2. Instale as dependências e inicie o servidor de desenvolvimento:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   - Interface: `http://localhost:5173/`

## Testes e verificação

### Backend (16 testes)
```powershell
cd Backend
.\.venv\Scripts\python.exe -m unittest tests.test_api -v
```

### Frontend (10 testes + lint + build)
```powershell
cd frontend
node --test src/services/api.test.js
npm run lint
npm run build
```

## Principais rotas da API

| Método / Protocolo | Rota | Acesso | Descrição |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/cadastro` | Público | Cria conta com cidade do ABC e retorna token |
| `POST` | `/auth/login` | Público | Autentica usuário e retorna token |
| `GET` | `/usuarios/{id}` | Público | Retorna perfil público (sem e-mail) |
| `POST` | `/usuarios/{id}/denuncias` | Logado | Registra denúncia sobre um perfil |
| `GET` | `/doacoes` | Público | Lista doações (filtros: `categoria`, `regiao`, `usuario_id`) |
| `POST` | `/doacoes` | Logado | Publica nova doação (imagem e categoria obrigatórias) |
| `DELETE` | `/doacoes/{id}` | Dono | Remove a própria doação |
| `GET` / `POST` | `/doacoes/{id}/mensagens` | Logado | Lista e envia dúvidas/perguntas na doação |
| `POST` | `/mensagens/{id}/denuncias` | Logado | Registra denúncia sobre uma mensagem |
| `WS` | `/ws/doacoes/{id}/mensagens` | Logado | Recebe novas mensagens em tempo real (`?token=...`) |
