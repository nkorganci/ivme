// Isolated read-only navigation acceptance: built frontend + in-memory API, no student DB.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startLearnMock } from './lib/learn-mock.mjs';
import { learnCatalogFixture } from './lib/learn-catalog.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, 'veri/ui-denetim/konu-haritasi-dersler');
mkdirSync(out, { recursive: true });
const metadata = learnCatalogFixture(root);
const categories = metadata.curriculumCategories.filter(c => ['TYT', 'AYT'].includes(c.exam));
let emptyCatalog = false;
const server = await startLearnMock(root, {
  metadata,
  handle(request, _response, json) {
    if (!emptyCatalog || !request.url.startsWith('/api/learning-resources/metadata')) return false;
    json({ summary: {}, branches: [], categories: [] });
    return true;
  },
});
const { tarayiciAc } = await import('./lib/tarayici.mjs');
const report = [];
try {
  for (const mobile of [false, true]) {
    const browser = await tarayiciAc({ mobile });
    const { goto, wait, evalJs, screenshot } = browser;
    const active = subject => `document.querySelector('.lr-map-subject.active')?.getAttribute('href').includes('ders=${subject}')`;
    const clickSubject = async subject => {
      await evalJs(`document.querySelector('.lr-map-subject[href*="ders=${subject}"]').click()`);
      await wait(active(subject));
    };
    try {
      await goto('/konuyu-ogrenelim/harita');
      await wait("document.querySelectorAll('.lr-concept-link').length === 34");
      assert.equal(await evalJs("document.querySelectorAll('.lr-map-subject').length"), new Set(categories.map(c => c.subjectId)).size);
      await screenshot(join(out, mobile ? 'mobil-matematik.png' : 'masaustu-matematik.png'));
      for (const subject of ['fizik', 'kimya', 'turkce']) {
        await clickSubject(subject);
        assert.equal(await evalJs("document.querySelectorAll('.lr-concept-link').length"), 0);
        const displayed = await evalJs("[...document.querySelectorAll('.lr-reference-topic .lr-concept-title')].map(e=>e.textContent)");
        assert.ok(displayed.length > 0);
        assert.ok(displayed.every(name => categories.some(c => c.subjectId === subject && c.topic === name)));
        assert.equal(await evalJs("document.querySelectorAll('.lr-reference-topic .lr-status').length"), displayed.length);
      }
      await clickSubject('fizik');
      const modelCards = await evalJs(`[...document.querySelectorAll('.lr-reference-topic a[href$="/ogren/fizik-hareket"]')]
        .map(link => link.closest('.lr-reference-topic').querySelector('.lr-concept-title').textContent).sort()`);
      assert.deepEqual(modelCards, ['Hareket Kavramları', 'İvme Kavramı']);
      await evalJs("[...document.querySelectorAll('[aria-label=\"Sınav\"] a')].find(e=>e.textContent==='AYT').click()");
      await wait("location.search.includes('sinav=AYT')");
      assert.ok(await evalJs(active('fizik')));
      const unit = await evalJs("document.querySelector('#lr-map-unit option:nth-child(2)').value");
      await evalJs(`const el=document.querySelector('#lr-map-unit');el.value=${JSON.stringify(unit)};el.dispatchEvent(new Event('change',{bubbles:true}));`);
      await wait("new URLSearchParams(location.search).has('unite')");
      assert.equal(await evalJs("document.querySelectorAll('.lr-reference-unit').length"), 1);
      await clickSubject('kimya');
      assert.equal(await evalJs("new URLSearchParams(location.search).has('unite')"), false);
      assert.equal(await evalJs("new URLSearchParams(location.search).get('sinav')"), 'AYT');
      await goto('/konuyu-ogrenelim/harita?ders=fizik&ara=bulunmayanxyz');
      await wait("document.querySelector('.lr-map-content [role=status]')?.textContent.includes('bulunamadı')");
      await evalJs("document.querySelector('.lr-map-content [role=status] button').click()");
      await wait("document.querySelector('.lr-reference-topic')");
      assert.ok(await evalJs(active('fizik')));
      const source = await evalJs("document.querySelector('.lr-reference-topic a[href^=\"/konular-ve-kaynaklar\"]').getAttribute('href')");
      assert.ok(new URL(source, 'http://local').searchParams.getAll('categoryId').every(id => categories.some(c => c.id === id && c.subjectId === 'fizik')));
      assert.equal(await evalJs('document.documentElement.scrollWidth > document.documentElement.clientWidth + 2'), false);
      if (mobile) assert.ok(await evalJs("(()=>{const a=document.querySelector('.lr-map-subject.active').getBoundingClientRect();const n=document.querySelector('.lr-map-subjects').getBoundingClientRect();return a.left>=n.left-2&&a.right<=n.right+2;})()"), 'Selected mobile subject stays visible');
      await screenshot(join(out, mobile ? 'mobil-fizik.png' : 'masaustu-fizik.png'));
      await evalJs("document.querySelector('.lr-map-subject').focus()");
      assert.equal(await evalJs("document.activeElement.matches('.lr-map-subject')"), true);
      assert.deepEqual(browser.errors, []);
      assert.deepEqual(browser.failedRequests, []);
      emptyCatalog = true;
      await goto('/konuyu-ogrenelim/harita');
      await wait("document.querySelector('.lr-map [role=status]')?.textContent.includes('henüz yayımlanmadı')");
      assert.equal(await evalJs("document.querySelector('.lr-map [role=status] a').getAttribute('href')"), '/calisma/yeni');
      await evalJs("[...document.querySelectorAll('.lr-map [role=status] a')].find(a => a.textContent.includes('Fizik')).click()");
      await wait("document.querySelectorAll('[aria-label=\"Fizik dersleri\"] a').length === 51");
      await evalJs("[...document.querySelectorAll('[aria-label=\"Fizik sınavı\"] button')].find(b => b.textContent === 'AYT').click()");
      await wait("document.querySelectorAll('[aria-label=\"Fizik dersleri\"] a').length === 60");
      emptyCatalog = false;
      report.push({ mobile, subjects: new Set(categories.map(c => c.subjectId)).size, emptyCatalogHandled: true, passed: true });
    } finally { await browser.close(); }
  }
  assert.deepEqual(server.writes, [], 'Navigation must not write student learning state');
  writeFileSync(join(out, 'rapor.json'), JSON.stringify({ runs: report, studentWrites: server.writes }, null, 2));
  console.log(JSON.stringify(report));
} finally { await server.close(); }
