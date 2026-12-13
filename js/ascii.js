/* LETHAL portfolio — side rain + dramatic teardrop + fx detail */
(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CY = "#81edf6", PK = "#ff5bd0", INK = "#ecf6ff", DIM = "#2d3f63";
  const GLYPHS = "01<>[]{}()/\\|=+*#~:;.-_^oxv░▒█".split("");
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[(Math.random() * a.length) | 0];
  const DPR = () => Math.min(2, window.devicePixelRatio || 1);

  /* ================= side rain ================= */
  const rainCv = document.getElementById("rain");
  const rc = rainCv.getContext("2d");
  let cw, ch, FS, cols, drops, bandL, bandR, dpr;
  let scrollBoost = 0, hudOff = 0;

  function sizeRain() {
    dpr = DPR();
    cw = rainCv.width = Math.floor(innerWidth * dpr);
    ch = rainCv.height = Math.floor(innerHeight * dpr);
    rainCv.style.width = innerWidth + "px"; rainCv.style.height = innerHeight + "px";
    FS = (innerWidth < 640 ? 13 : 15) * dpr;
    const band = Math.max(90, (innerWidth - 960) / 2 + 48) * dpr;
    bandL = band; bandR = cw - band;
    cols = Math.ceil(cw / FS);
    drops = [];
    for (let i = 0; i < cols; i++) {
      const x = i * FS;
      const inSide = x < bandL || x > bandR;
      drops.push(inSide ? {
        x, y: rand(-ch, 0), s: rand(0.4, 1.4) * FS, g: pick(GLYPHS),
        tail: 4 + (Math.random() * 10 | 0)
      } : null);
    }
  }
  sizeRain();
  addEventListener("resize", sizeRain);
  addEventListener("scroll", () => {
    scrollBoost = Math.min(2.4, scrollBoost + 0.25);
    hudOff = scrollY;
  }, { passive: true });

  function rain() {
    rc.fillStyle = "rgba(4,7,18,0.14)";
    rc.fillRect(0, 0, cw, ch);
    rc.font = FS + "px JetBrains Mono, monospace";
    rc.textBaseline = "top";
    const boost = 1 + scrollBoost;
    for (const d of drops) {
      if (!d) continue;
      if (Math.random() < 0.04) d.g = pick(GLYPHS);
      // tail
      for (let t = d.tail; t >= 1; t--) {
        rc.globalAlpha = 0.10 * (1 - t / (d.tail + 2));
        rc.fillStyle = DIM;
        rc.fillText(pick(GLYPHS), d.x, d.y - t * FS);
      }
      // head
      rc.globalAlpha = 0.95; rc.fillStyle = CY;
      rc.fillText(d.g, d.x, d.y);
      rc.globalAlpha = 0.5; rc.fillStyle = INK;
      rc.fillText(d.g, d.x, d.y - FS);
      d.y += d.s * boost;
      if (d.y > ch + rand(0, ch * 0.3)) { d.y = rand(-ch * 0.4, 0); d.s = rand(0.4, 1.4) * FS; d.tail = 4 + (Math.random() * 10 | 0); }
    }
    // edge HUD ticks
    rc.globalAlpha = 0.55; rc.fillStyle = DIM; rc.font = (10 * dpr) + "px JetBrains Mono, monospace";
    for (let y = -(hudOff * dpr % (46 * dpr)); y < ch; y += 46 * dpr) {
      rc.fillText("—", 10 * dpr, y);
      rc.fillText("—", cw - 22 * dpr, y);
      const n = (((y + hudOff * dpr) / (46 * dpr)) | 0);
      if (n % 3 === 0) {
        rc.fillText(("0" + ((n * 7) & 255).toString(16)).slice(-2).toUpperCase(), 22 * dpr, y);
        rc.fillText(("0" + ((n * 13) & 255).toString(16)).slice(-2).toUpperCase(), cw - 40 * dpr, y);
      }
    }
    rc.globalAlpha = 1;
    scrollBoost *= 0.92; if (scrollBoost < 0.01) scrollBoost = 0;
    requestAnimationFrame(rain);
  }
  requestAnimationFrame(rain);

  /* ================= fx: cursor trail + ambient + ripple ================= */
  const fxCv = document.getElementById("fx");
  const fx = fxCv.getContext("2d");
  let fw, fh, trail = [], ambient = [], ripples = [];
  function sizeFx() {
    const d = DPR();
    fxCv.width = innerWidth * d; fxCv.height = innerHeight * d;
    fxCv.style.width = innerWidth + "px"; fxCv.style.height = innerHeight + "px";
    fx.setTransform(d, 0, 0, d, 0, 0);
    fw = innerWidth; fh = innerHeight;
  }
  sizeFx(); addEventListener("resize", sizeFx);
  let lastSpawn = 0;
  if (!reduce) addEventListener("pointermove", e => {
    const now = performance.now();
    if (now - lastSpawn < 24) return; lastSpawn = now;
    trail.push({ x: e.clientX + rand(-4, 4), y: e.clientY + rand(-4, 4), g: pick(GLYPHS), a: 1, vy: rand(-0.3, 0.3), vx: rand(-0.3, 0.3) });
    if (trail.length > 90) trail.shift();
  }, { passive: true });

  function rippleFrom(x, y) { ripples.push({ x, y, r: 0, a: 1, sp: 7 }, { x, y, r: 0, a: .7, sp: 12 }); }

  function fxLoop() {
    fx.clearRect(0, 0, fw, fh);
    fx.font = '14px JetBrains Mono, monospace'; fx.textBaseline = "middle"; fx.textAlign = "center";
    // cursor trail
    for (const p of trail) {
      p.x += p.vx; p.y += p.vy; p.a -= 0.022; if (p.a <= 0) continue;
      fx.globalAlpha = Math.max(0, p.a); fx.fillStyle = Math.random() < 0.15 ? PK : CY;
      fx.fillText(p.g, p.x, p.y);
    }
    trail = trail.filter(p => p.a > 0);
    // ambient drifters
    if (!reduce && Math.random() < 0.08) ambient.push({ x: rand(0, fw), y: fh + 10, g: pick(GLYPHS), a: rand(.1, .3), s: rand(.2, .7) });
    for (const p of ambient) { p.y -= p.s; p.a -= 0.001; if (p.a <= 0) continue; fx.globalAlpha = p.a; fx.fillStyle = DIM; fx.fillText(p.g, p.x, p.y); }
    ambient = ambient.filter(p => p.a > 0 && p.y > -10);
    // reveal ripples
    for (const r of ripples) {
      r.r += r.sp; r.a -= 0.02; if (r.a <= 0) continue;
      const n = Math.max(10, (r.r / 16) | 0);
      fx.globalAlpha = r.a * 0.8; fx.fillStyle = CY;
      for (let k = 0; k < n; k++) { const a = (k / n) * 6.2832; fx.fillText(pick(GLYPHS), r.x + Math.cos(a) * r.r, r.y + Math.sin(a) * r.r * 0.9); }
    }
    ripples = ripples.filter(r => r.a > 0);
    fx.globalAlpha = 1;
    requestAnimationFrame(fxLoop);
  }
  requestAnimationFrame(fxLoop);

  /* ================= dramatic teardrop intro ================= */
  const intro = document.getElementById("intro");
  const skipBtn = document.getElementById("skip");

  function finishIntro() {
    if (!intro || intro.classList.contains("done")) return;
    intro.classList.add("done");
    document.body.classList.remove("lock");
    rippleFrom(innerWidth / 2, innerHeight * 0.5);
    setTimeout(() => intro && intro.remove(), 800);
    revealHero();
  }

  if (reduce || !intro) {
    document.body.classList.remove("lock");
    if (intro) intro.remove();
    revealHero();
  } else {
    document.body.classList.add("lock");
    runDrop();
    skipBtn && skipBtn.addEventListener("click", finishIntro);
    intro.addEventListener("click", e => { if (e.target !== skipBtn) finishIntro(); });
    setTimeout(finishIntro, 9000);
  }

  function runDrop() {
    const cv = document.getElementById("drop"), g = cv.getContext("2d");
    let W, H, d = DPR();
    function size() { W = cv.width = innerWidth * d; H = cv.height = innerHeight * d; cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px"; }
    size(); addEventListener("resize", size);
    const cx = () => W / 2, impactY = () => H * 0.66;
    const F = (innerWidth < 640 ? 13 : 18) * d;

    // detailed teardrop art + brightness weight per line (core glows)
    const ART = [",", "/^\\", "/:::\\", "|:::::|", "|:::::|", "\\:::/", "\\_/"];
    const GLOW = [.4, .7, .85, 1, 1, .8, .6];

    let y = -F * 10, vy = 0.5 * d, grav = 0.26 * d, wob = 0, chargeT = 0;
    const trailH = [];
    let phase = "charge";
    const parts = [], rings = [], crown = [], embers = [], column = [], ground = [];
    let flash = 0, shake = 0, t0 = 0, converge = [];

    // converging glyphs during charge
    for (let i = 0; i < 46; i++) converge.push({ a: rand(0, 6.28), r: rand(120, 360) * d, g: pick(GLYPHS), sp: rand(3, 7) * d });

    function drawDrop(px, py, alpha) {
      g.save(); g.translate(px, py); g.textAlign = "center"; g.textBaseline = "middle";
      g.font = `700 ${F}px JetBrains Mono, monospace`;
      ART.forEach((ln, i) => {
        g.globalAlpha = alpha * (0.5 + GLOW[i] * 0.5);
        g.shadowColor = CY; g.shadowBlur = 16 * d * GLOW[i];
        g.fillStyle = GLOW[i] > 0.9 ? INK : CY;
        g.fillText(ln, 0, (i - 3) * F * 0.82);
      });
      g.restore(); g.globalAlpha = 1; g.shadowBlur = 0;
    }

    function explode() {
      phase = "boom"; flash = 1; shake = 22 * d; t0 = performance.now();
      const ix = cx(), iy = impactY();
      for (let i = 0; i < 340; i++) {
        const ang = rand(-Math.PI, 0) + (Math.random() < 0.25 ? rand(-.5, .5) : 0);
        const sp = rand(3, 20) * d;
        parts.push({ x: ix, y: iy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - rand(0, 6) * d, g: pick(GLYPHS), a: 1, col: Math.random() < 0.2 ? PK : (Math.random() < 0.2 ? INK : CY), glow: Math.random() < 0.3 });
      }
      for (let i = 0; i < 34; i++) crown.push({ x: ix + rand(-30, 30) * d, y: iy, vx: rand(-7, 7) * d, vy: rand(-16, -7) * d, g: pick([".", "'", ":", "`", "o"]), a: 1 });
      rings.push({ r: 0, a: 1, sp: 7 * d, col: CY }, { r: 0, a: .9, sp: 12 * d, col: CY }, { r: 0, a: .7, sp: 18 * d, col: PK });
      for (let i = 0; i < 24; i++) column.push({ x: ix + rand(-10, 10) * d, y: iy, vy: rand(-26, -10) * d, g: pick(GLYPHS), a: 1 });
      for (let s = 1; s <= 40; s++) ground.push({ x: ix, y: iy, dir: s % 2 ? 1 : -1, off: 0, a: 1, g: pick(["-", "=", "~", "_"]) });
    }

    function frame(now) {
      g.clearRect(0, 0, W, H);
      const sx = shake ? rand(-shake, shake) : 0, sy = shake ? rand(-shake, shake) : 0;
      g.save(); g.translate(sx, sy);

      if (phase === "charge") {
        chargeT++;
        // guide line flicker
        g.globalAlpha = 0.15 + Math.random() * 0.1; g.strokeStyle = CY; g.lineWidth = 1;
        g.beginPath(); g.moveTo(cx(), 0); g.lineTo(cx(), impactY()); g.stroke(); g.globalAlpha = 1;
        // converging glyphs
        g.font = `${F * 0.8}px JetBrains Mono, monospace`; g.textAlign = "center"; g.textBaseline = "middle";
        for (const c of converge) { c.r -= c.sp; const x = cx() + Math.cos(c.a) * c.r, yy = (F * -4) + Math.sin(c.a) * c.r * 0.5; g.globalAlpha = Math.max(0, 1 - c.r / 360 / d); g.fillStyle = CY; if (c.r > 0) g.fillText(c.g, x, yy + 40 * d); }
        g.globalAlpha = 1;
        // pulsing core forming
        const p = chargeT / 42;
        drawDrop(cx(), -F * 2, Math.min(1, p));
        if (chargeT > 42) { phase = "fall"; y = -F * 2; }
      } else if (phase === "fall") {
        vy += grav; y += vy; wob += 0.16;
        const px = cx() + Math.sin(wob) * 7 * d;
        trailH.push({ x: px, y }); if (trailH.length > 34) trailH.shift();
        // comet trail
        g.font = `${F * 0.78}px JetBrains Mono, monospace`; g.textAlign = "center"; g.textBaseline = "middle";
        for (let i = 0; i < trailH.length; i++) { const t = trailH[i], a = (i / trailH.length) * 0.6; g.globalAlpha = a; g.fillStyle = i % 4 ? CY : INK; g.fillText(pick(GLYPHS), t.x, t.y - F * 2); }
        // speed lines
        g.globalAlpha = 0.25; g.strokeStyle = CY; g.lineWidth = 1;
        for (let k = -2; k <= 2; k++) { if (!k) continue; g.beginPath(); g.moveTo(px + k * 10 * d, y - F * 5); g.lineTo(px + k * 10 * d, y - F * 2); g.stroke(); }
        g.globalAlpha = 1;
        drawDrop(px, y, 1);
        if (y >= impactY()) explode();
      } else {
        if (flash > 0) { g.fillStyle = `rgba(200,250,255,${flash * 0.16})`; g.fillRect(-sx, -sy, W, H); flash -= 0.045; }
        const ix = cx(), iy = impactY();
        // vertical light column
        g.font = `${F}px JetBrains Mono, monospace`; g.textAlign = "center"; g.textBaseline = "middle";
        for (const c of column) { c.y += c.vy; c.vy += 0.5 * d; c.a -= 0.03; if (c.a <= 0) continue; g.globalAlpha = c.a; g.fillStyle = CY; g.shadowColor = CY; g.shadowBlur = 10 * d; g.fillText(c.g, c.x, c.y); }
        g.shadowBlur = 0;
        // rings
        g.font = `${F * 0.7}px JetBrains Mono, monospace`;
        for (const r of rings) { r.r += r.sp; r.a -= 0.013; if (r.a <= 0) continue; const n = Math.max(14, (r.r / (F * 0.85)) | 0); g.globalAlpha = r.a; g.fillStyle = r.col; for (let k = 0; k < n; k++) { const a = (k / n) * 6.2832; g.fillText(pick(GLYPHS), ix + Math.cos(a) * r.r, iy + Math.sin(a) * r.r * 0.55); } }
        // ground ripple
        for (const gr of ground) { gr.off += 9 * d; gr.a -= 0.02; if (gr.a <= 0) continue; g.globalAlpha = gr.a; g.fillStyle = PK; g.fillText(gr.g, ix + gr.dir * gr.off, iy + 2 * d); }
        // burst
        g.font = `700 ${F * 0.85}px JetBrains Mono, monospace`;
        for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.42 * d; p.vx *= 0.99; p.a -= 0.011; if (p.a <= 0) continue; g.globalAlpha = Math.max(0, p.a); g.fillStyle = p.col; if (p.glow) { g.shadowColor = p.col; g.shadowBlur = 8 * d; } g.fillText(p.g, p.x, p.y); g.shadowBlur = 0; }
        // crown droplets
        for (const c of crown) { c.x += c.vx; c.y += c.vy; c.vy += 0.6 * d; c.a -= 0.016; if (c.a <= 0) continue; g.globalAlpha = Math.max(0, c.a); g.fillStyle = INK; g.fillText(c.g, c.x, c.y); }
        // embers rising late
        if (now - t0 > 400 && Math.random() < 0.4) embers.push({ x: ix + rand(-120, 120) * d, y: iy, vy: rand(-2, -0.6) * d, g: pick(GLYPHS), a: rand(.3, .7) });
        for (const e of embers) { e.y += e.vy; e.a -= 0.008; if (e.a <= 0) continue; g.globalAlpha = e.a; g.fillStyle = CY; g.fillText(e.g, e.x, e.y); }
        g.globalAlpha = 1;
        shake *= 0.85; if (shake < 0.4) shake = 0;
        if (now - t0 > 1900) { g.restore(); finishIntro(); return; }
      }
      g.restore();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ================= reveal + decrypt ================= */
  function revealHero() { document.querySelectorAll(".hero [data-decrypt], .banner").forEach(decryptRun); }
  const CS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&/\\<>*+=0123456789".split("");
  function decryptRun(el) {
    if (el.dataset.done) return; el.dataset.done = "1"; if (reduce) return;
    const final = el.textContent, len = final.length; let frame = 0; const total = Math.min(30, 8 + len);
    const iv = setInterval(() => {
      frame++; let out = "";
      for (let i = 0; i < len; i++) { const c = final[i]; if (c === " " || c === "\n") { out += c; continue; } out += i < (frame / total) * len ? c : pick(CS); }
      el.textContent = out; if (frame >= total) { clearInterval(iv); el.textContent = final; }
    }, 26);
  }
  const io = new IntersectionObserver((es) => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      e.target.querySelectorAll("[data-decrypt]").forEach(decryptRun);
      if (e.target.classList.contains("bars-host")) e.target.querySelectorAll(".bars li").forEach(li => { li.style.setProperty("--w", li.dataset.level + "%"); li.classList.add("on"); });
      io.unobserve(e.target);
    });
  }, { threshold: 0.16 });
  document.querySelectorAll(".block, .project, .card, .rule").forEach(el => { el.classList.add("reveal"); io.observe(el); });
  document.querySelectorAll(".stack-col").forEach(el => { el.classList.add("bars-host"); io.observe(el); });

  /* scroll progress + year */
  const bar = document.querySelector(".progress i");
  if (bar) addEventListener("scroll", () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
  }, { passive: true });
  const yr = document.getElementById("year"); if (yr) yr.textContent = new Date().getFullYear();
})();
