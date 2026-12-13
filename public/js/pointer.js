// NexQL pointer: a result-grid cell that follows the mouse.
//
// Everywhere: a cell selector snaps to a 24px grid behind the pointer, with faint row and column
// guides, like the selected cell in a query result, and a faint halo on the neighbouring cells. Over anything clickable the selection stretches
// to frame it, like selecting a range; over text fields and code it steps aside. The system cursor
// stays as it is. Over a card, panel, button or text the effect stays out of the way: no fills, halo
// or readout on top of content, so what is underneath stays easy to read.
//
// Landing pages (<html data-pointer="intense">): the result grid shows around the pointer, cells the
// pointer crosses light up, outline and fade like scanned rows, ruler ticks run along the row and
// column guides, a click sends a ripple of lit cells outward, and a small row · col readout follows
// the pointer. Here the product colour is toned down toward the page's quiet grey.
//
// Only for a fine pointer that can hover; off for touch and for prefers-reduced-motion.
(() => {
  const mq = (q) => { try { return window.matchMedia(q).matches; } catch (e) { return false; } };
  if (!mq("(hover: hover) and (pointer: fine)") || mq("(prefers-reduced-motion: reduce)")) return;
  if (window.__nexqlPointer) return;
  window.__nexqlPointer = true;

  const CELL = 24;
  const doc = document.documentElement;
  const intense = () => doc.getAttribute("data-pointer") === "intense";

  const css = `
.nxp { position: fixed; left: 0; top: 0; pointer-events: none; z-index: 2147483000; }
.nxp-cell { width: ${CELL - 2}px; height: ${CELL - 2}px; margin: 1px; box-sizing: border-box; border-radius: 4px;
  border: 1.5px solid var(--nxp-c); background: color-mix(in srgb, var(--nxp-c) 8%, transparent);
  transition: transform .11s cubic-bezier(.22,1,.36,1), width .3s cubic-bezier(.22,1,.36,1), height .3s cubic-bezier(.22,1,.36,1),
    margin .3s cubic-bezier(.22,1,.36,1), background-color .25s, border-radius .3s, opacity .25s; opacity: 0; }
.nxp-cell.hot { margin: 0; background: color-mix(in srgb, var(--nxp-c) 10%, transparent); transition-duration: .32s; }
.nxp-halo { width: calc(var(--nxp-h) * ${CELL}px); height: calc(var(--nxp-h) * ${CELL}px); opacity: 0;
  transition: transform .16s cubic-bezier(.22,1,.36,1), opacity .3s;
  background: color-mix(in srgb, var(--nxp-c) var(--nxp-ha), transparent);
  -webkit-mask-image: radial-gradient(circle closest-side, #000 18%, rgba(0,0,0,.45) 55%, transparent 100%),
    linear-gradient(90deg, transparent 2px, #000 2px, #000 ${CELL - 2}px, transparent ${CELL - 2}px),
    linear-gradient(180deg, transparent 2px, #000 2px, #000 ${CELL - 2}px, transparent ${CELL - 2}px);
  -webkit-mask-size: 100% 100%, ${CELL}px ${CELL}px, ${CELL}px ${CELL}px; -webkit-mask-composite: source-in, source-in;
  mask-image: radial-gradient(circle closest-side, #000 18%, rgba(0,0,0,.45) 55%, transparent 100%),
    linear-gradient(90deg, transparent 2px, #000 2px, #000 ${CELL - 2}px, transparent ${CELL - 2}px),
    linear-gradient(180deg, transparent 2px, #000 2px, #000 ${CELL - 2}px, transparent ${CELL - 2}px);
  mask-size: 100% 100%, ${CELL}px ${CELL}px, ${CELL}px ${CELL}px; mask-composite: intersect; }
.nxp-on .nxp-halo { opacity: 1; }
.nxp-on.nxp-busy .nxp-halo, .nxp-on.nxp-text .nxp-halo, .nxp-on.nxp-surface .nxp-halo { opacity: 0; }
.nxp-on.nxp-surface .nxp-tag { opacity: 0; }
.nxp-on.nxp-surface .nxp-grid, .nxp-on.nxp-busy .nxp-grid { opacity: .35; }
.nxp-on.nxp-surface .nxp-cell { background: transparent; }
.nxp-on.nxp-surface .nxp-row, .nxp-on.nxp-surface .nxp-col { opacity: calc(var(--nxp-g) * .5); }
.nxp-row, .nxp-col { opacity: 0; transition: opacity .3s; }
.nxp-row { width: 100vw; height: 1px; background: linear-gradient(90deg, transparent calc(var(--nxp-x) - var(--nxp-r)), var(--nxp-c) var(--nxp-x), transparent calc(var(--nxp-x) + var(--nxp-r))); }
.nxp-col { width: 1px; height: 100vh; background: linear-gradient(180deg, transparent calc(var(--nxp-y) - var(--nxp-r)), var(--nxp-c) var(--nxp-y), transparent calc(var(--nxp-y) + var(--nxp-r))); }
.nxp-on .nxp-cell { opacity: 1; }
.nxp-on .nxp-row, .nxp-on .nxp-col { opacity: var(--nxp-g); }
.nxp-on.nxp-busy .nxp-row, .nxp-on.nxp-busy .nxp-col { opacity: 0; }
.nxp-on.nxp-text .nxp-cell, .nxp-on.nxp-text .nxp-row, .nxp-on.nxp-text .nxp-col, .nxp-on.nxp-text .nxp-tag { opacity: 0; }
.nxp-grid { inset: 0; width: 100vw; height: 100vh; opacity: 0; transition: opacity .5s;
  background-image: linear-gradient(to right, var(--nxp-c) 1px, transparent 1px), linear-gradient(to bottom, var(--nxp-c) 1px, transparent 1px);
  background-size: ${CELL}px ${CELL}px;
  -webkit-mask-image: radial-gradient(380px circle at var(--nxp-x) var(--nxp-y), rgba(0,0,0,.22), rgba(0,0,0,.08) 55%, transparent 80%);
  mask-image: radial-gradient(380px circle at var(--nxp-x) var(--nxp-y), rgba(0,0,0,.22), rgba(0,0,0,.08) 55%, transparent 80%); }
[data-pointer="intense"] .nxp-cell { border-width: 2px; box-shadow: 0 0 12px color-mix(in srgb, var(--nxp-c) 30%, transparent); }
.nxp-on .nxp-grid { opacity: 1; }
.nxp-trail { inset: 0; width: 100vw; height: 100vh; }
.nxp-tag { font: 500 10.5px/1 'JetBrains Mono', ui-monospace, monospace; color: var(--nxp-c); padding: 4px 6px; border-radius: 6px;
  background: color-mix(in srgb, var(--nxp-bg) 82%, transparent); border: 1px solid color-mix(in srgb, var(--nxp-c) 35%, transparent);
  white-space: nowrap; opacity: 0; transition: transform .11s cubic-bezier(.22,1,.36,1), opacity .25s; }
.nxp-on .nxp-tag { opacity: .9; }
.nxp-on.nxp-busy .nxp-tag { opacity: 0; }
`;

  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.className = "nxp-root";
  root.setAttribute("aria-hidden", "true");
  const mk = (cls, tag = "div") => { const el = document.createElement(tag); el.className = "nxp " + cls; root.appendChild(el); return el; };
  let grid = null, trail = null, tag = null;
  const halo = mk("nxp-halo"), row = mk("nxp-row"), col = mk("nxp-col");
  const cell = mk("nxp-cell");

  const setup = () => {
    if (intense()) {
      grid = mk("nxp-grid");
      trail = mk("nxp-trail", "canvas");
      tag = mk("nxp-tag");
      root.insertBefore(grid, root.firstChild);
      root.insertBefore(trail, grid.nextSibling);
    }
    root.style.setProperty("--nxp-g", intense() ? ".34" : ".16");
    root.style.setProperty("--nxp-r", intense() ? "320px" : "200px");
    // the neighbouring cells: a 5×5 halo (7×7 on landing pages)
    root.style.setProperty("--nxp-h", intense() ? "7" : "5");
    root.style.setProperty("--nxp-ha", intense() ? "16%" : "11%");
    document.body.appendChild(root);
    readColour();
  };

  // colour: the page's own accent (each product has one), resolved to rgb for the canvas
  let rgb = [124, 140, 255], lastRead = 0;
  const probe = document.createElement("span");
  probe.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;color:var(--accent, #7c8cff);background:var(--bg, transparent)";
  const readColour = () => {
    const host = document.querySelector(".th") || document.body;
    host.appendChild(probe);
    const cs = getComputedStyle(probe);
    const m = cs.color.match(/\d+(\.\d+)?/g);
    if (m) rgb = m.slice(0, 3).map(Number);
    if (intense()) {
      // landing pages: the product colour, toned down toward the page's quiet grey
      probe.style.color = "var(--faint, #7d8590)";
      const f = (getComputedStyle(probe).color.match(/\d+(\.\d+)?/g) || ["125", "133", "144"]).slice(0, 3).map(Number);
      rgb = rgb.map((v, i) => Math.round(v * 0.55 + f[i] * 0.45));
      probe.style.color = "var(--accent, #7c8cff)";
    }
    root.style.setProperty("--nxp-c", `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`);
    root.style.setProperty("--nxp-bg", cs.backgroundColor === "rgba(0, 0, 0, 0)" ? getComputedStyle(document.body).backgroundColor : cs.backgroundColor);
    probe.remove();
    lastRead = performance.now();
  };
  // re-read when the theme changes
  new MutationObserver(() => readColour()).observe(doc, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });

  // what the pointer is over
  const CLICK = "a[href],button,select,summary,label,[role=button],[role=tab],[role=switch],[role=radio],[role=option],[role=menuitem],[onclick],.tb";
  const TEXT = "input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]),textarea,[contenteditable=true],pre,code";
  let mode = "", over = null, target = null;
  // is the pointer over content with its own background (a card, a panel, a code block…)?
  const clear = (c) => !c || c === "transparent" || /rgba\([^)]*,\s*0(\.0+)?\)$/.test(c);
  const READ = "h1,h2,h3,h4,h5,h6,p,li,dt,dd,td,th,blockquote,figcaption,label,small";
  const onSurface = (el) => {
    if (el.closest(READ)) return true;                                  // reading text: keep it clear too
    for (let e = el; e && e !== document.body && e !== doc; e = e.parentElement) {
      if (e.classList && e.classList.contains("th")) return false;   // reached the page itself
      const cs = getComputedStyle(e);
      if (cs.backgroundImage !== "none" || !clear(cs.backgroundColor)) return true;
    }
    return false;
  };

  // landing: cells the pointer has crossed, fading out
  const lit = new Map();
  let ctx = null, dpr = 1;
  const size = () => {
    if (!trail) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    trail.width = innerWidth * dpr; trail.height = innerHeight * dpr;
    ctx = trail.getContext("2d");
  };

  let x = -100, y = -100, frame = 0, drawing = 0, lastMove = 0;
  const ripples = [];
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, a).toFixed(3)})`;
  const draw = () => {
    drawing = 0;
    if (!ctx) return;
    const now = performance.now(), C = CELL * dpr;
    ctx.clearRect(0, 0, trail.width, trail.height);
    const idle = Math.max(0, Math.min(1, 1 - (now - lastMove - 500) / 900));
    const pcx = Math.floor(x / CELL), pcy = Math.floor(y / CELL);
    if (idle > 0 && mode === "") {
      // ruler ticks along the row and column guides
      ctx.fillStyle = rgba(rgb, 0.4 * idle);
      for (let i = -10; i <= 10; i++) {
        if (!i) continue;
        const f = 1 - Math.abs(i) / 11, len = (i % 5 ? 3 : 7) * f;
        ctx.globalAlpha = f;
        ctx.fillRect(((pcx + i) * CELL) * dpr, ((pcy + 0.5) * CELL - len / 2) * dpr, 1 * dpr, len * dpr);
        ctx.fillRect(((pcx + 0.5) * CELL - len / 2) * dpr, ((pcy + i) * CELL) * dpr, len * dpr, 1 * dpr);
      }
      ctx.globalAlpha = 1;
    }
    // scanned cells: a lit fill and an outline, fading out
    for (const [k, t] of lit) {
      const age = (now - t) / 1100;
      if (age >= 1) { lit.delete(k); continue; }
      const [cx, cy] = k.split(",").map(Number), e = (1 - age) * (1 - age);
      ctx.fillStyle = rgba(rgb, 0.18 * e);
      ctx.fillRect((cx * CELL + 1) * dpr, (cy * CELL + 1) * dpr, C - 2 * dpr, C - 2 * dpr);
      ctx.strokeStyle = rgba(rgb, 0.42 * e); ctx.lineWidth = dpr;
      ctx.strokeRect((cx * CELL + 1.5) * dpr, (cy * CELL + 1.5) * dpr, C - 3 * dpr, C - 3 * dpr);
    }
    // a click sends a diamond of lit cells outward
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i], age = (now - r.t) / 700;
      if (age >= 1) { ripples.splice(i, 1); continue; }
      const ring = Math.floor(age * 12), a = 0.24 * (1 - age);
      ctx.fillStyle = rgba(rgb, a);
      for (let dx = -ring; dx <= ring; dx++) {
        const dy = ring - Math.abs(dx);
        ctx.fillRect(((r.cx + dx) * CELL + 2) * dpr, ((r.cy + dy) * CELL + 2) * dpr, C - 4 * dpr, C - 4 * dpr);
        if (dy) ctx.fillRect(((r.cx + dx) * CELL + 2) * dpr, ((r.cy - dy) * CELL + 2) * dpr, C - 4 * dpr, C - 4 * dpr);
      }
    }
    if (lit.size || ripples.length || now - lastMove < 1500) drawing = requestAnimationFrame(draw);
  };
  const kick = () => { if (trail && !drawing) drawing = requestAnimationFrame(draw); };

  const update = () => {
    frame = 0;
    const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
    const sx = cx * CELL, sy = cy * CELL;
    // over something clickable (and not huge), the selection frames it; otherwise it is one cell
    const r = mode === "busy" && target ? target.getBoundingClientRect() : null;
    if (r && r.width < 720 && r.height < 420) {
      const pad = 4, rad = parseFloat(getComputedStyle(target).borderTopLeftRadius) || 6;
      cell.style.width = r.width + pad * 2 + "px"; cell.style.height = r.height + pad * 2 + "px";
      cell.style.borderRadius = rad + pad + "px";
      cell.style.transform = `translate3d(${r.left - pad}px, ${r.top - pad}px, 0)`;
    } else {
      if (cell.style.width) { cell.style.width = ""; cell.style.height = ""; cell.style.borderRadius = ""; }
      cell.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;
    }
    const hn = intense() ? 3 : 2;
    halo.style.transform = `translate3d(${sx - hn * CELL}px, ${sy - hn * CELL}px, 0)`;
    row.style.transform = `translate3d(0, ${sy + CELL / 2}px, 0)`;
    col.style.transform = `translate3d(${sx + CELL / 2}px, 0, 0)`;
    root.style.setProperty("--nxp-x", x + "px");
    root.style.setProperty("--nxp-y", y + "px");
    if (tag) {
      tag.textContent = "row " + (cy + Math.floor(scrollY / CELL) + 1) + " · col " + (cx + 1);
      tag.style.transform = `translate3d(${sx + CELL + 6}px, ${sy + CELL + 4}px, 0)`;
    }
    if (trail) {
      lastMove = performance.now();
      if (mode === "") lit.set(cx + "," + cy, lastMove);
      kick();
    }
    if (performance.now() - lastRead > 1500) readColour();
  };

  const onMove = (e) => {
    x = e.clientX; y = e.clientY;
    if (!root.classList.contains("nxp-on")) root.classList.add("nxp-on");
    const t = e.target;
    if (t !== over) {
      over = t;
      const el = t && t.closest ? t : null;
      const click = el && el.closest(CLICK);
      const next = el && el.closest(TEXT) ? "text" : click ? "busy" : el && onSurface(el) ? "surface" : "";
      target = click || null;
      if (next !== mode) {
        mode = next;
        root.classList.toggle("nxp-busy", mode === "busy");
        root.classList.toggle("nxp-text", mode === "text");
        root.classList.toggle("nxp-surface", mode === "surface");
        cell.classList.toggle("hot", mode === "busy");
      }
    }
    if (!frame) frame = requestAnimationFrame(update);
  };

  const start = () => {
    setup(); size();
    addEventListener("resize", size, { passive: true });
    addEventListener("scroll", () => { if (mode === "busy" && !frame) frame = requestAnimationFrame(update); }, { passive: true });
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", () => root.classList.remove("nxp-on"), { passive: true });
    addEventListener("blur", () => root.classList.remove("nxp-on"));
    // a press flashes the cell
    document.addEventListener("pointerdown", (e) => {
      if (trail) { ripples.push({ cx: Math.floor(e.clientX / CELL), cy: Math.floor(e.clientY / CELL), t: performance.now() }); kick(); }
      if (!cell.animate) return;
      cell.animate([{ boxShadow: "0 0 0 0 " + getComputedStyle(root).getPropertyValue("--nxp-c") }, { boxShadow: "0 0 0 10px transparent" }], { duration: 500, easing: "ease-out" });
    }, { passive: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
