import { compileTex, evalTex, roman, seq } from '../matematik-cozucu.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { lim, side } from './limit.mjs';

const near = (a, b, e = 1e-6) => Math.abs(a - b) < e * Math.max(1, Math.abs(a), Math.abs(b));
const num = (v) => (typeof v === 'object' ? v.n / v.d : v);
const tidy = (v) => Math.round(v * 1e8) / 1e8;
/** Ek yerinde soldan ve sağdan limit aynı mı? */
const joined = (f, g, x) => near(side(f, x, -1), side(g, x, 1));
/** Şıklar arasında koşulu sağlayan tek değer. */
const among = (q, ok) => sole(q.options.map((o) => num(o.value)).filter(ok));
/** x = a noktasında sürekli ve değeri c olan fonksiyonlar; biri a + 1’de kopuk. */
const through = (a, c) => [(x) => c + (x - a), (x) => c - 2 * (x - a), (x) => c + 5 * (x - a) ** 2, () => c, (x) => (x < a + 1 ? c + (x - a) : c + 7)];
const holds = (f, a) => { const v = f(a); return Number.isFinite(v) && near(lim(f, a), v); };
const CLAIM = {
  sag: (f, a, c) => near(side(f, a, 1), c), komsu: (f, a) => holds(f, a + 1), kare: (f, a) => holds((x) => f(x) ** 2, a), ters: (f, a) => holds((x) => 1 / f(x), a),
  buyuk: (f, a, c) => seq(1, 40).every((i) => f(a + i / 10) > c), yakin: (f, a, c) => [1e-3, 1e-4, 1e-5].every((h) => f(a + h) > c - 1 && f(a - h) > c - 1),
};

export default {
  'uc-kosul': (d) => {
    if (d.kind === 'oncul') return roman(d.claims.map((k) => through(d.a, d.c).every((f) => CLAIM[k](f, d.a, d.c))));
    const m = sole(seq(-60, 60).filter((x) => evalTex(d.sol, { m: x }) === evalTex(d.nok, { m: x }))); const c = evalTex(d.sol, { m }); const n = sole(seq(-60, 60).filter((x) => evalTex(d.sag, { n: x }) === c)); return d.both ? m + n : c;
  },
  tipa: ({ src, low, a }, q) => { const L = lim((x) => evalTex(src, { x }), a); return among(q, (k) => near(evalTex(low, { k }), L)); },
  'ek-yeri': (d, q) => {
    if (d.kind === 'tek') return among(q, (k) => joined((x) => evalTex(d.A, { x, k }), (x) => evalTex(d.B, { x, k }), d.p));
    // İki ek yerini birden kapatan (a, b) aranır.
    const [L, R] = [side((x) => evalTex(d.A, { x }), d.p, -1), side((x) => evalTex(d.C, { x }), d.q, 1)]; const hit = seq(-70, 70).flatMap((a) => seq(-250, 250).map((b) => [a, b])).filter(([a, b]) => near(a * d.p + b, L) && near(a * d.q + b, R)); return hit.length === 1 ? evalTex(d.ask, { a: hit[0][0], b: hit[0][1] }) : NaN;
  },
  makas: (d) => {
    const [f, g] = [compileTex(d.A, ['x']), compileTex(d.B, ['x'])]; const X = seq(-40, 40).map((i) => i / 2).filter((a) => Math.abs(f(a) - g(a)) < 1e-9);
    if (d.kind === 'uclu') { const b = sole(seq(-60, 60).filter((x) => Math.abs(g(x) - d.w) < 1e-9)); return sole(X.filter((a) => a < b)) + b; }
    return d.kind === 'kosul' ? sole(X.filter((a) => a > 0)) : X.reduce((s, x) => (d.ask === 'toplamı' ? s + x : s * x), d.ask === 'toplamı' ? 0 : 1);
  },
  'ara-deger': (d, q) => {
    /** Uçları doğru parçalarıyla birleştiren en az dönüşlü eğrinin düzeyi kaç kez geçtiği. */
    const cross = (V, level) => seq(1, V.length - 1).reduce((s, i) => { let n = 0; for (let k = 0; k < 97; k += 1) { const at = (t) => V[i - 1] + (V[i] - V[i - 1]) * t - level(i - 1 + t); if (at(k / 97) * at((k + 1) / 97) <= 0) n += 1; } return s + (n ? 1 : 0); }, 0);
    if (d.kind === 'kok') return cross(d.V, () => d.c);
    return among(q, (v) => cross([d.fa, v], (t) => d.k * (d.a + (d.b - d.a) * t)) === 0);
  },
  'grafik-sureklilik': ({ X, ask }, q) => {
    const L = q.figure.items.filter((i) => i.type === 'poly').map((i) => i.points); const full = q.figure.items.filter((i) => i.type === 'point' && !i.hollow);
    return X.filter((x) => { const [l, r] = [L.find((p) => p[1][0] === x)[1][1], L.find((p) => p[0][0] === x)[0][1]]; const dot = full.find((p) => p.x === x); const v = dot ? dot.y : l; return ask === 'surekli' ? !(l === r && l === v) : l === r && l !== v; }).reduce((s, x) => s + x, 0);
  },
  'yalniz-bir': ({ p, q, A, B, C }) => { const [f, g, h] = [compileTex(A, ['x', 'a']), compileTex(B, ['x']), compileTex(C, ['x', 'a'])]; return sole(seq(-60, 60).filter((a) => [Math.abs(f(p, a) - g(p)) > 1e-9, Math.abs(g(q) - h(q, a)) > 1e-9].filter(Boolean).length === 1)); },
  carpim: ({ a, v, u, w, plus }, q) => among(q, (G) => { const [f, g] = [(x) => (x === a ? u : v + 2 * (x - a)), (x) => (x === a ? G : w - (x - a))]; return holds((x) => (plus ? f(x) + g(x) : f(x) * g(x)), a); }),
  'koksuz-payda': ({ kind, b, c }) => {
    /** Kolları yukarı bakan x² + px + r ifadesinin en küçük değeri (aralığı üçe bölerek). */
    const least = (p, r) => { let [lo, hi] = [-60, 60]; const f = (x) => x * x + p * x + r; for (let i = 0; i < 120; i += 1) { const [m, n] = [lo + (hi - lo) / 3, hi - (hi - lo) / 3]; if (f(m) < f(n)) hi = n; else lo = m; } return f((lo + hi) / 2); };
    return kind === 'say' ? seq(-40, 40).filter((m) => least(m, c) > 1e-9).length : seq(-10, 60).find((m) => least(b, m) > 1e-9);
  },
  'koklu-delik': ({ src, a }) => tidy(lim((x) => evalTex(src, { x }), a)),
};
