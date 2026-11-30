import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { startLearnMock } from './lib/learn-mock.mjs';
import { practiceFixture } from './lib/practice-fixture.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
let resourceReads = 0;
const server = await startLearnMock(root, {
  handle(request, _response, json) {
    const url = new URL(request.url, 'http://localhost');
    if (url.pathname === '/api/topic-pdfs/416') {
      json({ id: 416, title: 'Hareketle ilgili temel kavramlar', status: 'missing_file', pageCount: 1 });
      return true;
    }
    if (url.pathname === '/api/learning-resources/item' && url.searchParams.get('key') === 'pdf:416') {
      resourceReads++;
      json({ displayTitle: 'Hareket kaynağı', labels: { assignments: [] } });
      return true;
    }
    return false;
  },
});

try {
  const { tarayiciAc } = await import('./lib/tarayici.mjs');
  for (const mobile of [false, true]) {
    const browser = await tarayiciAc({ mobile });
    try {
      await practiceFixture(browser);
      await browser.goto('/konuyu-ogrenelim/harita');
      await browser.wait("document.querySelector('.lr-map')");
      const lessons = () => browser.evalJs(`(async () => {
        const scripts = performance.getEntriesByType('resource').filter(e => e.name.endsWith('.js'));
        const sources = await Promise.all(scripts.map(e => fetch(e.name).then(r => r.text())));
        return sources.filter(text => /^var \\w+=\`@ders /u.test(text)).length;
      })()`);
      assert.equal(await lessons(), 0, 'Harita ders gövdelerini indirmemeli');
      await browser.goto('/konuyu-ogrenelim/ders/temel-kavramlar');
      await browser.wait("document.querySelector('.lr-lesson-body') || document.querySelector('.lr-lesson')");
      assert.equal(await lessons(), 1, 'Yalnız seçilen ders gövdesi indirilmeli');

      await browser.goto('/konuyu-ogrenelim/ogren/fizik-hareket?bolum=kime-gore&adim=2');
      await browser.wait("document.querySelector('.kp-v2-ana a[href$=\"416#page=1\"]')");
      const before = resourceReads;
      await browser.evalJs("document.querySelector('.kp-v2-ana a[href$=\"416#page=1\"]').click()");
      await browser.wait("location.hash === '#page=1' && document.body.innerText.includes('Hareket kaynağı')");
      assert.equal(resourceReads - before, 1);
      await browser.evalJs("[...document.links].find(a=>a.textContent.includes('Ders adımına dön')).click()");
      await browser.wait("location.search === '?bolum=kime-gore&adim=2' && document.querySelector('.kp-etkinlik-rehberi')");

      await browser.goto('/konuyu-ogrenelim/ogren/fizik-hareket?bolum=tekrar');
      await browser.wait("document.querySelector('.kp-v2-ana a[href$=\"2d35af54b2.pdf#page=3\"]')");
      assert.equal(await browser.evalJs("document.querySelector('.kp-v2-ana a[href$=\"fb1f1065d3.pdf#page=1\"]').target"), '_blank');

      await browser.goto('/konuyu-ogrenelim/ogren/fizik-hareket?bolum=gercek');
      await browser.wait("document.querySelector('.kp-gercek-tip')");
      assert.equal(await browser.evalJs("[...document.querySelectorAll('.kp-gercek-tip a')].some(link=>/TYT-09(10|12|13)/.test(link.href))"), false);

      await browser.goto('/konuyu-ogrenelim/ogren/fizik-hareket?bolum=osym');
      await browser.wait("document.querySelector('.kp-v2-ana .kp-soru button.choice:not(:disabled)')");
      await browser.evalJs("document.querySelector('.kp-v2-ana .kp-soru button.choice:not(:disabled)').click()");
      await browser.wait("JSON.parse(localStorage.getItem('ivme:konu-paketi:fizik-hareket:7:v2:r3'))?.osym?.['TYT-0910']?.zaman");
      const readAttempt = () => browser.evalJs("JSON.parse(localStorage.getItem('ivme:konu-paketi:fizik-hareket:7:v2:r3')).osym['TYT-0910']");
      const attempt = await readAttempt();
      assert.equal(attempt.oncedenGoruldu, false);
      assert.ok(Number.isFinite(Date.parse(attempt.zaman)));
      await browser.goto('/konuyu-ogrenelim/ogren/fizik-hareket?bolum=osym');
      await browser.wait("document.querySelector('.kp-v2-ana .kp-soru')");
      assert.deepEqual(await readAttempt(), attempt);
      console.log(mobile ? 'Mobil akış geçti' : 'Masaüstü akış geçti');
    } catch (error) {
      console.error(await browser.evalJs('document.body.innerText.slice(0, 600)'), browser.errors, browser.failedRequests);
      throw error;
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
