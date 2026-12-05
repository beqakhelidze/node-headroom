import { createSampler } from './metrics.js';
import { dueReasons, reasonsFor } from './decide.js';
import { createStore } from './store.js';

const DEFAULTS = {
  file: 'headroom-incidents.jsonl',
  retainDays: 10,
  cooldownMs: 60_000,
  intervalMs: 1_000,
  recentRoutes: 20,
};

export function createHeadroom(options = {}) {
  const settings = { ...DEFAULTS, ...options, limits: options.limits ?? {} };
  const sampler = createSampler();
  const store = createStore(settings.file, settings.retainDays);
  const recent = [];
  const lastRecordedAt = new Map();
  let lastSample = null;
  let timer;

  function note(route) {
    recent.push(route);
    if (recent.length > settings.recentRoutes) {
      recent.shift();
    }
  }

  async function tick() {
    const sample = sampler.sample();
    const reasons = reasonsFor(sample, settings.limits);
    lastSample = { ...sample, reasons };
    const ready = dueReasons(
      reasons,
      lastRecordedAt,
      Date.now(),
      settings.cooldownMs,
    );
    if (ready.length === 0) {
      return null;
    }
    const incident = {
      ...sample,
      reasons: ready,
      routes: recent.slice(),
    };
    await store.append(incident);
    for (const reason of ready) {
      lastRecordedAt.set(reason, Date.now());
    }
    await store.prune();
    return incident;
  }

  return {
    middleware() {
      return (req, res, next) => {
        const started = process.hrtime.bigint();
        res.on('finish', () => {
          const durationMs = Number(process.hrtime.bigint() - started) / 1e6;
          note({
            method: req.method,
            path: req.path ?? req.url,
            status: res.statusCode,
            durationMs: Math.round(durationMs),
          });
          sampler.recordRequest();
        });
        next();
      };
    },
    start() {
      if (timer) {
        return;
      }
      void tick().catch((error) => {
        console.error('node-headroom failed to record', error);
      });
      timer = setInterval(() => {
        void tick().catch((error) => {
          console.error('node-headroom failed to record', error);
        });
      }, settings.intervalMs);
      timer.unref?.();
    },
    stop() {
      clearInterval(timer);
      timer = undefined;
    },
    current: () => lastSample,
    async snapshot() {
      await tick();
      return lastSample;
    },
    list: () => store.list(),
    observe(route) {
      note(route);
      sampler.recordRequest();
    },
    async handle(req, res) {
      const incidents = await store.list();
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify(incidents));
    },
  };
}

const DEFAULT_PATH = '/headroom';
const DEFAULT_INCIDENTS_PATH = '/incidents';

export class Monitor {
  constructor(options = {}) {
    this.engine = createHeadroom(options);
    this.pagePath = options.path ?? DEFAULT_PATH;
    this.incidentsPath = options.incidentsPath ?? DEFAULT_INCIDENTS_PATH;
    this.recording = this.engine.middleware();
  }

  start() {
    this.engine.start();
    return this;
  }

  stop() {
    this.engine.stop();
    return this;
  }

  middleware() {
    this.start();
    const { engine, pagePath, incidentsPath, recording } = this;
    return function headroomMiddleware(req, res, next) {
      const path = req.path ?? String(req.url ?? '').split('?')[0];
      if (path === pagePath) {
        void engine.snapshot().then(
          (sample) => {
            res.setHeader('content-type', 'application/json');
            res.end(JSON.stringify(sample));
          },
          (error) => next(error),
        );
        return;
      }
      if (path === incidentsPath) {
        void engine.handle(req, res).catch((error) => next(error));
        return;
      }
      recording(req, res, next);
    };
  }

  install(app) {
    if (app && typeof app.use === 'function') {
      app.use(this.middleware());
      return this;
    }
    if (app && typeof app.listeners === 'function' && typeof app.on === 'function') {
      attachNodeServer(app, this.middleware());
      return this;
    }
    throw new TypeError(
      'Monitor.install expects a Nest app, an Express app, or an http.Server',
    );
  }
}

export function monitor(options) {
  return new Monitor(options);
}

export default Monitor;

function attachNodeServer(server, middleware) {
  const listeners = server.listeners('request');
  server.removeAllListeners('request');
  server.on('request', (req, res) => {
    middleware(req, res, (error) => {
      if (error) {
        res.statusCode = 500;
        res.end();
        return;
      }
      for (const listener of listeners) {
        listener.call(server, req, res);
      }
    });
  });
}
