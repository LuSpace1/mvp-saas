# Guía para agentes

## Estructura y comandos
- Hay dos aplicaciones independientes, sin workspace ni scripts en la raíz: `backend/` (FastAPI) y `frontend/` (React/Vite). Puntos de entrada: `backend/main.py` (`main:app`) y `frontend/src/main.tsx`; las rutas del frontend están en `frontend/src/App.tsx`.
- Backend requiere Python `==3.14.*` y `uv`. Ejecutar comandos desde `backend/`: `uv sync --group dev`, `uv run uvicorn main:app --reload`, `uv run ruff check .`, `uv run ruff format --check .` y `uv run pytest`. El README indica `app.main:app`, pero no existe ese paquete: usar `main:app`.
- Ruff está configurado con `line-length = 100`. Análisis adicional opcional: `uv run pylint main.py` (desde `backend/`).
- Configura `backend/.env` desde `backend/.env.example`: `DATABASE_URL` y `SECRET_KEY` son obligatorias. Alembic también obtiene la URL de `DATABASE_URL`.
- Las pruebas de `backend/tests/test_auth.py` requieren PostgreSQL con el tenant y usuario de prueba `minitnt`; suspenden y reactivan ese tenant. Usa una base desechable, no una con datos de desarrollo o producción. Ejemplo focalizado: `uv run pytest tests/test_auth.py::test_login_with_wrong_password_returns_generic_401`.
- Migraciones (desde `backend/`): `uv run alembic revision --autogenerate -m "..."` y `uv run alembic upgrade head`. Importa cada modelo nuevo en `backend/models/__init__.py` para que Alembic lo incluya en su metadata.
- Frontend: ejecutar desde `frontend/`: `pnpm install`, `pnpm dev`, `pnpm lint` y `pnpm build`. El build ejecuta `tsc -b` antes de Vite; no hay script de tests definido.

## Contratos importantes
- Nunca confíes en un `tenant_id` enviado por el cliente: en operaciones autenticadas, deriva el tenant de `current_user.tenant_id` y úsalo para limitar cada consulta o escritura tenant-scoped.
- La sesión usa cookies HttpOnly. Para llamadas autenticadas del frontend usa `apiFetch` (`frontend/src/lib/apiClient.ts`); incluye las cookies y renueva la sesión ante un 401. No guardes tokens en `localStorage` ni `sessionStorage`.

## Convenciones
- Sigue [CONVENTIONAL_COMMITS.md](CONVENTIONAL_COMMITS.md) para los mensajes de commit. Trabaja en `develop`; no hagas commits directos en `main`.
- Mantén docstrings y comentarios breves en español.

## Ecosistema agéntico (Linear y Notion)
- Skills del proyecto en `.agents/skills/` (cargar bajo demanda):
  - `session-start`: al iniciar sesión/jornada, elegir o retomar tarjeta en Linear y contextualizar su alcance con Notion. Si el usuario trae una orden directa puntual, no bloquearlo; solo avisar en 1–2 líneas si encaja con una tarjeta existente.
  - `team-work`: cuando un desarrollador pida ponerse al día sobre cambios recientes del equipo, impacto en documentación/lineamientos y cómo probarlos según su entorno local.
  - `doc-sync`: al verificar desvíos o actualizar documentación. **Notion es la única fuente de la verdad**; tras confirmación, replicar siempre el mismo cambio en Linear a nivel de Project (`P-MVP-1`). Si falta el MCP de Notion, detener la escritura y avisar.
  - `session-close`: al terminar una tarea o cerrar el día; verifica commits, pregunta si corresponde ejecutar `doc-sync` y actualiza la issue en Linear usando estrictamente `Backlog`, `In Progress` y `Done`.
- Comunicación en flujos de gestión y documentación: mensajes breves y poco técnicos por defecto (ampliar detalle técnico solo si se solicita).
- Contradicciones o alcance nuevo: nunca limitar al usuario por la documentación; avisar de forma ligera en 1–2 líneas y registrar el cambio para ofrecer sincronizarlo con `doc-sync` al cierre.
