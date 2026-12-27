// Matematik laboratuvarı sahnelerini tarayıcısız çizer. Her sahne; başlangıç, durak, film karesi ve rastgele düğme
// kullanımıyla oluşan durumlarda denenir: çöküyor mu, bozuk sayı ya da formül yazıyor mu, canlı cümledeki eşitlik tutuyor mu,
// yuvarlanan sayı tam değer gibi mi söyleniyor?
// Kullanım: node testler/matematik-studyo-sahne.mjs [konu …] [--adim=60] [--parca=1/4]   (uygulama ve veri tabanı gerekmez)
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { READY } from '../frontend/src/interactive/math/catalog.js';
import { int, pick, rngFrom } from '../frontend/src/interactive/math/make.js';
import { equalities } from './lib/esitlik.mjs';

const args = process.argv.slice(2);
const option = (name, or) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? or;
const wanted = args.filter((a) => !a.startsWith('--'));
const steps = Number(option('adim', 60));
const [part, parts] = option('parca', '1/1').split('/').map(Number);

// Sahne parçalarının yerine geçen kopyalar: yazıları ve düğmeleri globalThis.__iz içine kaydeder.
const KIT = `export * from '/src/interactive/math/kit.jsx';
import { createElement } from 'react';
const text = (v) => { if (Array.isArray(v)) v.forEach(text); else if (v?.props) text(v.props.children); else if (v !== undefined && v !== null && typeof v !== 'boolean') globalThis.__iz.texts.push(String(v)); };
const label = (v) => { const from = globalThis.__iz.texts.length; text(v); globalThis.__iz.labels.push(globalThis.__iz.texts.slice(from).join('')); };
const place = (p, keys) => { for (const k of keys) if (!Number.isFinite(p[k])) text(k + ' = NaN'); };
const control = (kind, words) => (p) => { words(p).forEach(text); globalThis.__iz.controls.push([kind, p]); return null; };
const shown = (p) => [(p.format ?? String)(p.value), p.label];
export const Range = control('range', shown);
export const Stepper = control('stepper', shown);
export const Pills = control('pills', (p) => p.options.map((o) => (Array.isArray(o) ? o[1] : o)));
export const Switch = control('switch', (p) => [p.label]);
export const Act = control('act', (p) => [p.children]);
export const Handle = control('handle', (p) => [p.label]);
export const Live = ({ children }) => { text(children); if (typeof children === 'string') globalThis.__iz.live.push(children); return null; };
export const T = (p) => { place(p, ['x', 'y']); label(p.children); return null; };
export const Tile = (p) => { place(p, ['x', 'y', 'w', 'h']); label(p.label); return null; };
export const Card = (p) => { place(p, ['x', 'y', 'w']); label(p.title); label(p.value); return null; };
export const Stage = ({ label, children }) => { text(label); return createElement('svg', null, children); };`;
const PLOT = `export * from '/src/interactive/kit/Plot.jsx';
export default function Plot(p) {
  const { texts, controls } = globalThis.__iz; texts.push(p.ariaLabel ?? '');
  for (const item of (p.items ?? []).filter(Boolean)) {
    const at = item.type === 'point' || item.type === 'text' ? [item.x, item.y] : item.type === 'segment' || item.type === 'arrow' ? [...item.from, ...item.to] : [];
    if (!at.every(Number.isFinite)) texts.push(item.type + ' yeri = NaN');
    for (const word of [item.text, item.label]) if (word) texts.push(String(word));
    if (item.onDrag) controls.push(['drag', { ...item, plot: p }]);
  }
  return null;
}`;

// React ve sunucu çizimi sahnelerle aynı yoldan yüklenir; ayrı yüklenirse iki React kopyası oluşur.
const DRAW = "import { createElement } from 'react'; import { renderToStaticMarkup } from 'react-dom/server'; export default (View, props) => renderToStaticMarkup(createElement(View, props));";

