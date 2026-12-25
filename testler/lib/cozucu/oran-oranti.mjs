import { add, seq } from '../matematik-cozucu.mjs';

const only = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : NaN; };

export default {
  'sabit-k': ({ w, kind, total, i }) => only(seq(1, 200).map((k) => w.map((v) => v * k)).filter(([a, b, c]) => (kind === 'toplam' ? a + b + c : kind === 'fark' ? Math.abs(c - a) : 2 * a + b) === total).map((l) => l[i])),
  dogru: ({ kind, a, b, c, ya, yb, e }) => (kind === 'dogrusal' ? only(seq(1, 60).flatMap((m) => seq(0, 200).filter((n) => m * a + n === ya && m * b + n === yb).map((n) => m * c + n))) : only(seq(1, 5000).filter((y) => y * a ** e === ya * b ** e))),
  ters: ({ a, b, y }) => { let passed = 0; for (let t = 0; t < y; t += 1) passed += a; let turns = 0; while (passed > 0) { passed -= b; turns += 1; } return passed === 0 ? turns : NaN; },
  paylastirma: ({ w, ters, T, kind }) => {
    // Paylar tam sayıdır: birinci pay denenir, diğerleri orantıdan çıkar.
    const hit = seq(1, T).map((x) => w.map((v) => (ters ? (x * w[0]) / v : (x * v) / w[0]))).filter((l) => Math.abs(add(l) - T) < 1e-9);
    if (hit.length !== 1) return NaN; const [hi, lo] = [Math.max(...hit[0]), Math.min(...hit[0])]; return Math.round(kind === 'cok' ? hi : kind === 'az' ? lo : hi - lo);
  },
  bilesik: ({ w1, h1, d1, p1, w2, h2, p2 }) => { const speed = p1 / (w1 * h1 * d1); let made = 0; let day = 0; while (made < p2 - 1e-6 && day < 500) { made += w2 * h2 * speed; day += 1; } return Math.abs(made - p2) < 1e-6 ? day : NaN; },
  'zincir-oran': ({ p, q, r, s, T, ask }) => only(seq(1, T).filter((b) => (b * p) % q === 0 && (b * s) % r === 0).map((b) => [(b * p) / q, b, (b * s) / r]).filter((l) => add(l) === T).map((l) => l[ask])),
  'gruptan-gruba': ({ p, q, n, r, s }) => only(seq(1, 400).filter((k) => (p * k + n) * s === (q * k - n) * r).map((k) => (p + q) * k)),
  sinirlayan: ({ p, q, P, Q, count }) => { let [x, y, n] = [P, Q, 0]; while (x >= p && y >= q) { x -= p; y -= q; n += 1; } return count ? n : P / p > Q / q ? x : y; },
  'degisen-ekip': ({ W, D, t, m, total }) => { let job = W * D; let day = 0; while (job > 0) { job -= day < t ? W : W + m; day += 1; } return job === 0 ? (total ? day : day - t) : NaN; },
  'birim-oran': ({ a, b, c, d }) => (c * 7) / (a * 3) / ((d * 7) / (b * 3)),
};
