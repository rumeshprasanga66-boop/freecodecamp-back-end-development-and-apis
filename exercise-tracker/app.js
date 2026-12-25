const express = require('express');
const cors = require('cors');
const path = require('node:path');

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDate(date) {
  const d = new Date(date);
  return `${DAYS[d.getUTCDay()]} ${MONTHS[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2, '0')} ${d.getUTCFullYear()}`;
}

function parseIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return null;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function createApp(store) {
  const app = express();
  app.use(cors());
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  app.post('/api/users', async (req, res, next) => {
    try {
      const username = req.body && req.body.username;
      if (typeof username !== 'string' || !username.trim()) {
        return res.status(400).json({ error: 'username is required' });
      }
      const user = await store.createUser(username.trim());
      return res.json(user);
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/users', async (_req, res, next) => {
    try {
      return res.json(await store.listUsers());
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/users/:_id/exercises', async (req, res, next) => {
    try {
      const user = await store.findUser(req.params._id);
      if (!user) return res.status(404).json({ error: 'user not found' });

      const { description, duration, date } = req.body || {};
      const parsedDuration = Number(duration);
      if (typeof description !== 'string' || !description.trim() ||
          !Number.isFinite(parsedDuration) || parsedDuration <= 0) {
        return res.status(400).json({ error: 'description and positive duration are required' });
      }

      const parsedDate = date ? parseIsoDate(date) : null;
      const exerciseDate = parsedDate || new Date();
      const updated = await store.addExercise(user._id, {
        description: description.trim(),
        duration: parsedDuration,
        date: exerciseDate,
      });

      const last = updated.exercises[updated.exercises.length - 1];
      return res.json({
        _id: updated._id,
        username: updated.username,
        description: last.description,
        duration: last.duration,
        date: formatDate(last.date),
      });
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/users/:_id/logs', async (req, res, next) => {
    try {
      const user = await store.findUser(req.params._id);
      if (!user) return res.status(404).json({ error: 'user not found' });

      const { from, to, limit } = req.query;
      const fromDate = from ? parseIsoDate(from) : null;
      const toDate = to ? parseIsoDate(to) : null;
      if (from && !fromDate) return res.status(400).json({ error: 'invalid from date' });
      if (to && !toDate) return res.status(400).json({ error: 'invalid to date' });

      let exercises = user.exercises.slice();
      if (fromDate) {
        exercises = exercises.filter(e => new Date(e.date).getTime() >= fromDate.getTime());
      }
      if (toDate) {
        const end = new Date(toDate.getTime() + 24 * 60 * 60 * 1000 - 1);
        exercises = exercises.filter(e => new Date(e.date).getTime() <= end.getTime());
      }
      if (limit !== undefined) {
        const limitNumber = Number(limit);
        if (!Number.isInteger(limitNumber) || limitNumber < 0) {
          return res.status(400).json({ error: 'invalid limit' });
        }
        exercises = exercises.slice(0, limitNumber);
      }

      return res.json({
        _id: user._id,
        username: user.username,
        count: exercises.length,
        log: exercises.map(e => ({
          description: e.description,
          duration: e.duration,
          date: formatDate(e.date),
        })),
      });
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

module.exports = { createApp, formatDate, parseIsoDate };
