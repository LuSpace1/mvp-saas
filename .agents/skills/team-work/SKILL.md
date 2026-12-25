---
name: team-work
description: >-
  Pone al día a un desarrollador sobre qué cambió mientras no trabajaba: quién
  hizo cada cambio, si afectó documentación, lineamientos o rumbo del proyecto,
  e invita a probar cambios guiándolo exactamente según su entorno local. Activar
  cuando el usuario pregunte qué se hizo, qué hay de nuevo, en qué avanzó el
  equipo o cómo probar lo último.
---

# Puesta al Día del Equipo (Catch-Up y Prueba Local)

Resume el avance reciente del equipo en lenguaje **claro y poco técnico** (salvo que pida detalle técnico) y ayuda al desarrollador a probar en su máquina cualquier cambio que le interese.

Consulta [../doc-sync/references/docs-map.md](../doc-sync/references/docs-map.md) para IDs y [references/local-env-checklist.md](./references/local-env-checklist.md) para diagnosticar el entorno local.

## Pasos

### 1. Recopilar actividad reciente (Git + Linear + Notion)

1. **Git:**
   - Ejecuta `git fetch --quiet` (si hay red) para conocer lo último en `origin/develop`.
   - Determina el rango a resumir: si el usuario indica un periodo ("desde el lunes", "últimos 5 commits"), úsalo; si no, toma los commits recientes desde el último commit del usuario actual (o los últimos 10 commits de `origin/develop` si aplica), obteniendo autor, fecha, mensaje y archivos tocados (`git log --stat`).
2. **Linear:**
   - Consulta issues actualizadas recientemente en el proyecto `SaaS Multi Tenant Gastronomia` (`P-MVP-1`), revisando cambios de estado, bloques `Realizado:` y comentarios recientes.
3. **Notion (fuente de verdad documental):**
   - Revisa fechas de última edición de las páginas principales del proyecto (vía `notion-search` o `notion-fetch`) para detectar si hubo cambios en especificaciones, stack o lineamientos.

### 2. Presentar el resumen de avance e impacto

Entrega una respuesta ordenada y concisa con:

1. **Qué se hizo y quién lo hizo:** agrupado por funcionalidad o tarea (no por lista cruda de archivos), indicando autor (`Luciano` / `Bastián`) y tarjeta de Linear si aplica.
2. **Impacto en documentación, lineamientos y rumbo:**
   - Qué documentos oficiales se actualizaron recientemente (si hubo cambios).
   - **Alerta de posible desvío (*drift*):** señala si algún cambio de código parece contradecir o superar lo documentado actualmente (por ejemplo, una librería nueva, cambio de arquitectura, nueva ruta o regla de negocio) y sugiere alinearlo con `doc-sync` si corresponde.

### 3. Invitar a probar algún cambio

- Propón **1 a 3 cambios concretos** que se pueden probar ahora mismo y pregunta al usuario si quiere probar alguno (o si prefiere pasar a elegir tarea con `session-start`).

### 4. Guiar la prueba según su entorno local (si acepta probar)

1. Diagnostica su entorno local siguiendo [references/local-env-checklist.md](./references/local-env-checklist.md):
   - Verifica rama, commits pendientes de `git pull` y estado limpio.
   - Revisa si cambiaron dependencias (`pyproject.toml`/`uv.lock` o `package.json`/`pnpm-lock.yaml`) o migraciones (`backend/alembic/versions/`).
   - Compara **solo los nombres de variables** en `backend/.env` y `frontend/.env` contra sus `.env.example` (nunca muestres valores secretos).
   - Comprueba si el backend (`:8000`) o frontend (`:5173`) ya están respondiendo o si debe iniciarlos.
2. Entrega instrucciones cortas, exactas y listas para copiar:
   - Qué le falta preparar en su máquina (o confirmar que ya tiene todo listo).
   - Comandos exactos para levantar lo necesario.
   - Dónde y cómo probar el cambio paso a paso (URL exacta en navegador, flujo de clic/login, endpoint o test puntual).
