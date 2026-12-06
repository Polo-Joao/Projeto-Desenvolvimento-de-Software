import base64
import struct
import zlib

from sqlalchemy.orm import Session

from app import models
from app.auth import gerar_hash_senha


def _png_bloco(cor_fundo: tuple[int, int, int], cor_detalhe: tuple[int, int, int]) -> str:
    """Gera uma imagem PNG simples (200x120) em data URL usando apenas a biblioteca padrão."""
    largura, altura = 200, 120
    linhas = []
    for y in range(altura):
        linha = bytearray([0])  # filtro PNG tipo 0
        for x in range(largura):
            eh_detalhe = 50 <= x < 150 and 30 <= y < 90
            linha.extend(cor_detalhe if eh_detalhe else cor_fundo)
        linhas.append(bytes(linha))

    def bloco(tipo: bytes, dados: bytes) -> bytes:
        crc = zlib.crc32(tipo + dados) & 0xFFFFFFFF
        return struct.pack(">I", len(dados)) + tipo + dados + struct.pack(">I", crc)

    ihdr = struct.pack(">IIBBBBB", largura, altura, 8, 2, 0, 0, 0)
    png = (
        b"\x89PNG\r\n\x1a\n"
        + bloco(b"IHDR", ihdr)
        + bloco(b"IDAT", zlib.compress(b"".join(linhas)))
        + bloco(b"IEND", b"")
    )
    return "data:image/png;base64," + base64.b64encode(png).decode("ascii")


DOACOES_INICIAIS = [
    {
        "titulo": "Bicicleta Infantil",
        "descricao": "Aro 16 em ótimo estado, com rodinhas extras para iniciantes.",
        "categoria": "Esportes",
        "regiao": "Santo André",
        "imagem": _png_bloco((219, 234, 254), (59, 130, 246)),
    },
    {
        "titulo": "Cadeira de Escritório",
        "descricao": "Cadeira giratória com regulagem de altura, tecido bem conservado.",
        "categoria": "Móveis",
        "regiao": "São Bernardo do Campo",
        "imagem": _png_bloco((220, 252, 231), (34, 197, 94)),
    },
    {
        "titulo": "Coleção de Livros",
        "descricao": "Cinco romances clássicos em bom estado para retirada no bairro.",
        "categoria": "Livros",
        "regiao": "São Caetano do Sul",
        "imagem": _png_bloco((254, 243, 199), (245, 158, 11)),
    },
]


def garantir_dados_iniciais(db: Session) -> None:
    """Insere um usuário e 3 doações de exemplo se a tabela de doações estiver vazia."""
    if db.query(models.Doacao).first() is not None:
        return

    email = "comunidade@abcdoacoes.com"
    doador = db.query(models.Usuario).filter(models.Usuario.email == email).first()
    if doador is None:
        doador = models.Usuario(
            nome="Comunidade",
            email=email,
            senha_hash=gerar_hash_senha("vizinhos123"),
            regiao="Santo André",
        )
        db.add(doador)
        db.flush()

    for item in DOACOES_INICIAIS:
        db.add(models.Doacao(**item, usuario_id=doador.id))
    db.commit()
