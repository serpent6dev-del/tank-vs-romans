/* Game loop, the four crew seats, input, display, story and screens. Built for the phone first; mouse and keyboard work too. */
(function (root) {
  'use strict';
  const T = root.TVR, $ = (id) => document.getElementById(id), { clamp, wrap, SPEC, US, ST } = T, SEATS = ['com', 'drv', 'load', 'gun'];
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('tvr.' + k)); localStorage.setItem('tvr.' + k, JSON.stringify(v)); } catch (e) { return null; } };
  let lang = store('lang') || (/^et/i.test(navigator.language) ? 'et' : 'en'), L = lang === 'et' ? 1 : 2;
  let part = store('part') === 2 ? 2 : 1, B, S, X; // two parts in one game: battles, story and texts change together
  const turnTo = (p) => { part = p; B = p === 2 ? T.CRUSADE : T.BATTLES; S = p === 2 ? T.STORY2 : T.STORY; X = T.textOf(lang, p); }; turnTo(part);
  const PRO = () => (part === 2 ? 'pro2' : 'pro'), HOME = () => (part === 2 ? 2027 : 2026), ICON = () => (part === 2 ? '#na' : '#eg');
  const touch = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let world, sim, idx = 0, mode = 'menu', scr = '', seat = 'com', acc = 0, prev = 0, slow = 0, frames = 0, hudT = 0, stepDt = 1 / 60;
  const cam = { yaw: Math.PI, dist: 118, zoom: 0, px: 0, pz: 0, dyaw: Math.PI }, cur = { x: 0, y: 0.1 }, key = {}, mouse = { mg: false }, stick = { x: 0, y: 0, on: false };
  let ownN = 0, ownX = 0, ownZ = 0, msgT = 0, msgP = 0, endT = 0, seen = {}, crowdN = 0, coach = -1, lock = null;
  const num = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'et' ? '\u202f' : ','), year = (y) => Math.abs(y) + ' ' + (y < 0 ? X.bc : X.ad);
  const el = (t, x, c) => { const e = document.createElement(t); if (x !== undefined) e.textContent = x; if (c) e.className = c; return e; }, art = (n) => `art/${n}.webp`, POS = { p1: '100% 60%', vesuvius: '60% 32%', silarus: '50% 62%', f5: '50% 50%', q1: '16% 50%', k2: '86% 50%', k3: '66% 50%', r1: '36% 50%' }, pos = (im, n) => { im.style.objectPosition = POS[n] || ''; };
  const buzz = (p) => { if (touch && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* not allowed here */ } };
  const won = () => store('best') || {}, nextIdx = () => { const w = won(), i = B.findIndex((b) => !w[b.id]); return i < 0 ? B.length - 1 : i; };

  const got = (p) => (p === 2 ? T.CRUSADE : T.BATTLES).filter((b) => won()[b.id]).length;

  /* ---------- screens ---------- */
  function show(name) { // '' is the battle
    scr = name; T.hub.note('screen', name || 'battle'); if (name) { T.hub.end('left'); T.audio.still(); } for (const e of document.querySelectorAll('.scr')) e.hidden = e.id !== name; const e = name && $(name); if (e) e.scrollTop = 0; if (name !== 'story') T.audio.mood(0); document.body.classList.toggle('in-menu', !!name);
  }
  function toTitle() { mode = 'menu'; $('hud').hidden = $('end').hidden = true; T.audio.pause(false); idx = nextIdx(); if (!sim || sim.def !== B[idx] || sim.t > 0) build(idx); texts(); show('title'); }
  function toList() { mode = 'menu'; $('hud').hidden = $('end').hidden = true; T.audio.pause(false); texts(); show('list'); const c = $('picks').children[idx]; if (c) c.scrollIntoView({ block: 'center' }); }
  function choose(p) { if (p === part) return; turnTo(p); store('part', p); T.hub.note('part', p); idx = nextIdx(); if (scr === 'list') { $('list').scrollTop = 0; return texts(); } toTitle(); }
  function toBrief(i) { mode = 'menu'; idx = i; $('hud').hidden = $('end').hidden = true; texts(); show('brief'); }
  function zero() { T.hub.sure(Object.assign({ done: () => { for (const k of ['best', 'pro', 'pro2', 'part', 'coach']) store(k, null); T.hub.note('zero', 'progress'); turnTo(1); toTitle(); } }, X.zero)); } // the language, the sound, the helper and the answer about statistics stay
  function goBack() { if (scr === 'brief') toList(); else toTitle(); }
  const intro = (i) => { idx = i; tell(S.intro[B[i].id], () => toBrief(i)); };
  function campaign() { big(); T.audio.start(); if (store(PRO())) return intro(nextIdx()); tell(S.prologue, () => { store(PRO(), 1); intro(nextIdx()); }); }
  function big() { // phones play in full screen and the display stays on
    if (touch && document.fullscreenEnabled && !document.fullscreenElement && !matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches) { const p = document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); }
  }
  function awake() { if (touch && navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').then((l) => (lock = l), () => {}); }

  /* ---------- the story: a picture, a face and a line; a tap goes on ---------- */
  const tale = { q: [], i: 0, done: null, n: 0 };
  function tell(q, done) { tale.q = q; tale.i = -1; tale.done = done; mode = 'menu'; $('hud').hidden = $('end').hidden = true; show('story'); T.audio.start(); T.audio.mood(1); for (const b of q) if (typeof b === 'string') new Image().src = art(b); turn(); }
  function turn() {
    for (;;) {
      const b = tale.q[++tale.i]; if (b === undefined) return leave();
      if (typeof b === 'string') { const a = $(tale.n++ % 2 ? 'sImg2' : 'sImg'), o = $(tale.n % 2 ? 'sImg2' : 'sImg'); a.src = art(b); pos(a, b); a.className = 'on k' + (tale.n % 3); o.className = o.className.replace('on', 'off'); $('story').dataset.art = b; continue; }
      const p = T.PEOPLE[b[0]], box = $('sBox'); $('sFace').innerHTML = b[0] ? T.face(b[0]) : ''; $('sWho').textContent = p ? p[L - 1] : ''; $('sRole').textContent = p ? p[L + 1] : ''; $('sSay').textContent = b[L]; box.classList.toggle('nar', !p); box.classList.toggle('aq', b[0] === 'aq' || b[0] === 'rid'); box.style.animation = 'none'; void box.offsetWidth; box.style.animation = ''; T.audio.play({ k: b[0] === 'aq' || b[0] === 'rid' ? 'aq' : 'page' }, { x: 0, z: 0 }); return;
    }
  }
  function leave() { const d = tale.done; tale.done = null; if (d) d(); }

  /* ---------- battle life cycle ---------- */
  let held = null; // the wave where a lost battle can go on
  function build(i, from) {
    idx = i; ownN = 0; const def = B[i]; sim = new T.Sim(def, { density: touch ? 0.6 : 1, assist: $('assist').checked, ff: $('ff').checked, hard: $('hard').checked, ...from, seed: 5 + ((Math.random() * 1e6) | 0) });
    world.load(def, sim); cam.yaw = Math.PI; cam.dyaw = Math.PI; cam.dist = 118; cam.px = 0; cam.pz = 34; T.game.sim = sim;
  }
  function begin(from) {
    if (!from || !from.from) from = null; held = null;
    big(); awake(); T.audio.start(); T.audio.pause(false); mode = 'travel'; show(''); $('end').hidden = true; $('hud').hidden = true; seen = {}; endT = 0; msg(''); coach = store('coach') ? -1 : 0; $('coach').textContent = '';
    const Y = $('years'), y1 = B[idx].year, y0 = part === 2 && idx ? B[idx - 1].year : HOME(), dur = calm ? 300 : from ? 700 : 1500; Y.hidden = false; Y.classList.remove('off'); Y.textContent = year(y0);
    setTimeout(() => { // the number is on the screen before the heavy work starts
      build(idx, from); T.hub.begin(sim.def); texts(); setSeat('com', true); T.audio.play({ k: 'arrive' }, sim.tank); const t0 = performance.now();
      const spin = () => { const a = Math.min(1, (performance.now() - t0) / dur), e = a * a * (3 - 2 * a), y = Math.round(y0 + (y1 - y0) * e); Y.textContent = year(y || 1); if (a < 1) return setTimeout(spin, 30); mode = 'play'; $('hud').hidden = false; Y.classList.add('off'); setTimeout(() => (Y.hidden = true), 520); world.handle({ k: 'arrive' }); buzz([40, 60, 120]); if (coach < 0) msg(X.m.st_com, 0, 4); label(); if (T.audio.muted) msg(X.m.muted, 1, 6); T.audio.play({ k: 'horn' }, sim.tank); hud(true); };
      spin();
    }, 40);
  }
  function finish() {
    const win = sim.over === 'win', def = B[idx], q = sim.stats, best = won(); mode = 'end'; grab(false); if (lock) { lock.release(); lock = null; } $('hud').hidden = true; $('end').hidden = false; $('end').classList.toggle('win', win);
    $('eTitle').textContent = win ? X.won[def.id] : X.lost; $('eWhy').textContent = win ? X.wonWhy : sim.over === 'tank' ? X.whyTank : X.whyAlly;
    const t = sim.overT | 0, rows = [[num(q.down), X.r.down], [num(q.fled), X.r.fled], [num(q.track), X.r.track], ['+' + q.best, X.r.best], [q.fired, X.r.shells], [num(q.mgFired), X.r.mg], [Math.round(sim.allies * 100) + '%', X.r.ally], ...(q.own ? [[num(q.own), X.r.own]] : []), [((t / 60) | 0) + ':' + String(t % 60).padStart(2, '0'), X.r.time]];
    $('eStats').replaceChildren(...rows.map(([a, b]) => { const d = el('div'); d.append(el('dt', b), el('dd', a)); return d; }));
    if (win && !(best[def.id] > q.down)) { best[def.id] = Math.max(1, q.down); store('best', best); }
    held = !win && sim.wave > 0 ? { from: sim.wave, keep: Math.max(0.6, sim.kept || 0) } : null; $('eNext').hidden = !win && !held; $('eNext').textContent = held ? `${X.fromWave} ${held.from + 1}` : X.next;
    $('eAgain').textContent = win ? X.again : held ? X.wholeB : X.lost1; $('eAgain').classList.toggle('red', !win && !held);
  }
  function pause(on) {
    if (on && mode === 'play') { grab(false); mode = 'pause'; T.audio.pause(true); $('end').classList.remove('win'); $('eTitle').textContent = X.paused; $('eWhy').textContent = X.hows[seat]; $('eStats').replaceChildren(); held = null; $('eNext').hidden = true; $('eAgain').textContent = X.resume; $('eAgain').classList.add('red'); $('end').hidden = false; }
    else if (!on && mode === 'pause') { mode = 'play'; if (seat === 'gun') grab(true); awake(); T.audio.pause(false); $('end').hidden = true; }
  }

  /* ---------- seats ---------- */
  function setSeat(s, quick) {
    if (s === seat && !quick) return; T.hub.note('seat', s); const from = seat, k = sim.tank; buzz(8);
    const go = () => {
      if (from === 'drv' && s !== 'drv' && Math.abs(sim.ctl.thr) > 0.2 && !quick) { sim.ctl.steer = 0; if (!seen.cruise) { seen.cruise = 1; msg(X.m.cruise, 0, 2); } } // the tank keeps the throttle
      sim.ctl.mg = false; seat = s; mouse.mg = false; stick.x = stick.y = 0; k.auto = s !== 'gun'; G.seek = null;
      if (s === 'gun') { // the gunner takes over the target that the turret already follows
        const u = k.track && k.track.u, m = k.near; if (u) G.seek = { f: () => (u.alive ? [u.x, u.z] : null), t: 2.5 }; else if (k.track) { const o = k.track; G.seek = { f: () => [o.x, o.z], t: 2.5 }; } else if (m >= 0) follow(m);
        k.track = null; k.ay = G.yaw = k.ty; G.pitch = G.view = -Math.atan(2.6 / clamp(k.ar, 22, 330)); cur.x = 0; cur.y = 0;
      } else grab(false);
      if (s === 'drv') cam.dyaw = k.h; if (s === 'com') cam.yaw = k.ty;
      for (const q of SEATS) document.body.classList.toggle(q, q === s); hud(true);
      if (!quick && !seen[s] && coach < 0) { seen[s] = 1; msg(X.m['st_' + s], 0, 3); }
    };
    if (quick) return go(); if (s === 'gun') grab(true); $('wipe').classList.add('on'); setTimeout(() => { go(); $('wipe').classList.remove('on'); }, 130);
  }
  const follow = (m) => (G.seek = { f: () => ([0, 1, 7].includes(sim.st[m]) ? [sim.x[m], sim.z[m]] : null), t: 2.5 });
  function nearest() { const m = sim.nearest(); sim.tank.near = m; if (m >= 0) follow(m); buzz(8); }
  function load(type) { if (sim.startLoad(type)) { buzz(12); hud(true); } }
  function ram() { if (sim.ram()) { buzz([18, 60, 30]); hud(true); } }
  function smoke() { if (!sim.smokeShot() && !sim.tank.smoke) msg(X.m.noSmoke, 1, 2); }
  function shoot() { if (mode !== 'play' || seat !== 'gun') return; if (sim.fire()) { shotT = performance.now(); buzz(70); } }
  let shotT = 0; function trigger() { if (mode !== 'play') return; if (seat === 'gun' && !sim.tank.breech && sim.tank.he + sim.tank.can > 0) { if (performance.now() - shotT > 450) setSeat('load'); } else shoot(); } // an empty gun sends the player to the loader

  /* ---------- camera ---------- */
  function ground(x, y, c) { // where the ray through the screen point meets the ground
    const v = world.v2.set(x, y, 0.5).unproject(c).sub(c.position).normalize(), t = v.y < -0.0012 ? -c.position.y / v.y : 700; return [c.position.x + v.x * t, c.position.z + v.z * t, Math.hypot(v.x * t, v.z * t)];
  }
  function camera(dt) {
    const c = world.cam, k = sim.tank, A = c.aspect, sh = calm ? 0 : world.shake, R = () => (Math.random() - 0.5) * sh; let fov = 42;
    if (mode === 'menu' || mode === 'travel') { // the poster: tank in front, legion behind it
      const a = world.time * 0.03, y = Math.PI + 0.42 + Math.sin(a) * 0.16; fov = A < 1 ? 62 : 40; c.position.set(k.x - Math.sin(y) * 17, 4.4, k.z - Math.cos(y) * 17); c.lookAt(k.x + Math.sin(y) * 14, 2.2, k.z + Math.cos(y) * 14); view(A < 1 ? 0 : -0.16, A < 1 ? 0.02 : 0.04);
    } else if (seat === 'gun') {
      fov = cam.zoom ? 7.5 : 20; if (A < 1) fov *= 1.5; const y = k.ty; G.view += (G.pitch - G.view) * Math.min(1, dt * 16); const h = Math.cos(G.view) * 200; c.position.set(k.x + Math.sin(y) * 1.7, G.H + R() * 0.12, k.z + Math.cos(y) * 1.7); c.lookAt(k.x + Math.sin(y) * (h + 1.7), G.H + Math.sin(G.view) * 200 + R() * 5, k.z + Math.cos(y) * (h + 1.7));
    } else if (seat === 'drv') {
      cam.dyaw = wrap(cam.dyaw + wrap(k.h - cam.dyaw) * Math.min(1, dt * 3.2)); fov = A < 1 ? 66 : 56; const y = cam.dyaw, d = 15.5 + Math.abs(k.v) * 0.24; c.position.set(k.x - Math.sin(y) * d, 7.4 + R(), k.z - Math.cos(y) * d); c.lookAt(k.x + Math.sin(y) * 13 + R(), 1.2, k.z + Math.cos(y) * 13);
    } else {
      if (key.KeyQ || key.ArrowLeft) cam.yaw += dt * 1.5; if (key.KeyE || key.ArrowRight) cam.yaw -= dt * 1.5; if (!touch && Math.abs(cur.x) > 0.72) cam.yaw -= Math.sign(cur.x) * (Math.abs(cur.x) - 0.72) * dt * 4;
      const D = cam.dist * (A < 1 ? 1.25 : 1), p = 0.5 + clamp(D - 60, 0, 110) * 0.0018, y = cam.yaw, s = Math.sin(y), q = Math.cos(y), l = D * 0.36; cam.px += (k.x - cam.px) * Math.min(1, dt * 6); cam.pz += (k.z - cam.pz) * Math.min(1, dt * 6);
      c.position.set(cam.px + s * (l - D * Math.cos(p)) + R(), D * Math.sin(p) + R(), cam.pz + q * (l - D * Math.cos(p))); c.lookAt(cam.px + s * l, 0, cam.pz + q * l);
    }
    if (mode !== 'menu' && mode !== 'travel') view(0, mode === 'end' ? 0 : seat === 'com' ? (A < 1 ? 0.13 : 0.07) : seat === 'drv' && A < 1 ? 0.08 : 0); world.U.uNear.value = mode === 'menu' ? 8 : seat === 'gun' ? 60 : seat === 'drv' ? 22 : 8;
    if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } c.updateMatrixWorld();
  }
  const G = { yaw: 0, pitch: -0.03, view: -0.03, H: 3.5, lock: false, seek: null }; // gunner's sight line
  function grab(on) { // the mouse moves the gun directly if the browser allows pointer lock
    const c = $('c'); if (on && !touch && c.requestPointerLock && !document.pointerLockElement) { try { const p = c.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* the cursor steers instead */ } } else if (!on && document.pointerLockElement) document.exitPointerLock();
  }
  let vx = 0, vy = 0; function view(x, y) { if (x === vx && y === vy) return; vx = x; vy = y; const c = world.cam; if (x || y) c.setViewOffset(innerWidth, innerHeight, x * innerWidth, y * innerHeight, innerWidth, innerHeight); else c.clearViewOffset(); }
  function control(dt) {
    const k = sim.tank, u = sim.ctl; k.auto = seat !== 'gun'; u.mg = (seat === 'gun' || seat === 'drv') && !!(mouse.mg || key.Space);
    if (seat === 'drv') {
      let t = (key.KeyW || key.ArrowUp ? 1 : 0) - (key.KeyS || key.ArrowDown ? 1 : 0), s = (key.KeyA || key.ArrowLeft ? 1 : 0) - (key.KeyD || key.ArrowRight ? 1 : 0);
      if (stick.on) { t = Math.abs(stick.y) > 0.15 ? -stick.y : 0; s = Math.abs(stick.x) > 0.15 ? -stick.x : 0; } u.thr = t; u.steer = s;
    }
    if (seat === 'gun') { // the sight turns toward the cursor, like the gunner's handles
      const slow = cam.zoom ? 0.36 : 1, off = (v) => (Math.abs(v) < 0.07 ? 0 : v - Math.sign(v) * 0.07), sx = (key.KeyA || key.ArrowLeft ? 1 : 0) - (key.KeyD || key.ArrowRight ? 1 : 0), sy = (key.KeyW || key.ArrowUp ? 1 : 0) - (key.KeyS || key.ArrowDown ? 1 : 0);
      if (!G.lock && !touch && !G.seek) { G.yaw -= off(cur.x) * 1.25 * slow * dt; G.pitch += off(cur.y) * 0.34 * slow * dt; } if (sx || sy) G.seek = null;
      if (G.seek) { const o = G.seek.f(); if (!o || (G.seek.t -= dt) < 0) G.seek = null; else { const dx = o[0] - k.x, dz = o[1] - k.z, a = Math.atan2(dx, dz), p = -Math.atan((G.H - 0.4) / Math.max(12, Math.hypot(dx, dz) + 3)); G.yaw = a; G.pitch += (p - G.pitch) * Math.min(1, dt * 7); if (Math.abs(wrap(a - k.ty)) < 0.008 && Math.abs(p - G.pitch) < 0.002) G.seek = null; } }
      G.yaw += sx * 0.42 * slow * dt; G.pitch = clamp(G.pitch + sy * 0.13 * slow * dt, -0.16, 0.35); G.yaw = k.ty + clamp(wrap(G.yaw - k.ty), -0.3, 0.3); k.ay = G.yaw; k.ae = G.pitch;
      // the shell goes where the red dot points: to the wall, to a Roman, or to the ground
      const p = -G.pitch, far = p > 0.0084 ? 1.7 + G.H / Math.tan(p) : 420, wall = sim.wallAt(k.ty, G.pitch, G.H), las = p > 0.001 ? sim.lase(k.ty, Math.min(far + 5, 420), 1.7 + 0.5 / Math.tan(p)) : -1;
      G.over = far >= 420 && wall < 0 && las < 0; k.ar = clamp(wall > 0 && !(las > 0 && las < wall) ? wall : las > 0 ? las : far, 12, 420);
    }
    else k.ae = -Math.atan(2.2 / Math.max(k.ar, 20)) + Math.min(0.05, k.ar * 0.00016);
  }
  function caught(own = 0) { // Romans that the next round can reach, or the allies
    const k = sim.tank, can = k.breech === 'can', s = Math.sin(k.ty), c = Math.cos(k.ty), x = k.x + s * k.ar, z = k.z + c * k.ar; let n = 0;
    for (let i = 0; i < sim.n; i++) { if (sim.sd[i] !== own || ![0, 1, 2, 7].includes(sim.st[i])) continue; if (can) { const dx = sim.x[i] - k.x, dz = sim.z[i] - k.z, a = dx * s + dz * c; if (a > 3 && a < SPEC.canRange && Math.abs(dx * c - dz * s) < a * SPEC.canHalf + 0.8) n++; } else if (Math.hypot(sim.x[i] - x, sim.z[i] - z) < SPEC.blast) n++; } return n;
  }

  /* ---------- the first battle teaches the seats ---------- */
  const STEPS = [[() => sim.tank.track || sim.tank.breech || seat !== 'com', ''], [() => seat === 'load' || sim.tank.breech, 's_load'], [() => sim.tank.load || sim.tank.breech, 'lHe'], [() => sim.tank.breech || (sim.tank.load && sim.tank.load.ram), 'lRam'], [() => seat === 'gun' && sim.tank.breech, 'lGo'], [() => sim.stats.fired > 0, 'tFire'], [() => seat === 'drv', 's_drv'], [() => sim.stats.track > 4 || (sim.stats.mgFired > 90 && sim.t > 60), 'tMg']];
  function teach() {
    if (coach < 0) return; const was = coach; while (coach < STEPS.length && STEPS[coach][0]()) coach++;
    if (coach >= STEPS.length) { coach = -1; store('coach', 1); msg(X.m.eagleHint, 0, 6); } const t = coach < 0 ? '' : X.coach[coach], c = $('coach'); if (c.textContent !== t) { c.textContent = t; if (coach !== was) buzz(15); }
    const id = coach < 0 ? '' : STEPS[coach][1]; for (const e of document.querySelectorAll('.cue')) if (e.id !== id) e.classList.remove('cue'); if (id && $(id)) $(id).classList.add('cue');
  }

  /* ---------- display ---------- */
  function msg(t, level = 0, sec = 3) { const m = $('msg'); if (!t) { m.className = ''; msgP = 0; msgT = 0; return; } if (msgT > 0 && level < msgP) return; m.textContent = t; m.className = 'on' + (level > 1 ? ' bad' : level < 0 ? ' good' : ''); msgT = sec; msgP = level; }
  function events() {
    const k = sim.tank;
    for (const e of sim.ev) {
      world.handle(e); T.audio.play(e, k); const m = X.m; if (e.k === 'crush' && seat === 'drv') { splat(); if (!seen.bz || sim.t - seen.bz > 0.12) { seen.bz = sim.t; buzz(10); } }
      if (e.k === 'dry') msg(m.dry, 2, 2); else if (e.k === 'loaded') { msgP = -1; msg(m['loaded_' + e.type], -1, 1.6); buzz(25); } else if (e.k === 'beltEnd') msg(m.beltEnd, 2, 3); else if (e.k === 'beltOk') { msgP = -1; msg(m.beltOk, -1, 1.5); } else if (e.k === 'hot') msg(m.hot, 1, 2.4); else if (e.k === 'eagle') { msgP = -1; msg(m.eagle, 3, 5); $('msg').className = 'on eagle'; buzz([30, 40, 30, 40, 90]); }
      else if (e.k === 'climb' && e.n === 3) msg(m.climb, 2, 4); else if (e.k === 'hit') { buzz(35); if (e.why === 'fire') msg(m.fire, 2, 2.6); } else if (e.k === 'rout') msg(e.side ? m.routAlly : m.rout, e.side ? 1 : -1, 2.2); else if (e.k === 'rally') msg(m.rally, -1, 2.4); else if (e.k === 'wall' && e.first) msg(m.gap, -1, 4); else if (e.k === 'msg') { msg(m[e.id], 1, 4.5); T.audio.play({ k: 'horn' }, k); }
      else if (e.k === 'wave') { label(); if (e.t) { msgP = -1; msg(e.t[lang], 3, 5.5); T.audio.play({ k: 'horn' }, k); buzz([50, 60, 50]); } } else if (e.k === 'crate') { msgP = -1; msg(m.crate, -1, 3); buzz([20, 30, 20]); } else if (e.k === 'hero') { if (e.out) { msgP = -1; msg(m.heroOut, -1, 4); } else seen.hero = sim.t; }
      else if (e.k === 'testudo' && !seen.test) { seen.test = 1; msg(m.testudo, 0, 3); } else if (e.k === 'score' && e.n > 0) pop('+' + e.n, e.x, e.z); else if (e.k === 'own') { ownN++; ownX = e.x; ownZ = e.z; }
    }
    sim.ev.length = 0;
  }
  const lens = $('lens'), lc = lens.getContext('2d'); let lensT = 0; // blood on the driver's window
  function splat() { // small drops with fine spray and thin runs, mostly near the edges so that the view stays open
    if (Math.random() > 0.3) return; lensT = 6; const R = Math.random, side = R() < 0.5 ? 0.02 + R() * 0.26 : 0.72 + R() * 0.26, x = (R() < 0.75 ? side : R()) * 1280, y = 40 + R() * 600, r = 4 + R() * R() * 17, a0 = R() * 6.283;
    lc.globalCompositeOperation = 'source-over'; lc.fillStyle = lc.strokeStyle = R() < 0.6 ? 'rgba(118,6,4,.9)' : 'rgba(74,3,3,.92)'; lc.lineCap = 'round';
    const dot = (u, v, q) => { lc.beginPath(); lc.arc(u, v, q, 0, 6.283); lc.fill(); };
    for (let i = 0; i < 9; i++) { const a = R() * 6.283, d = R() * r * 0.75; dot(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.3 + R() * 0.45)); }
    for (let i = 0; i < 13; i++) { const a = a0 + (R() - 0.5) * 2.6, d = r * (1 + R() * 3.4), q = 0.5 + R() * r * 0.13; lc.lineWidth = q; lc.beginPath(); lc.moveTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7); if (i < 5) { lc.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); lc.stroke(); } dot(x + Math.cos(a) * d, y + Math.sin(a) * d, q * 1.3); }
    for (let i = 0; i < 22; i++) { const a = a0 + (R() - 0.5) * 3.4, d = r * (1.5 + R() * 8); dot(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.5 + R() * 1.5); }
    if (r > 8) for (let i = 0; i < 2; i++) { let u = x + (R() - 0.5) * r, v = y + r * 0.3; const end = v + r * (1.5 + R() * 5); lc.lineWidth = 1 + R() * 1.8; lc.beginPath(); lc.moveTo(u, v); while (v < end) lc.lineTo(u += (R() - 0.5) * 2, v += 7); lc.stroke(); dot(u, v, lc.lineWidth * 0.95); }
  }
  function wipeLens(dt) { lens.style.opacity = seat === 'drv' && mode === 'play' ? 1 : 0; if (lensT <= 0) return; lensT -= dt; lc.globalCompositeOperation = 'destination-out'; lc.fillStyle = `rgba(0,0,0,${lensT <= 0 ? 1 : Math.min(1, dt * 0.55)})`; lc.fillRect(0, 0, 1280, 720); }
  function pop(t, x, z, c = '') { const b = document.createElement('b'), v = world.v.set(x, 4, z).project(world.cam); if (seat === 'load') { v.x = 0; v.y = 0.2; } if (v.z > 1) return; b.textContent = t; b.className = c; b.style.left = clamp(v.x * 50 + 50, 8, 92) + '%'; b.style.top = clamp(50 - v.y * 50 + (c ? 10 : 0), 16, 70) + '%'; $('pop').append(b); setTimeout(() => b.remove(), 1300); }
  let waveN = 0;
  const fit = () => { const b = $('bname'); b.style.fontSize = ''; const q = b.clientWidth / b.scrollWidth; if (q < 1) b.style.fontSize = Math.max(13, Math.floor(parseFloat(getComputedStyle(b).fontSize) * q)) + 'px'; }; // a long name stays on one line
  if (window.ResizeObserver) new ResizeObserver(fit).observe($('names'));
  function label() { $('bname').textContent = part === 2 ? B[idx].name[lang] : `${B[idx].name[lang]}, ${year(B[idx].year)}`; if (sim && sim.last && sim.def === B[idx]) { const w = el('span', `${X.wave} ${sim.wave + 1}/${sim.last + 1}`); w.id = 'wave'; $('bname').append(' ', w); } fit(); }
  const tag = (id, t, x, y, z, edge) => { // a name in the picture, over the thing that it names; at the edge when the thing is outside the picture
    const e = $(id), v = world.v.set(x, y, z).applyMatrix4(world.cam.matrixWorldInverse), back = v.z > -1; v.applyMatrix4(world.cam.projectionMatrix); let u = v.x, w = v.y; if (back) { u = v.x > 0 ? -2 : 2; w = 0; } const out = back || Math.abs(u) > 0.86 || w > 0.7 || w < -0.6; if (seat === 'load' || (out && !edge)) return (e.hidden = true);
    e.hidden = false; const s = out ? (u < -0.86 ? '◀ ' : '') + t + (u > 0.86 ? ' ▶' : '') : t; if (e.textContent !== s) e.textContent = s; const W = innerWidth, m = e.offsetWidth / 2 + 8; e.style.left = clamp((u * 0.5 + 0.5) * W, m, W - m) + 'px'; e.style.top = clamp(50 - w * 50, 34, 72) + '%'; return false;
  };
  function tags() { // the crate with the rounds, the Black Rider, and Tomas with Layla
    if (part !== 2) { $('gBox').hidden = $('gHero').hidden = true; return; } const k = sim.tank, c = sim.crates.filter((q) => !q.taken).sort((a, b) => Math.hypot(a.x - k.x, a.z - k.z) - Math.hypot(b.x - k.x, b.z - k.z))[0];
    if (c) tag('gBox', `${X.ammo} ${Math.round(Math.hypot(c.x - k.x, c.z - k.z))} m`, c.x, 4.5, c.z, true); else $('gBox').hidden = true;
    const h = sim.hero, i = h && !h.out && h.u.state !== US.AWAY ? h.i : sim.twins >= 0 && sim.st[sim.twins] !== ST.WAIT ? sim.twins : -1; if (i >= 0 && sim.st[i] !== ST.GONE) tag('gHero', h && i === h.i ? X.hero : X.twins, sim.x[i], 5.6, sim.z[i], false); else $('gHero').hidden = true; $('gHero').classList.toggle('friend', !(h && i === h.i));
    if (seen.hero && sim.t - seen.hero > 6) { seen.hero = 0; msg(X.m.heroIn, 2, 5); } if (!k.he && !k.can && c && !(sim.t - (seen.low || -99) < 25)) { seen.low = sim.t; msg(X.m.low, 2, 3.5); }
  }
  function hud(now) {
    const k = sim.tank, q = sim.stats, set = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; }, W = (id, v) => { $(id).style.transform = `scaleX(${clamp(v, 0, 1)})`; }, hide = (id, v) => { const e = $(id); if (e.hidden !== v) e.hidden = v; };
    if (sim.last && waveN !== sim.wave) { waveN = sim.wave; label(); } set('nShells', num(k.he + k.can)); set('nMg', num(k.belt + k.belts)); set('nDown', num(q.down)); W('bRome', sim.rome); W('bAlly', sim.allies); W('bTank', k.hp / 100); $('bTank').closest('.bar').classList.toggle('low', k.hp < 45);
    const st = { com: `${X.smoke} ${k.smoke}`, drv: `${Math.round(Math.abs(k.v) * 3.6)} ${X.kmh}` + (k.climbN ? ` · ${k.climbN} ${X.on}` : ''), load: k.load ? X.loading : k.breech ? X[k.breech] : X.empty, gun: `${X.belt} ${k.beltT ? '…' : k.belt}` }, need = { com: k.climbN > 5 && k.smoke > 0, drv: k.climbN > 2, load: (!k.breech && !k.load && k.he + k.can > 0) || (k.belt < 60 && k.belts > 0 && !k.beltT), gun: false };
    for (const s of SEATS) { const b = $('s_' + s); b.setAttribute('aria-pressed', s === seat); b.classList.toggle('need', !!need[s] && s !== seat && coach < 0); const p = b.lastElementChild; if (p.textContent !== st[s]) p.textContent = st[s]; }
    if (seat === 'load') { // one clear next step at a time: choose, push home, go to the gunner
      const l = k.load; hide('lHe', !!(l || k.breech)); hide('lCan', !!(l || k.breech)); hide('lRam', !l || !!l.ram || !!l.push); hide('lGo', !k.breech); $('lHe').disabled = !k.he; $('lCan').disabled = !k.can; $('lBelt').disabled = !!k.beltT || !k.belts || k.belt >= SPEC.belt; set('lHe', `${X.bHe} ${k.he}`); set('lCan', `${X.bCan} ${k.can}`); set('lBelt', `${X.bBelt} ${k.belt}`);
    }
    if (seat === 'com') { $('tSmoke').disabled = !k.smoke || k.smokeT > 6; $('tRally').disabled = k.rallyCd > 0; set('tRally', k.rallyCd > 0 ? Math.ceil(k.rallyCd) + ' s' : X.bRally); }
    if (seat === 'gun') { const e = !k.breech; $('tFire').classList.toggle('empty', e); set('tFire', e ? X.bLoad : X.bFire); set('rM', G.over ? X.overT : Math.round(k.ar) + ' m'); const n = e ? 0 : caught(), w = k.breech === 'can' ? X.inCan : X.inHe; const o = e || !sim.ff ? 0 : caught(1); $('range').classList.toggle('own', o > 0); set('rN', e ? X.noGun : `${n} ${n === 1 ? w.replace('Romans', 'Roman').replace('roomlast', 'roomlane').replace('enemies', 'enemy').replace('vaenlast', 'vaenlane') : w}${o ? `\n${o} ${X.inOwn}` : ''}`); }
    if (seat === 'gun' || seat === 'drv') $('tMg').disabled = !!(k.beltT || k.hot || !k.belt); if (now !== true) map();
  }
  function map() { // tactical map, the turret points up
    const c = $('map').getContext('2d'), k = sim.tank, S = 300, y = seat === 'drv' ? k.h : seat === 'com' ? cam.yaw : k.ty, s = Math.sin(y), q = Math.cos(y), f = 0.72, P = (x, z) => { const dx = x - k.x, dz = z - k.z; return [S / 2 - (dx * q - dz * s) * f, S / 2 - (dx * s + dz * q) * f]; };
    c.clearRect(0, 0, S, S); c.save(); c.beginPath(); c.arc(S / 2, S / 2, S / 2, 0, 7); c.clip();
    if (sim.walls.length) { c.strokeStyle = '#caa46a'; c.lineWidth = 5; for (const w of sim.walls) if (w.alive) { const a = P(w.x - 5, w.z), b = P(w.x + 5, w.z); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
    if (sim.block) { c.fillStyle = 'rgba(215,190,140,.55)'; for (const p of sim.props) if (p.b && !p.hit) { const a = P(p.x, p.z); c.fillRect(a[0] - 3, a[1] - 3, 6, 6); } } for (const q of sim.crates) if (!q.taken) { const a = P(q.x, q.z); c.fillStyle = '#ffe08a'; c.fillRect(a[0] - 7, a[1] - 5, 14, 10); c.strokeStyle = '#2a2a18'; c.lineWidth = 2; c.strokeRect(a[0] - 7, a[1] - 5, 14, 10); }
    for (const u of sim.units) { if (u.alive < 1 || u.state === US.AWAY) continue; const [px, py] = P(u.x, u.z), r = 5 + Math.sqrt(u.alive) * 0.75; c.save(); c.translate(px, py); c.rotate(y - u.h); c.globalAlpha = u.state === US.ROUT ? 0.3 : 1; c.fillStyle = u.side ? '#6fb7e6' : '#e23a2c'; if (u.horse || u.ele) { c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.8, r * 0.8); c.lineTo(-r * 0.8, r * 0.8); c.fill(); } else c.fillRect(-r, -r * 0.55, r * 2, r * 1.1); c.restore(); }
    c.fillStyle = '#ffb347'; for (const a of sim.arts) if (a.alive && (a.wave || 0) <= sim.wave) { const p = P(a.x, a.z); c.beginPath(); c.arc(p[0], p[1], 5, 0, 7); c.fill(); } c.restore();
    c.save(); c.translate(S / 2, S / 2); c.rotate(y - k.h); c.fillStyle = '#fff'; c.fillRect(-6, -9, 12, 18); c.restore(); c.save(); c.translate(S / 2, S / 2); c.rotate(y - k.ty); c.fillRect(-2, -26, 4, 26); c.restore();
  }

  /* ---------- texts of all screens ---------- */
  const eagles = (w) => B.map((b) => `<svg class="${w[b.id] ? 'on' : ''}"><use href="${ICON()}"/></svg>`).join('');
  function settings() { // from the title and from the pause; each change counts at once, also in a battle that runs
    const home = scr === 'title', go = home && !!(Object.keys(won()).length || store('pro') || store('pro2'));
    const row = (id, on, name, why, f) => { const l = el('label', undefined, 'sw'), i = el('input'), s = el('span', name); i.type = 'checkbox'; i.id = id; i.checked = on; i.onchange = () => f(i.checked); if (why) s.append(el('small', why)); l.append(i, s); return l; };
    T.hub.page((d) => {
      d.append(el('h2', X.set), row('setFf', $('ff').checked, X.ffT, X.ffWhy, (v) => opt('ff', v)), row('setAssist', $('assist').checked, X.assist, '', (v) => opt('assist', v)), row('setHard', $('hard').checked, X.hardT, X.hardWhy, (v) => opt('hard', v)), row('setSound', !T.audio.muted, X.soundT, '', (v) => mute(!v)));
      const f = el('div', undefined, 'foot'), b = (id, t, g) => { const e = el('button', t, 'text'); e.id = id; e.onclick = g; f.append(e); }; if (home) b('setLang', `${X.langT}: ${X.lang}`, () => { swapLang(); settings(); }); if (go) b('zeroB', X.zero.b, zero); d.append(f);
    });
  }
  function opt(k, v) { $(k).checked = v; store(k, v); if (sim) sim[k] = v; T.hub.note('set', k + (v ? ' on' : ' off')); }
  function swapLang() { lang = lang === 'et' ? 'en' : 'et'; store('lang', lang); texts(); }
  function sound() { // the title and the pause show the same switch
    const off = T.audio.muted; for (const i of ['muteB', 'eMute']) { const b = $(i); b.innerHTML = `<svg aria-hidden="true"><use href="#${off ? 'sx' : 'sp'}"/></svg>`; b.append(off ? X.soundOff : X.sound); b.classList.toggle('off', off); b.setAttribute('aria-pressed', !off); }
  }
  function mute(off) { T.audio.mute(off); store('mute', off); T.hub.note('sound', off ? 'off' : 'on'); if (!off) { T.audio.start(); if (mode === 'pause') T.audio.pause(true); else T.audio.play({ k: 'loaded' }, { x: 0, z: 0 }); } sound(); }
  function noSound() { T.audio.renew(); mute(false); } // the player says that there is no sound: a new start of the sound, switched on
  function texts() {
    X = T.textOf(lang, part); L = lang === 'et' ? 1 : 2; document.documentElement.lang = lang; const w = won(), n = got(part), def = B[idx], all = n >= B.length;
    for (const id of ['tParts', 'liParts']) $(id).replaceChildren(...[1, 2].map((p) => { const b = el('button'); b.className = 'part'; b.setAttribute('aria-pressed', p === part); b.append(el('small', `${X.parts[p - 1]} · ${got(p)}/10`), el('b', X.names[p - 1])); b.onclick = () => choose(p); return b; }));
    document.body.classList.toggle('two', part === 2); $('eEagle').innerHTML = `<use href="${ICON()}"/>`;
    $('tEagles').innerHTML = $('liE').innerHTML = eagles(w); $('fullB').hidden = !document.fullscreenEnabled || touch;
    $('picks').replaceChildren(...B.map((b, i) => { const e = el('button', undefined, 'card' + (w[b.id] ? ' won' : '')), im = el('img'), t = el('span'); im.src = art(b.id); pos(im, b.id); im.alt = ''; im.loading = 'lazy'; t.append(el('em', `${i + 1}. ${year(b.year)}`), el('b', b.name[lang]), el('small', `${b.leader} – ${b.roman}`)); if (w[b.id]) t.append(el('small', `${X.best}: ${num(w[b.id])}`)); e.append(im, t); if (w[b.id]) e.insertAdjacentHTML('beforeend', `<svg><use href="${ICON()}"/></svg>`); e.onclick = () => toBrief(i); return e; }));
    $('bImg').src = art(def.id); $('hoL').replaceChildren(...SEATS.map((s) => { const d = el('div'); d.insertAdjacentHTML('beforeend', T.face(s)); const p = el('p'); p.append(el('b', X.seats[s]), X.hows[s]); d.append(p); return d; }));
    $('crew').replaceChildren(...SEATS.map((s, i) => { const b = el('button'); b.id = 's_' + s; b.append(el('kbd', i + 1), el('b', X.seats[s]), el('span', '')); b.onclick = (e) => { e.currentTarget.blur(); if (mode === 'play') setSeat(s); }; return b; }));
    const M = { tSub: all ? X.all : X.sub, start: n || store(PRO()) ? (all ? X.list : `${X.go}: ${B[nextIdx()].name[lang]}`) : X.first, toList: X.list, langB: X.lang, toHow: X.how, setB: X.set, eSet: X.set, fullB: X.full, liT: X.list, proB: X.prologue, hoT: X.how, lead: X.lead, keys: X.keys, cred: X.cred, bYear: `${idx + 1}. ${year(def.year)}`, bTitle: def.name[lang], bLead: `${def.ally[lang]} (${def.leader}) – ${X.versus} ${part === 2 ? def.roman : `(${def.roman})`}`, bTask: def.task[lang], bHisT: X.history, bStory: def.story[lang], bTell: X.tell, fight: X.start, sSkip: X.skip, sNext: X.nextS, lRome: X.romeBar, lAlly: def.ally[lang], lTank: X.tankBar, lShells: X.shells, lMg: X.mg, lDown: X.down, lRam: X.bRam, lGo: X.bGo, tFire: X.bFire, tMg: X.bMg, tSmoke: X.bSmoke, tRally: X.bRally, tZoom: X.bZoom, tNear: X.bNear, eNext: X.next, eAgain: X.again, eMenu: X.menu };
    T.hub.draw(); sound(); label();
    for (const i in M) $(i).textContent = M[i]; $('assist').nextElementSibling.textContent = X.assist; $('ff').nextElementSibling.textContent = X.ff; $('hard').nextElementSibling.textContent = X.hardT; for (const b of document.querySelectorAll('.back')) b.setAttribute('aria-label', X.back); $('toList').hidden = all;
  }

  /* ---------- input ---------- */
  function input() {
    const c = $('c'), at = (e) => { cur.x = (e.clientX / innerWidth) * 2 - 1; cur.y = 1 - (e.clientY / innerHeight) * 2; }, pts = new Map(); let drag = null, pinch = 0;
    const aim = (x, y) => { const v = world.v2.set(x, y, 0.5).unproject(world.cam).sub(world.cam.position).normalize(); G.seek = null; G.yaw = Math.atan2(v.x, v.z); G.pitch = clamp(Math.asin(v.y), -0.16, 0.35); }; // a tap sends the gun to that point
    c.addEventListener('pointerdown', (e) => {
      if (mode !== 'play') return;
      if (e.pointerType === 'mouse') { at(e); if (seat === 'gun') { if (!G.lock) grab(true); if (e.button === 0) trigger(); else mouse.mg = true; } else if (seat === 'com' && e.button === 0) mark(cur.x, cur.y); else if (seat === 'load' && e.button === 0) insideClick(); return; }
      if (seat === 'drv' && !stick.on) { floatStick(e); return; } try { c.setPointerCapture(e.pointerId); } catch (q) { /* the finger is already up */ }
      pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); drag = null; } else if (!drag) drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() };
    });
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') { if (G.lock) { if (seat === 'gun' && mode === 'play') { const s = cam.zoom ? 0.00016 : 0.00046; G.seek = null; G.yaw -= clamp(e.movementX, -160, 160) * s * 1.5; G.pitch = clamp(G.pitch - clamp(e.movementY, -160, 160) * s, -0.16, 0.35); } } else at(e); return; }
      if (pts.has(e.pointerId)) { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = pinch / Math.max(20, d); if (seat === 'com') { cam.dist = clamp(cam.dist * r, 30, 170); pinch = d; } else if (seat === 'gun' && Math.abs(Math.log(r)) > 0.25) { cam.zoom = r < 1 ? 1 : 0; pinch = d; } return; } }
      if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      if (seat === 'com') cam.yaw += (dx / innerWidth) * 2.6; else if (seat === 'gun') { const z = cam.zoom ? 0.36 : 1; if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 10) G.seek = null; G.yaw -= (dx / innerWidth) * 0.75 * z; G.pitch = clamp(G.pitch - (dy / innerHeight) * 0.42 * z, -0.16, 0.35); }
    });
    const lift = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; };
    addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') { if (e.button === 2) mouse.mg = false; return; } lift(e); if (drag && e.pointerId === drag.id) { if (mode === 'play' && performance.now() - drag.t < 320 && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 14) { const x = (e.clientX / innerWidth) * 2 - 1, y = 1 - (e.clientY / innerHeight) * 2; if (seat === 'com') mark(x, y); else if (seat === 'gun') aim(x, y); else if (seat === 'load') { cur.x = x; cur.y = y; insideClick(); } } drag = null; } });
    addEventListener('pointercancel', (e) => { lift(e); drag = null; });
    document.addEventListener('pointerlockchange', () => { const was = G.lock; G.lock = document.pointerLockElement === c; cur.x = cur.y = 0; mouse.mg = false; if (was && !G.lock && mode === 'play' && seat === 'gun') pause(true); });
    addEventListener('contextmenu', (e) => { if (e.target.tagName !== 'TEXTAREA') e.preventDefault(); }); // a text field keeps copy and paste
    addEventListener('wheel', (e) => { if (mode !== 'play') return; if (seat === 'gun') cam.zoom = e.deltaY < 0 ? 1 : 0; else cam.dist = clamp(cam.dist * (e.deltaY > 0 ? 1.1 : 0.9), 30, 170); }, { passive: true });
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return; if (T.hub.open) { if (e.code === 'Escape') T.hub.back(); return; } if (e.code === 'KeyM') return mute(!T.audio.muted);
      if (scr === 'story') { if (e.code === 'Escape') leave(); else if (['Space', 'Enter', 'ArrowRight'].includes(e.code) && !e.repeat) { e.preventDefault(); turn(); } return; }
      if (e.code === 'KeyP' || e.code === 'Escape') { if (mode === 'play') pause(true); else if (mode === 'pause') pause(false); else if (scr && scr !== 'title') goBack(); return; }
      if (mode !== 'play') return; if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (e.repeat) return; key[e.code] = true;
      const n = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code.replace('Numpad', 'Digit')); if (n >= 0) return setSeat(SEATS[n]); if (e.code === 'Tab') return setSeat(SEATS[(SEATS.indexOf(seat) + (e.shiftKey ? 3 : 1)) % 4]);
      if (seat === 'com') { if (e.code === 'KeyF') smoke(); if (e.code === 'KeyR') sim.rallyCall(); } else if (seat === 'load') { if (e.code === 'KeyQ') load('he'); if (e.code === 'KeyE') load('can'); if (e.code === 'KeyR') sim.newBelt(); if (e.code === 'Space') ram(); } else if (seat === 'gun') { if (e.code === 'KeyF' || e.code === 'Enter') trigger(); if (e.code === 'KeyV') cam.zoom ^= 1; if (e.code === 'KeyC') nearest(); }
      if (seat !== 'drv' && seat !== 'gun' && ['KeyW', 'KeyS'].includes(e.code) && !seen.need) { seen.need = 1; msg(X.m.needDrv, 0, 2.5); }
    });
    addEventListener('keyup', (e) => (key[e.code] = false)); addEventListener('blur', () => { for (const k in key) key[k] = false; mouse.mg = false; }); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); else T.audio.wake(); });
    const hold = (id, on, off) => { const b = $(id); b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (b.disabled) return; try { b.setPointerCapture(e.pointerId); } catch (q) { /* the finger is already up */ } on(); }); if (off) for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, off); };
    hold('tFire', trigger); hold('tMg', () => { mouse.mg = true; buzz(12); }, () => (mouse.mg = false)); hold('tSmoke', smoke); hold('tRally', () => sim.rallyCall()); hold('tZoom', () => (cam.zoom ^= 1)); hold('tNear', nearest); hold('lHe', () => load('he')); hold('lCan', () => load('can')); hold('lBelt', () => sim.newBelt()); hold('lRam', ram); hold('lGo', () => setSeat('gun'));
    // the stick stands at the bottom left, or appears under the thumb wherever it touches the field
    const s = $('stick'), kn = s.firstElementChild; let sid = null, box = null; const mv = (e) => { const R = box.width / 2; let x = (e.clientX - box.left - R) / R, y = (e.clientY - box.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; kn.style.transform = `translate(${x * R * 0.6}px,${y * R * 0.6}px)`; };
    const grip = (e) => { sid = e.pointerId; stick.on = true; box = s.getBoundingClientRect(); mv(e); }, floatStick = (e) => { const r = s.offsetWidth / 2; s.style.left = clamp(e.clientX - r, 4, innerWidth - 2 * r) + 'px'; s.style.top = clamp(e.clientY - r, 4, innerHeight - 2 * r) + 'px'; s.style.bottom = 'auto'; grip(e); };
    s.addEventListener('pointerdown', (e) => { if (!stick.on) grip(e); }); addEventListener('pointermove', (e) => stick.on && e.pointerId === sid && mv(e)); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { if (e.pointerId !== sid) return; sid = null; stick.on = false; stick.x = stick.y = 0; kn.style.transform = ''; s.style.left = s.style.top = s.style.bottom = ''; });

    const click = (id, f) => ($(id).onclick = f), swap = () => mute(!T.audio.muted);
    click('start', () => (got(part) >= B.length ? toList() : campaign())); click('toList', toList); click('toHow', () => show('how')); click('langB', swapLang); click('muteB', swap); click('eMute', swap); T.hub.noSound = noSound; for (const t of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(t, T.audio.wake, true); addEventListener('pageshow', T.audio.wake); click('setB', settings); click('eSet', settings); click('fullB', () => { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => ($('fullB').hidden = true)); });
    click('proB', () => { big(); tell(S.prologue, () => { store(PRO(), 1); toList(); }); }); click('bTell', () => intro(idx)); click('fight', () => begin()); for (const b of document.querySelectorAll('.back')) b.onclick = goBack;
    click('sSkip', (e) => { e.stopPropagation(); leave(); }); $('story').addEventListener('click', () => { if (scr === 'story') turn(); });
    click('eAgain', () => (mode === 'pause' ? pause(false) : begin())); click('eMenu', toList); click('pauseB', () => pause(true)); click('eNext', () => { if (held) return begin(held); const i = idx; tell(S.outro[B[i].id], () => { if (i + 1 < B.length) return intro(i + 1); if (part === 1) { turnTo(2); store('part', 2); } toTitle(); }); }); // part two follows the end of part one
    for (const k of ['assist', 'ff', 'hard']) { $(k).checked = !!store(k); $(k).onchange = (e) => opt(k, e.target.checked); } addEventListener('resize', size);
    if (touch) { const push = () => { try { history.pushState({ tvr: 1 }, ''); } catch (e) { /* inside a frame */ } }; push(); addEventListener('popstate', () => { if (T.hub.back()) { /* the sheet is closed */ } else if (mode === 'play') pause(true); else if (mode === 'pause') pause(false); else if (scr === 'title') return history.back(); else if (mode === 'end') toList(); else goBack(); push(); }); } // the back key of the phone
  }
  function mark(x, y) { const [gx, gz] = ground(x, y, world.cam); sim.designate(gx, gz); buzz(12); msg(X.m.mark, 0, 1.4); }
  function insideClick() { // the rounds in the rack and the breech can be clicked too
    const l = sim.tank.load; if (l) return ram(); if (sim.tank.breech) return; const v = new root.THREE.Vector3(cur.x, cur.y, 0.5).unproject(world.inCam).sub(world.inCam.position).normalize(), p = world.inCam.position, t = (-1.4 - p.z) / v.z, x = p.x + v.x * t, y = p.y + v.y * t; if (x > 0.55 && x < 2.2) load(y > -0.12 ? 'he' : 'can'); else if (x > 0.25 && x < 0.9 && y < 0) sim.newBelt();
  }
  function size() { document.documentElement.style.setProperty('--z', touch ? 1 : clamp(Math.min(innerWidth / 1280, innerHeight / 760), 1, 2).toFixed(3)); vx = vy = 0; world.cam.clearViewOffset(); world.resize(innerWidth, innerHeight); }

  /* ---------- loop ---------- */
  let ownT = 0; // the losses of the allies show together, not one by one
  let veil = 1; // the opening covers the field: some pictures warm up the graphics, then the work waits
  function frame(t) {
    requestAnimationFrame(frame); const raw = (t - prev) / 1000 || 0.016, dt = Math.min(0.1, raw); prev = t; if (veil && ++veil > 9) return; T.hub.watch(raw, mode === 'play' && !document.hidden); T.audio.beat(t); tick(dt);
    if (mode === 'play') { frames++; slow += dt; if (slow > 2.5) { const a = slow / frames; if (a > 0.03 && world.pr > 0.8) { world.pr = Math.max(0.75, world.pr * 0.75); size(); } if (a > 0.034) stepDt = 1 / 30; slow = 0; frames = 0; } }
  }
  function tick(dt) {
    if (mode === 'pause' || (mode === 'menu' && scr !== 'title')) return; // a screen covers the field: no work, no battery
    sim.idle = mode === 'menu' || mode === 'travel'; if (mode === 'play') control(dt); else { sim.ctl.thr = sim.ctl.steer = 0; sim.ctl.mg = false; }
    acc += dt; let n = 0; while (acc >= stepDt && n++ < 4) { sim.step(stepDt); acc -= stepDt; } if (n > 3) acc = 0;
    if (mode === 'menu' || mode === 'travel') sim.ev.length = 0; else events();
    camera(dt); const k = sim.tank, play = mode === 'play', com = play && seat === 'com'; world.update(dt, play && seat === 'load');
    world.mark.visible = false; world.flags.visible = com; world.aimR.visible = com && !touch; if (play) tags(); if (com) { const [ax, az] = ground(cur.x, cur.y, world.cam); world.aimR.position.set(ax, 0.12, az); world.aimR.scale.setScalar(2); }
    world.aim(k.breech === 'can' ? 'can' : 'he', !play || sim.over || seat === 'load' ? 0 : seat === 'gun' ? (k.breech ? 1 : 0.45) : seat === 'drv' ? 0.5 : 0.8, seat === 'gun' && G.over);
    const inside = play && seat === 'load'; if (inside) world.updateInside(dt); world.render(inside);
    if (msgT > 0 && (msgT -= dt) <= 0) { $('msg').className = ''; msgP = 0; }
    if (play && (hudT += dt) > 0.09) { wipeLens(hudT); hudT = 0; hud(); teach(); if (ownN && (ownT -= 0.09) <= 0) { pop('−' + ownN, ownX, ownZ, 'own'); msg(X.m.own, 2, 2.5); ownN = 0; ownT = 0.7; } crowdN = 0; for (const u of sim.units) if (u.alive) crowdN += u.alive / (1 + Math.pow(Math.hypot(u.x - k.x, u.z - k.z) / 55, 2)); }
    T.audio.frame({ on: play, seat: play ? seat : 'com', speed: Math.abs(k.v), thr: Math.abs(sim.ctl.thr), crowd: crowdN / 320, rain: B[idx].look.weather === 'rain' && mode !== 'menu' });
    if (play) T.hub.played(dt); if (play && sim.over) T.hub.end(sim.over === 'win' ? 'won' : 'lost'); if (play && sim.over && (endT += dt) > 3.6) { endT = 0; finish(); }
  }
  T.game = { G, tick, setSeat, begin, build, ground, toTitle, toList, toBrief, tell, turn, choose, get part() { return part; }, get mode() { return mode; }, get scr() { return scr; }, get seat() { return seat; }, get coach() { return coach; }, cur, key, cam, get world() { return world; } };

  try {
    T.audio.muted = !!store('mute'); world = new T.World($('c')); document.body.classList.toggle('touch', touch); input(); size(); document.body.classList.add('com'); toTitle(); T.hub.start(); requestAnimationFrame(frame);
    T.splash({ say: touch ? X.tap : X.click, first: () => { T.audio.start(); big(); }, ready: () => (veil = 0), done: () => T.hub.ask() });
  } catch (e) { $('boot').textContent = lang === 'et' ? 'Mäng vajab WebGL-i. Proovi teist brauserit.' : 'The game needs WebGL. Try another browser.'; throw e; }
  if ('serviceWorker' in navigator && /(\.github\.io|^localhost|^127\.0\.0\.1)$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {}); // plays without a network after the first visit
})(window);
