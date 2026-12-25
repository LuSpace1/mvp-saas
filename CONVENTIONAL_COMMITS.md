# Conventional Commits

Guía de estilo para mantener el historial de este repositorio legible y útil.

## Regla breve

Escribe los mensajes en español y usa un commit atómico por cambio lógico. Tipos permitidos: `feat`, `fix`, `style`, `refactor`, `docs`, `test` y `chore`.

```text
<tipo>(<scope opcional>): <descripción corta>
```

El scope es opcional, pero recomendado. Úsalo para identificar el área afectada, por ejemplo `auth`, `backend`, `frontend` o `agents`.

El formato completo permite cuerpo y footer opcionales:

```text
<tipo>(<scope opcional>): <descripción corta>

[cuerpo opcional]
[footer opcional]
```

## Tipos de commit

### `feat` — nueva funcionalidad

Introduce una capacidad nueva.

```text
feat(auth): agregar inicio de sesión con cookies
feat(frontend): agregar selector de idioma
```

### `fix` — corrección

Corrige un bug o un comportamiento inesperado.

```text
fix(auth): corregir renovación de sesión
fix(frontend): corregir redirección al iniciar sesión
```

### `style` — estilo

Aplica cambios de formato, espaciado o CSS que no modifican la lógica.

```text
style(frontend): ajustar espaciado del panel
```

### `refactor` — refactorización

Reorganiza o simplifica el código sin cambiar su comportamiento externo.

```text
refactor(backend): separar autenticación de la lógica de rutas
```

### `docs` — documentación

Modifica documentación, instrucciones o comentarios sin cambiar el código funcional.

```text
docs(agents): documentar comandos y convenciones del repositorio
```

### `test` — pruebas

Agrega o modifica pruebas.

```text
test(auth): cubrir rotación del refresh token
```

### `chore` — mantenimiento

Actualiza configuración, dependencias o scripts sin cambiar funcionalidad.

```text
chore(deps): actualizar dependencias de desarrollo
```

## Commits atómicos

- No mezcles tareas independientes en un único commit; separa los cambios por propósito.
- Si un archivo contiene cambios de propósitos distintos, usa `git add -p <archivo>` para seleccionar los hunks correspondientes.

## Rama de trabajo

Trabaja en `develop`. `main` recibe promociones desde `develop`; no hagas commits directos en `main`.
