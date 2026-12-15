// Test dùng test runner có sẵn của Node (node --test), không cần cài Jest
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

let server;
let baseUrl;

before(() => {
  server = createApp().listen(0); // cổng 0 = để hệ điều hành chọn cổng trống
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test('GET /api/health trả về status ok', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
});

test('GET /api/todos trả về một mảng', async () => {
  const res = await fetch(`${baseUrl}/api/todos`);
  const body = await res.json();
  assert.ok(Array.isArray(body));
});

test('POST /api/todos tạo todo mới', async () => {
  const res = await fetch(`${baseUrl}/api/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Viết test' }),
  });
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.equal(body.title, 'Viết test');
  assert.equal(body.done, false);
});

test('POST /api/todos với title rỗng trả về 400', async () => {
  const res = await fetch(`${baseUrl}/api/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '   ' }),
  });
  assert.equal(res.status, 400);
});
