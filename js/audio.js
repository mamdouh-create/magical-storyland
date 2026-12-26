// Audio engine: Web Audio synthesized instruments, original music themes,
// sound effects, and character voices via the device's speech engine.
import { sleep, SPEED } from './util.js';

const A4 = 440;
const NOTE_IDX = { C: -9, 'C#': -8, Db: -8, D: -7, 'D#': -6, Eb: -6, E: -5, F: -4, 'F#': -3, Gb: -3, G: -2, 'G#': -1, Ab: -1, A: 0, 'A#': 1, Bb: 1, B: 2 };
export function freq(n) {
  const m = /^([A-G][#b]?)(\d)$/.exec(n);
  if (!m) return 0;
  return A4 * Math.pow(2, (NOTE_IDX[m[1]] + (parseInt(m[2]) - 4) * 12) / 12);
}
// "C5 E5:2 r G5:.5" -> [{n,b}]
export function parseSeq(s) {
  return s.trim().split(/\s+/).map((t) => { const [n, b] = t.split(':'); return { n, b: b ? parseFloat(b) : 1 }; });
}

// ---------- Original music themes (composed for this app) ----------
export const THEMES = {
  main: { bpm: 104, inst: 'musicbox', mel: 'E5 G5 C6:2 B5 G5 A5:2 F5 A5 D6:2 C6 B5 G5:2 E5 G5 C6 E6 D6:1.5 C6:.5 A5:2 G5 F5 E5 D5 C5:4',
    bass: 'C3:4 A2:4 F2:4 G2:4 C3:4 F2:4 G2:4 C3:4', inst2: 'harp' },
  princess: { bpm: 96, inst: 'harp', mel: 'G4 C5 E5 G5:2 E5 F5 D5:2 B4 C5 D5 E5:2 C5 G4:2 r A4 C5 F5 A5:2 G5 E5 C5:2 D5 E5 D5 C5:4',
    bass: 'C3:4 G2:4 C3:4 C3:4 F2:4 C3:4 G2:4 C3:4', inst2: 'pad' },
  kitty: { bpm: 120, inst: 'xylo', mel: 'C5 E5 G5 E5 C5 E5 G5:2 A5 G5 E5 C5 D5:2 r:2 E5 G5 A5 G5 E5 G5 C6:2 B5 A5 G5 E5 C5:2 r:2',
    bass: 'C3:2 G2:2 C3:2 G2:2 F2:2 C3:2 G2:2 G2:2 C3:2 G2:2 A2:2 E2:2 F2:2 G2:2 C3:4', perc: true },
  unicorn: { bpm: 92, inst: 'bells', mel: 'D5 F#5 A5 D6:2 C#6 A5 B5:2 G5 E5 F#5:3 r A5 B5 C#6 D6:2 E6 D6 C#6 A5 B5:2 A5:2',
    bass: 'D3:4 B2:4 G2:4 A2:4 D3:4 G2:4 A2:4 D3:4', inst2: 'pad' },
  science: { bpm: 112, inst: 'pluck', mel: 'A4 C5 E5 A5 G5 E5 D5 E5 C5:2 A4:2 r:2 F4 A4 C5 F5 E5 C5 B4 C5 E5:2 r:2',
    bass: 'A2:2 A2:2 C3:2 C3:2 F2:2 F2:2 E2:2 E2:2', perc: true },
  forest: { bpm: 88, inst: 'flute', mel: 'E5:2 G5 A5 B5:2 A5 G5 E5:3 r D5 E5 G5 A5:2 G5 E5 D5:4',
    bass: 'E3:4 C3:4 D3:4 E3:4', inst2: 'pad' },
  ocean: { bpm: 80, inst: 'harp', mel: 'C5 E5 G5 B5 A5:2 G5 E5 F5 A5 C6 E6 D6:4 B4 D5 G5 B5 A5:2 G5 D5 C5:4',
    bass: 'C3:4 F2:4 G2:4 C3:4', inst2: 'pad' },
  celebrate: { bpm: 132, inst: 'xylo', mel: 'C5 C5 G5 G5 A5 A5 G5:2 F5 F5 E5 E5 D5 D5 C5:2 G5 E5 C6 G5 A5 F5 G5:2 E5 G5 C6 B5 C6:4',
    bass: 'C3 G2 C3 G2 F2 C3 C3 G2 F2 C3 G2 C3 G2 C3 F2 G2 C3 G2 A2 F2 G2 G2 C3 G2 C3 G2 C3:4'.replace(/C3:4$/, 'C3:4'), perc: true },
  bedtime: { bpm: 66, inst: 'musicbox', mel: 'G5:2 E5 C5 D5:2 G4:2 A4 C5 E5 D5 C5:4 E5:2 D5 C5 A4:2 F4:2 G4 A4 B4 D5 C5:4',
    bass: 'C3:4 G2:4 F2:4 C3:4 A2:4 F2:4 G2:4 C3:4', inst2: 'pad' },
  space: { bpm: 84, inst: 'bells', mel: 'C5 G5 C6 G5 D#5:2 G5:2 C5 G5 D6 G5 F5:2 D5:2 C5 G5 C6 D6 D#6:2 D6 C6 G5:4',
    bass: 'C3:4 G#2:4 F2:4 G2:4', inst2: 'pad' },
  stage: { bpm: 116, inst: 'piano', mel: 'C5 D5 E5 G5 E5 D5 C5:2 E5 F5 G5 C6 G5 E5 D5:2', bass: 'C3:2 G2:2 F2:2 G2:2', perc: true },
};

// ---------- Original songs (melody + lyric lines, chanted by characters) ----------
// Each line occupies `bars` bars of the backing groove; the singer chants the line.
export const SONG_GROOVES = {
  bright: { bpm: 108, chords: [['C4', 'E4', 'G4'], ['F4', 'A4', 'C5'], ['G4', 'B4', 'D5'], ['C4', 'E4', 'G4']], inst: 'piano', perc: true },
  bouncy: { bpm: 120, chords: [['G3', 'B3', 'D4'], ['C4', 'E4', 'G4'], ['D4', 'F#4', 'A4'], ['G3', 'B3', 'D4']], inst: 'xylo', perc: true },
  gentle: { bpm: 84, chords: [['F3', 'A3', 'C4'], ['D4', 'F4', 'A4'], ['Bb3', 'D4', 'F4'], ['C4', 'E4', 'G4']], inst: 'harp', perc: false },
  dreamy: { bpm: 66, chords: [['C4', 'E4', 'G4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4']], inst: 'musicbox', perc: false },
  march: { bpm: 112, chords: [['D4', 'F#4', 'A4'], ['G3', 'B3', 'D4'], ['A3', 'C#4', 'E4'], ['D4', 'F#4', 'A4']], inst: 'bells', perc: true },
};

class Engine {
  constructor() {
    this.ctx = null;
    this.settings = { music: 0.55, voice: 1, sfx: 0.7, muted: false, rate: 1, voiceStyle: 'clear' };
    this.voices = [];
    this.musicTimer = null;
    this.speaking = null;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.master);
      this.sfxGain.connect(this.master);
      // soft reverb for warmth
      this.verb = this.ctx.createConvolver();
      this.verb.buffer = this.impulse(1.8);
      const vg = this.ctx.createGain(); vg.gain.value = 0.25;
      this.verb.connect(vg); vg.connect(this.master);
      this.applySettings();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    // iOS: speech must be primed inside a user gesture
    try {
      if ('speechSynthesis' in window && !this._primed) {
        const u = new SpeechSynthesisUtterance(' ');
        u.volume = 0; speechSynthesis.speak(u); this._primed = true;
      }
    } catch {}
    this.loadVoices();
  }

  impulse(sec) {
    const r = this.ctx.sampleRate, len = r * sec, b = this.ctx.createBuffer(2, len, r);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    return b;
  }

  applySettings(s) {
    if (s) Object.assign(this.settings, s);
    if (!this.ctx) return;
    const m = this.settings.muted ? 0 : (this.settings.master ?? 1);
    this.master.gain.value = m;
    this.musicGain.gain.value = this.settings.music * 0.5;
    this.sfxGain.gain.value = this.settings.sfx;
  }

  // ---------- instruments ----------
  note(f, t, dur, inst = 'musicbox', vel = 0.3, dest) {
    const c = this.ctx; if (!c || !f) return;
    dest = dest || this.musicGain;
    const g = c.createGain(); g.connect(dest); g.connect(this.verb);
    const o = c.createOscillator();
    let o2;
    const env = (a, d, s, r) => {
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vel, t + a);
      g.gain.exponentialRampToValueAtTime(Math.max(vel * s, 0.0001), t + a + d);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, a + d) + r);
    };
    switch (inst) {
      case 'musicbox': o.type = 'sine'; o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 4.01; env(0.005, 0.25, 0.25, 0.6); break;
      case 'xylo': o.type = 'triangle'; o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 3.0; env(0.003, 0.15, 0.1, 0.25); break;
      case 'bells': o.type = 'sine'; o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2.76; env(0.004, 0.5, 0.3, 1.0); break;
      case 'harp': o.type = 'triangle'; env(0.004, 0.4, 0.2, 0.8); break;
      case 'pluck': o.type = 'square'; { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = f * 3; o.connect(lp); lp.connect(g); } env(0.003, 0.12, 0.15, 0.2); o.frequency.value = f; o.start(t); o.stop(t + dur + 1.2); return;
      case 'flute': o.type = 'sine'; { const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5; lg.gain.value = f * 0.008; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + dur + 1); } env(0.08, 0.1, 0.8, 0.25); break;
      case 'piano': o.type = 'triangle'; o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2; env(0.004, 0.3, 0.35, 0.5); break;
      case 'pad': o.type = 'sine'; o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 1.003; env(0.4, 0.3, 0.7, 0.8); vel *= 0.7; break;
      case 'bass': o.type = 'triangle'; env(0.01, 0.2, 0.6, 0.2); break;
      default: o.type = 'sine'; env(0.01, 0.2, 0.4, 0.3);
    }
    o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + dur + 1.5);
    if (o2) { const g2 = c.createGain(); g2.gain.value = 0.25; o2.connect(g2); g2.connect(g); o2.start(t); o2.stop(t + dur + 1.5); }
  }

  drum(kind, t, vel = 0.4, dest) {
    const c = this.ctx; if (!c) return; dest = dest || this.musicGain;
    const g = c.createGain(); g.connect(dest);
    if (kind === 'kick') {
      const o = c.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.15);
      g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25); o.connect(g); o.start(t); o.stop(t + 0.3);
    } else {
      const n = c.createBufferSource(); n.buffer = this.noiseBuf || (this.noiseBuf = this.makeNoise());
      const f = c.createBiquadFilter(); f.type = kind === 'hat' ? 'highpass' : 'bandpass'; f.frequency.value = kind === 'hat' ? 7000 : 1800;
      g.gain.setValueAtTime(vel * (kind === 'hat' ? 0.3 : 0.6), t); g.gain.exponentialRampToValueAtTime(0.001, t + (kind === 'hat' ? 0.05 : 0.14));
      n.connect(f); f.connect(g); n.start(t); n.stop(t + 0.2);
    }
  }
  makeNoise() { const b = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }

  // ---------- looping music ----------
  playTheme(name, { volume = 1 } = {}) {
    if (!this.ctx) return;
    const th = THEMES[name] || THEMES.main;
    if (this.current === name) return;
    this.stopMusic();
    this.current = name;
    const beat = 60 / th.bpm;
    const mel = parseSeq(th.mel), bass = parseSeq(th.bass);
    const loopBeats = Math.max(mel.reduce((a, x) => a + x.b, 0), bass.reduce((a, x) => a + x.b, 0));
    let start = this.ctx.currentTime + 0.1;
    const gain = this.ctx.createGain(); gain.gain.value = volume; gain.connect(this.musicGain);
    this.themeGain = gain;
    const schedule = () => {
      let t = start;
      mel.forEach((x) => { if (x.n !== 'r') this.note(freq(x.n), t, x.b * beat * 0.9, th.inst, 0.22, gain); t += x.b * beat; });
      t = start;
      bass.forEach((x) => { this.note(freq(x.n), t, x.b * beat, th.inst2 || 'bass', 0.16, gain); t += x.b * beat; });
      if (th.perc) for (let i = 0; i < loopBeats; i++) { this.drum(i % 2 ? 'snare' : 'kick', start + i * beat, 0.18, gain); this.drum('hat', start + (i + 0.5) * beat, 0.15, gain); }
      start += loopBeats * beat;
    };
    schedule();
    this.musicTimer = setInterval(() => { if (start - this.ctx.currentTime < 2) schedule(); }, 500);
  }
  stopMusic(fade = 0.6) {
    clearInterval(this.musicTimer); this.musicTimer = null; this.current = null;
    if (this.themeGain && this.ctx) {
      const g = this.themeGain; g.gain.setTargetAtTime(0, this.ctx.currentTime, fade / 3);
      setTimeout(() => g.disconnect(), fade * 1000 + 3000);
      this.themeGain = null;
    }
  }
  duck(on) { if (this.themeGain && this.ctx) this.themeGain.gain.setTargetAtTime(on ? 0.18 : 1, this.ctx.currentTime, 0.15); }

  // Song backing groove: returns controller
  groove(name) {
    if (!this.ctx) return { stop() {}, barSec: 2 };
    this.stopMusic(0.3);
    const gv = SONG_GROOVES[name] || SONG_GROOVES.bright;
    const beat = 60 / gv.bpm, bar = beat * 4;
    const gain = this.ctx.createGain(); gain.gain.value = 1; gain.connect(this.musicGain);
    let start = this.ctx.currentTime + 0.1, i = 0, stopped = false;
    const sched = () => {
      const ch = gv.chords[i % gv.chords.length]; i++;
      ch.forEach((n, k) => { this.note(freq(n) / 2, start, bar * 0.95, 'pad', 0.08, gain); });
      for (let b = 0; b < 4; b++) {
        const n = ch[[0, 1, 2, 1][b]]; this.note(freq(n) * 2, start + b * beat, beat * 0.8, gv.inst, 0.13, gain);
        if (gv.perc) { this.drum(b % 2 ? 'snare' : 'kick', start + b * beat, 0.2, gain); this.drum('hat', start + (b + 0.5) * beat, 0.15, gain); }
      }
      start += bar;
    };
    sched();
    const timer = setInterval(() => { if (!stopped && start - this.ctx.currentTime < 1.5) sched(); }, 300);
    return {
      barSec: bar,
      nextBar: () => Math.max(0, start - this.ctx.currentTime),
      stop: () => { stopped = true; clearInterval(timer); gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3); setTimeout(() => gain.disconnect(), 2500); },
    };
  }

  // ---------- sound effects ----------
  sfx(name) {
    const c = this.ctx; if (!c) return;
    const t = c.currentTime + 0.01, d = this.sfxGain;
    const seq = (notes, step, inst, vel = 0.25) => notes.forEach((n, i) => this.note(freq(n), t + i * step, step * 1.5, inst, vel, d));
    const sweep = (f1, f2, dur, type = 'sine', vel = 0.3) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = type;
      o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur + 0.05);
      o.connect(g); g.connect(d); o.start(t); o.stop(t + dur + 0.1); return { o, g };
    };
    const noise = (dur, f, q = 1, vel = 0.3, type = 'bandpass', f2) => {
      const n = c.createBufferSource(); n.buffer = this.noiseBuf || (this.noiseBuf = this.makeNoise()); n.loop = true;
      const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
      if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
      const g = c.createGain(); g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vel, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      n.connect(fl); fl.connect(g); g.connect(d); n.start(t); n.stop(t + dur + 0.1);
    };
    switch (name) {
      case 'sparkle': seq(['E6', 'G6', 'B6', 'E7', 'G7'], 0.06, 'bells', 0.12); break;
      case 'magic': seq(['C6', 'E6', 'G6', 'C7', 'E7', 'G7', 'C8'], 0.05, 'bells', 0.1); noise(0.8, 6000, 2, 0.06, 'highpass'); break;
      case 'pop': sweep(400, 1200, 0.08, 'sine', 0.35); break;
      case 'tap': sweep(700, 1100, 0.06, 'triangle', 0.25); break;
      case 'chime': seq(['G5', 'C6'], 0.12, 'bells', 0.2); break;
      case 'correct': seq(['C6', 'E6', 'G6', 'C7'], 0.08, 'xylo', 0.28); break;
      case 'gentle': seq(['E5', 'D5'], 0.18, 'harp', 0.18); break;
      case 'tada': seq(['C5', 'E5', 'G5'], 0.09, 'piano', 0.25); setTimeout(() => this.sfxChord(['C5', 'E5', 'G5', 'C6'], 'piano'), 300); break;
      case 'whoosh': noise(0.5, 400, 1, 0.25, 'bandpass', 3000); break;
      case 'boing': { const { o } = sweep(200, 600, 0.3, 'triangle', 0.3); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 18; lg.gain.value = 60; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + 0.35); break; }
      case 'splash': noise(0.6, 1500, 0.7, 0.35, 'bandpass', 500); break;
      case 'bubble': [0, 0.12, 0.22].forEach((o, i) => setTimeout(() => sweep(300 + i * 80, 900 + i * 100, 0.07, 'sine', 0.2), o * 1000)); break;
      case 'step': noise(0.08, 300, 1, 0.15, 'lowpass'); break;
      case 'door': sweep(120, 90, 0.7, 'sawtooth', 0.06); noise(0.6, 600, 4, 0.08); break;
      case 'clap': [0, 0.02, 0.035].forEach((o) => setTimeout(() => noise(0.12, 1500, 0.8, 0.4), o * 1000)); break;
      case 'drum': this.drum('kick', t, 0.5, d); break;
      case 'bell': seq(['A5'], 0.5, 'bells', 0.3); break;
      case 'rain': noise(2.5, 5000, 0.5, 0.15, 'highpass'); break;
      case 'wind': noise(2.0, 500, 2, 0.2, 'bandpass', 900); break;
      case 'thunder': noise(2.0, 120, 0.5, 0.5, 'lowpass', 60); break;
      case 'yawn': sweep(500, 250, 1.0, 'sine', 0.15); break;
      case 'grow': seq(['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'], 0.07, 'xylo', 0.18); break;
      case 'clock': [0, 0.5, 1, 1.5].forEach((o, i) => setTimeout(() => sweep(i % 2 ? 1800 : 2200, i % 2 ? 1700 : 2100, 0.03, 'square', 0.08), o * 1000)); break;
      case 'train': seq(['A5', 'F5'], 0.35, 'flute', 0.25); break;
      case 'rocket': noise(2, 200, 0.5, 0.4, 'lowpass', 2000); break;
      // animal approximations
      case 'meow': { const { o } = sweep(500, 800, 0.25, 'sawtooth', 0.12); o.frequency.exponentialRampToValueAtTime(450, t + 0.6); break; }
      case 'hoot': [0, 0.45].forEach((o) => setTimeout(() => sweep(420, 360, 0.35, 'sine', 0.35), o * 1000)); break;
      case 'tweet': [0, 0.15, 0.3].forEach((o) => setTimeout(() => sweep(2500, 4200, 0.08, 'sine', 0.2), o * 1000)); break;
      case 'moo': { const { o, g } = sweep(140, 110, 1.1, 'sawtooth', 0.15); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600; o.disconnect(); o.connect(f); f.connect(g); break; }
      case 'baa': { const { o } = sweep(380, 360, 0.8, 'sawtooth', 0.1); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 9; lg.gain.value = 25; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + 0.9); break; }
      case 'quack': [0, 0.25].forEach((o) => setTimeout(() => sweep(600, 400, 0.15, 'sawtooth', 0.12), o * 1000)); break;
      case 'buzz': { const { o } = sweep(220, 240, 1.0, 'sawtooth', 0.06); break; }
      case 'ribbit': [0, 0.15].forEach((o) => setTimeout(() => noise(0.1, 700, 8, 0.4), o * 1000)); break;
      case 'roar': noise(0.9, 250, 1.5, 0.35, 'bandpass', 150); sweep(160, 90, 0.9, 'sawtooth', 0.08); break;
      case 'neigh': { const { o } = sweep(900, 500, 0.9, 'sawtooth', 0.08); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 14; lg.gain.value = 80; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + 1); break; }
      // ---- playground additions ----
      case 'woof': [0, 0.28].forEach((o) => setTimeout(() => { const { o: os, g } = sweep(420, 260, 0.16, 'sawtooth', 0.14); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; os.disconnect(); os.connect(f); f.connect(g); }, o * 1000)); break;
      case 'squeak': [0, 0.14].forEach((o) => setTimeout(() => sweep(1800, 2600, 0.07, 'sine', 0.15), o * 1000)); break;
      case 'oink': [0, 0.22].forEach((o) => setTimeout(() => { const { o: os, g } = sweep(260, 200, 0.18, 'sawtooth', 0.16); const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 3; os.disconnect(); os.connect(f); f.connect(g); }, o * 1000)); break;
      case 'chomp': [0, 0.18, 0.36].forEach((o) => setTimeout(() => noise(0.09, 500, 2, 0.35), o * 1000)); break;
      case 'scrub': noise(0.5, 2500, 1.5, 0.12, 'bandpass', 3500); break;
      case 'coin': seq(['B5', 'E6'], 0.07, 'bells', 0.2); break;
      case 'cash': seq(['C6', 'E6', 'G6', 'C7'], 0.05, 'bells', 0.18); noise(0.2, 5000, 2, 0.08, 'highpass'); break;
      case 'ding': seq(['A6'], 0.4, 'bells', 0.22); break;
      case 'giggle': [0, 0.1, 0.2, 0.3].forEach((o, i) => setTimeout(() => sweep(900 + i * 60, 1200 + i * 80, 0.06, 'sine', 0.12), o * 1000)); break;
      case 'purr': { const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'sawtooth'; o.frequency.value = 60; l.frequency.value = 22; lg.gain.value = 0.08; l.connect(lg); lg.connect(g.gain); g.gain.value = 0.05; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300; o.connect(f); f.connect(g); g.connect(d); o.start(t); l.start(t); o.stop(t + 1.2); l.stop(t + 1.2); break; }
      case 'trumpet': { const { o } = sweep(300, 520, 0.6, 'sawtooth', 0.1); o.frequency.exponentialRampToValueAtTime(380, t + 0.9); break; }
      case 'monkey': [0, 0.12, 0.24, 0.36].forEach((o, i) => setTimeout(() => sweep(600 + (i % 2) * 300, 1100, 0.08, 'square', 0.06), o * 1000)); break;
      case 'whale': { const { o } = sweep(200, 420, 1.2, 'sine', 0.25); o.frequency.exponentialRampToValueAtTime(180, t + 2); break; }
      case 'click': sweep(1500, 1200, 0.03, 'square', 0.1); break;
      case 'snap': noise(0.06, 3000, 1, 0.3, 'highpass'); seq(['E6'], 0.05, 'xylo', 0.15); break;
      case 'slide': sweep(300, 900, 0.35, 'triangle', 0.15); break;
      case 'fanfare': seq(['G5', 'C6', 'E6', 'G6'], 0.1, 'piano', 0.22); break;
      case 'shaker': [0, 0.12, 0.24].forEach((o) => setTimeout(() => noise(0.08, 6000, 1, 0.18, 'highpass'), o * 1000)); break;
      case 'triangle': seq(['E7'], 0.8, 'bells', 0.12); break;
      case 'oven': seq(['C6', 'G6'], 0.2, 'bells', 0.2); break;
      case 'mix': noise(0.7, 900, 2, 0.12, 'bandpass', 1400); break;
      case 'sizzle': noise(1.0, 4000, 1, 0.08, 'highpass'); break;
      case 'stamp': this.drum('kick', t, 0.3, d); noise(0.05, 2000, 1, 0.15); break;
      case 'zip': sweep(400, 2000, 0.18, 'sawtooth', 0.05); break;
      case 'twinkle': seq(['C7', 'G6', 'E7', 'C7'], 0.09, 'bells', 0.08); break;
      default: seq(['C6'], 0.1, 'bells', 0.15);
    }
  }
  sfxChord(ns, inst) { const t = this.ctx.currentTime; ns.forEach((n) => this.note(freq(n), t, 0.8, inst, 0.15, this.sfxGain)); }

  // ---------- voices ----------
  loadVoices() {
    if (!('speechSynthesis' in window)) return;
    const load = () => {
      const all = speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang) || v.lang === 'en');
      const score = (v) => {
        let s = 0; const n = v.name;
        if (/natural|neural|premium|enhanced|online/i.test(n)) s += 50;
        if (/google/i.test(n)) s += 25;
        if (/samantha|ava|allison|susan|zoe|serena|karen|moira|tessa|fiona|aria|jenny|libby|sonia/i.test(n)) s += 20;
        if (/en-US/i.test(v.lang)) s += 6;
        if (/compact|eloquence|zarvox|whisper|bad news|bells|boing|bubbles|cellos|jester|organ|trinoids|albert|bahh|hysterical|grandpa|grandma|rocko|shelley|flo|reed|sandy|eddy/i.test(n)) s -= 100;
        if (v.localService) s += 2;
        return s;
      };
      this.voices = all.sort((a, b) => score(b) - score(a)).filter((v) => score(v) > -50);
      this.maleVoice = this.voices.find((v) => /daniel|alex|aaron|arthur|guy|ryan|tom|fred|male|david|mark|george|james/i.test(v.name));
    };
    load();
    speechSynthesis.onvoiceschanged = load;
  }

  pickVoice(profile) {
    if (!this.voices.length) return null;
    if (profile.male && this.maleVoice) return this.maleVoice;
    const idx = profile.voiceIdx || 0;
    const fem = this.voices.filter((v) => v !== this.maleVoice);
    return fem[Math.min(idx, fem.length - 1)] || this.voices[0];
  }

  // Speak a line. Returns a promise resolved when finished. Calls hooks for lip sync & karaoke.
  speak(text, profile = {}, hooks = {}) {
    return new Promise((resolve) => {
      const words = text.split(/\s+/).length;
      const clear = this.settings.voiceStyle !== 'cute';
      // Clear voices: each character keeps a small difference, but pitch stays near natural and speech a little slower,
      // because phone speech engines blur words at very high pitch.
      const pitch = clear ? Math.min(1.2, Math.max(0.92, 1 + ((profile.pitch ?? 1.1) - 1) * 0.28)) : (profile.pitch ?? 1.1);
      const rate = (clear ? Math.min(0.95, (profile.rate || 1) * 0.92) : (profile.rate || 1)) * this.settings.rate;
      const est = ((words * 0.42) / rate + 0.8) / (this.settings.muted || this.settings.voice === 0 ? SPEED : 1);
      let done = false;
      const finish = () => { if (done) return; done = true; clearTimeout(guard); clearInterval(keep); hooks.onEnd && hooks.onEnd(); resolve(); };
      const silent = this.settings.muted || this.settings.voice === 0 || !('speechSynthesis' in window);
      hooks.onStart && hooks.onStart();
      if (silent) { // timed fallback keeps subtitles & animation in sync
        let i = 0; const per = (est * 1000) / words;
        const iv = setInterval(() => { hooks.onWord && hooks.onWord(i++); if (i >= words) clearInterval(iv); }, per);
        var guard = setTimeout(() => { clearInterval(iv); finish(); }, est * 1000);
        var keep = 0; this.speaking = { cancel: () => { clearInterval(iv); finish(); } };
        return;
      }
      const u = new SpeechSynthesisUtterance(text.replace(/[~*]/g, ''));
      const v = this.pickVoice(profile); if (v) u.voice = v;
      u.lang = (v && v.lang) || 'en-US';
      u.pitch = pitch; u.rate = rate; u.volume = this.settings.voice;
      let wi = 0;
      u.onboundary = (e) => { if (e.name === 'word' || e.name == null) hooks.onWord && hooks.onWord(wi++); };
      u.onend = finish; u.onerror = finish;
      var guard = setTimeout(finish, est * 2600 + 4000);
      var keep = setInterval(() => { if (speechSynthesis.speaking && !speechSynthesis.paused) { speechSynthesis.pause(); speechSynthesis.resume(); } }, 9000);
      this.speaking = { cancel: () => { u.onend = null; speechSynthesis.cancel(); finish(); } };
      this.duck(true);
      speechSynthesis.speak(u);
    }).then(() => { this.duck(false); this.speaking = null; });
  }
  // One instrument note now (virtual instruments, rhythm games). n: 'C5' or Hz.
  tone(n, inst = 'piano', dur = 0.5, vel = 0.3) { if (!this.ctx) return; this.note(typeof n === 'number' ? n : freq(n), this.ctx.currentTime + 0.01, dur, inst, vel, this.sfxGain); }
  drumHit(kind = 'kick', vel = 0.5) { if (this.ctx) this.drum(kind, this.ctx.currentTime + 0.01, vel, this.sfxGain); }
  setMaster(v) { this.settings.master = v; this.applySettings(); }
  // Optional Arabic help: uses an Arabic device voice when one exists. Returns false if none.
  hasArabic() { try { return speechSynthesis.getVoices().some((v) => /^ar/i.test(v.lang)); } catch { return false; } }
  speakAr(text) {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window) || this.settings.muted || this.settings.voice === 0) return resolve(false);
      const v = speechSynthesis.getVoices().find((x) => /^ar/i.test(x.lang));
      if (!v) return resolve(false);
      this.stopSpeech();
      const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 0.9 * this.settings.rate; u.volume = this.settings.voice;
      const g = setTimeout(() => resolve(true), 15000);
      u.onend = u.onerror = () => { clearTimeout(g); resolve(true); };
      speechSynthesis.speak(u);
    });
  }
  stopSpeech() { if (this.speaking) this.speaking.cancel(); try { speechSynthesis.cancel(); } catch {} }
  suspend() { this.stopSpeech(); if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); }
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); }
}

export const audio = new Engine();
export { sleep };
