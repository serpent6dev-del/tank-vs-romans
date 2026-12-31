// Part two on the field: a picture from each important view, with the later waves
module.exports = async ({ p, shot, run }) => {
  const live = 'S.tank.hp = 100; for (const u of S.units) if (u.side && S.tick % 60 === 0) u.m = 100;', wait = () => p.waitForTimeout(450);
  await shot('0com'); await run(16, live); await wait(); await shot('1com16');
  await p.evaluate(() => { const G = TVR.game, S = G.sim, u = S.units.filter((q) => !q.side && q.state !== 5 && q.alive).sort((a, b) => Math.hypot(a.x, a.z - 34) - Math.hypot(b.x, b.z - 34))[0]; S.tank.h = S.tank.ty = S.tank.ay = Math.atan2(u.x - S.tank.x, u.z - S.tank.z); G.setSeat('drv', true); }); await wait(); await shot('2drv');
  await p.evaluate(() => { const S = TVR.game.sim; S.start(1); }); await run(14, live); await p.evaluate(() => TVR.game.setSeat('com', true)); await wait(); await shot('3wave2');
  await p.evaluate(() => { const S = TVR.game.sim; S.start(2); }); await run(15, live); await p.evaluate(() => TVR.game.setSeat('gun', true)); await wait(); await shot('4gun');
  await p.evaluate(() => { const S = TVR.game.sim; S.start(3); }); await run(13, live); await p.evaluate(() => { TVR.game.setSeat('com', true); TVR.game.cam.dist = 60; }); await wait(); await shot('5wave4');
};
