/* Part two, "For want of a nail": ten battles that the Knights Templar lost, from Acre in 1291 back to Jerusalem in 1187.
   The same tables as in battles.js, and more:
   waves = the enemy comes in parts: { msg, crate [x, z], at (share of the wave that is left when the next one comes), min, max (seconds), breach (pieces of the wall that fall) }
   nail = the wave whose last line carries the nail, line.wave = the wave of these units, line.hunt = always after the tank, line.thin = loose order, line.deep = units one behind the other,
   art.wave = begins to shoot with this wave, wall.open = holes from the start, town = houses in streets, fires = seconds between fires in the dry grass,
   zmin, zmax = the tank cannot go further, aside = the runners go left and right because a city stands behind them */
(function (root) {
  'use strict';
  const T = (root.TVR = root.TVR || {});

  // the enemy
  const foot = (wave, n, z, o = {}) => ({ side: 0, kind: 'leg', wave, n, files: 20, ranks: 8, z, gap: 48, str: 1.05, sp: 3.4, ...o });
  const cav = (wave, n, z, o = {}) => ({ side: 0, kind: 'cav', wave, n, files: 6, ranks: 5, z, gap: 90, v: 13, ...o });
  const har = (wave, n, z, o = {}) => ({ side: 0, kind: 'har', wave, n, files: 6, ranks: 4, z, gap: 80, ...o });
  const cam = (wave, n, z, o = {}) => ({ side: 0, kind: 'cam', wave, n, files: 6, ranks: 4, z, gap: 90, ...o });
  const naf = (wave, n, z, o = {}) => ({ side: 0, kind: 'naf', wave, n, files: 6, ranks: 3, z, gap: 90, sp: 4.4, ...o });
  const rider = (wave, x, z) => ({ side: 0, kind: 'hero', wave, n: 1, files: 4, ranks: 3, z, gap: 1, off: x });
  // the allies
  const men = (n, z, o = {}) => ({ side: 1, kind: 'ally', n, files: 18, ranks: 7, z, gap: 42, str: 1.25, sp: 2.8, delay: 10, ...o });
  const kni = (n, z, o = {}) => ({ side: 1, kind: 'acav', n, files: 6, ranks: 4, z, gap: 120, delay: 8, str: 1.5, v: 12.5, ...o });
  const LEFT = Math.PI / 2, RIGHT = -Math.PI / 2; // units that come from the left (x < 0) look to the right

  const templar = { kit: 'templar', shield: 'kite', shieldC: '#efece2', tunic: '#4a3a30', coat: '#2f2a28', cross: '#b3201c', armor: '#8d9092', helm: '#a4a9ac', weapon: 'spear', skin: '#d0a07c', horse: '#e9e4d8', cloak: '#f1eee4' };
  const mamluk = { kit: 'mamluk', shield: 'round', shieldC: '#e0b43c', tunic: '#c79a2c', trousers: '#7d2a22', coat: '#d9a92e', armor: '#8f8a7c', helm: '#b9b4a4', cap: 'spike', skin: '#b98258', flag: '#e8c13a' };
  const ayyub = { kit: 'mamluk', shield: 'round', shieldC: '#2f7a58', tunic: '#2f6b50', trousers: '#e2d6b6', coat: '#3a7d5e', armor: '#a39a80', helm: '#f0ead8', cap: 'turban', skin: '#a8714a', flag: '#e8c13a' };

  T.CRUSADE = [
    {
      id: 'acre', year: 1291, part: 2,
      name: { et: 'Akko', en: 'Acre' },
      ally: { et: 'Templirüütlid', en: 'The Templars' }, leader: 'Guillaume de Beaujeu', roman: 'al-Ashraf Khalil',
      story: {
        et: 'Ajaloos langes Akko 18. mail 1291. Templirüütlite suurmeister Guillaume de Beaujeu sai müüril surma. Templirüütlite linnus pidas vastu veel kümme päeva.',
        en: 'In history Acre fell on 18 May 1291. Guillaume de Beaujeu, Grand Master of the Templars, died at the wall. The Templar fortress held out for ten more days.'
      },
      task: {
        et: 'Müüris on kolm auku ja sultani vägi tuleb neist läbi neljas laines. Pane iga auk tule alla. Tulepottide viskajad on esimene sihtmärk.',
        en: 'There are three holes in the wall, and the army of the Sultan comes through them in four waves. Put fire on each hole. The men with fire pots are the first target.'
      },
      win: 0.9, zmax: 78, nail: 3,
      waves: [{},
        { msg: { et: '2. laine! Kiviheitemasinad lõid müüri uue augu.', en: 'Wave 2! The catapults have opened a new hole in the wall.' }, crate: [-34, 52], breach: [14, 15, 26, 27] },
        { msg: { et: '3. laine! Sultani ratsavägi tungib linna.', en: 'Wave 3! The cavalry of the Sultan breaks into the city.' }, crate: [36, 50] },
        { msg: { et: 'Viimane laine! Sultani ihukaitse tuleb ise.', en: 'Last wave! The guard of the Sultan comes in person.' }, crate: [0, 58], breach: [6, 7, 35, 36] }],
      wall: { z: -74, x0: -210, seg: 10, n: 42, tower: 6, stone: 1, open: [9, 10, 11, 20, 21, 22, 31, 32, 33] },
      lines: [
        foot(0, 5, -118, { gap: 52 }), foot(0, 3, -160, { gap: 60, delay: 18 }), naf(0, 2, -104, { gap: 200, delay: 6 }),
        foot(1, 6, -230, { gap: 56, str: 1.1 }), naf(1, 3, -220, { gap: 110, delay: 4 }), foot(1, 3, -280, { gap: 80, delay: 22 }),
        cav(2, 6, -250, { gap: 48 }), foot(2, 4, -280, { gap: 60, delay: 8 }), rider(2, 30, -190), naf(2, 2, -260, { gap: 120, delay: 12 }),
        foot(3, 5, -270, { gap: 54, str: 1.35, ranks: 9 }), cav(3, 4, -250, { gap: 100, delay: 14 }), naf(3, 3, -265, { gap: 130, delay: 6 }),
        men(5, -30, { gap: 46 }), men(4, 14, { gap: 46, delay: 30 }), kni(2, 30, { gap: 160, delay: 24 }),
        men(3, 70, { wave: 1, gap: 52, delay: 3 }), kni(2, 70, { wave: 2, gap: 120, delay: 2 }), men(3, 70, { wave: 3, gap: 52, delay: 3, str: 1.4 })
      ],
      art: [{ k: 'onager', x: -120, z: -196 }, { k: 'onager', x: -40, z: -200 }, { k: 'onager', x: 40, z: -200 }, { k: 'onager', x: 120, z: -196 }, { k: 'treb', x: -80, z: -240, wave: 1 }, { k: 'treb', x: 80, z: -240, wave: 1 }],
      look: {
        ground: ['#8a6f4e', '#b7986c', '#6a5138'], sky: ['#3a2c44', '#e8733a'], fog: '#b56a48', fogD: 0.0029,
        sun: [0.7, -0.44, -0.4], sunC: '#ffb679', amb: '#7a6a88', shadow: '#1d1016', far: 'hills', farC: '#6a4a58',
        props: [['rock', 60], ['scrub', 40], ['tent', 30]], rows: [['cwall', 24, 96, 12], ['ctower', 7, 97, 48], ['keep', 1, 126, 1, 30], ['house', 16, 116, 19], ['house2', 14, 134, 22]], weather: 'embers', dust: '#b79a74', burning: 5
      },
      gear: mamluk, allyGear: templar
    },
    {
      id: 'tripoli', year: 1289, part: 2,
      name: { et: 'Tripoli', en: 'Tripoli' },
      ally: { et: 'Tripoli kaitsjad', en: 'Defenders of Tripoli' }, leader: 'Lucia', roman: 'Qalawun',
      story: {
        et: 'Ajaloos langes Tripoli 26. aprillil 1289 pärast kuuajalist piiramist. Paljud pääsesid laevadega Küprosele. Sultan Qalawun lasi linna maha lammutada ja ehitas uue veidi eemale.',
        en: 'In history Tripoli fell on 26 April 1289 after a siege of one month. Many escaped to Cyprus by ship. Sultan Qalawun had the city torn down and built a new one a short way off.'
      },
      task: {
        et: 'Laevad võtavad lapsi peale. Hoia rand vaba, kuni viimane laev on läinud. Ratsavibulaskjad tiirlevad ümber sinu: ära jää seisma.',
        en: 'The ships are taking the children on board. Keep the beach clear until the last ship has left. Horse archers will circle around you: do not stand still.'
      },
      win: 0.9, river: { z0: 74, z1: 640 }, zmax: 84, slow: [{ z0: 76, z1: 90, cap: 6 }],
      waves: [{},
        { msg: { et: '2. laine! Nad tulevad piki randa vasakult.', en: 'Wave 2! They come along the beach from the left.' }, crate: [40, 52] },
        { msg: { et: '3. laine! Nüüd paremalt, ja kiiresti.', en: 'Wave 3! Now from the right, and fast.' }, crate: [-40, 52] },
        { msg: { et: 'Viimane laine! Laevad tõstavad ankru, pidage vastu!', en: 'Last wave! The ships raise their anchors, hold on!' }, crate: [0, 56] }],
      lines: [
        foot(0, 6, -140, { gap: 50 }), har(0, 4, -110, { gap: 90 }), foot(0, 3, -185, { gap: 70, delay: 20 }),
        foot(1, 4, 0, { deep: 1, off: -250, gap: 46, face: LEFT, files: 16 }), har(1, 4, 20, { deep: 1, off: -280, gap: 40, face: LEFT }), naf(1, 2, 10, { deep: 1, off: -220, gap: 60, face: LEFT }), foot(1, 3, -270, { delay: 16 }),
        cav(2, 6, -10, { deep: 1, off: 275, gap: 28, face: RIGHT }), foot(2, 4, -20, { deep: 1, off: 250, gap: 44, face: RIGHT, files: 16 }), naf(2, 2, 0, { deep: 1, off: 230, gap: 60, face: RIGHT }), foot(2, 3, -280, { delay: 14 }),
        foot(3, 6, -260, { gap: 50, str: 1.25 }), har(3, 5, -240, { gap: 80 }), cav(3, 4, -250, { gap: 130, delay: 10 }), naf(3, 2, -230, { gap: 140 }),
        men(6, -20, { gap: 44 }), men(4, 26, { gap: 46, delay: 26 }), kni(2, 10, { gap: 220 }),
        men(3, 66, { wave: 1, gap: 52, delay: 3 }), kni(2, 66, { wave: 2, gap: 120, delay: 2 }), men(3, 66, { wave: 3, gap: 52, delay: 3, str: 1.4 })
      ],
      art: [{ k: 'onager', x: -90, z: -205 }, { k: 'onager', x: 0, z: -210 }, { k: 'onager', x: 90, z: -205 }, { k: 'treb', x: -45, z: -245, wave: 2 }, { k: 'treb', x: 45, z: -245, wave: 2 }],
      look: {
        ground: ['#c9ab78', '#ead7a8', '#9c8054'], sky: ['#3f86b8', '#ffe2ba'], fog: '#e6d6bc', fogD: 0.0024,
        sun: [-0.72, -0.5, 0.4], sunC: '#fff0d0', amb: '#8c98b8', shadow: '#2b2230', far: 'mountains', farC: '#8f9ab0',
        props: [['rock', 60], ['palm', 40], ['olive', 40], ['scrub', 90]], rows: [['ship', 5, 116, 62]], weather: 'none', dust: '#dcc794', sail: 3
      },
      gear: { ...mamluk, shieldC: '#c8452e', tunic: '#b5762c', coat: '#c4502e' }, allyGear: templar
    },
    {
      id: 'antioch', year: 1268, part: 2,
      name: { et: 'Antiookia', en: 'Antioch' },
      ally: { et: 'Antiookia rüütlid', en: 'Knights of Antioch' }, leader: 'Simon Mansel', roman: 'Baibars',
      story: {
        et: 'Ajaloos ratsutas Simon Mansel oma rüütlitega linnast välja ja löödi tagasi. Mõni päev hiljem, 18. mail 1268, oli Antiookia sultan Baibarsi käes.',
        en: 'In history Simon Mansel rode out of the city with his knights and was beaten back. A few days later, on 18 May 1268, Antioch was in the hands of Sultan Baibars.'
      },
      task: {
        et: 'Baibarsi ratsavägi on kiire. Jões on nad aeglased: taba neid seal. Hoia rüütlite küljed kaitstud.',
        en: 'The cavalry of Baibars is fast. The river slows them down: hit them there. Keep the flanks of the knights safe.'
      },
      win: 0.9, river: { z0: -82, z1: -56 }, slow: [{ z0: -80, z1: -58, cap: 7 }], ford: { z0: -80, z1: -58, k: 0.5 }, zmax: 82,
      waves: [{},
        { msg: { et: '2. laine! Must Ratsanik ületab jõge.', en: 'Wave 2! The Black Rider crosses the river.' }, crate: [-40, 40] },
        { msg: { et: '3. laine! Ratsavägi mõlemal tiival!', en: 'Wave 3! Cavalry on both wings!' }, crate: [44, 40] },
        { msg: { et: 'Viimane laine! Baibars saadab kõik, mis tal on.', en: 'Last wave! Baibars sends everything he has.' }, crate: [0, 54] }],
      lines: [
        cav(0, 5, -150, { gap: 70 }), foot(0, 5, -170, { gap: 52, sp: 3.7 }), har(0, 3, -130, { gap: 120 }),
        rider(1, -40, -200), har(1, 5, -240, { gap: 80 }), foot(1, 5, -265, { gap: 54, sp: 3.7 }), naf(1, 2, -230, { gap: 140 }),
        cav(2, 5, 10, { deep: 1, off: -278, gap: 30, face: LEFT }), cav(2, 5, 10, { deep: 1, off: 278, gap: 30, face: RIGHT }), foot(2, 4, -265, { gap: 60, sp: 3.8, thin: 1, ranks: 6 }), naf(2, 2, -230, { gap: 200, delay: 8 }),
        foot(3, 6, -270, { gap: 52, str: 1.3, sp: 3.7 }), cav(3, 5, -250, { gap: 90, delay: 6 }), har(3, 5, -288, { gap: 90 }), naf(3, 2, -250, { gap: 120 }),
        kni(4, -8, { gap: 76 }), men(5, 8, { gap: 46 }), men(4, 40, { gap: 48, delay: 28 }),
        men(3, 74, { wave: 1, gap: 52, delay: 3 }), kni(2, 74, { wave: 2, gap: 120, delay: 2 }), men(3, 74, { wave: 3, gap: 52, delay: 3, str: 1.4 })
      ],
      art: [{ k: 'onager', x: -70, z: -215 }, { k: 'onager', x: 70, z: -215 }, { k: 'onager', x: 0, z: -222, wave: 1 }],
      look: {
        ground: ['#6f7a3e', '#a3a45e', '#5a5230'], sky: ['#5f97c4', '#fbe3b8'], fog: '#d3d3b4', fogD: 0.0026,
        sun: [0.62, -0.56, 0.5], sunC: '#fff1cf', amb: '#8492a8', shadow: '#1e2418', far: 'mountains', farC: '#7f92a0',
        props: [['rock', 60], ['olive', 90], ['cypress', 50], ['scrub', 130]], rows: [['cwall', 40, 104, 12], ['ctower', 11, 105, 45], ['house', 14, 128, 24], ['house2', 12, 146, 27]], weather: 'none', dust: '#b8ac7a'
      },
      gear: { ...mamluk, shieldC: '#a8231d', tunic: '#d9b23c', coat: '#a83028' }, allyGear: { ...templar, tunic: '#7a2c2a', coat: '#efe8d6', shieldC: '#c3352b' }
    },
    {
      id: 'safed', year: 1266, part: 2,
      name: { et: 'Safed', en: 'Safed' },
      ally: { et: 'Safedi linnus', en: 'Safed castle' }, leader: '?', roman: 'Baibars',
      story: {
        et: 'Ajaloos pidas templirüütlite linnus Safed vastu kuus nädalat, 13. juunist 23. juulini 1266. Kaitsjatele lubati vaba lahkumist, aga lubadust ei peetud.',
        en: 'In history the Templar castle of Safed held out for six weeks, from 13 June to 23 July 1266. The defenders were promised a free exit, but the promise was not kept.'
      },
      task: {
        et: 'Linnus seisab mäe otsas ja vaenlane tuleb kolmest küljest korraga. Lõhu suured kiviheitemasinad enne, kui müür langeb.',
        en: 'The castle stands on a hill, and the enemy comes from three sides at once. Break the big catapults before the wall falls.'
      },
      win: 0.9, zmax: 76,
      waves: [{},
        { msg: { et: '2. laine! Nad ronivad üles vasakult ja paremalt.', en: 'Wave 2! They climb the hill on the left and on the right.' }, crate: [0, 52] },
        { msg: { et: '3. laine! Must Ratsanik ja tulepotid.', en: 'Wave 3! The Black Rider and fire pots.' }, crate: [-50, 46] },
        { msg: { et: 'Viimane laine! Kõigist kolmest küljest!', en: 'Last wave! From all three sides!' }, crate: [50, 46] }],
      lines: [
        foot(0, 6, -128, { gap: 50 }), foot(0, 3, -172, { gap: 70, delay: 18 }), naf(0, 2, -115, { gap: 180 }), har(0, 2, -140, { gap: 260 }),
        foot(1, 4, -30, { deep: 1, off: -240, gap: 44, face: LEFT, files: 16, sp: 3.7 }), foot(1, 4, -30, { deep: 1, off: 240, gap: 44, face: RIGHT, files: 16, sp: 3.7 }), naf(1, 2, 0, { off: 0, gap: 460 }),
        rider(2, 0, -210), foot(2, 5, -250, { gap: 52, str: 1.15 }), naf(2, 4, -235, { gap: 80 }), har(2, 4, -280, { gap: 110 }),
        foot(3, 4, -260, { gap: 54, str: 1.3 }), foot(3, 3, -20, { deep: 1, off: -260, gap: 46, face: LEFT, files: 16, str: 1.2 }), foot(3, 3, -20, { deep: 1, off: 260, gap: 46, face: RIGHT, files: 16, str: 1.2 }), cav(3, 5, -280, { gap: 80, delay: 8 }), naf(3, 2, -240, { gap: 160 }),
        men(6, -12, { gap: 42, str: 1.4 }), men(3, 30, { gap: 60, delay: 30, str: 1.4 }), men(2, 20, { gap: 230, delay: 14, str: 1.4 }),
        men(3, 70, { wave: 1, gap: 52, delay: 3 }), kni(2, 70, { wave: 2, gap: 120, delay: 2 }), men(3, 70, { wave: 3, gap: 52, delay: 3, str: 1.4 })
      ],
      art: [{ k: 'treb', x: -110, z: -205 }, { k: 'treb', x: -36, z: -215 }, { k: 'treb', x: 36, z: -215 }, { k: 'treb', x: 110, z: -205 }, { k: 'onager', x: -190, z: -90, wave: 1 }, { k: 'onager', x: 190, z: -90, wave: 1 }],
      look: {
        ground: ['#7a6a48', '#a89468', '#58482f'], sky: ['#4a4878', '#f3a878'], fog: '#c49a86', fogD: 0.0027,
        sun: [-0.76, -0.4, 0.46], sunC: '#ffc896', amb: '#7c7ca4', shadow: '#1d1622', far: 'highlands', farC: '#6f6a90',
        props: [['rock', 170], ['olive', 60], ['scrub', 150], ['cypress', 26]], rows: [['cwall', 13, 92, 12], ['ctower', 4, 93, 50], ['keep', 1, 114, 1]], weather: 'dust', dust: '#b39f74'
      },
      gear: { ...mamluk, shieldC: '#d9a92e', tunic: '#a8651f', coat: '#d0a030' }, allyGear: templar
    },
    {
      id: 'mansura', year: 1250, part: 2,
      name: { et: 'Mansura', en: 'Mansurah' },
      ally: { et: 'Lõksus rüütlid', en: 'The trapped knights' }, leader: 'Guillaume de Sonnac', roman: 'Baibars',
      story: {
        et: 'Ajaloos tungis rüütlite eelsalk 8. veebruaril 1250 üksi linna ja jäi kitsastes tänavates lõksu. Ligi kolmesajast templirüütlist pääses eluga viis.',
        en: 'In history the first knights rode into the town alone on 8 February 1250 and were trapped in the narrow streets. Of nearly 300 Templars, five came out alive.'
      },
      task: {
        et: 'Rüütlid on tänavatel lõksus. Sõida majadest läbi või lase need mürsuga lahti, siis saavad nad välja. Vaenlane võib tulla iga nurga tagant.',
        en: 'The knights are trapped in the streets. Drive through the houses, or open them with a shell, and the knights can get out. The enemy can come round any corner.'
      },
      win: 0.88, town: { x0: -116, x1: 116, z0: -178, z1: -16, dx: 21, dz: 20, main: 14, gap: 0.34 },
      waves: [{},
        { msg: { et: '2. laine! Mamelukid tulevad tänavaid pidi.', en: 'Wave 2! The Mamluks come down the streets.' }, crate: [-40, 40] },
        { msg: { et: '3. laine! Ratsavägi ümber linna!', en: 'Wave 3! Cavalry around the town!' }, crate: [40, 40] },
        { msg: { et: 'Viimane laine! Noor Baibars juhib ise.', en: 'Last wave! Young Baibars leads in person.' }, crate: [0, 48] }],
      lines: [
        foot(0, 6, -92, { gap: 40, files: 12, ranks: 9, thin: 1, delay: 4 }), foot(0, 4, -150, { gap: 52, files: 12, ranks: 9, thin: 1, delay: 14 }), naf(0, 2, -60, { gap: 150 }), har(0, 2, -60, { gap: 380 }),
        foot(1, 6, -265, { gap: 46, files: 14, ranks: 9, sp: 3.8 }), naf(1, 3, -250, { gap: 90 }), har(1, 4, -150, { gap: 130 }),
        cav(2, 5, -30, { deep: 1, off: -278, gap: 30, face: LEFT }), cav(2, 5, -30, { deep: 1, off: 278, gap: 30, face: RIGHT }), rider(2, 0, -220), foot(2, 4, -275, { gap: 60, files: 14, sp: 3.8 }),
        foot(3, 6, -275, { gap: 48, files: 16, str: 1.35, sp: 3.8 }), cav(3, 4, -260, { gap: 120 }), naf(3, 3, -255, { gap: 100 }), har(3, 4, -240, { gap: 140 }),
        kni(4, -38, { gap: 56, delay: 16, files: 5 }), men(5, 12, { gap: 46, str: 1.3 }), men(3, 46, { gap: 60, delay: 24, str: 1.2 }),
        men(3, 110, { wave: 1, gap: 52, delay: 3 }), kni(2, 110, { wave: 2, gap: 120, delay: 2 }), men(3, 110, { wave: 3, gap: 52, delay: 3, str: 1.4 })
      ],
      art: [{ k: 'onager', x: -60, z: -215 }, { k: 'onager', x: 60, z: -215 }, { k: 'onager', x: -140, z: -200, wave: 1 }, { k: 'onager', x: 140, z: -200, wave: 1 }],
      look: {
        ground: ['#a58a5c', '#cdb584', '#7a633e'], sky: ['#6d93b0', '#f6e2c4'], fog: '#dccbac', fogD: 0.0029,
        sun: [0.56, -0.6, 0.52], sunC: '#fff0d4', amb: '#8a92aa', shadow: '#2a2026', far: 'dunes', farC: '#c9b48c',
        props: [['rock', 30], ['palm', 110], ['scrub', 90]], weather: 'mist', dust: '#cdb88c'
      },
      gear: { ...ayyub, shieldC: '#c23a2c', tunic: '#e2d6b6', coat: '#b2352a' }, allyGear: templar
    },
    {
      id: 'forbie', year: 1244, part: 2,
      name: { et: 'La Forbie', en: 'La Forbie' },
      ally: { et: 'Templirüütlid ja Homs', en: 'The Templars and Homs' }, leader: 'al-Mansur Ibrahim', roman: 'as-Salih Ayyub',
      story: {
        et: 'Ajaloos lõid Egiptuse sultani vägi ja Horezmi ratsanikud siin oktoobris 1244 ristisõdijate ning Damaskuse ja Homsi ühisväge. Pääses vaid 33 templirüütlit.',
        en: 'In history the army of the Egyptian sultan and the Khwarezmian riders beat the crusaders and their allies from Damascus and Homs here in October 1244. Only 33 Templars got away.'
      },
      task: {
        et: 'Lage kõrb ja kümme ratsasalka, kes kunagi ei peatu. Sõida, lase kuulipildujaga ja löö kartetšiga, kui nad pööravad.',
        en: 'Open desert, and riders who never stop. Drive, use the machine gun, and fire canister when they turn.'
      },
      win: 0.9,
      waves: [{},
        { msg: { et: '2. laine! Kaamelid! Terve müür kaameleid!', en: 'Wave 2! Camels! A whole wall of camels!' }, crate: [-46, 30] },
        { msg: { et: '3. laine! Must Ratsanik toob nad selja tagant!', en: 'Wave 3! The Black Rider brings them in from behind!' }, crate: [46, 0] },
        { msg: { et: 'Viimane laine! Liivatormi seest tuleb terve vägi.', en: 'Last wave! A whole army comes out of the sandstorm.' }, crate: [0, 40] }],
      lines: [
        har(0, 7, -140, { gap: 58 }), foot(0, 5, -165, { gap: 54 }), cav(0, 2, -130, { gap: 330 }),
        cam(1, 7, -240, { gap: 56 }), har(1, 4, -260, { gap: 120 }), foot(1, 4, -280, { gap: 62, sp: 3.7 }), naf(1, 2, -220, { gap: 180 }),
        rider(2, 0, 270), har(2, 6, 262, { gap: 76, face: Math.PI }), cav(2, 4, 280, { gap: 100, face: Math.PI, delay: 5 }), foot(2, 4, -275, { gap: 58, sp: 3.7 }),
        foot(3, 6, -275, { gap: 52, str: 1.3, sp: 3.7 }), cam(3, 5, -250, { gap: 84 }), har(3, 6, -230, { gap: 84 }), cav(3, 4, -288, { gap: 120, delay: 6 }), naf(3, 2, -255, { gap: 140 }),
        kni(4, -26, { gap: 84 }), men(6, -4, { gap: 44, str: 1.35 }), men(4, 34, { gap: 50, delay: 26, str: 1.3 }),
        men(3, 120, { wave: 1, gap: 52, delay: 3 }), kni(2, 120, { wave: 2, gap: 120, delay: 2 }), men(3, 120, { wave: 3, gap: 52, delay: 3, str: 1.4 })
      ],
      art: [],
      look: {
        ground: ['#d59a56', '#efc787', '#ad7440'], sky: ['#b8763a', '#ffd79a'], fog: '#eab878', fogD: 0.0036,
        sun: [0.4, -0.66, 0.6], sunC: '#ffe2b0', amb: '#a08a8c', shadow: '#40221c', far: 'dunes', farC: '#dba262',
        props: [['rock', 60], ['scrub', 110], ['palm', 14]], weather: 'sand', dust: '#efc787'
      },
      gear: { ...ayyub, cap: 'fur', helm: '#5e4630', shieldC: '#3f5f8f', tunic: '#4a6a94', coat: '#33527d', trousers: '#6b4a30', flag: '#2c3440' }, allyGear: templar
    },
    {
      id: 'nile', year: 1221, part: 2,
      name: { et: 'Niilus', en: 'The Nile' },
      ally: { et: 'Templirüütlid', en: 'The Templars' }, leader: 'Pierre de Montaigu', roman: 'al-Kamil',
      story: {
        et: 'Ajaloos avas sultan al-Kamil augustis 1221 Niiluse tammid. Vesi lõikas ristisõdijate tee ära ja kogu vägi pidi Egiptusest lahkuma.',
        en: 'In history Sultan al-Kamil opened the dykes of the Nile in August 1221. The water cut the road of the crusaders, and the whole army had to leave Egypt.'
      },
      task: {
        et: 'Öö, muda ja vesi mõlemal pool. Mudas on tank aeglasem, tulepotid ei ole. Ära jää paigale ja lõhu laevadel olevad masinad.',
        en: 'Night, mud, and water on both sides. The mud slows the tank, not the fire pots. Do not stand still, and break the engines on the ships.'
      },
      win: 0.9, mud: 0.82, river: { z0: -96, z1: -62 }, slow: [{ z0: -94, z1: -64, cap: 6 }], ford: { z0: -94, z1: -64, k: 0.55 },
      waves: [{},
        { msg: { et: '2. laine! Tulepotid paremalt ja vasakult!', en: 'Wave 2! Fire pots from the right and the left!' }, crate: [36, 44] },
        { msg: { et: '3. laine! Must Ratsanik lõikab tee ära.', en: 'Wave 3! The Black Rider cuts the road.' }, crate: [-36, 44] },
        { msg: { et: 'Viimane laine! Kogu jõekallas liigub!', en: 'Last wave! The whole river bank is moving!' }, crate: [0, 20] }],
      lines: [
        foot(0, 6, -150, { gap: 50, thin: 1, ranks: 7 }), naf(0, 3, -130, { gap: 110 }), har(0, 2, -120, { gap: 340 }),
        naf(1, 4, -10, { deep: 1, off: -200, gap: 34, face: LEFT }), naf(1, 4, -10, { deep: 1, off: 200, gap: 34, face: RIGHT }), foot(1, 5, -250, { gap: 54 }), foot(1, 3, 10, { deep: 1, off: -262, gap: 44, face: LEFT, files: 16 }),
        rider(2, 0, 268), cav(2, 5, 276, { gap: 80, face: Math.PI }), har(2, 4, 255, { gap: 110, face: Math.PI }), foot(2, 5, -265, { gap: 54, sp: 3.6 }),
        foot(3, 7, -265, { gap: 46, str: 1.25 }), cav(3, 4, -240, { gap: 130 }), naf(3, 4, -235, { gap: 84 }), foot(3, 3, 10, { deep: 1, off: 262, gap: 44, face: RIGHT, files: 16, str: 1.2 }),
        men(6, -14, { gap: 42, str: 1.35 }), men(4, 30, { gap: 48, delay: 24, str: 1.3 }), kni(2, 44, { gap: 170, delay: 20 }),
        men(3, 120, { wave: 1, gap: 52, delay: 3 }), kni(2, 120, { wave: 2, gap: 120, delay: 2 }), men(3, 120, { wave: 3, gap: 52, delay: 3, str: 1.4 })
      ],
      art: [{ k: 'onager', x: -110, z: -79, y: 2.2 }, { k: 'onager', x: 0, z: -79, y: 2.2 }, { k: 'onager', x: 110, z: -79, y: 2.2 }, { k: 'onager', x: -55, z: -200, wave: 2 }, { k: 'onager', x: 55, z: -200, wave: 2 }],
      look: {
        ground: ['#33402f', '#4f5a3e', '#241f18'], sky: ['#0b1730', '#3d5a80'], fog: '#33496a', fogD: 0.0031,
        sun: [0.42, -0.6, 0.62], sunC: '#a9c6ee', amb: '#5d74a4', shadow: '#070c18', far: 'dunes', farC: '#24344e', moon: 1,
        props: [['rock', 20], ['palm', 130], ['reed', 170]], rows: [['ship2', 3, -79, 110]], weather: 'rain', dust: '#5c6650'
      },
      gear: { ...ayyub, shieldC: '#d8b23c', tunic: '#2d6a78', coat: '#2a7688' }, allyGear: templar
    },
    {
      id: 'camp', year: 1189, part: 2,
      name: { et: 'Laager Akko all', en: 'The camp at Acre' },
      ally: { et: 'Templirüütlid', en: 'The Templars' }, leader: 'Gerard de Ridefort', roman: 'Saladin',
      story: {
        et: 'Ajaloos murdsid templirüütlid 4. oktoobril 1189 Saladini parema tiiva, aga jäid siis üksi, ja linna garnison ründas tagant. Suurmeister Gerard de Ridefort sai surma.',
        en: 'In history the Templars broke the right wing of Saladin on 4 October 1189, but then stood alone, and the garrison of the city attacked from behind. Gerard de Ridefort, the Grand Master, was killed.'
      },
      task: {
        et: 'Saladin on ees ja Akko garnison selja taga. Hoia laagri mõlemat külge ja too templirüütlid elusalt tagasi.',
        en: 'Saladin is in front, and the garrison of Acre is behind you. Hold both sides of the camp and bring the Templars back alive.'
      },
      win: 0.9,
      waves: [{},
        { msg: { et: '2. laine! Garnison tuleb selja tagant!', en: 'Wave 2! The garrison comes from behind!' }, crate: [-40, 10] },
        { msg: { et: '3. laine! Saladini mamelukid, mõlemal tiival!', en: 'Wave 3! The Mamluks of Saladin, on both wings!' }, crate: [40, 10] },
        { msg: { et: 'Viimane laine! Must Ratsanik tuleb otse sinu poole!', en: 'Last wave! The Black Rider comes straight at you!' }, crate: [0, 30] }],
      lines: [
        foot(0, 6, -145, { gap: 50, str: 1.1 }), har(0, 5, -120, { gap: 76 }), foot(0, 4, -190, { gap: 58, delay: 16 }),
        foot(1, 6, 235, { gap: 46, face: Math.PI, sp: 3.8 }), naf(1, 3, 215, { gap: 90, face: Math.PI }), cav(1, 3, 262, { gap: 100, face: Math.PI }), har(1, 3, -260, { gap: 130 }),
        cav(2, 6, -40, { deep: 1, off: -276, gap: 28, face: LEFT }), cav(2, 6, -40, { deep: 1, off: 276, gap: 28, face: RIGHT }), foot(2, 5, -265, { gap: 54, str: 1.2 }), naf(2, 2, -240, { gap: 160 }),
        rider(3, 0, -200), foot(3, 6, -275, { gap: 50, str: 1.35, sp: 3.7 }), har(3, 6, -255, { gap: 80 }), cav(3, 5, -288, { gap: 90, delay: 5 }), naf(3, 3, -240, { gap: 110 }),
        kni(5, -34, { gap: 64, delay: 3 }), men(6, -6, { gap: 44, str: 1.35 }), men(5, 52, { gap: 48, delay: 40, face: 0, str: 1.3 }),
        men(3, 34, { wave: 1, gap: 52, delay: 3 }), kni(2, 34, { wave: 2, gap: 120, delay: 2 }), men(3, 34, { wave: 3, gap: 52, delay: 3, str: 1.4 })
      ],
      art: [{ k: 'onager', x: -70, z: -212 }, { k: 'onager', x: 70, z: -212 }, { k: 'onager', x: -60, z: 250, wave: 1 }, { k: 'onager', x: 60, z: 250, wave: 1 }],
      look: {
        ground: ['#b39a62', '#d8c084', '#857043'], sky: ['#4e8ec0', '#fbe8c6'], fog: '#e4d6b4', fogD: 0.0024,
        sun: [0.5, -0.66, 0.5], sunC: '#fff3d6', amb: '#8e96b0', shadow: '#2a221c', far: 'hills', farC: '#a59f8c',
        props: [['rock', 50], ['olive', 30], ['scrub', 120], ['tent2', 44]], rows: [['cwall', 34, 292, 12], ['ctower', 9, 293, 46], ['house2', 14, 315, 24]], weather: 'dust', dust: '#d8c48e'
      },
      gear: { ...ayyub, shieldC: '#e0b43c', tunic: '#2f7a58', coat: '#d7c79a' }, allyGear: templar
    },
    {
      id: 'hattin', year: 1187, part: 2,
      name: { et: 'Hattin', en: 'Hattin' },
      ally: { et: 'Kuninga vägi', en: "The King's army" }, leader: 'Raymond', roman: 'Saladin',
      story: {
        et: 'Ajaloos läks kuninga vägi juulis 1187 läbi kuiva maa ilma veeta. Saladin piiras selle Hattini kahe mäe juures ümber. Raymond murdis väikese salgaga läbi, ülejäänud vägi langes või võeti vangi.',
        en: 'In history the King’s army marched across dry land without water in July 1187. Saladin surrounded it by the two hills of Hattin. Raymond broke out with a small group; the rest of the army fell or was captured.'
      },
      task: {
        et: 'Rohi põleb, vett ei ole ja vaenlane on igal pool. Hoia tulest eemale ja murra tee järveni.',
        en: 'The grass burns, there is no water, and the enemy is everywhere. Stay out of the fire and break a way through to the lake.'
      },
      win: 0.9, fires: 4.5,
      waves: [{},
        { msg: { et: '2. laine! Nad sulgevad ringi.', en: 'Wave 2! They close the ring.' }, crate: [-30, 20] },
        { msg: { et: '3. laine! Vasakult, paremalt ja tagant!', en: 'Wave 3! From the left, the right and behind!' }, crate: [30, 0] },
        { msg: { et: 'Viimane laine! Nende taga on järv. Läbi!', en: 'Last wave! The lake is behind them. Break through!' }, crate: [0, 30] }],
      lines: [
        har(0, 6, -130, { gap: 70 }), foot(0, 6, -160, { gap: 50 }), cav(0, 3, -140, { gap: 170 }),
        har(1, 5, 250, { gap: 90, face: Math.PI }), foot(1, 4, -20, { deep: 1, off: -245, gap: 44, face: LEFT, files: 16 }), foot(1, 4, -20, { deep: 1, off: 245, gap: 44, face: RIGHT, files: 16 }), naf(1, 2, -220, { gap: 150 }),
        cav(2, 4, 0, { deep: 1, off: -278, gap: 32, face: LEFT }), cav(2, 4, 0, { deep: 1, off: 278, gap: 32, face: RIGHT }), foot(2, 4, 240, { gap: 52, face: Math.PI, sp: 3.7 }), har(2, 5, -280, { gap: 90 }), cam(2, 3, -265, { gap: 120 }),
        foot(3, 7, -270, { gap: 47, str: 1.4 }), cav(3, 6, -288, { gap: 74, delay: 5 }), har(3, 6, -250, { gap: 80 }), naf(3, 3, -240, { gap: 110 }),
        kni(5, -18, { gap: 64, delay: 14 }), men(6, 6, { gap: 44, str: 1.3 }), men(5, 44, { gap: 48, delay: 28, str: 1.25 }),
        men(3, 70, { wave: 1, gap: 52, delay: 3 }), kni(2, 70, { wave: 2, gap: 120, delay: 2 }), men(3, 70, { wave: 3, gap: 52, delay: 3, str: 1.4 })
      ],
      art: [],
      look: {
        ground: ['#b58f48', '#dcbd72', '#6a4a26'], sky: ['#7f9ab0', '#ffe9b8'], fog: '#e2c48e', fogD: 0.0031,
        sun: [0.24, -0.86, 0.36], sunC: '#fff2cc', amb: '#92909c', shadow: '#33200f', far: 'highlands', farC: '#a99a82',
        props: [['rock', 150], ['scrub', 240]], rows: [['horn', 1, -330, 1, -150], ['horn', 1, -350, 1, 120]], weather: 'embers', dust: '#d9bd7c'
      },
      gear: ayyub, allyGear: { ...templar, tunic: '#6b5a40', coat: '#e6dcc0', shieldC: '#e9dfc2' }
    },
    {
      id: 'jerus', year: 1187, part: 2,
      name: { et: 'Jeruusalemm', en: 'Jerusalem' },
      ally: { et: 'Templirüütlid', en: 'The Templars' }, leader: 'Balian', roman: 'Saladin',
      story: {
        et: 'Ajaloos andis Balian linna 2. oktoobril 1187 Saladinile üle. Verevalamist ei tulnud: paljud said end vabaks osta ja lahkuda.',
        en: 'In history Balian gave the city to Saladin on 2 October 1187. There was no massacre: many people could buy their freedom and leave.'
      },
      task: {
        et: 'Linn on piiramisrõngas ja sinu kõrval on ainult väike salk templirüütleid. Pea vastu, kuni Tomas ja Layla toovad abi. Siis murra tee väravani.',
        en: 'The city is under siege, and only a small group of Templars stands beside you. Hold on until Tomas and Layla bring help. Then break through to the gate.'
      },
      win: 0.92, zmin: -190, aside: 1,
      waves: [{},
        { msg: { et: '2. laine! Balian avab värava ja ründab linnast!', en: 'Wave 2! Balian opens the gate and attacks from the city!' }, crate: [-40, 44], max: 100 },
        { msg: { et: '3. laine! Saladini ihukaitse. Kus on Tomas ja Layla?', en: 'Wave 3! The guard of Saladin. Where are Tomas and Layla?' }, crate: [40, 44], max: 110, rescue: 0.3 },
        { msg: { et: 'Kaks ratsanikku ühe hobusega! Tomas ja Layla tõid kogu väe!', en: 'Two riders on one horse! Tomas and Layla have brought the whole army!' }, crate: [0, 50], at: 0.45, max: 85, rescue: 0.3 }],
      lines: [
        foot(0, 6, -112, { gap: 50, str: 1.05 }), har(0, 3, -100, { gap: 130 }), naf(0, 2, -90, { gap: 160, delay: 8 }), foot(0, 2, -150, { gap: 90, delay: 22 }),
        foot(1, 4, -30, { deep: 1, off: -245, gap: 44, face: LEFT, files: 16 }), foot(1, 4, -30, { deep: 1, off: 245, gap: 44, face: RIGHT, files: 16 }), cav(1, 4, -140, { gap: 120 }), har(1, 3, -150, { gap: 160 }),
        foot(2, 5, -165, { gap: 56, str: 1.4, ranks: 9 }), cav(2, 6, -150, { gap: 80 }), naf(2, 3, -140, { gap: 120 }), cam(2, 3, 0, { deep: 1, off: 275, gap: 34, face: RIGHT }), har(2, 3, 0, { deep: 1, off: -275, gap: 40, face: LEFT }),
        foot(3, 7, -170, { gap: 48, str: 1.4 }), cav(3, 6, -160, { gap: 84 }), har(3, 6, -145, { gap: 84 }), naf(3, 3, -140, { gap: 130 }),
        kni(3, 4, { gap: 60, str: 1.8 }), men(4, 18, { gap: 44, str: 1.7 }),
        men(4, -186, { wave: 1, gap: 40, face: 0, delay: 2, str: 1.3, ranks: 6 }),
        kni(7, 270, { wave: 3, gap: 56, delay: 0, str: 2, files: 7, ranks: 5, twins: 1 }), men(6, 262, { wave: 3, gap: 46, delay: 0, str: 1.5, sp: 4.4 })
      ],
      art: [{ k: 'treb', x: -120, z: -160 }, { k: 'treb', x: 120, z: -160 }, { k: 'onager', x: -50, z: -168 }, { k: 'onager', x: 50, z: -168 }, { k: 'onager', x: -170, z: -140, wave: 1 }, { k: 'onager', x: 170, z: -140, wave: 1 }],
      look: {
        ground: ['#a68a5c', '#d8bd86', '#715a3a'], sky: ['#5a5f98', '#ffc27c'], fog: '#eebf92', fogD: 0.0023,
        sun: [-0.62, -0.42, -0.52], sunC: '#ffd9a0', amb: '#8a84a8', shadow: '#2a1a22', far: 'hills', farC: '#9a7f86',
        props: [['rock', 110], ['olive', 110], ['cypress', 40], ['scrub', 120]], rows: [['cwall', 48, -214, 12], ['ctower', 13, -215, 46], ['gate', 1, -211, 1], ['david', 1, -236, 1, -88], ['dome', 1, -262, 1, 62], ['sepul', 1, -250, 1, -32], ['house', 24, -236, 21, 6], ['house2', 24, -254, 22], ['house', 22, -272, 24, 9], ['mosque', 1, -252, 1, 104]], weather: 'none', dust: '#d8bd86'
      },
      gear: { ...ayyub, shieldC: '#e0b43c', tunic: '#d7c79a', coat: '#2f7a58' }, allyGear: templar
    }
  ];

  // nerve, aid, sting: see js/sim.js. The test player (test/bot.js) set these values: skill 0 loses each battle, skill 0.5 wins most of them.
  const TUNE = { acre: [1.25, 1.4, 0.45], tripoli: [1.25, 1.35, 0.5], antioch: [1.2, 1.3, 0.55], safed: [1.35, 1.5, 0.32], mansura: [1.45, 1.5, 0.45], forbie: [1.35, 1.65, 0.6], nile: [1.15, 1.6, 0.5], camp: [1.2, 1.3, 0.55], hattin: [1.2, 1.3, 0.7], jerus: [1.35, 2, 0.34] };
  for (const d of T.CRUSADE) { const [nerve, aid, sting] = TUNE[d.id]; d.tune = { nerve, aid, sting }; }

  if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
