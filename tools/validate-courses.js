#!/usr/bin/env node
/* Validate every course in courses/ and check it is wired into index.html and sw.js. */
const fs = require('fs');
const path = require('path');
const { A, root, courseFiles } = require('./load');
let failed = false;
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
for (const f of courseFiles) {
  if (!index.includes('courses/' + f)) { console.log('✗ ' + f + ' is not referenced in index.html'); failed = true; }
  if (!sw.includes('courses/' + f)) { console.log('✗ ' + f + ' is not listed in sw.js SHELL'); failed = true; }
}
for (const c of A.courses) {
  const r = A.validateCourse(c);
  console.log((r.ok ? '✓ ' : '✗ ') + c.id + '  ' + JSON.stringify(r.stats));
  r.errors.forEach((e) => console.log('   error: ' + e));
  r.warnings.forEach((w) => console.log('   warn:  ' + w));
  if (!r.ok) failed = true;
}
process.exit(failed ? 1 : 0);
