# Tank vs Romans

[![Tank vs Romans](art/share.jpg)](https://serpent6dev-del.github.io/tank-vs-romans/)

**Play in the browser: https://serpent6dev-del.github.io/tank-vs-romans/**

The iron of the Kaali meteorite throws an Estonian Leopard 2A6 back in time. It lands in ten battles that Rome won, always on the side that lost. The way home needs ten Roman eagles.

- Ten missions, from Zama in 202 BC to Vesuvius in 552 AD, with one story from the first to the last.
- Four seats in one tank. The commander marks the target, the driver runs the Romans over and fires the MG3, the loader loads the gun, the gunner fires.
- Made for phones first. It also plays with a mouse and a keyboard.
- English and Estonian. Free, no account, no advertisements. The browser keeps the results on the device.
- The game asks one time if it may send play statistics and error reports. Before a Yes it sends nothing. A report never holds a name. The page “Privacy” in the game says what goes out.
- After the first visit the game also works without a network. On a phone, use "Add to Home screen" for a full-screen icon.

The game shows a lot of blood. The battles are real, but the result with a tank is not.

## Eesti keeles

**Mängi brauseris: https://serpent6dev-del.github.io/tank-vs-romans/**

Kaali meteoriidi raud paiskab Eesti Leopard 2A6 ajas tagasi. Tank satub kümnesse lahingusse, mille Rooma võitis, ja alati kaotaja poolele. Koju saab ainult kümne Rooma kotkaga.

- Kümme missiooni, Zamast (202 eKr) kuni Vesuuvini (552 pKr), ja üks lugu algusest lõpuni.
- Ühes tankis on neli kohta: komandör näitab sihtmärki, juht sõidab roomlased üle ja laseb MG3-st, laadur laeb, sihtur tulistab.
- Tehtud eelkõige telefonile, aga käib ka hiire ja klaviatuuriga.
- Eesti ja inglise keel. Tasuta, ilma konto ja reklaamita. Tulemused jäävad seadmesse.
- Mäng küsib ühe korra, kas see tohib saata mängustatistikat ja veateateid. Enne vastust Jah ei saada see midagi. Nime teates ei ole. Mängu leht „Privaatsus“ ütleb, mis teele läheb.
- Pärast esimest korda töötab mäng ka ilma võrguta.

Mängus on palju verd. Lahingud on päriselt olnud, tankiga tulemus mitte.

## For developers

Plain HTML, CSS and JavaScript without a build step. Open `index.html`, or serve the folder.

| Folder | Content |
| --- | --- |
| `js/` | `sim.js` (rules, runs without graphics), `battles.js`, `world.js` and `models.js` (3D), `story.js`, `text.js`, `main.js` (screens and controls), `splash.js` (the opening), `hub.js` (statistics and error reports, only on the public page), `version.js` |
| `art/` | Story pictures. They are rendered from the models of the game with `tools/art.js` |
| `test/` | `sh test/all.sh` plays all ten battles with a bot in Node. `test/browser/run.js` tests the controls, the opening and the reports in a headless browser |
| `lib/` | [three.js](https://threejs.org) r160, MIT License, see `lib/LICENSE-three.txt` |

Before a publication run `node tools/version.js`. Raise `CACHE` in `sw.js` when a picture or a library changes.

The fonts Barlow and Barlow Condensed (SIL Open Font License) come from Google Fonts.
