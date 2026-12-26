import { seq } from '../matematik-cozucu.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';

const PI = Math.PI;
const F = { sin: Math.sin, cos: Math.cos, tan: Math.tan, cot: (x) => 1 / Math.tan(x), sec: (x) => 1 / Math.cos(x), csc: (x) => 1 / Math.sin(x), arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan };
const GREEK = ['alpha', 'beta', 'theta', 'gamma'];

/** Trigonometrik KaTeX ifadesini hesaplar: trig('\\dfrac{1 - \\cos^2 x}{\\sin 2x}', { x: 0.7 }). Açılar radyan; ^\circ dereceyi çevirir. */
export function trig(text, vars = {}) {
  const T = text.replace(/\$|\\left|\\right|\\[,;!]/g, '').replace(/\{,\}/g, '.').replace(/\^(?:\{\\circ\}|\\circ)/g, '°').match(/\\[a-zA-Z]+|\d+(?:\.\d+)?|[a-zA-Z]|[-+*/^(){}°]/g); let i = 0;
  const eat = (t) => { if (T[i] !== t) throw new Error(`${text}: ${t} bekleniyordu, ${T[i]} geldi`); i += 1; }; const name = () => T[i]?.slice(1);
  const group = () => { eat('{'); const v = expr(); eat('}'); return v; };
  const starts = () => T[i] && (/^[\d(a-zA-Z]/.test(T[i]) || /^\\(d?frac|sqrt|pi)$/.test(T[i]) || F[name()] || GREEK.includes(name()));
  const base = () => {
    const t = T[i]; i += 1;
    if (/^\d/.test(t)) return Number(t); if (t === '(') { const v = expr(); eat(')'); return v; } if (t === '{') { i -= 1; return group(); } if (/^[a-zA-Z]$/.test(t)) { if (!(t in vars)) throw new Error(`${text}: ${t} bilinmiyor`); return vars[t]; }
    const id = t.slice(1); if (/^d?frac$/.test(id)) { const p = group(); return p / group(); } if (id === 'sqrt') return Math.sqrt(group()); if (id === 'pi') return PI; if (GREEK.includes(id)) return vars[id];
    if (F[id]) { let p = 1; if (T[i] === '^') { i += 1; p = T[i] === '{' ? group() : base(); } return F[id](arg()) ** p; }
    throw new Error(`${text}: ${t} anlaşılmadı`);
  };
  const factor = () => { let v = base(); if (T[i] === '^') { i += 1; v **= T[i] === '{' ? group() : base(); } if (T[i] === '°') { i += 1; v *= PI / 180; } return v; };
  /** Fonksiyonun açısı: parantez ya da 2x, x/2, 40°, 3α gibi bitişik çarpım. */
  const arg = () => { if (T[i] === '(') return factor(); let v = factor(); while (T[i] && (/^[a-zA-Z]$/.test(T[i]) || T[i] === '\\pi' || GREEK.includes(name()))) v *= factor(); return v; };
  const term = () => { if (T[i] === '-') { i += 1; return -term(); } let v = factor(); for (;;) { if (T[i] === '\\cdot') { i += 1; v *= T[i] === '-' ? term() : factor(); } else if (starts()) v *= factor(); else return v; } };
  const expr = () => { let v = term(); while (T[i] === '+' || T[i] === '-') { const s = T[i]; i += 1; v = s === '+' ? v + term() : v - term(); } return v; };
  const out = expr(); if (i !== T.length) throw new Error(`${text}: ${T.slice(i).join(' ')} arttı`); return out;
}
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e * Math.max(1, Math.abs(a));
/** İfadeyle aynı değeri veren tek şık: her deneme noktasında tutmalı. */
export const same = (src, q, X = [0.3, 0.7, 1.1], key = 'x') => sole(q.options.filter((o) => X.every((x) => near(trig(src, { [key]: x }), trig(o.text, { [key]: x })))).map((o) => o.value));
/** Sürekli f için [a, b] aralığındaki tek kök (ikiye bölme). */
export const bisect = (f, a, b) => { let [lo, hi] = [a, b]; const s = Math.sign(f(lo)); for (let i = 0; i < 200; i += 1) { const m = (lo + hi) / 2; if (Math.sign(f(m)) === s) lo = m; else hi = m; } return (lo + hi) / 2; };
const ordered = (v, name) => `$${name.map((n, i) => [n, v[i]]).sort((p, q) => p[1] - q[1]).map(([n]) => n).join(' < ')}$`;
/** Bir fonksiyonun [0, son] aralığında k değerini kaç kez aldığı: tepe/dip ve işaret değişimi taranır. */
export const hits = (f, k, last, step = PI / 720) => { const g = (x) => f(x) - k; let n = 0; const N = Math.round(last / step); for (let i = 0; i <= N; i += 1) { if (Math.abs(g(i * step)) < 1e-9) n += 1; else if (i < N && Math.abs(g((i + 1) * step)) >= 1e-9 && g(i * step) * g((i + 1) * step) < 0) n += 1; } return n; };
/** Eğik üçgeni kurar: verilen bölgede f(açı) = g olan açı. */
const angleIn = (reg, f, g) => bisect((x) => F[f](x) - g, ((reg - 1) * PI) / 2 + 1e-9, (reg * PI) / 2 - 1e-9);

export default {
  cember: (d, q) => {
    if (d.kind === 'nokta') { const a = (d.deg * PI) / 180; return sole(q.options.filter((o) => { const [u, v] = o.text.replace(/\$|\\left\(|\\right\)/g, '').split(', ').map((t) => trig(t)); return near(u, Math.cos(a)) && near(v, Math.sin(a)); }).map((o) => o.value)); }
    const a = Math.atan2(d.y, d.x); return { tan: Math.tan(a), toplam: Math.sin(a) + Math.cos(a), fark: Math.sin(a) - Math.cos(a) }[d.ask];
  },
  dalga: (d) => (d.kind === 'sirala' ? ordered(d.A.map((x) => F[d.f]((x * PI) / 180)), ['a', 'b', 'c']) : hits(F[d.f], d.k[0] / d.k[1], d.n * PI)),
  isaret: (d, q) => (d.kind === 'deger' ? same(`\\${d.f} ${d.deg}^\\circ`, q) : same(`\\${d.f}(${d.k}^\\circ ${d.s < 0 ? '-' : '+'} x)`, q)),
  tanjant: (d) => {
    if (d.kind === 'yok') return sole(seq(1, 89).filter((x) => { const a = ((d.k * x + d.d) * PI) / 180; return Math.abs(d.f === 'tan' ? Math.cos(a) : Math.sin(a)) < 1e-9; }));
    return F[d.ask](angleIn(d.reg, d.given, d.g));
  },
  ozdeslik: ({ kind, n, d, f }) => {
    const v = n / d;
    if (kind === 'carpim') { const x = bisect((t) => Math.sin(t) + Math.cos(t) - v, 0, PI / 4 + 1e-6); return Math.sin(x) * Math.cos(x); }
    if (kind === 'tan') { if (v === 2) return 0.5; const x = bisect((t) => Math.tan(t) + 1 / Math.tan(t) - v, 1e-9, PI / 4); return Math.sin(x) * Math.cos(x); }
    const x = f[0] === 'sec' ? bisect((t) => F.sec(t) - F.tan(t) - v, -PI / 2 + 1e-9, PI / 2 - 1e-9) : bisect((t) => F.csc(t) - F.cot(t) - v, 1e-9, PI - 1e-9); return F[f[0]](x) + F[f[1]](x);
  },
  periyot: (d) => {
    if (d.kind === 'uc') { const v = seq(0, 14400).map((i) => d.c + d.a * F[d.f]((d.b * i * PI) / 7200)); return Math.round((d.top ? Math.max(...v) : Math.min(...v)) * 1e6) / 1e6; }
    if (d.kind === 'periyot') { const f = (x) => F[d.g]((d.n * x) / d.d + 0.37); return sole(seq(1, 60).flatMap((p) => seq(1, 14).map((k) => p / k)).filter((p) => [0.11, 0.53, 1.3].every((x) => near(f(x), f(x + p * PI), 1e-7))).sort((a, b) => a - b).slice(0, 1)); }
    const c = (Math.max(...d.P) + Math.min(...d.P)) / 2; const out = []; for (let a = 1; a <= 4; a += 1) for (let b = 1; b <= 3; b += 1) for (let z = -2; z <= 4; z += 1) if (d.P.every((y, i) => near(y, a * Math.sin((b * i * PI) / 6) + z, 1e-7))) out.push(a + b + z); return Number.isFinite(c) ? sole(out) : NaN;
  },
  siralama: ({ x, l }) => ordered(l.map((f) => F[f]((x * PI) / 180)), ['a', 'b', 'c']),
  'bolge-isaret': ({ lo, hi, L }) => { const text = (deg) => L.map(([f, k, g, m]) => (F[f]((k * deg * PI) / 180) * F[g]((m * deg * PI) / 180) > 0 ? '+' : '−')).join(', '); const all = new Set(seq(1, 19).map((i) => text(lo + ((hi - lo) * i) / 20 + 0.001))); return sole([...all]); },
  homojen: ({ t, top, low }) => { const x = Math.atan(t); return trig(top, { x }) / trig(low, { x }); },
  indirgeme: ({ T, op }) => Math.round(T.reduce((s, [f, d], i) => s + op[i] * F[f]((d * PI) / 180), 0) * 1e6) / 1e6,
  sadelestir: ({ src }, q) => same(src, q),
};
