// End-to-End-Test: spielt jeden Raum mit echten Mausklicks durch die Oberfläche.
// Aufruf:  node tools/e2e.mjs [raumId …]   (Server muss auf Port 8080 laufen, z. B. npm run serve)
import { createRequire } from 'node:module';
import { CHAPTERS } from '../js/content/index.js';
import { beamSolutions } from '../js/content/beam.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8080/';
const only = process.argv.slice(2);
const SHOTS = process.env.SHOTS || '';

const rooms = CHAPTERS.flatMap((c) => c.rooms).filter((r) => !only.length || only.includes(r.id));
const symId = (s) => (typeof s === 'string' ? s : s.id);
const codeList = (c) => (Array.isArray(c) ? c.map(String) : String(c).split(''));

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let failed = 0;

const W = +(process.env.WORKERS || 3);
const QUALITY = process.env.Q || 'low';
async function runRoom(room) {
  const page = await browser.newPage({ viewport: { width: 1100, height: 660 } });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  const t0 = Date.now();
  let step = null;
  try {
    await page.goto(`${BASE}?test=1&q=${QUALITY}&room=${room.id}`);
    await page.waitForSelector('#btn-start', { timeout: 30000 });
    await page.click('#btn-start');
    await page.waitForTimeout(300);

    // Tipp-System prüfen
    await page.click('#btn-hint');
    await page.waitForSelector('#btn-more-hint');
    await page.click('#btn-more-hint');
    const hintText = await page.textContent('.hint-step');
    if (!hintText || hintText.length < 10) throw new Error('Tipp leer');
    await page.click('#modal-close');
    await page.waitForTimeout(100);

    const modalKind = () => page.evaluate(() => window.__game.modalKind());
    const closeModals = async (keepLock) => {
      for (let i = 0; i < 12; i++) {
        const k = await modalKind();
        if (!k) return;
        if (k === 'pending') {
          // ein angestelltes Fenster öffnet gleich – abwarten
          await page.waitForTimeout(150);
          continue;
        }
        if (keepLock && k === 'lock:' + keepLock) return;
        await page.click('#modal-close');
        await page.waitForTimeout(120);
      }
    };

    const clickObject = async (id) => {
      const home = await page.evaluate((id) => window.__game.wallOf(id), id);
      const walls = [home, ...[0, 1, 2, 3].filter((w) => w !== home)].filter((w) => w !== null);
      // Unter Last kann kurz noch ein Overlay (Toast, ausblendendes Fenster) über dem Bild liegen:
      // dann nach einer Pause erneut suchen, bevor ein Fehler gemeldet wird.
      for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt) {
        const why = await page.evaluate(() => { const c = document.querySelector('canvas'); const r = c.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e === c ? 'nichts' : (e.id || e.className || e.tagName); });
        console.log(`   (${room.id}: ${id} im ${attempt}. Versuch nicht gefunden, Bildmitte: ${why} – neuer Versuch)`);
        await page.waitForTimeout(1500);
      }
      for (const w of walls) {
        await page.evaluate((w) => window.__game.setWall(w), w);
        await page.waitForTimeout(150);
        const pt = await page.evaluate((id) => window.__game.findClickPoint(id), id);
        if (!pt) continue;
        const box = await page.locator('#view').boundingBox();
        const x = box.x + ((pt.nx + 1) / 2) * box.width;
        const y = box.y + ((1 - pt.ny) / 2) * box.height;
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.up();
        await page.waitForTimeout(150);
        return w;
      }
      }
      const blocker = await page.evaluate((id) => {
        window.__game.setWall(window.__game.wallOf(id) ?? 0);
        const c = document.querySelector('#view canvas') || document.querySelector('canvas');
        const r = c.getBoundingClientRect();
        const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return e === c ? 'nichts' : (e.id || e.className || e.tagName);
      }, id);
      throw new Error(`Objekt ${id} ist von keiner Wand aus anklickbar (Bildmitte verdeckt von: ${blocker})`);
    };
    const clickSlot = async (item) => {
      const sel = `#inv-slots .slot[data-item="${item}"]`;
      if (!(await page.$(sel))) throw new Error(`Gegenstand ${item} nicht im Inventar`);
      await page.click(sel);
      await page.waitForTimeout(60);
    };

    const enterCode = async (lockId, value) => {
      const L = room.locks[lockId];
      await page.waitForSelector('.lock');
      switch (L.type) {
        case 'dial':
        case 'clock': {
          const vals = codeList(value);
          for (let i = 0; i < vals.length; i++) {
            const alpha = (L.alphabets ? L.alphabets[i] : L.alphabet).map(symId);
            const start = L.type === 'clock' && i === 0 ? 11 : 0;
            const target = alpha.indexOf(vals[i]);
            if (target < 0) throw new Error(`Symbol ${vals[i]} nicht auf Rad ${i}`);
            const n = (target - start + alpha.length) % alpha.length;
            const btn = page.locator('.lock .wheel').nth(i).locator('.wheel-btn.down');
            for (let k = 0; k < n; k++) await btn.click({ delay: 0 });
          }
          break;
        }
        case 'keypad':
        case 'sequence':
          for (const k of codeList(value)) await page.click(`.lock [data-key="${k}"]`);
          break;
        case 'text':
          await page.fill('.term-input', String(value));
          await page.press('.term-input', 'Enter');
          break;
        case 'subset':
          for (const it of L.code) await page.click(`.weight-btn[data-key="${it}"]`);
          break;
        case 'switches':
          for (let i = 0; i < L.code.length; i++) if (L.code[i] === '1') await page.click(`.sw-cell[data-i="${i}"]`);
          break;
        case 'connect':
          for (let i = 0; i < L.left.length; i++) {
            await page.click(`.cn-left[data-id="${L.left[i].id}"]`);
            await page.click(`.cn-right[data-id="${L.code[i]}"]`);
          }
          break;
        case 'beam': {
          const sol = beamSolutions(L.level)[0];
          const cur = [...L.level.start];
          for (let i = 0; i < sol.length; i++) {
            if (cur[i] !== sol[i]) {
              if (await page.$('.lock.solved')) break; // schon unterwegs getroffen
              await page.click(`.beam-view .mirror[data-i="${i}"]`);
              cur[i] = sol[i];
            }
          }
          break;
        }
        default:
          throw new Error('unbekannter Schlosstyp ' + L.type);
      }
      // Schloss muss sich schließen (gelöst)
      await page.waitForFunction((id) => window.__game.modalKind() !== 'lock:' + id, lockId, { timeout: 5000 }).catch(() => {
        throw new Error(`Schloss ${lockId} öffnete sich nicht mit ${JSON.stringify(value)}`);
      });
      const ok = await page.evaluate((id) => window.__game.flags().includes('ok:' + id), lockId);
      if (!ok) throw new Error(`Schloss ${lockId} nicht als gelöst markiert`);
    };

    const sol = room.solution;
    for (let i = 0; i < sol.length; i++) {
      step = sol[i];
      const [op, a, b] = step;
      const next = sol[i + 1];
      const keep = next && next[0] === 'code' ? next[1] : null;
      if (op === 'click') {
        await closeModals();
        await clickObject(a);
      } else if (op === 'use') {
        await closeModals();
        await clickSlot(a);
        await clickObject(b);
        const stillSel = await page.$(`#inv-slots .slot.sel[data-item="${a}"]`);
        if (stillSel) throw new Error('Gegenstand blieb ausgewählt');
      } else if (op === 'inspect') {
        await closeModals();
        await clickSlot(a);
        await page.click('#btn-inspect');
        await page.waitForTimeout(100);
        const k = await modalKind();
        if (!k || !k.startsWith('view:')) throw new Error('Ansehen öffnete keine Ansicht');
      } else if (op === 'combine') {
        await closeModals();
        await clickSlot(a);
        await clickSlot(b);
      } else if (op === 'reveal') {
        await closeModals();
        const obj = room.objects.find((o) => o.id && (o.rules || []).some((r) => !r.use && (r.do || []).some((e) => e[0] === 'view' && e[1] === a)));
        let itemId = null;
        if (!obj) for (const k of Object.keys(room.items)) if (room.items[k].view === a && (await page.$(`#inv-slots .slot[data-item="${k}"]`))) itemId = k;
        if (obj) await clickObject(obj.id);
        else {
          await clickSlot(itemId);
          await page.click('#btn-inspect');
        }
        await page.waitForSelector('#btn-reveal', { timeout: 3000 });
        await page.click('#btn-reveal');
        const art = await page.locator('.view-art').boundingBox();
        await page.mouse.move(art.x + art.width * 0.4, art.y + art.height * 0.4);
        await page.mouse.move(art.x + art.width * 0.6, art.y + art.height * 0.6, { steps: 5 });
        if (SHOTS) await page.screenshot({ path: `${SHOTS}/${room.id}_reveal.png` });
      } else if (op === 'code') {
        let k = await modalKind();
        for (let t = 0; k === 'pending' && t < 20; t++) {
          await page.waitForTimeout(100);
          k = await modalKind();
        }
        if (k !== 'lock:' + a) throw new Error(`Schloss ${a} ist nicht offen (Modal: ${k})`);
        if (SHOTS) await page.screenshot({ path: `${SHOTS}/${room.id}_lock_${a}.png` });
        await enterCode(a, b);
      }
      await page.waitForTimeout(80);
      if (keep) await closeModals(keep);
    }
    step = 'Ende';
    await page.waitForSelector('.complete', { timeout: 6000 });
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${room.id}_ende.png` });
    if (errors.length) throw new Error('Konsolenfehler: ' + errors.join(' | '));
    console.log(`\x1b[32m✓\x1b[0m ${room.id} ${room.title} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  } catch (e) {
    failed++;
    console.log(`\x1b[31m✗\x1b[0m ${room.id} ${room.title} – Schritt ${JSON.stringify(step)}: ${e.message}`);
    console.log('   Letzte Meldung:', await page.textContent('#toast').catch(() => '?'));
    if (errors.length) console.log('   Konsole:', errors.slice(0, 5).join(' | '));
    await page.screenshot({ path: `e2e-fail-${room.id}.png` }).catch(() => {});
  }
  await page.close();
}
const queue = [...rooms];
await Promise.all(Array.from({ length: W }, async () => {
  while (queue.length) await runRoom(queue.shift());
}));
await browser.close();
console.log(failed ? `\n${failed} Raum/Räume fehlgeschlagen.` : `\nAlle ${rooms.length} Räume im Browser durchgespielt.`);
process.exit(failed ? 1 : 0);
