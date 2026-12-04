// Oberflächen für die verschiedenen Schlosstypen
import { codeMatches } from './logic.js';
import { clockFace } from '../content/art.js';
import { simulateBeam, mirrorCells } from '../content/beam.js';

const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
};
const symId = (s) => (typeof s === 'string' ? s : s.id);
const symView = (s) => (typeof s === 'string' ? `<span class="sym-text" style="--len:${Math.max(4, s.length * 3)}">${s}</span>` : `<span class="sym-svg" title="${s.label || s.id}">${s.svg}</span>`);

export function buildLock(L, ctx) {
  const wrap = el('div', `lock lock-${L.type} style-${L.style || 'brass'}`);
  if (L.note) wrap.appendChild(el('div', 'lock-note', L.note));
  const builders = { dial, clock, keypad, sequence, text, subset, beam, switches, connect };
  const b = builders[L.type];
  if (!b) throw new Error('Unbekannter Schlosstyp ' + L.type);
  b(L, ctx, wrap);
  return wrap;
}

function solved(ctx, wrap, delay = 450) {
  if (wrap.dataset.done) return;
  wrap.dataset.done = '1';
  wrap.classList.add('solved');
  setTimeout(() => ctx.onSolve(), delay);
}

// ---------------------------------------------------------------------------
function makeWheel(alphabet, onChange, { label = '', color = null } = {}) {
  let idx = 0;
  const w = el('div', 'wheel');
  if (label) {
    const lb = el('div', 'wheel-label', label);
    if (color) lb.style.background = color;
    w.appendChild(lb);
  }
  const up = el('button', 'wheel-btn up', '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>');
  const win = el('div', 'wheel-window');
  const strip = el('div', 'wheel-strip');
  win.appendChild(strip);
  const down = el('button', 'wheel-btn down', '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>');
  up.setAttribute('aria-label', 'hoch');
  down.setAttribute('aria-label', 'runter');
  const render = (anim) => {
    const n = alphabet.length;
    strip.innerHTML = '';
    for (const o of [-1, 0, 1]) {
      const s = alphabet[(idx + o + n) % n];
      const cell = el('div', 'wheel-cell' + (o === 0 ? ' cur' : ''), symView(s));
      strip.appendChild(cell);
    }
    if (anim) {
      strip.classList.remove('anim-up', 'anim-down');
      void strip.offsetWidth;
      strip.classList.add(anim);
    }
  };
  const step = (d) => {
    idx = (idx + d + alphabet.length) % alphabet.length;
    render(d > 0 ? 'anim-up' : 'anim-down');
    onChange();
  };
  up.onclick = () => step(-1);
  down.onclick = () => step(1);
  win.addEventListener('wheel', (e) => {
    e.preventDefault();
    step(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });
  let sy = null;
  win.addEventListener('pointerdown', (e) => (sy = e.clientY));
  win.addEventListener('pointerup', (e) => {
    if (sy === null) return;
    const dy = e.clientY - sy;
    sy = null;
    if (Math.abs(dy) > 12) step(dy < 0 ? 1 : -1);
    else step(1);
  });
  w.append(up, win, down);
  render();
  return { el: w, get: () => symId(alphabet[idx]), set: (i) => ((idx = i), render()) };
}

function dial(L, ctx, wrap) {
  const body = el('div', 'dial-body');
  const wheels = [];
  const check = () => {
    ctx.audio.play('tick');
    if (codeMatches(L, wheels.map((w) => w.get()))) solved(ctx, wrap);
  };
  for (let i = 0; i < L.wheels; i++) {
    const alpha = L.alphabets ? L.alphabets[i] : L.alphabet;
    const w = makeWheel(alpha, check, { label: L.wheelLabels ? L.wheelLabels[i] : '', color: L.wheelColors ? L.wheelColors[i] : null });
    wheels.push(w);
    body.appendChild(w.el);
    if (L.sep && L.sep[i + 1]) body.appendChild(el('div', 'dial-sep', L.sep[i + 1]));
  }
  wrap.appendChild(body);
  wrap.appendChild(el('div', 'lock-hint', 'Klicke auf die Pfeile oder scrolle über den Rädern. Das Schloss öffnet sich von selbst, sobald alles stimmt.'));
  wrap._test = { wheels };
}

function clock(L, ctx, wrap) {
  const face = el('div', 'clock-face');
  const body = el('div', 'dial-body');
  const wheels = [];
  const render = () => {
    const h = parseInt(wheels[0]?.get() || '12', 10);
    const m = parseInt(wheels[1]?.get() || '0', 10);
    face.innerHTML = clockFace(h, m, { size: 300, face: '#1a2a55', ring: '#c9a23a', roman: true }).replace(/fill="#1d1d1d"/g, 'fill="#e8d8a8"').replace(/stroke="#222"/g, 'stroke="#e8d8a8"').replace(/fill="#111"/g, 'fill="#f0c850"');
  };
  const check = () => {
    ctx.audio.play('tick');
    render();
    if (codeMatches(L, wheels.map((w) => w.get()))) solved(ctx, wrap, 700);
  };
  L.alphabets.forEach((a, i) => {
    const w = makeWheel(a, check, { label: i ? 'Minute' : 'Stunde' });
    wheels.push(w);
    body.appendChild(w.el);
    if (i === 0) body.appendChild(el('div', 'dial-sep', ':'));
  });
  wheels[0].set(11); // 12 Uhr
  render();
  wrap.append(face, body);
  wrap._test = { wheels };
}

function keypad(L, ctx, wrap) {
  let cur = '';
  const disp = el('div', 'kp-display', '');
  const pad = el('div', 'kp-pad');
  const show = (txt, cls = '') => {
    disp.textContent = txt;
    disp.className = 'kp-display ' + cls;
  };
  const press = (k) => {
    if (wrap.dataset.done || disp.classList.contains('err')) return;
    if (busy) return;
    ctx.audio.play('click');
    if (k === 'C') cur = '';
    else if (k === 'OK') {
      if (cur.length) {
        busy = true;
        setTimeout(evaluate, 50);
      }
      return;
    } else if (cur.length < L.length) cur += k;
    show(cur.padEnd(L.length, '_').split('').join(' '));
    if (cur.length === L.length) {
      busy = true;
      setTimeout(evaluate, 250);
    }
  };
  let busy = false;
  const evaluate = () => {
    busy = false;
    if (codeMatches(L, cur)) {
      show('OK', 'ok');
      solved(ctx, wrap, 600);
    } else {
      ctx.audio.play('wrong');
      show('FEHLER', 'err');
      wrap.classList.add('shake');
      setTimeout(() => {
        wrap.classList.remove('shake');
        cur = '';
        show('_ '.repeat(L.length).trim());
      }, 900);
    }
  };
  for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK']) {
    const b = el('button', 'kp-key' + (k === 'C' ? ' kp-c' : k === 'OK' ? ' kp-ok' : ''), k);
    b.onclick = () => press(k);
    b.dataset.key = k;
    pad.appendChild(b);
  }
  show('_ '.repeat(L.length).trim());
  wrap.append(disp, pad);
  wrap._keydown = (e) => {
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace' || e.key === 'Delete') press('C');
    else if (e.key === 'Enter') press('OK');
  };
}

