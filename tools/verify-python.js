/* Executes every `run.code` snippet in the Python course with real Python 3 and checks:
 *   1. its output equals `run.out`, and
 *   2. for MCQs, the keyed correct choice matches that output. */
const { execFileSync } = require('child_process');
const { A } = require('./load');
const course = A.courses.find((c) => c.id === 'python-fundamentals');
const norm = (s) => String(s).replace(/[\s,]+/g, '');
let n = 0, bad = 0;
for (const s of course.skills) for (const it of s.items) {
  if (!it.run) continue;
  n++;
  let got;
  try { got = execFileSync('python3', ['-I', '-c', it.run.code], { encoding: 'utf8', timeout: 5000 }).trim(); }
  catch (e) { got = 'ERROR ' + (e.stderr || e.message); }
  const fail = (m) => { bad++; console.log('✗ ' + it.id + ': ' + m + '\n   got: ' + JSON.stringify(got)); };
  if (norm(got) !== norm(it.run.out)) { fail('output differs from run.out = ' + JSON.stringify(it.run.out)); continue; }
  if (it.type === 'mcq') {
    const key = it.choices[it.answer];
    if (!norm(key).includes(norm(it.run.out))) fail('keyed choice "' + key + '" does not match the real output');
    const others = it.choices.filter((_, i) => i !== it.answer).filter((c) => c === c.trim() && norm(c) === norm(it.run.out)); // padded variants like '  HELLO  ' are legitimately different
    if (others.length) fail('a distractor also equals the real output: ' + others[0]);
  }
}
console.log(bad ? bad + ' problem(s)' : 'All ' + n + ' Python snippets verified with real Python');
process.exit(bad ? 1 : 0);
