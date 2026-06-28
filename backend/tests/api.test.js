const http = require('http');

let server;
let token = '';
let taskId = null;

function req(method, path, body, tok) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const opts = {
      hostname: 'localhost', port: 5001, path: '/api' + path, method,
      headers: {
        'Content-Type': 'application/json',
        ...(tok ? { 'Authorization': 'Bearer ' + tok } : {}),
        ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {})
      }
    };
    const r = http.request(opts, res => {
      let b = '';
      res.on('data', c => b += c);
      res.on('end', () => { try { resolve({ status: res.statusCode, body: JSON.parse(b) }); } catch (e) { reject(new Error('JSON: ' + b)); } });
    });
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}

beforeAll((done) => {
  process.env.PORT = '5001';
  // Fresh DB for tests
  const fs = require('fs');
  const path = require('path');
  const dbPath = path.join(__dirname, '..', 'database.sqlite');
  if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);

  const { server: s } = require('../server');
  server = s;
  server.on('listening', done);
});

afterAll((done) => {
  server.close(done);
});

describe('Auth API', () => {
  test('POST /auth/register - registers a new user', async () => {
    const r = await req('POST', '/auth/register', { name: 'Test User', email: 'test@example.com', password: 'password123' });
    expect(r.status).toBe(201);
    expect(r.body.success).toBe(true);
    expect(r.body.token).toBeDefined();
    token = r.body.token;
  });

  test('POST /auth/register - fails with missing fields', async () => {
    const r = await req('POST', '/auth/register', { email: 'x@x.com' });
    expect(r.status).toBe(400);
    expect(r.body.success).toBe(false);
  });

  test('POST /auth/register - fails with duplicate email', async () => {
    const r = await req('POST', '/auth/register', { name: 'Dup', email: 'test@example.com', password: 'pass123' });
    expect(r.status).toBe(409);
  });

  test('POST /auth/login - logs in successfully', async () => {
    const r = await req('POST', '/auth/login', { email: 'test@example.com', password: 'password123' });
    expect(r.status).toBe(200);
    expect(r.body.success).toBe(true);
    expect(r.body.token).toBeDefined();
  });

  test('POST /auth/login - fails with wrong password', async () => {
    const r = await req('POST', '/auth/login', { email: 'test@example.com', password: 'wrong' });
    expect(r.status).toBe(401);
  });
});

describe('Tasks API', () => {
  test('GET /tasks - requires authentication', async () => {
    const r = await req('GET', '/tasks');
    expect(r.status).toBe(401);
  });

  test('POST /tasks - creates a task', async () => {
    const r = await req('POST', '/tasks', {
      title: 'Test Task',
      description: 'This is a long enough description to pass the 20 char minimum validation',
      status: 'Pending'
    }, token);
    expect(r.status).toBe(201);
    expect(r.body.success).toBe(true);
    expect(r.body.task).not.toBeNull();
    expect(r.body.task.title).toBe('Test Task');
    taskId = r.body.task.id;
  });

  test('POST /tasks - fails with short description', async () => {
    const r = await req('POST', '/tasks', { title: 'T', description: 'Too short', status: 'Pending' }, token);
    expect(r.status).toBe(400);
  });

  test('POST /tasks - fails with empty title', async () => {
    const r = await req('POST', '/tasks', { title: '', description: 'Long enough description here to pass validation minimum', status: 'Pending' }, token);
    expect(r.status).toBe(400);
  });

  test('GET /tasks - returns task list with pagination', async () => {
    const r = await req('GET', '/tasks', null, token);
    expect(r.status).toBe(200);
    expect(Array.isArray(r.body.tasks)).toBe(true);
    expect(r.body.pagination).toBeDefined();
    expect(r.body.tasks.length).toBeGreaterThan(0);
  });

  test('GET /tasks - filters by status', async () => {
    const r = await req('GET', '/tasks?status=Pending', null, token);
    expect(r.status).toBe(200);
    r.body.tasks.forEach(t => expect(t.status).toBe('Pending'));
  });

  test('GET /tasks - searches by keyword', async () => {
    const r = await req('GET', '/tasks?search=Test', null, token);
    expect(r.status).toBe(200);
    expect(r.body.tasks.length).toBeGreaterThan(0);
  });

  test('PUT /tasks/:id - updates task status', async () => {
    const r = await req('PUT', '/tasks/' + taskId, { status: 'Completed' }, token);
    expect(r.status).toBe(200);
    expect(r.body.task.status).toBe('Completed');
  });

  test('PUT /tasks/:id - returns 404 for unknown task', async () => {
    const r = await req('PUT', '/tasks/99999', { status: 'Completed' }, token);
    expect(r.status).toBe(404);
  });

  test('GET /tasks/stats/summary - returns statistics', async () => {
    const r = await req('GET', '/tasks/stats/summary', null, token);
    expect(r.status).toBe(200);
    expect(r.body.stats).toBeDefined();
    expect(typeof r.body.stats.total).toBe('number');
    expect(typeof r.body.stats.completed).toBe('number');
  });

  test('DELETE /tasks/:id - deletes the task', async () => {
    const r = await req('DELETE', '/tasks/' + taskId, null, token);
    expect(r.status).toBe(200);
    expect(r.body.success).toBe(true);
  });

  test('DELETE /tasks/:id - returns 404 after deletion', async () => {
    const r = await req('DELETE', '/tasks/' + taskId, null, token);
    expect(r.status).toBe(404);
  });
});
