import { compileTex, evalTex, roman, seq } from '../matematik-cozucu.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { graph, lim, side } from './limit.mjs';
import { trig } from './trigonometrik-fonksiyonlar.mjs';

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
  'en-genis': (d) => {
    if (d.way === 'payda') { const hit = seq(-40, 40).flatMap((a) => seq(-80, 80).map((b) => [a, b])).filter(([a, b]) => [d.r, d.z].every((x) => x * x + a * x + b === 0)); return hit.length === 1 ? evalTex(d.ask, { a: hit[0][0], b: hit[0][1] }) : NaN; }
    const f = compileTex(d.src, ['x']); const fine = (x) => Number.isFinite(f(x));
    return d.way === 'toplam' ? seq(-40, 40).filter((x) => !fine(x)).reduce((s, x) => s + x, 0) : seq(-40, d.end).filter(fine).length;
  },
  // Kırık çizgi boyunca küçük adımlarla yürür, paydanın işaret değiştirdiği yerleri sayar.
  'payda-grafik': ({ c, abs }, q) => { const { at } = graph(q); const P = q.figure.items.find((i) => i.type === 'poly').points; const [lo, hi] = [P[0][0], P.at(-1)[0]]; const f = (x) => (abs ? Math.abs(at(x)) : at(x)) - c; const n = 9973; const X = seq(1, n - 1).map((i) => lo + ((hi - lo) * i) / n); return X.slice(1).filter((x, i) => f(x) * f(X[i]) < 0).length; },
  'parcali-kopuk': ({ P }) => { const f = (x) => { const [src] = P.find(([, lo, hi]) => x >= lo && x < hi); return evalTex(src, { x }); }; return seq(-15, 15).filter((x) => !holds(f, x)).reduce((s, x) => s + x, 0); },
  'uc-satir': ({ c, rows, ask }) => { const [l, m, r] = rows.map((t) => compileTex(t, ['x', 'a', 'b'])); const hit = seq(-40, 40).flatMap((a) => seq(-40, 40).map((b) => [a, b])).filter(([a, b]) => near(side((x) => l(x, a, b), c, -1), m(c, a, b)) && near(side((x) => r(x, a, b), c, 1), m(c, a, b))); return hit.length === 1 ? evalTex(ask, { a: hit[0][0], b: hit[0][1] }) : NaN; },
  'trigli-ek': (d, q) => {
    const row = (src) => (x, a = 0) => trig(src, { x, a });
    if (d.kind === 'aci') return sole(q.options.map((o) => o.value).filter((v) => { const k = Math.PI / Number(v.match(/\{(\d+)\}\$$/)[1]); return near(row(d.L)(k), row(d.R)(k)); }));
    return among(q, (a) => near(row(d.left)(d.at * Math.PI, a), row(d.right)(d.at * Math.PI)));
  },
  'toplam-surekli': ({ c, F, G, times }, q) => among(q, (a) => { const f = (x) => evalTex(F[x < c ? 0 : 1], { x }); const g = (x) => evalTex(G[x < c ? 0 : 1], { x, a }); return holds((x) => (times ? f(x) * g(x) : f(x) + g(x)), c); }),
  // 0 noktasında soldan, noktada ve sağdan değerleri ayrı seçilen bütün f, g çiftleri denenir.
  'surekli-oncul': ({ given, claims }) => {
    const V = [-1, 0, 1, 2]; const T = V.flatMap((l) => V.flatMap((v) => V.map((r) => [l, v, r]))); const ok = ([l, v, r]) => l === v && v === r; const mix = (f, g, op) => f.map((x, i) => op(x, g[i])); const minus = (x, y) => x - y;
    const CLAIMS = { toplamKopuk: (f, g) => !ok(mix(f, g, (x, y) => x + y)), carpimKopuk: (f, g) => !ok(mix(f, g, (x, y) => x * y)), mutlakF: (f) => ok(f.map(Math.abs)), mutlakSurekli: (f) => !ok(f.map(Math.abs)), kareG: (f, g) => !ok(g.map((x) => x * x)), ucKat: (f, g) => !ok(g.map((x) => 5 * x)), ikisiSurekli: (f, g) => !(ok(mix(f, g, (x, y) => x + y)) && ok(mix(f, g, minus))), esit: (f, g) => f[1] === g[1], farkLimit: (f, g) => f[0] - g[0] === f[2] - g[2], fSurekli: (f) => ok(f), tersFark: (f, g) => ok(mix(g, f, minus)), kareFark: (f, g) => ok(mix(f, g, minus).map((x) => x * x)) };
    const fit = { biri: (f, g) => ok(f) && !ok(g), ikisi: (f, g) => !ok(f) && !ok(g), fark: (f, g) => ok(mix(f, g, minus)) }[given]; const list = T.flatMap((f) => T.map((g) => [f, g])).filter(([f, g]) => fit(f, g)); return roman(claims.map((k) => list.every(([f, g]) => CLAIMS[k](f, g))));
  },
};