function sequence(L, ctx, wrap) {
  let seq = [];
  if (L.mode === 'piano') {
    const strip = el('div', 'piano-strip');
    const kb = el('div', 'piano');
    const octaveOf = [];
    let o = 0;
    L.buttons.forEach((b, i) => {
      if (i > 0 && b.id === 'C') o++;
      octaveOf.push(o);
    });
    L.buttons.forEach((b, i) => {
      const k = el('button', 'piano-key', `<span>${b.label}</span>`);
      k.dataset.key = b.id;
      k.onclick = () => {
        ctx.audio.note(b.id, octaveOf[i]);
        k.classList.add('down');
        setTimeout(() => k.classList.remove('down'), 160);
        seq.push(b.id);
        if (seq.length > L.length) seq = seq.slice(-L.length);
        strip.innerHTML = seq.map((s) => `<span class="pn">${s}</span>`).join('');
        if (seq.length === L.length && codeMatches(L, seq)) solved(ctx, wrap, 900);
      };
      kb.appendChild(k);
    });
    // schwarze Tasten (nur Dekoration)
    const blacks = el('div', 'piano-blacks');
    L.buttons.forEach((b, i) => {
      if (['C', 'D', 'F', 'G', 'A'].includes(b.id) && i < L.buttons.length - 1) {
        const bk = el('div', 'piano-black');
        bk.style.left = `calc(${((i + 1) / L.buttons.length) * 100}% - 1.6%)`;
        blacks.appendChild(bk);
      }
    });
    kb.appendChild(blacks);
    wrap.append(strip, kb, el('div', 'lock-hint', 'Spiele die richtige Melodie.'));
    return;
  }
  // SVG-Beschriftungen automatisch erkennen (auch ohne svg: true)
  for (const b of L.buttons || []) if (typeof b.label === 'string' && b.label.trim().startsWith('<svg')) b.svg = true;
  const slots = el('div', 'seq-slots');
  const renderSlots = (cls = '') => {
    slots.className = 'seq-slots ' + cls;
    slots.innerHTML = '';
    for (let i = 0; i < L.length; i++) {
      const b = L.buttons.find((x) => x.id === seq[i]);
      const s = el('div', 'seq-slot');
      if (b && b.svg) s.innerHTML = b.label;
      else if (b) s.style.background = b.color;
      slots.appendChild(s);
    }
  };
  const pad = el('div', 'seq-pad');
  L.buttons.forEach((b) => {
    const k = el('button', 'seq-btn' + (b.svg ? ' seq-svg' : ''), `<span>${b.label}</span>`);
    k.style.setProperty('--c', b.color || '#3a3a3a');
    k.dataset.key = b.id;
    k.onclick = () => {
      if (wrap.dataset.done || slots.classList.contains('err')) return;
      ctx.audio.play('beep');
      seq.push(b.id);
      renderSlots();
      if (seq.length === L.length) {
        if (codeMatches(L, seq)) {
          renderSlots('ok');
          solved(ctx, wrap, 700);
        } else {
          ctx.audio.play('wrong');
          renderSlots('err');
          setTimeout(() => {
            seq = [];
            renderSlots();
          }, 900);
        }
      }
    };
    pad.appendChild(k);
  });
  renderSlots();
  wrap.append(slots, pad);
}

