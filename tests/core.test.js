const test = require('node:test');
const assert = require('node:assert/strict');
const { A } = require('../tools/load');
const { util: U, fsrs: F, engine: E } = A;

test('md escapes HTML and renders basics', () => {
  const html = U.md('Hello <script>alert(1)</script> **bold** and `code`\n\n- a\n- b');
  assert.ok(!html.includes('<script>'));
  assert.match(html, /<strong>bold<\/strong>/);
  assert.match(html, /<code>code<\/code>/);
  assert.match(html, /<ul><li>a<\/li><li>b<\/li><\/ul>/);
});

test('md renders tables and fenced code safely', () => {
  const html = U.md('| a | b |\n|---|---|\n| 1 | <x> |\n\n```\nSELECT * FROM t;\n```');
  assert.match(html, /<table>/);
  assert.ok(html.includes('&lt;x&gt;'));
  assert.match(html, /<pre><code>SELECT \* FROM t;/);
});

test('md renders headings', () => {
  assert.match(U.md('### Title\n\ntext'), /<h4>Title<\/h4><p>text<\/p>/);
});

test('normAnswer ignores case, spacing, trailing punctuation', () => {
  assert.equal(U.normAnswer('  COUNT( * ) ;'), U.normAnswer('count(*)'));
  assert.equal(U.normAnswer('Group  By'), 'group by');
  assert.notEqual(U.normAnswer('inner join'), U.normAnswer('left join'));
});

test('FSRS: retrievability is 0.9 at t = S and decays', () => {
  assert.ok(Math.abs(F.retrievability(10, 10) - 0.9) < 1e-9);
  assert.ok(F.retrievability(20, 10) < F.retrievability(10, 10));
  assert.ok(Math.abs(F.intervalDays(7) - 7) < 1e-9);
});

test('FSRS: first review stability ordered by grade; failing re-queues in minutes', () => {
  const now = 1_700_000_000_000;
  const [a, h, g, e] = [1, 2, 3, 4].map((x) => F.review(null, x, now));
  assert.ok(a.s < h.s && h.s < g.s && g.s < e.s);
  assert.equal(a.due - now, F.RETRY_MS);
  assert.ok(g.due - now >= 86400000);
});

test('FSRS: success grows stability, failure shrinks it, intervals expand', () => {
  const t0 = 1_700_000_000_000;
  let c = F.review(null, 3, t0);
  let prev = c.s;
  let t = c.due;
  for (let i = 0; i < 4; i++) {
    c = F.review(c, 3, t);
    assert.ok(c.s > prev, 'stability should grow on success');
    prev = c.s; t = c.due;
  }
  const failed = F.review(c, 1, t);
  assert.ok(failed.s < c.s);
  assert.equal(failed.lapses, 1);
  assert.equal(failed.ok, false);
});

test('FSRS: reviewing late gives a bigger stability gain than reviewing early', () => {
  const t0 = 1_700_000_000_000;
  const c = F.review(null, 3, t0);
  const early = F.review(c, 3, t0 + 1 * 86400000);
  const late = F.review(c, 3, t0 + 10 * 86400000);
  assert.ok(late.s > early.s);
});

function tinyCourse() {
  const item = (id, extra) => Object.assign({ id, type: 'mcq', q: 'q', choices: ['a', 'b'], answer: 0, why: 'w', level: 2 }, extra || {});
  return {
    id: 'tiny', title: 't', tagline: 't', domain: 'technical', outcome: 'o',
    stages: [{ id: 's1', title: 'S1', level: 'Novice', outcome: 'o' }, { id: 's2', title: 'S2', level: 'Competent', outcome: 'o' }],
    skills: [
      { id: 'a', stage: 's1', title: 'A', summary: 's', prereqs: [], lesson: { why: 'w', explain: ['e'], keyIdea: 'k' }, items: [item('a1'), item('a2'), item('a3'), item('a4'), item('a5')] },
      { id: 'b', stage: 's2', title: 'B', summary: 's', prereqs: ['a'], lesson: { why: 'w', explain: ['e'], keyIdea: 'k' }, items: [item('b1'), item('b2'), item('b3'), item('b4')] },
      { id: 'c', stage: 's2', title: 'C', summary: 's', prereqs: ['b'], lesson: { why: 'w', explain: ['e'], keyIdea: 'k' }, items: [item('c1'), item('c2'), item('c3'), item('c4')] },
    ],
  };
}

