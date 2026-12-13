// NexQL landing intro: one cell is selected in the middle of an empty result grid (the same 24px
// cells the pointer uses), it blinks once like a caret, and the page opens outward from it: as the
// wave passes, each grid cell shrinks into a rounded point and the page shows through, with a faint
// outline riding the wavefront. A small query line in the corner completes to "rows · ms".
// About 1.7 s, on every load (and on a back/forward restore); any click, key, wheel or touch skips
// it. Off for prefers-reduced-motion. If this script never runs, CSS removes the cover anyway.
(() => {
  const mq = (q) => { try { return window.matchMedia(q).matches; } catch (e) { return false; } };
  const html = document.documentElement;
  const CELL = 24;
  const rgbOf = (c) => (c.match(/\d+(\.\d+)?/g) || ["11", "14", "20"]).slice(0, 3).map(Number);
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
  const ease = (p) => 1 - Math.pow(1 - p, 3);

  function run(el) {
    if (!el) return;
    if (mq("(prefers-reduced-motion: reduce)")) { el.remove(); html.classList.remove("nx-booting"); return; }
    html.classList.add("nx-booting");
    const cv = el.querySelector("canvas"), ctx = cv.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth, H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // the page's own colours
    const probe = document.createElement("span");
    document.body.appendChild(probe);
    probe.style.color = "var(--accent, #c2569a)"; const accent = rgbOf(getComputedStyle(probe).color);
    probe.style.color = "var(--faint, #7d8590)"; const faint = rgbOf(getComputedStyle(probe).color);
    // the product colour, toned down toward the page's quiet grey
    const ac = accent.map((v, i) => Math.round(v * 0.55 + faint[i] * 0.45));
    probe.remove();
    let bgc = getComputedStyle(document.body).backgroundColor;
    if (/rgba\(.*,\s*0\)$/.test(bgc)) bgc = "rgb(11, 14, 20)";
    const bg = rgbOf(bgc);

    const cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL);
    // the seed: the cell nearest the middle of the screen
    const sc = Math.floor(cols / 2), sr = Math.floor(rows * 0.46), sx = sc * CELL + CELL / 2, sy = sr * CELL + CELL / 2;
    const far = Math.hypot(Math.max(sx, W - sx), Math.max(sy, H - sy));
    // when each cell starts to shrink: by distance from the seed, with a little noise so the front breathes
    const SEED = 420, SPREAD = 820, NOISE = 110, LIFE = 440;
    const at = new Float32Array(cols * rows);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const d = Math.hypot(c * CELL + CELL / 2 - sx, r * CELL + CELL / 2 - sy) / far;
      at[r * cols + c] = SEED + Math.pow(d, 0.85) * SPREAD + Math.random() * NOISE;
    }
    const total = SEED + SPREAD + NOISE + LIFE;
    const inout = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
    const square = (x, y, size, rad) => {
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, size, size, rad); ctx.fill(); } else ctx.fillRect(x, y, size, size);
    };

    // the empty grid: page colour with faint cell lines
    const cover = () => {
      ctx.fillStyle = rgba(bg, 1); ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = rgba(faint, 0.07);
      for (let x = 0; x <= W; x += CELL) ctx.fillRect(x, 0, 1, H);
      for (let y = 0; y <= H; y += CELL) ctx.fillRect(0, y, W, 1);
    };
    cover();
    el.style.background = "transparent";

    // the query line in the corner
    const label = document.createElement("div");
    label.style.cssText = "position:absolute;left:24px;bottom:22px;font:500 12px/1 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.02em;color:" + rgba(faint, 0.9) + ";transition:opacity .4s";
    const query = el.getAttribute("data-query") || "SELECT * FROM nexql.products;", result = el.getAttribute("data-result") || "4 rows";
    label.textContent = query;
    el.appendChild(label);

    const t0 = performance.now();
    let done = false, raf = 0, labelDone = false;

    const finish = (fast) => {
      if (done) return; done = true; cancelAnimationFrame(raf);
      html.classList.remove("nx-booting");
      if (fast && el.animate) el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-out" }).onfinish = () => el.remove();
      else el.remove();
      ["pointerdown", "keydown", "wheel", "touchstart"].forEach((k) => removeEventListener(k, skip, true));
    };
    const skip = () => finish(true);
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach((k) => addEventListener(k, skip, { capture: true, passive: true }));

    const frame = (now) => {
      const t = now - t0;
      ctx.clearRect(0, 0, W, H);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c, p = (t - at[i]) / LIFE, x = c * CELL, y = r * CELL;
        if (p >= 1) continue;                                   // open: the page shows through
        if (p <= 0) {                                           // not reached yet: an empty grid cell
          ctx.fillStyle = rgba(bg, 1); ctx.fillRect(x, y, CELL, CELL);
          ctx.fillStyle = rgba(faint, 0.07); ctx.fillRect(x, y, CELL, 1); ctx.fillRect(x, y, 1, CELL);
          continue;
        }
        // the cell shrinks into a rounded point around its centre
        const k = 1 - inout(p), size = CELL * k, o = (CELL - size) / 2;
        ctx.fillStyle = rgba(bg, 1); square(x + o, y + o, size, size * 0.18 + (1 - k) * 3);
        if (p < 0.4) {                                          // a faint outline rides the wavefront
          ctx.strokeStyle = rgba(ac, 0.32 * (1 - p / 0.4)); ctx.lineWidth = 1;
          ctx.strokeRect(x + 1.5, y + 1.5, CELL - 3, CELL - 3);
        }
      }
      // the seed cell: drawn, blinks once like a caret, then lets go
      if (t < SEED + 260) {
        const a = t < 120 ? t / 120 : t < SEED ? (Math.floor((t - 120) / 150) % 2 ? 0.35 : 1) : 1 - (t - SEED) / 260;
        ctx.strokeStyle = rgba(ac, 0.9 * a); ctx.lineWidth = 2;
        ctx.strokeRect(sc * CELL + 2, sr * CELL + 2, CELL - 4, CELL - 4);
        ctx.fillStyle = rgba(ac, 0.14 * a); ctx.fillRect(sc * CELL + 2, sr * CELL + 2, CELL - 4, CELL - 4);
      }
      if (!labelDone && t > total - LIFE * 1.2) {
        labelDone = true;
        label.textContent = result + " · " + Math.round(t) + " ms";
        label.style.color = rgba(ac, 0.9);
        setTimeout(() => { label.style.opacity = "0"; }, 260);
      }
      if (t >= total) { finish(false); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }

  const first = document.getElementById("nx-boot");
  if (first) window.__nxBootLabel = [first.getAttribute("data-query"), first.getAttribute("data-result")];
  run(first);
  // a back/forward restore shows the page again from the cache: play the intro again
  addEventListener("pageshow", (e) => {
    if (!e.persisted || document.getElementById("nx-boot")) return;
    const el = document.createElement("div"); el.id = "nx-boot"; el.setAttribute("aria-hidden", "true");
    if (window.__nxBootLabel) { el.setAttribute("data-query", window.__nxBootLabel[0]); el.setAttribute("data-result", window.__nxBootLabel[1]); }
    el.appendChild(document.createElement("canvas")); document.body.prepend(el); run(el);
  });
})();
