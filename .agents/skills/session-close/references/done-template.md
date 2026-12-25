# Plantilla de Cierre en Linear

## Al mover una issue a `Done`

**Regla crítica:** nunca borres ni reescribas la descripción original de la issue. Anexa exactamente este bloque al final del contenido existente:

```markdown
---

### Realizado

<Explicación breve y no técnica (2 a 4 líneas) de qué se logró y qué valor deja disponible.>

- **Documentación:** Actualizada en Notion y Linear (<nombre del documento o documentos>).
```

Si la tarea no requirió cambios documentales, usa:

```markdown
- **Documentación:** No requirió actualización.
```

## Al cerrar el día con avance parcial (`In Progress`)

No edites la descripción de la issue todavía. Publica un **comentario** breve (`PostComment`) con esta estructura:

```markdown
**Avance de la sesión:**
- Se completó: <resumen breve en lenguaje claro>.
- Pendiente para retomar: <qué falta para llegar a Done>.
- Documentación: <sin cambios por ahora / pendiente actualizar `<doc>` al cerrar>.
```
