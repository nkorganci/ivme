import { seq } from '../matematik-cozucu.mjs';

const only = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : NaN; };
const same = (a, b) => Math.abs(a - b) < 1e-7;
/** Alış fiyatının yüzdesi kadar kâr (eksi: zarar) eklenmiş satış. */
const sale = (cost, k) => cost + (cost / 100) * k;

export default {
  'alis-yuz': ({ kind, A, S, k }) => {
    if (kind === 'satis') return Number(sale(A, k).toFixed(6));
    if (kind === 'alis') return only(seq(1, 4000).filter((a) => same(sale(a, k), S)));
    return only(seq(-99, 300).filter((p) => p !== 0 && same(sale(A, p), S)).map(Math.abs));
  },
  etiket: ({ kind, e, i, k, L }) => {
    const label = (a) => sale(a, e); const cut = (v, p) => v - (v / 100) * p;
    if (kind === 'kar') return only(seq(-90, 200).filter((p) => same(cut(label(100), i), sale(100, p))).map(Math.abs));
    if (kind === 'indirim') return only(seq(1, 90).filter((p) => same(cut(label(100), p), sale(100, k))));
    return only(seq(1, 5000).filter((a) => same(cut(L, i), sale(a, k))));
  },
  takas: ({ n, m }) => { const cost = 60; const price = (m * cost) / n; return only(seq(-95, 900).filter((p) => p !== 0 && same(sale(cost, p), price)).map(Math.abs)); },
  gruplu: ({ kind, M, c, x, s1, s2 }) => { let cash = 0; for (let i = 0; i < M; i += 1) { cash -= c; cash += i < x ? s1 : s2; } return kind === 'tutar' ? cash : Number(((100 * cash) / (M * c)).toFixed(6)); },
  'ayni-satis': ({ S, p, q }) => { const cost = (k) => only(seq(1, 6000).filter((a) => same(sale(a, k), S))); return Math.abs(2 * S - cost(p) - cost(-q)); },
  kampanya: ({ kind, a, b, d, fark, w }) => {
    if (kind === 'esdeger') { let paid = 0; for (let i = 0; i < a; i += 1) paid += i < b ? 100 : 0; return Number((100 - paid / a).toFixed(6)); }
    // İki kalem: ikincisi %w indirimli ya da ikisi de %d indirimli.
    return only(seq(1, 3000).filter((f) => { const one = f + (f * (100 - w)) / 100; const two = (2 * f * (100 - d)) / 100; return same(Math.abs(one - two), fark); }));
  },
  fire: ({ M, c, f, k }) => { const left = M - (M * f) / 100; const target = sale(M * c, k); return only(seq(1, 4000).map((v) => v / 2).filter((price) => same(price * left, target))); },
  'iki-satis': ({ S1, k1, k2 }) => { const cost = only(seq(1, 5000).filter((a) => same(sale(a, k1), S1))); return Number(sale(cost, k2).toFixed(6)); },
};
