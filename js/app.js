/* AiLearn UI: hash-routed single page app, no framework, no build step. */
(function (G) {
  'use strict';
  const A = G.AiLearn;
  const { util: U, engine: E, store, studio } = A;
  const esc = U.esc, md = U.md;
  const ti = (s) => U.inline(U.esc(s)); // inline-formatted, escaped text
  const $ = (sel, el) => (el || document).querySelector(sel);
  const app = () => document.getElementById('app');

  /* ------------------------------------------------------------------ helpers */

  function allCourses() {
    const built = (A.courses || []).map((c) => Object.assign({}, c, { _builtin: true }));
    const ids = new Set(built.map((c) => c.id));
    const imported = Object.values(store.state.imported || {}).filter((c) => !ids.has(c.id)).map((c) => Object.assign({}, c, { _imported: true }));
    return built.concat(imported);
  }
  const getCourse = (id) => allCourses().find((c) => c.id === id);
  const itemCount = (c) => c.skills.reduce((a, s) => a + s.items.length, 0);
  const pct = (x) => Math.round(x * 100) + '%';
  const STATE_LABEL = { locked: 'Locked', new: 'Ready', learning: 'In progress', learned: 'Learned', mastered: 'Mastered' };

  function toast(msg) {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg;
    t.className = 'show';
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (t.className = ''), 2600);
  }

  function copyText(text) {
    const done = () => toast('Copied to clipboard');
    if (G.navigator && navigator.clipboard && G.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('Copy failed: select the text and copy manually'); }
    ta.remove();
  }

  function applyTheme() {
    const t = store.state.settings.theme;
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
    else document.documentElement.removeAttribute('data-theme');
  }

  function globalStreak() {
    const days = new Set((store.state.log || []).filter((l) => l.a === 0).map((l) => U.dayKey(l.t)));
    let streak = 0, d = Date.now();
    if (!days.has(U.dayKey(d))) d -= U.DAY;
    while (days.has(U.dayKey(d))) { streak++; d -= U.DAY; }
    return streak;
  }

  function setTitle(t) { document.title = (t ? t + ' · ' : '') + 'AiLearn'; }
  function shell(inner, opts) {
    opts = opts || {};
    app().innerHTML = inner;
    if (!opts.keepScroll) window.scrollTo(0, 0);
  }
  const nav = (active) => `
    <header class="topbar">
      <a class="brand" href="#/" aria-label="AiLearn home"><span class="logo">A</span><span>AiLearn</span></a>
      <nav aria-label="Main">
        <a href="#/" ${active === 'home' ? 'aria-current="page"' : ''}>Library</a>
        <a href="#/studio" ${active === 'studio' ? 'aria-current="page"' : ''}>Course Studio</a>
        <a href="#/data" ${active === 'data' ? 'aria-current="page"' : ''}>Settings</a>
      </nav>
    </header>`;

  /* ------------------------------------------------------------------ router */

  let session = null; // active study / placement session

  function route() {
    const hash = location.hash.replace(/^#\/?/, '');
    const [path, query] = hash.split('?');
    const parts = path.split('/').filter(Boolean);
    const params = new URLSearchParams(query || '');
    if (session && !(parts[0] === 'c' && (parts[2] === 'study' || parts[2] === 'placement'))) session = null;
    if (!parts.length) return viewHome();
    if (parts[0] === 'studio') return viewStudio();
    if (parts[0] === 'data') return viewData();
    if (parts[0] === 'c' && parts[1]) {
      const course = getCourse(parts[1]);
      if (!course) return viewNotFound();
      if (parts[2] === 'study') return startSession(course, params.get('skill'), params.get('mode') === 'practice');
      if (parts[2] === 'placement') return viewPlacementIntro(course);
      if (parts[2] === 'lesson' && parts[3]) return viewLessonOnly(course, parts[3]);
      if (parts[2] === 'project' && parts[3]) return viewProject(course, parts[3]);
      return viewCourse(course);
    }
    return viewNotFound();
  }
  const go = (h) => { if (location.hash === h) route(); else location.hash = h; };

  function viewNotFound() {
    setTitle('Not found');
    shell(nav() + `<main class="wrap narrow"><h1>Page not found</h1><p><a class="btn" href="#/">Back to library</a></p></main>`);
  }

  /* ------------------------------------------------------------------ home */

  function viewHome() {
    setTitle('');
    const courses = allCourses();
    const now = Date.now();
    let dueTotal = 0, resume = null, resumeScore = -1;
    courses.forEach((c) => {
      const cs = store.state.courses[c.id];
      if (!cs) return;
      const due = E.dueCards(c, cs, now).length;
      dueTotal += due;
      const last = (store.state.log || []).filter((l) => l.c === c.id).slice(-1)[0];
      const score = last ? last.t : cs.enrolledAt || 0;
      if (score > resumeScore) { resumeScore = score; resume = c; }
    });
    const streak = globalStreak();
    const cards = courses.map((c) => {
      const cs = store.state.courses[c.id];
      const st = cs ? E.courseStatus(c, cs, now) : null;
      const due = cs ? E.dueCards(c, cs, now).length : 0;
      return `
      <article class="card course-card">
        <div class="pills"><span class="pill ${c.domain === 'technical' ? 'tech' : 'soft'}">${c.domain === 'technical' ? 'Technical' : 'Non-technical'}</span>${c._imported ? '<span class="pill">Imported</span>' : ''}${due ? `<span class="pill warn">${due} due</span>` : ''}</div>
        <h3><a href="#/c/${esc(c.id)}">${esc(c.title)}</a></h3>
        <p class="muted">${esc(c.tagline)}</p>
        <p class="meta">${c.stages.length} stages · ${c.skills.length} skills · ${itemCount(c)} practice items</p>
        <div class="bar" role="progressbar" aria-valuenow="${st ? Math.round(st.overall * 100) : 0}" aria-valuemin="0" aria-valuemax="100" aria-label="Course progress"><i style="width:${st ? pct(st.overall) : '0%'}"></i></div>
        <div class="row between"><span class="muted small">${st ? pct(st.overall) + ' complete' : 'Not started'}</span><a class="btn ${st ? '' : 'primary'}" href="#/c/${esc(c.id)}">${st ? 'Continue' : 'Start'}</a></div>
      </article>`;
    }).join('');
    shell(`${nav('home')}
    <main class="wrap">
      <section class="hero">
        <p class="eyebrow">Beginner to expert, built on learning science</p>
        <h1>Learn anything by <em>doing the retrieval</em>, not rereading.</h1>
        <p class="lead">Pick a path. Every session mixes quick recall of what you're about to forget, one new idea with a worked example, and practice that fades the hints. Mastery unlocks the next step.</p>
        <div class="row">
          ${resume ? `<a class="btn primary big" href="#/c/${esc(resume.id)}/study">Continue: ${esc(resume.title)}</a>` : `<a class="btn primary big" href="#/c/${esc(courses[0] ? courses[0].id : '')}">Start your first course</a>`}
          <a class="btn big" href="#/studio">Create a course with Claude</a>
        </div>
        <ul class="stats-inline">
          <li><strong>${streak}</strong> day streak</li>
          <li><strong>${dueTotal}</strong> reviews due</li>
          <li><strong>${courses.length}</strong> courses</li>
        </ul>
      </section>
      <section aria-labelledby="lib"><h2 id="lib">Course library</h2><div class="grid">${cards}
        <article class="card course-card dashed"><h3><a href="#/studio">Create your own</a></h3><p class="muted">Any topic, technical or not. The Studio writes a prompt for Claude and imports the course it designs, using your Claude plan, no API key.</p><a class="btn" href="#/studio">Open Course Studio</a></article>
      </div></section>
      <section aria-labelledby="how"><h2 id="how">How a session works</h2>
        <ol class="steps">
          <li><strong>Placement</strong><span>A 5-minute test finds where to start, so experts skip what they know.</span></li>
          <li><strong>Retrieve</strong><span>Items you're about to forget come back first (spaced repetition, FSRS model).</span></li>
          <li><strong>Learn</strong><span>One short lesson with a worked example, then practice with fading hints.</span></li>
          <li><strong>Calibrate</strong><span>Rate your confidence before each answer. High-confidence mistakes teach the most.</span></li>
          <li><strong>Build</strong><span>Projects at each stage prove you can transfer the skill to real work.</span></li>
        </ol>
        <p class="muted small">The research behind each choice is in <a href="https://github.com/sunilkks0507/AiLearn/blob/main/docs/DESIGN.md" target="_blank" rel="noopener">docs/DESIGN.md</a>.</p>
      </section>
    </main>`);
  }

  /* ------------------------------------------------------------------ course page */

  function viewCourse(course) {
    setTitle(course.title);
    const now = Date.now();
    const cs = store.state.courses[course.id] || null;
    const csv = cs || E.newCourseState(now);
    const st = E.courseStatus(course, csv, now);
    const stats = E.stats(store.state, course.id, course, csv, now);
    const next = E.nextSkill(course, csv, st);
    const cur = course.stages[st.currentStage];
    const started = !!cs;
    const sessionLabel = !started ? 'Start learning' : stats.due ? `Start session · ${stats.due} due` : next ? 'Start session' : 'Practice session';
    const stageHtml = course.stages.map((stg, i) => {
      const ss = st.stages[i];
      const skills = course.skills.filter((s) => s.stage === stg.id);
      const projects = (course.projects || []).filter((p) => p.stage === stg.id);
      return `
      <section class="stage ${i === st.currentStage ? 'current' : ''} ${ss.cleared ? 'cleared' : ''}">
        <div class="stage-head">
          <div><span class="pill level">${esc(stg.level)}</span><h3>${esc(stg.title)}</h3><p class="muted">${ti(stg.outcome)}</p></div>
          <div class="stage-prog"><span>${ss.learned}/${ss.total} skills</span><div class="bar sm"><i style="width:${pct(ss.progress)}"></i></div></div>
        </div>
        <div class="skills">${skills.map((s) => {
          const k = st.skills[s.id];
          return `<button class="skill ${k.state}" data-act="skill" data-id="${esc(s.id)}" aria-label="${esc(s.title)}: ${STATE_LABEL[k.state]}">
            <span class="dot" aria-hidden="true"></span><span class="s-title">${esc(s.title)}</span><span class="s-state">${STATE_LABEL[k.state]}</span></button>`;
        }).join('')}</div>
        ${projects.map((p) => {
          const pr = csv.projects[p.id];
          const ready = (p.requires || []).every((r) => st.skills[r] && st.skills[r].learned);
          return `<a class="project ${pr && pr.done ? 'done' : ''} ${ready ? '' : 'wait'}" href="#/c/${esc(course.id)}/project/${esc(p.id)}"><span class="pill">${pr && pr.done ? 'Project complete' : ready ? 'Project ready' : 'Project'}</span><strong>${esc(p.title)}</strong><span class="muted small">${ready ? 'Build something real to prove the skill.' : 'Unlocks after: ' + esc((p.requires || []).filter((r) => !(st.skills[r] && st.skills[r].learned)).map((r) => (course.skills.find((s) => s.id === r) || {}).title).join(', '))}</span></a>`;
        }).join('')}
      </section>`;
    }).join('');

    const maxDay = Math.max(1, ...stats.byDay.map((d) => d.n));
    const calibRow = (k, label) => {
      const c = stats.calib[k];
      return `<tr><td>${label}</td><td>${c.n}</td><td>${c.n ? pct(c.ok / c.n) : '–'}</td></tr>`;
    };
    const journal = (csv.journal || []).slice(-4).reverse();

    shell(`${nav()}
    <main class="wrap">
      <p class="crumb"><a href="#/">← Library</a></p>
      <section class="course-head">
        <div>
          <div class="pills"><span class="pill ${course.domain === 'technical' ? 'tech' : 'soft'}">${course.domain === 'technical' ? 'Technical' : 'Non-technical'}</span><span class="pill level">Now: ${esc(cur.level)}</span></div>
          <h1>${esc(course.title)}</h1>
          <p class="lead">${esc(course.tagline)}</p>
          <p class="outcome"><strong>By the end you can:</strong> ${ti(course.outcome)}</p>
        </div>
        <aside class="card cta">
          <div class="ring-row"><div class="big-num">${pct(st.overall)}</div><div class="muted small">of the path learned</div></div>
          <div class="bar"><i style="width:${pct(st.overall)}"></i></div>
          <a class="btn primary big block" href="#/c/${esc(course.id)}/study">${esc(sessionLabel)}</a>
          <p class="muted small center">${next ? 'Next up: <strong>' + esc(next.title) + '</strong>' : st.complete ? 'Path complete. Keep your skills sharp with reviews.' : ''}</p>
          <div class="row center">${stats.cards ? `<a class="btn small" href="#/c/${esc(course.id)}/study?mode=practice">Extra practice</a>` : ''}<a class="btn small" href="#/c/${esc(course.id)}/placement">${csv.diag ? 'Retake placement test' : 'Take placement test'}</a></div>
        </aside>
      </section>

      <section class="stat-tiles" aria-label="Your stats">
        <div class="tile"><strong>${stats.streak}</strong><span>day streak</span></div>
        <div class="tile"><strong>${stats.due}</strong><span>reviews due</span></div>
        <div class="tile"><strong>${stats.retention == null ? '–' : pct(stats.retention)}</strong><span>est. retention now</span></div>
        <div class="tile"><strong>${stats.accuracy7 == null ? '–' : pct(stats.accuracy7)}</strong><span>7-day accuracy</span></div>
        <div class="tile"><strong>${stats.minutes}</strong><span>minutes studied</span></div>
      </section>

      <h2>Your path</h2>
      <p class="muted">Skills unlock when their prerequisites are learned (about 80% of items answered correctly). Click any skill for details, or to study it directly.</p>
      ${stageHtml}

      ${course.reference ? `<details class="card ref"><summary>Course reference</summary><div class="prose">${md(course.reference)}</div></details>` : ''}

      <div class="two-col">
        <section class="card"><h3>Last 14 days</h3>
          <div class="spark" role="img" aria-label="Questions answered per day, last 14 days">${stats.byDay.map((d) => `<i title="${d.day}: ${d.n}" style="height:${Math.max(4, (d.n / maxDay) * 100)}%"></i>`).join('')}</div>
          <p class="muted small">Daily practice beats long cramming. ${stats.answered} questions answered in total.</p>
        </section>
        <section class="card"><h3>Confidence calibration</h3>
          <table class="mini"><thead><tr><th>You said</th><th>Answers</th><th>Actually right</th></tr></thead><tbody>${calibRow('guess', 'Guess')}${calibRow('ok', 'Think so')}${calibRow('sure', 'Sure')}</tbody></table>
          <p class="muted small">Well calibrated means "Sure" is right far more often than "Guess". Experts know what they know.</p>
        </section>
      </div>

      ${journal.length ? `<section class="card"><h3>Your reflections</h3><ul class="journal">${journal.map((j) => `<li><time>${new Date(j.t).toLocaleDateString()}</time> ${esc(j.text)}</li>`).join('')}</ul></section>` : ''}

      ${course.sources ? `<section class="card"><h3>Sources &amp; further reading</h3><ul class="sources">${course.sources.map((s) => `<li>${esc(s.title)}${s.author ? ' · ' + esc(s.author) : ''}${s.year ? ' (' + esc(s.year) + ')' : ''}</li>`).join('')}</ul></section>` : ''}

      <p class="row"><button class="btn danger small" data-act="reset-course" data-id="${esc(course.id)}">Reset progress for this course</button></p>
    </main>
    <dialog id="dlg"></dialog>`);
  }

  function openSkillDialog(course, skillId) {
    const cs = store.state.courses[course.id] || E.newCourseState(Date.now());
    const st = E.courseStatus(course, cs, Date.now());
    const s = course.skills.find((x) => x.id === skillId);
    const k = st.skills[skillId];
    const pre = (s.prereqs || []).map((p) => course.skills.find((x) => x.id === p)).filter(Boolean);
    const dlg = $('#dlg');
    dlg.innerHTML = `
      <form method="dialog" class="dlg-inner">
        <div class="pills"><span class="pill state-${k.state}">${STATE_LABEL[k.state]}</span><span class="pill">${s.items.length} items · ~${s.minutes || 15} min</span></div>
        <h3>${esc(s.title)}</h3>
        <p>${ti(s.summary)}</p>
        <div class="bar"><i style="width:${pct(k.mastery)}"></i></div>
        <p class="muted small">Memory strength ${pct(k.mastery)} · ${k.known}/${k.total} items known</p>
        ${pre.length ? `<p class="small"><strong>Prerequisites:</strong> ${pre.map((p) => `${esc(p.title)} ${st.skills[p.id].learned ? '✓' : '✗'}`).join(', ')}</p>` : ''}
        ${!k.unlocked && !k.learned ? '<p class="note">Locked: learn the prerequisites first. You can still study it directly if you already know the basics.</p>' : ''}
        <div class="row end">
          <button class="btn" value="close">Close</button>
          <a class="btn" href="#/c/${esc(course.id)}/lesson/${esc(s.id)}">Read lesson</a>
          <a class="btn primary" href="#/c/${esc(course.id)}/study?skill=${esc(s.id)}">${k.state === 'new' || k.state === 'locked' ? 'Study this skill' : 'Practice this skill'}</a>
        </div>
      </form>`;
    dlg.showModal();
  }

  function viewLessonOnly(course, skillId) {
    const s = course.skills.find((x) => x.id === skillId);
    if (!s) return viewNotFound();
    setTitle(s.title);
    shell(`${nav()}<main class="wrap narrow"><p class="crumb"><a href="#/c/${esc(course.id)}">← ${esc(course.title)}</a></p>${lessonHtml(course, s)}
      <p class="row"><a class="btn primary" href="#/c/${esc(course.id)}/study?skill=${esc(s.id)}">Practice this skill</a></p></main>`);
  }

  /* ------------------------------------------------------------------ lesson */

  function lessonHtml(course, s) {
    const L = s.lesson;
    return `<article class="lesson">
      <p class="eyebrow">Lesson · ~${s.minutes || 15} min</p>
      <h1>${esc(s.title)}</h1>
      <div class="callout"><strong>Why it matters.</strong> ${ti(L.why)}</div>
      <div class="prose">${L.explain.map((p) => md(p)).join('')}</div>
      ${L.example ? `<section class="example"><h3>Worked example: ${ti(L.example.title)}</h3><div class="prose">${md(L.example.body)}</div></section>` : ''}
      ${L.pitfalls && L.pitfalls.length ? `<section class="pitfalls"><h3>Watch out</h3><ul>${L.pitfalls.map((p) => `<li>${ti(p)}</li>`).join('')}</ul></section>` : ''}
      <p class="key-idea"><span>Key idea</span>${ti(L.keyIdea)}</p>
    </article>`;
  }

  /* ------------------------------------------------------------------ session player */

  function startSession(course, focus, practice) {
    const cs = store.state.courses[course.id] || (store.courseState(course.id), store.state.courses[course.id]);
    store.save();
    const built = E.buildSession(course, cs, { size: store.state.settings.size, focus: focus || null, practice: !!practice });
    if (built.meta.empty) {
      setTitle(course.title);
      shell(`${nav()}<main class="wrap narrow center"><h1>All caught up</h1><p class="lead">Nothing is due and there's no new material available right now. Come back tomorrow, or try the placement test to unlock more.</p><p class="row center"><a class="btn primary" href="#/c/${esc(course.id)}">Back to course</a></p></main>`);
      return;
    }
    session = {
      mode: 'study', course, cs, queue: built.steps.slice(), total: built.steps.filter((s) => s.kind === 'item').length,
      answered: 0, results: [], meta: built.meta, cur: null, startedAt: Date.now(), focus: !!focus,
    };
    nextStep();
  }

  function nextStep() {
    const S = session;
    if (!S) return;
    const step = S.mode === 'diag' ? S.diag.next() : S.queue.shift();
    if (!step) return S.mode === 'diag' ? finishPlacement() : finishSession();
    if (step.kind === 'lesson') {
      S.cur = { step, skill: S.course.skills.find((s) => s.id === step.skillId) };
      return renderPlayer(`${lessonHtml(S.course, S.cur.skill)}<p class="row"><button class="btn primary big" data-act="lesson-done">Start practice →</button></p>`, 'lesson');
    }
    const ref = E.index(S.course).item.get(step.itemId);
    const item = ref.item;
    const cur = {
      step, item, skill: ref.skill, attempt: step.attempt || 0, t0: Date.now(), hinted: false, conf: 'ok', chosen: null, done: false, correct: null,
      perm: null, pool: null, ans: [], phase: 'write', text: '', checks: [],
    };
    if (item.type === 'mcq') {
      cur.perm = item.choices.map((_, i) => i);
      if (!item.fixedOrder && !item.choices.some((c) => /\b(all|none) of the above\b/i.test(c))) cur.perm = U.shuffle(cur.perm);
    }
    if (item.type === 'order') cur.pool = U.shuffle(item.steps);
    S.cur = cur;
    renderItem();
  }

  const MODE_TAG = { review: 'Review', new: 'New', check: 'Quick check', extra: 'Extra practice', retry: 'Try again', diag: 'Placement' };

  function playerFrame(body, kind) {
    const S = session;
    const denom = S.mode === 'diag' ? S.diag.total : Math.max(S.total, S.answered);
    const p = denom ? Math.min(1, S.answered / denom) : 0;
    return `<div class="player">
      <div class="player-top">
        <button class="btn small ghost" data-act="exit" aria-label="Exit session">✕ Exit</button>
        <div class="bar grow" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p * 100)}"><i style="width:${pct(p)}"></i></div>
        <span class="muted small">${S.answered}/${denom}</span>
        ${S.course.reference ? '<button class="btn small ghost" data-act="ref">Reference</button>' : ''}
      </div>
      <main class="wrap narrow ${kind || ''}" id="main">${body}</main>
    </div><dialog id="dlg"></dialog>`;
  }
  function renderPlayer(body, kind) {
    shell(playerFrame(body, kind));
    const m = $('#main');
    if (m) m.focus({ preventScroll: true });
  }

  function renderItem() {
    const S = session, cur = S.cur, it = cur.item, diag = S.mode === 'diag';
    const confOn = store.state.settings.confidence && !diag;
    const done = cur.done;
    let input = '';
    const confRow = () => `<div class="conf" role="group" aria-label="How sure are you?"><span class="muted small">How sure are you?</span>
      ${[['guess', 'Guess'], ['ok', 'Think so'], ['sure', 'Sure']].map(([k, l]) => `<button type="button" class="chip ${cur.conf === k ? 'on' : ''}" data-act="conf" data-k="${k}">${l}</button>`).join('')}</div>`;

    if (it.type === 'mcq') {
      input = `<div class="choices" role="radiogroup" aria-label="Choices">${cur.perm.map((ci, k) => {
        let cls = '';
        if (done) cls = ci === it.answer ? 'right' : ci === cur.chosen ? 'wrong' : 'dim';
        else if (cur.chosen === ci) cls = 'picked';
        return `<button class="choice ${cls}" data-act="choose" data-i="${ci}" ${done ? 'disabled' : ''} role="radio" aria-checked="${cur.chosen === ci}"><span class="key">${k + 1}</span><span>${ti(it.choices[ci])}</span></button>`;
      }).join('')}</div>
      ${!done && cur.chosen != null ? (confOn ? confRow() + '<p class="row"><button class="btn primary" data-act="submit">Check answer ⏎</button></p>' : '') : ''}`;
    } else if (it.type === 'short') {
      input = `<form data-act-form="short" class="short"><label class="sr" for="ans">Your answer</label>
        <input id="ans" name="ans" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your answer" value="${esc(cur.text)}" ${done ? 'disabled' : ''}>
        ${!done ? (confOn ? confRow() : '') + '<p class="row"><button class="btn primary" type="submit">Check answer ⏎</button></p>' : ''}</form>`;
    } else if (it.type === 'order') {
      input = `<div class="order">
        <p class="muted small">Tap the steps in the correct order. Tap a placed step to remove it.</p>
        <ol class="slots">${cur.ans.map((t, i) => `<li><button type="button" class="chip step ${done ? (t === it.steps[i] ? 'right' : 'wrong') : 'placed'}" data-act="unplace" data-i="${i}" ${done ? 'disabled' : ''}>${ti(t)}</button></li>`).join('') || '<li class="empty">Your order appears here</li>'}</ol>
        ${!done ? `<div class="pool">${cur.pool.map((t, i) => `<button type="button" class="chip step" data-act="place" data-i="${i}">${ti(t)}</button>`).join('')}</div>` : ''}
        ${!done && !cur.pool.length ? (confOn ? confRow() : '') + '<p class="row"><button class="btn primary" data-act="submit">Check order ⏎</button></p>' : ''}</div>`;
    } else if (it.type === 'explain') {
      input = `<div class="explain"><label class="sr" for="ans">Your answer</label>
        <textarea id="ans" rows="5" placeholder="Answer in your own words before revealing the model answer…" ${cur.phase !== 'write' ? 'disabled' : ''}>${esc(cur.text)}</textarea>
        ${cur.phase === 'write' ? '<p class="row"><button class="btn primary" data-act="reveal">Reveal model answer</button></p>' : ''}
        ${cur.phase === 'grade' || done ? `<div class="model"><h4>Model answer</h4>${md(it.model)}<h4>Did your answer include…?</h4>
          <ul class="checks">${it.checklist.map((c, i) => `<li><label><input type="checkbox" data-act="check" data-i="${i}" ${cur.checks[i] ? 'checked' : ''} ${done ? 'disabled' : ''}> <span>${ti(c)}</span></label></li>`).join('')}</ul>
          ${!done ? '<p class="row"><button class="btn primary" data-act="grade">Done</button></p>' : ''}</div>` : ''}</div>`;
    }

    const hint = it.hint && !done ? (cur.hinted ? `<p class="hint"><strong>Hint:</strong> ${ti(it.hint)}</p>` : '<p><button class="btn small ghost" data-act="hint">Need a hint?</button></p>') : '';
    const idk = diag && !done ? '<p><button class="btn small ghost" data-act="idk">I don\'t know yet</button></p>' : '';
    let feedback = '';
    if (done) {
      const hce = cur.conf === 'sure' && !cur.correct && confOn;
      feedback = `<div class="feedback ${cur.correct ? 'good' : 'bad'}" role="status">
        <p class="fb-title">${cur.correct ? (it.type === 'explain' ? 'Nice work' : 'Correct') : it.type === 'explain' ? 'Review the gaps' : 'Not quite'}${hce ? ' <span class="pill warn">High-confidence miss</span>' : ''}</p>
        ${!cur.correct && it.type === 'short' ? `<p>Accepted answer: <code>${esc(it.answers[0])}</code></p>` : ''}
        ${!cur.correct && it.type === 'order' ? `<p>Correct order: ${it.steps.map((t, i) => `${i + 1}. ${ti(t)}`).join(' → ')}</p>` : ''}
        <div class="prose">${md(it.why)}</div>
        ${hce ? '<p class="muted small">Errors you were sure about are the ones you remember best once corrected. Read the explanation closely.</p>' : ''}
        ${!cur.correct && !diag && cur.attempt === 0 && it.type !== 'explain' ? '<p class="muted small">This will come back at the end of the session.</p>' : ''}
        ${diag ? '' : '<p class="row"><button class="btn small ghost" data-act="ask">Ask Claude about this</button></p>'}
        <p class="row"><button class="btn primary" data-act="next" id="nextbtn">Continue ⏎</button></p></div>`;
    }
    renderPlayer(`
      <div class="item-head"><span class="pill tag-${cur.step.mode}">${MODE_TAG[cur.step.mode] || 'Practice'}</span><span class="muted small">${esc(cur.skill.title)}</span></div>
      <div class="question prose">${md(it.q)}</div>
      ${input}${hint}${idk}${feedback}`, 'item');
    if (!done) {
      const a = $('#ans');
      if (a && cur.phase === 'write' && (it.type === 'short' || it.type === 'explain')) a.focus({ preventScroll: true });
    } else {
      const b = $('#nextbtn');
      if (b) b.focus({ preventScroll: true });
    }
  }

  function submitAnswer(response) {
    const S = session, cur = S.cur, it = cur.item;
    if (cur.done) return;
    const ms = Date.now() - cur.t0;
    const diag = S.mode === 'diag';
    const correct = E.checkAnswer(it, response);
    cur.response = it.type === 'mcq' ? it.choices[response] : response;
    cur.correct = correct;
    finalizeItem(correct, E.gradeFor(it, { correct, conf: diag ? null : cur.conf, ms, hinted: cur.hinted }), ms);
  }

  function finalizeItem(correct, grade, ms) {
    const S = session, cur = S.cur, it = cur.item;
    const diag = S.mode === 'diag';
    cur.done = true;
    cur.grade = grade;
    if (diag) S.diag.record(it.id, correct);
    else {
      E.recordAnswer(store.state, S.course.id, S.cs, it, grade, { conf: cur.conf, ms }, cur.attempt, Date.now());
      store.save();
      if (cur.attempt === 0 && !correct && it.type !== 'explain') { S.queue.push({ kind: 'item', itemId: it.id, skillId: cur.skill.id, mode: 'retry', attempt: 1 }); S.total++; }
    }
    if (cur.attempt === 0) S.results.push({ itemId: it.id, skillId: cur.skill.id, correct, conf: cur.conf, grade, type: it.type });
    S.answered++;
    renderItem();
  }

  function finishSession() {
    const S = session;
    const now = Date.now();
    const cs = S.cs;
    const r = S.results;
    const right = r.filter((x) => x.correct).length;
    const missed = r.filter((x) => !x.correct);
    const ix = E.index(S.course);
    const status = E.courseStatus(S.course, cs, now);
    const dueTimes = Object.keys(cs.cards).filter((id) => ix.item.has(id)).map((id) => cs.cards[id].due).filter((d) => d > now);
    const nextDue = dueTimes.length ? Math.min(...dueTimes) : null;
    const next = E.nextSkill(S.course, cs, status);
    const learnedNow = S.meta.skill && status.skills[S.meta.skill] && status.skills[S.meta.skill].learned;
    setTitle('Session complete');
    renderPlayer(`
      <h1>Session complete</h1>
      <div class="stat-tiles">
        <div class="tile"><strong>${r.length}</strong><span>questions</span></div>
        <div class="tile"><strong>${r.length ? pct(right / r.length) : '–'}</strong><span>first-try accuracy</span></div>
        <div class="tile"><strong>${Math.max(1, Math.round((now - S.startedAt) / 60000))}</strong><span>minutes</span></div>
      </div>
      ${learnedNow ? `<div class="callout good"><strong>Skill learned:</strong> ${esc(status.skills[S.meta.skill] && S.course.skills.find((s) => s.id === S.meta.skill).title)}. ${next ? 'Next up: <strong>' + esc(next.title) + '</strong>.' : 'You have learned every skill in this path.'}</div>` : S.meta.skill ? `<div class="callout">You're partway through <strong>${esc(S.course.skills.find((s) => s.id === S.meta.skill).title)}</strong>. Missed items return at the right time. Another session will finish it.</div>` : ''}
      ${missed.length ? `<h3>Worth another look</h3><ul class="missed">${missed.map((m) => { const q = ix.item.get(m.itemId).item; return `<li>${ti(q.q.split('\n')[0])}</li>`; }).join('')}</ul>` : '<p class="lead">Clean sweep. Spaced reviews will keep it that way.</p>'}
      ${nextDue ? `<p class="muted">Your next review is due ${U.fmtDue(nextDue - now)}. Come back then: spaced practice is what makes this stick.</p>` : ''}
      <section class="card"><h3>One-line reflection</h3><p class="muted small">What was the hardest or most surprising idea today? Writing it down strengthens memory and builds metacognition.</p>
        <textarea id="refl" rows="2" placeholder="Today I learned that…"></textarea></section>
      <p class="row"><button class="btn primary big" data-act="finish">Save &amp; finish</button><button class="btn big" data-act="again">Keep going</button></p>`, 'summary');
  }

  /* ------------------------------------------------------------------ placement test */

  function viewPlacementIntro(course) {
    setTitle('Placement test');
    shell(`${nav()}<main class="wrap narrow">
      <p class="crumb"><a href="#/c/${esc(course.id)}">← ${esc(course.title)}</a></p>
      <h1>Placement test</h1>
      <p class="lead">Up to ${Math.min(course.stages.length * 3, 15)} questions, about 5 minutes. We start at the easiest stage and stop at the first stage you can't pass, so you can skip what you already know.</p>
      <ul class="prose"><li>Answer honestly. "I don't know yet" is a perfectly good answer.</li><li>Skills in stages you pass are marked as known; a sample of their items returns later as quick checks, so nothing is taken on faith.</li><li>You can retake it any time, and nothing is applied until you confirm the result.</li></ul>
      <p class="row"><button class="btn primary big" data-act="placement-start" data-id="${esc(course.id)}">Begin</button><a class="btn big" href="#/c/${esc(course.id)}">Cancel</a></p></main>`);
  }

  function startPlacement(course) {
    const cs = store.courseState(course.id);
    const diag = E.buildDiagnostic(course);
    session = { mode: 'diag', course, cs, diag, queue: [], total: diag.total, answered: 0, results: [], cur: null, startedAt: Date.now() };
    nextStep();
  }

  function finishPlacement() {
    const S = session;
    const failed = S.diag.failedStage();
    const stages = S.course.stages;
    const passed = failed === -1 ? stages : stages.slice(0, failed);
    const right = S.diag.results.filter((r) => r.ok).length;
    setTitle('Placement result');
    renderPlayer(`
      <h1>Your starting point</h1>
      <p class="lead">You answered ${right} of ${S.diag.results.length} correctly.</p>
      ${passed.length ? `<div class="callout good"><strong>You can skip:</strong> ${passed.map((s) => esc(s.title)).join(', ')}.</div>` : '<div class="callout">Start from the very beginning. A solid foundation makes everything after it faster.</div>'}
      ${failed !== -1 ? `<p>You'll start at <strong>${esc(stages[failed].title)}</strong> (${esc(stages[failed].level)}).</p>` : '<p><strong>You passed every stage.</strong> Use the projects and spaced reviews to cement expertise.</p>'}
      <p class="muted small">Applying this marks those skills as known and schedules the questions you answered for review.</p>
      <p class="row"><button class="btn primary big" data-act="placement-apply">Apply &amp; continue</button><a class="btn big" href="#/c/${esc(S.course.id)}">Discard</a></p>`, 'summary');
  }

  /* ------------------------------------------------------------------ project */

  function viewProject(course, pid) {
    const p = (course.projects || []).find((x) => x.id === pid);
    if (!p) return viewNotFound();
    setTitle(p.title);
    const cs = store.courseState(course.id);
    const pr = cs.projects[pid] || (cs.projects[pid] = { checks: [], notes: '', done: null });
    const st = E.courseStatus(course, cs, Date.now());
    const missing = (p.requires || []).filter((r) => !(st.skills[r] && st.skills[r].learned)).map((r) => course.skills.find((s) => s.id === r).title);
    const stage = course.stages.find((s) => s.id === p.stage);
    shell(`${nav()}<main class="wrap narrow">
      <p class="crumb"><a href="#/c/${esc(course.id)}">← ${esc(course.title)}</a></p>
      <div class="pills"><span class="pill level">${esc(stage.level)}</span><span class="pill">${pr.done ? 'Complete' : 'Project'}</span></div>
      <h1>${esc(p.title)}</h1>
      ${missing.length ? `<div class="callout">Recommended first: ${esc(missing.join(', '))}. You can start anyway.</div>` : ''}
      <div class="prose">${md(p.brief)}</div>
      ${p.deliverable ? `<h3>Deliverable</h3><div class="prose">${md(p.deliverable)}</div>` : ''}
      <h3>Rubric: check each honestly</h3>
      <ul class="checks" id="rubric">${p.rubric.map((r, i) => `<li><label><input type="checkbox" data-act="pcheck" data-pid="${esc(pid)}" data-i="${i}" ${pr.checks[i] ? 'checked' : ''}> <span>${ti(r)}</span></label></li>`).join('')}</ul>
      <h3>Notes &amp; what you'd do differently</h3>
      <textarea id="pnotes" rows="5" data-pid="${esc(pid)}" placeholder="Links, results, lessons learned…">${esc(pr.notes)}</textarea>
      <p class="row"><button class="btn primary big" data-act="pdone" data-pid="${esc(pid)}" ${pr.done ? 'disabled' : ''}>${pr.done ? 'Completed ' + new Date(pr.done).toLocaleDateString() : 'Mark project complete'}</button></p>
    </main>`);
  }

  /* ------------------------------------------------------------------ studio */

  const studioForm = { topic: '', goal: '', level: 'complete beginner', domain: 'technical', size: 'standard', notes: '' };
  let studioImport = null;

  function viewStudio() {
    setTitle('Course Studio');
    const imported = Object.values(store.state.imported || {});
    shell(`${nav('studio')}<main class="wrap narrow">
      <h1>Course Studio</h1>
      <p class="lead">Turn any topic into a full beginner-to-expert course. It runs on <strong>your Claude plan</strong>: AiLearn writes the prompt, you paste it into Claude, then paste the reply back. No API key, nothing leaves your browser except what you paste into Claude yourself.</p>
      <section class="card"><h2>1. Describe what you want to master</h2>
        <div class="form">
          <label>Topic<input id="f-topic" placeholder="e.g. Personal finance, Docker, Public speaking, Linear algebra" value="${esc(studioForm.topic)}"></label>
          <label>Your goal<input id="f-goal" placeholder="e.g. Build and deploy my own app within 3 months" value="${esc(studioForm.goal)}"></label>
          <div class="cols">
            <label>Starting level<select id="f-level">${['complete beginner', 'some exposure', 'intermediate (fill the gaps)'].map((o) => `<option ${studioForm.level === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
            <label>Kind of skill<select id="f-domain"><option value="technical" ${studioForm.domain === 'technical' ? 'selected' : ''}>Technical</option><option value="non-technical" ${studioForm.domain === 'non-technical' ? 'selected' : ''}>Non-technical</option></select></label>
            <label>Course size<select id="f-size">${['compact', 'standard', 'deep'].map((o) => `<option ${studioForm.size === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
          </div>
          <label>Anything else? (optional)<textarea id="f-notes" rows="2" placeholder="Constraints, tools you use, what you already tried…">${esc(studioForm.notes)}</textarea></label>
        </div>
        <h2>2. Copy the prompt into Claude</h2>
        <textarea id="prompt" class="mono" rows="9" readonly>${esc(studio.buildPrompt(studioForm))}</textarea>
        <p class="row"><button class="btn primary" data-act="copy-prompt">Copy prompt</button><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Open Claude ↗</a></p>
        <p class="muted small">Tip: use your strongest model. A big course can take Claude a few minutes to write. If the reply is cut off, say "continue" and paste everything together.</p>
      </section>
      <section class="card"><h2>3. Paste Claude's reply here</h2>
        <textarea id="paste" class="mono" rows="7" placeholder="Paste the whole reply (the \`\`\`json block). We validate it before importing.">${studioImport ? esc(studioImport.text) : ''}</textarea>
        <p class="row"><button class="btn primary" data-act="validate">Validate</button></p>
        <div id="vresult">${studioImport ? validationHtml(studioImport.result) : ''}</div>
      </section>
      ${imported.length ? `<section class="card"><h2>Your imported courses</h2><ul class="plain">${imported.map((c) => `<li class="row between"><a href="#/c/${esc(c.id)}">${esc(c.title)}</a><button class="btn small danger" data-act="del-imported" data-id="${esc(c.id)}">Remove</button></li>`).join('')}</ul></section>` : ''}
    </main>`);
  }

  function validationHtml(r) {
    if (!r) return '';
    const list = (arr, cls) => (arr.length ? `<ul class="${cls}">${arr.slice(0, 40).map((e) => `<li>${esc(e)}</li>`).join('')}${arr.length > 40 ? `<li>…and ${arr.length - 40} more</li>` : ''}</ul>` : '');
    if (!r.ok) return `<div class="callout bad"><strong>Not ready to import</strong>${list(r.errors, 'errs')}<p class="muted small">Paste the errors back to Claude and ask it to return the corrected full JSON.</p></div>${list(r.warnings, 'warns')}`;
    return `<div class="callout good"><strong>Valid course: ${esc(r.course.title)}</strong><p>${r.stats.stages} stages · ${r.stats.skills} skills · ${r.stats.items} items · ${r.stats.projects} projects</p></div>${list(r.warnings, 'warns')}
      <p class="row"><button class="btn primary big" data-act="import">Add to my library</button></p>`;
  }

  /* ------------------------------------------------------------------ data / settings */

  function viewData() {
    setTitle('Settings');
    const s = store.state.settings;
    shell(`${nav('data')}<main class="wrap narrow">
      <h1>Settings &amp; data</h1>
      <section class="card"><h2>Preferences</h2>
        <div class="form">
          <label>Session length<select id="s-size">${[[8, 'Short · ~8 items'], [12, 'Standard · ~12 items'], [20, 'Long · ~20 items']].map(([v, l]) => `<option value="${v}" ${s.size === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          <label class="inline"><input type="checkbox" id="s-conf" ${s.confidence ? 'checked' : ''}> Ask how sure I am before checking answers (builds calibration)</label>
          <label>Theme<select id="s-theme">${['auto', 'light', 'dark'].map((t) => `<option ${s.theme === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        </div></section>
      <section class="card"><h2>Your data</h2>
        <p class="muted">Everything is stored only in this browser${store.memoryOnly ? ' (storage is unavailable here, so progress will be lost when you close the tab)' : ''}. Export a backup to move devices or keep a copy.</p>
        <p class="row"><button class="btn primary" data-act="export">Export backup</button>
        <label class="btn">Import backup<input type="file" id="importfile" accept="application/json,.json" hidden></label>
        <button class="btn danger" data-act="reset-all">Erase everything</button></p></section>
      <section class="card"><h2>About</h2><p class="muted">AiLearn is open source (MIT). Spaced repetition uses the FSRS-4.5 memory model with default parameters. See <a href="https://github.com/sunilkks0507/AiLearn" target="_blank" rel="noopener">the repository</a> for the research notes.</p></section>
    </main>`);
  }

  /* ------------------------------------------------------------------ events */

  const actions = {
    skill(el) { const c = getCourse(location.hash.split('/')[2]); openSkillDialog(c, el.dataset.id); },
    'reset-course'(el) {
      if (!confirm('Erase all progress for this course? This cannot be undone.')) return;
      delete store.state.courses[el.dataset.id];
      store.state.log = (store.state.log || []).filter((l) => l.c !== el.dataset.id);
      store.save(); route(); toast('Progress reset');
    },
    'lesson-done'() { const S = session; S.cs.lessons[S.cur.skill.id] = Date.now(); store.save(); nextStep(); },
    exit() { if (confirm('Leave this session? Answers so far are saved.')) { const id = session.course.id; session = null; go('#/c/' + id); } },
    ref() { const dlg = $('#dlg'); dlg.innerHTML = `<form method="dialog" class="dlg-inner wide"><h3>Reference</h3><div class="prose">${md(session.course.reference)}</div><div class="row end"><button class="btn">Close</button></div></form>`; dlg.showModal(); },
    choose(el) {
      const cur = session.cur; if (cur.done) return;
      cur.chosen = Number(el.dataset.i);
      if (!store.state.settings.confidence || session.mode === 'diag') submitAnswer(cur.chosen); else renderItem();
    },
    conf(el) { session.cur.conf = el.dataset.k; renderItem(); const cur = session.cur; if (cur.item.type === 'mcq' && cur.chosen != null) submitAnswer(cur.chosen); },
    submit() {
      const cur = session.cur;
      if (cur.item.type === 'mcq') { if (cur.chosen != null) submitAnswer(cur.chosen); } else if (cur.item.type === 'order') submitAnswer(cur.ans);
    },
    place(el) { const cur = session.cur; if (cur.done) return; const t = cur.pool.splice(Number(el.dataset.i), 1)[0]; cur.ans.push(t); renderItem(); },
    unplace(el) { const cur = session.cur; if (cur.done) return; const t = cur.ans.splice(Number(el.dataset.i), 1)[0]; cur.pool.push(t); renderItem(); },
    hint() { session.cur.hinted = true; renderItem(); },
    idk() { const cur = session.cur; cur.conf = 'guess'; cur.correct = false; finalizeItem(false, 1, Date.now() - cur.t0); },
    reveal() { const cur = session.cur; cur.text = ($('#ans') || {}).value || ''; cur.phase = 'grade'; renderItem(); },
    check(el) { session.cur.checks[Number(el.dataset.i)] = el.checked; },
    grade() {
      const cur = session.cur, it = cur.item;
      const n = it.checklist.length, got = it.checklist.filter((_, i) => cur.checks[i]).length;
      const self = got / n;
      cur.correct = self >= 0.75;
      finalizeItem(cur.correct, E.gradeFor(it, { self, conf: cur.conf }), Date.now() - cur.t0);
    },
    next() { nextStep(); },
    ask() {
      const cur = session.cur;
      copyText(studio.explainPrompt(session.course, cur.skill, cur.item, cur.response));
      toast('Prompt copied. Paste it into Claude.');
    },
    finish() {
      const S = session; const t = ($('#refl') || {}).value || '';
      if (t.trim()) { S.cs.journal.push({ t: Date.now(), text: t.trim().slice(0, 500) }); store.save(); }
      const id = S.course.id; session = null; go('#/c/' + id);
    },
    again() { const id = session.course.id; session = null; if (location.hash === '#/c/' + id + '/study') route(); else go('#/c/' + id + '/study'); },
    'placement-start'(el) { startPlacement(getCourse(el.dataset.id)); },
    'placement-apply'() {
      const S = session; S.diag.apply(S.cs, Date.now()); store.save(); const id = S.course.id; session = null; toast('Placement applied'); go('#/c/' + id);
    },
    pcheck(el) {
      const cs = store.courseState(getCourse(location.hash.split('/')[2]).id);
      const pr = cs.projects[el.dataset.pid]; pr.checks[Number(el.dataset.i)] = el.checked; store.save();
    },
    pdone(el) {
      const course = getCourse(location.hash.split('/')[2]);
      const p = course.projects.find((x) => x.id === el.dataset.pid);
      const pr = store.courseState(course.id).projects[p.id];
      if (!p.rubric.every((_, i) => pr.checks[i])) { toast('Check every rubric item honestly first'); return; }
      pr.done = Date.now(); store.save(); route(); toast('Project complete. Real work, real proof.');
    },
    'copy-prompt'() { copyText($('#prompt').value); },
    validate() {
      const text = $('#paste').value;
      studioImport = { text, result: studio.importCourse(text) };
      $('#vresult').innerHTML = validationHtml(studioImport.result);
    },
    import() {
      const r = studioImport && studioImport.result;
      if (!r || !r.ok) return;
      if ((A.courses || []).some((c) => c.id === r.course.id)) { toast('That id belongs to a built-in course. Ask Claude to change "id".'); return; }
      store.state.imported[r.course.id] = r.course; store.save(); studioImport = null; toast('Course added'); go('#/c/' + r.course.id);
    },
    'del-imported'(el) {
      if (!confirm('Remove this course and its progress?')) return;
      delete store.state.imported[el.dataset.id]; delete store.state.courses[el.dataset.id]; store.save(); viewStudio();
    },
    export() {
      const blob = new Blob([store.exportJSON()], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ailearn-backup-' + U.dayKey(Date.now()) + '.json';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    'reset-all'() { if (confirm('Erase ALL progress, settings and imported courses from this browser?') && confirm('Really erase everything?')) { store.reset(); applyTheme(); route(); toast('Everything erased'); } },
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.tagName === 'FORM') return;
    if (el.tagName === 'INPUT' && el.type === 'checkbox') return; // handled on change
    const fn = actions[el.dataset.act];
    if (fn) fn(el, e);
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.matches('input[type=checkbox][data-act]')) return actions[el.dataset.act](el, e);
    if (el.id === 's-size') { store.state.settings.size = Number(el.value); store.save(); }
    else if (el.id === 's-conf') { store.state.settings.confidence = el.checked; store.save(); }
    else if (el.id === 's-theme') { store.state.settings.theme = el.value; store.save(); applyTheme(); }
    else if (el.id === 'importfile' && el.files[0]) {
      const fr = new FileReader();
      fr.onload = () => { try { store.importJSON(fr.result); applyTheme(); toast('Backup restored'); route(); } catch (err) { toast('Import failed: ' + err.message); } };
      fr.readAsText(el.files[0]);
    } else if (el.id && el.id.startsWith('f-')) {
      studioForm[el.id.slice(2)] = el.value;
      $('#prompt').value = studio.buildPrompt(studioForm);
    }
  });
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id && el.id.startsWith('f-')) { studioForm[el.id.slice(2)] = el.value; const p = $('#prompt'); if (p) p.value = studio.buildPrompt(studioForm); }
    else if (el.id === 'pnotes') {
      const course = getCourse(location.hash.split('/')[2]);
      store.courseState(course.id).projects[el.dataset.pid].notes = el.value; store.save();
    } else if (session && session.cur && el.id === 'ans') session.cur.text = el.value;
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-act-form="short"]');
    if (!f) return;
    e.preventDefault();
    const cur = session && session.cur;
    if (!cur || cur.done) return;
    const val = $('#ans').value;
    if (!val.trim()) return;
    submitAnswer(val);
  });
  document.addEventListener('keydown', (e) => {
    if (!session || !session.cur || e.metaKey || e.ctrlKey || e.altKey) return;
    const cur = session.cur;
    const tag = (e.target.tagName || '').toLowerCase();
    if (cur.step && cur.step.kind === 'lesson') { if (e.key === 'Enter' && tag !== 'button') { e.preventDefault(); actions['lesson-done'](); } return; }
    if (cur.done) { if (e.key === 'Enter' && tag !== 'button') { e.preventDefault(); nextStep(); } return; }
    if (tag === 'input' || tag === 'textarea') return;
    const it = cur.item;
    if (it.type === 'mcq') {
      const n = Number(e.key);
      if (n >= 1 && n <= cur.perm.length) { e.preventDefault(); actions.choose({ dataset: { i: cur.perm[n - 1] } }); }
      else if (e.key === 'Enter' && cur.chosen != null && tag !== 'button') { e.preventDefault(); submitAnswer(cur.chosen); }
    } else if (it.type === 'order' && e.key === 'Enter' && !cur.pool.length && tag !== 'button') { e.preventDefault(); submitAnswer(cur.ans); }
  });

  /* ------------------------------------------------------------------ boot */

  function boot() {
    store.load();
    applyTheme();
    window.addEventListener('hashchange', route);
    route();
    if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  A.app = { boot, route };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
