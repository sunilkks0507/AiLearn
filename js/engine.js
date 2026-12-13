/*
 * AiLearn engine: mastery gating, session building, grading, placement test, statistics.
 * Pure logic (no DOM) so it can be unit-tested in Node.
 *
 * Course state (per course):
 *   cards    { itemId: fsrs card }           memory state of every item the learner has seen
 *   lessons  { skillId: timestamp }          lessons read
 *   placed   { skillId: timestamp }          skills accepted as known via the placement test
 *   projects { projectId: {checks[], notes, done} }
 *   journal  [ {t, text} ]                   end-of-session reflections
 *   diag     { at, passed[], failed } | null
 */
(function (G) {
  'use strict';
  const A = (G.AiLearn = G.AiLearn || {});
  const U = A.util;
  const F = A.fsrs;
  const DAY = U.DAY;
  const LEARNED_THRESHOLD = 0.8; // share of a skill's items answered correctly before dependants unlock

  function newCourseState(now) {
    return { enrolledAt: now, cards: {}, lessons: {}, placed: {}, projects: {}, journal: [], diag: null };
  }

  const cache = new WeakMap();
  function index(course) {
    let ix = cache.get(course);
    if (ix) return ix;
    ix = { skill: new Map(), item: new Map(), stageOrder: new Map(), skillsByStage: new Map() };
    (course.stages || []).forEach((s, i) => { ix.stageOrder.set(s.id, i); ix.skillsByStage.set(s.id, []); });
    (course.skills || []).forEach((s) => {
      ix.skill.set(s.id, s);
      (ix.skillsByStage.get(s.stage) || []).push(s);
      (s.items || []).forEach((it) => ix.item.set(it.id, { item: it, skill: s }));
    });
    cache.set(course, ix);
    return ix;
  }

  /* ---------- skill / course status ---------- */

  function skillMetrics(cs, skill, now) {
    const items = skill.items || [];
    const n = items.length || 1;
    let seen = 0, known = 0, strength = 0;
    const placed = !!cs.placed[skill.id];
    items.forEach((it) => {
      const c = cs.cards[it.id];
      if (c) {
        seen++;
        if (c.ok) known++;
        strength += F.cardR(c, now) * Math.min(1, c.s / 10) * (c.ok ? 1 : 0.3);
      } else if (placed) strength += 0.5;
    });
    const lessonSeen = !!cs.lessons[skill.id];
    const learned = placed || (lessonSeen && known / n >= LEARNED_THRESHOLD);
    return { seen, known, total: items.length, lessonSeen, placed, learned, mastery: strength / n };
  }

  function courseStatus(course, cs, now) {
    now = now || Date.now();
    const ix = index(course);
    const skills = {};
    course.skills.forEach((s) => {
      const m = skillMetrics(cs, s, now);
      const unlocked = (s.prereqs || []).every((p) => skills[p] && skills[p].learned);
      let state;
      if (m.learned) state = m.mastery >= 0.85 ? 'mastered' : 'learned';
      else if (!unlocked) state = 'locked';
      else if (m.seen > 0 || m.lessonSeen) state = 'learning';
      else state = 'new';
      const progress = m.learned ? 1 : Math.min(0.8, (m.known / (m.total || 1)) * 0.8);
      skills[s.id] = Object.assign({ id: s.id, unlocked, state, progress }, m);
    });
    const stages = course.stages.map((st) => {
      const list = ix.skillsByStage.get(st.id) || [];
      const learned = list.filter((s) => skills[s.id].learned).length;
      const mastered = list.filter((s) => skills[s.id].state === 'mastered').length;
      const progress = list.length ? list.reduce((a, s) => a + skills[s.id].progress, 0) / list.length : 0;
      const projects = (course.projects || []).filter((p) => p.stage === st.id);
      const projectsDone = projects.filter((p) => cs.projects[p.id] && cs.projects[p.id].done).length;
      return { id: st.id, total: list.length, learned, mastered, progress, cleared: list.length > 0 && learned === list.length, projects: projects.length, projectsDone };
    });
    const current = stages.findIndex((s) => !s.cleared);
    const overall = course.skills.length ? course.skills.reduce((a, s) => a + skills[s.id].progress, 0) / course.skills.length : 0;
    return { skills, stages, currentStage: current === -1 ? stages.length - 1 : current, complete: current === -1, overall };
  }

  /* ---------- due cards ---------- */

  function dueCards(course, cs, now) {
    const ix = index(course);
    const out = [];
    Object.keys(cs.cards).forEach((id) => {
      const ref = ix.item.get(id);
      const c = cs.cards[id];
      if (ref && c.due <= now) out.push({ itemId: id, skillId: ref.skill.id, card: c, r: F.cardR(c, now) });
    });
    out.sort((a, b) => a.r - b.r);
    return out;
  }

  function nextSkill(course, cs, status) {
    return course.skills.find((s) => status.skills[s.id].unlocked && !status.skills[s.id].learned) || null;
  }

  /* ---------- session building ---------- */

  /**
   * Build a study session: warm-up retrieval of due items, then the next lesson with new practice items.
   * opts: { size, now, rnd, focus }
   */
  function buildSession(course, cs, opts) {
    opts = opts || {};
    const now = opts.now || Date.now();
    const size = opts.size || 12;
    const rnd = opts.rnd || Math.random;
    const ix = index(course);
    const status = courseStatus(course, cs, now);
    const steps = [];
    const meta = { reviews: 0, newItems: 0, extra: 0, skill: null, lesson: false, empty: false };
    const used = new Set();
    const addItem = (itemId, mode) => {
      if (used.has(itemId)) return;
      used.add(itemId);
      steps.push({ kind: 'item', itemId, skillId: ix.item.get(itemId).skill.id, mode });
    };

    let target = null;
    if (opts.focus && ix.skill.has(opts.focus)) target = ix.skill.get(opts.focus);

    if (opts.practice) {
      // Extra practice: weakest memories first (lowest retrievability), no new material.
      Object.keys(cs.cards).filter((id) => ix.item.has(id))
        .map((id) => ({ id, r: F.cardR(cs.cards[id], now) }))
        .sort((a, b) => a.r - b.r).slice(0, size)
        .forEach((x) => { addItem(x.id, 'extra'); meta.extra++; });
      meta.empty = steps.length === 0;
      return { steps: U.shuffle(steps, rnd), meta, status };
    }

    if (!target) {
      const maxRev = Math.ceil(size * 0.6);
      U.shuffle(dueCards(course, cs, now).slice(0, maxRev), rnd).forEach((d) => addItem(d.itemId, 'review'));
      meta.reviews = steps.length;
      target = nextSkill(course, cs, status);
    }

    if (target) {
      meta.skill = target.id;
      if (!cs.lessons[target.id]) { steps.push({ kind: 'lesson', skillId: target.id }); meta.lesson = true; }
      const lvl = (it) => it.level || 2;
      const unseen = target.items.map((it, i) => ({ it, i })).filter((x) => !cs.cards[x.it.id]).sort((a, b) => lvl(a.it) - lvl(b.it) || a.i - b.i).map((x) => x.it);
      const room = Math.max(4, size - meta.reviews);
      unseen.slice(0, room).forEach((it) => { addItem(it.id, 'new'); meta.newItems++; });
      // items of this skill answered wrongly but not yet due: re-practice them now
      target.items.filter((it) => cs.cards[it.id] && !cs.cards[it.id].ok).forEach((it) => { if (steps.filter((s) => s.kind === 'item').length < size) addItem(it.id, 'review'); });
    }

    // Top up so a session is never empty: unseen items of placed skills first, then weakest cards.
    const itemCount = () => steps.filter((s) => s.kind === 'item').length;
    const minItems = Math.min(6, size);
    if (itemCount() < minItems) {
      const placedUnseen = [];
      course.skills.forEach((s) => { if (cs.placed[s.id]) s.items.forEach((it) => { if (!cs.cards[it.id]) placedUnseen.push(it.id); }); });
      U.shuffle(placedUnseen, rnd).forEach((id) => { if (itemCount() < minItems) { addItem(id, 'check'); meta.extra++; } });
    }
    if (itemCount() < minItems) {
      const pool = Object.keys(cs.cards)
        .filter((id) => ix.item.has(id) && !used.has(id) && (!opts.focus || ix.item.get(id).skill.id === opts.focus))
        .map((id) => ({ id, r: F.cardR(cs.cards[id], now) }))
        .sort((a, b) => a.r - b.r);
      U.shuffle(pool.slice(0, minItems * 2), rnd).forEach((x) => { if (itemCount() < minItems) { addItem(x.id, 'extra'); meta.extra++; } });
    }
    meta.empty = itemCount() === 0 && !meta.lesson;
    return { steps, meta, status };
  }

  /* ---------- grading ---------- */

  /** res: { correct, conf: 'guess'|'ok'|'sure'|null, ms, hinted, self (0..1, explain items) } -> FSRS grade 1-4 */
  function gradeFor(item, res) {
    if (item.type === 'explain') {
      const f = res.self == null ? 0 : res.self;
      if (f < 0.4) return 1;
      if (f < 0.75) return 2;
      if (f < 1) return 3;
      return res.conf === 'sure' ? 4 : 3;
    }
    if (!res.correct) return 1;
    if (res.hinted || res.conf === 'guess') return 2;
    if (res.conf === 'sure' && res.ms < 12000) return 4;
    return 3;
  }

  /** Check a typed / chosen answer for auto-gradable items. response depends on type. */
  function checkAnswer(item, response) {
    if (item.type === 'mcq') return response === item.answer;
    if (item.type === 'short') {
      const r = U.normAnswer(response);
      return !!r && item.answers.some((a) => U.normAnswer(a) === r);
    }
    if (item.type === 'order') return Array.isArray(response) && response.length === item.steps.length && response.every((s, i) => s === item.steps[i]);
    return false;
  }

  /** Record one answer. attempt 0 = first try this session (scheduled by FSRS); later retries only flip `ok`. */
  function recordAnswer(state, courseId, cs, item, grade, res, attempt, now) {
    if (attempt === 0) cs.cards[item.id] = F.review(cs.cards[item.id] || null, grade, now);
    else if (cs.cards[item.id] && grade > 1) cs.cards[item.id].ok = true;
    state.log = state.log || [];
    state.log.push({ t: now, c: courseId, i: item.id, g: grade, ok: grade > 1, cf: res.conf || null, ms: Math.min(res.ms || 0, 180000), a: attempt });
    if (state.log.length > 6000) state.log.splice(0, state.log.length - 6000);
  }

  /* ---------- placement test ---------- */

  const PASS_RATIO = 2 / 3;

  function buildDiagnostic(course, rnd) {
    rnd = rnd || Math.random;
    const ix = index(course);
    const stageQueues = course.stages.map((st) => {
      const skills = ix.skillsByStage.get(st.id) || [];
      const picks = [];
      const candidates = (s) => s.items.filter((it) => it.type !== 'explain');
      const order = U.shuffle(skills, rnd);
      let round = 0;
      while (picks.length < 3 && round < 3 && order.length) {
        for (const s of order) {
          const pool = candidates(s).filter((it) => !picks.includes(it));
          if (!pool.length) continue;
          const mid = pool.filter((it) => (it.level || 2) === 2);
          picks.push(U.shuffle(mid.length ? mid : pool, rnd)[0]);
          if (picks.length === 3) break;
        }
        round++;
      }
      return picks.map((it) => ({ kind: 'item', itemId: it.id, skillId: ix.item.get(it.id).skill.id, mode: 'diag' }));
    });
    let stage = 0, pos = 0, correct = 0, failed = -1;
    const results = [];
    return {
      total: stageQueues.reduce((a, q) => a + q.length, 0),
      next() {
        while (stage < stageQueues.length && pos >= stageQueues[stage].length) {
          const n = stageQueues[stage].length;
          const passed = n === 0 || correct / n >= PASS_RATIO - 1e-9;
          if (!passed) { failed = stage; return null; }
          stage++; pos = 0; correct = 0;
        }
        if (stage >= stageQueues.length) return null;
        return stageQueues[stage][pos++];
      },
      record(itemId, ok) { results.push({ itemId, ok }); if (ok) correct++; },
      failedStage() { return failed; },
      results,
      /** Apply results to course state: seed cards for tested items, place skills of passed stages. */
      apply(cs, now) {
        results.forEach((r) => { cs.cards[r.itemId] = F.review(null, r.ok ? 3 : 1, now); });
        const passed = [];
        for (let i = 0; i < course.stages.length; i++) {
          if (failed !== -1 && i >= failed) break;
          passed.push(course.stages[i].id);
          (ix.skillsByStage.get(course.stages[i].id) || []).forEach((s) => { cs.placed[s.id] = now; });
        }
        cs.diag = { at: now, passed, failed: failed === -1 ? null : course.stages[failed].id, answered: results.length, correct: results.filter((r) => r.ok).length };
        return cs.diag;
      },
    };
  }

  /* ---------- statistics ---------- */

  function stats(state, courseId, course, cs, now) {
    now = now || Date.now();
    const log = (state.log || []).filter((l) => l.c === courseId);
    const first = log.filter((l) => l.a === 0);
    const week = first.filter((l) => now - l.t < 7 * DAY);
    const days = new Set(first.map((l) => U.dayKey(l.t)));
    let streak = 0;
    let d = now;
    if (!days.has(U.dayKey(d))) d -= DAY; // today not studied yet: streak survives until tomorrow
    while (days.has(U.dayKey(d))) { streak++; d -= DAY; }
    const calib = { guess: { n: 0, ok: 0 }, ok: { n: 0, ok: 0 }, sure: { n: 0, ok: 0 } };
    first.forEach((l) => { if (l.cf && calib[l.cf]) { calib[l.cf].n++; if (l.ok) calib[l.cf].ok++; } });
    const ix = index(course);
    const cards = Object.keys(cs.cards).filter((id) => ix.item.has(id));
    const retention = cards.length ? cards.reduce((a, id) => a + F.cardR(cs.cards[id], now), 0) / cards.length : null;
    const ms = log.reduce((a, l) => a + Math.min(l.ms || 0, 90000), 0);
    return {
      answered: first.length,
      accuracy7: week.length ? week.filter((l) => l.ok).length / week.length : null,
      streak,
      calib,
      retention,
      cards: cards.length,
      due: dueCards(course, cs, now).length,
      minutes: Math.round(ms / 60000),
      studiedToday: days.has(U.dayKey(now)),
      byDay: lastDays(first, now, 14),
    };
  }

  function lastDays(first, now, n) {
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      const k = U.dayKey(now - i * DAY);
      out.push({ day: k, n: first.filter((l) => U.dayKey(l.t) === k).length });
    }
    return out;
  }

  A.engine = { newCourseState, index, skillMetrics, courseStatus, dueCards, nextSkill, buildSession, gradeFor, checkAnswer, recordAnswer, buildDiagnostic, stats, LEARNED_THRESHOLD };
})(typeof window !== 'undefined' ? window : globalThis);
