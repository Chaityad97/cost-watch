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
