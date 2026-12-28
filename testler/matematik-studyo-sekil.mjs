// Matematik laboratuvarının şekilli sorularını uygulamanın kendi Plot bileşeniyle, her üreticiden çok sayıda
// tohumla çizer; üst üste binen ve şekilden taşan yazıları arar. Uygulama ya da veri tabanı gerekmez.
// Kullanım: node testler/matematik-studyo-sekil.mjs [konu …] [--tohum=60] [--parca=1/4] [--ekran=klasör]
// --ekran: her üreticinin ilk 12 şeklini bir resimde toplar.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { READY } from '../frontend/src/interactive/math/catalog.js';
import { rngFrom } from '../frontend/src/interactive/math/make.js';
import { tarayiciAc } from './lib/tarayici.mjs';

const args = process.argv.slice(2);
const option = (name, or) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? or;
const wanted = args.filter((a) => !a.startsWith('--'));
const count = Number(option('tohum', 60));
const shots = option('ekran');
const [part, parts] = option('parca', '1/1').split('/').map(Number);
const seeds = Array.from({ length: count }, (_, i) => (i + 1) * 7919);

// Şekli olan üreticiler: konu, durak ya da kalıp kimliği ve şekil çıkaran tohumlar.
const makers = [];
for (const { id } of READY.filter((t) => !wanted.length || wanted.includes(t.id))) {
  const topic = (await import(`../frontend/src/interactive/math/topics/${id}.js`)).default;
  for (const [name, make] of [...topic.stops.map((s) => [s.id, s.check]), ...topic.patterns.map((p) => [p.id, p.make])]) {
    const drawn = seeds.filter((seed) => make(rngFrom(seed)).figure);
    if (drawn.length) makers.push({ id, name, drawn });
  }
}

const ENTRY = `
import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import Plot from '/src/interactive/kit/Plot.jsx';
import { rngFrom } from '/src/interactive/math/make.js';
import '/src/theme.css';
import '/src/styles.css';
import '/src/interactive/interactive.css';
import '/src/interactive/math/math.css';
const files = import.meta.glob('/src/interactive/math/topics/*.js');
window.ciz = async (id, name, seeds, width) => {
  const topic = (await files['/src/interactive/math/topics/' + id + '.js']()).default;
  const make = topic.stops.find((s) => s.id === name)?.check ?? topic.patterns.find((p) => p.id === name).make;
  const host = document.createElement('div'); host.className = 'mx'; host.style.cssText = 'display:flex;flex-wrap:wrap;gap:14px;max-width:none;padding:8px;background:var(--surface)'; document.body.replaceChildren(host);
  const boxes = seeds.map((seed) => {
    const box = document.createElement('div'); box.style.width = width + 'px'; box.dataset.seed = seed / 7919; host.append(box);
    flushSync(() => createRoot(box).render(createElement(Plot, { height: 320, ...make(rngFrom(seed)).figure, className: 'mx-figure' }))); return box;
  });
  // Şekil, kapsayıcının genişliğini ölçüp bir kez daha çizilir; hepsi o genişliğe oturmadan ölçüm yapılmaz.
  const fits = () => boxes.every((box) => Math.abs(box.firstElementChild.viewBox.baseVal.width - width) < 4);
  for (let i = 0; !fits(); i += 1) { if (i > 300) throw Error('şekiller ' + width + ' px genişliğe oturmadı'); await new Promise((done) => requestAnimationFrame(() => setTimeout(done, 10))); }
  const out = [];
  for (const box of boxes) {
    const frame = box.firstElementChild.getBoundingClientRect(); const say = (what) => out.push('tohum ' + box.dataset.seed + ' ' + what);
    const texts = [...box.querySelectorAll('text')].filter((e) => e.textContent.trim()).map((e) => [e.textContent, e.getBoundingClientRect()]);
    for (const [text, r] of texts) if (Math.max(frame.left - r.left, r.right - frame.right, frame.top - r.top, r.bottom - frame.bottom) > 4) say('şekilden taşıyor: "' + text + '"');
    for (let i = 0; i < texts.length; i += 1) for (let j = i + 1; j < texts.length; j += 1) {
      const [a, p] = texts[i]; const [c, q] = texts[j];
      const w = Math.min(p.right, q.right) - Math.max(p.left, q.left); const h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
      if (w > 3 && h > 5 && w * h > 0.18 * Math.min(p.width * p.height, q.width * q.height)) say('üst üste: "' + a + '" / "' + c + '"');
    }
  }
  return out;
};`;

const root = fileURLToPath(new URL('../frontend/', import.meta.url));
const need = createRequire(join(root, 'package.json'));
const load = (name) => import(pathToFileURL(need.resolve(name)));
const { build } = await load('vite');
const react = (await load('@vitejs/plugin-react')).default;
const result = await build({
  root, configFile: false, logLevel: 'error', publicDir: false,
  plugins: [react(), { name: 'giris', resolveId: (id) => (id === 'virtual:sekil' ? id : null), load: (id) => (id === 'virtual:sekil' ? ENTRY : null) }],
  build: { write: false, minify: false, cssCodeSplit: false, rollupOptions: { input: 'virtual:sekil', output: { format: 'iife' } } },
});
const output = [result].flat().flatMap((r) => r.output);
const script = output.filter((f) => f.type === 'chunk').map((f) => f.code).join('\n');
const style = output.filter((f) => f.fileName.endsWith('.css')).map((f) => String(f.source)).join('\n');

if (shots) fs.mkdirSync(shots, { recursive: true });
const b = await tarayiciAc();
const problems = []; let total = 0;
try {
  await b.evalJs(`document.head.append(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(style)} }))`);
  await b.evalJs(`${script}\n;0`);
  for (const { id, name, drawn } of makers.filter((_, i) => i % parts === part - 1)) {
    // 320: dar telefonda soru şekli; 640: masaüstü.
    for (const width of [320, 640]) {
      const call = (list) => b.evalJs(`window.ciz(${JSON.stringify(id)}, ${JSON.stringify(name)}, ${JSON.stringify(list)}, ${width})`);
      const out = await call(drawn); total += drawn.length;
      if (out.length) problems.push(`${id}/${name} (${width} px): ${out.length} · ${out.slice(0, 4).join(' · ')}`);
      if (!shots) continue;
      await call(drawn.slice(0, 12));
      const clip = await b.evalJs("(() => { const r = document.querySelector('.mx').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; })()");
      const { data } = await b.cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...clip, scale: 1 } });
      fs.writeFileSync(join(shots, `${id}-${name}-${width}.png`), Buffer.from(data, 'base64'));
    }
  }
} finally { b.close(); }
console.log(`${total} şekil çizildi (${makers.length} üretici, en çok ${count} tohum, iki genişlik)`);
if (problems.length) { console.error(`${problems.length} sorun:\n- ${problems.join('\n- ')}`); process.exitCode = 1; } else console.log('Sorun yok.');
