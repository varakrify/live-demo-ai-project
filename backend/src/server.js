'use strict';
const path = require('path');
const express = require('express');
const { openDb } = require('./db');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.resolve(__dirname, '..', '..', 'public'); // repo-root/public

function createApp(db) {
  const app = express();
  app.use(express.json({ limit: '10kb' }));

  app.use('/api', require('./routes/event')(db));
  app.use('/api', require('./routes/registrations')(db));
  app.use('/api', (req, res) =>
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found.' } })
  );

  app.use(express.static(PUBLIC_DIR));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err && (err.type === 'entity.parse.failed' || err instanceof SyntaxError)) {
      return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON.' } });
    }
    console.error(err);
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Something went wrong. Please try again.' } });
  });
  return app;
}

module.exports = { createApp };

if (require.main === module) {
  const db = openDb();
  createApp(db).listen(PORT, () => console.log('EventPass backend on http://localhost:' + PORT));
}
