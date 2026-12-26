import { compileTex, seq } from '../matematik-cozucu.mjs';
import { agree, pile } from './belirli-integral.mjs';
import { gather } from './belirsiz-integral.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { bisect } from './trigonometrik-fonksiyonlar.mjs';

const near = (a, b, e = 1e-6) => Math.abs(a - b) < e * Math.max(1, Math.abs(a), Math.abs(b));
const tidy = (v) => Math.round(v * 1e7) / 1e7;
const num = (v) => (typeof v === 'number' ? v : v.n / v.d);
const fn = (src, names = ['x']) => compileTex(src, names);
/** h’nin (lo, hi) içindeki işaret değiştirme noktaları: ince ızgara, sonra ikiye bölme. */
const cross = (h, lo, hi) => { const n = 997; const X = Array.from({ length: n + 1 }, (_, i) => lo + ((hi - lo) * (i + 0.37)) / (n + 1)); return X.slice(1).flatMap((x, i) => (h(X[i]) * h(x) < 0 ? [bisect(h, X[i], x)] : [])); };
/** a’dan b’ye birikim; hücreler a’ya doğru sıklaşır, köklü eğriler de doğru çıkar. */
const flow = (f, a, b) => gather((u) => (u ? f(a + u * u) * 2 * u : 0), 0, Math.sqrt(b - a), 1200);
/** İki eğri arasında kalan alan: yer değiştirdikleri noktalarda bölünür, parçalar artı toplanır. */
const between = (f, g, a, b) => { const h = (x) => f(x) - g(x); const K = [a, ...cross(h, a, b), b]; return K.slice(1).reduce((s, x, i) => s + Math.abs(flow(h, K[i], x)), 0); };
const zero = () => 0; const sq = (x) => x * x;
/** Şıktaki integrallerin sayısal toplamı. */
const worth = (t) => [...t.matchAll(/([+-]?)\s*\\int_\{(-?\d+)\}\^\{(-?\d+)\} (.*?)\\,dx/g)].reduce((s, [, sign, a, b, body]) => s + (sign === '-' ? -1 : 1) * pile(fn(body), Number(a), Number(b)), 0);

