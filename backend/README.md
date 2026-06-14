# SecPatchOps Backend

Backend Node.js, Express et MongoDB Atlas pour le frontend SecPatchOps.

## Installation

```bash
cd backend
npm install
copy .env.example .env
```

Dans `.env`, remplace `MONGODB_URI` par l'URL Atlas complete:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/secpatchops?retryWrites=true&w=majority&appName=SecPatchOps
```

Dans MongoDB Atlas, autorise aussi ton IP dans `Network Access`, puis cree un utilisateur dans `Database Access`.

## Commandes

```bash
npm run seed
npm run dev
```

API locale:

```text
http://localhost:5000
```

Healthcheck:

```text
GET /health
```

Login seed:

```text
admin / Admin12345!
```

## Endpoints principaux

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET|POST /api/machines`
- `GET|POST /api/patches`
- `GET|POST /api/executions`
- `GET|POST /api/approvals`
- `PATCH /api/approvals/:id/decision`
- `GET|POST /api/blacklists`
- `GET|POST /api/users`
- `GET|POST /api/audit-logs`
- `GET|POST /api/notifications`
- `GET|POST /api/settings`
- `GET|PATCH /api/ad`
- `POST /api/ad/sync`
- `GET /api/dashboard`
- `GET /api/reports/compliance`
- `GET /api/reports/patches`
- `GET /api/reports/executions`

Les listes supportent `page`, `limit`, `sort`, `search` et des filtres simples par champ.
