import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { modesOf, entryMode } from '../frontend/src/interactive/physics/models.js';
import { tarayiciAc } from './lib/tarayici.mjs';

const stories = JSON.parse(readFileSync(new URL('../frontend/src/interactive/physics/catalog.json', import.meta.url)))
  .filter(story => story.group === 'Mekanik');
const browser = await tarayiciAc({ mobile: process.argv.includes('--mobile') });
const { evalJs, goto, wait } = browser;
try {
  await browser.login();
  await goto('/interaktif-ogrenme?ders=fizik');
  await wait("document.querySelectorAll('.il-unit').length === 13");
  for (const exam of ['TYT', 'AYT']) {
    await evalJs(`[...document.querySelectorAll('.ph-catalog button')].find(b => b.textContent === '${exam}').click()`);
    await wait(`[...document.querySelectorAll('.il-unit header')].every(h => h.textContent.includes('${exam}'))`);
    for (const href of await evalJs("[...document.querySelectorAll('.il-unit a[href*=atolye]')].map(a => a.href)")) {
      const id = new URL(href).searchParams.get('konu');
      assert.ok(stories.some(s => s.topics.some(t => t.id === id && t.exam === exam)));
    }
  }
  assert.equal(stories.flatMap(s => s.topics).length, 37);
  for (const story of stories) {
    for (const [index, topic] of story.topics.entries()) {
      await goto('/interaktif-ogrenme/fizik/atolye-' + story.id + '?konu=' + topic.id);
      if (story.id === '01.01' && index === 0) {
        await wait("document.querySelector('input[name=path]')");
        continue;
      }
      await wait("document.querySelector('.ph-work dd')");
      assert.equal(await evalJs("document.querySelector('.ph-work h2').textContent"), topic.title);
      assert.equal(await evalJs("document.querySelector('.ph-work select').selectedIndex"), entryMode(story.id,index));
    }
    for (const [mode, m] of modesOf(story.id).entries()) {
      await evalJs(`{const s=document.querySelector('.ph-work select');s.value=${mode};s.dispatchEvent(new Event('change',{bubbles:true}));}`);
      await wait(`document.querySelector('.ph-work').textContent.includes(${JSON.stringify(m.condition)})`);
      assert.ok(await evalJs("!!document.querySelector('.ph-work svg')"), story.id+' '+m.title);
      if (story.id === '01.03' && mode === 0) {
        const force = "document.querySelector('.ph-work input[type=range]')";
        await evalJs(force + '.focus()');
        await browser.cdp('Input.dispatchKeyEvent',{type:'keyDown', key:'End', windowsVirtualKeyCode:35});
        await browser.cdp('Input.dispatchKeyEvent',{type:'keyUp', key:'End', windowsVirtualKeyCode:35});
        await wait("document.querySelectorAll('.ph-work dd')[1].textContent === '7'");
        assert.ok(await evalJs("!!document.querySelector('.mech-scene svg path')"), 'Net kuvvet oku');
      }
      if (await evalJs("!!document.querySelector('.mech-clock')")) {
        await evalJs("document.querySelector('.mech-clock button').click()");
        await wait("Number(document.querySelector('.mech-clock input').value)>0");
        await evalJs("document.querySelectorAll('.mech-clock button')[1].click()");
        await wait("Number(document.querySelector('.mech-clock input').value)===0");
      }
      if (story.id === '01.06' && mode === 0) {
        await evalJs("document.querySelectorAll('.mech-clock button')[2].click()");
        await wait("document.querySelector('.mech-scene svg').textContent.includes('Temastan sonra')");
      }
      assert.equal(await evalJs("document.documentElement.scrollWidth > innerWidth+1"), false, m.title);
    }
  }
  assert.deepEqual(browser.errors, []);
  console.log('13 fizik kartı, sınav filtreleri, 37 mekanik konu girişi, düzenekler ve oynatma denetimleri geçti.');
} finally { browser.close(); }
