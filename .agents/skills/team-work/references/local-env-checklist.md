# Checklist de Entorno Local para Probar Cambios

Usa esta lista **solo** cuando el desarrollador acepte probar un cambio concreto. Inspecciona su máquina de forma silenciosa y repórtale únicamente lo que le falta o debe ejecutar.

## 1. Sincronización de Git
- Verificar rama actual (`git branch --show-current`, normalmente `develop`).
- Verificar si está detrás del remoto (`git rev-list --left-right --count HEAD...origin/develop`) y si hay cambios locales sin guardar (`git status --porcelain`).
- Si está detrás de `origin/develop`, indicar `git pull` (o guardar/stashear primero si tiene cambios locales).

## 2. Dependencias (según archivos modificados en los últimos commits)
- **Backend** (`backend/pyproject.toml` o `backend/uv.lock` modificados):
  - Comando: `cd backend && uv sync --group dev`
- **Frontend** (`frontend/package.json` o `frontend/pnpm-lock.yaml` modificados):
  - Comando: `cd frontend && pnpm install`

## 3. Base de datos y migraciones
- Si se agregaron o modificaron archivos en `backend/alembic/versions/`:
  - Verificar versión aplicada vs head (o indicar directamente): `cd backend && uv run alembic upgrade head`
- Recordar que PostgreSQL debe estar corriendo según `DATABASE_URL` en `backend/.env`.

## 4. Variables de entorno (sin exponer secretos)
- Comparar **solo los nombres de claves** (nunca imprimir valores):
  - `backend/.env` contra `backend/.env.example`
  - `frontend/.env` contra `frontend/.env.example`
- Reportar únicamente las claves que existan en `.env.example` y falten en `.env` (o si falta el archivo `.env`).

## 5. Servicios y puntos de prueba
- **Backend FastAPI** (puerto habitual `8000`):
  - Arranque: `cd backend && uv run uvicorn main:app --reload`
  - Health check: `http://127.0.0.1:8000/health`
  - Docs interactivas (Swagger): `http://127.0.0.1:8000/docs`
  - Pruebas puntuales: `cd backend && uv run pytest <archivo_o_test>` *(advertir si toca `tests/test_auth.py`: usa BD de prueba desechable con tenant `minitnt`)*.
- **Frontend React/Vite** (puerto habitual `5173`):
  - Arranque: `cd frontend && pnpm dev`
  - Rutas actuales en `frontend/src/App.tsx`:
    - `/` (Landing)
    - `/admin/login` (Login universal)
    - `/admin/dashboard` (Dashboard)
    - `/admin/sitebuilder`, `/admin/catalog`, `/admin/branding`, `/admin/operators`, `/admin/qr-nfc`, `/admin/wallet`, `/admin/orders`
  - Verificación de build/lint: `cd frontend && pnpm lint && pnpm build`
