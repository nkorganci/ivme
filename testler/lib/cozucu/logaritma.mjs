import { evalTex, seq } from '../matematik-cozucu.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { bisect } from './trigonometrik-fonksiyonlar.mjs';
import { ranked } from './ustel-fonksiyon.mjs';

const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const sum = (L) => L.reduce((s, x) => s + x, 0);
/** Logaritmalı KaTeX ifadesini hesaplar: logs('\\log_{x - 2}(9 - x)', { x: 5 }). Koşul bozulursa NaN. */
export function logs(text, vars = {}) {
  const T = text.replace(/\$|\\left|\\right|\\[,;!]/g, '').replace(/\{,\}/g, '.').match(/\\[a-zA-Z]+|\d+(?:\.\d+)?|[a-zA-Z]|[-+^_(){}]/g); let i = 0;
  const eat = (t) => { if (T[i] !== t) throw new Error(`${text}: ${t} bekleniyordu, ${T[i]} geldi`); i += 1; }; const group = () => { eat('{'); const v = expr(); eat('}'); return v; }; const starts = () => T[i] && (/^[\d(a-zA-Z]/.test(T[i]) || /^\\(d?frac|sqrt|log|ln)$/.test(T[i]));
  const base = () => {
    const t = T[i]; i += 1;
    if (/^\d/.test(t)) return Number(t); if (t === '(') { const v = expr(); eat(')'); return v; } if (t === '{') { i -= 1; return group(); }
    if (/^[a-zA-Z]$/.test(t)) { if (t in vars) return vars[t]; if (t === 'e') return Math.E; throw new Error(`${text}: ${t} bilinmiyor`); }
    if (/^\\d?frac$/.test(t)) { const p = group(); return p / group(); } if (t === '\\sqrt') return Math.sqrt(group());
    if (t === '\\log' || t === '\\ln') { let b = t === '\\ln' ? Math.E : 10; if (T[i] === '_') { i += 1; b = T[i] === '{' ? group() : base(); } const v = factor(); return b > 0 && Math.abs(b - 1) > 1e-12 && v > 0 ? Math.log(v) / Math.log(b) : NaN; }
    throw new Error(`${text}: ${t} anlaşılmadı`);
  };
  const factor = () => { let v = base(); if (T[i] === '^') { i += 1; v **= T[i] === '{' ? group() : base(); } return v; };
  const term = () => { if (T[i] === '-') { i += 1; return -term(); } let v = factor(); for (;;) { if (T[i] === '\\cdot') { i += 1; v *= factor(); } else if (starts()) v *= factor(); else return v; } };
  const expr = () => { let v = term(); while (T[i] === '+' || T[i] === '-') { const s = T[i]; i += 1; v = s === '+' ? v + term() : v - term(); } return v; };
  const out = expr(); if (i !== T.length) throw new Error(`${text}: ${T.slice(i).join(' ')} arttı`); return out;
}
/** Tanım kümesindeki tam sayılar: üç koşul tek tek denenir. */
const domain = ({ base, inner, ask }) => { const X = seq(-60, 60).filter((x) => Number.isFinite(logs(`\\log_{${base}}(${inner})`, { x }))); return ask === 'say' ? X.length : sum(X); };
/** Şıklardan denklemi sağlayan tek değer. */
const root = ({ src, k }, q) => sole(q.options.map((o) => o.value).filter((x) => near(logs(src, { x }), k)));
/** Tam kısım: tabanla tekrar tekrar çarparak. */
const floorLog = (a, n) => { let k = 0; for (let v = a; v <= n; v *= a) k += 1; return k; };

const solve = {
  'kac-kez': (d) => (d.src ? logs(d.src) : sole(seq(1, d.top).filter((x) => near(logs(d.eq, { x }), d.k)))),
  kosul: domain,
  cetvel: (d) => (d.x ? Math.round(d.b ** logs(d.src) * 1e6) / 1e6 : logs(d.src)),
  'taban-degis': (d) => { if (d.kind === 'x') { const t = bisect((u) => logs(d.src, { x: 2 ** u }) - d.S, 0.001, 60); return logs(d.ask, { x: 2 ** t }); } const a = 1.7; return logs(d.ask, { a, b: a ** (d.r[0] / d.r[1]) }); },
  arada: (d) => (d.kind === 'basamak' ? String(BigInt(d.p) ** BigInt(d.m)).length : d.kind === 'kac' ? seq(1, 3000).filter((n) => floorLog(d.a, n) === d.k).length : floorLog(d.a, d.n)),
  grafik: (d, q) => (d.kind === 'sirala' ? ranked(d.L.map((t) => logs(t))) : sole(q.options.map((o) => o.value).filter((t) => (logs(t) < 0) === d.neg))),
  'tanim-kumesi': domain,
  'log-denklem': root,
  cinsinden: ({ n }, q) => sole(q.options.map((o) => o.value).filter((t) => near(evalTex(t.replace(/\$/g, ''), { a: Math.log10(2), b: Math.log10(3) }), Math.log10(n)))),
  zincir: ({ src }) => logs(src),
  'log-esitsizlik': ({ src, rel, k, ask }) => { const X = seq(-60, 60).filter((x) => { const v = logs(src, { x }); if (!Number.isFinite(v)) return false; const eq = near(v, k); return { '<': !eq && v < k, '>': !eq && v > k, '\\le': eq || v < k, '\\ge': eq || v > k }[rel]; }); return ask === 'say' ? X.length : sum(X); },
};
/** t² − (toplam)t + çarpım = 0 denkleminin tam kökleri denenerek bulunur. */
const twin = ({ a, sum: S, prod, big }) => { const X = seq(-12, 12).filter((t) => t * t - S * t + prod === 0).map((t) => a ** t); if (X.length !== 2) throw new Error('iki kök bekleniyordu'); return big ? Math.max(...X) : X[0] * X[1]; };
/** Ayrı çağrılan üreteçler durak sorularıyla aynı yoldan çözülür. */
export default { ...solve, 'tam-kisim': solve.arada, 'basamak-sayisi': solve.arada, 'ters-taban': solve['taban-degis'], 'tek-harf': solve['taban-degis'], siralama: solve.grafik, 'esitsizlik-artan': solve['log-esitsizlik'], 'gizli-log': twin, 'ters-deger': root, 'ustu-log': ({ src }) => logs(src) };
