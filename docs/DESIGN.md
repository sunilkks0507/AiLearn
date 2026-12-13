# AiLearn: design and research basis

AiLearn's goal is to take a person from beginner to genuinely competent at a skill, technical or not, in the most efficient way the learning sciences can currently justify. This document explains what the app does, **why** (with sources), and where the evidence is weaker than the marketing around it.

> Evidence grading used below: **Strong** = replicated across many studies/meta-analyses; **Moderate** = good evidence with boundary conditions; **Contested** = real effect but disputed size or scope.

## 1. Principles → product decisions

| # | Principle (evidence) | What the app does |
|---|---|---|
| 1 | **Retrieval practice / testing effect** (Strong). Recalling beats re-exposure for durable memory: Roediger & Karpicke (2006); rated "high utility" by Dunlosky et al. (2013). | The unit of learning is a *question*, not a page. Every skill is mostly practice items. Lessons are short; the app asks far more than it explains. |
| 2 | **Spacing effect** (Strong). Distributed practice beats massed: Cepeda et al. (2006) meta-analysis; optimal gap depends on retention interval (Cepeda et al., 2008). | Each item is scheduled by an **FSRS-4.5** memory model (stability, difficulty, target 90% recall). Due items open every session. |
| 3 | **Mastery learning** (Moderate–Strong). Bloom (1984) reported large gains when learners must master prerequisites before advancing; the "2 sigma" size is optimistic, but the direction is robust (Kulik et al., 1990). | Skills form a prerequisite graph. A skill counts as *learned* at ≥80% of its items answered correctly after reading the lesson; only then do dependants unlock. Learners can still study any skill directly. |
| 4 | **Worked examples, fading, and cognitive load** (Strong for novices). Sweller (1988); Sweller & Cooper (1985); Renkl & Atkinson on fading. | Every lesson has a worked example. Practice items run level 1 → 3, with hints on early items only. |
| 5 | **Expertise reversal** (Moderate). Guidance that helps novices can hinder experts: Kalyuga et al. (2003). | A **placement test** lets experts skip stages; support fades with difficulty level; projects remove scaffolding entirely. |
| 6 | **Interleaving** (Moderate). Mixing problem types improves discrimination and later performance: Rohrer & Taylor (2007), Kornell & Bjork (2008). Benefits are clearest for category/problem-type learning. | Sessions mix due reviews from many skills with new material, and fill/extra practice draws from across the course. |
| 7 | **Desirable difficulties / generation** (Moderate). Bjork & Bjork (2011); Slamecka & Graf (1978). Difficulty helps only if the learner can succeed with effort. | Mixed item types including typed recall (not just recognition); failed items retry in-session; item level ramps from recall to transfer. |
| 8 | **Metacognition and calibration** (Moderate). Learners misjudge their knowledge; delayed judgments are better (Nelson & Dunlosky, 1991); high-confidence errors are corrected more readily (Butterfield & Metcalfe, 2001). | Optional confidence rating before checking; per-course calibration table; high-confidence misses are flagged. |
| 9 | **Deliberate practice** (Contested scope). Ericsson et al. (1993). Macnamara et al. (2014) found it explains a variable, sometimes small, share of skill differences. | Projects at each stage require an artefact with a rubric and honest self-assessment, i.e. goal-directed practice with feedback criteria. We don't claim hours-based mastery. |
| 10 | **Transfer needs practice in varied, realistic contexts** (Moderate). Knowledge often fails to transfer without explicit practice of application. | Each stage ends with a project (and the last stage a capstone) that applies the skills outside the question-answer format. |
| 11 | **Feedback quality** (Strong). Hattie & Timperley (2007): informative, task-focused feedback has large effects. | Every item has a mandatory `why` explanation covering the right answer *and* the tempting wrong ones. Explain-type items use a self-check rubric against a model answer. |
| 12 | **Consistency beats intensity** (Moderate). Short, frequent sessions exploit spacing and keep habits. | ~10–15 minute sessions, streak tracking (shown gently), reminder of when the next review is due. |

### Things we deliberately do *not* do

