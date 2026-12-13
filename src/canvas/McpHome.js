// Generated from the NexQL design canvas (McpHome.dc.html) by dc2preact. Edit the canvas or this file, not both.
import { h, Fragment } from 'preact';
import { DCLogic, R, brandOf } from './runtime.js';
import Header from './Header.js';
import NextStep from './NextStep.js';
import Footer from './Footer.js';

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
        T('search_schema', 'sessions, page views, checkout', 'web_sessions, checkout_events, orders'),
        T('run_select', 'sessions and checkouts by hour', '10 rows · 62 ms', "SELECT date_trunc('hour', s.started_at) AS hour,\n       count(*) AS sessions,\n       count(*) FILTER (WHERE s.reached_checkout) AS checkouts,\n       count(o.id) AS orders\nFROM web_sessions s\nLEFT JOIN orders o ON o.session_id = s.id\nWHERE s.started_at >= '2026-12-12 13:00'\n  AND s.started_at <  '2026-12-12 18:00'\nGROUP BY 1 ORDER BY 1;"),
        { k: 'a', t: 'Traffic was normal — about 4,100 sessions an hour all afternoon. Orders weren’t: from 14:00 to 17:00 they fell to a sixth of the usual rate, even though people still reached checkout.', cols: ['hour', 'sessions', 'checkouts', 'orders'], rows: [['13:00', '4,182', '311', '268'], ['14:00', '4,096', '297', '!41'], ['15:00', '4,231', '305', '!33'], ['16:00', '4,150', '288', '!36'], ['17:00', '4,207', '296', '254']] },
        { k: 'u', t: 'So something broke inside checkout. Which step?' },
        T('run_select', 'checkout errors, 14:00–17:00', '3 rows · 38 ms', "SELECT step, error_code, device, count(*) AS errors\nFROM checkout_events\nWHERE status = 'error'\n  AND created_at >= '2026-12-12 14:00'\n  AND created_at <  '2026-12-12 17:00'\nGROUP BY 1, 2, 3\nORDER BY errors DESC\nLIMIT 3;"),
        { k: 'a', t: 'Nearly all of it is one error, on the payment step, on every device:', cols: ['step', 'error_code', 'device', 'errors'], rows: [['payment', '!card_tokenize_timeout', 'mobile', '2,914'], ['payment', '!card_tokenize_timeout', 'desktop', '611'], ['shipping', 'address_invalid', 'mobile', '47']], t2: 'The first one is at 14:02 and the last at 16:58. Before 14:00 there were 12 all day.' },
        { k: 'u', t: 'Did we ship anything around 14:00?' },
        T('search_schema', 'deploys, releases', 'app_releases'),
        T('run_select', 'yesterday’s releases', '2 rows · 9 ms', "SELECT version, deployed_at, notes\nFROM app_releases\nWHERE deployed_at::date = '2026-12-12'\nORDER BY deployed_at;"),
        { k: 'a', t: 'Yes — and the window matches exactly:', cols: ['version', 'deployed_at', 'notes'], rows: [['v4.12.0', '13:58', 'new card form'], ['v4.12.1', '16:55', 'revert card form timeout']], t2: 'The new card form timed out while tokenizing cards until it was reverted. At the usual rate of about 260 orders an hour, those three hours cost roughly 670 orders. Traffic wasn’t the problem.' }
      ] },
      { t: 'Slow orders page', db: 'shop_prod', q: 'The admin orders page takes 8 seconds since this morning. Why?', steps: [
        { k: 'u', t: 'The admin orders page takes 8 seconds to load since this morning. Can you see why?' },
        T('slow_queries', 'slowest statements by mean time', '1 stands out · 7.9 s mean'),
        T('deep_plan_analysis', 'EXPLAIN ANALYZE on that statement', 'Seq Scan · 4.1M rows · 7.8 s', "SELECT o.id, o.created_at, o.total, c.email\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nWHERE o.status = 'pending'\nORDER BY o.created_at DESC\nLIMIT 50;"),
        T('index_usage', 'indexes on orders', '4 indexes · none on status'),
        T('run_select', 'this morning’s migrations', '2 rows · 6 ms', "SELECT version, name, applied_at\nFROM schema_migrations\nWHERE applied_at >= current_date\nORDER BY applied_at;"),
        { k: 'a', t: 'The page asks for the 50 newest pending orders, and Postgres now reads all 4.1 million orders to find them:', code: "Limit  (actual time=7812..7812 rows=50)\n  ->  Sort  (Sort Key: o.created_at DESC)\n        ->  Seq Scan on orders o  (rows=4,118,402)\n              Filter: (status = 'pending')", t2: 'Until this morning it used orders_status_created_idx. Migration 20261213_0610 drop_unused_indexes removed it — the page runs rarely, so the index looked unused.' },
        { k: 'u', t: 'Can you put it back?' },
        T('check_ddl_safety', 'checking the CREATE INDEX for locks', 'safe · no write lock'),
        { k: 'a', t: 'I’m connected read-only, so I won’t run it myself. This rebuilds it without blocking writes:', code: 'CREATE INDEX CONCURRENTLY orders_status_created_idx\n  ON orders (status, created_at DESC);', t2: 'Run it from your migration tool — and keep the index out of the next cleanup. Or switch this profile to admin mode and ask again; I’ll use create_index_concurrently.' }
      ] },
      { t: 'Top customers, masked', db: 'shop_prod', q: 'Who were our top 5 customers by spend this month?', steps: [
        { k: 'u', t: 'Who were our top 5 customers by spend this month?' },
        T('search_schema', 'customers, orders', 'customers, orders'),
        T('run_select', 'spend per customer this month', '5 rows · 44 ms · 2 columns masked', "SELECT c.full_name, c.email,\n       count(*)     AS orders,\n       sum(o.total) AS spend\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nWHERE o.created_at >= date_trunc('month', now())\nGROUP BY c.id\nORDER BY spend DESC\nLIMIT 5;"),
        { k: 'a', t: 'Here they are. Names and emails stayed on your machine — they reached me as <redacted>.', cols: ['full_name', 'email', 'orders', 'spend'], rows: [['<redacted>', '<redacted>', '23', '$4,812.40'], ['<redacted>', '<redacted>', '17', '$3,960.15'], ['<redacted>', '<redacted>', '31', '$3,744.90'], ['<redacted>', '<redacted>', '9', '$3,205.00'], ['<redacted>', '<redacted>', '14', '$2,988.75']] },
        { k: 'u', t: 'Can you just give me their emails? I want to send them a thank-you.' },
        { k: 'a', t: 'I never saw them — they were masked before they reached me. Run the same query in your SQL client and the emails will be there; they just don’t pass through the AI.', code: "SELECT c.full_name, c.email, sum(o.total) AS spend\nFROM orders o JOIN customers c ON c.id = o.customer_id\nWHERE o.created_at >= date_trunc('month', now())\nGROUP BY c.id ORDER BY spend DESC LIMIT 5;", t2: 'If this were a test database with fake people, you could set personal_data_heuristics = false for its profile.' }
      ] },
      { t: 'Questions about NexQL', db: 'shop_prod', q: 'Does my data leave my computer?', steps: [
        { k: 'u', t: 'Does my data leave my computer?' },
        { k: 'a', t: 'I run on your machine and talk straight to your database. Your AI provider only sees the tables I describe and the rows I return — already masked.' },
        { k: 'u', t: 'Can you change anything?' },
        { k: 'a', t: 'Not unless you let me. Every query runs inside BEGIN READ ONLY. Writing is a switch you turn on per profile — and superuser logins stay read-only even then.' },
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
Component.__tpl = function (v, self) { return h("div", {"class": `th site-mcp ${v.rootCls ?? ""}`, "style": "min-height: 100vh; overflow-x: clip"}, "\n\n", h(Header, {"site": "mcp", "active": "", "theme": v.theme, "onTheme": v.setTheme, "inPage": true}), "\n\n", "\n", h("section", {"style": "position: relative; isolation: isolate; max-width: 880px; margin: 0 auto; padding: 120px 28px 40px; text-align: center"}, "\n", h("div", {"aria-hidden": "true", "style": "position: absolute; left: 50%; top: 40px; width: 900px; height: 520px; margin-left: -450px; z-index: -1; border-radius: 50%; background: radial-gradient(closest-side, var(--glow-a), transparent); animation: drift 26s ease-in-out infinite"}), "\n", h("span", {"class": "rv mono", "style": "display: inline-flex; align-items: center; gap: 10px; padding: 6px 14px 6px 10px; border: 1px solid var(--bub-line); border-radius: 999px; font-size: 12.5px; color: var(--muted); background: var(--glass); backdrop-filter: blur(14px)"}, h("span", {"style": "position: relative; width: 7px; height: 7px"}, h("span", {"style": "position: absolute; inset: -3px; border-radius: 50%; background: var(--ok); animation: breathe 3.2s ease-in-out infinite"}), h("span", {"style": "position: absolute; inset: 0; border-radius: 50%; background: var(--ok)"})), h("span", {"style": "color: var(--fg)"}, "v0.6.0"), "runs on your computer · GPL-3.0-only"), "\n", h("h1", {"class": "rv", "style": "margin: 34px 0 0; font-weight: 400; font-size: clamp(44px, 6vw, 80px); line-height: 1.04; letter-spacing: -0.035em; animation-delay: .08s"}, "Ask your Postgres database anything, ", h("span", {"class": "em"}, "in plain English.")), "\n", h("p", {"class": "rv", "style": "margin: 24px auto 0; font-size: 19px; line-height: 1.65; color: var(--muted); max-width: 600px; font-weight: 300; animation-delay: .16s"}, "NexQL connects your AI app to Postgres — on your machine, read-only by default, with personal data masked before it reaches the AI."), "\n", h("div", {"class": "rv cmp", "style": "margin: 44px auto 0; max-width: 680px; display: flex; align-items: center; gap: 12px; padding: 10px 10px 10px 22px; border-radius: 26px; border: 1px solid var(--bub-line); background: var(--bub); box-shadow: var(--shadow-2); text-align: left; transition: border-color .3s, box-shadow .3s; animation-delay: .24s"}, "\n", h("button", {"class": "cmpb", "onClick": v.send, "aria-label": `Play this conversation below: ${v.q0 ?? ""}`}, v.q0), "\n", h("button", {"class": "tb bp", "onClick": v.send, "aria-label": "Play", "style": "width: 46px; height: 46px; border-radius: 16px; padding: 0; font-size: 18px; display: flex; align-items: center; justify-content: center"}, "↑"), "\n"), "\n", h("div", {"class": "rv", "style": "margin-top: 18px; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; animation-delay: .3s"}, "\n", (v.chips || []).map(($c, $$k) => h(Fragment, { key: $$k }, h("button", {"class": "reply", "onClick": $c.go, "aria-pressed": $c.on}, $c.t))), "\n"), "\n", h("p", {"class": "rv mono", "style": "margin: 26px 0 0; font-size: 12.5px; color: var(--faint); animation-delay: .36s"}, "Sample sessions with sample data — the real conversation happens in your AI app."), "\n"), "\n\n", "\n", h("section", {"id": "session", "style": "max-width: 900px; margin: 0 auto; padding: 40px 28px 0; scroll-margin-top: 80px"}, "\n", h("div", {"class": "cw rv"}, "\n", h("div", {"class": "cw-bar"}, "\n", h("span", {"class": "cw-dots", "aria-hidden": "true"}, h("i", null), h("i", null), h("i", null)), "\n", h("span", {"class": "cw-conn"}, h("b", null), `nexql · ${v.db ?? ""} · read-only`), "\n", h("label", {"class": "cw-pick"}, h("span", {"style": "position: absolute; left: -9999px"}, "Session"), h("select", {"onChange": v.pickSel, "value": v.si}, (v.sessions || []).map(($o, $$k) => h(Fragment, { key: $$k }, h("option", {"value": $o.i, "selected": $o.on}, $o.t))))), "\n"), "\n", h("div", {"class": "cw-body", "onScroll": v.onScroll, "role": "log", "aria-live": "polite", "aria-label": "Sample conversation"}, "\n", (v.msgs || []).map(($m, $$k) => h(Fragment, { key: $$k }, "\n", ($m.isU) ? h(Fragment, null, h("div", {"class": "cw-row me"}, h("div", {"class": "bub-me"}, $m.t), h("span", {"class": "ava"}, "you"))) : null, "\n", ($m.isTool) ? h(Fragment, null, h("details", {"class": "cw-tool"}, h("summary", null, h("span", {"class": `cw-ring ${$m.ring ?? ""}`}, $m.check), h("span", {"class": "cw-tn"}, $m.tool), h("span", {"class": "cw-why"}, $m.why), h("span", {"class": "cw-out"}, $m.out), ($m.sql) ? h(Fragment, null, h("span", {"class": "cw-chev", "aria-hidden": "true"}, "›")) : null), ($m.sql) ? h(Fragment, null, h("pre", {"class": "cw-sql"}, $m.sql)) : null)) : null, "\n", ($m.isA) ? h(Fragment, null, h("div", {"class": "cw-row"}, h("span", {"class": "ava"}, h("img", {"src": "/assets/nexql-mark.png", "alt": "NexQL", "width": "18", "height": "18", "style": "width: 18px; height: 18px"})), h("div", {"class": "bub"}, "\n", ($m.t) ? h(Fragment, null, h("span", null, $m.t)) : null, "\n", ($m.tab) ? h(Fragment, null, h("div", {"class": "cw-tabw"}, h("table", {"class": "cw-tab"}, h("thead", null, h("tr", null, ($m.cols || []).map(($h, $$k) => h(Fragment, { key: $$k }, h("th", {"class": $h.cls}, $h.v))))), h("tbody", null, ($m.rows || []).map(($r, $$k) => h(Fragment, { key: $$k }, h("tr", null, ($r.c || []).map(($d, $$k) => h(Fragment, { key: $$k }, h("td", {"class": $d.cls}, $d.v)))))))))) : null, "\n", ($m.code) ? h(Fragment, null, h("pre", {"class": "cw-code"}, $m.code)) : null, "\n", ($m.t2) ? h(Fragment, null, h("span", null, $m.t2)) : null, "\n", ($m.note) ? h(Fragment, null, h("span", {"class": "cw-note"}, $m.note)) : null, "\n", ($m.cta) ? h(Fragment, null, h("div", {"style": "display: flex; gap: 10px; flex-wrap: wrap"}, h("a", {"class": "tb bp mag", "onMouseMove": v.mag, "onMouseLeave": v.unmag, "href": R("McpTour.dc.html"), "style": "padding: 12px 18px; border-radius: 999px; font-weight: 600; font-size: 14.5px"}, "Let’s set it up →"), h("a", {"class": "tb bs", "href": R("McpTour.dc.html#watch"), "style": "padding: 12px 16px; border-radius: 999px; font-weight: 500; font-size: 14.5px"}, "▶ Watch the setup"))) : null, "\n"))) : null, "\n")), "\n", (v.thinking) ? h(Fragment, null, h("div", {"class": "cw-row"}, h("span", {"class": "ava"}, h("img", {"src": "/assets/nexql-mark.png", "alt": "", "width": "18", "height": "18", "style": "width: 18px; height: 18px"})), h("span", {"class": "dots", "aria-label": "Thinking"}, h("i", null), h("i", null), h("i", null)))) : null, "\n"), "\n", h("div", {"class": "cw-foot"}, h("span", {"class": "cw-fake"}, v.footText), h("button", {"class": "tb bs", "onClick": v.replay, "style": "padding: 10px 14px; border-radius: 14px; font: 500 12.5px 'JetBrains Mono', monospace; white-space: nowrap"}, "↻ Replay")), "\n"), "\n", h("p", {"class": "mono", "style": "margin: 14px 0 0; text-align: center; font-size: 12px; color: var(--faint)"}, "Sample data. Tool names and behaviour are NexQL’s own — tap a tool call to see its SQL."), "\n"), "\n\n", h(NextStep, {"href": "McpTour.dc.html", "title": "Five minutes from now,", "em": "it answers in English.", "sub": "Tell the setup chat which app you use — it adapts, and writes the exact command and config for you.", "cta": "Start the setup chat", "pad": "160px 28px 140px", "inPage": true}), "\n", h(Footer, {"site": "mcp", "inPage": true}), "\n"); };
export default Component;
