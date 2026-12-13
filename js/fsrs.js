/*
 * Spaced-repetition scheduler: a compact implementation of the FSRS-4.5 memory model
 * (Free Spaced Repetition Scheduler, Ye et al.), using its published default parameters.
 *
 *   R(t, S) = (1 + FACTOR * t / S) ^ DECAY      probability of recall after t days with stability S
 *   S       = the interval (days) at which R falls to 90%
 *   D       = difficulty of the item, 1 (easy) .. 10 (hard)
 *
 * Grades: 1 = Again (wrong), 2 = Hard, 3 = Good, 4 = Easy.
 */
(function (G) {
  'use strict';
  const A = (G.AiLearn = G.AiLearn || {});
  const DAY = 86400000;
  const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
  const DECAY = -0.5;
  const FACTOR = 19 / 81;
  const REQUEST_RETENTION = 0.9;
  const MAX_INTERVAL = 365;
  const RETRY_MS = 10 * 60 * 1000;

  const clampD = (d) => Math.min(10, Math.max(1, d));
  const retrievability = (elapsedDays, s) => Math.pow(1 + (FACTOR * Math.max(0, elapsedDays)) / s, DECAY);
  const intervalDays = (s, r) => (s / FACTOR) * (Math.pow(r || REQUEST_RETENTION, 1 / DECAY) - 1);
  const initS = (g) => Math.max(0.1, W[g - 1]);
  const initD = (g) => clampD(W[4] - W[5] * (g - 3));
  const nextD = (d, g) => clampD(W[7] * W[4] + (1 - W[7]) * (d - W[6] * (g - 3)));
  const nextSuccess = (d, s, r, g) =>
    s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1));
  const nextFail = (d, s, r) => Math.min(s, W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)));

  function scheduleDue(now, s, grade) {
    if (grade === 1) return now + RETRY_MS;
    const days = Math.min(MAX_INTERVAL, Math.max(1, Math.round(intervalDays(s))));
    return now + days * DAY;
  }

  /** Apply one review. `card` may be null (first time seen). Returns a NEW card object. */
  function review(card, grade, now) {
    grade = Math.min(4, Math.max(1, Math.round(grade)));
    if (!card) {
      const s = initS(grade);
      return { s, d: initD(grade), reps: 1, lapses: grade === 1 ? 1 : 0, last: now, due: scheduleDue(now, s, grade), g: grade, ok: grade > 1 };
    }
    const elapsed = Math.max(0, (now - card.last) / DAY);
    const r = retrievability(elapsed, card.s);
    const s = grade === 1 ? nextFail(card.d, card.s, r) : nextSuccess(card.d, card.s, r, grade);
    const d = nextD(card.d, grade);
    return {
      s: Math.max(0.1, s), d, reps: card.reps + 1, lapses: card.lapses + (grade === 1 ? 1 : 0),
      last: now, due: scheduleDue(now, Math.max(0.1, s), grade), g: grade, ok: grade > 1,
    };
  }

  const cardR = (card, now) => (card ? retrievability((now - card.last) / DAY, card.s) : 0);

  A.fsrs = { W, review, retrievability, intervalDays, cardR, REQUEST_RETENTION, RETRY_MS };
})(typeof window !== 'undefined' ? window : globalThis);
