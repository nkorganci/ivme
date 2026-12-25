import { odd, seq } from '../matematik-cozucu.mjs';

const divides = (list) => (d) => list.every((n) => n % d === 0);

export default {
  bolenler: ({ N, only }) => seq(1, N).filter((d) => N % d === 0 && (!only || odd(d))).length,
  ebob: ({ A, B, kind }) => Math.min(...seq(1, B).filter(divides([A, B])).map((d) => (kind === 'kare' ? (A / d) * (B / d) : A / d + B / d))),
  ekok: ({ p, q, T }) => { const hit = seq(1, T ?? p * q).filter((t) => t % p === 0 && t % q === 0); return T ? hit.length : hit[0]; },
  iliski: ({ d, L, A }) => {
    const hit = seq(1, L).filter((B) => L % B === 0 && Math.max(...seq(1, Math.min(A, B)).filter(divides([A, B]))) === d && seq(A, L, A).find((t) => t % B === 0) === L);
    return hit.length === 1 ? hit[0] : NaN;
  },
  'ayni-kalan': ({ list, r, min }) => { let n = min; while (!list.every((m) => n % m === r)) n += 1; return n; },
  agac: ({ A, B }) => Math.min(...seq(1, B).filter(divides([A, B])).map((d) => (2 * (A + B)) / d)),
  'eksik-kalan': ({ list, e, min }) => { let n = min + 1; while (!list.every((m) => n % m === m - e)) n += 1; return n; },
  'tam-kare': ({ N, t }) => { let x = 1; while (Math.round((N * x) ** (1 / t)) ** t !== N * x) x += 1; return x; },
  'kutu-kup': ({ A, B, area }) => { let k = 1; while (k % A || k % B) k += 1; return area ? k : (k / A) * (k / B); },
};
