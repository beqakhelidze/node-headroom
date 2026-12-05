export function headroomPage() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Headroom</title>
  <style>
    :root {
      --bg: #e7eef0;
      --ink: #122028;
      --muted: #4a5c66;
      --card: #fbfefe;
      --line: #d3e0e4;
      --ok: #0c6b4d;
      --ok-bg: #e5f6ee;
      --hot: #9f2d20;
      --hot-bg: #fdeceb;
      --warn: #8a5a00;
      --bar: #1b6f86;
      --bar-hot: #c2412d;
      --track: #e4eef1;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      color: var(--ink);
      background:
        radial-gradient(900px 280px at 0% -10%, #ffffff 0%, transparent 55%),
        var(--bg);
      font: 16px/1.45 ui-sans-serif, system-ui, sans-serif;
    }
    main { max-width: 1100px; margin: 0 auto; padding: 28px 20px 72px; }
    header { display: flex; justify-content: space-between; gap: 16px; align-items: flex-end; }
    .eyebrow { margin: 0 0 4px; color: var(--muted); font-size: 0.78rem; letter-spacing: 0.08em; text-transform: uppercase; }
    h1 { margin: 0; font-size: 2rem; letter-spacing: -0.03em; }
    .lede { margin: 6px 0 0; color: var(--muted); }
    .pill { border-radius: 999px; padding: 8px 12px; font-weight: 650; white-space: nowrap; }
    .pill.ok { background: var(--ok-bg); color: var(--ok); }
    .pill.hot { background: var(--hot-bg); color: var(--hot); }
    .pill.wait { background: var(--card); color: var(--muted); border: 1px solid var(--line); }
    nav { display: flex; flex-wrap: wrap; gap: 8px; margin: 20px 0 8px; }
    nav a {
      color: var(--ink);
      text-decoration: none;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 999px;
      padding: 8px 12px;
    }
    nav a:hover, nav a:focus-visible { border-color: var(--bar); outline: none; }
    .updated { margin: 8px 0 0; color: var(--muted); min-height: 1.45em; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; }
    section { margin-top: 28px; scroll-margin-top: 16px; }
    h2 { margin: 0 0 4px; font-size: 1.15rem; }
    .hint { margin: 0 0 12px; color: var(--muted); }
    .card, .moment, .table-wrap, .empty {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 16px;
    }
    .card { display: flex; flex-direction: column; padding: 16px; }
    .card.hot { border-color: #f0c2bb; background: #fff8f7; }
    .track { margin-top: auto; }
    .label { margin: 0; color: var(--muted); font-size: 0.75rem; font-weight: 650; letter-spacing: 0.06em; text-transform: uppercase; }
    .value { margin: 8px 0 0; font-size: 1.7rem; font-variant-numeric: tabular-nums; letter-spacing: -0.03em; }
    .detail { margin: 4px 0 12px; color: var(--muted); min-height: 1.45em; }
    .track { position: relative; height: 8px; background: var(--track); border-radius: 999px; }
    .fill { display: block; height: 100%; background: var(--bar); border-radius: inherit; }
    .card.hot .fill { background: var(--bar-hot); }
    .mark { position: absolute; top: -3px; width: 2px; height: 14px; background: #24343c; border-radius: 1px; }
    .moment { padding: 16px; margin-bottom: 12px; }
    .moment-top { display: flex; justify-content: space-between; gap: 12px; align-items: center; flex-wrap: wrap; }
    .when { margin: 0; font-size: 1rem; }
    .facts { margin: 10px 0; color: var(--muted); }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip { background: var(--hot-bg); color: var(--hot); border-radius: 999px; padding: 4px 8px; font-size: 0.8rem; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--line); font-variant-numeric: tabular-nums; }
    tr:last-child td { border-bottom: 0; }
    th { color: var(--muted); font-size: 0.75rem; letter-spacing: 0.06em; text-transform: uppercase; font-weight: 650; }
    .method { font-weight: 700; font-size: 0.8rem; }
    .ok-text { color: var(--ok); font-weight: 650; }
    .warn-text { color: var(--warn); font-weight: 650; }
    .bad-text { color: var(--hot); font-weight: 650; }
    .empty { color: var(--muted); border-style: dashed; padding: 18px; margin: 0; }
    @media (min-width: 980px) {
      .grid { grid-template-columns: repeat(5, minmax(0, 1fr)); }
    }
    .moment .empty, .moment .table-wrap { margin-top: 4px; }
    @media (max-width: 640px) {
      main { padding: 20px 14px 56px; }
      header { flex-direction: column; align-items: flex-start; }
      h1 { font-size: 1.6rem; }
      .value { font-size: 1.45rem; }
      .pill { white-space: normal; }
      thead { display: none; }
      tr { display: block; padding: 10px 12px; border-bottom: 1px solid var(--line); }
      tr:last-child { border-bottom: 0; }
      td { display: block; border: 0; padding: 2px 0; }
      td::before {
        content: attr(data-label);
        display: inline-block;
        width: 5.5rem;
        color: var(--muted);
        font-size: 0.72rem;
        font-weight: 650;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
    }
  </style>
</head>
<body>
  <main>
    <header>
      <div>
        <p class="eyebrow">Node process</p>
        <h1>Headroom</h1>
        <p class="lede">Live capacity, recent requests, and saved moments.</p>
      </div>
      <p class="pill wait" id="status">Loading</p>
    </header>
    <nav aria-label="On this page">
      <a href="#live">Live</a>
      <a href="#requests">Requests</a>
      <a href="#moments">Saved moments</a>
    </nav>
    <p class="updated" id="updated"></p>
    <section id="live" aria-labelledby="live-title">
      <h2 id="live-title">Live</h2>
      <div class="grid" id="meters"></div>
    </section>
    <section id="requests" aria-labelledby="requests-title">
      <h2 id="requests-title">Recent requests</h2>
      <p class="hint">The latest requests finished by this process.</p>
      <div id="routes"></div>
    </section>
    <section id="moments" aria-labelledby="moments-title">
      <h2 id="moments-title">Saved moments</h2>
      <p class="hint" id="retain"></p>
      <div id="incidents"></div>
    </section>
    <noscript><p class="empty">JavaScript is required to refresh this page.</p></noscript>
  </main>
  <script>
${clientSource()}
  </script>
</body>
</html>`;
}

function clientSource() {
  return `const labels = {
  cores: 'Machine load',
  event_loop: 'Event loop',
  memory: 'Memory',
  requests: 'Requests',
};
const meters = document.querySelector('#meters');
const routes = document.querySelector('#routes');
const incidents = document.querySelector('#incidents');
const statusEl = document.querySelector('#status');
const updatedEl = document.querySelector('#updated');
const retainEl = document.querySelector('#retain');

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = String(text);
  return node;
}

function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

function finite(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function formatCores(value) {
  const number = finite(value);
  if (number == null) return '—';
  if (number >= 10) return number.toFixed(1);
  if (number >= 1) return number.toFixed(2);
  return number.toFixed(3);
}

function formatCount(value) {
  const number = finite(value);
  if (number == null) return '—';
  return Number.isInteger(number) ? String(number) : number.toFixed(1);
}

function formatMb(value) {
  const number = finite(value);
  if (number == null) return '—';
  if (number >= 1024) {
    const gb = number / 1024;
    return (gb >= 10 ? gb.toFixed(0) : gb.toFixed(1)) + ' GB';
  }
  return (number >= 10 ? number.toFixed(0) : number.toFixed(1)) + ' MB';
}

function formatMs(value) {
  const number = finite(value);
  if (number == null) return '—';
  if (number >= 100 || Math.abs(number - Math.round(number)) < 0.05) {
    return Math.round(number) + ' ms';
  }
  return number.toFixed(1) + ' ms';
}

function formatRate(value) {
  const number = finite(value);
  if (number == null) return '—';
  if (number === 0) return '0';
  if (number >= 100) return Math.round(number).toLocaleString();
  if (number >= 10) return number.toFixed(1);
  return number.toFixed(2);
}

function formatWhen(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });
}

function track(fraction, marker) {
  const wrap = el('div', 'track');
  wrap.setAttribute('role', 'meter');
  wrap.setAttribute('aria-valuemin', '0');
  wrap.setAttribute('aria-valuemax', '1');
  const amount = Math.max(0, Math.min(Number(fraction) || 0, 1));
  wrap.setAttribute('aria-valuenow', String(Math.round(amount * 100) / 100));
  const fill = el('span', 'fill');
  fill.style.width = (amount * 100) + '%';
  wrap.append(fill);
  if (marker != null && marker > 0 && marker < 1) {
    const mark = el('span', 'mark');
    mark.style.left = (marker * 100) + '%';
    wrap.append(mark);
  }
  return wrap;
}

function card(label, value, detail, fraction, hot, marker) {
  const node = el('article', hot ? 'card hot' : 'card');
  node.append(
    el('h3', 'label', label),
    el('p', 'value', value),
    el('p', 'detail', detail),
    track(fraction, marker),
  );
  return node;
}

function statusClass(status) {
  const code = Number(status);
  if (code >= 500) return 'bad-text';
  if (code >= 400) return 'warn-text';
  if (code >= 200) return 'ok-text';
  return '';
}

function labeledCell(label, className, text) {
  const node = el('td', className, text);
  node.setAttribute('data-label', label);
  return node;
}

function routeTable(rows, emptyText) {
  if (!rows.length) return el('p', 'empty', emptyText);
  const wrap = el('div', 'table-wrap');
  const table = document.createElement('table');
  const head = document.createElement('tr');
  for (const name of ['Method', 'Path', 'Status', 'Duration']) head.append(el('th', '', name));
  const thead = document.createElement('thead');
  thead.append(head);
  const body = document.createElement('tbody');
  for (const route of rows) {
    const row = document.createElement('tr');
    const duration = route.durationMs != null ? route.durationMs + ' ms' : '—';
    row.append(
      labeledCell('Method', 'method', route.method || '—'),
      labeledCell('Path', '', route.path || '—'),
      labeledCell('Status', statusClass(route.status), route.status ?? '—'),
      labeledCell('Duration', '', duration),
    );
    body.append(row);
  }
  table.append(thead, body);
  wrap.append(table);
  return wrap;
}

function chips(reasons) {
  const wrap = el('div', 'chips');
  for (const reason of reasons) wrap.append(el('span', 'chip', labels[reason] || reason));
  return wrap;
}

function moment(incident) {
  const node = el('article', 'moment');
  const top = el('div', 'moment-top');
  top.append(el('h3', 'when', formatWhen(incident.at)), chips(incident.reasons || []));
  const facts = [
    'Load ' + formatCores(incident.coresMachine) + ' / ' + formatCount(incident.coresAvailable),
    'Process ' + formatCores(incident.coresProcess),
    'Memory ' + formatMb(incident.memoryUsedMb) + ' of ' + formatMb(incident.memoryLimitMb),
    'Event loop ' + formatMs(incident.eventLoopMs),
    'Requests ' + formatRate(incident.requestsPerSecond) + ' / s',
  ].join(' · ');
  node.append(top, el('p', 'facts', facts));
  node.append(routeTable((incident.routes || []).slice().reverse(), 'No requests were saved with this moment.'));
  return node;
}

function render(data) {
  const current = data.current || {};
  const limits = data.limits || {};
  const reasons = new Set(current.reasons || []);
  const cores = finite(current.coresAvailable) || 0;
  const memoryRatio = limits.memoryRatio;
  const loopLimit = limits.eventLoopMs;
  const requestLimit = limits.requestsPerSecond;
  const memoryDetail = memoryRatio == null
    ? 'of ' + formatMb(current.memoryLimitMb) + ' · limit off'
    : 'of ' + formatMb(current.memoryLimitMb) + ' · limit ' + Math.round(memoryRatio * 100) + '%';

  clear(meters);
  meters.append(
    card(
      'Machine load',
      formatCores(current.coresMachine) + ' / ' + formatCount(cores),
      reasons.has('cores') ? 'Over the limit' : 'One-minute load across the machine',
      cores > 0 ? current.coresMachine / cores : 0,
      reasons.has('cores'),
    ),
    card(
      'This process',
      formatCores(current.coresProcess),
      'Cores used by this Node process',
      cores > 0 ? current.coresProcess / cores : 0,
      false,
    ),
    card(
      'Memory',
      formatMb(current.memoryUsedMb),
      reasons.has('memory') ? 'Over the limit' : memoryDetail,
      current.memoryLimitMb > 0 ? current.memoryUsedMb / current.memoryLimitMb : 0,
      reasons.has('memory'),
      memoryRatio,
    ),
    card(
      'Event loop',
      formatMs(current.eventLoopMs),
      reasons.has('event_loop') ? 'Over the limit' : (loopLimit == null ? 'Limit off' : 'Limit ' + formatMs(loopLimit)),
      loopLimit > 0 ? current.eventLoopMs / loopLimit : 0,
      reasons.has('event_loop'),
    ),
    card(
      'Requests',
      formatRate(current.requestsPerSecond) + ' / s',
      reasons.has('requests') ? 'Over the limit' : (requestLimit == null ? 'Limit off' : 'Limit ' + formatRate(requestLimit) + ' / s'),
      requestLimit > 0 ? current.requestsPerSecond / requestLimit : 0,
      reasons.has('requests'),
    ),
  );

  const names = [...reasons].map((reason) => labels[reason] || reason);
  statusEl.textContent = names.length ? 'Over limit · ' + names.join(', ') : 'Within limits';
  statusEl.className = names.length ? 'pill hot' : 'pill ok';
  updatedEl.textContent = 'Updated ' + formatWhen(current.at);
  retainEl.textContent = 'Kept for ' + data.retainDays + ' days. A moment is saved when a limit is crossed.';

  clear(routes);
  routes.append(routeTable((data.routes || []).slice().reverse(), 'No requests yet.'));

  clear(incidents);
  const saved = (data.incidents || []).slice().reverse();
  if (!saved.length) {
    incidents.append(el('p', 'empty', 'Nothing has crossed a limit yet.'));
    return;
  }
  for (const incident of saved) incidents.append(moment(incident));
}

async function refresh() {
  try {
    const response = await fetch(location.pathname, {
      headers: { accept: 'application/json' },
      cache: 'no-store',
    });
    if (!response.ok) throw new Error(String(response.status));
    render(await response.json());
  } catch (error) {
    statusEl.textContent = 'Not updating';
    statusEl.className = 'pill hot';
  }
}

refresh();
setInterval(refresh, 1000);`;
}
