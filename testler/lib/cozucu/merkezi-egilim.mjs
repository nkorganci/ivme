import { add, seq } from '../matematik-cozucu.mjs';

const only = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : NaN; };
const near = (a, b) => Math.abs(a - b) < 1e-9;
const avg = (l) => add(l) / l.length;
/** Uçlardan birer birer atarak ortadakini bırakır. */
function mid(list) { let l = [...list]; while (l.length > 2) { l.splice(l.indexOf(Math.min(...l)), 1); l.splice(l.indexOf(Math.max(...l)), 1); } return avg(l); }
const mode = (l) => { const best = Math.max(...l.map((v) => l.filter((w) => w === v).length)); return only(l.filter((v) => l.filter((w) => w === v).length === best)); };

export default {
  denge: ({ kind, l, m, n, old, now, devs }) => {
    if (kind === 'eksik') return only(seq(1, 600).filter((x) => near(avg([...l, x]), m)));
    if (kind === 'degisen') return (n * m - old + now) / n;
    return only(seq(-80, 80).filter((x) => add([...devs, x]) === 0));
  },
  toplam: ({ kind, n, m, x, target }) => {
    const list = Array(n).fill(m);
    if (kind === 'ekle') return avg([...list, x]);
    if (kind === 'cikar') return (add(list) - x) / (n - 1);
    return only(seq(1, 400).filter((v) => near(avg([...list, v]), target)));
  },
  agirlikli: ({ kind, n1, n2, a, b, mean }) => {
    const both = (p, q, v) => avg([...Array(p).fill(a), ...Array(q).fill(v)]);
    if (kind === 'ortak') return both(n1, n2, b);
    if (kind === 'ikinci') return only(seq(1, 300).filter((v) => near(both(n1, n2, v), mean)));
    return only(seq(1, 12).flatMap((p) => seq(1, 12).filter((q) => near(both(p, q, b), mean)).map((q) => Number((p / q).toFixed(12)))));
  },
  ortanca: ({ kind, l }) => (kind === 'tepe' ? mid(l) + mode(l) : mid(l)),
  yayilim: ({ kind, l, m, r, a, b }) => {
    if (kind === 'sapma') return Math.sqrt((add(l.map((v) => v * v)) - l.length * avg(l) ** 2) / (l.length - 1));
    const data = [m - r / 2, m, m + r / 2].map((v) => a * v + b);
    return kind === 'aciklik' ? Math.max(...data) - Math.min(...data) : avg(data);
  },
  'uc-cikinca': ({ lo, hi, m1, m2 }) => only(seq(2, 300).filter((n) => lo + m1 * (n - 1) === hi + m2 * (n - 1))),
  'yanlis-veri': ({ n, m, t, o }) => (n * m - o + t) / n,
  'uc-sart': ({ m, med, d }) => {
    let best = -1; const ok = (x, y) => (d ? x < y : x <= y);
    for (let a = 1; ok(a, med); a += 1) for (let b = a; ok(b, med); b += 1) { if (!ok(a, b)) continue; for (let e4 = med; e4 <= 5 * m; e4 += 1) { if (!ok(med, e4)) continue; const e = 5 * m - a - b - med - e4; if (ok(e4, e)) best = Math.max(best, e); } }
    return best;
  },
  'ortanca-kosul': ({ kind, s }) => { const xs = seq(-60, 160); return kind === 'orta' ? xs.filter((x) => !s.includes(x) && mid([...s, x]) === x).length : Math.max(...xs.filter((x) => mid([...s, x]) === s[1])); },
};
