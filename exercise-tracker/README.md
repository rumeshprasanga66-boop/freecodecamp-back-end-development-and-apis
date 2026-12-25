# 4. Exercise Tracker

freeCodeCamp — Back End Development and APIs, project 4 of 5.

## Run

```bash
npm install
npm start
```

Set `MONGO_URI` to persist users and exercises in MongoDB via Mongoose. Without it, the service uses an equivalent in-memory store so it runs anywhere.

## API

| Method & path | Body / query | Purpose |
|---|---|---|
| `POST /api/users` | `username` | Create a user; returns `{ _id, username }` |
| `GET /api/users` | — | List all users |
| `POST /api/users/:_id/exercises` | `description`, `duration`, optional `date` (`yyyy-mm-dd`) | Add an exercise; returns the user with the exercise fields |
| `GET /api/users/:_id/logs` | optional `from`, `to` (`yyyy-mm-dd`), `limit` | Returns `{ _id, username, count, log }` |

Dates in responses use `Date#toDateString` style in UTC (`Mon Jan 01 1990`).

## Tests

```bash
npm test
```
