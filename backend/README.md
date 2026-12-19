# Backend setup

[System overview](../README.md) · [Frontend setup](../frontend/README.md) · [API walkthrough](../docs/integration.md#try-a-single-stage-project)

## Run locally

Use Node.js 22 or 24, npm and PostgreSQL 15. The API runs independently of MySQL and Bonita. Install dependencies from the repository root.

```sh
cd backend
npm ci
```

Run subsequent commands from `backend/`. Copy [`.env.example`](.env.example) to `.env`.

| Setting | Local configuration |
| --- | --- |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME` | Use a disposable database. Choose a private password for a new instance. |
| `JWT_SECRET` | Use the same private signing key as the frontend server. |
| `NODE_ENV` | Set to `development` for automatic schema synchronization. Other environments require an existing schema. |
| `PORT` | Defaults to `9876`. |

Generate a signing key in a private terminal with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.

If using [Docker Compose](docker-compose.yml), run `docker compose up -d --build db` and check `docker compose ps` until the database is healthy. Compose runs PostgreSQL only. The `DB_*` values initialize new volumes. Existing volumes retain their credentials.

Run `npm run start:dev`. Open [Swagger UI](http://localhost:9876/api-docs) or [OpenAPI JSON](http://localhost:9876/api-docs-json). On a fresh database, the following request should return `[]`.

```sh
curl http://localhost:9876/proyectos
```

### Optional demo data

> **Development only.** `npm run seed` truncates domain tables, resets identities and cascades to dependent rows.

Confirm the target database, set five distinct `DEMO_PASSWORD_*` values and enable `ALLOW_DB_RESET=true` only for the seed command. Disable it immediately afterwards. The [seed](src/seed.ts) creates two NGOs, five users, three projects and five stages.

### Email

Leave `RESEND_API_KEY` and `RESEND_FROM` empty for planning. Creating observations and testing notifications can send real mail. Configure both settings and use only recipient addresses you control for those operations.

## Verification

| Command | Scope |
| --- | --- |
| `npm run build` | Compile TypeScript into `dist/`. |
| `npm run start:prod` | Start the compiled API. Set `NODE_ENV` explicitly. |
| `npm test -- --runInBand` | Run the controller unit test. |
| `npm run test:e2e -- --runInBand` | Check project listing and authentication for assigned stages. Requires an initialized disposable PostgreSQL database and `JWT_SECRET`. |

## Deployment considerations

Keep the API private. It listens on all interfaces and some write routes lack authentication. In production, the PostgreSQL connection uses TLS with certificate verification disabled. Request logs include the method and status code. Keep credentials out of version control and rotate any exposed keys.
