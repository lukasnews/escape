// Spielsteuerung: Menüs, Raumsitzung, Inventar, Ansichten, Schlösser, Tipps
import { CHAPTERS } from './content/index.js';
import { icons } from './content/art.js';
import { newState, check, isVisible, findRule, findCombo, applyEffects, solveLock, currentHint, viewKnowledge } from './engine/logic.js';
import { Scene3D } from './engine/scene.js';
import { Audio } from './engine/audio.js';
import { buildLock } from './engine/locks.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const TEST = params.has('test');

// ---------------------------------------------------------------------------
// Symbole für die Oberfläche
const UI = {
  menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  hint: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>',
  soundOn: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  fsOn: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  fsOff: '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  soundOff: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  left: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  right: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

const CH_ART = {
  villa: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="va" cx="50%" cy="40%"><stop offset="0" stop-color="#7a4a24"/><stop offset="1" stop-color="#1a0c06"/></radialGradient></defs><rect width="400" height="170" fill="url(#va)"/>
    <g transform="translate(200 88)"><circle r="62" fill="#f3ead2" stroke="#c9a23a" stroke-width="8"/>${Array.from({ length: 12 }, (_, i) => `<rect x="-2" y="-56" width="4" height="${i % 3 ? 7 : 12}" fill="#3a2a10" transform="rotate(${i * 30})"/>`).join('')}<path d="M0 0 L0 -40" stroke="#222" stroke-width="5" stroke-linecap="round" transform="rotate(300)"/><path d="M0 0 L0 -52" stroke="#222" stroke-width="3" stroke-linecap="round" transform="rotate(240)"/><circle r="5" fill="#c9a23a"/></g>
    ${[[70, 60, 26], [330, 110, 34], [110, 135, 20], [300, 40, 18]].map(([x, y, r]) => `<g transform="translate(${x} ${y})" opacity="0.5">${Array.from({ length: 10 }, (_, i) => `<rect x="-3" y="${-r - 5}" width="6" height="8" fill="#c9a23a" transform="rotate(${i * 36})"/>`).join('')}<circle r="${r}" fill="none" stroke="#c9a23a" stroke-width="5"/></g>`).join('')}</svg>`,
  station: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020814"/><stop offset="1" stop-color="#0c2a3a"/></linearGradient><linearGradient id="sb" x1="0" x2="1"><stop offset="0" stop-color="#3dffb0" stop-opacity="0"/><stop offset=".5" stop-color="#3dffb0" stop-opacity=".7"/><stop offset="1" stop-color="#8a5aff" stop-opacity="0"/></linearGradient></defs><rect width="400" height="170" fill="url(#sa)"/>
    ${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 110}" r="${i % 5 ? 0.8 : 1.4}" fill="#fff" opacity="0.8"/>`).join('')}
    <path d="M-20 70 Q100 20 200 60 T420 40" stroke="url(#sb)" stroke-width="26" fill="none" opacity="0.8"/><path d="M-20 90 Q120 50 220 80 T420 60" stroke="url(#sb)" stroke-width="12" fill="none" opacity="0.5"/>
    <path d="M0 150 L80 128 L160 140 L260 122 L400 145 V170 H0 Z" fill="#e8f2f8"/><g fill="#5a6a78"><rect x="150" y="105" width="90" height="32"/><rect x="170" y="92" width="40" height="14"/><rect x="232" y="70" width="4" height="36"/></g><g fill="#ffd86a"><rect x="160" y="114" width="10" height="7"/><rect x="180" y="114" width="10" height="7"/><rect x="200" y="114" width="10" height="7"/></g><circle cx="234" cy="70" r="3" fill="#f44"/></svg>`,
  tomb: `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="ta" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a040"/><stop offset="1" stop-color="#5a2a08"/></linearGradient></defs><rect width="400" height="170" fill="url(#ta)"/>
    <circle cx="300" cy="60" r="30" fill="#fff2b0" opacity="0.9"/><path d="M60 140 L160 40 L260 140 Z" fill="#c8964a"/><path d="M160 40 L260 140 H200 Z" fill="#8a5a24"/><path d="M230 140 L290 80 L350 140 Z" fill="#b8843e"/><path d="M290 80 L350 140 H320 Z" fill="#7a4a1a"/>
    <path d="M0 140 Q100 130 200 142 T400 136 V170 H0 Z" fill="#d8a85a"/><g transform="translate(150 112)" fill="#2a1406"><rect width="20" height="28"/></g></svg>`,
};

// ---------------------------------------------------------------------------
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem('escape.' + k);
      return v === null ? d : JSON.parse(v);
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('escape.' + k, JSON.stringify(v));
    } catch {
      /* privat-Modus */
    }
  },
};
const progress = store.get('progress', {});
const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function itemIcon(name) {
  const m = /^gewicht(\d+)$/.exec(name);
  if (m) return icons.gewicht(+m[1]);
  return icons[name] || icons.zettel;
}

function findRoom(id) {
  for (const ch of CHAPTERS) {
    const i = ch.rooms.findIndex((r) => r.id === id);
    if (i >= 0) return { ch, room: ch.rooms[i], index: i };
  }
  return null;
}

// ---------------------------------------------------------------------------
const audio = new Audio();
const quality = params.get('q') || store.get('quality', 'high');
let scene = null;
try {
  scene = new Scene3D($('#view'), { quality });
  scene.noSway = TEST;
} catch (e) {
  console.error(e);
}

// Raumsitzung
let S = null; // { ch, room, index, st, sel, hints, start, elapsed, done, revealed }

// ---------------------------------------------------------------------------
// HUD
$('#btn-menu').innerHTML = UI.menu;
$('#btn-hint').innerHTML = UI.hint;
$('#btn-hotspots').innerHTML = UI.eye;
$('#modal-close').innerHTML = UI.close;
$('#turn-left').innerHTML = UI.left;
$('#turn-right').innerHTML = UI.right;
const updateSoundBtn = () => ($('#btn-sound').innerHTML = audio.enabled ? UI.soundOn : UI.soundOff);
updateSoundBtn();

let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.innerHTML = esc(msg).replace(/\n/g, '<br>');
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), Math.max(3200, msg.length * 70));
}

function renderCompass() {
  const c = $('#compass');
  c.innerHTML = [0, 1, 2, 3].map((i) => `<i class="${scene && scene.wall === i ? 'on' : ''}"></i>`).join('');
}

function renderInventory(newItem = null) {
  const slots = $('#inv-slots');
  slots.innerHTML = '';
  if (!S.st.inv.length) slots.innerHTML = '<span class="inv-empty">Inventar leer</span>';
  for (const id of S.st.inv) {
    const it = S.room.items[id];
    const b = document.createElement('button');
    b.className = 'slot' + (S.sel === id ? ' sel' : '') + (newItem === id ? ' new' : '');
    b.dataset.item = id;
    b.title = it.name;
    b.innerHTML = itemIcon(it.icon || id);
    b.onclick = () => slotClick(id);
    slots.appendChild(b);
  }
  const info = $('#inv-info');
  if (S.sel && S.st.inv.includes(S.sel)) {
    const it = S.room.items[S.sel];
    info.innerHTML = `<b>${esc(it.name)}</b><span>${esc(it.desc || '')}</span>`;
    if (it.view) {
      const v = document.createElement('button');
      v.className = 'small-btn';
      v.id = 'btn-inspect';
      v.textContent = 'Ansehen';
      v.onclick = () => {
        S.sel = null;
        run([['view', it.view]]);
      };
      info.appendChild(v);
    }
  } else {
    info.innerHTML = '';
  }
  $('#view').classList.toggle('using', !!S.sel);
}

function slotClick(id) {
  audio.play('click');
  if (S.sel && S.sel !== id) {
    const c = findCombo(S.room, S.st, S.sel, id);
    if (c) {
      S.sel = null;
      run(c.do);
      return;
    }
    toast('Diese beiden Dinge lassen sich nicht kombinieren.');
    S.sel = id;
  } else {
    S.sel = S.sel === id ? null : id;
  }
  renderInventory();
}

// ---------------------------------------------------------------------------
// Effekte ausführen
const modalQueue = [];

function run(effects) {
  const says = [];
  let exited = false;
  const hooks = {
    give: (a) => {
      audio.play('pickup');
      S.lastGiven = a;
    },
    take: (a) => {
      if (S.sel === a) S.sel = null;
    },
    say: (m) => says.push(m),
    view: (v) => modalQueue.push(['view', v]),
    lock: (l) => modalQueue.push(['lock', l]),
    sound: (s) => audio.play(s),
    exit: () => (exited = true),
  };
  applyEffects(S.room, effects, S.st, hooks);
  afterChange(says, exited);
}

function afterChange(says, exited) {
  if (says.length) {
    toast(says.join('\n'));
    S.log.push(...says);
    if (exited) S.exitText = says.join(' ');
  }
  renderInventory(S.lastGiven);
  S.lastGiven = null;
  if (scene) scene.refresh();
  if (exited) {
    finishRoom();
    return;
  }
  if ($('#modal').hidden) nextModal();
}

function nextModal() {
  const m = modalQueue.shift();
  if (!m) return;
  if (m[0] === 'view') openView(m[1]);
  else openLock(m[1]);
}

// ---------------------------------------------------------------------------
// Modal
function openModal(title, bodyEl, footEls = []) {
  $('#modal-title').textContent = title;
  const body = $('#modal-body');
  body.innerHTML = '';
  body.appendChild(bodyEl);
  const foot = $('#modal-foot');
  foot.innerHTML = '';
  footEls.forEach((f) => foot.appendChild(f));
  $('#modal').hidden = false;
  $('#tooltip').classList.remove('on');
  if (scene) scene.hover(null);
}

function closeModal() {
  if ($('#modal').hidden) return;
  const body = $('#modal-body');
  if (body._cleanup) body._cleanup();
  body._cleanup = null;
  $('#modal').hidden = true;
  $('#modal').dataset.kind = '';
  body.innerHTML = '';
  if (S && !S.done) setTimeout(nextModal, 60);
}

$('#modal-close').onclick = closeModal;
$('#modal').addEventListener('pointerdown', (e) => {
  if (e.target === $('#modal')) closeModal();
});

function openView(viewId) {
  const v = S.room.views[viewId];
  if (!v) return;
  for (const k of viewKnowledge(S.room, viewId, S.st)) S.st.seen.add(k);
  audio.play('click');
  const wrap = document.createElement('div');
  wrap.className = 'view-wrap';
  const art = document.createElement('div');
  art.className = 'view-art';
  art.innerHTML = v.svg;
  wrap.appendChild(art);
  const foot = [];
  if (v.desc) {
    const d = document.createElement('div');
    d.className = 'view-desc';
    d.textContent = v.desc;
    wrap.appendChild(d);
  }
  if (v.reveal && S.st.inv.includes(v.reveal.item)) {
    const secret = document.createElement('div');
    secret.className = 'secret ' + v.reveal.mode;
    secret.innerHTML = v.reveal.svg;
    const ring = document.createElement('div');
    ring.className = 'lens-ring';
    art.append(secret, ring);
    const btn = document.createElement('button');
    btn.className = 'reveal-btn';
    btn.id = 'btn-reveal';
    const it = S.room.items[v.reveal.item];
    btn.innerHTML = `${itemIcon(it.icon || v.reveal.item)}<span>${esc(v.reveal.label || it.name + ' benutzen')}</span>`;
    const setPos = (x, y) => {
      art.style.setProperty('--mx', x + 'px');
      art.style.setProperty('--my', y + 'px');
    };
    const r = () => Math.max(60, art.clientWidth * 0.14);
    btn.onclick = () => {
      const on = !art.classList.contains('revealing');
      art.classList.toggle('revealing', on);
      art.classList.toggle(v.reveal.mode, on);
      btn.classList.toggle('on', on);
      art.style.setProperty('--r', r() + 'px');
      if (on) {
        audio.play(v.reveal.mode === 'uv' ? 'hiss' : 'click');
        setPos(art.clientWidth / 2, art.clientHeight / 2);
        S.st.seen.add('seen:' + viewId + '+');
      } else setPos(-500, -500);
    };
    art.addEventListener('pointermove', (e) => {
      if (!art.classList.contains('revealing')) return;
      const b = art.getBoundingClientRect();
      setPos(e.clientX - b.left, e.clientY - b.top);
    });
    art.addEventListener('pointerdown', (e) => {
      if (!art.classList.contains('revealing')) return;
      const b = art.getBoundingClientRect();
      setPos(e.clientX - b.left, e.clientY - b.top);
    });
    foot.push(btn);
  } else if (v.reveal) {
    const d = document.createElement('div');
    d.className = 'view-desc';
    d.textContent = 'Hier scheint mehr zu stecken, als man mit bloßem Auge sieht …';
    wrap.appendChild(d);
  }
  openModal(v.title, wrap, foot);
  $('#modal').dataset.kind = 'view:' + viewId;
}

function openLock(lockId) {
  const L = S.room.locks[lockId];
  if (!L || S.st.flags.has('ok:' + lockId)) return;
  audio.play('click');
  const el = buildLock(L, {
    audio,
    inv: S.st.inv,
    onSolve: () => {
      if (!S || $('#modal').dataset.kind !== 'lock:' + lockId) return;
      $('#modal').hidden = true;
      $('#modal-body').innerHTML = '';
      audio.play('unlock');
      const says = [];
      let exited = false;
      solveLock(S.room, lockId, S.st, {
        give: (a) => {
          audio.play('pickup');
          S.lastGiven = a;
        },
        take: (a) => {
          if (S.sel === a) S.sel = null;
        },
        say: (m) => says.push(m),
        view: (v) => modalQueue.push(['view', v]),
        lock: (l) => modalQueue.push(['lock', l]),
        sound: (s) => setTimeout(() => audio.play(s), 300),
        exit: () => (exited = true),
      });
      afterChange(says, exited);
    },
  });
  // Tastatureingabe an Tastenfelder weiterreichen
  if (el._keydown) $('#modal-body')._cleanup = null;
  openModal(L.title || 'Schloss', el);
  $('#modal').dataset.kind = 'lock:' + lockId;
  const inp = el.querySelector('input');
  if (inp) setTimeout(() => inp.focus(), 50);
  S.lockEl = el;
}

// ---------------------------------------------------------------------------
// Tipps
function openHints() {
  if (!S) return;
  const box = document.createElement('div');
  box.className = 'hint-box';
  // Alle noch offenen Rätsel dieses Raums (in Spielreihenfolge)
  const open = (S.room.hints || []).filter((h) => !h.until || !check(h.until, S.st));
  const head = () => {
    if (S.room.auftrag) box.insertAdjacentHTML('afterbegin', `<div class="auftrag"><small>Dein Auftrag</small>${esc(S.room.auftrag)}</div>`);
    if (S.log.length) {
      const d = document.createElement('details');
      d.className = 'journal';
      d.innerHTML = `<summary>Notizbuch – was bisher geschah (${S.log.length})</summary>${S.log.map((m) => `<p>${esc(m)}</p>`).join('')}`;
      box.appendChild(d);
    }
  };
  if (!open.length) {
    box.innerHTML = '<p>Du bist fast am Ziel – such den Ausgang!</p>';
    head();
    openModal('Tipp', box);
    return;
  }
  // Zuletzt gewähltes Rätsel beibehalten, sonst das erste offene
  let pos = Math.max(0, open.indexOf(S.room.hints[S.hintSel]));
  let confirm = false;
  const render = () => {
    const h = open[pos];
    const key = S.room.hints.indexOf(h);
    S.hintSel = key;
    const n = S.revealed[key] || 0;
    const last = h.text.length - 1; // letzte Stufe = Lösung
    box.innerHTML = '';
    if (open.length > 1) {
      const t = document.createElement('p');
      t.className = 'hint-topic';
      t.textContent = `Rätsel ${pos + 1} von ${open.length} (noch offen)`;
      box.appendChild(t);
    }
    if (!n && !confirm) box.insertAdjacentHTML('beforeend', '<p>Brauchst du einen Schubs in die richtige Richtung?</p>');
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.className = 'hint-step' + (i === last ? ' spoiler' : '');
      d.innerHTML = `<small>${i === last ? 'Lösung' : `Tipp ${i + 1}`}</small>${esc(h.text[i])}`;
      box.appendChild(d);
    }
    head();
    if (confirm) box.insertAdjacentHTML('beforeend', '<div class="hint-confirm"><b>Bist du sicher?</b><br>Die Lösung verrät dieses Rätsel komplett.</div>');
    const foot = $('#modal-foot');
    foot.innerHTML = '';
    const btn = (label, cls, fn, id) => {
      const b = document.createElement('button');
      b.className = cls;
      if (id) b.id = id;
      b.textContent = label;
      b.onclick = fn;
      foot.appendChild(b);
    };
    const reveal = () => {
      S.revealed[key] = n + 1;
      S.hints++;
      confirm = false;
      audio.play('click');
      render();
    };
    if (confirm) {
      btn('Nein, weiter knobeln', 'btn ghost', () => { confirm = false; render(); }, 'btn-hint-cancel');
      btn('Ja, Lösung zeigen', 'btn danger', reveal, 'btn-hint-confirm');
      return;
    }
    if (open.length > 1) btn('Anderes Rätsel', 'btn ghost', () => { pos = (pos + 1) % open.length; render(); }, 'btn-hint-other');
    if (n < last) btn(n === 0 ? 'Tipp zeigen' : 'Nächster Tipp', 'btn', reveal, 'btn-more-hint');
    else if (n === last) btn('Lösung zeigen …', 'btn', () => { confirm = true; render(); }, 'btn-more-hint');
  };
  openModal('Tipp', box);
  render();
}

// ---------------------------------------------------------------------------
// 3D-Interaktion
const canvas = $('#view');
let down = null;
const norm = (e) => {
  const r = canvas.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1];
};

canvas.addEventListener('pointermove', (e) => {
  if (!S || !scene) return;
  const [nx, ny] = norm(e);
  if (!TEST) scene.setPointer(nx, ny);
  const g = scene.hover(nx, ny);
  const tip = $('#tooltip');
  if (g && $('#modal').hidden) {
    const def = g.userData.def;
    tip.textContent = S.sel ? `${S.room.items[S.sel].name} → ${def.name || ''}` : def.name || '';
    tip.style.left = e.clientX + 'px';
    tip.style.top = e.clientY + 'px';
    tip.classList.toggle('on', !!tip.textContent);
    canvas.classList.add('pointer');
  } else {
    tip.classList.remove('on');
    canvas.classList.remove('pointer');
  }
});
canvas.addEventListener('pointerleave', () => {
  $('#tooltip').classList.remove('on');
  if (scene) scene.hover(null);
});
canvas.addEventListener('pointerdown', (e) => {
  audio.ensure();
  down = { x: e.clientX, y: e.clientY, t: performance.now() };
});
canvas.addEventListener('pointerup', (e) => {
  if (!down || !S || !scene) return;
  const dx = e.clientX - down.x;
  const dy = e.clientY - down.y;
  down = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    turn(dx > 0 ? -1 : 1);
    return;
  }
  if (Math.hypot(dx, dy) > 12) return;
  const [nx, ny] = norm(e);
  clickAt(nx, ny);
});

function clickAt(nx, ny) {
  if (!S || S.done || !$('#modal').hidden) return;
  const g = scene.pick(nx, ny);
  if (!g) {
    if (S.sel) {
      S.sel = null;
      renderInventory();
    }
    return;
  }
  interact(g.userData.def);
}

function interact(def) {
  if (!isVisible(def, S.st)) return false;
  const item = S.sel;
  const r = findRule(def, S.st, item);
  if (item) {
    S.sel = null;
    if (!r) {
      audio.play('wrong');
      toast(def.wrongUse || 'Das passt hier nicht.');
      renderInventory();
      return false;
    }
  }
  if (!r) return false;
  run(r.do);
  return true;
}

function turn(d) {
  if (!scene || !S) return;
  scene.turn(d);
  audio.play('click');
  renderCompass();
}

$('#turn-left').onclick = () => turn(-1);
$('#turn-right').onclick = () => turn(1);
$('#btn-hint').onclick = openHints;
$('#btn-hotspots').onclick = () => toggleHotspots();
function toggleHotspots(on) {
  if (!scene) return;
  const v = on === undefined ? !scene.hotspots : on;
  scene.setHotspots(v);
  $('#btn-hotspots').classList.toggle('active', v);
}
$('#btn-sound').onclick = () => {
  audio.setEnabled(!audio.enabled);
  updateSoundBtn();
  if (audio.enabled && S) audio.startAmbient(S.ch.theme);
};
$('#btn-menu').onclick = () => pauseMenu();

// Vollbild: blendet auf Handys die Adressleiste aus (iPhone: über „Zum Home-Bildschirm“)
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
const fsAvailable = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
const isTouch = matchMedia('(pointer: coarse)').matches;
const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
function enterFullscreen() {
  const d = document.documentElement;
  const req = d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : d.webkitRequestFullscreen && d.webkitRequestFullscreen();
  Promise.resolve(req).then(() => window.screen.orientation && window.screen.orientation.lock && window.screen.orientation.lock('landscape').catch(() => {})).catch(() => {});
}
function toggleFullscreen() {
  if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  else enterFullscreen();
}
const updateFsBtn = () => ($('#btn-fs').innerHTML = fsEl() ? UI.fsOff : UI.fsOn);
if (fsAvailable && !standalone) {
  $('#btn-fs').hidden = false;
  updateFsBtn();
  $('#btn-fs').onclick = toggleFullscreen;
  document.addEventListener('fullscreenchange', updateFsBtn);
  document.addEventListener('webkitfullscreenchange', updateFsBtn);
}
// auf Touch-Geräten beim Start eines Raums automatisch in den Vollbildmodus
const autoFullscreen = () => {
  if (fsAvailable && !standalone && isTouch && !params.get('test') && store.get('autofs', true) && !fsEl()) enterFullscreen();
};

window.addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') {
    if (e.key === 'Escape') closeModal();
    return;
  }
  if (!$('#modal').hidden) {
    if (e.key === 'Escape') closeModal();
    else if (S && S.lockEl && S.lockEl._keydown) S.lockEl._keydown(e);
    return;
  }
  if (!S || S.done || $('#screen').childElementCount) return;
  if (e.key === 'ArrowLeft' || e.key === 'a') turn(-1);
  else if (e.key === 'ArrowRight' || e.key === 'd') turn(1);
  else if (e.key === ' ') {
    e.preventDefault();
    toggleHotspots();
  } else if (e.key === 'Escape') pauseMenu();
  else if ((e.key === 'f' || e.key === 'F') && fsAvailable) toggleFullscreen();
  else if (e.key === 'h') openHints();
  else if (/^[1-9]$/.test(e.key)) {
    const id = S.st.inv[+e.key - 1];
    if (id) slotClick(id);
  }
});

// ---------------------------------------------------------------------------
// Timer
setInterval(() => {
  if (!S || S.done) return;
  if (document.hidden || $('#screen').childElementCount) return;
  S.elapsed += 1;
  $('#timer').textContent = fmtTime(S.elapsed);
}, 1000);

// ---------------------------------------------------------------------------
// Bildschirme
function screen(html, cls = '') {
  const s = $('#screen');
  s.innerHTML = `<div class="scr ${cls}">${html}</div>`;
  s.scrollTop = 0;
  return s.firstElementChild;
}
function clearScreen() {
  $('#screen').innerHTML = '';
}
function setTheme(theme) {
  [...document.body.classList].filter((k) => k.startsWith('theme-')).forEach((k) => document.body.classList.remove(k));
  if (theme) document.body.classList.add('theme-' + theme);
}

function fade(fn) {
  const f = $('#fade');
  f.classList.add('on');
  setTimeout(() => {
    fn();
    setTimeout(() => f.classList.remove('on'), 80);
  }, TEST ? 0 : 450);
}

function chapterDone(ch) {
  return ch.rooms.filter((r) => progress[r.id]).length;
}

function mainMenu() {
  S = null;
  audio.stopAmbient();
  $('#hud').hidden = true;
  closeModalHard();
  setTheme(null);
  const cards = CHAPTERS.map((ch, i) => {
    const n = chapterDone(ch);
    return `<button class="ch-card" data-ch="${i}">
      <div class="ch-art">${CH_ART[ch.theme] || ch.art || ''}</div>
      <div class="ch-info"><small>${esc(ch.subtitle)}</small><h3>${esc(ch.title)}</h3>
      <div class="ch-meta">${ch.rooms.length} Räume · ${n ? `${n} gelöst` : 'neu'}</div>
      <div class="progress"><i style="width:${(n / ch.rooms.length) * 100}%"></i></div></div></button>`;
  }).join('');
  const s = screen(`<h1 class="logo">ESCAPE</h1><div class="tagline">Rätselräume – finde den Weg hinaus</div>
    <div class="chapters">${cards}</div>
    <div class="menu-row"><button class="btn ghost" id="btn-settings">Einstellungen</button><button class="btn ghost" id="btn-help">Anleitung</button></div>`);
  s.querySelectorAll('.ch-card').forEach((b) => (b.onclick = () => {
    audio.ensure();
    audio.play('click');
    const ch = CHAPTERS[+b.dataset.ch];
    if (!store.get('prolog.' + ch.id, false)) prolog(ch, () => chapterMenu(ch));
    else chapterMenu(ch);
  }));
  s.querySelector('#btn-settings').onclick = settings;
  s.querySelector('#btn-help').onclick = help;
}

function prolog(ch, then) {
  setTheme(ch.theme);
  store.set('prolog.' + ch.id, true);
  const s = screen(`<div class="ch-head"><small>${esc(ch.subtitle)}</small><h1>${esc(ch.title)}</h1></div>
    <div class="prolog">${ch.prolog.map((p, i) => `<p style="animation-delay:${TEST ? 0 : 0.4 + i * 1.6}s">${esc(p)}</p>`).join('')}</div>
    <div class="menu-row"><button class="btn primary" id="btn-go">Weiter</button></div>`);
  s.querySelector('#btn-go').onclick = then;
}

function chapterMenu(ch) {
  S = null;
  audio.stopAmbient();
  $('#hud').hidden = true;
  closeModalHard();
  setTheme(ch.theme);
  const rooms = ch.rooms.map((r, i) => {
    const p = progress[r.id];
    const open = i === 0 || progress[ch.rooms[i - 1].id] || p;
    return `<button class="room-card${p ? ' done' : ''}" data-room="${r.id}" ${open ? '' : 'disabled'}>
      <small>Raum ${i + 1}</small><b>${esc(r.title)}</b>
      <span class="st">${p ? `✓ gelöst in ${fmtTime(p.time)}${p.hints ? ` · ${p.hints} Tipp${p.hints > 1 ? 's' : ''}` : ''}` : open ? 'bereit' : '🔒 gesperrt'}</span></button>`;
  }).join('');
  const done = chapterDone(ch) === ch.rooms.length;
  const s = screen(`<div class="ch-head"><small>${esc(ch.subtitle)}</small><h1>${esc(ch.title)}</h1></div>
    <div class="rooms">${rooms}</div>
    <div class="menu-row"><button class="btn ghost" id="btn-back">Zurück</button><button class="btn ghost" id="btn-prolog">Prolog</button>${done ? '<button class="btn ghost" id="btn-epilog">Epilog</button>' : ''}</div>`);
  s.querySelectorAll('.room-card').forEach((b) => (b.onclick = () => {
    audio.play('click');
    startRoom(b.dataset.room);
  }));
  s.querySelector('#btn-back').onclick = mainMenu;
  s.querySelector('#btn-prolog').onclick = () => prolog(ch, () => chapterMenu(ch));
  const ep = s.querySelector('#btn-epilog');
  if (ep) ep.onclick = () => epilog(ch);
}

function epilog(ch) {
  const next = CHAPTERS[CHAPTERS.indexOf(ch) + 1];
  setTheme(ch.theme);
  $('#hud').hidden = true;
  const total = ch.rooms.reduce((a, r) => a + (progress[r.id] ? progress[r.id].time : 0), 0);
  const s = screen(`<div class="ch-head"><small>${esc(ch.subtitle)} – geschafft!</small><h1>${esc(ch.title)}</h1></div>
    <div class="prolog"><p>Epilog</p><p style="animation-delay:.6s">${esc(ch.epilog)}</p></div>
    <div class="stats"><div><b>${fmtTime(total)}</b><span>Gesamtzeit</span></div><div><b>${ch.rooms.length}</b><span>Räume</span></div></div>
    <div class="menu-row">${next ? '<button class="btn primary" id="btn-nextch">Nächstes Kapitel</button>' : ''}<button class="btn ${next ? 'ghost' : 'primary'}" id="btn-menu2">Zum Hauptmenü</button></div>`);
  s.querySelector('#btn-menu2').onclick = mainMenu;
  const nb = s.querySelector('#btn-nextch');
  if (nb) nb.onclick = () => (store.get('prolog.' + next.id, false) ? chapterMenu(next) : prolog(next, () => chapterMenu(next)));
  if (!next && CHAPTERS.every((c) => chapterDone(c) === c.rooms.length)) s.querySelector('#btn-menu2').onclick = finale;
}

function finale() {
  const rooms = CHAPTERS.flatMap((c) => c.rooms);
  const total = rooms.reduce((a, r) => a + (progress[r.id] ? progress[r.id].time : 0), 0);
  const hints = rooms.reduce((a, r) => a + (progress[r.id] ? progress[r.id].hints || 0 : 0), 0);
  const s = screen(`<div class="ch-head"><small>Alle Kapitel gelöst</small><h1>Meisterhaft entkommen!</h1></div>
    <div class="prolog"><p>Uhrmacher-Villa, Polarstation, Pharaonengrab, Piratenschiff, Turm, Tiefsee, Dschungel, Zirkus, Nachtexpress, Gewächshaus, Raumfrachter, Moorwald, Kloster, Runenhalle, Museum, Goldgräberstadt, Kristallhöhle und Luftschiff – kein Schloss hat dich aufgehalten.</p>
    <p style="animation-delay:.8s">${rooms.length} Räume. Jedes Rätsel gelöst. Danke fürs Spielen!</p></div>
    <div class="stats"><div><b>${fmtTime(total)}</b><span>Gesamtzeit</span></div><div><b>${rooms.length}</b><span>Räume</span></div><div><b>${hints}</b><span>Tipps</span></div></div>
    <div class="menu-row"><button class="btn primary" id="btn-menu3">Zum Hauptmenü</button></div>`);
  s.querySelector('#btn-menu3').onclick = mainMenu;
}

function settings() {
  const q = store.get('quality', 'high');
  const s = screen(`<div class="card"><small>Optionen</small><h1>Einstellungen</h1>
    <div class="settings">
      <label>Grafikqualität <span class="seg" id="seg-q">${[['high', 'Hoch'], ['medium', 'Mittel'], ['low', 'Niedrig']].map(([k, l]) => `<button data-q="${k}" class="${q === k ? 'on' : ''}">${l}</button>`).join('')}</span></label>
      <label>Ton <span class="seg" id="seg-s"><button data-s="on" class="${audio.enabled ? 'on' : ''}">An</button><button data-s="off" class="${audio.enabled ? '' : 'on'}">Aus</button></span></label>
      ${fsAvailable && !standalone ? `<label>Vollbild beim Start (Handy) <span class="seg" id="seg-fs"><button data-f="on" class="${store.get('autofs', true) ? 'on' : ''}">An</button><button data-f="off" class="${store.get('autofs', true) ? '' : 'on'}">Aus</button></span></label>` : ''}
      <label>Fortschritt <button class="small-btn" id="btn-reset">Zurücksetzen</button></label>
    </div>
    <p class="help">„Niedrig“ empfiehlt sich für schwache Geräte wie einen Raspberry Pi oder ältere Handys.</p>
    <button class="btn primary" id="btn-back">Fertig</button></div>`);
  s.querySelectorAll('#seg-q button').forEach((b) => (b.onclick = () => {
    store.set('quality', b.dataset.q);
    if (scene) scene.setQuality(b.dataset.q);
    settings();
  }));
  s.querySelectorAll('#seg-s button').forEach((b) => (b.onclick = () => {
    audio.setEnabled(b.dataset.s === 'on');
    updateSoundBtn();
    settings();
  }));
  s.querySelectorAll('#seg-fs button').forEach((b) => (b.onclick = () => {
    store.set('autofs', b.dataset.f === 'on');
    settings();
  }));
  s.querySelector('#btn-reset').onclick = () => {
    if (!confirm('Allen Fortschritt löschen?')) return;
    for (const k of Object.keys(progress)) delete progress[k];
    store.set('progress', progress);
    for (const ch of CHAPTERS) store.set('prolog.' + ch.id, false);
    settings();
  };
  s.querySelector('#btn-back').onclick = mainMenu;
}

function help() {
  const s = screen(`<div class="card"><small>So wird gespielt</small><h1>Anleitung</h1>
    <div class="help">
      <p>Jeder Raum ist ein eigenes Rätsel. Finde Hinweise, sammle Gegenstände und knacke die Schlösser, um zu entkommen.</p>
      <p><b>Umsehen:</b> Pfeile am Bildschirmrand, <kbd>←</kbd> <kbd>→</kbd> oder Wischen.<br>
      <b>Untersuchen:</b> Klicke auf Dinge im Raum.<br>
      <b>Gegenstände benutzen:</b> Wähle im Inventar einen Gegenstand aus und klicke dann auf etwas im Raum.<br>
      <b>Kombinieren:</b> Wähle einen Gegenstand aus und klicke einen zweiten im Inventar an.<br>
      <b>Ansehen:</b> Manche Gegenstände kann man genauer betrachten („Ansehen“).<br>
      <b>Hilfe:</b> <kbd>Leertaste</kbd> zeigt alle interaktiven Stellen, die Glühbirne gibt gestufte Tipps.</p>
    </div><button class="btn primary" id="btn-back">Verstanden</button></div>`);
  s.querySelector('#btn-back').onclick = mainMenu;
}

function closeModalHard() {
  modalQueue.length = 0;
  $('#modal').hidden = true;
  $('#modal-body').innerHTML = '';
}

function pauseMenu() {
  if (!S) return;
  closeModalHard();
  const s = screen(`<div class="card"><small>${esc(S.ch.subtitle)} · Raum ${S.index + 1}</small><h1>${esc(S.room.title)}</h1>
    <div class="menu-row" style="flex-direction:column;align-items:center">
      <button class="btn primary" id="p-resume">Weiterspielen</button>
      <button class="btn" id="p-restart">Raum neu starten</button>
      <button class="btn ghost" id="p-chapter">Kapitelübersicht</button>
      <button class="btn ghost" id="p-main">Hauptmenü</button>
    </div></div>`, 'clear');
  s.querySelector('#p-resume').onclick = clearScreen;
  s.querySelector('#p-restart').onclick = () => startRoom(S.room.id);
  s.querySelector('#p-chapter').onclick = () => chapterMenu(S.ch);
  s.querySelector('#p-main').onclick = mainMenu;
}

// ---------------------------------------------------------------------------
// Raum starten / beenden
function startRoom(id) {
  const f = findRoom(id);
  if (!f) return mainMenu();
  fade(() => {
    closeModalHard();
    const { ch, room, index } = f;
    S = { ch, room, index, st: newState(), sel: null, hints: 0, elapsed: 0, done: false, revealed: {}, lockEl: null, log: [], exitText: '' };
    setTheme(ch.theme);
    if (scene) {
      scene.loadRoom(room, S.st);
      scene.setWall(0, true);
      toggleHotspots(false);
    }
    $('#hud').hidden = false;
    $('#room-sub').textContent = `${ch.subtitle} · Raum ${index + 1}`;
    $('#room-name').textContent = room.title;
    $('#timer').textContent = '00:00';
    renderInventory();
    renderCompass();
    audio.startAmbient(ch.theme);
    const s = screen(`<div class="card"><small>${esc(ch.subtitle)} · Raum ${index + 1} von ${ch.rooms.length}</small><h1>${esc(room.title)}</h1>
      <p>${esc(room.intro || '')}</p>${room.auftrag ? `<div class="auftrag"><small>Dein Auftrag</small>${esc(room.auftrag)}</div>` : ''}<button class="btn primary" id="btn-start">Los geht's</button></div>`, 'clear');
    s.querySelector('#btn-start').onclick = () => {
      audio.ensure();
      autoFullscreen();
      clearScreen();
    };
    if (!scene) toast('3D-Darstellung nicht verfügbar (WebGL fehlt).');
  });
}

