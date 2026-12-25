import { add, seq } from '../matematik-cozucu.mjs';

export default {
  toplama: ({ a, b, c, d, sg }) => a / b + (sg * c) / d,
  carpma: ({ a, b, c, d, left, given }) => seq(1, 1200).find((v) => { const full = (v * a) / b; const used = (full * c) / d; return Math.abs((left ? full - used : used) - given) < 1e-9; }),
  bolme: ({ T, step }) => T / step,
  siralama: ({ lo, hi }, q) => { const hit = q.options.map((o) => o.value.n / o.value.d).filter((v) => v > lo + 1e-9 && v < hi - 1e-9); return hit.length === 1 ? hit[0] : NaN; },
  devirli: ({ rep }) => { const x = Number(`0.${rep.repeat(12)}`); const b = seq(1, 99).find((k) => Math.abs(Math.round(x * k) / k - x) < 1e-12); return Math.round(x * b) + b; },
  merdiven: ({ a, b, c, sg, d, e }) => a + b / (c + (sg * d) / e),
  teleskop: ({ s, k, n }) => add(seq(0, n - 1).map((i) => 1 / ((s + i * k) * (s + (i + 1) * k)))),
  'uc-kesir': ({ vals }) => `$${['a', 'b', 'c'].sort((x, y) => vals['abc'.indexOf(x)] - vals['abc'.indexOf(y)]).join(' < ')}$`,
  'karma-devir': ({ A, B }) => Number(`0.${A}${String(B).repeat(16)}`),
};
