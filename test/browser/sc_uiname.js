// The name of the battle and the wave stay on one line above the bars, in all battles of both parts
module.exports = async ({ p, shot }) => {
  const S = (f, a) => p.evaluate(f, a), bad = [];
  for (const part of [1, 2]) {
    await S((q) => TVR.game.choose(q), part);
    for (let i = 0; i < 10; i++) {
      await S((q) => { TVR.game.toBrief(q); document.getElementById('fight').click(); }, i); await p.waitForFunction(() => TVR.game.mode === 'play', null, { timeout: 20000 }); await p.waitForTimeout(150);
      const r = await S(() => { const b = document.getElementById('bname'), n = document.getElementById('names').getBoundingClientRect(), c = document.getElementById('count').getBoundingClientRect(), l = document.createRange(); l.selectNodeContents(b); const w = l.getBoundingClientRect(); return { wide: innerWidth, t: b.textContent, h: w.height, right: w.right, count: c.left, end: n.bottom, msg: document.getElementById('msgs').getBoundingClientRect().top }; });
      if (r.h > 36 || r.right > r.count - 2 || (r.wide < 761 && r.msg > 60 && r.end > r.msg + 6)) /* on a wide screen the message is in the middle, beside the name */ bad.push(JSON.stringify(r)); if (part === 2 && (i === 7 || i === 9)) await shot(i); await S(() => TVR.game.toTitle());
    }
  }
  console.log(bad.length ? 'FAIL ' + bad.join('\n     ') : 'ok   the names of the twenty battles are on one line');
};
