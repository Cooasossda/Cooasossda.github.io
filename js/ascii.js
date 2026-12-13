/* LETHAL portfolio — ASCII rain + teardrop intro + reveals */
(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CY = "#81edf6", PK = "#ff5bd0", INK = "#ecf6ff", DIM = "#2d3f63";
  const GLYPHS = "01<>[]{}()/\\|=+*#~:;.-_^o░▒".split("");
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[(Math.random() * a.length) | 0];

  /* ---------------- background rain ---------------- */
  const rainCv = document.getElementById("rain");
  const rc = rainCv.getContext("2d");
  let cw, ch, cols, drops, FS = 16;
  function sizeRain() {
    cw = rainCv.width = Math.floor(innerWidth * devicePixelRatio);
    ch = rainCv.height = Math.floor(innerHeight * devicePixelRatio);
    rainCv.style.width = innerWidth + "px";
    rainCv.style.height = innerHeight + "px";
    FS = (innerWidth < 640 ? 13 : 16) * devicePixelRatio;
    cols = Math.ceil(cw / FS);
    drops = Array.from({ length: cols }, () => ({
      y: rand(-ch, 0), s: rand(0.4, 1.3) * FS, g: pick(GLYPHS)
    }));
  }
  sizeRain();
  function rain() {
    rc.fillStyle = "rgba(4,7,18,0.12)";
    rc.fillRect(0, 0, cw, ch);
    rc.font = FS + "px JetBrains Mono, monospace";
    rc.textBaseline = "top";
    for (let i = 0; i < cols; i++) {
      const d = drops[i], x = i * FS;
      if (Math.random() < 0.03) d.g = pick(GLYPHS);
      rc.fillStyle = CY; rc.globalAlpha = 0.9;
      rc.fillText(d.g, x, d.y);
      rc.globalAlpha = 0.25; rc.fillStyle = DIM;
      rc.fillText(pick(GLYPHS), x, d.y - FS);
      d.y += d.s;
      if (d.y > ch + rand(0, ch * 0.4)) { d.y = rand(-ch * 0.3, 0); d.s = rand(0.4, 1.3) * FS; }
    }
    rc.globalAlpha = 1;
    requestAnimationFrame(rain);
  }
  requestAnimationFrame(rain);
  addEventListener("resize", sizeRain);

  /* ---------------- teardrop intro ---------------- */
  const intro = document.getElementById("intro");
  const skipBtn = document.getElementById("skip");

  function finishIntro() {
    if (!intro || intro.classList.contains("done")) return;
    intro.classList.add("done");
    document.body.classList.remove("lock");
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
    setTimeout(finishIntro, 7000); // safety
  }

  function runDrop() {
    const cv = document.getElementById("drop");
    const g = cv.getContext("2d");
    let W, H, dpr = devicePixelRatio;
    function size() {
      W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
      cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    }
    size(); addEventListener("resize", size);

    const cx = () => W / 2;
    const impactY = () => H * 0.64;
    const F = (innerWidth < 640 ? 14 : 20) * dpr;

    // teardrop drawn as ascii glyph
    const DROP = [".", "|", "/^\\", "( )", "\\_/"];
    let y = -F * 6, vy = 0.6 * dpr, g0 = 0.22 * dpr, wob = 0;
    const trail = [];
    let phase = "fall";
    const parts = [], rings = [], splash = [];
    let flash = 0, shake = 0, t0 = 0;

    function drawDrop() {
      g.save();
      g.translate(cx() + Math.sin(wob) * 6 * dpr, y);
      g.font = `700 ${F}px JetBrains Mono, monospace`;
      g.textAlign = "center"; g.textBaseline = "middle";
      g.shadowColor = CY; g.shadowBlur = 18 * dpr;
      g.fillStyle = CY;
      DROP.forEach((ln, i) => g.fillText(ln, 0, (i - 2) * F * 0.82));
      g.restore();
    }
    function drawTrail() {
      g.font = `${F * 0.8}px JetBrains Mono, monospace`;
      g.textAlign = "center"; g.textBaseline = "middle";
      for (let i = 0; i < trail.length; i++) {
        const p = trail[i], a = (i / trail.length) * 0.5;
        g.globalAlpha = a; g.fillStyle = i % 3 ? CY : INK;
        g.fillText(pick(GLYPHS), cx() + Math.sin(p.w) * 6 * dpr, p.y);
      }
      g.globalAlpha = 1;
    }
    function explode() {
      phase = "boom"; flash = 1; shake = 14 * dpr; t0 = performance.now();
      const ix = cx(), iy = impactY();
      for (let i = 0; i < 190; i++) {
        const ang = rand(-Math.PI, 0) + (Math.random() < 0.3 ? rand(-0.4, 0.4) : 0);
        const sp = rand(3, 15) * dpr;
        parts.push({ x: ix, y: iy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - rand(0, 4) * dpr,
          g: pick(GLYPHS), a: 1, s: rand(0.6, 1.3), col: Math.random() < 0.18 ? PK : CY });
      }
      for (let i = 0; i < 26; i++) {
        splash.push({ x: ix, y: iy, vx: rand(-6, 6) * dpr, vy: rand(-11, -4) * dpr, g: pick([".", "'", ":", "`"]), a: 1 });
      }
      rings.push({ r: 0, a: 1, sp: 6 * dpr }, { r: 0, a: .8, sp: 10 * dpr });
    }

    function frame(now) {
      g.clearRect(0, 0, W, H);
      const sx = shake ? rand(-shake, shake) : 0, sy = shake ? rand(-shake, shake) : 0;
      g.save(); g.translate(sx, sy);

      if (phase === "fall") {
        vy += g0; y += vy; wob += 0.18;
        trail.push({ y, w: wob }); if (trail.length > 22) trail.shift();
        drawTrail(); drawDrop();
        if (y >= impactY()) explode();
      } else {
        // flash
        if (flash > 0) { g.fillStyle = `rgba(129,237,246,${flash * 0.12})`; g.fillRect(-sx, -sy, W, H); flash -= 0.04; }
        // rings of ascii
        g.font = `${F * 0.7}px JetBrains Mono, monospace`;
        g.textAlign = "center"; g.textBaseline = "middle";
        for (const r of rings) {
          r.r += r.sp; r.a -= 0.012; if (r.a <= 0) continue;
          const n = Math.max(12, (r.r / (F * 0.9)) | 0);
          g.globalAlpha = r.a; g.fillStyle = CY;
          for (let k = 0; k < n; k++) {
            const a = (k / n) * Math.PI * 2;
            g.fillText(pick(GLYPHS), cx() + Math.cos(a) * r.r, impactY() + Math.sin(a) * r.r * 0.6);
          }
        }
        // burst particles
        g.font = `700 ${F * 0.85}px JetBrains Mono, monospace`;
        for (const p of parts) {
          p.x += p.vx; p.y += p.vy; p.vy += 0.4 * dpr; p.vx *= 0.99; p.a -= 0.012;
          if (p.a <= 0) continue;
          g.globalAlpha = Math.max(0, p.a); g.fillStyle = p.col;
          g.shadowColor = p.col; g.shadowBlur = 8 * dpr;
          g.fillText(p.g, p.x, p.y);
        }
        g.shadowBlur = 0;
        // splash droplets
        for (const s of splash) {
          s.x += s.vx; s.y += s.vy; s.vy += 0.6 * dpr; s.a -= 0.02;
          if (s.a <= 0) continue;
          g.globalAlpha = Math.max(0, s.a); g.fillStyle = INK;
          g.fillText(s.g, s.x, s.y);
        }
        g.globalAlpha = 1;
        shake *= 0.86; if (shake < 0.4) shake = 0;
        if (now - t0 > 1500) { g.restore(); finishIntro(); return; }
      }
      g.restore();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- reveal + decrypt ---------------- */
  function revealHero() {
    document.querySelectorAll(".hero [data-decrypt], .banner").forEach(decryptRun);
  }
  const CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&/\\<>*+=0123456789";
  function decryptRun(el) {
    if (el.dataset.done) return; el.dataset.done = "1";
    if (reduce) return;
    const final = el.textContent, len = final.length;
    let frame = 0; const total = Math.min(28, 8 + len);
    const iv = setInterval(() => {
      frame++;
      let out = "";
      for (let i = 0; i < len; i++) {
        if (final[i] === " " || final[i] === "\n") { out += final[i]; continue; }
        out += i < (frame / total) * len ? final[i] : pick(CHARSET.split(""));
      }
      el.textContent = out;
      if (frame >= total) { clearInterval(iv); el.textContent = final; }
    }, 28);
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      e.target.querySelectorAll("[data-decrypt]").forEach(decryptRun);
      if (e.target.classList.contains("bars-host"))
        e.target.querySelectorAll(".bars li").forEach(li => {
          li.style.setProperty("--w", li.dataset.level + "%"); li.classList.add("on");
        });
      io.unobserve(e.target);
    });
  }, { threshold: 0.16 });

  document.querySelectorAll(".block, .project, .card, .rule").forEach(el => { el.classList.add("reveal"); io.observe(el); });
  document.querySelectorAll(".stack-col").forEach(el => { el.classList.add("bars-host"); io.observe(el); });

  /* year + active nav */
  const y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
})();
