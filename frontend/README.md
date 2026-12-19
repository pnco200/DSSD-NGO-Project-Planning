# Frontend setup

[System overview](../README.md) · [API setup](../backend/README.md) · [Bonita configuration](../workflows/bonita/README.md#prepare-a-local-environment)

## Run locally

Use Node.js 22 or 24 and npm. Start the development server from the repository root.

```sh
cd frontend
npm ci
npm run dev -- --hostname 127.0.0.1
```

Open [the sign-in page](http://127.0.0.1:3000). The page loads without external services. Run the remaining commands from `frontend/`.

### Enable local sign-in

Copy [`.env.example`](.env.example) to `.env.local`. Set `JWT_SECRET` to the [API signing key](../backend/README.md#run-locally). Configure `DB_HOST`, `DB_USER`, `DB_PASSWORD` and `DB_DATABASE` for a dedicated MySQL 8 database on port 3306.

For Docker, set `MYSQL_PASSWORD` in your shell to match `DB_PASSWORD`. This command uses the template’s database and user names and generates a separate root password.

```sh
docker run --name ong-mysql-db -e MYSQL_RANDOM_ROOT_PASSWORD=yes -e MYSQL_DATABASE=ong_db -e MYSQL_USER=ong_user -e MYSQL_PASSWORD -p 127.0.0.1:3306:3306 -d mysql:8.0
```

> **Development only.** The [setup route](app/api/setup-db/route.ts) creates tables, **truncates existing data** and inserts sample rows. Use synthetic credentials. The application stores passwords in plain text in MySQL and reuses them to sign in to Bonita. Keep the development server private.

1. Confirm the target database. Set five distinct `DEMO_PASSWORD_*` values and a separate random `DB_SETUP_TOKEN` in `.env.local`. Restart the development server.
2. From a second terminal in `frontend/`, call `GET /api/setup-db` once. This command sends the token in a header without exposing it in the URL or command history.

   ```sh
   node --env-file=.env.local -e "fetch('http://127.0.0.1:3000/api/setup-db',{headers:{'X-Setup-Token':process.env.DB_SETUP_TOKEN}}).then(r=>console.log(r.status))"
   ```

3. After a successful response, clear `DB_SETUP_TOKEN` and restart. Sign in as `laura.fernandez` using `DEMO_PASSWORD_LAURA`. The dashboard shows manager actions when `es_gerente` is true.

Follow the [Bonita setup guide](../workflows/bonita/README.md#prepare-a-local-environment) before creating a project.

## Verification and limits

| Command | Purpose |
| --- | --- |
| `npm run build` | Build with type checking. Linting is skipped. |
| `npx tsc --noEmit` | Check types separately. |
| `npm start` | Serve the compiled build. |

The frontend has no automated test script. For a manual check, sign out and confirm that `/dashboard` redirects to sign-in and `/api/auth/me` returns 401. Without a valid development token, `/api/setup-db` returns 403.