test('mastery gating: dependents unlock only when prerequisites are learned', () => {
  const c = tinyCourse();
  const cs = E.newCourseState(0);
  const now = 1_700_000_000_000;
  let st = E.courseStatus(c, cs, now);
  assert.equal(st.skills.a.state, 'new');
  assert.equal(st.skills.b.state, 'locked');
  // read lesson, answer 4 of 5 correctly (80%) -> learned
  cs.lessons.a = now;
  const state = { log: [] };
  ['a1', 'a2', 'a3', 'a4'].forEach((id) => E.recordAnswer(state, 'tiny', cs, c.skills[0].items.find((i) => i.id === id), 3, { conf: 'ok', ms: 1000 }, 0, now));
  st = E.courseStatus(c, cs, now);
  assert.equal(st.skills.a.learned, true);
  assert.equal(st.skills.b.unlocked, true);
  assert.equal(st.skills.c.state, 'locked');
});

test('a lesson not yet read keeps a skill unlearned even if items are known', () => {
  const c = tinyCourse();
  const cs = E.newCourseState(0);
  const state = { log: [] };
  c.skills[0].items.forEach((it) => E.recordAnswer(state, 'tiny', cs, it, 3, {}, 0, 1e12));
  assert.equal(E.courseStatus(c, cs, 1e12).skills.a.learned, false);
});

test('buildSession: first session = lesson + new items of first skill; deterministic order by level', () => {
  const c = tinyCourse();
  const cs = E.newCourseState(0);
  const { steps, meta } = E.buildSession(c, cs, { size: 12, now: 1e12, rnd: A.util.seeded(1) });
  assert.equal(steps[0].kind, 'lesson');
  assert.equal(meta.skill, 'a');
  assert.equal(steps.filter((s) => s.kind === 'item').length, 5);
  assert.ok(steps.filter((s) => s.kind === 'item').every((s) => s.mode === 'new'));
});

test('buildSession: due reviews come first and failed items get re-practised', () => {
  const c = tinyCourse();
  const cs = E.newCourseState(0);
  const state = { log: [] };
  const now = 1_700_000_000_000;
  cs.lessons.a = now;
  c.skills[0].items.forEach((it, i) => E.recordAnswer(state, 'tiny', cs, it, i === 0 ? 1 : 3, {}, 0, now));
  const later = now + 5 * 86400000;
  const { steps } = E.buildSession(c, cs, { size: 12, now: later, rnd: A.util.seeded(2) });
  const reviews = steps.filter((s) => s.mode === 'review');
  assert.equal(reviews.length, 5);
  assert.equal(steps[0].mode, 'review');
});

test('gradeFor: wrong=1, hinted or guess=2, sure+fast=4, default=3; explain by checklist share', () => {
  const mcq = { type: 'mcq' };
  assert.equal(E.gradeFor(mcq, { correct: false }), 1);
  assert.equal(E.gradeFor(mcq, { correct: true, hinted: true, ms: 1 }), 2);
  assert.equal(E.gradeFor(mcq, { correct: true, conf: 'guess', ms: 1 }), 2);
  assert.equal(E.gradeFor(mcq, { correct: true, conf: 'sure', ms: 3000 }), 4);
  assert.equal(E.gradeFor(mcq, { correct: true, conf: 'sure', ms: 30000 }), 3);
  assert.equal(E.gradeFor(mcq, { correct: true, conf: 'ok', ms: 3000 }), 3);
  const ex = { type: 'explain' };
  assert.equal(E.gradeFor(ex, { self: 0.2 }), 1);
  assert.equal(E.gradeFor(ex, { self: 0.5 }), 2);
  assert.equal(E.gradeFor(ex, { self: 0.8 }), 3);
  assert.equal(E.gradeFor(ex, { self: 1, conf: 'sure' }), 4);
});

