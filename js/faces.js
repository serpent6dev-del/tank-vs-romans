/* Portraits for the story: flat shapes, light from the left. face(id) returns an SVG text. */
(function (root) {
  'use strict';
  const T = (root.TVR = root.TVR || {});
  const dark = (h, k) => '#' + [1, 3, 5].map((i) => Math.round(Math.min(255, parseInt(h.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
  const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, L = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const HEAD = 'M39 45Q38 27 60 26Q82 27 81 45L80 62Q78 78 67 86Q60 90 53 86Q42 78 40 62Z', HALF = 'M63 26Q82 27 81 45L80 62Q78 78 67 86Q62 89 60 88Q66 76 65 64L69 60L65 47Q66 36 63 26Z';

  const LOOK = {
    com: { bg: '#8aa0a4', skin: '#e2b08c', hair: '#c79a4c', cut: 'bun', gear: 'cvc', body: 'crew', brow: 1, fem: 1 },
    drv: { bg: '#d8a24a', skin: '#e6b48e', hair: '#9c5a2a', cut: 'short', gear: 'cvc', body: 'crew', beard: 'stub', grin: 1 },
    load: { bg: '#c9694a', skin: '#dca27c', hair: '#4a2a1c', cut: 'curl', gear: 'phones', body: 'crew', fem: 1, open: 1 },
    gun: { bg: '#5f7a6a', skin: '#cf9d7a', hair: '#8d8a84', cut: 'short', gear: 'cvc', body: 'crew', beard: 'mous', calm: 1 },
    aq: { bg: '#24566e', skin: '#b9835e', hair: '#2a211c', cut: 'short', gear: 'wolf', body: 'mail', cloth: '#8f1f1c', glow: 1 },
    radio: { radio: 1, bg: '#33413a' },
    zama: { bg: '#d99a52', skin: '#9c6843', hair: '#2a1c15', cut: 'curl', gear: 'band', gold: '#e8c25a', body: 'cloak', cloth: '#6a2c7a', beard: 'full', patch: 1 },
    pydna: { bg: '#8d6aa8', skin: '#cc9468', hair: '#5a3822', cut: 'curl', gear: 'diadem', gold: '#f0eee6', body: 'cloak', cloth: '#5b2f86', beard: 'short' },
    silarus: { bg: '#e07a3f', skin: '#c08457', hair: '#3a261a', cut: 'short', body: 'bare', beard: 'stub', scar: 1 },
    alesia: { bg: '#6f8f62', skin: '#dba67f', hair: '#c98a34', cut: 'long', gear: 'winged', body: 'cloak', cloth: '#2f5d4a', beard: 'mous', torc: 1 },
    watling: { bg: '#5f7f90', skin: '#e4ae8c', hair: '#c2431c', cut: 'mane', body: 'cloak', cloth: '#2f6f8f', torc: 1, fem: 1, paint: 1, angry: 1 },
    graupius: { bg: '#8f7494', skin: '#d79f7c', hair: '#a8481c', cut: 'long', body: 'cloak', cloth: '#5b5a36', beard: 'full', paint: 1, angry: 1 },
    sarmi: { bg: '#9fb2c4', skin: '#cf9b74', hair: '#6d6258', cut: 'long', gear: 'cap', gold: '#a23a2c', body: 'fur', cloth: '#5d5240', beard: 'long' },
    emesa: { bg: '#e0a884', skin: '#b87a52', hair: '#1f1614', cut: 'long', gear: 'crown', gold: '#ecc552', body: 'gown', cloth: '#1f7f7c', fem: 1 },
    argent: { bg: '#d49a4a', skin: '#dba583', hair: '#c08a3a', cut: 'long', gear: 'spangen', gold: '#d9a63c', body: 'fur', cloth: '#48583f', beard: 'full', angry: 1 },
    vesuvius: { bg: '#a83c22', skin: '#d6a582', hair: '#d2a45a', cut: 'long', gear: 'spangen', gold: '#e8c25a', body: 'mail', cloth: '#34506c', beard: 'short', tired: 1 }
  };

  function face(id) {
    const o = LOOK[id]; let s = P('M0 0H120V120H0Z', o.bg) + P('M120 0V120H46Z', dark(o.bg, 0.82));
    if (o.radio) return wrap(s + P('M28 40H92V104H28Z', '#4d5a3c') + P('M60 40H92V104H60Z', '#3d4830') + L('M82 40V10', '#1b1f18', 4) + P('M36 48H84V70H36Z', '#c8d6a0') + L('M42 60h6l3-7 5 13 5-10 4 4h12', '#2c3a22', 2.4) + [0, 1, 2, 3].map((i) => `<circle cx="${42 + i * 12}" cy="86" r="4.4" fill="${i === 1 ? '#d9a441' : '#20271a'}"/>`).join(''));
    const h = o.hair, hd = dark(h, 0.7), sk = o.skin, sd = dark(sk, 0.68), ink = '#1c1210', c = o.cloth || '#5b6a44', cd = dark(c, 0.68), g = o.gold || '#d9a441';
    // hair behind the head
    if (o.cut === 'long') s += P('M34 44Q32 20 60 19Q88 20 86 46L90 92Q80 100 74 92L46 92Q38 100 30 90Z', hd); if (o.cut === 'mane') s += P('M30 50Q22 14 60 12Q100 14 92 54Q104 82 96 108L24 108Q18 80 30 50Z', hd) + P('M30 50Q22 14 60 12Q50 20 44 40Q30 76 40 108H24Q18 80 30 50Z', h);
    if (o.cut === 'bun') s += `<circle cx="84" cy="70" r="9" fill="${hd}"/>`; if (o.cut === 'curl') s += [[38, 36, 11], [50, 24, 12], [68, 23, 12], [82, 35, 11], [84, 50, 9], [36, 51, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${x > 60 ? hd : h}"/>`).join('') + (o.fem ? [[35, 66, 9], [86, 66, 9], [84, 80, 8], [37, 80, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hd}"/>`).join('') : '');
    // neck and shoulders
    const SH = 'M8 120Q10 100 34 96L50 90H70L86 96Q110 100 112 120Z', SR = 'M62 90H70L86 96Q110 100 112 120H60Z';
    s += P('M49 76H71V98H49Z', sd);
    if (o.body === 'crew') { s += P(SH, '#66754a') + P(SR, '#4a5736') + P('M18 106q10-6 16 0t-6 10zM78 104q8-5 14 1t-9 9zM48 108q9-4 14 2t-10 8z', '#3f4a2c') + P('M46 92L60 108 74 92 70 88 60 98 50 88Z', '#39432a') + P('M20 108h12v6H20z', '#1f6fc4') + P('M20 110h12v2H20z', '#111') + P('M20 112h12v2H20z', '#f3f3ee'); }
    else if (o.body === 'bare') s += P(SH, sk) + P(SR, sd) + P('M10 118L56 92 64 96 26 120Z', '#6b4326') + L('M58 104Q60 112 59 120', sd, 2);
    else if (o.body === 'mail') { s += P(SH, '#8d9092') + P(SR, '#626669') + [0, 1, 2].map((i) => L(`M${16 + i * 2} ${108 + i * 5}Q60 ${98 + i * 6} ${104 - i * 2} ${108 + i * 5}`, '#4b4f52', 1.6)).join('') + P('M8 120Q10 100 34 96L44 93 30 120Z', c) + P('M112 120Q110 100 86 96L76 93 92 120Z', cd); }
    else if (o.body === 'fur') s += P(SH, c) + P(SR, cd) + P('M22 104l5-9 4 6 5-10 5 7 6-9 5 8 8 6 8-6 5-8 6 9 5-7 5 10 4-6 5 9-8 10-30 2-30-2z', '#8b7d6a') + P('M62 103l6-6 5-8 6 9 5-7 5 10 4-6 5 9-8 10-28 2z', '#665a4a');
    else if (o.body === 'gown') s += P(SH, sk) + P(SR, sd) + P('M8 120Q12 104 28 102Q60 118 92 102Q108 104 112 120Z', c) + P('M60 111Q78 110 92 102Q108 104 112 120H60Z', cd) + L('M40 99Q60 113 80 99', g, 4) + [46, 53, 60, 67, 74].map((x) => `<circle cx="${x}" cy="${107 + 2 - Math.abs(x - 60) * 0.3}" r="2.4" fill="#fff2c0"/>`).join('');
    else s += P(SH, c) + P(SR, cd) + L('M36 98Q50 112 70 120', dark(c, 1.35), 3) + `<circle cx="38" cy="99" r="6" fill="${g}"/><circle cx="38" cy="99" r="2.6" fill="${dark(g, 0.6)}"/>`;
    if (o.torc) s += L('M44 91Q60 103 76 91', '#e6bd4e', 5) + '<circle cx="44" cy="91" r="4" fill="#f4d67a"/><circle cx="76" cy="91" r="4" fill="#b98a2c"/>';
    // head
    s += P('M36 52q-5 0-4 7t6 8z', sk) + P('M84 52q5 0 4 7t-6 8z', sd) + P(HEAD, sk) + P(HALF, sd);
    if (o.paint) s += P('M40 60L56 63 55 67 41 65Z', '#3a78b0') + P('M66 63L80 60 79 65 67 67Z', '#2a5a8c') + P('M58 28h5v14h-5z', '#3a78b0');
    // eyes, nose, mouth
    const lid = o.calm || o.tired ? 1.6 : 0, a = o.angry ? 3 : o.brow ? 1.5 : 0;
    s += P('M45 55Q50 51 56 55Q50 58.500 45 55Z', '#fbf4ea') + P('M66 55Q71 51 76 55Q71 58.500 66 55Z', '#e6d8c8') + `<circle cx="51.300" cy="55" r="2.300" fill="${o.glow ? '#58c6ff' : ink}"/><circle cx="71" cy="55" r="2.300" fill="${o.glow ? '#8fdcff' : ink}"/>` + L('M44.500 55Q50 50.500 56.500 55', ink, 1.5) + L('M65.500 55Q71 50.500 76.500 55', ink, 1.5);
    if (lid) s += P('M44 55Q50 50 57 55L57 53Q50 49 44 53Z', sk) + P('M65 55Q71 50 77 55L77 53Q71 49 65 53Z', sd); if (o.fem) s += L('M44.500 55L42 52.800', ink, 1.6) + L('M76.500 55L79 52.800', ink, 1.6);
    s += L(`M43 ${48 - a * 0.3}Q50 ${45.5} 57 ${48 + a}`, dark(h, 0.55), o.fem ? 2.2 : 3.4) + L(`M65 ${48 + a}Q71 45.500 78 ${48 - a * 0.3}`, dark(h, 0.45), o.fem ? 2.2 : 3.4) + P('M60 50L66 66 60 69Z', dark(sk, 0.58)) + P('M56 66Q60 70 64 67L60 69Z', dark(sk, 0.5));
    if (o.fem) s += P('M53 76Q57 73.500 60 75Q63 73.500 67 76Q60 81 53 76Z', '#a8443a') + L('M53 76Q60 77.500 67 76', '#6d221c', 1.2); else if (o.grin) s += P('M51 74Q60 77 69 73Q66 82 59 81.500Q53 81 51 74Z', '#fff6ea') + L('M50 73.500Q60 77 70 72.500', ink, 1.8); else if (!(o.beard === 'full' || o.beard === 'long')) s += L(o.angry ? 'M53 78Q60 74 67 78' : 'M53 77Q60 78 67 76', '#5a2a20', 2);
    if (o.scar) s += L('M73 60L77 72', '#f0c8a8', 1.8); if (o.patch) s += P('M64 50H78L76 60Q71 63 66 60Z', '#1b1413') + L('M40 41L80 52', '#1b1413', 2);
    // beard
    if (o.beard === 'stub') s += P('M40 62Q43 72 52 72Q60 69 68 72Q77 72 80 62Q78 78 67 86Q60 90 53 86Q42 78 40 62Z', h, 'opacity=".42"');
    if (o.beard === 'short' || o.beard === 'full' || o.beard === 'long') { const b = o.beard === 'long' ? 112 : o.beard === 'full' ? 98 : 91; s += P(`M39 58Q43 70 51 71Q60 66 69 71Q77 70 81 58L80 74Q76 ${b - 6} 60 ${b}Q44 ${b - 6} 40 74Z`, h) + P(`M66 69L69 71Q77 70 81 58L80 74Q76 ${b - 6} 60 ${b}Q67 84 66 69Z`, hd) + P('M53 77Q60 74 67 77Q60 81 53 77Z', '#5a211b'); if (o.beard === 'long') s += L('M54 84L56 104M64 84L63 106', hd, 1.6); }
    if (o.beard === 'mous') s += P('M60 70Q52 69 46 78Q54 80 60 74Q66 80 74 78Q68 69 60 70Z', h) + P('M60 70Q68 69 74 78Q66 80 60 74Z', hd);
    // hair in front
    if (o.cut === 'short' || o.cut === 'bun') s += P('M38 48Q34 22 60 21Q86 22 82 48L78 40Q74 33 62 34Q46 33 42 40Z', h) + P('M62 21Q86 22 82 48L78 40Q74 33 64 34Z', hd); if (o.cut === 'long') s += P('M37 54Q31 20 60 19Q89 20 83 54L77 40Q66 36 60 27Q54 36 43 40Z', h) + P('M60 19Q89 20 83 54L77 40Q66 36 60 27Z', hd);
    if (o.cut === 'mane') s += P('M36 60Q28 18 60 16Q92 18 84 60L78 42Q64 38 58 26Q52 38 42 44Z', h) + P('M60 16Q92 18 84 60L78 42Q64 38 58 26Z', hd) + L('M86 60Q92 80 86 104M80 92Q84 100 80 112', hd, 4) + L('M32 62Q28 84 36 106', dark(h, 1.2), 3); if (o.cut === 'curl') s += [[44, 33, 8], [54, 28, 8], [65, 28, 8], [76, 33, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${x > 60 ? hd : h}"/>`).join('');
    // headgear
    if (o.gear === 'cvc') s += P('M34 50Q30 14 60 13Q90 14 86 50L80 42Q72 35 60 35Q48 35 40 42Z', '#5d6b43') + P('M62 13Q90 14 86 50L80 42Q73 35 62 35Z', '#434e30') + P('M44 27Q60 20 76 27L75 32Q60 26 45 32Z', '#39432a') + P('M30 46h9v20q-9 2-9-8z', '#2b3122') + P('M81 46h9v12q0 10-9 8z', '#1d2117') + L('M34 65Q38 80 52 79', '#1b1e16', 2.6) + '<ellipse cx="53" cy="79" rx="4" ry="2.800" fill="#1b1e16"/>';
    if (o.gear === 'phones') s += L('M35 52Q32 17 60 16Q88 17 85 52', '#2b3122', 5) + P('M29 46h10v20q-10 2-10-8z', '#5d6b43') + P('M81 46h10v12q0 10-10 8z', '#39432a') + L('M34 65Q38 80 52 80', '#1b1e16', 2.6) + '<ellipse cx="53" cy="80" rx="4" ry="2.800" fill="#1b1e16"/>';
    if (o.gear === 'wolf') s += P('M28 66Q22 20 42 12L40 0 54 9Q60 8 66 9L80 0 78 12Q98 20 92 66L88 104 80 92 82 50Q76 36 60 37Q44 36 38 50L40 92 32 104Z', '#77716a') + P('M62 8L66 9 80 0 78 12Q98 20 92 66L88 104 80 92 82 50Q76 36 62 37Z', '#514c47') + P('M48 20Q60 15 72 20L68 36Q60 42 52 36Z', '#928b82') + P('M60 17Q68 17 72 20L68 36Q64 39 60 39Z', '#6a645d') + P('M55 33h10l-5 6z', '#141212') + P('M47 22l6 1.500-5 2z', '#ffd257') + P('M73 22l-6 1.500 5 2z', '#e0a83a') + P('M50 38l2 7 2-7zM66 38l2 7 2-7z', '#f4eddd');
    if (o.gear === 'diadem') s += P('M37 41Q60 30 83 41L82 46Q60 35 38 46Z', g) + P('M62 34.500Q74 35 83 41L82 46Q74 40 62 39.500Z', dark(g, 0.78)) + L('M84 44L94 60M84 46L90 66', g, 3); if (o.gear === 'band') s += P('M37 38Q60 27 83 38L83 44Q60 33 37 44Z', g) + '<circle cx="60" cy="35" r="5" fill="#c4261d"/>';
    if (o.gear === 'crown') s += P('M38 36L36 18 46 27 52 12 60 25 68 12 74 27 84 18 82 36Q60 27 38 36Z', g) + P('M60 25L68 12 74 27 84 18 82 36Q72 31.500 60 31.500Z', dark(g, 0.75)) + '<circle cx="60" cy="28" r="3.400" fill="#c4261d"/><circle cx="46" cy="31" r="2.400" fill="#1f7f7c"/><circle cx="74" cy="31" r="2.400" fill="#145350"/>' + L('M42 60Q40 74 42 84M79 60Q81 74 79 84', g, 2.4);
    if (o.gear === 'winged') s += P('M37 44Q34 16 60 15Q86 16 83 44Q60 32 37 44Z', '#b9b4a4') + P('M61 15Q86 16 83 44Q73 38 61 37.500Z', '#7f7b70') + P('M37 40Q60 28 83 40L83 45Q60 33 37 45Z', '#d9a441') + P('M36 34Q14 30 10 4Q30 6 42 22Z', '#f1ead8') + P('M84 34Q106 30 110 4Q90 6 78 22Z', '#c9bfa8') + L('M16 10Q26 22 38 28M104 10Q94 22 82 28', '#8c8370', 1.6);
    if (o.gear === 'cap') s += P('M36 45Q30 18 56 14Q74 6 84 16Q80 20 78 22Q88 30 84 45Q60 33 36 45Z', g) + P('M62 12Q74 6 84 16Q80 20 78 22Q88 30 84 45Q74 39 62 38.500Z', dark(g, 0.68)) + L('M37 44Q60 32 83 44', '#e8c25a', 3);
    if (o.gear === 'spangen') s += P('M36 45Q34 14 60 9Q86 14 84 45Q60 34 36 45Z', '#a4a9ac') + P('M62 9.500Q86 14 84 45Q74 39 62 38.500Z', '#6d7276') + P('M56 8h8l1 31h-10z', g) + P('M36 41Q60 30 84 41L84 47Q60 36 36 47Z', g) + P('M62 35Q74 36 84 41L84 47Q74 41 62 40.500Z', dark(g, 0.72)) + P('M57 38h6l1 16q-4 4-8 0z', g) + P('M36 46h7l2 20-6 8q-4-12-3-28z', '#a4a9ac') + P('M84 46h-7l-2 20 6 8q4-12 3-28z', '#6d7276');
    return wrap(s);
  }
  const wrap = (s) => `<svg viewBox="0 0 120 120" aria-hidden="true">${s}</svg>`, cache = {};
  T.face = (id) => cache[id] || (cache[id] = LOOK[id] ? face(id) : ''); T.faceIds = Object.keys(LOOK);
})(window);
