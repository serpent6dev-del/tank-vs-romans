/* The ten battles. Rome won each of them in history; the tank fights for the side that lost.
   Data only: the simulation (sim.js) and the renderer (world.js) read these tables.

   A line is one row of equal units:
   { side:0 Rome | 1 allies, kind, n units, files, ranks, z, gap, off (x shift), str (melee strength),
     sp (march speed), delay (s before it moves), wedge, phx (phalanx), bow (stops and shoots) }
   bombs = seconds between rocks from the volcano, river = strip of water, mud = grip of the ground */
(function (root) {
  'use strict';
  const T = (root.TVR = root.TVR || {});

  T.BATTLES = [
    {
      id: 'zama', year: -202,
      name: { et: 'Zama', en: 'Zama' },
      ally: { et: 'Kartaago', en: 'Carthage' }, leader: 'Hannibal', roman: 'Scipio',
      story: {
        et: 'Ajaloos murdis Scipio siin Hannibali. Numiidia ratsavägi tuli tagasi ja lõi Kartaago väele selga.',
        en: 'In history Scipio broke Hannibal here. The Numidian cavalry came back and hit Carthage from behind.'
      },
      task: {
        et: 'Kaitse Hannibali rivi ja murra manipulid. Oota ratsaväge selja tagant.',
        en: 'Guard the line of Hannibal and break the maniples. Expect cavalry from behind.'
      },
      win: 0.88,
      lines: [
        { side: 0, kind: 'leg', n: 8, files: 12, ranks: 8, z: -120, gap: 31, str: 1 },
        { side: 0, kind: 'leg', n: 8, files: 12, ranks: 8, z: -156, gap: 31, off: 15.5, str: 1.1, delay: 45 },
        { side: 0, kind: 'leg', n: 8, files: 12, ranks: 4, z: -200, gap: 31, str: 1.3, delay: 105 },
        { side: 0, kind: 'cav', n: 2, files: 6, ranks: 5, z: -130, gap: 330, delay: 14 },
        { side: 0, kind: 'cav', n: 3, files: 6, ranks: 5, z: 292, gap: 90, delay: 150, face: Math.PI, msg: 'cavBehind', late: 1 },
        { side: 1, kind: 'ele', n: 5, files: 2, ranks: 1, z: -34, gap: 44, off: 22, delay: 8, sx: 9 },
        { side: 1, kind: 'ally', n: 5, files: 20, ranks: 5, z: -8, gap: 42, off: 21, str: 0.8, delay: 20 },
        { side: 1, kind: 'ally', n: 4, files: 20, ranks: 5, z: 26, gap: 42, str: 1, delay: 48 }
      ],
      art: [],
      look: {
        ground: ['#c98f5c', '#e6bd90', '#a8724a'], sky: ['#6f9fc4', '#f3d9b4'], fog: '#ecd0a8', fogD: 0.0026,
        sun: [0.52, -0.55, 0.66], sunC: '#fff0d2', amb: '#8a86a6', shadow: '#3a1f1c', far: 'dunes', farC: '#d6a676',
        props: [['rock', 90], ['scrub', 130], ['palm', 16]], weather: 'dust', dust: '#e6bd90'
      },
      gear: { shield: 'oval', shieldC: '#a51f1c', tunic: '#7f2320', armor: '#6c6963', helm: '#a08250' },
      allyGear: { shield: 'round', shieldC: '#e9e2cf', tunic: '#e4dcc6', armor: '#d9cfb4', helm: '#efe6d0', weapon: 'spear', skin: '#8a5a3c' }
    },
    {
      id: 'pydna', year: -168,
      name: { et: 'Pydna', en: 'Pydna' },
      ally: { et: 'Makedoonia', en: 'Macedon' }, leader: 'Perseus', roman: 'Aemilius Paullus',
      story: {
        et: 'Ajaloos lagunes Makedoonia falang ebatasasel maal ja leegionärid tungisid vahedesse. Rooma tõi kaasa sõjaelevandid.',
        en: 'In history the Macedonian phalanx lost its order on rough ground and the legionaries entered the gaps. Rome brought war elephants.'
      },
      task: {
        et: 'Hoia falangi küljed kaitstud ja peata Rooma elevandid enne, kui nad riviga kokku põrkavad.',
        en: 'Keep the flanks of the phalanx safe and stop the Roman elephants before they hit the line.'
      },
      win: 0.54,
      lines: [
        { side: 0, kind: 'leg', n: 5, files: 20, ranks: 8, z: -135, gap: 40, str: 1.05 },
        { side: 0, kind: 'leg', n: 4, files: 20, ranks: 8, z: -172, gap: 42, str: 1.15, delay: 60 },
        { side: 0, kind: 'leg', n: 2, files: 20, ranks: 8, z: -128, gap: 300, str: 1, wide: 1 },
        { side: 0, kind: 'leg', n: 2, files: 20, ranks: 8, z: -205, gap: 60, str: 1.1, delay: 125 },
        { side: 0, kind: 'ele', n: 4, files: 2, ranks: 1, z: -112, gap: 48, off: 90, delay: 30, sx: 9, msg: 'eleSeen' },
        { side: 0, kind: 'cav', n: 3, files: 6, ranks: 5, z: -190, gap: 170, delay: 85 },
        { side: 1, kind: 'ally', n: 6, files: 16, ranks: 9, z: -12, gap: 29, str: 2.3, delay: 10, phx: 1, sp: 1.3 },
        { side: 1, kind: 'ally', n: 2, files: 16, ranks: 7, z: -2, gap: 214, str: 1, delay: 14, sp: 2.4 }
      ],
      art: [],
      look: {
        ground: ['#a08a48', '#c9b16a', '#76703a'], sky: ['#7aa3c8', '#f7d6a0'], fog: '#e2c795', fogD: 0.0026,
        sun: [0.68, -0.5, 0.52], sunC: '#ffe2ae', amb: '#7f86a0', shadow: '#2c2415', far: 'mountains', farC: '#8d94a8',
        props: [['rock', 60], ['cypress', 60], ['oak', 34], ['scrub', 150]], weather: 'none', dust: '#c2ad7c'
      },
      gear: { shield: 'oval', shieldC: '#a8231d', tunic: '#8b2a22', armor: '#77716a', helm: '#a7894f' },
      allyGear: { shield: 'round', shieldC: '#d9a52e', tunic: '#6a3f8c', armor: '#c9a24a', helm: '#c39a3f', weapon: 'sarissa', skin: '#b88560' }
    },
    {
      id: 'silarus', year: -71,
      name: { et: 'Silarus', en: 'The Silarus' },
      ally: { et: 'Spartacuse vägi', en: 'The army of Spartacus' }, leader: 'Spartacus', roman: 'Crassus',
      story: {
        et: 'Ajaloos langes Spartacus siin. Tema surnukeha ei leitudki ja Crassus lasi 6000 vangi Via Appia äärde risti lüüa.',
        en: 'In history Spartacus fell here. His body was never found, and Crassus crucified 6,000 prisoners along the Via Appia.'
      },
      task: {
        et: 'Orjade väel pole kuhugi taganeda. Vaigista skorpionid ja löö Crassuse kohordid laiali.',
        en: 'The slave army has nowhere to go. Silence the scorpions and scatter the cohorts of Crassus.'
      },
      win: 0.88,
      lines: [
        { side: 0, kind: 'leg', n: 4, files: 20, ranks: 10, z: -122, gap: 52, str: 1.1 },
        { side: 0, kind: 'leg', n: 4, files: 20, ranks: 10, z: -160, gap: 52, off: 20, str: 1.15, delay: 60 },
        { side: 0, kind: 'leg', n: 3, files: 20, ranks: 10, z: -205, gap: 60, str: 1.2, delay: 130 },
        { side: 0, kind: 'cav', n: 2, files: 6, ranks: 5, z: -150, gap: 350, delay: 35 },
        { side: 1, kind: 'ally', n: 5, files: 18, ranks: 7, z: -10, gap: 40, off: 20, str: 0.95, delay: 12, sp: 2.8 },
        { side: 1, kind: 'ally', n: 3, files: 18, ranks: 7, z: 24, gap: 46, off: 23, str: 0.8, delay: 34 },
        { side: 1, kind: 'acav', n: 1, files: 6, ranks: 4, z: 6, gap: 10, off: -120, delay: 20 }
      ],
      art: [
        { k: 'scorp', x: -120, z: -138 }, { k: 'scorp', x: -72, z: -140 }, { k: 'scorp', x: -24, z: -140 },
        { k: 'scorp', x: 26, z: -140 }, { k: 'scorp', x: 76, z: -140 }, { k: 'scorp', x: 122, z: -138 }
      ],
      look: {
        ground: ['#7c6038', '#a58350', '#5b4d2c'], sky: ['#54507a', '#f08a4b'], fog: '#c98258', fogD: 0.0029,
        sun: [0.78, -0.4, 0.48], sunC: '#ffb673', amb: '#6d6488', shadow: '#22121a', far: 'mountains', farC: '#6a5470',
        props: [['rock', 60], ['pine', 40], ['scrub', 150], ['tent', 16]], weather: 'embers', dust: '#a08058'
      },
      gear: { shield: 'scutum', shieldC: '#a81d1d', tunic: '#8a221e', armor: '#67655f', helm: '#8f7a52' },
      allyGear: { shield: 'round', shieldC: '#6d4a2c', tunic: '#94784f', armor: '#6b5238', helm: '#7d6a48', weapon: 'sword', skin: '#b07c55', bare: 1 }
    },
    {
      id: 'alesia', year: -52,
      name: { et: 'Alesia', en: 'Alesia' },
      ally: { et: 'Gallia', en: 'Gaul' }, leader: 'Vercingetorix', roman: 'Caesar',
      story: {
        et: 'Ajaloos ehitas Caesar Alesia ümber kaks vallide ringi: ühe piiratute, teise abiväe vastu. Vercingetorix alistus.',
        en: 'In history Caesar built two rings of walls around Alesia: one against the besieged, one against the relief army. Vercingetorix surrendered.'
      },
      task: {
        et: 'Murra Caesari vall läbi mürsuga või sõida palissaadist läbi. Siis pääsevad gallid välja ja abivägi ründab tagant.',
        en: 'Break the wall of Caesar with a shell, or drive through the palisade. Then the Gauls get out and the relief army attacks from behind.'
      },
      win: 0.94,
      wall: { z: -78, x0: -210, seg: 10, n: 42, tower: 6 },
      slow: [{ z0: -70, z1: -48, cap: 7 }],
      lines: [
        { side: 0, kind: 'leg', n: 6, files: 20, ranks: 9, z: -96, gap: 50, str: 1.1, guard: 1 },
        { side: 0, kind: 'leg', n: 5, files: 20, ranks: 9, z: -135, gap: 58, str: 1.15, guard: 1 },
        { side: 0, kind: 'leg', n: 4, files: 20, ranks: 9, z: -215, gap: 56, off: -30, str: 1.2, delay: 135 },
        { side: 0, kind: 'cav', n: 3, files: 6, ranks: 5, z: -290, gap: 80, off: 150, delay: 170, msg: 'cavGerman' },
        { side: 1, kind: 'ally', n: 6, files: 18, ranks: 7, z: 6, gap: 38, str: 0.95, delay: 6, sp: 2.8 },
        { side: 1, kind: 'ally', n: 4, files: 18, ranks: 7, z: -294, gap: 44, str: 0.9, delay: 110, sp: 3, face: 0, msg: 'relief', relief: 1 }
      ],
      art: [
        { k: 'scorp', x: -145, z: -80, y: 6.4 }, { k: 'scorp', x: -85, z: -80, y: 6.4 }, { k: 'scorp', x: -25, z: -80, y: 6.4 },
        { k: 'scorp', x: 35, z: -80, y: 6.4 }, { k: 'scorp', x: 95, z: -80, y: 6.4 }, { k: 'scorp', x: 155, z: -80, y: 6.4 },
        { k: 'onager', x: -60, z: -160 }, { k: 'onager', x: 60, z: -160 }
      ],
      look: {
        ground: ['#66713f', '#8c9358', '#4d4a2c'], sky: ['#8fa6b4', '#dfe0cf'], fog: '#c3cbbd', fogD: 0.0033,
        sun: [0.6, -0.6, 0.52], sunC: '#fff3da', amb: '#8792a0', shadow: '#1c2118', far: 'hills', farC: '#8c9c84',
        props: [['rock', 40], ['oak', 90], ['scrub', 120], ['tent', 26]], weather: 'mist', dust: '#9c937c'
      },
      gear: { shield: 'scutum', shieldC: '#b3201c', tunic: '#8f231e', armor: '#6e6c68', helm: '#a08a58' },
      allyGear: { shield: 'oval', shieldC: '#3f6b52', tunic: '#4d6a8e', armor: '#7a6a4a', helm: '#8f8f88', weapon: 'sword', skin: '#cf9d78' }
    },
    {
      id: 'watling', year: 61,
      name: { et: 'Watling Street', en: 'Watling Street' },
      ally: { et: 'Britannia', en: 'Britannia' }, leader: 'Boudica', roman: 'Suetonius Paulinus',
      story: {
        et: 'Ajaloos seisis umbes 10 000 roomlast kitsas orus, mets selja taga, ja ründas kiiludena. Boudica vägi jäi omaenda vankrite vahele lõksu.',
        en: 'In history about 10,000 Romans stood in a narrow valley with a forest behind them and attacked in wedges. The army of Boudica was trapped by its own wagons.'
      },
      task: {
        et: 'Murra kiilud enne, kui need jõuavad vankriteni. Vihm on teinud maa poriseks ja tank kiirendab aeglasemalt.',
        en: 'Break the wedges before they reach the wagons. Rain has turned the ground to mud, so the tank accelerates slowly.'
      },
      win: 0.88, mud: 0.72,
      lines: [
        { side: 0, kind: 'leg', n: 5, files: 15, ranks: 15, wedge: 1, z: -128, gap: 48, str: 1.2 },
        { side: 0, kind: 'leg', n: 4, files: 15, ranks: 15, wedge: 1, z: -172, gap: 50, str: 1.2, delay: 55 },
        { side: 0, kind: 'leg', n: 2, files: 20, ranks: 9, z: -210, gap: 90, str: 1.2, delay: 125 },
        { side: 0, kind: 'cav', n: 4, files: 6, ranks: 5, z: -140, gap: 100, delay: 40 },
        { side: 1, kind: 'acav', n: 2, files: 6, ranks: 4, z: -26, gap: 170, delay: 5 },
        { side: 1, kind: 'ally', n: 6, files: 18, ranks: 7, z: -8, gap: 36, str: 0.72, delay: 4, sp: 3.1 },
        { side: 1, kind: 'ally', n: 5, files: 18, ranks: 7, z: 26, gap: 40, off: 20, str: 0.72, delay: 26, sp: 3.1 }
      ],
      art: [
        { k: 'onager', x: -90, z: -196 }, { k: 'onager', x: -30, z: -200 }, { k: 'onager', x: 30, z: -200 }, { k: 'onager', x: 90, z: -196 }
      ],
      look: {
        ground: ['#4a5630', '#6b6a40', '#3b3122'], sky: ['#5c6a74', '#a4aeac'], fog: '#8c9894', fogD: 0.0042,
        sun: [0.42, -0.8, 0.42], sunC: '#d6dde0', amb: '#8c979e', shadow: '#161a16', far: 'hills', farC: '#66766c',
        props: [['rock', 40], ['fir', 260], ['oak', 60], ['scrub', 120], ['wagon', 34]], weather: 'rain', dust: '#7d7667'
      },
      gear: { shield: 'scutum', shieldC: '#b51b1a', tunic: '#8f1e1b', armor: '#83868a', helm: '#9a9a96' },
      allyGear: { shield: 'oval', shieldC: '#2f6f8f', tunic: '#5a4a34', armor: '#c08e6c', helm: '#8a4a22', weapon: 'spear', skin: '#7f8fb0', bare: 1 }
    },
    {
      id: 'graupius', year: 83,
      name: { et: 'Mons Graupius', en: 'Mons Graupius' },
      ally: { et: 'Kaledoonia', en: 'Caledonia' }, leader: 'Calgacus', roman: 'Agricola',
      story: {
        et: 'Ajaloos hoidis Agricola neli ratsasalka varuks ja lõi nendega kaledoonlastele selga. Tacituse järgi langes 10 000 hõimlast ja 360 roomlast.',
        en: 'In history Agricola kept four wings of cavalry back and struck the Caledonians from behind. Tacitus writes that 10,000 of them fell, and 360 Romans.'
      },
      task: {
        et: 'Hoia hõimud mäenõlval koos. Rooma varuratsavägi tuleb selja tagant.',
        en: 'Keep the tribes together on the slope. The Roman reserve cavalry comes from behind.'
      },
      win: 0.88,
      lines: [
        { side: 0, kind: 'leg', n: 6, files: 16, ranks: 8, z: -125, gap: 40, str: 1 },
        { side: 0, kind: 'leg', n: 5, files: 20, ranks: 8, z: -168, gap: 48, str: 1.1, delay: 55 },
        { side: 0, kind: 'leg', n: 3, files: 20, ranks: 10, z: -212, gap: 62, str: 1.25, delay: 120 },
        { side: 0, kind: 'cav', n: 2, files: 6, ranks: 5, z: -135, gap: 300, delay: 10 },
        { side: 0, kind: 'cav', n: 4, files: 6, ranks: 5, z: 288, gap: 80, delay: 120, face: Math.PI, msg: 'cavReserve', late: 1 },
        { side: 1, kind: 'acav', n: 2, files: 6, ranks: 4, z: -30, gap: 150, delay: 4 },
        { side: 1, kind: 'ally', n: 6, files: 18, ranks: 7, z: -6, gap: 37, str: 0.85, delay: 4, sp: 3 },
        { side: 1, kind: 'ally', n: 4, files: 18, ranks: 6, z: 30, gap: 44, off: 20, str: 0.8, delay: 30, sp: 3 }
      ],
      art: [{ k: 'scorp', x: -96, z: -146 }, { k: 'scorp', x: -32, z: -148 }, { k: 'scorp', x: 32, z: -148 }, { k: 'scorp', x: 96, z: -146 }],
      look: {
        ground: ['#5b5a36', '#7a5a62', '#403a26'], sky: ['#46637f', '#f0c98a'], fog: '#b3a9a4', fogD: 0.0031,
        sun: [0.74, -0.42, 0.52], sunC: '#ffd79c', amb: '#77819c', shadow: '#1a1a22', far: 'highlands', farC: '#5a5f7c',
        props: [['rock', 70], ['heather', 230], ['stone', 14], ['fir', 40], ['birch', 40]], weather: 'mist', dust: '#8d8270'
      },
      gear: { shield: 'scutum', shieldC: '#ad1f1b', tunic: '#8a221d', armor: '#8a8d90', helm: '#a39c8a' },
      allyGear: { shield: 'round', shieldC: '#4a6a4c', tunic: '#6a4632', trousers: '#54603f', armor: '#6b5238', helm: 'none', hair: '#a8481c', weapon: 'sword', skin: '#cf9a7c', bare: 1 }
    },
    {
      id: 'sarmi', year: 106,
      name: { et: 'Sarmizegetusa', en: 'Sarmizegetusa' },
      ally: { et: 'Daakia', en: 'Dacia' }, leader: 'Decebalus', roman: 'Traianus',
      story: {
        et: 'Ajaloos lõikas Traianus läbi pealinna veetorud. Decebalus põgenes mägedesse ja võttis endalt elu, kui Rooma ratsanikud ta kätte said.',
        en: 'In history Trajan cut the water pipes of the capital. Decebalus fled to the mountains and took his own life when Roman riders caught him.'
      },
      task: {
        et: 'Vaigista kiviheitemasinad enne, kui müür langeb. Lumes kiirendab tank aeglasemalt.',
        en: 'Silence the catapults before the wall falls. The tank accelerates slowly in the snow.'
      },
      win: 0.88, mud: 0.8,
      lines: [
        { side: 0, kind: 'leg', n: 5, files: 20, ranks: 9, z: -130, gap: 48, str: 1.15 },
        { side: 0, kind: 'leg', n: 4, files: 20, ranks: 9, z: -172, gap: 52, off: 20, str: 1.2, delay: 58 },
        { side: 0, kind: 'leg', n: 3, files: 20, ranks: 10, z: -214, gap: 60, str: 1.25, delay: 125 },
        { side: 0, kind: 'cav', n: 2, files: 6, ranks: 5, z: -150, gap: 340, delay: 45 },
        { side: 1, kind: 'ally', n: 6, files: 16, ranks: 7, z: -8, gap: 37, str: 1.2, delay: 8, sp: 2.9 },
        { side: 1, kind: 'ally', n: 3, files: 18, ranks: 6, z: 30, gap: 50, str: 1.1, delay: 34, sp: 2.9 }
      ],
      art: [
        { k: 'onager', x: -90, z: -188 }, { k: 'onager', x: 0, z: -196 }, { k: 'onager', x: 90, z: -188 },
        { k: 'scorp', x: -70, z: -150 }, { k: 'scorp', x: 0, z: -152 }, { k: 'scorp', x: 70, z: -150 }
      ],
      look: {
        ground: ['#c9d3da', '#eef2f3', '#8d98a3'], sky: ['#4d6480', '#d5dbe0'], fog: '#c3ccd4', fogD: 0.0044,
        sun: [0.62, -0.46, 0.6], sunC: '#ffe9d2', amb: '#8ea0bb', shadow: '#1e2a42', far: 'mountains', farC: '#7f90a8',
        props: [['rock', 50], ['firsnow', 230], ['drift', 60]], rows: [['fort', 13, 78, 12]], weather: 'snow', dust: '#e8edf0'
      },
      gear: { shield: 'scutum', shieldC: '#b01c1c', tunic: '#8c1f1d', armor: '#8b8f94', helm: '#a7a9a8' },
      allyGear: { shield: 'oval', shieldC: '#b8862e', tunic: '#7c7258', trousers: '#5f5644', armor: '#5d5240', helm: '#5b6f7c', weapon: 'falx', skin: '#c99872' }
    },
    {
      id: 'emesa', year: 272,
      name: { et: 'Emesa', en: 'Emesa' },
      ally: { et: 'Palmyra', en: 'Palmyra' }, leader: 'Zenobia', roman: 'Aurelianus',
      story: {
        et: 'Ajaloos lõid Zenobia soomusratsanikud Rooma ratsaväe põgenema, aga läksid neid taga ajades laiali. Aurelianus murdis siis üksi jäänud jalaväe ja viis kuninganna Rooma.',
        en: 'In history the armoured riders of Zenobia beat the Roman cavalry, but lost their order in the chase. Then Aurelian broke the infantry that stood alone, and took the queen to Rome.'
      },
      task: {
        et: 'Vibukütid lasevad kaugelt, kui keegi neid kaitseb. Ära lase Rooma ratsaväel nendeni jõuda.',
        en: 'The archers shoot from far away while somebody protects them. Do not let the Roman cavalry reach them.'
      },
      win: 0.86,
      lines: [
        { side: 0, kind: 'leg', n: 6, files: 20, ranks: 7, z: -132, gap: 44, str: 1.05 },
        { side: 0, kind: 'leg', n: 5, files: 20, ranks: 7, z: -176, gap: 46, str: 1.15, delay: 60 },
        { side: 0, kind: 'leg', n: 2, files: 20, ranks: 10, z: -216, gap: 70, str: 1.3, delay: 125 },
        { side: 0, kind: 'cav', n: 5, files: 6, ranks: 5, z: -116, gap: 72, delay: 6 },
        { side: 1, kind: 'acav', n: 4, files: 6, ranks: 5, z: -30, gap: 78, delay: 4 },
        { side: 1, kind: 'ally', n: 5, files: 20, ranks: 5, z: 2, gap: 44, str: 0.9, delay: 6, bow: 1, sp: 2.4 },
        { side: 1, kind: 'ally', n: 4, files: 20, ranks: 5, z: 34, gap: 46, off: 22, str: 0.9, delay: 40, bow: 1, sp: 2.6 }
      ],
      art: [],
      look: {
        ground: ['#c7a877', '#ead9b4', '#a1805a'], sky: ['#3f78a6', '#ffc79a'], fog: '#efcfae', fogD: 0.0024,
        sun: [0.8, -0.38, 0.46], sunC: '#ffdcae', amb: '#8c88b4', shadow: '#3a2130', far: 'mountains', farC: '#b98a80',
        props: [['rock', 70], ['column', 34], ['palm', 60], ['scrub', 110]], weather: 'dust', dust: '#e6cfa4'
      },
      gear: { shield: 'oval', shieldC: '#a3222c', tunic: '#d9ccb2', trousers: '#7a6a52', armor: '#7d8084', helm: '#9ea2a4' },
      allyGear: { shield: 'none', shieldC: '#1f7f7c', tunic: '#1f7f7c', trousers: '#e2d6b6', armor: '#d9b25a', helm: '#e2c06a', horse: '#c9a860', weapon: 'bow', skin: '#9a6a48' }
    },
    {
      id: 'argent', year: 357,
      name: { et: 'Argentoratum', en: 'Argentoratum' },
      ally: { et: 'Alemannid', en: 'The Alemanni' }, leader: 'Chnodomar', roman: 'Julianus',
      story: {
        et: 'Ajaloos surus Julianus alemannid Reini jõkke. Tuhanded uppusid ja kuningas Chnodomar võeti vangi.',
        en: 'In history Julian pushed the Alemanni into the Rhine. Thousands drowned, and King Chnodomar was captured.'
      },
      task: {
        et: 'Rein on kohe selja taga ja vees liigub tank aeglaselt. Murra Rooma parem ratsatiib, siis ründavad germaani kiilud.',
        en: 'The Rhine is close behind you, and the tank is slow in the water. Break the Roman cavalry on the right wing, and the Germanic wedges will attack.'
      },
      win: 0.88,
      river: { z0: 74, z1: 118 }, slow: [{ z0: 78, z1: 114, cap: 5 }],
      lines: [
        { side: 0, kind: 'leg', n: 5, files: 20, ranks: 8, z: -128, gap: 46, str: 1 },
        { side: 0, kind: 'leg', n: 4, files: 20, ranks: 9, z: -170, gap: 50, off: 20, str: 1.1, delay: 62 },
        { side: 0, kind: 'leg', n: 3, files: 20, ranks: 10, z: -212, gap: 58, str: 1.3, delay: 122 },
        { side: 0, kind: 'cav', n: 5, files: 6, ranks: 5, z: -138, gap: 34, off: 130, delay: 8 },
        { side: 1, kind: 'acav', n: 2, files: 6, ranks: 4, z: -26, gap: 40, off: 120, delay: 6 },
        { side: 1, kind: 'ally', n: 5, files: 11, ranks: 11, wedge: 1, z: -14, gap: 42, str: 1.5, delay: 14, sp: 2.8 },
        { side: 1, kind: 'ally', n: 4, files: 18, ranks: 7, z: 26, gap: 44, off: 20, str: 1.35, delay: 30, sp: 3 }
      ],
      art: [{ k: 'onager', x: -70, z: -200 }, { k: 'onager', x: 70, z: -200 }],
      look: {
        ground: ['#6b6530', '#99803c', '#4a3d22'], sky: ['#35506f', '#f5ae73'], fog: '#d6a884', fogD: 0.003,
        sun: [0.76, -0.36, 0.54], sunC: '#ffc88e', amb: '#7480a4', shadow: '#20182a', far: 'hills', farC: '#6c6a86',
        props: [['rock', 40], ['oakred', 120], ['birch', 70], ['scrub', 130]], weather: 'leaves', dust: '#a08c5c'
      },
      gear: { shield: 'oval', shieldC: '#b52a1c', tunic: '#d6cab0', trousers: '#6d5c48', armor: '#75797d', helm: '#a9aeb2' },
      allyGear: { shield: 'round', shieldC: '#2c6a58', tunic: '#48583f', trousers: '#5b4a38', armor: '#54473a', helm: 'none', hair: '#b06a24', weapon: 'spear', skin: '#d6a582' }
    },
    {
      id: 'vesuvius', year: 552,
      name: { et: 'Vesuuv', en: 'Vesuvius' },
      ally: { et: 'Idagoodid', en: 'The Ostrogoths' }, leader: 'Teia', roman: 'Narses',
      story: {
        et: 'Ajaloos võitles viimane gootide kuningas Teia siin jalgsi kaks päeva. Ta langes, kui vahetas kilpi, milles oli kaksteist oda. Mägi magas siis; siin mängus ta ärkab.',
        en: 'In history Teia, the last king of the Goths, fought here on foot for two days. He fell while he changed a shield with twelve spears in it. The mountain slept then; in this game it wakes.'
      },
      task: {
        et: 'Vesuuv loobib tuliseid kive kõigile. Ära seisa punases rõngas ja võta kümnes kotkas.',
        en: 'Vesuvius throws burning rocks at everybody. Do not stand in a red ring, and take the tenth eagle.'
      },
      win: 0.78, bombs: 3.8,
      lines: [
        { side: 0, kind: 'leg', n: 5, files: 20, ranks: 8, z: -126, gap: 48, str: 1 },
        { side: 0, kind: 'leg', n: 2, files: 20, ranks: 4, z: -150, gap: 90, str: 0.8, delay: 30, bow: 1 },
        { side: 0, kind: 'leg', n: 4, files: 20, ranks: 8, z: -185, gap: 50, str: 1.05, delay: 80 },
        { side: 0, kind: 'leg', n: 3, files: 20, ranks: 10, z: -216, gap: 58, str: 1.25, delay: 130 },
        { side: 0, kind: 'cav', n: 4, files: 6, ranks: 5, z: -140, gap: 110, delay: 34 },
        { side: 1, kind: 'ally', n: 6, files: 18, ranks: 7, z: -10, gap: 38, str: 2.1, delay: 16, sp: 2.4 },
        { side: 1, kind: 'ally', n: 4, files: 18, ranks: 7, z: 26, gap: 44, off: 20, str: 1.9, delay: 36, sp: 2.6 }
      ],
      art: [{ k: 'onager', x: -80, z: -204 }, { k: 'onager', x: 80, z: -204 }, { k: 'scorp', x: -40, z: -150 }, { k: 'scorp', x: 40, z: -150 }],
      look: {
        ground: ['#4a3d38', '#6a5548', '#2a2020'], sky: ['#2b1c2c', '#d8602c'], fog: '#8a4a36', fogD: 0.0032,
        sun: [0.5, -0.5, 0.7], sunC: '#ffb27c', amb: '#7c6680', shadow: '#120a10', far: 'mountains', farC: '#4a2f36', volcano: 1,
        props: [['rock', 150], ['cypress', 40], ['pine', 50], ['scrub', 90]], weather: 'ash', dust: '#6e5c54'
      },
      gear: { shield: 'round', shieldC: '#c2242c', tunic: '#7c2440', trousers: '#4d3a44', armor: '#a3a096', helm: '#b9b4a4' },
      allyGear: { shield: 'round', shieldC: '#d0a03c', tunic: '#34506c', trousers: '#4d4438', armor: '#70757a', helm: '#8b9298', weapon: 'spear', skin: '#d3a583' }
    }
  ];

  if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
