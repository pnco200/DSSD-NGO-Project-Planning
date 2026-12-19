# API integration and identifiers

[Architecture](../README.md#architecture) · [API setup](../backend/README.md) · [Bonita setup](../workflows/bonita/README.md)

Projects, stages and observations use `id` for the PostgreSQL primary key and `id_externa` for the corresponding MySQL ID. Bonita stores the PostgreSQL project ID in `id_cloud` and the MySQL project ID in `id_proyecto_local`.

## Try a single-stage project

This example writes only to PostgreSQL. Use a separate [seeded database](../backend/README.md#optional-demo-data) to avoid collisions with a live workflow.

In [Swagger UI](http://localhost:9876/api-docs), call `POST /auth/login` with `laura.fernandez` as `username` and the backend’s `DEMO_PASSWORD_LAURA` value as `password`. Enter the returned `token` in **Authorize**. Use this test account for both assignment and completion.

Send the following body to `POST /proyectos/all`. The token identifies the lead NGO.

```json
{
  "id_proyecto": 101,
  "nombre": "School supplies",
  "descripcion": "Prepare school kits",
  "fecha_inicio": "2026-03-01",
  "fecha_fin": "2026-03-31",
  "etapas": [
    { "id_etapa": 501, "nombre": "Packing", "descripcion": "Pack the kits" }
  ]
}
```

| Step | Request | ID and expected result |
| --- | --- | --- |
| Find available stages | `GET /etapas/{projectId}/disponibles` | Use the project `id` returned by `POST /proyectos/all`. The stage has its own `id` and an `id_externa` of `"501"`. |
| Claim the stage | `PATCH /etapas/{stageId}/comprometer` | Use the stage's PostgreSQL `id` and body `{"ong_id":1}` for the first seeded NGO. Reassigning an existing commitment to another NGO returns a conflict. |
| Update the project | `POST /proyectos/{projectId}/complete` | Bonita calls this with the PostgreSQL ID after assignment. The endpoint sets `en_ejecucion` to `true` before execution starts. |
| Complete the stage | `PATCH /etapas/501/complete` | Use the external ID. The caller must belong to the executing NGO. The response has `is_completed: true`. |

## Monitoring

| Request | ID in the URL | Effect |
| --- | --- | --- |
| `POST /observaciones/{stageId}` | External stage ID | Saves a note with `titulo`, `comentario` and `id_externa`, then attempts to email the executing NGO's manager. |
| `PATCH /observaciones/{noteId}/responder` | External observation ID | Records `respuesta` for an unanswered note belonging to the caller's NGO. |
| `POST /observaciones/{stageId}/notificar-gerente` | PostgreSQL stage ID | Requests a manager notification directly. |

## Operational limits

- **Identity.** The web server issues a two-hour JWT. API login issues a one-hour JWT with different claims. The [observation service](../backend/src/observaciones/observacion.service.ts) reads `user.sub` while the [JWT strategy](../backend/src/auth/jwt.strategy.ts) returns `userId`. This mismatch can affect which user is recorded as the author of an observation.
- **Partial writes.** The API saves projects and stages separately. It also saves observations before sending email. If a request fails, check which records exist before retrying. For workflow calls, follow the [Bonita recovery steps](../workflows/bonita/README.md#monitoring-and-recovery).
- **Deployment.** Review the [API exposure and TLS settings](../backend/README.md#deployment-considerations) before connecting other services.
