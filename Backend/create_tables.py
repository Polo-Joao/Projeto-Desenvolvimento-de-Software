from sqlalchemy import text

from app import models  # noqa: F401
from app.database import Base, SessionLocal, engine
from app.seed import garantir_dados_iniciais

Base.metadata.create_all(bind=engine)

# create_all não altera tabelas existentes: garante as colunas novas em doacoes e usuarios
with engine.begin() as conexao:
    conexao.execute(text("ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS regiao VARCHAR(100)"))
    conexao.execute(text("ALTER TABLE doacoes ADD COLUMN IF NOT EXISTS imagem TEXT"))
    conexao.execute(
        text("ALTER TABLE doacoes ADD COLUMN IF NOT EXISTS usuario_id INTEGER REFERENCES usuarios(id)")
    )

with SessionLocal() as db:
    garantir_dados_iniciais(db)

print("Tabelas criadas e dados iniciais verificados com sucesso!")
