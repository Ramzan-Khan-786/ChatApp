import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'http';
import app from '../src/app.js';

const server = http.createServer(app);
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('health endpoint is shallow and public', async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).data.service, 'chatapp-backend');
});

test('unknown routes use the stable error envelope', async () => {
  const response = await fetch(`${baseUrl}/does-not-exist`);
  const body = await response.json();
  assert.equal(response.status, 404);
  assert.equal(body.success, false);
  assert.equal(body.code, 'ROUTE_NOT_FOUND');
});

test('registration validation rejects incomplete input before service access', async () => {
  const response = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'bad' }),
  });
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.success, false);
});

test('private message routes require authentication', async () => {
  const response = await fetch(`${baseUrl}/api/v1/message/507f1f77bcf86cd799439011`);
  assert.equal(response.status, 401);
});

test('group routes are mounted under the versioned API and require authentication', async () => {
  const response = await fetch(`${baseUrl}/api/v1/group`);
  assert.equal(response.status, 401);
});
