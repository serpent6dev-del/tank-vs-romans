/* Battle simulation. No DOM and no graphics, so that test/bot.js can run it in Node.
   Axes: x right, z toward the camera at the start (Rome is at negative z). Heading h: forward = (sin h, cos h). */
(function (root) {
  'use strict';
  const T = (root.TVR = root.TVR || {});

  const HALF = 330, CELL = 2, GN = (HALF * 2) / CELL;
  // States of one man
  const FORM = 0, CHARGE = 1, FLEE = 2, FLY = 3, DOWN = 4, CLIMB = 5, GONE = 6, PANIC = 7, WAIT = 8; // WAIT: the wave of this man is not on the field yet
  // Render groups. Men are sorted by kind, so each group is one block of the arrays.
  const KINDS = ['leg', 'std', 'cav', 'ele', 'ally', 'acav', 'har', 'cam', 'hero', 'naf']; // har = horse archers, cam = camel riders, hero = the Black Rider with a guard, naf = men with fire pots
  const STD = 1, ELE = 3, MOUNT = [0, 0, 1, 0, 0, 1, 1, 1, 1, 0];
  // States of one unit
  const HOLD = 0, MARCH = 1, MELEE = 2, ROUT = 3, PASS = 4, AWAY = 5;

  const SPEC = {
    shells: 42, he: 26, can: 16, mg: 4750, belt: 950, smoke: 4,
    vmax: 17, vrev: 8.6, traverse: 1.25, blast: 8.2, canRange: 300, canHalf: 0.085,
    crate: { he: 10, can: 8, mg: 1900, smoke: 1, hp: 14 }
  };
  // Places on the tank where a Roman can stand: x, y, z, 1 = on the turret
  const SEATS = [
    [-1.2, 1.55, 2.6, 0], [0, 1.5, 2.9, 0], [1.2, 1.55, 2.6, 0], [-1.3, 1.75, -2.2, 0], [1.3, 1.75, -2.2, 0], [-0.5, 1.75, -3.2, 0], [0.6, 1.75, -3.3, 0],
    [-1.5, 1.6, 0.9, 0], [1.5, 1.6, 0.9, 0], [-0.8, 2.5, 0.5, 1], [0.8, 2.5, 0.4, 1], [0, 2.5, -0.9, 1], [-0.9, 2.5, -1.7, 1], [0.9, 2.5, -1.8, 1]
  ];

  const LOW = ['rock', 'scrub', 'heather', 'stone', 'column', 'drift', 'reed', 'tent2']; // may stand on the battlefield itself
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const wrap = (a) => { a = (a + Math.PI) % (Math.PI * 2); return a < 0 ? a + Math.PI : a - Math.PI; };

  class Sim {
    constructor(def, opt = {}) {
      this.def = def;
      this.seed = this.seed0 = opt.seed || 7; // seed runs on, seed0 stays for a report
      this.density = opt.density || 1;
      this.assist = !!opt.assist;
      this.ff = !!opt.ff; // friendly fire: the gun and the MG3 hit the allies in the same way as the Romans. Without it they never hit an ally
      const tune = def.tune || {}; this.nerve = tune.nerve || 1; this.aid = tune.aid || 1; this.sting = tune.sting || 1; // nerve: how fast the enemy loses heart, aid: how well the allies fight, sting: how much each hit on the tank counts
      this.hard = !!opt.hard; // a stronger enemy: faster, braver, and each hit on the tank counts more
      this.wave = 0; this.waveT = 0; this.from = opt.from || 0; this.keep = opt.keep || 1; // from, keep: a new try begins at this wave with this share of the allies
      this.t = 0; this.ev = []; this.over = null; this.tick = 0;
      this.stats = { down: 0, shell: 0, mg: 0, track: 0, other: 0, best: 0, fired: 0, mgFired: 0, own: 0, fled: 0 }; this.dmg = {};
      this.ctl = { thr: 0, steer: 0, mg: false };
      this.tank = {
        x: 0, z: 34, h: Math.PI, v: 0, w: 0, ty: Math.PI, tw: 0, ay: Math.PI, ar: 120, ae: -0.01, el: -0.01, track: null, auto: false, near: -1,
        hp: 100, breech: null, load: null, belt: SPEC.belt, belts: SPEC.mg - SPEC.belt, beltT: 0,
        he: SPEC.he, can: SPEC.can, smoke: SPEC.smoke, smokeT: 0, climb: new Array(SEATS.length).fill(-1), climbN: 0,
        recoil: 0, dist: 0, heat: 0, mgAcc: 0, rally: 0, rallyCd: 0, hitT: 0
      };
      this.shells = []; this.pots = []; this.pila = []; this.smokes = []; this.burns = []; this.crates = [];
      this.build();
    }

    rnd() { // mulberry32: the same seed gives the same battle
      let t = (this.seed += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    gauss() { return (this.rnd() + this.rnd() + this.rnd() - 1.5) * 1.15; }

    build() {
      const men = [], units = (this.units = []);
      for (const L of this.def.lines) {
        const ranks = L.kind === 'leg' || L.kind === 'ally' ? Math.max(3, Math.round(L.ranks * this.density)) : this.def.part ? Math.max(3, Math.round(L.ranks * Math.sqrt(this.density))) : L.ranks;
        for (let i = 0; i < L.n; i++) {
          const horse = !!MOUNT[KINDS.indexOf(L.kind)], ele = L.kind === 'ele', har = L.kind === 'har' || L.kind === 'hero', naf = L.kind === 'naf';
          const sx = L.sx || (har ? 4.2 : horse ? 3 : naf ? 3.4 : L.thin ? 2.3 : 1.35), sz = har ? 5.5 : horse ? 4 : ele ? 8 : naf ? 3.4 : L.thin ? 2.5 : 1.5;
          const w = L.wave || 0, x = (L.deep ? 0 : (i - (L.n - 1) / 2) * L.gap) + (L.off || 0), z0 = L.z + (L.deep ? (i - (L.n - 1) / 2) * L.gap : 0); // deep: the units stand one behind the other, for an attack from the side
          const u = {
            id: units.length, side: L.side, kind: L.kind, x, z: z0, h: L.face !== undefined ? L.face : L.side ? Math.PI : 0,
            wave: w, har, naf, twins: !!L.twins && i === ((L.n / 2) | 0), hunt: !!L.hunt || L.kind === 'hero', v: L.v || (L.kind === 'cam' ? 9.5 : har ? 12.8 : 11.5), ring: 44 + this.rnd() * 26, home: this.def.part && L.side && !L.free ? { x, z: z0, r: horse ? 150 : 100 } : null, flee: 0, state: w ? AWAY : HOLD, delay: L.delay || 0, t: 0, rt: this.rnd() * 1.5, str: L.str || 1, sp: L.sp || 2.7, phx: !!L.phx, bow: !!L.bow, bowT: this.rnd() * 3, horse, ele, guard: !!L.guard,
            relief: !!L.relief, msg: i === 0 ? L.msg : null, m: 100, men0: 0, alive: 0, tgt: null, onTank: false, mg: 0, test: 0, testCd: 0, spacing: 1,
            hw: 0, hd: (ranks * sz) / 2, cx: 0, cz: 0, cn: 0, thrown: false, list: [], side2: i % 2 ? 1 : -1, vx: 0, vz: 0
          };
          units.push(u);
          const put = (a, b, kind) => { men.push({ u, sx: a, sz: b, k: KINDS.indexOf(kind) }); u.men0++; };
          if (L.wedge && !horse) {
            const rows = Math.max(8, Math.round(L.ranks * Math.sqrt(this.density)));
            u.hd = (rows * sz) / 2;
            for (let r = 0; r < rows; r++) for (let f = -r; f <= r; f++) put(f * 1.2, u.hd - r * sz, L.side ? 'ally' : r === 0 ? 'std' : 'leg');
            u.hw = rows * 1.2;
          } else {
            for (let r = 0; r < ranks; r++) for (let f = 0; f < L.files; f++) {
              const aisle = L.files >= 20 && L.kind === 'leg' ? (f >= 10 ? 1.6 : -1.6) : 0; // two centuries side by side
              put((f - (L.files - 1) / 2) * sx + aisle, u.hd - r * sz, L.kind === 'leg' && r === 0 && f % 10 === 5 ? 'std' : L.kind);
            }
            u.hw = (L.files * sx) / 2;
          }
          u.alive = u.men0;
        }
      }
      men.sort((a, b) => a.k - b.k || a.u.wave - b.u.wave); this.waves = this.def.waves || [{}]; this.last = this.waves.length - 1;
      const n = (this.n = men.length), F = (k) => (this[k] = new Float32Array(n));
      ['x', 'y', 'z', 'h', 'vx', 'vy', 'vz', 'tilt', 'spin', 'ph', 'amp', 'pose', 'sx', 'sz', 'r', 'tm', 'hp'].forEach(F);
      this.st = new Uint8Array(n); this.kd = new Uint8Array(n); this.sd = new Uint8Array(n);
      this.un = new Int16Array(n); this.tg = new Int32Array(n).fill(-1); this.seat = new Int8Array(n).fill(-1);
      this.next = new Int32Array(n); this.head = new Int32Array(GN * GN);
      this.groups = KINDS.map(() => [0, 0]); this.upto = KINDS.map(() => new Array(this.last + 1).fill(-1)); this.block = null;
      men.forEach((m, i) => {
        const u = m.u; if (this.groups[m.k][1] === 0) this.groups[m.k][0] = i; this.groups[m.k][1] = i + 1;
        for (let w = u.wave; w <= this.last; w++) this.upto[m.k][w] = i + 1; if (u.wave) { this.st[i] = WAIT; this.y[i] = -60; }
        this.kd[i] = m.k; this.sd[i] = u.side; this.un[i] = u.id; u.list.push(i);
        this.sx[i] = m.sx; this.sz[i] = m.sz; this.r[i] = this.rnd(); this.ph[i] = this.rnd() * 6.28; this.h[i] = u.h;
        this.hp[i] = m.k === ELE ? 45 : 1;
        const s = Math.sin(u.h), c = Math.cos(u.h);
        this.x[i] = u.x + m.sx * c + m.sz * s + this.gauss() * 0.12; this.z[i] = u.z - m.sx * s + m.sz * c + this.gauss() * 0.12;
      });
      this.rome0 = units.filter((u) => !u.side).reduce((s, u) => s + u.men0, 0);
      this.ally0 = units.filter((u) => u.side).reduce((s, u) => s + u.men0, 0);
      this.arts = this.def.art.map((a) => ({ ...a, y: a.y || 0, cd: 6 + (a.at || 0) + this.rnd() * 8, alive: true, arm: 0, h: 0 }));
      const w = this.def.wall; this.walls = [];
      if (w) for (let i = 0; i < w.n; i++) this.walls.push({ x: w.x0 + (i + 0.5) * w.seg, z: w.z, alive: true, tower: i % w.tower === 0 && i > 0 });
      this.gaps = [];
      // the eagle: the bearer stands in the middle of the last line of foot
      const nail = this.def.nail === undefined ? this.last : this.def.nail, last = units.filter((u) => !u.side && !u.horse && !u.ele && !u.naf && u.wave <= nail).sort((a, b) => b.wave - a.wave || b.delay - a.delay || Math.abs(a.x) - Math.abs(b.x))[0], man = last && last.list.find((i) => this.kd[i] === STD);
      this.eagle = last ? { i: man === undefined ? last.list[0] : man, u: last, taken: false } : { i: -1, u: null, taken: true };
      const hero = units.find((u) => u.kind === 'hero'); this.hero = hero ? { u: hero, i: hero.list[0], out: false } : null; const two = units.find((u) => u.twins); this.twins = two ? two.list[0] : -1; // nobody can hit the Black Rider; the guard can be beaten
      this.bombT = 9;
      this.scatter(); for (const w of this.def.wall && this.def.wall.open || []) { this.walls[w].alive = false; this.gaps.push(this.walls[w]); }
      for (let w = 1; w <= this.from; w++) this.start(w, true); if (this.from) this.skip();
      this.regrid(); this.count();
    }

    scatter() { // trees, tents, wagons and rocks; the tank flattens them
      this.props = [];
      for (const [k, n, z, gap, off] of this.def.look.rows || []) for (let i = 0; i < n; i++) this.props.push({ k, x: (i - (n - 1) / 2) * gap + (off || 0), z, r: 0, s: 1, fall: 0, dir: 0, hit: false, solid: k !== 'tent' });
      const tn = this.def.town; if (tn) { // houses in streets: nobody walks through them, the tank and the high explosive open them
        this.block = new Uint8Array(GN * GN); let n = 0;
        for (let z = tn.z0; z <= tn.z1; z += tn.dz) for (let x = tn.x0; x <= tn.x1; x += tn.dx) { if (this.rnd() < (tn.gap || 0.16) || Math.abs(x) < (tn.main || 0)) continue; const b = [4.6, 4.2], p = { k: this.rnd() < 0.5 ? 'house' : 'house2', x: x + this.gauss() * 1.4, z: z + this.gauss() * 1.4, r: 0, s: 1, fall: 0, dir: 0, hit: false, b, i0: ++n }; if (n > 250) break; this.props.push(p); for (let a = p.x - b[0]; a <= p.x + b[0]; a += 1) for (let c = p.z - b[1]; c <= p.z + b[1]; c += 1) this.block[this.cell(a, c)] = n; }
      }
      const rv = this.def.river, cities = (this.def.look.rows || []).filter((q) => q[0] === 'cwall').map((q) => q[2]), wet = (z) => rv && z > rv.z0 - 4 && z < rv.z1 + 4;
      for (const [k, n] of this.def.look.props) for (let i = 0; i < n; i++) {
        let x, z, tries = 0, ok;
        do {
          if (k === 'wagon') { const a = (i / n - 0.5) * 2.2; x = Math.sin(a) * 120; z = 20 + Math.cos(a) * 70; ok = true; }
          else if (k === 'tent') { x = (this.rnd() - 0.5) * 300; z = this.def.id === 'silarus' ? 90 + this.rnd() * 60 : -190 - this.rnd() * 90; ok = true; }
          else {
            const a = this.rnd() * 6.283, d = 40 + Math.pow(this.rnd(), 0.6) * 285; x = Math.sin(a) * d; z = Math.cos(a) * d;
            const tree = !LOW.includes(k);
            ok = tree ? (Math.abs(x) > 150 || z > 85 || z < -228) && !(this.walls.length && Math.abs(z - this.def.wall.z) < 9) : Math.hypot(x, z - 34) > 9 && !(this.walls.length && Math.abs(z - this.def.wall.z) < 5);
          }
          if (k === 'tent2') { x = (this.rnd() - 0.5) * 300; z = 62 + this.rnd() * 110; ok = true; }
          if (wet(z) || cities.some((c) => z * Math.sign(c) > Math.abs(c) - 9) || (this.block && this.block[this.cell(x, z)])) ok = false;
        } while (!ok && ++tries < 30);
        if (ok) this.props.push({ k, x, z, r: k === 'wagon' ? Math.atan2(x, z - 20) + 1.57 + this.gauss() * 0.3 : this.rnd() * 6.283, s: 0.75 + this.rnd() * 0.6, fall: 0, dir: 0, hit: false });
      }
    }

    /* ---------- grid ---------- */
    cell(x, z) { return clamp(((x + HALF) / CELL) | 0, 0, GN - 1) + clamp(((z + HALF) / CELL) | 0, 0, GN - 1) * GN; }
    regrid() {
      const { head, next, st, x, z } = this; head.fill(-1);
      for (let i = 0; i < this.n; i++) {
        const s = st[i]; if (s === FLY || s === DOWN || s === CLIMB || s === GONE || s === WAIT) continue;
        const c = this.cell(x[i], z[i]); next[i] = head[c]; head[c] = i;
      }
    }
    near(px, pz, rad, fn) {
      const a = clamp(((px - rad + HALF) / CELL) | 0, 0, GN - 1), b = clamp(((px + rad + HALF) / CELL) | 0, 0, GN - 1);
      const c = clamp(((pz - rad + HALF) / CELL) | 0, 0, GN - 1), d = clamp(((pz + rad + HALF) / CELL) | 0, 0, GN - 1);
      for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) for (let m = this.head[i + j * GN]; m >= 0;) {
        const nx = this.next[m], dx = this.x[m] - px, dz = this.z[m] - pz, q = dx * dx + dz * dz;
        if (q < rad * rad) fn(m, Math.sqrt(q), dx, dz); m = nx;
      }
    }

    /* ---------- losses ---------- */
    kill(i, why, vx = 0, vy = 0, vz = 0) {
      const s = this.st[i]; if (s === FLY || s === DOWN || s === GONE || s === WAIT) return false;
      if (s === CLIMB) { this.tank.climb[this.seat[i]] = -1; this.tank.climbN--; this.seat[i] = -1; }
      const u = this.units[this.un[i]]; if ((this.hero && i === this.hero.i) || i === this.twins) return false;
      this.st[i] = vy > 0 ? FLY : DOWN; this.vx[i] = vx; this.vy[i] = vy; this.vz[i] = vz; this.tm[i] = 0;
      this.spin[i] = (this.r[i] > 0.5 ? 1 : -1) * (vy > 0 ? 3 + this.r[i] * 6 : 1);
      u.alive--;
      this.ev.push({ k: 'blood', x: this.x[i], y: this.y[i], z: this.z[i], vx, vz, why, fly: vy > 0, big: this.kd[i] === ELE ? 4 : u.horse ? 2 : 1 });
      if (u.state !== ROUT) {
        const k = u.horse ? 1.3 : u.ele ? 1.2 : u.side ? 0.9 : 1.28;
        u.m -= (100 / u.men0) * k * (why === 'track' ? 1.35 : why === 'shell' ? 1.15 : 1) * (u.side ? 1 : this.hard ? this.nerve * 0.85 : this.nerve) + (this.kd[i] === STD ? 1.2 : 0);
        if (u.m <= 0) this.rout(u);
      }
      if (this.eagle.i === i) this.takeEagle();
      if (u.side) { if (why === 'shell' || why === 'mg') { this.stats.own++; this.ev.push({ k: 'own', x: this.x[i], z: this.z[i] }); } } else {
        this.stats.down++; this.stats[why === 'shell' || why === 'mg' || why === 'track' ? why : 'other']++;
      }
      return true;
    }
    hurt(i, dmg, why, vx, vy, vz) {
      if (this.kd[i] !== ELE) return this.kill(i, why, vx, vy, vz);
      this.hp[i] -= dmg; return this.hp[i] <= 0 ? this.kill(i, why, vx) : (this.ev.push({ k: 'blood', x: this.x[i], y: 1.6, z: this.z[i], vx: vx || 0, vz: vz || 0, why, wound: 1, big: 1 }), false);
    }
    rout(u) {
      if (u.state === ROUT) return; u.state = ROUT; u.m = 0;
      for (const i of u.list) if (this.st[i] === FORM || this.st[i] === CHARGE || this.st[i] === PANIC) this.st[i] = FLEE;
      for (const o of this.units) if (o !== u && o.side === u.side && o.state !== ROUT && o.state !== AWAY && Math.hypot(o.x - u.x, o.z - u.z) < 60) o.m -= u.side ? 2 : 6;
      if (this.hero && u === this.hero.u && !this.hero.out) { this.hero.out = true; this.tank.smoke = Math.min(SPEC.smoke, this.tank.smoke + 1); for (const o of this.units) if (!o.side && o.state !== ROUT && o.state !== AWAY) o.m = Math.max(1, o.m - 12); this.ev.push({ k: 'hero', out: 1, x: u.x, z: u.z }); }
      this.ev.push({ k: 'rout', side: u.side, x: u.x, z: u.z });
      if (this.eagle.u === u) this.takeEagle();
    }
    takeEagle() { // the iron from the sky: Rome loses heart and the tank mends itself
      const g = this.eagle; if (g.taken || this.over) return; g.taken = true; const k = this.tank; k.hp = Math.min(100, k.hp + 35); k.smoke = Math.min(SPEC.smoke, k.smoke + 1);
      for (const u of this.units) if (u.state === AWAY) continue; else if (!u.side && u.state !== ROUT) u.m = Math.max(1, u.m - 9); else if (u.side && u.state !== ROUT) u.m = Math.min(100, u.m + 15);
      this.ev.push({ k: 'eagle', x: this.x[g.i], z: this.z[g.i] });
    }

    /* ---------- orders of the crew ---------- */
    startLoad(type) {
      const k = this.tank; if (k.breech || k.load || !k[type]) return false;
      k.load = { type, t: 0, ram: 0 }; this.ev.push({ k: 'rack' }); return true;
    }
    ram() { // the loader pushes the round home and the breech closes
      const l = this.tank.load; if (!l || l.ram || l.push) return false; if (l.t < 0.45) return (l.push = true); // an early push is kept until the round is at the breech
      l.ram = 0.35; this.ev.push({ k: 'ram' }); return true;
    }
    newBelt() {
      const k = this.tank; if (k.beltT || k.belts <= 0 || k.belt >= SPEC.belt) return false;
      k.beltT = 1.6; this.ev.push({ k: 'belt' }); return true;
    }
    fire() {
      const k = this.tank; if (this.over || !k.breech) { if (!this.over) this.ev.push({ k: 'dry' }); return false; }
      const type = k.breech; k.breech = null; k[type]--; k.recoil = 1; this.stats.fired++; this.lastType = type;
      const s = Math.sin(k.ty), c = Math.cos(k.ty), mx = k.x + s * 6.6, mz = k.z + c * 6.6;
      this.ev.push({ k: 'gun', type, x: mx, z: mz, s, c });
      const along = Math.cos(k.ty - k.h); k.v -= along * 0.9;
      this.near(mx, mz, 5, (i, d) => { if (!this.sd[i] || this.ff) this.hurt(i, 20, 'shell', s * 7, 4, c * 7); }); // muzzle blast
      if (type === 'he') {
        const R = clamp(k.ar, 12, 420); this.shells.push({ x: k.x + s * R, z: k.z + c * R, x0: mx, z0: mz, t: 0, T: Math.max(0.03, (R - 6) / 460) });
      } else this.canister(s, c);
      return true;
    }
    canister(s, c) {
      const k = this.tank, hit = [], bins = new Float32Array(17), R = SPEC.canRange, H = SPEC.canHalf;
      this.near(k.x + (s * R) / 2, k.z + (c * R) / 2, R / 2 + 4, (i) => { // over a thousand tungsten balls: a narrow cone that reaches far. Without friendly fire the allies lie down in time
        const dx = this.x[i] - k.x, dz = this.z[i] - k.z, d = Math.hypot(dx, dz), a = wrap(Math.atan2(dx, dz) - k.ty), w = H + 0.8 / Math.max(d, 4);
        if ((!this.sd[i] || this.ff) && d > 3 && d < R && Math.abs(a) < w) hit.push([d, i, a / w]);
      });
      hit.sort((a, b) => a[0] - b[0]); let n = 0;
      for (const [d, i, a] of hit) {
        const b = Math.round((a + 1) * 8), p = Math.exp(-bins[b] * 0.3) * (1 - (d / R) * 0.42); bins[b]++;
        if (this.rnd() < p && this.hurt(i, 22, 'shell', s * (5 + this.rnd() * 6), 1.5 + this.rnd() * 3, c * (5 + this.rnd() * 6)) && !this.sd[i]) n++;
      }
      this.breakThings(k.x + s * 14, k.z + c * 14, 6, false);
      this.stats.best = Math.max(this.stats.best, n); const m = hit.length ? hit[hit.length >> 1][0] : 60; this.ev.push({ k: 'score', n, x: k.x + s * m, z: k.z + c * m });
    }
    blast(x, z) {
      const R = SPEC.blast; let n = 0, all = 0;
      const u0 = new Set();
      this.near(x, z, R, (i, d, dx, dz) => {
        if (this.sd[i] && !this.ff) return; if (this.rnd() > (1 - (d - 3) / (R - 3)) * (1 / (1 + (all / 42) * (all / 42)))) return;
        const f = (10 - d) * (0.7 + this.rnd() * 0.6), q = 1 / (d + 0.4);
        if (this.hurt(i, 34, 'shell', dx * q * f, 4 + this.rnd() * 7, dz * q * f)) { all++; if (!this.sd[i]) n++; }
        u0.add(this.un[i]);
      });
      for (const id of u0) { const u = this.units[id]; if (u.state !== ROUT) { u.m -= 2; if (u.m <= 0) this.rout(u); } }
      this.breakThings(x, z, 7, true);
      this.stats.best = Math.max(this.stats.best, n);
      this.ev.push({ k: 'boom', x, z }); this.ev.push({ k: 'score', n, x, z });
    }
    breakThings(x, z, r, wall) {
      for (const p of this.props) if (!p.hit && !p.solid && (!p.b || wall) && Math.hypot(p.x - x, p.z - z) < r + (p.b ? p.b[0] * 0.7 : 0)) { p.hit = true; p.dir = Math.atan2(p.x - x, p.z - z); if (p.b) this.ruin(p); }
      for (const a of this.arts) if (a.alive && Math.hypot(a.x - x, a.z - z) < r) { a.alive = false; this.ev.push({ k: 'wreck', x: a.x, z: a.z, y: a.y }); }
      if (wall) for (const w of this.walls) if (w.alive && Math.abs(w.x - x) < r && Math.abs(w.z - z) < r) this.breach(w);
    }
    ruin(p) { // a house falls and the street is open
      const q = this.block, n = p.i0; for (let i = 0; i < q.length; i++) if (q[i] === n) q[i] = 0; this.ev.push({ k: 'house', x: p.x, z: p.z });
    }
    breach(w) {
      w.alive = false; this.gaps.push(w); this.ev.push({ k: 'wall', x: w.x, z: w.z, first: this.gaps.length === 1 });
      for (const a of this.arts) if (a.alive && a.y && Math.abs(a.x - w.x) < 6) { a.alive = false; }
    }
    smokeShot() {
      const k = this.tank; if (k.smoke <= 0 || k.smokeT > 6) return false;
      k.smoke--; k.smokeT = 9; this.smokes.push({ x: k.x, z: k.z, t: 9 }); this.ev.push({ k: 'smoke', x: k.x, z: k.z, h: k.ty });
      for (const i of k.climb.slice()) if (i >= 0) this.kill(i, 'other', this.gauss() * 6, 4, this.gauss() * 6);
      this.near(k.x, k.z, 26, (i) => { if (!this.sd[i] && this.kd[i] !== ELE && (this.st[i] === CHARGE || this.st[i] === FORM)) { this.st[i] = PANIC; this.tm[i] = 4 + this.rnd() * 4; } });
      return true;
    }
    rallyCall() {
      const k = this.tank; if (k.rallyCd > 0) return false; k.rallyCd = 38; k.rally = 11;
      for (const u of this.units) if (u.side && u.state !== ROUT) { u.m = Math.min(100, u.m + 22); if (u.state === HOLD) u.delay = 0; }
      this.ev.push({ k: 'rally' }); return true;
    }
    nearest() { // the Roman nearest to the tank that the gun can reach
      const k = this.tank; let b = null, bd = 1e9;
      for (const u of this.units) { if (u.side || u.state === ROUT || u.state === AWAY || u.alive < 1 || (u.state === HOLD && u.delay > this.t && Math.abs(u.z) > 250)) continue; const d = Math.hypot(u.x - k.x, u.z - k.z) - Math.max(u.hw, u.hd) * 0.6 + (u.guard && !this.gaps.length ? 60 : 0) - (this.un[k.near] === u.id ? 8 : 0); if (d < bd) { bd = d; b = u; } }
      let m = -1, md = 1e9; if (b) for (const i of b.list) { const s = this.st[i]; if (s !== FORM && s !== CHARGE && s !== PANIC) continue; const d = Math.hypot(this.x[i] - k.x, this.z[i] - k.z); if (d > 7.5 && d < md) { md = d; m = i; } }
      return m;
    }
    designate(x, z) { // hunter-killer: the commander marks a target and the turret turns to it
      let best = null, bd = 26; for (const u of this.units) if (!u.side && u.state !== ROUT && u.state !== AWAY && u.alive) { const d = Math.hypot(u.x - x, u.z - z) - u.hw * 0.6; if (d < bd) { bd = d; best = u; } }
      this.tank.track = best ? { u: best } : { x, z }; this.ev.push({ k: 'mark', x, z }); return !!best;
    }
    lase(yaw, far, from = 10) { // laser rangefinder: distance to the first Roman on this bearing
      const k = this.tank, s = Math.sin(yaw), c = Math.cos(yaw); let last = -1;
      for (let d = Math.max(8, from); d < far; d += 1) {
        const q = this.cell(k.x + s * d, k.z + c * d); if (q === last) continue; last = q; if (this.block && this.block[q]) return d;
        for (let m = this.head[q]; m >= 0; m = this.next[m]) if (!this.sd[m]) return Math.hypot(this.x[m] - k.x, this.z[m] - k.z) + 2;
      }
      return -1;
    }

    wallAt(yaw, pitch, h) { // distance to a standing piece of Caesar's wall under the crosshair
      const w = this.def.wall, k = this.tank; if (!w) return -1; const d = (w.z - k.z) / Math.cos(yaw); if (!(d > 8 && d < 420)) return -1;
      const q = this.walls[((k.x + Math.sin(yaw) * d - w.x0) / w.seg) | 0], y = h + d * Math.tan(pitch); return q && q.alive && y > -0.5 && y < (q.tower ? 9 : 3.9) ? d : -1;
    }

    /* ---------- one step ---------- */
    step(dt) {
      this.t += dt; this.tick++;
      this.stepTank(dt);
      if (!this.idle) { for (const u of this.units) this.stepUnit(u, dt); this.stepArt(dt); }
      this.regrid(); this.stepMen(dt); this.stepShots(dt);
      for (const p of this.props) if (p.hit && p.fall < 1) p.fall = Math.min(1, p.fall + dt * (0.6 + p.fall * 3));
      if (this.tick % 12 === 0) this.count();
    }

    count() {
      let lost = 0, all = 0, al = 0, al0 = 0, left = 0, cur = 0;
      for (const u of this.units) if (u.side) { if (u.state === AWAY) continue; al0 += u.men0; if (u.state !== ROUT) al += u.alive; } else {
        const q = u.men0 * (u.state === ROUT || u.alive <= 0 ? 1 : 1 - Math.max(0, u.m) / 100); all += u.men0; lost += q; if (u.wave <= this.wave) left += u.men0 - q; if (u.wave === this.wave) cur += u.men0;
      }
      this.rome = clamp(1 - lost / (all * this.def.win), 0, 1); this.allies = al / al0;
      if (this.over || this.idle) return;
      if (this.wave < this.last) { // the next wave comes when this one is nearly beaten, or when its time is over
        const n = this.waves[this.wave + 1], t = this.t - this.waveT; this.rome = Math.max(0.02, this.rome); if ((left < cur * (n.at || 0.3) && t > (n.min || 12)) || t > (n.max || 120) || (n.rescue && this.allies < n.rescue && t > 8)) this.start(this.wave + 1);
      }
      if (this.rome <= 0) { this.over = 'win'; this.overT = this.t; for (const u of this.units) if (!u.side) this.rout(u); this.ev.push({ k: 'win' }); }
      else if (this.tank.hp <= 0) { this.over = 'tank'; this.overT = this.t; this.ev.push({ k: 'lose' }); }
      else if (this.allies < 0.12) { this.over = 'ally'; this.overT = this.t; this.ev.push({ k: 'lose' }); }
    }
    start(w, quiet) { // the units of the next wave come to the field, and a crate with rounds for the tank
      this.wave = w; this.waveT = this.t; const d = this.waves[w]; this.kept = this.allies;
      for (const u of this.units) if (u.state === AWAY && u.wave === w) { u.state = HOLD; u.delay += this.t; for (const i of u.list) { this.st[i] = FORM; this.y[i] = 0; } if (!quiet && !u.side) this.ev.push({ k: 'spawn', x: u.x, z: u.z }); if (u.kind === 'hero' && !quiet) this.ev.push({ k: 'hero', x: u.x, z: u.z }); }
      for (const i of d.breach || []) if (this.walls[i].alive) this.breach(this.walls[i]);
      if (quiet) return; if (d.crate) this.crates.push({ x: d.crate[0], z: d.crate[1], taken: false }); this.ev.push({ k: 'wave', n: w, t: d.msg });
    }
    skip() { // a new try from a later wave: the earlier waves are beaten, and the allies have the losses that they had then
      for (const u of this.units) if (u.wave < this.from || u.side) for (const i of u.list) if (this.st[i] === FORM && (!u.side || this.rnd() > this.keep)) { this.st[i] = GONE; this.y[i] = -60; u.alive--; }
      for (const u of this.units) if (!u.side && u.wave < this.from) { u.state = ROUT; u.m = 0; }
      if (this.eagle.u && this.eagle.u.wave < this.from) this.eagle.taken = true; if (this.hero && this.hero.u.wave < this.from) this.hero.out = true;
    }

    stepTank(dt) {
      const k = this.tank, c = this.ctl, dead = this.over === 'tank', mud = this.def.mud || 1;
      let thr = dead ? 0 : c.thr, steer = dead ? 0 : c.steer, cap = SPEC.vmax * mud;
      if (this.def.slow) for (const s of this.def.slow) if (k.z > s.z0 && k.z < s.z1) cap = Math.min(cap, s.cap);
      if (k.hp < 35) cap *= 0.75;
      const want = thr >= 0 ? thr * cap : thr * Math.min(cap, SPEC.vrev);
      const acc = (Math.abs(want) < Math.abs(k.v) || want * k.v < 0 ? 11 : 5.2) * mud;
      k.v += clamp(want - k.v, -acc * dt, acc * dt);
      const wm = steer * (0.95 - Math.min(0.4, Math.abs(k.v) * 0.026)) * (k.v < -0.5 ? -1 : 1);
      k.w += clamp(wm - k.w, -3 * dt, 3 * dt);
      k.h = wrap(k.h + k.w * dt);
      const s = Math.sin(k.h), q = Math.cos(k.h);
      k.x += s * k.v * dt; k.z += q * k.v * dt; k.dist += k.v * dt;
      const R = Math.hypot(k.x, k.z); if (R > 285) { k.x *= 285 / R; k.z *= 285 / R; k.v *= 0.9; }
      const D = this.def; if (D.zmax !== undefined && k.z > D.zmax) { k.z = D.zmax; k.v *= 0.9; } if (D.zmin !== undefined && k.z < D.zmin) { k.z = D.zmin; k.v *= 0.9; }
      for (const q of this.crates) if (!q.taken && Math.hypot(q.x - k.x, q.z - k.z) < 8) { // rounds, belts, smoke and a quick repair
        q.taken = true; const C = SPEC.crate; k.he = Math.min(SPEC.he, k.he + C.he); k.can = Math.min(SPEC.can, k.can + C.can); k.belts = Math.min(SPEC.mg, k.belts + C.mg); k.smoke = Math.min(SPEC.smoke, k.smoke + C.smoke); k.hp = Math.min(100, k.hp + C.hp); this.ev.push({ k: 'crate', x: q.x, z: q.z });
      }
      for (const w of this.walls) if (w.alive) { // a palisade falls to a fast tank, a tower needs more speed
        const dx = Math.abs(w.x - k.x), dz = k.z - w.z; if (dx > 5 + 1.6 || Math.abs(dz) > 4.6) continue;
        const need = w.tower ? 9 : 4.5;
        if (Math.abs(k.v) > need) { this.breach(w); k.v *= 0.5; this.damage(w.tower ? 4 : 1.5, 'wall'); }
        else { k.z = w.z + Math.sign(dz || 1) * 4.6; k.v *= 0.5; }
      }
      if (this.block) for (const p of this.props) if (p.b && !p.hit && Math.abs(p.x - k.x) < p.b[0] + 2.2 && Math.abs(p.z - k.z) < p.b[1] + 2.2) { p.hit = true; p.dir = k.h; this.ruin(p); k.v *= 0.5; this.damage(0.8, 'wall'); }
      for (const p of this.props) if (!p.hit && !p.solid && !p.b && p.k !== 'rock' && p.k !== 'drift' && Math.abs(p.x - k.x) < 5 && Math.abs(p.z - k.z) < 5 && Math.hypot(p.x - k.x, p.z - k.z) < 3.2) {
        p.hit = true; p.dir = k.v < 0 ? k.h + Math.PI : k.h; if (p.k !== 'scrub' && p.k !== 'heather') { this.ev.push({ k: 'crash', x: p.x, z: p.z }); k.v *= 0.92; }
      }
      for (const a of this.arts) if (a.alive && !a.y && Math.hypot(a.x - k.x, a.z - k.z) < 4) { a.alive = false; this.ev.push({ k: 'wreck', x: a.x, z: a.z, y: 0 }); }
      // turret
      if (k.track) { const o = k.track.u && k.track.u.state !== ROUT && k.track.u.alive ? k.track.u : k.track.u ? null : k.track; if (o) { k.ay = Math.atan2(o.x - k.x, o.z - k.z); k.ar = Math.hypot(o.x - k.x, o.z - k.z); } else k.track = null; }
      if (k.auto && !k.track && !dead) { // nobody holds the sight: the turret follows the nearest enemy by itself
        if (this.tick % 9 === 0 || k.near < 0) k.near = this.nearest(); const m = k.near;
        if (m >= 0 && this.st[m] !== DOWN && this.st[m] !== GONE) { const dx = this.x[m] - k.x, dz = this.z[m] - k.z; k.ay = Math.atan2(dx, dz); k.ar = Math.hypot(dx, dz) + 1; } else k.near = -1;
      }
      const des = clamp(wrap(k.ay - k.ty) * 5, -SPEC.traverse, SPEC.traverse); k.tw += (des - k.tw) * Math.min(1, dt * 9); if (!dead) k.ty = wrap(k.ty + k.tw * dt);
      k.el += clamp(k.ae - k.el, -0.45 * dt, 0.45 * dt); // the gun follows the sight up and down
      k.recoil = Math.max(0, k.recoil - dt * 1.6); k.heat = Math.max(0, k.heat - dt * 14);
      k.smokeT = Math.max(0, k.smokeT - dt); k.rally = Math.max(0, k.rally - dt); k.rallyCd = Math.max(0, k.rallyCd - dt); k.hitT = Math.max(0, k.hitT - dt);
      this.smokes = this.smokes.filter((m) => (m.t -= dt) > 0);
      // breech
      if (k.load) {
        k.load.t += dt; if (k.load.push && k.load.t >= 0.45) { k.load.push = false; this.ram(); }
        if (k.load.ram) { k.load.ram -= dt; if (k.load.ram <= 0) { k.breech = k.load.type; k.load = null; this.ev.push({ k: 'loaded', type: k.breech }); } }
        else if (this.assist && k.load.auto && k.load.t > 5) k.load.ram = 0.01;
      } else if (this.assist && !k.breech && !dead) {
        this.idleLoad = (this.idleLoad || 0) + dt; const ty = k[this.lastType || 'he'] ? this.lastType || 'he' : k.he ? 'he' : 'can';
        if (this.idleLoad > 1.2 && this.startLoad(ty)) { k.load.auto = true; this.idleLoad = 0; }
      }
      if (this.assist && k.belt <= 0 && !k.beltT) this.newBelt();
      if (k.beltT) { k.beltT -= dt; if (k.beltT <= 0) { k.beltT = 0; const n = Math.min(SPEC.belt - k.belt, k.belts); k.belt += n; k.belts -= n; this.ev.push({ k: 'beltOk' }); } }
      // coaxial machine gun: 1200 rounds per minute
      if (c.mg && !dead && !k.beltT && k.belt > 0 && !k.hot) {
        k.mgAcc += dt * 20;
        while (k.mgAcc >= 1 && k.belt > 0) { k.mgAcc--; k.belt--; this.stats.mgFired++; k.heat += 1; this.bullet(); }
        if (k.heat > 170) { k.hot = 2.6; this.ev.push({ k: 'hot' }); }
        if (k.belt <= 0) this.ev.push({ k: 'beltEnd' });
      } else k.mgAcc = Math.min(k.mgAcc, 1);
      if (k.hot) { k.hot -= dt; if (k.hot <= 0) { k.hot = 0; k.heat = 0; } }
      // Romans on the tank
      const v = Math.abs(k.v), tr = Math.abs(k.tw);
      for (let j = 0; j < SEATS.length; j++) {
        const i = k.climb[j]; if (i < 0) continue;
        const p = (v > 5.5 ? v * 0.045 : 0) + (tr > 0.45 ? (SEATS[j][3] ? 1.1 : 0.55) : 0) + Math.abs(k.w) * 0.25;
        if (this.rnd() < p * dt) { this.kill(i, 'other', this.gauss() * 5, 3, this.gauss() * 5); this.ev.push({ k: 'shake' }); }
      }
      if (k.climbN) this.damage(k.climbN * 0.11 * dt, 'climb');
    }
    damage(d, why) {
      const k = this.tank; if (this.over) return; if (why === 'fire' || why === 'arrow' || why === 'burn') d *= this.sting; if (this.hard && why !== 'wall' && why !== 'ram') d *= 1.6; k.hp = Math.max(0, k.hp - d); this.dmg[why] = (this.dmg[why] || 0) + d; if (why !== 'climb' && why !== 'burn' && why !== 'arrow') { k.hitT = 0.5; this.ev.push({ k: 'hit', d, why }); }
      if (k.hp <= 0) this.count();
    }

    bullet() {
      const k = this.tank, R = clamp(k.ar, 8, 420), yaw = k.ty + this.gauss() * 0.0048, r = R * (1 + this.gauss() * 0.05);
      const s = Math.sin(yaw), c = Math.cos(yaw); let last = -1, end = r, stop = false;
      for (let d = Math.max(4, r * 0.24); d < r + 5 && !stop; d += 1) {
        const px = k.x + s * d, pz = k.z + c * d, q = this.cell(px, pz); if (q === last) continue; last = q; if (this.block && this.block[q]) { end = d; break; }
        for (let m = this.head[q]; m >= 0;) {
          const nx = this.next[m];
          if (!this.sd[m] || this.ff) {
            const dx = this.x[m] - k.x, dz = this.z[m] - k.z, off = Math.abs(dx * c - dz * s);
            if (off < (this.kd[m] === ELE ? 1.3 : MOUNT[this.kd[m]] ? 0.6 : 0.27)) {
              const u = this.units[this.un[m]]; u.mg += 1; end = d;
              if (this.rnd() < (u.test > 0 ? 0.3 : 0.46)) this.hurt(m, 1, 'mg', s * 7, 0, c * 7);
              if (this.rnd() > 0.3) { stop = true; break; }
            }
          }
          m = nx;
        }
        if (!stop && this.walls.length && Math.abs(pz - this.def.wall.z) < 1.2) { const w = this.walls[((px - this.def.wall.x0) / this.def.wall.seg) | 0]; if (w && w.alive && 2.3 * (1 - d / r) < 1.6) { stop = true; end = d; } }
      }
      this.ev.push({ k: 'mg', s, c, d: end, n: this.stats.mgFired });
    }

    /* ---------- units ---------- */
    pick(u) {
      let best = null, bd = 1e9, tank = false;
      for (const o of this.units) if (o.side !== u.side && o.state !== ROUT && o.state !== AWAY && o.alive > 0) {
        if (u.side && o.state === HOLD && o.delay > this.t && Math.abs(o.z) > 250) continue;
        const d = Math.hypot(o.x - u.x, o.z - u.z) * (o === u.tgt ? 0.8 : 1) + (o.horse ? 30 : 0); if (d < bd) { bd = d; best = o; }
      }
      if (!u.side && !this.over) {
        const k = this.tank, busy = this.units.filter((o) => o !== u && o.onTank && o.state !== ROUT).length;
        const d = Math.hypot(k.x - u.x, k.z - u.z) * (u.horse || u.ele ? 0.6 : 0.95) + busy * 24;
        if (d < bd || u.hunt) { tank = true; best = null; }
      }
      u.tgt = best; u.onTank = tank;
    }
    reslot(u) { // the men who are left close the ranks
      const a = u.list.filter((i) => this.st[i] === FORM || this.st[i] === CHARGE || this.st[i] === PANIC); if (!a.length) return;
      const files = Math.max(4, Math.min(u.horse ? 6 : u.ele ? 2 : 20, Math.ceil(Math.sqrt(a.length * 1.9)))), dx = u.horse ? 3 : u.ele ? 9 : 1.35, dz = u.horse ? 4 : 1.5, ranks = Math.ceil(a.length / files);
      const s = Math.sin(u.h), c = Math.cos(u.h);
      a.sort((p, q) => (this.x[q] * s + this.z[q] * c) - (this.x[p] * s + this.z[p] * c));
      u.hd = (ranks * dz) / 2; u.hw = (files * dx) / 2;
      for (let r = 0; r < ranks; r++) {
        const row = a.slice(r * files, (r + 1) * files).sort((p, q) => (this.x[p] * c - this.z[p] * s) - (this.x[q] * c - this.z[q] * s));
        row.forEach((i, f) => { this.sx[i] = (f - (row.length - 1) / 2) * dx; this.sz[i] = u.hd - r * dz; this.st[i] = FORM; });
      }
    }
    route(x, z, gx, gz) { // around Caesar's wall: through the nearest gap
      const w = this.def.wall; if (!w) return [gx, gz, 1];
      const a = Math.sign(z - w.z) || 1; if ((gz - w.z) * a > 0) return [gx, gz, 1];
      let g = null, bd = 1e9; for (const p of this.gaps) { const d = Math.abs(p.x - x) + Math.abs(p.x - gx) * 0.4; if (d < bd) { bd = d; g = p; } }
      if (!g) return [x, w.z + a * 16, 0];
      return Math.abs(x - g.x) < 4 ? [g.x, w.z - a * 7, 1] : [g.x, w.z + a * 3.5, 1];
    }
    volley(u, gx, gz) {
      if (u.thrown || u.horse || u.ele) return; u.thrown = true; let n = 0;
      for (const i of u.list) if (this.st[i] === FORM && this.rnd() < 0.42 && n++ < 70)
        this.pila.push({ x0: this.x[i], z0: this.z[i], x: gx + this.gauss() * 5, z: gz + this.gauss() * 5, t: -this.rnd() * 0.7, T: 1 + this.rnd() * 0.35, side: u.side });
      this.ev.push({ k: 'volley', x: u.x, z: u.z });
    }
    stepUnit(u, dt) {
      u.t += dt; u.mg = Math.max(0, u.mg - dt * 5); u.testCd -= dt;
      if (u.state === ROUT || u.state === AWAY || u.alive <= 0) { u.onTank = false; return; }
      const k = this.tank;
      if (u.state === HOLD) {
        const dT = Math.hypot(k.x - u.x, k.z - u.z), wake = !u.side && dT < 38 && !(u.guard && !this.gaps.length);
        if (u.guard) { // the garrison stands behind the wall until there is a gap
          if (this.gaps.length || dT < 0) { let g = 1e9; for (const p of this.gaps) g = Math.min(g, Math.hypot(p.x - u.x, p.z - u.z)); if (g < 70 || this.gaps.length > 2 || wake) { u.guard = false; u.delay = 0; } }
          else if (dT < 46 && u.t > 9) { u.t = 0; u.thrown = false; this.volley(u, k.x, k.z); }
          if (u.guard) return;
        }
        if (this.t < u.delay && !wake) return;
        u.state = MARCH; u.t = 0; if (u.msg) this.ev.push({ k: 'msg', id: u.msg });
      }
      if ((u.rt -= dt) <= 0) { u.rt = 1.6 + this.rnd(); this.pick(u); }
      let gx, gz; if (u.onTank) { gx = k.x; gz = k.z; } else if (u.tgt) { gx = u.tgt.x; gz = u.tgt.z; } else return;
      if (u.cn && (u.state === MELEE)) { u.x = u.cx / u.cn; u.z = u.cz / u.cn; }
      if (u.home && !this.over && Math.hypot(gx - u.home.x, gz - u.home.z) > u.home.r) { // the allies keep their line: nobody runs after the enemy to the end of the field
        const q = u.home, b = Math.hypot(q.x - u.x, q.z - u.z); if (u.state !== MARCH) { u.state = MARCH; u.t = 0; u.thrown = false; if (!u.horse) this.reslot(u); }
        if (b > (u.horse ? 14 : 5)) { const [hx, hz] = this.route(u.x, u.z, q.x, q.z); this.advance(u, dt, hx, hz, u.horse ? 7 : u.sp, 0.8); } else { const a = wrap(Math.atan2(gx - u.x, gz - u.z) - u.h); u.h = wrap(u.h + clamp(a, -0.5 * dt, 0.5 * dt)); u.vx = u.vz = 0; }
        u.m = Math.min(100, u.m + dt * 0.8); return;
      }
      const d = Math.hypot(gx - u.x, gz - u.z); if (u.har) return this.stepArcher(u, dt, gx, gz, d); if (u.naf) return this.stepNaf(u, dt, gx, gz, d);
      const [wx, wz, open] = this.route(u.x, u.z, gx, gz), through = this.def.wall && (gz - this.def.wall.z) * (u.z - this.def.wall.z) < 0;
      if (u.horse) return this.stepHorse(u, dt, open ? wx : gx, open ? wz : gz, d, through && !open);
      if (u.state === MARCH) {
        if (through && open && Math.hypot(wx - u.x, wz - u.z) < 34) { u.state = MELEE; u.t = 0; this.loose(u); return; }
        const reach = u.onTank ? 32 : u.hd + u.tgt.hd + (u.phx ? 5 : 12);
        if (!through && d < reach) { if (!u.phx) this.volley(u, gx, gz); if (u.t > 0.6 || d < 14) { u.state = MELEE; u.t = 0; if (!u.phx) this.loose(u); return; } }
        if (u.bow && !through && d < 82 && d > 24) { // archers stop and shoot
          const a = wrap(Math.atan2(gx - u.x, gz - u.z) - u.h); u.h = wrap(u.h + clamp(a, -0.5 * dt, 0.5 * dt)); u.vx = u.vz = 0;
          if ((u.bowT -= dt) <= 0) { u.bowT = 4.4 + this.rnd() * 1.6; u.thrown = false; this.volley(u, gx, gz); } return;
        }
        if (!u.side && !u.ele && u.mg > 13 && u.testCd < 0) { u.test = 8; u.testCd = 20; this.ev.push({ k: 'testudo', x: u.x, z: u.z }); }
        u.test -= dt; u.spacing += ((u.test > 0 ? 0.62 : 1) - u.spacing) * Math.min(1, dt * 1.5);
        this.advance(u, dt, wx, wz, u.sp * (u.test > 0 ? 0.42 : 1) * (u.ele ? 1.7 : 1) * (this.hard && !u.side ? 1.15 : 1) * (this.def.part && !u.side && d > 130 ? 1.75 : 1), u.sp > 3.3 ? 0.6 : 0.3);
        if (through && !open && Math.hypot(wx - u.x, wz - u.z) < 3) { u.vx = u.vz = 0; }
      } else if (u.state === MELEE) {
        u.test = 0; u.spacing = 1;
        if (u.phx) { this.advance(u, dt, gx, gz, d > 9 ? 1.1 : 0.25, 0.22); if (d > u.hd + 40) u.state = MARCH; return; }
        if (u.t > 7 && d > (u.onTank ? 58 : 48) && !through) {
          u.state = MARCH; u.t = 0; u.thrown = false; u.h = Math.atan2(gx - u.x, gz - u.z); this.reslot(u);
        }
      }
      if (u.state === MARCH && u.m < 100) u.m = Math.min(100, u.m + dt * 0.35);
    }
    loose(u) { for (const i of u.list) if (this.st[i] === FORM) this.st[i] = CHARGE; }
    wade(u) { const f = this.def.ford; return f && u.z > f.z0 && u.z < f.z1 ? f.k : 1; } // the river slows men and horses
    advance(u, dt, gx, gz, sp, turn) {
      const a = wrap(Math.atan2(gx - u.x, gz - u.z) - u.h); u.h = wrap(u.h + clamp(a, -turn * dt, turn * dt));
      let v = sp * Math.max(0.12, Math.cos(a)) * this.wade(u); if (Math.hypot(gx - u.x, gz - u.z) < 2) v = 0;
      u.vx = Math.sin(u.h) * v; u.vz = Math.cos(u.h) * v;
      for (const o of this.units) if (o !== u && o.side === u.side && o.state !== ROUT && o.state !== AWAY && o.alive && !o.horse) { // keep the units apart
        const dx = u.x - o.x, dz = u.z - o.z, d = Math.hypot(dx, dz), m = Math.min(u.hw + o.hw, 34) * 0.95; if (d < m && d > 0.1) { u.vx += (dx / d) * (1 - d / m) * 2; u.vz += (dz / d) * (1 - d / m) * 0.8; }
      }
      u.x = clamp(u.x + u.vx * dt, -300, 300); u.z = clamp(u.z + u.vz * dt, -300, 300);
    }
    stepHorse(u, dt, gx, gz, d, blocked) {
      if (blocked) { gx = u.x > 0 ? 200 : -200; gz = u.z; }
      if (u.state === PASS) { if (u.t > 4.2) { u.state = MARCH; u.t = 0; } }
      else if (d < 17) { // throw and ride past
        u.state = PASS; u.t = 0; u.side2 = -u.side2;
        if (u.onTank) { this.damage(0.25 + u.alive * 0.014, 'jav'); this.ev.push({ k: 'volley', x: u.x, z: u.z }); }
        else if (u.tgt) { let n = Math.min(u.tgt.alive, Math.ceil(u.alive * (u.side ? 0.3 : 0.34) * u.str)); for (const i of u.tgt.list) { if (n <= 0) break; if ((this.st[i] === FORM || this.st[i] === CHARGE) && this.rnd() < 0.3 && this.hurt(i, 8, 'cav')) n--; } }
      }
      if (u.state !== PASS) {
        const b = Math.atan2(gx - u.x, gz - u.z), off = d > 40 ? u.side2 * 0.22 : 0, a = wrap(b + off - u.h); u.h = wrap(u.h + clamp(a, -1 * dt, 1 * dt));
      }
      const v = u.v * (this.hard && !u.side ? 1.08 : 1) * this.wade(u); u.vx = Math.sin(u.h) * v; u.vz = Math.cos(u.h) * v; u.x += u.vx * dt; u.z += u.vz * dt;
      if (Math.hypot(u.x, u.z) > 300) { u.h = Math.atan2(-u.x, -u.z); u.state = MARCH; u.x = clamp(u.x, -300, 300); u.z = clamp(u.z, -300, 300); }
    }

    /* Horse archers ride around the target and shoot. When the tank comes close they turn away, shoot back, and come again. */
    stepArcher(u, dt, gx, gz, d) {
      const k = this.tank, dK = Math.hypot(k.x - u.x, k.z - u.z), wall = this.def.wall, off = () => Math.atan2(u.x - k.x, u.z - k.z) + u.side2 * 0.35; let want;
      if (u.kind === 'hero' && (u.test -= dt) < 0) { u.test = 1; for (const o of this.units) if (!o.side && o !== u && o.state !== ROUT && o.state !== AWAY && Math.hypot(o.x - u.x, o.z - u.z) < 90) o.m = Math.min(100, o.m + 1.6); } // the Black Rider gives courage to all who are near
      if (u.state === PASS) { want = off(); if (u.t > u.flee) { u.state = MARCH; u.t = 0; } }
      else if (dK < 27 && !this.over) { u.state = PASS; u.t = 0; u.flee = 2.2 + this.rnd() * 1.8; u.side2 = -u.side2; want = off(); }
      else { const b = Math.atan2(gx - u.x, gz - u.z); want = d > u.ring + 45 ? b + u.side2 * 0.3 : b + u.side2 * (Math.PI / 2 - clamp((d - u.ring) / 26, -1, 1) * 0.9); }
      if (Math.hypot(u.x, u.z) > 280) { want = Math.atan2(-u.x, -u.z); if (u.state === PASS) u.state = MARCH; }
      u.h = wrap(u.h + clamp(wrap(want - u.h), -1.7 * dt, 1.7 * dt)); const v = u.v * (this.hard ? 1.08 : 1) * this.wade(u); u.vx = Math.sin(u.h) * v; u.vz = Math.cos(u.h) * v;
      const z = u.z + u.vz * dt; if (wall && (u.z - wall.z) * (z - wall.z) <= 0) { const q = this.walls[((u.x - wall.x0) / wall.seg) | 0]; if (q && q.alive) { u.h = wrap(Math.PI - u.h); u.side2 = -u.side2; return; } }
      u.x = clamp(u.x + u.vx * dt, -300, 300); u.z = clamp(z, -300, 300);
      if ((u.bowT -= dt) <= 0 && d < 98) { u.bowT = 2.7 + this.rnd() * 1.3; this.arrows(u, gx, gz, d); }
    }
    arrows(u, gx, gz, d) {
      const k = this.tank, T1 = 0.5 + d / 62, on = u.onTank; let n = 0; if (on) { gx += Math.sin(k.h) * k.v * T1 * 0.6; gz += Math.cos(k.h) * k.v * T1 * 0.6; }
      const far = on && k.smokeT > 0 ? 14 : 4.4; for (const i of u.list) if (this.st[i] === FORM && n < 12 && this.rnd() < 0.55) { n++; this.pila.push({ x0: this.x[i], z0: this.z[i], x: gx + this.gauss() * far, z: gz + this.gauss() * far, t: -this.rnd() * 0.5, T: T1 * (0.9 + this.rnd() * 0.2), side: u.side, ar: 1 }); }
      if (n) this.ev.push({ k: 'arrows', x: u.x, z: u.z });
    }
    stepNaf(u, dt, gx, gz, d) { // men with fire pots run to about thirty metres and throw
      const k = this.tank; if (u.state !== MARCH) u.state = MARCH;
      if (d > 29) return this.advance(u, dt, gx, gz, u.sp * (this.hard ? 1.15 : 1), 1.2);
      const a = wrap(Math.atan2(gx - u.x, gz - u.z) - u.h); u.h = wrap(u.h + clamp(a, -1.4 * dt, 1.4 * dt)); u.vx = u.vz = 0;
      if ((u.bowT -= dt) > 0 || this.over) return; const l = u.list.filter((i) => this.st[i] === FORM); if (!l.length) return; u.bowT = 2.4 + this.rnd() * 1.8;
      const i = l[(this.rnd() * l.length) | 0], T1 = 0.9 + d / 40, far = u.onTank && k.smokeT > 0 ? 9 : 1.7, q = u.onTank ? k.v * T1 * 0.6 : 0; this.pots.push({ k: 'naft', x0: this.x[i], y0: 1.7, z0: this.z[i], x: gx + Math.sin(k.h) * q + this.gauss() * far, z: gz + Math.cos(k.h) * q + this.gauss() * far, t: 0, T: T1 }); this.ev.push({ k: 'throw', x: this.x[i], z: this.z[i] });
    }

    stepArt(dt) {
      const k = this.tank, foggy = k.smokeT > 0;
      if (this.def.bombs && !this.over && (this.bombT -= dt) <= 0) { // the mountain throws burning rocks at everybody
        this.bombT = this.def.bombs * (0.6 + this.rnd() * 0.8); const own = this.rnd() < 0.3, a = this.rnd() * 6.283, d = Math.sqrt(this.rnd()) * 150, T1 = 3.6;
        this.pots.push({ k: 'onager', rock: 1, x0: 140, y0: 0, z0: -330, x: own ? k.x + Math.sin(k.h) * k.v * T1 * 0.7 + this.gauss() * 8 : Math.sin(a) * d, z: own ? k.z + Math.cos(k.h) * k.v * T1 * 0.7 + this.gauss() * 8 : Math.cos(a) * d - 105, t: 0, T: T1 });
      }
      for (const a of this.arts) {
        if (!a.alive || (a.wave || 0) > this.wave) continue; a.arm = Math.max(0, a.arm - dt * 0.4); a.cd -= dt;
        const dx = k.x - a.x, dz = k.z - a.z, d = Math.hypot(dx, dz); a.h = Math.atan2(dx, dz);
        if (a.cd > 0 || this.over || d > (a.k !== 'scorp' ? 330 : 170) || d < 18) continue;
        a.arm = 1;
        const T1 = a.k === 'treb' ? 4 : a.k === 'onager' ? 3.1 : Math.max(0.3, d / 95), miss = foggy ? 16 : a.k === 'scorp' ? 2 : 4.2;
        a.cd = (a.k === 'treb' ? 17 : a.k === 'onager' ? 15 : 10) + this.rnd() * 6;
        this.pots.push({ k: a.k, x0: a.x, y0: a.y + 2, z0: a.z, x: k.x + Math.sin(k.h) * k.v * T1 * 0.75 + this.gauss() * miss, z: k.z + Math.cos(k.h) * k.v * T1 * 0.75 + this.gauss() * miss, t: 0, T: T1 });
        this.ev.push({ k: a.k === 'scorp' ? 'bolt' : 'onager', x: a.x, z: a.z });
      }
    }

    stepShots(dt) {
      const k = this.tank, fire = this.def.fires;
      if (fire && !this.over && !this.idle && (this.fireT = (this.fireT === undefined ? 5 : this.fireT) - dt) <= 0) { // dry grass burns: near the tank, or somewhere on the field
        this.fireT = fire * (0.7 + this.rnd() * 0.6); const own = this.rnd() < 0.45, a = this.rnd() * 6.283, d = own ? 14 + this.rnd() * 26 : 30 + this.rnd() * 130; this.burns.push({ x: (own ? k.x : 0) + Math.sin(a) * d, z: (own ? k.z : -20) + Math.cos(a) * d, r: 7 + this.rnd() * 3, t: 17, big: 1 });
      }
      for (const b of this.burns) { b.t -= dt; if (Math.hypot(b.x - k.x, b.z - k.z) < b.r && (b.big || Math.abs(k.v) < 3)) this.damage((b.big ? 1.7 : 1) * dt, 'burn'); if (b.big && this.tick % 20 === 0) this.near(b.x, b.z, b.r * 0.8, (i) => { if (this.rnd() < 0.05) this.hurt(i, 4, 'pot'); }); }
      if (this.burns.length) this.burns = this.burns.filter((b) => b.t > 0);
      for (const s of this.shells) if ((s.t += dt) >= s.T) this.blast(s.x, s.z);
      this.shells = this.shells.filter((s) => s.t < s.T);
      for (const p of this.pots) if ((p.t += dt) >= p.T) {
        const d = Math.hypot(p.x - k.x, p.z - k.z);
        if (p.k === 'naft') { if (d < 3.4) this.damage(2.8, 'fire'); else if (d < 6) this.damage(1, 'fire'); this.near(p.x, p.z, 2.4, (i) => { if (this.rnd() < 0.4) this.hurt(i, 10, 'pot', this.gauss() * 3, 2, this.gauss() * 3); }); this.burns.push({ x: p.x, z: p.z, r: 3.6, t: 5 }); this.ev.push({ k: 'pot', x: p.x, z: p.z, small: 1 }); }
        else if (p.k === 'treb') { if (d < 10) this.damage(d < 5 ? 5 : 2, 'fire'); this.near(p.x, p.z, 5, (i) => { if (this.rnd() < 0.5) this.hurt(i, 20, 'pot', this.gauss() * 6, 5, this.gauss() * 6); }); this.breakThings(p.x, p.z, 4, true); this.ev.push({ k: 'pot', x: p.x, z: p.z, big: 1 }); }
        else if (p.k === 'onager') { if (d < 7) this.damage(d < 4 ? 2.6 : 1, 'fire'); this.near(p.x, p.z, 3, (i) => { if (this.rnd() < 0.5) this.hurt(i, 10, 'pot', this.gauss() * 4, 3, this.gauss() * 4); }); this.ev.push({ k: 'pot', x: p.x, z: p.z }); }
        else { if (d < 3) this.damage(0.8, 'bolt'); this.ev.push({ k: 'thud', x: p.x, z: p.z }); }
      }
      this.pots = this.pots.filter((p) => p.t < p.T);
      for (const p of this.pila) if ((p.t += dt) >= p.T && !p.done) {
        p.done = true; if (Math.hypot(p.x - k.x, p.z - k.z) < 3.4) { if (!p.side) this.damage(p.ar ? 0.15 : 0.03, p.ar ? 'arrow' : 'climb'); p.gone = true; }
        else this.near(p.x, p.z, 0.9, (i) => { if (this.sd[i] !== p.side && this.rnd() < (p.ar ? 0.13 : 0.3)) this.hurt(i, 1, 'pila'); });
      }
      if (this.pila.length > 420) this.pila = this.pila.filter((p) => !p.done || p.t < p.T + 6).slice(-420);
    }

    /* ---------- men ---------- */
    stepMen(dt) {
      const { x, y, z, h, vx, vy, vz, st, sd, kd, un, units, tg, r, ph, amp, pose, tilt, tm } = this, k = this.tank;
      const ts = Math.sin(k.h), tc = Math.cos(k.h), tv = Math.abs(k.v), wall = this.def.wall, turn = this.tick % 16, blk = this.block, away = this.def.aside; // aside: a city stands behind the enemy, so the runners go left and right
      for (const u of units) { u.cx = u.cz = u.cn = 0; u.sh = Math.sin(u.h); u.ch = Math.cos(u.h); }
      for (let i = 0; i < this.n; i++) {
        let s = st[i]; if (s === GONE || s === WAIT) continue;
        if (s === DOWN) { if (tm[i] < 1) { tm[i] += dt * 2.2; tilt[i] = Math.min(1, tm[i] * tm[i]) * 1.5 * (this.spin[i] > 0 ? 1 : -1); y[i] = Math.max(0, y[i] - dt * 4); amp[i] = 0; } continue; }
        if (s === FLY) {
          vy[i] -= 15 * dt; x[i] += vx[i] * dt; z[i] += vz[i] * dt; y[i] += vy[i] * dt; tilt[i] += this.spin[i] * dt;
          if (y[i] <= 0 && vy[i] < 0) { y[i] = 0; st[i] = DOWN; const q = tilt[i]; tilt[i] = Math.sin(q) >= 0 ? 1.5 : -1.5; tm[i] = 1; amp[i] = 0; this.ev.push({ k: 'fall', x: x[i], z: z[i] }); }
          continue;
        }
        const u = units[un[i]];
        if (s === CLIMB) {
          const p = SEATS[this.seat[i]], a = p[3] ? k.ty : k.h, sa = Math.sin(a), ca = Math.cos(a);
          tm[i] = Math.min(1, tm[i] + dt * 1.3); const q = tm[i], px = p[0] * (2 - q), pz = p[2];
          x[i] = k.x + px * ca + pz * sa; z[i] = k.z - px * sa + pz * ca; y[i] = p[1] * q; h[i] = a + r[i] * 6; ph[i] += dt * 9; amp[i] = 0.5; continue;
        }
        const horse = MOUNT[kd[i]] === 1, big = kd[i] === ELE, side = sd[i];
        const dx = x[i] - k.x, dz = z[i] - k.z, dT = Math.hypot(dx, dz);
        let wx, wz, run = horse ? 14 : big ? 5 : 4.6 + r[i] * 1.9, face = null, sep = true;
        if (s === FORM) {
          const ox = this.sx[i] * u.spacing, oz = this.sz[i] * u.spacing, gx = u.x + ox * u.ch + oz * u.sh, gz = u.z - ox * u.sh + oz * u.ch;
          const ex = gx - x[i], ez = gz - z[i], e = Math.hypot(ex, ez), mv = u.state === MARCH || u.state === PASS || (u.phx && u.state === MELEE);
          wx = (mv ? u.vx : 0) + ex * 1.6; wz = (mv ? u.vz : 0) + ez * 1.6; if (!horse && !big) run = e > 5 ? 5.4 : 3.4;
          if (e < 2.5) face = u.h; sep = false; pose[i] += ((u.test > 0 ? 1 : 0) - pose[i]) * Math.min(1, dt * 4);
          if (u.naf && dT < 11) { st[i] = PANIC; tm[i] = 1.2 + r[i]; } else if (!side && !horse && dT < 9 && !u.guard && this.idle !== true) { st[i] = CHARGE; if (u.state === MARCH) { u.onTank = true; u.state = MELEE; u.t = 0; this.loose(u); } }
        } else if (s === FLEE || s === PANIC) {
          pose[i] = s === FLEE ? 2 : 0;
          let ax = dx, az = dz; if (side) { ax = x[i] * 0.4; az = 60; } else if (away && s === FLEE) { ax = (x[i] < 0 ? -1 : 1) * 60 + dx * 0.4; az = dz * 0.4; } else { ax = dx + x[i] * 0.3; az = dz - 50; }
          const q = Math.hypot(ax, az) || 1; wx = (ax / q) * 6 + (r[i] - 0.5) * 3; wz = (az / q) * 6; run = horse ? 12 : 5.2 + r[i] * 1.6;
          if (wall) { const g = this.route(x[i], z[i], x[i] + wx * 20, z[i] + wz * 20); if (!g[2]) { wx = x[i] > 0 ? 6 : -6; wz = 0; } }
          if (s === PANIC && (tm[i] -= dt) <= 0) st[i] = u.state === MELEE && !u.phx ? CHARGE : FORM;
          if (s === FLEE && x[i] * x[i] + z[i] * z[i] > 300 * 300) { st[i] = GONE; y[i] = -60; if (!side) this.stats.fled++; continue; }
        } else { // CHARGE: every man for himself
          pose[i] *= 0.9; let gx, gz;
          if (u.onTank || (!side && dT < 12 && !this.over)) { gx = k.x; gz = k.z; } else {
            if ((i & 15) === turn) { let b = 9, f = -1; this.near(x[i], z[i], big ? 7 : 5.5, (m, d) => { if (sd[m] !== side && d < b) { b = d; f = m; } }); tg[i] = f; }
            const m = tg[i];
            if (m >= 0 && (st[m] === FORM || st[m] === CHARGE || st[m] === PANIC)) { gx = x[m]; gz = z[m]; }
            else if (u.tgt) { gx = u.tgt.x + this.sx[i] * 0.7; gz = u.tgt.z + this.sz[i] * 0.4; } else { gx = u.x + this.sx[i]; gz = u.z + this.sz[i]; }
          }
          if (wall) { const g = this.route(x[i], z[i], gx, gz); gx = g[0]; gz = g[1]; }
          const ex = gx - x[i], ez = gz - z[i], e = Math.hypot(ex, ez) || 1; wx = (ex / e) * run; wz = (ez / e) * run;
          if (e < 1.2 && !u.onTank) { wx = wz = 0; face = Math.atan2(ex, ez); }
          if (!side && !big && tv > 5 && dT < 13 && r[i] > 0.45) { // some jump out of the way of the tracks
            const lz = dx * ts + dz * tc, lx = dx * tc - dz * ts; if (lz * Math.sign(k.v) > 0 && Math.abs(lx) < 3.2) { const q = lx < 0 ? -1 : 1; wx = tc * q * 6; wz = -ts * q * 6; }
          }
        }
        const w = Math.hypot(wx, wz); if (w > run) { wx *= run / w; wz *= run / w; }
        const g = Math.min(1, dt * (horse || big ? 3 : 7)); vx[i] += (wx - vx[i]) * g; vz[i] += (wz - vz[i]) * g;
        if (sep && !horse && ((i + this.tick) & 1)) { // elbow room, every second step
          const cx = clamp(((x[i] + HALF) / CELL) | 0, 1, GN - 2), cz = clamp(((z[i] + HALF) / CELL) | 0, 1, GN - 2), rad = big ? 2 : 0.85;
          let px = 0, pz = 0, seen = 0;
          for (let b = cz - 1; b <= cz + 1; b++) for (let a = cx - 1; a <= cx + 1; a++) for (let m = this.head[a + b * GN]; m >= 0 && seen < 26; m = this.next[m]) {
            if (m === i) continue; seen++; const ex = x[i] - x[m], ez = z[i] - z[m], q = ex * ex + ez * ez; if (q < rad * rad && q > 1e-5) { const e = Math.sqrt(q), f = (rad - e) / e; px += ex * f; pz += ez * f; }
          }
          const q = Math.hypot(px, pz); if (q > 0.7) { px *= 0.7 / q; pz *= 0.7 / q; } const e = Math.min(1, dt * 22); x[i] += px * e; z[i] += pz * e;
        }
        const ox = x[i], oz = z[i]; x[i] += vx[i] * dt; z[i] += vz[i] * dt;
        if (wall && (oz - wall.z) * (z[i] - wall.z) <= 0) { const q = this.walls[((x[i] - wall.x0) / wall.seg) | 0]; if (q && q.alive) { z[i] = oz + Math.sign(oz - wall.z || 1) * 0.05; vz[i] = 0; } }
        const v = Math.hypot(vx[i], vz[i]);
        if (face === null && v > 0.4) face = Math.atan2(vx[i], vz[i]);
        if (face !== null) h[i] += wrap(face - h[i]) * Math.min(1, dt * 7);
        ph[i] += v * dt * (horse ? 1.1 : big ? 0.9 : 2.3); amp[i] = Math.min(1, v * (horse ? 0.1 : big ? 0.3 : 0.24));
        u.cx += x[i]; u.cz += z[i]; u.cn++;
        // melee
        if (blk && blk[this.cell(x[i], z[i])] && !blk[this.cell(ox, oz)]) { // along the wall of a house
          if (!blk[this.cell(ox, z[i])]) { x[i] = ox; vz[i] = (r[i] > 0.5 ? 1 : -1) * run * 0.8; } else if (!blk[this.cell(x[i], oz)]) { z[i] = oz; vx[i] = (r[i] > 0.5 ? 1 : -1) * run * 0.8; } else { x[i] = ox; z[i] = oz; }
        }
        if ((s === CHARGE || (s === FORM && u.phx)) && (i & 7) === (turn & 7)) {
          const reach = big ? 2.6 : u.phx ? 4.4 : 1.35, f = big ? 16 : u.phx ? (this.sz[i] > u.hd - 5 ? 1.5 : 0) : 1; let m = -1, b = reach;
          if (f && (!u.onTank || dT > 6)) {
            const fx = Math.sin(h[i]), fz = Math.cos(h[i]);
            this.near(x[i], z[i], reach, (j, d, ex, ez) => { if (sd[j] !== side && d < b && (!u.phx || ex * fx + ez * fz > d * 0.5)) { b = d; m = j; } });
            if (m >= 0) { amp[i] = 0.7; const p = 0.0085 * f * u.str * (side ? this.aid : this.hard ? 1.2 : 1) * (side ? (k.rally > 0 ? 1.7 : 0.95) : units[un[m]].phx && Math.abs(wrap(Math.atan2(x[i] - x[m], z[i] - z[m]) - h[m])) < 1 ? 0.2 : 1) * dt * 8; if (this.rnd() < p) { this.hurt(m, big ? 6 : 3, 'melee', big ? vx[i] * 1.5 : 0, big ? 3 : 0, big ? vz[i] * 1.5 : 0); if (this.rnd() < 0.2) this.ev.push({ k: 'clash', x: x[i], z: z[i] }); } }
          }
        }
        // the tank
        if (dT < 7) {
          const ex = x[i] - k.x, ez = z[i] - k.z, lx = ex * tc - ez * ts, lz = ex * ts + ez * tc, hw = big ? 3 : horse ? 2.3 : 2.05, hl = big ? 5 : horse ? 4.5 : 4.05;
          if (Math.abs(lx) < hw && Math.abs(lz) < hl) {
            if (!side && tv > 1.6 && !(big && tv < 5)) {
              const f = Math.sign(k.v), q = lx < 0 ? -1 : 1, fast = tv > 7 && r[i] > 0.4;
              if (big) { this.hurt(i, 60, 'track'); k.v *= 0.35; this.damage(3, 'ram'); }
              else { this.kill(i, 'track', (ts * f * tv * 0.5 + tc * q * 3) * (fast ? 1 : 0), fast ? 2.5 + r[i] * 3 : 0, (tc * f * tv * 0.5 - ts * q * 3) * (fast ? 1 : 0)); k.v *= horse ? 0.95 : 0.9875; }
              this.ev.push({ k: 'crush', x: x[i], z: z[i] }); continue;
            }
            if (big && !side) this.damage(1.6 * dt, 'climb');
            const ox = hw - Math.abs(lx), oz2 = hl - Math.abs(lz); let nx = lx, nz = lz; if (ox < oz2) nx = (lx < 0 ? -1 : 1) * hw; else nz = (lz < 0 ? -1 : 1) * hl;
            x[i] = k.x + nx * tc + nz * ts; z[i] = k.z - nx * ts + nz * tc;
          }
          if (!side && s === CHARGE && !horse && !big && tv < 3.6 && !this.over && Math.abs(lx) < 2.9 && Math.abs(lz) < 4.9 && k.climbN < SEATS.length && this.rnd() < dt * 0.3) {
            const f = []; for (let j = 0; j < SEATS.length; j++) if (k.climb[j] < 0) f.push(j);
            const j = f[(this.rnd() * f.length) | 0]; k.climb[j] = i; k.climbN++; this.seat[i] = j; st[i] = CLIMB; tm[i] = 0; this.ev.push({ k: 'climb', n: k.climbN });
          }
        }
      }
    }
  }

  Object.assign(T, { Sim, SPEC, KINDS, HALF, wrap, clamp, ST: { FORM, CHARGE, FLEE, FLY, DOWN, CLIMB, GONE, PANIC, WAIT }, US: { HOLD, MARCH, MELEE, ROUT, PASS, AWAY }, MOUNT });
  if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
