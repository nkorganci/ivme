import { evalTex, seq } from '../matematik-cozucu.mjs';

const only = (list) => { const l = [...new Set(list.map((v) => Math.round(v * 1e6) / 1e6))]; return l.length === 1 ? l[0] : NaN; };
const INTS = seq(-20, 20).flatMap((x) => seq(-20, 20).map((y) => [x, y]));
const match = (q, ok) => { const hit = q.options.filter((o) => ok(o.value.replace(/\$/g, ''))); return hit.length === 1 ? hit[0].value : `belirsiz (${hit.length})`; };

export default {
  // a, b, x, y'ye koşulları sağlayan sayılar verilir, dört terim tek tek toplanır.
  ortak: ({ S, T, sg, total }) => { const f = (t, a, y) => { const b = S - a; const x = t - sg * y; return a * x + sg * a * y + b * x + sg * b * y; }; return T === null ? only(seq(1, 60).filter((t) => f(t, 2.5, 1.5) === total)) : only([f(T, 2.5, 1.5), f(T, -1, 4)]); },
  'kare-farki': ({ kind, a, b, S, D, total }) => (kind === 'sayi' ? a * a - b * b : kind === 'carp' ? ((S + D) / 2) ** 2 - ((S - D) / 2) ** 2 : only(seq(1, 60).filter((t) => ((t + D) / 2) ** 2 - ((t - D) / 2) ** 2 === total))),
  'tam-kare': ({ kind, S, D, P, Q }) => only(INTS.filter(([x, y]) => (S === null || x + y === S) && (D === null || x - y === D) && (P === null || x * y === P) && (Q === null || x * x + y * y === Q)).map(([x, y]) => (kind === 'carpim' ? x * y : x * x + y * y))),
  'uc-terimli': ({ b, c }, q) => match(q, (t) => { const r = seq(-90, 90).find((x) => evalTex(t, { x }) === 0); return r * r + b * r + c === 0; }),
  sadelestirme: ({ a, b, c }, q) => match(q, (t) => [11, 13, -17, 0.5].every((x) => Math.abs(evalTex(t, { x }) - ((x * x + (a + b) * x + a * b) / (x * x + (a + c) * x + a * c))) < 1e-9)),
  'sabit-ekle': ({ p, q, N }) => only(seq(1, 120).flatMap((x) => seq(1, 120).filter((y) => x * y + p * x + q * y === N).map((y) => x + y))),
  'bir-bolu': ({ k, minus, e }) => { const x = minus ? (k + Math.sqrt(k * k + 4)) / 2 : (k + Math.sqrt(k * k - 4)) / 2; return Math.round((x ** e + 1 / x ** e) * 1e6) / 1e6; },
  'tam-kare-yap': ({ sq, b, c }) => (sq ? only(seq(1, 80).filter((k) => seq(-40, 40, 0.5).some((r) => 2 * r === k && r * r === sq))) : Math.min(...seq(-30, 30).map((x) => x * x + b * x + c))),
  'komsu-carpim': ({ n, k, rootKind }) => (rootKind ? Math.sqrt((n - k) * (n + k) + k * k) : n * n - (n - k) * (n + k)),
  'yeni-harf': ({ b, c, kind }) => { const r = seq(-12, 12).filter((x) => x ** 4 + b * x * x + c === 0); return kind === 'kac' ? r.length : r.filter((x) => x > 0).reduce((p, x) => p + x, 0); },
};
