/* Balance check without graphics: node test/bot.js <battle id | all | two> [skill 0..1] [seed] [density] [slow] [ff = friendly fire, hard = strong enemy]
   The bot plays like a person: it needs time to change seats, and it can do one job at a time.
   Skill 0 = the tank stands still and does nothing (Rome must win, as in history). */
require('../js/battles.js'); require('../js/crusade.js');
const T = require('../js/sim.js');
const [, , id = 'all', skill = '0.6', seed = '7', density = '1', slow = '1', ff = ''] = process.argv; // slow = how much longer than the bot a person needs for each job

function play(def, skill, seed, density) {
  if (process.env.TUNE) def.tune = { ...def.tune, ...JSON.parse(process.env.TUNE) };
  const s = new T.Sim(def, { seed: +seed, density, ff: /ff/.test(ff), hard: /hard/.test(ff) }), k = s.tank, dt = 1 / 30;
  let sum = 0, busy = 0, job = 'load', plan = null, worst = 0;
  const swap = 0.5 + (1 - skill) * 0.9;
  const foes = () => s.units.filter((u) => !u.side && u.state !== T.US.ROUT && u.state !== T.US.AWAY && u.alive && !(u.state === T.US.HOLD && Math.abs(u.z) > 250));
  const target = () => {
    let b = null, bd = 1e9;
    for (const u of foes()) {
      if (def.wall && !s.gaps.length) continue; if (u.kind === 'hero' && u.alive < 3) continue;
      const own = Math.min(...s.units.filter((o) => o.side && o.state !== T.US.ROUT && o.state !== T.US.AWAY).map((o) => Math.hypot(o.x - u.x, o.z - u.z)), 999);
      const d = Math.hypot(u.x - k.x, u.z - k.z) + (own < 26 ? 60 : 0) + (u.horse ? 25 : 0); if (d < bd) { bd = d; b = u; }
    }
    return b;
  };
  const marks = []; let wave = 0;
  while (!s.over && s.t < 900) {
    if (s.wave !== wave) { wave = s.wave; marks.push(`${s.t.toFixed(0)}s hp${k.hp.toFixed(0)} al${(s.allies * 100).toFixed(0)} he${k.he}/${k.can}`); }
    if (skill > 0) {
      busy -= dt / +slow;
      if (busy <= 0) {
        s.ctl.mg = false;
        if (job === 'load') { // loader
          const g = target(), near = g && Math.hypot(g.x - k.x, g.z - k.z) < 90;
          if (!k.breech && !k.load && (k.he || k.can)) { s.startLoad((near && k.can) || !k.he ? 'can' : 'he'); busy = 0.7; }
          else if (k.load && !k.load.ram) { s.ram(); busy = 0.4; }
          else if (k.belt < 120 && k.belts && !k.beltT) { s.newBelt(); busy = 1.7; }
          else if (!k.load) { job = 'gun'; busy = swap; plan = null; }
        } else if (job === 'gun') { // gunner
          if (!plan) {
            const g = target();
            plan = def.wall && !def.wall.open && s.gaps.length < 3 && k.breech ? { x: [-5, 45, -55][s.gaps.length] * 1, z: def.wall.z } : g; if (!plan) { busy = 0.5; if (!k.breech) job = 'load'; }
            else k.track = plan.list ? { u: plan } : { x: plan.x, z: plan.z };
          } else if (Math.abs(T.wrap(k.ay - k.ty)) < 0.02) {
            if (k.breech) { s.fire(); busy = 0.3; } else if (k.belt > 0 && s.gaps.length >= (def.wall ? 1 : 0)) { s.ctl.mg = true; busy = 2.2 * (0.6 + skill); job = k.climbN > 3 ? 'drive' : 'load'; if (!k.he && !k.can && k.belt > 100) job = 'gun'; plan = null; }
            else { job = k.he || k.can || k.belts ? 'load' : 'drive'; busy = swap; }
          } else busy = 0.05;
        }
        if (k.climbN > 3 && job !== 'drive') { if (k.climbN > 8 && k.smoke) s.smokeShot(); else { job = 'drive'; busy = swap; plan = null; } }
        if (job === 'drive' && busy <= 0) { // driver: away from the crowd, over the Romans
          const box = s.crates.find((c) => !c.taken), g = box && (k.he + k.can < 14 || k.hp < 60 || k.climbN < 2) ? box : target(); if (g) { const b = Math.atan2(g.x - k.x, g.z - k.z), a = T.wrap(b - k.h); s.ctl.steer = T.clamp(a * 2, -1, 1); s.ctl.thr = 1; k.auto = true; k.track = null; s.ctl.mg = Math.abs(T.wrap(k.ay - k.ty)) < 0.06; } drive = (typeof drive === 'number' ? drive : 0) + 0.2; busy = 0.2;
          if (drive > 4 && !(s.crates.some((c) => !c.taken) && drive < 12)) { drive = 0; k.auto = false; s.ctl.mg = false; s.ctl.thr = 0; s.ctl.steer = 0; job = 'load'; busy = swap; }
        }
        if (job === 'load' && k.climbN <= 3 && busy <= 0.01 + dt && (s.crates.some((c) => !c.taken) && (k.he + k.can < 14 || k.hp < 60)) && !k.load) { job = 'drive'; busy = swap; plan = null; }
        if (skill > 0.5 && k.rallyCd <= 0 && s.t > 40) s.rallyCall();
      }
    }
    const a = process.hrtime.bigint(); s.step(dt); const ms = Number(process.hrtime.bigint() - a) / 1e6; sum += ms; if (ms > 8) worst++; s.ev.length = 0;
    for (let i = 0; i < s.n; i += 97) if (!Number.isFinite(s.x[i] + s.z[i] + s.y[i] + s.h[i])) throw new Error('NaN in ' + def.id + ' at ' + s.t);
  }
  const q = s.stats;
  return `${def.id.padEnd(8)} skill ${skill} ${String(s.over).padEnd(5)} t=${s.t.toFixed(0).padStart(3)}s rome0=${s.rome0} ally0=${s.ally0} down=${q.down} (gun ${q.shell} mg ${q.mg} track ${q.track} other ${q.other}) best=${q.best} shells=${q.fired} mg=${q.mgFired} hp=${k.hp.toFixed(0)} rome=${s.rome.toFixed(2)} allies=${s.allies.toFixed(2)} own=${q.own} dmg=${Object.entries(s.dmg).map(([a, b]) => a + b.toFixed(0)).join(',')} step=${(sum / s.tick).toFixed(2)}ms slow=${worst}/${s.tick}${marks.length ? '\n         waves ' + marks.join(' | ') : ''}`;
}
let drive = 0;
for (const d of [...T.BATTLES, ...T.CRUSADE]) if (id === d.id || (id === 'all' && !d.part) || (id === 'two' && d.part)) for (const k of skill.split(',')) console.log(play(d, +k, seed, +density));
