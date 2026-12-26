import { evalTex, seq } from '../matematik-cozucu.mjs';
import logic, { PQR, evalLogic, single, table, triple } from './onermeler.mjs';

const values = (q) => q.options.map((o) => o.value);
const compare = { '<': (a, b) => a < b, '>': (a, b) => a > b, '=': (a, b) => a === b, '\\neq': (a, b) => a !== b, '\\ge': (a, b) => a >= b, '\\le': (a, b) => a <= b };
/** “∀x ∈ K, sol ⋈ sağ” metnini okur; verilen eleman listesinde doğruluk değerini hesaplar. */
function claim(text) {
  const m = text.match(/^\$\\(forall|exists) x \\in (.+?),\\; (.+?) (<|>|=|\\neq|\\ge|\\le) (.+)\$$/); if (!m) throw new Error(`Okunamadı: ${text}`);
  const ok = (x) => compare[m[4]](evalTex(m[3], { x }), evalTex(m[5], { x }));
  return { set: m[2], on: (list) => (m[1] === 'forall' ? list.every(ok) : list.some(ok)) };
}
/** “4’ün katıdır / çifttir / hem A hem B katıdır” metnini sayı üzerinde sınar. */
const property = (text) => { const n = [...text.matchAll(/(\d+)’/g)].map((m) => Number(m[1])); const all = /çifttir/.test(text) ? [2] : n; if (!all.length) throw new Error(text); return (x) => all.every((k) => x % k === 0); };
/** [harf, değilli mi] çiftleri: karşıt yer değiştirir, ters değil alır, karşıt ters ikisini de yapar. */
const turn = { karsit: ([a, b]) => [b, a], ters: ([a, b]) => [[a[0], !a[1]], [b[0], !b[1]]], kt: ([a, b]) => [[b[0], !b[1]], [a[0], !a[1]]] };
const alike = (x, y) => { const names = [...new Set([...x, ...y].map((t) => t[0]))]; const v = ([a, b], e) => !(e[a[0]] !== a[1]) || e[b[0]] !== b[1]; return table(names).every((e) => v(x, e) === v(y, e)); };

export default {
  soz: logic['ve-veya'],
  'karsit-ters': ({ kind, ask, f, p, q: Q, who }, q) => {
    const read = kind === 'harf'
      ? (t) => t.replace(/\$/g, '').split('\\Rightarrow').map((x) => [x.trim()[0], x.includes("'")])
      : (t) => { const body = t.replace(/\.$/, '').slice(who.length + 1); const parts = [['p', p], ['q', Q]].flatMap(([n, l]) => l.map((w, i) => [w, n, i % 2 === 1])); const head = parts.find(([w]) => body.startsWith(`${w} `)); const tail = parts.find(([w]) => body.slice(head[0].length + 1) === w); return [[head[1], head[2]], [tail[1], tail[2]]]; };
    const base = kind === 'harf' ? read(f) : [['p', false], ['q', false]]; const same = (x) => JSON.stringify(x);
    return single(values(q).filter((t) => (ask === 'denk' ? alike(read(t), base) : same(read(t)) === same(turn[ask](base)))));
  },
  'iki-yonlu': ({ kind, list }, q) => (kind === 'uclu'
    ? single(table(PQR).filter((e) => list.every(([t, v]) => +evalLogic(t, e) === v)).map(triple))
    : single(values(q).filter((t) => { const both = t.includes('Leftrightarrow'); const [a, b] = t.split(both ? '$\\Leftrightarrow$' : '$\\Rightarrow$').map(property); return seq(0, 360).every((x) => (both ? a(x) === b(x) : !a(x) || b(x))); }))),
  niceleyici: ({ kind, stem, all, frame }, q) => {
    if (kind === 'sembol') { const base = claim(stem); const step = base.set.includes('R') ? 0.5 : 1; const xs = seq(base.set.includes('N') ? 0 : -10, 10, step); const sets = xs.flatMap((x, i) => [[x], ...xs.slice(i + 1).filter((_, j) => j % 3 === 0).map((y) => [x, y])]); return single(values(q).filter((t) => { const c = claim(t); return c.set === base.set && sets.every((l) => c.on(l) !== base.on(l)); })); }
    const [who, one, yes, no] = frame; const lists = seq(1, 4).flatMap((n) => table(seq(1, n).map(String)).map((e) => Object.values(e)));
    const read = (t) => { const kindOf = ['yalnız bir', 'en az bir', 'hiçbir', 'her'].find((k) => t.startsWith(`${who} ${k} ${one} `)); const end = t.replace(/\.$/, '').endsWith(` ${no}`); if (!kindOf || !(end || t.includes(yes))) throw new Error(t); return (l) => { const hit = l.filter((v) => v !== end).length; return { 'yalnız bir': hit === 1, 'en az bir': hit > 0, her: hit === l.length, 'hiçbir': l.filter((v) => v).length === 0 }[kindOf]; }; };
    const base = (l) => (all ? l.every(Boolean) : l.some(Boolean)); return single(values(q).filter((t) => lists.every((l) => read(t)(l) !== base(l))));
  },
  'ise-yanlis': ({ f }) => single(table(PQR).filter((e) => !evalLogic(f, e)).map(triple)),
  'kart-ise': logic.kart,
  'ise-sade': logic.sadelestir,
  'kume-iddia': ({ A }, q) => single(values(q).filter((t) => claim(t).on(A))),
};
