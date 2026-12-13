/* Course validator: used by the Course Studio (import), the test-suite and tools/validate-courses.js. */
(function (G) {
  'use strict';
  const A = (G.AiLearn = G.AiLearn || {});
  const ID = /^[a-z0-9][a-z0-9_-]{0,63}$/;
  const TYPES = ['mcq', 'short', 'order', 'explain'];
  const isStr = (x) => typeof x === 'string' && x.trim().length > 0;
  const isArr = (x) => Array.isArray(x);

  function validateCourse(c) {
    const errors = [];
    const warnings = [];
    const err = (m) => errors.push(m);
    const warn = (m) => warnings.push(m);
    const stats = { stages: 0, skills: 0, items: 0, projects: 0 };

    if (!c || typeof c !== 'object' || isArr(c)) return { ok: false, errors: ['Course must be a JSON object.'], warnings, stats };

    if (!ID.test(c.id || '')) err('course.id must be a lowercase slug (a-z, 0-9, - or _), e.g. "sql-basics".');
    ['title', 'tagline', 'outcome'].forEach((k) => { if (!isStr(c[k])) err('course.' + k + ' is required (non-empty string).'); });
    if (!['technical', 'non-technical'].includes(c.domain)) err('course.domain must be "technical" or "non-technical".');
    if (c.reference != null && !isStr(c.reference)) err('course.reference must be a markdown string when present.');

    // stages
    const stageIds = new Set();
    if (!isArr(c.stages) || c.stages.length < 2) err('course.stages must be an array with at least 2 stages.');
    else {
      stats.stages = c.stages.length;
      c.stages.forEach((s, i) => {
        const p = 'stages[' + i + ']';
        if (!s || !ID.test(s.id || '')) return err(p + '.id must be a slug.');
        if (stageIds.has(s.id)) err(p + ': duplicate stage id "' + s.id + '".');
        stageIds.add(s.id);
        ['title', 'level', 'outcome'].forEach((k) => { if (!isStr(s[k])) err(p + '.' + k + ' is required.'); });
      });
    }

    // skills + items
    const skillIds = new Set();
    const itemIds = new Set();
    const stageHasSkill = new Set();
    if (!isArr(c.skills) || c.skills.length < 3) err('course.skills must be an array with at least 3 skills.');
    else {
      stats.skills = c.skills.length;
      c.skills.forEach((s, i) => {
        const p = 'skills[' + i + ']' + (s && s.id ? ' ("' + s.id + '")' : '');
        if (!s || !ID.test(s.id || '')) return err(p + '.id must be a slug.');
        if (skillIds.has(s.id)) err(p + ': duplicate skill id.');
        if (!stageIds.has(s.stage)) err(p + '.stage "' + s.stage + '" is not a defined stage id.');
        else stageHasSkill.add(s.stage);
        if (!isStr(s.title)) err(p + '.title is required.');
        if (!isStr(s.summary)) err(p + '.summary is required.');
        const pre = s.prereqs == null ? [] : s.prereqs;
        if (!isArr(pre)) err(p + '.prereqs must be an array of skill ids.');
        else pre.forEach((q) => { if (!skillIds.has(q)) err(p + '.prereqs: "' + q + '" must be defined EARLIER in the skills list (skills are listed in teaching order).'); });

        // lesson
        const L = s.lesson;
        if (!L || typeof L !== 'object') err(p + '.lesson is required.');
        else {
          if (!isStr(L.why)) err(p + '.lesson.why is required (why this skill matters).');
          if (!isArr(L.explain) || L.explain.length < 1 || !L.explain.every(isStr)) err(p + '.lesson.explain must be a non-empty array of markdown strings.');
          if (L.example != null && (!isStr(L.example.title) || !isStr(L.example.body))) err(p + '.lesson.example needs {title, body}.');
          if (L.pitfalls != null && (!isArr(L.pitfalls) || !L.pitfalls.every(isStr))) err(p + '.lesson.pitfalls must be an array of strings.');
          if (!isStr(L.keyIdea)) err(p + '.lesson.keyIdea is required (one memorable sentence).');
          if (!L.example) warn(p + ': no worked example (strongly recommended: worked examples speed up novice learning).');
        }

        // items
        const items = s.items;
        if (!isArr(items)) return err(p + '.items must be an array.');
        if (items.length < 4) err(p + ' has only ' + items.length + ' items (min 4, recommended 6+).');
        else if (items.length < 6) warn(p + ' has ' + items.length + ' items (6+ recommended).');
        const types = new Set();
        items.forEach((it, j) => {
          const q = p + '.items[' + j + ']';
          stats.items++;
          if (!it || !ID.test(it.id || '')) return err(q + '.id must be a slug.');
          if (itemIds.has(it.id)) err(q + ': duplicate item id "' + it.id + '" (ids are unique across the whole course).');
          itemIds.add(it.id);
          if (!TYPES.includes(it.type)) return err(q + '.type must be one of ' + TYPES.join(', ') + '.');
          types.add(it.type);
          if (!isStr(it.q)) err(q + '.q (question text) is required.');
          if (!isStr(it.why)) err(q + '.why (explanation shown after answering) is required.');
          if (it.level != null && ![1, 2, 3].includes(it.level)) err(q + '.level must be 1, 2 or 3.');
          if (it.hint != null && !isStr(it.hint)) err(q + '.hint must be a string.');
          if (it.type === 'mcq') {
            if (!isArr(it.choices) || it.choices.length < 2 || it.choices.length > 6 || !it.choices.every(isStr)) err(q + '.choices must be 2-6 strings.');
            else {
              if (new Set(it.choices.map((x) => x.trim().toLowerCase())).size !== it.choices.length) err(q + ': duplicate choices.');
              if (!Number.isInteger(it.answer) || it.answer < 0 || it.answer >= it.choices.length) err(q + '.answer must be the 0-based index of the correct choice.');
            }
          } else if (it.type === 'short') {
            if (!isArr(it.answers) || it.answers.length < 1 || !it.answers.every(isStr)) err(q + '.answers must be a non-empty array of accepted answers.');
          } else if (it.type === 'order') {
            if (!isArr(it.steps) || it.steps.length < 3 || it.steps.length > 8 || !it.steps.every(isStr)) err(q + '.steps must be 3-8 strings in the CORRECT order.');
            else if (new Set(it.steps).size !== it.steps.length) err(q + ': duplicate steps.');
          } else if (it.type === 'explain') {
            if (!isStr(it.model)) err(q + '.model (model answer) is required.');
            if (!isArr(it.checklist) || it.checklist.length < 2 || it.checklist.length > 6 || !it.checklist.every(isStr)) err(q + '.checklist must be 2-6 key points a good answer contains.');
          }
        });
        if (items.length >= 6 && types.size < 2) warn(p + ': only one item type; mix question types for better retrieval practice.');
        skillIds.add(s.id);
      });
      stageIds.forEach((sid) => { if (!stageHasSkill.has(sid)) err('stage "' + sid + '" has no skills.'); });
      // stage order must be non-decreasing along the skills list
      if (isArr(c.stages)) {
        const order = c.stages.map((s) => s && s.id);
        let last = -1;
        c.skills.forEach((s) => {
          const idx = order.indexOf(s && s.stage);
          if (idx !== -1) {
            if (idx < last) err('skill "' + s.id + '" appears after skills of a later stage; list skills stage by stage.');
            last = Math.max(last, idx);
          }
        });
      }
    }

    // projects
    if (c.projects != null) {
      if (!isArr(c.projects)) err('course.projects must be an array.');
      else {
        stats.projects = c.projects.length;
        const pids = new Set();
        c.projects.forEach((pr, i) => {
          const p = 'projects[' + i + ']';
          if (!pr || !ID.test(pr.id || '')) return err(p + '.id must be a slug.');
          if (pids.has(pr.id)) err(p + ': duplicate project id.');
          pids.add(pr.id);
          if (!stageIds.has(pr.stage)) err(p + '.stage is not a defined stage id.');
          if (!isStr(pr.title) || !isStr(pr.brief)) err(p + ' needs title and brief.');
          if (!isArr(pr.rubric) || pr.rubric.length < 2 || !pr.rubric.every(isStr)) err(p + '.rubric must be 2+ checkable criteria.');
          if (pr.requires != null) {
            if (!isArr(pr.requires)) err(p + '.requires must be an array of skill ids.');
            else pr.requires.forEach((q) => { if (!skillIds.has(q)) err(p + '.requires: unknown skill "' + q + '".'); });
          }
        });
      }
    } else warn('No projects. Projects are how learners prove transfer; add at least one per two stages.');

    if (c.sources != null) {
      if (!isArr(c.sources) || !c.sources.every((s) => s && isStr(s.title))) err('course.sources must be an array of {title, author?, year?}.');
    } else warn('No sources listed. Cite the research or books the content is based on.');

    return { ok: errors.length === 0, errors, warnings, stats };
  }

  A.validateCourse = validateCourse;
})(typeof window !== 'undefined' ? window : globalThis);
