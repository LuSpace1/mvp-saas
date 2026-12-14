"""Pruebas de autenticación con cookies HttpOnly, refresh y roles."""

import asyncio

import asyncpg
import pytest
from fastapi.testclient import TestClient

from core.config import settings
from main import app

ADMIN_EMAIL = "admin@minitnt.cl"
ADMIN_ALIAS = "admin@minitnt"
ADMIN_PASSWORD = "admin1234"
TENANT_SLUG = "minitnt"
ASYNCPG_DSN = settings.DATABASE_URL.replace("postgresql+asyncpg://", "postgresql://")


async def _set_tenant_status(status: str) -> None:
    """Actualiza el estado del tenant de prueba directamente en PostgreSQL."""
    conn = await asyncpg.connect(ASYNCPG_DSN)
    try:
        await conn.execute(
            "UPDATE tenants SET status = $1::tenant_status WHERE slug = $2",
            status,
            TENANT_SLUG,
        )
    finally:
        await conn.close()


@pytest.fixture(scope="module")
def client() -> TestClient:
    """Cliente compartido (un solo event loop) para toda la suite."""
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture(autouse=True)
def _fresh_cookies(client: TestClient):
    """Limpia la cookie jar entre pruebas."""
    client.cookies.clear()
    yield
    client.cookies.clear()


def _login(client: TestClient, identifier: str = ADMIN_EMAIL, password: str = ADMIN_PASSWORD):
    """Helper de login universal."""
    return client.post(
        "/api/v1/auth/login",
        json={"identifier": identifier, "password": password},
    )


def _cookie_header(name: str, value: str) -> dict[str, str]:
    """Header Cookie explícito para probar un refresh puntual."""
    return {"cookie": f"{name}={value}"}


def _assert_httponly_session_cookies(response) -> None:
    """Verifica que ambas cookies se emitan como HttpOnly, SameSite=lax."""
    headers = response.headers.get_list("set-cookie")
    access = next((header for header in headers if header.startswith("access_token=")), None)
    refresh = next((header for header in headers if header.startswith("refresh_token=")), None)

    assert access is not None
    assert refresh is not None
    for header in (access, refresh):
        lowered = header.lower()
        assert "httponly" in lowered
        assert "samesite=lax" in lowered
        assert "path=/" in lowered


@pytest.mark.parametrize("identifier", [ADMIN_EMAIL, ADMIN_ALIAS])
def test_login_success_sets_httponly_cookies(client: TestClient, identifier: str) -> None:
    """Login correcto por correo completo y por `usuario@slug`."""
    response = _login(client, identifier)

    assert response.status_code == 200, response.text
    body = response.json()
    assert body["tenant_slug"] == "minitnt"
    assert body["tenant_name"] == "MiniTnT"
    assert body["role"] == "admin"
    assert body["email"] == ADMIN_EMAIL
    assert body["username"] == "admin"
    assert any(module["module_key"] == "menus" for module in body["modules"])
    _assert_httponly_session_cookies(response)
    assert client.cookies.get("access_token")
    assert client.cookies.get("refresh_token")


def test_login_with_wrong_password_returns_generic_401(client: TestClient) -> None:
    """Contraseña incorrecta: 401 genérico y sin cookies de sesión."""
    response = _login(client, password="contraseña_incorrecta")

    assert response.status_code == 401
    assert response.json()["detail"] == "Credenciales inválidas"
    assert response.headers.get_list("set-cookie") == []


def test_login_with_suspended_tenant_returns_403(client: TestClient) -> None:
    """Un tenant suspendido recibe 403 (no 401) y el estado se restaura al final."""
    asyncio.run(_set_tenant_status("suspended"))
    try:
        response = _login(client)

        assert response.status_code == 403
        assert "suspendido" in response.json()["detail"]
        assert response.headers.get_list("set-cookie") == []
    finally:
        asyncio.run(_set_tenant_status("active"))

    # El tenant vuelve a operar tras restaurar el estado.
    assert _login(client).status_code == 200


def test_me_requires_cookie_and_returns_user(client: TestClient) -> None:
    """`/me` responde 401 sin cookie y 200 con la cookie de acceso."""
    assert client.get("/api/v1/auth/me").status_code == 401

    assert _login(client).status_code == 200
    response = client.get("/api/v1/auth/me")

    assert response.status_code == 200
    body = response.json()
    assert body["email"] == ADMIN_EMAIL
    assert body["tenant_slug"] == "minitnt"
    assert any(module["module_key"] == "menus" for module in body["modules"])


def test_refresh_rotates_and_logout_invalidates(client: TestClient) -> None:
    """El refresh rota de un solo uso y el logout revoca el token vigente."""
    assert _login(client).status_code == 200
    old_refresh = client.cookies.get("refresh_token")
    assert old_refresh

    rotated = client.post("/api/v1/auth/refresh")
    assert rotated.status_code == 200
    assert rotated.json() == {"ok": True}
    _assert_httponly_session_cookies(rotated)

    new_refresh = client.cookies.get("refresh_token")
    assert new_refresh and new_refresh != old_refresh

    # El refresh anterior quedó revocado: reutilizarlo falla.
    client.cookies.clear()
    reused = client.post(
        "/api/v1/auth/refresh", headers=_cookie_header("refresh_token", old_refresh)
    )
    assert reused.status_code == 401

    # El refresh nuevo sigue vigente y rota otra vez.
    valid = client.post(
        "/api/v1/auth/refresh", headers=_cookie_header("refresh_token", new_refresh)
    )
    assert valid.status_code == 200
    current_refresh = client.cookies.get("refresh_token")
    assert current_refresh

    # Logout: revoca el token vigente y limpia cookies.
    client.cookies.clear()
    logout = client.post(
        "/api/v1/auth/logout", headers=_cookie_header("refresh_token", current_refresh)
    )
    assert logout.status_code == 200
    assert logout.json() == {"ok": True}
    assert client.cookies.get("access_token") in (None, "")
    assert client.cookies.get("refresh_token") in (None, "")

    revoked = client.post(
        "/api/v1/auth/refresh", headers=_cookie_header("refresh_token", current_refresh)
    )
    assert revoked.status_code == 401


def test_google_login_without_client_id_returns_503(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Sin GOOGLE_CLIENT_ID el endpoint de Google responde 503."""
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", None)

    response = client.post("/api/v1/auth/google", json={"id_token": "token-falso"})

    assert response.status_code == 503
    assert "no está configurado" in response.json()["detail"]
