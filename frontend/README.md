# NGO Project Planning · Web application

[System overview](../README.md) · [Backend](../backend/README.md) · [Workflow guide](../workflows/bonita/README.md)

**Next.js 15 · React 18 · TypeScript · Tailwind CSS 4 · MySQL · Bonita BPM**

A lead NGO breaks a project into stages. Partner NGOs claim and complete the work, while managers track progress, raise concerns and review the final report.

The Spanish-language web application coordinates work through **two BPMN workflows**. Next.js stores local records in MySQL. Bonita coordinates tasks across organizations and calls the [NestJS API](../backend/README.md) to update shared records in PostgreSQL.

[Manager dashboard](../docs/images/dashboard.png) · [BPMN workflows](#bpmn-workflows) · [Architecture](#how-the-system-fits-together) · [Run locally](#run-locally)

![Manager reports showing one project with three of four stages complete and another ready for its final report](../docs/images/reports.png)

*The reporting screen uses sample data. Managers can generate the final report once every stage is complete.*

## BPMN workflows

**Project planning.** Bonita checks that every stage has an assigned NGO before execution starts. A second check keeps the project in execution until all stages are complete.

![Planning workflow with separate decision points for assigning stages and completing them](../docs/images/planning.png)

<details>
<summary><strong>Monitoring</strong> · See how a review reaches the collaborating NGO</summary>

The board evaluates work in progress. The collaborating NGO responds to the observation in a separate process.

![Monitoring workflow from board evaluation to resolution by a collaborating NGO](../docs/images/monitoring.png)

</details>

Both diagrams were rendered with bpmn-js from the [Bonita Studio export](../workflows/bonita/project-planning.bos). The layout was adjusted for readability. The task names, lanes and sequence flows follow the original model.

## How the system fits together

```mermaid
flowchart LR
    User[NGO staff] --> UI[Next.js pages]
    UI -->|HTTP| Routes[Next.js route handlers]
    Routes --> SQL[(MySQL)]
    Routes -->|REST API| BPM[Bonita]
    BPM -->|Project callback| Routes
    BPM -->|HTTP connectors| API[NestJS API]
    API --> PG[(PostgreSQL)]
    API --> Mail[Resend]
```

The web server uses MySQL for local accounts and project records. It starts Bonita cases, updates process variables and executes human tasks. Bonita connectors call the shared API. For the exact task names, connector URLs and state transitions, see the [workflow guide](../workflows/bonita/README.md).

| User action | Where to look |
| --- | --- |
| Create a project and define its stages | [Project form](components/create-project-form.tsx) and [case creation](app/api/etapas/route.ts) |
| Find available work and commit an NGO | [Available stages](app/stages/available) and [collaboration routes](app/api/collaboration) |
| Complete an assigned stage | [Execution route](app/api/etapas/collaboration/route.ts) |
| Raise or answer monitoring notes | [Manager view](app/observaciones) and [monitoring route](app/api/observaciones/route.ts) |
| Review completion counts and case activity | [Reports](app/reports) and [report routes](app/api/reports) |

The UI uses the Next.js App Router and Radix UI. Route handlers access MySQL through `mysql2`. The [Bonita Studio export](../workflows/bonita/project-planning.bos) includes the processes, organization and actor mappings.

## Run locally

Use Node.js 22 or 24 and npm. From the monorepo root, install the web application dependencies.

```sh
cd frontend
npm ci
```

Copy [`.env.example`](.env.example) to `.env.local`. Set a private `JWT_SECRET` matching the API server and configure `DB_PASSWORD`. Start with `npm run dev -- --hostname 127.0.0.1` and open [the sign-in page](http://127.0.0.1:3000). Rendering this page works without the external services.

### Enable local sign-in

1. Create a dedicated MySQL 8 database and user. Match the values in `.env.local`. The [connection pool](lib/db.ts) uses the default MySQL port, 3306.
2. **Only against a disposable database**, set all five `DEMO_PASSWORD_*` values and a separate random `DB_SETUP_TOKEN` in `.env.local`. Restart the development server. Send `GET /api/setup-db` once with the token in the `X-Setup-Token` header. The [setup route](app/api/setup-db/route.ts) creates tables, **truncates existing data** and inserts sample records. Clear `DB_SETUP_TOKEN` and restart after setup.
3. Sign in as `laura.fernandez` with the value of `DEMO_PASSWORD_LAURA`. The dashboard displays manager actions for accounts with `es_gerente`. The sample rows do not create Bonita cases.

With Node.js 22 or 24, run this from `frontend/` for step 2. It reads the token from your private file without putting it in the URL or command history.

```sh
node --env-file=.env.local -e "fetch('http://127.0.0.1:3000/api/setup-db',{headers:{'X-Setup-Token':process.env.DB_SETUP_TOKEN}}).then(r=>console.log(r.status))"
```

For a local Docker database, set the shell variable `MYSQL_PASSWORD` to the value chosen for `DB_PASSWORD` before running this command. Docker generates a separate root password.

```sh
docker run --name ong-mysql-db -e MYSQL_RANDOM_ROOT_PASSWORD=yes -e MYSQL_DATABASE=ong_db -e MYSQL_USER=ong_user -e MYSQL_PASSWORD -p 127.0.0.1:3306:3306 -d mysql:8.0
```

### Run the workflows

Follow the [Bonita setup and walkthrough](../workflows/bonita/README.md) before creating a project. **The original export points to a remote API.** Update the imported connectors in a private Studio workspace before running any cases. The web environment file controls the Bonita connection only.

## Verification and limits

- `npm run build` includes type checking. Run `npx tsc --noEmit` for a separate check and `npm start` to serve the build. The project has no automated test script. Linting is skipped during builds.
- Check that unauthenticated requests to `/dashboard` redirect to sign-in, `/api/auth/me` returns 401 and `/api/setup-db` returns 403 without a valid development token.
- Keep this academic application isolated. MySQL stores demo passwords in plain text for Bonita login. Use synthetic data and review the [security notes](../workflows/bonita/README.md#handling-demo-data) before deployment.

---

Team project for *Desarrollo de Software en Sistemas Distribuidos* (DSSD). [Original contributors](../README.md#contributors-and-origins)
