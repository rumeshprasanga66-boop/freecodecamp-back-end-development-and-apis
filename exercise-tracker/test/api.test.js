const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createStore } = require('../store');
const { createApp } = require('../app');

describe('Exercise Tracker — freeCodeCamp user stories', () => {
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

  const form = (path, data) =>
    fetch(`${base}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(data),
    });

  const createUser = async () => {
    const res = await form('/api/users', { username: `fcc_test_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` });
    assert.equal(res.ok, true);
    return res.json();
  };

  test('POST /api/users creates a user with username and _id', async () => {
    const user = await createUser();
    assert.ok(user._id);
    assert.equal(typeof user.username, 'string');
    assert.ok(user.username.startsWith('fcc_test_'));
  });

  test('GET /api/users returns an array of { username, _id } objects', async () => {
    await createUser();
    const res = await fetch(`${base}/api/users`);
    assert.equal(res.ok, true);
    const users = await res.json();
    assert.ok(Array.isArray(users) && users.length > 0);
    assert.equal(typeof users[0].username, 'string');
    assert.equal(typeof users[0]._id, 'string');
  });

  test('POST /api/users/:_id/exercises returns the user with exercise fields', async () => {
    const { _id, username } = await createUser();
    const res = await form(`/api/users/${_id}/exercises`, {
      description: 'test',
      duration: 60,
      date: '1990-01-01',
    });
    assert.equal(res.ok, true);
    const body = await res.json();
    assert.equal(body._id, _id);
    assert.equal(body.username, username);
    assert.equal(body.description, 'test');
    assert.equal(body.duration, 60);
    assert.equal(typeof body.date, 'string');
    assert.equal(new Date(body.date).toDateString(), new Date('Mon Jan 01 1990').toDateString());
    assert.equal(body.date, 'Mon Jan 01 1990');
  });

  test('omitted exercise date defaults to today', async () => {
    const { _id } = await createUser();
    const res = await form(`/api/users/${_id}/exercises`, { description: 'today', duration: 30 });
    assert.equal(res.ok, true);
    const body = await res.json();
    const expected = new Date().toLocaleDateString('en-US', {
      timeZone: 'UTC', weekday: 'short', month: 'short', day: '2-digit', year: 'numeric',
    }).replaceAll(',', '');
    assert.ok([expected].includes(body.date));
  });

  test('GET /api/users/:_id/logs returns count and log array with typed fields', async () => {
    const { _id, username } = await createUser();
    const add = await form(`/api/users/${_id}/exercises`, { description: 'run', duration: 45 });
    assert.equal(add.ok, true);

    const res = await fetch(`${base}/api/users/${_id}/logs`);
    assert.equal(res.ok, true);
    const log = await res.json();
    assert.equal(log._id, _id);
    assert.equal(log.username, username);
    assert.equal(log.count, 1);
    assert.ok(Array.isArray(log.log) && log.log.length === 1);
    assert.equal(typeof log.log[0].description, 'string');
    assert.equal(log.log[0].description, 'run');
    assert.equal(typeof log.log[0].duration, 'number');
    assert.equal(log.log[0].duration, 45);
    assert.equal(typeof log.log[0].date, 'string');
  });

  test('from, to and limit filter the log before applying the limit', async () => {
    const { _id } = await createUser();
    assert.equal((await form(`/api/users/${_id}/exercises`, {
      description: 'a', duration: 10, date: '1990-01-01',
    })).ok, true);
    assert.equal((await form(`/api/users/${_id}/exercises`, {
      description: 'b', duration: 20, date: '1990-01-03',
    })).ok, true);

    const ranged = await fetch(`${base}/api/users/${_id}/logs?from=1989-12-31&to=1990-01-04`);
    assert.equal(ranged.ok, true);
    assert.equal((await ranged.json()).log.length, 2);

    const limited = await fetch(`${base}/api/users/${_id}/logs?limit=1`);
    assert.equal(limited.ok, true);
    assert.equal((await limited.json()).log.length, 1);

    const filteredLimited = await fetch(`${base}/api/users/${_id}/logs?from=1990-01-02&to=1990-01-04&limit=1`);
    assert.equal(filteredLimited.ok, true);
    const body = await filteredLimited.json();
    assert.equal(body.log.length, 1);
    assert.equal(body.log[0].description, 'b');
  });

  test('unknown user returns 404', async () => {
    const id = store.backend === 'mongodb' ? '507f1f77bcf86cd799439011' : 'missing-id';
    const res = await fetch(`${base}/api/users/${id}/logs`);
    assert.equal(res.status, 404);
  });
});
