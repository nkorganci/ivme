import { compileTex, roman, seq } from '../matematik-cozucu.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { slope } from './turev.mjs';

const near = (a, b, e = 1e-6) => Math.abs(a - b) < e * Math.max(1, Math.abs(a), Math.abs(b));
const tidy = (v) => Math.round(v * 1e6) / 1e6;
/** Sayısal sonucu, paydası küçük olan en yakın kesre oturtur (5040 = 7!). */
const snap = (v) => Math.round(v * 5040) / 5040;
const fn = (src) => compileTex(src, ['x']);
/** Aralıkta en büyük (sign = 1) ya da en küçük değer ve yeri: sık tarama, sonra üçe bölerek daraltma. */
export const best = (f, lo, hi, sign = 1) => {
  const N = 4000; let at = lo; for (let i = 0; i <= N; i += 1) { const x = lo + ((hi - lo) * i) / N; if (sign * (f(x) - f(at)) > 0) at = x; }
  let [a, b] = [Math.max(lo, at - (hi - lo) / N), Math.min(hi, at + (hi - lo) / N)]; for (let i = 0; i < 80; i += 1) { const [m, n] = [a + (b - a) / 3, b - (b - a) / 3]; if (sign * (f(m) - f(n)) < 0) a = m; else b = n; }
  const x = (a + b) / 2; return { x, y: [f(x), f(lo), f(hi)].reduce((u, v) => (sign * (v - u) > 0 ? v : u)) };
};
/** Koşulu sağlayan tek tam sayı çifti. */
const pair = (ok, R = 60) => { const hit = seq(-R, R).flatMap((a) => seq(-3 * R, 3 * R).map((b) => [a, b])).filter(([a, b]) => ok(a, b)); return hit.length === 1 ? hit[0] : [NaN, NaN]; };
/** Türevin işareti üç aralıkta verilince ona uyan, eğim büyüklükleri farklı yollar. */
const roads = ({ k, p, q }) => [0.2, 6].flatMap((u) => [0.2, 6].flatMap((v) => [0.2, 6].flatMap((w) => [-50, 7].map((c) => (x) => (x < p ? c + k * u * (x - p) : x < q ? c - k * v * (x - p) : c - k * v * (q - p) + k * w * (x - q))))));
const CLAIM = { lt: (f, a, b) => f(a) < f(b), max: (f, a) => f(a) > f(a - 0.1) && f(a) > f(a + 0.1), min: (f, a) => f(a) < f(a - 0.1) && f(a) < f(a + 0.1), pos: (f, a) => f(a) > 0, enb: (f, a) => seq(-60, 60).every((x) => f(x) <= f(a)), enk: (f, a) => seq(-60, 60).every((x) => f(x) >= f(a)) };
/** Kırık çizgi grafiğinin yüksekliği ve altında biriken değişim (türevden fonksiyona). */
const height = (P) => (x) => { const i = Math.min(P.length - 2, Math.max(0, P.findIndex(([u], j) => j && x <= u) - 1)); const [[a, u], [b, v]] = [P[i], P[i + 1]]; return u + ((v - u) * (x - a)) / (b - a); };
const gather = (g, a, b, n = 800) => { const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i += 1) s += g(a + (i + 0.5) * h) * h; return s; };
/** İşareti (s) ve yönü (d) belli, biri yatık biri dik iki f; x > 0. */
const twins = (s, d) => ({ 1: [(x) => 4 + 0.2 * x, (x) => x ** 3], '-1': [(x) => 5 - 0.2 * x, (x) => 40 / x ** 3] }[s * d]).map((f) => (x) => s * f(x));
/** Kökler: işaret değişen yerde ikiye bölme. */
const roots = (f, lo = -40, hi = 40, h = 0.05) => seq(0, Math.round((hi - lo) / h)).map((i) => lo + 0.0137 + i * h).filter((x) => f(x) * f(x + h) < 0).map((x) => { let [a, b] = [x, x + h]; for (let i = 0; i < 50; i += 1) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return (a + b) / 2; });
/** Üçüncü derece eğrinin tam sayı apsisli tepe ve çukur değeri. */
const peaks = (f) => [1, -1].map((w) => sole(seq(-12, 12).filter((x) => w * (f(x) - f(x - 0.05)) > 0 && w * (f(x) - f(x + 0.05)) > 0).map(f)));
const never = (d) => seq(-60, 60, 0.05).every((x) => d(x) > -1e-7);