// İki ya da daha çok basamağa kesilen değerler çizim sırasında not edilir (bir basamak yalnız koordinatlarda kullanılıyor).
const { toFixed } = Number.prototype;
Number.prototype.toFixed = function cutting(digits) {
  const text = toFixed.call(this, digits);
  if (digits > 1 && Math.abs(this - text) >= 1e-6) globalThis.__iz?.cut.add(String(Math.abs(text)));
  return text;
};
/** Kesilmiş ama "yaklaşık" ya da ≈ ile işaretlenmemiş ilk sayı. */
const unmarked = (text, pattern, cut) => (/\\approx|≈|yaklaşık|yuvarlandı/.test(text) ? null : [...text.matchAll(pattern)].map(([, number]) => number).find((number) => cut.has(String(Number(number.replace('{,}', '.').replace(',', '.'))))));

/** Bir düğmeyi rastgele ama kurallarına uygun kullanır. */
function use(rng, [kind, p]) {
  const step = p.step ?? 1; const round = (v) => Number(v.toFixed(6));
  if (kind === 'range') p.onChange(round(p.min + step * int(rng, 0, Math.round((p.max - p.min) / step))));
  else if (kind === 'stepper') { const v = round(p.value + pick(rng, [-step, step])); if (v >= (p.min ?? 0) && v <= (p.max ?? 10)) p.onChange(v); }
  else if (kind === 'pills') { const o = pick(rng, p.options); p.onChange(Array.isArray(o) ? o[0] : o); }
  else if (kind === 'switch') p.onChange(!p.checked);
  else if (kind === 'act') { if (!p.disabled) p.onClick(); }
  else if (kind === 'handle') { const move = pick(rng, [[1, 0], [-1, 0], [0, 1], [0, -1]]); p.onStep?.(move[0] + move[1], move); }
  else { const snap = p.snap || 0.5; const to = ([low, high]) => Math.round((low + (high - low) * rng()) / snap) * snap; p.onDrag(to(p.plot.x), to(p.plot.y)); }
}