test('checkAnswer handles mcq, short, order', () => {
  assert.equal(E.checkAnswer({ type: 'mcq', answer: 2 }, 2), true);
  assert.equal(E.checkAnswer({ type: 'mcq', answer: 2 }, 1), false);
  assert.equal(E.checkAnswer({ type: 'mcq', answer: 2 }, null), false);
  assert.equal(E.checkAnswer({ type: 'short', answers: ['Count(*)'] }, ' count( * );'), true);
  assert.equal(E.checkAnswer({ type: 'short', answers: ['x'] }, ''), false);
  assert.equal(E.checkAnswer({ type: 'order', steps: ['a', 'b', 'c'] }, ['a', 'b', 'c']), true);
  assert.equal(E.checkAnswer({ type: 'order', steps: ['a', 'b', 'c'] }, ['b', 'a', 'c']), false);
});

test('placement test stops at the first failed stage and places earlier stages', () => {
  const c = tinyCourse();
  const cs = E.newCourseState(0);
  const diag = E.buildDiagnostic(c, A.util.seeded(3));
  const asked = [];
  let step;
  while ((step = diag.next())) {
    asked.push(step.itemId);
    // pass stage 1 (skill a), fail stage 2
    diag.record(step.itemId, step.skillId === 'a');
  }
  assert.equal(diag.failedStage(), 1);
  const res = diag.apply(cs, 1e12);
  assert.deepEqual(res.passed, ['s1']);
  assert.equal(res.failed, 's2');
  assert.ok(cs.placed.a);
  assert.ok(!cs.placed.b);
  const st = E.courseStatus(c, cs, 1e12);
  assert.equal(st.skills.a.learned, true);
  assert.equal(st.skills.b.unlocked, true);
  assert.equal(st.skills.b.learned, false);
});

test('placement test passing everything places every stage', () => {
  const c = tinyCourse();
  const cs = E.newCourseState(0);
  const diag = E.buildDiagnostic(c, A.util.seeded(4));
  let step;
  while ((step = diag.next())) diag.record(step.itemId, true);
  assert.equal(diag.failedStage(), -1);
  const res = diag.apply(cs, 1e12);
  assert.equal(res.passed.length, 2);
  assert.ok(E.courseStatus(c, cs, 1e12).complete);
});

test('stats: streak counts consecutive days including today', () => {
  const c = tinyCourse();
  const cs = E.newCourseState(0);
  const now = Date.now();
  const state = { log: [] };
  [0, 1, 2].forEach((d) => state.log.push({ t: now - d * 86400000, c: 'tiny', i: 'a1', g: 3, ok: true, cf: 'ok', ms: 1000, a: 0 }));
  state.log.push({ t: now - 5 * 86400000, c: 'tiny', i: 'a1', g: 3, ok: true, cf: null, ms: 1, a: 0 });
  const s = E.stats(state, 'tiny', c, cs, now);
  assert.equal(s.streak, 3);
  assert.equal(s.calib.ok.n, 3);
});

test('buildSession practice mode: weakest cards only, no lesson, no new items', () => {
  const c = tinyCourse();
  const cs = E.newCourseState(0);
  const state = { log: [] };
  const now = 1_700_000_000_000;
  cs.lessons.a = now;
  c.skills[0].items.forEach((it) => E.recordAnswer(state, 'tiny', cs, it, 3, {}, 0, now));
  const { steps, meta } = E.buildSession(c, cs, { size: 3, now: now + 1000, rnd: A.util.seeded(5), practice: true });
  assert.equal(steps.length, 3);
  assert.ok(steps.every((s) => s.kind === 'item' && s.mode === 'extra'));
  assert.equal(meta.lesson, false);
  assert.equal(E.buildSession(c, E.newCourseState(0), { practice: true }).meta.empty, true);
});
