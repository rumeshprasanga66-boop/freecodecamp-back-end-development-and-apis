const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../app');

describe('Timestamp Microservice — freeCodeCamp user stories', () => {
  let server;
  let base;

  before(async () => {
    server = createApp().listen(0);
    await new Promise(resolve => server.once('listening', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
  });

  after(() => server.close());

  test('valid date string returns unix in ms and UTC string', async () => {
    const res = await fetch(`${base}/api/2016-12-25`);
    assert.equal(res.ok, true);
    const data = await res.json();
    assert.equal(data.unix, 1482624000000);
    assert.equal(typeof data.unix, 'number');
    assert.equal(data.utc, 'Sun, 25 Dec 2016 00:00:00 GMT');
  });

  test('numeric unix timestamp returns matching unix and utc', async () => {
    const res = await fetch(`${base}/api/1451001600000`);
    assert.equal(res.ok, true);
    const data = await res.json();
    assert.equal(data.unix, 1451001600000);
    assert.equal(data.utc, 'Fri, 25 Dec 2015 00:00:00 GMT');
  });

  test('handles dates parsed by new Date(date_string)', async () => {
    const res = await fetch(`${base}/api/05 October 2011, GMT`);
    assert.equal(res.ok, true);
    const data = await res.json();
    assert.equal(data.unix, 1317772800000);
    assert.equal(data.utc, 'Wed, 05 Oct 2011 00:00:00 GMT');
  });

  test('invalid date returns { error: "Invalid Date" }', async () => {
    const res = await fetch(`${base}/api/this-is-not-a-date`);
    const data = await res.json();
    assert.equal(data.error.toLowerCase(), 'invalid date');
  });

  test('empty date parameter returns current unix time', async () => {
    const res = await fetch(`${base}/api`);
    assert.equal(res.ok, true);
    const data = await res.json();
    assert.ok(Math.abs(data.unix - Date.now()) < 20000);
  });

  test('empty date parameter returns current UTC time', async () => {
    const res = await fetch(`${base}/api`);
    assert.equal(res.ok, true);
    const data = await res.json();
    const serverTime = new Date(data.utc).getTime();
    assert.ok(Math.abs(serverTime - Date.now()) < 20000);
  });
});
