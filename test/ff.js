/* Friendly fire without graphics: node test/ff.js
   The same men stand in the line of fire, one time as Romans and one time as allies. With friendly fire the losses must be the same number,
   man for man. Without it no ally falls. */
require('../js/battles.js');
const T = require('../js/sim.js'), S = T.ST || {}, out = []; let bad = 0;
const ok = (n, v) => { out.push((v ? 'ok   ' : 'FAIL ') + n); if (!v) bad++; };
function shot(kind, side, ff, dist = 60) { // one unit in front of the gun, all others far away
  const s = new T.Sim(T.BATTLES[0], { seed: 11, density: 1, ff }), k = s.tank; k.x = 0; k.z = 0; k.h = k.ty = k.ay = 0; k.ar = dist;
  const u = s.units.find((q) => !q.side && !q.horse && !q.ele); let n = 0;
  for (let i = 0; i < s.n; i++) { if (s.un[i] === u.id) { s.x[i] = ((n % 20) - 9.5) * 1.1; s.z[i] = dist - 6 + ((n / 20) | 0) * 1.2; s.sd[i] = side; n++; } else { s.x[i] = -270 + (i % 40); s.z[i] = -270 + ((i / 40) % 40); } }
  u.side = side; u.m = 100; s.regrid(); s.seed = 99; const a0 = u.alive, m0 = u.m;
  if (kind === 'mg') for (let i = 0; i < 400; i++) s.bullet(); else { k.breech = kind; s.fire(); for (const b of s.shells) s.blast(b.x, b.z); }
  return { lost: a0 - u.alive, down: s.stats.down, own: s.stats.own, best: s.stats.best, morale: m0 - u.m, men: u.men0 };
}
for (const kind of ['he', 'can', 'mg']) {
  const rome = shot(kind, 0, false), on = shot(kind, 1, true), off = shot(kind, 1, false);
  ok(`${kind}: Romans lose ${rome.lost}, allies with friendly fire lose ${on.lost}`, rome.lost > 5 && on.lost === rome.lost); ok(`${kind}: without friendly fire no ally falls (${off.lost})`, off.lost === 0 && off.own === 0 && off.morale === 0);
  ok(`${kind}: the count of the Romans has no allies (${on.down}, best ${on.best}), own losses ${on.own}`, on.down === 0 && on.best === 0 && on.own === on.lost); ok(`${kind}: the allies lose heart too (${on.morale.toFixed(1)})`, on.morale > 0);
}
const near = (ff) => { const s = new T.Sim(T.BATTLES[0], { seed: 5, ff }), k = s.tank; const i = s.units.find((u) => u.side && !u.ele && !u.horse).list[0]; k.h = k.ty = 0; s.x[i] = k.x; s.z[i] = k.z + 7; s.regrid(); k.breech = 'he'; const o = s.stats.own; s.fire(); return s.stats.own - o; }; ok('the blast at the muzzle too', near(true) >= 1 && near(false) === 0);
console.log(out.join('\n')); process.exit(bad ? 1 : 0);
