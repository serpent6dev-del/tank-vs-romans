/* Play statistics and error reports for the maker of the game, the same agreement as in the other games of Serpent 6 Dev.
   Nothing goes out before the player says Yes, except a report that the player sends by hand. A No costs nothing, and the game does not ask again. A later No deletes the player number here
   and asks the table to delete its records. A report has no player number and no name. It has a text of the player only when the player writes one.
   It works only on the public page. A copy on another address, or a file, has no question and sends nothing.
   For a test on this computer: index.html?api=http://localhost:8799/exec
   In the storage of the browser, all with "tvr." first: stats (the answer), statsq (waiting records), statscur (the battle that runs),
   repq (waiting reports), repseen (sent today), replive (the battle that runs, for a report after a crash). */
(function (root) {
  'use strict';
  const T = (root.TVR = root.TVR || {}), GAME = 'tvr', HOME = 'serpent6dev-del.github.io', MAIL = 'serpent6dev@gmail.com';
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]api=(http:\/\/(?:localhost|127\.0\.0\.1):\d+\/\w+)/.exec(location.search);
  const API = local ? local[1] : location.hostname === HOME ? 'https://script.google.com/macros/s/AKfycbxH54RervLMGeGIwHa9Jw0lzpweIzuDgK1d-l5Wd1uEiLXVwsvWR4iZR8gIfbsuBAaz/exec' : '';
  const ASK = 2, MAX = 200, BATCH = 20, KEEP = 15, TRAIL = 80, QUEUE = 12, QUEUE_CHARS = 400000, PER_RUN = 12, FILE_CHARS = 120000, SLOW_FPS = 12, SLOW_FOR = 20, FREEZE = 5, LIVE = 5, SAY = 300;
  const WHY = ['control', 'sound', 'look', 'text', 'slow', 'hard', 'easy', 'other'];

  const STR = {
    en: {
      title: 'Statistics and error reports', ask: 'May the game send play statistics and error reports? Your name is not in them.',
      whys: 'They show the maker of the game which battles are too hard or too easy, and which errors to repair.',
      what: 'Statistics: a random player number, the day, the version and the language of the game, the battle, its result and your playing time.',
      error: 'An error report: the error, the type of your device, your last taps in the game, the state of the battle and a small picture of it. It has no player number.',
      no13: 'Are you younger than 13? Then select No.', later: 'With a No the game works the same. You can change the answer under “How to play”.',
      yes: 'Yes', no: 'No', more: 'Privacy', report: 'Report a problem', close: 'Close', back: 'Back',
      lead: 'What is wrong?', say: 'Write what went wrong (if you want)', sayHint: 'What did you do, and what happened?', sendIt: 'Send the report', sends: 'The report holds the type of your device, your last taps in the game, the state of the battle, a small picture of it and your own text. Do not write your name or other personal data.',
      control: 'A control does not work', sound: 'There is no sound', look: 'The picture is wrong', text: 'A text is wrong', slow: 'The game is slow', hard: 'The battle is too hard', easy: 'The battle is too easy', other: 'Something else',
      failed: 'The game had an error.', send: 'Send report', thanks: 'Report sent. Thank you!', loud: 'The game started its sound again. Do you still hear nothing? Turn up the media volume of the phone.', auto: 'The game had an error. A report was sent.', wait: 'No network. The report goes out later.',
      priv: [
        ['In short', 'The game has no account and no advertisements. It does not ask for your name or your email address. It sends play statistics and error reports only after you say Yes.'],
        ['What stays on your device', 'The game keeps the language, the sound setting, your answer, the battles that you have won and the reports that wait for a network in the storage of this browser. It also keeps a copy of its files, so that it works without a network. To delete all this, delete the data of this page in the browser.'],
        ['When you open the web page', 'The game comes from a web server of GitHub, and its letters come from a server of Google. As with each web page, these servers get the network address (IP address) of your device. The game itself does not read or keep this address.'],
        ['Error reports', 'If you say Yes, the game sends a report when it has an error, stops for some seconds or is very slow. The report holds: the error and its place in the code, the type of your device, browser and screen, the version and the language of the game, your last taps in the game, the state of the sound, the state of the battle and a small picture of it.', 'If you say No, the game sends no report by itself. At an error it shows a button, and it sends this one report only after you press the button. “Report a problem” sends one report only after you press “Send the report”. The text that you write there goes out with it. Do not write your name or other personal data in it.', 'A report has no player number and no name. The maker of the game keeps the three newest reports of each error.'],
        ['Play statistics: only if you say Yes', 'The game then sends: a random player number that it makes on this device, the day, the version of the game, the language, the battle, its start and its end, the result and your playing time. It also sends one record when you install the game on your device.', 'It never sends your name, your email address or your location. If you are younger than 13, select No.', 'The records and the reports go to a private Google Sheet of the maker of the game. Google handles the request, so it gets the network address of your device. The Sheet does not hold this address.', 'A record with a player number stays 12 months at most. After that only totals stay, without player numbers.', 'To stop: How to play, Statistics and error reports, No. The game then deletes the number on this device and asks the Sheet to delete all records with this number. Without a network it asks again at the next start.', 'Questions and requests about your data: ' + MAIL]
      ]
    },
    et: {
      title: 'Statistika ja veateated', ask: 'Kas mäng tohib saata mängustatistikat ja veateateid? Sinu nime nendes ei ole.',
      whys: 'Need näitavad mängu tegijale, millised lahingud on liiga rasked või liiga kerged ja millised vead tuleb parandada.',
      what: 'Statistika: juhuslik mängijanumber, päev, mängu versioon ja keel, lahing, selle tulemus ja sinu mänguaeg.',
      error: 'Veateade: viga, sinu seadme tüüp, sinu viimased puudutused mängus, lahingu seis ja väike pilt sellest. Mängijanumbrit selles ei ole.',
      no13: 'Kas oled noorem kui 13? Siis vali Ei.', later: 'Kui vastad Ei, töötab mäng samamoodi. Vastust saad muuta lehel „Kuidas mängida“.',
      yes: 'Jah', no: 'Ei', more: 'Privaatsus', report: 'Teata veast', close: 'Sulge', back: 'Tagasi',
      lead: 'Mis on valesti?', say: 'Kirjuta täpsemalt, mis valesti läks (kui tahad)', sayHint: 'Mida sa tegid ja mis juhtus?', sendIt: 'Saada teade', sends: 'Teates on sinu seadme tüüp, sinu viimased puudutused mängus, lahingu seis, väike pilt sellest ja sinu enda tekst. Ära kirjuta oma nime ega muid isikuandmeid.',
      control: 'Juhtimine ei tööta', sound: 'Heli ei kosta', look: 'Pilt on vale', text: 'Tekst on vale', slow: 'Mäng on aeglane', hard: 'Lahing on liiga raske', easy: 'Lahing on liiga kerge', other: 'Midagi muud',
      failed: 'Mängus tekkis viga.', send: 'Saada veateade', thanks: 'Teade saadetud. Aitäh!', loud: 'Mäng käivitas heli uuesti. Kui sa ikka midagi ei kuule, keera telefonis meedia heli valjemaks.', auto: 'Mängus tekkis viga. Veateade saadeti.', wait: 'Võrku ei ole. Teade läheb teele hiljem.',
      priv: [
        ['Lühidalt', 'Mängul ei ole kontosid ega reklaami. Mäng ei küsi sinu nime ega e-posti aadressi. Mängustatistikat ja veateateid saadab see ainult siis, kui vastad Jah.'],
        ['Mis jääb sinu seadmesse', 'Mäng hoiab keelt, heli seadet, sinu vastust, võidetud lahinguid ja teateid, mis ootavad võrku, selle brauseri mälus. Seal on ka koopia mängu failidest, et mäng töötaks ilma võrguta. Kõige selle kustutamiseks kustuta brauseris selle lehe andmed.'],
        ['Kui avad veebilehe', 'Mäng tuleb GitHubi veebiserverist ja selle kirjatüüp Google’i serverist. Nagu iga veebilehe puhul, näevad need serverid sinu seadme võrguaadressi (IP-aadressi). Mäng ise seda aadressi ei loe ega salvesta.'],
        ['Veateated', 'Kui vastad Jah, saadab mäng teate, kui selles tekib viga, see hangub mitmeks sekundiks või on väga aeglane. Teates on: viga ja selle koht koodis, sinu seadme, brauseri ja ekraani tüüp, mängu versioon ja keel, sinu viimased puudutused mängus, heli seis, lahingu seis ja väike pilt sellest.', 'Kui vastad Ei, ei saada mäng ise ühtegi teadet. Vea korral näitab see nuppu ja saadab selle ühe teate ainult siis, kui vajutad nuppu. Leht „Teata veast“ saadab ühe teate ainult siis, kui vajutad „Saada teade“. Koos sellega läheb teele ka tekst, mille sa sinna ise kirjutad. Ära kirjuta sinna oma nime ega muid isikuandmeid.', 'Teates ei ole mängijanumbrit ega nime. Mängu tegija hoiab alles iga vea kolm uusimat teadet.'],
        ['Mängustatistika: ainult siis, kui vastad Jah', 'Mäng saadab siis: juhusliku mängijanumbri, mille see loob selles seadmes, päeva, mängu versiooni, keele, lahingu, selle alguse ja lõpu, tulemuse ja sinu mänguaja. Üks kirje läheb teele ka siis, kui paigaldad mängu oma seadmesse.', 'Mäng ei saada kunagi sinu nime, e-posti aadressi ega asukohta. Kui oled noorem kui 13, vali Ei.', 'Kirjed ja teated lähevad mängu tegija privaatsesse Google’i tabelisse. Päringut töötleb Google, seega näeb see sinu seadme võrguaadressi. Tabelisse seda aadressi ei panda.', 'Mängijanumbriga kirje säilib kõige rohkem 12 kuud. Pärast seda jäävad alles ainult kokkuvõtted ilma mängijanumbriteta.', 'Loobumiseks vali Kuidas mängida, Statistika ja veateated, Ei. Mäng kustutab siis numbri selles seadmes ja palub tabelil kustutada kõik selle numbriga kirjed. Kui võrku ei ole, kordab mäng palvet järgmisel käivitamisel.', 'Küsimused ja soovid sinu andmete kohta: ' + MAIL]
      ]
    }
  };
  const lang = () => (document.documentElement.lang === 'et' ? 'et' : 'en'), t = (k) => STR[lang()][k], on = () => !!API;
  const store = {
    get(k, d) { try { const v = localStorage.getItem('tvr.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('tvr.' + k, JSON.stringify(v)); } catch (e) { /* full, or not allowed */ } },
    del(k) { try { localStorage.removeItem('tvr.' + k); } catch (e) { /* not allowed */ } }
  };
  const list = (k) => { const q = store.get(k, []); return Array.isArray(q) ? q : []; }, hex = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, '0')).join('');
  const p2 = (n) => String(n).padStart(2, '0'), day = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  const attempt = (f) => { try { return f(); } catch (e) { return undefined; } }, cut = (s, n) => { const x = String(s === undefined || s === null ? '' : s); return x.length > n ? x.slice(0, n - 1) + '…' : x; }; // a report without one part still helps
  const missionOf = (def) => GAME + p2((def.part === 2 ? T.BATTLES.length + T.CRUSADE.indexOf(def) : T.BATTLES.indexOf(def)) + 1); // tvr01 to tvr10 = part one, tvr11 to tvr20 = part two

  /* ---------- one request: text/plain, as the receiver needs it, without cookies and without the address of this page ---------- */
  async function post(body, big) {
    if (!on()) return null; const stop = new AbortController(), timer = setTimeout(() => stop.abort(), big ? 60000 : 15000);
    try { const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', keepalive: !big, signal: stop.signal }); return r.ok ? await r.json() : null; } catch (e) { return null; /* no network: it waits for the next time */ } finally { clearTimeout(timer); }
  }

  /* ---------- play statistics ---------- */
  const state = () => store.get('stats', null), asked = () => { const s = state(); return !!s && s.v === ASK; }, allowed = () => { const s = state(); return !!(on() && s && s.v === ASK && s.ok && s.id); };
  let cur = null, kept = 0, busy = false, again = false;
  function answer(yes) {
    const s = state() || {}; if (!on() || (yes && allowed())) return;
    if (yes) store.set('stats', { v: ASK, ok: true, at: day(), id: hex(12), del: s.del || [] });
    else { cur = null; for (const k of ['statsq', 'statscur', 'repq']) store.del(k); store.set('stats', { v: ASK, ok: false, at: day(), del: (s.del || []).concat(s.ok && s.id ? [s.id] : []) }); }
    flush();
  }
  function add(kind, more) {
    if (!allowed()) return; const q = list('statsq'); q.push(Object.assign({ n: hex(6), t: kind, d: day(), g: GAME, b: T.VERSION, e: 'web', l: lang() }, more)); store.set('statsq', q.slice(-MAX)); flush(); // n: the table leaves out a record that comes two times
  }
  function begin(def) { end('left'); note('battle', def.id); if (!allowed()) return; cur = { m: missionOf(def), s: 0 }; kept = 0; add('start', { m: cur.m }); }
  let told = null; function end(r) { const s = T.game && T.game.sim; if (r !== 'left' && told !== s) { told = s; note('end', r); } // the loop calls this in each picture after the end
    const c = cur; if (!c) return; cur = null; store.del('statscur'); add('end', { m: c.m, r, s: Math.min(86400, Math.round(c.s)) }); }
  function played(dt) { if (!cur) return; cur.s += dt; if (cur.s - kept >= KEEP) { kept = cur.s; store.set('statscur', cur); } } // the next start sends the end of a battle that was closed
  async function flush() { if (!on()) return; if (busy) { again = true; return; } busy = true; try { do { again = false; if (!(await sendAll())) return; } while (again); } finally { busy = false; } }
  async function sendAll() {
    for (let s = state(); s && s.del && s.del.length; s = state()) { const id = s.del[0], a = await post({ v: 1, del: id }); if (!a || !a.ok) return false; const now = state(); store.set('stats', Object.assign({}, now, { del: now.del.filter((x) => x !== id) })); }
    while (allowed() && list('statsq').length) { const part = list('statsq').slice(0, BATCH), a = await post({ v: 1, id: state().id, recs: part }); if (!a || !a.ok) return false; const sent = new Set(part.map((r) => r.n)); if (allowed()) store.set('statsq', list('statsq').filter((r) => !sent.has(r.n))); } // the player can say No while a request runs
    return true;
  }

  /* ---------- the last steps, the place of an error, the device, the battle ---------- */
  const trail = [], t0 = Date.now(), runs = new Set(), texts = new Set(); let fps = null, calm = 0, slowT = 0, slowN = 0, liveT = 0, lived = false, waiting = null, sending = null;
  function note(kind, text) { const s = cut(text, 90), l = trail[trail.length - 1]; if (l && l[1] === kind && l[2] === s) { l[3] = (l[3] || 1) + 1; return; } trail.push([Math.round((Date.now() - t0) / 100) / 10, kind, s]); if (trail.length > TRAIL) trail.shift(); }
  function frame(line) { // "at tick (https://…/js/main.js:270:9)" in Chrome, "tick@https://…/js/main.js:270:9" in Safari and Firefox
    const at = /:(\d+):(\d+)\)?\s*$/.exec(line); if (!at) return null; const fn = /^\s*at\s+(?:async\s+)?(.+?)\s+\(/.exec(line) || /^\s*([^@\s]*)@/.exec(line), file = /((?:js|lib)\/[\w.-]+\.js)/.exec(line);
    return { fn: cut((fn && fn[1]) || '?', 60), file: file ? file[1] : 'page', at: `${file ? file[1] : 'page'}:${at[1]}:${at[2]}`, foreign: /-extension:\/\//.test(line) };
  }
  const frames = (stack) => String(stack || '').split('\n').map(frame).filter(Boolean);
  function hash(s) { // the same error has the same number in each version, so no line numbers go in
    let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return ((b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0')).slice(0, 12);
  }
  function device() {
    const n = navigator, ua = String(n.userAgent || ''), br = /(Edg|Firefox|SamsungBrowser|Chrome)\/(\d+)/.exec(ua) || /(Version)\/(\d+)[\d.]* .*Safari/.exec(ua), os = /Android [\d.]+|Windows NT [\d.]+|iPhone OS [\d_]+|CPU OS [\d_]+|Mac OS X|CrOS/.exec(ua) || /Linux/.exec(ua);
    return { browser: br ? (br[1] === 'Version' ? 'Safari' : br[1]) + ' ' + br[2] : '?', os: os ? os[0] : '?', mobile: /Mobi|Android/.test(ua), touch: matchMedia('(pointer:coarse)').matches, w: innerWidth, h: innerHeight, dpr: Math.round((devicePixelRatio || 1) * 100) / 100, cores: n.hardwareConcurrency || 0, gb: n.deviceMemory || 0 };
  }
  const fighting = () => !!(T.game && T.game.sim && ['play', 'pause', 'end', 'travel'].includes(T.game.mode)), mission = () => (fighting() ? missionOf(T.game.sim.def) : '');
  function situation() {
    const g = T.game || {}, out = { state: g.mode || 'load', screens: [g.scr || (fighting() ? 'battle' : '')].filter(Boolean), mission: mission(), quality: attempt(() => Math.round(g.world.pr * 100) / 100) ?? null, fps, sound: attempt(() => T.audio.state()) ?? null };
    if (!fighting()) return out; const S = g.sim, k = S.tank, r = (v) => Math.round(v * 10) / 10; // the seed and the density build the same battle again (test/bot.js)
    const F = { id: () => S.def.id, seed: () => S.seed0, density: () => S.density, assist: () => S.assist, ff: () => S.ff, time: () => r(S.t), over: () => S.over, seat: () => g.seat, coach: () => g.coach, tank: () => [r(k.x), r(k.z), r(k.h), r(k.v)], turret: () => [r(k.ty), r(k.ar), r(k.ae * 100)], hp: () => Math.round(k.hp), gun: () => k.breech || (k.load ? 'loading' : 'empty'), left: () => [k.he, k.can, k.belt, k.belts, k.smoke], climb: () => k.climbN, rome: () => r(S.rome * 100), allies: () => r(S.allies * 100), units: () => [0, 1].map((s) => S.units.filter((u) => u.side === s && u.alive > 0).length), stats: () => S.stats };
    out.battle = {}; for (const i in F) { const v = attempt(F[i]); out.battle[i] = v === undefined ? 'error' : v; } return out;
  }
  function picture() { // draw first: the browser empties the canvas of the 3D view after each frame
    if (!fighting()) return []; const data = attempt(() => { const g = T.game, v = document.getElementById('c'); g.world.render(g.mode === 'play' && g.seat === 'load'); const s = Math.min(640 / v.width, 800 / v.height, 1), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(v.width * s)); c.height = Math.max(1, Math.round(v.height * s)); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.6).split(',')[1]; });
    return data && data.length <= FILE_CHARS ? [{ name: 'picture', data }] : [];
  }

  /* ---------- error reports ---------- */
  function make(kind, err, more) {
    const all = frames(err && err.stack), own = all.filter((f) => !f.foreign), name = cut((err && err.name) || (typeof err === 'string' ? 'Error' : 'Unknown'), 60), msg = cut(err && err.message !== undefined ? err.message : err, 400);
    return Object.assign({ n: hex(6), k: hash([name, msg.replace(/\d+(\.\d+)?/g, '#')].concat(own.slice(0, 4).map((f) => f.fn + '@' + f.file)).join('|')), kind, name, msg, at: own.length ? own[0].at : '', stack: all.slice(0, 14).map((f) => f.fn + ' ' + (f.foreign ? 'extension' : f.at)), d: new Date().toISOString().slice(0, 16), g: GAME, b: T.VERSION, e: 'web', l: lang(), t: Math.round((Date.now() - t0) / 1000), dev: attempt(device) || {}, app: attempt(situation) || {}, trail: trail.slice(), files: [] }, more);
  }
  function noise(err) { // the browser refuses a sound or the full screen, or an extension of the browser fails
    const m = String((err && err.message) || err || ''), f = frames(err && err.stack); return /^(AbortError|NotAllowedError)$/.test((err && err.name) || '') || /ResizeObserver loop|^Script error\.?$/.test(m) || (f.length > 0 && f[0].foreign);
  }
  function error(kind, err, more) { // the same error goes out one time per day and version
    if (!on()) return null; const text = kind + '|' + ((err && err.message) || err) + '|' + cut(err && err.stack, 600); if (texts.has(text) || runs.size >= PER_RUN) return null; if (texts.size < 200) texts.add(text); if (noise(err)) return null;
    const r = make(kind, err, more); if (runs.has(r.k)) return null; runs.add(r.k); note('error', r.name + ': ' + r.msg); if (store.get('repseen', {})[r.k] === day() + ' ' + r.b) return null; if (kind !== 'crash') r.files = picture();
    const quiet = ['slow', 'freeze', 'crash'].includes(kind); if (allowed()) { queue(r); sendReports().then((ok) => quiet || bar(ok ? 'auto' : 'wait')); } else if (kind !== 'slow' && kind !== 'freeze') { waiting = r; bar('failed', ['send', 'close']); } return r;
  }
  function queue(r) {
    const q = list('repq').concat([r]).slice(-QUEUE); for (const x of q) if (JSON.stringify(q).length > QUEUE_CHARS) x.files = []; store.set('repq', q);
    const seen = store.get('repseen', {}), now = {}; for (const k in seen) if (String(seen[k]).startsWith(day())) now[k] = seen[k]; now[r.k] = day() + ' ' + r.b; store.set('repseen', now);
  }
  async function sendReports() { while (sending) await sending; sending = reports(); try { return await sending; } finally { sending = null; } }
  async function reports() { for (let q = list('repq'); q.length; q = list('repq')) { const a = await post({ v: 1, err: q[0] }, true); if (!a || a.error === 'busy') return false; store.set('repq', list('repq').filter((x) => x.n !== q[0].n)); } store.del('repq'); return true; } // any other "no" of the table stays a "no"
  function playerSays(why, own) { // own: what the player wrote. It is a part of the message, so each text is an error of its own in the hub
    const say = String(own || '').replace(/\s+/g, ' ').trim().slice(0, SAY), r = make('player', { name: 'Player', message: why + ': ' + (mission() || (T.game && T.game.scr) || 'menu') + (say ? ': ' + say : '') }); r.files = picture(); queue(r); const s = why === 'sound'; if (s && T.hub.noSound) T.hub.noSound(); sendReports().then((ok) => bar(s ? 'loud' : ok ? 'thanks' : 'wait')); } // the report holds the state before the repair
  function watch(raw, live) { // each frame. raw: seconds since the last one
    if (!on()) return; if (!live) { calm = slowT = slowN = 0; if (lived) bye(); return; }
    if (calm > 5 && raw > FREEZE && raw < 60) error('freeze', { name: 'Freeze', message: `No frame for ${Math.round(raw)} s in ${mission()}` }); const dt = Math.min(1, Math.max(0, raw)); calm += dt; slowT += dt; slowN++;
    if (slowT >= SLOW_FOR) { fps = Math.round(slowN / slowT); slowT = slowN = 0; if (fps < SLOW_FPS) error('slow', { name: 'Slow', message: `${fps} frames per second in ${mission()}` }); }
    if ((liveT += dt) >= LIVE) { liveT = 0; if (allowed()) { lived = true; store.set('replive', { app: situation(), trail: trail.slice(-30), b: T.VERSION }); } }
  }
  function bye() { lived = false; store.del('replive'); } // a normal end of the battle or of the page

  /* ---------- what the player sees: one sheet over everything (question, privacy, reasons), one line, one part of a page ---------- */
  const el = (tag, text, c) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (c) e.className = c; return e; }, button = (text, f, c) => { const b = el('button', text, c); b.type = 'button'; b.onclick = f; return b; };
  let kind = '', from = ''; const box = () => document.getElementById('sheet');
  function sheet(k, own) { // own: a question of the game itself, { title, lead, text, yes, no, done }
    from = k === 'priv' && kind === 'ask' ? 'ask' : ''; kind = k; const b = box(), d = el('div'); b.hidden = !k; b.replaceChildren(); if (!k) return;
    const line = (...x) => { const e = el('div', undefined, 'row'); e.append(...x); d.append(e); };
    if (k === 'ask') { d.append(el('h2', t('title')), el('p', t('ask'), 'lead')); for (const i of ['whys', 'what', 'error', 'no13', 'later']) d.append(el('p', t(i))); line(...['yes', 'no'].map((a) => button(t(a), () => { answer(a === 'yes'); sheet(''); draw(); }))); d.append(button(t('more'), () => sheet('priv'), 'text')); const l = button(T.TEXT[lang()].lang, () => { document.getElementById('langB').click(); sheet('ask'); }, 'text'); d.append(l); }
    if (k === 'priv') { d.append(el('h2', t('more'))); for (const [h, ...ps] of t('priv')) d.append(el('h3', h), ...ps.map((x) => el('p', x))); line(button(t('back'), back)); }
    if (k === 'why') { // one reason, a text of the player when there is something to add, then Send
      d.append(el('h2', t('report')), el('p', t('lead'), 'lead')); const w = el('div', undefined, 'whys'), l = el('label', undefined, 'say'), f = el('textarea'), go = button(t('sendIt'), () => { if (go.disabled) return; const a = pick || 'other', s = f.value; sheet(''); playerSays(a, s); }, 'red'); let pick = '';
      const fresh = () => { for (const b of w.children) b.setAttribute('aria-pressed', b.dataset.why === pick); go.disabled = !pick && !f.value.trim(); };
      w.append(...WHY.map((a) => { const b = button(t(a), () => { pick = pick === a ? '' : a; fresh(); }); b.dataset.why = a; return b; })); f.rows = 3; f.maxLength = SAY; f.placeholder = t('sayHint'); f.oninput = fresh; l.append(el('b', t('say')), f); fresh();
      d.append(w, l, el('p', t('sends'))); line(go, button(t('close'), back));
    }
    if (k === 'page') { own(d); line(button(T.TEXT[lang()].close, back)); }
    if (k === 'own') { const at = performance.now(); d.addEventListener('click', (e) => { if (performance.now() - at < 400) { e.stopPropagation(); e.preventDefault(); } }, true); // the second tap of a double tap is no answer
      d.append(el('h2', own.title), el('p', own.lead, 'lead'), el('p', own.text)); line(button(own.yes, () => { sheet(''); own.done(); }, 'red'), button(own.no, back)); }
    b.append(d); b.scrollTop = 0; d.tabIndex = -1; d.focus({ preventScroll: true }); // no button has the focus, so that Yes and No look the same
  }
  function back() { if (!kind) return false; sheet(from); return true; } // the back key and Escape. The question closed without an answer comes again at the next start
  let barT = 0; function bar(text, buttons = []) {
    let b = document.getElementById('repbar'); if (!b) { b = el('div'); b.id = 'repbar'; b.setAttribute('role', 'status'); document.body.append(b); }
    b.replaceChildren(el('span', t(text)), ...buttons.map((a) => button(t(a), () => { b.hidden = true; const r = waiting; waiting = null; if (a === 'send' && r) { queue(r); sendReports().then((ok) => bar(ok ? 'thanks' : 'wait')); } }))); b.hidden = false; clearTimeout(barT); barT = setTimeout(() => (b.hidden = true), buttons.length ? 40000 : text === 'loud' ? 9000 : 4000);
  }
  function draw() { // the part of "How to play" and the button of the pause, in the current language
    const d = document.getElementById('hoD'), e = document.getElementById('eRep'); d.hidden = e.hidden = !on(); if (!on()) return; e.textContent = t('report'); e.onclick = () => sheet('why');
    const now = asked() ? (allowed() ? 'yes' : 'no') : '', r = el('div', undefined, 'row'); r.append(...['yes', 'no'].map((a) => { const b = button(t(a), () => { answer(a === 'yes'); draw(); }); b.setAttribute('aria-pressed', a === now); return b; })); const l = el('div', undefined, 'links'); l.append(button(t('more'), () => sheet('priv')), button(t('report'), () => sheet('why'))); d.replaceChildren(el('b', t('title')), r, l);
  }

  /* ---------- start: this file is the first script, so it also catches the errors of the others ---------- */
  function start() {
    if (!on()) return; const c = store.get('statscur', null), x = store.get('replive', null); bye(); if (c && c.m && allowed()) { cur = c; end('left'); }
    addEventListener('online', () => { flush(); sendReports(); }); addEventListener('appinstalled', () => add('install')); flush(); sendReports();
    if (x && x.app) error('crash', { name: 'Crash', message: `The game stopped in ${x.app.mission} without a normal end` }, { app: x.app, trail: x.trail || [], b: x.b || 'dev' });
  }
  if (on()) {
    addEventListener('error', (e) => { if (e.error || e.message) error('error', e.error || { name: 'Error', message: e.message, stack: `@${e.filename}:${e.lineno}:${e.colno}` }); }); addEventListener('unhandledrejection', (e) => error('promise', e.reason));
    document.addEventListener('pointerdown', (e) => { const b = e.target && e.target.closest && e.target.closest('button'); if (b) note('tap', b.id || cut(b.textContent.trim(), 30)); else if (fighting()) note('field', `${Math.round((e.clientX / innerWidth) * 100)},${Math.round((e.clientY / innerHeight) * 100)}`); }, true); document.addEventListener('keydown', (e) => { if (!e.repeat && !(e.target && e.target.tagName === 'TEXTAREA')) note('key', e.code || e.key); }, true); // what the player writes is not a step
    addEventListener('pagehide', bye); document.addEventListener('visibilitychange', () => { note('page', document.hidden ? 'hidden' : 'shown'); if (document.hidden) { if (cur) store.set('statscur', cur); bye(); } });
  }
  T.hub = { on, STR, WHY, start, begin, end, played, watch, note, draw, back, sure: (own) => sheet('own', own), page: (fill) => sheet('page', fill), ask: () => { if (on() && !asked()) sheet('ask'); }, get open() { return !!kind; }, post };
})(window);
