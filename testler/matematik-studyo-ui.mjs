// Matematik laboratuvarı arayüz turu (gerçek uygulama, yalnız okuma; öğrenci cevabı göndermez).
// Kullanım: node testler/matematik-studyo-ui.mjs [konu …] [--mobil] [--ekran=klasör] [--parca=1/4]
// Her durakta tahmin → görev → bütün anlatım kareleri → kanca → soru gezilir; konsol hatası, yatay taşma,
// sahneden taşan çizim, üst üste binen yazı ve ekranda ham kalan $ ya da ** aranır.
import fs from 'node:fs';
import { join } from 'node:path';
import { READY, topicPath } from '../frontend/src/interactive/math/catalog.js';
import { pause, tarayiciAc } from './lib/tarayici.mjs';

const args = process.argv.slice(2);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const mobile = args.includes('--mobil');
const shots = option('ekran');
const [part, parts] = (option('parca') ?? '1/1').split('/').map(Number);
const wanted = args.filter((a) => !a.startsWith('--'));
const topics = READY.filter((t) => !wanted.length || wanted.includes(t.id)).filter((_, i) => i % parts === part - 1);
if (shots) fs.mkdirSync(shots, { recursive: true });
const width = mobile ? 390 : 1440;
const problems = [];
const b = await tarayiciAc({ mobile });

// Sayfada çalışan yerleşim denetimi.
const LAYOUT = `(() => {
  const out = [];
  const doc = document.documentElement;
  if (doc.scrollWidth - doc.clientWidth > 1) out.push('yatay taşma ' + (doc.scrollWidth - doc.clientWidth));
  // Çizilmemiş formül ya da kalın yazı işareti ekranda ham kalmasın.
  const walk = document.createTreeWalker(document.querySelector('.mx') ?? document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) { const e = walk.currentNode.parentElement; if (/[$]|[*][*]/.test(walk.currentNode.data) && !e.closest('.katex, style, script')) { out.push('ham işaret: ' + walk.currentNode.data.trim().slice(0, 40)); break; } }
  const spoken = document.querySelector('.mx [aria-label*="$"]'); if (spoken) out.push('ham işaret (aria-label): ' + spoken.getAttribute('aria-label').slice(0, 40));
  for (const svg of [...document.querySelectorAll('.mx-bench svg, .mx-figure')].filter((x) => !x.closest('.katex'))) {
    const box = svg.getBoundingClientRect(); if (!box.width) continue;
    const seen = (e) => { for (let n = e; n && n !== svg; n = n.parentElement) { const c = getComputedStyle(n); if (Number(c.opacity) < 0.05 || c.display === 'none' || c.visibility === 'hidden') return false; } return true; };
    const clipped = (e) => !!e.closest('[clip-path]') || !!e.closest('.may-overflow');
    for (const e of svg.querySelectorAll('text,rect,circle,path,line,polygon,ellipse')) {
      if (e.closest('defs') || clipped(e) || !seen(e)) continue;
      const r = e.getBoundingClientRect(); if (!r.width && !r.height) continue;
      const over = Math.max(box.left - r.left, r.right - box.right, box.top - r.top, r.bottom - box.bottom);
      if (over > 5 && e.getAttribute('fill') !== 'transparent') { out.push(e.tagName + ' ' + (e.textContent || '').slice(0, 24) + ' sahneden ' + Math.round(over) + ' px taşıyor'); if (out.length > 5) return out; }
    }
    const texts = [...svg.querySelectorAll('text')].filter((e) => e.textContent.trim() && seen(e) && !e.closest('.may-overlap')).map((e) => [e.textContent, e.getBoundingClientRect()]);
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const [a, p] = texts[i], [c, q] = texts[j];
      const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
      if (w > 3 && h > 5 && w * h > 0.18 * Math.min(p.width * p.height, q.width * q.height)) { out.push('yazılar üst üste: "' + a.slice(0, 20) + '" / "' + c.slice(0, 20) + '"'); if (out.length > 5) return out; }
    }
  }
  return out;
})()`;

const clickText = (text, scope = '.mx') => b.evalJs(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(scope)} + ' button')].find((x) => x.textContent.includes(${JSON.stringify(text)}) && !x.disabled); if (!e) return false; e.click(); return true; })()`);
const click = (sel) => b.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e || e.disabled) return false; e.click(); return true; })()`);
const count = (sel) => b.evalJs(`document.querySelectorAll(${JSON.stringify(sel)}).length`);
async function inspect(where) {
  await pause(70);
  for (const text of await b.evalJs(LAYOUT)) problems.push(`${where}: ${text}`);
  for (const text of b.errors.splice(0)) problems.push(`${where}: konsol ${text.slice(0, 200)}`);
}
async function capture(name) {
  if (!shots) return;
  const box = await b.evalJs(`(() => { const r = document.querySelector('.mx-grid, .mx-free, .mx-patterns, .mx-hooks, .mx-home')?.getBoundingClientRect(); return r && { x: r.left - 8, y: r.top + scrollY - 8, width: r.width + 16, height: Math.min(r.height + 16, 2600) }; })()`);
  const { data } = await b.cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...box, scale: 1 } });
  fs.writeFileSync(join(shots, `${name}${mobile ? '-m' : ''}.png`), Buffer.from(data, 'base64'));
}
function expect(ok, text) { if (!ok) problems.push(text); }

