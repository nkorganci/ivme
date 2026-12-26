import { add, evalTex, seq } from '../matematik-cozucu.mjs';

const sole = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : `belirsiz (${l.length})`; };
/** |…| yazımını da okuyan değer. */
export const absTex = (t, vars) => { let s = t; for (let i = 0; i < 6 && s.includes('|'); i += 1) s = s.replace(/\|([^|]+)\|/, (_, u) => `(${Math.abs(evalTex(u, vars))})`); return evalTex(s, vars); };
/** Kırık çizginin yarım adımlarla tablosu: köşeden köşeye yürür. */
export const table = (P) => { const t = new Map(); P.slice(1).forEach(([c, d], i) => { const [a, b] = P[i]; const n = 2 * (c - a); for (let j = 0; j <= n; j += 1) t.set(a + j / 2, b + ((d - b) * j) / n); }); return t; };
/** L = R bağıntısında x için kaç y olduğunu ince taramayla sayar. */
const answers = (eq, x) => { const [l, r] = eq.split('='); const g = (y) => absTex(l, { x, y }) - absTex(r, { x, y }); let n = 0; let old = g(-12.003); for (let y = -11.943; y < 12; y += 0.06) { const v = g(y); if (v === 0 || old * v < 0) n += 1; old = v; } return n; };
const body = (o) => o.replace(/\$/g, '').replace('f(x) = ', '');
/** f belli bir aralıkta bire bir mi: yarım adımlı ızgarada tekrar eden değer arar. */
const oneToOne = (t, from) => { const v = seq(from, from + 24, 0.5).map((x) => Number(absTex(t, { x }).toFixed(6))); return new Set(v).size === v.length; };
const ranked = (w, label) => `$${[0, 1, 2].sort((i, j) => w[i] - w[j]).map((i) => label[i]).join(' < ')}$`;

export default {
  oku: ({ kind, P, p, q, k }) => {
    const t = table(P); if (kind === 'deger') return t.get(p) + t.get(q);
    if (kind === 'kok') return [...t.values()].filter((y) => y === k).length;
    return seq(-12, 12).filter((y) => [...t.values()].includes(y)).length;
  },
  cetvel: ({ kind, body: f }, q) => {
    const all = q.options.map((o) => o.value);
    if (kind === 'fonksiyon') return sole(all.filter((o) => seq(-3, 6).every((x) => answers(body(o), x) <= 1)));
    if (kind === 'birebir') return sole(all.filter((o) => oneToOne(body(o), -12)));
    return seq(-12, 12).find((a) => oneToOne(f, a));
  },
  isaret: ({ r, m, u, v, c, rel }) => seq(-5, 5).filter((x) => { const w = m * (x - r) * c * (x - u) * (x - v); return { '<': w < 0, '>': w > 0, '\\le': w <= 0, '\\ge': w >= 0 }[rel]; }).length,
  egim: ({ kind, a, c, e, fa, fc, start }) => {
    // Adım adım yürüyerek: bir adımın değeri c − a adımda fc − fa'yı vermeli.
    const m = sole(seq(-60, 60).filter((w) => { let y = fa; for (let x = a; x < c; x += 1) y += w; return y === fc; }));
    let y = fa; if (kind === 'nokta') { for (let x = a; x < e; x += 1) y += m; return y; }
    for (let x = a; x > 0; x -= 1) y -= m; if (start) return y;
    if (kind === 'taksi') { for (let x = 0; x < e; x += 1) y += m; return y; }
    let t = 0; while (y > 0) { y += m; t += 1; } return t;
  },
  karsilastir: ({ kind, L, p }) => {
    if (kind === 'dikey') return ranked(L.map(([m, n]) => m * p + n), ['f', 'g', 'h'].map((n) => `${n}(${p})`));
    return ranked(L.map(([m, n]) => seq(0, 6, 0.01).reduce((best, x) => (Math.abs(m * x + n - p) < Math.abs(m * best + n - p) ? x : best), 0)), ['a', 'b', 'c']);
  },
  'ic-ice': ({ P, p, q }) => { const t = table(P); return t.get(t.get(p)) + t.get(q); },
  'kok-toplami': ({ P, k, b }) => { const t = table(P); return add(seq(-20, 20, 0.5).filter((x) => t.get(x + b) === k)); },
  'x-f': ({ P, want }) => [...table(P)].filter(([x, y]) => Number.isInteger(x) && Math.sign(x * y) === want).length,
  'dogrusal-fark': ({ d, D, a, c }) => { const m = sole(seq(-60, 60).filter((w) => seq(1, d).reduce((y) => y + w, 0) === D)); const f = (x) => m * x + 7; return f(a + c) - f(a); },
  'mum-yarisi': ({ L1, T1, L2, T2 }) => sole(seq(0, 20, 0.5).filter((t) => Math.abs((L1 * (T1 - t)) / T1 - (L2 * (T2 - t)) / T2) < 1e-9)),
};
