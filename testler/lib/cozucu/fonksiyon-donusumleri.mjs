import { add, compileTex, seq } from '../matematik-cozucu.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';

/** "-2f(x - 3) + 1" gibi bir yazımı (f, x) => değer işlevine çevirir; f her sorguda dışarıdan verilir. */
export function trans(t) {
  const js = t.replace(/\$|\\left|\\right/g, '').replace(/\\dfrac\{(\w+)\}\{(\w+)\}/g, '(($1)/($2))').replace(/(\d|\))\s*(?=[fx(])/g, '$1*');
  return Function('f', 'x', `return ${js};`);
}
/** Köşeleri verilen kırık çizginin değeri; tanım kümesinin dışında NaN. */
const broken = (P) => (x) => { for (let i = 1; i < P.length; i += 1) { const [[a, b], [c, d]] = [P[i - 1], P[i]]; if (x >= a - 1e-9 && x <= c + 1e-9) return b + ((x - a) / (c - a)) * (d - b); } return NaN; };
const same = (a, b) => (Number.isNaN(a) && Number.isNaN(b)) || Math.abs(a - b) < 1e-9;
const pair = (t) => t.replace(/[$() ]/g, '').split(',').map(Number);
const set = (l) => `$[${Math.min(...l)}, ${Math.max(...l)}]$`;

/** f yalnız p’de tanımlı ve orada q: hangi şık yeni grafiğin üstünde? */
const onGraph = ({ p, q, t }, quiz) => { const T = trans(t); const only = (x) => (Math.abs(x - p) < 1e-9 ? q : NaN); return sole(quiz.options.map((o) => o.value).filter((v) => { const [x, y] = pair(v); return same(T(only, x), y); })); };
/** Yeni grafikteki (X, Y): f’ye giren sayıyı ve f’nin vermesi gereken değeri arar. */
const back = ({ X, Y, t }) => { const T = trans(t); let inner; const hit = seq(-90, 90).filter((v) => same(T((u) => { inner = u; return v; }, X), Y)); return hit.length === 1 ? `$(${inner}, ${hit[0]})$` : 'belirsiz'; };
/** f’nin görüntüsü [m, M] olsun: yeni fonksiyonun aldığı en küçük ve en büyük değer. */
const image = ({ m, M, t }) => set(seq(0, 1, 0.125).map((x) => trans(t)((u) => m + (M - m) * u, x)));
/** Kökleri verilen f için yeni denklemin kökleri: altıda birlik adımlarla dener. */
const rootSum = ({ roots, t }) => { const T = trans(t); const f = (x) => roots.reduce((v, r) => v * (x - r), 1); return Number(add(seq(-360, 360).map((n) => n / 6).filter((x) => Math.abs(T(f, x)) < 1e-6)).toFixed(6)); };
const lowest = (f) => seq(-20, 20).map((x) => [x, f(x)]).reduce((a, b) => (b[1] < a[1] ? b : a));

export default {
  dis: (d, q) => (d.kind === 'nokta' ? onGraph(d, q) : d.kind === 'goruntu' ? image(d) : seq(1, 40).find((k) => seq(-d.lo, d.hi, 0.25).every((v) => (d.up ? v + k : v - k) !== 0))),
  ic: (d, q) => (d.kind === 'nokta' ? onGraph(d, q) : d.kind === 'kok' ? rootSum(d) : set(seq(-30, 30).filter((x) => trans(d.t)((u) => (u >= d.m && u <= d.M ? 1 : NaN), x) === 1))),
  ayna: (d, q) => { if (d.kind === 'nokta') return onGraph(d, q); const [T, f] = [trans(d.t), compileTex(d.src, ['x'])]; return sole(q.options.map((o) => o.value).filter((v) => { const g = compileTex(v.replace(/\$/g, ''), ['x']); return seq(-4, 4).every((x) => same(T(f, x), g(x))); })); },
  germe: (d, q) => (d.kind === 'nokta' ? onGraph(d, q) : d.kind === 'kok' ? rootSum(d) : image(d)),
  sira: (d, q) => (d.kind === 'nokta' ? onGraph(d, q) : back(d)),
  'hangi-donusum': ({ P, Q }, q) => { const [f, g] = [broken(P), broken(Q)]; return sole(q.options.map((o) => o.value).filter((v) => seq(-12, 12, 0.25).every((x) => same(trans(v)(f, x), g(x))))); },
  'kok-toplami': rootSum,
  'nokta-geri': back,
  alan: ({ t, A }) => { const T = trans(t); const tent = (x) => Math.max(0, (A / 3) * (1 - Math.abs(x) / 3)); return Math.round(add(seq(-19.9995, 20, 0.001).map((x) => Math.abs(T(tent, x)) * 0.001)) * 10) / 10; },
  tepe: ({ src, t, trio }) => {
    const f = compileTex(src, ['x']); const tip = (w) => lowest((x) => trans(w)(f, x)); if (t) return `$(${tip(t).join(', ')})$`;
    const [[a, b], [c, d], [e, g]] = trio.map(tip); return Math.abs((c - a) * (g - b) - (e - a) * (d - b)) / 2;
  },
};