function text(L, ctx, wrap) {
  const form = el('form', 'term-form');
  const inp = el('input', 'term-input');
  inp.maxLength = L.length + 4;
  inp.autocomplete = 'off';
  inp.spellcheck = false;
  inp.placeholder = '_'.repeat(L.length);
  const msg = el('div', 'term-msg', '&gt; Passwort eingeben und Enter drücken');
  const btn = el('button', 'term-btn', 'Anmelden');
  btn.type = 'submit';
  form.append(el('div', 'term-label', 'Passwort:'), inp, btn);
  form.onsubmit = (e) => {
    e.preventDefault();
    const v = inp.value.trim().toUpperCase();
    if (codeMatches(L, v)) {
      msg.textContent = '> ZUGRIFF GEWÄHRT';
      msg.classList.add('ok');
      solved(ctx, wrap, 700);
    } else {
      ctx.audio.play('wrong');
      msg.textContent = '> FALSCHES PASSWORT';
      msg.classList.add('err');
      wrap.classList.add('shake');
      setTimeout(() => {
        wrap.classList.remove('shake');
        msg.classList.remove('err');
      }, 600);
      inp.select();
    }
  };
  wrap.append(form, msg);
  setTimeout(() => inp.focus(), 50);
}

function subset(L, ctx, wrap) {
  const chosen = new Set();
  const available = L.weights.filter((w) => ctx.inv.includes(w.item));
  const scale = el('div', 'scale-view');
  const list = el('div', 'scale-weights');
  const render = () => {
    const sum = [...chosen].reduce((s, it) => s + L.weights.find((w) => w.item === it).value, 0);
    const diff = L.target - sum;
    const ang = Math.max(-14, Math.min(14, diff * 2.2));
    const balanced = diff === 0;
    const wts = [...chosen].map((it, i) => `<g transform="translate(${445 + i * 34 - chosen.size * 17} 0)"><path d="M-14 0 L-11 -34 H11 L14 0 Z" fill="#8a8f96" stroke="#333" stroke-width="2"/><text x="0" y="-10" font-size="15" font-weight="700" text-anchor="middle" fill="#111" font-family="Georgia">${L.weights.find((w) => w.item === it).value}</text></g>`).join('');
    scale.innerHTML = `<svg viewBox="0 0 600 360" width="100%"><rect width="600" height="360" fill="none"/>
      <rect x="270" y="300" width="60" height="40" fill="#8a6a42"/><rect x="292" y="70" width="16" height="235" fill="#e8b830"/>
      <g transform="rotate(${-ang} 300 70)" style="transition:transform .6s cubic-bezier(.3,1.6,.5,1)">
        <rect x="140" y="62" width="320" height="14" rx="6" fill="#e8b830"/>
        <g transform="translate(155 70) rotate(${ang})" style="transition:transform .6s">
          <line x1="0" y1="0" x2="-40" y2="150" stroke="#c9a23a" stroke-width="2"/><line x1="0" y1="0" x2="40" y2="150" stroke="#c9a23a" stroke-width="2"/>
          <path d="M-60 150 Q0 185 60 150 Z" fill="#e8b830"/>
          <path d="M-22 150 L-18 108 H18 L22 150 Z" fill="#b5663a"/><path d="M0 104 L-12 92 Q-16 84 -9 82 Q-3 81 0 87 Q3 81 9 82 Q16 84 12 92 Z" fill="#b3201a"/>
        </g>
        <g transform="translate(445 70) rotate(${ang}) translate(-445 0)" style="transition:transform .6s">
          <line x1="445" y1="0" x2="405" y2="150" stroke="#c9a23a" stroke-width="2"/><line x1="445" y1="0" x2="485" y2="150" stroke="#c9a23a" stroke-width="2"/>
          <path d="M385 150 Q445 185 505 150 Z" fill="#e8b830"/>
          <g transform="translate(0 150)">${wts}</g>
        </g>
      </g>
      <circle cx="300" cy="70" r="10" fill="#c9a23a"/>
      ${balanced ? '<text x="300" y="30" font-size="24" text-anchor="middle" fill="#7dff9a" font-family="Georgia">Gleichgewicht!</text>' : ''}
    </svg>`;
    if (balanced && chosen.size && codeMatches(L, [...chosen])) solved(ctx, wrap, 1100);
  };
  if (!available.length) list.appendChild(el('div', 'lock-hint', 'Du hast noch keine Gewichte. Suche sie im Raum!'));
  for (const w of available) {
    const b = el('button', 'weight-btn', `<span class="wv">${w.value}</span><small>${L.unit || 'Deben'}</small>`);
    b.onclick = () => {
      if (wrap.dataset.done) return;
      ctx.audio.play('tick');
      if (chosen.has(w.item)) chosen.delete(w.item);
      else chosen.add(w.item);
      b.classList.toggle('on', chosen.has(w.item));
      render();
    };
    b.dataset.key = w.item;
    list.appendChild(b);
  }
  const missing = L.weights.length - available.length;
  render();
  wrap.append(scale, list, el('div', 'lock-hint', `Klicke Gewichte an, um sie auf die rechte Schale zu legen oder wieder herunterzunehmen.${missing > 0 ? ' (Vielleicht gibt es im Raum noch weitere Gewichte …)' : ''}`));
}

