// NexQL pointer: a result-grid cell that follows the mouse.
//
// Everywhere: a cell selector snaps to a 24px grid behind the pointer, with faint row and column
// guides, like the selected cell in a query result. Over anything clickable the selection stretches
// to frame it, like selecting a range; over text fields and code it steps aside. The system cursor
// stays as it is.
//
// Landing page (<html data-pointer="intense">): the result grid shows around the pointer, cells the
// pointer crosses light up and fade like scanned rows, and a small row · col readout follows it.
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
  -webkit-mask-image: radial-gradient(300px circle at var(--nxp-x) var(--nxp-y), rgba(0,0,0,.16), rgba(0,0,0,.06) 55%, transparent 78%);
  mask-image: radial-gradient(300px circle at var(--nxp-x) var(--nxp-y), rgba(0,0,0,.16), rgba(0,0,0,.06) 55%, transparent 78%); }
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
  const row = mk("nxp-row"), col = mk("nxp-col");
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
    root.style.setProperty("--nxp-c", cs.color);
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

  // landing: cells the pointer has crossed, fading out
  const lit = new Map();
  let ctx = null, dpr = 1;
  const size = () => {
    if (!trail) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    trail.width = innerWidth * dpr; trail.height = innerHeight * dpr;
    ctx = trail.getContext("2d");
  };

  let x = -100, y = -100, frame = 0, drawing = 0;
  const draw = () => {
    drawing = 0;
    if (!ctx) return;
    ctx.clearRect(0, 0, trail.width, trail.height);
    const now = performance.now();
    for (const [k, t] of lit) {
      const age = (now - t) / 900;
      if (age >= 1) { lit.delete(k); continue; }
      const [cx, cy] = k.split(",").map(Number);
      ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(0.2 * (1 - age) * (1 - age)).toFixed(3)})`;
      ctx.fillRect((cx * CELL + 1) * dpr, (cy * CELL + 1) * dpr, (CELL - 2) * dpr, (CELL - 2) * dpr);
    }
    if (lit.size) drawing = requestAnimationFrame(draw);
  };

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
    row.style.transform = `translate3d(0, ${sy + CELL / 2}px, 0)`;
    col.style.transform = `translate3d(${sx + CELL / 2}px, 0, 0)`;
    root.style.setProperty("--nxp-x", x + "px");
    root.style.setProperty("--nxp-y", y + "px");
    if (tag) {
      tag.textContent = "row " + (cy + Math.floor(scrollY / CELL) + 1) + " · col " + (cx + 1);
      tag.style.transform = `translate3d(${sx + CELL + 6}px, ${sy + CELL + 4}px, 0)`;
    }
    if (trail && mode !== "text") {
      lit.set(cx + "," + cy, performance.now());
      if (!drawing) drawing = requestAnimationFrame(draw);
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
      const next = el && el.closest(TEXT) ? "text" : click ? "busy" : "";
      target = click || null;
      if (next !== mode) {
        mode = next;
        root.classList.toggle("nxp-busy", mode === "busy");
        root.classList.toggle("nxp-text", mode === "text");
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
    document.addEventListener("pointerdown", () => {
      if (!cell.animate) return;
      cell.animate([{ boxShadow: "0 0 0 0 " + getComputedStyle(root).getPropertyValue("--nxp-c") }, { boxShadow: "0 0 0 10px transparent" }], { duration: 500, easing: "ease-out" });
    }, { passive: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
