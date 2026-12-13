// Generated from the NexQL design canvas (FamilyHome.dc.html) by dc2preact. Edit the canvas or this file, not both.
import { h, Fragment } from 'preact';
import { DCLogic, R, brandOf } from './runtime.js';
import Header from './Header.js';
import Footer from './Footer.js';

// Plays a product scene: "t<i>" types line i, "w<ms>" waits, "p<n>" shows phase n, "r" ends the cycle.
// At the end of a cycle onEnd() may move the stack on; otherwise the scene fades and plays again.
// stop() leaves the finished frame (the same one shown with reduced motion or with no script at all).
function playScene(el, onEnd) {
  const seq = (el.getAttribute('data-seq') || '').trim().split(/\s+/);
  const lines = Array.from(el.querySelectorAll('.fh-tl')), lens = lines.map(l => l.textContent.length);
  const parts = Array.from(el.querySelectorAll('[data-show],[data-only]'));
  let i = 0, wait = 0, li = -1, ch = 0, again = false, timer = 0, seen = !('IntersectionObserver' in window);
  const io = seen ? null : new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; });
  if (io) io.observe(el);
  const phase = (n) => { el.setAttribute('data-p', n); parts.forEach(x => { const sh = x.getAttribute('data-show'); x.classList.toggle('on', sh != null ? +sh <= n : +x.getAttribute('data-only') === n); }); };
  const reset = () => { lines.forEach(l => { l.style.setProperty('--n', '0'); l.classList.remove('fh-cur'); }); phase(0); el.classList.remove('out'); i = 0; li = -1; wait = 0; again = false; };
  const tick = () => {
    if (!seen || document.hidden) return;
    if (li >= 0) { ch = Math.min(lens[li], ch + 1); lines[li].style.setProperty('--n', String(ch)); if (ch >= lens[li]) { lines[li].classList.remove('fh-cur'); li = -1; } return; }
    if (wait > 0) { wait -= 45; return; }
    if (again) { reset(); return; }
    const op = seq[i++] || 'r', v = +op.slice(1);
    if (op[0] === 't' && lines[v]) { li = v; ch = 0; lines[v].classList.add('fh-cur'); }
    else if (op[0] === 'w') wait = v;
    else if (op[0] === 'p') phase(v);
    else if (!(onEnd && onEnd())) { el.classList.add('out'); wait = 550; again = true; }
  };
  return {
    start() { clearInterval(timer); el.classList.add('run'); reset(); timer = setInterval(tick, 45); },
    stop() { clearInterval(timer); timer = 0; el.classList.remove('run', 'out'); el.removeAttribute('data-p'); parts.forEach(x => x.classList.remove('on')); lines.forEach(l => l.classList.remove('fh-cur')); },
    end() { this.stop(); if (io) io.disconnect(); }
  };
}

