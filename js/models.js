/* All shapes are built here from code: tank, soldiers, horses, elephants, trees, walls, engines, turret interior. */
(function (root) {
  'use strict';
  const T = root.TVR, THREE = root.THREE;
  const lin = {}; // colour cache, linear RGB
  const rgb = (h) => lin[h] || (lin[h] = new THREE.Color(h).toArray());
  const shade = (h, k) => rgb(h).map((v) => Math.min(1, v * k));

  /* Collects flat-shaded triangles. "part" tells the crowd shader what may move: [id, pivotY, pivotZ]. */
  class Geo {
    constructor(uv = 0) { this.p = []; this.n = []; this.c = []; this.q = []; this.u = []; this.uv = uv; }
    tri(a, b, c, col, part = [0, 0, 0]) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
      const k = Array.isArray(col) ? col : rgb(col), ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z), s = this.uv;
      for (const v of [a, b, c]) {
        this.p.push(v[0], v[1], v[2]); this.n.push(x, y, z); this.c.push(k[0], k[1], k[2]); this.q.push(part[0], part[1], part[2]);
        if (s) { if (ay >= ax && ay >= az) this.u.push(v[0] * s, v[2] * s); else if (ax >= az) this.u.push(v[2] * s, v[1] * s); else this.u.push(v[0] * s, v[1] * s); }
      }
      return this;
    }
    quad(a, b, c, d, col, part) { this.tri(a, b, c, col, part); return this.tri(a, c, d, col, part); }
    box(w, h, d, x, y, z, col, o = {}) { // centre at x,y,z; o.t = top size factor
      const t = o.t === undefined ? 1 : o.t, td = o.td === undefined ? t : o.td, v = [];
      for (const [sx, sy, sz] of [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]]) {
        let q = [(sx * w * (sy > 0 ? t : 1)) / 2, (sy * h) / 2, (sz * d * (sy > 0 ? td : 1)) / 2]; q = turn(q, o); v.push([q[0] + x, q[1] + y, q[2] + z]);
      }
      const p = o.part;
      this.quad(v[0], v[1], v[2], v[3], col, p); this.quad(v[5], v[4], v[7], v[6], col, p); this.quad(v[3], v[2], v[6], v[7], col, p);
      this.quad(v[1], v[5], v[6], v[2], col, p); this.quad(v[4], v[0], v[3], v[7], col, p); if (!o.open) this.quad(v[4], v[5], v[1], v[0], col, p); return this;
    }
    cyl(r0, r1, h, seg, x, y, z, col, o = {}) { // axis y, or z with o.rx = Math.PI / 2
      const a = [], b = [], add = (q) => { q = turn(q, o); return [q[0] + x, q[1] + y, q[2] + z]; };
      for (let i = 0; i < seg; i++) { const t = (i / seg) * Math.PI * 2; a.push(add([Math.sin(t) * r0, -h / 2, Math.cos(t) * r0])); b.push(add([Math.sin(t) * r1, h / 2, Math.cos(t) * r1])); }
      const ca = add([0, -h / 2, 0]), cb = add([0, h / 2, 0]), p = o.part;
      for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; if (r1 > 0) this.quad(a[i], a[j], b[j], b[i], col, p); else this.tri(a[i], a[j], cb, col, p); if (!o.open) { if (r0 > 0) this.tri(ca, a[j], a[i], o.cap || col, p); if (r1 > 0) this.tri(cb, b[i], b[j], o.cap || col, p); } }
      return this;
    }
    ball(rx, ry, rz, x, y, z, col, o = {}) { // low-poly blob
      const g = new THREE.IcosahedronGeometry(1, o.d || 0), a = g.attributes.position, k = o.jag || 0, v = [];
      const h = (i) => { const p = [a.getX(i), a.getY(i), a.getZ(i)], n = Math.sin(p[0] * 91.7 + p[1] * 47.3 + p[2] * 73.1 + (o.seed || 0)) * k; return turn([p[0] * rx * (1 + n), p[1] * ry * (1 + n), p[2] * rz * (1 + n)], o); };
      for (let i = 0; i < a.count; i++) { const q = h(i); v.push([q[0] + x, q[1] + y, q[2] + z]); }
      for (let i = 0; i < v.length; i += 3) { const m = (v[i][1] + v[i + 1][1] + v[i + 2][1]) / 3 - y; this.tri(v[i], v[i + 1], v[i + 2], o.flat ? col : shade(col, 0.82 + 0.3 * (m / ry)), o.part); } return this;
    }
    prism(pts, w, col, x = 0) { // side profile [z, y], extruded over the width
      const c = pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length], [0, 0]), L = (q, s) => [x + (s * w) / 2, q[1], q[0]];
      pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; this.quad(L(a, -1), L(a, 1), L(b, 1), L(b, -1), col); this.tri(L(c, 1), L(b, 1), L(a, 1), col); this.tri(L(c, -1), L(a, -1), L(b, -1), col); }); return this;
    }
    loft(lo, y0, hi, y1, col, cap = true) { // two top-view outlines [x, z] with the same count, counter-clockwise from above
      lo.forEach((a, i) => { const j = (i + 1) % lo.length, b = lo[j]; this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [hi[j][0], y1, hi[j][1]], [hi[i][0], y1, hi[i][1]], col); });
      if (cap) for (let i = 1; i < hi.length - 1; i++) this.tri([hi[0][0], y1, hi[0][1]], [hi[i][0], y1, hi[i][1]], [hi[i + 1][0], y1, hi[i + 1][1]], col); return this;
    }
    build() {
      const g = new THREE.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
      f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('part', this.q, 3); if (this.uv) f('uv', this.u, 2); return g;
    }
  }
  function turn(q, o) {
    let [x, y, z] = q, s, c, t;
    if (o.rx) { s = Math.sin(o.rx); c = Math.cos(o.rx); t = y * c - z * s; z = y * s + z * c; y = t; }
    if (o.ry) { s = Math.sin(o.ry); c = Math.cos(o.ry); t = x * c + z * s; z = -x * s + z * c; x = t; }
    if (o.rz) { s = Math.sin(o.rz); c = Math.cos(o.rz); t = x * c - y * s; y = x * s + y * c; x = t; }
    return [x, y, z];
  }

  /* ---------- people ---------- */
  function shield(g, kind, col, low) {
    const P = [3, 1.15, 0.36], boss = '#c9a24a', x = -0.2, y = 1.0, z = 0.38;
    if (kind === 'round') { const n = low ? 6 : 10, r = 0.42; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, b = ((i + 1) / n) * 6.283; g.tri([x, y + 0.12, z + 0.09], [x + Math.sin(b) * r, y + 0.12 + Math.cos(b) * r, z], [x + Math.sin(a) * r, y + 0.12 + Math.cos(a) * r, z], i % 2 ? col : low ? col : shade(col, 0.86), P); } }
    else if (kind === 'oval') { const n = low ? 6 : 10; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, b = ((i + 1) / n) * 6.283; g.tri([x, y, z + 0.09], [x + Math.sin(b) * 0.34, y + Math.cos(b) * 0.6, z], [x + Math.sin(a) * 0.34, y + Math.cos(a) * 0.6, z], i % 5 === 0 && !low ? shade(col, 1.25) : col, P); } }
    else { const w = 0.35, h = 0.53, e = 0.09; // curved scutum
      g.quad([x - w, y - h, z - e], [x, y - h, z + 0.05], [x, y + h, z + 0.05], [x - w, y + h, z - e], shade(col, 0.9), P);
      g.quad([x, y - h, z + 0.05], [x + w, y - h, z - e], [x + w, y + h, z - e], [x, y + h, z + 0.05], col, P);
      if (!low) { g.quad([x - 0.3, y + 0.02, z + 0.0], [x + 0.3, y + 0.02, z + 0.0], [x + 0.3, y + 0.06, z + 0.0], [x - 0.3, y + 0.06, z + 0.0], boss, P); }
    }
    if (!low) g.box(0.13, 0.16, 0.08, x, y, z + 0.1, boss, { part: P, t: 0.6 });
  }
  function man(gear, o = {}) {
    const g = new Geo(), low = o.low, skin = gear.skin || '#b07a55', bare = o.bare;
    const leg = (x, id) => { g.box(0.17, 0.82, 0.19, x, 0.42, 0, low ? skin : gear.trousers || skin, { part: [id, 0.86, 0], open: 1, t: 1.1 }); if (!low) g.box(0.18, 0.1, 0.3, x, 0.05, 0.05, '#3a2618', { part: [id, 0.86, 0], open: 1 }); };
    leg(-0.13, 1); leg(0.13, 2);
    g.box(0.5, 0.3, 0.32, 0, 0.9, 0, gear.tunic, { t: 0.85, open: 1 });
    g.box(0.46, 0.5, 0.28, 0, 1.26, 0, bare ? skin : gear.armor, { t: 1.12, open: 1 });
    if (!low) { g.box(0.66, 0.15, 0.3, 0, 1.47, 0, bare ? skin : shade(gear.armor, 1.25), { t: 0.8 }); g.box(0.48, 0.07, 0.3, 0, 1.05, 0, '#4a2c17'); }
    g.box(0.2, 0.22, 0.21, 0, 1.64, 0.01, skin, { open: 1 });
    if (gear.helm !== 'none') { g.box(0.27, 0.17, 0.3, 0, 1.76, -0.01, gear.helm, { t: 0.55, open: 1 }); if (!low) g.box(0.27, 0.05, 0.12, 0, 1.68, -0.17, gear.helm); } else if (gear.hair) { g.box(0.25, 0.13, 0.27, 0, 1.78, -0.03, gear.hair, { t: 0.7, open: 1 }); if (!low) { g.box(0.25, 0.26, 0.09, 0, 1.64, -0.13, gear.hair); g.box(0.16, 0.12, 0.06, 0, 1.55, 0.11, gear.hair, { t: 1.3 }); } }
    if (!low) { g.box(0.13, 0.46, 0.14, 0.36, 1.24, 0.08, skin, { rx: -0.5, open: 1 }); g.box(0.12, 0.4, 0.13, -0.34, 1.24, 0.1, skin, { rx: -0.8, open: 1 }); }
    if (gear.shield !== 'none') shield(g, gear.shield, gear.shieldC, low);
    const W = [4, 1.15, 0.24], wood = '#6d4a2a', iron = '#c4c4bf';
    if (o.std) { // standard with discs
      g.box(0.06, 2.9, 0.06, 0.4, 1.75, 0.24, wood, { part: W }); g.box(0.52, 0.42, 0.03, 0.4, 2.75, 0.24, gear.shieldC, { part: W });
      if (!low) { for (const y of [2.42, 2.2, 1.98]) g.cyl(0.14, 0.14, 0.05, 7, 0.4, y, 0.27, '#d8b04a', { rx: Math.PI / 2, part: W }); g.box(0.4, 0.1, 0.06, 0.4, 3.22, 0.24, '#e8c052', { part: W, t: 0.3 }); g.box(0.36, 0.3, 0.36, 0, 1.78, -0.03, '#8a6a3c', { t: 0.7 }); }
    } else if (gear.weapon === 'bow') { // bow and quiver
      const Q = [[-0.62, -0.1], [-0.36, 0.1], [0, 0.17], [0.36, 0.1], [0.62, -0.1]]; for (let i = 0; i < 4; i++) { const a = Q[i], b = Q[i + 1]; g.box(0.05, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.03, 0.06, 0.4, 1.25 + (a[0] + b[0]) / 2, 0.3 + (a[1] + b[1]) / 2, '#6a3f22', { rx: Math.atan2(b[1] - a[1], b[0] - a[0]), part: W, open: 1 }); }
      if (!low) { g.box(0.015, 1.24, 0.015, 0.4, 1.25, 0.2, '#e8dcc0', { part: W, open: 1 }); g.box(0.16, 0.6, 0.14, -0.12, 1.36, -0.24, '#7a3a22', { rz: 0.35 }); g.box(0.13, 0.14, 0.1, -0.24, 1.72, -0.24, '#e9dfc6', { rz: 0.35 }); }
    } else if (gear.weapon === 'falx') { // the two-handed Dacian blade, curved forward
      g.box(0.055, 1.1, 0.055, 0.36, 1.25, 0.26, wood, { part: W, open: 1 }); for (let i = 0; i < 3; i++) g.box(0.03, 0.42, 0.11 - i * 0.025, 0.36, 1.98 + i * 0.3, 0.3 + i * i * 0.075, '#d5d8d8', { rx: 0.12 + i * 0.32, part: W, open: 1 });
    } else if (gear.weapon !== 'none') {
      const w = gear.weapon || 'pilum', L = w === 'sarissa' ? 5.6 : w === 'sword' ? 0.75 : 2.1, up = w === 'sarissa' ? 1.6 : w === 'sword' ? 0.35 : 0.35;
      g.box(0.045, L, 0.045, 0.4, 1.15 + up, 0.24, w === 'sword' ? iron : wood, { part: W, open: 1 }); if (!low && w !== 'sword') g.box(0.05, 0.28, 0.05, 0.4, 1.15 + up + L / 2 + 0.1, 0.24, iron, { part: W, t: 0.1, open: 1 });
      if (!low && o.crest) g.box(0.05, 0.14, 0.34, 0, 1.9, -0.02, o.crest);
    }
    return g.build();
  }
  function rider(gear, low, side) {
    const g = new Geo(), coat = gear.horse || (side ? '#7a5a3c' : '#4d3626'), dark = gear.horse ? '#7a2b1e' : '#241812';
    const L = (x, z, id) => { g.box(0.16, 0.95, 0.18, x, 0.48, z, coat, { part: [id, 0.98, z], t: 1.3, open: 1 }); };
    L(-0.2, 0.62, 1); L(0.2, 0.62, 2); L(-0.2, -0.62, 2); L(0.2, -0.62, 1);
    g.box(0.52, 0.6, 1.62, 0, 1.2, 0, coat, { t: 0.86 }); g.box(0.26, 0.72, 0.36, 0, 1.68, 0.86, coat, { rx: 0.6, t: 0.7 }); g.box(0.2, 0.24, 0.52, 0, 1.98, 1.18, coat, { rx: 0.35, t: 0.9 });
    if (!low) { g.box(0.07, 0.6, 0.2, 0, 1.84, 0.68, dark, { rx: 0.6 }); g.box(0.12, 0.7, 0.14, 0, 1.12, -0.92, dark, { rx: 0.25 }); g.box(0.6, 0.1, 0.62, 0, 1.52, -0.05, gear.shieldC); }
    if (gear.horse && !low) { for (let i = 0; i < 4; i++) g.box(0.62, 0.13, 1.7, 0, 0.86 + i * 0.17, 0, shade(coat, 0.78 + (i % 2) * 0.3), { t: 0.97 }); g.box(0.24, 0.27, 0.3, 0, 2.0, 1.36, shade(coat, 1.2), { rx: 0.35 }); } // scale armour of a cataphract
    const skin = gear.skin || '#b07a55';
    g.box(0.44, 0.56, 0.28, 0, 1.86, -0.02, gear.armor, { t: 1.1 }); g.box(0.2, 0.22, 0.21, 0, 2.26, 0, skin); g.box(0.27, 0.17, 0.3, 0, 2.38, -0.01, gear.helm === 'none' ? '#7a3b1c' : gear.helm, { t: 0.55 });
    if (!low) { g.box(0.16, 0.55, 0.2, -0.32, 1.42, 0.1, skin); g.box(0.16, 0.55, 0.2, 0.32, 1.42, 0.1, skin); }
    const P = [3, 1.8, 0.1]; g.cyl(0.4, 0.4, 0.05, low ? 6 : 9, -0.36, 1.78, 0.08, gear.shieldC, { rz: Math.PI / 2, part: P });
    g.box(0.05, 2.2, 0.05, 0.4, 2.1, 0.25, '#6d4a2a', { part: [4, 1.8, 0.25] }); return g.build();
  }
  function elephant(gear, low) {
    const g = new Geo(), c = '#6b6762', d = '#57534f', cloth = gear.shieldC === '#e9e2cf' ? '#5a2a72' : gear.shieldC;
    const L = (x, z, id) => { g.cyl(0.36, 0.42, 1.7, low ? 5 : 7, x, 0.85, z, d, { part: [id, 1.7, z] }); };
    L(-0.6, 0.95, 1); L(0.6, 0.95, 2); L(-0.6, -0.95, 2); L(0.6, -0.95, 1);
    g.ball(1.15, 1.05, 1.75, 0, 2.25, 0, c, { d: low ? 0 : 1 }); g.ball(0.72, 0.8, 0.7, 0, 2.75, 1.8, c, { d: low ? 0 : 1 });
    g.box(0.34, 1.0, 0.36, 0, 1.95, 2.45, c, { rx: 0.15, t: 1.5, part: [4, 2.6, 2.3] }); g.box(0.24, 0.85, 0.26, 0, 1.1, 2.4, d, { rx: -0.15, t: 1.4, part: [4, 2.6, 2.3] });
    g.box(0.9, 0.95, 0.08, -0.95, 2.75, 1.55, d, { ry: 0.6 }); g.box(0.9, 0.95, 0.08, 0.95, 2.75, 1.55, d, { ry: -0.6 });
    if (!low) { g.box(0.1, 0.1, 0.95, -0.36, 2.1, 2.6, '#efe6cf', { rx: 0.35, t: 0.8 }); g.box(0.1, 0.1, 0.95, 0.36, 2.1, 2.6, '#efe6cf', { rx: 0.35, t: 0.8 }); g.box(2.36, 1.0, 1.5, 0, 2.5, -0.1, cloth, { t: 0.7 }); }
    g.box(1.3, 0.85, 1.3, 0, 3.6, -0.15, '#7b5733', { t: 1.12 }); g.box(1.36, 0.14, 1.36, 0, 3.85, -0.15, '#c39a3f');
    for (const x of [-0.3, 0.32]) { g.box(0.4, 0.6, 0.26, x, 4.2, -0.1, gear.armor); g.box(0.24, 0.28, 0.24, x, 4.62, -0.1, gear.helm); } return g.build();
  }

  /* ---------- Leopard 2A6 ---------- */
  function camo() {
    const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), A = [77, 92, 58], B = [92, 68, 50], K = [38, 40, 35];
    const f = (u, v, s) => Math.sin(u + s) * 0.9 + Math.sin(v * 2 + s * 1.7) * 0.6 + Math.sin(u * 2 - v + s * 2.3) * 0.7 + Math.sin(u + v * 3 + s * 0.6) * 0.45;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = (i / n) * 6.2832, v = (j / n) * 6.2832, a = f(u, v, 1), b = f(v, u, 4.2), q = a > 0.75 ? B : b > 0.95 ? K : A, d = 0.94 + Math.random() * 0.12, k = (j * n + i) * 4; for (let m = 0; m < 3; m++) im.data[k + m] = q[m] * d * 1.15; im.data[k + 3] = 255; }
    x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  function treads() {
    const c = document.createElement('canvas'); c.width = 32; c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#2a2826'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#6a645c'; x.fillRect(2, 4, 28, 10); x.fillStyle = '#8b8378'; x.fillRect(4, 6, 10, 4); x.fillRect(18, 6, 10, 4); x.fillStyle = '#171615'; x.fillRect(0, 20, 32, 5);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function tank(mat) {
    const W = '#ffffff', S = (k) => [k, k, k], root3 = new THREE.Group(), add = (p, g, m) => { const q = new THREE.Mesh(g.build(), m); q.frustumCulled = false; p.add(q); return q; };
    // hull
    const h = new Geo(0.16), hd = new Geo();
    h.prism([[3.85, 1.12], [2.05, 1.58], [-1.35, 1.62], [-3.8, 1.74], [-3.9, 1.1]], 3.5, W);
    h.prism([[3.78, 1.12], [3.2, 0.5], [-3.4, 0.5], [-3.8, 1.12]], 2.25, S(0.75));
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) h.box(0.16, 0.78, 1.12, s * 1.86, 0.98, 2.95 - i * 1.18, S(1.02 - i * 0.03)); // heavy front skirts
      for (let i = 0; i < 4; i++) h.box(0.07, 0.62, 0.98, s * 1.83, 1.05, -0.62 - i * 1.02, S(0.94 + (i % 2) * 0.08));
      h.box(0.6, 0.1, 0.9, s * 1.45, 1.42, 3.5, S(0.9), { rx: 0.25 }); // mudguards
      for (let i = 0; i < 7; i++) { hd.cyl(0.36, 0.36, 0.5, 12, s * 1.47, 0.42, 2.55 - i * 0.86, '#2b2d28', { rz: Math.PI / 2, cap: '#4c5340' }); hd.cyl(0.14, 0.14, 0.56, 8, s * 1.47, 0.42, 2.55 - i * 0.86, '#222', { rz: Math.PI / 2, cap: '#2b2d28' }); }
      hd.cyl(0.36, 0.36, 0.5, 10, s * 1.47, 0.78, -3.35, '#33362d', { rz: Math.PI / 2 }); hd.cyl(0.32, 0.32, 0.5, 10, s * 1.47, 0.74, 3.35, '#33362d', { rz: Math.PI / 2 });
      hd.box(0.26, 0.2, 0.14, s * 1.25, 1.42, 3.05, '#d9d4c2'); hd.box(0.2, 0.18, 0.08, s * 1.55, 1.3, -3.92, '#8b1d17');
      for (let i = 0; i < 5; i++) h.box(0.55, 0.12, 0.5, s * (0.55 + (i % 2) * 0.62), 1.4 + (i > 1 ? 0.1 : 0) + (i > 3 ? 0.08 : 0), 2.95 - Math.floor(i / 2) * 0.55, S(0.86 + ((i * 7) % 5) * 0.07), { rx: 0.25 }); // stowage and add-on blocks
      h.box(0.5, 0.2, 1.5, s * 1.4, 1.74, 0.6, S(0.92)); hd.box(0.08, 0.08, 2.2, s * 1.62, 1.76, -2.2, '#5a4a30');
    }
    hd.box(2.6, 0.02, 0.1, 0, 1.71, -1.5, '#1c1d1a'); hd.box(1.5, 0.4, 0.06, 0, 1.35, -3.9, '#1f201d'); hd.cyl(0.3, 0.3, 0.05, 8, 0.75, 1.63, 2.0, '#30342a');
    for (const x of [-0.92, 0.92]) { hd.cyl(0.74, 0.74, 0.06, 20, x, 1.73, -2.75, '#4a4f3e', { cap: '#101413' }); hd.cyl(0.15, 0.15, 0.1, 8, x, 1.75, -2.75, '#5d6450'); }
    const hull = add(root3, h, mat.camo); add(root3, hd, mat.plain);
    const fans = [-0.92, 0.92].map((x) => { const g = new Geo(); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.box(0.09, 0.02, 0.5, Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4, '#5f8a84', { rz: 0, ry: a }); } const m = add(root3, g, mat.plain); m.position.set(x, 1.79, -2.75); return m; });
    // tracks: a belt around the wheels, the texture runs with the distance
    const tr = [-1, 1].map((s) => {
      const path = [[3.1, 0.02], [3.55, 0.35], [3.72, 0.8], [3.4, 1.12], [-3.4, 1.16], [-3.76, 0.82], [-3.5, 0.3], [-3.0, 0.02]], p = [], n = [], uv = [], c = []; let L = 0;
      path.forEach((a, i) => { const b = path[(i + 1) % path.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]), x0 = s * 1.47 - 0.32, x1 = s * 1.47 + 0.32, u0 = L / 0.36, u1 = (L + d) / 0.36; L += d; const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d; for (const [x, q, u] of [[x0, a, u0], [x1, a, u0], [x1, b, u1], [x0, a, u0], [x1, b, u1], [x0, b, u1]]) { p.push(x, q[1], q[0]); n.push(0, ny, nx); uv.push(x === x0 ? 0 : 1, u); c.push(1, 1, 1); } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Mesh(g, mat.track[s < 0 ? 0 : 1]); m.frustumCulled = false; root3.add(m); return m;
    });
    // turret with the arrow-shaped front armour of the 2A6
    const turret = new THREE.Group(); turret.position.set(0, 1.62, 0.25); root3.add(turret); const t = new Geo(0.16), td = new Geo();
    const mid = [[0.42, 2.95], [1.62, 1.35], [1.62, -1.1], [1.42, -3.1], [-1.42, -3.1], [-1.62, -1.1], [-1.62, 1.35], [-0.42, 2.95]];
    const lo = [[0.42, 1.75], [1.3, 0.95], [1.45, -1.1], [1.3, -2.8], [-1.3, -2.8], [-1.45, -1.1], [-1.3, 0.95], [-0.42, 1.75]];
    const hi = [[0.42, 1.5], [1.36, 0.6], [1.45, -1.1], [1.34, -3.0], [-1.34, -3.0], [-1.45, -1.1], [-1.36, 0.6], [-0.42, 1.5]];
    t.loft(lo, 0.02, mid, 0.42, S(0.9), false); t.loft(mid, 0.42, hi, 0.88, W);
    t.box(0.8, 0.52, 1.1, 0, 0.42, 1.75, S(0.86), { t: 0.9 }); // mantlet
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) t.box(0.42, 0.1, 0.42, s * (0.42 + (i % 2) * 0.5), 0.93, 0.95 - (i >> 1) * 0.5 - (i % 2) * 0.3, S(0.9 + ((i * 3) % 4) * 0.07)); // blocks on the roof
      t.box(0.16, 0.4, 1.3, s * 1.6, 0.5, -1.95, S(0.93)); for (let i = 0; i < 8; i++) td.cyl(0.06, 0.06, 0.32, 6, s * 1.68, 0.36 + (i % 2) * 0.17, -0.2 - (i >> 1) * 0.2, '#2a2c26', { rx: 0.9, rz: -s * 0.6 }); // smoke tubes
      td.box(0.04, 0.4, 0.9, s * 1.36, 0.6, -3.3, '#3d4232'); td.cyl(0.018, 0.012, 2.6, 4, s * 1.15, 2.1, -2.75, '#1c1d1a');
    }
    td.box(2.6, 0.05, 0.7, 0, 0.42, -3.35, '#3d4232'); td.box(1.0, 0.36, 0.5, -0.5, 0.62, -3.3, '#6b6248'); td.box(0.8, 0.3, 0.5, 0.6, 0.6, -3.3, '#4c5a3c');
    t.box(0.62, 0.34, 0.8, -0.78, 1.02, 1.0, S(0.96)); td.box(0.4, 0.2, 0.03, -0.78, 1.04, 1.41, '#1d3f4d'); // gunner's sight
    td.cyl(0.46, 0.46, 0.2, 14, -0.72, 0.97, -0.35, '#4a5539', { cap: '#3a4230' }); t.cyl(0.4, 0.4, 0.12, 12, -0.72, 1.1, -0.35, S(0.8));
    t.cyl(0.2, 0.24, 0.55, 10, -0.2, 1.15, -0.95, S(0.95)); td.box(0.2, 0.2, 0.04, -0.2, 1.3, -0.72, '#1d3f4d'); // commander's periscope
    td.cyl(0.42, 0.42, 0.12, 14, 0.72, 0.93, -0.35, '#4a5539', { cap: '#2d3326' });
    td.box(0.09, 0.14, 0.9, 0.72, 1.28, 0.25, '#1e1f1c'); td.cyl(0.035, 0.035, 0.7, 6, 0.72, 1.28, 0.95, '#1e1f1c', { rx: Math.PI / 2 }); td.box(0.2, 0.2, 0.24, 0.9, 1.2, 0.3, '#4d5a38'); // MG3 on the loader's hatch
    add(turret, t, mat.camo); add(turret, td, mat.plain);
    const fl = new Geo(); fl.box(0.02, 0.13, 0.62, -1.15, 3.28, -3.08, '#1f6fc4'); fl.box(0.02, 0.13, 0.62, -1.15, 3.15, -3.08, '#111214'); fl.box(0.02, 0.13, 0.62, -1.15, 3.02, -3.08, '#f3f3ee'); add(turret, fl, mat.plain);
    const gun = new THREE.Group(); gun.position.set(0, 0.44, 2.2); turret.add(gun); const u = new Geo(0.16), ud = new Geo(), R = { rx: Math.PI / 2 };
    u.cyl(0.2, 0.17, 1.6, 12, 0, 0, 0.8, S(0.95), R); u.cyl(0.13, 0.13, 1.5, 12, 0, 0, 2.3, S(0.9), R); u.cyl(0.165, 0.165, 0.75, 12, 0, 0, 2.55, W, R); u.cyl(0.115, 0.105, 1.7, 12, 0, 0, 3.8, S(0.92), R); ud.cyl(0.12, 0.12, 0.12, 12, 0, 0, 4.62, '#33372c', { ...R, cap: '#0b0b0a' }); ud.box(0.08, 0.1, 0.12, 0, 0.14, 4.55, '#2a2c26'); ud.cyl(0.04, 0.04, 0.3, 6, 0.32, 0.02, 0.28, '#111', R);
    add(gun, u, mat.camo); add(gun, ud, mat.plain);
    return { root: root3, hull, turret, gun, fans, tracks: tr };
  }

  /* ---------- scenery ---------- */
  const PROPS = {
    rock: () => new Geo().ball(0.9, 0.55, 0.75, 0, 0.2, 0, '#8d7a66', { jag: 0.16 }).ball(0.4, 0.28, 0.4, 0.8, 0.1, 0.4, '#7c6a58', { jag: 0.2, seed: 3 }),
    scrub: () => { const g = new Geo(); for (let i = 0; i < 9; i++) { const a = i * 0.7; g.tri([Math.sin(a) * 0.12, 0, Math.cos(a) * 0.12], [Math.sin(a + 0.5) * 0.2, 0, Math.cos(a + 0.5) * 0.2], [Math.sin(a) * 0.62, 0.55 + (i % 3) * 0.14, Math.cos(a) * 0.62], i % 2 ? '#7d7a44' : '#94874f'); g.tri([Math.sin(a + 0.5) * 0.2, 0, Math.cos(a + 0.5) * 0.2], [Math.sin(a) * 0.12, 0, Math.cos(a) * 0.12], [Math.sin(a) * 0.62, 0.55 + (i % 3) * 0.14, Math.cos(a) * 0.62], '#6a6638'); } return g; },
    palm: () => { const g = new Geo(); g.cyl(0.3, 0.18, 7, 6, 0, 3.5, 0, '#7d5c3c'); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, s = Math.sin(a), c = Math.cos(a), k = i % 2 ? '#5f7a3a' : '#71893f'; const A = [0, 7, 0], B = [s * 1.9 + c * 0.35, 7.6, c * 1.9 - s * 0.35], C = [s * 1.9 - c * 0.35, 7.6, c * 1.9 + s * 0.35], D = [s * 3.6, 6.2, c * 3.6]; g.tri(A, B, C, k); g.tri(A, C, B, k); g.tri(B, D, C, k); g.tri(C, D, B, k); } return g; },
    cypress: () => new Geo().cyl(0.2, 0.18, 1, 5, 0, 0.5, 0, '#5a4330').cyl(0.95, 0.75, 3.4, 7, 0, 2.6, 0, '#3f5432').cyl(0.75, 0, 4.2, 7, 0, 6.4, 0, '#4a6039'),
    oak: () => new Geo().cyl(0.42, 0.26, 3, 6, 0, 1.5, 0, '#5b4632').ball(2.4, 1.8, 2.4, 0, 4.4, 0, '#5d7038', { d: 1, jag: 0.1 }).ball(1.7, 1.4, 1.7, 1.4, 3.7, 0.7, '#6b7d3f', { jag: 0.12 }).ball(1.6, 1.3, 1.6, -1.3, 3.9, -0.6, '#52642f', { jag: 0.12 }),
    pine: () => new Geo().cyl(0.34, 0.2, 6.4, 6, 0, 3.2, 0, '#6b4a34').ball(3.2, 1.0, 3.2, 0, 7, 0, '#46572f', { d: 1, jag: 0.08 }).ball(1.9, 0.8, 1.9, 0.8, 7.7, 0.4, '#54683a', { jag: 0.1 }),
    fir: () => new Geo().cyl(0.26, 0.2, 1.6, 5, 0, 0.8, 0, '#4a3a2b').cyl(2.1, 0.5, 2.6, 7, 0, 2.5, 0, '#2f4430').cyl(1.7, 0.35, 2.6, 7, 0, 4.4, 0, '#365036').cyl(1.2, 0, 3, 7, 0, 6.6, 0, '#3f5b3d'),
    firsnow: () => new Geo().cyl(0.26, 0.2, 1.6, 5, 0, 0.8, 0, '#4a3a2b').cyl(2.1, 0.5, 2.6, 7, 0, 2.5, 0, '#4d6660').cyl(1.75, 0.3, 1.5, 7, 0.06, 3.2, 0, '#e6edf0').cyl(1.6, 0.3, 2.2, 7, 0, 4.6, 0, '#557069').cyl(1.3, 0.2, 1.4, 7, 0.05, 5.3, 0, '#eef3f4').cyl(1.05, 0, 2.6, 7, 0, 6.9, 0, '#dfe8ec'),
    drift: () => new Geo().ball(2.6, 0.5, 1.6, 0, 0.05, 0, '#f1f5f6', { d: 1, jag: 0.08 }).ball(1.4, 0.4, 1.1, 1.9, 0.05, 0.5, '#e2eaee', { jag: 0.1 }),
    oakred: () => new Geo().cyl(0.42, 0.26, 3, 6, 0, 1.5, 0, '#54402f').ball(2.4, 1.8, 2.4, 0, 4.4, 0, '#b0561f', { d: 1, jag: 0.1 }).ball(1.7, 1.4, 1.7, 1.4, 3.7, 0.7, '#d08a2c', { jag: 0.12 }).ball(1.6, 1.3, 1.6, -1.3, 3.9, -0.6, '#8f3f1c', { jag: 0.12 }),
    birch: () => { const g = new Geo(); g.cyl(0.2, 0.09, 6.4, 6, 0, 3.2, 0, '#e4e0d6'); for (let i = 0; i < 6; i++) g.box(0.3, 0.09, 0.3, 0, 0.7 + i * 0.85, 0, '#2c2a28', { ry: i }); return g.ball(1.3, 1.9, 1.3, 0, 5.8, 0, '#d9a93a', { d: 1, jag: 0.12 }).ball(0.9, 1.2, 0.9, 0.7, 4.6, 0.3, '#c28f2c', { jag: 0.14 }).ball(0.8, 1.1, 0.8, -0.6, 4.8, -0.4, '#e6bf52', { jag: 0.14 }); },
    heather: () => { const g = new Geo(); for (let i = 0; i < 6; i++) { const a = i * 1.05; g.ball(0.42, 0.26, 0.42, Math.sin(a) * 0.55, 0.16, Math.cos(a) * 0.55, i % 2 ? '#8a4a78' : '#a3618e', { jag: 0.18, seed: i }); } return g.ball(0.5, 0.36, 0.5, 0, 0.2, 0, '#6d5a3c', { jag: 0.2 }); },
    stone: () => new Geo().box(1.5, 4.2, 0.8, 0, 2, 0, '#7b7d80', { t: 0.66, ry: 0.2 }).ball(1.3, 0.3, 1, 0, 0.05, 0, '#5d6148', { jag: 0.1 }),
    column: () => { const g = new Geo(), c = '#e2cfa8'; g.box(1.5, 0.35, 1.5, 0, 0.18, 0, shade(c, 0.9)); for (let i = 0; i < 4; i++) g.cyl(0.56 - i * 0.02, 0.54 - i * 0.02, 1.5, 10, (i % 2) * 0.03, 1.1 + i * 1.5, 0, shade(c, 0.94 + (i % 2) * 0.1)); g.cyl(0.52, 0.78, 0.5, 8, 0, 7.05, 0, shade(c, 1.05)); return g.box(1.7, 0.3, 1.7, 0, 7.45, 0, c); },
    fort: () => { const g = new Geo(), c = '#a09a90'; g.box(12.2, 6.2, 2.6, 0, 3, 0, c, { t: 0.97 }); for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) g.box(1.86, 1.08, 0.12, -5 + i * 2 + (j % 2 ? 0.5 : 0) * (i < 5 ? 1 : 0), 0.62 + j * 1.2, -1.32, shade(c, 0.82 + ((i * 7 + j * 5) % 6) * 0.06)); for (let i = 0; i < 6; i++) g.box(1.1, 1, 0.5, -5 + i * 2, 6.5, -1, shade(c, 0.95)); g.box(12.2, 0.18, 2.4, 0, 6.18, 0.1, '#f3f6f7'); for (let i = 0; i < 6; i++) g.box(1.1, 0.14, 0.52, -5 + i * 2, 7.05, -1, '#f3f6f7'); return g; },
    tent: () => { const g = new Geo(), a = 1.7, h = 1.9, d = 2.1, c = '#c8b48c'; g.quad([-a, 0, d], [0, h, d], [0, h, -d], [-a, 0, -d], c); g.quad([a, 0, -d], [0, h, -d], [0, h, d], [a, 0, d], shade(c, 0.85)); g.tri([a, 0, d], [0, h, d], [-a, 0, d], shade(c, 0.7)); g.tri([-a, 0, -d], [0, h, -d], [a, 0, -d], shade(c, 0.7)); return g; },
    wagon: () => { const g = new Geo(), w = '#7a5734'; g.box(1.7, 0.6, 3.2, 0, 1.15, 0, w, { t: 1.15 }); g.box(1.5, 0.5, 2.6, 0, 1.6, 0, '#b59a62', { t: 0.6 }); g.box(0.12, 0.12, 2.4, 0, 0.8, 2.6, w); for (const x of [-1, 1]) for (const z of [-1, 1]) g.cyl(0.7, 0.7, 0.12, 10, x * 1, 0.7, z * 1.05, '#4b3521', { rz: Math.PI / 2, cap: '#8a663f' }); return g; }
  };
  function palisade() { const g = new Geo(); g.prism([[2.6, 0], [1.1, 1.5], [-1.4, 1.5], [-2.6, 0]], 10, '#6f5a3a'); for (let i = 0; i < 20; i++) { const x = -4.75 + i * 0.5; g.box(0.42, 1.9 + ((i * 5) % 4) * 0.08, 0.3, x, 2.4, 0.9, i % 3 ? '#7a5b3a' : '#8a6944', { t: 0.7 }); } for (let i = 0; i < 8; i++) g.box(0.12, 1.5, 0.12, -4.4 + i * 1.25, 1.2, 2.5, '#5c452c', { rx: 0.9, t: 0.1 }); return g.build(); }
  function tower() { const g = new Geo(), w = '#7d5d3b'; for (const x of [-1.7, 1.7]) for (const z of [-1.7, 1.7]) g.box(0.36, 7.4, 0.36, x, 3.7, z, '#64492c'); for (const y of [2.6, 5.6]) g.box(4, 0.24, 4, 0, y, 0, w); for (const s of [-1, 1]) { g.box(4, 1.1, 0.14, 0, 6.3, s * 1.95, '#8a6944'); g.box(0.14, 1.1, 4, s * 1.95, 6.3, 0, '#8a6944'); g.box(0.2, 4.4, 0.2, 0, 4, s * 1.75, '#64492c', { rz: 0.75 }); } g.cyl(3.2, 0, 1.7, 4, 0, 8.3, 0, '#a2543a', { ry: Math.PI / 4 }); return g.build(); }
  function onager() { const a = new Geo(), b = new Geo(), w = '#6f4d2c'; for (const x of [-0.8, 0.8]) { a.box(0.3, 0.4, 3.6, x, 0.6, 0, w); a.box(0.26, 1.7, 0.3, x, 1.5, 0.7, w); for (const z of [-1.2, 1.2]) a.cyl(0.5, 0.5, 0.16, 9, x * 1.3, 0.5, z, '#4b3521', { rz: Math.PI / 2 }); } a.box(1.9, 0.3, 0.4, 0, 2.3, 0.7, '#8a6944'); a.cyl(0.28, 0.28, 1.5, 8, 0, 0.8, 0, '#c9b48a', { rz: Math.PI / 2 }); b.box(0.2, 3, 0.24, 0, 1.5, 0, '#8a6944'); b.ball(0.36, 0.26, 0.36, 0, 3, 0.05, '#3a2a1c'); return [a.build(), b.build(), 0.8]; }
  function scorpion() { const a = new Geo(), b = new Geo(), w = '#7a5734'; for (const r of [0, 2.09, 4.19]) a.box(0.12, 1.4, 0.12, Math.sin(r) * 0.35, 0.6, Math.cos(r) * 0.35, w, { rx: Math.cos(r) * -0.4, rz: Math.sin(r) * 0.4 }); a.box(0.2, 0.16, 1.9, 0, 1.35, 0, '#8a6944'); a.box(0.9, 0.5, 0.2, 0, 1.45, 0.75, '#5a5a58'); b.box(1.9, 0.09, 0.12, 0, 0, 0, '#5d4327'); return [a.build(), b.build(), 1.5]; }

  /* The eagle and the man who carries it (story pictures and the light on the field). */
  function eagle() { // wings raised, the head turned to the side
    const g = new Geo(), c = '#f2c54a', d = '#b57d1e', h = '#ffe08a'; g.ball(0.13, 0.24, 0.13, 0, 0.34, 0, c, { d: 2 }).ball(0.085, 0.14, 0.09, 0, 0.58, 0.02, h, { d: 1 }).ball(0.095, 0.075, 0.085, 0.02, 0.72, 0.03, h, { d: 1 }); g.tri([0.09, 0.76, 0.03], [0.22, 0.7, 0.03], [0.09, 0.68, 0.07], d).tri([0.22, 0.7, 0.03], [0.2, 0.63, 0.03], [0.12, 0.69, 0.05], d).tri([0.09, 0.68, 0.0], [0.22, 0.7, 0.03], [0.09, 0.76, 0.03], d); g.box(0.34, 0.07, 0.14, 0, -0.03, 0, d); for (const x of [-0.06, 0.06]) g.box(0.05, 0.16, 0.05, x, 0.08, 0.03, d); for (let i = -1; i < 2; i++) g.box(0.08, 0.26, 0.03, i * 0.075, 0.1, -0.08, i ? d : c, { rz: i * 0.32 });
    const feather = (s, x, y, a, L, w, z, col) => { const u = Math.cos(a), v = Math.sin(a), n = [-v * w, u * w], p = (l, k) => [s * (x + u * l + n[0] * k), y + v * l + n[1] * k, z - l * 0.1]; g.quad(p(0, -1), p(L * 0.82, -1), p(L * 0.82, 1), p(0, 1), col); g.tri(p(L * 0.82, -1), p(L, 0.2), p(L * 0.82, 1), col); };
    const bone = (t) => (t < 0.6 ? [0.08 + (t / 0.6) * 0.26, 0.48 + (t / 0.6) * 0.34] : [0.34 + ((t - 0.6) / 0.4) * 0.2, 0.82 + ((t - 0.6) / 0.4) * 0.1]);
    for (const s of [-1, 1]) { for (let i = 0; i < 10; i++) { const t = i / 9, [x, y] = bone(t); feather(s, x, y, -1.25 + t * t * 2.25, 0.3 + t * 0.36, 0.05, -0.03 - i * 0.004, i % 2 ? c : shade(c, 0.74)); } for (let i = 0; i < 7; i++) { const t = i / 6, [x, y] = bone(t); feather(s, x, y, -1.2 + t * 1.8, 0.17 + t * 0.08, 0.046, 0.0, i % 2 ? h : shade(h, 0.84)); } } return g;
  }
  function bearer() { // wolf skin over the helmet, long cloak, standard with the eagle on top
    const g = new Geo(), fur = '#5e5a54', fur2 = '#8b857b', red = '#8f1f1c', skin = '#b98560';
    for (const x of [-0.14, 0.14]) { g.box(0.18, 0.84, 0.2, x, 0.42, 0, skin); g.box(0.2, 0.34, 0.22, x, 0.24, 0.01, '#4a2f1c'); g.box(0.19, 0.1, 0.32, x, 0.05, 0.06, '#3a2416'); }
    g.box(0.56, 0.36, 0.36, 0, 0.92, 0, red, { t: 0.84 }); for (let i = 0; i < 5; i++) g.box(0.08, 0.36, 0.03, -0.2 + i * 0.1, 0.9, 0.19, i % 2 ? '#c9a24a' : '#6b4423'); g.box(0.52, 0.54, 0.32, 0, 1.3, 0, '#8f8b80', { t: 1.14 }); for (let i = 0; i < 4; i++) g.box(0.56, 0.03, 0.36, 0, 1.12 + i * 0.11, 0, '#6c6860');
    for (const [x, y] of [[-0.13, 1.42], [0.13, 1.42], [-0.13, 1.2], [0.13, 1.2]]) g.cyl(0.07, 0.07, 0.03, 8, x, y, 0.19, '#e2b84a', { rx: Math.PI / 2 });
    g.box(0.9, 1.5, 0.1, 0, 0.92, -0.24, red, { t: 0.62, rx: 0.08 }); g.box(0.78, 0.2, 0.44, 0, 1.55, -0.02, fur, { t: 0.7 }); g.box(0.21, 0.24, 0.22, 0, 1.7, 0.03, skin); g.box(0.19, 0.1, 0.08, 0, 1.6, 0.13, '#4a3a2c');
    g.box(0.34, 0.24, 0.4, 0, 1.88, -0.03, fur, { t: 0.82 }); g.box(0.2, 0.12, 0.26, 0, 1.87, 0.25, fur2, { t: 0.8 }); g.box(0.08, 0.05, 0.05, 0, 1.9, 0.39, '#1b1a19'); for (const s of [-1, 1]) { g.box(0.09, 0.15, 0.05, s * 0.12, 2.05, -0.08, fur2, { t: 0.2, rz: -s * 0.2 }); g.box(0.04, 0.07, 0.03, s * 0.07, 1.79, 0.33, '#eee8da', { t: 0.2, rx: Math.PI }); g.box(0.05, 0.04, 0.03, s * 0.08, 1.95, 0.18, '#e8c04a'); g.box(0.13, 0.62, 0.12, s * 0.3, 1.32, 0.13, fur2, { t: 1.2 }); }
    g.box(0.14, 0.5, 0.15, 0.42, 1.3, 0.12, skin, { rx: -0.9 }); g.box(0.14, 0.5, 0.15, -0.42, 1.24, 0.02, skin, { rx: -0.15 });
    g.box(0.06, 3.1, 0.06, 0.44, 1.6, 0.34, '#5f3f22'); g.box(0.5, 0.07, 0.07, 0.44, 2.72, 0.34, '#c9982f'); for (const y of [2.5, 2.3]) g.cyl(0.13, 0.13, 0.05, 10, 0.44, y, 0.36, '#d8a93c', { rx: Math.PI / 2 }); return g;
  }

  /* ---------- inside the turret (loader) ---------- */
  function interior(mat, inst) {
    const g = new Geo(), wall = '#d5dacb', grey = '#8f968c', add = (q, m, p) => { const o = new THREE.Mesh(q.build(), m || mat.plain); o.frustumCulled = false; (p || scene).add(o); return o; }, scene = new THREE.Group();
    g.quad([-2.2, -1.4, -1.8], [2.2, -1.4, -1.8], [2.2, 1.35, -1.8], [-2.2, 1.35, -1.8], wall); // front wall, the camera looks to -z
    g.quad([-2.2, -1.4, 2], [-2.2, -1.4, -1.8], [-2.2, 1.35, -1.8], [-2.2, 1.35, 2], shade(wall, 0.82)); g.quad([2.2, -1.4, -1.8], [2.2, -1.4, 2], [2.2, 1.35, 2], [2.2, 1.35, -1.8], shade(wall, 0.9));
    g.quad([-2.2, 1.35, -1.8], [2.2, 1.35, -1.8], [2.2, 1.35, 2], [-2.2, 1.35, 2], shade(wall, 0.7)); g.quad([-2.2, -1.4, 2], [2.2, -1.4, 2], [2.2, -1.4, -1.8], [-2.2, -1.4, -1.8], '#4a4d47');
    for (const x of [-1.9, -1.3, 1.35, 1.95]) g.box(0.06, 2.7, 0.1, x, 0, -1.76, '#b9bfae'); g.cyl(0.05, 0.05, 4.2, 6, 0, 1.12, -1.6, '#6b7168', { rz: Math.PI / 2 }); g.cyl(0.035, 0.035, 4.2, 6, 0, 1.0, -1.62, '#b0433a', { rz: Math.PI / 2 });
    // gun: recoil frame, breech ring with the hole toward the loader
    g.box(1.3, 1.15, 0.6, -0.55, -0.05, -1.45, grey, { t: 0.92 }); g.box(0.12, 0.7, 2.0, -1.28, -0.2, -0.55, '#c4c9b8'); g.box(0.1, 0.12, 2.0, 0.16, -0.6, -0.55, '#c4c9b8');
    g.cyl(0.3, 0.3, 0.03, 24, -0.55, 0, -1.12, '#d7dbd2', { rx: Math.PI / 2, cap: '#e2e5dd' }); g.cyl(0.235, 0.235, 0.04, 24, -0.55, 0, -1.105, '#0a0b0a', { rx: Math.PI / 2, cap: '#060706' });
    g.box(0.3, 0.26, 0.3, 0.5, 0.52, -1.5, '#3c403a'); g.box(0.14, 0.14, 0.7, 0.42, 0.2, -1.3, '#1c1d1b'); g.box(0.42, 0.36, 0.42, 0.62, -0.42, -1.35, '#4d5a38'); g.box(0.3, 0.05, 0.3, 0.55, 0.0, -1.3, '#a8883a', { rz: 0.8 }); // coaxial MG3 and its belt box
    g.box(0.5, 0.28, 0.08, -1.62, 0.55, -1.74, '#2a2d29'); for (let i = 0; i < 4; i++) g.box(0.06, 0.06, 0.03, -1.8 + i * 0.12, 0.55, -1.69, ['#c0392b', '#d9a52e', '#5fae57', '#d7dbd2'][i]);
    // ready rack on the right
    g.box(1.55, 2.0, 0.14, 1.36, -0.1, -1.6, '#6d736a'); add(g);
    const racks = {}, shell = (type) => { const q = new Geo(), c = type === 'he' ? '#5b6b3c' : '#3a3d3a', b = type === 'he' ? '#e0b43c' : '#d8d8d2', R = { rx: Math.PI / 2 }; q.cyl(0.15, 0.15, 0.5, 14, 0, 0, 0.5, '#c79a45', { ...R, cap: '#e3bd6b' }); q.cyl(0.145, 0.145, 0.7, 14, 0, 0, -0.1, '#b9975a', R); q.cyl(0.12, 0.14, 0.12, 14, 0, 0, -0.5, b, R); if (type === 'he') q.cyl(0.05, 0.13, 0.5, 14, 0, 0, -0.78, c, R); else q.cyl(0.13, 0.13, 0.42, 14, 0, 0, -0.76, c, R); q.cyl(0.06, 0.06, 0.02, 8, 0, 0, 0.76, '#7a5a20', { ...R, cap: type === 'he' ? '#e0b43c' : '#c0392b' }); return q.build(); };
    const base = (type) => { const q = new Geo(), R = { rx: Math.PI / 2 }; q.cyl(0.155, 0.155, 0.12, 18, 0, 0, 0, '#c79a45', { ...R, cap: '#dcb665' }); q.cyl(0.1, 0.1, 0.02, 14, 0, 0, 0.065, '#8a6a2a', { ...R, cap: type === 'he' ? '#e8b92e' : '#c8372b' }); q.cyl(0.035, 0.035, 0.02, 8, 0, 0, 0.08, '#444', { ...R, cap: '#caa95a' }); return q.build(); };
    for (const [type, y0] of [['he', 0.62], ['can', -0.42]]) { const m = new THREE.InstancedMesh(base(type), inst, 12); m.frustumCulled = false; const d = new THREE.Object3D(); for (let i = 0; i < 12; i++) { d.position.set(0.78 + (i % 4) * 0.385, y0 - ((i / 4) | 0) * 0.33, -1.5); d.updateMatrix(); m.setMatrixAt(i, d.matrix); } scene.add(m); racks[type] = m; }
    const held = { he: new THREE.Mesh(shell('he'), mat.plain), can: new THREE.Mesh(shell('can'), mat.plain) }; for (const k in held) { held[k].visible = false; held[k].frustumCulled = false; scene.add(held[k]); }
    const hand = () => { const q = new Geo(); q.box(0.17, 0.15, 0.26, 0, 0, 0, '#2f3a2a', { t: 0.85 }); q.box(0.19, 0.19, 0.6, 0, -0.03, 0.42, '#5f6b45', { t: 0.95 }); for (let i = 0; i < 4; i++) q.box(0.036, 0.1, 0.14, -0.063 + i * 0.042, -0.02, -0.17, '#28311f', { rx: 0.4 }); return q; };
    const hands = [add(hand()), add(hand())];
    const bl = new Geo(); bl.box(0.66, 0.62, 0.1, 0, 0, 0, '#c9cec3'); bl.box(0.5, 0.06, 0.03, 0, 0.12, 0.06, '#8f968c'); bl.cyl(0.05, 0.05, 0.05, 10, 0, 0, 0.06, '#777', { rx: Math.PI / 2 }); const block = add(bl);
    const belt = new Geo(); for (let i = 0; i < 12; i++) belt.box(0.03, 0.2, 0.05, -0.3 + i * 0.055, Math.sin(i * 0.5) * 0.05, 0, '#d0a546', { t: 0.5 }); const beltM = add(belt); beltM.visible = false;
    return { scene, racks, held, hands, block, belt: beltM };
  }

  T.models = { Geo, shield, man, rider, elephant, camo, treads, tank, PROPS, palisade, tower, onager, scorpion, interior, eagle, bearer, rgb, shade };
})(window);