/** Kırık çizgi f′ grafiğinden f’nin sıralaması ya da uç noktaları. */
function graph({ kind, X }, q) {
  const P = q.figure.items[0].points; const g = height(P); const [lo, hi] = [P[0][0], P.at(-1)[0]]; const f = (x) => gather(g, lo, x);
  if (kind === 'sirala') { const v = X.map((x) => [x, f(x)]).sort((a, b) => a[1] - b[1]); return `$${v.map(([x]) => `f(${x})`).join(' < ')}$`; }
  const Z = seq(lo + 1, hi - 1).filter((x) => Math.abs(g(x)) < 1e-9); const type = (z) => { const [l, c, r] = [f(z - 0.3), f(z), f(z + 0.3)]; return c > l && c > r ? 'max' : c < l && c < r ? 'min' : 'yok'; };
  return kind === 'say' ? Z.filter((z) => type(z) !== 'yok').length : sole(Z.filter((z) => type(z) === kind));
}

export default {
  yon: (d, q) => {
    if (d.kind === 'oncul') { const L = roads(d); return roman(d.claims.map(([id, ...a]) => L.every((f) => CLAIM[id](f, ...a)))); }
    const f = fn(d.src); return sole(q.options.map((o) => o.value).filter((t) => { const [a, b] = t.replace(/[$()]/g, '').split(', ').map((v) => ({ '-\\infty': -20, '\\infty': 20 }[v] ?? Number(v))); return seq(1, 19).every((i) => { const m = slope(f, a + ((b - a) * i) / 20); return d.down ? m < 0 : m > 0; }); }));
  },
  'turev-grafigi': (d, q) => graph(d, q),
  kubik: (d) => {
    if (d.kind === 'daima') return seq(-30, 30).filter((m) => never((x) => 3 * x * x + 2 * m * x + d.n)).length;
    const f = fn(d.src); return sole(seq(-12, 12).filter((x) => (d.top ? f(x) > f(x - 0.05) && f(x) > f(x + 0.05) : f(x) < f(x - 0.05) && f(x) < f(x + 0.05))).map(f));
  },
  'kapali-aralik': ({ src, lo, hi, big }) => tidy(best(fn(src), lo, hi, big ? 1 : -1).y),
  kutu: (d) => {
    if (d.kind === 'duvar') { const m = best((x) => x * (d.L - 2 * x), 0, d.L / 2); return Math.round((d.side ? d.L - 2 * m.x : m.y) * 1e4) / 1e4; }
    if (d.kind === 'kutu') { const m = best((x) => x * (d.L - 2 * x) ** 2, 0, d.L / 2); return Math.round((d.cut ? m.x : m.y) * 1e4) / 1e4; }
    if (d.kind === 'parabol') return tidy(best((x) => 2 * x * (d.c - x * x), 0, Math.sqrt(d.c)).y);
    const m = best((x) => x * x * (d.S - x), 0, d.S); return Math.round((d.first ? m.x : m.y) * 1e4) / 1e4;
  },
  'en-yakin': ({ kind, a, n, src, line, ask, up }) => {
    if (kind === 'kok') return snap(best((x) => (x - a) ** 2 + x, 0, 60, -1).x);
    if (kind === 'eksen') return snap(best((x) => x * x + (x * x - n) ** 2, 0, 12, -1).x ** 2);
    const [f, g] = [fn(src), fn(line)]; if (kind === 'dikey') return snap(best((x) => f(x) - g(x), -40, 40, up ? 1 : -1).y);
    // Doğruya dik uzaklık, dikey farkla orantılıdır; en küçük olduğu apsis aynıdır.
    const x = snap(best((t) => Math.abs(f(t) - g(t)), -40, 40, -1).x); return { x, y: f(x), xy: x * f(x) }[ask];
  },
  'artan-yargi': ({ s, d, want }, q) => sole(q.options.map((o) => o.value).filter((t) => { const h = compileTex(t.replace(/\$/g, '').replace(/f\(x\)/g, 'F').replace(/\[/g, '(').replace(/\]/g, ')'), ['x', 'F']); return twins(s, d).every((f) => seq(0.8, 3.1, 0.1).every((x) => want * (h(x + 0.05, f(x + 0.05)) - h(x, f(x))) > 0)); })),
  'turev-sifir': ({ kind, src, k, ask }) => {
    const flat = (g) => [-3, -1, 0, 2, 5].every((x) => near(g(x), g(1))); const R = seq(-30, 30);
    if (kind === 'dogru') { const g = compileTex(src, ['a', 'x']); return sole(R.filter((a) => flat((x) => g(a, x))).map((a) => g(a, k))); }
    if (kind === 'kare') { const g = compileTex(src, ['m', 'n', 'x']); const out = compileTex(ask, ['m', 'n']); return sole(seq(-5, 5).flatMap((m) => R.map((n) => [m, n])).filter(([m, n]) => flat((x) => g(m, n, x))).map(([m, n]) => out(m, n))); }
    const g = compileTex(src, ['a', 'b', 'x']); return sole(R.flatMap((a) => R.map((b) => [a, b])).filter(([a, b]) => flat((x) => g(a, b, x))).map(([a, b]) => g(a, b, k)));
  },
  'turev-sirala': (d, q) => {
    if (d.kind === 'sirala') return graph(d, q);
    // g ile h’nin ortak noktadaki değeri 0; eğimleri farklı dört çift aynı sırayı vermeli.
    const row = (m, n, w) => { const [g, h] = [m, -n].map((v) => (x) => d.up * v * ((x - d.a) + w * (x - d.a) ** 3)); const L = [['f', d.minus ? g(d.b) - h(d.b) : g(d.b) + h(d.b)], ['g', g(d.b)], ['h', h(d.b)]].sort((u, v) => u[1] - v[1]); return `$${L.map(([t]) => `${t}(${d.b})`).join(' < ')}$`; };
    return sole([row(0.3, 4, 0), row(5, 0.2, 0.1), row(1, 2, 0.3), row(2.5, 0.7, 0)]);
  },
  'f-grafigi': ({ kind, neg, claims }, q) => {
    const P = q.figure.items.find((i) => i.type === 'poly').points; const f = height(P); const d = (x) => (f(x + 0.04) - f(x - 0.04)) / 0.08; const inside = (a, b) => seq(1, 19).map((i) => a + ((b - a) * i) / 20);
    if (kind === 'oncul') return roman(claims.map(([id, a, b, c]) => ({ egim: () => Math.abs(d(a)) < 0.2, yon: () => inside(a, b).every((x) => c * d(x) > 0), uc: () => (b === 'max' ? f(a) > f(a - 0.5) && f(a) > f(a + 0.5) : f(a) < f(a - 0.5) && f(a) < f(a + 0.5)), carpim: () => b * f(a) * d(a) > 0 }[id]())));
    return sole(q.options.map((o) => o.value).filter((t) => { const [a, b] = t.replace(/[$()]/g, '').split(', ').map(Number); return inside(a, b).every((x) => (neg ? -1 : 1) * (kind === 'xf' ? x : f(x)) * d(x) > 0); }));
  },
  'basamak-topla': ({ A, at, steps }) => snap(A + gather((x) => steps.find(([a, b]) => x >= a && x < b)[2], steps[0][0], at, (at - steps[0][0]) * 40)),
  'ekstremum-bul': ({ kind, src, sum, diff, low }) => {
    const f = fn(src); if (kind === 'kesirli') return snap(low ? best(f, 0.05, 40, -1).y : best(f, -40, -0.05, 1).y);
    if (kind === 'degerler') { const [M, m] = peaks(f); return diff ? M - m : M + m; }
    const R = roots((x) => slope(f, x)); return R.length === 2 ? snap(sum ? R[0] + R[1] : R[0] * R[1]) : NaN;
  },
  'kose-uc': ({ kind, src, ask, left, right, c, diff }) => {
    const f = kind === 'mutlak' ? ((g) => (x) => Math.abs(g(x)))(fn(src.slice(1, -1))) : ((l, r) => (x) => (x < c ? l(x) : r(x)))(fn(left), fn(right));
    const ends = seq(-30, 30, 0.5).map((x) => [x, f(x) > f(x - 0.01) && f(x) > f(x + 0.01) ? 1 : f(x) < f(x - 0.01) && f(x) < f(x + 0.01) ? -1 : 0]).filter(([, w]) => w); const of = (w) => sole(ends.filter((e) => e[1] === w).map(([x]) => f(x)));
    if (kind === 'parcali') return diff ? of(1) - of(-1) : of(1) + of(-1);
    return { toplam: () => ends.reduce((t, [x]) => t + x, 0), tepe: () => of(1), sayi: () => ends.length }[ask]();
  },
  'grafikten-denklem': ({ kind, t }, q) => {
    // Kökler ve y eksenindeki sayı şekilden okunur; çizilen eğrinin birine değip birini kestiği de denetlenir.
    const P = q.figure.items.find((i) => i.type === 'poly').points; const g = height(P); const [r, s, y] = q.figure.items.filter((i) => i.type === 'point').map((i) => (i.color === 'warn' ? i.y : i.x)); const shut = g(r - 0.2) * g(r + 0.2) > 0 && g(s - 0.2) * g(s + 0.2) < 0; if (!shut || !near(g(0), y, 1e-3)) return NaN;
    if (kind === 'secim') return sole(q.options.map((o) => o.value).filter((v) => { const f = fn(v.replace(/\$/g, '')); return Math.abs(f(r)) < 1e-9 && Math.abs(f(s)) < 1e-9 && Math.abs(slope(f, r)) < 1e-6 && near(f(0), y); }));
    return snap((y / (r * r * -s)) * (t - r) ** 2 * (t - s));
  },
  'kok-sayisi': ({ kind, src }) => {
    const f = fn(src); if (kind === 'iki') { const [M, m] = peaks(f); return M + m; }
    const V = seq(-14, 14, 0.01).map(f); // Üstünde kalınan noktalar atılır; eğri doğruyu gerçekten geçtikçe işaret değişir, değip dönünce değişmez.
    const three = seq(-260, 260).filter((k) => { const S = V.map((v) => v - k).filter((v) => Math.abs(v) > 1e-7).map(Math.sign); return S.filter((v, i) => i && v !== S[i - 1]).length === 3; });
    return kind === 'say' ? three.length : three.reduce((a, k) => a - k, 0);
  },
  'nokta-toplam': ({ src, w, ask, big }) => { const f = fn(src); const m = best((x) => f(x) + w * x, -40, 40, big ? 1 : -1); return snap(ask === 'deger' ? m.y : f(snap(m.x))); },
  'kisitli-ifade': (d) => {
    const { kind, k, S, c, m, n, askY, plus } = d;
    if (kind === 'carpim' || kind === 'fark') return snap(best((x) => x * (kind === 'fark' ? k * x - S : S - k * x), -60, 60, kind === 'fark' ? -1 : 1).y);
    if (kind === 'kare') return snap(best((y) => (S - y) ** 2 + k * y * y, -60, 60, -1).y);
    if (kind === 'karma') return snap(best((x) => x * x + k * (x + c), -60, 60, -1).y);
    if (kind === 'agirlik') { const { x } = best((v) => m * Math.log(v) + n * Math.log(S - v), 1e-3, S - 1e-3); return snap(askY ? S - x : x); }
    return snap(best((x) => { const y = 1 / (1 / k - 1 / x); return plus ? x + y : x * y; }, k + 0.01, 30 * k + 10, -1).y);
  },
  'kok-ifade': ({ kind, c, flip, askA, p, q, k, m, askN }) => {
    if (kind === 'oran') { const o = best((n) => { const [A, B] = [n * n + k * k, -2 * m * n]; const D = Math.sqrt(B * B + 4 * A); return (-B + D) / (2 * A) + (-B - D) / (2 * A); }, -60, 60); return snap(askN ? o.x : o.y); }
    // Kökler gerçekten bulunur; gerçel kök yoksa o harf değeri sayılmaz.
    const pairOf = (a) => { const [B, C] = kind === 'kareler' ? [-(a + p), a + q] : flip ? [-a, c - a] : [a, a + c]; const D = B * B - 4 * C; return D < 0 ? null : [(-B + Math.sqrt(D)) / 2, (-B - Math.sqrt(D)) / 2]; };
    const o = kind === 'kareler' ? best((a) => { const r = pairOf(a); return r ? r[0] ** 2 + r[1] ** 2 : Infinity; }, -60, 60, -1) : best((a) => { const r = pairOf(a); return r ? r[0] ** 2 * r[1] + r[0] * r[1] ** 2 : -Infinity; }, -60, 60); return snap(askA ? o.x : o.y);
  },
  'hazir-kural': ({ kind, v, k, h0, askT, p, q, r, askX, a, b, askV }) => {
    if (kind === 'atis') { const o = best((t) => h0 + v * t - k * t * t, 0, v / k); return snap(askT ? o.x : o.y); }
    if (kind === 'ortalama') { const o = best((x) => (p * x * x + q * x + r) / x, 0.5, 120, -1); return snap(askX ? o.x : o.y); }
    const o = best((V) => (100 / V) * ((V * V) / a + b), 1, 400, -1); return snap(askV ? o.x : o.y);
  },
  cit: ({ T, n, g, m, side }) => { const all = T / n + g; const o = best((x) => x * (all - m * x), 0, all / m); const far = all - m * o.x; return far < g ? NaN : snap(side ? far : o.y); },
  'dikdortgen-dogru': ({ kind, B, H, p, q, r, ask }) => { if (kind === 'ucgen') return snap(best((h) => h * B * (1 - h / H), 0, H).y); const o = best((x) => (x * (r - p * x)) / q, 0, r / p); return snap(ask === 'alan' ? o.y : o.x); },
  'dikdortgen-egri': ({ kind, c, n, r }) => {
    const root = (v) => Math.sqrt(Math.max(0, v)); const [A, hi] = { parabol: [(x) => 2 * x * (c - x * x), root(c ?? 0)], ters: [(x) => 2 * x * (c - x * x), root(c ?? 0)], taban: [(x) => (n - x) * x ** 2, n], kup: [(x) => (n - x) * x ** 3, n], cevre: [(x) => 2 * (x + root(c - x * x)), root(c ?? 0)], cember: [(x) => 2 * x * root(r * r - x * x), r], karekok: [(x) => (n - x) * root(x), n] }[kind];
    return snap(best(A, 0, hi).y);
  },
  'kutu-hacmi': ({ a, b, cut }) => { const o = best((x) => x * (a - 2 * x) * (b - 2 * x), 0, Math.min(a, b) / 2); return snap(cut ? o.x : o.y); },
  cisim: ({ kind, R, H, ask, P, S, A }) => {
    if (kind === 'koni') { const o = best((r) => r * r * H * (1 - r / R), 0, R); return snap({ yukseklik: H * (1 - o.x / R), hacim: o.y, yaricap: o.x }[ask]); }
    if (kind === 'dondur') { const o = best((r) => r * r * (P / 2 - r), 0, P / 2); return snap(ask ? o.y : P / 2 - o.x); }
    const o = kind === 'piramit' ? best((a) => (a * a * (S - 4 * a)) / 3, 0, S / 4) : best((a) => (a * (A - a * a)) / 4, 0, Math.sqrt(A)); return snap(ask ? o.y : o.x);
  },
  'sekil-uc': ({ kind, L, side, P, S, c, area, m, n, r }, q) => {
    if (kind === 'tel') { const o = best((x) => (x / 4) ** 2 + ((L - x) / 4) ** 2, 0, L, -1); return snap(side ? o.x : o.y); }
    if (kind === 'kareler') { const o = best((a) => a * a + (P / 2 - 2 * a) ** 2, P / 6, P / 4, -1); return snap(side ? o.x : o.y); }
    if (kind === 'hipotenus') { const { y } = best((x) => Math.hypot(x, S - x), 0, S, -1); return sole(q.options.map((o) => o.value).filter((v) => near(compileTex(v.replace(/\$/g, ''), [])(), y))); }
    if (kind === 'alan') return snap(best((x) => (x * Math.sqrt(Math.max(0, c * c - x * x))) / 2, 0, c).y);
    if (kind === 'cerceve') return snap(best((x) => (x - 2 * m) * (area / x - 2 * n), 2 * m, area / (2 * n)).y);
    return snap(best((a) => { const e = ((r - 1) * a) / 2; return ((a + r * a) / 2) * Math.sqrt(Math.max(0, L * L - e * e)); }, 0, (2 * L) / (r - 1)).y);
  },
  hareketli: ({ kind, D, u, v, far }) => { const o = best((t) => { const [a, b] = [D - u * t, v * t]; return a * a + b * b - (kind === 'acili' ? a * b : 0); }, 0, kind === 'acili' ? D / u : (2 * D) / u, -1); return snap(far ? Math.sqrt(o.y) : o.x); },
  'en-kisa-sure': ({ kind, d, L, sea, land, time, swim, walk }) => { const o = best((x) => { const [w, k] = [Math.hypot(d, x), L - x]; return kind === 'boru' ? sea * w + land * k : w / swim + k / walk; }, 0, L, -1); return snap(time ? o.y : o.x); },
  'aralik-katsayi': ({ r, s, c, k, sum }) => { const [a, b] = pair((u, v) => [r, s].every((x) => near(slope((t) => t ** 3 + u * t * t + v * t, x), 0))); return sum ? a + b : k ** 3 + a * k * k + b * k + c; },
  'daima-artan': ({ e, K, c, sum }) => { const ok = seq(-40, 40).filter((m) => { const n = (K - c - e ** 3 - m * e * e) / e; return never((x) => 3 * x * x + 2 * m * x + n); }); return sum ? ok.reduce((a, b) => a + b, 0) : ok.length; },
  // Dönüş noktası her yarım birimde denenir; iki verilen değeri birden tutturan tek nokta aranır.
  'sabit-turev': ({ u, v, A, B, L, R }) => sole(seq(u + 0.5, v - 0.5, 0.5).filter((c) => near(A + L * (c - u) + R * (v - c), B)).map((c) => A + L * (c - u))),
  'yerel-uc': ({ p, c, v, ask }) => { const [a, b] = pair((m, n) => { const f = (x) => x ** 3 + m * x * x + n * x + c; return f(p) === v && near(slope(f, p), 0); }); return ask === 'a + b' ? a + b : a * b; },
  gelir: ({ P, N, d, e, money }) => { const m = best((x) => (P + d * x) * (N - e * x), 0, N / e); return Math.round((money ? m.y : P + d * m.x) * 1e3) / 1e3; },
};