class Component extends DCLogic {
  brand() { return brandOf(this); }
  constructor(p) {
    super(p);
    this.state = { pr: 0, auto: true, front: 0, deckAuto: true };
    // a ripple from the pointer on every press; skipped when motion is off
    this.press = (e) => {
      const el = e.currentTarget, fx = el && el.querySelector('.fh-fx');
      if (!fx || !fx.animate || this.calm) return;
      const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, s = document.createElement('span');
      s.className = 'fh-rip';
      s.style.cssText = 'left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px;width:' + d + 'px;height:' + d + 'px';
      fx.appendChild(s);
      s.animate([{ transform: 'scale(0)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => s.remove();
    };
    // the stack turns a few degrees toward the pointer
    this.tilt = (e) => {
      const el = e.currentTarget, t = el.querySelector('.fh-tilt'), r = el.getBoundingClientRect();
      if (!t || this.calm) return;
      t.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 7 + 'deg');
      t.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * 5 + 'deg');
    };
    this.untilt = (e) => { const t = e.currentTarget.querySelector('.fh-tilt'); if (t) { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); } };
    // while the pointer rests on the stack, the front plate keeps playing instead of moving on
    this.hold = () => { this.held = true; };
    this.unhold = () => { this.held = false; };
  }
  componentDidMount() {
    this.iv = setInterval(() => { if (this.state.auto && !document.hidden) this.setState({ pr: (this.state.pr + 1) % 4 }); }, 7000);
    let calm = this.props.motion === false;
    try { calm = calm || window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (err) { /* no media queries */ }
    this.calm = calm;
    if (calm || !this.base) return;
    this.players = [];
    this.base.querySelectorAll('.fh-scene').forEach(el => {
      this.players[+el.getAttribute('data-i')] = playScene(el, () => {
        if (this.held || !this.state.deckAuto) return false;
        this.setState({ front: (this.state.front + 1) % 4 });
        return true;
      });
    });
    this.playFront();
  }
  componentDidUpdate(pp, ps) { if (ps && ps.front !== this.state.front) this.playFront(); }
  playFront() { (this.players || []).forEach((pl, i) => { if (!pl) return; if (i === this.state.front) pl.start(); else pl.stop(); }); }
  componentWillUnmount() { clearInterval(this.iv); (this.players || []).forEach(pl => pl && pl.end()); }
  renderVals() {
    const B = this.brand(), s = this.state;
    const PC = { vsc: '#c2569a', mcp: '#5b78e6', desk: '#1f9bb3', themes: '#b84a2a' };
    // key, name, short name, file/where, chip, one-line, kind · version · licence, page
    const P = [
      ['vsc', 'NexQL for VS Code', 'VS Code', 'cleanup.sql', 'PROD', 'Postgres in the editor you already use, with a second look before risky SQL runs.', 'VS Code extension · v2.4.0 · MIT core', 'Main.dc.html'],
      ['mcp', 'NexQL MCP', 'MCP', 'Claude → nexql-mcp', '', 'Your AI apps can read your database. Writes stay off until you turn them on.', 'MCP server · v0.6.0 · GPL-3.0-only', 'McpHome.dc.html'],
      ['desk', 'NexQL Desktop', 'Desktop', 'prod-replica', 'READ', 'A fast, native Postgres workbench that opens every connection in READ.', 'Native app · public beta · v0.1', 'DeskHome.dc.html'],
      ['themes', 'NexQL Themes', 'Themes', '39 themes', '', 'Colour themes made for reading SQL, in matched day and night pairs.', 'VS Code themes · 39 themes · MIT', 'ThemesHome.dc.html']];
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
    const pick = (i) => (e) => { if (e && e.preventDefault && i !== s.front) e.preventDefault(); if (i !== s.front) this.setState({ front: i, deckAuto: false }); };
    return { ...B, press: this.press, tilt: this.tilt, untilt: this.untilt, hold: this.hold, unhold: this.unhold,
      deck: P.map((p, i) => { const k = (i - s.front + 4) % 4, front = k === 0; return { pc: PC[p[0]], name: p[1], short: p[2], file: p[3], chip: p[4], href: p[7], n: '0' + (i + 1),
        isVsc: p[0] === 'vsc', isMcp: p[0] === 'mcp', isDesk: p[0] === 'desk', isThemes: p[0] === 'themes',
        k, z: 10 - k, front, fronts: front ? 'true' : 'false', behind: front ? 'false' : 'true', tab: front ? '0' : '-1', click: pick(i), go: () => this.setState({ front: i, deckAuto: false }) }; }),
      products: P.map((p, i) => ({ pc: PC[p[0]], n: '0' + (i + 1), name: p[1], line: p[5], tag: p[6], href: p[7] })),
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
Component.__tpl = function (v, self) { return h("div", {"class": `th ${v.rootCls ?? ""}`, "style": "min-height: 100vh; overflow-x: clip"}, "\n\n", h(Header, {"site": "home", "active": "", "theme": v.theme, "onTheme": v.setTheme, "inPage": true}), "\n\n", "\n", h("section", {"class": "fh-hero", "onMouseMove": v.tilt, "onMouseLeave": v.untilt}, "\n", h("div", {"class": "fh-hcopy enter"}, "\n", h("span", {"class": "fh-eye"}, "NexQL · open-source PostgreSQL tools"), "\n", h("h1", {"class": "fh-h1"}, "Postgres tools that ", h("span", {"class": "em"}, "ask before they write.")), "\n", h("p", {"class": "fh-lede"}, "Four tools, one set of promises — for the editor, your AI apps, the desktop, and the colours you read SQL in."), "\n", h("div", {"style": "display: flex; gap: 12px; flex-wrap: wrap"}, h("a", {"class": "tb bp mag fh-cta", "onMouseMove": v.mag, "onMouseLeave": v.unmag, "onPointerDown": v.press, "href": R("#products"), "style": "padding: 14px 24px; border-radius: 12px; font-weight: 600; font-size: 15px"}, h("span", {"class": "fh-fx", "aria-hidden": "true"}), "Browse the catalogue"), h("a", {"class": "tb bs fh-cta", "onPointerDown": v.press, "href": R("#principles"), "style": "padding: 14px 22px; border-radius: 12px; font-size: 15px"}, h("span", {"class": "fh-fx", "aria-hidden": "true"}), "Our promises")), "\n"), "\n", h("div", {"class": "fh-show enter", "onMouseEnter": v.hold, "onMouseLeave": v.unhold}, "\n", (v.deck || []).map(($d, $$k) => h(Fragment, { key: $$k }, h("span", {"class": "fh-glow", "aria-hidden": "true", "data-on": $d.fronts, "style": `--pc: ${$d.pc ?? ""}`}))), "\n", h("div", {"class": "fh-deck"}, h("div", {"class": "fh-tilt"}, "\n", (v.deck || []).map(($d, $$k) => h(Fragment, { key: $$k }, "\n", h("a", {"class": "fh-plate", "href": R($d.href), "data-front": $d.fronts, "aria-hidden": $d.behind, "tabindex": $d.tab, "onClick": $d.click, "onMouseMove": v.lit, "onPointerDown": v.press, "style": `--pc: ${$d.pc ?? ""}; --k: ${$d.k ?? ""}; z-index: ${$d.z ?? ""}`}, "\n", h("span", {"class": "fh-fx", "aria-hidden": "true"}), "\n", h("div", {"class": "fh-ph"}, h("span", {"class": "fh-pdot"}), $d.name, h("span", {"class": "fh-pfile"}, $d.file), ($d.chip) ? h(Fragment, null, h("span", {"class": "fh-chip"}, h("span", {"class": "fh-live"}), $d.chip)) : null), "\n", ($d.isVsc) ? h(Fragment, null, h("div", {"class": "fh-pb"}, h("div", {"class": "fh-scene", "data-i": "0", "data-seq": "w700 t0 t1 t2 w600 p1 w1500 p2 w2600 r"}, h("div", {"class": "fh-code fh-src fh-stripe"}, h("div", {"class": "fh-cl"}, h("span", {"class": "fh-gn"}, "1"), h("span", {"class": "fh-tl"}, h("span", {"class": "fh-sk"}, "DELETE FROM"), " orders")), h("div", {"class": "fh-cl"}, h("span", {"class": "fh-gn"}, "2"), h("span", {"class": "fh-tl"}, h("span", {"class": "fh-sk"}, "WHERE"), " placed_at < ", h("span", {"class": "fh-sf"}, "now"), "()")), h("div", {"class": "fh-cl"}, h("span", {"class": "fh-gn"}, "3"), h("span", {"class": "fh-tl"}, "  - ", h("span", {"class": "fh-sk"}, "interval"), " ", h("span", {"class": "fh-ss"}, "'2 years'"), ";"))), h("div", {"class": "fh-look", "data-show": "1"}, h("span", {"class": "fh-lt"}, h("span", {"style": "color: var(--warn)"}, "⚠"), "Second look: this deletes rows on PROD"), h("span", {"class": "fh-btns"}, h("span", {"class": "fh-done", "data-show": "2"}, "✓ nothing ran"), h("span", {"class": "fh-btn fh-cancel"}, "Cancel"), h("span", {"class": "fh-btn"}, "Run anyway")))), h("span", {"class": "fh-pgo"}, "Explore ", h("span", {"aria-hidden": "true"}, "→")))) : null, "\n", ($d.isMcp) ? h(Fragment, null, h("div", {"class": "fh-pb"}, h("div", {"class": "fh-scene fh-chat", "data-i": "1", "data-seq": "w400 p1 w900 p2 t0 t1 w600 p3 w1000 p4 w3000 r"}, h("span", {"class": "fh-bub fh-me", "data-show": "1"}, "Which orders shipped late?"), h("div", {"class": "fh-call", "data-show": "2"}, h("span", {"class": "fh-tool"}, h("span", {"class": "fh-live"}), "run_select · read-only"), h("div", {"class": "fh-code fh-well"}, h("div", null, h("span", {"class": "fh-tl"}, h("span", {"class": "fh-sk"}, "SELECT"), " id, email ", h("span", {"class": "fh-sk"}, "FROM"), " orders")), h("div", null, h("span", {"class": "fh-tl"}, h("span", {"class": "fh-sk"}, "WHERE"), " shipped_at > due_at;")))), h("span", {"class": "fh-res", "data-show": "3"}, "1042 · ", h("b", null, "<redacted>"), " · +2 days"), h("span", {"class": "fh-bub fh-ai", "data-show": "4"}, "12 orders shipped late. Emails stayed masked.")), h("span", {"class": "fh-pgo"}, "Explore ", h("span", {"aria-hidden": "true"}, "→")))) : null, "\n", ($d.isDesk) ? h(Fragment, null, h("div", {"class": "fh-pb"}, h("div", {"class": "fh-scene", "data-i": "2", "data-seq": "w700 t0 t1 t2 w600 p1 w1500 p2 w2800 r"}, h("div", {"class": "fh-code fh-src"}, h("div", {"class": "fh-cl"}, h("span", {"class": "fh-gn"}, "1"), h("span", {"class": "fh-tl"}, h("span", {"class": "fh-sk"}, "UPDATE"), " orders")), h("div", {"class": "fh-cl"}, h("span", {"class": "fh-gn"}, "2"), h("span", {"class": "fh-tl"}, h("span", {"class": "fh-sk"}, "SET"), " status = ", h("span", {"class": "fh-ss"}, "'refunded'"))), h("div", {"class": "fh-cl"}, h("span", {"class": "fh-gn"}, "3"), h("span", {"class": "fh-tl"}, h("span", {"class": "fh-sk"}, "WHERE"), " id = ", h("span", {"class": "fh-sf"}, "1042"), ";"))), h("div", {"class": "fh-prev", "data-show": "1"}, "Preview · ", h("b", null, "1 row"), " · shipped → refunded"), h("div", {"class": "fh-deny", "data-show": "2"}, h("span", {"class": "fh-chip"}, "READ"), "Not run: this tab is read-only")), h("span", {"class": "fh-pgo"}, "Explore ", h("span", {"aria-hidden": "true"}, "→")))) : null, "\n", ($d.isThemes) ? h(Fragment, null, h("div", {"class": "fh-pb fh-pb-th"}, h("div", {"class": "fh-scene", "data-i": "3", "data-seq": "w600 t0 t1 t2 w1600 p1 w1900 p2 w1900 p3 w2200 r"}, h("div", {"class": "fh-stack"}, (v.thm || []).map(($m, $$k) => h(Fragment, { key: $$k }, h("div", {"class": "fh-tc fh-code", "data-only": $m.i, "style": `background: ${$m.bg ?? ""}; color: ${$m.fg ?? ""}; --tk: ${$m.kw ?? ""}; --tf: ${$m.fn ?? ""}; --tn: ${$m.num ?? ""}; --tc: ${$m.cm ?? ""}`}, h("span", {"class": "fh-tname"}, $m.name), h("div", null, h("span", {"class": $m.tl}, h("span", {"class": "fh-tcm"}, "-- big orders"))), h("div", null, h("span", {"class": $m.tl}, h("span", {"class": "fh-tk"}, "SELECT"), " id, ", h("span", {"class": "fh-tf"}, "count"), "(*)")), h("div", null, h("span", {"class": $m.tl}, h("span", {"class": "fh-tk"}, "FROM"), " orders ", h("span", {"class": "fh-tk"}, "WHERE"), " total > ", h("span", {"class": "fh-tnum"}, "100"), ";")))))), h("div", {"class": "fh-tdots", "aria-hidden": "true"}, h("span", null), h("span", null), h("span", null), h("span", null))))) : null, "\n"), "\n")), "\n")), "\n", h("div", {"class": "fh-idx", "role": "tablist", "aria-label": "Products in the stack"}, (v.deck || []).map(($d, $$k) => h(Fragment, { key: $$k }, h("button", {"class": "fh-ix", "role": "tab", "aria-selected": $d.front, "onClick": $d.go, "onPointerDown": v.press, "style": `--pc: ${$d.pc ?? ""}`}, h("span", {"class": "fh-fx", "aria-hidden": "true"}), h("span", {"class": "fh-ixn"}, $d.n), $d.short)))), "\n"), "\n"), "\n\n", "\n", h("section", {"id": "products", "class": "fh-sec", "style": "padding-top: 140px"}, "\n", h("div", {"class": "fh-head sr"}, h("span", {"class": "fh-eye"}, "The catalogue"), h("h2", {"class": "fh-h2"}, "Four tools. ", h("span", {"class": "em"}, "Pick where you work."))), "\n", h("div", {"class": "fh-list sr"}, "\n", (v.products || []).map(($p, $$k) => h(Fragment, { key: $$k }, "\n", h("a", {"class": "fh-item", "href": R($p.href), "onPointerDown": v.press, "style": `--pc: ${$p.pc ?? ""}`}, h("span", {"class": "fh-fx", "aria-hidden": "true"}), h("span", {"class": "fh-in"}, $p.n), h("span", {"class": "fh-iname"}, $p.name, h("span", {"class": "fh-ikind"}, $p.tag)), h("span", {"class": "fh-iline"}, $p.line), h("span", {"class": "fh-go", "aria-hidden": "true"}, "→")), "\n")), "\n"), "\n"), "\n\n", "\n", h("section", {"id": "principles", "class": "fh-sec"}, "\n", h("div", {"class": "fh-head sr"}, h("span", {"class": "fh-eye"}, "Promises"), h("h2", {"class": "fh-h2"}, "Four promises. ", h("span", {"class": "em"}, "Kept the same way everywhere."))), "\n", h("div", {"class": "fh-acc sr"}, "\n", (v.pr || []).map(($x, $$k) => h(Fragment, { key: $$k }, "\n", h("div", {"class": "fh-row", "data-open": $x.open}, "\n", h("button", {"class": "fh-rb", "id": $x.bid, "aria-expanded": $x.on, "aria-controls": $x.id, "onClick": $x.go, "onPointerDown": v.press}, h("span", {"class": "fh-fx", "aria-hidden": "true"}), h("span", {"class": "fh-n"}, $x.n), h("span", {"class": "fh-rt"}, $x.t), h("span", {"class": "fh-keep", "aria-hidden": "true"}, ($x.keep || []).map(($k, $$k) => h(Fragment, { key: $$k }, h("span", {"class": "fh-kd", "style": `--pc: ${$k.pc ?? ""}`})))), h("span", {"class": "fh-plus", "aria-hidden": "true"})), "\n", h("div", {"class": "fh-pane", "id": $x.id, "role": "region", "aria-labelledby": $x.bid}, h("div", {"class": "fh-pin"}, h("div", {"class": "fh-pbody"}, "\n", h("p", {"class": "fh-why"}, $x.why), "\n", h("div", {"class": "fh-how"}, ($x.how || []).map(($w, $$k) => h(Fragment, { key: $$k }, h("div", {"class": "fh-hw", "style": `--pc: ${$w.pc ?? ""}`}, h("span", {"class": "fh-kd", "style": "opacity: 1"}), h("span", null, h("b", null, $w.p), ` — ${$w.t ?? ""}`))))), "\n"))), "\n", h("div", {"class": "fh-prog", "aria-hidden": "true"}, h("span", {"style": `animation: ${$x.anim ?? ""}`})), "\n"), "\n")), "\n"), "\n"), "\n\n", "\n", h("section", {"id": "together", "class": "fh-sec"}, "\n", h("div", {"class": "fh-head sr"}, h("span", {"class": "fh-eye"}, "How they fit"), h("h2", {"class": "fh-h2"}, "Separate tools. ", h("span", {"class": "em"}, "One spine."))), "\n", h("div", {"class": "fh-spine sr"}, "\n", h("div", {"class": "fh-rail"}, h("span", {"class": "fh-clip", "aria-hidden": "true"}, h("span", {"class": "fh-pulse"})), "\n", (v.nodes || []).map(($n, $$k) => h(Fragment, { key: $$k }, h("a", {"class": "fh-node", "href": R($n.href), "style": `left: ${$n.x ?? ""}; --pc: ${$n.pc ?? ""}; --dl: ${$n.dl ?? ""}`}, h("span", {"class": "fh-nd"}), h("span", {"class": "fh-nl"}, $n.n)))), "\n"), "\n"), "\n", h("div", {"class": "fh-facts sr"}, "\n", (v.fit || []).map(($f, $$k) => h(Fragment, { key: $$k }, h("div", {"class": "fh-fact"}, h("span", {"class": "fh-fk"}, $f.k), h("span", {"class": "fh-ft"}, $f.t), h("span", {"class": "fh-fd"}, $f.d)))), "\n"), "\n"), "\n\n", "\n", h("section", {"class": "fh-sec sr", "style": "text-align: center; display: flex; flex-direction: column; align-items: center; gap: 26px"}, "\n", h("p", {"class": "fh-h2"}, "Open source. ", h("span", {"class": "em"}, "Read every line.")), "\n", h("a", {"class": "tb bs fh-cta", "onPointerDown": v.press, "href": R("https://github.com/NexQL-OSS"), "target": "_blank", "rel": "noopener", "style": "padding: 13px 20px; border-radius: 12px; font-size: 15px"}, h("span", {"class": "fh-fx", "aria-hidden": "true"}), "NexQL-OSS on GitHub ↗"), "\n"), "\n\n", h("div", {"style": "padding-top: 180px"}, h(Footer, {"site": "home", "inPage": true})), "\n"); };
export default Component;
