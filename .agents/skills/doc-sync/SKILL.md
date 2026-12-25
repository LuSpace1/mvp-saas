---
name: doc-sync
description: >-
  Verifica desvíos contra la documentación oficial y sincroniza cambios desde
  Notion (única fuente de la verdad) hacia el espejo en Linear Project (P-MVP-1).
  Activar al finalizar una tarea que cambió alcance, arquitectura, dependencias o
  flujos, o cuando el usuario pida revisar o actualizar la documentación.
---

# Sincronización de Documentación (Notion → Linear)

Mantiene alineada la documentación oficial en **Notion** con su espejo en **Linear** a nivel de Project (`SaaS Multi Tenant Gastronomia`, `P-MVP-1`).

Consulta [references/docs-map.md](./references/docs-map.md) para los IDs exactos de cada página y documento.

## Regla obligatoria de fuente única

- **Notion es la única fuente de la verdad.**
- Si el MCP de Notion **no está disponible** en la sesión, **detén la escritura**, avisa al usuario y **no edites solo Linear** (evita desincronizar las copias).

## Estilo de redacción documental

- **Breve y escaneable:** pensado para desarrolladores que llevan varios proyectos a la vez; prioriza viñetas cortas, tablas simples y lenguaje directo, evitando documentos extensos o hiperdensos.
- **Precisión técnica justa:** incluye solo los detalles técnicos necesarios para que el equipo y los agentes no adivinen (contratos, reglas de negocio, rutas, modelos, límites o decisiones clave), omitiendo prosa redundante o explicaciones obvias.
- **Edición quirúrgica:** actualiza únicamente las secciones afectadas; no reescribas ni infles secciones existentes que siguen vigentes.

## Flujo de trabajo

1. **Identificar cambios relevantes**
   - Revisa los cambios de la sesión (commits, código modificado, nuevas dependencias, rutas, decisiones acordadas o "deltas documentales" detectados durante el desarrollo).
   - Determina qué página(s) de [references/docs-map.md](./references/docs-map.md) corresponden. Si no aplica actualizar documentación, dilo brevemente y termina.

2. **Leer el estado actual en Notion**
   - Consulta cada página afectada en Notion (`notion-fetch` con el ID del mapa) antes de proponer cambios.

3. **Proponer cambios de forma breve y clara**
   - Explica al usuario en pocos puntos y lenguaje poco técnico **qué documento(s)** se actualizarían y **qué cambia** exactamente.
   - Pide **una sola confirmación** para aplicar en Notion y replicar en Linear.

4. **Aplicar en orden estricto tras confirmación**
   1. **Notion (primero):** actualiza la(s) página(s) afectada(s).
   2. **Linear Project (`P-MVP-1`):** aplica el mismo cambio en el `Linear Project Doc ID` correspondiente.
   - Si el documento es nuevo, créalo en Notion primero, luego en el árbol del Project en Linear y agrega la fila en [references/docs-map.md](./references/docs-map.md).

5. **Verificar viabilidad de integración con NotebookLM (búsqueda web)**
   - Haz una búsqueda web breve para confirmar si el MCP/API oficial de NotebookLM (`notebook.googleapis.com`) ya cumple los criterios de viabilidad definidos en [references/docs-map.md](./references/docs-map.md) (CRUD completo de fuentes, compatibilidad de cuenta y OAuth sencillo).
   - Si **ya es viable**, prepárate para avisar al desarrollador en 1–2 líneas qué mejoró para evaluar replicar el flujo automático de Notion.
   - Si **sigue incompleto**, anótalo en 1 línea y continúa con la exportación manual.

6. **Exportar toda la documentación para NotebookLM (respaldo manual)**
   - Obtén desde **Notion** (fuente única de la verdad) **todas** las páginas listadas en [references/docs-map.md](./references/docs-map.md), reutilizando las que ya leíste en el paso 2 para evitar llamadas duplicadas.
   - Limpia etiquetas propias de Notion (por ejemplo `<page>`, `<span>` de discusión o `<p />`) cuando corresponda para dejar Markdown estándar legible.
   - Resuelve dinámicamente la carpeta **Descargas de Windows** del desarrollador (nunca fijes un nombre de usuario):
     - En **Windows nativo:** `$env:USERPROFILE\Downloads`.
     - En **WSL2:** primero vía `cmd.exe /c "echo %USERPROFILE%"` + `wslpath -u` (`<USERPROFILE>/Downloads`); si no responde, usa la carpeta `Downloads` de usuario bajo `/mnt/c/Users/*/` (ignorando `Default`, `Default User` y `Public`).
   - Guarda **un archivo `.md` por cada documento** (nombres limpios en kebab-case, ej. `stack-tecnologico.md`, `doc-api.md`) dentro de `<Downloads>/mvp-saas-notebooklm-YYYY-MM-DD/`.
   - *(Si el usuario pidió explícitamente no exportar, omite este paso).*

7. **Confirmar resultado**
   - Reporta en 2–3 líneas qué documentos quedaron actualizados en Notion y en Linear Project (`P-MVP-1`).
   - Si la escritura falla en Linear después de actualizar Notion, indícalo explícitamente para reintentar el espejo sin dejarlo silencioso.
   - Incluye la **ruta exacta** de la carpeta exportada en Descargas para que el desarrollador suba/reemplace las fuentes en NotebookLM.
   - Incluye el **link directo clickable** al cuaderno de NotebookLM tomado de [references/docs-map.md](./references/docs-map.md).
   - Resume en 1–2 líneas el resultado del chequeo web de viabilidad del MCP/API de NotebookLM.
