import { appendFile, readFile, rename, writeFile } from 'node:fs/promises';

export function createStore(file, retainDays) {
  const retainMs = retainDays * 24 * 60 * 60 * 1000;

  return {
    async append(incident) {
      await appendFile(file, `${JSON.stringify(incident)}\n`, 'utf8');
    },

    async list() {
      const incidents = await readIncidents(file);
      const cutoff = Date.now() - retainMs;
      return incidents.filter((incident) => Date.parse(incident.at) >= cutoff);
    },

    async prune(now = Date.now()) {
      const incidents = await readIncidents(file);
      const cutoff = now - retainMs;
      const kept = incidents.filter(
        (incident) => Date.parse(incident.at) >= cutoff,
      );
      if (kept.length === incidents.length) {
        return kept.length;
      }
      const next = `${file}.next`;
      await writeFile(
        next,
        kept.map((incident) => JSON.stringify(incident)).join('\n') +
          (kept.length > 0 ? '\n' : ''),
        'utf8',
      );
      await rename(next, file);
      return kept.length;
    },
  };
}

async function readIncidents(file) {
  let text = '';
  try {
    text = await readFile(file, 'utf8');
  } catch (error) {
    if (error?.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
  return text
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .map((line) => JSON.parse(line));
}
