const DEFAULT_LIMITS = {
  eventLoopMs: 50,
  memoryRatio: 0.9,
  requestsPerSecond: 1000,
};

export function resolveLimits(limits = {}) {
  return { ...DEFAULT_LIMITS, ...limits };
}

export function reasonsFor(sample, limits = {}) {
  const rules = resolveLimits(limits);
  const reasons = [];

  if (
    sample.coresAvailable > 0 &&
    sample.coresMachine >= sample.coresAvailable
  ) {
    reasons.push('cores');
  }
  if (rules.eventLoopMs != null && sample.eventLoopMs >= rules.eventLoopMs) {
    reasons.push('event_loop');
  }
  if (
    rules.memoryRatio != null &&
    sample.memoryLimitMb > 0 &&
    sample.memoryUsedMb / sample.memoryLimitMb >= rules.memoryRatio
  ) {
    reasons.push('memory');
  }
  if (
    rules.requestsPerSecond != null &&
    sample.requestsPerSecond >= rules.requestsPerSecond
  ) {
    reasons.push('requests');
  }
  return reasons;
}

export function dueReasons(reasons, lastRecordedAt, now, cooldownMs) {
  return reasons.filter((reason) => {
    const previous = lastRecordedAt.get(reason) ?? 0;
    return now - previous >= cooldownMs;
  });
}
