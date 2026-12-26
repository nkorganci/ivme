import { seq } from '../matematik-cozucu.mjs';

const sole = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : `belirsiz (${l.length})`; };
const add = ([a, b], [c, d]) => [a + c, b + d];
const neg = ([a, b]) => [-a, -b];
const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
const div = ([a, b], [c, d]) => { const n = c * c + d * d; return [(a * c + b * d) / n, (b * c - a * d) / n]; };
const near = ([a, b], [c, d]) => Math.abs(a - c) < 1e-6 && Math.abs(b - d) < 1e-6;

/** KaTeX karmaşık ifadesini okuyup hesaplar; env harflere [gerçek, sanal] verir. */
export function cval(src, env = {}) {
  const t = src.replace(/\$|\s|\\left|\\right/g, '').replace(/\\cdot/g, '*').match(/\\d?frac|\\sqrt|\\bar|\d+|[a-z]|[-+*(){}^]/g); let p = 0;
  const need = (x) => { if (t[p] !== x) throw new Error(`${x} bekleniyordu: ${src}`); p += 1; };
  const group = () => { need('{'); const v = expr(); need('}'); return v; };
  const atom = () => {
    const x = t[p]; p += 1;
    if (x === '(') { const v = expr(); need(')'); return v; }
    if (/frac/.test(x)) { const a = group(); return div(a, group()); }
    if (x === '\\sqrt') { const [a, b] = group(); if (b) throw new Error(src); return a < 0 ? [0, Math.sqrt(-a)] : [Math.sqrt(a), 0]; }
    if (x === '\\bar') { const [a, b] = group(); return [a, -b]; }
    if (/^\d/.test(x)) return [Number(x), 0]; if (x === 'i') return [0, 1]; if (env[x]) return env[x]; throw new Error(`Okunamadı ${x}: ${src}`);
  };
  const power = () => { const v = atom(); if (t[p] !== '^') return v; p += 1; const n = t[p] === '{' ? group()[0] : Number(t[p++]); let out = [1, 0]; for (let i = 0; i < n; i += 1) out = mul(out, v); return out; };
  const term = () => { let v = power(); while (p < t.length && !'+-)}'.includes(t[p])) { if (t[p] === '*') p += 1; v = mul(v, power()); } return v; };
  const expr = () => { let v; if (t[p] === '-') { p += 1; v = neg(term()); } else v = term(); while (t[p] === '+' || t[p] === '-') { const minus = t[p] === '-'; p += 1; const w = term(); v = add(v, minus ? neg(w) : w); } return v; };
  const v = expr(); if (p !== t.length) throw new Error(`Artık: ${src}`); return v;
}
/** Hesaplanan değeri şıklardan bulur; şık sayıysa sayı döner. */
const choose = (v, q) => (q.options.every((o) => typeof o.value === 'number') ? (Math.abs(v[1]) < 1e-9 ? v[0] : NaN) : sole(q.options.map((o) => o.value).filter((o) => near(cval(o), v))));
const calc = (d, q) => choose(cval(d.t), q);
const GRID = seq(-60, 60);
const PAIRS = seq(-14, 14).flatMap((a) => seq(-14, 14).map((b) => [a, b]));

export default {
  i: calc, carpma: calc, bolme: calc, 'eslenik-carpim': calc, 'kare-kisayol': calc,
  duzlem: (d, q) => {
    if (d.kind === 'esit') return sole(PAIRS.map(([x, y]) => [x, y]).filter(([x, y]) => near([x + d.p, y - d.r], d.eq)).map(([x, y]) => x + y));
    if (d.kind === 'saf') return sole(GRID.map((m) => [m - d.p, m + d.r]).filter(([a, b]) => (d.im ? a : b) === 0).map(([a, b]) => (d.im ? b : a)));
    return choose(cval(d.t, { z: cval(d.z), w: cval(d.w) }), q);
  },
  eslenik: (d, q) => {
    if (d.kind === 'carpim') return choose(cval('z \\cdot \\bar{z}', { z: cval(d.z) }), q);
    if (d.kind === 'bul') return choose(PAIRS.filter(([a, b]) => b > 0 && a + a === d.S && near(mul([a, b], [a, -b]), [d.P, 0]))[0], q);
    const z = cval(d.z); return sole(GRID.flatMap((b) => seq(0, 80).filter((c) => near(add(add(mul(z, z), mul([b, 0], z)), [c, 0]), [0, 0])).map((c) => b + c)));
  },
  'kuvvet-toplam': ({ m, n }, q) => { let v = [1, 0]; let sum = [0, 0]; for (let k = 1; k <= n; k += 1) { v = mul(v, [0, 1]); if (k >= m) sum = add(sum, v); } return choose(sum, q); },
  'gercel-sanal': ({ kind, t }) => sole(GRID.filter((a) => { const v = cval(t, { a: [a, 0] }); return Math.abs(kind === 'sanal' ? v[0] : v[1]) < 1e-9; })),
  'z-bul': ({ p, q: k, R }, q) => choose(PAIRS.find(([a, b]) => near(add(mul([p, 0], [a, b]), mul([k, 0], [a, -b])), R)), q),
};
