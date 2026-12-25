# 1. Timestamp Microservice

freeCodeCamp — Back End Development and APIs, project 1 of 5.

## Run

```bash
npm install
npm start
```

## API

| Request | Response |
|---|---|
| `GET /api/2016-12-25` | `{"unix":1482624000000,"utc":"Sun, 25 Dec 2016 00:00:00 GMT"}` |
| `GET /api/1451001600000` | `{"unix":1451001600000,"utc":"Fri, 25 Dec 2015 00:00:00 GMT"}` |
| `GET /api/05 October 2011, GMT` | `{"unix":1317772800000,"utc":"Wed, 05 Oct 2011 00:00:00 GMT"}` |
| `GET /api` | Current time in `unix` and `utc` |
| `GET /api/not-a-date` | `{"error":"Invalid Date"}` |

## Tests

```bash
npm test
```

Covers every official freeCodeCamp user story for this project.
