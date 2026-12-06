# Doações entre Vizinhos

Aplicação web para conectar moradores das **7 cidades do ABC Paulista** (*Santo André, São Bernardo do Campo, São Caetano do Sul, Diadema, Mauá, Ribeirão Pires e Rio Grande da Serra*) que querem doar ou receber itens na comunidade.

## Funcionalidades

- **Vitrine e pesquisa (`#/`):** aberta para visitantes e usuários logados, com filtro por categoria e por cidade do ABC Paulista.
- **Cadastro e login (`#/cadastro` e `#/login`):** autenticação por token assinado (HMAC) com senha em hash (`scrypt`). No cadastro, o usuário escolhe em qual cidade do ABC mora.
- **Publicação com imagem obrigatória:** apenas usuários logados podem publicar itens; a imagem (`png`, `jpeg`, `webp` ou `gif`, até 1 MB) é obrigatória.
- **Exclusão restrita ao dono:** apenas quem publicou a doação pode removê-la.
- **Dúvidas e perguntas em tempo real:** usuários logados podem trocar mensagens em cada publicação com entrega instantânea via WebSocket.
- **Perfil público (`#/perfil/{id}`):** exibe nome, cidade, total de doações e as publicações atuais do usuário (sem expor o e-mail).

## Tecnologias

- **Backend:** Python, FastAPI, Uvicorn, SQLAlchemy, Pydantic, Psycopg (PostgreSQL) e WebSockets.
- **Frontend:** React (JSX), Vite e Fetch/WebSocket nativos.

## Estrutura do projeto

```text
Projeto-1/
├── Backend/
│   ├── app/
│   │   ├── auth.py        # Hash de senha (scrypt) e validação de token (HMAC)
│   │   ├── database.py    # Conexão PostgreSQL e sessão SQLAlchemy
│   │   ├── main.py        # Rotas REST e WebSocket da API
│   │   ├── models.py      # Tabelas: usuarios, doacoes e mensagens
│   │   ├── schemas.py     # Validações Pydantic e lista de cidades do ABC
│   │   └── seed.py        # 3 doações iniciais de exemplo (quando o banco está vazio)
│   ├── tests/
│   │   └── test_api.py    # Testes automatizados da API (SQLite em memória)
│   ├── create_tables.py   # Cria tabelas, colunas novas e dados iniciais
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/    # FiltroDoacoes, FormularioDoacao, ListaDoacoes, ConversaDoacao
    │   ├── constants/     # Cidades do ABC Paulista
    │   ├── hooks/         # useDoacoes
    │   ├── pages/         # PaginaPesquisa, PaginaLogin, PaginaCadastro, PaginaPerfil
    │   └── services/      # api.js e api.test.js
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

### Backend
```powershell
cd Backend
.\.venv\Scripts\python.exe -m unittest tests.test_api -v
```

### Frontend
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
| `GET` | `/doacoes` | Público | Lista doações (filtros: `categoria`, `regiao`, `usuario_id`) |
| `POST` | `/doacoes` | Logado | Publica nova doação (imagem obrigatória) |
| `DELETE` | `/doacoes/{id}` | Dono | Remove a própria doação |
| `GET` / `POST` | `/doacoes/{id}/mensagens` | Logado | Lista e envia dúvidas/perguntas na doação |
| `WS` | `/ws/doacoes/{id}/mensagens` | Logado | Recebe novas mensagens em tempo real (`?token=...`) |
