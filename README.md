# freeCodeCamp: Back End Development and APIs

The five required certification projects for freeCodeCamp's **Back End Development and APIs** curriculum, implemented from scratch with Node.js, Express, MongoDB/Mongoose, and Multer — each with an automated test suite that mirrors all official user stories.

> **Scope note:** This repository contains the five certification *projects* and their tests. The interactive lessons, challenges, and final certification exam on [freecodecamp.org](https://www.freecodecamp.org/learn/back-end-development-and-apis/) must be completed in your own freeCodeCamp account to receive the official certificate. This repo is the project code, not a claimed credential.

## Projects

| # | Project | Main concepts | Status |
|---|---|---|---|
| 01 | [Timestamp Microservice](./timestamp-microservice) | Express routing, `Date`, JSON APIs | Complete · tests passing |
| 02 | [Request Header Parser Microservice](./request-header-parser-microservice) | Request headers, proxy IP resolution | Complete · tests passing |
| 03 | [URL Shortener Microservice](./url-shortener-microservice) | URL validation, Mongoose/MongoDB, redirects | Complete · tests passing |
| 04 | [Exercise Tracker](./exercise-tracker) | Mongoose schemas, CRUD, date filtering | Complete · tests passing |
| 05 | [File Metadata Microservice](./file-metadata-microservice) | Multipart uploads, Multer | Complete · tests passing |

## Curriculum topics covered

- Managing packages with npm, `package.json`, scripts
- Node.js core modules (`http`, `dns`, `crypto`, `path`)
- Express middleware, routing, body parsing, static files, error handling
- MongoDB and Mongoose schemas, models, queries, and atomic counters
- Multipart file uploads with Multer
- REST API design, input validation, and `node:test` integration testing

## Quick start

Requires Node.js 20+.

```bash
# Install dependencies for all five projects
npm run install:all

# Run all five official user-story test suites
npm test
```

Run an individual microservice:

```bash
cd timestamp-microservice
npm install
npm start
# http://localhost:3000
```

Every service reads `PORT` (default `3000`).

### MongoDB / Mongoose

`url-shortener-microservice` and `exercise-tracker` use MongoDB via Mongoose when `MONGO_URI` is set, matching the freeCodeCamp boilerplate setup:

```bash
MONGO_URI=mongodb://127.0.0.1:27017/fcc-back-end npm start
```

Without `MONGO_URI`, they fall back to an in-memory store with the same async interface so the projects run and can be tested with zero external infrastructure. Set `VERIFY_DNS=true` on the URL shortener to additionally verify hostnames with `dns.lookup`.

## Verification

`npm test` starts each Express app on an ephemeral port and runs HTTP assertions derived directly from the official freeCodeCamp hint suite (all 36 official hints across the five projects, including every functional user story).

## Author

Rumesh Prasanga — [GitHub](https://github.com/rumeshprasanga66-boop) · [Portfolio](https://rumeshprasanga66-boop.github.io/portfolio/)
