import { seq } from '../matematik-cozucu.mjs';

const only = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : NaN; };
const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

/** Yan yana n şeklin farklı kibritlerini kenar kümesiyle sayar. */
function sticks(shape, n) {
  const set = new Set(); const put = (a, b) => set.add([a, b].sort().join('-'));
  for (let i = 0; i < n; i += 1) {
    if (shape === 'kare') { const [p, q, r, t] = [`${i},0`, `${i + 1},0`, `${i + 1},1`, `${i},1`]; put(p, q); put(q, r); put(r, t); put(t, p); } else { put(`k${i}`, `k${i + 1}`); put(`k${i + 1}`, `k${i + 2}`); put(`k${i}`, `k${i + 2}`); }
  }
  return set.size;
}
/** Birleşik n kare masada dışarıda kalan kenar sayısı. */
function seats(n) { let count = 0; for (let i = 0; i < n; i += 1) { count += 2; if (i === 0) count += 1; if (i === n - 1) count += 1; } return count; }

export default {
  grafik: ({ kind, pts }) => {
    const parts = pts.slice(1).map(([x, y], i) => ({ dx: x - pts[i][0], dy: y - pts[i][1] }));
    if (kind === 'durma') return parts.filter((p) => p.dy === 0).reduce((s, p) => s + p.dx, 0);
    if (kind === 'toplam') return parts.reduce((s, p) => s + Math.abs(p.dy), 0);
    const back = parts.find((p) => p.dy < 0); return -back.dy / back.dx;
  },
  tarife: ({ kind, H, F, p, min, P, A, B, a, b }) => {
    const pay = (minutes) => { let cost = F; for (let m = H * 60; m < minutes; m += 60) cost += p; return cost; };
    if (kind === 'ucret') return pay(min);
    if (kind === 'sure') return Math.max(...seq(1, 40 * 60).filter((m) => pay(m) === P)) / 60;
    for (let n = 0; n < 500; n += 1) if (A + a * n < B + b * n) return n; return NaN;
  },
  'en-kotu': ({ kind, r, b, g, k }) => {
    // Bütün çekilişler: istenenin gerçekleşmediği en kalabalık çekilişin bir fazlası.
    let worst = 0;
    for (let x = 0; x <= r; x += 1) for (let y = 0; y <= b; y += 1) for (let z = 0; z <= g; z += 1) {
      const ok = kind === 'ayni' ? Math.max(x, y, z) >= k : kind === 'her' ? x > 0 && y > 0 && z > 0 : z > 0;
      if (!ok) worst = Math.max(worst, x + y + z);
    }
    return worst + 1;
  },
  oruntu: ({ kind, shape, n, N }) => (kind === 'masa' ? seats(n) : kind === 'ters' ? only(seq(1, 60).filter((k) => sticks(shape, k) === N)) : sticks(shape, n)),
  kesisen: ({ kind, A, B, a, b }) => { let [x, y, t] = [A, B, 0]; while (x < y && t < 900) { x += a; y -= b; t += 1; } return x === y ? (kind === 'sure' ? t : x) : NaN; },
  hafta: ({ a, b, s, T }) => { let sum = 0; let day = s; for (;;) { const name = DAYS[day % 7]; sum += name === 'Cumartesi' || name === 'Pazar' ? b : a; if (sum >= T) return name; day += 1; } },
  'iki-kosul': ({ a, p, b, q }) => seq(0, 200).filter((x) => x + a >= p && x - b <= q).length,
  mola: ({ n, w, r }) => { let time = 0; for (let i = 1; i <= n; i += 1) { time += w; if (i < n) time += r; } return time / 60; },
};
