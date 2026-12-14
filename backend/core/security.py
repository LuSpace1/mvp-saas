"""Utilidades de seguridad: hashing, JWT y cookies HttpOnly."""

from __future__ import annotations

import hashlib
import secrets
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import Response
from pwdlib import PasswordHash

from core.config import settings
from models.user import User, UserRole

ALGORITHM = "HS256"
ACCESS_TOKEN_COOKIE = "access_token"
REFRESH_TOKEN_COOKIE = "refresh_token"

# Argon2id (recomendado por pwdlib).
password_hasher = PasswordHash.recommended()


def hash_password(password: str) -> str:
    """Genera el hash Argon2id de una contraseña en texto plano."""
    return password_hasher.hash(password)


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Verifica una contraseña contra su hash; devuelve False si el hash es inválido."""
    try:
        return password_hasher.verify(plain_password, password_hash)
    except Exception:  # noqa: BLE001 - hash corrupto o de tipo desconocido
        return False


def create_access_token(user: User) -> str:
    """Firma un Access Token JWT (HS256) con el payload mínimo requerido."""
    payload = {
        "sub": str(user.id),
        "tenant_id": user.tenant_id,
        "role": user.role.value,
        "tv": user.token_version,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=ALGORITHM)


def decode_access_token(token: str) -> dict:
    """Decodifica y valida firma + expiración del Access Token."""
    return jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])


def generate_refresh_token() -> str:
    """Genera un Refresh Token opaco aleatorio (no JWT)."""
    return secrets.token_urlsafe(48)


def hash_token(raw_token: str) -> str:
    """Devuelve el SHA-256 hexadecimal de un token para guardarlo en BD."""
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def refresh_token_lifetime(user: User) -> timedelta:
    """Vida del Refresh Token según el rol: 14 días admin, 24 horas operador."""
    if user.role == UserRole.ADMIN:
        return timedelta(days=settings.ADMIN_REFRESH_TOKEN_EXPIRE_DAYS)
    return timedelta(hours=settings.OPERATOR_REFRESH_TOKEN_EXPIRE_HOURS)


def _cookie_kwargs() -> dict:
    """Atributos comunes de las cookies de sesión."""
    return {
        "httponly": True,
        "samesite": "lax",
        "secure": settings.COOKIE_SECURE,
        "domain": settings.COOKIE_DOMAIN,
        "path": "/",
    }


def set_auth_cookies(
    response: Response,
    access_token: str,
    refresh_token: str,
    access_max_age: int,
    refresh_max_age: int,
) -> None:
    """Setea las cookies HttpOnly de acceso y refresh."""
    response.set_cookie(
        ACCESS_TOKEN_COOKIE, access_token, max_age=access_max_age, **_cookie_kwargs()
    )
    response.set_cookie(
        REFRESH_TOKEN_COOKIE, refresh_token, max_age=refresh_max_age, **_cookie_kwargs()
    )


def clear_auth_cookies(response: Response) -> None:
    """Elimina ambas cookies de sesión."""
    for name in (ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE):
        response.delete_cookie(name, **_cookie_kwargs())
