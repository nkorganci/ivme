import { seq } from '../matematik-cozucu.mjs';
import { fillings, orders } from './sayma-permutasyon.mjs';

const sole = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : `belirsiz (${l.length})`; };
const memo = new Map();
/** 0 … n−1 sayılarının r elemanlı alt kümeleri; bütün alt kümeleri dolaşıp eler. */
export function combos(n, r) {
  const key = `${n}/${r}`; if (memo.has(key)) return memo.get(key);
  const out = []; for (let mask = 0; mask < 2 ** n; mask += 1) { const s = []; for (let i = 0; i < n; i += 1) if ((mask >> i) & 1) s.push(i); if (s.length === r) out.push(s); }
  memo.set(key, out); return out;
}
/** Pascal toplamasıyla seçim sayısı (büyük n için). */
export function pascal(n, r) { let row = [1]; for (let i = 0; i < n; i += 1) row = [1, ...row.map((x, k) => x + (row[k + 1] ?? 0))]; return row[r] ?? 0; }
const pairs = (n, ok = () => true) => { let t = 0; for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) if (ok(i, j)) t += 1; return t; };
const cross = ([a, b, c]) => (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
const bent = (pts) => combos(pts.length, 3).filter((t) => Math.abs(cross(t.map((i) => pts[i]))) > 1e-6).length;
/** Noktaların en az ikisinden geçen farklı doğrular: aynı doğrudaki noktalar tek anahtar. */
const lines = (pts) => new Set(combos(pts.length, 2).map(([i, j]) => pts.flatMap((p, k) => (Math.abs(cross([pts[i], pts[j], p])) < 1e-6 ? [k] : [])).join())).size;
/** Kişileri sırayla yerlerine dağıtır; adsız gruplarda aynı ayırma bir kez sayılır. */
function split(sizes, named) {
  const n = sizes.reduce((a, b) => a + b, 0); const seen = new Set();
  const walk = (i, groups) => { if (i === n) { const g = groups.map((x) => x.join('')); seen.add((named ? g : [...g].sort()).join('|')); return; } groups.forEach((g, k) => { if (g.length < sizes[k]) walk(i + 1, groups.map((x, q) => (q === k ? [...x, i] : x))); }); };
  walk(0, sizes.map(() => [])); return seen.size;
}

export default {
  tokalasma: (d) => (d.kind === 'tersi' ? sole(seq(2, 40).filter((n) => pairs(n) === d.t)) : d.kind === 'grup' ? pairs(d.a + d.b, (i, j) => i < d.a && j >= d.a) : d.kind === 'cift' ? pairs(2 * d.k, (i, j) => Math.floor(i / 2) !== Math.floor(j / 2)) : d.kind === 'mac' ? fillings(2, d.n, true) : pairs(d.n)),
  fazla: (d) => {
    if (d.kind === 'iki') return combos(d.a + d.b, d.p + d.q).filter((s) => s.filter((i) => i < d.a).length === d.p).length;
    if (d.kind === 'kat') return fillings(d.r, d.n, true) / combos(d.n, d.r).length;
    if (d.kind === 'denklem') return sole(seq(3, 40).filter((n) => pascal(n, 3) === d.k * pascal(n, 2)));
    return combos(d.n, d.r).length;
  },
  simetri: (d) => {
    if (d.kind === 'kolay') return pascal(d.n, d.r);
    if (d.kind === 'yari') return seq(0, d.h).reduce((t, r) => t + combos(d.n, r).length, 0);
    return seq(d.kind === 'altkume' ? 1 : 2, d.n).reduce((t, r) => t + combos(d.n, r).length, 0);
  },
  karma: ({ kind, a, b, r, k }) => combos(a + b, r).filter((s) => { const m = s.filter((i) => i >= a).length; return kind === 'tam' ? m === k : kind === 'enaz' ? m > 0 : kind === 'encok' ? m < 2 : m > 0 && m < r; }).length,
  nokta: (d) => {
    if (d.kind === 'kosegen') return pairs(d.n, (i, j) => j - i > 1 && j - i < d.n - 1);
    if (d.kind === 'dortgen') { let t = 0; for (let y = 0; y < d.a; y += 1) for (let y2 = y + 1; y2 < d.a; y2 += 1) for (let x = 0; x < d.b; x += 1) for (let x2 = x + 1; x2 < d.b; x2 += 1) t += 1; return t; }
    return d.kind === 'dogru' ? lines(d.pts) : bent(d.pts);
  },
  'sec-gorevlendir': (d) => {
    if (d.kind === 'karma') return combos(d.a + d.b, 3).filter((s) => s.filter((i) => i < d.a).length === d.p).length * orders(3).length;
    const teams = combos(d.n, d.r); return d.kind === 'baskan' ? teams.flatMap((t) => t).length : teams.flatMap((t) => t.flatMap((x) => t.filter((y) => y !== x))).length;
  },
  'belirli-kisi': ({ kind, n, r }) => combos(n, r).filter((s) => { const [p, q] = [s.includes(0), s.includes(1)]; return { var: p, varyok: p && !q, birlikte: p === q, ayri: !(p && q) }[kind]; }).length,
  'esit-secim': (d) => {
    if (d.kind === 'x') return seq(0, d.n).filter((x) => { const y = 2 * x - d.k; return y >= 0 && y <= d.n && pascal(d.n, x) === pascal(d.n, y); }).reduce((a, b) => a + b, 0);
    const n = sole(seq(d.b, 40).filter((m) => pascal(m, d.a) === pascal(m, d.b))); return d.kind === 'n' ? n : pairs(n);
  },
  'toplam-cift': ({ kind, N, r }) => combos(N, r).filter((s) => { const v = s.map((i) => i + 1); return kind === 'carpim' ? v.reduce((a, b) => a * b, 1) % 2 === 0 : v.reduce((a, b) => a + b, 0) % 2 === (kind === 'cift' ? 0 : 1); }).length,
  'gruplara-ayir': ({ kind, sizes }) => split(sizes, kind === 'adli'),
};
