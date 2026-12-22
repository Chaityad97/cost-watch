const express = require('express');
const app = express();

app.use(express.json({ limit: '1mb' }));
app.use((req, res, next) => { req.body = req.body || {}; next(); });

app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/costs', require('./routes/costRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ error: err.message });
});

module.exports = app;