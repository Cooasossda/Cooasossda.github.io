/* P4EPM portfolio — side rain + ASCII Creation-of-Adam intro + fx detail */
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

  /* ================= ASCII Creation-of-Adam intro ================= */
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
    document.body.classList.add("lock"); runCreation();
    skipBtn && skipBtn.addEventListener("click", finishIntro);
    intro.addEventListener("click", e => { if (e.target !== skipBtn) finishIntro(); });
    setTimeout(finishIntro, 14000);
  }

  // ---------- "Creation of Adam" intro: the real fresco hands, rendered as dense ASCII ----------
  // assets/hands.png = public-domain Michelangelo crop (Wikimedia Commons), background keyed out.
  function runCreation() {
    const cv = document.getElementById("drop"), g = cv.getContext("2d");
    const off = document.createElement("canvas"), o = off.getContext("2d", { willReadFrequently: true });
    const RAMP = " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
    const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
    const easeOut = p => 1 - Math.pow(1 - p, 3);
    const easeInOut = p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const img = new Image();
    const IW = 720, IH = 266, SPLIT = 358.6;          // Adam | God split just between the fingertips
    const TIP_A = [355, 140], TIP_G = [362, 135];      // fingertips in image px
    const dA = [0.997, -0.08], dG = [-0.966, 0.256];   // reach directions (along each forearm)
    let W, H, CW, CH, cols, rows;
    function size() {
      const d = DPR(); W = innerWidth; H = innerHeight;
      cv.width = W * d; cv.height = H * d; cv.style.width = W + "px"; cv.style.height = H + "px";
      g.setTransform(d, 0, 0, d, 0, 0);
      CW = W < 700 ? 3 : 4; CH = W < 700 ? 5 : 7;
      cols = Math.ceil(W / CW); rows = Math.ceil(H / CH);
      off.width = cols; off.height = rows;
    }
    size(); addEventListener("resize", size);

    function blob(x, y, r, col, a) {
      if (a <= 0) return;
      const gr = o.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
      o.fillStyle = gr; o.beginPath(); o.arc(x, y, r, 0, 6.2832); o.fill();
    }

    let t0, last, pulled = false, finished = false, flash = 0, shockR = 0, shockC = [0, 0];

    function frame(now) {
      if (!document.body.contains(cv)) return;
      const dt = Math.min(2.5, (now - last) / 16.667); last = now;
      const T = (now - t0) / 1000;

      // reach in -> hover, sparks crackling -> pull back right before contact
      let k;
      if (T < 3.0) k = 520 - 494 * easeOut(clamp((T - 0.15) / 2.85));
      else if (T < 4.0) k = 26 - 25 * easeInOut((T - 3.0) / 1.0) + Math.sin(T * 44) * 0.35;
      else {
        if (!pulled) { pulled = true; flash = 1; shockR = 0; }
        k = 1 + 900 * Math.pow(clamp((T - 4.0) / 1.3), 2.2);
      }
      const zoom = 1 + 0.22 * easeInOut(clamp((T - 0.4) / 3.6)) - (pulled ? 0.12 * easeOut(clamp((T - 4.0) / 1.2)) : 0);
      const decode = Math.max(0, 1 - T / 1.6);
      if (T > 4.35 && !finished) { finished = true; finishIntro(); }
      const oA = [-dA[0] * k, -dA[1] * k], oG = [-dG[0] * k, -dG[1] * k];

      // ---- scene into a tiny canvas, one pixel per character cell ----
      o.setTransform(1, 0, 0, 1, 0, 0); o.fillStyle = "#000"; o.fillRect(0, 0, cols, rows);
      const base = W < 700 ? W / 420 : Math.min(W / 560, H / 260), s = base * zoom;
      const gx = (TIP_A[0] + TIP_G[0]) / 2, gy = (TIP_A[1] + TIP_G[1]) / 2;
      o.setTransform(1 / CW, 0, 0, 1 / CH, 0, 0);
      o.translate(W / 2, H / 2); o.scale(s, s); o.translate(-gx, -gy);
      o.imageSmoothingEnabled = true;
      o.drawImage(img, 0, 0, SPLIT, IH, oA[0], oA[1], SPLIT, IH);
      o.drawImage(img, SPLIT, 0, IW - SPLIT, IH, SPLIT + oG[0], oG[1], IW - SPLIT, IH);

      // spark in the gap
      const a = [TIP_A[0] + oA[0], TIP_A[1] + oA[1]], b = [TIP_G[0] + oG[0], TIP_G[1] + oG[1]];
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, gap = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const pr = clamp(1 - (gap - 7) / 90) * (pulled ? Math.max(0, 1 - (T - 4.0) * 3) : 1);
      if (pr > 0) {
        blob(mx, my, 14 + 50 * pr, "255,91,208", 0.3 * pr);
        blob(mx, my, 4 + 16 * pr, "255,255,255", 0.9 * pr * (0.75 + 0.25 * Math.random()));
        if (gap < 45) for (let n = 0; n < 2; n++) {
          o.beginPath(); o.moveTo(a[0], a[1]);
          for (let st = 1; st < 6; st++) { const u = st / 6, j = 1 + 4 * pr; o.lineTo(a[0] + (b[0] - a[0]) * u + rand(-j, j), a[1] + (b[1] - a[1]) * u + rand(-j, j)); }
          o.lineTo(b[0], b[1]);
          o.strokeStyle = `rgba(255,91,208,${0.6 * pr})`; o.lineWidth = 1.6; o.stroke();
          o.strokeStyle = `rgba(255,255,255,${0.95 * pr})`; o.lineWidth = 0.6; o.stroke();
        }
      }
      if (pulled) {
        if (shockR === 0) shockC = [mx, my];
        shockR += 11 * dt;
        const sa = Math.max(0, 1 - shockR / 480);
        o.lineWidth = 1 + 3 * sa;
        o.strokeStyle = `rgba(129,237,246,${sa})`; o.beginPath(); o.arc(shockC[0], shockC[1], shockR, 0, 6.2832); o.stroke();
        o.strokeStyle = `rgba(255,91,208,${sa * 0.8})`; o.beginPath(); o.arc(shockC[0], shockC[1], shockR * 0.6, 0, 6.2832); o.stroke();
        if (flash > 0) { blob(shockC[0], shockC[1], 18 + 90 * (1 - flash), "255,255,255", flash * 0.9); flash -= 0.05 * dt; }
      }

      // ---- luminance -> glyph, real colours, batched by colour ----
      const px = o.getImageData(0, 0, cols, rows).data;
      g.globalAlpha = 1; g.fillStyle = "#020308"; g.fillRect(0, 0, W, H);
      g.font = `${CH}px "JetBrains Mono", monospace`; g.textBaseline = "top";
      const buckets = new Map(), R = RAMP.length;
      for (let y = 0, i = 0; y < rows; y++) for (let x = 0; x < cols; x++, i += 4) {
        const r = px[i], gg = px[i + 1], bb = px[i + 2];
        const L = (0.3 * r + 0.59 * gg + 0.11 * bb) / 255;
        if (L < 0.05) continue;
        const ch = (decode > 0 && Math.random() < decode) || Math.random() < 0.003
          ? RAMP[1 + (Math.random() * (R - 1)) | 0]
          : RAMP[Math.min(R - 1, (Math.pow(L, 0.55) * (R - 1)) | 0)];
        const mxc = Math.max(r, gg, bb) || 1, f = 255 * Math.min(1, 0.42 + L * 1.25) / mxc;
        const q = v => Math.min(255, ((v * f) >> 4) * 16 + 8);
        const key = `rgb(${q(r)},${q(gg)},${q(bb)})`;
        let arr = buckets.get(key); if (!arr) buckets.set(key, arr = []);
        arr.push(x * CW, y * CH, ch);
      }
      for (const [col, arr] of buckets) { g.fillStyle = col; for (let j = 0; j < arr.length; j += 3) g.fillText(arr[j + 2], arr[j], arr[j + 1]); }

      // soft bloom, grain, scanlines, vignette
      g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.4; g.filter = "blur(5px)";
      g.imageSmoothingEnabled = true; g.drawImage(off, 0, 0, W, H); g.restore();
      g.fillStyle = DIM;
      for (let n = 0; n < 40; n++) { g.globalAlpha = rand(0.15, 0.5); g.fillText(pick(GLYPHS), rand(0, W), rand(0, H)); }
      g.globalAlpha = 0.12; g.fillStyle = "#000"; for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1);
      g.globalAlpha = 1;
      const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
      vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.65)");
      g.fillStyle = vg; g.fillRect(0, 0, W, H);

      requestAnimationFrame(frame);
    }
    img.onload = () => { t0 = last = performance.now(); requestAnimationFrame(frame); };
    img.onerror = finishIntro;
    img.src = "assets/hands.png";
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
  document.querySelectorAll(".block, .project, .card, .rule, .step, .stat").forEach(el => { el.classList.add("reveal"); io.observe(el); });
  document.querySelectorAll(".stack-col").forEach(el => { el.classList.add("bars-host"); io.observe(el); });

  /* ================= liveliness: donut, terminal, clock, counters, tilt, scramble ================= */
  // spinning ASCII torus (the classic donut render), only while on screen
  const donut = document.getElementById("donut");
  if (donut) {
    const DW = 70, DH = 30, LUM = ".,-~:;=!*#$@";
    let A = 1, B = 1, onScreen = true, boost = 0;
    new IntersectionObserver(es => { onScreen = es[0].isIntersecting; }).observe(donut);
    donut.parentElement.addEventListener("pointermove", () => { boost = Math.min(4, boost + 0.15); });
    const draw = () => {
      if (onScreen) {
        const out = new Array(DW * DH).fill(" "), z = new Float32Array(DW * DH);
        const cA = Math.cos(A), sA = Math.sin(A), cB = Math.cos(B), sB = Math.sin(B);
        for (let j = 0; j < 6.28; j += 0.07) {
          const ct = Math.cos(j), st = Math.sin(j);
          for (let i = 0; i < 6.28; i += 0.02) {
            const sp = Math.sin(i), cp = Math.cos(i), h = ct + 2, D = 1 / (sp * h * sA + st * cA + 5), t = sp * h * cA - st * sA;
            const x = (DW / 2 + 34 * D * (cp * h * cB - t * sB)) | 0, y = (DH / 2 + 16 * D * (cp * h * sB + t * cB)) | 0;
            const o = x + DW * y, N = (8 * ((st * sA - sp * ct * cA) * cB - sp * ct * sA - st * cA - cp * ct * sB)) | 0;
            if (y >= 0 && y < DH && x >= 0 && x < DW && D > z[o]) { z[o] = D; out[o] = LUM[N > 0 ? N : 0]; }
          }
        }
        let s = ""; for (let r = 0; r < DH; r++) s += out.slice(r * DW, r * DW + DW).join("") + "\n";
        donut.textContent = s;
        const sp = reduce ? 0 : 1 + boost; A += 0.04 * sp; B += 0.02 * sp; boost *= 0.96;
      }
      setTimeout(() => requestAnimationFrame(draw), 33);
    };
    draw();
  }

  // typing terminal
  const term = document.getElementById("term");
  if (term) {
    const script = [
      ["whoami", "p4epm // interface designer + ascii artist"],
      ["status", "● open for commissions"],
      ["ls work/", "lethal-kit/  rain-portraits/  micro-tools/"],
      ["cat lethal-kit/README", "animated ascii sign-in kit · lite (free) + full"],
      ["contact --discord", "@p4epm  ->  discord.gg/kTbhTQwBsn"],
      ["render --torus --fps 30", "ok. spinning above ↑"]
    ];
    let li = 0;
    const lines = [];
    const paint = (typing) => { term.innerHTML = lines.map(l => `<div class="${l.c}">${l.t}</div>`).join("") + (typing ? "" : '<div class="cmd"><span class="cur"></span></div>'); };
    const run = async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      for (;;) {
        const [cmd, res] = script[li++ % script.length];
        const line = { c: "cmd", t: "" }; lines.push(line);
        for (const ch of cmd) { line.t += ch; paint(true); term.lastChild.insertAdjacentHTML("beforeend", '<span class="cur"></span>'); await sleep(reduce ? 0 : rand(45, 110)); }
        await sleep(250);
        lines.push({ c: "ok", t: res });
        while (lines.length > 6) lines.shift();
        paint(false);
        await sleep(1700);
      }
    };
    run();
  }

  // clock
  const clock = document.getElementById("clock");
  if (clock) { const tick = () => { clock.textContent = new Date().toLocaleTimeString([], { hour12: false }); }; tick(); setInterval(tick, 1000); }

  // count-up stats
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || "", t0 = performance.now();
    const step = now => { const p = Math.min(1, (now - t0) / 1300), v = Math.round(to * (1 - Math.pow(1 - p, 3))); el.textContent = v + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.5 });
  document.querySelectorAll("[data-count]").forEach(el => cio.observe(el));

  // card / step tilt + spotlight
  if (!reduce) document.querySelectorAll(".card, .step").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", x * 100 + "%"); el.style.setProperty("--my", y * 100 + "%");
      el.style.transform = `perspective(700px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg) translateY(-4px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });

  // hover scramble on buttons, nav links and card titles
  if (!reduce) document.querySelectorAll(".btn, .links a, .nav-cta, .card h4, .step h4").forEach(el => {
    if (el.children.length) return;
    const orig = el.textContent; let iv = null;
    el.addEventListener("pointerenter", () => {
      clearInterval(iv); let f = 0;
      iv = setInterval(() => {
        f++; el.textContent = [...orig].map((c, i) => c === " " || i < f ? c : pick(CS)).join("");
        if (f >= orig.length) { clearInterval(iv); el.textContent = orig; }
      }, 22);
    });
  });

  /* scroll progress + year */
  const bar = document.querySelector(".progress i");
  if (bar) addEventListener("scroll", () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%"; }, { passive: true });
  const yr = document.getElementById("year"); if (yr) yr.textContent = new Date().getFullYear();
})();
