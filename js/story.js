/* The story: "Iron from the sky". A beat is [who, Estonian, English]; who '' is the narrator. A string changes the picture (art/<name>.webp).
   The battles, the people who lead them and the notes under "In history" are real. The crew, the eagle bearer and the time travel are made up. */
(function (root) {
  'use strict';
  const T = (root.TVR = root.TVR || {});

  T.PEOPLE = {
    com: ['Leitnant Tamm', 'Lieutenant Tamm', 'Komandör', 'Commander'], drv: ['Juss', 'Juss', 'Juht', 'Driver'], load: ['Marta', 'Marta', 'Laadur', 'Loader'], gun: ['Olev', 'Olev', 'Sihtur', 'Gunner'],
    aq: ['Kotkakandja', 'The Eagle Bearer', '', ''], radio: ['Raadio', 'Radio', '', ''],
    zama: ['Hannibal', 'Hannibal', 'Kartaago väejuht', 'General of Carthage'], pydna: ['Perseus', 'Perseus', 'Makedoonia kuningas', 'King of Macedon'], silarus: ['Spartacus', 'Spartacus', 'Vaba mees', 'A free man'],
    alesia: ['Vercingetorix', 'Vercingetorix', 'Gallide ülempealik', 'Chief of the Gauls'], watling: ['Boudica', 'Boudica', 'Iceenide kuninganna', 'Queen of the Iceni'], graupius: ['Calgacus', 'Calgacus', 'Kaledooniate pealik', 'Chief of the Caledonians'],
    sarmi: ['Decebalus', 'Decebalus', 'Daakia kuningas', 'King of Dacia'], emesa: ['Zenobia', 'Zenobia', 'Palmyra kuninganna', 'Queen of Palmyra'], argent: ['Chnodomar', 'Chnodomar', 'Alemannide kuningas', 'King of the Alemanni'], vesuvius: ['Teia', 'Teia', 'Gootide kuningas', 'King of the Goths']
  };

  const S = (T.STORY = { intro: {}, outro: {} });
  S.prologue = [
    'p1', ['', 'Saaremaa, november 2026. Kell on 03.12 ja käib öise õppuse viimane tund.', 'Saaremaa, Estonia, November 2026. It is 03:12, the last hour of a night exercise.'],
    ['', 'Laenatud Leopard 2A6 ja neli reservväelast ootavad hommikut Kaali kraatri serval.', 'A borrowed Leopard 2A6 and four reservists wait for the morning at the edge of the Kaali crater.'],
    ['com', 'Tund aega veel. Keegi midagi ei lõhu.', 'One more hour. Nobody breaks anything.'], ['drv', 'Ma ainult parkisin.', 'I only parked.'],
    'p2', ['', 'Vasaku roomiku all on rauatükk. See kukkus siia taevast umbes 3500 aastat tagasi.', 'Under the left track lies a lump of iron. It fell here from the sky about 3,500 years ago.'],
    ['load', 'Boss, ma õpin arheoloogiat. Sellel raual on ladinakeelne kiri. Rooma linna polnud siis veel olemaski!', 'Boss, I study archaeology. There is Latin on this iron. The city of Rome did not even exist back then!'],
    ['load', '„Kümme kotkast, üks raud.“ Ja miks see soe on?', '“Ten eagles, one iron.” And why is it warm?'], ['gun', 'Pane see tagasi.', 'Put it back.'],
    'p3', ['', 'Siis lõi välk antenni.', 'Then lightning struck the antenna.'],
    'p4', ['drv', 'Kuhu Saaremaa jäi?', 'Where did Saaremaa go?'], ['com', 'Kõik kohtadele. Olev, mida sa näed?', 'Everyone to your seats. Olev, what do you see?'], ['gun', 'Elevante.', 'Elephants.'],
    'p5', ['', 'Üle välja seisab Rooma leegion. Selle kotkas helendab sama sinist valgust nagu rauatükk tornis.', 'Across the plain stands a Roman legion. Its eagle glows with the same blue light as the iron in the turret.'],
    ['load', 'Nad on taevarauast teinud kümme kotkast! Leegion, mis sellist kannab, ei kaota kunagi.', 'They have made ten eagles from the sky iron! A legion that carries one never loses.'],
    ['com', 'Ja kui me kotka ära võtame?', 'And if we take the eagle?'], ['load', 'Siis jätkub jõudu üheks hüppeks. Kümme kotkast viivad meid koju.', 'Then we have the power for one jump. Ten eagles take us home.']
  ];

  S.intro.zama = ['zama', ['', 'Hannibal on Scipio leegionide vastu üksi. Kuni tänaseni.', 'Hannibal stands alone against the legions of Scipio. Until today.'], ['zama', 'Minu elevandid ei karda midagi. Sinu raudelevanti nad kardavad.', 'My elephants fear nothing. They fear your iron elephant.'], ['com', 'Siis hoidke nad roomikute eest ära.', 'Then keep them away from the tracks.'], ['load', 'Kotkas on tagumises rivis, seal, kus paistab sinine valgus.', 'The eagle is in the rear line, where you see the blue light.']];
  S.outro.zama = ['p5', ['', 'Esimene kotkas on tornis. Raud hakkab sumisema.', 'The first eagle is in the turret. The iron begins to hum.'], ['aq', 'Ma nägin sind, raudne loom. Me kohtume veel.', 'I saw you, iron beast. We will meet again.'], ['com', 'Kes see oli?', 'Who was that?'], ['gun', 'Kotkakandja. Ta ei jooksnud.', 'The eagle bearer. He did not run.']];

  S.intro.pydna = ['pydna', ['pydna', 'Falang on müür. Aga igal müüril on kaks otsa.', 'The phalanx is a wall. But every wall has two ends.'], ['drv', 'Meil on kuuskümmend tonni müüri juurde anda. Kumba otsa?', 'We can add sixty tonnes of wall. Which end?'], ['com', 'Mõlemasse. Ja vaadake paremale, Rooma tõi ka elevandid.', 'Both. And watch the right, Rome has brought elephants too.']];
  S.outro.pydna = ['p5', ['aq', 'Kolmkümmend neli aastat olen ma sind otsinud.', 'For thirty-four years I have searched for you.'], ['load', 'Ta pole päevagi vanemaks jäänud!', 'He is not one day older!'], ['gun', 'Meie ka mitte.', 'Neither are we.']];

  S.intro.silarus = ['silarus', ['silarus', 'Nad andsid mulle mõõga, et ma sureksin nende lõbuks. Sellest oli neil kahju.', 'They gave me a sword so that I would die for their fun. They regretted it.'], ['com', 'Kui palju teil vabu mehi on?', 'How many free men do you have?'], ['silarus', 'Kõik.', 'All of them.']];
  S.outro.silarus = ['silarus', ['', 'Via Appia äärde ei panda püsti ühtegi risti.', 'Not one cross will stand along the Via Appia.'], ['silarus', 'Kuhu te nüüd lähete?', 'Where will you go now?'], ['com', 'Koju. Ringiga.', 'Home. The long way round.']];

  S.intro.alesia = ['alesia', ['alesia', 'Caesar ehitas müüri minu ümber. Siis ehitas ta teise müüri iseenda ümber.', 'Caesar built a wall around me. Then he built another wall around himself.'], ['drv', 'Ehk siis vang on hoopis tema?', 'So he is the prisoner?'], ['com', 'Kohe on. Olev, tee meile uks.', 'He will be. Olev, make us a door.'], ['gun', 'Kui laiat?', 'How wide?']];
  S.outro.alesia = ['p5', ['aq', 'Neli kotkast. Sa ei tea, mida sa teed. Ilma nendeta Rooma sureb.', 'Four eagles. You do not know what you are doing. Without them Rome dies.'], ['load', 'Ta räägib minuga. Raua kaudu.', 'He is talking to me. Through the iron.'], ['drv', 'Ütle talle, et me oleme tööl.', 'Tell him we are at work.']];

  S.intro.watling = ['watling', ['watling', 'Nad võtsid mu maa ja piitsutasid mind. Täna maksavad nad selle eest.', 'They took my land and whipped me. Today they pay for it.'], ['drv', 'Vihm ja muda! Lõpuks ometi nagu kodus.', 'Rain and mud! At last it feels like home.'], ['com', 'Hoia hoogu, Juss. Mudas me seisma ei jää.', 'Keep up the speed, Juss. We do not stop in the mud.']];
  S.outro.watling = ['watling', ['watling', 'Mis su sõjavankri nimi on?', 'What is the name of your chariot?'], ['com', 'Leopard.', 'Leopard.'], ['', 'Viies kotkas on tornis. Esimest korda krabiseb kodune raadio.', 'The fifth eagle is in the turret. For the first time the radio from home crackles.'], ['radio', '…Kotkas Üks, siin staap. Kas kuulete? Kotkas Üks…', '…Eagle One, this is control. Do you hear me? Eagle One…']];

  S.intro.graupius = ['graupius', ['graupius', 'Nad teevad kõrbe ja nimetavad seda rahuks.', 'They make a desert and call it peace.'], ['load', 'Selle lause pärast sain ma eksamil viie!', 'I got top marks for that sentence in an exam!'], ['com', 'Siis vaatame nüüd, kuidas see päriselt lõpeb.', 'Then let us see how it really ends.']];
  S.outro.graupius = ['graupius', ['', 'Kuues kotkas. Põhjataevasse tekib pragu ja selle taga paistab mets, kraater ja öine õppus.', 'The sixth eagle. A crack opens in the northern sky, and behind it are a forest, a crater and a night exercise.'], ['drv', 'Ma näen meie kohvitermost!', 'I can see our coffee flask!'], ['com', 'Neli veel.', 'Four more.']];

  S.intro.sarmi = ['sarmi', ['sarmi', 'Rooma lõikas läbi minu veetorud. Lund ei saa ta läbi lõigata.', 'Rome has cut my water pipes. It cannot cut the snow.'], ['drv', 'Viisteist kraadi külma. Mootor läks käima nagu alati: vandudes.', 'Fifteen below zero. The engine started as always: with swearing.'], ['com', 'Kõigepealt kiviheitemasinad. Siis kotkas.', 'First the catapults. Then the eagle.']];
  S.outro.sarmi = ['sarmi', ['sarmi', 'Võtke kotkas. Kulla jätan ma endale.', 'Take the eagle. I keep the gold.'], ['aq', 'Kolm veel, raudne loom. Siis oleme mõlemad vabad.', 'Three more, iron beast. Then we are both free.'], ['load', 'Mõlemad? Mida ta sellega mõtleb?', 'Both? What does he mean?']];

  S.intro.emesa = ['emesa', ['emesa', 'Kuninganna ei põgene. Kuninganna valib parema koha.', 'A queen does not flee. A queen chooses a better position.'], ['com', 'Ta meeldib mulle.', 'I like her.'], ['gun', 'Soomusratsanikud. Nagu meie, ainult kaeraga.', 'Armoured riders. Like us, but they run on oats.']];
  S.outro.emesa = ['emesa', ['emesa', 'Jää siia. Ma annan sulle linna.', 'Stay here. I will give you a city.'], ['com', 'Tänan, aga mul on õppus pooleli.', 'Thank you, but I have an exercise to finish.'], ['drv', 'Terve linna, boss! Tänavatega!', 'A whole city, boss! With streets!']];

  S.intro.argent = ['argent', ['argent', 'Rein on mu selja taga. Ma ei uju.', 'The Rhine is behind me. I do not swim.'], ['drv', 'Meie ka mitte. Snorkel jäi Saaremaale.', 'Neither do we. The snorkel is on Saaremaa.'], ['load', 'Kotkakandja on siin. Ma tunnen seda läbi raua.', 'The eagle bearer is here. I feel it through the iron.']];
  S.outro.argent = ['p5', ['aq', 'Ma olin kakskümmend, kui ma selle raua leidsin. Ma olen siiani kakskümmend.', 'I was twenty when I found this iron. I am still twenty.'], ['aq', 'Viimane kotkas on tulise mäe all. Tule.', 'The last eagle is under the mountain of fire. Come.'], ['load', 'Ta ei taha Roomat päästa. Ta tahab, et see lõpeks.', 'He does not want to save Rome. He wants it to end.']];

  S.intro.vesuvius = ['vesuvius', ['', 'Kümnes kotkas. Raud kutsub mäge ja mägi ärkab.', 'The tenth eagle. The iron calls the mountain, and the mountain wakes.'], ['vesuvius', 'Olen gootide viimane kuningas. Mu kilbis on kaksteist oda ja ma jõuan seda vaevu tõsta.', 'I am the last king of the Goths. There are twelve spears in my shield and I can hardly lift it.'], ['com', 'Pane see maha. Nüüd on meie kord. Kohad?', 'Put it down. It is our turn now. Seats?'], ['drv', 'Juht valmis.', 'Driver ready.'], ['load', 'Laadur valmis.', 'Loader ready.'], ['gun', 'Näen teda.', 'I see him.']];
  S.outro.vesuvius = [
    'f1', ['', 'Väli jääb vait. Kotkakandja tuleb ise tanki juurde.', 'The field goes quiet. The eagle bearer walks up to the tank by himself.'], ['aq', 'Seitsesada viiskümmend aastat kandsin ma Roomat. See on raske.', 'For seven hundred and fifty years I have carried Rome. It is heavy.'], ['com', 'Pane see siis maha. Kohti on meil neli, aga küll me mahume.', 'Then put it down. We have four seats, but we will make room.'],
    'f2', ['', 'Kümme kotkast sulavad üheks rauaks. Aeg rebeneb ja raud kukub august läbi esimesena.', 'Ten eagles melt into one iron. Time tears open, and the iron falls through the hole first.'],
    'f3', ['', 'Saaremaa, umbes 3500 aastat varem. Taevast langeb tulekera.', 'Saaremaa, about 3,500 years earlier. A ball of fire falls from the sky.'], ['load', 'Kaali meteoriit… See olime meie.', 'The Kaali meteorite… It was us.'],
    'f4', ['', 'Saaremaa, november 2026. Kell on 03.15.', 'Saaremaa, November 2026. It is 03:15.'], ['radio', 'Kotkas Üks, te olite kolm minutit kadunud. Kus te käisite?', 'Eagle One, you were gone for three minutes. Where have you been?'], ['com', 'Luurel.', 'On reconnaissance.'], ['drv', 'Boss, meil on üks mees üle.', 'Boss, we have one man too many.'], ['aq', 'Salve.', 'Salve.'],
    'f5', ['', 'Samal hommikul leiti Rooma muuseumi keldrist mosaiik, mida keegi seletada ei oska.', 'The same morning a mosaic was found in the cellar of a museum in Rome. Nobody can explain it.']
  ];
})(window);
