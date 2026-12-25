const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../app');

describe('Request Header Parser Microservice — freeCodeCamp user stories', () => {
  let server;
  let base;

  before(async () => {
    server = createApp().listen(0);
    await new Promise(resolve => server.once('listening', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
  });

  after(() => server.close());

  test('returns ipaddress, language and software', async () => {
    const res = await fetch(`${base}/api/whoami`, {
      headers: {
        'Accept-Language': 'en-US,en;q=0.9',
        'User-Agent': 'fcc-test-agent/1.0',
      },
    });
    assert.equal(res.ok, true);
    const data = await res.json();
    assert.ok(data.ipaddress && data.ipaddress.length > 0);
    assert.equal(data.language, 'en-US,en;q=0.9');
    assert.equal(data.software, 'fcc-test-agent/1.0');
  });

  test('resolves forwarded client IP', async () => {
    const res = await fetch(`${base}/api/whoami`, {
      headers: { 'X-Forwarded-For': '203.0.113.42, 10.0.0.1' },
    });
    const data = await res.json();
    assert.equal(data.ipaddress, '203.0.113.42');
  });
});
