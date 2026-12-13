# Course format

A course is one object. Built-in courses live in `courses/<id>.js` and register themselves; courses created in the Studio are stored as JSON in the browser. The validator (`js/validate.js`) is the source of truth: run `npm run validate`.

```js
(function (G) {
  const A = (G.AiLearn = G.AiLearn || {});
  (A.courses = A.courses || []).push({ /* course object */ });
})(typeof window !== 'undefined' ? window : globalThis);
```

## Course

| Field | Required | Notes |
|---|---|---|
| `id` | yes | lowercase slug, unique |
| `title`, `tagline` | yes | |
| `domain` | yes | `"technical"` or `"non-technical"` |
| `outcome` | yes | finishes "By the end you can…": concrete and testable |
| `reference` | no | markdown shown in a "Reference" panel during practice (datasets, cheat sheets) |
| `stages[]` | yes (≥2) | `{id, title, level, outcome}`: `level` is a Dreyfus-style label (Novice, Advanced beginner, Competent, Proficient, Expert) |
| `skills[]` | yes (≥3) | listed **in teaching order, stage by stage** |
| `projects[]` | recommended | one at the end of every ~2 stages |
| `sources[]` | recommended | real books, papers, docs: `{title, author?, year?}`. Never invent URLs |

## Skill

```js
{
  id: 'group-by', stage: 's2', title: 'GROUP BY', summary: 'One sentence.',
  prereqs: ['aggregates'],           // ids that appear EARLIER in skills[]
  minutes: 15,
  lesson: {
    why: 'Why this matters (1-2 sentences)',
    explain: ['markdown paragraph', 'markdown paragraph'],
    example: { title: 'Worked example', body: 'markdown: problem, then reasoned steps' },
    pitfalls: ['common mistake'],
    keyIdea: 'One memorable sentence'
  },
  items: [ /* 6-8 items, mixed types, levels 1-3 */ ]
}
```

A skill is **learned** once its lesson has been read and ≥80% of its items are currently known (last attempt correct). Dependants unlock then.

## Items

Common fields: `id` (unique across the course), `type`, `q` (markdown), `why` (**required** explanation shown after answering), optional `level` (1 recall, 2 apply, 3 analyse/transfer), optional `hint` (shown on request, caps the grade at *Hard*).

| `type` | Extra fields | Grading |
|---|---|---|
| `mcq` | `choices[2..6]`, `answer` (0-based index of the correct choice) | automatic. Choices are shuffled at display time (unless one says "all/none of the above"), so authored position doesn't matter |
| `short` | `answers[]` accepted strings | automatic, normalised: case, extra spaces, trailing `;` `.` and spacing around `( ) , = *` are ignored |
| `order` | `steps[3..8]` in the **correct** order | automatic. Shown shuffled; the learner taps them into order |
| `explain` | `model` (model answer), `checklist[2..6]` key points | self-graded: learner writes an answer, reveals the model, ticks the points they covered |

### Writing good items

- One idea per item. Wrong choices should embody **real misconceptions**, and `why` should say why they're wrong.
- Make level-1 items recall, level-2 application, level-3 analysis or transfer. Level-3 items shouldn't have hints.
- Interleave: later skills should revisit earlier concepts.
- For `short`, list every reasonable accepted form.
- If answers are machine-checkable (SQL, code, arithmetic), verify them with a script (see `tools/verify-sql.js`).

## Projects

```js
{ id: 'proj-x', stage: 's2', title: 'Build…', brief: 'markdown task', deliverable: 'markdown (optional)',
  requires: ['skill-id'],            // recommended prerequisites (not enforced)
  rubric: ['checkable criterion', 'criterion'] }   // 2+; learner must tick all to complete
```

## Adding a built-in course

1. Create `courses/<id>.js` (copy an existing one).
2. Add a `<script src="courses/<id>.js">` line in `index.html` and the path in `sw.js` (`SHELL`).
3. `npm test && npm run validate`: the suite simulates a learner completing the whole path.
