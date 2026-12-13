// NexQL landing intro: a Matrix-style rain of SQL glyphs that clears column by column to reveal the
// page, on every load (and on a back/forward restore). About two seconds; any click, key, wheel or
// touch skips it. Off for prefers-reduced-motion. If this script never runs, CSS hides the cover anyway.
(() => {
  const mq = (q) => { try { return window.matchMedia(q).matches; } catch (e) { return false; } };
  const html = document.documentElement;
  const GLYPHS = "SELECTFROMWHEREJOINGROUPORDERLIMIT0123456789ABCDEF{}()<>=*;:+-_".split("");
  const pick = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
  const rgbOf = (c) => (c.match(/\d+(\.\d+)?/g) || ["11", "14", "20"]).slice(0, 3).map(Number);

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
    probe.style.color = "var(--accent, #c2569a)"; const ac = getComputedStyle(probe).color;
    probe.style.color = "var(--fg, #e6edf3)"; const fg = getComputedStyle(probe).color;
    probe.remove();
    let bgc = getComputedStyle(document.body).backgroundColor;
    if (/rgba\(.*,\s*0\)$/.test(bgc)) bgc = "rgb(11, 14, 20)";
    const bg = rgbOf(bgc);
    ctx.fillStyle = `rgb(${bg})`; ctx.fillRect(0, 0, W, H);
    el.style.background = "transparent";

    const FS = W < 640 ? 13 : 15, CW = FS + 3, RH = FS + 4;
    ctx.font = `500 ${FS}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    const n = Math.ceil(W / CW);
    const cols = Array.from({ length: n }, () => ({
      y: H * (0.25 - Math.random() * 0.75),         // head position (px): some already on screen
      v: 380 + Math.random() * 520,                // fall speed (px/s)
      cy: 0,                                       // cleared from the top down to here (px)
      cs: 600 + Math.random() * 380,               // when this column starts clearing (ms)
      cv: H / (520 + Math.random() * 520),         // clearing speed (px/ms)
    }));
    const t0 = performance.now();
    let last = t0, done = false, raf = 0;

    const finish = (fast) => {
      if (done) return; done = true; cancelAnimationFrame(raf);
      html.classList.remove("nx-booting");
      if (fast && el.animate) el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "ease-out" }).onfinish = () => el.remove();
      else el.remove();
      ["pointerdown", "keydown", "wheel", "touchstart"].forEach((k) => removeEventListener(k, skip, true));
    };
    const skip = () => finish(true);
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach((k) => addEventListener(k, skip, { capture: true, passive: true }));

    const frame = (now) => {
      const t = now - t0, dt = Math.min(48, now - last); last = now;
      let open = 0;
      cols.forEach((c, i) => {
        const x = i * CW;
        // fade what is below the cleared edge, leaving trails
        if (c.cy < H) { ctx.fillStyle = `rgba(${bg},0.2)`; ctx.fillRect(x, c.cy, CW, H - c.cy); }
        // the falling head: bright, with the glyph above it in the accent
        c.y += c.v * dt / 1000;
        if (c.y > H + RH * 4 && t < 900) { c.y = -RH * (2 + Math.random() * 12); }
        const hy = Math.floor(c.y / RH) * RH;
        if (hy >= c.cy && hy < H) {
          ctx.fillStyle = ac; ctx.fillText(pick(), x + CW / 2, hy - RH);
          ctx.fillStyle = fg; ctx.fillText(pick(), x + CW / 2, hy);
        }
        // reveal: each column clears downward at its own pace, with a glowing glyph on its edge
        if (t > c.cs && c.cy < H) {
          c.cy = Math.min(H, c.cy + c.cv * dt);
          ctx.clearRect(x, 0, CW, c.cy);
          if (c.cy < H) {
            ctx.save(); ctx.shadowColor = ac; ctx.shadowBlur = 12; ctx.fillStyle = fg;
            ctx.fillText(pick(), x + CW / 2, Math.floor(c.cy / RH) * RH); ctx.restore();
          }
        }
        if (c.cy >= H) open++;
      });
      if (open === n || t > 2600) { finish(false); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }

  run(document.getElementById("nx-boot"));
  // a back/forward restore shows the page again from the cache: play the intro again
  addEventListener("pageshow", (e) => {
    if (!e.persisted || document.getElementById("nx-boot")) return;
    const el = document.createElement("div"); el.id = "nx-boot"; el.setAttribute("aria-hidden", "true");
    el.appendChild(document.createElement("canvas")); document.body.prepend(el); run(el);
  });
})();
