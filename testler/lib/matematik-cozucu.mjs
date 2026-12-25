// Matematik laboratuvarı üreticilerinin bağımsız çözücüleri: anahtar "konu/durak" ya da "konu/kalıp".
// Üreticinin kendi formülünü kullanmaz; verilen data üzerinde sayarak/deneyerek cevabı bulur.
const seq = (a, b, s = 1) => { const out = []; for (let v = a; v <= b + 1e-9; v += s) out.push(v); return out; };
const odd = (n) => ((n % 2) + 2) % 2 === 1;
const SETS = { '100': 'Yalnız I', '010': 'Yalnız II', '001': 'Yalnız III', '110': 'I ve II', '101': 'I ve III', '011': 'II ve III', '111': 'I, II ve III' };
/** Öncüllerin doğruluk değerlerinden şık metni. */
const roman = (truth) => SETS[truth.map((t) => (t ? 1 : 0)).join('')];

/** Basit KaTeX aritmetiği: \cdot, üs, örtük çarpma, \dfrac. */
export function evalTex(tex, vars = {}) {
  let js = tex.replace(/\{,\}/g, '.').replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/\\cdot/g, '*').replace(/\\div/g, '/').replace(/\\sqrt\{([^{}]+)\}/g, 'Math.sqrt($1)').replace(/\\left|\\right/g, '');
  js = js.replace(/\^\{([^{}]+)\}/g, '**($1)').replace(/\^(\w)/g, '**($1)');
  js = js.replace(/Math\.sqrt/g, '§').replace(/(\d|[a-z)])\s*(?=[a-z(§])/g, '$1*').replace(/§/g, 'Math.sqrt');
  js = js.replace(/[a-z]+/gi, (name) => (name in vars ? `(${vars[name]})` : name));
  return Function('Math', `return (${js.replace(/(\([-\d.]+\))\*\*/g, '$1**')});`)(Math);
}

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
  'temel-kavramlar/isaret': ({ clues }) => { const fits = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => ({ x: 2 * x, y: 3 * y, z: 5 * z })))).filter((v) => clues.every(([t, w]) => Math.sign(evalTex(t, v)) === w)); return fits.length === 1 ? Object.values(fits[0]).map((v) => (v > 0 ? '+' : '−')).join(' ; ') : 'belirsiz'; },
  'temel-kavramlar/carpan-ciftleri': ({ N, k, big }) => Math[big ? 'max' : 'min'](...seq(1, N).flatMap((a) => seq(1, N).filter((b) => a * b + k * a === N).map((b) => a + b))),
  'temel-kavramlar/ardisik-toplam': ({ n, step, start, total, big }) => { for (let f = start; f < 400; f += step) { const l = seq(0, n - 1).map((i) => f + i * step); if (l.reduce((x, y) => x + y, 0) === total) return big ? l.at(-1) : l[0]; } return NaN; },
};