function finishRoom() {
  S.done = true;
  const { ch, room, index } = S;
  const prev = progress[room.id];
  const rec = { time: S.elapsed, hints: S.hints };
  if (!prev || prev.time > rec.time) progress[room.id] = rec;
  else progress[room.id] = { ...prev };
  store.set('progress', progress);
  setTimeout(() => {
    if (!S || S.room !== room) return;
    clearTimeout(toastTimer);
    $('#toast').classList.remove('on');
    audio.play('success');
    const last = index === ch.rooms.length - 1;
    const s = screen(`<div class="card complete"><small>${esc(ch.subtitle)} · Raum ${index + 1}</small><h1>Entkommen!</h1>
      ${S.exitText ? `<p class="exit-text">${esc(S.exitText)}</p>` : ''}${room.outro ? `<p class="outro">${esc(room.outro)}</p>` : S.exitText ? '' : `<p>Du hast „${esc(room.title)}“ gelöst.</p>`}
      <div class="stats"><div><b>${fmtTime(rec.time)}</b><span>Zeit</span></div><div><b>${rec.hints}</b><span>Tipps</span></div></div>
      <div class="menu-row">${last ? '<button class="btn primary" id="c-next">Epilog</button>' : '<button class="btn primary" id="c-next">Nächster Raum</button>'}
      <button class="btn ghost" id="c-chapter">Kapitelübersicht</button></div></div>`, 'clear');
    s.querySelector('#c-next').onclick = () => (last ? epilog(ch) : startRoom(ch.rooms[index + 1].id));
    s.querySelector('#c-chapter').onclick = () => chapterMenu(ch);
  }, TEST ? 200 : 1600);
}

