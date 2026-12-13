# AiLearn

**Go from beginner to expert in any skill, technical or not, with the methods learning science says actually work.**

AiLearn is a zero-dependency web app: no build, no server, no account, no API key. Open `index.html` (or host the folder anywhere) and learn. Everything is stored in your browser.

| Instead of… | AiLearn does… |
|---|---|
| Rereading and highlighting | **Retrieval practice**: you answer questions before you see anything |
| Cramming | **Spaced repetition** (FSRS-4.5 memory model) schedules each item at the edge of forgetting |
| Skipping to the fun part | **Mastery gating**: skills unlock when their prerequisites are learned |
| Starting at the beginning, always | A **placement test** finds your level so experts skip what they know |
| Passive tutorials | **Worked examples that fade** into independent practice, then **projects** with rubrics |
| Feeling like you know it | **Confidence ratings** and a calibration report show what you actually know |

![Course page with path, stats and mastery](docs/screens/course.png)

| | |
|---|---|
| ![Library](docs/screens/home.png) | ![Practice session with feedback](docs/screens/session.png) |

## Try it

```bash
git clone https://github.com/sunilkks0507/AiLearn && cd AiLearn
# either open index.html directly, or:
npm run serve      # then visit http://localhost:8080
```

Built-in courses:

| Course | Type | Size |
|---|---|---|
| **Learning How to Learn** | non-technical | 4 stages · 10 skills · 60 items · 2 projects |
| **SQL: From Zero to Analyst** | technical | 4 stages · 12 skills · 76 items · 3 projects |
| **Critical Thinking & Everyday Reasoning** | non-technical | 4 stages · 9 skills · 54 items · 2 projects |
| **Python: From First Line to Real Programs** | technical | 4 stages · 10 skills · 60 items · 2 projects |

## Make a course on *anything*, with your Claude plan

You don't need an API key. Two options:

1. **In the app: Course Studio.** Describe the topic and goal; AiLearn writes a research-informed prompt. Paste it into [claude.ai](https://claude.ai) (a Claude plan is enough), paste the reply back, and AiLearn validates and imports the course.
2. **In Claude Code.** Ask "make a course on X" in this repo. `CLAUDE.md` tells it how to research, write, verify and wire a built-in course.

Courses are plain data: see [docs/COURSE_FORMAT.md](docs/COURSE_FORMAT.md).

## How it works

1. **Placement test** (optional): up to 3 questions per stage; it stops at the first stage you can't pass.
2. **Daily session** (~10–15 min): due reviews first, then one lesson with a worked example, then practice that moves from recall to transfer. Mistakes come back at the end of the session and again on the memory model's schedule.
3. **Mastery gate:** a skill is learned at ≥80% of its items known; dependants unlock.
4. **Projects** at each stage prove you can apply the skill; the last is a capstone.
5. **Progress:** streak, due reviews, estimated retention, accuracy, calibration.

The research behind each decision, and the limits of the evidence, are in [docs/DESIGN.md](docs/DESIGN.md).

## Development

```bash
npm test                    # 40 tests: engine, FSRS properties, every course, simulated learners, Studio import
npm run validate            # validate courses and their wiring
node tools/verify-sql.js    # checks the SQL course's answers against a real SQLite engine
node tools/verify-python.js # runs every code snippet in the Python course with real Python
```

No dependencies to install. Node ≥ 22 is only needed for the tests/tools; the app itself is plain browser JavaScript.

### Project layout

```
index.html        app shell (plain <script> tags so it works from file://)
css/styles.css    light/dark, responsive
js/util.js        safe markdown-lite, answer normalisation, PRNG
js/fsrs.js        FSRS-4.5 scheduler
js/engine.js      mastery gating, sessions, placement test, stats (pure, tested)
js/validate.js    course validator
js/store.js       localStorage + export/import
js/studio.js      prompt builder + import of Claude-generated courses
js/app.js         UI (hash router)
courses/          built-in courses (data)
tests/ tools/     node:test suites, validators, SQL answer verifier
docs/             DESIGN.md (research), COURSE_FORMAT.md
sw.js, manifest   offline/PWA
```

### Deploy

Push to `main` and the included GitHub Actions workflow publishes the static site to GitHub Pages (enable Pages → "GitHub Actions" in repository settings; private repos need a plan that supports Pages). It also works from any static host or straight from disk.

## Privacy

All progress, settings and imported courses stay in your browser's local storage. Nothing is uploaded. Use **Settings → Export backup** to move between devices.

## License

MIT
