import { evalTex, seq } from '../matematik-cozucu.mjs';
import { subsets } from './kumeler-temel.mjs';

const sole = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : `belirsiz (${l.length})`; };
/** (A \cup B)' \cap A metnini okur; bir elemanın üyeliğini (a: A’da mı, b: B’de mi) hesaplar. */
function inSet(tex, a, b) {
  const t = tex.replace(/\$/g, '').match(/\\[a-z]+|[AB()']/g); let i = 0;
  const atom = () => { const c = t[i++]; let v; if (c === '(') { v = expr(); i += 1; } else v = c === 'A' ? a : c === 'B' ? b : (() => { throw new Error(tex); })(); while (t[i] === "'") { v = !v; i += 1; } return v; };
  const expr = () => { let v = atom(); while (t[i] && t[i] !== ')') { const op = t[i++]; const w = atom(); v = op === '\\cap' ? v && w : op === '\\cup' ? v || w : op === '\\setminus' ? v && !w : (() => { throw new Error(op); })(); } return v; };
  const v = expr(); if (i !== t.length) throw new Error(tex); return v;
}
const CASES = [[true, false], [true, true], [false, true], [false, false]];
/** Koşula uyan bütün (yalnız A, ortak, yalnız B) üçlüleri. */
const regions = (max, ok) => { const out = []; for (let x = 0; x <= max; x += 1) for (let o = 0; o <= max; o += 1) for (let y = 0; y <= max; y += 1) if (ok(x, o, y)) out.push([x, o, y]); return out; };
const agree = (v, given) => given === undefined || v === given;

export default {
  bolge: ({ kind, f, A, B }, q) => {
    if (kind === 'denk') return sole(q.options.map((o) => o.value).filter((t) => CASES.every(([a, b]) => inSet(t, a, b) === inSet(f, a, b))));
    const list = seq(1, 9).filter((v) => inSet(f, A.includes(v), B.includes(v))); return list.length ? `$\\{${list.join(', ')}\\}$` : '$\\varnothing$';
  },
  birlesim: ({ a, b, o, u, x, y, ask }) => sole(regions(24, (p, r, s) => agree(p + r, a) && agree(s + r, b) && agree(r, o) && agree(p + r + s, u) && agree(p, x) && agree(s, y)).map(([p, r, s]) => ({ u: p + r + s, o: r, y: s, ab: p + r + s + r })[ask])),
  uclu: ({ T, ask }) => { const one = T.A + T.B + T.C; const two = T.AB + T.AC + T.BC; return ask.startsWith('en az') ? one - two + T.ABC : ask.includes('tam iki') ? two - 3 * T.ABC : ask.includes('İngilizce') ? T.A - T.AB - T.AC + T.ABC : one - 2 * two + 3 * T.ABC; },
  kartezyen: ({ kind, L, R, sum, a, b, A, B, text }) => {
    if (kind === 'alt') return subsets(seq(1, a).flatMap((i) => seq(1, b).map((j) => [i, j])).length).length;
    if (kind === 'esit') { const out = []; for (let x = -30; x <= 30; x += 1) for (let y = -40; y <= 40; y += 1) if (L.every((t, i) => evalTex(t, { x, y }) === evalTex(R[i], { x, y }))) out.push(sum ? x + y : x * y); return sole(out); }
    let k = 0; for (const u of A) for (const v of B) if (text.includes('büyük') ? u > v : text.includes('küçük') ? u < v : (u + v) % 2 === 0) k += 1; return k;
  },
  tablo: ({ N, girls, glass, ez }) => sole(seq(0, N).filter((kg) => { const kz = girls - kg; const eg = glass - kg; return kz >= 0 && eg >= 0 && kg + kz + eg + ez === N; })),
  oran: ({ k, o, u, whole }) => sole(regions(45, (x, r, y) => r === o && x === k * y && x + r + y === u).map(([x, r, y]) => (whole ? x : y) + r)),
  'en-az-en-cok': ({ N, a, b, least }) => Math[least ? 'min' : 'max'](...seq(0, N).filter((r) => r <= a && r <= b && a + b - r <= N)),
  hicbiri: ({ N, a, b, o, ask }) => { const people = seq(1, N).map((i) => [i <= a, i > a - o && i <= a - o + b]); const count = (f) => people.filter(([p, r]) => f(p + r)).length; return count(ask.includes('hiç') ? (k) => k === 0 : ask.includes('yalnız') ? (k) => k === 1 : (k) => k <= 1); },
};
