const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createStore } = require('../store');
const { createApp, validateUrl } = require('../app');

describe('URL Shortener Microservice — freeCodeCamp user stories', () => {
  let store;
  let server;
  let base;

  before(async () => {
    store = await createStore();
    server = createApp(store).listen(0);
    await new Promise(resolve => server.once('listening', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    await new Promise(resolve => server.close(resolve));
    await store.close();
  });

  const postUrl = url =>
    fetch(`${base}/api/shorturl`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ url }),
    });

  test('POST /api/shorturl returns original_url and short_url', async () => {
    const fullUrl = `${base}/?v=${Date.now()}`;
    const res = await postUrl(fullUrl);
    assert.equal(res.ok, true);
    const { short_url, original_url } = await res.json();
    assert.ok(short_url !== null && short_url !== undefined);
    assert.equal(original_url, fullUrl);
  });

  test('GET /api/shorturl/:short_url redirects to the original URL', async () => {
    const fullUrl = `${base}/?v=${Date.now()}_redirect`;
    const post = await postUrl(fullUrl);
    const { short_url } = await post.json();

    const followed = await fetch(`${base}/api/shorturl/${short_url}`, { redirect: 'follow' });
    assert.equal(followed.url, fullUrl);

    const manual = await fetch(`${base}/api/shorturl/${short_url}`, { redirect: 'manual' });
    assert.equal(manual.status, 302);
    assert.equal(manual.headers.get('location'), fullUrl);
  });

  test('invalid URL returns { error: "invalid url" }', async () => {
    const res = await postUrl('ftp:/john-doe.invalidTLD');
    const { error } = await res.json();
    assert.ok(error);
    assert.equal(error.toLowerCase(), 'invalid url');
  });

  test('URL validation rejects non-http protocols and malformed hosts', async () => {
    assert.equal(await validateUrl('javascript:alert(1)'), false);
    assert.equal(await validateUrl('www.example.com'), false);
    assert.equal(await validateUrl('https://example.com/path?x=1'), true);
  });
});
