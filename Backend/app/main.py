from collections import defaultdict
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app import models
from app.auth import (
    criar_token,
    gerar_hash_senha,
    obter_usuario_atual,
    validar_token,
    verificar_senha,
)
from app.database import SessionLocal, get_db
from app.schemas import (
    AuthResponse,
    DenunciaCreate,
    DenunciaResponse,
    DoacaoCreate,
    DoacaoResponse,
    LoginRequest,
    MensagemCreate,
    MensagemResponse,
    PerfilPublicoResponse,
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


app = FastAPI(title="ABCDoações", lifespan=lifespan)
salas_conversa: dict[int, set[WebSocket]] = defaultdict(set)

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
        "mensagem": "API do ABCDoações"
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


# Perfil público de um usuário (sem expor e-mail)
@app.get("/usuarios/{usuario_id}", response_model=PerfilPublicoResponse)
def obter_perfil_usuario(usuario_id: int, db: Session = Depends(get_db)):
    usuario = db.get(models.Usuario, usuario_id)
    if usuario is None:
        raise HTTPException(status_code=404, detail="Perfil não encontrado.")

    total = db.query(models.Doacao).filter(models.Doacao.usuario_id == usuario_id).count()
    return {
        "id": usuario.id,
        "nome": usuario.nome,
        "regiao": usuario.regiao,
        "total_doacoes": total,
    }


# Consulta as doações (aberta para visitantes e usuários logados)
@app.get("/doacoes", response_model=list[DoacaoResponse])
def listar_doacoes(
    categoria: str | None = None,
    regiao: str | None = None,
    usuario_id: int | None = None,
    db: Session = Depends(get_db),
):
    consulta = db.query(models.Doacao)
    # ilike: ignora maiúsculas/minúsculas e aceita trecho do texto
    if categoria:
        consulta = consulta.filter(models.Doacao.categoria.ilike(f"%{categoria}%"))
    if regiao:
        consulta = consulta.filter(models.Doacao.regiao.ilike(f"%{regiao}%"))
    if usuario_id is not None:
        consulta = consulta.filter(models.Doacao.usuario_id == usuario_id)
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
async def enviar_mensagem(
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

    payload = MensagemResponse.model_validate(mensagem).model_dump(mode="json")
    for ws in list(salas_conversa.get(doacao_id, ())):
        try:
            await ws.send_json(payload)
        except Exception:
            salas_conversa[doacao_id].discard(ws)

    return mensagem


def registrar_denuncia(
    db: Session,
    denunciante: models.Usuario,
    denunciado_id: int,
    tipo: str,
    dados: DenunciaCreate,
    mensagem: models.Mensagem | None = None,
) -> models.Denuncia:
    mensagem_id = mensagem.id if mensagem else None
    repetida = (
        db.query(models.Denuncia)
        .filter(
            models.Denuncia.denunciante_id == denunciante.id,
            models.Denuncia.usuario_denunciado_id == denunciado_id,
            models.Denuncia.tipo == tipo,
            models.Denuncia.mensagem_id == mensagem_id,
        )
        .first()
    )
    if repetida:
        raise HTTPException(status_code=409, detail="Você já enviou uma denúncia sobre isso.")

    denuncia = models.Denuncia(
        denunciante_id=denunciante.id,
        usuario_denunciado_id=denunciado_id,
        tipo=tipo,
        mensagem_id=mensagem_id,
        mensagem_texto=mensagem.texto if mensagem else None,
        motivo=dados.motivo,
        detalhes=(dados.detalhes or "").strip() or None,
    )
    db.add(denuncia)
    db.commit()
    db.refresh(denuncia)
    return denuncia


# Denuncia um perfil (apenas usuários logados)
@app.post("/usuarios/{usuario_id}/denuncias", response_model=DenunciaResponse, status_code=201)
def denunciar_perfil(
    usuario_id: int,
    dados: DenunciaCreate,
    usuario: models.Usuario = Depends(obter_usuario_atual),
    db: Session = Depends(get_db),
):
    alvo = db.get(models.Usuario, usuario_id)
    if alvo is None:
        raise HTTPException(status_code=404, detail="Perfil não encontrado.")
    if alvo.id == usuario.id:
        raise HTTPException(status_code=400, detail="Você não pode denunciar o próprio perfil.")

    return registrar_denuncia(db, usuario, alvo.id, "perfil", dados)


# Denuncia uma mensagem (apenas usuários logados)
@app.post("/mensagens/{mensagem_id}/denuncias", response_model=DenunciaResponse, status_code=201)
def denunciar_mensagem(
    mensagem_id: int,
    dados: DenunciaCreate,
    usuario: models.Usuario = Depends(obter_usuario_atual),
    db: Session = Depends(get_db),
):
    mensagem = db.get(models.Mensagem, mensagem_id)
    if mensagem is None:
        raise HTTPException(status_code=404, detail="Mensagem não encontrada.")
    if mensagem.autor_id == usuario.id:
        raise HTTPException(status_code=400, detail="Você não pode denunciar a própria mensagem.")

    return registrar_denuncia(db, usuario, mensagem.autor_id, "mensagem", dados, mensagem)


# Canal em tempo real para receber novas mensagens da doação
@app.websocket("/ws/doacoes/{doacao_id}/mensagens")
async def conversa_tempo_real(
    websocket: WebSocket,
    doacao_id: int,
    token: str = "",
    db: Session = Depends(get_db),
):
    if validar_token(token, db) is None or db.get(models.Doacao, doacao_id) is None:
        await websocket.close(code=1008)
        return

    await websocket.accept()
    salas_conversa[doacao_id].add(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        salas_conversa[doacao_id].discard(websocket)

