import { appendFile, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

export function createStore(file, retainDays, currentFile) {
  const retainMs = retainDays * 24 * 60 * 60 * 1000;
  const snapshotFile = currentFile ?? join(dirname(file), 'headroom.json');
  let writing = Promise.resolve();

  return {
    async append(incident) {
      await appendFile(file, `${JSON.stringify(incident)}\n`, 'utf8');
    },

    saveCurrent(sample) {
      const run = writing.then(() => replaceJson(snapshotFile, sample));
      writing = run.catch(() => {});
      return run;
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

async function replaceJson(file, value) {
  const suffix = `${Date.now()}.${Math.random().toString(16).slice(2)}`;
  const next = `${file}.${suffix}.next`;
  await writeFile(next, `${JSON.stringify(value)}\n`, 'utf8');
  await rename(next, file);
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
