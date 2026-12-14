"""Schemas Pydantic v2 para autenticación."""

from pydantic import BaseModel, ConfigDict


class LoginRequest(BaseModel):
    """Credenciales de login universal (correo o usuario@slug)."""

    identifier: str
    password: str


class GoogleLoginRequest(BaseModel):
    """Token de Google Sign-In enviado por el frontend."""

    id_token: str


class TenantModuleRead(BaseModel):
    """Módulo habilitado expuesto al frontend."""

    model_config = ConfigDict(from_attributes=True)

    module_key: str
    is_active: bool
    limits: dict


class AuthUserRead(BaseModel):
    """Usuario autenticado con su tenant y módulos."""

    id: int
    tenant_id: int
    tenant_name: str
    tenant_slug: str
    tenant_status: str
    role: str
    email: str | None
    username: str | None
    permissions: dict
    modules: list[TenantModuleRead]
