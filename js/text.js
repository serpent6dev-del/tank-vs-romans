/* Estonian and English texts of the interface. The story is in story.js. */
(function (root) {
  'use strict';
  root.TVR.TEXT = {
    et: {
      parts: ['1. osa', '2. osa'], names: ['Taevaraud', 'Naela pärast'], wave: 'laine', ammo: 'MOON', hero: 'MUST RATSANIK', twins: 'TOMAS JA LAYLA', fromWave: 'Jätka lainest', wholeB: 'Algusest', hardT: 'Tugevam vastane', hardWhy: 'Vaenlane on kiirem ja visam ning iga tabamus teeb tangile rohkem viga.',
      tap: ['Puuduta, et alustada', 'Parim koos heliga'], click: ['Alustamiseks klõpsa või puuduta', 'Parim koos heliga'],
      sub: 'Taevaraud', lead: 'Leopard 2A6 rändab ajas kümnesse lahingusse, mille Rooma võitis. Oled iga kord nõrgema poolel. Murra Rooma võitlusvaim või võta leegioni kotkas, enne kui liitlased murduvad.',
      first: 'Alusta lugu', go: 'Jätka', list: 'Lahingud', how: 'Kuidas mängida', tell: 'Vaata lugu uuesti', history: 'Ajaloos', prologue: 'Proloog: öö Kaali kraatri ääres', skip: 'Jäta vahele', nextS: 'Edasi', back: 'Tagasi', all: 'Kõik kümme kotkast on käes. Olete kodus.',
      start: 'Tuld!', again: 'Uuesti', next: 'Edasi', menu: 'Lahingud', resume: 'Jätka', paused: 'Paus', bc: 'eKr', ad: 'pKr', lost1: 'Proovi uuesti',
      seats: { com: 'Komandör', drv: 'Juht', load: 'Laadur', gun: 'Sihtur' },
      hows: {
        com: 'Näeb kogu lahingut. Puuduta roomlasi ja torn pöörab sinna. Lohista, et vaadata ringi, ja näpista, et suurendada. Suits kaitseb tanki, „Innusta“ annab liitlastele hoogu.',
        drv: 'Sõidab roomlastest üle. Vasak pöial juhib, parem laseb MG3-ga. Torn pöörab ise lähima vaenlase poole.',
        load: 'Laeb kahuri. Vali mürsk ja lükka see sisse. Kildfugass tabab ringis, kartetš lõikab kitsa koridori kuni 300 meetrini. Vaheta ka MG3 lint.',
        gun: 'Sihib ja tulistab. Lohista või puuduta kohta, kuhu mürsk peab minema. Oranž ring näitab tabamuskohta ja roomlasi, keda see haarab. „Lähim“ pöörab toru lähima vaenlase peale.'
      },
      keys: 'Klaviatuur: kohad 1–4 või Tab. Juht WASD, MG3 tühik. Laadur Q kildfugass, E kartetš, tühik lükkab sisse, R uus lint. Sihtur hiir või WASD, vasak klõps kahur, parem klõps või tühik MG3, C lähim, V suurendus. Komandör klõps, F suits, R innusta. Paus P, heli M.',
      cred: 'Lahingud, väejuhid ja „Ajaloos“ on päris. Meeskond, kotkakandja ja ajaränd on välja mõeldud. Kaali kraater on Saaremaal päriselt olemas.',
      assist: 'Abiline laeb minu eest (aeglasemalt)',
      ff: 'Omade tuli: sinu kahur ja MG3 tabavad ka liitlasi', ffT: 'Omade tuli (friendly fire)', ffWhy: 'Sees: kahur ja MG3 tabavad liitlasi täpselt nagu roomlasi. Väljas: sinu tuli ei tee liitlastele midagi.', set: 'Seaded', soundT: 'Heli', langT: 'Keel', close: 'Sulge', inOwn: 'omasid', versus: 'Rooma', shells: 'mürsku', mg: 'MG3', down: 'maas',
      romeBar: 'Rooma võitlusvaim', tankBar: 'Tank', empty: 'tühi', he: 'kildfugass', can: 'kartetš', loading: 'laeb', belt: 'lint', smoke: 'suits', kmh: 'km/h', on: 'tangil', inHe: 'roomlast ringis', inCan: 'roomlast ees', noGun: 'kahur on tühi', overT: 'üle väljaku',
      bHe: 'Kildfugass', bCan: 'Kartetš', bBelt: 'MG3 lint', bRam: 'Lükka sisse', bGo: 'Sihturi kohale', bFire: 'Tuld!', bLoad: 'Lae', bMg: 'MG3', bSmoke: 'Suits', bRally: 'Innusta', bZoom: 'Suurenda', bNear: 'Lähim',
      coach: ['Puuduta roomlasi. Torn pöörab sinna.', 'Kahur on tühi. Mine laaduri kohale.', 'Vali mürsk.', 'Lükka mürsk sisse.', 'Mine sihturi kohale.', 'Sihi oranž ring roomlastele ja vajuta „Tuld!“', 'Mine juhi kohale.', 'Sõida roomlastest üle ja lase MG3-ga.'],
      m: {
        dry: 'Toru on tühi. Laadur peab laadima!', loaded_he: 'Kildfugass laetud!', loaded_can: 'Kartetš laetud!', beltEnd: 'MG3 lint on otsas. Laadur, uus lint!', beltOk: 'MG3 valmis!', hot: 'MG3 toru on tuline, toruvahetus.',
        climb: 'Roomlased on tangil! Juht raputab maha, komandör laseb suitsu.', fire: 'Tulepott tabas! Juht, liiguta tanki.', rout: 'Kohort põgeneb!', routAlly: 'Liitlaste üksus murdus.', rally: 'Liitlased ründavad uue hooga!', gap: 'Vall on läbi! Gallid tormavad lõhest välja.',
        cavBehind: 'Numiidia ratsavägi tuleb selja tagant!', eleSeen: 'Rooma sõjaelevandid paremal tiival!', cavGerman: 'Caesari germaani ratsavägi jõudis kohale!', relief: 'Gallia abivägi ründab roomlasi tagant!', cavReserve: 'Agricola varuratsavägi tuleb selja tagant!', testudo: 'Nad teevad kilpkonna. Mürsk sinna sisse!', mark: 'Sihtmärk märgitud, torn pöörab.', noSmoke: 'Suitsu enam pole.', cruise: 'Juht hoiab käiku.',
        eagle: 'Kotkas on meie! Rooma vaim murdub, tank saab jõudu.', eagleHint: 'Sinine valgus näitab leegioni kotkast.', needDrv: 'Sõitmiseks istu juhi kohale (2).', muted: 'Heli on väljas. Pausi all saad selle sisse lülitada.', own: 'Omade tuli! Tabasid liitlasi.', crate: 'Laskemoon peal, kiire remont tehtud!', heroIn: 'Must Ratsanik on väljal. Ta annab vaenlasele julgust: löö ta ihukaitse laiali!', heroOut: 'Must Ratsanik tõmbub tagasi! Vaenlase julgus kaob.', low: 'Mürsud on otsas. Juht, too kast!',
        st_com: 'Puuduta roomlasi: torn pöörab sinna.', st_drv: 'Sõida roomlastest üle. MG3 laseb lähimat.', st_load: 'Vali mürsk.', st_gun: 'Oranž ring näitab, kuhu mürsk läheb.'
      },
      won: { zama: 'Kartaago jääb püsti', pydna: 'Falang pidas vastu', silarus: 'Spartacus on vaba', alesia: 'Vercingetorix ei alistu', watling: 'Boudica võidab', graupius: 'Kaledoonia jääb vabaks', sarmi: 'Daakia müür peab', emesa: 'Palmyra jääb püsti', argent: 'Rein jääb piiriks', vesuvius: 'Kümnes kotkas' }, lost: 'Ajalugu ei muutunud',
      wonWhy: 'Rooma taandub ja ajalugu läheb siit teist teed.', whyTank: 'Roomlased said tangi kätte: optika on mudane ja mootor põleb.', whyAlly: 'Liitlased murdusid enne, kui jõudsid neid aidata.',
      r: { down: 'roomlast maas', fled: 'põgenes', best: 'parim lask', track: 'roomikute all', shells: 'mürsku', mg: 'MG3 lasku', ally: 'liitlasi alles', own: 'liitlast sinu tulest', time: 'aeg' }, best: 'Parim', lang: 'English', sound: 'Heli sees', soundOff: 'Heli väljas', full: 'Täisekraan',
      zero: { b: 'Alusta otsast', title: 'Alustad otsast?', lead: 'Kõik võidetud kotkad ja parimad tulemused kustuvad.', text: 'Lugu algab uuesti proloogist. Keel ja heli jäävad samaks. Tagasi võtta seda ei saa.', yes: 'Kustuta ja alusta otsast', no: 'Loobu' }
    },
    en: {
      parts: ['Part 1', 'Part 2'], names: ['Iron from the Sky', 'For Want of a Nail'], wave: 'wave', ammo: 'AMMO', hero: 'THE BLACK RIDER', twins: 'TOMAS AND LAYLA', fromWave: 'Continue from wave', wholeB: 'From the start', hardT: 'Stronger enemy', hardWhy: 'The enemy is faster and tougher, and each hit does more damage to the tank.',
      tap: ['Tap to begin', 'Best with sound on'], click: ['Click or tap to begin', 'Best with sound on'],
      sub: 'Iron from the Sky', lead: 'A Leopard 2A6 travels in time to ten battles that Rome won. You always fight for the weaker side. Break the morale of Rome, or take the eagle of the legion, before your allies break.',
      first: 'Start the story', go: 'Continue', list: 'Battles', how: 'How to play', tell: 'See the story again', history: 'In history', prologue: 'Prologue: a night at the Kaali crater', skip: 'Skip', nextS: 'Next', back: 'Back', all: 'All ten eagles are yours. You are home.',
      start: 'Fire!', again: 'Again', next: 'Continue', menu: 'Battles', resume: 'Continue', paused: 'Paused', bc: 'BC', ad: 'AD', lost1: 'Try again',
      seats: { com: 'Commander', drv: 'Driver', load: 'Loader', gun: 'Gunner' },
      hows: {
        com: 'Sees the whole battle. Tap the Romans and the turret turns there. Drag to look around, pinch to zoom. Smoke protects the tank, “Rally” gives your allies new strength.',
        drv: 'Drives over the Romans. The left thumb steers, the right thumb fires the MG3. The turret turns to the nearest enemy by itself.',
        load: 'Loads the gun. Choose a round and push it home. High explosive hits inside a circle, canister cuts a narrow lane out to 300 metres. Change the MG3 belt too.',
        gun: 'Aims and fires. Drag, or tap the place where the shell must go. The orange ring shows the point of impact and the Romans it will catch. “Nearest” turns the gun to the nearest enemy.'
      },
      keys: 'Keyboard: seats 1–4 or Tab. Driver WASD, MG3 Space. Loader Q high explosive, E canister, Space pushes the round home, R new belt. Gunner mouse or WASD, left click fires, right click or Space MG3, C nearest, V zoom. Commander click, F smoke, R rally. Pause P, sound M.',
      cred: 'The battles, the leaders and the “In history” notes are real. The crew, the eagle bearer and the time travel are made up. The Kaali crater is a real place on the island of Saaremaa.',
      assist: 'A helper loads for me (slower)',
      ff: 'Friendly fire: your gun and MG3 hit your allies too', ffT: 'Friendly fire', ffWhy: 'On: the gun and the MG3 hit the allies in the same way as the Romans. Off: your fire does nothing to the allies.', set: 'Settings', soundT: 'Sound', langT: 'Language', close: 'Close', inOwn: 'allies', versus: 'Rome', shells: 'shells', mg: 'MG3', down: 'down',
      romeBar: 'Roman morale', tankBar: 'Tank', empty: 'empty', he: 'high explosive', can: 'canister', loading: 'loading', belt: 'belt', smoke: 'smoke', kmh: 'km/h', on: 'on the tank', inHe: 'Romans in the ring', inCan: 'Romans in the lane', noGun: 'the gun is empty', overT: 'over the field',
      bHe: 'High explosive', bCan: 'Canister', bBelt: 'MG3 belt', bRam: 'Push home', bGo: 'To the gunner', bFire: 'Fire!', bLoad: 'Load', bMg: 'MG3', bSmoke: 'Smoke', bRally: 'Rally', bZoom: 'Zoom', bNear: 'Nearest',
      coach: ['Tap the Romans. The turret turns there.', 'The gun is empty. Go to the loader.', 'Choose a round.', 'Push the round home.', 'Go to the gunner.', 'Put the orange ring on the Romans and press “Fire!”', 'Go to the driver.', 'Drive over the Romans and fire the MG3.'],
      m: {
        dry: 'The gun is empty. The loader must load!', loaded_he: 'High explosive loaded!', loaded_can: 'Canister loaded!', beltEnd: 'The MG3 belt is empty. Loader, new belt!', beltOk: 'MG3 ready!', hot: 'The MG3 barrel is hot, barrel change.',
        climb: 'Romans on the tank! The driver shakes them off, the commander fires smoke.', fire: 'Fire pot hit! Driver, move the tank.', rout: 'A cohort is running!', routAlly: 'An allied unit broke.', rally: 'The allies attack with new strength!', gap: 'The wall is open! The Gauls pour through the gap.',
        cavBehind: 'Numidian cavalry behind us!', eleSeen: 'Roman war elephants on the right wing!', cavGerman: 'The Germanic cavalry of Caesar is here!', relief: 'The Gallic relief army attacks the Romans from behind!', cavReserve: 'The reserve cavalry of Agricola comes from behind!', testudo: 'They form a testudo. Put a shell into it!', mark: 'Target marked, turret turning.', noSmoke: 'No smoke left.', cruise: 'The driver keeps the speed.',
        eagle: 'The eagle is ours! Roman morale breaks and the tank gets new strength.', eagleHint: 'The blue light shows the eagle of the legion.', needDrv: 'To drive, take the driver’s seat (2).', muted: 'The sound is off. The pause has a switch for it.', own: 'Friendly fire! You hit your allies.', crate: 'Ammunition loaded, quick repair done!', heroIn: 'The Black Rider is on the field and gives the enemy courage: break up the guard!', heroOut: 'The Black Rider falls back! The enemy loses heart.', low: 'No shells left. Driver, get the crate!',
        st_com: 'Tap the Romans: the turret turns there.', st_drv: 'Drive over the Romans. The MG3 fires at the nearest.', st_load: 'Choose a round.', st_gun: 'The orange ring shows where the shell goes.'
      },
      won: { zama: 'Carthage still stands', pydna: 'The phalanx held', silarus: 'Spartacus is free', alesia: 'Vercingetorix does not surrender', watling: 'Boudica wins', graupius: 'Caledonia stays free', sarmi: 'The Dacian wall holds', emesa: 'Palmyra still stands', argent: 'The Rhine stays the border', vesuvius: 'The tenth eagle' }, lost: 'History did not change',
      wonWhy: 'Rome retreats, and history takes another road from here.', whyTank: 'The Romans took the tank: mud on the optics and fire in the engine.', whyAlly: 'The allies broke before you could help them.',
      r: { down: 'Romans down', fled: 'ran away', best: 'best shot', track: 'under the tracks', shells: 'shells', mg: 'MG3 rounds', ally: 'allies left', own: 'allies you hit', time: 'time' }, best: 'Best', lang: 'Eesti', sound: 'Sound on', soundOff: 'Sound off', full: 'Full screen',
      zero: { b: 'Start over', title: 'Start over?', lead: 'All your eagles and best results will be deleted.', text: 'The story starts again with the prologue. Language and sound stay the same. You cannot undo this.', yes: 'Delete and start over', no: 'Cancel' }
    }
  };
})(window);
