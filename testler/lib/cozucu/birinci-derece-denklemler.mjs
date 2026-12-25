import { seq } from '../matematik-cozucu.mjs';

const only = (list) => (list.length === 1 ? list[0] : NaN);
const inside = (text) => text.replace(/\$|\\dfrac/g, '');

export default {
  terazi: ({ a, b, c, d, par }) => only(seq(-60, 60).filter((x) => (par ? a * (x + b) : a * x + b) === c * x + d)),
  kesirli: ({ p, q, sg, T }) => only(seq(1, 900).filter((x) => Math.abs(x / p + (sg * x) / q - T) < 1e-9)),
  'iki-bilinmeyen': ({ a, b, c, d, T1, T2, ask }) => { const hit = seq(1, 40).flatMap((x) => seq(1, 40).map((y) => [x, y])).filter(([x, y]) => a * x + b * y === T1 && c * x + d * y === T2); return hit.length === 1 ? (ask === 'x' ? hit[0][0] : ask === 'y' ? hit[0][1] : hit[0][0] + hit[0][1]) : NaN; },
  'cozum-sayisi': ({ m, n, e, kind }) => {
    // a'yı dener: iki tarafın farkı x'ten bağımsız olmalı.
    const flat = seq(-20, 20).filter((a) => { const f = (x) => (a + e) * x + n - m * x; return f(1) === f(5) && f(-3) === f(5); });
    return kind === 'bos' ? only(flat) : only(flat) + seq(-20, 20).find((b) => (only(flat) + e) * 3 + n === m * 3 + b);
  },
  'uclu-toplam': ({ ab, bc, ac, one }) => { const hit = seq(1, 20).map((a) => [a, ab - a, bc - ab + a]).filter(([a, , c]) => a + c === ac); return hit.length === 1 ? (one ? hit[0][2] : hit[0][0] + hit[0][1] + hit[0][2]) : NaN; },
  'dogal-cozum': ({ p, q, T, big }) => Math[big ? 'max' : 'min'](...seq(1, T).flatMap((x) => seq(1, T).filter((y) => p * x + q * y === T).map((y) => x + y))),
  'harf-yalniz': ({ a, b, c }, q) => {
    // Her şıkta y'den hesaplanan x, ilk eşitliği sağlamalı.
    const hit = q.options.filter((o) => [11, 13, 17, 23].every((y) => {
      const [, top, bottom] = /\{(.+)\}\{(.+)\}/.exec(inside(o.value));
      const at = (t) => t.replace(/(\d)y/g, '$1*y').split(/(?=[+-])/).reduce((sum, part) => sum + part.replace(/[\s+]/g, '').replace(/^-/, '-1*').split('*').reduce((r, f) => r * (f === 'y' ? y : Number(f)), 1), 0);
      const x = at(top) / at(bottom); return Math.abs((a * x + c) / (x - b) - y) < 1e-9;
    }));
    return hit.length === 1 ? hit[0].value : 'belirsiz';
  },
  cumle: ({ a, b, c, d }) => only(seq(1, 60).filter((x) => a * x - b === c * x + d)),
};
