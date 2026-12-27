// Matematik laboratuvarı soru üreticilerinin ortak araçları: tohumlu rastgelelik, kesir, sayı yazımı, şık kurma.
// React içermez; aynı dosyayı Node testleri de kullanır.

/** Tohumdan tekrarlanabilir 0–1 üreteci (mulberry32). */
export function rngFrom(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const int = (rng, low, high) => low + Math.floor(rng() * (high - low + 1));
export const pick = (rng, list) => list[Math.floor(rng() * list.length)];
export function shuffle(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
/** Koşulu sağlayan ilk örnek; üretici sonsuz döngüye girmesin diye deneme sayısı sınırlıdır. */
export function until(rng, make, ok, limit = 4000) {
  for (let i = 0; i < limit; i += 1) {
    const value = make(rng);
    if (ok(value)) return value;
  }
  throw new Error('Üretici koşulu sağlayan değer bulamadı');
}

export const gcd = (a, b) => {
  let x = Math.abs(a); let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
};
export const lcm = (a, b) => (a && b ? Math.abs(a * b) / gcd(a, b) : 0);
export const range = (from, to, step = 1) => {
  const out = [];
  for (let v = from; step > 0 ? v <= to + 1e-9 : v >= to - 1e-9; v += step) out.push(v);
  return out;
};

/** Sadeleştirilmiş kesir: { n, d }, payda pozitif. */
export function rat(n, d = 1) {
  const g = gcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  return { n: (s * n) / g, d: (s * d) / g };
}
const isRat = (v) => v !== null && typeof v === 'object' && 'n' in v && 'd' in v;
export const numeric = (v) => (typeof v === 'number' ? v : isRat(v) ? v.n / v.d : NaN);

/** Düz metin içinde sayı: gerçek eksi işareti ve ondalık virgül. */
export function say(v, digits = 4) {
  if (typeof v !== 'number') return isRat(v) ? (v.d === 1 ? say(v.n) : `${say(v.n)}/${v.d}`) : String(v);
  const text = Number.isInteger(v) ? String(v) : String(Number(v.toFixed(digits)));
  return text.replace('-', '−').replace('.', ',');
}
/** KaTeX içinde sayı. */
export function tex(v, digits = 4) {
  if (isRat(v)) return v.d === 1 ? tex(v.n) : `${v.n < 0 ? '-' : ''}\\dfrac{${Math.abs(v.n)}}{${v.d}}`;
  if (typeof v !== 'number') return String(v);
  const text = Number.isInteger(v) ? String(v) : String(Number(v.toFixed(digits)));
  return text.replace('.', '{,}');
}
const near = (v, digits) => Number((v + Math.sign(v) * 1e-9).toFixed(digits)) || 0;
const rounds = (values, digits) => values.some((v) => Math.abs(v - near(v, digits)) >= 1e-6);
/** Sayılar bu kadar basamakla tam yazılıyorsa "=", biri bile yuvarlanıyorsa "\approx" (KaTeX için). */
export const eq = (values, digits = 2) => (rounds(values, digits) ? '\\approx' : '=');
/** Sonucun işaretiyle yazımı: tam değer "= 2{,}5", yuvarlanan değer "\approx 2{,}67" (KaTeX için). */
export const equals = (v, digits = 2) => `${eq([v], digits)} ${tex(near(v, digits), digits)}`;
/** Cümlede sayılardan önce: biri bile yuvarlanıyorsa "yaklaşık ", hepsi tamsa boş. */
export const roughly = (values, digits = 2) => (rounds(values, digits) ? 'yaklaşık ' : '');
/** Cümlede sonuç: tam değer "2,5", yuvarlanan değer "yaklaşık 2,67". */
export const about = (v, digits = 2) => `${roughly([v], digits)}${say(near(v, digits), digits)}`;
/** Şekil üstünde sonuç: tam değer "= 2,5", yuvarlanan değer "≈ 2,67". */
export const mark = (v, digits = 2) => `${rounds([v], digits) ? '≈' : '='} ${say(near(v, digits), digits)}`;
/** Şık metni: tam sayı düz yazılır, kesir KaTeX olur, metin olduğu gibi kalır. */
export const show = (v) => (isRat(v) && v.d !== 1 ? `$${tex(v)}$` : say(v));
/** İşaretli terim: signed(3) → "+ 3", signed(-3) → "- 3" (KaTeX için). */
export const signed = (v) => (numeric(v) < 0 ? `- ${tex(isRat(v) ? { n: -v.n, d: v.d } : -v)}` : `+ ${tex(v)}`);
/** Katsayılı terim: coef(1,'x') → x, coef(-1,'x') → -x, coef(3,'x') → 3x (KaTeX için). */
export const coef = (k, letter) => (k === 1 ? letter : k === -1 ? `-${letter}` : `${tex(k)}${letter}`);

/** Polinom: katsayı dizisi sabit terimden başlar; [5, -3, 1] → x^2 - 3x + 5 (KaTeX için). */
export function poly(c, v = 'x') {
  const terms = c.map((k, i) => [k, i]).reverse().filter(([k]) => numeric(k));
  return terms.map(([k, i], at) => { const u = i ? `${v}${i > 1 ? `^{${i}}` : ''}` : ''; const text = u ? coef(at ? (numeric(k) < 0 ? -k : k) : k, u) : tex(at ? Math.abs(k) : k); return at ? ` ${numeric(k) < 0 ? '-' : '+'} ${text}` : text; }).join('') || '0';
}
export const polyMul = (...list) => list.reduce((a, b) => { const out = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; })); return out; });
export const polyAt = (c, x) => c.reduceRight((sum, k) => sum * x + k, 0);
/** Polinomda x yerine sayı koymanın açık yazımı: plug([5, -4, 6], -2) → 24 + 8 + 5 = 37 (KaTeX için). */
export const plug = (c, x) => { const terms = c.map((k, i) => k * x ** i).reverse().filter(Boolean); return `${terms.length > 1 ? `${terms.map((v, i) => (i ? signed(v) : tex(v))).join(' ')} = ` : ''}${tex(polyAt(c, x))}`; };

