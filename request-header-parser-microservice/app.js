const express = require('express');
const cors = require('cors');

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    const first = String(forwarded).split(',')[0].trim();
    if (first) return first.replace(/^::ffff:/, '');
  }
  const raw = req.ip || req.socket.remoteAddress || '';
  return raw.replace(/^::ffff:/, '');
}

function createApp() {
  const app = express();
  app.set('trust proxy', true);
  app.use(cors());

  app.get('/', (_req, res) => {
    res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Request Header Parser Microservice</title></head>
<body>
  <h1>Request Header Parser Microservice</h1>
  <p>Visit <code>/api/whoami</code> to inspect your IP address, language, and software.</p>
</body>
</html>`);
  });

  app.get('/api/whoami', (req, res) => {
    res.json({
      ipaddress: clientIp(req),
      language: req.headers['accept-language'] || '',
      software: req.headers['user-agent'] || '',
    });
  });

  return app;
}

module.exports = { createApp, clientIp };
