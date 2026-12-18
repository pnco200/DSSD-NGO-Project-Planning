# NGO Collaboration API

[System overview](../README.md) · [Web application](../frontend/README.md) · [Workflow guide](../workflows/bonita/README.md)

**NestJS 11 · TypeScript · PostgreSQL · TypeORM · Passport JWT · Swagger · Docker**

This REST API tracks which NGO is responsible for each stage of a joint project. It records commitments, checks who can complete a stage and stores monitoring notes and replies.

The [web application](../frontend/README.md) stores local records in MySQL. Bonita calls this API to update shared records in PostgreSQL. **External IDs link the two databases.** A partner claims a stage using its PostgreSQL ID and marks it complete using its original MySQL ID.

[Example requests](../docs/integration.md) · [Architecture](#architecture) · [Run locally](#run-locally) · [Verification](#verification)

![Swagger UI showing stage availability, assignment, completion and monitoring endpoints](../docs/images/swagger-stages.png)

*Stage operations in the running API’s Swagger UI. The [walkthrough](../docs/integration.md#try-a-single-stage-project) follows one stage from creation to completion.*

## Architecture

```mermaid
flowchart LR
    Web[Next.js] -->|Case variables and tasks| BPM[Bonita]
    BPM -->|HTTP connectors| API[NestJS REST API]
    Client[Swagger UI or REST client] -->|HTTP| API
    API -->|TypeORM| DB[(PostgreSQL)]
    API -->|Manager notifications| Mail[Resend]
```

Bonita coordinates the workflow through HTTP connectors. The API owns the PostgreSQL records and can run independently of Bonita and the web application's MySQL database.

| Area | Implementation |
| --- | --- |
| Identity | [Authentication](src/auth), [users](src/usuarios) and [NGOs](src/ongs) use bcrypt, Passport and JWTs with organization claims. |
| Planning | [Projects](src/proyectos) can be created with their stages in one request. [Stages](src/etapas) support availability queries, assignment and completion. |
| Monitoring | [Observations](src/observaciones) link a comment and reply to a stage. The [mail service](src/common/mail) calls Resend over HTTP. |

See the [integration guide](../docs/integration.md) for ID mapping, a sample request and the order of calls.

## Run locally

Use Node.js 22 or 24, npm and PostgreSQL 15. The included Docker Compose service runs PostgreSQL only. From the monorepo root, run `cd backend`. Run all commands below in that directory.

1. Run `npm ci` and copy [`.env.example`](.env.example) to `.env`. Choose a local `DB_PASS` and a separate random `JWT_SECRET`. To generate a signing key locally, run `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` in a private terminal. Use that same signing key in the web server's private environment.
2. Run `docker compose up -d --build db` and wait for `docker compose ps` to show a healthy database. Compose initializes new volumes using the `DB_*` settings. For an existing volume, use the database's current credentials. Editing the file alone does not rotate them.
3. Set `NODE_ENV=development` for your disposable database and run `npm run start:dev`. TypeORM synchronizes the schema only in development. Other environments require an existing schema.
4. Open [Swagger UI](http://localhost:9876/api-docs) or the [OpenAPI JSON](http://localhost:9876/api-docs-json). A fresh database should return an empty array for `GET /proyectos`.

```sh
curl http://localhost:9876/proyectos
```

### Optional demo data

`npm run seed` **truncates the domain tables**, resets identities and cascades to dependent rows. Check the database target first. Set the five `DEMO_PASSWORD_*` variables to distinct test passwords. Enable `ALLOW_DB_RESET=true` only for the seed command in development and disable it immediately afterwards. The script creates two NGOs, five users, three projects and five stages.

Use `laura.fernandez` and the configured `DEMO_PASSWORD_LAURA` with `POST /auth/login`, then pass the returned `token` as a bearer token. Never paste real passwords into shared Swagger sessions.

Leave `RESEND_API_KEY` and `RESEND_FROM` empty for the planning walkthrough. Creating observations and sending test or manager emails require working Resend settings and controlled recipient addresses.

## Verification

| Command | Scope |
| --- | --- |
| `npm run build` | Compile TypeScript into `dist/`. |
| `npm run start:prod` | Start the compiled application. Set `NODE_ENV` explicitly for the target environment. |
| `npm test -- --runInBand` | Run the original controller unit test. |
| `npm run test:e2e` | Check the project list and the authentication requirement for assigned stages. Use an initialized disposable PostgreSQL database with `JWT_SECRET` configured. |

## Deployment considerations

Use an isolated environment for demonstrations. The server listens on all interfaces and some write routes are unguarded. Request logs contain the method and status code. Use separate test credentials and rotate any values used in earlier revisions. Review [integration and data handling](../docs/integration.md#operational-limits) before connecting other services.

---

Team project for *Desarrollo de Software en Sistemas Distribuidos* (DSSD). [Original contributors](../README.md#contributors-and-origins)
