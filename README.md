# CostWatch

## Backend

The Express API is in `server/`. Install its dependencies with `npm install`
from that directory, then run the tests with `npm test`.

### Local development database

`server/dev-db.js` starts a temporary MongoDB instance on port 27017 using
`mongodb-memory-server`. It is only for local development; all database data is
lost when the process stops. Keep it running in one terminal:

```powershell
cd server
node dev-db.js
```

In a second terminal, start the API:

```powershell
cd server
node server.js
```

For a real deployment, set `MONGO_URI` to the connection string for MongoDB
Atlas or an installed MongoDB instance. Do not use the temporary development
database for production data.

## Dashboard

The React dashboard is in `client/`. In another terminal, run:

```powershell
cd client
npm install
npm run dev
```

Open the localhost URL printed by Vite. Its `/api` requests are proxied to the
API on port 3000.

### Demo data

Add these services in the dashboard, then upload `client/demo-costs.csv`:

| Name | Team | Monthly budget |
| --- | --- | ---: |
| EC2 | Platform | 18000 |
| S3 | *(leave empty)* | 5000 |
| Logs | DevOps | 3000 |

For December 2026, EC2 is flagged for a spike and over-budget spend, S3 for
missing an owner, and Logs has no flags.
