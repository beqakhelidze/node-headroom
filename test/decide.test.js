import assert from 'node:assert/strict';
import test from 'node:test';
import { dueReasons, reasonsFor } from '../src/decide.js';

const quiet = {
  coresAvailable: 10,
  coresMachine: 2,
  coresProcess: 0.2,
  memoryUsedMb: 200,
  memoryLimitMb: 32_000,
  eventLoopMs: 2,
  requestsPerSecond: 4,
};

test('records cores when the machine load reaches the core count', () => {
  assert.deepEqual(reasonsFor({ ...quiet, coresMachine: 10 }), ['cores']);
});

test('records requests only at the configured rate', () => {
  assert.deepEqual(
    reasonsFor({ ...quiet, requestsPerSecond: 1000 }),
    ['requests'],
  );
  assert.deepEqual(
    reasonsFor({ ...quiet, requestsPerSecond: 1000 }, { requestsPerSecond: null }),
    [],
  );
});

test('records memory and event loop from their limits', () => {
  assert.deepEqual(
    reasonsFor({
      ...quiet,
      memoryUsedMb: 900,
      memoryLimitMb: 1000,
      eventLoopMs: 50,
    }),
    ['event_loop', 'memory'],
  );
});

test('cooldown suppresses a reason that was just recorded', () => {
  const now = Date.now();
  const last = new Map([['cores', now - 1_000]]);
  assert.deepEqual(dueReasons(['cores', 'memory'], last, now, 60_000), [
    'memory',
  ]);
});
