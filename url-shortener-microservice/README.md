# 3. URL Shortener Microservice

freeCodeCamp — Back End Development and APIs, project 3 of 5.

## Run

```bash
npm install
npm start
```

Set `MONGO_URI` to persist URLs in MongoDB via Mongoose. Without it, the service uses an equivalent in-memory store so it runs anywhere. Set `VERIFY_DNS=true` to additionally require DNS resolution of submitted hostnames.

## API

- `POST /api/shorturl` with `application/x-www-form-urlencoded` body `url=https://freeCodeCamp.org`

  ```json
  { "original_url": "https://freeCodeCamp.org", "short_url": 1 }
  ```

  Invalid URLs return `{ "error": "invalid url" }`.

- `GET /api/shorturl/1` redirects (302) to the original URL.

## Tests

```bash
npm test
```
