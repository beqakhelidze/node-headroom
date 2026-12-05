import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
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
