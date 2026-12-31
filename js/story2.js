/* The story of part two: "For want of a nail". The same beats as in story.js: [who, Estonian, English]; a string changes the picture.
   The battles, their leaders and the notes under "In history" are real. The crew, Tomas, Layla, the Black Rider, the horseshoe and the time travel are made up.
   Time runs backwards here: the tank meets Tomas when he is 64, and he gets younger in each battle. */
(function (root) {
  'use strict';
  const T = (root.TVR = root.TVR || {}), P = T.PEOPLE, S = (T.STORY2 = { intro: {}, outro: {} });

  P.luc = ['Lucius', 'Lucius', 'Viies mees, endine kotkakandja', 'The fifth man, once the eagle bearer'];
  for (const [y, a] of [[1291, 64], [1289, 63], [1268, 52], [1266, 51], [1250, 43], [1244, 40], [1221, 29], [1189, 13], [1187, 12]]) P['tom' + a] = ['Tomas', 'Tomas', a > 20 ? `Templirüütel, ${a}-aastane` : `${a}-aastane`, a > 20 ? `Knight Templar, aged ${a}` : `Aged ${a}`, y];
  P.lay13 = ['Layla', 'Layla', '13-aastane', 'Aged 13']; P.lay12 = ['Layla', 'Layla', '12-aastane', 'Aged 12'];
  P.rid = ['Must Ratsanik', 'The Black Rider', 'Näo ees on hõbemask', 'Behind a silver mask'];
  P.sal = ['Saladin', 'Saladin', 'Egiptuse ja Süüria sultan', 'Sultan of Egypt and Syria'];
  Object.assign(P, {
    acre: ['Guillaume de Beaujeu', 'Guillaume de Beaujeu', 'Templirüütlite suurmeister', 'Grand Master of the Templars'], tripoli: ['Lucia', 'Lucia', 'Tripoli krahvinna', 'Countess of Tripoli'],
    antioch: ['Simon Mansel', 'Simon Mansel', 'Antiookia kaitse juht', 'Constable of Antioch'], safed: ['Linnuse ülem', 'The castellan', 'Safedi linnus', 'Safed castle'],
    mansura: ['Guillaume de Sonnac', 'Guillaume de Sonnac', 'Templirüütlite suurmeister', 'Grand Master of the Templars'], forbie: ['al-Mansur Ibrahim', 'al-Mansur Ibrahim', 'Homsi emiir', 'Emir of Homs'],
    nile: ['Pierre de Montaigu', 'Pierre de Montaigu', 'Templirüütlite suurmeister', 'Grand Master of the Templars'], camp: ['Gerard de Ridefort', 'Gerard de Ridefort', 'Templirüütlite suurmeister', 'Grand Master of the Templars'],
    hattin: ['Raymond', 'Raymond', 'Tripoli krahv', 'Count of Tripoli'], jerus: ['Balian', 'Balian', 'Ibelini isand, linna kaitsja', 'Lord of Ibelin, defender of the city']
  });

  S.prologue = [
    'q1', ['', 'Saaremaa, jaanuar 2027. Karja kirik. Kell on kuus õhtul ja sajab lund.', 'Saaremaa, Estonia, January 2027. Karja church. It is six in the evening, and snow is falling.'],
    ['', 'Meeskonnas on nüüd viis. Viies on Lucius. Kord kandis ta Rooma kotkast. Nüüd kannab ta kohvitermost.', 'There are five in the crew now. The fifth is Lucius. Once he carried the eagle of Rome. Now he carries the coffee flask.'],
    ['drv', 'Miks me tankiga kiriku ees seisame?', 'Why are we standing at a church with a tank?'], ['com', 'Marta ütles, et see on kiire.', 'Marta said that it was urgent.'],
    'q2', ['load', 'Need laemaalingud on ligi seitsesada aastat vanad. Täht. Sõlm. Ja see siin on…', 'These paintings on the ceiling are almost seven hundred years old. A star. A knot. And this one here is…'], ['gun', 'Leopard 2A6.', 'A Leopard 2A6.'],
    ['load', 'Ja selle kõrval on kaks ratsanikku ühe hobuse seljas. See on templirüütlite märk.', 'And beside it, two riders on one horse. That is the sign of the Knights Templar.'],
    ['luc', 'Siin on kiri. „Ma ootan teid, nagu kokku lepitud. Akko, 1291.“', 'There is writing. “I am waiting for you, as we agreed. Acre, 1291.”'], ['com', 'Me pole kellegagi midagi kokku leppinud.', 'We have not agreed anything with anyone.'], ['gun', 'Veel.', 'Yet.'],
    'q3', ['', 'Maalingu all on müüripragu ja selles vana hobuseraud. Kümme naelaauku, mitte ühtegi naela. Raud on soe.', 'Under the painting there is a crack in the wall, and in it an old horseshoe. Ten nail holes and not one nail. The iron is warm.'],
    ['luc', 'Ma tunnen seda rauda. Ärge katsuge seda!', 'I know this iron. Do not touch it!'], ['drv', 'Ma ainult hoian.', 'I am only holding it.'],
    'q4', ['', 'Kirikukell lööb iseenesest. Lumi hakkab sadama ülespoole.', 'The church bell rings by itself. The snow begins to fall upwards.'], ['com', 'Tanki! Kõik!', 'Into the tank! Everyone!'],
    'q5', ['drv', 'Kuhu lumi jäi?', 'Where did the snow go?'], ['gun', 'Meri. Liiv. Sada kiviheitemasinat.', 'Sea. Sand. A hundred catapults.'],
    ['', 'Põlevast linnast jookseb välja vana rüütel ja kallistab Jussi, nagu oleks ta teda terve elu oodanud.', 'An old knight runs out of the burning city and hugs Juss, as if he had waited for him all his life.'],
    ['tom64', 'Juss! Sa jäid hiljaks. Sada neli aastat!', 'Juss! You are late. By one hundred and four years!'], ['drv', 'Boss… kust ta minu nime teab?', 'Boss… how does he know my name?']
  ];

  S.intro.acre = ['acre', ['acre', 'Müür on katki. Aga templirüütlite torn veel seisab ja mina ka.', 'The wall is broken. But the tower of the Templars still stands, and so do I.'],
    ['tom64', 'Ühe hobuse raud tuli lahti. Kümme naela lendasid läbi aja, igaüks ise lahingusse. Kes naela leidis, see võitis. Meie kaotasime kümme korda.', 'A horse lost its shoe. Ten nails flew through time, each into a battle of its own. Whoever found the nail won. We lost ten times.'],
    ['load', '„Naela pärast kadus raud, raua pärast kadus hobune, hobuse pärast kadus ratsanik…“', '“For want of a nail the shoe was lost, for want of a shoe the horse was lost, for want of a horse the rider was lost…”'], ['tom64', 'Mina olen see ratsanik.', 'I am that rider.'],
    ['tom64', 'Võtke naelad tagasi. Iga nael viskab teid ajas tahapoole, kuni Jeruusalemma väravani.', 'Take the nails back. Each one throws you further back in time, all the way to the gate of Jerusalem.'],
    ['drv', 'Ja kust me laskemoona saame?', 'And where do we get ammunition?'], ['tom64', 'Teilt endilt. Te jätsite kastid minu kätte ja ütlesite: hoia kuivas.', 'From yourselves. You left the crates with me and said: keep them dry.']];
  S.outro.acre = ['k1', ['', 'Esimene nael on käes. Mäe otsas seisab ratsanik mustas ja vaatab tanki. Ei ründa. Ainult vaatab.', 'The first nail is theirs. On the hill a rider in black looks at the tank. No attack. Only that look.'],
    ['rid', 'Juss. Marta. Olev. Leitnant. Te olete nooremad, kui ma mäletan.', 'Juss. Marta. Olev. Lieutenant. You are younger than I remember.'], ['com', 'Kes see on?', 'Who is that?'],
    ['tom64', 'Must Ratsanik. Sada aastat oleme teineteise vastu sõdinud. Mitte kordagi pole ta minu pihta lasknud.', 'The Black Rider. For a hundred years we have fought on opposite sides. Not once has that bow been aimed at me.'],
    ['tom64', 'Kui te minuni jõuate, lugege naelad üle.', 'When you reach me, count the nails.'], ['com', 'Sa seisad ju siin.', 'But you are standing here.'], ['tom64', 'Küll te näete.', 'You will see.']];

  S.intro.tripoli = ['tripoli', ['tripoli', 'Kolmest küljest on meri. Neljandast sultan. Laevades on lapsed ja nad vajavad aega.', 'On three sides, the sea. On the fourth, the Sultan. The children are on the ships, and they need time.'], ['luc', 'Teie nimi on Lucia? Minu nimi on Lucius.', 'Your name is Lucia? My name is Lucius.'],
    ['drv', 'Boss, Lucius punastab.', 'Boss, Lucius is blushing.'], ['com', 'Pärast. Olev, hoia rand vaba.', 'Later. Olev, keep the beach clear.']];
  S.outro.tripoli = ['tripoli', ['', 'Viimane laev läheb merele. Keegi ei jäänud maha.', 'The last ship puts to sea. Nobody was left behind.'], ['tom63', 'Tore teid näha! Järgmine kord siis Akkos?', 'Good to see you! Next time in Acre, then?'], ['load', 'Me just käisime seal.', 'We have just been there.'],
    ['tom63', 'Ah nii. Ärge rääkige mulle, kuidas see lõpeb.', 'I see. Do not tell me how it ends.'], ['gun', 'Tema läheb edasi. Meie läheme tagasi.', 'He goes forwards. We go back.']];

  S.intro.antioch = ['antioch', ['antioch', 'Ratsutasin välja, et linna kaitsta. Nüüd on linn seal, Baibars siin ja mina keskel.', 'I rode out to defend the city. Now the city is there, Baibars is here, and I am in the middle.'], ['tom52', 'Baibars liigub kiiremini kui uudised temast.', 'Baibars moves faster than the news about him.'],
    ['drv', 'Viimaks ometi keegi, kes sõidab nagu mina!', 'At last somebody who drives like me!'], ['com', 'Jõgi teeb nad aeglaseks. Seal võtame nad vastu.', 'The river slows them down. That is where we meet them.']];
  S.outro.antioch = ['antioch', ['load', 'Tomas, su habe on pruun! Akkos oli see valge.', 'Tomas, your beard is brown! In Acre it was white.'], ['tom52', 'Akkos? Ma olen viiskümmend kaks. Kuigi sündisin üheksakümmend kolm aastat tagasi.', 'In Acre? I am fifty-two. Although I was born ninety-three years ago.'],
    ['luc', 'Ta on taevarauda katsunud, nagu mina. See teeb aja aeglaseks.', 'He has touched the sky iron, as I did. It makes time slow.'], ['tom52', 'Mitte ainult mina.', 'Not only me.']];

  S.intro.safed = ['safed', ['safed', 'Minu nime pole üheski raamatus. Kirjutage siis vähemalt, et me ei avanud väravat.', 'My name is in no book. Then at least write that we did not open the gate.'], ['load', 'Mis su nimi on?', 'What is your name?'], ['safed', 'Ütlen siis, kui me ellu jääme.', 'I will tell you if we live.'],
    ['gun', 'Kolm külge. Neli suurt heitemasinat.', 'Three sides. Four big catapults.'], ['com', 'Alusta suurimast.', 'Start with the biggest.']];
  S.outro.safed = ['safed', ['safed', 'Mu nimi on Bernard. Kahe r-iga.', 'My name is Bernard. With two r’s.'], ['load', 'Kirjas. Seitsmesaja aasta pärast loeb seda keegi.', 'Written down. Somebody will read it in seven hundred years.'],
    'k1', ['', 'Nool lööb luugi kõrvale. Selle küljes on kiri.', 'An arrow hits beside the hatch. There is a note on it.'], ['rid', '„Küsige Tomaselt, miks ta mu maha jättis.“', '“Ask Tomas why he left me behind.”'], ['com', 'Tomas?', 'Tomas?'], ['tom51', '…Järgmine kord. Ma pean julgust koguma.', '…Next time. I must find my courage.']];

  S.intro.mansura = ['mansura', ['mansura', 'Kuninga vend tahtis üksi võita. Nüüd on kolmsada rüütlit linnas lõksus.', 'The King’s brother wanted to win alone. Now three hundred knights are trapped in the town.'], ['drv', 'Kui kitsad need tänavad on?', 'How narrow are the streets?'], ['mansura', 'Kaks hobust mahub kõrvuti.', 'Two horses, side by side.'],
    ['drv', 'Siis teeme laiemaks.', 'Then we make them wider.'], ['gun', 'Jälle Baibars. Kuusteist aastat noorem. Ta ei tunne meid veel.', 'Baibars again. Sixteen years younger. He does not know us yet.']];
  S.outro.mansura = ['mansura', ['tom43', 'Meid oli kaks. Üks hobune, Täht. Pidime Jeruusalemma abi tooma.', 'There were two of us. One horse, called Star. We had to bring help to Jerusalem.'], ['tom43', 'Öösel tuli raud lahti. Täht komistas. Mina kukkusin ühele poole teed, tema teisele.', 'In the night the shoe came off. Star stumbled. I fell on one side of the road, my friend on the other.'],
    ['tom43', 'Ma otsisin teda hommikuni.', 'I searched until morning.'], ['gun', 'Kui vana sa olid?', 'How old were you?'], ['tom43', 'Kaksteist.', 'Twelve.']];

  S.intro.forbie = ['forbie', ['forbie', 'Ristiretke rüütlid ja mina, Homsi emiir, ühes reas. Meie vanaisad ei usuks seda.', 'Crusader knights and I, the Emir of Homs, in one line. Our grandfathers would not believe it.'], ['com', 'Seal, kust mina tulen, nimetatakse seda liitlasteks.', 'Where I come from, we call that allies.'],
    ['gun', 'Vibulaskjad hobustel. Palju. Ärge jääge seisma.', 'Archers on horses. Many. Do not stand still.'], ['drv', 'Ma pole kunagi seisma jäänud.', 'I have never stood still.'], ['com', 'Karja kiriku ees.', 'At Karja church.'], ['drv', 'Peaaegu mitte kunagi.', 'Almost never.']];
  S.outro.forbie = ['forbie', ['tom40', 'Ma nägin unes, et see lahing läks teisiti. Et meid jäi järele kolmkümmend kolm.', 'I dreamed that this battle went another way. That only thirty-three of us were left.'], ['load', 'See ei olnud uni.', 'That was not a dream.'],
    ['luc', 'Must Ratsanik on samuti noorem. Teid on sama raud puudutanud. Ühel ja samal ööl.', 'The Black Rider is younger too. The same iron touched you both. On the same night.'], ['tom40', '…See ei saa olla. Ma nägin teda kukkumas.', '…It cannot be. I saw that fall.']];

  S.intro.nile = ['nile', ['nile', 'Eile oli siin tee. Täna on siin kalad.', 'Yesterday there was a road here. Today there are fish.'], ['com', 'Juss, snorkel?', 'Juss, the snorkel?'], ['drv', 'Seekord võtsin kaasa.', 'This time I packed it.'], ['nile', 'Sultan avas tammid. Homme pole siin enam midagi, kus seista.', 'The Sultan has opened the dykes. Tomorrow there will be nothing left to stand on.'], ['com', 'Siis lõpetame täna.', 'Then we finish today.']];
  S.outro.nile = ['nile', ['tom29', 'Neljas kord elus, kui te tulete!', 'This is the fourth time in my life that you come!'], ['load', 'Meie jaoks seitsmes.', 'For us it is the seventh.'], ['com', 'Siis on kolm veel ees.', 'Then there are three to go.'],
    'k1', ['rid', 'Leitnant! Kui te mind järgmine kord näete, olen ma laps. Ärge laske.', 'Lieutenant! When you see me next, I will be a child. Do not shoot.'], ['', 'Ratsanik kaob pimedusse. Tornis on äkki väga vaikne.', 'The rider vanishes in the dark. It is suddenly very quiet in the turret.']];

  S.intro.camp = ['camp', ['camp', 'Rünnak! Alati rünnak!', 'Attack! Always attack!'], ['com', 'See plaan on teil juba kaks korda viltu läinud.', 'That plan has already gone wrong for you twice.'], ['camp', 'Kolmas kord on õnnelik.', 'Third time lucky.'], ['gun', 'Ajalugu ütleb, et ei ole.', 'History says it is not.'],
    ['com', 'Olev hoiab ette. Juss, meie hoiame selja tagant. Ja mustas ratsanikku ei puutu keegi!', 'Olev watches the front. Juss, we watch the rear. And nobody touches the rider in black!']];
  S.outro.camp = ['k2', ['', 'Must hobune komistab. Kiiver veereb tolmu.', 'The black horse stumbles. The helmet rolls into the dust.'], ['drv', 'Boss… see on laps.', 'Boss… it is a child.'], ['lay13', 'Teie lubasite, et raud peab vastu!', 'You promised that the shoe would hold!'], ['com', 'Me pole seda veel lubanud.', 'We have not promised that yet.'],
    ['tom13', 'Layla! Ma otsisin sind hommikuni!', 'Layla! I searched for you until morning!'], ['lay13', 'Mina karjusin su nime. Hommikuni.', 'I shouted your name. Until morning.'], ['', 'Kaks last seisavad tolmu sees ja kumbki ei oska midagi öelda. Üks tee. Kaks poolt. Sada aastat.', 'Two children stand in the dust, and neither knows what to say. One road. Two sides. A hundred years.'],
    ['lay13', 'Tehke see korda.', 'Put it right.'], ['gun', 'Teeme.', 'We will.']];

  S.intro.hattin = ['hattin', ['hattin', 'Ma ütlesin neile: ärge minge vee juurest ära. Nüüd on meil kaks mäge, null kaevu ja terve sultani vägi.', 'I told them: do not leave the water. Now we have two hills, no wells and the whole army of the Sultan.'], ['com', 'Kus on lähim vesi?', 'Where is the nearest water?'], ['hattin', 'Järv. Nende selja taga.', 'The lake. Behind them.'],
    ['drv', 'Siis sõidame nendest läbi.', 'Then we drive through them.'], ['load', 'Kui see vägi täna püsti jääb, on Jeruusalemmal keegi, keda appi kutsuda.', 'If this army still stands tonight, Jerusalem has somebody to call for help.']];
  S.outro.hattin = ['k3', ['', 'Vägi joob. Kahe mäe vahelt tuleb valge hobune. Seljas kaks last ja kaheksa veelähkrit.', 'The army drinks. Between the two hills comes a white horse, with two children and eight water skins on its back.'], ['lay12', 'Me tõime vett! Kes teie olete?', 'We have brought water! Who are you?'], ['load', 'Nemad näevad meid esimest korda.', 'For them, this is the first time.'],
    ['tom12', 'See on Täht. Ta kannab meid mõlemaid. Ainult parem esimene raud tuleb kogu aeg lahti.', 'This is Star. She can carry us both. Only the right front shoe keeps coming loose.'], ['', 'Juss vaatab rauda oma peos. Üheksa naela.', 'Juss looks at the iron in his hand. Nine nails.']];

  S.intro.jerus = ['jerus', ['', 'Esimest korda viskab raud neid edasi: kolm kuud. Jeruusalemm on piiramisrõngas.', 'For the first time the iron throws them forwards: three months. Jerusalem is under siege.'], ['tom12', 'Balian saatis meid. Linnas on tuhanded inimesed ja peaaegu mitte ühtegi rüütlit. Hattini vägi ei tea, et linn veel peab.', 'Balian sent us. There are thousands of people in the city and almost no knights. The army of Hattin does not know that the city still holds.'],
    ['lay12', 'Me ratsutame läbi öö ja toome nad siia.', 'We will ride through the night and bring them here.'], ['com', 'Lugege naelad üle.', 'Count the nails.'], ['drv', 'Üheksa. Kümnes on Saladini lipu küljes.', 'Nine. The tenth is on the banner of Saladin.'],
    ['load', '„Naela pärast kadus raud…“ Täna öösel. See ongi see öö!', '“For want of a nail the shoe was lost…” Tonight. This is that night!'],
    'k4', ['', 'Juss keerab Leopardi küljest poldi lahti. See sobib kümnendasse auku.', 'Juss unscrews a bolt from the Leopard. It fits the tenth hole.'], ['drv', 'Poldi pärast ei kao midagi.', 'For want of a bolt, nothing is lost.'],
    ['luc', 'Kui te selle raua ära annate, ei vii enam miski teid koju.', 'If you give this iron away, nothing can take you home.'], ['com', '…Ratsutage, lapsed.', '…Ride, children.'],
    'jerus', ['com', 'Meie hoiame seni linna. Kohad?', 'We hold the city until then. Seats?'], ['drv', 'Juht valmis.', 'Driver ready.'], ['load', 'Laadur valmis.', 'Loader ready.'], ['gun', 'Näen väravat.', 'I see the gate.'], ['luc', 'Lucius valmis. Mida ma tegema pean?', 'Lucius ready. What do I do?'], ['com', 'Hoia termost.', 'Hold the flask.']];
  S.outro.jerus = [
    'r1', ['', 'Päike tõuseb. Täht seisab väravas. Kõik neli rauda on all.', 'The sun rises. Star stands in the gate. All four shoes are on.'], ['lay12', 'See pidas vastu!', 'It held!'],
    ['sal', 'Ma olen võidelnud kuningatega. Ükski neist ei teinud sellist häält.', 'I have fought kings. Not one of them made a noise like that.'], ['sal', 'Linn on sinu. Mida sa selle inimestega teed?', 'The city is yours. What will you do with its people?'],
    ['com', 'Kõik jäävad. Ja igaüks palvetab nii, nagu tahab.', 'Everyone stays. And everyone prays in their own way.'], ['sal', 'Siis kaotasin ma õigele inimesele. Võta. See nael kukkus taevast minu telgi ette.', 'Then I have lost to the right person. Take this. The nail fell from the sky in front of my tent.'],
    'r2', ['', 'Taaveti tornis lehvib templirüütlite must-valge lipp. Jeruusalemm on vaba.', 'The black and white banner of the Templars flies from the Tower of David. Jerusalem is free.'], ['jerus', 'Linna võtmed on templirüütlite käes. Ja mis teist saab?', 'The keys of the city are in the hands of the Templars. And what about you?'],
    ['drv', 'Meie kojutee on hobuse jala all.', 'Our way home is under a horse.'], ['luc', 'Mitte päris. Raual on kümme auku ja kõik on täis. Aga naelu oli kümme. Üks jäi üle.', 'Not quite. The shoe has ten holes, and all of them are full. But there were ten nails. One is left over.'],
    ['luc', 'Mina kandsin seda rauda seitsesada viiskümmend aastat. Koju sain ma siis, kui lahti lasin.', 'I carried this iron for seven hundred and fifty years. I came home when I let go.'],
    'r3', ['com', 'Tomas. Need kastid jäävad sinu kätte. Hoia kuivas.', 'Tomas. These crates stay with you. Keep them dry.'], ['tom12', 'Kas te tulete tagasi?', 'Will you come back?'], ['drv', 'Küll sa näed.', 'You will see.'], ['', 'Juss avab peo. Tänavakivide vahelt hakkab üles sadama lund.', 'Juss opens his hand. Snow begins to rise between the stones of the street.'],
    'r4', ['', 'Karja kirik. Kell on kolm minutit kuus läbi. Laemaaling on muutunud.', 'Karja church. It is three minutes past six. The painting on the ceiling has changed.'],
    ['load', '„Raud pidas. Me sõitsime põhja teid otsima, aga jõudsime seitsesada aastat liiga vara. Kohv oli hea. Tomas ja Layla.“', '“The shoe held. We rode north to find you, but we came seven hundred years too early. The coffee was good. Tomas and Layla.”'], ['com', 'Lucius. Kus termos on?', 'Lucius. Where is the flask?'], ['luc', 'Neil oli pikk tee ees.', 'They had a long way to go.'], ['drv', 'Mul läks midagi silma.', 'I have something in my eye.'],
    'r5', ['', 'Müüripraos on vana hobuseraud. Üheksa naela ja üks Leopardi polt.', 'In the crack of the wall there is an old horseshoe. Nine nails and one bolt from a Leopard.'], ['', 'Templirüütlite pitsatil on kaks ratsanikku ühe hobuse seljas. Miks, selle üle vaidlevad ajaloolased tänaseni.', 'The seal of the Templars shows two riders on one horse. Historians still argue about the reason.'], ['gun', 'Meie teame.', 'We know.']
  ];

  /* The texts of the interface that are different in part two. */
  const E = {
    sub: 'Naela pärast', lead: 'Leopard 2A6 rändab ajas tagasi kümnesse lahingusse, mille templirüütlid kaotasid: Akkost 1291 kuni Jeruusalemmani 1187. Vaenlane tuleb lainetena ja liigub kiiresti. Murra tema võitlusvaim, võta taevaraua nael ja vabasta Jeruusalemm.',
    prologue: 'Proloog: Karja kirik', all: 'Kümme naela on käes. Jeruusalemm on vaba ja teie olete kodus.', versus: 'vastas', romeBar: 'Vaenlase võitlusvaim', inHe: 'vaenlast ringis', inCan: 'vaenlast ees',
    ffWhy: 'Sees: kahur ja MG3 tabavad liitlasi täpselt nagu vaenlasi. Väljas: sinu tuli ei tee liitlastele midagi.',
    cred: 'Lahingud, väejuhid ja „Ajaloos“ on päris. Karja kirik ja selle vanad laemaalingud on Saaremaal päriselt olemas, aga tanki seal pole. Meeskond, Tomas, Layla, Must Ratsanik, hobuseraud ja ajaränd on välja mõeldud. Safedi linnuse ülema nime ei tea keegi, ka selle mõtlesime välja.',
    lost: 'Ajalugu ei muutunud', wonWhy: 'Vaenlane taandub ja ajalugu läheb siit teist teed.', whyTank: 'Vaenlane sai tangi kätte: optika on liiva täis ja mootor põleb.',
    won: { acre: 'Akko peab vastu', tripoli: 'Viimane laev pääses', antioch: 'Antiookia on päästetud', safed: 'Värav jäi kinni', mansura: 'Rüütlid said välja', forbie: 'Liitlased jäid püsti', nile: 'Jõgi ei võitnud', camp: 'Laager on hoitud', hattin: 'Vägi jõudis veeni', jerus: 'Jeruusalemm on vaba' }
  }, N = {
    sub: 'For Want of a Nail', lead: 'A Leopard 2A6 travels back in time through ten battles that the Knights Templar lost: from Acre in 1291 to Jerusalem in 1187. The enemy comes in waves and moves fast. Break their morale, take the nail of sky iron, and free Jerusalem.',
    prologue: 'Prologue: Karja church', all: 'All ten nails are yours. Jerusalem is free, and you are home.', versus: 'against', romeBar: 'Enemy morale', inHe: 'enemies in the ring', inCan: 'enemies in the lane',
    ffWhy: 'On: the gun and the MG3 hit the allies in the same way as the enemy. Off: your fire does nothing to the allies.',
    cred: 'The battles, the leaders and the “In history” notes are real. Karja church and its old ceiling paintings are real too, on the island of Saaremaa, but there is no tank among them. The crew, Tomas, Layla, the Black Rider, the horseshoe and the time travel are made up. Nobody knows the name of the castellan of Safed, so we made that up as well.',
    lost: 'History did not change', wonWhy: 'The enemy retreats, and history takes another road from here.', whyTank: 'The enemy took the tank: sand on the optics and fire in the engine.',
    won: { acre: 'Acre holds', tripoli: 'The last ship got away', antioch: 'Antioch is saved', safed: 'The gate stayed shut', mansura: 'The knights got out', forbie: 'The allies still stand', nile: 'The river did not win', camp: 'The camp is held', hattin: 'The army reached the water', jerus: 'Jerusalem is free' }
  };
  T.TEXT2 = {
    et: { ...E,
      hows: { com: 'Näeb kogu lahingut. Puuduta vaenlasi ja torn pöörab sinna. Lohista, et vaadata ringi, ja näpista, et suurendada. Suits kaitseb tanki, „Innusta“ annab liitlastele hoogu.', drv: 'Sõidab vaenlastest üle ja toob laskemoona: sõida kasti juurde. Vasak pöial juhib, parem laseb MG3-ga.', gun: 'Sihib ja tulistab. Lohista või puuduta kohta, kuhu mürsk peab minema. Oranž ring näitab tabamuskohta ja vaenlasi, keda see haarab. „Lähim“ pöörab toru lähima vaenlase peale.' },
      r: { down: 'vaenlast maas' }, zero: { lead: 'Kõik võidetud kotkad, naelad ja parimad tulemused kustuvad.' },
      m: { climb: 'Vaenlased on tangil! Juht raputab maha, komandör laseb suitsu.', rout: 'Vaenlase salk põgeneb!', eagle: 'Taevaraua nael on meie! Vaenlase vaim murdub, tank saab jõudu.', eagleHint: 'Sinine valgus näitab taevaraua naela.', gap: 'Müür langes!', st_com: 'Puuduta vaenlasi: torn pöörab sinna.', st_drv: 'Sõida vaenlastest üle. MG3 laseb lähimat.' },
      coach: ['Puuduta vaenlasi. Torn pöörab sinna.', 'Kahur on tühi. Mine laaduri kohale.', 'Vali mürsk.', 'Lükka mürsk sisse.', 'Mine sihturi kohale.', 'Sihi oranž ring vaenlastele ja vajuta „Tuld!“', 'Mine juhi kohale.', 'Sõida vaenlastest üle ja lase MG3-ga.'] },
    en: { ...N,
      hows: { com: 'Sees the whole battle. Tap the enemy and the turret turns there. Drag to look around, pinch to zoom. Smoke protects the tank, “Rally” gives your allies new strength.', drv: 'Drives over the enemy and gets ammunition: drive to the crate. The left thumb steers, the right thumb fires the MG3.', gun: 'Aims and fires. Drag, or tap the place where the shell must go. The orange ring shows the point of impact and the enemies it will catch. “Nearest” turns the gun to the nearest enemy.' },
      r: { down: 'enemies down' }, zero: { lead: 'All your eagles, nails and best results will be deleted.' },
      m: { climb: 'Enemies on the tank! The driver shakes them off, the commander fires smoke.', rout: 'An enemy unit is running!', eagle: 'The nail of sky iron is ours! Enemy morale breaks and the tank gets new strength.', eagleHint: 'The blue light shows the nail of sky iron.', gap: 'The wall is down!', st_com: 'Tap the enemy: the turret turns there.', st_drv: 'Drive over the enemy. The MG3 fires at the nearest.' },
      coach: ['Tap the enemy. The turret turns there.', 'The gun is empty. Go to the loader.', 'Choose a round.', 'Push the round home.', 'Go to the gunner.', 'Put the orange ring on the enemy and press “Fire!”', 'Go to the driver.', 'Drive over the enemy and fire the MG3.'] }
  };
  T.textOf = (lang, part) => { const a = T.TEXT[lang], b = part === 2 ? T.TEXT2[lang] : {}, o = { ...a, ...b }; for (const k of ['hows', 'r', 'zero', 'm', 'won']) o[k] = { ...a[k], ...b[k] }; return o; };
})(window);
