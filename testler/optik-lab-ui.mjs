import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tarayiciAc } from './lib/tarayici.mjs';
import { opticsTrials } from '../frontend/src/interactive/physics/opticTrials.js';
import { modesOf } from '../frontend/src/interactive/physics/models.js';
const catalog=JSON.parse(readFileSync(new URL('../frontend/src/interactive/physics/catalog.json',import.meta.url)));
const browser=await tarayiciAc({mobile:process.argv.includes('--mobile')});
const {goto,wait,evalJs}=browser;
try{
  await goto('/app-version.txt');await browser.login();
  await goto('/interaktif-ogrenme?ders=fizik');
  await wait("document.querySelectorAll('.il-unit').length===22");
  for(const [id,trials] of Object.entries(opticsTrials)){
    const topics=catalog.find(s=>s.id===id).topics;
    for(const [i,ex] of trials.entries()){
      await goto('/interaktif-ogrenme/fizik/atolye-'+id+'?konu='+topics[i].id);
      await wait("document.querySelector('.opt-scene')");
      assert.equal(await evalJs("document.querySelector('.em-top h1').textContent"),topics[i].title);
      assert.equal(await evalJs("document.querySelector('.em-settings select').selectedIndex"),ex.mode);
      for(const choice of [1-ex.correct,ex.correct]){
        await evalJs("document.querySelectorAll('.em-prediction input')["+choice+"].click()");
        await evalJs("document.querySelector('.em-pair .btn-primary').click()");
        await wait("document.querySelector('.em-finding')?.textContent.includes("+JSON.stringify(choice===ex.correct?'Tahminin ölçümle uyumlu':'İki ölçümü karşılaştır')+")");
      }
      assert.ok(await evalJs("!!document.querySelector('.em-readings dd.em-reference')"));
      assert.ok(await evalJs("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1"));
    }
    for(const [i,m] of modesOf(id).entries()){
      await evalJs("{const s=document.querySelector('.em-settings select');s.value="+i+";s.dispatchEvent(new Event('change',{bubbles:true}));}");
      await wait("document.querySelector('.em-stage h2').textContent==="+JSON.stringify(m.title));
      if(id==='03.03' && i===0){
        await evalJs("document.querySelector('.em-settings button').click()");
        await wait("document.querySelector('.opt-scene').textContent.includes('90°')");
      }
      if(id==='03.03' && i===2){
        const before=await evalJs("document.querySelector('.em-readings dd').textContent");
        await evalJs("document.querySelector('.opt-button').dispatchEvent(new MouseEvent('click',{bubbles:true}))");
        await wait("document.querySelector('.em-readings dd').textContent!=="+JSON.stringify(before));
      }
    }
  }
  assert.deepEqual(browser.errors,[]);console.log('11 optik konusu, 8 düzenek, tahminler, ölçümler, sınır açısı ve renk kanalları geçti.');
}finally{browser.close();}
