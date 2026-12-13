/* Persistence: everything lives in the browser (localStorage). Export/import gives you a portable backup. */
(function (G) {
  'use strict';
  const A = (G.AiLearn = G.AiLearn || {});
  const KEY = 'ailearn.v1';
  const DEFAULTS = () => ({ v: 1, settings: { size: 12, confidence: true, theme: 'auto' }, courses: {}, imported: {}, log: [] });

  let state = DEFAULTS();
  let memoryOnly = false;
  const ls = () => {
    try { return G.localStorage || null; } catch (e) { return null; }
  };

  function load() {
    const s = ls();
    if (!s) { memoryOnly = true; return state; }
    try {
      const raw = s.getItem(KEY);
      if (raw) state = migrate(JSON.parse(raw));
    } catch (e) {
      state = DEFAULTS();
    }
    return state;
  }

  function migrate(obj) {
    const d = DEFAULTS();
    if (!obj || typeof obj !== 'object') return d;
    return {
      v: 1,
      settings: Object.assign(d.settings, obj.settings || {}),
      courses: obj.courses || {},
      imported: obj.imported || {},
      log: Array.isArray(obj.log) ? obj.log : [],
    };
  }

  function save() {
    const s = ls();
    if (!s) return false;
    try { s.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
  }

  function courseState(id) {
    if (!state.courses[id]) state.courses[id] = A.engine.newCourseState(Date.now());
    return state.courses[id];
  }

  function exportJSON() {
    return JSON.stringify({ app: 'ailearn', exportedAt: new Date().toISOString(), data: state }, null, 1);
  }

  function importJSON(text) {
    const obj = JSON.parse(text);
    if (!obj || obj.app !== 'ailearn' || !obj.data) throw new Error('This file is not an AiLearn backup.');
    state = migrate(obj.data);
    save();
    return state;
  }

  function reset() { state = DEFAULTS(); save(); return state; }

  A.store = {
    load, save, courseState, exportJSON, importJSON, reset,
    get state() { return state; },
    get memoryOnly() { return memoryOnly; },
  };
})(typeof window !== 'undefined' ? window : globalThis);
