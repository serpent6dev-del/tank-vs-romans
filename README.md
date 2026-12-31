# Tank vs Romans

[![Tank vs Romans](art/share.jpg)](https://serpent6dev-del.github.io/tank-vs-romans/)

**Play in the browser: https://serpent6dev-del.github.io/tank-vs-romans/**

The iron of the Kaali meteorite throws an Estonian Leopard 2A6 back in time. It lands in ten battles that Rome won, always on the side that lost. The way home needs ten Roman eagles.

Part two, “For Want of a Nail”: a horseshoe from the sky has lost its ten nails. The tank fights beside the Knights Templar, from the fall of Acre in 1291 back to Jerusalem in 1187.

- Two parts with ten missions each: from Zama in 202 BC to Vesuvius in 552 AD, and from Acre to Jerusalem. Each part has one story from the first mission to the last. Both parts are open from the start.
- In part two the enemy comes in four waves and moves fast: horse archers, camels, men with fire pots, trebuchets and the Black Rider. A battle takes four to five minutes. After a defeat you can go on from the last wave.
- “Stronger enemy” in the settings makes both parts harder.
- Four seats in one tank. The commander marks the target, the driver runs the Romans over and fires the MG3, the loader loads the gun, the gunner fires.
- Friendly fire is your choice, before each battle and in the settings. With it, the gun and the MG3 hit your allies in the same way as the Romans.
- Made for phones first. It also plays with a mouse and a keyboard.
- English and Estonian. Free, no account, no advertisements. The browser keeps the results on the device.
- The game asks one time if it may send play statistics and error reports. Before a Yes it sends nothing, except a report that you send by hand with “Report a problem”. You can write there what went wrong. Do not write your name. The page “Privacy” in the game says what goes out.
- After the first visit the game also works without a network. On a phone, use "Add to Home screen" for a full-screen icon.

The game shows a lot of blood. The battles are real, but the result with a tank is not.

## Eesti keeles

**Mängi brauseris: https://serpent6dev-del.github.io/tank-vs-romans/**

Kaali meteoriidi raud paiskab Eesti Leopard 2A6 ajas tagasi. Tank satub kümnesse lahingusse, mille Rooma võitis, ja alati kaotaja poolele. Koju saab ainult kümne Rooma kotkaga.

2. osa „Naela pärast“: taevarauast hobuseraud on kaotanud kümme naela. Tank võitleb templirüütlite kõrval, Akko langemisest 1291 tagasi kuni Jeruusalemmani 1187.

- Kaks osa, kummaski kümme missiooni: Zamast (202 eKr) Vesuuvini (552 pKr) ja Akkost Jeruusalemmani. Kummalgi osal on üks lugu algusest lõpuni. Mõlemad osad on kohe avatud.
- 2. osas tuleb vaenlane neljas laines ja liigub kiiresti: ratsavibulaskjad, kaamelid, tulepottide viskajad, suured heitemasinad ja Must Ratsanik. Üks lahing kestab neli kuni viis minutit. Pärast kaotust saab jätkata viimasest lainest.
- „Tugevam vastane“ seadetes teeb mõlemad osad raskemaks.
- Ühes tankis on neli kohta: komandör näitab sihtmärki, juht sõidab roomlased üle ja laseb MG3-st, laadur laeb, sihtur tulistab.
- Omade tule (friendly fire) valid ise, enne iga lahingut ja seadetes. Kui see on sees, tabavad kahur ja MG3 ka liitlasi täpselt nagu roomlasi.
- Tehtud eelkõige telefonile, aga käib ka hiire ja klaviatuuriga.
- Eesti ja inglise keel. Tasuta, ilma konto ja reklaamita. Tulemused jäävad seadmesse.
- Mäng küsib ühe korra, kas see tohib saata mängustatistikat ja veateateid. Enne vastust Jah ei saada see midagi peale teate, mille saadad ise nupust „Teata veast“. Sinna saad kirjutada, mis valesti läks. Oma nime ära kirjuta. Mängu leht „Privaatsus“ ütleb, mis teele läheb.
- Pärast esimest korda töötab mäng ka ilma võrguta.

Mängus on palju verd. Lahingud on päriselt olnud, tankiga tulemus mitte.

## For developers

Plain HTML, CSS and JavaScript without a build step. Open `index.html`, or serve the folder.

| Folder | Content |
| --- | --- |
| `js/` | `sim.js` (rules, runs without graphics), `battles.js` and `crusade.js` (the battles of the two parts), `world.js`, `models.js` and `models2.js` (3D), `story.js` and `story2.js`, `text.js`, `faces.js`, `main.js` (screens and controls), `splash.js` (the opening), `hub.js` (statistics and error reports, only on the public page), `version.js` |
| `art/` | Story pictures. They are rendered from the models of the game with `tools/art.js` |
| `test/` | `sh test/all.sh` plays the ten battles of part one with a bot in Node, `PART=2 sh test/all.sh` those of part two. `node test/ff.js` checks friendly fire. `test/browser/run.js` tests the controls, the opening and the reports in a headless browser |
| `lib/` | [three.js](https://threejs.org) r160, MIT License, see `lib/LICENSE-three.txt` |

Before a publication run `node tools/version.js`. Raise `CACHE` in `sw.js` when a picture or a library changes.

The fonts Barlow and Barlow Condensed (SIL Open Font License) come from Google Fonts.
