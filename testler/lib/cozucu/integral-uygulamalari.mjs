import { compileTex, seq } from '../matematik-cozucu.mjs';
import { agree, pile } from './belirli-integral.mjs';
import { gather } from './belirsiz-integral.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { bisect } from './trigonometrik-fonksiyonlar.mjs';
import { slope } from './turev.mjs';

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
    if (d.kind === 'oran') return sole(seq(2, 40).filter((n) => { const f = (x) => x ** n; return near(between((x) => x ** d.m, f, 0, 1) / flow(f, 0, 1), d.r); }));
    if (d.kind === 'us') return sole(seq(1, 14).filter((a) => { const low = flow((x) => x ** a, 0, 1) + pile((x) => 2 - x, 1, 2); const up = pile((x) => 2 - x - x ** a, 0, 1); return near(low / up, d.r); }));
    if (d.kind === 'dogru') return sole(q.options.map((o) => num(o.value)).filter((R) => { const line = (x) => 1 - x / d.w; return near(pile((x) => R * x * x + 1 - line(x), 0, d.w) / pile(line, 0, d.w), d.r); }));
    const S = (m) => between(sq, (x) => m * x, 0, m); return sole(seq(1, 80).map((k) => k / 2).filter((m) => m > d.k && near(S(m) / S(d.k) - 1, d.r)));
  },
  koklu: (d) => {
    if (d.kind === 'yatay') { const h = (x) => Math.sqrt(x) - d.k; const [t] = cross(h, 0, d.c); return tidy(Math.abs(flow(h, t, d.c))); }
    const S = (a) => between((x) => a * Math.sqrt(x), (x) => d.b * Math.sqrt(x), 0, d.c); return d.kind === 'a' ? sole(seq(d.b + 1, 40).filter((a) => near(S(a), d.A))) : tidy(S(d.a));
  },
  'eksen-alan': (d, { figure }) => {
    if (d.kind === 'grafik') { const { f, from, to } = figure.items.find((i) => i.type === 'area'); return near(f(0), d.c) && near(f(d.r), 0) && near(slope(f, d.r), 0) && near(from + to, d.r) ? tidy(Math.abs(flow(f, from, to))) : NaN; }
    const f = fn(d.F); if (d.kind !== 'kemer') return tidy(between(f, zero, d.p, d.q));
    const K = cross(f, -25, 25); return K.length === 2 ? tidy(between(f, zero, ...K)) : NaN;
  },
  'iki-yan': (d) => { const f = fn(d.F); const K = cross(f, d.p, d.q); if (K.length !== 1) return NaN; const [A, B] = [flow(f, d.p, K[0]), flow(f, K[0], d.q)].map(Math.abs); return tidy(d.ask === 'fark' ? Math.abs(A - B) : A + B); },
  'uc-kesisim': (d) => { const [f, g] = [fn(d.F), fn(d.G)]; const K = cross((x) => f(x) - g(x), -25, 25); return K.length === 3 ? tidy(between(f, g, K[0], K[1]) + between(f, g, K[1], K[2])) : NaN; },
  // Boyalı bölge dikey dilimlerle ölçülür: solda düz parça, sonra eğri ile bölgenin düz kenarı arası.
  'kutu-cikar': (d, { figure }) => {
    const { f, domain: [a, b] } = figure.items.find((i) => i.type === 'fn'); const P = figure.items.find((i) => i.type === 'poly').points; const V = f(a) > f(b) ? flow((x) => f(a + b - x), a, b) : flow(f, a, b); const S = a * Math.abs(f(b) - f(a)) + Math.abs(V - f(b) * (b - a));
    const lace = Math.abs(P.reduce((s, [x, y], i) => { const [u, v] = P[(i + 1) % P.length]; return s + (x * v - u * y) / 2; }, 0)); const [known, asked] = d.ask === 'integral' ? [S, V] : [V, S];
    return near(lace, S, 0.02) && near(known, d.given) ? tidy(asked) : NaN;
  },
  // Teğet, eğrinin sayısal eğiminden kurulur.
  'teget-alan': (d) => {
    const f = fn(d.F); const m = slope(f, d.t); const line = (x) => f(d.t) + m * (x - d.t);
    if (d.kind === 'eksen') return tidy(flow((x) => f(x) - Math.max(0, line(x)), 0, d.t / 2) + flow((x) => f(x) - line(x), d.t / 2, d.t));
    if (d.kind === 'kup') { const K = cross((x) => (f(x) - line(x)) / (x - d.t), -30, 30).filter((x) => Math.abs(x - d.t) > 0.01); return K.length === 1 ? tidy(between(f, line, Math.min(K[0], d.t), Math.max(K[0], d.t))) : NaN; }
    return tidy(between(f, line, Math.min(d.s, d.t), Math.max(d.s, d.t)));
  },
  'harf-alan': (d) => {
    if (d.kind === 'sabit') return sole(seq(1, 60).filter((m) => near(flow((x) => 3 * d.k * x * x + m, 0, d.b), d.A)));
    if (d.kind === 'sinir') return sole(seq(1, 60).filter((a) => near(flow((x) => d.k * x * x, 0, a), d.A)));
    if (d.kind === 'tepe') return sole(seq(1, 90).filter((k) => near(2 * flow((x) => k - x * x, 0, Math.sqrt(k)), d.A)));
    const f = fn(d.F, ['x', 'a']); return sole(seq(-20, 20).filter((a) => Math.sign(a) === d.sign && near(between((x) => f(x, a), zero, Math.min(0, a), Math.max(0, a)), d.A)));
  },
  // Her şık denenir: iki bölgenin alanı ancak doğru şıkta eşit çıkar.
  'esit-alan': (d, q) => {
    const f = fn(d.F); const same = (v) => {
      if (d.kind !== 'yatay') { const [L, R] = [[0, v], [v, d.h]].map(([a, b]) => { const low = flow(f, a, b); return [low, d.H * (b - a) - low]; }); return d.kind === 'ust' ? near(L[1], R[0]) : near(L[0], R[1]); }
      const [t] = cross((x) => f(x) - v, 0, d.q); return t !== undefined && near(flow((x) => f(x) - v, 0, t), flow((x) => v - f(x), t, d.q) + v * (d.r - d.q));
    };
    return sole(q.options.map((o) => num(o.value)).filter(same));
  },
  'hiz-yol': (d, { figure }) => {
    if (d.kind === 'grafik') { const P = figure.items.find((i) => i.type === 'poly').points; const S = P.slice(1).map(([x, y], i) => ((x - P[i][0]) * (y + P[i][1])) / 2); return tidy(d.ask === 'yol' ? S.reduce((a, b) => a + Math.abs(b), 0) : Math.abs(S.reduce((a, b) => a + b, 0))); }
    const v = fn(d.v, ['t']); if (d.kind === 'konum') return tidy(d.x0 + flow(v, 0, d.q)); if (d.kind === 'yol') return tidy(between(v, zero, d.p, d.q));
    return tidy(d.ask === 'yol' ? between(v, zero, 0, d.T) : Math.abs(flow(v, 0, d.T)));
  },
  hikaye: (d) => {
    if (d.kind === 'kanal') return tidy(d.v * between(() => d.r * d.r, sq, -d.r, d.r));
    if (d.kind === 'pencere') return tidy(d.f * flow((x) => d.h * (1 - ((2 * x) / d.w - 1) ** 2), 0, d.w));
    return tidy(d.kind === 'is' ? flow(fn(d.F), d.p, d.q) : d.L + flow(fn(d.h, ['t']), 0, d.T));
  },
};
