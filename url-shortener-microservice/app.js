const express = require('express');
const cors = require('cors');
const dns = require('node:dns');
const path = require('node:path');

const DOMAIN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;

async function validateUrl(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return false;
  let parsed;
  try {
    parsed = new URL(raw.trim());
  } catch {
    return false;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
  const host = parsed.hostname;
  const isLocal = host === 'localhost' || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host);
  if (!DOMAIN.test(host) && !isLocal) return false;
  if (process.env.VERIFY_DNS === 'true') {
    try {
      await new Promise((resolve, reject) =>
        dns.lookup(host, err => (err ? reject(err) : resolve()))
      );
    } catch {
      return false;
    }
  }
  return true;
}

function createApp(store) {
  const app = express();
  app.use(cors());
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());

  app.use(express.static(path.join(__dirname, 'public')));

  app.post('/api/shorturl', async (req, res, next) => {
    try {
      const input = req.body && (req.body.url ?? (req.body.form && req.body.form.url));
      if (!(await validateUrl(input))) {
        return res.status(400).json({ error: 'invalid url' });
      }
      const saved = await store.createShortUrl(String(input).trim());
      return res.json(saved);
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/shorturl/:short_url', async (req, res, next) => {
    try {
      const key = Number(req.params.short_url);
      if (!Number.isInteger(key) || key < 1) {
        return res.status(400).json({ error: 'invalid url' });
      }
      const original = await store.findOriginalUrl(key);
      if (!original) return res.status(404).json({ error: 'invalid url' });
      return res.redirect(302, original);
    } catch (err) {
      return next(err);
    }
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  });

  return app;
}

module.exports = { createApp, validateUrl };
