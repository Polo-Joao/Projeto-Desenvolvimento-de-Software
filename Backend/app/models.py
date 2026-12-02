from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database import Base


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    senha_hash = Column(String(200), nullable=False)
    # nullable só por causa de contas antigas; o cadastro exige cidade do ABC
    regiao = Column(String(100), nullable=True)


class Doacao(Base):
    __tablename__ = "doacoes"

    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String(100), nullable=False)
    descricao = Column(Text, nullable=False)
    categoria = Column(String(50), nullable=False)
    regiao = Column(String(100), nullable=True)
    # nullable só por causa de doações antigas; a API exige imagem e usuário em novas doações
    imagem = Column(Text, nullable=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=True)

    autor = relationship("Usuario")
    mensagens = relationship("Mensagem", cascade="all, delete-orphan")

    @property
    def autor_nome(self) -> str | None:
        return self.autor.nome if self.autor else None


class Mensagem(Base):
    __tablename__ = "mensagens"

    id = Column(Integer, primary_key=True, index=True)
    doacao_id = Column(Integer, ForeignKey("doacoes.id", ondelete="CASCADE"), nullable=False, index=True)
    autor_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    texto = Column(Text, nullable=False)
    criada_em = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    autor = relationship("Usuario")

    @property
    def autor_nome(self) -> str | None:
        return self.autor.nome if self.autor else None