function beam(L, ctx, wrap) {
  const lv = L.level;
  const orient = [...lv.start];
  const cells = mirrorCells(lv);
  const S = 80;
  const box = el('div', 'beam-view');
  const render = () => {
    const res = simulateBeam(lv, orient);
    let g = `<rect x="0" y="0" width="${(lv.cols + 2) * S}" height="${(lv.rows + 2) * S}" fill="#2a1d10"/>`;
    g += `<rect x="${S}" y="${S}" width="${lv.cols * S}" height="${lv.rows * S}" fill="#c9a878" stroke="#5a3a1a" stroke-width="4"/>`;
    for (let y = 0; y < lv.rows; y++) for (let x = 0; x < lv.cols; x++) {
      const cx = S + x * S;
      const cy = S + y * S;
      g += `<rect x="${cx}" y="${cy}" width="${S}" height="${S}" fill="none" stroke="#a8865a" stroke-width="1"/>`;
      const c = lv.grid[y][x];
      if (c === 'X') g += `<circle cx="${cx + S / 2}" cy="${cy + S / 2}" r="${S * 0.36}" fill="#8a6a42" stroke="#4a3018" stroke-width="4"/><circle cx="${cx + S / 2}" cy="${cy + S / 2}" r="${S * 0.22}" fill="#9a7a50"/>`;
      if (c === 'T') g += `<circle cx="${cx + S / 2}" cy="${cy + S / 2}" r="${S * 0.38}" fill="${res.hit ? '#ffd84a' : '#a87a20'}" stroke="#6a4a10" stroke-width="4"/>${Array.from({ length: 12 }, (_, i) => `<line x1="${cx + S / 2}" y1="${cy + S / 2}" x2="${cx + S / 2 + Math.cos(i * 0.52) * S * 0.46}" y2="${cy + S / 2 + Math.sin(i * 0.52) * S * 0.46}" stroke="#6a4a10" stroke-width="2"/>`).join('')}`;
    }
    // Strahl
    const pts = res.path.map(([x, y]) => `${S + x * S + S / 2},${S + y * S + S / 2}`);
    g += `<polyline points="${pts.join(' ')}" fill="none" stroke="#fff6c0" stroke-width="10" opacity="0.35" stroke-linejoin="round"/><polyline points="${pts.join(' ')}" fill="none" stroke="#fffbe6" stroke-width="4" stroke-linejoin="round"/>`;
    // Lichtquelle
    g += `<path d="M${S + lv.src.x * S + S * 0.2} 6 L${S + lv.src.x * S + S * 0.8} 6 L${S + lv.src.x * S + S * 0.6} ${S - 6} L${S + lv.src.x * S + S * 0.4} ${S - 6} Z" fill="#fff2a0"/>`;
    // Spiegel
    cells.forEach(([x, y], i) => {
      const cx = S + x * S + S / 2;
      const cy = S + y * S + S / 2;
      const a = orient[i] === '/' ? -45 : 45;
      g += `<g class="mirror" data-i="${i}" transform="translate(${cx} ${cy})" style="cursor:pointer"><circle r="${S * 0.44}" fill="#000" opacity="0.08"/><g transform="rotate(${a})"><rect x="${-S * 0.42}" y="-6" width="${S * 0.84}" height="12" rx="4" fill="#e8eef2" stroke="#b08a30" stroke-width="4"/></g></g>`;
    });
    box.innerHTML = `<svg viewBox="0 0 ${(lv.cols + 2) * S} ${(lv.rows + 2) * S}" width="100%">${g}</svg>`;
    box.querySelectorAll('.mirror').forEach((m) => {
      m.addEventListener('click', () => {
        if (wrap.dataset.done) return;
        const i = +m.dataset.i;
        orient[i] = orient[i] === '/' ? '\\' : '/';
        ctx.audio.play('tick');
        render();
      });
    });
    if (res.hit) solved(ctx, wrap, 1200);
  };
  render();
  wrap.append(box, el('div', 'lock-hint', 'Klicke auf einen Spiegel, um ihn zu drehen. Lenke das Sonnenlicht auf die goldene Scheibe.'));
  wrap._test = { orient, render, cells };
}

