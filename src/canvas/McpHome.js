// Generated from the NexQL design canvas (McpHome.dc.html) by dc2preact. Edit the canvas or this file, not both.
import { h, Fragment } from 'preact';
import { DCLogic, R, brandOf } from './runtime.js';
import Header from './Header.js';
import Speed from './Speed.js';
import NextStep from './NextStep.js';
import Footer from './Footer.js';

// Small SVG charts for the sample answers. Colours come from the page's CSS variables, so they follow light and dark.
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmt = (v) => v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(v);
const niceMax = (v) => { const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; };
const HOT = 'color-mix(in srgb, #e5534b 72%, var(--fg))';
// line chart: x labels, up to two series (the second on its own right-hand scale), a shaded band and labelled markers
function svgLine(o) {
  const dual = o.series[1] && !o.shared, W = 560, H = 230, L = 44, R = dual ? 46 : 16, T = 40, B = 26, n = o.x.length;
  const X = (i) => L + i * (W - L - R) / (n - 1);
  const all = niceMax(Math.max(...o.series.flatMap(se => se.v)) * 1.08);
  const mxs = o.series.map(se => dual ? niceMax(Math.max(...se.v) * 1.08) : all);
  const sc = mxs.map(mx => (v) => T + (H - T - B) * (1 - v / mx));
  let g = '<text class="ct" x="0" y="14">' + esc(o.title) + '</text>';
  o.series.forEach((se, k) => { g += '<g transform="translate(' + (k * 150) + ',0)"><rect x="0" y="22" width="10" height="3" rx="1.5" fill="' + se.c + '"/><text class="ax" x="15" y="27">' + esc(se.name) + '</text></g>'; });
  for (let j = 0; j <= 2; j++) { const y = T + (H - T - B) * j / 2; g += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/>';
    g += '<text class="ax" x="' + (L - 6) + '" y="' + (y + 3.5) + '" text-anchor="end">' + fmt(mxs[0] * (1 - j / 2)) + '</text>';
    if (dual) g += '<text class="ax" x="' + (W - R + 6) + '" y="' + (y + 3.5) + '" fill="' + o.series[1].c + '">' + fmt(mxs[1] * (1 - j / 2)) + '</text>'; }
  if (o.band) { const x1 = X(o.band[0]), x2 = X(o.band[1]); g += '<rect class="fade" x="' + x1 + '" y="' + T + '" width="' + (x2 - x1) + '" height="' + (H - T - B) + '" fill="color-mix(in srgb, #e5534b 12%, transparent)"/><text class="ax fade" x="' + ((x1 + x2) / 2) + '" y="' + (T + 12) + '" text-anchor="middle" fill="' + HOT + '">' + esc(o.band[2]) + '</text>'; }
  (o.marks || []).forEach(m => { const x = X(m[0]); g += '<line x1="' + x + '" x2="' + x + '" y1="' + (T - 4) + '" y2="' + (H - B) + '" stroke="var(--faint)" stroke-dasharray="3 3"/><text class="ax" x="' + (x + (m[2] === 'l' ? -4 : 4)) + '" y="' + (T - 7) + '" text-anchor="' + (m[2] === 'l' ? 'end' : 'start') + '">' + esc(m[1]) + '</text>'; });
  o.series.forEach((se, k) => { const y = sc[k], pts = se.v.map((v, i) => X(i).toFixed(1) + ',' + y(v).toFixed(1));
    if (se.area) g += '<path class="fade" d="M' + X(0) + ',' + (H - B) + ' L' + pts.join(' L') + ' L' + X(n - 1) + ',' + (H - B) + 'Z" fill="color-mix(in srgb, ' + se.c + ' 12%, transparent)"/>';
    g += '<path class="draw" d="M' + pts.join(' L') + '" fill="none" stroke="' + se.c + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
    if (se.dots) se.v.forEach((v, i) => { g += '<circle class="pt fade" cx="' + X(i) + '" cy="' + y(v) + '" r="3.5" fill="' + ((o.band && i >= o.band[0] && i <= o.band[1]) ? HOT : se.c) + '"><title>' + esc(o.x[i] + ' · ' + se.name + ' ' + v.toLocaleString('en-US')) + '</title></circle>'; }); });
  o.x.forEach((t, i) => { if (!o.every || i % o.every === 0) g += '<text class="ax" x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(t) + '</text>'; });
  return { __html: '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.title) + '">' + g + '</svg>' };
}
// vertical bars, some marked hot
function svgBars(o) {
  const W = 560, H = 200, L = 44, R = 10, T = 34, B = 26, n = o.v.length, mx = niceMax(Math.max(...o.v) * 1.1), bw = (W - L - R) / n;
  let g = '<text class="ct" x="0" y="14">' + esc(o.title) + '</text>';
  for (let j = 0; j <= 2; j++) { const y = T + (H - T - B) * j / 2; g += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/><text class="ax" x="' + (L - 6) + '" y="' + (y + 3.5) + '" text-anchor="end">' + fmt(mx * (1 - j / 2)) + '</text>'; }
  o.v.forEach((v, i) => { const h = Math.max(1.5, (H - T - B) * v / mx), x = L + i * bw + bw * 0.18, hot = (o.hot || []).includes(i);
    g += '<rect class="bar grow" style="animation-delay:' + (i * 0.04) + 's" x="' + x + '" y="' + (H - B - h) + '" width="' + (bw * 0.64) + '" height="' + h + '" rx="3" fill="' + (hot ? HOT : 'color-mix(in srgb, var(--accent) 55%, transparent)') + '"><title>' + esc(o.x[i] + ' · ' + v.toLocaleString('en-US') + ' ' + (o.unit || '')) + '</title></rect>';
    if (hot) g += '<text class="vl fade" x="' + (x + bw * 0.32) + '" y="' + (H - B - h - 5) + '" text-anchor="middle">' + v.toLocaleString('en-US') + '</text>';
    g += '<text class="ax" x="' + (x + bw * 0.32) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(o.x[i]) + '</text>'; });
  return { __html: '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.title) + '">' + g + '</svg>' };
}
// horizontal bars with a label column and values
function svgHBars(o) {
  const W = 560, LW = o.lw || 190, row = 28, T = 30, n = o.rows.length, H = T + n * row + 4, mx = Math.max(...o.rows.map(r => r[1])), VW = 78;
  let g = '<text class="ct" x="0" y="14">' + esc(o.title) + '</text>';
  o.rows.forEach((r, i) => { const y = T + i * row, w = Math.max(2, (W - LW - VW) * r[1] / mx), hot = r[2];
    g += '<text class="vl" x="0" y="' + (y + 15) + '"' + (hot ? ' fill="' + HOT + '"' : '') + '>' + esc(r[0]) + '</text>';
    g += '<rect class="bar growx" style="animation-delay:' + (i * 0.06) + 's" x="' + LW + '" y="' + (y + 4) + '" width="' + w + '" height="16" rx="4" fill="' + (hot ? HOT : r[3] || 'color-mix(in srgb, var(--accent) 60%, transparent)') + '"><title>' + esc(r[0] + ' · ' + (o.f ? o.f(r[1]) : r[1])) + '</title></rect>';
    g += '<text class="vl fade" x="' + (LW + w + 8) + '" y="' + (y + 16) + '">' + esc(o.f ? o.f(r[1]) : r[1]) + '</text>'; });
  return { __html: '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.title) + '">' + g + '</svg>' };
}

class Component extends DCLogic {
  brand() { return brandOf(this); }
  constructor(p) {
    super(p);
    this.state = { si: 0, n: 0, playing: false };
    this.stick = true;
  }
  componentDidMount() {
    let calm = this.props.motion === false;
    try { calm = calm || window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* no media queries */ }
    this.calm = calm;
    const box = this.base && this.base.querySelector('.cw');
    if (calm || !box || !('IntersectionObserver' in window)) { this.setState({ n: 999 }); return; }
    // play the first session when the window scrolls into view
    this.io = new IntersectionObserver((es) => { if (es.some(e => e.isIntersecting) && !this.started) { this.started = true; this.play(this.state.si); } }, { threshold: 0.35 });
    this.io.observe(box);
  }
  componentWillUnmount() { clearTimeout(this.tm); if (this.io) this.io.disconnect(); }
  componentDidUpdate(pp, ps) {
    // follow the conversation while it plays, unless the reader has scrolled up to look at something
    if (ps && ps.n !== this.state.n && this.stick) { const b = this.base && this.base.querySelector('.cw-body'); if (b) b.scrollTo({ top: b.scrollHeight, behavior: this.calm ? 'auto' : 'smooth' }); }
  }
  sessions() {
    const T = (tool, why, out, sql) => ({ k: 't', tool, why, out, sql: sql || '' });
    return [
      { t: 'Store traffic dip', db: 'shop_prod', q: 'Orders fell off a cliff yesterday afternoon. Traffic or checkout?', steps: [
        { k: 'u', t: 'Orders fell off a cliff yesterday afternoon. Was it traffic or checkout?' },
        T('get_current_context', 'which database am I on', 'shop_prod · read'),
        T('inspect_or_search', 'sessions, page views, checkout', 'web_sessions, checkout_events, orders'),
        T('run_select', 'sessions, checkouts and orders by hour', '10 rows · 62 ms', "SELECT date_trunc('hour', s.started_at) AS hour,\n       count(*) AS sessions,\n       count(*) FILTER (WHERE s.reached_checkout) AS checkouts,\n       count(o.id) AS orders\nFROM web_sessions s\nLEFT JOIN orders o ON o.session_id = s.id\nWHERE s.started_at >= '2026-12-12 10:00'\n  AND s.started_at <  '2026-12-12 20:00'\nGROUP BY 1 ORDER BY 1;"),
        { k: 'a', t: 'Traffic was normal — about 4,100 sessions an hour all afternoon. Orders weren’t: from 14:00 to 17:00 they fell to a sixth of the usual rate, even though people still reached checkout.',
          chart: () => svgLine({ title: 'Sessions and orders per hour · 12 Dec', x: ['10', '11', '12', '13', '14', '15', '16', '17', '18', '19'], series: [{ name: 'sessions', c: 'var(--faint)', v: [3810, 3990, 4050, 4182, 4096, 4231, 4150, 4207, 4380, 4120], area: true }, { name: 'orders (right scale)', c: 'var(--accent)', v: [248, 259, 263, 268, 41, 33, 36, 254, 271, 249], dots: true }], band: [4, 6, 'orders −85%'] }),
          stats: [['4,150', 'sessions / hour'], ['36', 'orders / hour, 14–17h', 'bad'], ['262', 'orders / hour, usual'], ['−85%', 'conversion', 'bad']] },
        { k: 'u', t: 'So something broke inside checkout. Which step?' },
        T('run_select', 'checkout errors by step and device', '3 rows · 38 ms', "SELECT step, error_code, device, count(*) AS errors\nFROM checkout_events\nWHERE status = 'error'\n  AND created_at >= '2026-12-12 14:00'\n  AND created_at <  '2026-12-12 17:00'\nGROUP BY 1, 2, 3\nORDER BY errors DESC\nLIMIT 3;"),
        { k: 'a', t: 'Nearly all of it is one error, on the payment step, on every device:',
          chart: () => svgBars({ title: 'Payment errors per hour · 12 Dec', x: ['10', '11', '12', '13', '14', '15', '16', '17', '18', '19'], v: [3, 2, 3, 4, 1180, 1225, 1120, 9, 2, 1], hot: [4, 5, 6], unit: 'errors' }),
          cols: ['step', 'error_code', 'device', 'errors'], rows: [['payment', '!card_tokenize_timeout', 'mobile', '2,914'], ['payment', '!card_tokenize_timeout', 'desktop', '611'], ['shipping', 'address_invalid', 'mobile', '47']], t2: 'The first one is at 14:02 and the last at 16:58. Before 14:00 there were 12 all day.' },
        { k: 'u', t: 'Did we ship anything around 14:00?' },
        T('inspect_or_search', 'deploys, releases', 'app_releases'),
        T('run_select', 'yesterday’s releases', '2 rows · 9 ms', "SELECT version, deployed_at, notes\nFROM app_releases\nWHERE deployed_at::date = '2026-12-12'\nORDER BY deployed_at;"),
        { k: 'a', t: 'Yes — and the window matches exactly:',
          chart: () => svgLine({ title: 'Orders per hour, with yesterday’s releases', x: ['10', '11', '12', '13', '14', '15', '16', '17', '18', '19'], series: [{ name: 'orders', c: 'var(--accent)', v: [248, 259, 263, 268, 41, 33, 36, 254, 271, 249], dots: true, area: true }], band: [4, 6, ''], marks: [[3.97, 'v4.12.0 · 13:58', 'l'], [6.92, 'v4.12.1 · 16:55', 'r']] }),
          cols: ['version', 'deployed_at', 'notes'], rows: [['v4.12.0', '13:58', 'new card form'], ['v4.12.1', '16:55', 'revert card form timeout']],
          stats: [['~670', 'orders lost', 'bad'], ['2 h 57 m', 'checkout broken', 'bad'], ['3,525', 'card errors'], ['0', 'traffic lost', 'good']], t2: 'The new card form timed out while tokenizing cards until it was reverted. At the usual rate of about 260 orders an hour, those three hours cost roughly 670 orders. Traffic wasn’t the problem.' }
      ] },
      { t: 'Slow orders page', db: 'shop_prod', q: 'The admin orders page takes 8 seconds since this morning. Why?', steps: [
        { k: 'u', t: 'The admin orders page takes 8 seconds to load since this morning. Can you see why?' },
        T('slow_queries', 'slowest statements by mean time', '5 rows · 1 stands out'),
        { k: 'a', t: 'One statement stands out — it’s the query behind the orders page:', chart: () => svgHBars({ title: 'Mean time per call (pg_stat_statements)', lw: 230, f: (v) => v >= 1000 ? (v / 1000).toFixed(1) + ' s' : v + ' ms', rows: [['SELECT … orders WHERE status …', 7912, true], ['SELECT … products JOIN inventory', 184], ['UPDATE carts SET …', 41], ['SELECT … customers WHERE id = $1', 3], ['INSERT INTO events …', 2]] }) },
        T('explain_query', 'EXPLAIN ANALYZE on that statement', 'Seq Scan · 4.1M rows · 7.8 s', "SELECT o.id, o.created_at, o.total, c.email\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nWHERE o.status = 'pending'\nORDER BY o.created_at DESC\nLIMIT 50;"),
        T('index_usage', 'indexes on orders', '4 indexes · none on status'),
        T('run_select', 'this morning’s migrations', '2 rows · 6 ms', "SELECT version, name, applied_at\nFROM schema_migrations\nWHERE applied_at >= current_date\nORDER BY applied_at;"),
        { k: 'a', t: 'The page asks for the 50 newest pending orders, and Postgres now reads all 4.1 million orders to find them:',
          chart: () => svgLine({ title: 'Orders page, p95 load time (s)', shared: true, x: ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11'], series: [{ name: 'today', c: HOT, v: [0.41, 0.38, 0.4, 0.37, 0.39, 0.42, 4.6, 7.9, 8.1, 7.8, 8.0, 7.9], dots: true }, { name: 'yesterday', c: 'var(--faint)', v: [0.4, 0.39, 0.37, 0.38, 0.4, 0.41, 0.43, 0.4, 0.42, 0.39, 0.41, 0.4] }], marks: [[6.17, 'migration 06:10', 'r']] }),
          stats: [['7.9 s', 'p95 today', 'bad'], ['0.40 s', 'p95 yesterday', 'good'], ['4,118,402', 'rows read for 50'], ['06:10', 'when it started']],
          code: "Limit  (actual time=7812..7812 rows=50)\n  ->  Sort  (Sort Key: o.created_at DESC)\n        ->  Seq Scan on orders o  (rows=4,118,402)\n              Filter: (status = 'pending')", t2: 'Until this morning it used orders_status_created_idx. Migration 20261213_0610 drop_unused_indexes removed it — the page runs rarely, so the index looked unused.',
          chart2: () => svgHBars({ title: 'Where the 7.8 s goes', lw: 150, f: (v) => v >= 1000 ? (v / 1000).toFixed(2) + ' s' : v + ' ms', rows: [['Seq Scan on orders', 7402, true], ['Sort', 389], ['Hash Join customers', 18], ['Limit', 3]] }) },
        { k: 'u', t: 'Can you put it back?' },
        T('check_ddl_safety', 'checking the CREATE INDEX for locks', 'safe · no write lock'),
        { k: 'a', t: 'I’m connected read-only, so I won’t run it myself. This rebuilds it without blocking writes:', code: 'CREATE INDEX CONCURRENTLY orders_status_created_idx\n  ON orders (status, created_at DESC);', t2: 'Run it from your migration tool — and keep the index out of the next cleanup. Or tell me to go ahead: I’ll send it through apply_ddl, and your app asks you before it runs.' }
      ] },
      { t: 'Top customers, masked', db: 'shop_prod', q: 'Who were our top 5 customers by spend this month?', steps: [
        { k: 'u', t: 'Who were our top 5 customers by spend this month?' },
        T('inspect_or_search', 'customers, orders', 'customers, orders'),
        T('run_select', 'spend per customer this month', '5 rows · 44 ms · 2 columns masked', "SELECT c.full_name, c.email,\n       count(*)     AS orders,\n       sum(o.total) AS spend\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nWHERE o.created_at >= date_trunc('month', now())\nGROUP BY c.id\nORDER BY spend DESC\nLIMIT 5;"),
        { k: 'a', t: 'Here they are. Names and emails stayed on your machine — they reached me as <redacted>.',
          chart: () => svgHBars({ title: 'Spend this month, top 5 customers', lw: 150, f: (v) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2 }), rows: [['#1 <redacted>', 4812.40], ['#2 <redacted>', 3960.15], ['#3 <redacted>', 3744.90], ['#4 <redacted>', 3205.00], ['#5 <redacted>', 2988.75]] }),
          stats: [['$18,711', 'top-5 spend'], ['94', 'orders'], ['$199', 'average order'], ['2', 'columns masked']],
          cols: ['full_name', 'email', 'orders', 'spend'], rows: [['<redacted>', '<redacted>', '23', '$4,812.40'], ['<redacted>', '<redacted>', '17', '$3,960.15'], ['<redacted>', '<redacted>', '31', '$3,744.90'], ['<redacted>', '<redacted>', '9', '$3,205.00'], ['<redacted>', '<redacted>', '14', '$2,988.75']] },
        { k: 'u', t: 'Can you just give me their emails? I want to send them a thank-you.' },
        { k: 'a', t: 'I never saw them — they were masked before they reached me. Run the same query in your SQL client and the emails will be there; they just don’t pass through the AI.', code: "SELECT c.full_name, c.email, sum(o.total) AS spend\nFROM orders o JOIN customers c ON c.id = o.customer_id\nWHERE o.created_at >= date_trunc('month', now())\nGROUP BY c.id ORDER BY spend DESC LIMIT 5;", t2: 'If this were a test database with fake people, you could set personal_data_heuristics = false for its profile.' }
      ] },
      { t: 'Questions about NexQL', db: 'shop_prod', q: 'Does my data leave my computer?', steps: [
        { k: 'u', t: 'Does my data leave my computer?' },
        { k: 'a', t: 'I run on your machine and talk straight to your database. Your AI provider only sees the tables I describe and the rows I return — already masked.' },
        { k: 'u', t: 'Can you change anything?' },
        { k: 'a', t: 'Only if you say yes. My read tools run in a read-only transaction. For anything that could change your database, your app shows you the statement and nothing runs until you approve it. Auto mode skips that question for what the profile’s access mode allows.' },
        { k: 'u', t: 'Where does my password go?' },
        { k: 'a', t: 'Into your system keychain, or an encrypted file where there isn’t one. You type it in my local page, never in chat. If you ever paste one into a chat, change it.' },
        { k: 'u', t: 'Will it work with my app?' },
        { k: 'a', t: 'If it runs local stdio MCP servers, yes — Claude Desktop, Claude Code, Cursor, VS Code with Copilot, Codex, Gemini CLI, Windsurf, Zed and more. Claude Desktop is the easiest: one download, no terminal. ChatGPT chat can’t run local servers yet.' },
        { k: 'u', t: 'Okay. How do I start?' },
        { k: 'a', t: 'Six short stops, about five minutes — pick your app, install, connect, ask, add more, stay in control. I’ll write your config as we go.', cta: true }
      ] }
    ];
  }
  // reveal one step at a time: a beat before each question, a short wait on each tool call, a longer one before each answer
  play(si) {
    clearTimeout(this.tm);
    this.stick = true;
    const steps = this.sessions()[si].steps;
    if (this.calm) { this.setState({ si, n: steps.length, playing: false }); return; }
    // the step counter lives on the instance: setState is asynchronous, so reading it back right after a switch
    // would still see the previous session's progress
    const run = (this.run || 0) + 1; this.run = run;
    let n = 0;
    this.setState({ si, n: 0, playing: true });
    const b = this.base && this.base.querySelector('.cw-body'); if (b) b.scrollTop = 0;
    const next = () => {
      if (run !== this.run) return;
      if (n >= steps.length) { this.setState({ playing: false }); return; }
      const k = steps[n].k, wait = k === 'u' ? (n === 0 ? 350 : 2600) : k === 't' ? 950 : 1500;
      this.tm = setTimeout(() => { if (run !== this.run) return; n += 1; this.setState({ n }); next(); }, wait);
    };
    next();
  }
  renderVals() {
    const B = this.brand(), s = this.state, S = this.sessions(), cur = S[s.si], n = s.n;
    const cell = (v) => {
      const hot = typeof v === 'string' && v[0] === '!', t = hot ? v.slice(1) : v;
      const num = /^[\d$,.%+-]+$/.test(t);
      return { v: t, cls: t === '<redacted>' ? 'mask' : (num ? 'num' : '') + (hot ? ' hot' : '') };
    };
    const shown = cur.steps.slice(0, n);
    const nextK = n < cur.steps.length ? cur.steps[n].k : '';
    const go = (i) => () => { this.play(i); try { const el = document.getElementById('session'); if (el) el.scrollIntoView({ behavior: this.calm ? 'auto' : 'smooth', block: 'start' }); } catch (e) { /* no scrolling */ } };
    return { ...B,
      q0: cur.q, send: go(s.si),
      chips: S.map((x, i) => ({ t: x.t, on: i === s.si, go: go(i) })),
      sessions: S.map((x, i) => ({ i: String(i), t: x.t, on: i === s.si })), si: String(s.si), db: cur.db,
      pickSel: (e) => { this.started = true; this.play(+e.currentTarget.value); },
      onScroll: (e) => { const b = e.currentTarget; this.stick = b.scrollHeight - b.scrollTop - b.clientHeight < 90; },
      msgs: shown.map((m, i) => {
        const done = i < n - 1 || !s.playing;
        if (m.k === 'u') return { isU: true, isTool: false, isA: false, t: m.t };
        if (m.k === 't') return { isU: false, isTool: true, isA: false, tool: m.tool, why: m.why, out: done ? m.out : '…', ring: done ? 'ok' : 'run', check: done ? '✓' : '', sql: m.sql };
        return { isU: false, isTool: false, isA: true, t: m.t || '', t2: m.t2 || '', code: m.code || '', note: m.note || '', cta: !!m.cta,
          chart: m.chart ? m.chart() : '', chart2: m.chart2 ? m.chart2() : '', stats: m.stats ? m.stats.map(x => ({ v: x[0], l: x[1], c: x[2] || '' })) : '',
          tab: !!m.cols, cols: (m.cols || []).map((h, j) => ({ v: h, cls: m.rows && /^[!]?[\d$,.%+-]+$/.test(m.rows[0][j]) ? 'num' : '' })), rows: (m.rows || []).map(r => ({ c: r.map(cell) })) };
      }),
      thinking: s.playing && nextK === 'a' && n > 0 && cur.steps[n - 1].k !== 'u' || (s.playing && nextK === 't' && n > 0 && cur.steps[n - 1].k === 'u'),
      footText: s.playing ? 'NexQL is answering…' : 'Ask a follow-up…',
      replay: () => { this.started = true; this.play(s.si); }
    };
  }
}

Component.defaultProps = {"theme":"system","motion":true};
Component.displayName = "McpHome";
Component.__tpl = function (v, self) { return h("div", {"class": `th site-mcp ${v.rootCls ?? ""}`, "style": "min-height: 100vh; overflow-x: clip"}, "\n\n", h(Header, {"site": "mcp", "active": "", "theme": v.theme, "onTheme": v.setTheme, "inPage": true}), "\n\n", "\n", h("section", {"style": "position: relative; isolation: isolate; max-width: 880px; margin: 0 auto; padding: 120px 28px 40px; text-align: center"}, "\n", h("div", {"aria-hidden": "true", "style": "position: absolute; left: 50%; top: 40px; width: 900px; height: 520px; margin-left: -450px; z-index: -1; border-radius: 50%; background: radial-gradient(closest-side, var(--glow-a), transparent); animation: drift 26s ease-in-out infinite"}), "\n", h("span", {"class": "rv mono", "style": "display: inline-flex; align-items: center; gap: 10px; padding: 6px 14px 6px 10px; border: 1px solid var(--bub-line); border-radius: 999px; font-size: 12.5px; color: var(--muted); background: var(--glass); backdrop-filter: blur(14px)"}, h("span", {"style": "position: relative; width: 7px; height: 7px"}, h("span", {"style": "position: absolute; inset: -3px; border-radius: 50%; background: var(--ok); animation: breathe 3.2s ease-in-out infinite"}), h("span", {"style": "position: absolute; inset: 0; border-radius: 50%; background: var(--ok)"})), h("span", {"style": "color: var(--fg)"}, "v0.8.0"), "runs on your computer · GPL-3.0-only"), "\n", h("h1", {"class": "rv", "style": "margin: 34px 0 0; font-weight: 400; font-size: clamp(44px, 6vw, 80px); line-height: 1.04; letter-spacing: -0.035em; animation-delay: .08s"}, "Ask your Postgres database anything, ", h("span", {"class": "em"}, "in plain English.")), "\n", h("p", {"class": "rv", "style": "margin: 24px auto 0; font-size: 19px; line-height: 1.65; color: var(--muted); max-width: 600px; font-weight: 300; animation-delay: .16s"}, "NexQL connects your AI app to Postgres — on your machine. Changes wait for your approval, and personal data is masked before it reaches the AI."), "\n", h("div", {"class": "rv cmp", "style": "margin: 44px auto 0; max-width: 680px; display: flex; align-items: center; gap: 12px; padding: 10px 10px 10px 22px; border-radius: 26px; border: 1px solid var(--bub-line); background: var(--bub); box-shadow: var(--shadow-2); text-align: left; transition: border-color .3s, box-shadow .3s; animation-delay: .24s"}, "\n", h("button", {"class": "cmpb", "onClick": v.send, "aria-label": `Play this conversation below: ${v.q0 ?? ""}`}, v.q0), "\n", h("button", {"class": "tb bp", "onClick": v.send, "aria-label": "Play", "style": "width: 46px; height: 46px; border-radius: 16px; padding: 0; font-size: 18px; display: flex; align-items: center; justify-content: center"}, "↑"), "\n"), "\n", h("div", {"class": "rv", "style": "margin-top: 18px; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; animation-delay: .3s"}, "\n", (v.chips || []).map(($c, $$k) => h(Fragment, { key: $$k }, h("button", {"class": "reply", "onClick": $c.go, "aria-pressed": $c.on}, $c.t))), "\n"), "\n", h("p", {"class": "rv mono", "style": "margin: 26px 0 0; font-size: 12.5px; color: var(--faint); animation-delay: .36s"}, "Sample sessions with sample data — the real conversation happens in your AI app."), "\n"), "\n\n", "\n", h("section", {"id": "session", "style": "max-width: 900px; margin: 0 auto; padding: 40px 28px 0; scroll-margin-top: 80px"}, "\n", h("div", {"class": "cw rv"}, "\n", h("div", {"class": "cw-bar"}, "\n", h("span", {"class": "cw-dots", "aria-hidden": "true"}, h("i", null), h("i", null), h("i", null)), "\n", h("span", {"class": "cw-conn"}, h("b", null), `nexql · ${v.db ?? ""} · read-only`), "\n", h("label", {"class": "cw-pick"}, h("span", {"style": "position: absolute; left: -9999px"}, "Session"), h("select", {"onChange": v.pickSel, "value": v.si}, (v.sessions || []).map(($o, $$k) => h(Fragment, { key: $$k }, h("option", {"value": $o.i, "selected": $o.on}, $o.t))))), "\n"), "\n", h("div", {"class": "cw-body", "onScroll": v.onScroll, "role": "log", "aria-live": "polite", "aria-label": "Sample conversation"}, "\n", (v.msgs || []).map(($m, $$k) => h(Fragment, { key: $$k }, "\n", ($m.isU) ? h(Fragment, null, h("div", {"class": "cw-row me"}, h("div", {"class": "bub-me"}, $m.t), h("span", {"class": "ava"}, "you"))) : null, "\n", ($m.isTool) ? h(Fragment, null, h("details", {"class": "cw-tool"}, h("summary", null, h("span", {"class": `cw-ring ${$m.ring ?? ""}`}, $m.check), h("span", {"class": "cw-tn"}, $m.tool), h("span", {"class": "cw-why"}, $m.why), h("span", {"class": "cw-out"}, $m.out), ($m.sql) ? h(Fragment, null, h("span", {"class": "cw-chev", "aria-hidden": "true"}, "›")) : null), ($m.sql) ? h(Fragment, null, h("pre", {"class": "cw-sql"}, $m.sql)) : null)) : null, "\n", ($m.isA) ? h(Fragment, null, h("div", {"class": "cw-row"}, h("span", {"class": "ava"}, h("img", {"src": "/assets/nexql-mark.png", "alt": "NexQL", "width": "18", "height": "18", "style": "width: 18px; height: 18px"})), h("div", {"class": "bub"}, "\n", ($m.t) ? h(Fragment, null, h("span", null, $m.t)) : null, "\n", ($m.chart) ? h(Fragment, null, h("div", {"class": "cw-chart", "dangerouslySetInnerHTML": $m.chart})) : null, "\n", ($m.stats) ? h(Fragment, null, h("div", {"class": "cw-stats"}, ($m.stats || []).map(($st, $$k) => h(Fragment, { key: $$k }, h("div", {"class": "cw-stat"}, h("b", {"class": $st.c}, $st.v), h("span", null, $st.l)))))) : null, "\n", ($m.tab) ? h(Fragment, null, h("div", {"class": "cw-tabw"}, h("table", {"class": "cw-tab"}, h("thead", null, h("tr", null, ($m.cols || []).map(($h, $$k) => h(Fragment, { key: $$k }, h("th", {"class": $h.cls}, $h.v))))), h("tbody", null, ($m.rows || []).map(($r, $$k) => h(Fragment, { key: $$k }, h("tr", null, ($r.c || []).map(($d, $$k) => h(Fragment, { key: $$k }, h("td", {"class": $d.cls}, $d.v)))))))))) : null, "\n", ($m.code) ? h(Fragment, null, h("pre", {"class": "cw-code"}, $m.code)) : null, "\n", ($m.t2) ? h(Fragment, null, h("span", null, $m.t2)) : null, "\n", ($m.chart2) ? h(Fragment, null, h("div", {"class": "cw-chart", "dangerouslySetInnerHTML": $m.chart2})) : null, "\n", ($m.note) ? h(Fragment, null, h("span", {"class": "cw-note"}, $m.note)) : null, "\n", ($m.cta) ? h(Fragment, null, h("div", {"style": "display: flex; gap: 10px; flex-wrap: wrap"}, h("a", {"class": "tb bp mag", "onMouseMove": v.mag, "onMouseLeave": v.unmag, "href": R("McpTour.dc.html"), "style": "padding: 12px 18px; border-radius: 999px; font-weight: 600; font-size: 14.5px"}, "Let’s set it up →"), h("a", {"class": "tb bs", "href": R("McpTour.dc.html#watch"), "style": "padding: 12px 16px; border-radius: 999px; font-weight: 500; font-size: 14.5px"}, "▶ Watch the setup"))) : null, "\n"))) : null, "\n")), "\n", (v.thinking) ? h(Fragment, null, h("div", {"class": "cw-row"}, h("span", {"class": "ava"}, h("img", {"src": "/assets/nexql-mark.png", "alt": "", "width": "18", "height": "18", "style": "width: 18px; height: 18px"})), h("span", {"class": "dots", "aria-label": "Thinking"}, h("i", null), h("i", null), h("i", null)))) : null, "\n"), "\n", h("div", {"class": "cw-foot"}, h("span", {"class": "cw-fake"}, v.footText), h("button", {"class": "tb bs", "onClick": v.replay, "style": "padding: 10px 14px; border-radius: 14px; font: 500 12.5px 'JetBrains Mono', monospace; white-space: nowrap"}, "↻ Replay")), "\n"), "\n", h("p", {"class": "mono", "style": "margin: 14px 0 0; text-align: center; font-size: 12px; color: var(--faint)"}, "Sample data. Tool names and behaviour are NexQL’s own — tap a tool call to see its SQL."), "\n"), "\n\n", h(Speed, {"site": "mcp"}), "\n\n", h(NextStep, {"href": "McpTour.dc.html", "title": "Five minutes from now,", "em": "it answers in English.", "sub": "Tell the setup chat which app you use — it adapts, and writes the exact command and config for you.", "cta": "Start the setup chat", "pad": "160px 28px 140px", "inPage": true}), "\n", h(Footer, {"site": "mcp", "inPage": true}), "\n"); };
export default Component;
