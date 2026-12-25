const express = require('express');
const cors = require('cors');

function parseDate(input) {
  if (input === undefined || input === '') return new Date();
  // A bare numeric string is interpreted as Unix milliseconds.
  if (/^\d+$/.test(input)) return new Date(Number(input));
  return new Date(input);
}

function createApp() {
  const app = express();
  app.use(cors());

  app.get('/', (_req, res) => {
    res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Timestamp Microservice</title></head>
<body>
  <h1>Timestamp Microservice</h1>
  <p>Try <code>/api/2016-12-25</code>, <code>/api/1451001600000</code>, or <code>/api</code> for the current time.</p>
</body>
</html>`);
  });

  app.get('/api/:date?', (req, res) => {
    const date = parseDate(req.params.date);
    if (Number.isNaN(date.getTime())) {
      return res.json({ error: 'Invalid Date' });
    }
    return res.json({ unix: date.getTime(), utc: date.toUTCString() });
  });

  return app;
}

module.exports = { createApp, parseDate };
