import { evalTex, seq } from '../matematik-cozucu.mjs';

/** \{1, \{2, 3\}, \varnothing\} metnini iç içe diziye çevirir; aynı elemanı bir kez tutar. */
function parse(tex) {
  const t = tex.match(/\\\{|\\\}|\\varnothing|-?\d+/g); let i = 0;
  const one = () => { const x = t[i++]; if (x === '\\varnothing') return []; if (x !== '\\{') return Number(x); const out = []; while (t[i] !== '\\}') out.push(one()); i += 1; return out.filter((v, k) => out.findIndex((w) => key(w) === key(v)) === k); };
  return one();
}
const key = (x) => (Array.isArray(x) ? `{${x.map(key).sort().join()}}` : String(x));
const has = (A, x) => A.some((y) => key(y) === key(x));
/** n elemanlı kümenin bütün alt kümeleri (eleman sıraları). */
export const subsets = (n) => seq(0, 2 ** n - 1).map((m) => seq(0, n - 1).filter((i) => (m >> i) & 1));
const sole = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : `belirsiz (${l.length})`; };

export default {
  eleman: ({ kind, A, want }, q) => {
    const set = parse(A); if (kind === 'say') return set.length;
    const ok = (t) => { const [l, r] = t.replace(/\$/g, '').split(/\\in |\\subseteq /); if (r.trim() !== 'A') throw new Error(t); const x = parse(l); return t.includes('\\in ') ? has(set, x) : x.every((y) => has(set, y)); };
    return sole(q.options.map((o) => o.value).filter((t) => ok(t) === want));
  },
  'alt-kume': ({ kind, lo, hi, n, total }) => {
    if (kind === 'liste') return subsets(seq(-20, 20).filter((x) => lo <= x && x < hi).length).length;
    if (kind === 'oz') return subsets(n).filter((x) => x.length < n).length;
    return sole(seq(0, 9).filter((k) => { const all = subsets(k); const own = all.filter((x) => x.length < k).length; return (kind === 'toplam' ? all.length + own : own) === total; }));
  },
  sartli: ({ n, ins = [], outs = [], two, kind }) => subsets(n).filter((x) => ins.every((i) => x.includes(i)) && outs.every((i) => !x.includes(i)) && (!two || (kind === 'veya' ? two.some((i) => x.includes(i)) : two.filter((i) => x.includes(i)).length === 1))).length,
  esitlik: ({ L, R, ask }) => { const out = []; for (let x = -30; x <= 30; x += 1) for (let y = -30; y <= 30; y += 1) if (key([...new Set(L.map((t) => evalTex(t, { x, y })))]) === key([...new Set(R.map((t) => evalTex(t, { x, y })))])) out.push(evalTex(ask, { x, y })); return sole(out); },
  'kac-eleman': ({ kind, k, lo, hi, l, r, N, xs }) => {
    if (kind === 'kare') return seq(-60, 60).filter((x) => x * x < k).length;
    if (kind === 'aralik') return seq(-60, 60).filter((x) => (l ? x >= lo : x > lo) && (r ? x <= hi : x < hi)).length;
    return kind === 'bolen' ? seq(1, N).filter((d) => N % d === 0).length : new Set(xs.map((x) => x * x)).size;
  },
  artis: ({ k, D }) => sole(seq(0, 9).filter((n) => subsets(n + k).length - subsets(n).length === D)),
  'en-az': ({ n, most }) => subsets(n).filter((x) => (most ? x.length <= 1 : x.length >= 2)).length,
  arada: ({ A, B }) => subsets(B.length).filter((x) => A.every((a) => x.includes(B.indexOf(a)))).length,
  cift: ({ S }) => subsets(S.length).filter((x) => x.length && x.reduce((p, i) => p * S[i], 1) % 2 === 0).length,
};
