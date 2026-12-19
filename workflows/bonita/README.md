# Bonita setup and verification

[Workflow diagrams](../../README.md#workflows) · [API requests and identifiers](../../docs/integration.md)

## Prepare a local environment

1. Start the [API](../../backend/README.md#run-locally) and [web application](../../frontend/README.md#run-locally). Initialize [PostgreSQL](../../backend/README.md#optional-demo-data) and [MySQL](../../frontend/README.md#enable-local-sign-in) separately. Verify that each NGO has the same numeric ID in both databases.
2. Import [`project-planning.bos`](project-planning.bos) into a private Bonita Studio workspace. The archive declares version `10.2.0`. Open `MyDiagram-1.0` and check the actor mappings below.
3. The archive leaves passwords blank. Set each `ProjectPlanning` password to the matching frontend `DEMO_PASSWORD_*` value. For example, `laura.fernandez` uses `DEMO_PASSWORD_LAURA`. If Studio requires passwords during import, set them in a private copy of the organization XML files. Keep that copy out of Git. Deploy only `ProjectPlanning` and leave `ACME` inactive.
4. **Review all eight HTTP connectors before running a case.** Seven target a hard-coded Render host. For a same-machine API, replace the scheme and host with `http://127.0.0.1:9876` in Studio, preserving methods, paths and expressions. The eighth calls `http://localhost:3000/api/proyectos/{id_proyecto_local}`. Adjust both hosts if the runtime is remote or containerized.
5. Enable both processes. Match `BONITA_URL`, `BONITA_PROCESS_NAME` and `BONITA_TASK_NAME` in the [frontend environment](../../frontend/.env.example) to the runtime, enabled planning process and first task. Keep the exported names unchanged. `BONITA_URL` does not redirect the connectors.

| Process | Actor | Check |
| --- | --- | --- |
| `Proceso Project Planning` | `ONGLider` | Project creation and final report |
| `Proceso Project Planning` | `ONGColaborativa` | Stage commitment and execution |
| `Proceso de Monitoreo` | `ConsejoDirectivo` | Configured group, manager role and users |

## Trace a new project

The sample MySQL rows have no Bonita cases. Create a project with one stage to trace the following tasks and variables.

| Web action | Expected case state |
| --- | --- |
| **Crear Proyecto** as the lead NGO | `proyectoNuevo` and `id_proyecto_local` are set. Both `etapasNoAdjudicadas` and `etapasNoCompletadas` start at one. |
| **Etapas para colaboracion** as a partner | `Creacion de Compromiso` exposes `colaboracionesDisponibles`. Claiming the last stage triggers the API update and the web callback. |
| **Etapas en las que colaboro** as the assigned NGO | Complete `Ejecutar etapa adjudicada` and check the remaining stage count. |
| **Reportes Gerenciales** as a lead manager | Counts come from MySQL. The report reads `info_reporte` from an active or archived case. Generating it can complete `Generar informe de proyecto finalizado`. |

## Monitoring and recovery

Check the [email settings and test recipient](../../backend/README.md#email) first. **Observaciones** starts `Proceso de Monitoreo`. Verify `Evaluacion de Proyecto en Ejecucion` on creation and `Resolucion de observaciones y aplicacion de mejoras` on reply.

The [reply handler](../../frontend/app/api/observaciones/route.ts) selects the first matching ready resolution task. When several cases are open, confirm the selected case before replying. If a connector fails, inspect the MySQL row, Bonita task state and [API records](../../docs/integration.md#operational-limits) before retrying.

## Handling demo data

Several connectors use the signed-in user's [JWT](../../docs/integration.md#operational-limits) from `tokenJWT`. Keep organization exports, case history and logs private.
