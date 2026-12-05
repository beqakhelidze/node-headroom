import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import Monitor, { monitor } from '../src/index.js';

function invoke(middleware, path, headers = {}, url = path) {
  return new Promise((resolve, reject) => {
    const req = { method: 'GET', path, url, headers };
    const res = {
      statusCode: 200,
      setHeader() {},
      end(chunk) {
        resolve({ body: String(chunk ?? ''), next: false });
      },
      on() {},
    };
    try {
      middleware(req, res, (error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve({ body: '', next: true });
      });
    } catch (error) {
      reject(error);
    }
  });
}

function get(url, headers) {
  return new Promise((resolve, reject) => {
    const request = http.get(url, { headers }, (response) => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', (chunk) => {
        body += chunk;
      });
      response.on('end', () => resolve(body));
    });
    request.on('error', reject);
  });
}

test('install adds /headroom on an app with use()', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'headroom-'));
  let middleware;
  const app = {
    use(handler) {
      middleware = handler;
    },
  };
  monitor({
    file: join(dir, 'incidents.jsonl'),
    intervalMs: 60_000,
  }).install(app);

  const page = await invoke(middleware, '/headroom');
  assert.equal(page.next, false);
  assert.match(page.body, /<h1>Headroom<\/h1>/);
  assert.match(page.body, /id="meters"/);
  assert.doesNotMatch(page.body, /Saved moments/);
  assert.doesNotMatch(page.body, /Recent requests/);

  const live = await invoke(middleware, '/headroom', {
    accept: 'application/json',
  });
  const report = JSON.parse(live.body);
  assert.equal(typeof report.current.coresAvailable, 'number');
  assert.ok(Array.isArray(report.routes));
  assert.ok(Array.isArray(report.incidents));
  assert.equal(report.limits.eventLoopMs, 50);
  assert.deepEqual(
    JSON.parse(await readFile(join(dir, 'headroom.json'), 'utf8')),
    report.current,
  );

  const queried = await invoke(
    middleware,
    '/headroom',
    {},
    '/headroom?format=json',
  );
  assert.equal(typeof JSON.parse(queried.body).current.coresAvailable, 'number');

  const incidents = await invoke(middleware, '/incidents');
  assert.equal(incidents.next, true);

  const passed = await invoke(middleware, '/health');
  assert.equal(passed.next, true);

  await rm(dir, { recursive: true });
});

test('install adds /headroom on a node http server', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'headroom-'));
  const server = http.createServer((req, res) => {
    res.end('app');
  });
  new Monitor({
    file: join(dir, 'incidents.jsonl'),
    intervalMs: 60_000,
  }).install(server);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const page = await get(`http://127.0.0.1:${port}/headroom`);
    const live = JSON.parse(
      await get(`http://127.0.0.1:${port}/headroom`, {
        accept: 'application/json',
      }),
    );
    const app = await get(`http://127.0.0.1:${port}/health`);
    const oldRoute = await get(`http://127.0.0.1:${port}/incidents`);
    assert.match(page, /<h1>Headroom<\/h1>/);
    assert.equal(typeof live.current.coresAvailable, 'number');
    assert.ok(Array.isArray(live.incidents));
    assert.equal(app, 'app');
    assert.equal(oldRoute, 'app');
  } finally {
    server.close();
    await rm(dir, { recursive: true });
  }
});
