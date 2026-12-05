export interface MonitorLimits {
  eventLoopMs?: number | null;
  memoryRatio?: number | null;
  requestsPerSecond?: number | null;
}

export interface MonitorConfig {
  path?: string;
  incidentsPath?: string;
  file?: string;
  retainDays?: number;
  cooldownMs?: number;
  intervalMs?: number;
  recentRoutes?: number;
  limits?: MonitorLimits;
}

export type MonitorMiddleware = (
  req: { method?: string; url?: string; path?: string },
  res: {
    statusCode: number;
    setHeader(name: string, value: string): void;
    end(body?: string): void;
    on(event: 'finish', listener: () => void): void;
  },
  next: (error?: unknown) => void,
) => void;

export class Monitor {
  constructor(config?: MonitorConfig);
  install(app: object): this;
  middleware(): MonitorMiddleware;
  start(): this;
  stop(): this;
}

export function monitor(config?: MonitorConfig): Monitor;

export default Monitor;
