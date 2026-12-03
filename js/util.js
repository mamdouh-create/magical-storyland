// Shared helpers: storage, hashing, tweening, DOM.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Dev-only fast-forward for automated QA on localhost (?speed=8). Never active on a deployed site.
export const SPEED = (() => { try { return location.hostname === 'localhost' ? Number(new URLSearchParams(location.search).get('speed')) || 1 : 1; } catch { return 1; } })();
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms / SPEED));
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const today = () => new Date().toISOString().slice(0, 10);

const NS = 'tms:';
export const store = {
  get(k, d = null) {
    try { const v = localStorage.getItem(NS + k); return v == null ? d : JSON.parse(v); } catch { return d; }
  },
  set(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { console.warn('store', e); } },
  del(k) { try { localStorage.removeItem(NS + k); } catch {} },
  keys() { try { return Object.keys(localStorage).filter((k) => k.startsWith(NS)).map((k) => k.slice(NS.length)); } catch { return []; } },
  clearAll() { this.keys().forEach((k) => this.del(k)); },
};

export async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const ease = {
  linear: (t) => t,
  inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  back: (t) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
};

// Pause-aware tween; `clock` lets the player freeze all tweens.
export function tween(clock, dur, fn, easing = ease.inOut) {
  return new Promise((resolve) => {
    if (dur <= 0) { fn(1); return resolve(); }
    let elapsed = 0, last = performance.now();
    const step = (now) => {
      if (clock.cancelled) return resolve();
      const dt = clock.paused ? 0 : (SPEED * (now - last)) / 1000;
      last = now; elapsed += dt;
      const t = clamp(elapsed / dur, 0, 1);
      fn(easing(t));
      if (t < 1) requestAnimationFrame(step); else resolve();
    };
    requestAnimationFrame(step);
  });
}

export function el(tag, attrs = {}, html = '') {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'on') for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f);
    else if (k === 'class') e.className = v;
    else e.setAttribute(k, v);
  }
  if (html) e.innerHTML = html;
  return e;
}

export const svgNS = 'http://www.w3.org/2000/svg';
export function svgEl(markup) {
  const g = document.createElementNS(svgNS, 'g');
  g.innerHTML = markup;
  return g;
}

export function fill(text, ctx) {
  return String(text).replace(/\{(\w+)\}/g, (_, k) => (ctx[k] != null ? ctx[k] : ''));
}
