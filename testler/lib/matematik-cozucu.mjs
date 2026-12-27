// Matematik laboratuvarı üreticilerinin bağımsız çözücüleri: ortak araçlar ve ilk üç konu ("konu/durak").
// Sonraki konuların çözücüleri lib/cozucu/<konu>.mjs dosyasındadır (anahtar: durak ya da kalıp kimliği).
// Üreticinin kendi formülünü kullanmaz; verilen data üzerinde sayarak/deneyerek cevabı bulur.
export { DIGIT, SETS, add, odd, roman, seq, two };
const seq =(a, b, s = 1) => { const out = []; for (let v = a; v <= b + 1e-9; v += s) out.push(v); return out; };
/** İki basamaklı sayıların [onlar, birler] rakamları. */
const two = () => seq(10, 99).map((n) => [Math.floor(n / 10), n % 10]);
const DIGIT = seq(0, 9);
const add = (list) => list.reduce((x, y) => x + y, 0);
const odd = (n) => ((n % 2) + 2) % 2 === 1;
const SETS = { '100': 'Yalnız I', '010': 'Yalnız II', '001': 'Yalnız III', '110': 'I ve II', '101': 'I ve III', '011': 'II ve III', '111': 'I, II ve III' };
/** Öncüllerin doğruluk değerlerinden şık metni. */
const roman = (truth) => SETS[truth.map((t) => (t ? 1 : 0)).join('')];

/** KaTeX aritmetiğini JS ifadesine çevirir: \cdot, üs, örtük çarpma, iç içe \sqrt ve \dfrac, baştaki eksi. */
function toJs(tex) {
  let js = tex.replace(/\{,\}/g, '.').replace(/\\cdot/g, '*').replace(/\\div/g, '/').replace(/\\left|\\right/g, '').replace(/\^\{([^{}]+)\}/g, '**($1)').replace(/\^(\w)/g, '**($1)');
  for (let old = ''; old !== js;) { old = js; js = js.replace(/\\sqrt\{([^{}]+)\}/g, '§($1)').replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))'); }
  return js.replace(/(\d|[a-z)])\s*(?=[a-z(§])/g, '$1*').replace(/(^|\()\s*-/g, (_, open) => `${open}0-`);
}
/** Basit KaTeX aritmetiğini verilen harf değerleriyle hesaplar. */
export function evalTex(tex, vars = {}) {
  const js = toJs(tex).replace(/[a-z]+/gi, (name) => (name in vars ? `(${vars[name]})` : name)).replace(/§/g, 'Math.sqrt');
  return Function('Math', `return (${js});`)(Math);
}
/** Aynı ifadeyi çok sayıda değerle hesaplamak için bir kez derler: compileTex('x^2 + m', ['x', 'm'])(3, 1). */
export const compileTex = (tex, names) => Function('Math', ...names, `return (${toJs(tex).replace(/§/g, 'Math.sqrt')});`).bind(null, Math);

const NUMBER_KIND = {
  '$\\sqrt{2}$': 'I', '$\\sqrt{5}$': 'I', '$\\pi$': 'I', '$\\sqrt{12}$': 'I', '$2+\\sqrt{3}$': 'I', '$\\dfrac{3}{5}$': 0.6, '$-0{,}25$': -0.25, '$0{,}\\overline{3}$': 1 / 3, '$-\\dfrac{7}{4}$': -1.75, '$\\sqrt{\\dfrac{4}{9}}$': 2 / 3,
  '$-4$': -4, '$-\\sqrt{25}$': -5, '$-\\dfrac{12}{3}$': -4, '$0$': 0, '$\\sqrt{9}$': 3, '$\\dfrac{10}{2}$': 5, '$17$': 17,
};

