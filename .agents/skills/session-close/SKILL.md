---
name: session-close
description: >-
  Cierra una tarea o la jornada de desarrollo verificando commits, evaluando si
  corresponde sincronizar documentación y actualizando el estado real de la issue
  en Linear (Backlog, In Progress o Done) con el formato estándar del equipo.
  Activar cuando el usuario termine una tarea, cierre el día o suba sus commits.
---

# Cierre de Tarea o Jornada

Asegura que el código subido, la documentación y el tablero de Linear reflejen el avance real, manteniendo mensajes **cortos y poco técnicos**.

Consulta [../doc-sync/references/docs-map.md](../doc-sync/references/docs-map.md) para IDs y [references/done-template.md](./references/done-template.md) para el formato exacto de cierre.

## Pasos

1. **Revisar estado de Git**
   - Ejecuta `git status -sb` y `git log origin/develop..HEAD --oneline` (o últimos commits del día).
   - Si quedan cambios sin commitear o commits sin `git push`, avísalo brevemente (recordando trabajar en `develop` y usar [CONVENTIONAL_COMMITS.md](../../../CONVENTIONAL_COMMITS.md) si hace falta).

2. **Verificar necesidad de actualizar documentación**
   - Indica al usuario si lo trabajado parece requerir actualización documental (incluyendo cualquier cambio o contradicción detectada durante la sesión).
   - Pregunta explícitamente si desea actualizar la documentación ahora.
   - Si responde que sí, ejecuta el flujo completo de [doc-sync](../doc-sync/SKILL.md) (Notion primero → espejo en Linear Project `P-MVP-1`) antes de cerrar la tarjeta.

3. **Confirmar el estado real de la tarea en Linear**
   - Trabajar estrictamente con **`Backlog`**, **`In Progress`** y **`Done`** (ignorar `Todo` e `In Review`).
   - Propón el estado según el avance real y pide una confirmación rápida antes de escribir en Linear:
     - **Terminada → `Done`**: mover a `Done` y anexar al final de la descripción (sin borrar ni alterar el texto previo) el bloque `### Realizado` de [references/done-template.md](./references/done-template.md), dejando claro en lenguaje no técnico qué se hizo y si se actualizó la documentación.
     - **Parcial / fin del día → `In Progress`**: mantener en `In Progress`, **no modificar la descripción**, y agregar un comentario corto (`PostComment`) siguiendo [references/done-template.md](./references/done-template.md) para retomar al día siguiente.
     - **Sin avance real → `Backlog`**: devolver a `Backlog` solo si se decidió posponerla sin trabajo iniciado.

4. **Confirmar cierre**
   - Resume en 2–3 líneas el estado final: commits, estado de la tarjeta en Linear y estado de la documentación.
