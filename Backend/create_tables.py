from sqlalchemy import text

from app.database import Base, engine
from app import models

Base.metadata.create_all(bind=engine)

# create_all não altera tabelas existentes: garante as colunas novas em doacoes
with engine.begin() as conexao:
    conexao.execute(text("ALTER TABLE doacoes ADD COLUMN IF NOT EXISTS imagem TEXT"))
    conexao.execute(
        text("ALTER TABLE doacoes ADD COLUMN IF NOT EXISTS usuario_id INTEGER REFERENCES usuarios(id)")
    )

print("Tabelas criadas com sucesso!")
