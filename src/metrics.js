import os from 'node:os';
import { monitorEventLoopDelay } from 'node:perf_hooks';

const NS_PER_MS = 1e6;

export function availableCores() {
  if (typeof os.availableParallelism === 'function') {
    return os.availableParallelism();
  }
  return os.cpus().length;
}

export function createSampler() {
  const loop = monitorEventLoopDelay({ resolution: 20 });
  loop.enable();
  let previousCpu = process.cpuUsage();
  let previousAt = Date.now();
  let requests = 0;

  return {
    recordRequest() {
      requests += 1;
    },
    sample() {
      const now = Date.now();
      const elapsedMs = Math.max(now - previousAt, 1);
      const cpu = process.cpuUsage(previousCpu);
      previousCpu = process.cpuUsage();
      previousAt = now;
      const counted = requests;
      requests = 0;

      const eventLoopMs = loop.max / NS_PER_MS;
      loop.reset();

      const memoryUsedBytes = process.memoryUsage().rss;
      return {
        at: new Date(now).toISOString(),
        coresAvailable: availableCores(),
        coresProcess: (cpu.user + cpu.system) / 1000 / elapsedMs,
        coresMachine: os.loadavg()[0],
        memoryUsedMb: memoryUsedBytes / (1024 * 1024),
        memoryLimitMb: memoryLimitBytes() / (1024 * 1024),
        eventLoopMs,
        requestsPerSecond: (counted * 1000) / elapsedMs,
      };
    },
  };
}

function memoryLimitBytes() {
  const total = os.totalmem();
  return Number.isFinite(total) && total > 0 ? total : 0;
}
