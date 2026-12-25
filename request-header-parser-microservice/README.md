# 2. Request Header Parser Microservice

freeCodeCamp — Back End Development and APIs, project 2 of 5.

## Run

```bash
npm install
npm start
```

## API

`GET /api/whoami` returns:

```json
{
  "ipaddress": "127.0.0.1",
  "language": "en-US,en;q=0.9",
  "software": "Mozilla/5.0 ..."
}
```

`ipaddress` respects `X-Forwarded-For` (trusted proxy) and strips IPv4-mapped IPv6 prefixes.

## Tests

```bash
npm test
```
