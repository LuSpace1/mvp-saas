---
name: session-start
description: >-
  Inicia una sesión o jornada de desarrollo consultando Linear para elegir o
  retomar una tarea y contextualizándola contra la documentación oficial en Notion.
  Activar cuando el usuario salude para empezar a trabajar, pregunte qué hacer hoy,
  mencione una tarjeta de Linear, o llegue con una tarea puntual que convenga
  encuadrar contra el tablero y la documentación.
---

# Inicio de Sesión y Selección de Tarea

Prepara el contexto mínimo necesario antes de escribir código, en mensajes **breves y poco técnicos** (solo profundiza en lo técnico si el usuario lo pide).

Usa los IDs de equipo, proyecto, estados y documentos en [../doc-sync/references/docs-map.md](../doc-sync/references/docs-map.md).

## Dos modos de entrada

### Modo A — Inicio abierto de jornada ("empecemos", "qué tenemos hoy", sin tarea fija)

1. Consulta al usuario actual en Linear (`GetCurrentUser`) y sus issues asignadas en el proyecto `SaaS Multi Tenant Gastronomia` (`P-MVP-1`) que no estén en `Done` ni canceladas.
2. **Si ya tiene tareas asignadas:** muéstralas en una lista breve (ID, título corto y estado) y pregunta con cuál quiere trabajar hoy.
3. **Si no tiene tareas asignadas:** consulta las issues en `Backlog` del proyecto y propone **entre 3 y 5 opciones** priorizando urgencia/prioridad y actualización reciente, con un resumen de 1 línea por tarea. Pregunta si quiere tomar alguna o trabajar en otra cosa.

### Modo B — El usuario llega con una orden directa puntual (ej. "corrige este bug", "agrega X")

- **No bloquees ni frenes su pedido.**
- Haz una búsqueda rápida en Linear por palabras clave del pedido y, en **1–2 líneas**, indica si corresponde a una tarjeta existente (preguntando si la asociamos y pasamos a `In Progress`) o si seguimos como ajuste puntual.

## Contextualización al elegir una tarea

Cuando el usuario confirme la tarjeta (o ya tenga una elegida):

1. Lee la descripción completa de la issue en Linear (`RetrieveEntities`).
2. Consulta en **Notion** (fuente de la verdad, según [../doc-sync/references/docs-map.md](../doc-sync/references/docs-map.md)) únicamente las páginas relacionadas con esa tarea.
   - Si el MCP de Notion no estuviera disponible en esa sesión, usa los documentos de Linear solo como respaldo de lectura y avisa que Notion no pudo verificarse.
3. Entrega un resumen **breve y poco técnico** (máximo 4–6 líneas):
   - Qué busca lograr la tarea.
   - Qué resultado se espera al terminarla.
   - Alguna restricción importante de producto/seguridad si aplica.
4. Pide confirmación breve para **asignar la tarjeta** (si estaba sin dueño) y moverla a **`In Progress`**. *(Usar estrictamente `Backlog` → `In Progress` → `Done`; ignorar `Todo` e `In Review`).*

## Aviso ligero de contradicciones durante la sesión

Si durante la conversación el usuario pide algo que **contradice la documentación** o **agrega alcance nuevo**:

- **No lo bloquees ni lo limites a la documentación.**
- Avisa de forma ligera en 1–2 líneas (ej. *"Nota: esto amplía/cambia lo que dice `<Documento>` sobre X; seguimos así y al cerrar la sesión te recuerdo actualizar la doc"*).
- Mantén registro mental de esos cambios para proponerlos al cierre con `doc-sync`.
