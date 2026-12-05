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
    .updated { margin: 18px 0 0; color: var(--muted); min-height: 1.45em; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; margin-top: 18px; }
    .card {
      display: flex;
      flex-direction: column;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 16px;
      padding: 16px;
    }
    .card.hot { border-color: #f0c2bb; background: #fff8f7; }
    .label { margin: 0; color: var(--muted); font-size: 0.75rem; font-weight: 650; letter-spacing: 0.06em; text-transform: uppercase; }
    .value { margin: 8px 0 0; font-size: 1.7rem; font-variant-numeric: tabular-nums; letter-spacing: -0.03em; }
    .detail { margin: 4px 0 12px; color: var(--muted); min-height: 1.45em; }
    .track { position: relative; height: 8px; margin-top: auto; background: var(--track); border-radius: 999px; }
    .fill { display: block; height: 100%; background: var(--bar); border-radius: inherit; }
    .card.hot .fill { background: var(--bar-hot); }
    @media (min-width: 980px) {
      .grid { grid-template-columns: repeat(5, minmax(0, 1fr)); }
    }
    @media (max-width: 640px) {
      main { padding: 20px 14px 56px; }
      header { flex-direction: column; align-items: flex-start; }
      h1 { font-size: 1.6rem; }
      .value { font-size: 1.45rem; }
      .pill { white-space: normal; }
    }
  </style>
</head>
<body>
  <main>
    <header>
      <div>
        <p class="eyebrow">Node process</p>
        <h1>Headroom</h1>
        <p class="lede">Live usage against each limit.</p>
      </div>
      <p class="pill wait" id="status">Loading</p>
    </header>
    <p class="updated" id="updated"></p>
    <div class="grid" id="meters"></div>
    <noscript><p>JavaScript is required to refresh this page.</p></noscript>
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
const statusEl = document.querySelector('#status');
const updatedEl = document.querySelector('#updated');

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
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });
}

function track(fraction) {
  const wrap = el('div', 'track');
  wrap.setAttribute('role', 'meter');
  wrap.setAttribute('aria-valuemin', '0');
  wrap.setAttribute('aria-valuemax', '1');
  const amount = Math.max(0, Math.min(Number(fraction) || 0, 1));
  wrap.setAttribute('aria-valuenow', String(Math.round(amount * 100) / 100));
  const fill = el('span', 'fill');
  fill.style.width = (amount * 100) + '%';
  wrap.append(fill);
  return wrap;
}

function card(label, value, detail, fraction, hot) {
  const node = el('article', hot ? 'card hot' : 'card');
  node.append(
    el('h3', 'label', label),
    el('p', 'value', value),
    el('p', 'detail', detail),
    track(fraction),
  );
  return node;
}

function render(data) {
  const current = data.current || {};
  const limits = data.limits || {};
  const reasons = new Set(current.reasons || []);
  const cores = finite(current.coresAvailable) || 0;
  const memoryRatio = limits.memoryRatio;
  const memoryMax = memoryRatio != null && current.memoryLimitMb > 0
    ? current.memoryLimitMb * memoryRatio
    : null;
  const loopLimit = limits.eventLoopMs;
  const requestLimit = limits.requestsPerSecond;
  const memoryDetail = reasons.has('memory')
    ? 'Over the max'
    : memoryMax == null
      ? 'Limit off'
      : 'Max ' + formatMb(memoryMax);

  clear(meters);
  meters.append(
    card(
      'Machine load',
      formatCores(current.coresMachine) + ' / ' + formatCount(cores),
      reasons.has('cores') ? 'Over the max' : 'Max is every core in use',
      cores > 0 ? current.coresMachine / cores : 0,
      reasons.has('cores'),
    ),
    card(
      'This process',
      formatCores(current.coresProcess) + ' / ' + formatCount(cores),
      'Cores this process is using',
      cores > 0 ? current.coresProcess / cores : 0,
      false,
    ),
    card(
      'Memory',
      formatMb(current.memoryUsedMb),
      memoryDetail,
      memoryMax > 0 ? current.memoryUsedMb / memoryMax : 0,
      reasons.has('memory'),
    ),
    card(
      'Event loop',
      loopLimit == null
        ? formatMs(current.eventLoopMs)
        : formatMs(current.eventLoopMs).replace(' ms', '') + ' / ' + formatMs(loopLimit),
      reasons.has('event_loop') ? 'Over the max' : (loopLimit == null ? 'Limit off' : 'Max delay'),
      loopLimit > 0 ? current.eventLoopMs / loopLimit : 0,
      reasons.has('event_loop'),
    ),
    card(
      'Requests',
      requestLimit == null
        ? formatRate(current.requestsPerSecond) + ' / s'
        : formatRate(current.requestsPerSecond) + ' / ' + formatRate(requestLimit),
      reasons.has('requests') ? 'Over the max' : (requestLimit == null ? 'Limit off' : 'Per second'),
      requestLimit > 0 ? current.requestsPerSecond / requestLimit : 0,
      reasons.has('requests'),
    ),
  );

  const names = [...reasons].map((reason) => labels[reason] || reason);
  statusEl.textContent = names.length ? 'Over the max · ' + names.join(', ') : 'Within limits';
  statusEl.className = names.length ? 'pill hot' : 'pill ok';
  updatedEl.textContent = 'Updated ' + formatWhen(current.at);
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