try {
  await b.cdp('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile });
  await b.goto('/'); await b.login('student');
  // Geçişler anında tamamlanır: her karenin son hali denetlenir.
  await b.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  for (const topic of topics) {
    const data = (await import(`../frontend/src/interactive/math/topics/${topic.id}.js`)).default;
    await b.evalJs(`(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('ivme:matlab:')) localStorage.removeItem(k); })()`);
    await b.goto(topicPath(topic.id));
    await b.wait("document.querySelector('.mx-rail button')");
    for (const [i, stop] of data.stops.entries()) {
      const at = `${topic.id}/${stop.id}${mobile ? ' (mobil)' : ''}`;
      await click(`.mx-rail li:nth-child(${i + 1}) button`);
      await b.wait(`document.querySelector('.mx-rail li:nth-child(${i + 1}) button[aria-current]') && document.querySelector('.mx-guess button')`, 5000);
      await inspect(`${at} tahmin`);
      await click(`.mx-guess button:nth-child(${stop.wonder.answer + 1})`); await pause(40);
      expect(await clickText('Laboratuvarda dene'), `${at}: laboratuvar düğmesi yok`);
      await inspect(`${at} görev`);
      expect(!(await count('.mx-goals li.done')), `${at}: görev kendiliğinden tamamlandı`);
      await capture(`${topic.id}-${i + 1}${stop.id}-1`);
      for (const [k] of (stop.mission.hints ?? []).entries()) { await clickText(`İpucu ${k + 1}`); await pause(30); }
      expect(await clickText('Bana göster'), `${at}: göster düğmesi yok`); await pause(60);
      expect(await b.evalJs("!!document.querySelector('.mx-goals li:last-child.done')"), `${at}: gösterilen durum son görevi tamamlamadı`);
      await inspect(`${at} görev sonu`);
      if (!(await clickText('Nedenini gör →', '.mx-actions'))) await clickText('Görevi geç');
      await pause(60);
      for (let k = 0; k < stop.story.length; k += 1) {
        await inspect(`${at} kare ${k + 1}`);
        if (k < stop.story.length - 1) await clickText('▶▶');
      }
      await capture(`${topic.id}-${i + 1}${stop.id}-2`);
      await clickText('Kancala →'); await inspect(`${at} kanca`);
      expect(await count('.mx-hook'), `${at}: kanca yok`);
      await clickText('Şimdi çöz'); await pause(50);
      const answer = await b.evalJs("Number(document.querySelector('.mx-quiz')?.dataset.answer ?? -1)");
      await click(`.mx-options li:nth-child(${answer + 1}) button`); await pause(60);
      expect(await b.evalJs("!!document.querySelector('.mx-quiz .mx-feedback.ok')"), `${at}: doğru şık kabul edilmedi`);
      await inspect(`${at} soru`);
      if (await count('.mx-figure')) await capture(`${topic.id}-${i + 1}${stop.id}-3`);
    }
    expect(await b.evalJs(`document.querySelectorAll('.mx-rail button.done').length === ${data.stops.length}`), `${topic.id}: duraklar tamamlanmadı`);
    await clickText('Soru kalıpları', '.mx-tabs');
    for (const [k, p] of data.patterns.entries()) { await click(`.mx-patterns nav button:nth-child(${k + 1})`); await inspect(`${topic.id} kalıp ${p.id}`); if (await count('.mx-figure')) await capture(`${topic.id}-k${k + 1}${p.id}`); expect(await count('.mx-options button') >= 3, `${topic.id}/${p.id}: şık yok`); }
    await clickText('Hafıza kancaları', '.mx-tabs'); await pause(40);
    expect(await count('.mx-hooks article') === data.stops.length, `${topic.id}: kanca sayısı`);
    await clickText('Serbest deney', '.mx-tabs');
    for (const k of Object.keys(data.scenes).keys()) { await click(`.mx-free .mx-chips button:nth-child(${k + 1})`); await inspect(`${topic.id} serbest ${Object.keys(data.scenes)[k]}`); }
    if (data.real.length) {
      await clickText('Çıkmış sorular', '.mx-tabs');
      try { await b.wait("document.querySelector('.mx-real img')?.naturalWidth > 50 && document.querySelector('.mx-real .choice')", 8000); } catch { problems.push(`${topic.id}: çıkmış soru görseli açılmadı`); }
      await inspect(`${topic.id} çıkmış`);
    }
    console.log(`${topic.id}: ${data.stops.length} durak gezildi${mobile ? ' (mobil)' : ''}`);
  }
} finally { b.close(); }
if (problems.length) { console.error(`${problems.length} sorun:\n- ${[...new Set(problems)].slice(0, 60).join('\n- ')}`); process.exitCode = 1; } else console.log('Sorun yok.');
