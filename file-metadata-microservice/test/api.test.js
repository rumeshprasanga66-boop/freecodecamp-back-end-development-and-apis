const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../app');

describe('File Metadata Microservice — freeCodeCamp user stories', () => {
  let server;
  let base;

  before(async () => {
    server = createApp().listen(0);
    await new Promise(resolve => server.once('listening', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
  });

  after(() => server.close());

  test('homepage has a file input named upfile', async () => {
    const html = await fetch(base).then(r => r.text());
    assert.match(html, /<input[^>]*type="file"/);
    assert.match(html, /<input[^>]*name="upfile"/);
  });

  test('POST /api/fileanalyse returns name, type and size in bytes', async () => {
    const boundary = 'fccBoundary1234567890';
    const head =
      `--${boundary}\r\n` +
      'Content-Disposition: form-data; name="upfile"; filename="icon"\r\n' +
      'Content-Type: image/png\r\n\r\n';
    const body = new Blob([head, new Uint8Array(70), `\r\n--${boundary}--\r\n`]);
    const res = await fetch(`${base}/api/fileanalyse`, {
      method: 'POST',
      headers: { 'Content-Type': `multipart/form-data; boundary=${boundary}` },
      body,
    });
    assert.equal(res.ok, true);
    const parsed = await res.json();
    assert.ok('size' in parsed);
    assert.equal(parsed.size, 70);
    assert.equal(parsed.name, 'icon');
    assert.equal(parsed.type, 'image/png');
  });

  test('missing file returns 400', async () => {
    const res = await fetch(`${base}/api/fileanalyse`, { method: 'POST' });
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.ok(data.error);
  });
});
