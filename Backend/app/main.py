from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app import models
from app.auth import criar_token, gerar_hash_senha, obter_usuario_atual, verificar_senha
from app.database import SessionLocal, get_db
from app.schemas import (
    AuthResponse,
    DoacaoCreate,
    DoacaoResponse,
    LoginRequest,
    MensagemCreate,
    MensagemResponse,
    UsuarioCreate,
)
from app.seed import garantir_dados_iniciais


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Evita popular o banco real quando os testes substituem get_db
    if not _app.dependency_overrides:
        with SessionLocal() as db:
            garantir_dados_iniciais(db)
    yield


app = FastAPI(title="Doações entre Vizinhos", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "mensagem": "API de doações entre vizinhos"
    }


@app.post("/auth/cadastro", response_model=AuthResponse, status_code=201)
def cadastrar_usuario(dados: UsuarioCreate, db: Session = Depends(get_db)):
    email = dados.email.strip().lower()
    existente = db.query(models.Usuario).filter(models.Usuario.email == email).first()
    if existente:
        raise HTTPException(status_code=409, detail="Este e-mail já está cadastrado.")

    usuario = models.Usuario(
        nome=dados.nome.strip(),
        email=email,
        senha_hash=gerar_hash_senha(dados.senha),
        regiao=dados.regiao,
    )
    db.add(usuario)
    db.commit()
    db.refresh(usuario)
    return {"token": criar_token(usuario.id), "usuario": usuario}


@app.post("/auth/login", response_model=AuthResponse)
def login_usuario(dados: LoginRequest, db: Session = Depends(get_db)):
    email = dados.email.strip().lower()
    usuario = db.query(models.Usuario).filter(models.Usuario.email == email).first()
    if usuario is None or not verificar_senha(dados.senha, usuario.senha_hash):
        raise HTTPException(status_code=401, detail="E-mail ou senha incorretos.")

    return {"token": criar_token(usuario.id), "usuario": usuario}


# Consulta as doações (aberta para visitantes e usuários logados)
@app.get("/doacoes", response_model=list[DoacaoResponse])
def listar_doacoes(
    categoria: str | None = None,
    regiao: str | None = None,
    db: Session = Depends(get_db),
):
    consulta = db.query(models.Doacao)
    # ilike: ignora maiúsculas/minúsculas e aceita trecho do texto
    if categoria:
        consulta = consulta.filter(models.Doacao.categoria.ilike(f"%{categoria}%"))
    if regiao:
        consulta = consulta.filter(models.Doacao.regiao.ilike(f"%{regiao}%"))
    return consulta.all()


# Publica uma doação (apenas usuários logados)
@app.post("/doacoes", response_model=DoacaoResponse, status_code=201)
def criar_doacao(
    dados: DoacaoCreate,
    usuario: models.Usuario = Depends(obter_usuario_atual),
    db: Session = Depends(get_db),
):
    doacao = models.Doacao(**dados.model_dump(), usuario_id=usuario.id)

    db.add(doacao)
    db.commit()
    db.refresh(doacao)
    return doacao


# Remove uma doação (apenas o dono da doação)
@app.delete("/doacoes/{doacao_id}", status_code=204)
def excluir_doacao(
    doacao_id: int,
    usuario: models.Usuario = Depends(obter_usuario_atual),
    db: Session = Depends(get_db),
):
    doacao = db.get(models.Doacao, doacao_id)
    if doacao is None:
        raise HTTPException(status_code=404, detail="Doação não encontrada.")
    if doacao.usuario_id != usuario.id:
        raise HTTPException(status_code=403, detail="Você só pode excluir suas próprias doações.")

    db.delete(doacao)
    db.commit()


# Lista mensagens de uma doação (apenas usuários logados)
@app.get("/doacoes/{doacao_id}/mensagens", response_model=list[MensagemResponse])
def listar_mensagens(
    doacao_id: int,
    _usuario: models.Usuario = Depends(obter_usuario_atual),
    db: Session = Depends(get_db),
):
    if db.get(models.Doacao, doacao_id) is None:
        raise HTTPException(status_code=404, detail="Doação não encontrada.")

    return (
        db.query(models.Mensagem)
        .filter(models.Mensagem.doacao_id == doacao_id)
        .order_by(models.Mensagem.id.asc())
        .all()
    )


# Envia mensagem em uma doação (apenas usuários logados)
@app.post("/doacoes/{doacao_id}/mensagens", response_model=MensagemResponse, status_code=201)
def enviar_mensagem(
    doacao_id: int,
    dados: MensagemCreate,
    usuario: models.Usuario = Depends(obter_usuario_atual),
    db: Session = Depends(get_db),
):
    if db.get(models.Doacao, doacao_id) is None:
        raise HTTPException(status_code=404, detail="Doação não encontrada.")

    texto = dados.texto.strip()
    if not texto:
        raise HTTPException(status_code=422, detail="A mensagem não pode estar vazia.")

    mensagem = models.Mensagem(doacao_id=doacao_id, autor_id=usuario.id, texto=texto)
    db.add(mensagem)
    db.commit()
    db.refresh(mensagem)
    return mensagem

