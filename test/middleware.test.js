import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import Monitor, { monitor } from '../src/index.js';

function invoke(middleware, path) {
  return new Promise((resolve, reject) => {
    const req = { method: 'GET', path, url: path };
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

function get(url) {
  return new Promise((resolve, reject) => {
    const request = http.get(url, (response) => {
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

  const live = await invoke(middleware, '/headroom');
  const sample = JSON.parse(live.body);
  assert.equal(live.next, false);
  assert.equal(typeof sample.coresAvailable, 'number');

  const saved = await invoke(middleware, '/incidents');
  assert.ok(Array.isArray(JSON.parse(saved.body)));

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
    const live = JSON.parse(await get(`http://127.0.0.1:${port}/headroom`));
    const app = await get(`http://127.0.0.1:${port}/health`);
    assert.equal(typeof live.coresAvailable, 'number');
    assert.equal(app, 'app');
  } finally {
    server.close();
    await rm(dir, { recursive: true });
  }
});
