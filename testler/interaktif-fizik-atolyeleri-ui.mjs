import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tarayiciAc } from './lib/tarayici.mjs';

const stories=JSON.parse(readFileSync(new URL('../frontend/src/interactive/physics/catalog.json',import.meta.url)));
const browser=await tarayiciAc({ mobile:process.argv.includes('--mobile') });
const { goto,wait,evalJs }=browser;
async function submitReason(reason) {
  await evalJs(`(() => {const input=[...document.querySelectorAll('.ph-work textarea')].at(-1); input.value=${JSON.stringify(reason)}; input.form.requestSubmit();})()`);
}
async function click(text) {
  await evalJs(`[...document.querySelectorAll('button')].find(e=>e.textContent.includes(${JSON.stringify(text)})).click()`);
}
try {
  await goto('/app-version.txt');
  await browser.login('student');
  await goto('/interaktif-ogrenme?ders=fizik');
  await wait("document.querySelector('.ph-catalog')");
  assert.equal(await evalJs("document.querySelectorAll('.ph-group li a').length"),112);
  await evalJs("[...document.querySelectorAll('.ph-catalog button')].find(el=>el.textContent==='AYT').click()");
  await wait("document.querySelectorAll('.ph-group li a').length===60");
  for (const story of stories) for (const topic of story.topics) {
    await goto('/interaktif-ogrenme/fizik/atolye-'+story.id+'?konu='+topic.id+(story.group==='Mekanik' || story.id.startsWith('02.')?'&bolum=defter':''));
    if (story.id==='01.01' && topic===story.topics[0]) {
      await wait("document.querySelector('input[name=path]')");
      continue;
    }
    try { await wait("document.querySelector('.ph-work textarea')"); }
    catch (error) { throw new Error(story.id+' '+topic.title+' '+await evalJs('location.href')+' '+browser.errors.join(' | '),{cause:error}); }
    await submitReason('İlk koşulu sabit tutup ölçümleri karşılaştıracağım.');
    await wait("document.querySelector('.ph-work dl')");
    const title=await evalJs("document.querySelector('.ph-work h2').textContent");
    assert.equal(title,topic.title);
    assert.ok(await evalJs("document.querySelectorAll('.ph-work dd').length"));
    if(story.id==='02.04') {
      await click('Ölçümü deftere al');
      await evalJs("document.querySelector('.ph-work input[type=range]').focus()");
      await browser.cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',windowsVirtualKeyCode:39});
      await browser.cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',windowsVirtualKeyCode:39});
      await click('Ölçümü deftere al');
      await wait("document.querySelector('textarea')");
      await submitReason('Pil bağlıyken gerilim sabit.');
      await wait("document.querySelector('.ph-work input[type=radio]')");
      await evalJs("const el=document.querySelector('.ph-work input[type=radio]');el.click();el.form.elements.reason.value='Q = CV';el.form.requestSubmit()");
      await wait("document.body.textContent.includes('Yeni bağlama aktar')");
      await submitReason('Pilden ayrılınca yük korunur.');
      await wait("document.body.textContent.includes('Tekrar günü')");
      await goto('/interaktif-ogrenme/fizik/atolye-'+story.id+'?konu='+topic.id+(story.group==='Mekanik' || story.id.startsWith('02.')?'&bolum=defter':''));
      await wait("document.body.textContent.includes('Pilden ayrılınca yük korunur.')");
    }
  }
  assert.deepEqual(browser.errors,[]);
  console.log('39 atölyede 112 konu tarayıcıda açıldı. Sınav filtresi, iki ölçüm, aktarım ve kalıcı ilk yanıt geçti.');
} finally {browser.close();}
