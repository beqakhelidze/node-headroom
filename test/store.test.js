import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createStore } from '../src/store.js';

test('keeps incidents inside the retention window', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'headroom-'));
  const file = join(dir, 'incidents.jsonl');
  const store = createStore(file, 10);
  const fresh = new Date().toISOString();
  const stale = new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString();

  await store.append({ at: stale, reasons: ['cores'] });
  await store.append({ at: fresh, reasons: ['requests'] });
  assert.equal((await store.list()).length, 1);

  await store.prune();
  assert.deepEqual(
    (await store.list()).map((incident) => incident.reasons),
    [['requests']],
  );
  await rm(dir, { recursive: true });
});

test('replaces the current snapshot on each save', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'headroom-'));
  const store = createStore(join(dir, 'incidents.jsonl'), 10);
  await store.saveCurrent({ at: '2026-12-05T13:50:34.028Z', reasons: [] });
  await store.saveCurrent({ at: '2026-12-05T13:50:35.028Z', reasons: ['cores'] });

  const current = JSON.parse(await readFile(join(dir, 'headroom.json'), 'utf8'));
  assert.deepEqual(current, {
    at: '2026-12-05T13:50:35.028Z',
    reasons: ['cores'],
  });
  await rm(dir, { recursive: true });
});
