import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { modesOf, entryMode } from '../frontend/src/interactive/physics/models.js';
import { tarayiciAc } from './lib/tarayici.mjs';

const stories = JSON.parse(readFileSync(new URL('../frontend/src/interactive/physics/catalog.json', import.meta.url)))
  .filter(story => story.group === 'Mekanik');
const browser = await tarayiciAc({ mobile: process.argv.includes('--mobile') });
const { evalJs, goto, wait } = browser;
try {
  await goto('/app-version.txt');
  await browser.login();
  await goto('/interaktif-ogrenme?ders=fizik');
  await wait("document.querySelectorAll('.il-unit').length === 22");
  for (const exam of ['TYT', 'AYT']) {
    await evalJs(`[...document.querySelectorAll('.ph-catalog button')].find(b => b.textContent === '${exam}').click()`);
    await wait(`[...document.querySelectorAll('.il-unit header')].every(h => h.textContent.includes('${exam}'))`);
    for (const href of await evalJs("[...document.querySelectorAll(`.il-unit a[href*='atolye-01.']`)].map(a => a.href)")) {
      const id = new URL(href).searchParams.get('konu');
      assert.ok(stories.some(s => s.topics.some(t => t.id === id && t.exam === exam)));
    }
  }
  assert.equal(stories.flatMap(s => s.topics).length, 37);
  for (const story of stories) {
    for (const [index, topic] of story.topics.entries()) {
      await goto('/interaktif-ogrenme/fizik/atolye-' + story.id + '?konu=' + topic.id);
      await wait("document.querySelector('.ms-stage svg')");
      assert.equal(await evalJs("document.querySelector('.ms-top h1').textContent"), topic.title);
      assert.equal(await evalJs("document.querySelector('.ms-settings select').selectedIndex"), entryMode(story.id,index));
      await evalJs("document.querySelectorAll('.ms-nav button')[1].click()");
      await wait("document.querySelector('.ms-exam h2')");
      assert.ok(await evalJs("document.querySelector('.ms-exam p').textContent.length>20"));
      if(story.id==='01.12' && index===0) {
        const typeAnswer=async value=>evalJs(`{const el=document.querySelector('.ms-exam form input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event('input',{bubbles:true}));el.form.requestSubmit();}`);
        await typeAnswer('12');
        await wait("document.querySelector('.ms-exam [role=status]').textContent.includes('Tekrar dene')");
        await typeAnswer('−12');
        await wait("document.querySelector('.ms-exam [role=status]').textContent.includes('Doğru.')");
      }
      await evalJs("document.querySelectorAll('.ms-nav button')[2].click()");
      await wait("document.querySelector('.ms-exam button')?.textContent.includes('Görevi')");
      await evalJs("document.querySelector('.ms-exam button').click()");
      try { await wait("document.querySelector('.ms-settings select').disabled"); }
      catch(error) { throw new Error(topic.title+' '+await evalJs('location.href')+' '+browser.errors.join(' | '),{cause:error}); }
      await evalJs("document.querySelectorAll('.ms-exam button')[1].click()");
      await wait("document.querySelector('.ms-exam [role=status]').textContent.includes('hedefin')");
      if(story.id==='01.12' && index===0) {
        await evalJs(`{const el=document.querySelector('.ms-controls input:not(:disabled)');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'6');el.dispatchEvent(new Event('input',{bubbles:true}));}`);
        await evalJs("document.querySelectorAll('.ms-exam button')[1].click()");
        await wait("document.querySelector('.ms-exam [role=status]').textContent.includes('Hedefe ulaştın')");
      }
      await evalJs("document.querySelectorAll('.ms-nav button')[0].click()");
    }
    for (const [mode, model] of modesOf(story.id).entries()) {
      await evalJs(`{const s=document.querySelector('.ms-settings select');s.value=${mode};s.dispatchEvent(new Event('change',{bubbles:true}));}`);
      await wait(`document.querySelector('.ms-stage h2').textContent===${JSON.stringify(model.title)}`);
      assert.ok(await evalJs("!!document.querySelector('.ms-stage svg')"),model.title);
      if(await evalJs("!!document.querySelector('.ms-transport')")) {
        const slider="document.querySelector('.ms-transport input')";
        await evalJs("document.querySelectorAll('.ms-transport button')[1].click()");
        await evalJs("document.querySelector('.ms-transport button').click()");
        await wait(`Number(${slider}.value)>Number(${slider}.min)`);
        await evalJs("document.querySelectorAll('.ms-transport button')[1].click()");
        await wait(`Number(${slider}.value)===Number(${slider}.min)`);
      }
      await evalJs("document.querySelector('.ms-measures button').click()");
      await wait("document.querySelector('.ms-reference')");
      assert.equal(await evalJs("document.documentElement.scrollWidth>document.documentElement.clientWidth+1"),false,model.title);
    }
  }
  assert.deepEqual(browser.errors, []);
  console.log('37 konu, tüm düzenekler, 37 sınav ve hedef girişi, zaman/parametre oynatma, ölçüm karşılaştırması geçti.');
} finally {browser.close();}
