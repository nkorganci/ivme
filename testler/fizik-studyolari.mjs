// Fizik stüdyoları duman testi: her atölyede laboratuvar modlarını, konu anlatımı adımlarını ve
// "soruyu laboratuvara aktar" düğmelerini dolaşır; çöken bileşen ve konsol hatalarını raporlar.
//   node testler/fizik-studyolari.mjs [01.07 04.04 ...]
import fs from 'node:fs';
import { tarayiciAc, pause } from './lib/tarayici.mjs';

const catalog = JSON.parse(fs.readFileSync(new URL('../frontend/src/interactive/physics/catalog.json', import.meta.url), 'utf8'));
const meta = fs.readFileSync(new URL('../frontend/src/interactive/physics/studios.js', import.meta.url), 'utf8');
const files = new Set(fs.readdirSync(new URL('../frontend/src/interactive/physics/labs/', import.meta.url)).map((f) => f.replace(/\.jsx$/, '')));
const studios = [...meta.matchAll(/'(\d\d\.\d\d)': \['([^']+)'/g)].filter(([, , file]) => files.has(file)).map(([, id]) => id);
const only = process.argv.slice(2);
const targets = studios.filter((id) => !only.length || only.includes(id));

const browser = await tarayiciAc();
const report = [];
let failed = 0;
const errorsBefore = () => browser.errors?.length ?? 0;
try {
  await browser.goto('/');
  await browser.login('student');
  for (const id of targets) {
    const story = catalog.find((s) => s.id === id);
    const row = { id, modes: 0, steps: 0, questions: 0, problems: [] };
    const alive = () => browser.evalJs(`Boolean(document.querySelector('.kit-lab')) && !document.body.innerText.includes('Bir hata oluştu')`);
    for (const [ti, topic] of story.topics.entries()) {
      const base = `/interaktif-ogrenme/fizik/atolye-${id}?konu=${encodeURIComponent(topic.id)}`;
      // Konu anlatımı adımları
      await browser.goto(`${base}&tab=ogren`);
      try { await browser.wait(`document.querySelector('.kit-lab')`, 15000); } catch { row.problems.push(`konu ${ti + 1}: laboratuvar açılmadı`); continue; }
      const steps = await browser.evalJs(`document.querySelectorAll('nav[aria-label="Anlatım adımları"] .st-list-item').length`);
      for (let i = 0; i < steps; i += 1) {
        await browser.evalJs(`document.querySelectorAll('nav[aria-label="Anlatım adımları"] .st-list-item')[${i}].click()`);
        await pause(120);
        if (!(await alive())) row.problems.push(`konu ${ti + 1} adım ${i + 1}: çöktü`);
        row.steps += 1;
      }
      if (ti > 0) continue;
      // Laboratuvar modları (ilk radyo grubu)
      await browser.goto(`${base}&tab=lab`);
      await browser.wait(`document.querySelector('.mu-lab .kit-lab')`, 15000);
      const radios = await browser.evalJs(`document.querySelector('.mu-lab [role=radiogroup]')?.querySelectorAll('input').length ?? 0`);
      for (let i = 0; i < radios; i += 1) {
        await browser.evalJs(`document.querySelector('.mu-lab [role=radiogroup]').querySelectorAll('input')[${i}].click()`);
        await pause(150);
        if (!(await alive())) { row.problems.push(`mod ${i + 1}: çöktü`); await browser.goto(`${base}&tab=lab`); await pause(400); }
        row.modes += 1;
      }
      // Sorular: her soruyu laboratuvara aktar
      await browser.goto(`${base}&tab=sorular`);
      await browser.wait(`document.querySelector('.kit-lab')`, 15000);
      const qs = await browser.evalJs(`document.querySelectorAll('nav[aria-label="Sorular"] .st-list-item').length`);
      for (let i = 0; i < qs; i += 1) {
        await browser.evalJs(`document.querySelectorAll('nav[aria-label="Sorular"] .st-list-item')[${i}].click()`);
        await pause(100);
        await browser.evalJs(`[...document.querySelectorAll('.qr-build button')].find(b => /aktar/i.test(b.textContent))?.click()`);
        await pause(150);
        if (!(await alive())) row.problems.push(`soru ${i + 1}: aktarınca çöktü`);
        row.questions += 1;
      }
    }
    const errs = (browser.errors ?? []).splice(0);
    if (errs.length) row.problems.push(...[...new Set(errs)].slice(0, 4).map((e) => `konsol: ${String(e).slice(0, 220)}`));
    if (row.problems.length) failed += 1;
    report.push(row);
    console.log(`${id}: mod ${row.modes}, adım ${row.steps}, soru ${row.questions}${row.problems.length ? `\n  ✗ ${row.problems.join('\n  ✗ ')}` : ' ✓'}`);
  }
} finally {
  browser.close();
}
console.log(`\n${targets.length} stüdyo, ${failed} sorunlu.`);
process.exitCode = failed ? 1 : 0;
