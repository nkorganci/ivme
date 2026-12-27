import { compileTex, roman, seq } from '../matematik-cozucu.mjs';
import { realRoots } from './ikinci-derece-denklemler.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { slope } from './turev.mjs';

const near = (a, b, e = 1e-6) => Math.abs(a - b) < e * Math.max(1, Math.abs(a), Math.abs(b));
const tidy = (v) => Math.round(v * 1e7) / 1e7;
const fn = (src, names = ['x']) => compileTex(src, names);
/** İntegral kuralı kullanmadan biriktirme: aralık ince şeritlere bölünür, şerit alanları toplanır (Simpson ağırlıkları). */
export const gather = (f, a, b, n = 240) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i += 1) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
const AT = [2.6, 3.4, 4.6, 5.2];
/** Şıklar arasında türevi src ifadesine eşit olanlar; + c yerine bir sayı konur. */
const undoes = (q, src, want = true) => { const f = fn(src); return sole(q.options.map((o) => o.value).filter((t) => { const F = fn(t.replace(/\$/g, ''), ['x', 'c']); return AT.every((x) => near(slope((v) => F(v, 2.5), x), f(x), 1e-5)) === want; })); };
/** p noktasında değeri P olan ve eğimi m(x) ile verilen fonksiyonun t’deki değeri. */
const walk = (m, p, P, t) => P + gather(m, p, t);
/** $k\int h(u)\,du$ biçimindeki şıkkı h(u) işlevine çevirir. */
const kernel = (t) => { const [, k, body] = t.match(/^\$(.*?)\\int (.*)\\,du\$$/); return compileTex(`${k || '1'} \\cdot (${body})`, ['u']); };

