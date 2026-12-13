# AiLearn: guide for Claude Code sessions

A zero-dependency, no-build browser app that takes a learner from beginner to expert using retrieval practice, FSRS spaced repetition, mastery gating, placement tests and projects. Course content is data. Read `docs/DESIGN.md` (why) and `docs/COURSE_FORMAT.md` (schema) before changing behaviour.

## Commands

```bash
npm test               # unit + course + simulated-learner tests (node --test, no deps)
npm run validate       # validate every course, check index.html / sw.js wiring
node tools/verify-sql.js   # checks the SQL course's answers against real SQLite (Node >= 22.5)
node tools/verify-python.js # runs the Python course's `run: {code, out}` snippets with real Python 3
npm run serve          # python http.server on :8080 (index.html also works via file://)
```

## Rules

- **No dependencies, no build step, no ES modules** (so `file://` works). Files are plain scripts that attach to `window.AiLearn` / `globalThis.AiLearn`.
- `js/engine.js`, `js/fsrs.js`, `js/validate.js`, `js/util.js` are DOM-free and unit-tested. Keep UI code in `js/app.js`.
- All course text must pass through `U.md` / `U.esc` (HTML-escaped). Never inject course strings with raw `innerHTML`.
- New engine behaviour needs a test in `tests/`. Run `npm test` before committing.
- Do not mention model identifiers in commits or code.

## Creating a course when the user asks ("make a course on X")

1. Research the topic properly (what does an expert actually do? what are the prerequisites and common misconceptions?). Cite only real sources.
2. Write `courses/<id>.js` following `docs/COURSE_FORMAT.md`: 4-5 stages, 8-14 skills (each 6-8 items, mixed types and levels, a worked example per lesson), 1-3 projects, real sources.
3. Verify factual/computable answers with a script where possible (see `tools/verify-*.js`; items can carry a non-rendered `run: {code, out}` field for this).
4. Wire it into `index.html` and `sw.js`, then run `npm test && npm run validate`.
5. Open the app (Playwright is available) and play through one skill before committing.

Users without Claude Code can generate courses in the app's **Course Studio** (it builds a prompt for claude.ai and imports the reply).
