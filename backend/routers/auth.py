"""Endpoints de autenticación por cookies HttpOnly."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from core.dependencies import get_current_user
from core.security import REFRESH_TOKEN_COOKIE, clear_auth_cookies
from database import get_db
from models import User
from schemas.auth import AuthUserRead, GoogleLoginRequest, LoginRequest
from services import auth_service

router = APIRouter(prefix="/api/v1/auth", tags=["Autenticación"])


@router.post("/login", response_model=AuthUserRead)
async def login(
    payload: LoginRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> AuthUserRead:
    """Login universal por correo o por `usuario@slug`."""
    user = await auth_service.authenticate(db, payload.identifier, payload.password)
    await auth_service.issue_session(db, user, response)
    return await auth_service.build_auth_user(db, user)


@router.post("/google", response_model=AuthUserRead)
async def google_login(
    payload: GoogleLoginRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> AuthUserRead:
    """Login de administradores con Google Sign-In."""
    user = await auth_service.authenticate_google(db, payload.id_token)
    await auth_service.issue_session(db, user, response)
    return await auth_service.build_auth_user(db, user)


@router.post("/refresh")
async def refresh(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> dict[str, bool]:
    """Rota el Refresh Token y emite un nuevo par de cookies."""
    raw_refresh_token = request.cookies.get(REFRESH_TOKEN_COOKIE)
    if not raw_refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token ausente"
        )
    await auth_service.rotate_session(db, raw_refresh_token, response)
    return {"ok": True}


@router.post("/logout")
async def logout(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> dict[str, bool]:
    """Revoca el Refresh Token actual y elimina las cookies de sesión."""
    await auth_service.revoke_session(db, request.cookies.get(REFRESH_TOKEN_COOKIE))
    clear_auth_cookies(response)
    return {"ok": True}


@router.get("/me", response_model=AuthUserRead)
async def me(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> AuthUserRead:
    """Devuelve el usuario autenticado con su tenant y módulos."""
    return await auth_service.build_auth_user(db, current_user)
