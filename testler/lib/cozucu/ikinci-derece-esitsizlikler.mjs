import { add, compileTex, evalTex, seq } from '../matematik-cozucu.mjs';

export const sole = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : `belirsiz (${l.length})`; };
const num = (t) => (t === '\\infty' ? Infinity : t === '-\\infty' ? -Infinity : evalTex(t));
/** Küme yazımını ((1, 4], \{2\}, ℝ − \{3\}, ∪) üyelik testine çevirir. */
export function member(src) {
  const t = src.replace(/\$|\s|\\left|\\right/g, ''); if (t === '\\mathbb{R}') return () => true; if (t === '\\varnothing') return () => false;
  const hole = t.match(/^\\mathbb\{R\}-\\\{(.+)\\\}$/); if (hole) { const l = hole[1].split(',').map(num); return (x) => !l.includes(x); }
  const parts = t.split('\\cup').map((p) => {
    const dots = p.match(/^\\\{(.+)\\\}$/); if (dots) { const l = dots[1].split(',').map(num); return (x) => l.includes(x); }
    const m = p.match(/^([[(])(.+),(.+)([\])])$/); if (!m) throw new Error(`Küme okunamadı: ${src}`); const [lo, hi] = [num(m[2]), num(m[3])];
    return (x) => (x > lo || (m[1] === '[' && x === lo)) && (x < hi || (m[4] === ']' && x === hi));
  });
  return (x) => parts.some((f) => f(x));
}
const ready = new Map();
/** Eşitsizlik metni verilen değerlerle doğru mu? Tanımsızsa yanlış. */
export function holds(src, vars) {
  const names = Object.keys(vars); const key = `${src}|${names}`; if (!ready.has(key)) { const m = src.match(/^(.*?)\s*(\\le|\\ge|<|>)\s*(.*)$/); ready.set(key, [compileTex(m[1], names), m[2], compileTex(m[3], names)]); }
  const [f, rel, g] = ready.get(key); const v = Object.values(vars); const [a, b] = [f(...v), g(...v)]; if (!Number.isFinite(a) || !Number.isFinite(b)) return false; const d = a - b; const zero = Math.abs(d) < 1e-9;
  return { '<': d < 0 && !zero, '>': d > 0 && !zero, '\\le': d < 0 || zero, '\\ge': d > 0 || zero }[rel];
}
/** Sayı doğrusu: her tam sayı, iki yanındaki çok yakın noktalar ve yarımlar. */
export const LINE = seq(-14, 14).flatMap((v) => [v - 0.01, v, v + 0.01, v + 0.5]);
/** Testi sayı doğrusunun her noktasında aynı sonucu veren tek şık. */
export const fits = (test, q, line = LINE) => { const want = line.map((x) => !!test(x)); return sole(q.options.filter((o) => { const f = member(o.value); return line.every((x, i) => f(x) === want[i]); }).map((o) => o.value)); };
const bySet = (d, q) => fits((x) => holds(d.t, { x }), q);
const ALL = seq(-30, 30);
/** Verilen kümeyi tam olarak veren katsayılar. */
const tuned = (list, rel, set) => { const g = member(set); const want = LINE.map((x) => g(x)); return list.filter(([a, b, c]) => LINE.every((x, i) => says[rel](a * x * x + b * x + c) === want[i])); };
const says = { '<': (v) => v < 0, '>': (v) => v > 0, '\\le': (v) => v <= 0, '\\ge': (v) => v >= 0 };

export default {
  isaret: bySet, parabol: bySet, kat: bySet, kesir: bySet,
  delta: (d, q) => (d.t ? bySet(d, q) : seq(-5, 90).find((c) => seq(-40, 40, 0.25).every((x) => holds(`${d.lhs} ${d.eq ? '\\ge' : '>'} 0`, { x, c })))),
  say: ({ t, n, ask }) => { const hit = seq(-20, 30).filter((a) => seq(-40, 50).filter((x) => holds(t, { x, a })).length === n); return ask === 'çarpım' ? hit.reduce((a, b) => a * b, 1) : Math[ask === 'büyük' ? 'max' : 'min'](...hit); },
  'tam-sayi': ({ t, sum }) => { const l = ALL.filter((x) => holds(t, { x })); return sum ? add(l) : l.length; },
  'her-x': ({ t, kind, pos }) => { const ok = seq(-30, 30).filter((m) => seq(-40, 40, 0.25).every((x) => holds(t, { x, m }))); return kind === 'bas' ? Math[pos ? 'min' : 'max'](...ok) : ok.length; },
  'kume-verilir': ({ c, rel, set }) => sole(tuned(c === undefined ? seq(-20, 20).flatMap((b) => seq(-50, 0).map((k) => [1, b, k])) : seq(-9, 9).filter(Boolean).flatMap((a) => seq(-40, 40).map((b) => [a, b, c])), rel, set).map(([a, b, k]) => (c === undefined ? b + k : a + b))),
  'grafik-carpim': ({ a, p, q, m, r, rel }, quiz) => fits((x) => says[rel](a * (x - p) * (x - q) * m * (x - r)), quiz),
  problem: (d) => {
    if (d.kind === 'top') return Number((seq(0, 20, 0.001).filter((t) => -5 * t * t + d.V * t > d.H + 1e-9).length / 1000).toFixed(1));
    if (d.kind === 'alan') return seq(1, 60).filter((x) => x * (x + d.k) < d.A).length;
    return seq(0, 100).filter((x) => (d.eq ? (x - d.p) * (d.q - x) >= 0 : (x - d.p) * (d.q - x) > 0)).length;
  },
};
