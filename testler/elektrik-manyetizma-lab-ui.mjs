import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tarayiciAc } from './lib/tarayici.mjs';
import { modesOf } from '../frontend/src/interactive/physics/models.js';
import { electricExperiments,predictions } from '../frontend/src/interactive/physics/electricExperiments.js';
const catalog=JSON.parse(readFileSync(new URL('../frontend/src/interactive/physics/catalog.json',import.meta.url)));
const browser=await tarayiciAc({mobile:process.argv.includes('--mobile')});
const {goto,wait,evalJs}=browser;
const click=selector=>evalJs(`document.querySelector(${JSON.stringify(selector)}).dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
try{
  await goto('/app-version.txt');await browser.login();
  await goto('/interaktif-ogrenme?ders=fizik');
  await wait("document.querySelectorAll('.il-unit').length===22");
  for(const story of catalog.filter(s=>s.id.startsWith('02.'))){
    for(const [i,topic] of story.topics.entries()){
      await goto('/interaktif-ogrenme/fizik/atolye-'+story.id+'?konu='+topic.id);
      await wait("document.querySelector('.em-stage svg')");
      assert.equal(await evalJs("document.querySelector('.em-top h1').textContent"),topic.title);
      const ex=electricExperiments[story.id][i];
      assert.equal(await evalJs("document.querySelector('.em-settings select').selectedIndex"),ex.mode);
      const correct=predictions[story.id][i][2];
      await evalJs(`document.querySelectorAll('.em-prediction input')[${1-correct}].click()`);
      await click('.em-pair button:last-child');
      await wait("document.querySelector('.em-finding')?.textContent.includes('İki ölçümü karşılaştır')");
      await evalJs(`document.querySelectorAll('.em-prediction input')[${correct}].click()`);
      await click('.em-pair button:last-child');
      await wait("document.querySelector('.em-finding')?.textContent.includes('Tahminin ölçümle uyumlu')");
      assert.ok(await evalJs("document.querySelectorAll('.em-readings dd.em-reference').length>0"));
      assert.equal(await evalJs("document.documentElement.scrollWidth>document.documentElement.clientWidth+1"),false,topic.title);
    }
    for(const [i,m] of modesOf(story.id).entries()){
      await evalJs(`{const el=document.querySelector('.em-settings select');el.value=${i};el.dispatchEvent(new Event('change',{bubbles:true}));}`);
      await wait(`document.querySelector('.em-stage h2').textContent===${JSON.stringify(m.title)}`);
      assert.ok(await evalJs("document.querySelector('.em-stage svg').childElementCount>2"),m.title);
      if(await evalJs("!!document.querySelector('.em-transport')")){
        await click('.em-transport button:nth-child(2)');await click('.em-transport button');
        await wait("Number(document.querySelector('.em-transport input').value)>0");
        await click('.em-transport button:nth-child(2)');await wait("Number(document.querySelector('.em-transport input').value)===0");
      }
      if(story.id==='02.03' && i===0){await click('[aria-label="L lambasını ölç"]');await wait("document.querySelector('.em-scene').textContent.includes('L probu')");}
      if(story.id==='02.04'){await click('[aria-label="Pil bağlantısını değiştir"]');await wait("document.querySelector('.em-scene').textContent.includes('Q sabit')");}
    }
  }
  assert.deepEqual(browser.errors,[]);
  console.log('22 konu, tüm düzenekler, iki tahmin, referans ölçümleri, prob, pil bağlantısı ve oynatma doğrulandı.');
} finally {browser.close();}
