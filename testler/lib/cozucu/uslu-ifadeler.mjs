import { add, seq } from '../matematik-cozucu.mjs';

const only = (list) => (list.length === 1 ? list[0] : NaN);
/** n kez çarparak kuvvet (Math.pow kullanmadan). */
const times = (b, n) => { let v = 1; for (let i = 0; i < Math.abs(n); i += 1) v = n > 0 ? v * b : v / b; return v; };
const big = (b, n) => { let v = 1n; for (let i = 0; i < n; i += 1) v *= BigInt(b); return v; };
const countOf = (v, p) => { let n = 0; let t = v; while (t % BigInt(p) === 0n) { t /= BigInt(p); n += 1; } return t === 1n ? n : NaN; };

export default {
  'sifir-eksi-us': ({ kind, a, b, m }) => (kind === 'topla' ? times(a, -m) + times(b, 0) : times(a / b, -m)),
  isaret: ({ list }) => add(list.map(({ par, a, n }) => (par ? times(-a, n) : 0 - times(a, n)))),
  kurallar: ({ p, list, den }) => countOf(list.reduce((v, [b, n]) => v * big(b, n), 1n) * big(p, 200) / big(den[0], den[1]), p) - 200,
  toplama: ({ b, p, q, r, sg, total }) => only(seq(-4, 12).filter((x) => Math.abs(times(b, x + p) + sg * times(b, x + q) + times(b, x + r) - total) < 1e-9)),
  buyume: ({ kind, k, N, part, start, n, A, d }) => {
    if (kind === 'geri') { let area = 1; let day = N; while (Math.abs(area - 1 / part) > 1e-12 && day > 0) { area /= k; day -= 1; } return day; }
    if (kind === 'bolun') { let v = BigInt(start); for (let i = 0; i < n; i += 1) v += v; return `$2^{${countOf(v, 2)}}$`; }
    let left = A; for (let i = 0; i < n; i += 1) left -= left / d; return left;
  },
  siralama: ({ list }) => { const v = list.map(([b, n]) => big(b, n)); return `$${[0, 1, 2].sort((i, j) => (v[i] < v[j] ? -1 : 1)).map((i) => 'abc'[i]).join(' < ')}$`; },
  'taban-esitle': ({ A, B, p }) => { const logOf = (v) => countOf(BigInt(v), p); return only(seq(-60, 60).filter((x) => logOf(A[0]) * (x + A[1]) === logOf(B[0]) * (x + B[1]))); },
  'bire-esit': ({ a, b, kind }) => { const hit = seq(-40, 40).filter((x) => x - a !== 0 && Math.abs(times(x - a, x + b) - 1) < 1e-12); return kind === 'toplam' ? add(hit) : hit.length; },
  'basamak-sayisi': ({ m, n }) => String(big(4, m) * big(5, n)).length,
  'ortak-us': ({ p, u, v, minus }, q) => {
    // x = 2 ve x = 3 için her şıkkın sayısal değeri karşılaştırılır.
    const hit = q.options.filter((o) => [2, 3, 4].every((x) => { const a = times(p, x); const want = minus ? times(u, x) / v : times(u, x) * v; const js = o.value.slice(1, -1).replace(/\\dfrac\{(.+)\}\{(\d+)\}/, '($1)/$2').replace(/(\d)a/g, '$1*a').replace(/a\^\{(\d+)\}/g, 'P($1)').replace(/a/g, 'P(1)'); return Math.abs(Function('P', `return ${js}`)((n) => times(a, n)) - want) < 1e-9; }));
    return hit.length === 1 ? hit[0].value : 'belirsiz';
  },
};
