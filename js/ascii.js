/* P4EPM portfolio — side rain + ASCII shark intro + fx detail */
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
      drops.push(inSide ? { x, y: rand(-ch, 0), s: rand(0.4, 1.4) * FS, g: pick(GLYPHS), tail: 4 + (Math.random() * 10 | 0) } : null);
    }
  }
  sizeRain();
  addEventListener("resize", sizeRain);
  addEventListener("scroll", () => { scrollBoost = Math.min(2.4, scrollBoost + 0.25); hudOff = scrollY; }, { passive: true });

  function rain() {
    rc.fillStyle = "rgba(4,7,18,0.14)"; rc.fillRect(0, 0, cw, ch);
    rc.font = FS + "px JetBrains Mono, monospace"; rc.textBaseline = "top";
    const boost = 1 + scrollBoost;
    for (const d of drops) {
      if (!d) continue;
      if (Math.random() < 0.04) d.g = pick(GLYPHS);
      for (let t = d.tail; t >= 1; t--) { rc.globalAlpha = 0.10 * (1 - t / (d.tail + 2)); rc.fillStyle = DIM; rc.fillText(pick(GLYPHS), d.x, d.y - t * FS); }
      rc.globalAlpha = 0.95; rc.fillStyle = CY; rc.fillText(d.g, d.x, d.y);
      rc.globalAlpha = 0.5; rc.fillStyle = INK; rc.fillText(d.g, d.x, d.y - FS);
      d.y += d.s * boost;
      if (d.y > ch + rand(0, ch * 0.3)) { d.y = rand(-ch * 0.4, 0); d.s = rand(0.4, 1.4) * FS; d.tail = 4 + (Math.random() * 10 | 0); }
    }
    rc.globalAlpha = 0.55; rc.fillStyle = DIM; rc.font = (10 * dpr) + "px JetBrains Mono, monospace";
    for (let y = -(hudOff * dpr % (46 * dpr)); y < ch; y += 46 * dpr) {
      rc.fillText("—", 10 * dpr, y); rc.fillText("—", cw - 22 * dpr, y);
      const n = (((y + hudOff * dpr) / (46 * dpr)) | 0);
      if (n % 3 === 0) { rc.fillText(("0" + ((n * 7) & 255).toString(16)).slice(-2).toUpperCase(), 22 * dpr, y); rc.fillText(("0" + ((n * 13) & 255).toString(16)).slice(-2).toUpperCase(), cw - 40 * dpr, y); }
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
  function sizeFx() { const d = DPR(); fxCv.width = innerWidth * d; fxCv.height = innerHeight * d; fxCv.style.width = innerWidth + "px"; fxCv.style.height = innerHeight + "px"; fx.setTransform(d, 0, 0, d, 0, 0); fw = innerWidth; fh = innerHeight; }
  sizeFx(); addEventListener("resize", sizeFx);
  let lastSpawn = 0;
  if (!reduce) addEventListener("pointermove", e => {
    const now = performance.now(); if (now - lastSpawn < 24) return; lastSpawn = now;
    trail.push({ x: e.clientX + rand(-4, 4), y: e.clientY + rand(-4, 4), g: pick(GLYPHS), a: 1, vy: rand(-0.3, 0.3), vx: rand(-0.3, 0.3) });
    if (trail.length > 90) trail.shift();
  }, { passive: true });
  function rippleFrom(x, y) { ripples.push({ x, y, r: 0, a: 1, sp: 7 }, { x, y, r: 0, a: .7, sp: 12 }); }

  function fxLoop() {
    fx.clearRect(0, 0, fw, fh);
    fx.font = '14px JetBrains Mono, monospace'; fx.textBaseline = "middle"; fx.textAlign = "center";
    for (const p of trail) { p.x += p.vx; p.y += p.vy; p.a -= 0.022; if (p.a <= 0) continue; fx.globalAlpha = Math.max(0, p.a); fx.fillStyle = Math.random() < 0.15 ? PK : CY; fx.fillText(p.g, p.x, p.y); }
    trail = trail.filter(p => p.a > 0);
    if (!reduce && Math.random() < 0.08) ambient.push({ x: rand(0, fw), y: fh + 10, g: pick(GLYPHS), a: rand(.1, .3), s: rand(.2, .7) });
    for (const p of ambient) { p.y -= p.s; p.a -= 0.001; if (p.a <= 0) continue; fx.globalAlpha = p.a; fx.fillStyle = DIM; fx.fillText(p.g, p.x, p.y); }
    ambient = ambient.filter(p => p.a > 0 && p.y > -10);
    for (const r of ripples) { r.r += r.sp; r.a -= 0.02; if (r.a <= 0) continue; const n = Math.max(10, (r.r / 16) | 0); fx.globalAlpha = r.a * 0.8; fx.fillStyle = CY; for (let k = 0; k < n; k++) { const a = (k / n) * 6.2832; fx.fillText(pick(GLYPHS), r.x + Math.cos(a) * r.r, r.y + Math.sin(a) * r.r * 0.9); } }
    ripples = ripples.filter(r => r.a > 0);
    fx.globalAlpha = 1;
    requestAnimationFrame(fxLoop);
  }
  requestAnimationFrame(fxLoop);

  /* ================= ASCII shark intro ================= */
  const intro = document.getElementById("intro");
  const skipBtn = document.getElementById("skip");

  function finishIntro() {
    if (!intro || intro.classList.contains("done")) return;
    intro.classList.add("done"); document.body.classList.remove("lock");
    rippleFrom(innerWidth / 2, innerHeight * 0.46);
    setTimeout(() => intro && intro.remove(), 800);
    revealHero();
  }

  if (reduce || !intro) {
    document.body.classList.remove("lock"); if (intro) intro.remove(); revealHero();
  } else {
    document.body.classList.add("lock"); runShark();
    skipBtn && skipBtn.addEventListener("click", finishIntro);
    intro.addEventListener("click", e => { if (e.target !== skipBtn) finishIntro(); });
    setTimeout(finishIntro, 14000);
  }

  // ---------- shark sprite: sleek side-view silhouette filled with ASCII, counter-shaded ----------
  function buildShark() {
    const W0 = 460, H0 = 200, S = 2;
    const cv = document.createElement("canvas"); cv.width = W0 * S; cv.height = H0 * S;
    const c = cv.getContext("2d"); c.scale(S, S);
    const p = new Path2D();
    p.moveTo(452, 108);
    p.quadraticCurveTo(420, 80, 360, 78);       // snout -> head
    p.quadraticCurveTo(310, 70, 262, 72);       // back
    p.quadraticCurveTo(240, 30, 222, 6);        // dorsal leading edge
    p.quadraticCurveTo(214, 40, 196, 74);       // dorsal trailing edge
    p.quadraticCurveTo(140, 78, 92, 98);        // back -> tail stalk
    p.quadraticCurveTo(60, 70, 26, 18);         // upper tail lobe
    p.quadraticCurveTo(44, 70, 62, 106);        // tail notch
    p.quadraticCurveTo(46, 130, 30, 176);       // lower tail lobe
    p.quadraticCurveTo(70, 134, 96, 114);
    p.quadraticCurveTo(140, 138, 190, 140);     // belly
    p.quadraticCurveTo(212, 160, 238, 192);     // pectoral fin
    p.quadraticCurveTo(240, 160, 262, 140);
    p.quadraticCurveTo(350, 146, 410, 126);     // belly -> jaw
    p.quadraticCurveTo(440, 118, 452, 108);
    p.closePath();

    c.save(); c.clip(p);
    const gr = c.createLinearGradient(0, 10, 0, 190);
    gr.addColorStop(0, "rgba(40,90,130,0.55)"); gr.addColorStop(0.55, "rgba(30,70,110,0.35)");
    gr.addColorStop(0.6, "rgba(200,240,255,0.2)"); gr.addColorStop(1, "rgba(200,240,255,0.1)");
    c.fillStyle = gr; c.fillRect(0, 0, W0, H0);
    c.font = "bold 8px JetBrains Mono, monospace"; c.textAlign = "center"; c.textBaseline = "middle";
    const cells = [], step = 7, TOP = "#%@&8=+*".split(""), BEL = ".:-',".split("");
    for (let gy = 4; gy < H0; gy += step) for (let gx = 4; gx < W0; gx += step) {
      if (!c.isPointInPath(p, gx * S, gy * S)) continue;
      const belly = gy > 114 + (gx - 250) * 0.03;
      const chh = belly ? pick(BEL) : pick(TOP);
      const col = belly ? "#d8f6ff" : (Math.random() < 0.35 ? CY : "#4fa9c4");
      c.globalAlpha = 0.85; c.fillStyle = col; c.fillText(chh, gx, gy);
      cells.push({ x: gx, y: gy, ch: chh, col });
    }
    c.restore();
    // outline + lateral line + gills + mouth + eye
    c.globalAlpha = 1; c.lineWidth = 1.5; c.strokeStyle = CY; c.shadowColor = CY; c.shadowBlur = 10; c.stroke(p);
    c.shadowBlur = 0; c.lineWidth = 0.7; c.strokeStyle = "rgba(236,246,255,0.55)"; c.stroke(p);
    c.setLineDash([3, 4]); c.strokeStyle = "rgba(129,237,246,0.45)";
    c.beginPath(); c.moveTo(110, 101); c.quadraticCurveTo(260, 96, 395, 104); c.stroke(); c.setLineDash([]);
    c.strokeStyle = "rgba(129,237,246,0.75)"; c.lineWidth = 1.3;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(318 + i * 9, 95); c.quadraticCurveTo(311 + i * 9, 110, 318 + i * 9, 125); c.stroke(); }
    c.beginPath(); c.moveTo(400, 121); c.quadraticCurveTo(425, 125, 446, 113); c.stroke();
    c.fillStyle = INK; c.shadowColor = CY; c.shadowBlur = 8; c.beginPath(); c.arc(404, 95, 4, 0, 6.2832); c.fill();
    c.shadowBlur = 0; c.fillStyle = "#050a16"; c.beginPath(); c.arc(405, 95, 1.8, 0, 6.2832); c.fill();
    return { cv, W0, H0, cells };
  }

  function runShark() {
    const cv = document.getElementById("drop"), g = cv.getContext("2d");
    const shark = buildShark();
    let W, H;
    function size() { const d = DPR(); cv.width = innerWidth * d; cv.height = innerHeight * d; cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px"; g.setTransform(d, 0, 0, d, 0, 0); W = innerWidth; H = innerHeight; }
    size(); addEventListener("resize", size);

    const LW = Math.min(420, innerWidth * 0.42), LH = LW * shark.H0 / shark.W0, SL = 48;
    const cx = W / 2, cy = H * 0.5, rx = Math.min(W * 0.3, 380), ry = rx * 0.3;
    const V = Math.max(8, W / 115);                 // swim speed, px per 60fps frame
    let x = -LW * 0.7, y = cy + ry, th = Math.PI / 2, phase = "in";
    let faceX = 1, tilt = 0, sc = 1, alpha = 1, wave = 0, t = 0, last = performance.now();
    let ringT = 0, bubT = 0, disT = 0, finished = false, drift = 0;
    const rings = [], bubbles = [], parts = [];
    const WCH = " .-~~=".split(""), GX = 13, GY = 17;

    function water() {
      // deep-water backdrop + light shafts
      const bg = g.createRadialGradient(cx, H * 0.35, 0, cx, H * 0.35, Math.max(W, H) * 0.8);
      bg.addColorStop(0, "#0b1a30"); bg.addColorStop(1, "#040712");
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < 5; i++) {
        const sx = W * (0.15 + i * 0.18) + Math.sin(t * 0.01 + i) * 40;
        const lg = g.createLinearGradient(0, 0, 0, H);
        lg.addColorStop(0, "rgba(129,237,246,0.05)"); lg.addColorStop(1, "rgba(129,237,246,0)");
        g.fillStyle = lg; g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + 50, 0); g.lineTo(sx + 160, H); g.lineTo(sx + 60, H); g.fill();
      }
      g.globalCompositeOperation = "source-over";
      // ASCII water surface field, brightened where ripple rings pass
      g.font = "12px JetBrains Mono, monospace"; g.textAlign = "center"; g.textBaseline = "middle";
      for (let yy = GY / 2; yy < H; yy += GY) for (let xx = GX / 2; xx < W; xx += GX) {
        let v = (0.5 + 0.5 * Math.sin(xx * 0.018 + yy * 0.006 + t * 0.025) * Math.sin(yy * 0.045 - t * 0.018 + xx * 0.004)) * 0.21;
        let boost = 0;
        for (const r of rings) { const dd = Math.abs(Math.hypot(xx - r.x, (yy - r.y) / 0.42) - r.r); if (dd < 22) boost += (1 - dd / 22) * r.a; }
        v += boost * 1.5;
        if (v < 0.07) continue;
        g.globalAlpha = Math.min(0.9, v * 1.3);
        g.fillStyle = boost > 0.3 ? INK : boost > 0.06 ? CY : "#2b5c7a";
        g.fillText(WCH[Math.min(WCH.length - 1, (v * WCH.length * 1.6) | 0)], xx, yy);
      }
      g.globalAlpha = 1;
    }

    // draw the sprite in vertical slices so the body undulates (tail swings most)
    function drawShark(px, py) {
      const w = LW * sc, h = LH * sc, sw = shark.cv.width / SL, dw = w / SL;
      // soft shadow below
      const sh = g.createRadialGradient(px, py + h * 0.62, 0, px, py + h * 0.62, w * 0.45);
      sh.addColorStop(0, "rgba(0,0,0,0.35)"); sh.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = sh; g.fillRect(px - w, py, w * 2, h * 1.3);
      g.save(); g.globalAlpha = alpha; g.translate(px, py); g.rotate(tilt); g.scale(faceX, 1);
      for (let i = 0; i < SL; i++) {
        const u = i / SL, k = (1 - u) * (1 - u);
        const off = Math.sin(wave - u * 5) * h * 0.09 * k;
        g.drawImage(shark.cv, i * sw, 0, sw + 1, shark.cv.height, -w / 2 + i * dw, -h / 2 + off, dw + 0.6, h);
      }
      g.restore();
    }

    function startDissolve() {
      phase = "dis";
      const dir = Math.sign(faceX) || 1, w = LW * sc, h = LH * sc, cs = Math.cos(tilt), sn = Math.sin(tilt);
      for (const cell of shark.cells) {
        const lx = (cell.x / shark.W0 - 0.5) * w * dir, ly = (cell.y / shark.H0 - 0.5) * h;
        parts.push({ x: x + lx * cs - ly * sn, y: y + lx * sn + ly * cs, vx: 0, vy: 0, d: (cell.x / shark.W0) * 45, a: 1, ch: cell.ch, col: cell.col, free: false });
      }
      drift = V * dir * 0.6;
      rings.push({ x, y, r: 0, a: 1, sp: 7 }, { x, y, r: 0, a: 0.8, sp: 4 });
    }

    function frame(now) {
      if (!document.body.contains(cv)) return;
      const dt = Math.min(2.5, (now - last) / 16.667); last = now; t += dt;
      g.clearRect(0, 0, W, H);
      water();

      if (phase === "in" || phase === "loop") {
        const px = x, py = y;
        if (phase === "in") {
          x += V * dt;
          if (x >= cx) { x = cx; phase = "loop"; }
        } else {
          const spd = Math.hypot(rx * Math.sin(th), ry * Math.cos(th)) || 1;
          th -= (V * dt) / spd;
          x = cx + rx * Math.cos(th); y = cy + ry * Math.sin(th);
          sc = 0.72 + 0.28 * (Math.sin(th) + 1) / 2;      // nearer = bigger
          alpha = 0.7 + 0.3 * (Math.sin(th) + 1) / 2;
          if (th <= Math.PI / 2 - Math.PI * 2) startDissolve();
        }
        const vx = x - px, vy = y - py;
        const f = Math.max(-1, Math.min(1, vx / (V * dt)));
        faceX = Math.abs(f) < 0.12 ? 0.12 * (Math.sign(f) || 1) : f;   // narrows through the turns = 3D turn
        tilt = Math.atan2(vy, Math.abs(vx) + 0.001) * 0.4 * Math.sign(faceX);
        wave += 0.22 * dt;

        const dir = Math.sign(faceX);
        ringT += dt;
        if (ringT > 5) { ringT = 0; rings.push({ x: x - dir * LW * sc * 0.42, y: y + LH * sc * 0.1, r: 4, a: 0.85, sp: 1.7 }); }
        bubT += dt;
        if (bubT > 7) { bubT = 0; bubbles.push({ x: x + dir * LW * sc * 0.2, y: y - LH * sc * 0.1, vy: -rand(0.6, 1.4), a: 0.8, ch: pick(["o", "°", "."]), s: rand(0, 6) }); }
        if (phase !== "dis") drawShark(x, y);
      }

      if (phase === "dis") {
        disT += dt;
        drift *= Math.pow(0.97, dt);
        g.font = "bold 9px JetBrains Mono, monospace"; g.textAlign = "center"; g.textBaseline = "middle";
        for (const p of parts) {
          if (!p.free) {
            p.d -= dt; p.x += drift * dt;
            if (p.d <= 0) {
              p.free = true; p.vx = drift + rand(-3, 3); p.vy = rand(-4, 1.5);
              if (Math.random() < 0.08) rings.push({ x: p.x, y: p.y, r: 2, a: 0.45, sp: 2.2 });
              if (Math.random() < 0.3) p.col = Math.random() < 0.5 ? PK : INK;
            }
          } else {
            p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(0.98, dt); p.vy = p.vy * Math.pow(0.98, dt) - 0.03 * dt;
            p.a -= 0.014 * dt;
            if (Math.random() < 0.1) p.ch = pick(GLYPHS);
          }
          if (p.a <= 0) continue;
          g.globalAlpha = Math.max(0, p.a); g.fillStyle = p.col;
          g.fillText(p.ch, p.x + (p.free ? 0 : rand(-0.6, 0.6)), p.y);
        }
        g.globalAlpha = 1;
        if (!finished && disT > 60) { finished = true; finishIntro(); }
      }

      // bubbles
      g.font = "11px JetBrains Mono, monospace";
      for (const b of bubbles) { b.y += b.vy * dt; b.s += 0.1 * dt; b.a -= 0.008 * dt; if (b.a <= 0) continue; g.globalAlpha = b.a; g.fillStyle = INK; g.fillText(b.ch, b.x + Math.sin(b.s) * 3, b.y); }
      g.globalAlpha = 1;
      // age ripples
      for (const r of rings) { r.r += r.sp * dt; r.a -= 0.0085 * dt; }
      for (let i = rings.length - 1; i >= 0; i--) if (rings[i].a <= 0) rings.splice(i, 1);
      for (let i = bubbles.length - 1; i >= 0; i--) if (bubbles[i].a <= 0) bubbles.splice(i, 1);

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ================= reveal + decrypt ================= */
  function revealHero() { document.querySelectorAll(".hero [data-decrypt], .banner").forEach(decryptRun); }
  const CS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&/\\<>*+=0123456789".split("");
  function decryptRun(el) {
    if (el.dataset.done) return; el.dataset.done = "1"; if (reduce) return;
    const final = el.textContent, len = final.length; let f = 0; const total = Math.min(30, 8 + len);
    const iv = setInterval(() => {
      f++; let out = "";
      for (let i = 0; i < len; i++) { const c = final[i]; if (c === " " || c === "\n") { out += c; continue; } out += i < (f / total) * len ? c : pick(CS); }
      el.textContent = out; if (f >= total) { clearInterval(iv); el.textContent = final; }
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
  if (bar) addEventListener("scroll", () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%"; }, { passive: true });
  const yr = document.getElementById("year"); if (yr) yr.textContent = new Date().getFullYear();
})();