// ---------------------------------------------------------------------------
// Schalterfeld: richtige Felder/Hebel/Platten aktivieren
function switches(L, ctx, wrap) {
  const n = L.rows * L.cols;
  const state = Array(n).fill(0);
  const grid = el('div', 'sw-grid sw-' + (L.look || 'tile'));
  grid.style.gridTemplateColumns = `repeat(${L.cols}, 1fr)`;
  const btns = [];
  for (let i = 0; i < n; i++) {
    const cell = L.cells ? L.cells[i] : null;
    const b = el('button', 'sw-cell', cell ? symView(cell) : '');
    b.dataset.i = i;
    b.onclick = () => {
      if (wrap.dataset.done) return;
      state[i] = state[i] ? 0 : 1;
      b.classList.toggle('on', !!state[i]);
      ctx.audio.play(L.look === 'lever' ? 'mech' : 'tick');
      if (state.join('') === L.code) solved(ctx, wrap, 800);
    };
    btns.push(b);
    grid.appendChild(b);
  }
  wrap.append(grid, el('div', 'lock-hint', L.hint || 'Aktiviere die richtigen Felder. Ein zweiter Klick setzt ein Feld zurück.'));
  wrap._test = { state };
}

// Steckbrett: links mit rechts verbinden
const cnView = (it) => (it.svg ? `<span class="sym-svg">${it.svg}</span>` : '') + (it.label ? `<span>${it.label}</span>` : '');
function connect(L, ctx, wrap) {
  const links = Array(L.left.length).fill(null);
  let pick = null;
  const box = el('div', 'cn-board');
  const svgNS = 'http://www.w3.org/2000/svg';
  const lines = document.createElementNS(svgNS, 'svg');
  lines.setAttribute('class', 'cn-lines');
  const colL = el('div', 'cn-col');
  const colR = el('div', 'cn-col');
  const palette = ['#e0504a', '#4aa0e0', '#e8c03a', '#5ac06a', '#b06ae0', '#e8883a', '#3ad0c0', '#e06ab0'];
  const lb = L.left.map((it, i) => {
    const b = el('button', 'cn-item cn-left', cnView(it));
    b.dataset.id = it.id;
    b.onclick = () => {
      if (wrap.dataset.done) return;
      pick = i;
      ctx.audio.play('click');
      render();
    };
    colL.appendChild(b);
    return b;
  });
  const rb = L.right.map((it) => {
    const b = el('button', 'cn-item cn-right', cnView(it));
    b.dataset.id = it.id;
    b.onclick = () => {
      if (wrap.dataset.done || pick === null) return;
      for (let k = 0; k < links.length; k++) if (links[k] === it.id && !L.multi) links[k] = null;
      links[pick] = it.id;
      pick = null;
      ctx.audio.play('tick');
      render();
      if (links.every(Boolean) && codeMatches(L, links)) solved(ctx, wrap, 900);
    };
    colR.appendChild(b);
    return b;
  });
  const render = () => {
    lb.forEach((b, i) => {
      b.classList.toggle('sel', pick === i);
      b.style.borderColor = links[i] ? palette[i % palette.length] : '';
    });
    rb.forEach((b) => {
      const k = links.indexOf(b.dataset.id);
      b.style.borderColor = k >= 0 ? palette[k % palette.length] : '';
    });
    requestAnimationFrame(() => {
      const r0 = box.getBoundingClientRect();
      lines.setAttribute('viewBox', `0 0 ${r0.width} ${r0.height}`);
      lines.innerHTML = links.map((id, i) => {
        if (!id) return '';
        const a = lb[i].getBoundingClientRect();
        const b = rb.find((x) => x.dataset.id === id).getBoundingClientRect();
        const x1 = a.right - r0.left, y1 = a.top + a.height / 2 - r0.top, x2 = b.left - r0.left, y2 = b.top + b.height / 2 - r0.top;
        const mx = (x1 + x2) / 2;
        return `<path d="M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}" stroke="${palette[i % palette.length]}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      }).join('');
    });
  };
  box.append(colL, lines, colR);
  wrap.append(box, el('div', 'lock-hint', L.hint || 'Wähle links ein Element und dann rechts sein Gegenstück.'));
  render();
  wrap._test = { links };
}
