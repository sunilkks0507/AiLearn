/* Loads the browser scripts into Node (they attach to globalThis.AiLearn). */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
for (const f of ['util', 'fsrs', 'validate', 'engine', 'store', 'studio']) require(path.join(root, 'js', f + '.js'));
const courseFiles = fs.readdirSync(path.join(root, 'courses')).filter((f) => f.endsWith('.js')).sort();
for (const f of courseFiles) require(path.join(root, 'courses', f));
module.exports = { A: globalThis.AiLearn, root, courseFiles };
