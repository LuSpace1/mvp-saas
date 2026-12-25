# Mapa de Documentación y Workspace (Notion ↔ Linear)

Fuente única de la verdad: **Notion**.  
Espejo obligatorio: **Linear Project (`SaaS Multi Tenant Gastronomia`, `P-MVP-1`)**.

## Identificadores de Linear

- **Team:** `Luciano y Bastian` (`key: MVP`, `id: 408171ee-f669-4b95-ae75-51a46985a156`)
- **Project:** `SaaS Multi Tenant Gastronomia` (`identifier: P-MVP-1`, `id: 3654d09a-c7e9-46ed-9c96-1d161dcc5c01`)
- **Miembros:**
  - `Luciano Salinas Tapia` (`id: 3de5383d-bda0-459c-a866-bcb85924260c`)
  - `Park Ocean` / Bastián (`id: 33b7c4ee-6118-48e9-8f2b-027478cf7192`)
- **Estados permitidos en el flujo:**
  - `Backlog` (`id: 5bb60166-5f40-4cba-afcb-2f27631736c2`)
  - `In Progress` (`id: cfffd2ec-f6ed-4350-a841-ee994b1b9ac5`)
  - `Done` (`id: 9899b586-7b2e-4810-8ebb-ac7911d1e89c`)
  - *(Ignorar `Todo` e `In Review` en el flujo normal).*

## Correspondencia 1:1 de Documentos

| Documento | Notion Page ID (Fuente de verdad) | Linear Project Doc ID (`P-MVP-1`) |
| --- | --- | --- |
| `MVP SaaS Multi Tenant Gastronomía:` (Raíz) | `366c8c4d-ee1b-80f3-84a1-ed767301e4da` | `dd4075b1-3e54-4eb7-bff5-b7a26d619fa5` |
| `Especificación de Requerimientos Técnicos y Modelo de Datos` | `369c8c4d-ee1b-8027-b7f3-cb01c3899de9` | `30cd3162-cba5-440d-812f-2f0a3ac5e980` |
| `Filosofía del Producto, Casos de Uso y Criterios Mínimos` | `369c8c4d-ee1b-8048-91ba-f376902649cd` | `4054325d-e3dd-4cc0-807a-e65d077ff54e` |
| `Requisitos funcionales y no funcionales` | `369c8c4d-ee1b-80b1-a861-d4fb05fbf33c` | `28daeddf-8eb9-4c45-abdf-2f150b9c4637` |
| `Stack Tecnologico` | `36dc8c4d-ee1b-8086-b36b-e9a6a2bae1f4` | `077a77b1-4ec3-4267-bf15-15a97e7229c1` |
| `Plan de Arquitectura y Despliegue Cloud` | `369c8c4d-ee1b-804f-870c-fa450d4b597c` | `859189bf-09d8-4895-84b5-62551efe6a65` |
| `Dependencias del proyecto` | `36ec8c4d-ee1b-808f-8589-f648c5fb96a7` | `c0f4d543-f17f-4161-be2b-0308dbbb6f94` |
| `DOC API` | `381c8c4d-ee1b-803d-9968-ccf007ed14f7` | `03c780b1-dd0d-4396-94d7-b829534c82bd` |
| `SLA, SLI, SLO` | `389c8c4d-ee1b-8071-a00b-f2be1002c1d3` | `069f69c7-23a2-4923-ac37-cc0278c037c5` |
| `Notas` | `418c8c4d-ee1b-805a-afde-c53cbae92e88` | `f6fba60a-b48b-4617-8736-6008ee15a095` |
| `Especificación Módulos Futuros (Base)` | `43cc8c4d-ee1b-8197-890c-c640a035f23d` | `960bb914-652b-4167-b999-dff90f45e6a9` |
| `Especificación Módulo SiteBuilder` | `43cc8c4d-ee1b-81d1-adc0-f9b9c8f86bc9` | `1955e5da-eebf-43c5-8a80-633f7e506ac5` |

## Regla de mantenimiento del mapa

- Si se crea un documento nuevo en Notion bajo `MVP SaaS Multi Tenant Gastronomía:`, créalo también como sub-documento en el proyecto de Linear (`parentDocument: dd4075b1-3e54-4eb7-bff5-b7a26d619fa5`) y añade la fila correspondiente en esta tabla.
- Si cambia el alcance general, módulos activos o stack principal del producto, actualiza también la página **Overview** (`description` y `content`) del Project `P-MVP-1` (`id: 3654d09a-c7e9-46ed-9c96-1d161dcc5c01`) en Linear.

## NotebookLM (Respaldo contextual para IA web)

- **Link directo del cuaderno:** `https://notebooklm.google.com/notebook/acad170f-85b5-4881-8cad-5c7125267f90`
- **Estado conocido (diciembre 2026):** API REST (`notebook.googleapis.com`) y servidor MCP remoto (`https://notebook.googleapis.com/mcp`) en preview pública; permiten crear cuadernos y agregar fuentes, pero aún tienen limitaciones para actualizar/reemplazar o borrar fuentes existentes.
- **Criterios de viabilidad para recomendar integración automática:**
  - CRUD completo y estable de fuentes (crear, actualizar/reemplazar y eliminar).
  - Compatibilidad con el tipo de cuenta del equipo (personal / Workspace) y autenticación OAuth sencilla para clientes CLI/IDE.
