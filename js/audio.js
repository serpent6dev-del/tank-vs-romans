/* All sound is made from noise and oscillators; there are no sound files. Starts only after a click. */
(function (root) {
  'use strict';
  const T = root.TVR; let c = null, out, world, filt, noise, eng, crowd, rain, last = {}, held = false, clock = 0, since = 0, before = 0, dead = false; // held: the game itself stopped the sound
  const A = (T.audio = { muted: false });
  let pad = null; // low chord under the story
  const now = () => c.currentTime;
  const often = (k, s) => { const t = now(); if (t - (last[k] || -9) < s) return false; last[k] = t; return true; };
  function env(g, peak, a, d, t = now()) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function burst(type, f0, f1, q, peak, a, d, to = world, wait = 0) {
    const t = now() + wait, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + a + d); env(g, peak, a, d, t); s.connect(f).connect(g).connect(to); s.start(t, Math.random() * 1.5); s.stop(t + a + d + 0.05);
  }
  function tone(type, f0, f1, peak, a, d, to = world, wait = 0) { const t = now() + wait, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(15, f1), t + a + d); env(g, peak, a, d, t); o.connect(g).connect(to); o.start(t); o.stop(t + a + d + 0.05); }
  function loop(type, f, q) { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(world); s.start(); return { b, g }; }

  A.start = function () {
    held = false; if (c) return A.wake();
    try { c = new (root.AudioContext || root.webkitAudioContext)(); } catch (e) { return; }
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; out = c.createGain(); out.gain.value = A.muted ? 0 : 0.8; out.connect(comp).connect(c.destination);
    filt = c.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 18000; filt.connect(out); world = c.createGain(); world.connect(filt);
    noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const g = c.createGain(), f = c.createBiquadFilter(), a = c.createOscillator(), b = c.createOscillator(); a.type = 'sawtooth'; b.type = 'square'; f.type = 'lowpass'; f.frequency.value = 220; g.gain.value = 0; a.connect(f); b.connect(f); f.connect(g).connect(world); a.start(); b.start(); eng = { a, b, f, g };
    crowd = loop('bandpass', 520, 0.7); rain = loop('highpass', 3200, 0.3);
  };
  /* A phone can stop the sound: a call, another app, a new headset, a locked screen. Each tap brings it back. A sound device that stands still gets a new start. */
  A.renew = function () { const h = held, o = c; c = pad = null; last = {}; dead = false; since = 0; if (o) try { o.close().catch(() => {}); } catch (e) { /* it is closed */ } A.start(); if (h) A.pause(true); };
  A.wake = function () { if (!c || held) return; if (dead || c.state === 'closed') return A.renew(); if (c.state !== 'running') { const p = c.resume(); if (p) p.catch(() => {}); } };
  A.beat = function (t) { // once per picture, t in milliseconds
    const gap = t - before > 500; before = t; if (!c || held || gap || c.state !== 'running' || c.currentTime !== clock) { if (c) clock = c.currentTime; since = t; if (!gap) dead = false; } else if (t - since > 2500) dead = true;
  };
  A.still = () => { if (c) for (const l of [eng, crowd, rain]) l.g.gain.setTargetAtTime(0, now(), 0.1); }; // the engine and the crowd stay in the battle
  A.state = () => ({ on: !A.muted, state: c ? (dead ? 'dead' : c.state) : 'none', held, rate: c ? c.sampleRate : 0 });
  A.mute = (m) => { A.muted = m; if (c) out.gain.setTargetAtTime(m ? 0 : 0.8, now(), 0.05); };
  A.mood = function (on) {
    if (!c) return; const t = now(); if (on && !pad) { const g = c.createGain(), f = c.createBiquadFilter(); g.gain.value = 0.0001; f.type = 'lowpass'; f.frequency.value = 420; f.connect(g).connect(out); const os = [55, 82.4, 110.3, 164.6, 220.8].map((h, i) => { const o = c.createOscillator(), v = c.createGain(), w = c.createOscillator(), d = c.createGain(); o.type = i % 2 ? 'triangle' : 'sawtooth'; o.frequency.value = h; v.gain.value = 0.16 / (1 + i * 0.5); w.frequency.value = 0.05 + i * 0.031; d.gain.value = 0.08 / (1 + i * 0.5); w.connect(d).connect(v.gain); o.connect(v).connect(f); o.start(); w.start(); return [o, w]; }); g.gain.setTargetAtTime(0.42, t, 1.4); pad = { g, os }; }
    else if (!on && pad) { const p = pad; pad = null; p.g.gain.cancelScheduledValues(t); p.g.gain.setTargetAtTime(0.0001, t, 0.5); for (const q of p.os) for (const o of q) o.stop(t + 3); }
  };
  A.clip = function (data, rate, v) { // a made sound; the answer stops it over the given seconds
    if (!c) return () => {}; const b = c.createBuffer(1, data.length, rate), s = c.createBufferSource(), g = c.createGain(); b.getChannelData(0).set(data); s.buffer = b; g.gain.value = v; s.connect(g).connect(out); s.start(); return (sec) => { try { g.gain.setTargetAtTime(0.0001, now(), Math.max(0.01, sec / 4)); s.stop(now() + sec); } catch (e) { /* it is over */ } };
  };
  A.pause = (p) => { held = !!p; if (!c) return; if (p) { const q = c.suspend(); if (q) q.catch(() => {}); } else A.wake(); };
  /* seat: the steel around the crew takes the high notes away */
  A.frame = function (o) {
    if (!c) return; const t = now(), s = (p, v, k = 0.12) => p.setTargetAtTime(v, t, k);
    s(filt.frequency, { com: 18000, drv: 9000, load: 950, gun: 3800 }[o.seat] || 18000); const r = 34 + o.speed * 2.6 + o.thr * 14; s(eng.a.frequency, r); s(eng.b.frequency, r * 1.505); s(eng.f.frequency, 170 + r * 5); s(eng.g.gain, o.on ? 0.075 + o.thr * 0.05 : 0);
    s(crowd.g.gain, o.on ? Math.min(0.2, o.crowd * 0.2) * (0.75 + 0.25 * Math.sin(t * 11)) : 0.0); s(rain.g.gain, o.rain ? 0.035 : 0); if (o.on && o.speed > 1.5 && often('clk', 0.55 / o.speed)) burst('bandpass', 1900, 1200, 3, 0.05, 0.002, 0.03);
  };
  A.play = function (e, k) {
    if (!c) return; const d = e.x === undefined ? 0 : Math.hypot(e.x - k.x, e.z - k.z), v = 1 / (1 + d * 0.018), w = Math.min(0.5, d / 420);
    switch (e.k) {
      case 'gun': burst('lowpass', 5200, 70, 0.6, 1.5, 0.002, 1.1); tone('sine', 120, 24, 1.5, 0.003, 0.8); burst('highpass', 2400, 900, 0.4, 0.5, 0.001, 0.16); burst('lowpass', 420, 60, 0.5, 0.4, 0.2, 2.2); tone('square', 900, 260, 0.09, 0.002, 0.2, out, 0.3); break;
      case 'boom': burst('lowpass', 2600, 50, 0.7, 1.2 * v, 0.004, 1.3, world, w); tone('sine', 85, 22, 1.1 * v, 0.005, 0.9, world, w); break;
      case 'mg': if (often('mg', 0.03)) { burst('bandpass', 2300, 700, 0.8, 0.42, 0.001, 0.05); tone('square', 190, 70, 0.14, 0.001, 0.04); } break;
      case 'pot': burst('lowpass', 1500, 90, 0.8, 0.8 * v, 0.01, 1.2); break;
      case 'onager': tone('triangle', 160, 60, 0.3 * v, 0.004, 0.25); break;
      case 'arrows': if (often('ar', 0.3)) { burst('highpass', 5200, 2400, 0.6, 0.17 * v, 0.14, 0.5, world); for (let i = 0; i < 4; i++) burst('bandpass', 1500, 600, 5, 0.12 * v, 0.001, 0.05, world, 0.5 + Math.random() * 0.4); } break;
      case 'throw': if (often('th', 0.2)) burst('bandpass', 700, 1900, 1.4, 0.2 * v, 0.1, 0.3, world); break;
      case 'house': burst('lowpass', 1500, 70, 0.8, 1.1 * v, 0.006, 1.1); burst('bandpass', 900, 200, 1.4, 0.6 * v, 0.02, 0.7, world, 0.12); for (let i = 0; i < 5; i++) burst('lowpass', 700, 120, 2, 0.4 * v, 0.002, 0.14, world, 0.3 + i * 0.13); break;
      case 'crate': [660, 880, 1320].forEach((f, i) => tone('sine', f, f, 0.14, 0.006, 0.2, out, i * 0.08)); burst('bandpass', 2200, 900, 5, 0.4, 0.001, 0.12, out); break;
      case 'hero': if (e.out) [330, 440].forEach((f, i) => tone('triangle', f, f, 0.14, 0.02, 0.6, out, i * 0.2)); else { tone('sine', 74, 70, 0.6, 0.02, 2.4, out); tone('sawtooth', 147, 139, 0.08, 0.1, 1.6, out, 0.1); tone('sine', 1046, 1040, 0.05, 0.02, 2, out); } break;
      case 'bolt': burst('bandpass', 1500, 500, 4, 0.3 * v, 0.002, 0.12); break;
      case 'hit': if (often('hit', 0.12)) { tone('square', 330, 120, 0.2, 0.001, 0.14, out); burst('bandpass', 1700, 700, 5, 0.4, 0.001, 0.12, out); } break;
      case 'crush': if (often('cr', 0.05)) { burst('bandpass', 900, 260, 2, 0.3, 0.002, 0.09); burst('bandpass', 3400, 1800, 5, 0.12, 0.001, 0.07); burst('lowpass', 850, 130, 3, 0.55, 0.006, 0.13); } break;
      case 'clash': if (often('cl', 0.06)) { tone('triangle', 1700 + Math.random() * 1800, 1400, 0.07 * v, 0.001, 0.12); burst('bandpass', 3600, 2200, 7, 0.1 * v, 0.001, 0.05); } break;
      case 'climb': if (often('cb', 0.2)) burst('bandpass', 420, 180, 3, 0.7, 0.002, 0.1, out); break;
      case 'crash': case 'wall': case 'wreck': burst('bandpass', 700, 140, 1, 0.8 * v, 0.004, 0.5); burst('bandpass', 2400, 600, 3, 0.4 * v, 0.002, 0.2, world, 0.06); break;
      case 'smoke': for (let i = 0; i < 6; i++) burst('lowpass', 900, 120, 1, 0.5, 0.003, 0.2, world, i * 0.05); burst('highpass', 3000, 1500, 0.4, 0.12, 0.3, 3); break;
      case 'rack': burst('bandpass', 1500, 700, 5, 0.4, 0.002, 0.08, out); tone('triangle', 420, 260, 0.16, 0.002, 0.18, out); burst('bandpass', 700, 500, 3, 0.2, 0.05, 0.25, out, 0.12); break;
      case 'ram': burst('bandpass', 500, 260, 2, 0.6, 0.01, 0.16, out); tone('triangle', 240, 90, 0.5, 0.002, 0.2, out, 0.26); burst('bandpass', 2600, 1200, 6, 0.4, 0.001, 0.09, out, 0.26); break;
      case 'eagle': [587, 880, 1175, 1760].forEach((f, i) => { tone('sine', f, f, 0.16, 0.02, 1.3, out, i * 0.11); tone('triangle', f * 1.5, f * 1.5, 0.05, 0.02, 0.9, out, i * 0.11); }); burst('highpass', 5000, 1800, 0.5, 0.22, 0.05, 1.4, out); break;
      case 'page': burst('bandpass', 2600, 1300, 1.2, 0.09, 0.012, 0.09, out); break;
      case 'aq': tone('sine', 98, 92, 0.3, 0.08, 1.4, out); tone('sine', 1470, 1455, 0.03, 0.2, 1.6, out); break;
      case 'loaded': tone('sine', 660, 660, 0.12, 0.005, 0.09, out); tone('sine', 990, 990, 0.12, 0.005, 0.12, out, 0.09); break;
      case 'belt': for (let i = 0; i < 9; i++) burst('bandpass', 2800, 1900, 6, 0.22, 0.001, 0.04, out, i * 0.14); break;
      case 'beltOk': burst('bandpass', 1700, 600, 5, 0.6, 0.001, 0.09, out); break;
      case 'dry': tone('square', 210, 190, 0.09, 0.002, 0.08, out); break;
      case 'volley': burst('bandpass', 1300, 2600, 1.2, 0.25 * v, 0.25, 0.6); break;
      case 'rout': case 'rally': case 'horn': case 'testudo': if (often('horn', 1.2)) { const up = e.k === 'rally', f = e.k === 'rout' ? 196 : up ? 294 : 233; [[0, 1], [0.24, up ? 1.26 : 1], [0.5, e.k === 'rout' ? 0.75 : up ? 1.5 : 1.335]].forEach(([w2, m]) => { tone('sawtooth', f * m, f * m * 0.99, 0.09 * Math.max(0.4, v), 0.05, 0.42, world, w2); tone('triangle', f * m * 0.5, f * m * 0.5, 0.12, 0.05, 0.42, world, w2); }); } break;
      case 'arrive': tone('sawtooth', 60, 1500, 0.24, 0.5, 0.5, out); burst('bandpass', 300, 7000, 2, 0.6, 0.6, 0.35, out); burst('lowpass', 3000, 50, 0.6, 1.2, 0.004, 1.4, out, 0.9); break;
      case 'win': [392, 494, 587, 784].forEach((f, i) => { tone('sawtooth', f, f, 0.1, 0.03, 0.7, out, i * 0.17); tone('triangle', f / 2, f / 2, 0.2, 0.03, 0.8, out, i * 0.17); }); break;
      case 'lose': [294, 262, 220, 147].forEach((f, i) => tone('sawtooth', f, f * 0.98, 0.1, 0.05, 0.8, out, i * 0.32)); break;
    }
  };
})(window);
