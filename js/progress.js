// Learning observations, mastery estimates, viewing log and adaptive recommendations.
import { store, today } from './util.js';
import { SKILLS, SKILL_MAP } from './data/curriculum.js';

export const STATUS = {
  'not-explored': { label: 'Not yet explored', rank: 0 },
  beginning: { label: 'Beginning', rank: 1 },
  developing: { label: 'Developing', rank: 2 },
  consistent: { label: 'Demonstrated consistently', rank: 3 },
  ready: { label: 'Ready for the next challenge', rank: 4 },
};

export const progress = {
  obs() { return store.get('obs', []); },
  addObs(o) {
    const list = this.obs();
    list.push({ ...o, t: Date.now(), d: today() });
    if (list.length > 5000) list.splice(0, list.length - 5000);
    store.set('obs', list);
  },
  watch() { return store.get('watch', []); },
  logWatch(entry) { const w = this.watch(); w.push({ ...entry, t: Date.now(), d: today() }); store.set('watch', w.slice(-3000)); },
  secondsToday() { const d = today(); return [...this.watch(), ...this.plays(), ...store.get('vwatch', [])].filter((w) => w.d === d).reduce((a, w) => a + (w.seconds || 0), 0); },
  // Playground sessions: { game, kind: guided|free|creative|movement, level, seconds, completed, rounds, independent, retry, guided }
  plays() { return store.get('plays', []); },
  logPlay(entry) { const p = this.plays(); p.push({ ...entry, t: Date.now(), d: today() }); store.set('plays', p.slice(-3000)); },
  // Gradual difficulty: move up after two finished sessions at a level that were mostly independent,
  // move down after two sessions that needed a lot of help. Never from time spent alone.
  recommendedLevel(gameId, nLevels, startAt = 0) {
    const key = 'glv:' + gameId;
    let lv = store.get(key, startAt);
    const ps = this.plays().filter((p) => p.game === gameId && p.level === lv && p.rounds > 0);
    const last2 = ps.slice(-2);
    if (last2.length === 2 && last2.every((p) => p.completed && p.independent / Math.max(1, p.rounds) >= 0.8)) lv = Math.min(nLevels - 1, lv + 1);
    else if (last2.length === 2 && last2.every((p) => p.guided / Math.max(1, p.rounds) >= 0.5)) lv = Math.max(0, lv - 1);
    if (lv !== store.get(key, startAt)) store.set(key, lv);
    return lv;
  },
  levelsDone(gameId) { return new Set(this.plays().filter((p) => p.game === gameId && p.completed).map((p) => p.level)); },
  completions() { return store.get('completions', {}); },
  complete(epId) { const c = this.completions(); c[epId] = (c[epId] || 0) + 1; store.set('completions', c); },
  resumePoints() { return store.get('resume', {}); },
  setResume(epId, scene) { const r = this.resumePoints(); if (scene == null) delete r[epId]; else r[epId] = scene; store.set('resume', r); },
  favorites() { return store.get('favorites', []); },
  toggleFavorite(id) { const f = this.favorites(); const i = f.indexOf(id); i >= 0 ? f.splice(i, 1) : f.push(id); store.set('favorites', f); return i < 0; },

  // Mastery estimate for one skill, from interactive responses only.
  status(skillId, obsList = this.obs()) {
    const os = obsList.filter((o) => o.skill === skillId);
    if (!os.length) return { status: 'not-explored', n: 0, ind: 0, days: 0 };
    const ind = os.filter((o) => o.result === 'independent');
    const days = new Set(ind.map((o) => o.d)).size;
    const recent = os.slice(-6);
    const rate = recent.filter((o) => o.result === 'independent').length / recent.length;
    const lastFive = os.slice(-5);
    let status;
    if (!ind.length) status = 'beginning';
    else if (ind.length >= 5 && days >= 3 && lastFive.length === 5 && lastFive.every((o) => o.result === 'independent')) status = 'ready';
    else if (ind.length >= 3 && days >= 2 && rate >= 0.75) status = 'consistent';
    else status = 'developing';
    const guided = os.filter((o) => o.result === 'guided').length;
    return { status, n: os.length, ind: ind.length, days, guided, rate };
  },
  allStatus() { const list = this.obs(); return Object.fromEntries(SKILLS.map((s) => [s.id, this.status(s.id, list)])); },

  // Repeated misunderstanding: same skill guided 3+ times in recent attempts
  struggles() {
    const list = this.obs().slice(-200), m = {};
    list.forEach((o) => { if (o.result === 'guided') m[o.skill] = (m[o.skill] || 0) + 1; });
    return Object.entries(m).filter(([, n]) => n >= 3).map(([k]) => k);
  },

  // Adaptive recommendation. Returns [{ep, score, reason}]
  recommend(episodes, settings = {}) {
    const st = this.allStatus(), comp = this.completions(), w = this.watch();
    const lastSeries = w.length ? w[w.length - 1].series : null;
    const recent = new Set(w.filter((x) => Date.now() - x.t < 2 * 864e5).map((x) => x.episode));
    const level = settings.level || 'auto';
    const kReady = (domain) => {
      const ks = SKILLS.filter((s) => s.domain === domain && s.level === 'K' && s.type === 'standard');
      const strong = ks.filter((s) => ['consistent', 'ready'].includes(st[s.id].status)).length;
      return strong / ks.length >= 0.5;
    };
    const hour = new Date().getHours();
    const allowed = settings.series || null;
    return episodes.filter((e) => !allowed || allowed.includes(e.series)).map((ep) => {
      let score = 1; const reasons = [];
      const done = comp[ep.id] || 0;
      if (!done) { score += 3; reasons.push('New story'); } else score -= 1.5 * done;
      if (recent.has(ep.id)) score -= 4;
      const dom = (ep.skills || []).map((s) => SKILL_MAP[s]?.domain).find(Boolean);
      if (ep.level === '1') {
        if (level === 'K') score -= 8;
        else if (level === '1') score += 1.5;
        else if (!kReady(dom || 'math')) score -= 4;
        else { score += 1; reasons.push('Ready for Grade 1 ideas'); }
      } else if (level === '1') score -= 1;
      for (const s of ep.skills || []) {
        const x = st[s]; if (!x) continue;
        if (x.status === 'beginning' || x.status === 'developing') { score += 2.5; reasons.push(`Practices ${SKILL_MAP[s].label.toLowerCase()} (${x.status})`); }
        else if (x.status === 'not-explored') score += 0.8;
        else if (x.status === 'ready') score -= 1;
      }
      if (ep.series === lastSeries) score -= 1;
      if (ep.series === 'bedtime') score += hour >= 18 || hour < 6 ? 3 : -1.5;
      if (ep.kind === 'song') score -= 0.5;
      return { ep, score, reason: reasons[0] || 'A fresh adventure' };
    }).sort((a, b) => b.score - a.score);
  },

  weekly(episodes) {
    const since = Date.now() - 7 * 864e5;
    const w = this.watch().filter((x) => x.t >= since);
    const o = this.obs().filter((x) => x.t >= since);
    const seconds = w.reduce((a, x) => a + (x.seconds || 0), 0);
    const completed = w.filter((x) => x.completed).length;
    const bySkill = {};
    o.forEach((x) => { (bySkill[x.skill] = bySkill[x.skill] || { ind: 0, retry: 0, guided: 0 })[x.result === 'independent' ? 'ind' : x.result === 'retry' ? 'retry' : 'guided']++; });
    const days = new Set(w.map((x) => x.d)).size;
    const chars = {};
    w.forEach((x) => { const ep = episodes.find((e) => e.id === x.episode); (ep?.cast || []).forEach((c) => (chars[c] = (chars[c] || 0) + 1)); });
    return { seconds, completed, responses: o.length, independent: o.filter((x) => x.result === 'independent').length, bySkill, days, chars };
  },
};
