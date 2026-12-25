# 5. File Metadata Microservice

freeCodeCamp — Back End Development and APIs, project 5 of 5.

## Run

```bash
npm install
npm start
```

Open `http://localhost:3000` and upload a file using the form (`name="upfile"`).

## API

`POST /api/fileanalyse` with `multipart/form-data` field `upfile` returns:

```json
{ "name": "icon", "type": "image/png", "size": 70 }
```

## Tests

```bash
npm test
```