/**
 * Grafikteki eğri adlarının yeri: [{ h, text, color }] → Plot metinleri. Ad kendi eğrisinin yanında durur; 320 px genişlikte bile
 * şeklin içinde, eksen yazılarından, öbür eğriden ve öbür addan en uzak kalan nokta seçilir. height Plot'a verilen yüksekliktir.
 */
export function curveNames(curves, { x: [x0, x1], y: [y0, y1], height = 320 }) {
  const [W, H] = [266, height * 0.62 - 40]; const X = (v) => ((v - x0) / (x1 - x0)) * W; const Y = (v) => ((y1 - v) / (y1 - y0)) * H;
  const lines = curves.map(({ h }) => range(0, 300).map((i) => { const v = x0 + ((x1 - x0) * i) / 300; return [X(v), Y(h(v))]; }));
  const off = (v, low, high) => Math.max(low - v, v - high); const names = [];
  return curves.map(({ h, text, color }, own) => {
    let best = { score: -Infinity };
    for (const i of range(1, 47)) for (const [dx, dy] of [[0, -13], [0, 13], [12, 0], [-12, 0]]) {
      const v = x0 + ((x1 - x0) * i) / 48; const [cx, cy] = [X(v) + dx, Y(h(v)) + dy];
      const score = Math.min(cx - 7, W - 7 - cx, cy - 8, H - 8 - cy,
        off(cx, X(0) - 24, X(0) + 3) - 6, off(cy, Y(0) - 2, Y(0) + 20) - 8,
        Math.max(off(cx, X(0), X(0) + 16), off(cy, 0, 16)) - 7, Math.max(off(cx, W - 12, W), off(cy, Y(0) - 18, Y(0))) - 7,
        ...names.map(([a, b]) => Math.max(Math.abs(a - cx) - 12, Math.abs(b - cy) - 15)),
        ...lines.map((line, k) => Math.min(...line.map(([a, b]) => Math.hypot(a - cx, b - cy))) - (k === own ? 7 : 10)));
      if (score > best.score + 1e-9) best = { score, at: [cx, cy], item: { type: 'text', x: v, y: h(v), text, color, anchor: 'middle', dx, dy: dy + 4.5 } };
    }
    names.push(best.at);
    return best.item;
  });
}

const keyOf = (v) => {
  const n = numeric(v);
  return Number.isNaN(n) ? String(v) : `#${n.toFixed(9)}`;
};

/**
 * Çoktan seçmeli soru kurar. wrong: [[değer, neden yanlış], …]; doğru cevapla ya da birbiriyle aynı olanlar düşer.
 * Sayısal şıklar ÖSYM'deki gibi küçükten büyüğe dizilir, metin şıkları karışır (keep: verilen sıra korunur).
 * figure: soruyla birlikte çizilen grafik (Plot özellikleri; ariaLabel zorunlu). data ve value bağımsız doğrulama testleri içindir.
 */
