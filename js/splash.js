/* The opening, the same as in the other games of Serpent 6 Dev: a black page asks for the first tap (a browser allows sound only after it),
   then the picture comes and goes over the rattle of a rattlesnake, then the title. A second tap skips it. */
(function (root) {
  'use strict';
  const T = (root.TVR = root.TVR || {}), RATE = 44100; let raw = null;

  /* ---------- the rattle: made from noise, so there is no sound file ---------- */
  const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, rnd = (a, b) => a + Math.random() * (b - a);
  function high(a, f) { const k = 1 - Math.exp((-2 * Math.PI * f) / RATE); let y = 0; for (let i = 0; i < a.length; i++) { const x = a[i]; y += k * (x - y); a[i] = x - y; } }
  function band(x, f, q) { // RBJ band-pass, 0 dB peak
    const w = (2 * Math.PI * f) / RATE, al = Math.sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = (-2 * Math.cos(w)) / a0, a2 = (1 - al) / a0, y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) { const v = b0 * x[i] - b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y;
  }
  function rattle() {
    const N = Math.floor(4.4 * RATE), a = new Float32Array(N), env = (t) => smooth(0, 0.25, t) * (1 - smooth(3.6, 4.35, t)) * (0.78 + 0.22 * Math.sin(t * 2 * Math.PI * 0.8 + 1.2)) * (0.85 + 0.15 * smooth(1.2, 1.6, t));
    for (let pos = Math.floor(0.03 * RATE), k = 0; pos < N - 1200; k++) { // one knock per swing of the tail
      const t = pos / RATE, rate = 38 + 16 * smooth(0, 0.7, t) + 2.5 * Math.sin(t * 4.7) + 1.5 * Math.sin(t * 11.3), amp = env(t) * (k & 1 ? 0.72 : 1) * rnd(0.78, 1.08), tau = rnd(0.0016, 0.0032) * RATE, len = Math.min(Math.floor(tau * 6), 900);
      for (let j = 0; j < len; j++) a[pos + j] += amp * (Math.random() * 2 - 1) * Math.exp(-j / tau);
      for (let m = 1; m <= 3; m++) { const off = pos + Math.floor(rnd(0.0012, 0.0026) * RATE * m); if (off + 300 >= N) break; for (let j = 0; j < 300; j++) a[off + j] += ((amp * 0.38) / m) * (Math.random() * 2 - 1) * Math.exp(-j / (tau * 0.7)); } // the other segments knock in series
      pos += Math.max(40, Math.floor((RATE / (rate * 2)) * rnd(0.9, 1.1)));
    }
    for (let j = 0; j < N; j++) a[j] += 0.05 * env(j / RATE) * (Math.random() * 2 - 1); // dry hiss between the knocks
    high(a, 1800); high(a, 1800); high(a, 1200); const b = band(a, 5600, 1.3), c = band(a, 9800, 1.6); let top = 0; for (let j = 0; j < N; j++) { a[j] = 0.45 * a[j] + 0.9 * b[j] + 0.55 * c[j]; top = Math.max(top, Math.abs(a[j])); }
    for (let j = 0; j < N; j++) a[j] *= 0.8 / (top || 1); return a;
  }

  /* say: the two lines of the first page. first: at the first tap. ready: the title can be drawn. done: the opening is over */
  T.splash = function ({ say, first, ready, done }) {
    const boot = document.getElementById('boot'), box = document.getElementById('splash'), im = box.firstElementChild; let timers = [], stop = () => {}, began = 0, over = false; const at = (ms, f) => timers.push(setTimeout(f, ms));
    im.src = 'art/serpent6.webp'; boot.replaceChildren(...say.map((t, i) => { const e = document.createElement(i ? 'small' : 'b'); e.textContent = t; return e; })); boot.classList.add('ready'); setTimeout(() => (raw = raw || rattle()), 120);
    const end = (fade) => { if (over) return; over = true; for (const t of timers) clearTimeout(t); stop(fade / 1000); box.style.setProperty('--f', fade + 'ms'); box.classList.add('off'); setTimeout(() => { ready(); box.classList.add('gone'); setTimeout(() => { box.remove(); removeEventListener('keydown', keys, true); done(); }, 600); }, fade); };
    const go = () => { if (began) return; began = 1; first(); box.hidden = false; boot.remove(); requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('on'))); stop = T.audio.clip(raw || (raw = rattle()), RATE, 0.95); at(4900, () => end(1100)); began = performance.now(); }; // counted from here: the start of the sound can take half a second
    const skip = () => { if (performance.now() - began > 450) end(500); }; // the second half of a double tap does not skip
    const keys = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || over) return; if (['Space', 'Enter', 'Escape'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) began ? skip() : go(); } };
    boot.addEventListener('click', go); box.addEventListener('click', skip); addEventListener('keydown', keys, true);
  };
})(window);