/** Değerleri verilen noktalardan geçen üç farklı fonksiyon; her biriyle aynı sonuç çıkmalı. */
const three = (P, of) => { const base = (x) => P.reduce((sum, [a, y], i) => sum + P.reduce((t, [b], j) => (j === i ? t : (t * (x - b)) / (a - b)), y), 0); const list = [0, 0.6, -0.8].map((e) => tidy(of((x) => base(x) + e * P.reduce((t, [a]) => t * (x - a), 1), e))); return list.every((v) => near(v, list[0], 1e-5)) ? list[0] : NaN; };
/** y' = g(x, y) eğim kuralını küçük adımlarla izleyerek (p, P) noktasından q’ya gider (Runge–Kutta). */
const follow = (g, p, P, q, n = 1200) => { const h = (q - p) / n; let y = P; for (let i = 0; i < n; i += 1) { const x = p + i * h; const a = g(x, y); const b = g(x + h / 2, y + (h * a) / 2); const c = g(x + h / 2, y + (h * b) / 2); y += (h * (a + 2 * b + 2 * c + g(x + h, y + h * c))) / 6; } return y; };
/** f ve f' geçen KaTeX ifadesi → (f, x, c) işlevi: f büyük harfle çağrılır, f'(…) eğimden okunur. */
const withF = (src) => { const js = src.replace(/\\left|\\right/g, '').replace(/\\cdot/g, '*').replace(/f'\^?/g, 'D').replace(/f\^(\d+)\(x\)/g, '(f(x))^$1').replace(/f/g, 'F').replace(/\\dF/g, '\\df').replace(/([\d}a-z)])\s*(?=[DF])/g, '$1*'); const run = compileTex(js, ['x', 'c', 'F', 'D']); return (f, x, c = 0) => run(x, c, f, (v) => slope(f, v)); };
const TESTF = [(x) => x * x + 3, (x) => x ** 3 - 2 * x + 40, (x) => 5 + Math.sin(x)];
/** Sözle yazılan eğim kuralı: “apsisinin 2 fazlasının karesinin 3 katına” → x işlevi. */
const spoken = (stem) => { const words = stem.match(/o noktanın apsisinin (.*?) eşittir/)[1].split(' '); return (x) => { let v = x; for (let i = 0; i < words.length; i += 1) { if (words[i].startsWith('kare')) v *= v; else { const n = Number(words[i]); i += 1; v = words[i].startsWith('kat') ? v * n : words[i].startsWith('faz') ? v + n : v - n; } } return v; }; };

const F1 = [(x) => x * x, (x) => x ** 3 - x, (x) => 2 * x + 1]; const PAIRS = F1.flatMap((f) => F1.map((g) => [f, g])); const X = [0.4, 1.3, 2.2];
const flat = (h) => X.every((x) => near(h(x), h(0.9)));
const anti = (f) => (x) => gather(f, 0, x, 40);
const CLAIM = {
  geri: () => F1.every((f) => X.every((x) => near(slope((v) => anti(f)(v) + 7, x), f(x)))),
  // Aynı türevli bütün fonksiyonlar f ile aynı mı? Kaydırılmış olanı da aileden.
  esit: () => F1.every((f) => [0, 3].every((c) => X.every((x) => near(f(0) + c + gather((v) => slope(f, v), 0, x, 40), f(x))))),
  fark: (k) => F1.every((f) => flat((x) => f(x) - (f(x) + k))), ayni: (k) => F1.every((f) => X.every((x) => near(f(x), f(x) + k))),
  ekle: (k) => F1.every((f) => X.every((x) => near(slope((v) => anti(f)(v) + k, x), f(x)))), kat: (k) => F1.every((f) => X.every((x) => near(slope((v) => k * anti(f)(v), x), f(x)))),
  carpim: () => PAIRS.every(([f, g]) => X.every((x) => near(slope((v) => anti(f)(v) * anti(g)(v), x), f(x) * g(x)))), toplam: () => PAIRS.every(([f, g]) => X.every((x) => near(slope((v) => anti(f)(v) + anti(g)(v), x), f(x) + g(x)))),
};

export default {
  aile: (d, q) => {
    if (d.kind === 'oncul') return roman(d.claims.map((id) => CLAIM[id](d.k)));
    if (d.kind === 'degil') return undoes(q, d.src, false);
    // g için iki noktadan geçen üç farklı eğri; f aynı eğimle kendi başlangıcından yürür.
    const list = [(x) => x, (x) => x * x + 9 * x, (x) => Math.sin(x)].map((h) => { const g = (x) => d.B + ((d.C - d.B) * (h(x) - h(d.p))) / (h(d.t) - h(d.p)); return tidy(walk((x) => slope(g, x), d.p, d.A, d.t)); });
    return list.every((v) => near(v, list[0])) ? list[0] : NaN;
  },
  kuvvet: (d, q) => undoes(q, d.src),
  kosul: (d) => tidy(walk(fn(d.src, [d.kind === 'yol' ? 't' : 'x']), d.p, d.S, d.q)),
  dogrusal: (d, q) => {
    if (d.kind === 'us') return undoes(q, d.src);
    if (d.kind === 'katsayi') return sole(seq(1, 9).flatMap((m) => seq(-60, 60).filter((k) => k && AT.every((x) => near(slope((v) => (d.a * v + d.b) ** m / k, x), (d.a * x + d.b) ** d.n, 1e-5))).map((k) => k + m)));
    const [x0, x1] = [d.a * d.u, d.a * d.w]; const list = [0, 1, -0.7].map((e) => { const f = (x) => d.P + ((d.Q - d.P) * (x - x0)) / (x1 - x0) + e * (x - x0) * (x - x1); return tidy(gather((x) => slope(f, d.a * x), d.u, d.w)); });
    return list.every((v) => near(v, list[0])) ? list[0] : NaN;
  },
  yerine: (d, q) => undoes(q, d.src),
  'sonucu-verilmis': ({ kind, src, t }) => { const v = slope(fn(src), t); return tidy(kind === 'duz' ? v : kind === 'xli' ? v / t : v * t); },
  'ac-bol': (d, q) => undoes(q, d.src),
  'ikinci-turevden': ({ src, p, P, s, S, t }) => { const m = fn(src); return tidy(walk((x) => walk(m, p, P, x), s, S, t)); },
  'dogrusal-turev': ({ q, r }, { figure }) => { const [A, B] = figure.items.filter((i) => i.type === 'point'); const m = (x) => A.y + ((B.y - A.y) * (x - A.x)) / (B.x - A.x); return tidy(walk(m, 0, q, r)); },
  'd-ile-integral': (d, q) => {
    if (d.kind === 'sabit') { const G = fn(d.src); return tidy(walk((x) => slope(G, x), d.p, d.P, d.t)); }
    if (d.kind === 'deger') return tidy(slope((v) => gather(fn(d.src), 0, v), d.t));
    // k üzerinden biriktirilir, sonra x’e göre eğime bakılır.
    if (d.kind === 'harf') { const f = fn(d.src); const want = (x, k) => slope((v) => gather(() => f(v), 0, k), x); return sole(q.options.map((o) => o.value).filter((t) => { const F = fn(t.replace(/\$/g, ''), ['x', 'k', 'c']); return AT.every((x) => [1.3, 2.7].every((k) => near(F(x, k, 2.5), want(x, k), 1e-5))); })); }
    const y = d.plain ? fn(d.src) : (v) => gather(fn(d.src), 0, v);
    return sole(q.options.map((o) => o.value).filter((t) => { const m = t.match(/^\$\((.*)\)\\,dx\$$/); return m && !m[1].includes('c') && AT.every((x) => near(fn(m[1])(x), slope(y, x), 1e-5)); }));
  },
  // d(h) adımı, h cetvelindeki adımdır: şıkkın eğimi src · (h’nin eğimi) olmalı.
  'd-ac': ({ src, inner }, q) => { const [f, h] = [fn(src), fn(inner)]; return sole(q.options.map((o) => o.value).filter((t) => { const F = fn(t.replace(/\$/g, ''), ['x', 'c']); return AT.every((x) => near(slope((v) => F(v, 2.5), x), f(x) * slope(h, x), 1e-5)); })); },
  'turevi-hazir': (d, q) => {
    const f = fn(d.src); const F = (v) => gather(f, 0, v, 60);
    if (d.kind === 'egim') return tidy(slope(F, d.t));
    if (d.kind === 'ikinci') return tidy(slope((v) => slope(F, v, 1e-2), d.t, 1e-2));
    if (d.kind === 'azalan') return sole(q.options.map((o) => o.value).filter((t) => { const [a, b] = t.replace(/[$[\]()]/g, '').replace('-\\infty', '-30').replace('\\infty', '30').replace('{,}', '.').split(', ').map(Number); return seq(0, 60).every((i) => { const x = a + ((b - a) * i) / 60; return i === 60 || F(x + (b - a) / 60) < F(x) + 1e-9; }); }));
    const R = realRoots(f);
    if (d.kind === 'toplam') return tidy(R.reduce((x, y) => x + y, 0));
    return tidy(sole(R.filter((r) => (d.max ? F(r) > F(r - 0.01) && F(r) > F(r + 0.01) : F(r) < F(r - 0.01) && F(r) < F(r + 0.01)))));
  },
  // f = Ax² + Bx (ya da Kxʲ) adayları denenir; eşitliğin iki yanının eğimi her yerde aynı olmalı.
  'turev-iki-yanda': (d) => {
    const g = fn(d.src);
    if (d.kind === 'kare') { const hit = [1, 2, 3].flatMap((j) => seq(1, 72).map((i) => [i / 12, j])).filter(([K, j]) => { const f = (x) => K * x ** j; return AT.every((x) => near(g(x) * slope(f, x), slope((v) => d.n * f(v) ** 2, x), 1e-5)); }); return hit.length === 1 ? tidy(hit[0][0] * d.t ** hit[0][1]) : NaN; }
    if (d.kind === 'polinom') { const hit = seq(-1, 1).flatMap((A) => seq(-10, 10).flatMap((B) => seq(-9, 9).map((C) => [A, B, C]))).filter(([A, B, C]) => { const f = (x) => A * x * x + B * x + C; return AT.every((x) => near(2 * A + f(x), slope(g, x), 1e-5)); }); return hit.length === 1 ? tidy(hit[0][0] * d.t ** 2 + hit[0][1] * d.t + hit[0][2]) : NaN; }
    const L = fn(d.left); const hit = seq(-6, 6).flatMap((A) => seq(-14, 14).map((B) => [A / 2, B])).filter(([A, B]) => { const f = (x) => A * x * x + B * x; return AT.every((x) => near(f(x) + g(x), slope((v) => L(v) * f(v), x), 1e-5)); });
    if (hit.length !== 1) return NaN; const f = (x) => hit[0][0] * x * x + hit[0][1] * x; return tidy(d.ask ? f(d.t) - f(d.p) + d.P : slope(f, d.t));
  },
  'egim-sozle': (d, q) => tidy(walk(spoken(q.stem), d.p, d.P, d.q)),
  'teget-bilgi': (d) => { const f = fn(d.src, ['x', 'k']); const k = seq(-90, 90).filter((v) => near(f(d.s, v), d.E)); return k.length === 1 ? tidy(walk((x) => f(x, k[0]), d.p, d.P, d.q)) : NaN; },
  // Sınıra kadar bir kural, sınırdan sonra öbür kural: yol iki parça hâlinde yürünür.
  'parcali-turev': (d) => { const [l, r] = [fn(d.left), fn(d.right)]; const lower = Math.min(d.from, d.to); const upper = Math.max(d.from, d.to); const change = gather(l, lower, d.b) + gather(r, d.b, upper); return tidy(d.P + (d.to > d.from ? change : -change)); },
  'degisken-ayir': (d) => tidy(follow(fn(d.slope, ['x', 'y']), d.p, d.P, d.q)),
  fonksiyonlu: (d, q) => {
    if (d.kind === 'deger') { const g = fn(d.src); const u = fn(d.inner); return three(d.at.map((x, i) => [x, d.val[i]]), (f) => d.H + gather((x) => g(x) * slope(f, u(x)), d.p, d.q, 2000)); }
    const src = withF(d.src); return sole(q.options.map((o) => o.value).filter((t) => { const F = withF(t.replace(/\$/g, '')); return TESTF.every((f) => [1.1, 1.4, 1.7].every((x) => near(slope((v) => F(f, v, 2.5), x), src(f, x), 1e-4))); }));
  },
  'kural-geri': (d) => {
    if (d.kind === 'carpim' || d.kind === 'bolum') { const m = fn(d.src); return tidy(follow(d.kind === 'carpim' ? (x, y) => (m(x) - y) / x : (x, y) => x * m(x) + y / x, d.p, d.P, d.q)); }
    // g ve h’nin yalnız iki değeri belli: aradaki yol nasıl olursa olsun sonuç aynı çıkmalı.
    const [p, q] = [d.p, d.q]; const list = [0, 0.4, -0.3].map((e) => { const line = ([a, b], w) => (x) => a + ((b - a) * (x - p)) / (q - p) + w * (x - p) * (x - q); const [g, h] = [line(d.g, e), line(d.h, d.kind === 'tablobol' ? 0 : -e)]; if (d.kind === 'tablo') return tidy(d.A + gather((x) => slope(g, x) * h(x) + g(x) * slope(h, x), p, q)); return d.h[0] * d.h[1] > 0 ? tidy(d.A + gather((x) => (slope(g, x) * h(x) - g(x) * slope(h, x)) / h(x) ** 2, p, q, 4000)) : d.A + d.g[1] / d.h[1] - d.g[0] / d.h[0]; });
    return list.every((v) => near(v, list[0], 1e-5)) ? Math.round(list[0] * 1e4) / 1e4 : NaN;
  },
  'zor-yerine': (d, q) => undoes(q, d.src),
  'donusum-yaz': ({ src, inner }, q) => { const [f, g] = [fn(src), fn(inner)]; return sole(q.options.map((o) => o.value).filter((t) => { const h = kernel(t); return [6.3, 7.1, 8.4].every((x) => near(h(g(x)) * slope(g, x), f(x), 1e-5)); })); },
};
