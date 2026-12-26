import { add, evalTex, seq } from '../matematik-cozucu.mjs';

const sole = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : `belirsiz (${l.length})`; };
/** |x| yazımını da okuyan KaTeX değeri. */
const at = (t, x) => (t.includes('|') ? evalTex(t.replace(/\|([^|]+)\|/g, (_, u) => `(${Math.abs(evalTex(u, { x }))})`), { x }) : evalTex(t, { x }));
const values = (q) => q.options.map((o) => o.value);
/** m elemandan n elemana bütün fonksiyonlar (görüntü listeleri). */
export const maps = (m, n) => seq(1, m).reduce((list) => list.flatMap((f) => seq(1, n).map((b) => [...f, b])), [[]]);
/** Verilen koşulu sağlayan tam sayı ikilileri. */
const search = (ok, r = 30) => { const out = []; for (let a = -r; a <= r; a += 1) for (let b = -r; b <= r; b += 1) if (ok(a, b)) out.push([a, b]); return out; };

export default {
  kural: ({ kind, A, B, t }, q) => {
    if (kind === 'goruntu') return add([...new Set(A.map((x) => at(t, x)))]);
    return sole(values(q).filter((o) => { const l = [...o.matchAll(/\((\d+), (\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]); return A.every((a) => l.filter(([x]) => x === a).length === 1) && l.every(([, y]) => B.includes(y)); }));
  },
  makine: ({ kind, L, R, k }, q) => {
    if (kind === 'deger') return sole(seq(-60, 60).filter((x) => evalTex(L, { x }) === k).map((x) => evalTex(R, { x })));
    return sole(values(q).filter((o) => seq(-4, 4).every((x) => evalTex(o.replace(/\$/g, ''), { x: evalTex(L, { x }) }) === evalTex(R, { x }))));
  },
  cesit: ({ kind, m, n, A, B, t }) => {
    if (kind === 'sayi') return maps(m, n).filter((f) => new Set(f).size === m).length;
    const im = A.map((x) => at(t, x)); const one = new Set(im).size === A.length; const onto = B.every((y) => im.includes(y));
    return one && onto ? 'Bire bir ve örten' : one ? 'Bire bir, örten değil' : onto ? 'Örten, bire bir değil' : 'Ne bire bir ne örten';
  },
  simetri: ({ kind, body, even, prod, k, u, v, m, n }) => {
    if (kind === 'deger') { const f = (x) => (u * x) / k; const g = (x) => (v * x * x) / (k * k); return m * f(-k) + n * g(-k); }
    return sole(search((a, b) => [1, 2, 3].every((x) => { const [p, r] = [evalTex(body, { a, b, x }), evalTex(body, { a, b, x: -x })]; return even ? p === r : p === -r; }), 12).map(([a, b]) => (prod ? a * b : a + b)));
  },
  islem: ({ kind, f, g, k, m, minus, n, v, j }) => {
    if (kind === 'deger') { const F = (x) => evalTex(f, { x }); const G = (x) => evalTex(g, { x }); return (minus ? F(k) - G(k) : F(k) + G(k)) + F(m) * G(m); }
    return sole(seq(-40, 40).filter((a) => k + a + (a * k + n) === v).map((a) => a * j + n));
  },
  parcali: ({ p, up, down, k }) => { const f = (x) => evalTex(x < p ? up : down, { x }); return f(f(k)); },
  'kac-fonksiyon': ({ m, n, fixed, target }) => maps(m, n).filter((f) => !fixed || f[0] === target).length,
  sabit: ({ kind, body, r, c, d }) => {
    if (kind === 'poly') return sole(search((a, b) => { const y = [0, 1, 2, 5].map((x) => evalTex(body, { a, b, x })); return y.every((w) => w === y[0]); }, 9).map(([a, b]) => evalTex(body, { a, b, x: 3 })));
    return sole(seq(-60, 60).filter((a) => { const y = seq(-9, 9).filter((x) => c * x + d !== 0).map((x) => (a * x + r) / (c * x + d)); return y.every((w) => Math.abs(w - y[0]) < 1e-9); }));
  },
  adim: ({ k, s, v, n }) => { let y = v; for (let x = s; x < n; x += 1) y += k ?? x; return y; },
  'iki-denklem': ({ m, s, a, b, k }) => sole(search((u, w) => u + m * w === a * k + b && w + m * u === a * (s - k) + b, 90).map(([u]) => u)),
};