export function quiz(rng, { stem, lines, ask, right, wrong = [], count = 5, valid, step = 1, format = show, keep = false, first, solution, figure, lab, data }) {
  const seen = new Set([keyOf(right)]);
  const options = [{ value: right, note: null, ok: true }];
  const add = (value, note) => {
    if (value === undefined || value === null || options.length >= count) return;
    const n = numeric(value);
    if (typeof value === 'number' && !Number.isFinite(value)) return;
    if (valid && !Number.isNaN(n) && !valid(n)) return;
    const key = keyOf(value);
    if (seen.has(key)) return;
    seen.add(key);
    options.push({ value, note, ok: false });
  };
  for (const [value, note] of wrong) add(value, note);
  if (typeof right === 'number') for (const k of [1, -1, 2, -2, 3, -3, 4, 5, 6, 7, 8]) add(Number((right + k * step).toFixed(6)), null);
  const sortable = !keep && options.every((o) => !Number.isNaN(numeric(o.value)));
  const ordered = sortable ? options.sort((a, b) => numeric(a.value) - numeric(b.value)) : keep ? options : shuffle(rng, options);
  return {
    stem, lines, ask, first, solution, figure, lab, data, value: right,
    options: ordered.map((o) => ({ text: format(o.value), note: o.note, value: o.value })),
    answer: ordered.findIndex((o) => o.ok),
  };
}

const SETS = { 1: 'Yalnız I', 2: 'Yalnız II', 3: 'Yalnız III', 12: 'I ve II', 13: 'I ve III', 23: 'II ve III', 123: 'I, II ve III' };
/** Öncüllü soru: items [[metin, doğru mu, neden], …]. En az bir öncül doğru olmalıdır. */
export function statements(rng, { stem, items, ask = 'ifadelerinden hangileri **her zaman** doğrudur?', solution = [], figure, lab, data, first }) {
  const roman = ['I', 'II', 'III'];
  const key = items.map(([, ok], i) => (ok ? i + 1 : '')).join('');
  if (!SETS[key]) throw new Error('Öncüllü soruda en az bir doğru gerekir');
  const wrong = ask.includes('her zaman') ? 'her zaman doğru değildir' : 'yanlıştır';
  const others = shuffle(rng, Object.keys(SETS).filter((k) => k !== key)).slice(0, 4);
  const order = Object.keys(SETS).filter((k) => k === key || others.includes(k))
    .sort((a, b) => a.length - b.length || Number(a) - Number(b));
  const note = (k) => items.map(([, ok, why], i) => {
    const chosen = k.includes(String(i + 1));
    return chosen === ok ? null : `${roman[i]} ${ok ? 'doğrudur' : wrong}: ${why}`;
  }).filter(Boolean).join(' ');
  return {
    stem, ask, first, figure, lab, data, value: SETS[key], truth: items.map(([, ok]) => ok),
    lines: items.map(([text], i) => `**${roman[i]}.** ${text}`),
    solution: [...solution, ...items.map(([, ok, why], i) => `**${roman[i]}** ${ok ? 'doğru' : 'yanlış'}: ${why}`)],
    options: order.map((k) => ({ text: SETS[k], note: k === key ? null : note(k), value: SETS[k] })),
    answer: order.indexOf(key),
  };
}

// ---------- Türkçe sayı ekleri: ek(4, 'in') → 4’ün, ek(9, 'e') → 9’a, ek(6, 'er') → 6’şar ----------
const ONES = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const TENS = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
function lastWord(n) {
  const digits = String(n).replace(/\D/g, '');
  if (!Number(digits)) return 'sıfır';
  if (digits.at(-1) !== '0') return ONES[digits.at(-1)];
  const zeros = digits.match(/0+$/)[0].length;
  return zeros === 1 ? TENS[digits.at(-2)] : zeros === 2 ? 'yüz' : zeros < 6 ? 'bin' : 'milyon';
}
/** Sayıya okunuşuna uyan ek: in, i, si, e, de, den, er, erli, li, lik. */
export function ek(n, kind) {
  const word = lastWord(n);
  const vowel = word.match(/[aıoueiöü]/g).at(-1);
  const back = 'aıou'.includes(vowel); const round = 'ouöü'.includes(vowel);
  const I = back ? (round ? 'u' : 'ı') : (round ? 'ü' : 'i'); const A = back ? 'a' : 'e';
  const open = /[aıoueiöü]$/.test(word); const D = /[çşkt]$/.test(word) ? 't' : 'd'; const er = `${open ? 'ş' : ''}${A}r`;
  const tail = { in: `${open ? 'n' : ''}${I}n`, i: `${open ? 'y' : ''}${I}`, si: `${open ? 's' : ''}${I}`, e: `${open ? 'y' : ''}${A}`, de: `${D}${A}`, den: `${D}${A}n`, er, erli: `${er}l${back ? 'ı' : 'i'}`, li: `l${I}`, lik: `l${I}k` }[kind];
  if (!tail) throw new Error(`Bilinmeyen ek: ${kind}`);
  return `${say(n)}’${tail}`;
}
