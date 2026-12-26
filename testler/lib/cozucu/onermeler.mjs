import { seq } from '../matematik-cozucu.mjs';

/** Önermenin KaTeX yazımını okuyup değerini bulur (üreticinin ifade ağacını kullanmaz). */
export function evalLogic(tex, env = {}) {
  const tokens = tex.replace(/\$/g, '').match(/\\[a-zA-Z]+|[a-z01()']/g); let i = 0;
  const atom = () => {
    const t = tokens[i++]; let v;
    if (t === '(') { v = expr(); if (tokens[i++] !== ')') throw new Error(`Parantez: ${tex}`); } else v = t === '1' ? true : t === '0' ? false : Boolean(env[t]);
    while (tokens[i] === "'") { v = !v; i += 1; } return v;
  };
  const expr = () => {
    const a = atom(); const op = tokens[i]; if (!op || op === ')') return a; i += 1; const b = atom();
    const out = { '\\wedge': a && b, '\\vee': a || b, '\\veebar': a !== b, '\\Rightarrow': !a || b, '\\Leftrightarrow': a === b }[op]; if (out === undefined) throw new Error(`Bağlaç: ${op}`); return out;
  };
  const v = expr(); if (i !== tokens.length) throw new Error(`Okunamadı: ${tex}`); return v;
}
/** n harfin bütün 0/1 yerleşimleri. */
export const table = (names) => seq(0, 2 ** names.length - 1).map((k) => Object.fromEntries(names.map((n, j) => [n, Boolean((k >> j) & 1)])));
export const single = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : `belirsiz (${l.length})`; };
export const PQR = ['p', 'q', 'r'];
export const triple = (e) => PQR.map((n) => +e[n]).join(', ');
const values = (q) => q.options.map((o) => o.value);

export default {
  've-veya': ({ env, want }, q) => single(values(q).filter((t) => +evalLogic(t, env) === want)),
  'ya-da': ({ list }) => single(table(PQR).filter((e) => list.every(([t, v]) => +evalLogic(t, e) === v)).map(triple)),
  'de-morgan': ({ kind, f, names, pairs, stem }, q) => {
    if (kind === 'denk') return single(values(q).filter((t) => table(names).every((e) => evalLogic(t, e) === evalLogic(f, e))));
    const part = (t, A, B) => ({ [pairs[0]]: A, [pairs[1]]: !A, [pairs[2]]: B, [pairs[3]]: !B })[t];
    const value = (t, A, B) => { const or = t.includes(' veya '); const [x, y] = t.replace(/\.$/, '').split(or ? ' veya ' : ' ve ').map((w) => part(w, A, B)); if (x === undefined || y === undefined) throw new Error(t); return or ? x || y : x && y; };
    return single(values(q).filter((t) => [[true, true], [true, false], [false, true], [false, false]].every(([A, B]) => value(t, A, B) !== value(stem.join(' '), A, B))));
  },
  cikarim: ({ kind, f, v }, q) => {
    const rows = table(PQR).filter((e) => +evalLogic(f, e) === v);
    return kind === 'uclu' ? single(rows.map(triple)) : single(values(q).filter((t) => rows.every((e) => evalLogic(t, e))));
  },
  kart: ({ f, color, cut, want }, q) => single(values(q).filter((card) => { const [k, n] = card.split(' '); return +evalLogic(f, { p: k === color, q: Number(n) % 2 === 0, r: Number(n) > cut }) === want; })),
  sayisal: ({ facts }, q) => {
    const ok = ([type, a, b]) => ({ asal: () => seq(1, a).filter((d) => a % d === 0).length === 2, kare: () => a * a === b, kucuk: () => a < b, uce: () => [...String(a)].reduce((x, y) => x + Number(y), 0) % 3 === 0, kesir: () => 1 / a > 1 / b })[type]();
    const env = Object.fromEntries(PQR.map((n, i) => [n, ok(facts[i])])); return single(values(q).filter((t) => evalLogic(t, env)));
  },
  sadelestir: ({ f }, q) => single(values(q).filter((t) => table(['p', 'q']).every((e) => evalLogic(t, e) === evalLogic(f, e)))),
  satir: ({ kind, n, rows, f }) => (kind === 'dogru' ? table(PQR).filter((e) => evalLogic(f, e)).length : kind === 'sayi' ? table(seq(1, n).map((k) => `x${k}`)).length : single(seq(1, 12).filter((k) => table(seq(1, k).map((j) => `x${j}`)).length === rows))),
};
