// Fire pots on the tank: the gunner, the driver and the commander must still see the enemy
module.exports = async ({ p, shot, run }) => {
  const live = 'S.tank.hp = 100;'; await run(14, live);
  for (const seat of ['gun', 'drv', 'com']) {
    await p.evaluate((q) => { const G = TVR.game, S = G.sim, u = S.units.filter((x) => !x.side && x.state !== 5 && x.alive).sort((a, b) => Math.hypot(a.x - S.tank.x, a.z - S.tank.z) - Math.hypot(b.x - S.tank.x, b.z - S.tank.z))[0]; S.tank.h = S.tank.ty = S.tank.ay = Math.atan2(u.x - S.tank.x, u.z - S.tank.z); G.setSeat(q, true); for (let i = 0; i < 3; i++) S.ev.push({ k: 'pot', x: S.tank.x + i - 1, z: S.tank.z + 1.5 - i }); }, seat);
    await p.waitForTimeout(180); await shot(`${seat}_0`); await p.waitForTimeout(700); await shot(`${seat}_1`); await p.waitForTimeout(1500);
  }
};
