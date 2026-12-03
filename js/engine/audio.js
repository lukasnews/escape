// Synthetische Klänge mit der Web-Audio-API (keine Audiodateien nötig)
import { MORSE_WORD } from '../content/chapter2.js';

const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
const NOTE_FREQ = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392.0, A: 440.0, H: 493.88 };

export class Audio {
  constructor() {
    this.ctx = null;
    this.enabled = localStorage.getItem('escape.sound') !== 'off';
    this.ambient = null;
  }

  ensure() {
    if (!this.ctx) {
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.6;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  setEnabled(on) {
    this.enabled = on;
    localStorage.setItem('escape.sound', on ? 'on' : 'off');
    if (!on) this.stopAmbient();
  }

  noise(dur) {
    const c = this.ctx;
    const b = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource();
    s.buffer = b;
    return s;
  }

  tone(freq, start, dur, { type = 'sine', vol = 0.3, attack = 0.005, decay = null, dest = null, slide = null } = {}) {
    const c = this.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, start + dur);
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(vol, start + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, start + (decay || dur));
    o.connect(g);
    g.connect(dest || this.master);
    o.start(start);
    o.stop(start + (decay || dur) + 0.05);
  }

  noiseBurst(start, dur, { freq = 1000, q = 1, vol = 0.3, type = 'bandpass', sweep = null } = {}) {
    const c = this.ctx;
    const n = this.noise(dur);
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, start);
    if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, start + dur);
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    n.connect(f);
    f.connect(g);
    g.connect(this.master);
    n.start(start);
    n.stop(start + dur);
  }

  play(name) {
    if (!this.enabled || !this.ensure()) return;
    const t = this.ctx.currentTime + 0.01;
    switch (name) {
      case 'click':
        this.tone(1800, t, 0.03, { type: 'square', vol: 0.05 });
        break;
      case 'tick':
        this.noiseBurst(t, 0.03, { freq: 3000, q: 4, vol: 0.25 });
        break;
      case 'pickup':
        this.tone(660, t, 0.1, { type: 'triangle', vol: 0.2 });
        this.tone(990, t + 0.08, 0.18, { type: 'triangle', vol: 0.2 });
        break;
      case 'wrong':
        this.tone(160, t, 0.25, { type: 'sawtooth', vol: 0.12 });
        this.tone(120, t + 0.12, 0.3, { type: 'sawtooth', vol: 0.12 });
        break;
      case 'unlock':
        this.noiseBurst(t, 0.05, { freq: 2500, q: 3, vol: 0.4 });
        this.noiseBurst(t + 0.12, 0.08, { freq: 1500, q: 3, vol: 0.5 });
        this.tone(880, t + 0.2, 0.3, { type: 'triangle', vol: 0.15 });
        this.tone(1320, t + 0.3, 0.4, { type: 'triangle', vol: 0.12 });
        break;
      case 'door':
        this.noiseBurst(t, 1.2, { freq: 300, q: 6, vol: 0.4, sweep: 120 });
        this.noiseBurst(t + 0.1, 0.06, { freq: 1800, q: 2, vol: 0.5 });
        break;
      case 'hiss':
        this.noiseBurst(t, 0.9, { freq: 4000, q: 0.7, vol: 0.25, type: 'highpass', sweep: 1500 });
        break;
      case 'mech':
        for (let i = 0; i < 8; i++) this.noiseBurst(t + i * 0.07, 0.04, { freq: 2200 - i * 100, q: 5, vol: 0.35 });
        break;
      case 'chime':
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, t + i * 0.25, 2.2, { vol: 0.18, decay: 2.2 }));
        break;
      case 'match':
        this.noiseBurst(t, 0.25, { freq: 3000, q: 0.8, vol: 0.4, sweep: 800 });
        break;
      case 'power':
        this.tone(55, t, 1.5, { type: 'sawtooth', vol: 0.1, slide: 110, attack: 0.3, decay: 1.5 });
        this.tone(110, t + 0.2, 1.3, { type: 'square', vol: 0.04, slide: 220, attack: 0.3, decay: 1.3 });
        break;
      case 'beep':
        this.tone(1200, t, 0.08, { type: 'square', vol: 0.08 });
        this.tone(1600, t + 0.1, 0.1, { type: 'square', vol: 0.08 });
        break;
      case 'stone':
        this.noiseBurst(t, 1.6, { freq: 120, q: 1.2, vol: 0.7, type: 'lowpass', sweep: 60 });
        break;
      case 'fire':
        for (let i = 0; i < 14; i++) this.noiseBurst(t + Math.random() * 0.8, 0.03, { freq: 2000 + Math.random() * 2000, q: 2, vol: 0.3 });
        this.noiseBurst(t, 0.9, { freq: 600, q: 0.5, vol: 0.2, type: 'lowpass' });
        break;
      case 'crackle':
        for (let i = 0; i < 20; i++) this.noiseBurst(t + Math.random() * 1.5, 0.02, { freq: 3000 + Math.random() * 3000, q: 3, vol: 0.2 });
        [392, 330, 262].forEach((f, i) => this.tone(f, t + 0.3 + i * 0.4, 0.5, { type: 'triangle', vol: 0.06 }));
        break;
      case 'success':
        [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, t + i * 0.12, 0.6, { type: 'triangle', vol: 0.15 }));
        break;
      case 'morse':
        this.morse(MORSE_WORD, t);
        break;
      default:
        break;
    }
  }

  note(name, octave = 0) {
    if (!this.enabled || !this.ensure()) return;
    const t = this.ctx.currentTime + 0.005;
    const f = NOTE_FREQ[name] * Math.pow(2, octave);
    // einfacher Klavierklang: Grundton + Obertöne mit schnellem Abklingen
    this.tone(f, t, 1.8, { type: 'triangle', vol: 0.22, attack: 0.004, decay: 1.8 });
    this.tone(f * 2, t, 0.9, { type: 'sine', vol: 0.08, attack: 0.003, decay: 0.9 });
    this.tone(f * 3, t, 0.4, { type: 'sine', vol: 0.03, attack: 0.003, decay: 0.4 });
  }

  morse(word, t) {
    const unit = 0.09;
    let x = t;
    for (const ch of word) {
      for (const s of MORSE[ch]) {
        const d = s === '.' ? unit : unit * 3;
        this.tone(700, x, d, { type: 'sine', vol: 0.15, attack: 0.005, decay: d });
        x += d + unit;
      }
      x += unit * 2;
    }
  }

  startAmbient(theme) {
    this.stopAmbient();
    if (!this.enabled || !this.ensure()) return;
    const c = this.ctx;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(theme === 'station' ? 0.05 : 0.06, c.currentTime + 2);
    g.connect(this.master);
    const nodes = [];
    if (theme === 'station') {
      // Brummen + Wind
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = 50;
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 180;
      o.connect(f);
      f.connect(g);
      o.start();
      nodes.push(o);
    }
    // Wind/Rauschen
    const n = this.noise(4);
    n.loop = true;
    const f2 = c.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.value = theme === 'tomb' ? 250 : theme === 'station' ? 600 : 400;
    f2.Q.value = 0.6;
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.07;
    const lg = c.createGain();
    lg.gain.value = 150;
    lfo.connect(lg);
    lg.connect(f2.frequency);
    lfo.start();
    n.connect(f2);
    const ng = c.createGain();
    ng.gain.value = theme === 'villa' ? 0.4 : 0.8;
    f2.connect(ng);
    ng.connect(g);
    n.start();
    nodes.push(n, lfo);
    let timer = null;
    if (theme === 'villa') {
      // Uhrenticken
      const tick = () => {
        if (!this.ambient) return;
        this.noiseBurst(c.currentTime + 0.01, 0.025, { freq: 3500, q: 6, vol: 0.06 });
      };
      timer = setInterval(tick, 1000);
    }
    this.ambient = { g, nodes, timer };
  }

  stopAmbient() {
    if (!this.ambient) return;
    const { g, nodes, timer } = this.ambient;
    this.ambient = null;
    clearInterval(timer);
    try {
      g.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.5);
      setTimeout(() => nodes.forEach((n) => n.stop()), 600);
    } catch {
      /* egal */
    }
  }
}
