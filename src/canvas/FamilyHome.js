// Generated from the NexQL design canvas (FamilyHome.dc.html) by dc2preact. Edit the canvas or this file, not both.
import { h, Fragment } from 'preact';
import { DCLogic, R, brandOf } from './runtime.js';
import Header from './Header.js';
import Footer from './Footer.js';

// Plays a product scene: "t<i>" types line i, "w<ms>" waits, "p<n>" shows phase n, "f" fades out, "r" starts over.
// Pauses while off screen or in a background tab; runs faster while the pointer is on its tile.
function playScene(el) {
  const seq = (el.getAttribute('data-seq') || '').trim().split(/\s+/);
  const lines = Array.from(el.querySelectorAll('.fh-tl')), lens = lines.map(l => l.textContent.length);
  const parts = Array.from(el.querySelectorAll('[data-show],[data-only]')), tile = el.closest('.fh-tile');
  let i = 0, wait = 0, li = -1, ch = 0, seen = !('IntersectionObserver' in window);
  const io = seen ? null : new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; });
  if (io) io.observe(el);
  const phase = (n) => { el.setAttribute('data-p', n); parts.forEach(x => { const sh = x.getAttribute('data-show'), on = sh != null ? +sh <= n : +x.getAttribute('data-only') === n; x.classList.toggle('on', on); }); };
  const reset = () => { lines.forEach(l => { l.style.setProperty('--n', '0'); l.classList.remove('cur'); }); phase(0); el.classList.remove('out'); i = 0; li = -1; };
  el.classList.add('run'); reset();
  const STEP = 45, timer = setInterval(() => {
    if (!seen || document.hidden) return;
    const fast = tile && tile.matches(':hover') ? 2.5 : 1;
    if (li >= 0) {
      ch = Math.min(lens[li], ch + fast);
      lines[li].style.setProperty('--n', String(Math.floor(ch)));
      if (ch >= lens[li]) { lines[li].classList.remove('cur'); li = -1; }
      return;
    }
    if (wait > 0) { wait -= STEP * fast; return; }
    const op = seq[i++] || 'r', v = +op.slice(1);
    if (op[0] === 't' && lines[v]) { li = v; ch = 0; lines[v].classList.add('cur'); }
    else if (op[0] === 'w') wait = v;
    else if (op[0] === 'p') phase(v);
    else if (op[0] === 'f') el.classList.add('out');
    else reset();
  }, STEP);
  return () => { clearInterval(timer); if (io) io.disconnect(); };
}

