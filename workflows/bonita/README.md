# Bonita workflow guide

[System overview](../../README.md) · [Web application](../../frontend/README.md) · [API request examples and ID mapping](../../docs/integration.md)

The [Studio archive](project-planning.bos) is based on `Finalv5.bos`. Password fields in both exported organizations have been cleared. Its manifest reports version `10.2.0`. The [early process sketch](../../docs/images/workflow-sketch.jpg) shows the initial handoffs between the lead NGO, collaborating NGOs and a monitoring board. The exported model separates planning and monitoring into two processes.

## Prepare a local environment

1. Start the [NestJS API](../../backend/README.md#run-locally) on port 9876 and the [web application](../../frontend/README.md#run-locally) on port 3000. Use dedicated demo databases and initialize each separately. Verify that the lead and collaborating NGOs have matching numeric IDs across stores.
2. Import the `.bos` file in a compatible Bonita Studio workspace. Open `MyDiagram-1.0`, select the `ProjectPlanning` organization and check the local actor mappings. Set the five `ProjectPlanning` user passwords in your private Studio workspace to match the web server's `DEMO_PASSWORD_*` values, by first name. Only deploy `ProjectPlanning`. Keep the sample `ACME` organization inactive. If Studio requires passwords during import, populate the empty password elements in a private copy of the archive's organization XML files before importing. Never commit that copy. The web server reuses the signed-in user's MySQL credentials for Bonita REST access.
3. **Before running either process**, inspect all eight HTTP connectors in the imported model. Seven target a hard-coded Render host. Replace the host and scheme in the Studio copy with `http://127.0.0.1:9876` for a same-machine API. Preserve the paths, expressions and request methods. The eighth callback targets `http://localhost:3000/api/proyectos/{id_proyecto_local}`. Adjust that host if the runtime is on another machine or in a container.
4. Deploy the organization and enable both processes. Verify that the runtime's base URL matches `BONITA_URL` in [the web environment](../../frontend/.env.example). Keep the process and task names exactly as exported. The web server selects an enabled planning process by name.
5. For monitoring, configure the API's Resend sender and key and verify that the executing NGO's manager has a test address you control. Observation creation attempts to send real mail.

| Process | Actor | Demo role |
| --- | --- | --- |
| `Proceso Project Planning` | `ONGLider` | Starts the project and reviews the final report |
| `Proceso Project Planning` | `ONGColaborativa` | Commits to and executes stages |
| `Proceso de Monitoreo` | `ConsejoDirectivo` | Maps monitoring tasks to the configured group, manager role and users |

## Trace a new project

![BPMN planning process with the lead and collaborating NGOs](../../docs/images/planning.png)

Use one new project with a single stage so that each task is easy to identify. Sample MySQL rows have no matching Bonita cases.

```mermaid
sequenceDiagram
    participant Web as Next.js
    participant DB as MySQL
    participant B as Bonita
    participant A as NestJS
    Web->>DB: Insert project and stages
    Web->>B: Start case and set project, token and counters
    Web->>B: Complete Crear Proyecto y Etapas
    B->>A: POST /proyectos/all
    A-->>B: Project with cloud ID
    B->>A: GET /etapas/{cloudProjectId}/disponibles
    Web->>B: Select stage and complete commitment task
    B->>A: PATCH /etapas/{cloudStageId}/comprometer
    B->>A: POST /proyectos/{cloudProjectId}/complete
    B->>Web: POST /api/proyectos/{localProjectId}
    Web->>B: Complete execution task
    B->>A: PATCH /etapas/{localStageId}/complete
```

1. As a lead NGO user, choose **Crear Proyecto**. The web server writes local records, sets `proyectoNuevo` and `id_proyecto_local`, and initializes `etapasNoAdjudicadas` and `etapasNoCompletadas`.
2. As a collaborating user, open **Etapas para colaboracion**. The app reads `colaboracionesDisponibles` from pending `Creacion de Compromiso` tasks. Claim the stage.
3. Once all stages are claimed, the process calls both project endpoints and sets `en_ejecucion` to true. Open **Etapas en las que colaboro** to complete `Ejecutar etapa adjudicada`. Stage completion is recorded separately in `is_completed`.
4. As a lead NGO manager, open **Reportes Gerenciales**. The application counts stages in MySQL and looks up `info_reporte` in active or archived cases. Generating a report can complete the pending `Generar informe de proyecto finalizado` task.

## Monitoring and recovery

![BPMN monitoring process from evaluation to resolution](../../docs/images/monitoring.png)

**Observaciones** starts `Proceso de Monitoreo` for a manager's note. The `Evaluacion de Proyecto en Ejecucion` task posts the note using the local stage ID. The `Resolucion de observaciones y aplicacion de mejoras` task sends a reply using the local observation ID.

Local writes, task completion and API calls are separate operations. If a connector fails, check the MySQL row, the ready or failed task and the API record before resubmitting. For multiple open monitoring cases, verify task selection carefully. The reply handler selects the first matching ready resolution task.

## Handling demo data

The web login signs a two-hour JWT with `JWT_SECRET`. The API must share that signing key and several connectors use the `tokenJWT` case variable. Treat exported organizations, case history and logs as sensitive. The environment file does not change connector destinations. Replace any credentials used in earlier versions, including old JWT signing keys. Keep the setup route and both applications off public networks.