export default {
  fark: (d) => {
    if (d.kind === 'egri') return tidy(between(fn(d.F), fn(d.G), d.p, d.q));
    const w = d.q - d.p; const area = (A, B) => agree([0, 1, -2].map((e) => { const tilt = (x) => e * (x - (d.p + d.q) / 2); return between((x) => A / w + tilt(x), (x) => B / w + tilt(x), d.p, d.q); }));
    return d.kind === 'verilen' ? area(d.A, d.B) : sole(seq(-60, d.A - 1).filter((B) => near(area(d.A, B), d.S)));
  },
  kesisim: (d) => {
    if (d.kind === 'm') return sole(seq(1, 40).map((k) => k / 2).filter((m) => near(between(sq, (x) => m * x, 0, m), d.V)));
    if (d.kind === 'kat') { const S = (m) => between(sq, (x) => m * x, 0, m); return tidy(S(d.k * d.r) / S(d.k)); }
    const [f, g] = [fn(d.F), fn(d.G)]; const K = cross((x) => f(x) - g(x), -25, 25); return K.length === 2 ? tidy(between(f, g, K[0], K[1])) : NaN;
  },
  parcala: (d) => {
    const [f, g] = [fn(d.F), fn(d.G)]; if (d.kind === 'kesisen') return tidy(between(f, g, d.p, d.q));
    // Bölge iki kuralın da altında, eksenin üstünde: tavan her x için alçak olan.
    const c = cross(g, 0, 40)[0]; const low = (x) => Math.min(f(x), g(x)); const K = [0, ...cross((x) => f(x) - g(x), 0, c), c]; return tidy(K.slice(1).reduce((s, x, i) => s + flow(low, K[i], x), 0));
  },
  kutu: (d) => {
    const f = fn(d.F); if (d.kind === 'kaymis') return tidy(flow(f, 0, d.b));
    if (d.kind === 'orta') { const g = fn(d.G); const K = cross((x) => f(x) - g(x), 0.01, 12); return K.length === 1 ? tidy(between(f, g, 0, K[0])) : NaN; }
    if (!near(f(d.b), d.h)) return NaN;
    return tidy(d.kind === 'alt' ? flow(f, 0, d.b) : flow((x) => d.h - f(x), 0, d.b));
  },
  nicelik: (d) => {
    if (d.kind === 'depo') { const [a, b] = [fn(d.inn, ['t']), fn(d.out, ['t'])]; return tidy(pile((t) => a(t) - b(t), 0, d.T) + d.S); }
    // Hareket küçük adımlarla yürütülür.
    const dt = 0.01; let [A, B, most] = [0, 0, 0];
    for (let i = 1; i < 5000; i += 1) { A += d.c * dt; B += d.k * (i - 0.5) * dt * dt; most = Math.max(most, A - B); if (d.kind === 'ara' && i === d.T * 100) return tidy(Math.abs(A - B)); if (B > A - 1e-7) return d.kind === 'yan' ? tidy(i * dt) : tidy(most); }
    return NaN;
  },
  kurulum: (d, q) => { const S = q.figure.items.filter((i) => i.type === 'area').reduce((s, { f, base = zero, from, to }) => s + between(f, base, from, to), 0); return sole(q.options.map((o) => o.value).filter((t) => near(worth(t), S))); },
  'alan-verilmis': (d, { figure }) => {
    const [g, f] = figure.items.filter((i) => i.type === 'fn').map((i) => i.f); const text = figure.items.filter((i) => i.type === 'text'); const X = ['a', 'b', 'c', 'd'].map((n) => text.find((t) => t.text === n).x); const S = X.slice(1).map((x, i) => pile((v) => f(v) - g(v), X[i], x, 40)); const tags = text.filter((t) => /^\d+$/.test(t.text)).map((t) => Number(t.text));
    if (!S.every((v, i) => near(Math.abs(v), tags[i]))) return NaN;
    return tidy(S.slice(d.i, d.j).reduce((a, b) => a + b, 0) * (d.back ? -1 : 1));
  },
  'integral-verilmis': (d, { figure }) => { const [line, f] = figure.items.filter((i) => i.type === 'fn').map((i) => i.f); if (!near(pile(f, d.p, d.r, 40), d.U) || !near(pile(f, d.r, d.q, 40), d.V)) return NaN; return tidy(between(f, line, d.p, d.r) + between(f, line, d.r, d.q)); },
  'oranla-bol': (d, q) => {
    if (d.kind === 'us') return sole(seq(1, 14).filter((a) => { const low = flow((x) => x ** a, 0, 1) + pile((x) => 2 - x, 1, 2); const up = pile((x) => 2 - x - x ** a, 0, 1); return near(low / up, d.r); }));
    if (d.kind === 'dogru') return sole(q.options.map((o) => num(o.value)).filter((R) => { const line = (x) => 1 - x / d.w; return near(pile((x) => R * x * x + 1 - line(x), 0, d.w) / pile(line, 0, d.w), d.r); }));
    const S = (m) => between(sq, (x) => m * x, 0, m); return sole(seq(1, 80).map((k) => k / 2).filter((m) => m > d.k && near(S(m) / S(d.k) - 1, d.r)));
  },
  koklu: (d) => {
    if (d.kind === 'yatay') { const h = (x) => Math.sqrt(x) - d.k; const [t] = cross(h, 0, d.c); return tidy(Math.abs(flow(h, t, d.c))); }
    const S = (a) => between((x) => a * Math.sqrt(x), (x) => d.b * Math.sqrt(x), 0, d.c); return d.kind === 'a' ? sole(seq(d.b + 1, 40).filter((a) => near(S(a), d.A))) : tidy(S(d.a));
  },
};
