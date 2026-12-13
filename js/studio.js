/*
 * Course Studio helpers: build a prompt you paste into Claude (claude.ai, works with a Claude Pro plan,
 * no API key needed) and extract + validate the JSON course that Claude returns.
 */
(function (G) {
  'use strict';
  const A = (G.AiLearn = G.AiLearn || {});

  const SCHEMA = `{
  "id": "kebab-case-slug",
  "title": "Course title",
  "tagline": "One line promise",
  "domain": "technical" | "non-technical",
  "outcome": "By the end you can ... (a concrete, testable capability)",
  "reference": "OPTIONAL markdown shown during practice (e.g. a sample dataset, cheat-sheet, glossary)",
  "stages": [
    { "id": "s1", "title": "Stage name", "level": "Novice | Advanced beginner | Competent | Proficient | Expert", "outcome": "What you can do after this stage" }
  ],
  "skills": [            // listed in TEACHING ORDER, stage by stage; prereqs must appear earlier in the list
    {
      "id": "skill-slug", "stage": "s1", "title": "Skill name", "summary": "One sentence", "prereqs": ["earlier-skill-id"], "minutes": 15,
      "lesson": {
        "why": "Why this matters in 1-2 sentences",
        "explain": ["markdown paragraph", "markdown paragraph"],
        "example": { "title": "Worked example", "body": "markdown: problem, then step-by-step solution with reasons" },
        "pitfalls": ["common mistake and how to avoid it"],
        "keyIdea": "One memorable sentence"
      },
      "items": [
        { "id": "unique-id", "type": "mcq", "level": 1, "q": "question", "choices": ["a","b","c","d"], "answer": 2, "hint": "optional", "why": "why the answer is right AND why the tempting wrong answers are wrong" },
        { "id": "...", "type": "short", "level": 2, "q": "question", "answers": ["accepted answer", "alternative spelling"], "why": "..." },
        { "id": "...", "type": "order", "level": 2, "q": "Put these steps in order", "steps": ["first","second","third"], "why": "..." },
        { "id": "...", "type": "explain", "level": 3, "q": "open question", "model": "model answer", "checklist": ["key point 1","key point 2","key point 3"], "why": "..." }
      ]
    }
  ],
  "projects": [
    { "id": "proj-slug", "stage": "s2", "title": "Build something real", "brief": "markdown task description", "requires": ["skill-id"], "rubric": ["checkable criterion 1", "criterion 2"] }
  ],
  "sources": [ { "title": "Real book/paper/documentation", "author": "Author", "year": 2020 } ]
}`;

  function buildPrompt(f) {
    const lines = [
      'You are a world-class instructional designer and subject-matter expert. Design a complete beginner-to-expert course as ONE JSON object that a learning app will import.',
      '',
      '## What to teach',
      '- Topic: ' + (f.topic || '(fill in)'),
      '- Learner goal / desired outcome: ' + (f.goal || 'Become genuinely competent and able to apply it in real situations'),
      '- Learner starts at: ' + (f.level || 'complete beginner'),
      '- Kind of skill: ' + (f.domain === 'technical' ? 'technical' : 'non-technical'),
      '- Course size: ' + (f.size || 'standard') + ' (compact = 6-8 skills, standard = 9-12 skills, deep = 13-16 skills)',
      f.notes ? '- Extra notes: ' + f.notes : '',
      '',
      '## Design rules (learning-science based, follow all of them)',
      '1. Start by mentally mapping what an EXPERT in this topic can do. Work backwards to a 4-5 stage path: Novice -> Advanced beginner -> Competent -> Proficient -> Expert (use fewer stages for compact courses, never fewer than 3).',
      '2. Skills are small (10-20 minutes each), ordered so every prerequisite appears earlier in the list. Each skill teaches ONE idea or procedure.',
      '3. Practice beats explanation: every skill has 6-8 items, mixing mcq, short, order and explain types, difficulty level 1 (recall), 2 (apply), 3 (analyse/transfer). Write plausible wrong choices that target REAL misconceptions, and say why each is wrong in "why".',
      '4. Use a worked example in every lesson, then practice items that fade support (level 1 may have a "hint"; level 3 must not).',
      '5. Items must be answerable without outside material. For "short" items accept every reasonable spelling/format in "answers". Never make answers depend on opinion.',
      '6. Interleave: later skills should include items that revisit earlier concepts.',
      '7. Add 1-2 projects (at least one at the end of the path) that produce a real artifact, with a rubric of 3-6 checkable criteria. Projects are how learners prove transfer.',
      '8. Be factually accurate. If unsure, leave it out. Only cite real sources (books, papers, official docs). Do not invent URLs.',
      '9. Use markdown in text fields (**bold**, `code`, lists, ``` code blocks ```, | tables |). Do not use HTML.',
      '10. Choose "reference" content (cheat-sheet, dataset, glossary) when it lets items refer to shared material.',
      '',
      '## Output format',
      'Reply with ONLY one JSON code block (```json ... ```) matching this schema exactly. No commentary before or after. Strings must be valid JSON (escape quotes and newlines as \\n). Ids are lowercase slugs and every item id is unique across the whole course. mcq "answer" is the 0-based index of the correct choice.',
      '',
      SCHEMA,
      '',
      'Before you answer, silently double-check: every prereq id exists earlier in the list, every item has a "why", mcq answer indexes are correct, JSON is valid.',
    ];
    return lines.filter((l) => l !== null).join('\n').replace(/\n{3,}/g, '\n\n');
  }

  /** Pull a JSON object out of a pasted Claude reply (handles ```json fences and surrounding prose). */
  function extractJSON(text) {
    let t = String(text || '').trim();
    const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fence) t = fence[1].trim();
    const a = t.indexOf('{');
    const b = t.lastIndexOf('}');
    if (a === -1 || b <= a) throw new Error('No JSON object found. Paste Claude\'s whole reply (the ```json block).');
    return JSON.parse(t.slice(a, b + 1));
  }

  function importCourse(text) {
    let course;
    try { course = extractJSON(text); } catch (e) { return { ok: false, errors: ['Could not parse JSON: ' + e.message], warnings: [], stats: null }; }
    const v = A.validateCourse(course);
    return Object.assign({ course }, v);
  }

  /** Prompt used by "Ask Claude about this" in the session player. */
  function explainPrompt(course, skill, item, userAnswer) {
    return [
      'I am studying "' + course.title + '" (skill: ' + skill.title + '). Help me understand this properly. Do not just give the answer; ask me one question to check my reasoning after you explain.',
      '',
      'Question: ' + item.q,
      userAnswer ? 'My answer: ' + userAnswer : '',
      'Textbook explanation: ' + (item.why || ''),
      '',
      'Please: (1) explain the idea a different way with a fresh concrete example, (2) point out exactly where my thinking could have gone wrong, (3) give me one harder variation to try.',
    ].filter(Boolean).join('\n');
  }

  A.studio = { buildPrompt, extractJSON, importCourse, explainPrompt, SCHEMA };
})(typeof window !== 'undefined' ? window : globalThis);
