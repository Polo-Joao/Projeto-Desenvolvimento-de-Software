from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

CidadeABC = Literal[
    "Santo André",
    "São Bernardo do Campo",
    "São Caetano do Sul",
    "Diadema",
    "Mauá",
    "Ribeirão Pires",
    "Rio Grande da Serra",
]

CategoriaDoacao = Literal[
    "Roupas e Calçados",
    "Móveis",
    "Eletrodomésticos",
    "Eletrônicos",
    "Livros",
    "Brinquedos",
    "Esportes",
    "Utensílios de Casa",
    "Infantil e Bebê",
    "Outros",
]


class UsuarioCreate(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=150, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    senha: str = Field(min_length=6, max_length=100)
    regiao: CidadeABC


class LoginRequest(BaseModel):
    email: str = Field(min_length=5, max_length=150)
    senha: str = Field(min_length=6, max_length=100)


class UsuarioResponse(BaseModel):
    id: int
    nome: str
    email: str
    regiao: str | None = None  # contas antigas podem não ter região

    model_config = {"from_attributes": True}


class PerfilPublicoResponse(BaseModel):
    id: int
    nome: str
    regiao: str | None = None
    total_doacoes: int


class AuthResponse(BaseModel):
    token: str
    usuario: UsuarioResponse


class DoacaoCreate(BaseModel):
    titulo: str = Field(min_length=3, max_length=100)
    descricao: str = Field(min_length=5, max_length=500)
    categoria: CategoriaDoacao
    regiao: CidadeABC | None = None
    # shortcut: imagem como data URL (base64) no próprio JSON, limite ~1,5 MB; trocar por upload de arquivo se crescer
    imagem: str = Field(
        max_length=2_000_000,
        pattern=r"^data:image/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$",
    )


class DoacaoResponse(DoacaoCreate):
    id: int
    categoria: str  # doações antigas podem ter texto livre
    regiao: str | None = None  # doações antigas podem ter texto livre
    imagem: str | None = None  # doações antigas podem não ter imagem
    usuario_id: int | None = None
    autor_nome: str | None = None

    model_config = {
        "from_attributes": True
    }


class MensagemCreate(BaseModel):
    texto: str = Field(min_length=1, max_length=500)


MotivoDenuncia = Literal["spam", "ofensivo", "golpe", "outro"]


class DenunciaCreate(BaseModel):
    motivo: MotivoDenuncia
    detalhes: str | None = Field(default=None, max_length=300)


class DenunciaResponse(BaseModel):
    id: int
    tipo: str
    motivo: str
    criada_em: datetime

    model_config = {"from_attributes": True}


class MensagemResponse(BaseModel):
    id: int
    doacao_id: int
    autor_id: int
    autor_nome: str | None = None
    texto: str
    criada_em: datetime

    model_config = {"from_attributes": True}

