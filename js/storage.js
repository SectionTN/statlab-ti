/* storage.js — progression, favoris, notes, streaks via localStorage. */
(function () {
  const KEY = 'statlab.v1';
  const def = { progress: {}, favorites: [], notes: {}, qcm: {}, streak: { last: null, count: 0 }, visits: 0 };

  function load() {
    try { return Object.assign({}, def, JSON.parse(localStorage.getItem(KEY) || '{}')); }
    catch (e) { return Object.assign({}, def); }
  }
  function save(s) { localStorage.setItem(KEY, JSON.stringify(s)); }

  const Store = {
    get all() { return load(); },

    // Progression chapitre : 0..100
    setProgress(ch, pct) { const s = load(); s.progress[ch] = Math.max(s.progress[ch] || 0, pct); save(s); },
    getProgress(ch) { return load().progress[ch] || 0; },
    globalProgress() {
      const p = load().progress, keys = ['ch1', 'ch2', 'ch3', 'ch4'];
      const sum = keys.reduce((a, k) => a + (p[k] || 0), 0);
      return Math.round(sum / keys.length);
    },

    // Favoris (formules, exercices...)
    toggleFav(id) { const s = load(); const i = s.favorites.indexOf(id); i < 0 ? s.favorites.push(id) : s.favorites.splice(i, 1); save(s); return i < 0; },
    isFav(id) { return load().favorites.includes(id); },
    favs() { return load().favorites; },

    // Notes
    setNote(id, txt) { const s = load(); if (txt) s.notes[id] = txt; else delete s.notes[id]; save(s); },
    getNote(id) { return load().notes[id] || ''; },

    // Résultats QCM
    saveQcm(ch, score, total) { const s = load(); s.qcm[ch] = { score, total, date: Date.now(), pct: Math.round(score / total * 100) }; save(s); this.bump(); },
    getQcm(ch) { return load().qcm[ch] || null; },

    // Streak (jours consécutifs d'étude)
    bump() {
      const s = load(); const today = new Date().toDateString();
      if (s.streak.last === today) { save(s); return; }
      const yest = new Date(Date.now() - 864e5).toDateString();
      s.streak.count = s.streak.last === yest ? s.streak.count + 1 : 1;
      s.streak.last = today; save(s);
    },
    streak() { return load().streak.count || 0; },

    reset() { localStorage.removeItem(KEY); }
  };

  // Compte la visite du jour pour le streak
  Store.bump();
  window.Store = Store;
})();