class Component extends DCLogic {
  brand() { return brandOf(this); }
  constructor(p) {
    super(p);
    this.state = { pr: 0, auto: true };
    // a ripple from the pointer on every press; skipped when motion is off
    this.press = (e) => {
      const el = e.currentTarget, fx = el && el.querySelector('.fh-fx');
      if (!fx || !fx.animate || this.props.motion === false) return;
      try { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (err) { /* no media queries */ }
      const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, s = document.createElement('span');
      s.className = 'fh-rip';
      s.style.cssText = 'left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px;width:' + d + 'px;height:' + d + 'px';
      fx.appendChild(s);
      s.animate([{ transform: 'scale(0)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => s.remove();
    };
    // the hero orbit leans a little toward the pointer
    this.tilt = (e) => {
      const el = e.currentTarget, o = el.querySelector('.fh-orbit'), r = el.getBoundingClientRect();
      if (!o) return;
      o.style.setProperty('--px', ((e.clientX - r.left - r.width / 2) * -0.04).toFixed(1) + 'px');
      o.style.setProperty('--py', ((e.clientY - r.top - r.height / 2) * -0.04).toFixed(1) + 'px');
    };
    this.untilt = (e) => { const o = e.currentTarget.querySelector('.fh-orbit'); if (o) { o.style.setProperty('--px', '0px'); o.style.setProperty('--py', '0px'); } };
  }
  componentDidMount() {
    this.iv = setInterval(() => { if (this.state.auto && !document.hidden) this.setState({ pr: (this.state.pr + 1) % 4 }); }, 7000);
    let calm = this.props.motion === false;
    try { calm = calm || window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (err) { /* no media queries */ }
    this.stops = calm || !this.base ? [] : Array.from(this.base.querySelectorAll('.fh-scene')).map(playScene);
  }
  componentWillUnmount() { clearInterval(this.iv); (this.stops || []).forEach(f => f()); }
  renderVals() {
    const B = this.brand(), s = this.state;
    const PC = { vsc: '#c2569a', mcp: '#5b78e6', desk: '#1f9bb3', themes: '#b84a2a' };
    const P = [
      ['vsc', 'NexQL for VS Code', 'Postgres in the editor you already use.', 'VS Code extension · v2.4.0 · MIT core', 'Main.dc.html'],
      ['mcp', 'NexQL MCP', 'Your AI apps can read your database. Writes stay off until you turn them on.', 'MCP server · v0.6.0 · GPL-3.0-only', 'McpHome.dc.html'],
      ['desk', 'NexQL Desktop', 'A fast, native Postgres workbench that opens in READ.', 'Native app · public beta · v0.1', 'DeskHome.dc.html'],
      ['themes', 'NexQL Themes', 'Colour themes made for reading SQL, day and night.', 'VS Code themes · 39 themes · MIT', 'ThemesHome.dc.html']];
    const PR = [
      ['Writing is a deliberate step', 'Reading a database should never be the risky part. Where a NexQL tool can change data, it makes that a choice you make on purpose.',
        [['vsc', 'NexQL for VS Code', 'Read-only mode blocks writes on any connection, and the bundled MCP server is read-only until you say otherwise.'], ['mcp', 'NexQL MCP', 'Every connection runs read-only; changing data is a switch you turn on, and superuser logins stay read-only.'], ['desk', 'NexQL Desktop', 'Every connection opens in READ — checked in the app and by a read-only transaction on the server. A profile’s ceiling can keep it there.']]],
      ['Your data stays put', 'The tools run where you are. What leaves your machine is the question, not the rows.',
        [['mcp', 'NexQL MCP', 'Runs on your computer and connects straight to your database; columns that look like personal data reach the AI as <redacted>.'], ['desk', 'NexQL Desktop', 'Prompts pass a privacy boundary (literals scrubbed, rows never sent); history and the audit log are encrypted on disk.']]],
      ['See it before it runs', 'You should never have to guess what a tool is about to do to your data.',
        [['vsc', 'NexQL for VS Code', 'Production connections get tinted chrome, and risky statements get a scored second look before they run.'], ['desk', 'NexQL Desktop', 'Cell edits and guided dialogs show the exact SQL first; SQL the assistant proposes runs only after you approve it.'], ['mcp', 'NexQL MCP', 'New databases are added read-only, and you type the password on your own machine — never in the chat.']]],
      ['Open by default', 'You can read every line that touches your database, and keep using it.',
        [['vsc', 'NexQL for VS Code', 'MIT-licensed core, released weekly.'], ['mcp', 'NexQL MCP', 'GPL-3.0-only, on GitHub.'], ['desk', 'NexQL Desktop', 'Apache-2.0 OR GPL-3.0-only.'], ['themes', 'NexQL Themes', 'MIT.']]]];
    // real token colours from four NexQL themes (themes/*.json): name, background, foreground, keyword, function, number, comment
    const TH = [['Mute Dark', '#0B0E14', '#E6EDF3', '#7688B8', '#C4A4B8', '#7EE8A8', '#586674'], ['Postgres Homage Dark', '#121C28', '#EDE8DF', '#8CB4D9', '#6BB3E8', '#D9A032', '#5A6F82'],
      ['Paper White', '#FFFFFF', '#111111', '#0033CC', '#990066', '#006600', '#777777'], ['Sage Day', '#F0F3EC', '#262A26', '#5E6B58', '#0F766E', '#A16207', '#9AA293']];
    return { ...B, press: this.press, tilt: this.tilt, untilt: this.untilt,
      planets: [['vsc', '6%', '64s', '-6s'], ['mcp', '19%', '48s', '-30s'], ['desk', '32%', '36s', '-14s'], ['themes', '19%', '48s', '-6s']].map(o => ({ pc: PC[o[0]], i: o[1], d: o[2], o: o[3] })),
      products: P.map(p => ({ pc: PC[p[0]], isVsc: p[0] === 'vsc', isMcp: p[0] === 'mcp', isDesk: p[0] === 'desk', isThemes: p[0] === 'themes', name: p[1], line: p[2], tag: p[3], href: p[4] })),
      thm: TH.map((t, i) => ({ i, name: 'NexQL ' + t[0], bg: t[1], fg: t[2], kw: t[3], fn: t[4], num: t[5], cm: t[6], tl: i === 0 ? 'fh-tl' : '' })),
      pr: PR.map((x, i) => { const on = i === s.pr; return { n: '0' + (i + 1), t: x[0], why: x[1], on, open: on ? 'true' : 'false', id: 'fh-pr-' + i, bid: 'fh-prb-' + i,
        go: () => this.setState({ pr: i, auto: false }), keep: x[2].map(h => ({ pc: PC[h[0]] })), how: x[2].map(h => ({ pc: PC[h[0]], p: h[1], t: h[2] })),
        anim: on && s.auto ? (s.pr % 2 ? 'fhfill2' : 'fhfill') + ' 7s linear both' : 'none' }; }),
      nodes: [['vsc', 'VS Code', 'Main.dc.html'], ['mcp', 'MCP', 'McpHome.dc.html'], ['desk', 'Desktop', 'DeskHome.dc.html'], ['themes', 'Themes', 'ThemesHome.dc.html']].map((n, i) => ({ pc: PC[n[0]], n: n[1], href: n[2], x: (i * 100 / 3).toFixed(3) + '%', dl: (i * 2) + 's' })),
      fit: [['nexql-conn · nexql-policy · nexql-index', 'One Rust core', 'NexQL Desktop is built on the crates that power NexQL MCP: connections, the read-only policy, the schema index and the tools.'],
        ['~/.config/nexql/config.toml', 'One connection file', 'Desktop shares its connection profiles with nexql-mcp, and the VS Code extension can start nexql-mcp with its saved connections.'],
        ['nexql-desktop attach', 'AI apps, invited in', 'AI tools reach Desktop’s open connections read-only, and each new program waits until you approve it.']].map(f => ({ k: f[0], t: f[1], d: f[2] }))
    };
  }
}

Component.defaultProps = {"theme":"system","motion":true};
Component.displayName = "FamilyHome";
Component.__tpl = function (v, self) { return h("div", {"class": `th ${v.rootCls ?? ""}`, "style": "min-height: 100vh; overflow-x: clip"}, "\n\n", h(Header, {"site": "home", "active": "", "theme": v.theme, "onTheme": v.setTheme, "inPage": true}), "\n\n", "\n", h("section", {"class": "fh-hero", "onMouseMove": v.tilt, "onMouseLeave": v.untilt}, "\n", h("div", {"class": "fh-orbit", "aria-hidden": "true"}, "\n", h("div", {"class": "fh-ring", "style": "--i: 6%"}), h("div", {"class": "fh-ring", "style": "--i: 19%"}), h("div", {"class": "fh-ring", "style": "--i: 32%"}), "\n", (v.planets || []).map(($o, $$k) => h(Fragment, { key: $$k }, h("div", {"class": "fh-arm", "style": `--i: ${$o.i ?? ""}; --d: ${$o.d ?? ""}; --o: ${$o.o ?? ""}; --pc: ${$o.pc ?? ""}`}, h("span", {"class": "fh-pl"})))), "\n"), "\n", h("div", {"class": "fh-hcopy enter"}, "\n", h("span", {"class": "fh-eye"}, "NexQL · open-source PostgreSQL tools"), "\n", h("h1", {"class": "fh-h1"}, "Postgres tools that ", h("span", {"class": "em"}, "ask before they write.")), "\n", h("p", {"class": "fh-lede"}, "Four tools, one set of promises. Pick the one that fits where you already work."), "\n", h("div", {"style": "display: flex; gap: 12px; flex-wrap: wrap; justify-content: center"}, h("a", {"class": "tb bp mag fh-cta", "onMouseMove": v.mag, "onMouseLeave": v.unmag, "onPointerDown": v.press, "href": R("#products"), "style": "padding: 14px 24px; border-radius: 12px; font-weight: 600; font-size: 15px"}, h("span", {"class": "fh-fx", "aria-hidden": "true"}), "Browse the tools"), h("a", {"class": "tb bs fh-cta", "onPointerDown": v.press, "href": R("#principles"), "style": "padding: 14px 22px; border-radius: 12px; font-size: 15px"}, h("span", {"class": "fh-fx", "aria-hidden": "true"}), "Our promises")), "\n", h("span", {"class": "fh-cue", "aria-hidden": "true"}, h("span", null)), "\n"), "\n"), "\n\n", "\n", h("section", {"id": "products", "class": "fh-sec", "style": "padding-top: 120px"}, "\n", h("div", {"class": "fh-head sr"}, h("span", {"class": "fh-eye"}, "The catalog"), h("h2", {"class": "fh-h2"}, "Four tools. ", h("span", {"class": "em"}, "Pick where you work."))), "\n", h("div", {"class": "fh-cat"}, "\n", (v.products || []).map(($p, $$k) => h(Fragment, { key: $$k }, "\n", h("a", {"class": "fh-tile sr", "href": R($p.href), "onMouseMove": v.lit, "onPointerDown": v.press, "style": `--pc: ${$p.pc ?? ""}`}, "\n", h("span", {"class": "fh-fx", "aria-hidden": "true"}), "\n", h("div", {"class": "fh-vis", "aria-hidden": "true"}, "\n", ($p.isVsc) ? h(Fragment, null, h("div", {"class": "fh-glyph fh-ed fh-scene", "data-seq": "w600 t0 t1 t2 w500 p1 w1400 p2 w2400 f w600 r"}, h("div", {"class": "fh-bar"}, h("span", {"class": "fh-d3"}), h("span", {"class": "fh-d3"}), h("span", {"class": "fh-d3"}), h("span", {"style": "margin-left: 6px"}, "cleanup.sql"), h("span", {"class": "fh-chip"}, "PROD")), h("div", {"class": "fh-code fh-src fh-stripe"}, h("div", {"class": "fh-cl"}, h("span", {"class": "fh-gn"}, "1"), h("span", {"class": "fh-tl"}, h("span", {"class": "fh-sk"}, "DELETE FROM"), " orders")), h("div", {"class": "fh-cl"}, h("span", {"class": "fh-gn"}, "2"), h("span", {"class": "fh-tl"}, h("span", {"class": "fh-sk"}, "WHERE"), " placed_at < ", h("span", {"class": "fh-sf"}, "now"), "()")), h("div", {"class": "fh-cl"}, h("span", {"class": "fh-gn"}, "3"), h("span", {"class": "fh-tl"}, "  - ", h("span", {"class": "fh-sk"}, "interval"), " ", h("span", {"class": "fh-ss"}, "'2 years'"), ";"))), h("div", {"class": "fh-look", "data-show": "1"}, h("span", {"class": "fh-lt"}, h("span", {"style": "color: var(--warn)"}, "⚠"), "Second look: this deletes rows on PROD"), h("span", {"class": "fh-btns"}, h("span", {"class": "fh-done", "data-show": "2"}, "✓ nothing ran"), h("span", {"class": "fh-btn fh-cancel"}, "Cancel"), h("span", {"class": "fh-btn"}, "Run anyway"))))) : null, "\n", ($p.isMcp) ? h(Fragment, null, h("div", {"class": "fh-glyph fh-chat fh-scene", "data-seq": "w300 p1 w800 p2 t0 t1 w500 p3 w900 p4 w2800 f w600 r"}, h("span", {"class": "fh-bub fh-me", "data-show": "1"}, "Which orders shipped late?"), h("div", {"class": "fh-call", "data-show": "2"}, h("span", {"class": "fh-tool"}, h("span", {"class": "fh-live"}), "run_select · read-only"), h("div", {"class": "fh-code fh-well"}, h("div", null, h("span", {"class": "fh-tl"}, h("span", {"class": "fh-sk"}, "SELECT"), " id, email ", h("span", {"class": "fh-sk"}, "FROM"), " orders")), h("div", null, h("span", {"class": "fh-tl"}, h("span", {"class": "fh-sk"}, "WHERE"), " shipped_at > due_at;")))), h("span", {"class": "fh-res", "data-show": "3"}, "1042 · ", h("b", null, "<redacted>"), " · +2 days"), h("span", {"class": "fh-bub fh-ai", "data-show": "4"}, "12 orders shipped late. Emails stayed masked."))) : null, "\n", ($p.isDesk) ? h(Fragment, null, h("div", {"class": "fh-glyph fh-ed fh-scene", "data-seq": "w600 t0 t1 t2 w500 p1 w1300 p2 w2600 f w600 r"}, h("div", {"class": "fh-bar"}, h("span", {"class": "fh-d3"}), h("span", {"class": "fh-d3"}), h("span", {"class": "fh-d3"}), h("span", {"style": "margin-left: 6px"}, "prod-replica"), h("span", {"class": "fh-chip"}, h("span", {"class": "fh-live"}), "READ")), h("div", {"class": "fh-code fh-src"}, h("div", {"class": "fh-cl"}, h("span", {"class": "fh-gn"}, "1"), h("span", {"class": "fh-tl"}, h("span", {"class": "fh-sk"}, "UPDATE"), " orders")), h("div", {"class": "fh-cl"}, h("span", {"class": "fh-gn"}, "2"), h("span", {"class": "fh-tl"}, h("span", {"class": "fh-sk"}, "SET"), " status = ", h("span", {"class": "fh-ss"}, "'refunded'"))), h("div", {"class": "fh-cl"}, h("span", {"class": "fh-gn"}, "3"), h("span", {"class": "fh-tl"}, h("span", {"class": "fh-sk"}, "WHERE"), " id = ", h("span", {"class": "fh-sf"}, "1042"), ";"))), h("div", {"class": "fh-prev", "data-show": "1"}, "Preview · ", h("b", null, "1 row"), " · shipped → refunded"), h("div", {"class": "fh-deny", "data-show": "2"}, h("span", {"class": "fh-chip"}, "READ"), "Not run: this tab is read-only"))) : null, "\n", ($p.isThemes) ? h(Fragment, null, h("div", {"class": "fh-glyph fh-thm fh-scene", "data-seq": "w500 t0 t1 t2 w1500 p1 w1700 p2 w1700 p3 w1900 f w600 r"}, h("div", {"class": "fh-stack"}, (v.thm || []).map(($m, $$k) => h(Fragment, { key: $$k }, h("div", {"class": "fh-tc fh-code", "data-only": $m.i, "style": `background: ${$m.bg ?? ""}; color: ${$m.fg ?? ""}; --tk: ${$m.kw ?? ""}; --tf: ${$m.fn ?? ""}; --tn: ${$m.num ?? ""}; --tc: ${$m.cm ?? ""}`}, h("span", {"class": "fh-tname"}, $m.name), h("div", null, h("span", {"class": $m.tl}, h("span", {"class": "fh-tcm"}, "-- big orders"))), h("div", null, h("span", {"class": $m.tl}, h("span", {"class": "fh-tk"}, "SELECT"), " id, ", h("span", {"class": "fh-tf"}, "count"), "(*)")), h("div", null, h("span", {"class": $m.tl}, h("span", {"class": "fh-tk"}, "FROM"), " orders ", h("span", {"class": "fh-tk"}, "WHERE"), " total > ", h("span", {"class": "fh-tnum"}, "100"), ";")))))), h("div", {"class": "fh-tdots", "aria-hidden": "true"}, h("span", null), h("span", null), h("span", null), h("span", null)))) : null, "\n"), "\n", h("div", {"class": "fh-meta"}, "\n", h("div", {"style": "flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px"}, h("span", {"class": "fh-name"}, $p.name), h("span", {"class": "fh-line"}, $p.line), h("span", {"class": "fh-tag"}, $p.tag)), "\n", h("span", {"class": "fh-go", "aria-hidden": "true"}, "→"), "\n"), "\n"), "\n")), "\n"), "\n"), "\n\n", "\n", h("section", {"id": "principles", "class": "fh-sec"}, "\n", h("div", {"class": "fh-head sr"}, h("span", {"class": "fh-eye"}, "Promises"), h("h2", {"class": "fh-h2"}, "Four promises. ", h("span", {"class": "em"}, "Kept the same way everywhere."))), "\n", h("div", {"class": "fh-acc sr"}, "\n", (v.pr || []).map(($x, $$k) => h(Fragment, { key: $$k }, "\n", h("div", {"class": "fh-row", "data-open": $x.open}, "\n", h("button", {"class": "fh-rb", "id": $x.bid, "aria-expanded": $x.on, "aria-controls": $x.id, "onClick": $x.go, "onPointerDown": v.press}, h("span", {"class": "fh-fx", "aria-hidden": "true"}), h("span", {"class": "fh-n"}, $x.n), h("span", {"class": "fh-rt"}, $x.t), h("span", {"class": "fh-keep", "aria-hidden": "true"}, ($x.keep || []).map(($k, $$k) => h(Fragment, { key: $$k }, h("span", {"class": "fh-kd", "style": `--pc: ${$k.pc ?? ""}`})))), h("span", {"class": "fh-plus", "aria-hidden": "true"})), "\n", h("div", {"class": "fh-pane", "id": $x.id, "role": "region", "aria-labelledby": $x.bid}, h("div", {"class": "fh-pin"}, h("div", {"class": "fh-pbody"}, "\n", h("p", {"class": "fh-why"}, $x.why), "\n", h("div", {"class": "fh-how"}, ($x.how || []).map(($w, $$k) => h(Fragment, { key: $$k }, h("div", {"class": "fh-hw", "style": `--pc: ${$w.pc ?? ""}`}, h("span", {"class": "fh-kd", "style": "opacity: 1"}), h("span", null, h("b", null, $w.p), ` — ${$w.t ?? ""}`))))), "\n"))), "\n", h("div", {"class": "fh-prog", "aria-hidden": "true"}, h("span", {"style": `animation: ${$x.anim ?? ""}`})), "\n"), "\n")), "\n"), "\n"), "\n\n", "\n", h("section", {"id": "together", "class": "fh-sec"}, "\n", h("div", {"class": "fh-head sr"}, h("span", {"class": "fh-eye"}, "How they fit"), h("h2", {"class": "fh-h2"}, "Separate tools. ", h("span", {"class": "em"}, "One spine."))), "\n", h("div", {"class": "fh-spine sr"}, "\n", h("div", {"class": "fh-rail"}, h("span", {"class": "fh-clip", "aria-hidden": "true"}, h("span", {"class": "fh-pulse"})), "\n", (v.nodes || []).map(($n, $$k) => h(Fragment, { key: $$k }, h("a", {"class": "fh-node", "href": R($n.href), "style": `left: ${$n.x ?? ""}; --pc: ${$n.pc ?? ""}; --dl: ${$n.dl ?? ""}`}, h("span", {"class": "fh-nd"}), h("span", {"class": "fh-nl"}, $n.n)))), "\n"), "\n"), "\n", h("div", {"class": "fh-facts sr"}, "\n", (v.fit || []).map(($f, $$k) => h(Fragment, { key: $$k }, h("div", {"class": "fh-fact"}, h("span", {"class": "fh-fk"}, $f.k), h("span", {"class": "fh-ft"}, $f.t), h("span", {"class": "fh-fd"}, $f.d)))), "\n"), "\n"), "\n\n", "\n", h("section", {"class": "fh-sec sr", "style": "text-align: center; display: flex; flex-direction: column; align-items: center; gap: 26px"}, "\n", h("p", {"class": "fh-h2"}, "Open source. ", h("span", {"class": "em"}, "Read every line.")), "\n", h("a", {"class": "tb bs fh-cta", "onPointerDown": v.press, "href": R("https://github.com/NexQL-OSS"), "target": "_blank", "rel": "noopener", "style": "padding: 13px 20px; border-radius: 12px; font-size: 15px"}, h("span", {"class": "fh-fx", "aria-hidden": "true"}), "NexQL-OSS on GitHub ↗"), "\n"), "\n\n", h("div", {"style": "padding-top: 180px"}, h(Footer, {"site": "home", "inPage": true})), "\n"); };
export default Component;
