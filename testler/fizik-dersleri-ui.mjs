import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { startLearnMock } from './lib/learn-mock.mjs';
import lessons from '../frontend/src/learn/konu/paketler/fizik-dersleri.json' with { type: 'json' };

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await startLearnMock(root);
const { tarayiciAc } = await import('./lib/tarayici.mjs');

try {
  for (const mobile of [false, true]) {
    const b = await tarayiciAc({ mobile });
    const { goto, wait, evalJs } = b;
    try {
      await goto('/konuyu-ogrenelim/harita?ders=fizik&sinav=TYT&ara=Newton');
      await wait("document.querySelector('.lr-reference-topic a[href*=\"/ogren/fizik-tyt-\"]')");
      await evalJs("document.querySelector('.lr-reference-topic a[href*=\"/ogren/fizik-tyt-\"]').click()");
      await wait("document.querySelector('.kp-v2-banner h1')?.textContent.includes('Newton')");
      await evalJs("document.querySelector('button[aria-expanded=false].btn-primary').click()");
      await wait("document.querySelector('.fizik-model-slider')");
      const before = await evalJs("document.querySelector('.kp-etkinlik-rehberi output').textContent");
      await evalJs(`(() => {
        const slider = document.querySelector('.fizik-model-slider');
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(slider, 6);
        slider.dispatchEvent(new Event('input', { bubbles: true }));
      })()`);
      await wait(`document.querySelector('.kp-etkinlik-rehberi output').textContent !== ${JSON.stringify(before)}`);

      const shadow = Object.values(lessons).find(l => l.title === 'Gölge');
      await goto('/konuyu-ogrenelim/ogren/' + shadow.id);
      await wait("document.querySelector('.kp-v2-banner h1')?.textContent === 'Gölge'");
      await evalJs("document.querySelector('button[aria-expanded=false].btn-primary').click()");
      await wait("document.querySelectorAll('[aria-label=\"Deney koşulu\"] button').length === 2");
      await evalJs("document.querySelector('[aria-label=\"Deney koşulu\"] button:last-child').click()");
      await wait("document.querySelector('.kp-etkinlik-rehberi output')?.textContent.includes('yarı gölge')");

      const modern = Object.values(lessons).find(l => l.exam === 'AYT' && l.title === 'Fotoelektrik Olay');
      const path = '/konuyu-ogrenelim/ogren/' + modern.id;
      await goto(path + '?bolum=sina');
      await wait("document.querySelectorAll('.kp-secenekler button').length === 2");
      await evalJs(`[...document.querySelectorAll('.kp-secenekler button')].find(b => b.textContent === ${JSON.stringify(modern.correct)}).click()`);
      await wait("document.querySelector('.kp-v2-ana [role=status]')?.textContent.includes('İlk deneme doğru')");
      await goto(path + '?bolum=sina');
      await wait("document.querySelector('.kp-v2-ana [role=status]')?.textContent.includes('İlk deneme doğru')");
      await goto(path + '?bolum=kaynak');
      await wait("document.querySelector('.kp-v2-ana a[href^=\"https://ogm-large-cdn.eba.gov.tr\"]')");
      const practice = await evalJs("document.querySelector('.kp-v2-ana a[href^=\"/calisma/yeni\"]').href");
      assert.equal(new URL(practice).searchParams.get('categoryId'), modern.categoryId);
      assert.equal(await evalJs('document.documentElement.scrollWidth > document.documentElement.clientWidth + 2'), false);
      assert.deepEqual(b.errors, []);
      console.log(mobile ? 'Mobil fizik akışı geçti' : 'Masaüstü fizik akışı geçti');
    } finally {
      b.close();
    }
  }
  assert.deepEqual(server.writes, []);
} finally {
  await server.close();
}
