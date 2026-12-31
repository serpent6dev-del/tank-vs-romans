// Writes the time of now into js/version.js. Run it before each publication: node tools/version.js
// The hub shows this version, and an error report names it.
const fs = require('fs'), path = require('path'), f = path.join(__dirname, '../js/version.js');
const d = new Date(), p = (n) => String(n).padStart(2, '0'), v = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
const was = fs.readFileSync(f, 'utf8'), now = was.replace(/VERSION = '[^']*'/, `VERSION = '${v}'`);
if (!now.includes(v)) throw new Error('js/version.js has no VERSION');
fs.writeFileSync(f, now); console.log(v);
