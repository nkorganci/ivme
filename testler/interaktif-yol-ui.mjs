import assert from 'node:assert/strict';
import { tarayiciAc } from './lib/tarayici.mjs';

for (const mobile of [false, true]) {
  const browser = await tarayiciAc({ mobile });
  const { goto, wait, evalJs } = browser;
  const route = '/interaktif-ogrenme/fizik/hareket?tab=yol';
  async function answer(path, change, reason) {
    await evalJs(`(() => {
      const form = document.querySelector('form:has(input[name=path])');
      form.elements.path.value = ${path};
      form.elements.change.value = ${change};
      form.elements.reason.value = ${JSON.stringify(reason)};
      form.requestSubmit();
    })()`);
  }
  try {
    await browser.login('student');
    await goto('/interaktif-ogrenme?ders=fizik');
    await wait("document.querySelector('a[href*=\u0022tab=yol\u0022]')");
    await evalJs("document.querySelector('a[href*=\u0022tab=yol\u0022]').click()");
    await wait("document.querySelector('input[name=path]')");
    await answer(7, 1, 'Yol iki parçanın toplamı.');
    await wait("document.querySelector('textarea[name=note]')");
    await evalJs("document.querySelector('input[type=checkbox]').click()");
    await wait("document.querySelector('[aria-live=polite]').textContent.includes('-3 → 1 → -2')");
    await evalJs("document.querySelector('textarea[name=note]').value = 'Sıfır değişse de iki konumun farkı sabit.'; document.querySelector('textarea').form.requestSubmit()");
    await wait("document.querySelector('input[name=path]')");
    await answer(7, 1, '3 m sola ve 4 m sağa gitti.');
    await wait("document.body.textContent.includes('İki değeri de buldun')");
    await goto(route);
    await wait("document.body.textContent.includes('3 m sola ve 4 m sağa gitti.')");
    assert.equal(await evalJs("!!document.querySelector('input[name=path]')"), false);
    // Yalnız izole test tarayıcısının saatini ileri al.
    await browser.cdp('Page.addScriptToEvaluateOnNewDocument', {
      source: 'const now = Date.now.bind(Date); Date.now = () => now() + 4 * 86400000;',
    });
    await goto(route);
    await wait("document.querySelector('input[name=path]')");
    await answer(11, -3, 'Önce 4 m sağa, sonra 7 m sola.');
    await wait("document.body.textContent.includes('Önce 4 m sağa, sonra 7 m sola.')");
    assert.equal(await evalJs("document.querySelectorAll('[role=status]').length >= 2"), true);
    console.log(mobile ? 'Mobil pilot PASS' : 'Masaüstü pilot PASS');
  } finally {
    browser.close();
  }
}
