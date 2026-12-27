// Matematik laboratuvarı arayüz turu (gerçek uygulama, yalnız okuma; öğrenci cevabı göndermez).
// Kullanım: node testler/matematik-studyo-ui.mjs [konu …] [--tekrar | --kayit | --cikmis | --tipler | --kodlar] [--mobil] [--ekran=klasör] [--parca=1/4]
// --tekrar: konu durakları yerine laboratuvar girişi ve tekrar sayfası gezilir (kartlar seçilen konulardan kurulur).
// --kayit: ilerleme hesaba yazılıyor mu? Yeni cihaz, iki cihazın birlikte yazması, bağlantı kopması ve yetkisiz rol denenir.
// --cikmis: konulara bağlı bütün ÖSYM sorularının kaydı ve görseli yalnız okunarak, cevaplama ve çözüm akışı sahte cevap ucuyla sınanır.
// --tipler: her soru tipi dört adımıyla gezilir (tanı, mantığı, birlikte çöz, sen çöz); cevaplar sahte uca gider.
//   --metin eklenirse her film karesinin sözü sahnenin canlı cümlesiyle yan yana yazılır (çelişki okuması için).
// --kodlar: tip dosyalarındaki her banka sorusu uygulamadaki soru listesinde var mı, yalnız okunarak denetlenir.
// Laboratuvar kaydı her kipte sahte hesaba gider (lib/lab-fixture.mjs).
// Her durakta tahmin → görev → bütün anlatım kareleri → kanca → soru gezilir; konsol hatası, yatay taşma,
// sahneden taşan çizim, üst üste binen yazı ve ekranda ham kalan $ ya da ** aranır.
import fs from 'node:fs';
import { join } from 'node:path';
import { READY, topicPath } from '../frontend/src/interactive/math/catalog.js';
import { hookKey, quizKey, rate, typeKey } from '../frontend/src/interactive/math/deck.js';
import { buildTypes, parseCode } from '../frontend/src/interactive/math/types.js';
import { RATING } from '../frontend/src/learn/engine/cards.js';
import { ACCOUNT, labFixture } from './lib/lab-fixture.mjs';
import { practiceFixture } from './lib/practice-fixture.mjs';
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
  if (doc.scrollWidth - doc.clientWidth > 1) {
    // Taşıran öğe: sağ kenarı ekranı aşan en içteki kutu.
    const wide = [...document.querySelectorAll('.mx *')].filter((e) => !e.closest('.katex-mathml') && e.getBoundingClientRect().right > doc.clientWidth + 1).at(-1);
    const near = wide?.closest('li, p, button, .lr-math-display, .mx-rule') ?? wide;
    out.push('yatay taşma ' + (doc.scrollWidth - doc.clientWidth) + ' px: ' + (near?.querySelector('annotation')?.textContent ?? near?.textContent ?? '').trim().slice(0, 110));
  }
  // Çizilmemiş formül ya da kalın yazı işareti ekranda ham kalmasın.
  const walk = document.createTreeWalker(document.querySelector('.mx') ?? document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) { const e = walk.currentNode.parentElement; if (/[$]|[*][*]/.test(walk.currentNode.data) && !e.closest('.katex, style, script')) { out.push('ham işaret: ' + walk.currentNode.data.trim().slice(0, 40)); break; } }
  for (const e of document.querySelectorAll('.mx .mx-glyph, .mx .mx-exam, .mx button:not(.choice), .mx a.btn')) if (e.clientWidth && e.scrollWidth - e.clientWidth > 2) { out.push('yazı kutusundan taşıyor: "' + e.textContent.trim().slice(0, 40) + '" ' + (e.scrollWidth - e.clientWidth) + ' px'); break; }
  for (const e of document.querySelectorAll('.mx .lr-math-display')) if (e.scrollWidth - e.clientWidth > 2) { out.push('formül kaydırma istiyor ' + (e.scrollWidth - e.clientWidth) + ' px: ' + (e.querySelector('annotation')?.textContent ?? '').slice(0, 110)); if (out.length > 5) return out; }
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
  const box = await b.evalJs(`(() => { const r = document.querySelector('.mx-grid, .mx-free, .mx-hooks, .mx-home, .mx-review, .mx-realtab, .mx-typepage, .mx-atlas, .mx-spot')?.getBoundingClientRect(); return r && { x: r.left - 8, y: r.top + scrollY - 8, width: r.width + 16, height: Math.min(r.height + 16, 2600) }; })()`);
  // Ekrana sığan alan pencere büyütülmeden çekilir; büyütme, soru görselini görüntüde geçici olarak daraltıyor.
  const beyond = !(await b.evalJs(`scrollY === 0 && innerHeight >= ${box.y + box.height}`));
  const { data } = await b.cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: beyond, clip: { ...box, scale: 1 } });
  fs.writeFileSync(join(shots, `${name}${mobile ? '-m' : ''}.png`), Buffer.from(data, 'base64'));
}
function expect(ok, text) { if (!ok) problems.push(text); }
const read = (sel) => b.evalJs(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? ''`);
const typeFiles = new URL('../frontend/src/interactive/math/types/', import.meta.url);
const codesOf = (id) => JSON.parse(fs.readFileSync(new URL(`kodlar/${id}.json`, typeFiles), 'utf8'));
/** Konunun soru tipleri ve banka soruları. */
const typeData = async (id) => buildTypes((await import(`../frontend/src/interactive/math/types/${id}.js`)).default, codesOf(id));
const topicData = async (id) => (await import(`../frontend/src/interactive/math/topics/${id}.js`)).default;
/** Tarayıcıdaki ve sahte hesaptaki kaydı siler; açık sayfa bellektekini geri yazamaz. */
const clearProgress = () => b.evalJs(`(() => { window.__labClosed = true; for (const k of Object.keys(localStorage)) if (k.startsWith('ivme:matlab:') || k === '${ACCOUNT}') localStorage.removeItem(k); })()`);
/** Soru ve şıkların işaretsiz hali; aynı soru yeniden geldi mi diye karşılaştırılır. */
const face = async () => ((await read('.mx-quiz .mx-stem')) + (await read('.mx-options'))).replace(/[✓✗]/g, '');
async function solve(where, wrongFirst = false) {
  const answer = Number(await b.evalJs("document.querySelector('.mx-quiz')?.dataset.answer ?? -1"));
  if (wrongFirst) { await click(`.mx-options li:nth-child(${answer ? 1 : 2}) button`); await pause(40); expect(await count('.mx-quiz .mx-feedback.bad'), `${where}: yanlış şıkka söz yok`); await inspect(`${where} yanlış`); }
  await click(`.mx-options li:nth-child(${answer + 1}) button`); await pause(50);
  expect(await count('.mx-quiz .mx-feedback.ok'), `${where}: doğru şık kabul edilmedi`);
}
/** Yeni sayılar düğmesi soruyu gerçekten değiştirmeli; az çeşitli soruda aynı metin denk gelebilir, birkaç kez basılır. */
async function freshNumbers(where) {
  const before = await face();
  for (let i = 0; i < 6; i += 1) {
    expect(await clickText('Yeni sayılarla'), `${where}: yeni sayılar düğmesi yok`); await pause(40);
    const after = await face();
    await solve(where);
    if (after !== before) return;
  }
  problems.push(`${where}: "Yeni sayılarla" hep aynı soruyu getiriyor`);
}

/** Bağlı her ÖSYM sorusu bulunmalı, görseli açılmalı; yanlış ve doğru cevaptan sonra çözümü görünmeli. */
async function examQuestions() {
  const used = new Map();
  for (const t of topics) for (const r of (await topicData(t.id)).real) used.set(r.code, `${t.id} ${r.code}`);
  const found = await b.evalJs(`(async () => {
    const list = ${JSON.stringify([...used.keys()])}; const out = [];
    const one = async (code) => {
      const answer = await fetch('/api/questions/code/' + encodeURIComponent(code)); if (!answer.ok) return code + '|soru ' + answer.status;
      const q = await answer.json(); if (!['TYT', 'AYT'].includes(q.examType) || q.subject !== 'Matematik') return code + '|' + q.examType + ' ' + q.subject;
      const size = await new Promise((done) => { const i = new Image(); i.onload = () => done(i.naturalWidth); i.onerror = () => done(0); i.src = '/api/questions/' + q.id + '/image'; });
      if (size < 100) return code + '|görsel ' + size + ' px';
      const practice = await fetch('/api/questions/' + q.id + '/practice'); if (!practice.ok) return code + '|çalışma ' + practice.status;
      const state = await practice.json(); return state.canAnswer || state.correctAnswer || state.attempts?.length ? null : code + '|cevaplanamıyor';
    };
    while (list.length) out.push(...await Promise.all(list.splice(0, 6).map(one)));
    return out.filter(Boolean);
  })()`);
  const lost = new Set(found.map((line) => line.split('|')[0]));
  for (const line of found) { const [code, why] = line.split('|'); problems.push(`${used.get(code)}: ${why}`); }
  // Buradan sonra cevaplar sahte uca gider (doğru şık hep C); öğrenci kaydı oluşmaz.
  await practiceFixture(b);
  if (shots) await b.cdp('Emulation.setDeviceMetricsOverride', { width, height: 2800, deviceScaleFactor: 1, mobile });
  let solved = 0;
  for (const t of topics) {
    const { real } = await topicData(t.id); if (!real.length) continue;
    await b.goto(`${topicPath(t.id)}?bolum=cikmis`); await b.wait("document.querySelector('.mx-realtab .mx-nums button')");
    for (const [i, r] of real.entries()) {
      const where = `${t.id} ${r.code}${mobile ? ' (mobil)' : ''}`; if (lost.has(r.code)) continue;
      await click(`.mx-realtab .mx-nums button:nth-child(${i + 1})`);
      try {
        await b.wait(`document.querySelector('.mx-real')?.dataset.code === ${JSON.stringify(r.code)} && document.querySelector('.mx-real img')?.naturalWidth > 50 && document.querySelector('.mx-real .choice')`, 8000);
        if (r.first) { expect(await clickText('İlk hamle ipucu', '.mx-real'), `${where}: ipucu düğmesi yok`); await inspect(`${where} ipucu`); }
        await choose('A'); await clickText('Cevabımı kontrol et', '.mx-real'); await b.wait("document.querySelector('.mx-real .mx-feedback.bad')", 4000);
        await choose('C'); await clickText('Cevabımı kontrol et', '.mx-real'); await b.wait("document.querySelector('.mx-real .mx-feedback.ok')", 4000);
        await b.wait("document.querySelector('.mx-real .mx-solution li')", 4000);
        expect(await count('.mx-kind button') && await count(`.mx-nums button.done:nth-child(${i + 1})`), `${where}: tip bağlantısı ya da çözüldü işareti yok`);
      } catch (e) { problems.push(`${where}: ${e.message.slice(0, 160)}`); continue; }
      await inspect(`${where} çözüm`); if (i === 0 || wanted.length) await capture(`cikmis-${t.id}-${r.code}`);
      solved += 1;
    }
  }
  console.log(`${used.size} çıkmış sorudan ${used.size - lost.size} tanesi açıldı, ${solved} kez cevaplanıp çözümü görüldü`);
}

const choose = (letter) => b.evalJs(`(() => { const e = [...document.querySelectorAll('.mx-real .choice')].find((x) => x.textContent.trim().startsWith('${letter}')); if (!e || e.disabled) return false; e.click(); return true; })()`);
const picture = (code, box) => b.wait(`document.querySelector('${box}')?.dataset.code === ${JSON.stringify(code)} && document.querySelector('${box} img')?.naturalWidth > 50`, 8000);
/** Sayfadaki banka sorusunu sahte uçta çözer (doğru şık hep C). */
async function solveReal(where, wrongFirst = false) {
  await b.wait("document.querySelector('.mx-real .choice:not(:disabled)')", 8000);
  if (wrongFirst) { await choose('A'); await clickText('Cevabımı kontrol et', '.mx-real'); await b.wait("document.querySelector('.mx-real .mx-feedback.bad')", 4000); await inspect(`${where} yanlış`); }
  await choose('C'); await clickText('Cevabımı kontrol et', '.mx-real'); await b.wait("document.querySelector('.mx-real .mx-feedback.ok')", 4000);
}

/** Film karesinin altında sahnenin söylediği canlı cümle; formüller kaynak yazımıyla. */
const liveText = () => b.evalJs(`(() => { const e = document.querySelector('.mx-whygrid .mx-live')?.cloneNode(true); if (!e) return ''; for (const k of e.querySelectorAll('.katex')) k.replaceWith('$' + (k.querySelector('annotation')?.textContent ?? '') + '$'); return e.textContent.replace(/\\s+/g, ' ').trim(); })()`);
/** Soru tipleri: atlas, hamle tablosu, bakışta tanı turu ve her tipin dört adımı. */
async function typeTour() {
  await practiceFixture(b);
  let toured = 0;
  for (const t of topics) {
    const data = await typeData(t.id);
    const tag = `${t.id}${mobile ? ' (mobil)' : ''}`;
    await clearProgress();
    await b.goto(`${topicPath(t.id)}?bolum=kalip`); await b.wait("document.querySelector('.mx-type')");
    expect(await count('.mx-type') === data.types.length, `${tag}: atlas ${await count('.mx-type')} tip gösteriyor, dosyada ${data.types.length}`);
    await inspect(`${tag} atlas`); await capture(`tip-${t.id}-atlas`);
    await clickText('hamle tablosu'); await inspect(`${tag} tablo`); await capture(`tip-${t.id}-tablo`);
    await clickText('Bakışta tanı'); await b.wait("document.querySelector('.mx-spot .mx-guess button')");
    const round = Number((await read('.mx-spot .mx-tag')).split('/')[1]);
    for (let k = 0; k < round; k += 1) {
      try { await b.wait("document.querySelector('.mx-picture img')?.naturalWidth > 50", 8000); } catch { problems.push(`${tag} tanı ${k + 1}: görsel açılmadı`); }
      expect(await count('.mx-guess button') === 3, `${tag} tanı ${k + 1}: üç hamle yok`);
      await click(`.mx-guess button:nth-child(${(k % 3) + 1})`); await pause(30); expect(await count('.mx-guess button.right') === 1, `${tag} tanı ${k + 1}: doğru hamle tek değil`);
      await inspect(`${tag} tanı ${k + 1}`); await clickText(k + 1 < round ? 'Sıradaki →' : 'Sonucu gör'); await pause(40);
    }
    expect((await read('.mx-end h2')).includes(`/${round}`), `${tag}: tanı turu sonucu yok`); await inspect(`${tag} tanı sonu`);
    for (const [i, type] of data.types.entries()) {
      const at = `${t.id}/${type.id}${mobile ? ' (mobil)' : ''}`;
      try {
        await b.goto(`${topicPath(t.id)}?bolum=kalip&tip=${type.id}`); await b.wait("document.querySelector('.mx-typepage .mx-guess button')");
        await picture(type.sample.code, '.mx-picture'); await inspect(`${at} tanı`);
        await click('.mx-guess button'); await pause(30); await inspect(`${at} hamle`); if (i < 2) await capture(`tip-${t.id}-${type.id}-1`);
        await clickText('Neden böyle?'); await b.wait("document.querySelector('.mx-spark')", 4000); await inspect(`${at} mantığı`);
        const told = async (k) => { if (type.show && args.includes('--metin')) { if (k === 1) await pause(900); console.log(`film ${type.id} ${k} [${type.scene}] ${type.show[k - 1].say}\n     sahne: ${await liveText()}`); } };
        await told(1);
        // Tipin kendi filmi varsa her karesi görülür.
        for (let k = 1; k < (type.show?.length ?? 0); k += 1) { expect(await click('[aria-label="Sonraki kare"]'), `${at}: ${k + 1}. kare yok`); await pause(1100); await inspect(`${at} film ${k + 1}`); await told(k + 1); }
        if (i < 2 || type.show) await capture(`tip-${t.id}-${type.id}-2`);
        await clickText('Birlikte çöz →'); await pause(40);
        for (let k = 0; k < type.sample.steps.length; k += 1) expect(await clickText(`(${k + 1}/${type.sample.steps.length})`), `${at}: ${k + 1}. adım açılmadı`);
        expect(await count('.mx-solution li') === type.sample.steps.length, `${at}: adım sayısı`); await inspect(`${at} birlikte`); if (i < 2) await capture(`tip-${t.id}-${type.id}-3`);
        await clickText('Şimdi sen çöz'); await pause(40);
        const first = type.questions[0];
        if (first) {
          await picture(first.code, '.mx-real'); await inspect(`${at} sen çöz`);
          await solveReal(at, i % 2 === 1); await inspect(`${at} sen çöz sonuç`); if (i < 2) await capture(`tip-${t.id}-${type.id}-4`);
          expect(await clickText('Sıradaki soru', '.mx-real'), `${at}: sıradaki soru düğmesi yok`); await pause(40);
          if (type.questions[1]) await picture(type.questions[1].code, '.mx-real'); else expect(await count('.mx-end'), `${at}: tip bitti yazısı yok`);
        }
        if (type.pattern) { expect(await clickText('∞ Yeni sayılarla'), `${at}: yeni sayılar düğmesi yok`); await pause(40); await solve(`${at} üretici`); await inspect(`${at} üretici`); }
        toured += 1;
      } catch (e) { problems.push(`${at}: ${e.message.slice(0, 160)}`); }
    }
    await b.goto(`${topicPath(t.id)}?bolum=kalip`); await b.wait("document.querySelector('.mx-type')");
    expect(await count('.mx-type.cozuldu') === data.types.filter((x) => x.questions.length).length, `${tag}: çözülen tipler atlasta işaretlenmedi`);
    console.log(`${tag}: ${data.types.length} tip`);
  }
  console.log(`${toured} soru tipi dört adımıyla gezildi`);
}

/** Tip dosyalarındaki bütün kodlar uygulamadaki etkin matematik sorularında bulunmalı. */
async function bankCodes() {
  const wantedCodes = new Map();
  for (const t of topics) for (const text of Object.values(codesOf(t.id))) for (const line of text.split(' ')) wantedCodes.set(parseCode(line).code, t.id);
  const live = new Set(await b.evalJs(`(async () => {
    const out = []; const get = async (exam, page) => {
      for (let k = 0; k < 20; k += 1) { const r = await fetch('/api/questions?subject=Matematik&examType=' + exam + '&size=100&page=' + page); if (r.ok) return r.json(); await new Promise((go) => setTimeout(go, 500)); } // istek sınırına takılırsa bekler
      throw Error('soru listesi okunamadı: ' + exam + ' sayfa ' + page);
    };
    for (const exam of ['TYT', 'AYT']) {
      const first = await get(exam, 0); out.push(...first.content.map((q) => q.code)); const pages = Array.from({ length: first.totalPages - 1 }, (_, i) => i + 1);
      while (pages.length) for (const p of await Promise.all(pages.splice(0, 8).map((n) => get(exam, n)))) out.push(...p.content.map((q) => q.code));
    }
    return out;
  })()`));
  const lost = [...wantedCodes].filter(([code]) => !live.has(code));
  for (const [code, id] of lost.slice(0, 40)) problems.push(`${id}: ${code} uygulamada açık değil`);
  console.log(`${wantedCodes.size} tip sorusundan ${wantedCodes.size - lost.length} tanesi uygulamada açık (bankada ${live.size} matematik sorusu)`);
}

/** Kaydın hesaba gidişi. Hesap sahtedir; bekleme süresi ve hata kodu testten verilir. */
async function accountTour() {
  const tag = `kayıt${mobile ? ' (mobil)' : ''}`;
  const { id } = topics[0]; const { stops } = await topicData(id); const kind = (await typeData(id)).types[0];
  const account = () => b.evalJs(`JSON.parse(localStorage.getItem('${ACCOUNT}'))`);
  const setAccount = (value) => b.evalJs(`localStorage.setItem('${ACCOUNT}', ${JSON.stringify(JSON.stringify(value))})`);
  const saved = (test) => b.wait(`(() => { const row = JSON.parse(localStorage.getItem('${ACCOUNT}')).topics[${JSON.stringify(id)}]; return ${test}; })()`, 9000);
  const step = async (name, run) => { try { await run(); await inspect(`${tag} ${name}`); } catch (e) { problems.push(`${tag} ${name}: ${e.message.slice(0, 200)}`); } };
  const then = Date.now() - 3 * 86400000;
  const row = { revision: 4, state: { stops: { [stops[0].id]: { done: true, at: then } }, types: { [kind.id]: { at: then, q: {} } }, hooks: { [stops[0].id]: { text: 'Öbür cihazda yazdığım kanca', at: then } }, cards: {}, last: { stop: stops[0].id, at: then } } };
  const fresh = async (value) => { await clearProgress(); await setAccount(value); };

  await step('yeni cihazda giriş', async () => {
    await fresh({ delay: 1500, topics: { [id]: row } });
    await b.goto('/interaktif-ogrenme?ders=matematik'); await b.wait("document.querySelector('.mx-hero-main')");
    expect((await read('.mx-hero-main')).includes('Kaydın getiriliyor') && !(await count('.mx-hero-actions a')), `${tag}: kayıt gelmeden devam bağlantısı açık`);
    await inspect(`${tag} beklerken`); await capture('kayit-bekliyor');
    await b.wait("document.querySelector('a.mx-hero-main')?.textContent.startsWith('Kaldığın yerden devam et')", 8000);
    await b.wait("document.querySelector('.mx-hero-count').textContent.includes('hesabında')", 8000);
    expect((await read('.mx-hero-count')).startsWith('1/'), `${tag}: hesaptaki durak girişte sayılmadı`); await capture('kayit-giris');
  });
  await step('yeni cihazda konu', async () => {
    await fresh({ delay: 1200, topics: { [id]: row } });
    await b.goto(topicPath(id)); await b.wait("document.querySelector('.mx-rail button')", 9000);
    expect(await b.evalJs("document.querySelector('.mx-rail li:nth-child(1) button').classList.contains('done') && document.querySelector('.mx-rail li:nth-child(2) button').getAttribute('aria-current') === 'step'"), `${tag}: konu ilk açık durakta açılmadı`);
    await saved(`row.revision === 5 && row.state.last.stop === ${JSON.stringify(stops[1].id)}`);
    const { state } = (await account()).topics[id];
    expect(state.stops[stops[0].id].done && state.hooks[stops[0].id].text === row.state.hooks[stops[0].id].text && !!state.types[kind.id], `${tag}: hesaptaki eski kayıt yeni yazımda kayboldu`);
  });
  await step('iki cihaz birlikte', async () => {
    const other = await account(); const last = stops.at(-1).id; delete other.delay;
    other.topics[id].revision += 1; other.topics[id].state.stops[last] = { done: true, at: Date.now() };
    await setAccount(other); await click('.mx-rail li:nth-child(3) button');
    await saved(`row.revision === 7 && row.state.stops[${JSON.stringify(last)}].done && row.state.last.stop === ${JSON.stringify(stops[2].id)}`);
    await b.wait("document.querySelector('.mx-rail li:last-child button').classList.contains('done')", 4000);
  });
  await step('bağlantı koptu', async () => {
    await setAccount({ ...(await account()), status: 503 }); await click('.mx-rail li:nth-child(1) button');
    await b.wait("document.querySelector('.mx-saved')?.textContent.includes('şimdilik bu cihazda')", 9000); await inspect(`${tag} kopuk`);
    await setAccount({ ...(await account()), status: 0 }); await b.evalJs("dispatchEvent(new Event('online'))");
    await saved(`row.revision === 8 && row.state.last.stop === ${JSON.stringify(stops[0].id)}`); await b.wait("!document.querySelector('.mx-saved')", 4000);
  });
  await step('kayda yetkisi olmayan rol', async () => {
    await fresh({ topics: {}, status: 403 });
    await b.goto(topicPath(id)); await b.wait("document.querySelector('.mx-saved')?.textContent.includes('yalnız bu tarayıcıda')", 9000);
    expect(await count('.mx-rail button') === stops.length, `${tag}: yetkisiz rolde konu açılmadı`);
  });
  console.log(`${tag}: yeni cihaz, iki cihaz, kopuk bağlantı ve yetkisiz rol denendi`);
}

/** Giriş haritası, günü gelen kartlar ve karışık tur. Kayıt yalnız bu betiğin geçici tarayıcı profilinde durur. */
async function reviewTour() {
  const tag = mobile ? ' (mobil)' : '';
  const home = '/interaktif-ogrenme?ders=matematik';
  await practiceFixture(b); // karışık tur ve tip kartları banka sorusu getirir; cevaplar kayda gitmesin
  await clearProgress();
  await b.goto(home); await b.wait("document.querySelector('.mx-home .mx-tile')");
  expect(await count('.mx-home a.mx-tile') === READY.length, `giriş${tag}: konu kutusu sayısı`);
  await inspect(`giriş${tag} boş`); await capture('giris-bos');
  for (const exam of ['TYT', 'AYT']) {
    await b.evalJs(`[...document.querySelectorAll('.mx-map-head label')].find((x) => x.textContent === '${exam}').querySelector('input').click()`); await inspect(`giriş${tag} ${exam}`);
    expect(await count('.mx-home a.mx-tile') === READY.filter((t) => t.exam === exam).length, `giriş${tag}: ${exam} süzgeci`);
  }
  await b.goto(topicPath('tekrar')); await b.wait("document.querySelector('.mx-modes button')");
  expect(await count('.mx-modes button:disabled') === 2, `tekrar${tag}: hiç durak bitmemişken tur açık`);
  await inspect(`tekrar${tag} boş`);
  // Gerçek anahtar adı uygulamadan okunur; kartlar yaklaşık bir ay önce çalışılmış gibi kurulur.
  await b.goto(topicPath(topics[0].id)); await b.wait("Object.keys(localStorage).some((k) => k.startsWith('ivme:matlab:'))");
  const state = { stops: {}, types: {}, hooks: {}, cards: {}, last: { topic: topics[0].id } };
  for (const [i, t] of topics.entries()) {
    const data = await topicData(t.id);
    const stop = data.stops[i % data.stops.length]; const pattern = data.patterns[i % data.patterns.length];
    const then = Date.now() - (30 + (i % 7)) * 86400000;
    state.stops[`${t.id}/${stop.id}`] = { done: true, at: then };
    if (i % 5 === 0) state.hooks[`${t.id}/${stop.id}`] = 'Kendi cümlem: önce bak, sonra yaz.';
    // Dar ekranda bütün kancalar, geniş ekranda konu başına bir kanca; ayrıca birer durak sorusu, soru tipi ve eskiden kalmış kalıp kartı.
    const hooks = (mobile ? data.stops : [stop]).map((x) => hookKey(t.id, x.id));
    const { types } = await typeData(t.id); const kind = types[i % types.length];
    for (const key of [...hooks, quizKey(t.id, stop.id), quizKey(t.id, pattern.id), typeKey(t.id, kind.id)]) state.cards = rate(state.cards, key, RATING.good, then);
  }
  const total = Object.keys(state.cards).length;
  await b.evalJs(`localStorage.setItem(Object.keys(localStorage).find((k) => k.startsWith('ivme:matlab:')), ${JSON.stringify(JSON.stringify(state))})`);
  await b.goto(home); await b.wait("document.querySelector('.mx-home .mx-tile')");
  expect((await read('.mx-hero')).includes(`Bugünkü tekrar: ${total} kart`), `giriş${tag}: bekleyen kart sayısı ${total} değil`);
  await inspect(`giriş${tag} dolu`); await capture('giris-dolu');
  await b.goto(topicPath('tekrar')); await b.wait("document.querySelector('.mx-modes button')");
  let seen = 0;
  for (let round = 1; round < 40 && !(await b.evalJs("document.querySelector('.mx-modes button').disabled")); round += 1) {
    await inspect(`tekrar${tag} seçim`); if (round === 1) await capture('tekrar-secim');
    await click('.mx-modes button'); await b.wait("document.querySelector('.mx-flash, .mx-quiz, .mx-real')");
    const size = Number((await read('.mx-count strong')).split('/')[1]); let clean = size;
    for (let k = 0; k < size; k += 1) {
      const where = `tekrar${tag} tur ${round} kart ${k + 1}`;
      expect((await read('.mx-count strong')) === `${k + 1}/${size}`, `${where}: sayaç ${await read('.mx-count strong')}`);
      expect(await b.evalJs('scrollY < 5'), `${where}: yeni kart sayfanın ortasında açıldı`);
      if (await count('.mx-flash')) {
        await inspect(where); await clickText('Kartı çevir'); await inspect(`${where} arka (${(await read('.mx-hookline')).slice(0, 40)})`);
        if (round === 1 && k < 4) await capture(`tekrar-kanca-${k + 1}`);
        await clickText('Hatırladım', '.mx-rate');
      } else if (await count('.mx-real')) {
        const wrong = k % 5 === 2; if (wrong) clean -= 1;
        await solveReal(where, wrong); await inspect(where); if (round === 1 && k < 6) await capture(`tekrar-tip-${k + 1}`);
        await b.evalJs('scrollTo(0, 400)'); expect(await clickText(k + 1 < size ? 'Sonraki kart' : 'Turu bitir'), `${where}: ilerleme düğmesi yok`);
      } else {
        const wrong = k % 5 === 2; if (wrong) clean -= 1;
        await solve(where, wrong); await inspect(where);
        if (round === 1 && k < 6) await capture(`tekrar-soru-${k + 1}`);
        if (round === 1 && k < 6) await freshNumbers(where);
        await b.evalJs('scrollTo(0, 400)'); expect(await clickText(k + 1 < size ? 'Sonraki kart' : 'Turu bitir'), `${where}: ilerleme düğmesi yok`);
      }
      seen += 1; await pause(60);
    }
    await b.wait("document.querySelector('.mx-end')", 4000);
    expect((await read('.mx-end strong')) === `${clean}/${size}`, `tekrar${tag} tur ${round}: sonuç ${await read('.mx-end strong')}, beklenen ${clean}/${size}`);
    await inspect(`tekrar${tag} bitti`); await clickText('Yeni tur'); await b.wait("document.querySelector('.mx-modes button')");
  }
  expect(seen === total, `tekrar${tag}: ${total} karttan ${seen} tanesi geldi`);
  await clickText('Karışık tur', '.mx-modes'); await b.wait("document.querySelector('.mx-move-first')");
  const size = Number((await read('.mx-count strong')).split('/')[1]);
  for (let k = 0; k < size; k += 1) {
    const where = `karışık${tag} soru ${k + 1}`;
    await b.wait("document.querySelector('.mx-move-first')", 4000); await inspect(where);
    const code = await b.evalJs("document.querySelector('.mx-picture').dataset.code");
    if (k < 2) await capture(`karisik-${k + 1}a`);
    await click('.mx-guess button'); await pause(40);
    expect(await count('.mx-guess button.right') === 1, `${where}: doğru ilk hamle tek değil`);
    await inspect(`${where} hamle`); if (k < 2) await capture(`karisik-${k + 1}b`);
    await clickText('Şimdi çöz'); await pause(40);
    await b.wait("document.querySelector('.mx-real[data-code]')", 4000); expect((await b.evalJs("document.querySelector('.mx-real').dataset.code")) === code, `${where}: çözerken soru değişti`); await solveReal(where);
    await inspect(`${where} çözüm`);
    expect(await clickText(k + 1 < size ? 'Sonraki soru' : 'Turu bitir'), `${where}: ilerleme düğmesi yok`); await pause(60);
  }
  expect((await read('.mx-end strong')) === `${size}/${size}`, `karışık${tag}: sonuç ${await read('.mx-end strong')}, beklenen ${size}/${size}`);
  console.log(`giriş ve tekrar: ${seen} kart, ${size} karışık soru gezildi${tag}`);
}

try {
  await b.cdp('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile });
  await labFixture(b);
  await b.goto('/'); await b.login('student');
  // Geçişler anında tamamlanır: her karenin son hali denetlenir.
  await b.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  if (args.includes('--cikmis')) await examQuestions();
  else if (args.includes('--tekrar')) await reviewTour();
  else if (args.includes('--kayit')) await accountTour();
  else if (args.includes('--tipler')) await typeTour();
  else if (args.includes('--kodlar')) await bankCodes();
  else for (const topic of topics) {
    const data = await topicData(topic.id);
    await clearProgress();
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
    await clickText('Soru tipleri', '.mx-tabs');
    await b.wait("document.querySelector('.mx-type')"); await inspect(`${topic.id} soru tipleri`);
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
