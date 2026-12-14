"""Lógica de negocio de autenticación: login, refresh, logout y Google."""

from __future__ import annotations

from datetime import datetime, timezone

import anyio
from fastapi import HTTPException, Response, status
from google.auth.transport.requests import Request as GoogleRequest
from google.oauth2 import id_token as google_id_token
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from core.config import settings
from core.security import (
    create_access_token,
    generate_refresh_token,
    hash_token,
    refresh_token_lifetime,
    set_auth_cookies,
    verify_password,
)
from models import RefreshToken, Tenant, TenantModule, TenantStatus, User, UserRole
from schemas.auth import AuthUserRead, TenantModuleRead

ACTIVE_TENANT_STATUSES = (TenantStatus.TRIAL, TenantStatus.ACTIVE)


def _now() -> datetime:
    """Fecha/hora actual en UTC con zona horaria."""
    return datetime.now(timezone.utc)


def _invalid_credentials() -> HTTPException:
    """Error genérico de credenciales (no revela si el usuario existe)."""
    return HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciales inválidas")


def _invalid_session(detail: str = "Sesión inválida o expirada") -> HTTPException:
    """Error genérico de sesión de refresh inválida."""
    return HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=detail)


def _tenant_blocked() -> HTTPException:
    """El comercio existe pero no puede operar."""
    return HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="El comercio está suspendido o cancelado",
    )


async def _find_user(db: AsyncSession, identifier: str) -> User | None:
    """Resuelve el usuario por correo o por `usuario@slug` de su tenant."""
    user = await db.scalar(
        select(User).where(func.lower(User.email) == identifier).options(selectinload(User.tenant))
    )
    if user is not None:
        return user

    if "@" not in identifier:
        return None

    username, tenant_slug = identifier.rsplit("@", 1)
    return await db.scalar(
        select(User)
        .join(Tenant, User.tenant_id == Tenant.id)
        .where(func.lower(User.username) == username, func.lower(Tenant.slug) == tenant_slug)
        .options(selectinload(User.tenant))
    )


async def authenticate(db: AsyncSession, identifier: str, password: str) -> User:
    """Autentica credenciales y devuelve el usuario activo con su tenant."""
    normalized = identifier.strip().lower()
    user = await _find_user(db, normalized)

    if user is None or not user.is_active or not user.password_hash:
        raise _invalid_credentials()
    if not verify_password(password, user.password_hash):
        raise _invalid_credentials()
    if user.tenant is None or user.tenant.status not in ACTIVE_TENANT_STATUSES:
        raise _tenant_blocked()
    return user


async def build_auth_user(db: AsyncSession, user: User) -> AuthUserRead:
    """Serializa el usuario autenticado junto a su tenant y módulos."""
    tenant = user.tenant
    modules = await db.scalars(
        select(TenantModule)
        .where(TenantModule.tenant_id == user.tenant_id)
        .order_by(TenantModule.module_key)
    )
    return AuthUserRead(
        id=user.id,
        tenant_id=user.tenant_id,
        tenant_name=tenant.name,
        tenant_slug=tenant.slug,
        tenant_status=tenant.status.value,
        role=user.role.value,
        email=user.email,
        username=user.username,
        permissions=user.permissions or {},
        modules=[TenantModuleRead.model_validate(module) for module in modules],
    )


async def issue_session(db: AsyncSession, user: User, response: Response) -> None:
    """Crea el Refresh Token en BD y setea ambas cookies de sesión."""
    lifetime = refresh_token_lifetime(user)
    raw_refresh_token = generate_refresh_token()

    db.add(
        RefreshToken(
            user_id=user.id,
            token_hash=hash_token(raw_refresh_token),
            expires_at=_now() + lifetime,
        )
    )
    await db.commit()

    set_auth_cookies(
        response,
        access_token=create_access_token(user),
        refresh_token=raw_refresh_token,
        access_max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        refresh_max_age=int(lifetime.total_seconds()),
    )


async def rotate_session(db: AsyncSession, raw_refresh_token: str, response: Response) -> None:
    """Valida el refresh actual, lo revoca y emite un par nuevo (rotación)."""
    record = await db.scalar(
        select(RefreshToken)
        .where(RefreshToken.token_hash == hash_token(raw_refresh_token))
        .options(selectinload(RefreshToken.user).selectinload(User.tenant))
    )
    now = _now()

    if record is None or record.revoked_at is not None or record.expires_at <= now:
        raise _invalid_session()
    if not record.user.is_active:
        raise _invalid_session()
    if record.user.tenant is None or record.user.tenant.status not in ACTIVE_TENANT_STATUSES:
        raise _tenant_blocked()

    record.revoked_at = now
    await issue_session(db, record.user, response)


async def revoke_session(db: AsyncSession, raw_refresh_token: str | None) -> None:
    """Marca como revocado el Refresh Token recibido (si existe y está vigente)."""
    if not raw_refresh_token:
        return

    record = await db.scalar(
        select(RefreshToken).where(RefreshToken.token_hash == hash_token(raw_refresh_token))
    )
    if record is not None and record.revoked_at is None:
        record.revoked_at = _now()
        await db.commit()


def _verify_google_token(raw_id_token: str) -> dict:
    """Verifica el id_token de Google (se ejecuta en threadpool)."""
    return google_id_token.verify_oauth2_token(
        raw_id_token, GoogleRequest(), settings.GOOGLE_CLIENT_ID
    )


async def authenticate_google(db: AsyncSession, raw_id_token: str) -> User:
    """Autentica a un admin existente mediante Google Sign-In."""
    if not settings.GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google Sign-In no está configurado en el servidor",
        )

    try:
        info = await anyio.to_thread.run_sync(_verify_google_token, raw_id_token)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Token de Google inválido"
        ) from None

    if not info.get("email_verified"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="El correo de Google no está verificado",
        )

    subject = info.get("sub")
    email = str(info.get("email") or "").strip().lower()
    if not subject or not email:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Token de Google inválido"
        )

    admin_filter = (User.role == UserRole.ADMIN, User.is_active.is_(True))

    user = await db.scalar(
        select(User)
        .where(User.google_sub == subject, *admin_filter)
        .options(selectinload(User.tenant))
    )
    if user is None:
        user = await db.scalar(
            select(User)
            .where(func.lower(User.email) == email, *admin_filter)
            .options(selectinload(User.tenant))
        )
        if user is not None and user.google_sub is None:
            user.google_sub = subject
            await db.commit()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No existe un administrador habilitado para esa cuenta de Google",
        )
    if user.tenant is None or user.tenant.status not in ACTIVE_TENANT_STATUSES:
        raise _tenant_blocked()
    return user
