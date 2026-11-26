from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app import models
from app.database import get_db
from app.schemas import DoacaoCreate, DoacaoResponse

app = FastAPI(title="Doações entre Vizinhos")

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


# Consulta as doações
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


# Publica uma doação
@app.post("/doacoes", response_model=DoacaoResponse, status_code=201)
def criar_doacao(dados: DoacaoCreate, db: Session = Depends(get_db)):
    doacao = models.Doacao(**dados.model_dump())

    db.add(doacao)
    db.commit()
    db.refresh(doacao)
    return doacao


# Remove uma doação (ex.: já foi entregue)
@app.delete("/doacoes/{doacao_id}", status_code=204)
def excluir_doacao(doacao_id: int, db: Session = Depends(get_db)):
    doacao = db.get(models.Doacao, doacao_id)
    if doacao is None:
        raise HTTPException(status_code=404, detail="Doação não encontrada.")

    db.delete(doacao)
    db.commit()