/** Öğrencinin gördüğü yazılardaki kusurlar. */
function* faults({ texts, labels, live, cut }) {
  for (const t of texts) {
    if (/undefined|NaN|\[object|Infinity|null/.test(t)) yield `bozuk yazı: ${t}`;
    if ((t.match(/\$/g) ?? []).length % 2) yield `tek $: ${t}`;
    if (/\d(\{,\}|,)\d{5,}(?!\d|…|\\dots)/.test(t)) yield `uzun ondalık: ${t}`;
    for (const [, tex] of t.matchAll(/\$([^$]+)\$/g)) {
      if (/[+-]\s*-\s*[\d\\a-z]/.test(tex.replace(/([{(])-/g, '$1'))) yield `iki işaret yan yana: ${tex}`;
      if (parseError(tex)) yield `formül bozuk: ${tex} (${parseError(tex)})`;
    }
    for (const e of equalities(t)) if (!e.ok) yield `eşitlik tutmuyor: ${e.text} (${Number(e.a.toFixed(5))} ↔ ${Number(e.b.toFixed(5))})`;
  }
  for (const t of live) {
    if (/[{}]/.test(t.replace(/\$[^$]*\$/g, ''))) yield `$ dışında süslü ayraç: ${t}`;
    if (unmarked(t, /(\d+(?:\{,\}|,)\d{2,})/g, cut)) yield `yuvarlanan sayı işaretsiz: ${t}`;
  }
  for (const t of labels) if (unmarked(t, /= ?[−-]?(\d+(?:\{,\}|,)\d+)/g, cut)) yield `yuvarlanan sayı “=” ile yazılmış: ${t}`;
}

/** Sahnenin sayfada karşılaşılan bütün hazır durumları: kendi başlangıcı, durak kurulumu, görev örneği, film kareleri. */
function fixedStates(name, { initial }, topic, types) {
  const film = (setup, beats) => { let s = { ...initial, ...setup }; return [s, ...beats.map((b) => { s = { ...s, ...b.set }; return s; })]; };
  return [initial,
    ...topic.stops.filter((x) => x.scene === name).flatMap((x) => [...film(x.setup, x.story), { ...initial, ...x.setup, ...x.mission.sample }]),
    ...types.filter((x) => x.scene === name).flatMap((x) => film(x.setup, x.show ?? []))];
}

const root = fileURLToPath(new URL('../frontend/', import.meta.url));
const need = createRequire(join(root, 'package.json'));
const load = (name) => import(pathToFileURL(need.resolve(name)));
const { createServer } = await load('vite');
const react = (await load('@vitejs/plugin-react')).default;
const katex = (await load('katex')).default;
const parsed = new Map();
/** Formül çizilemiyorsa KaTeX'in söylediği hata. */
function parseError(tex) {
  if (!parsed.has(tex)) { let error = null; try { katex.renderToString(tex, { throwOnError: true, strict: 'ignore' }); } catch (e) { error = e.message; } parsed.set(tex, error); }
  return parsed.get(tex);
}
const server = await createServer({
  root, configFile: false, logLevel: 'error', publicDir: false, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  plugins: [react(), {
    name: 'iz', enforce: 'pre', load: (id) => ({ '\0iz-kit.jsx': KIT, '\0iz-plot.jsx': PLOT, '\0iz-ciz.js': DRAW })[id] ?? null,
    resolveId: (id, from) => (id === 'virtual:ciz' ? '\0iz-ciz.js' : !/interactive\/math\/scenes\//.test(from ?? '') ? null : id.endsWith('/kit.jsx') ? '\0iz-kit.jsx' : id.endsWith('/kit/Plot.jsx') ? '\0iz-plot.jsx' : null),
  }],
});
const problems = new Map(); let scenes = 0; let drawn = 0; let sums = 0;
const note = (where, what, state) => { const list = problems.get(where) ?? new Map(); if (list.size < 4 && !list.has(what)) list.set(what, JSON.stringify(state)); problems.set(where, list); };
try {
  const { default: render } = await server.ssrLoadModule('virtual:ciz');
  const get = async (path) => (await server.ssrLoadModule(`/src/interactive/math/${path}`)).default;
  for (const { id } of READY.filter((t, i) => (wanted.length ? wanted.includes(t.id) : i % parts === part - 1))) {
    const topic = await get(`topics/${id}.js`); const { types } = await get(`types/${id}.js`); const views = await get(`scenes/${id}.jsx`);
    for (const [name, scene] of Object.entries(topic.scenes)) {
      scenes += 1; const where = `${id}/${name}`; const rng = rngFrom(name.length * 97 + id.length); const fixed = fixedStates(name, scene, topic, types); let state;
      const set = (patch) => { state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }; };
      for (let k = 0; k < fixed.length + steps; k += 1) {
        if (k < fixed.length) state = fixed[k];
        const seen = { texts: [], labels: [], live: [], controls: [], cut: new Set() }; globalThis.__iz = seen; const before = state; let html;
        try { html = render(views[name], { s: state, set, go: set }); } catch (error) { note(where, `çöktü: ${error.message}`, state); state = scene.initial; continue; }
        drawn += 1; sums += seen.texts.reduce((n, t) => n + equalities(t).length, 0);
        if (/NaN|undefined|Infinity/.test(html)) note(where, `çizimde bozuk sayı: ${/.{0,60}(NaN|undefined|Infinity)/.exec(html)[0]}`, state);
        for (const what of faults(seen)) note(where, what.slice(0, 220), state);
        if (k < fixed.length - 1 || !seen.controls.length) continue;
        try { use(rng, pick(rng, seen.controls)); } catch (error) { note(where, `düğme çöktü: ${error.message}`, before); state = before; }
      }
    }
  }
} finally { await server.close(); }
console.log(`${scenes} sahne, ${drawn} görünüm, ${sums} eşitlik, ${parsed.size} ayrı formül denendi`);
if (problems.size) { console.error(`${problems.size} sahnede sorun:`); for (const [where, list] of problems) for (const [what, state] of list) console.error(`- ${where}: ${what} · durum ${state}`); process.exitCode = 1; } else console.log('Sorun yok.');