// ---------------------------------------------------------------------------
// Testschnittstelle (nur mit ?test=1)
if (TEST) {
  window.__game = {
    get S() {
      return S;
    },
    scene,
    startRoom,
    openView: (v) => openView(v),
    flags: () => [...S.st.flags],
    inv: () => [...S.st.inv],
    screenPos: (id) => scene.screenPos(id),
    wallOf: (id) => scene.wallOf(id),
    setWall: (i) => {
      scene.setWall(i, true);
      renderCompass();
    },
    modalKind: () => ($('#modal').hidden ? (modalQueue.length ? 'pending' : null) : $('#modal').dataset.kind),
    lockTest: () => S.lockEl && S.lockEl._test,
    pickAt: (nx, ny) => {
      const g = scene.pick(nx, ny);
      return g ? g.userData.def.id : null;
    },
    hint: () => currentHint(S.room, S.st),
    // Sucht einen Bildschirmpunkt, an dem ein Klick wirklich dieses Objekt trifft
    findClickPoint: (id) => {
      scene.scene.updateMatrixWorld(true);
      const pts = scene.screenRect(id);
      if (!pts) return null;
      const { x0, x1, y0, y1 } = pts;
      const N = 14;
      const order = [];
      for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) order.push([i, j]);
      order.sort((a, b) => Math.hypot(a[0] - N / 2, a[1] - N / 2) - Math.hypot(b[0] - N / 2, b[1] - N / 2));
      // Erst Punkte mit sicherem Rand suchen, dann schmalere Ränder zulassen
      for (const d of [0.006, 0.003, 0]) {
        for (const [i, j] of order) {
          const nx = x0 + ((x1 - x0) * i) / N;
          const ny = y0 + ((y1 - y0) * j) / N;
          if (Math.abs(nx) > 0.86 || ny > 0.62 || ny < -0.75) continue; // HUD-Bereiche meiden
          const hit = (dx, dy) => {
            const g = scene.pick(nx + dx, ny + dy);
            return g && g.userData.def.id === id;
          };
          const r = canvas.getBoundingClientRect();
          const free = document.elementFromPoint(r.left + ((nx + 1) / 2) * r.width, r.top + ((1 - ny) / 2) * r.height) === canvas;
          if (free && hit(0, 0) && (!d || (hit(d, 0) && hit(-d, 0) && hit(0, d) && hit(0, -d)))) return { nx, ny };
        }
      }
      return null;
    },
    check: (c) => check(c, S.st),
  };
}

// ---------------------------------------------------------------------------
if (!scene) {
  toast('Dein Browser unterstützt kein WebGL – die 3D-Ansicht ist nicht verfügbar.');
}
const startId = params.get('room');
if (params.has('dev')) {
  import(params.get('dev') === '2' ? './content/dev2.js' : './content/dev.js').then((m) => {
    const ch = { id: 'dev', title: 'Test', subtitle: 'Test', theme: 'villa', rooms: [m.default], prolog: [], epilog: '' };
    CHAPTERS.push(ch);
    startRoom('dev');
  });
} else if (startId && findRoom(startId)) startRoom(startId);
else mainMenu();
