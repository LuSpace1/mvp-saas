"""Dependencias de autorización para rutas protegidas."""

from __future__ import annotations

import jwt
from fastapi import Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from core.security import ACCESS_TOKEN_COOKIE, decode_access_token
from database import get_db
from models import TenantModule, TenantStatus, User, UserRole

ACTIVE_TENANT_STATUSES = (TenantStatus.TRIAL, TenantStatus.ACTIVE)

UNAUTHORIZED = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="No autenticado",
    headers={"WWW-Authenticate": "Bearer"},
)


def _forbidden(detail: str) -> HTTPException:
    """Construye un 403 con el detalle indicado."""
    return HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=detail)


async def get_current_user(
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> User:
    """Valida la cookie de acceso y devuelve el usuario activo con su tenant."""
    token = request.cookies.get(ACCESS_TOKEN_COOKIE)
    if not token:
        raise UNAUTHORIZED

    try:
        payload = decode_access_token(token)
    except jwt.PyJWTError:
        raise UNAUTHORIZED from None

    try:
        user_id = int(payload.get("sub", ""))
    except TypeError, ValueError:
        raise UNAUTHORIZED from None

    user = await db.scalar(
        select(User).where(User.id == user_id).options(selectinload(User.tenant))
    )

    if user is None or not user.is_active:
        raise UNAUTHORIZED
    if payload.get("tenant_id") != user.tenant_id:
        raise UNAUTHORIZED
    if payload.get("tv") != user.token_version:
        raise UNAUTHORIZED
    if user.tenant is None:
        raise UNAUTHORIZED
    if user.tenant.status in (TenantStatus.SUSPENDED, TenantStatus.CANCELLED):
        raise _forbidden("El comercio está suspendido o cancelado")
    if user.tenant.status not in ACTIVE_TENANT_STATUSES:
        raise _forbidden("El comercio no está habilitado")

    return user


def require_module(module_key: str):
    """Factory de dependencia: exige que el tenant tenga el módulo activo."""

    async def dependency(
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db),
    ) -> User:
        module_id = await db.scalar(
            select(TenantModule.id).where(
                TenantModule.tenant_id == current_user.tenant_id,
                TenantModule.module_key == module_key,
                TenantModule.is_active.is_(True),
            )
        )
        if module_id is None:
            raise _forbidden(f"El módulo '{module_key}' no está habilitado para este comercio")
        return current_user

    return dependency


def require_permission(resource: str, action: str | None = None):
    """Factory de dependencia: admin siempre pasa; operador según sus permisos."""

    async def dependency(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role == UserRole.ADMIN:
            return current_user

        permissions = current_user.permissions or {}
        allowed = permissions.get(resource)
        if allowed is None:
            raise _forbidden(f"Sin permisos para '{resource}'")
        if action is not None:
            if not isinstance(allowed, (list, tuple, set)) or action not in allowed:
                raise _forbidden(f"Sin permisos para '{resource}:{action}'")
        return current_user

    return dependency


async def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Exige rol de administrador del tenant."""
    if current_user.role != UserRole.ADMIN:
        raise _forbidden("Se requiere rol de administrador")
    return current_user