- **Learning styles ("visual/auditory/kinaesthetic learner").** Matching instruction to self-reported style has no good experimental support (Pashler et al., 2008). Content is matched to the *material* and the learner's *prior knowledge* instead.
- **Streak-only gamification, XP, leaderboards.** Extrinsic rewards can crowd out intrinsic motivation; self-determination theory (Deci & Ryan) points to autonomy, competence and relatedness instead. We show mastery and project completion, not points.
- **Claiming a guaranteed time to expertise.** Domains differ enormously. The app reports measured mastery, not a promise.

## 2. The learning loop

```
Placement test (optional, adaptive by stage)
        │
        ▼
Daily session ─ Retrieve due items (spaced) ─ Lesson + worked example (new skill)
        │            ▲                                │
        │            └──────── fading practice ◄──────┘
        ▼
Mastery gate (≥80% of a skill's items known) ─► unlock dependants
        │
        ▼
Stage project (artefact + rubric) ─► stage cleared ─► next stage ... capstone
```

### Grading → scheduling

| Observed behaviour | FSRS grade |
|---|---|
| Wrong, or "I don't know" | 1 (Again): relearn in minutes, re-queued at the end of the session |
| Correct but hinted, or marked "guess" | 2 (Hard) |
| Correct | 3 (Good) |
| Correct, marked "sure", answered quickly | 4 (Easy) |
| Explain items | by share of checklist points self-confirmed: <40% → 1, <75% → 2, <100% → 3, all + sure → 4 |

Only the **first attempt** in a session updates the memory model; a successful retry only marks the item as known for mastery gating, so the scheduler isn't polluted by immediate re-asks.

### Memory model (FSRS-4.5)

