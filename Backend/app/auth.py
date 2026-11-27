import hashlib
import hmac
import os
import secrets

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app import models
from app.database import get_db

# shortcut: token HMAC assinado sem expiração; trocar por JWT com exp se for para produção pública
CHAVE_SECRETA = os.getenv("SECRET_KEY", "chave-local-desenvolvimento")
esquema_bearer = HTTPBearer(auto_error=False)


def gerar_hash_senha(senha: str) -> str:
    sal = secrets.token_hex(16)
    derivado = hashlib.scrypt(senha.encode(), salt=sal.encode(), n=16384, r=8, p=1).hex()
    return f"{sal}${derivado}"


def verificar_senha(senha: str, senha_hash: str) -> bool:
    try:
        sal, esperado = senha_hash.split("$", 1)
    except ValueError:
        return False
    calculado = hashlib.scrypt(senha.encode(), salt=sal.encode(), n=16384, r=8, p=1).hex()
    return hmac.compare_digest(calculado, esperado)


def criar_token(usuario_id: int) -> str:
    assinatura = hmac.new(CHAVE_SECRETA.encode(), str(usuario_id).encode(), hashlib.sha256).hexdigest()
    return f"{usuario_id}.{assinatura}"


def obter_usuario_atual(
    credenciais: HTTPAuthorizationCredentials | None = Depends(esquema_bearer),
    db: Session = Depends(get_db),
) -> models.Usuario:
    if credenciais is None:
        raise HTTPException(status_code=401, detail="Faça login para continuar.")

    token = credenciais.credentials
    partes = token.split(".", 1)
    if len(partes) != 2 or not partes[0].isdigit():
        raise HTTPException(status_code=401, detail="Sessão inválida. Faça login novamente.")

    usuario_id = int(partes[0])
    if not hmac.compare_digest(criar_token(usuario_id), token):
        raise HTTPException(status_code=401, detail="Sessão inválida. Faça login novamente.")

    usuario = db.get(models.Usuario, usuario_id)
    if usuario is None:
        raise HTTPException(status_code=401, detail="Sessão inválida. Faça login novamente.")
    return usuario
