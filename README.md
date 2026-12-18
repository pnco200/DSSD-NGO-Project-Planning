# NGO Project Planning & Collaboration

**Next.js · React · TypeScript · NestJS · Bonita BPM · MySQL · PostgreSQL**

A distributed application for NGOs that share responsibility for a project. A lead NGO defines the stages, partner organizations claim and complete them, and managers follow up on issues and review the final report.

[Architecture](#architecture) · [Workflows](#workflows) · [Local setup](#local-setup) · [Contributors](#contributors-and-origins)

| Manager dashboard | Project progress |
| --- | --- |
| [![Dashboard with actions for creating projects, managing stages and reviewing observations](docs/images/dashboard.png)](docs/images/dashboard.png) | [![Report screen showing a project in progress and one ready for its final report](docs/images/reports.png)](docs/images/reports.png) |

*Screenshots of the Spanish-language application with sample data. Select either image to see it at full size.*

## Architecture

The web application stores local project records in MySQL. Bonita coordinates work across organizations, and its HTTP connectors update the shared records in PostgreSQL through the NestJS API.

```mermaid
flowchart LR
    Staff[NGO staff] --> Web[Next.js application]
    Web -->|Local records| MySQL[(MySQL)]
    Web -->|Cases and tasks| BPM[Bonita]
    BPM -->|Project callback| Web
    BPM -->|HTTP connectors| API[NestJS API]
    API -->|TypeORM| PG[(PostgreSQL)]
    API -->|Manager notifications| Mail[Resend]
```

**How a stage crosses systems.** When Bonita submits a project, the API saves each stage's MySQL ID as `id_externa`. A partner claims the stage using its PostgreSQL ID and completes it using the original MySQL ID. The [request walkthrough](docs/integration.md#try-a-single-stage-project) shows both calls with one example project.

| Component | Responsibility | Implementation |
| --- | --- | --- |
| [Frontend](frontend/README.md) | Sign-in, project entry, stage assignment, monitoring and reports | Next.js 15 App Router, React 18, Tailwind CSS 4, MySQL |
| [Backend](backend/README.md) | Shared project records, commitments, observations and email notifications | NestJS 11, TypeORM, PostgreSQL, Passport JWT, Swagger |
| [Workflows](workflows/bonita/README.md) | Human tasks, assignment and completion checks, and HTTP callbacks | Bonita Studio, BPMN, REST connectors |
| [Integration guide](docs/integration.md) | Request examples, ID mapping and operational limits | HTTP and JSON |

## Workflows

**Project planning** separates assignment from execution. Every stage needs an owner before execution begins. Once all stages are complete, a manager can generate the final report.

![Bonita planning process with separate decision points for stage assignment and completion](docs/images/planning.png)

**Monitoring** runs as a separate process. A manager records an observation against a stage, and the collaborating NGO responds. The API attempts to notify the executing NGO's manager by email.

<details>
<summary>View the monitoring workflow</summary>

![Board evaluation and resolution by the collaborating NGO](docs/images/monitoring.png)

</details>

<details>
<summary>View stage operations in Swagger UI</summary>

![Swagger endpoints for finding available stages, claiming work and marking stages complete](docs/images/swagger-stages.png)

</details>

The BPMN views were rendered from the [Bonita export](workflows/bonita/project-planning.bos) with a layout adapted for this page. The [original sketch](docs/images/workflow-sketch.jpg) shows how the team first divided the work between participants.

## Local setup

Use Node.js 22 or 24 and npm. The applications have separate manifests and lockfiles. Run commands from their respective directories.

| Goal | Steps |
| --- | --- |
| Preview sign-in | In `frontend/`, run `npm ci` and `npm run dev -- --hostname 127.0.0.1`. Open [the sign-in page](http://127.0.0.1:3000). |
| Explore the API | In `backend/`, run `npm ci`. Follow the [PostgreSQL and environment setup](backend/README.md#run-locally), then run `npm run start:dev` and open [Swagger UI](http://localhost:9876/api-docs). |
| Run the integrated demo | Configure [MySQL and local users](frontend/README.md#enable-local-sign-in), use the same private `JWT_SECRET` on both servers, and follow the [Bonita deployment guide](workflows/bonita/README.md#prepare-a-local-environment). |

> **Before starting a case**, update the seven remote API connectors in a private copy of the Bonita model. Use disposable databases. Both demo initialization routines truncate data, and observation creation can send email.

### Verification and limits

- In `frontend/`, run `npm run build` and `npx tsc --noEmit`. The [web checks](frontend/README.md#verification-and-limits) cover sign-in, redirects and the setup guard.
- In `backend/`, run `npm run build`, `npm test -- --runInBand` and `npm run test:e2e -- --runInBand`. The integration tests require an initialized PostgreSQL database. See [backend verification](backend/README.md#verification).
- Use an isolated demo environment. The web application reuses plain-text MySQL passwords for Bonita login. Some API write routes lack authentication. Local writes, workflow tasks and API updates occur separately. Review [operational limits](docs/integration.md#operational-limits) and [recovery steps](workflows/bonita/README.md#monitoring-and-recovery) before retrying failed operations.

## Contributors and origins

A team project for *Desarrollo de Software en Sistemas Distribuidos* (DSSD), developed by **Nicolas**, **danielaDel** and **Gaston Amantea** (also credited as **GastonAmantea**).

This portfolio edition brings the components together in a new repository. The original contributions and commit histories remain in [DSSD — web application and Bonita](https://github.com/pnco200/DSSD) and [DSSD-CLOUD-API — REST service](https://github.com/pnco200/DSSD-CLOUD-API).