export const SOLVE = {
  'temel-kavramlar/tek-cift': ({ a, b, claims }) => roman(claims.map(([text, says]) => [2, 5, 8].every((k) => (odd(evalTex(text, { a: a + 2 * k, b: b + 4 * k })) ? 'tek' : 'çift') === says))),
  'temel-kavramlar/carpim': ({ target, good, bad }) => { const same = [good, ...bad].filter((t) => [[1, 1], [3, 5], [7, 3]].every(([x, y]) => odd(evalTex(t, { x, y })) === !!target)); return same.length === 1 ? `$${same[0]}$` : 'belirsiz'; },
  'temel-kavramlar/sayi-kumeleri': ({ mode, good, bad }) => { const ok = (t) => { const v = NUMBER_KIND[t]; return mode === 'irrasyoneldir' ? v === 'I' : mode === 'tam sayıdır' ? Number.isInteger(v) : typeof v === 'number' && !Number.isInteger(v); }; const hit = [good, ...bad].filter(ok); return hit.length === 1 ? hit[0] : 'belirsiz'; },
  'temel-kavramlar/en-buyuk': ({ mode, S, P }) => { const n = S ?? P; const all = seq(1, n).flatMap((a) => seq(1, n).map((b) => [a, b])); return mode === 'carpimMax' ? Math.max(...all.filter(([a, b]) => a + b === S && a !== b).map(([a, b]) => a * b)) : Math[mode === 'toplamMax' ? 'max' : 'min'](...all.filter(([a, b]) => a * b === P).map(([a, b]) => a + b)); },
  'temel-kavramlar/ardisik': ({ first, step, last }) => seq(first, last, step).reduce((x, y) => x + y, 0),
  'temel-kavramlar/kesin-tek': ({ clues, target, good, bad }) => {
    const fits = seq(0, 7).map((i) => ({ a: 2 + (i & 1), b: 4 + ((i >> 1) & 1), c: 6 + ((i >> 2) & 1) })).filter((v) => clues.every(([t, w]) => (odd(evalTex(t, v)) ? 'tek' : 'çift') === w));
    const hit = [good, ...bad].filter((t) => fits.every((v) => odd(evalTex(t, v)) === !!target)); return fits.length === 1 && hit.length === 1 ? `$${hit[0]}$` : 'belirsiz';
  },
  'temel-kavramlar/esitlik-kutulari': ({ set, d, m, s }) => {
    const sums = new Set(); const go = (left, row) => { if (left.length === 2) { sums.add(left[0] + left[1]); return; } for (const a of left) for (const b of left) if (a !== b && [a / b === d, a * b === m, a - b === s][row]) go(left.filter((n) => n !== a && n !== b), row + 1); };
    go(set, 0); return sums.size === 1 ? [...sums][0] : `${sums.size} ayrı sonuç`;
  },
  'temel-kavramlar/isaret': ({ clues }) => { const fits = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => ({ x: 2 * x, y: 3 * y, z: 5 * z })))).filter((v) => clues.every(([t, w]) => Math.sign(evalTex(t, v)) === w)); return fits.length === 1 ? Object.values(fits[0]).map((v) => (v > 0 ? '+' : '−')).join(' ; ') : 'belirsiz'; },
  'temel-kavramlar/carpan-ciftleri': ({ N, k, big }) => Math[big ? 'max' : 'min'](...seq(1, N).flatMap((a) => seq(1, N).filter((b) => a * b + k * a === N).map((b) => a + b))),
  'temel-kavramlar/ardisik-toplam': ({ n, step, start, total, big }) => { for (let f = start; f < 400; f += step) { const l = seq(0, n - 1).map((i) => f + i * step); if (l.reduce((x, y) => x + y, 0) === total) return big ? l.at(-1) : l[0]; } return NaN; },

  'sayi-basamaklari/deger': ({ p, q, u, d }) => { const n = [4, 6, 6]; const m = [...n]; m[p] += u; m[q] -= d; const f = (x) => 100 * x[0] + 10 * x[1] + x[2]; const c = f(m) - f(n); return c > 0 ? `${c} artar` : `${-c} azalır`; },
  'sayi-basamaklari/takas': ({ add, total, diff, s, k }) => { const hit = two().filter(([a, b]) => b > 0 && (add ? 10 * a + b + 10 * b + a === total && a - b === k : 10 * a + b - (10 * b + a) === diff && a + b === s)); return hit.length === 1 ? 10 * hit[0][0] + hit[0][1] : NaN; },
  'sayi-basamaklari/ekle': ({ left, d, k, c, gain }) => { const hit = seq(10, 99).filter((x) => (left ? Number(`${d}${x}`) === k * x : Number(`${x}${c}`) - x === gain)); return hit.length === 1 ? hit[0] : NaN; },
  'sayi-basamaklari/kur': ({ S, diff, big }) => { const hit = seq(100, 999).filter((n) => { const t = [...String(n)]; return t.reduce((x, y) => x + +y, 0) === S && (!diff || new Set(t).size === 3); }); return big ? hit.at(-1) : hit[0]; },
  'sayi-basamaklari/uc-harf': ({ total, big }) => { const hit = []; for (let a = 1; a < 10; a += 1) for (let b = 1; b < 10; b += 1) for (let c = 1; c < 10; c += 1) if (a !== b && b !== c && a !== c && +`${a}${b}` + +`${b}${c}` + +`${c}${a}` === total) hit.push(+`${a}${b}${c}`); return Math[big ? 'max' : 'min'](...hit); },
  'sayi-basamaklari/yanlis-rakam': ({ k, ten, real, seen }) => { const n = (r) => (ten ? 10 * r + 4 : 40 + r); return n(real) * k - n(seen) * k; },
  'sayi-basamaklari/uc-basamak-fark': ({ diff, ask }) => { const hit = seq(100, 999).filter((n) => { const r = Number([...String(n)].reverse().join('')); return r >= 100 && n - r === diff; }); return ask === 'kaç' ? hit.length : ask === 'çok' ? Math.max(...hit) : Math.min(...hit); },
  'sayi-basamaklari/rakam-kati': ({ k, ask }) => { const hit = two().filter(([a, b]) => 10 * a + b === k * (a + b)).map(([a, b]) => 10 * a + b); return ask === 'toplam' ? hit.reduce((x, y) => x + y, 0) : Math.max(...hit); },

  'bolme-bolunebilme/kalan': ({ mode, B, C, K }) => { if (mode === 'enCok') return Math.max(...seq(0, 500).filter((n) => Math.floor(n / B) === C)); for (let n = 1; ; n += 1) for (let b = 1; b <= n; b += 1) if (Math.floor(n / b) === C && n % b === K) return n; },
  'bolme-bolunebilme/rakam-toplami': ({ text, m, r }) => { const hit = DIGIT.filter((d) => Number(text.replace('a', d)) % m === (r ?? 0)); return m === 3 ? add(hit) : hit.length === 1 ? hit[0] : NaN; },
  'bolme-bolunebilme/kuyruk': ({ text, m }) => add(DIGIT.filter((d) => Number(text.replace('a', d)) % m === 0)),
  'bolme-bolunebilme/birlikte': ({ d, m, big }) => Math[big ? 'max' : 'min'](...DIGIT.flatMap((a) => DIGIT.filter((b) => Number(`${d[0]}${a}${d[1]}${b}`) % m === 0).map((b) => a + b))),
  'bolme-bolunebilme/saat': ({ base, m, n }) => Number(BigInt(base) ** BigInt(n) % BigInt(m)),
  'bolme-bolunebilme/bolum-kalan': ({ B, t, big }) => Math[big ? 'max' : 'min'](...seq(1, 4000).filter((n) => n % B && Math.floor(n / B) === t * (n % B))),
  'bolme-bolunebilme/kalan-islem': ({ text, m, r, s }) => ((evalTex(text, { x: 5 * m + r, y: 3 * m + s }) % m) + m) % m,
  'bolme-bolunebilme/art-arda': ({ m, n, r, s }) => { const hit = seq(1, 6 * m * n).filter((N) => N % m === r && Math.floor(N / m) % n === s).map((N) => N % (m * n)); return new Set(hit).size === 1 ? hit[0] : NaN; },
  'bolme-bolunebilme/gun': ({ d, n, back }) => { let k = d; for (let i = 0; i < n; i += 1) k = back ? (k || 7) - 1 : (k + 1) % 7; return ['pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi', 'pazar'][k]; },
};