- Retrievability: `R(t,S) = (1 + (19/81)·t/S)^-0.5`; stability `S` is the interval where `R = 0.9`.
- Difficulty `D ∈ [1,10]`, mean-reverting toward its initial value.
- Success: `S' = S·(1 + e^w8 (11-D) S^-w9 (e^(w10(1-R)) - 1)·hard/easy modifiers)`. Failure: `S' = w11 D^-w12 ((S+1)^w13 - 1) e^(w14(1-R))`.
- Default parameters are used. Per-user optimisation (as in Anki's FSRS) is future work; defaults are a reasonable start across learners.

Unit tests (`tests/core.test.js`) check the model's key properties: R = 0.9 at t = S, stability grows on success and shrinks on failure, late successful reviews earn more stability than early ones.

## 3. Content model: why courses are data

Courses are JSON-like data (see [COURSE_FORMAT.md](COURSE_FORMAT.md)) so that:

1. **The engine is domain-agnostic.** The same loop serves SQL, critical thinking or anything else expressible as skills, items and projects.
2. **Content can be generated by an LLM and verified.** The Course Studio builds a research-informed prompt, you paste it into Claude (a Claude plan is enough; no API key), and the reply is parsed and **validated** (structure, prerequisite order, answer indices, duplicate ids, minimum items per skill).
3. **Quality gates are executable.** `npm test` validates every built-in course, simulates a perfect and a struggling learner, and `tools/verify-sql.js` checks the SQL course's answers against a real SQLite engine.

### Honest limits of LLM-generated courses

LLMs can produce confident errors. The validator catches *structural* problems, not factual ones. Therefore:

- The generation prompt demands real sources only, accurate worked examples and an explanation per item.
- **Review generated courses** before trusting them, especially medical, legal, financial or safety topics.
- Where answers are checkable by machine (SQL, code, arithmetic), add a verification script like `tools/verify-sql.js`.

## 4. Architecture

- **No build, no dependencies.** Plain scripts (not ES modules) so `index.html` also works opened from disk (`file://`), where browsers block module imports. Logic modules attach to `window.AiLearn` and to `globalThis` in Node, so tests run without a bundler.
- **Layers:** `util` (markdown-lite, text normalisation, PRNG) → `fsrs` (scheduler) → `validate` → `engine` (mastery, sessions, placement, stats; pure functions) → `store` (localStorage + export/import) → `studio` (prompt builder, import) → `app` (hash-routed UI).
- **Privacy:** everything is stored in the browser. Nothing is sent anywhere. The only network request is the optional service worker cache of the app's own files.
- **Security:** all course text is HTML-escaped before the tiny markdown renderer adds formatting, so imported courses can't inject script. The renderer supports only paragraphs, lists, tables, headings, code, bold, italic.
- **Offline/PWA:** a service worker caches the shell and courses (network-first, so updates arrive).
- **Accessibility:** keyboard play (1-6 select, Enter submit/continue), focus management, `aria-live` feedback, colour is never the only signal, dark mode and reduced-motion support.

## 5. Evaluation plan (how we would know it works)

The app should be judged on learning outcomes, not engagement:

- **Delayed post-test** (≥1 week) per course versus a rereading baseline.
- **Retention** estimated from review history: the scheduler's predicted vs. actual recall (log-loss, calibration of predictions).
- **Transfer**: project rubric completion and, ideally, external tasks.
- **Calibration**: confidence vs. accuracy per learner over time (the app already records this).

## 6. Roadmap

1. Per-user FSRS parameter optimisation from the review log.
2. Code-execution items for technical courses (sandboxed in-browser: SQLite via WASM, Python via Pyodide) while keeping the zero-dependency core optional.
3. "Teach-back" items graded by Claude (when run as a Claude artifact) instead of self-check.
4. Course sharing: export/import single courses with progress stripped.
5. Language-learning mode (listening, speaking via Web Speech API, vocabulary frequency ordering). Out of scope for v1 by design.
6. Adaptive placement using item difficulty estimates from aggregated (opt-in) data.

## References

- Bjork, E. L., & Bjork, R. A. (2011). Making things hard on yourself, but in a good way: creating desirable difficulties to enhance learning. In *Psychology and the real world*.
- Bloom, B. S. (1984). The 2 sigma problem: the search for methods of group instruction as effective as one-to-one tutoring. *Educational Researcher*, 13(6).
- Butterfield, B., & Metcalfe, J. (2001). Errors committed with high confidence are hypercorrected. *JEP: Learning, Memory, and Cognition*, 27(6).
- Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: a review and quantitative synthesis. *Psychological Bulletin*, 132(3).
- Cepeda, N. J., Vul, E., Rohrer, D., Wixted, J. T., & Pashler, H. (2008). Spacing effects in learning: a temporal ridgeline of optimal retention. *Psychological Science*, 19(11).
- Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students' learning with effective learning techniques. *Psychological Science in the Public Interest*, 14(1).
- Ericsson, K. A., Krampe, R. T., & Tesch-Römer, C. (1993). The role of deliberate practice in the acquisition of expert performance. *Psychological Review*, 100(3).
- Hattie, J., & Timperley, H. (2007). The power of feedback. *Review of Educational Research*, 77(1).
- Kalyuga, S., Ayres, P., Chandler, P., & Sweller, J. (2003). The expertise reversal effect. *Educational Psychologist*, 38(1).
- Kornell, N., & Bjork, R. A. (2008). Learning concepts and categories: is spacing the "enemy of induction"? *Psychological Science*, 19(6).
- Kulik, C.-L. C., Kulik, J. A., & Bangert-Drowns, R. L. (1990). Effectiveness of mastery learning programs: a meta-analysis. *Review of Educational Research*, 60(2).
- Macnamara, B. N., Hambrick, D. Z., & Oswald, F. L. (2014). Deliberate practice and performance in music, games, sports, education, and professions: a meta-analysis. *Psychological Science*, 25(8).
- Nelson, T. O., & Dunlosky, J. (1991). When people's judgments of learning (JOLs) are extremely accurate at predicting subsequent recall: the "delayed-JOL effect". *Psychological Science*, 2(4).
- Pashler, H., McDaniel, M., Rohrer, D., & Bjork, R. (2008). Learning styles: concepts and evidence. *Psychological Science in the Public Interest*, 9(3).
- Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: taking memory tests improves long-term retention. *Psychological Science*, 17(3).
- Rohrer, D., & Taylor, K. (2007). The shuffling of mathematics problems improves learning. *Instructional Science*, 35.
- Slamecka, N. J., & Graf, P. (1978). The generation effect: delineation of a phenomenon. *Journal of Experimental Psychology: Human Learning and Memory*, 4(6).
- Sweller, J. (1988). Cognitive load during problem solving: effects on learning. *Cognitive Science*, 12(2).
- Sweller, J., & Cooper, G. A. (1985). The use of worked examples as a substitute for problem solving in learning algebra. *Cognition and Instruction*, 2(1).
- Ye, J., et al. FSRS: Free Spaced Repetition Scheduler and its published algorithm descriptions (open-spaced-repetition project).
