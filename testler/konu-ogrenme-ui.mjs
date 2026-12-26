// Konuyu Öğrenelim uçtan uca arayüz denetimi. Derlenmiş frontend/dist, bellekte çalışan sahte API ile açılır;
// gerçek `ivme` veritabanına yazılmaz. Masaüstü ve mobilde: plan → ön test → bütün bölümler ve kontroller →
// son test → açıklama → ders tamam → ustalık testi → Hatalarım, İlerleme, Ayarlar, harita.
//   node testler/konu-ogrenme-ui.mjs [kavram]        (varsayılan: ilk ders)
//   node testler/konu-ogrenme-ui.mjs --live           (yalnız okuma: çalışan 1010 uygulamasında sayfalar açılır)
//   node testler/konu-ogrenme-ui.mjs --duzey [kavram]  (her bölümde anlatım düzeyi ve günlük hayattan sorgula)
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORKED_EXAMS } from '../frontend/src/learn/content/worked-exams.js';
import { parseLesson } from '../frontend/src/learn/content/parser.js';
import { EVIDENCE } from '../frontend/src/learn/content/kanit/index.js';
import { examScope } from '../frontend/src/learn/content/evidence.js';
import { learnCatalogFixture } from './lib/learn-catalog.mjs';
import { runLaboratory } from './matematik-laboratuvari-ui.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const dist = process.env.IVME_TEST_DIST ? resolve(process.env.IVME_TEST_DIST) : join(ROOT, 'frontend/dist');
const out = process.env.IVME_UI_OUTPUT_DIR ? resolve(process.env.IVME_UI_OUTPUT_DIR) : join(ROOT, 'veri/ui-denetim/konu-ogrenme');
mkdirSync(out, { recursive: true });
const live = process.argv.includes('--live');
const laboratoryOnly = process.argv.includes('--laboratuvar');
const protipsOnly = process.argv.includes('--protip');
const discoveryOnly = process.argv.includes('--kesif');
const guidedOnly = process.argv.includes('--gercek-ornek');
const levelsOnly = process.argv.includes('--duzey');
const contentStatusOnly = process.argv.includes('--icerik-durumu');
const lessonsDir = join(ROOT, 'frontend/src/learn/content/dersler');
const requestedConcept = process.argv.slice(2).find((a) => !a.startsWith('--'));
const conceptId = requestedConcept ?? readdirSync(lessonsDir).filter((n) => n.endsWith('.ders')).sort()[0].replace(/\.ders$/, '');

const db = { events: [], profile: null, seq: 0 };
// TAS-03 kabulü: katalogdaki ad düzeltmesi aynı kimlikle haritada, kavram ve ders sayfasında görünür.
const lessonCategories = parseLesson(readFileSync(join(lessonsDir, `${conceptId}.ders`), 'utf8'), conceptId).categories;
const RENAMED_ROW = lessonCategories[0].split('.').pop();
const RENAMED_TOPIC = 'Katalogda düzeltilmiş konu adı (UI testi)';
const catalog = learnCatalogFixture(ROOT, c => c.id.split('.').pop() === RENAMED_ROW ? { ...c, topic: RENAMED_TOPIC } : c);
const LETTERS = 'ABCDE';
const svg = (text) => `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="260"><rect width="720" height="260" fill="white" stroke="black"/><text x="30" y="120" font-size="28">${text}</text><text x="30" y="170" font-size="20">A) 1  B) 2  C) 3  D) 4  E) 5</text></svg>`;

const server = live ? null : createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const body = await new Promise((done) => { let data = ''; req.on('data', (c) => { data += c; }); req.on('end', () => done(data ? JSON.parse(data) : null)); });
  const json = (value, status = 200) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(value)); };
  const p = url.pathname;
  if (p === '/api/auth/me') return json({ id: 7, username: 'student', role: 'USER', contactComplete: true, approved: true });
  if (p === '/api/auth/activity') { res.writeHead(204); return res.end(); }
  if (p === '/api/exam-tracks') return json({ currentId: 'yks', tracks: [{ id: 'yks', name: 'YKS', family: 'YKS', status: 'ACTIVE', sections: [], readyFeatures: [] }] });
  if (p.startsWith('/api/preferences/')) return json({ value: req.method === 'PUT' ? body?.value : p.endsWith('question-image-fit') });
  if (p === '/api/konu-ogrenme' && req.method === 'GET') return json({ profile: db.profile, events: db.events, serverNow: new Date().toISOString() });
  if (p === '/api/konu-ogrenme/profile' && req.method === 'PUT') {
    if ((db.profile?.revision ?? null) !== (body.revision ?? null)) return json({ hata: 'Ayarlar başka bir pencerede değişmiş.' }, 409);
    db.profile = { settings: body.settings, revision: (db.profile?.revision ?? 0) + 1, updatedAt: new Date().toISOString() };
    return json(db.profile);
  }
  if (p === '/api/konu-ogrenme/events' && req.method === 'POST') {
    const saved = body.events.map((event) => {
      assert.notEqual(event.itemType, 'bank', 'banka cevabı /events ile gönderilmemeli');
      const existing = db.events.find((e) => e.id === event.id);
      if (existing) return existing;
      const stored = { ...event, seq: ++db.seq };
      db.events.push(stored);
      return stored;
    });
    return json({ events: saved });
  }
  if (p === '/api/konu-ogrenme/bank-answer' && req.method === 'POST') {
    const event = body.event;
    const correctAnswer = LETTERS[event.questionId % 5];
    const existing = db.events.find((e) => e.id === event.id);
    const stored = existing ?? { ...event, correct: event.chosen === correctAnswer, correctAnswer, seq: ++db.seq };
    if (!existing) db.events.push(stored);
    return json({ event: stored, correct: stored.correct, correctAnswer, hasSolution: true });
  }
  const image = p.match(/^\/api\/questions\/(\d+)\/(image|solution-image)$/);
  if (image) { res.writeHead(200, { 'Content-Type': 'image/svg+xml' }); return res.end(svg(`${image[2] === 'image' ? 'Soru' : 'Çözüm'} ${image[1]}`)); }
  if (p === '/api/learning-resources/metadata') return json(catalog);
  if (p.startsWith('/api/')) return json(null);
  const path = resolve(dist, `.${decodeURIComponent(p)}`);
  const file = path.startsWith(dist + sep) && extname(path) && existsSync(path) ? path : join(dist, 'index.html');
  const types = { '.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.json': 'application/json' };
  res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
});
if (server) await new Promise((done) => server.listen(0, '127.0.0.1', done));
if (server) process.env.IVME_URL = `http://127.0.0.1:${server.address().port}`;
const { tarayiciAc, pause } = await import('./lib/tarayici.mjs');

