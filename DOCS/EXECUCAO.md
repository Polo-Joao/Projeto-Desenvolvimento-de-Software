# Passo a Passo de Execução — ABCDoações

Guia completo para configurar e executar o projeto **ABCDoações** localmente do zero (Windows / PowerShell).

---

## 1. Pré-requisitos

Antes de começar, verifique se você tem instalado:

- **Git**
- **Python 3.12+** (com `pip`)
- **Node.js 20+** (com `npm`)
- **PostgreSQL** rodando localmente (porta padrão `5432`)

---

## 2. Clonar o repositório

```powershell
git clone https://github.com/Polo-Joao/Projeto-Desenvolvimento-de-Software.git
cd Projeto-Desenvolvimento-de-Software
```

---

## 3. Criar o banco de dados no PostgreSQL

No `pgAdmin` ou no `psql`, crie um banco de dados vazio para o projeto (exemplo: `abcdoacoes`):

```sql
CREATE DATABASE abcdoacoes;
```

---

## 4. Configurar e iniciar o Backend (FastAPI)

Abra um terminal na raiz do projeto e entre na pasta `Backend`:

```powershell
cd Backend
```

### 4.1. Criar e ativar o ambiente virtual

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 4.2. Instalar as dependências

```powershell
pip install -r requirements.txt
```

### 4.3. Configurar o arquivo `.env`

Copie o arquivo de exemplo e preencha com os dados do seu PostgreSQL:

```powershell
Copy-Item .env.example .env
```

Edite `Backend/.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=abcdoacoes
DB_USER=postgres
DB_PASSWORD=sua_senha_aqui
```

*(Opcional: adicione `SECRET_KEY=uma-chave-segura` para assinar os tokens de autenticação.)*

### 4.4. Criar as tabelas e os dados iniciais

Execute o script abaixo para criar as tabelas (`usuarios`, `doacoes`, `mensagens`, `denuncias`) e inserir 3 doações de exemplo caso o banco esteja vazio:

```powershell
python create_tables.py
```

Saída esperada: `Tabelas criadas e dados iniciais verificados com sucesso!`

### 4.5. Iniciar o servidor da API

```powershell
uvicorn app.main:app --reload --port 8000
```

- **API:** `http://127.0.0.1:8000`
- **Documentação interativa (Swagger):** `http://127.0.0.1:8000/docs`

> Mantenha este terminal aberto enquanto usa o sistema.

---

## 5. Configurar e iniciar o Frontend (React + Vite)

Abra um **segundo terminal** na raiz do projeto e entre na pasta `frontend`:

```powershell
cd frontend
```

### 5.1. Instalar as dependências

```powershell
npm install
```

### 5.2. *(Opcional)* Configurar `frontend/.env`

Se o backend estiver rodando em `http://127.0.0.1:8000`, não é necessário criar `.env`. Caso use outro endereço, copie `.env.example` para `.env` e ajuste `VITE_API_URL`.

### 5.3. Iniciar a interface

```powershell
npm run dev
```

- **Site:** `http://localhost:5173/`

Abra `http://localhost:5173/` no navegador.

---

## 6. Como testar as funcionalidades no navegador

1. **Modo Visitante:** na tela inicial (`/`), filtre doações por **Categoria** e **Cidade do ABC** e clique no nome de um doador para abrir o perfil público (`/perfil/{id}`).
2. **Criar Conta e Entrar:** clique em **Entrar** (`/login`) → **Criar uma conta** (`/cadastro`), informe nome, e-mail, senha (mínimo 6 caracteres) e escolha uma das 7 cidades do ABC Paulista.
   - *(Se o banco foi populado pelo seed inicial, também existe a conta de exemplo `comunidade@abcdoacoes.com` / `vizinhos123`.)*
3. **Publicar e Excluir:** clique em **Criar publicação** (`/publicar`), preencha os campos, escolha uma imagem (`png`, `jpeg`, `webp` ou `gif` de até 1 MB) e clique em **Publicar**. Nos seus itens, teste o botão **Excluir** com confirmação.
4. **Dúvidas e Perguntas em Tempo Real:** abra o site em duas janelas (uma normal e uma anônima) com contas diferentes, clique em **Dúvidas e perguntas** no mesmo item e envie mensagens — elas aparecem instantaneamente via WebSocket.
5. **Denúncias:** logado, teste **Denunciar perfil** no perfil de outro usuário ou **Denunciar mensagem** em uma mensagem de outra pessoa.

---

## 7. Executar os testes automatizados

### Backend (16 testes — usa SQLite em memória, sem alterar o PostgreSQL)

```powershell
cd Backend
.\.venv\Scripts\python.exe -m unittest tests.test_api -v
```

### Frontend (10 testes + ESLint + build de produção)

```powershell
cd frontend
node --test src/services/api.test.js
npm run lint
npm run build
```

---

## 8. Problemas comuns

- **"Não foi possível conectar à API":** verifique se o terminal do `uvicorn` está rodando na porta `8000`.
- **Erro de conexão com o PostgreSQL:** confirme se o serviço do PostgreSQL está ativo e se `DB_NAME`, `DB_USER` e `DB_PASSWORD` em `Backend/.env` estão corretos.
- **Erro de permissão ao ativar `.venv` no PowerShell:** execute direto sem ativar o script usando `.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000`.
