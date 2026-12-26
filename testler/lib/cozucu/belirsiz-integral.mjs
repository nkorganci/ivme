import { compileTex, roman, seq } from '../matematik-cozucu.mjs';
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
  'donusum-yaz': ({ src, inner }, q) => { const [f, g] = [fn(src), fn(inner)]; return sole(q.options.map((o) => o.value).filter((t) => { const h = kernel(t); return [6.3, 7.1, 8.4].every((x) => near(h(g(x)) * slope(g, x), f(x), 1e-5)); })); },
};
