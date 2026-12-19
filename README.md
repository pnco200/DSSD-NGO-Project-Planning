# NGO Project Planning & Collaboration

**Next.js · React · TypeScript · NestJS · Bonita BPM · MySQL · PostgreSQL**

A lead NGO divides a project into stages. Partner NGOs claim and complete the work. Managers track progress, raise issues and generate the final report.

[Architecture](#architecture) · [Workflows](#workflows) · [Local setup](#local-setup) · [Credits](#credits)

| Manager dashboard | Project progress |
| --- | --- |
| [![Manager dashboard with project, stage and monitoring actions](docs/images/dashboard.png)](docs/images/dashboard.png) | [![One project in progress and another ready for its final report](docs/images/reports.png)](docs/images/reports.png) |

*Dashboard and progress reports in the Spanish-language interface, shown with sample data.*

## Architecture

Next.js manages local accounts and project records in MySQL. Bonita coordinates human tasks across organizations. Its HTTP connectors update shared records through the NestJS API, which stores them in PostgreSQL.

```mermaid
flowchart LR
    Staff[NGO staff] --> UI[Next.js pages]
    UI -->|HTTP| Web[Next.js route handlers]
    Web --> MySQL[(MySQL)]
    Web -->|Cases and tasks| BPM[Bonita]
    BPM -->|Project callback| Web
    BPM -->|HTTP connectors| API[NestJS API]
    Client[Swagger UI] --> API
    API -->|TypeORM| PG[(PostgreSQL)]
    API -->|Manager notifications| Mail[Resend]
```

MySQL and PostgreSQL assign IDs independently. Bonita uses the PostgreSQL ID to claim a stage and the MySQL ID to complete it. See the [request sequence with example IDs](docs/integration.md#try-a-single-stage-project).

<details>
<summary>Implementation and source code</summary>

| Area | Code |
| --- | --- |
| Next.js 15 App Router, React 18, Tailwind CSS 4 and Radix UI | [Project form](frontend/components/create-project-form.tsx) · [Available stages](frontend/app/stages/available) · [Observations](frontend/app/observaciones) · [Reports](frontend/app/reports) |
| Web server and MySQL | [mysql2 pool](frontend/lib/db.ts) · [Case creation](frontend/app/api/etapas/route.ts) · [Commitments](frontend/app/api/collaboration) · [Execution](frontend/app/api/etapas/collaboration/route.ts) · [Monitoring](frontend/app/api/observaciones/route.ts) · [Reports](frontend/app/api/reports) |
| NestJS 11, Passport JWT and bcrypt | [Authentication](backend/src/auth) · [Users](backend/src/usuarios) · [NGOs](backend/src/ongs) |
| Shared records and notifications | [Projects](backend/src/proyectos) · [Stages](backend/src/etapas) · [Observations](backend/src/observaciones) · [Email](backend/src/common/mail) |

</details>

<details>
<summary>Stage operations in Swagger UI</summary>

![Swagger endpoints for finding, claiming, completing and reviewing stages](docs/images/swagger-stages.png)

</details>

## Workflows

**Project planning** separates assignment from execution. Work starts once every stage has an owner. When all stages are complete, a manager can generate the final report.

![Planning process with separate checks for stage assignment and completion](docs/images/planning.png)

<details>
<summary>Request sequence for a single stage</summary>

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

</details>

**Monitoring** runs in a separate Bonita case. A manager records an observation on a stage. The API attempts to notify the assigned NGO’s manager by email. That manager can reply from the monitoring screen.

<details>
<summary>Monitoring process</summary>

![Board evaluation and resolution by the collaborating NGO](docs/images/monitoring.png)

</details>

*BPMN views rendered with bpmn-js from the [Bonita model](workflows/bonita/project-planning.bos).* [Process sketch](docs/images/workflow-sketch.jpg)

## Local setup

Use an isolated environment with disposable databases. Each application has its own dependencies and lockfile.

1. [Start the API](backend/README.md#run-locally) to explore Swagger or try the [standalone API walkthrough](docs/integration.md#try-a-single-stage-project).
2. [Run the web application](frontend/README.md#run-locally) and configure local sign-in.
3. [Configure Bonita](workflows/bonita/README.md#prepare-a-local-environment) **before starting a case**. Seven connectors point to a remote API by default.

## Credits

**Nicolas Panico** · **Daniela Delgado** · **Gaston Amantea**

*Desarrollo de Software en Sistemas Distribuidos* (DSSD)
