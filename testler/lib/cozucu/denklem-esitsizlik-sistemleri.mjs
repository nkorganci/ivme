import { compileTex, evalTex, seq } from '../matematik-cozucu.mjs';
import { LINE, fits, holds, sole } from './ikinci-derece-esitsizlikler.mjs';

const GRID = seq(-30, 30);
const XY = seq(-20, 20).flatMap((x) => seq(-20, 20).map((y) => [x, y]));
/** Eşitlik metni bu değerlerle sağlanıyor mu? */
const equal = (eq, names) => { const [l, r] = eq.split('=').map((t) => compileTex(t.trim(), names)); return (...v) => Math.abs(l(...v) - r(...v)) < 1e-9; };
/** Verilen iki denklemi sağlayan tam sayı ikilileri. */
const pairs = (eqs, ok = () => true) => { const f = eqs.map((e) => equal(e, ['x', 'y'])); return XY.filter(([x, y]) => ok(x, y) && f.every((g) => g(x, y))); };
/** Doğrusal sistemi Cramer ile çözer: u = x², v = y². Katsayıları ifadeden deneyerek okur. */
function squares(eqs, extra = {}) {
  const rows = eqs.map((e) => { const [l, r] = e.split('='); const at = (x, y) => evalTex(l, { x, y, ...extra }); return [at(1, 0), at(0, 1), evalTex(r, extra)]; }); const [[a, b, A], [c, d, B]] = rows; const D = a * d - b * c;
  return [(A * d - b * B) / D, (a * B - A * c) / D];
}
/** Parabol − doğru farkının yarım birimlik ızgaradaki en küçük değeri: 0 ise teğet, pozitifse kesişmez. */
const gap = ({ P, L }, n) => { const [f, g] = [P, L].map((t) => compileTex(t, ['x', 'n'])); return Math.min(...seq(-20, 20, 0.5).map((x) => f(x, n) - g(x, n))); };
const says = { '<': (v) => v < 0, '>': (v) => v > 0 };
const part = ([a, p, q]) => (x) => a * (x - p) * (x - q);

export default {
  kesisim: (d) => {
    if (!d.ask) return sole(seq(-60, 60).filter((n) => Math.abs(gap(d, n)) < 1e-9));
    const [f, g] = [d.P, d.L].map((t) => compileTex(t, ['x'])); const xs = GRID.filter((x) => f(x) === g(x)); if (xs.length !== 2) return NaN; return d.ask === 'ordinat' ? f(xs[0]) + f(xs[1]) : xs[0] * xs[1];
  },
  'toplam-carpim': ({ eqs, ask, note }) => { const f = compileTex(ask, ['x', 'y']); return sole(pairs(eqs, (x, y) => (note === 'x > y' ? x > y : note === 'pozitif' ? x > 0 && y > 0 : true)).map(([x, y]) => f(x, y))); },
  'yok-et': ({ eqs, ask }) => { const [u, v] = squares(eqs); return Number(evalTex(ask, { x: Math.sqrt(u), y: Math.sqrt(v) }).toFixed(6)); },
  ortak: ({ eqs }, q) => fits((x) => eqs.every((e) => holds(e, { x })), q),
  bolge: ({ eqs, count }, q) => { const ok = ([x, y]) => eqs.every((e) => holds(e, { x, y })); if (count) return XY.filter(ok).length; return sole(q.options.map((o) => o.value).filter((t) => ok(t.match(/-?\d+/g).map(Number)))); },
  'kac-ortak': (d) => { const hit = seq(-90, 90).filter((n) => (d.none ? gap(d, n) > 1e-9 : gap(d, n) < -1e-9)); return Math[d.none ? 'min' : 'max'](...hit); },
  oran: ({ eqs }, q) => { const [u, v] = squares(eqs, { a: 1 }); const r = Math.sqrt(v / u); return sole(q.options.map((o) => o.value).filter((t) => Math.abs(evalTex(t.replace(/\$/g, '')) - r) < 1e-9)); },
  'ortak-carpan': ({ eqs, ask }) => { const f = ask === '|x - y|' ? (x, y) => Math.abs(x - y) : compileTex(ask, ['x', 'y']); return sole(pairs(eqs, (x, y) => x > 0 && y > 0).map(([x, y]) => f(x, y))); },
  'ic-ice': ({ eqs, k, S, count, eq }) => {
    if (eqs) return GRID.filter((x) => eqs.every((e) => holds(e, { x }))).length;
    return sole(seq(1, S - 1).filter((a) => { const b = S - a; return seq(-60, 60).filter((x) => (x - a) * (x + k * a) < 0 && (eq ? (x - b) * (x + k * b) >= 0 : (x - b) * (x + k * b) > 0)).length === count; }).map((a) => a * (S - a)));
  },
  'grafik-sistem': ({ f, g, e1, e2 }, q) => fits((x) => says[e1](part(f)(x)) && says[e2](part(g)(x)), q, LINE),
};