const report = { concept: conceptId, live, runs: [] };
const click = (selector, text) => `(async () => { for (let i = 0; i < 200 && document.querySelector('.lr-save-boundary:disabled'); i++) await new Promise(r => setTimeout(r, 50)); const el = [...document.querySelectorAll(${JSON.stringify(selector)})].find((e) => !e.matches(':disabled') && ${text ? `e.textContent.includes(${JSON.stringify(text)})` : 'true'}); if (!el) return false; el.scrollIntoView({ block: 'center' }); el.click(); return true; })()`;

async function run(mobile) {
  const browser = await tarayiciAc({ mobile });
  const { evalJs, wait, goto, screenshot, errors, failedRequests, login } = browser;
  const shot = (name) => screenshot(join(out, `${mobile ? 'mobil' : 'masaustu'}-${name}.png`));
  const overflow = () => evalJs('document.documentElement.scrollWidth > document.documentElement.clientWidth + 2');
  const steps = [];
  try {
    if (live) {
      await login('student');
      // Girişten önceki beklenen 401 yalnız kimlik kontrolüdür. Giriş sonrası 401 hatadır.
      for (let i = failedRequests.length - 1; i >= 0; i--) {
        const f = failedRequests[i];
        if ((f.status === 401 && new URL(f.url).pathname === '/api/auth/me') || new URL(f.url).pathname === '/favicon.ico') failedRequests.splice(i, 1);
      }
    }
    await goto('/konuyu-ogrenelim');
    await wait('document.body.innerText.includes("Bugünün planı")', 30000);
    await shot('bugun');
    steps.push({ step: 'bugun', overflow: await overflow() });
    if (live) {
      for (const path of ['/konuyu-ogrenelim/harita', `/konuyu-ogrenelim/konu/${conceptId}`, `/konuyu-ogrenelim/ders/${conceptId}`, '/konuyu-ogrenelim/hatalarim', '/konuyu-ogrenelim/ilerleme', '/konuyu-ogrenelim/ayarlar']) {
        await goto(path);
        await wait('document.querySelector("main h1, main h2")', 30000);
        await pause(400);
        steps.push({ step: path, overflow: await overflow() });
        await shot(path.split('/').filter(Boolean).slice(1).join('-') || 'kok');
      }
      return { mobile, steps, errors: [...errors], failedRequests: [...failedRequests] };
    }

    const renamedVisible = `document.querySelector(".lr-catalog-topics")?.innerText.includes(${JSON.stringify(RENAMED_TOPIC)})`;
    await goto(`/konuyu-ogrenelim/konu/${conceptId}`);
    await wait(renamedVisible, 20000);
    await goto('/konuyu-ogrenelim/harita');
    await wait(`document.querySelector(".lr-map")?.innerText.includes(${JSON.stringify(RENAMED_TOPIC)})`, 20000);
    assert.equal(await evalJs('[...document.querySelectorAll(".lr-unit h2")].some((h) => h.innerText.includes("bulunamayan"))'), false, 'her ders katalog ünitesine yerleşir');
    steps.push({ step: 'katalog-adi', renamed: RENAMED_TOPIC });
    await goto(`/konuyu-ogrenelim/ders/${conceptId}`);
    await wait('document.querySelector(".lr-intro")');
    await wait(renamedVisible, 20000);
    await shot('ders-giris');
    assert.ok(await evalJs(click('.lr-intro .btn-primary')));
    // Ön test: şık → güven; cevap gösterilmez.
    for (let i = 0; i < 6; i += 1) {
      if (await evalJs('document.body.innerText.includes("Derse geç")')) break;
      await wait('[...document.querySelectorAll(".lr-choice")].some((c) => !c.disabled)');
      await evalJs(click('.lr-choice'));
      await wait('document.querySelector(".lr-confidence")');
      await evalJs(click('.lr-confidence button', 'Emin değilim'));
      await pause(150);
    }
    assert.ok(await evalJs(click('button', 'Derse geç')));
    let sections = 0;
    for (let guard = 0; guard < 40; guard += 1) {
      await wait('document.querySelector(".lr-section, .lr-break, .lr-compare, .lr-pretest-item")');
      if (await evalJs('Boolean(document.querySelector(".lr-break"))')) {
        await shot('oturum-arasi');
        await evalJs(click('.lr-break button', 'Sonraki oturuma'));
        continue;
      }
      if (!(await evalJs('Boolean(document.querySelector(".lr-section"))'))) break;
      sections += 1;
      await wait('!document.querySelector(".lr-save-boundary:disabled")');
      // Bölümdeki bütün kontrolleri cevapla.
      await evalJs(`(async () => {
        const wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const setValue = (input, value) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); };
        for (const check of document.querySelectorAll('.lr-check')) {
          const choice = [...check.querySelectorAll('.lr-choice')].find((c) => !c.disabled);
          if (!choice) continue;
          choice.click(); await wait(80); for (let i = 0; i < 200 && document.querySelector('.lr-save-boundary:disabled'); i++) await wait(50);
          const sure = [...check.querySelectorAll('.lr-confidence button')].find((b) => b.textContent.includes('Eminim'));
          sure?.click(); await wait(80); for (let i = 0; i < 200 && document.querySelector('.lr-save-boundary:disabled'); i++) await wait(50);
        }
        for (const fill of document.querySelectorAll('.lr-fill')) {
          const input = fill.querySelector('input:not(:disabled)'); if (!input) continue;
          setValue(input, '12'); await wait(50);
          [...fill.querySelectorAll('button')].find((b) => b.textContent.includes('Kontrol'))?.click(); await wait(80); for (let i = 0; i < 200 && document.querySelector('.lr-save-boundary:disabled'); i++) await wait(50);
        }
        for (const box of document.querySelectorAll('.lr-sort, .lr-match')) {
          for (const row of box.querySelectorAll('li')) { row.querySelector('button:not(:disabled)')?.click(); await wait(20); }
          [...box.querySelectorAll('button')].find((b) => b.textContent.includes('Kontrol'))?.click(); await wait(80); for (let i = 0; i < 200 && document.querySelector('.lr-save-boundary:disabled'); i++) await wait(50);
        }
        for (const box of document.querySelectorAll('.lr-order')) {
          [...box.querySelectorAll('button')].find((b) => b.textContent.includes('Kontrol'))?.click(); await wait(80); for (let i = 0; i < 200 && document.querySelector('.lr-save-boundary:disabled'); i++) await wait(50);
        }
        for (const step of document.querySelectorAll('.lr-step-hidden button')) { step.click(); await wait(20); }
        for (const button of document.querySelectorAll('.lr-reveal button, .lr-why-btn')) { button.click(); await wait(20); }
      })()`);
      await pause(200);
      if (sections === 1) await shot('bolum-1');
      if (!(await evalJs('Boolean([...document.querySelectorAll(".lr-section-nav .btn-primary")].find((b) => !b.disabled))'))) {
        const blocked = await evalJs('document.querySelector(".lr-section-nav").innerText');
        throw Error(`Devam açılmadı (bölüm ${sections}): ${blocked}`);
      }
      steps.push({ step: `bolum-${sections}`, overflow: await overflow() });
      await evalJs(click('.lr-section-nav .btn-primary'));
      await pause(250);
    }
    assert.ok(sections >= 3, `en az 3 bölüm gezilmeliydi (${sections})`);
    // Son test (cevaplı) → karşılaştırma
    for (let i = 0; i < 6; i += 1) {
      if (await evalJs('Boolean(document.querySelector(".lr-compare"))')) break;
      await wait('[...document.querySelectorAll(".lr-choice")].some((c) => !c.disabled)');
      await evalJs(click('.lr-choice'));
      await wait('document.querySelector(".lr-confidence")');
      await evalJs(click('.lr-confidence button', 'Eminim'));
      await pause(150);
    }
    await shot('son-test');
    assert.ok(await evalJs(click('.lr-compare button', 'Devam')));
    await wait('document.querySelector(".lr-explain-box")');
    await evalJs(`(() => { const box = document.querySelector('.lr-explain-box'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, 'İki tek sayıda açıkta kalan iki birim eşleşir; terim sayısında başlangıcı da sayarız.'); box.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    assert.ok(await evalJs(click('button', 'Ana noktalarla')));
    await wait('document.querySelector(".lr-keypoints")');
    await evalJs(`document.querySelectorAll('.lr-kp-rate button:first-child').forEach((b) => b.click())`);
    await shot('ana-noktalar');
    assert.ok(await evalJs(click('button', 'Dersi tamamla')));
    await wait('document.querySelector(".lr-done")');
    await shot('ders-tamam');
    await pause(1200);
    const after = await evalJs(`fetch('/api/konu-ogrenme').then((r) => r.json())`);
    assert.ok(after.events.some((e) => e.kind === 'lesson' && e.action === 'complete' && e.conceptId === conceptId), 'ders tamam olayı kaydedilmeli');
    assert.ok(after.events.some((e) => e.context === 'pretest') && after.events.some((e) => e.context === 'posttest'), 'ön/son test denemeleri kaydedilmeli');
    // TAS-04: sunucu puanlaması için şıklı soruda `chosen`, diğer etkileşimli öğelerde `response` gönderilir.
    const answerKeys = JSON.parse(readFileSync(join(ROOT, 'backend/src/main/resources/learn/answer-keys.json'), 'utf8')).lessonItems;
    for (const event of after.events.filter((e) => e.itemType === 'lesson_q' && answerKeys[e.itemId])) {
      if (answerKeys[event.itemId].type === 'choice') assert.match(String(event.chosen ?? ''), /^[A-E]$/, `${event.itemId} şıkkı`);
      else assert.ok(event.response !== undefined && event.response !== null, `${event.itemId} cevap gövdesi`);
    }
    steps.push({ step: 'ders', sections, events: after.events.length });

    await goto(`/konuyu-ogrenelim/konu/${conceptId}`);
    await wait('document.querySelector(".lr-concept-head")');
    await shot('konu');
    const masteryLink = await evalJs(click('.lr-concept-head a.btn-primary', 'Ustalık testi'));
    assert.ok(masteryLink, 'ders bitince kavram sayfası ustalık testini önermeli');
    await wait('document.querySelector(".lr-runner, .lr-result") || document.body.innerText.includes("uygun soru bulunamadı")', 30000);
    let answered = 0;
    for (let guard = 0; guard < 12; guard += 1) {
      if (!(await evalJs('Boolean(document.querySelector(".lr-runner"))'))) break;
      const bank = await evalJs('Boolean(document.querySelector(".lr-runner .choices"))');
      if (bank) {
        await evalJs(click('.lr-runner .choice', 'B'));
      } else {
        await evalJs(click('.lr-runner .lr-choice'));
      }
      await wait('document.querySelector(".lr-runner .lr-confidence")');
      await evalJs(click('.lr-runner .lr-confidence button', 'Eminim'));
      await wait('document.querySelector(".lr-runner .lr-feedback")', 15000);
      if (answered === 0) await shot('ustalik-soru');
      answered += 1;
      await evalJs(click('.lr-runner .lr-section-nav .btn-primary'));
      await pause(250);
    }
    await wait('document.querySelector(".lr-result") || document.body.innerText.includes("uygun soru bulunamadı")', 15000);
    await shot('ustalik-sonuc');
    steps.push({ step: 'ustalik', answered });

    for (const [path, name, ready] of [
      ['/konuyu-ogrenelim/hatalarim', 'hatalarim', 'document.body.innerText.includes("Bütün hatalar")'],
      ['/konuyu-ogrenelim/ilerleme', 'ilerleme', 'document.querySelector(".ag-root-wrapper")'],
      ['/konuyu-ogrenelim/ilerleme?sekme=kalibrasyon', 'kalibrasyon', 'document.querySelector(".lr-chart")'],
      ['/konuyu-ogrenelim/ilerleme?sekme=tahmin', 'tahmin', 'document.querySelector(".lr-forecast")'],
      ['/konuyu-ogrenelim/harita', 'harita', 'document.querySelector(".lr-concepts")'],
      ['/konuyu-ogrenelim', 'bugun-sonra', 'document.body.innerText.includes("Bugünün planı")'],
    ]) {
      await goto(path);
      await wait(ready, 20000);
      await pause(300);
      steps.push({ step: name, overflow: await overflow() });
      await shot(name);
    }
    await goto('/konuyu-ogrenelim/ayarlar');
    await wait('document.querySelector(".lr-form")');
    await evalJs(`(() => { const input = document.querySelector('.lr-form input[type=number]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '150'); input.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    assert.ok(await evalJs(click('.lr-form button[type=submit]')));
    await wait('document.body.innerText.includes("Kaydedildi")');
    await shot('ayarlar');
    assert.equal(db.profile.settings.dailyMinutes, 150);
    return { mobile, steps, errors: [...errors], failedRequests: [...failedRequests].filter((f) => !f.url?.includes('favicon')) };
  } catch (error) {
    await shot('hata').catch(() => {});
    return { mobile, steps, failure: error.message, page: await evalJs('location.pathname + " :: " + document.body.innerText.slice(0, 600)').catch(() => ''), errors: [...errors], failedRequests: [...failedRequests] };
  } finally {
    browser.close();
  }
}

async function runProtips(mobile) {
  assert.ok(!live, '--protip sahte API ile çalışır; gerçek öğrenci kayıtlarına yazılmaz');
  const browser = await tarayiciAc({ mobile });
  const { goto, wait, evalJs, screenshot, errors, failedRequests } = browser;
  const steps = [];
  const tips = JSON.parse(readFileSync(join(ROOT, 'frontend/src/learn/content/video-protips.json'), 'utf8')).tips.filter((t) => t.conceptId === conceptId);
  const lesson = parseLesson(readFileSync(join(lessonsDir, `${conceptId}.ders`), 'utf8'), conceptId);
  const checkVisible = async (expected, step) => {
    await wait(`document.querySelectorAll('.lr-video-protip').length === ${expected.length}`);
    assert.equal(await evalJs('document.querySelectorAll(".lr-video-protip-review").length'), expected.length);
    for (const tip of expected) {
      const card = `document.querySelector('[data-protip-id="${tip.id}"]')`;
      assert.equal(await evalJs(`${card}.querySelector('.lr-video-protip-review').textContent`), 'Öğretmen kontrolü bekliyor');
      assert.ok(await evalJs(`${card}.textContent.includes(${JSON.stringify(tip.condition)})`));
      const link = new URL(await evalJs(`${card}.querySelector('a').href`));
      assert.equal(link.searchParams.get('v'), tip.source.providerId.slice(8));
      assert.equal(link.searchParams.get('t'), `${Math.floor(tip.source.startSeconds)}s`);
      await evalJs(`${card}.querySelector('summary').click()`);
      assert.equal(await evalJs(`${card}.querySelector('details').open`), true);
      assert.ok(await evalJs(`${card}.innerText.includes(${JSON.stringify(tip.counterexample)})`));
      await evalJs(`${card}.querySelector('summary').click()`);
    }
    const overflow = await evalJs('document.documentElement.scrollWidth > document.documentElement.clientWidth + 2');
    steps.push({ step, tips: expected.length, overflow });
    await evalJs('document.querySelector(".lr-video-protips").scrollIntoView({block:"start"})');
    await screenshot(join(out, `${mobile ? 'mobil' : 'masaustu'}-protip-${step}.png`));
  };
  try {
    assert.ok(tips.length, 'hedef konuda protip bulunamadı');
    const before = db.events.length;
    await goto(`/konuyu-ogrenelim/konu/${conceptId}#video-protips`);
    await checkVisible(tips, 'konu');
    assert.equal(db.events.length, before, 'konuda protip okumak öğrenme olayı üretmemeli');
    // İlgili bölüm ve ilgisiz bölüm için ilerleme yalnız sahte API'de kurulur.
    for (const sectionId of [...new Set(tips.flatMap((t) => t.sectionIds)), lesson.sections[0].id]) {
      const index = lesson.sections.findIndex((s) => s.id === sectionId);
      db.events = [{ id: `protip-open-${sectionId}`, seq: ++db.seq, at: new Date().toISOString(), kind: 'lesson', action: 'open', conceptId }];
      for (let i = 0; i < index; i++) db.events.push({ id: `protip-${sectionId}-${i}`, seq: ++db.seq, at: new Date().toISOString(), kind: 'lesson', action: 'section', conceptId, sectionId: lesson.sections[i].id, nextSectionId: lesson.sections[i + 1].id, ms: 1 });
      const count = db.events.length;
      await goto(`/konuyu-ogrenelim/ders/${conceptId}`);
      await wait(`document.querySelector('.lr-section h2')?.innerText.includes(${JSON.stringify(lesson.sections[index].title)})`);
      const expected = tips.filter((t) => t.sectionIds.includes(sectionId));
      if (expected.length) await checkVisible(expected, sectionId);
      else assert.equal(await evalJs('document.querySelectorAll(".lr-video-protip").length'), 0, 'ilgisiz bölümde ipucu gösterilmemeli');
      assert.equal(db.events.length, count, 'protip açmak/okumak öğrenme veya onay olayı üretmemeli');
    }
    // Sızma denetimi: kendi protipi olmayan bir konu seçilir (protip kapsamı genişledikçe sabit konu yanlış alarm verir).
    const withTips = new Set(JSON.parse(readFileSync(join(ROOT, 'frontend/src/learn/content/video-protips.json'), 'utf8')).tips.map((t) => t.conceptId));
    const other = readdirSync(join(ROOT, 'frontend/src/learn/content/dersler')).map((f) => f.replace(/\.ders$/, '')).find((id) => !withTips.has(id));
    await goto(`/konuyu-ogrenelim/konu/${other}`);
    await wait('document.querySelector(".lr-concept-page")');
    assert.equal(await evalJs('document.querySelectorAll(".lr-video-protip").length'), 0, 'başka konuya ipucu sızmamalı');
    return { mobile, steps, errors: [...errors], failedRequests: [...failedRequests].filter((f) => !f.url?.includes('favicon')) };
  } catch (error) {
    await screenshot(join(out, `${mobile ? 'mobil' : 'masaustu'}-protip-hata.png`));
    return { mobile, steps, failure: error.message, errors: [...errors], failedRequests: [...failedRequests] };
  } finally { browser.close(); }
}

async function runDiscoveries(mobile) {
  const browser = await tarayiciAc({ mobile });
  const { goto, wait, evalJs, screenshot, errors, failedRequests } = browser;
  const steps = [];
  try {
    const discoveries = readdirSync(lessonsDir).filter((f) => f.endsWith('.ders') && (!requestedConcept || f === requestedConcept + '.ders')).flatMap((file) => {
      const lesson = parseLesson(readFileSync(join(lessonsDir, file), 'utf8'));
      return lesson.sections.flatMap((section, index) => section.blocks.filter((b) => b.type === 'exploration').map((b) => ({ lesson, index, id: b.conceptId })));
    });
    for (const { lesson, index, id } of discoveries) {
      db.events = [{ id: 'open-'+id, seq: ++db.seq, at: new Date().toISOString(), kind: 'lesson', action: 'open', conceptId: lesson.id }];
      for (let i = 0; i < index; i++) db.events.push({ id: id+'-'+i, seq: ++db.seq, at: new Date().toISOString(), kind: 'lesson', action: 'section', conceptId: lesson.id, sectionId: lesson.sections[i].id, nextSectionId: lesson.sections[i+1].id, ms: 1 });
      await goto(`/konuyu-ogrenelim/ders/${lesson.id}`);
      await wait('document.querySelector(".lm-lab")');
      assert.equal(await evalJs('document.querySelector(".lr-reader-tools button[aria-pressed=true]").textContent'), 'Temelden');
      await evalJs(`(async () => {
        const pause = (ms) => new Promise((r) => setTimeout(r, ms));
        for (const input of document.querySelectorAll('.lm-control input, .lm-control select')) {
          const proto = input.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
          const value = input.tagName === 'SELECT' ? input.options[input.options.length - 1].value : input.max;
          Object.getOwnPropertyDescriptor(proto, 'value').set.call(input, value);
          input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
          await pause(20);
        }
      })()`);
      if (id === 'esitsizlik-bolge') {
        await evalJs(`(async () => {
          const inputs = [...document.querySelectorAll('.lm-control input')];
          for (const input of inputs.slice(0, 2)) {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '1');
            input.dispatchEvent(new Event('input', { bubbles: true }));
            await new Promise(r => setTimeout(r, 30));
          }
        })()`);
        assert.ok(await evalJs('document.querySelector(".lm-lab").textContent.includes("153")'), 'x+y≤16 için 153 nokta görünmeli');
      }
      assert.ok(await evalJs('document.querySelector(".lm-observation").textContent.length > 40'));
      assert.ok(!(await evalJs('Boolean(document.querySelector(".katex-error"))')), `${id} formül hatası`);
      await evalJs(click('.lm-zoom-button'));
      await wait('document.querySelector("dialog[open]")');
      await evalJs(click('dialog[open] button', 'Kapat'));
      assert.equal(await evalJs('Boolean(document.querySelector("dialog[open]"))'), false);
      if (requestedConcept || ['rasyonel-sayilar', 'birinci-derece-denklemler', 'carpanlara-ayirma', 'temel-kavramlar'].includes(id)) {
        await evalJs('document.querySelector(".lm-exploration").scrollIntoView({ block: "start" })');
        await screenshot(join(out, `${mobile ? 'mobil' : 'masaustu'}-kesif-${id}.png`));
        await evalJs('document.querySelector(".lm-lab").scrollIntoView({ block: "start" })');
        await screenshot(join(out, `${mobile ? 'mobil' : 'masaustu'}-kesif-lab-${id}.png`));
      }
      await evalJs(click('.lm-phases button', 'Birlikte'));
      await wait('document.querySelector(".lm-reasoning li")');
      for (let i = 0; i < 6; i++) {
        if (!(await evalJs(click('.lm-phase .btn-primary', 'Sonraki adım')))) break;
        await pause(25);
      }
      assert.ok(await evalJs('document.querySelectorAll(".lm-reasoning li").length >= 3'));
      await evalJs(click('.lm-phase .btn-primary', 'Benzer'));
      await wait('document.querySelector(".lm-transfer-options")');
      await evalJs(click('.lm-transfer-options button'));
      await evalJs(click('.lm-transfer .btn-primary', 'kontrol'));
      await wait('document.querySelector(".lm-transfer .lr-feedback")');
      steps.push({ step: id, overflow: await evalJs('document.documentElement.scrollWidth > document.documentElement.clientWidth + 2') });
    }
    return { mobile, steps, errors: [...errors], failedRequests: [...failedRequests].filter((f) => !f.url?.includes('favicon')) };
  } catch (error) {
    await screenshot(join(out, `${mobile ? 'mobil' : 'masaustu'}-kesif-hata.png`));
    return { mobile, steps, failure: error.message, page: await evalJs('location.pathname'), errors: [...errors], failedRequests: [...failedRequests] };
  } finally { browser.close(); }
}

async function runGuided(mobile) {
  const browser = await tarayiciAc({ mobile });
  const { goto, wait, evalJs, screenshot, errors, failedRequests } = browser;
  const steps = [];
  try {
    for (const [code, guide] of Object.entries(WORKED_EXAMS)) {
      if (guide.teachingRole === 'independent') continue;
      if (requestedConcept && guide.conceptId !== requestedConcept) continue;
      const lesson = parseLesson(readFileSync(join(lessonsDir, `${guide.conceptId}.ders`), 'utf8'), guide.conceptId);
      const section = lesson.sections.findIndex((s) => s.blocks.some((b) => b.code === code));
      // Bir bölümde birden çok çıkmış soru olabilir; sınanan soru bölümdeki sırasıyla seçilir.
      const nth = lesson.sections[section].blocks.filter((b) => b.type === 'past_question').findIndex((b) => b.code === code);
      const EX = `document.querySelectorAll(".lr-guided-exam")[${nth}]`;
      db.events = [{ id: `open-${code}`, seq: ++db.seq, at: new Date().toISOString(), kind: 'lesson', action: 'open', conceptId: guide.conceptId }];
      for (let i = 0; i < section; i++) db.events.push({ id: `${code}-${i}`, seq: ++db.seq, at: new Date().toISOString(), kind: 'lesson', action: 'section', conceptId: guide.conceptId, sectionId: lesson.sections[i].id, nextSectionId: lesson.sections[i + 1].id, ms: 1 });
      await goto(`/konuyu-ogrenelim/ders/${guide.conceptId}`);
      await wait(`${EX}?.querySelector(".image-btn img")?.naturalWidth > 0`);
      const before = db.events.length;
      assert.equal(await evalJs('Boolean(document.querySelector(".lm-exam-conclusion"))'), false, 'cevap başlangıçta görünmemeli');
      await evalJs(`${EX}.scrollIntoView({block:"start"})`);
      const width = await evalJs(`${EX}.querySelector(".image-btn img").getBoundingClientRect().width`);
      assert.ok(width > (mobile ? 200 : 400), `${code}: özgün soru çok küçük (${width})`);
      for (let i = 0; i < guide.steps.length; i++) {
        assert.ok(await evalJs(`(() => { const b = ${EX}.querySelector(".btn-primary"); if (!b) return false; b.click(); return true; })()`));
        await pause(40);
      }
      await wait(`${EX}.querySelector(".lm-exam-conclusion")`);
      assert.ok(await evalJs(`${EX}.querySelector('.lm-exam-conclusion').textContent.includes(${JSON.stringify(guide.result)})`), `${code}: sonuç metni`);
      assert.ok(await evalJs(`${EX}.querySelector('.lm-exam-conclusion a.btn-secondary').href.includes('tip=${guide.archetype}')`), `${code}: benzer soru bağlantısı`);
      assert.ok(!(await evalJs('Boolean(document.querySelector(".katex-error"))')));
      assert.equal(db.events.length, before, 'rehberli çözüm puan/deneme olayı üretmemeli');
      await evalJs(`${EX}.querySelector(".lm-exam-conclusion").scrollIntoView({block:"center"})`);
      await screenshot(join(out, `${mobile ? 'mobil' : 'masaustu'}-gercek-${code}.png`));
      steps.push({ step: code, width, overflow: await evalJs('document.documentElement.scrollWidth > document.documentElement.clientWidth + 2') });
    }
    return { mobile, steps, errors: [...errors], failedRequests: [...failedRequests].filter((f) => !f.url?.includes('favicon')) };
  } catch (error) {
    await screenshot(join(out, `${mobile ? 'mobil' : 'masaustu'}-gercek-hata.png`));
    return { mobile, steps, failure: error.message, page: await evalJs('location.pathname'), errors: [...errors], failedRequests: [...failedRequests] };
  } finally { browser.close(); }
}

async function runLevels(mobile) {
  const browser = await tarayiciAc({ mobile });
  const { goto, wait, evalJs, screenshot, errors, failedRequests } = browser;
  const steps = [];
  const LABELS = { L1: 'Temelden', L2: 'Bağlantıları kur', L3: 'Derinleş' };
  try {
    const lesson = parseLesson(readFileSync(join(lessonsDir, `${conceptId}.ders`), 'utf8'), conceptId);
    for (const [index, section] of lesson.sections.entries()) {
      const leveled = section.blocks.find((b) => b.type === 'leveled');
      const inquiries = section.blocks.filter((b) => b.type === 'inquiry');
      if (!leveled && !inquiries.length) continue;
      db.events = [{ id: `open-l-${index}`, seq: ++db.seq, at: new Date().toISOString(), kind: 'lesson', action: 'open', conceptId }];
      for (let i = 0; i < index; i++) db.events.push({ id: `l-${index}-${i}`, seq: ++db.seq, at: new Date().toISOString(), kind: 'lesson', action: 'section', conceptId, sectionId: lesson.sections[i].id, nextSectionId: lesson.sections[i + 1].id, ms: 1 });
      await goto(`/konuyu-ogrenelim/ders/${conceptId}`);
      await wait('document.querySelector(".lr-section .lr-reader-tools")');
      assert.ok(await evalJs(`document.querySelector('.lr-section-head h2').textContent.includes(${JSON.stringify(section.title.replace(/\$[^$]*\$/g, '').slice(0, 12))})`), `${section.id}: yanlış bölüm açıldı`);
      const before = db.events.length;
      const pilotEvidence = EVIDENCE[conceptId];
      if (pilotEvidence) {
        await wait('!document.querySelector(".lr-save-boundary:disabled")');
        await evalJs('document.querySelector(".lr-pilot-sources summary").click()');
        const pages = [...new Set(pilotEvidence.sections[section.id].claims.map((id) => pilotEvidence.claims[id].page))];
        assert.deepEqual(await evalJs('[...document.querySelectorAll(".lr-pilot-sources a")].map(a => a.href)'),
          pages.map((page) => `${pilotEvidence.primarySource.url}#page=${page}`));
        assert.ok(await evalJs(`document.querySelector(".lr-pilot-sources").innerText.includes(${JSON.stringify(examScope(pilotEvidence.sections[section.id].exams))})`));
      }
      if (leveled) {
        for (const level of ['L3', 'L2', 'L1']) {
          assert.ok(await evalJs(click('.lr-reader-tools .lr-level-switch button', LABELS[level])), `${section.id}: ${level} düğmesi yok`);
          await wait(`document.querySelector('.lr-section .lr-leveled')?.dataset.level === '${level}'`);
          const plain = leveled.levels[level].replace(/\$[^$]*\$/g, ' ').replace(/[*_`#>]/g, '').split(/\s+/).filter((w) => w.length > 3).slice(0, 4).join(' ');
          const shown = await evalJs(`document.querySelector('.lr-section .lr-leveled-body').innerText.replace(/\\s+/g, ' ')`);
          for (const word of plain.split(' ')) assert.ok(shown.includes(word), `${section.id} ${level}: “${word}” görünmüyor — ${shown.slice(0, 160)}`);
          assert.ok(await evalJs(`document.querySelector('.lr-reader-tools .lr-level-note').textContent.includes(${JSON.stringify(LABELS[level])})`));
          await pause(60);
        }
        const visible = '(() => { const t = document.querySelector(".lr-section .lr-leveled").getBoundingClientRect().top; return t > -5 && t < 400; })()';
        await wait(visible, 5000).catch(async () => { throw Error(`${section.id}: seçimden sonra düzeyli kutu görünür alana gelmedi (${await evalJs('document.querySelector(".lr-section .lr-leveled").getBoundingClientRect().top')})`); });
        if (index === 0) await screenshot(join(out, `${mobile ? 'mobil' : 'masaustu'}-duzey-${section.id}.png`));
      }
      for (const inquiry of inquiries) {
        const wrong = inquiry.choices.find((c) => !c.correct);
        const right = inquiry.choices.find((c) => c.correct);
        const box = `[...document.querySelectorAll('.lr-inquiry')].find((b) => b.querySelector('h4')?.textContent.includes(${JSON.stringify(inquiry.title)}))`;
        // Düzey seçimi sunucu onayını beklerken üst fieldset bütün seçimleri kilitler.
        await wait(`!${box}.querySelector('.lr-inquiry-options button').matches(':disabled')`);
        await evalJs(`${box}.scrollIntoView({ block: 'start' })`);
        assert.equal(await evalJs(`Boolean(${box}.querySelector('.lr-inquiry-why'))`), false, `${inquiry.id}: gerekçe başlangıçta açık`);
        assert.ok(await evalJs(`(() => { const b = [...${box}.querySelectorAll('.lr-inquiry-options button')][${inquiry.choices.indexOf(wrong)}]; b.click(); return true; })()`));
        await wait(`${box}.querySelector('.lr-feedback.bad')`);
        assert.equal(await evalJs(`Boolean(${box}.querySelector('.lr-inquiry-why'))`), false, `${inquiry.id}: yanlış seçimde gerekçe hemen açılmamalı`);
        assert.ok(await evalJs(`(() => { const b = [...${box}.querySelectorAll('button')].find((x) => x.textContent.includes('Başka bir seçeneği')); b.click(); return true; })()`));
        await pause(40);
        assert.ok(await evalJs(`(() => { const b = [...${box}.querySelectorAll('.lr-inquiry-options button')][${inquiry.choices.indexOf(right)}]; b.click(); return true; })()`));
        await wait(`${box}.querySelector('.lr-feedback.good') && ${box}.querySelector('.lr-inquiry-why')`);
        assert.ok(!(await evalJs(`Boolean(${box}.querySelector('.katex-error'))`)), `${inquiry.id}: formül hatası`);
        if (inquiry.reflectAnswer) {
          assert.ok(await evalJs(`(() => { const b = [...${box}.querySelectorAll('button')].find((x) => x.textContent.includes('karşılaştır')); b.click(); return true; })()`));
          await wait(`${box}.querySelector('.lr-inquiry-answer')`);
        }
        if (index === 0) await screenshot(join(out, `${mobile ? 'mobil' : 'masaustu'}-sorgula-${inquiry.id}.png`));
      }
      for (const [ti, table] of section.blocks.filter((b) => b.type === 'table').entries()) {
        const sel = `document.querySelectorAll('.lr-section .lr-table')[${ti}]`;
        await evalJs(`${sel}.scrollIntoView({ block: 'center' })`);
        await wait(`${sel}?.querySelectorAll('.ag-header-cell-text').length === ${table.columns.length}`);
        const heads = await evalJs(`JSON.stringify([...${sel}.querySelectorAll('.ag-header-cell-text')].map((h) => h.textContent.trim()))`);
        assert.deepEqual(JSON.parse(heads), table.columns.map((c) => c.replace(/\$/g, '').trim()), `${section.id}: tablo başlıkları görünmüyor`);
        await screenshot(join(out, `${mobile ? 'mobil' : 'masaustu'}-tablo-${section.id}-${ti}.png`));
      }
      const added = db.events.slice(before);
      assert.ok(added.every((e) => e.kind === 'lesson' && e.action === 'level'), `${section.id}: düzey dışında olay kaydedildi`);
      steps.push({ step: section.id, leveled: !!leveled, inquiries: inquiries.length, overflow: await evalJs('document.documentElement.scrollWidth > document.documentElement.clientWidth + 2') });
    }
    assert.ok(steps.length, 'denetlenecek düzey/sorgula bloğu bulunamadı');
    return { mobile, steps, errors: [...errors], failedRequests: [...failedRequests].filter((f) => !f.url?.includes('favicon')) };
  } catch (error) {
    await screenshot(join(out, `${mobile ? 'mobil' : 'masaustu'}-duzey-hata.png`));
    return { mobile, steps, failure: error.message, page: await evalJs('location.pathname'), errors: [...errors], failedRequests: [...failedRequests] };
  } finally { browser.close(); }
}

async function runContentStatus(mobile) {
  assert.ok(!live, 'içerik durumu denetimi sahte API kullanır');
  const browser = await tarayiciAc({ mobile });
  const { goto, wait, evalJs, screenshot, errors, failedRequests } = browser;
  const steps = [];
  const content = JSON.parse(readFileSync(join(ROOT, 'frontend/src/learn/content/matematik-icerik-durumu.json'), 'utf8'));
  try {
    await goto('/konuyu-ogrenelim/harita?sinav=TYT');
    await wait('document.querySelector(\'a[href="/konuyu-ogrenelim/icerik-durumu"]\')');
    await evalJs('document.querySelector(\'a[href="/konuyu-ogrenelim/icerik-durumu"]\').click()');
    await wait('document.querySelector(".lr-content-readiness .ag-row")');
    assert.equal(await evalJs('document.querySelector(".lr-content-count strong").textContent'), `${content.completed}/${content.total}`);
    assert.ok(await evalJs('document.querySelector(".lr-content-summary").textContent.includes("ortak anlatımı tek derste")'));
    for (const label of ['Eksik', 'Bitti', 'Tümü']) {
      await evalJs(`[...document.querySelectorAll('.lr-content-readiness .study-tabs button')].find(b=>b.textContent.startsWith(${JSON.stringify(label)})).click()`);
      await wait('document.querySelector(".lr-content-readiness .ag-row")');
      await pause(80);
      const statuses = JSON.parse(await evalJs('JSON.stringify([...document.querySelectorAll(".lr-content-status")].map(e=>e.textContent))'));
      assert.ok(statuses.length);
      if(label!=='Tümü') assert.ok(statuses.every(s=>s.includes(label)), label);
    }
    assert.ok(await evalJs('document.querySelector(".lr-content-readiness").textContent.includes("Ortak")'));
    assert.equal(db.events.length, 0, 'içerik listesi öğrenci ilerlemesi yazmamalı');
    steps.push({ step:'liste-ve-filtreler', overflow:await evalJs('document.documentElement.scrollWidth > document.documentElement.clientWidth+2') });
    await screenshot(join(out, `${mobile?'mobil':'masaustu'}-icerik-durumu.png`));
    await goto('/konuyu-ogrenelim/konu/yas-isci-problemleri');
    await wait('document.querySelector(".lr-shared-exam-note")');
    assert.ok(await evalJs('document.querySelector(".lr-shared-exam-note").textContent.includes("bir kez")'));
    steps.push({ step:'ortak-konu', overflow:await evalJs('document.documentElement.scrollWidth > document.documentElement.clientWidth+2') });
    return { mobile, steps, errors:[...errors], failedRequests:[...failedRequests].filter(f=>!f.url?.includes('favicon')) };
  } catch(error) {
    await screenshot(join(out, `${mobile?'mobil':'masaustu'}-icerik-durumu-hata.png`));
    return { mobile, steps, failure:error.message, errors:[...errors], failedRequests:[...failedRequests] };
  } finally { browser.close(); }
}

try {
  for (const mobile of [false, true]) {
    db.events = []; db.profile = null; db.seq = 0;
    report.runs.push(await (laboratoryOnly ? runLaboratory({ browser: await tarayiciAc({ mobile }), mobile, out, eventCount: () => db.events.length, conceptId: requestedConcept ?? 'temel-kavramlar' }) : contentStatusOnly ? runContentStatus(mobile) : protipsOnly ? runProtips(mobile) : levelsOnly ? runLevels(mobile) : guidedOnly ? runGuided(mobile) : discoveryOnly ? runDiscoveries(mobile) : run(mobile)));
  }
} finally {
  server?.close();
}
const problems = report.runs.flatMap((r) => [
  ...(r.failure ? [`${r.mobile ? 'mobil' : 'masaüstü'}: ${r.failure} — ${r.page ?? ''}`] : []),
  ...r.errors.map((e) => `${r.mobile ? 'mobil' : 'masaüstü'} konsol: ${e}`),
  ...r.failedRequests.map((f) => `${r.mobile ? 'mobil' : 'masaüstü'} istek ${f.status}: ${f.url}`),
  ...r.steps.filter((s) => s.overflow).map((s) => `${r.mobile ? 'mobil' : 'masaüstü'} yatay taşma: ${s.step}`),
]);
console.log(JSON.stringify({ ...report, problems, screenshots: out }, null, 2));
if (protipsOnly) writeFileSync(join(out, 'protip-rapor.json'), JSON.stringify({ ...report, problems }, null, 2) + '\n');
if (laboratoryOnly) writeFileSync(join(out, `laboratuvar-${requestedConcept ?? 'temel-kavramlar'}-rapor.json`), JSON.stringify({ ...report, problems }, null, 2) + '\n');
process.exitCode = problems.length ? 1 : 0;
