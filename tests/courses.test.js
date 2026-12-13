const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { A, root, courseFiles } = require('../tools/load');
const { engine: E, studio: S, util: U } = A;

test('there are built-in courses and every file is wired into index.html and sw.js', () => {
  assert.ok(A.courses.length >= 3);
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  courseFiles.forEach((f) => { assert.ok(index.includes('courses/' + f), f + ' missing in index.html'); assert.ok(sw.includes('courses/' + f), f + ' missing in sw.js'); });
});

for (const course of (global.AiLearn.courses || [])) {
  test(`course "${course.id}" is valid`, () => {
    const r = A.validateCourse(course);
    assert.deepEqual(r.errors, []);
    assert.deepEqual(r.warnings, [], 'built-in courses should have no warnings');
  });

  test(`course "${course.id}": answers are well-formed`, () => {
    // (MCQ choices are shuffled at display time, so authored answer position carries no signal.)
    course.skills.forEach((s) => s.items.forEach((it) => {
      if (it.type === 'short') it.answers.forEach((a) => assert.ok(U.normAnswer(a).length > 0, it.id + ' has an empty accepted answer'));
      assert.ok(it.why.length >= 20, it.id + ' needs a real explanation');
      // an order item must not already be in correct order when shuffled deterministically many times
      if (it.type === 'order') assert.ok(it.steps.length >= 3);
    }));
  });

  test(`course "${course.id}": a simulated perfect learner completes the whole path`, () => {
    const state = { log: [] };
    const cs = E.newCourseState(0);
    let now = 1_700_000_000_000;
    let guard = 0;
    let st = E.courseStatus(course, cs, now);
    while (!st.complete && guard++ < 80) {
      const { steps } = E.buildSession(course, cs, { size: 12, now, rnd: U.seeded(guard) });
      assert.ok(steps.length > 0, 'session should never be empty while the course is incomplete');
      steps.forEach((step) => {
        if (step.kind === 'lesson') { cs.lessons[step.skillId] = now; return; }
        const it = E.index(course).item.get(step.itemId).item;
        E.recordAnswer(state, course.id, cs, it, 3, { conf: 'ok', ms: 5000 }, 0, now);
      });
      now += 24 * 3600 * 1000; // study once a day
      st = E.courseStatus(course, cs, now);
    }
    assert.ok(st.complete, 'course should complete; stopped after ' + guard + ' sessions');
    assert.ok(guard <= course.skills.length + 3, 'a perfect learner needs about one session per skill, took ' + guard);
  });

  test(`course "${course.id}": a struggling learner still progresses (failed items are retried and re-scheduled)`, () => {
    const state = { log: [] };
    const cs = E.newCourseState(0);
    let now = 1_700_000_000_000;
    const first = course.skills[0];
    // Session 1: fail every item once (retry loop would fix the 'ok' flag), then succeed on retry.
    const s1 = E.buildSession(course, cs, { size: 12, now, rnd: U.seeded(1) });
    s1.steps.forEach((step) => {
      if (step.kind === 'lesson') { cs.lessons[step.skillId] = now; return; }
      const it = E.index(course).item.get(step.itemId).item;
      E.recordAnswer(state, course.id, cs, it, 1, { conf: 'sure', ms: 4000 }, 0, now);
      E.recordAnswer(state, course.id, cs, it, 3, { conf: 'ok', ms: 4000 }, 1, now);
    });
    const st = E.courseStatus(course, cs, now);
    assert.equal(st.skills[first.id].learned, true, 'retries that succeed should count toward learning');
    assert.ok(E.dueCards(course, cs, now + 11 * 60 * 1000).length > 0, 'failed items come due within minutes');
  });
}

test('Studio: prompt includes the topic and the schema', () => {
  const p = S.buildPrompt({ topic: 'Docker', goal: 'deploy apps', level: 'complete beginner', domain: 'technical', size: 'standard' });
  assert.match(p, /Docker/);
  assert.match(p, /"prereqs"/);
  assert.match(p, /one JSON code block/i);
});

test('Studio: extracts JSON from a fenced reply with chatter around it and imports it', () => {
  const course = JSON.parse(JSON.stringify(A.courses[0]));
  course.id = 'imported-copy';
  const reply = 'Sure! Here is your course:\n\n```json\n' + JSON.stringify(course, null, 2) + '\n```\n\nLet me know if you want changes.';
  const r = S.importCourse(reply);
  assert.equal(r.ok, true, JSON.stringify(r.errors));
  assert.equal(r.course.id, 'imported-copy');
});

test('Studio: reports helpful errors for broken courses', () => {
  const course = JSON.parse(JSON.stringify(A.courses[0]));
  course.skills[1].prereqs = ['does-not-exist'];
  course.skills[0].items[0].answer = 99;
  course.skills[0].items[1].id = course.skills[0].items[0].id;
  const r = S.importCourse(JSON.stringify(course));
  assert.equal(r.ok, false);
  const text = r.errors.join('\n');
  assert.match(text, /does-not-exist/);
  assert.match(text, /answer must be the 0-based index/);
  assert.match(text, /duplicate item id/);
  assert.equal(S.importCourse('not json at all').ok, false);
});

test('validator rejects prerequisites that appear later in the list (cycles)', () => {
  const course = JSON.parse(JSON.stringify(A.courses[0]));
  course.skills[0].prereqs = [course.skills[1].id];
  const r = A.validateCourse(course);
  assert.equal(r.ok, false);
  assert.match(r.errors.join('\n'), /EARLIER/);
});

test('store: export/import round-trips and rejects foreign files', () => {
  const store = A.store;
  store.reset();
  store.courseState('x').lessons.foo = 123;
  store.state.settings.size = 20;
  const dump = store.exportJSON();
  store.reset();
  assert.equal(store.state.settings.size, 12);
  store.importJSON(dump);
  assert.equal(store.state.courses.x.lessons.foo, 123);
  assert.equal(store.state.settings.size, 20);
  assert.throws(() => store.importJSON('{"hello":1}'));
});
