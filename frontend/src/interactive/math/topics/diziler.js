import { coef, ek, int, pick, poly, polyAt, quiz, range, rat, say, shuffle, signed, tex, until } from '../make.js';
import { power } from './ustel-fonksiyon.js';

/** Daire sahnesi: noktaların açıları. Hiçbir üç kiriş aynı noktadan geçmez. */
export const SPOTS = [76, 261, -10, 190, 125, 28, 312];
const onRim = (deg) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
const side = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
const chords = (n) => range(0, n - 1).flatMap((i) => range(i + 1, n - 1).map((j) => [onRim(SPOTS[i]), onRim(SPOTS[j]), j === n - 1]));
/** Dışbükey parçanın ab doğrusunun bir yanında kalan bölümü. */
const cut = (P, a, b, s) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; const [u, v] = [s * side(a, b, p), s * side(a, b, q)]; const t = u / (u - v); return [...(u > -1e-9 ? [p] : []), ...(u * v < -1e-15 ? [[p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]] : [])]; });
const area = (P) => Math.abs(P.reduce((s, p, i) => s + p[0] * P[(i + 1) % P.length][1] - p[1] * P[(i + 1) % P.length][0], 0)) / 2;
/** İlk n noktanın bütün kirişleriyle kesilen dairenin parçaları; komşu parçaların odd değeri farklı. */
export const regions = (n) => { const rim = [...range(0, 356, 4), ...SPOTS.slice(0, n).map((d) => (d + 360) % 360)].sort((x, y) => x - y).map(onRim); return chords(n).reduce((L, [a, b]) => L.flatMap(({ P, odd }) => [{ P: cut(P, a, b, 1), odd }, { P: cut(P, a, b, -1), odd: !odd }].filter((x) => x.P.length > 2 && area(x.P) > 1e-7)), [{ P: rim, odd: false }]); };
/** Kirişler ve kesişim noktaları. */
export const web = (n) => { const L = chords(n); const X = L.flatMap(([a, b], i) => L.slice(i + 1).flatMap(([c, d]) => { const [u, v, w, z] = [side(a, b, c), side(a, b, d), side(c, d, a), side(c, d, b)]; const t = w / (w - z); return u * v < -1e-12 && w * z < -1e-12 ? [[a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]] : []; })); return { L, X }; };

/** Katlama sahnesi: ortak çarpanlar ve k. terim. */
export const RATE = [rat(1, 3), rat(1, 2), rat(2), rat(3), rat(-2)];
export const term = (a, r, k) => { const p = power(RATE[r], k - 1); return rat(a * p.n, p.d); };
/** Satır sahnesi: önceki terimlere bağlı kurallar. */
export const RULES = [
  { name: '$a_{n+2} = a_{n+1} - a_n$', first: [2, 5], next: (t) => t.at(-1) - t.at(-2) },
  { name: 'art arda üç terimin toplamı 6', first: [1, 2], next: (t) => 6 - t.at(-1) - t.at(-2) },
  { name: '$a_{n+1} = a_n + 2$', first: [1], next: (t) => t.at(-1) + 2 },
];
export const terms = (k, N) => { const t = [...RULES[k].first]; while (t.length < N) t.push(RULES[k].next(t)); return t; };
/** Terimler w'lik dört satıra dizilince hep aynı sayının geldiği sütunlar. */
export const steady = (k, w) => { const t = terms(k, 4 * w); return range(0, w - 1).filter((c) => range(1, 3).every((r) => t[c + r * w] === t[c])); };

/** Nokta sahnesi: N sıralık genel terimler ve çizim aralığı. */
export const POINTS = [
  { name: '$n^2 - 8n + 12$', f: (n) => n * n - 8 * n + 12, y: [-6, 16], N: 8 },
  { name: '$n^2 - 5n + 8$', f: (n) => n * n - 5 * n + 8, y: [0, 17.5], N: 6 },
  { name: '$1 + \\dfrac{12}{n + 1}$', f: (n) => 1 + 12 / (n + 1), y: [0, 8.4], N: 11 },
  { name: '$\\dfrac{6}{n - 4}$', f: (n) => 6 / (n - 4), y: [-9.5, 9.5], N: 8 },
];
/** Atla sahnesi: her adımda değişen ekleme ya da çarpan. */
export const LEAPS = [
  { name: '$a_{n+1} = a_n + 2n$', next: (x, n) => x + 2 * n, hop: (n) => `+${2 * n}` },
  { name: '$a_{n+1} = a_n + n$', next: (x, n) => x + n, hop: (n) => `+${n}` },
  { name: '$a_{n+1} = \\dfrac{n + 1}{n} a_n$', next: (x, n) => Math.round((x * (n + 1)) / n), hop: (n) => (n === 1 ? '×2' : `×${n + 1}/${n}`), times: true },
];
/** Top sahnesi: yükseklik katı p/q ve ilk yükseklik (beş çarpmada da tam sayı kalır). */
export const BOUNCE = [[1, 2, 64], [2, 3, 243], [3, 4, 1024]];
export const FIB = [1, 1, 2, 3, 5, 8, 13, 21, 34];
/** Spiral sahnesi: n karenin yeri; her kare sırayla sağa, yukarı, sola, aşağı eklenir. */
export const squares = (n) => { let [x0, y0, x1, y1] = [0, 0, 1, 1]; const L = [{ x: 0, y: 0, s: 1, d: 'B' }]; for (let i = 1; i < n; i += 1) { const s = FIB[i]; const d = 'RTLB'[(i - 1) % 4]; if (d === 'R') { L.push({ x: x1, y: y0, s, d }); x1 += s; } else if (d === 'T') { L.push({ x: x0, y: y1, s, d }); y1 += s; } else if (d === 'L') { x0 -= s; L.push({ x: x0, y: y0, s, d }); } else { y0 -= s; L.push({ x: x0, y: y0, s, d }); } } return { L, box: [x0, y0, x1, y1] }; };

const A = (k) => `a_${k > 9 ? `{${k}}` : k}`;
const S = (k) => `S_${k > 9 ? `{${k}}` : k}`;
const par = (v) => (v < 0 ? `(${tex(v)})` : tex(v));
const val = (r) => (r.d === 1 ? r.n : r);
const total = (L) => L.reduce((s, x) => s + x, 0);
const lin = (p, q, v = 'n') => poly([q, p], v);
const wrap = (t) => `$${t}$`;
/** Genel terim olabilen ve olamayan ifadeler, nedenleriyle. */
const GOOD = [['\\dfrac{n}{n + 2}', null], ['\\sqrt{n - 1}', '$n = 1$ için 0; tanımlı.'], ['\\dfrac{3}{2n - 7}', '$2n = 7$ olamaz; payda hiç 0 olmaz.'], ['\\dfrac{n - 4}{n}', '$n = 4$ için 0; bir terim 0 olabilir.'], ['2^{3 - n}', null], ['\\sqrt{n + 3}', null], ['\\log_2 n', '$n = 1$ için 0; tanımlı.'], ['\\dfrac{n + 1}{3n - 5}', '$3n = 5$ olamaz; payda hiç 0 olmaz.'], ['\\dfrac{1}{n^2 + 1}', null]];
const BAD = [['\\dfrac{n}{n - 4}', '$n = 4$ için payda 0.'], ['\\sqrt{n - 3}', '$n = 1$ ve $n = 2$ için kök içi negatif.'], ['\\dfrac{1}{n^2 - 9}', '$n = 3$ için payda 0.'], ['\\sqrt{5 - n}', '$n = 6$ ve sonrası için kök içi negatif.'], ['\\log_2(n - 1)', '$n = 1$ için logaritmanın içi 0.'], ['\\dfrac{2}{3n - 6}', '$n = 2$ için payda 0.'], ['\\dfrac{n + 5}{n^2 - 6n}', '$n = 6$ için payda 0.']];

/** Durak soruları: tür verilmezse karışık, verilirse yalnız o türden sorar. */
const kuralSor = (rng, kind = pick(rng, ['sira', 'negatif', 'tam', 'olamaz'])) => {
  if (kind === 'sira') { const [p, b, N] = until(rng, () => [int(rng, 2, 9), int(rng, -20, 20), int(rng, 6, 30)], ([x, y, z]) => y && x * z + y > z + 5); const V = p * N + b; return quiz(rng, { stem: `Genel terimi $a_n = ${lin(p, b)}$ olan dizide $a_k = ${V}$ olduğuna göre, $k$ kaçtır?`, right: N, valid: (x) => x > 0, wrong: [[p * V + b, `$n$ yerine ${V} yazılmış; ${V} sıra değil, değer.`], [(V + b) % p === 0 ? (V + b) / p : null, 'Sabit terimin işareti ters alınmış.'], [N + 1, null], [N - 1, null], [N + 2, null]], first: `$${lin(p, b)} = ${V}$ çöz.`, solution: [`$${coef(p, 'k')} = ${V - b}$.`, `$k = ${N}$.`], data: { kind, src: lin(p, b), V } }); }
  if (kind === 'negatif') { const [u, v] = until(rng, () => [int(rng, -3, 3), int(rng, 5, 12)], ([x, y]) => x + y !== 0 && y - x >= 4); const N = range(1, v - 1).filter((n) => n > u); const src = poly([u * v, -u - v, 1], 'n'); return quiz(rng, { stem: `Genel terimi $a_n = ${src}$ olan dizinin kaç terimi **negatiftir**?`, right: N.length, valid: (x) => x > 0, wrong: [[u < 1 ? v - u - 1 : null, 'Sıra numarası pozitif tam sayıdır; 0 ve negatifler sayılmaz.'], [u > 0 ? N.length + 2 : N.length + 1, 'Değeri 0 olan terim negatif değildir.'], [N.length - 1, null], [N.length + 3, null], [N.length + 4, null]], first: 'Çarpanlara ayır: iki kökün arası negatif.', solution: [`$${u ? `(${lin(1, -u)})` : 'n'}(${lin(1, -v)}) < 0$: $${u} < n < ${v}$.`, `$n$ pozitif tam sayı: ${N[0]}, …, ${N.at(-1)}; ${N.length} terim.`], data: { kind, src } }); }
  if (kind === 'tam') { const [c, m, K] = [int(rng, 1, 4), int(rng, 0, 3), pick(rng, [12, 16, 18, 20, 24, 30, 36])]; const D = range(1, K).filter((x) => K % x === 0); const X = D.filter((x) => x > m); const den = lin(1, m); const src = `\\dfrac{${lin(c, K + c * m)}}{${den}}`; return quiz(rng, { stem: `Genel terimi $a_n = ${src}$ olan dizinin kaç terimi **tam sayıdır**?`, right: X.length, valid: (x) => x > 0, wrong: [[m ? D.length : null, `$${den}$ en az ${m + 1} olur; ${D.filter((x) => x <= m).join(', ').replace(/, (\d)$/, ' ve $1')} $n$’yi pozitif yapmaz.`], [2 * D.length, 'Negatif bölenler de sayılmış; $n$ pozitif.'], [X.length - 1, null], [X.length + 2, null], [X.length + 3, null]], first: 'Payı paydaya böl: tam kısım ve kalan kesir.', solution: [`$a_n = ${c} + \\dfrac{${K}}{${den}}$.`, `$${den}$, ${ek(K, 'in')} böleni${m ? ` ve en az ${m + 1}` : ''}: ${X.join(', ')}. ${X.length} terim.`], data: { kind, src } }); }
  const [t, why] = pick(rng, BAD); return quiz(rng, { stem: 'Aşağıdakilerden hangisi bir dizinin genel terimi **olamaz**?', right: wrap(t), wrong: shuffle(rng, GOOD).slice(0, 4).map(([g, note]) => [wrap(g), note]), first: '$n = 1, 2, 3, \\dots$ sayılarının hepsinde tanımlı mı?', solution: [why, 'Dizide her sıra numarasının bir değeri olmalı.'], data: { kind } });
};
const adimSor = (rng, kind = pick(rng, ['ucuncu', 'ucuncu', 'yerlestir', 'kacinci'])) => {
  if (kind === 'yerlestir') { const [a, d, m] = until(rng, () => [int(rng, -6, 14), int(rng, -7, 9), int(rng, 3, 9)], ([, y]) => Math.abs(y) > 1); const b = a + (m + 1) * d; return quiz(rng, { stem: `${say(a)} ile ${say(b)} arasına, hepsi birlikte aritmetik dizi oluşturacak şekilde ${m} sayı yerleştiriliyor. Dizinin ortak farkı kaçtır?`, right: d, wrong: [[val(rat(b - a, m)), `Arada ${m} sayı varsa ${m + 1} adım var.`], [val(rat(b - a, m + 2)), 'Terim sayısına bölünmüş; adım sayısına bölünecek.'], [-d, 'İşaret ters: sondan başa hesaplanmış.'], [d + 1, null], [d - 1, null]], first: `${m} sayı yerleşince kaç adım olur?`, solution: [`${m + 1} adımda ${say(a)} sayısından ${say(b)} sayısına varılıyor.`, `$d = \\dfrac{${b} - ${par(a)}}{${m + 1}} = ${d}$.`], data: { kind, a, b, m } }); }
  if (kind === 'kacinci') { const [a, d, N] = [int(rng, 3, 20), pick(rng, [2, 3, 4, 5, 6, 7, 8, -2, -3, -4]), int(rng, 10, 40)]; const V = a + (N - 1) * d; return quiz(rng, { stem: `İlk terimi ${a}, ortak farkı ${say(d)} olan aritmetik dizide $a_k = ${V}$ olduğuna göre, $k$ kaçtır?`, right: N, valid: (x) => x > 0, wrong: [[N - 1, `${N - 1}, atılan adım sayısı; sıra numarası bir fazlası.`], [N + 1, null], [N + 2, null], [N - 2, null], [N + 3, null]], first: 'Önce kaç adım atıldığını bul.', solution: [`$\\dfrac{${V} - ${a}}{${tex(d)}} = ${N - 1}$ adım.`, `$k = 1 + ${N - 1} = ${N}$.`], data: { kind, a, d, V } }); }
  const [a, d, p, q, s] = until(rng, () => [int(rng, -9, 15), int(rng, -6, 8), int(rng, 2, 8), int(rng, 5, 16), int(rng, 1, 30)], ([, y, i, j, k]) => y && j - i >= 2 && (k > j + 1 || k < i - 1)); const at = (k) => a + (k - 1) * d; const g = s - q;
  return quiz(rng, { stem: `Bir aritmetik dizide $${A(p)} = ${at(p)}$ ve $${A(q)} = ${at(q)}$ olduğuna göre, $${A(s)}$ kaçtır?`, right: at(s), wrong: [[at(s + p - 1), `${p}. terim, ilk terim gibi kullanılmış.`], [at(s + 1), 'Bir adım fazla ya da eksik sayılmış.'], [at(s - 1), 'Bir adım fazla ya da eksik sayılmış.'], [at(q) - g * d, 'Yön ters: geri gidilecek yerde ileri gidilmiş ya da tersi.'], [at(s) + 2 * d, null]], first: `${p}. terimden ${q}. terime ${q - p} adım var.`, solution: [`${q - p} adımdaki değişim $${at(q)} - ${par(at(p))} = ${at(q) - at(p)}$: $d = ${d}$.`, `$${A(s)} = ${A(q)} ${g > 0 ? '+' : '-'} ${Math.abs(g)}d = ${at(s)}$.`], data: { kind, p, q, s, vp: at(p), vq: at(q) } });
};
const ortaSor = (rng, kind = pick(rng, ['orta', 'cift', 'toplam'])) => {
  if (kind === 'toplam') { const [a, d, n] = [int(rng, 1, 9), pick(rng, [2, 3, 4, 5, 6, -1, -2]), int(rng, 8, 20)]; const last = a + (n - 1) * d; const right = (n * (a + last)) / 2; return quiz(rng, { stem: `İlk terimi ${a}, ortak farkı ${say(d)} olan aritmetik dizinin ilk ${n} teriminin toplamı kaçtır?`, right, wrong: [[(n * n * d) % 2 ? null : (n * (2 * a + n * d)) / 2, 'Son terim $a_1 + nd$ alınmış; doğrusu $a_1 + (n - 1)d$.'], [n * (a + last), 'Dikdörtgenin tamamı bulunmuş; yarısı alınmalı.'], [last, 'Bu, son terim; toplam değil.'], [right + d, null], [right - n, null]], first: `Önce ${n}. terimi bul.`, solution: [`$${A(n)} = ${a} + ${n - 1} \\cdot ${par(d)} = ${last}$.`, `$${S(n)} = \\dfrac{${n} \\cdot (${a} ${signed(last)})}{2} = ${right}$.`], data: { kind, a, d, n } }); }
  if (kind === 'cift') { const [n, p, T] = until(rng, () => [int(rng, 9, 30), int(rng, 2, 9), int(rng, 7, 40)], ([x, y, z]) => x + 1 - y > y && (x * z) % 2 === 0); const q = n + 1 - p; const right = (n * T) / 2; return quiz(rng, { stem: `Bir aritmetik dizide $${A(p)} + ${A(q)} = ${T}$ olduğuna göre, ilk ${n} terimin toplamı kaçtır?`, right, valid: (x) => x > 0, wrong: [[n * T, 'Dikdörtgenin tamamı bulunmuş; yarısı alınmalı.'], [((n - 1) * T) / 2, `${n} terim var; ${n - 1} alınmış.`], [((n + 1) * T) / 2, `${n} terim var; ${n + 1} alınmış.`], [right + T, null], [right - T, null]], first: `$${p} + ${q} = 1 + ${n}$.`, solution: [`$a_1 + ${A(n)} = ${A(p)} + ${A(q)} = ${T}$.`, `$${S(n)} = \\dfrac{${n} \\cdot ${T}}{2} = ${right}$.`], data: { kind, p, q, n, T } }); }
  const [m, g, v] = until(rng, () => [int(rng, 5, 16), int(rng, 2, 8), int(rng, 5, 40)], ([x, y]) => y < x); const T = 2 * v; return quiz(rng, { stem: `Bir aritmetik dizide $${A(m - g)} + ${A(m + g)} = ${T}$ olduğuna göre, $${A(m)}$ kaçtır?`, right: v, valid: (x) => x > 0, wrong: [[T, 'İki terimin toplamı, ortadakinin **2 katı**.'], [v % 2 === 0 ? v / 2 : null, 'İki kez yarıya bölünmüş.'], [v + 1, null], [v - 1, null], [v + 2, null]], first: `$${m}$, $${m - g}$ ile $${m + g}$ sayılarının tam ortası.`, solution: [`$${A(m - g)} + ${A(m + g)} = 2${A(m)}$.`, `$${A(m)} = ${v}$.`], data: { kind, p: m - g, q: m + g, m, T } });
};
const katSor = (rng, kind = pick(rng, ['ucuncu', 'ucuncu', 'orta', 'yerlestir'])) => {
  if (kind === 'orta') { const [g, r] = until(rng, () => [int(rng, 1, 16), pick(rng, [rat(2), rat(3), rat(4), rat(3, 2), rat(5, 2), rat(1, 2)])], ([x, y]) => (x * y.n * y.n) % (y.d * y.d) === 0 && !(x === 1 && y.n === 2)); const y = (g * r.n) / r.d; const z = (y * r.n) / r.d; const [u, v] = [y - g, z - g]; return quiz(rng, { stem: `$x$, $x ${signed(u)}$, $x ${signed(v)}$ sayıları, bu sırayla bir geometrik dizinin ardışık üç terimidir. Buna göre, $x$ kaçtır?`, right: g, wrong: [[y, 'Bu, ortadaki terim.'], [z, 'Bu, üçüncü terim.'], [-g, 'İşaret hatası.'], [g + 1, null], [g + 2, null]], first: 'Ortadakinin karesi, komşularının çarpımı.', solution: [`$(x ${signed(u)})^2 = x(x ${signed(v)})$.`, `$x^2$ sadeleşir: $${coef(2 * u, 'x')} + ${u * u} = ${coef(v, 'x')}$, $x = ${g}$.`], data: { kind, u, v } }); }
  if (kind === 'yerlestir') { const [a, r, m] = until(rng, () => [int(rng, 1, 7), int(rng, 2, 5), int(rng, 2, 5)], ([x, y, z]) => x * y ** (z + 1) < 3500); const b = a * r ** (m + 1); return quiz(rng, { stem: `${a} ile ${b} arasına, hepsi birlikte pozitif terimli bir geometrik dizi oluşturacak şekilde ${m} sayı yerleştiriliyor. Dizinin ortak çarpanı kaçtır?`, right: r, valid: (x) => x > 0, wrong: [[m + 1, 'Bu, çarpış sayısı; ortak çarpan değil.'], [b / a, `Oranın tamamı; ${m + 1} çarpışa dağıtılmalı.`], [r * r, null], [r + 1, null], [r + 2, null]], first: `${m} sayı yerleşince ${m + 1} çarpış olur.`, solution: [`$r^{${m + 1}} = \\dfrac{${b}}{${a}} = ${b / a}$.`, `$r = ${r}$.`], data: { kind, a, b, m } }); }
  const [r, c, p, i, j] = until(rng, () => [pick(rng, [2, 2, 3, 0.5]), int(rng, 1, 7), int(rng, 2, 5), int(rng, 2, 4), int(rng, 1, 3)], ([x, y, , z, w]) => y * Math.max(x, 1 / x) ** (z + w) < 2500); const start = r < 1 ? c * 2 ** (i + j) : c; const at = (k) => start * r ** (k - p); const [q, s] = [p + i, p + i + j]; const step = (at(q) - at(p)) / i; const R = r < 1 ? rat(1, 2) : rat(r);
  return quiz(rng, { stem: `Bütün terimleri pozitif olan bir geometrik dizide $${A(p)} = ${at(p)}$ ve $${A(q)} = ${at(q)}$ olduğuna göre, $${A(s)}$ kaçtır?`, right: at(s), valid: (x) => x > 0, wrong: [[Number.isInteger(step) ? at(q) + j * step : null, 'Fark sabit sanılmış; sabit olan oran.'], [at(s + 1), 'Bir çarpış fazla yapılmış.'], [at(s - 1), 'Bir çarpış eksik yapılmış.'], [at(s + 2), null], [at(s) + at(p), null]].map(([x, note]) => [x === null || Number.isInteger(x) ? x : rat(Math.round(x * 16), 16), note]), first: 'İki terimi böl.', solution: [`$\\dfrac{${A(q)}}{${A(p)}} = r^${i} = ${tex(power(R, i))}$, $r = ${tex(R)}$.`, `$${A(s)} = ${A(q)} \\cdot r${j > 1 ? `^${j}` : ''} = ${at(s)}$.`], data: { kind, p, q, s, vp: at(p), vq: at(q) } });
};
const geoSor = (rng, kind = pick(rng, ['toplam', 'toplam', 'oran', 'kac'])) => {
  if (kind === 'oran') { const [r, n] = until(rng, () => [int(rng, 2, 6), int(rng, 2, 6)], ([x, y]) => x ** y <= 700); const K = r ** n + 1; return quiz(rng, { stem: `Bütün terimleri pozitif olan bir geometrik dizide ilk $n$ terimin toplamı $S_n$ ile gösterilsin. $\\dfrac{${S(2 * n)}}{${S(n)}} = ${K}$ olduğuna göre, dizinin ortak çarpanı kaçtır?`, right: r, valid: (x) => x > 0, wrong: [[K - 1, `$r^{${n}} = ${K - 1}$ bulunmuş; ortak çarpan $r$.`], [n, null], [r + 1, null], [r + 2, null], [2 * r, null]], first: `$\\dfrac{r^{${2 * n}} - 1}{r^{${n}} - 1}$ yaz; pay, iki kare farkı.`, solution: [`$\\dfrac{(r^{${n}} - 1)(r^{${n}} + 1)}{r^{${n}} - 1} = r^{${n}} + 1 = ${K}$.`, `$r^{${n}} = ${K - 1}$, $r = ${r}$.`], data: { kind, n, K } }); }
  const [a, r, n] = until(rng, () => [int(rng, 1, 6), int(rng, 2, 4), int(rng, 4, 9)], ([x, y, z]) => (x * (y ** z - 1)) / (y - 1) < 2100); const sum = (a * (r ** n - 1)) / (r - 1);
  if (kind === 'kac') return quiz(rng, { stem: `İlk terimi ${a}, ortak çarpanı ${r} olan geometrik dizinin ilk $n$ teriminin toplamı ${sum} olduğuna göre, $n$ kaçtır?`, right: n, valid: (x) => x > 0, wrong: [[n - 1, null], [n + 1, `$${r}^{${n + 1}} = ${r ** (n + 1)}$ olurdu.`], [n + 2, null], [n - 2, null], [n + 3, null]], first: 'Toplam formülünde $r^n$’yi yalnız bırak.', solution: [`$${a} \\cdot \\dfrac{${r}^n - 1}{${r - 1}} = ${sum}$, $${r}^n = ${r ** n}$.`, `$n = ${n}$.`], data: { kind, a, r, sum } });
  return quiz(rng, { stem: `İlk terimi ${a}, ortak çarpanı ${r} olan geometrik dizinin ilk ${n} teriminin toplamı kaçtır?`, right: sum, valid: (x) => x > 0, wrong: [[r > 2 ? a * (r ** n - 1) : null, `$r - 1 = ${r - 1}$ sayısına bölünmemiş.`], [(a * (r ** (n - 1) - 1)) / (r - 1), `Üs ${n} olmalı; ${n - 1} alınmış.`], [a * r ** (n - 1), 'Bu, son terim; toplam değil.'], [sum + a, null], [a * r ** n, null]], first: 'Katını al, çıkar: uçlar kalır.', solution: [`$${r}S - S = ${a > 1 ? `${a} \\cdot ` : ''}${r}^{${n}} - ${a} = ${a * r ** n - a}$.`, `$S = ${r > 2 ? `\\dfrac{${a * r ** n - a}}{${r - 1}} = ` : ''}${sum}$.`], data: { kind, a, r, n } });
};
const oncekiSor = (rng, kind = pick(rng, ['fark', 'uclu', 'uclu', 'parcali', 'parcali'])) => {
  if (kind === 'fark') { const [x, y] = until(rng, () => [int(rng, -6, 9), int(rng, -6, 9)], ([p, q]) => p && q && p !== q && p !== -q && q !== 2 * p && p !== 2 * q); const N = int(rng, 20, 120); const C = [x, y, y - x, -x, -y, x - y]; const at = (n) => C[(n + 599) % 6]; return quiz(rng, { stem: `$a_1 = ${x}$, $a_2 = ${y}$ ve her pozitif tam sayı $n$ için $a_{n+2} = a_{n+1} - a_n$ olduğuna göre, $${A(N)}$ kaçtır?`, right: at(N), wrong: [[at(N + 1), 'Kalan bir fazla okunmuş.'], [at(N - 1), 'Kalan bir eksik okunmuş.'], [-at(N), 'Periyot 3 alınmış; üç adımda işaret değişir.'], [at(N + 2), null], [at(N + 4), null]], first: 'İlk 8 terimi yaz.', solution: [`${C.map((v) => say(v)).join(', ')}, sonra yine ${say(x)}, ${say(y)}: periyot 6.`, `$${N} = ${Math.floor(N / 6)} \\cdot 6 + ${N % 6}$: ${N % 6 || 6}. terim, ${say(at(N))}.`], data: { kind, x, y, N } }); }
  if (kind === 'uclu') { const [x, y, z] = until(rng, () => [int(rng, -5, 12), int(rng, -5, 12), int(rng, -5, 12)], ([p, q, r]) => p !== q && q !== r && p !== r && p * q * r !== 0 && p + q + r > 0); const C = [x, y, z]; const T = x + y + z; const [p, q, N] = until(rng, () => [int(rng, 1, 6), int(rng, 5, 14), int(rng, 20, 100)], ([i, j, k]) => i < j && i % 3 !== j % 3 && (k % 3) !== (i % 3)); const at = (n) => C[(n - 1) % 3]; const ask = rng() < 0.5; const [g, r] = [Math.floor(N / 3), N % 3]; const sum = total(range(1, N).map(at));
    if (ask && r) return quiz(rng, { stem: `Herhangi ardışık üç teriminin toplamı ${T} olan bir $(a_n)$ dizisinde $${A(p)} = ${at(p)}$ ve $${A(q)} = ${at(q)}$ olduğuna göre, ilk ${N} terimin toplamı kaçtır?`, right: sum, wrong: [[g * T, `${g} üçlünün dışında ${r} terim daha var.`], [(g + 1) * T, `${g + 1}. üçlü tamamlanmıyor.`], [sum + at(1), null], [sum - at(2), null], [sum + at(3), null]], first: 'Dizi 3 terimde bir tekrar eder.', solution: [`Terimler: $a_1 = ${x}$, $a_2 = ${y}$, $a_3 = ${z}$, sonra baştan.`, `$${N} = ${g} \\cdot 3 + ${r}$: $${g} \\cdot ${T} ${signed(x)}${r === 2 ? ` ${signed(y)}` : ''} = ${sum}$.`], data: { kind, T, p, q, vp: at(p), vq: at(q), N, ask: 'toplam' } });
    return quiz(rng, { stem: `Herhangi ardışık üç teriminin toplamı ${T} olan bir $(a_n)$ dizisinde $${A(p)} = ${at(p)}$ ve $${A(q)} = ${at(q)}$ olduğuna göre, $${A(N)}$ kaçtır?`, right: at(N), wrong: [...C.filter((v) => v !== at(N)).map((v) => [v, 'Kalanı farklı olan terim alınmış.']), [T, 'Bu, üç terimin toplamı.'], [at(N) + 2, null], [at(N) - 1, null]], first: 'Dizi 3 terimde bir tekrar eder.', solution: [`$${p}$, $${q}$ ve $${N}$ sayılarını 3’e böl: kalanlar ${p % 3}, ${q % 3}, ${N % 3}.`, N % 3 === q % 3 ? `$${A(N)}$ ile $${A(q)}$ aynı: ${say(at(N))}.` : `$${A(N)} = ${T} - ${par(at(p))} - ${par(at(q))} = ${at(N)}$.`], data: { kind, T, p, q, vp: at(p), vq: at(q), N, ask: 'terim' } }); }
  const [a, c, e, N, back] = until(rng, () => [int(rng, 1, 9), pick(rng, [2, 2, 3]), pick(rng, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), int(rng, 5, 7), rng() < 0.4], ([x, y, z]) => x * y + z !== x); const go = (from, odd) => range(1, N - 1).reduce((v, n) => ((n % 2 === 1) === odd ? c * v : v + e), from); const end = go(a, true); const lines = [`$n$ tek ise $a_{n+1} = ${c}a_n$`, `$n$ çift ise $a_{n+1} = a_n ${signed(e)}$`];
  return quiz(rng, { stem: '$(a_n)$ dizisi her pozitif tam sayı $n$ için', lines, ask: `koşullarını sağlıyor. $${back ? A(N) : 'a_1'} = ${back ? end : a}$ olduğuna göre, $${back ? 'a_1' : A(N)}$ kaçtır?`, right: back ? a : end, wrong: back ? [[a + 1, null], [a + 2, null], [a - 1, null], [2 * a, null], [a + 3, null]] : [[go(a, false), 'Tek ile çift yer değiştirmiş.'], [N % 2 === 0 ? end + e : c * end, 'Bir adım fazla atılmış.'], [N % 2 === 0 ? end / c : null, 'Bir adım eksik atılmış.'], [end + c, null], [end - e, null]], first: back ? 'Sondan başa git: çarpma bölme olur, toplama çıkarma.' : `$a_1$’den $${A(N)}$ terimine ${N - 1} adım; her adımda $n$ tek mi çift mi, bak.`, solution: [`Terimler: ${range(1, N).map((k) => say(range(1, k - 1).reduce((v, n) => (n % 2 ? c * v : v + e), a))).join(', ')}.`, `$${back ? 'a_1' : A(N)} = ${back ? a : end}$.`], data: { kind, c, e, N, back, v: back ? end : a } });
};

const ikiKosul = (rng, geo = false) => {
  if (geo) { const [a, r, k, u] = until(rng, () => [int(rng, 1, 6), pick(rng, [2, 2, 3, 4]), int(rng, 1, 3), int(rng, 1, 6)], ([x, y, z, w]) => x * (1 + y) * y ** z < 900 && x * y ** (w - 1) < 1200); const [P, Q] = [a * (1 + r), a * (1 + r) * r ** k]; const right = a * r ** (u - 1); return quiz(rng, { stem: `Bütün terimleri pozitif olan bir geometrik dizide $a_1 + a_2 = ${P}$ ve $${A(1 + k)} + ${A(2 + k)} = ${Q}$ olduğuna göre, $${A(u)}$ kaçtır?`, right, valid: (x) => x > 0, wrong: [[right * r, 'Bir çarpış fazla yapılmış.'], [u > 1 ? right / r : null, 'Bir çarpış eksik yapılmış.'], [r, 'Bu, ortak çarpan.'], [right + a, null], [right + r, null]], first: `İkinci eşitlik birincinin $r${k > 1 ? `^${k}` : ''}$ katı: taraf tarafa böl.`, solution: [`$r${k > 1 ? `^${k}` : ''} = \\dfrac{${Q}}{${P}} = ${r ** k}$, $r = ${r}$.`, `$a_1(1 + ${r}) = ${P}$, $a_1 = ${a}$.`, `$${A(u)} = ${right}$.`], data: { geo: true, k, P, Q, u } }); }
  const [a, d, p, q, t, s, u] = until(rng, () => [int(rng, -8, 12), int(rng, -5, 7), int(rng, 1, 6), int(rng, 5, 14), int(rng, 2, 8), int(rng, 4, 14), int(rng, 1, 25)], ([, y, i, j, k, l, m]) => y && j > i && l - k >= 2 && ![i, j, k, l].includes(m)); const at = (k) => a + (k - 1) * d; const T = at(p) + at(q);
  return quiz(rng, { stem: `Bir aritmetik dizide $${A(p)} + ${A(q)} = ${T}$ ve $${A(s)} - ${A(t)} = ${at(s) - at(t)}$ olduğuna göre, $${A(u)}$ kaçtır?`, right: at(u), wrong: [[at(u + 1), 'Bir adım fazla ya da eksik sayılmış.'], [at(u - 1), 'Bir adım fazla ya da eksik sayılmış.'], [at(u) + 2 * d, null], [at(u) - 2 * d, null], [at(u) + 3 * d, null]], first: `$${A(s)} - ${A(t)} = ${s - t}d$.`, solution: [`$${s - t}d = ${at(s) - at(t)}$, $d = ${d}$.`, `$${A(p)} + ${A(q)} = 2a_1 + ${p + q - 2}d = ${T}$: $a_1 = ${a}$.`, `$${A(u)} = ${a}${u > 1 ? ` + ${u - 1} \\cdot ${par(d)} = ${at(u)}` : ''}$.`], data: { p, q, T, s, t, D: at(s) - at(t), u } });
};
const altAlta = (rng, times = false) => {
  if (times) { const [m, a, N] = [pick(rng, [1, 2]), int(rng, 2, 8), int(rng, 8, 30)]; const f = (k) => (m === 1 ? a * k : (a * k * (k + 1)) / 2); return quiz(rng, { stem: `$a_1 = ${a}$ ve her pozitif tam sayı $n$ için $a_{n+1} = \\dfrac{n + ${m}}{n} \\cdot a_n$ olduğuna göre, $${A(N)}$ kaçtır?`, right: f(N), valid: (x) => x > 0, wrong: [[f(N + 1), 'Bir çarpan fazla alınmış.'], [f(N - 1), 'Bir çarpan eksik alınmış.'], [N > a ? N : null, m === 1 ? '$a_1$ ile çarpılmamış.' : null], [f(N) + a, null], [f(N) + N, null]], first: 'Çarpanları yan yana yaz; paylar sonraki paydalarla sadeleşir.', solution: [`$${A(N)} = ${a} \\cdot \\dfrac{${1 + m}}{1} \\cdot \\dfrac{${2 + m}}{2} \\cdots \\dfrac{${N - 1 + m}}{${N - 1}}$.`, m === 1 ? `Kalan: $${a} \\cdot ${N} = ${f(N)}$.` : `Kalan: $${a} \\cdot \\dfrac{${N} \\cdot ${N + 1}}{2} = ${f(N)}$.`], data: { m, a, N } }); }
  const [a, p, b, N] = until(rng, () => [int(rng, -5, 12), int(rng, 1, 4), int(rng, -5, 6), int(rng, 8, 25)], ([x]) => x); const f = (k) => a + (p * k * (k - 1)) / 2 + b * (k - 1); const src = lin(p, b);
  return quiz(rng, { stem: `$a_1 = ${a}$ ve her pozitif tam sayı $n$ için $a_{n+1} - a_n = ${src}$ olduğuna göre, $${A(N)}$ kaçtır?`, right: f(N), wrong: [[f(N + 1), `Bir fark fazla eklenmiş; ${N - 1} fark var.`], [f(N) - a, '$a_1$ eklenmemiş.'], [f(N - 1), 'Bir fark eksik eklenmiş.'], [f(N) + p, null], [f(N) - p, null]], first: `$n = 1$’den $n = ${N - 1}$ değerine kadar yaz, alt alta topla.`, solution: [`$${A(N)} - a_1$, $n = 1, \\dots, ${N - 1}$ için $${src}$ değerlerinin toplamı.`, `$${p === 1 ? '' : `${p} \\cdot `}\\dfrac{${N - 1} \\cdot ${N}}{2}${b ? ` ${b < 0 ? '-' : '+'} ${N - 1}${Math.abs(b) > 1 ? ` \\cdot ${Math.abs(b)}` : ''}` : ''} = ${f(N) - a}$.`, `$${A(N)} = ${a} ${signed(f(N) - a)} = ${f(N)}$.`], data: { a, src, N } });
};
/** Eşit artış hikâyeleri: açılış cümlesi, toplam, kaçıncı ve kaç adım soruları. unit: sayıların ortak katı. */
const STORY = [
  { unit: 1, open: (a, d) => `Bir tiyatro salonunun ilk sırasında ${a}, sonraki her sırasında bir öncekinden ${d} fazla koltuk vardır.`, sum: (n) => `Salonda ${n} sıra olduğuna göre, toplam kaç koltuk vardır?`, which: (V) => `Buna göre, kaçıncı sırada ${V} koltuk vardır?`, many: (N) => `Salonda toplam ${N} koltuk olduğuna göre, kaç sıra vardır?` },
  { unit: 1, open: (a, d) => `Ece bir kitabın ilk gün ${a}, sonraki her gün bir öncekinden ${d} fazla sayfasını okuyor.`, sum: (n) => `Kitap ${n} günde bittiğine göre, kaç sayfadır?`, which: (V) => `Buna göre, kaçıncı gün ${V} sayfa okur?`, many: (N) => `Kitap ${N} sayfa olduğuna göre, kaç günde biter?` },
  { unit: 100, open: (a, d) => `Bir borç için ilk ay ${a} TL, sonraki her ay bir öncekinden ${d} TL fazla ödeniyor.`, sum: (n) => `Borç ${n} ayda bittiğine göre, toplam kaç TL ödenmiştir?`, which: (V) => `Buna göre, kaçıncı ay ${V} TL ödenir?`, many: (N) => `Toplam ${N} TL ödendiğine göre, borç kaç ayda bitmiştir?` },
];
/** Tek türden soran kısa kalıp. */
const kalip = (id, title, see, move, trap, make) => ({ id, title, exam: 'AYT', see, move, trap, make });

export default {
  id: 'diziler',
  scenes: {
    daire: { title: 'Noktaları birleştir, parçaları say', initial: { n: 3 } },
    merdiven: { title: 'Her adımda eşit ekle', initial: { a: 2, d: 3, p: 1, q: 4 } },
    cift: { title: 'Merdiven ve ters kopyası', initial: { a: 1, d: 2, n: 6, k: 1, ust: 0 }, smooth: ['ust'] },
    katla: { title: 'Her adımda aynı sayıyla çarp', initial: { a: 3, r: 2, p: 1, q: 4 } },
    kaydir: { title: 'Toplam ve onun katı', initial: { r: 2, n: 4, kay: 0, sil: false }, smooth: ['kay'] },
    satir: { title: 'Terimleri satırlara diz', initial: { k: 0, w: 4 } },
    nokta: { title: 'Her sırada bir nokta', initial: { k: 0, n: 3 } },
    atla: { title: 'Her adımda başka ekleme', initial: { k: 0, a: 3, n: 5 } },
    parca: { title: 'Uçlar kalır, ortası silinir', initial: { m: 0, n: 3 } },
    ikili: { title: 'İkişer ikişer topla', initial: { n: 6 } },
    dilim: { title: 'İki toplamın arası', initial: { p: 6, q: 9 } },
    yarim: { title: 'İki orta yan yana', initial: { x: 2, z: 8 } },
    top: { title: 'Zıplayan top', initial: { r: 1, n: 2 } },
    kare: { title: 'Kare ve üçgen sayılar', initial: { m: 0, n: 5 } },
    spiral: { title: 'Fibonacci kareleri', initial: { n: 5 } },
    kibrit: { title: 'Kibrit çöpleri', initial: { k: 6, n: 3 } },
  },
  stops: [
    {
      id: 'kural', short: 'Sıra ve değer', title: 'Dizi bir kuraldır; ilk terimler yetmez',
      scene: 'daire', setup: { n: 3 },
      wonder: {
        say: 'Çembere nokta koy, hepsini kirişlerle birleştir (üç kiriş aynı noktada kesişmesin). 1, 2, 3, 4, 5 nokta için parça sayısı: 1, 2, 4, 8, 16.',
        ask: '6 noktayla daire kaç parçaya ayrılır?',
        options: ['30', '31', '32'], answer: 1,
        why: 'Sayınca **31** çıkar. İlk beş terime uyan “her seferinde 2 katı” tahmini altıncıda bozulur.',
      },
      mission: {
        say: 'Nokta ekle. Yeşil, sayılan parçalar; turuncu, “her seferinde 2 katı” tahmini ($2^{n-1}$).',
        goals: [{ text: 'Sayım da tahmin de **16** olsun.', done: (s) => s.n === 5 }, { text: 'Tahminin **ilk bozulduğu** yere git.', done: (s) => s.n === 6 }],
        hints: ['Beş nokta koy.', 'Bir nokta daha ekle.'],
        sample: { n: 6 },
      },
      story: [
        { say: '$n$ sıra numarası, $a_n$ o sıradaki değer. $a_3 = 4$: üç noktayla 4 parça.', set: { n: 3 } },
        { say: '$a_4 = 8$, $a_5 = 16$. Göz hemen “2 katı” diyor.', set: { n: 5 } },
        { say: '$a_6 = 31$. Tahmin bozuldu. Birkaç terime uyan örüntü, kural demek değildir.', set: { n: 6 } },
        { say: 'Gerekçe sayımda: bütün daire 1 parça, her kiriş 1 parça, her kesişim 1 parça daha ekler. $1 + 15 + 15 = 31$.', set: {} },
        { say: 'Dizi, her pozitif tam sayı $n$ için tek bir $a_n$ veren **kuraldır**. Genel terim verildiyse $n$ yerine sıra numarasını yaz.', set: { n: 4 } },
      ],
      rule: '**Dizi**: $n = 1, 2, 3, \\dots$ için tek bir $a_n$ veren kural.\n\n- $a_7$ soruluyorsa $n = 7$ yaz.\n- “Kaçıncı terim 50?” soruluyorsa $a_n = 50$ çöz; $n$ pozitif tam sayı olmalı.\n- İlk birkaç terim, kuralı tek başına belirlemez.',
      hook: { icon: '🎟️', cue: '$a_5 = 12$ ne söylüyor?', line: 'Alttaki sıra numarası, sağdaki o sıranın değeri.', means: '5 numaralı sırada 12 var. “Hangi terim 5?” başka soru: orada $a_n = 5$ olan $n$ aranır.' },
      check: (rng) => kuralSor(rng),
    },
    {
      id: 'adim', short: 'Kaç adım?', title: 'n. terime n − 1 adım var',
      scene: 'merdiven', setup: { a: 2, d: 3, p: 1, q: 4 },
      wonder: {
        say: 'İlk basamak yerden 20 cm yüksekte. Her basamak bir öncekinden 15 cm yüksek.',
        ask: '100. basamak yerden kaç cm yüksekte?',
        options: ['1500', '1505', '1520'], answer: 1,
        why: 'İlk basamak zaten 20 cm’de. Oradan 100. basamağa **99** adım var: $20 + 99 \\cdot 15 = 1505$.',
      },
      mission: {
        say: 'Mavi, $a_p$ kadar. Üstündeki her parça bir $d$. $p$, $q$ ve $d$’yi değiştir.',
        goals: [{ text: '$p$’den $q$’ya **6 adım** olsun.', done: (s) => s.q - s.p === 6 }, { text: '$a_1 = 5$ ve $a_7 = -7$ olan diziyi kur.', done: (s) => s.a === 5 && s.d === -2 }],
        hints: ['Numaraların farkı 6 olacak.', '6 adımda 12 iniyor. Bir adımda?'],
        sample: { a: 5, d: -2, p: 1, q: 7 },
      },
      story: [
        { say: '1. terimden 4. terime **üç** adım var: $a_4 = a_1 + 3d$.', set: { a: 2, d: 3, p: 1, q: 4 } },
        { say: 'Adım sayısı, sıra numarasının bir eksiği: $a_8 = a_1 + 7d$. Genel olarak $a_n = a_1 + (n - 1)d$.', set: { q: 8 } },
        { say: '1’den başlamak şart değil. 3’ten 8’e 5 adım: $a_8 = a_3 + 5d$.', set: { p: 3 } },
        { say: 'Tersinden: iki terim biliyorsan $d = \\dfrac{a_8 - a_3}{8 - 3} = \\dfrac{23 - 8}{5} = 3$.', set: {} },
        { say: '$d$ negatifse dizi azalır, kural aynı: $a_7 = 5 + 6 \\cdot (-2) = -7$.', set: { a: 5, d: -2, p: 1, q: 7 } },
      ],
      rule: '**Aritmetik dizi**: ardışık terimlerin farkı sabit ($d$).\n\n- $a_n = a_1 + (n - 1)d$\n- $a_q = a_p + (q - p)d$\n- $d = \\dfrac{a_q - a_p}{q - p}$',
      hook: { icon: '🪜', cue: '$a_3$’ten $a_{10}$’a giderken kaç $d$ eklenir?', line: 'Adım sayısı, numaraların farkıdır.', means: '$10 - 3 = 7$ adım, her biri $d$: $a_{10} = a_3 + 7d$. İlk terimden $a_n$’ye de bu yüzden $n - 1$ adım var.' },
      check: (rng) => adimSor(rng),
    },
    {
      id: 'orta', short: 'Çift çift topla', title: 'Baştan ve sondan eşit uzaklık, aynı toplam',
      scene: 'cift', setup: { a: 1, d: 2, n: 6, k: 1, ust: 0 },
      wonder: {
        say: '1’den 100’e kadar bütün sayılar toplanacak. İlk ile son: $1 + 100 = 101$.',
        ask: 'Toplamı 101 olan kaç çift kurulur?',
        options: ['50', '99', '100'], answer: 0,
        why: '$2 + 99$, $3 + 98$, … $50 + 51$: 50 çift. Toplam $50 \\cdot 101 = 5050$.',
      },
      mission: {
        say: 'Turuncu merdiven, mavinin tersten dizilmişi. Mavinin üstüne oturt, üst kenara bak.',
        goals: [{ text: 'Ters kopyayı oturt: bütün sütunlar **eşitlensin**.', done: (s) => s.ust === 1 }, { text: '**5 sütunun** toplamı **35** olsun.', done: (s) => s.n === 5 && 5 * (s.a + 2 * s.d) === 35 }],
        hints: ['“Ters kopyayı koy” anahtarını aç.', 'Ortadaki sütun 7 olmalı.'],
        sample: { a: 3, d: 2, n: 5, k: 1, ust: 1 },
      },
      story: [
        { say: 'Sütunlar 1, 3, 5, 7, 9, 11. Hepsini toplamak istiyoruz.', set: { a: 1, d: 2, n: 6, k: 1, ust: 0 } },
        { say: 'İlk ile son: $1 + 11 = 12$. Baştan bir ilerle, sondan bir gerile: $3 + 9 = 12$. Biri $d$ artar, öteki $d$ azalır.', set: { k: 2 } },
        { say: 'Ters kopyayı üstüne koy. Her sütun $a_1 + a_6 = 12$ oldu.', set: { ust: 1 } },
        { say: 'Dikdörtgen $6 \\cdot 12 = 72$. Bizim merdiven yarısı: $S_6 = \\dfrac{6 \\cdot 12}{2} = 36$.', set: {} },
        { say: 'Sütun sayısı tekse ortadaki tek kalır, o da **ortalamadır**: $S_5 = 5 \\cdot a_3 = 5 \\cdot 5 = 25$.', set: { n: 5, k: 3 } },
      ],
      rule: 'Aritmetik dizide:\n\n- $p + q = r + s$ ise $a_p + a_q = a_r + a_s$\n- $a_p + a_q = 2a_m$, $m = \\dfrac{p + q}{2}$\n- $S_n = \\dfrac{n(a_1 + a_n)}{2}$',
      hook: { icon: '⚖️', cue: 'Aritmetik dizide $a_6 + a_{22}$ ne eder?', line: 'Numaralar toplamı aynıysa değerler toplamı da aynı.', means: '$6 + 22 = 14 + 14$: toplam $2a_{14}$. Baştan ilerlediğin adımı sondan geri alıyorsun.' },
      check: (rng) => ortaSor(rng),
    },
    {
      id: 'kat', short: 'Kaç çarpış?', title: 'Eşit eklemek değil, eşit çarpmak',
      scene: 'katla', setup: { a: 3, r: 2, p: 1, q: 4 },
      wonder: {
        say: 'Bir kâğıt 0,1 mm kalın. Her katlayışta kalınlık 2 katına çıkıyor.',
        ask: '10 kez katlarsan kalınlık yaklaşık ne olur?',
        options: ['2 mm', '1 cm', '10 cm'], answer: 2,
        why: '10 kez 2 ile çarpıldı: $0{,}1 \\cdot 2^{10} = 102{,}4$ mm, yani 10 cm’den biraz fazla.',
      },
      mission: {
        say: 'Her terim, öncekinin $r$ katı. $p$’den $q$’ya kaç çarpış olduğuna bak.',
        goals: [{ text: '$\\dfrac{a_q}{a_p} = 81$ olsun.', done: (s) => s.r === 3 && s.q - s.p === 4 }, { text: '$\\dfrac{a_5}{a_1} = \\dfrac{1}{16}$ olsun; $p = 1$, $q = 5$ seç.', done: (s) => s.r === 1 && s.p === 1 && s.q === 5 }],
        hints: ['$3 \\cdot 3 \\cdot 3 \\cdot 3 = 81$.', '4 çarpışta 16’ya bölünüyor; bir çarpışta kaça?'],
        sample: { a: 3, r: 1, p: 1, q: 5 },
      },
      story: [
        { say: '3, 6, 12, 24. Farklar 3, 6, 12: sabit değil. Sabit olan **oran**: hep 2.', set: { a: 3, r: 2, p: 1, q: 4 } },
        { say: '1. terimden 4. terime üç çarpış: $a_4 = a_1 \\cdot r^3 = 3 \\cdot 8 = 24$. Genel olarak $a_n = a_1 \\cdot r^{n-1}$.', set: {} },
        { say: '3. terimden 7. terime dört çarpış: $\\dfrac{a_7}{a_3} = r^4$. İlk terimi bilmen gerekmez.', set: { p: 3, q: 7 } },
        { say: 'Ortadakinin karesi, komşularının çarpımı: $a_3 \\cdot a_5 = 12 \\cdot 48 = 24^2 = a_4^2$. Biri $r$’ye bölünmüş, öteki $r$ ile çarpılmış.', set: { p: 3, q: 5 } },
        { say: '$r$ negatifse işaret her adımda döner. İki adımda bir yine aynı işaret gelir, çünkü $r^2 > 0$.', set: { r: 4, p: 1, q: 3 } },
      ],
      rule: '**Geometrik dizi**: ardışık terimlerin oranı sabit ($r$).\n\n- $a_n = a_1 \\cdot r^{n-1}$\n- $\\dfrac{a_q}{a_p} = r^{q-p}$\n- $x, y, z$ geometrik dizinin ardışık terimleriyse $y^2 = x \\cdot z$',
      hook: { icon: '📄', cue: 'Geometrik dizide $\\dfrac{a_9}{a_4}$ ne eder?', line: 'Böl: adım sayısı kadar $r$ kalır.', means: '4’ten 9’a 5 çarpış var: $r^5$. Aritmetikte **fark** aldığın yerde burada **oran** alırsın.' },
      check: (rng) => katSor(rng),
    },
    {
      id: 'geo-toplam', short: 'Kaydır, çıkar', title: 'Uçlar kalır, ortası gider',
      scene: 'kaydir', setup: { r: 2, n: 4, kay: 0, sil: false },
      wonder: {
        say: 'Tek tek toplamadan söyle: $1 + 2 + 4 + 8 + 16 + 32 + 64$.',
        ask: 'Toplam kaç?',
        options: ['126', '127', '128'], answer: 1,
        why: 'Yanına bir 1 daha koy: $1 + 1 = 2$, $2 + 2 = 4$, … $64 + 64 = 128$. Eklediğin 1’i geri al: 127.',
      },
      mission: {
        say: 'Alt satır toplam $S$, üst satır onun $r$ katı. Aynı sayıları alt alta getir, sil.',
        goals: [{ text: 'Üst satırı kaydır, **aynıları sil**.', done: (s) => s.kay === 1 && s.sil }, { text: 'Toplamı **121** olan diziyi kur, yine sil.', done: (s) => s.kay === 1 && s.sil && s.r === 3 && s.n === 5 }],
        hints: ['Önce “kaydır”, sonra “aynıları sil”.', '3’ün kuvvetlerini dene: $1 + 3 + 9 + \\dots$'],
        sample: { r: 3, n: 5, kay: 1, sil: true },
      },
      story: [
        { say: 'Alt satır: $S = 1 + 2 + 4 + 8 + 16$.', set: { r: 2, n: 5, kay: 0, sil: false } },
        { say: 'Hepsini 2 ile çarp: $2S = 2 + 4 + 8 + 16 + 32$. Neredeyse aynı sayılar.', set: {} },
        { say: 'Üst satırı bir kaydır: aynı sayılar alt alta geldi.', set: { kay: 1 } },
        { say: 'Çıkar: ortadakiler gider, uçlar kalır. $2S - S = 32 - 1$, yani $S = 31$.', set: { sil: true } },
        { say: 'Ortak çarpan 3 ise $3S - S = 243 - 1$, $S = \\dfrac{242}{2} = 121$. Genel olarak $rS - S = a_1 r^n - a_1$.', set: { r: 3 } },
      ],
      rule: '$S_n = a_1 \\cdot \\dfrac{r^n - 1}{r - 1}$ ($r \\neq 1$)\n\n- $r = 1$ ise bütün terimler aynı: $S_n = n \\cdot a_1$.\n- $\\dfrac{S_{2n}}{S_n} = r^n + 1$',
      hook: { icon: '✂️', cue: '$1 + 3 + 9 + 27 + 81$ kısa yoldan nasıl toplanır?', line: 'Katını al, çıkar; ortası gider, uçlar kalır.', means: '$3S - S = 243 - 1$, yani $S = 121$. Kaydırınca ortadaki bütün terimler birbirini götürür.' },
      check: (rng) => geoSor(rng),
    },
    {
      id: 'onceki', short: 'Öncekine bak', title: 'Önce yaz, tekrarı yakala',
      scene: 'satir', setup: { k: 0, w: 4 },
      wonder: {
        say: 'İlk iki terim 2 ve 5. Sonrası için kural: $a_{n+2} = a_{n+1} - a_n$.',
        ask: '$a_{100}$ en kısa nasıl bulunur?',
        options: ['100 terimi tek tek yazarak', 'Birkaç terim yazıp tekrarı yakalayarak', 'Genel terim verilmeden bulunamaz'], answer: 1,
        why: '2, 5, 3, −2, −5, −3 ve yine 2, 5. Altı terimde bir başa dönüyor.',
      },
      mission: {
        say: 'Terimler satır satır diziliyor. Bir sütunda hep aynı sayı varsa yeşil olur. Satır uzunluğunu değiştir.',
        goals: [{ text: 'İlk kuralda **bütün sütunlar** yeşil olsun.', done: (s) => s.k === 0 && steady(0, s.w).length === s.w }, { text: 'İkinci kuralda bunu **en kısa** satırla yap.', done: (s) => s.k === 1 && s.w === 3 }],
        hints: ['2 ve 5 yan yana ne zaman yeniden geliyor?', 'Art arda üç terimin toplamı hep 6 ise, 4. terim 1. terime eşit.'],
        sample: { k: 1, w: 3 },
      },
      story: [
        { say: 'Kural önceki iki terime bakıyor; sırayla yaz: $5 - 2 = 3$, $3 - 5 = -2$, …', set: { k: 0, w: 8 } },
        { say: '2, 5, 3, −2, −5, −3 ve yine 2, 5. Aynı ikili gelince devamı da aynı gelir.', set: {} },
        { say: 'Satırı 6’lık yap: her sütunda tek sayı. Dizi 6 terimde bir tekrar ediyor.', set: { w: 6 } },
        { say: '$100 = 16 \\cdot 6 + 4$. Öyleyse $a_{100}$ dördüncü sütunda: $-2$.', set: {} },
        { say: 'Her dizi tekrar etmez. $a_{n+1} = a_n + 2$ hep büyür; orada adım sayılır: $a_{100} = 1 + 99 \\cdot 2 = 199$.', set: { k: 2 } },
      ],
      rule: 'Kural önceki terime bağlıysa:\n\n1. İlk birkaç terimi **tek tek** yaz.\n2. Tekrar varsa sıra numarasını periyoda böl, **kalana** bak. Kalan 0 ise periyodun son terimi.\n3. Tekrar yoksa farkları ya da katları say.\n\nArdışık $k$ terimin toplamı hep aynıysa $a_{n+k} = a_n$.',
      hook: { icon: '🔁', cue: 'Önceki terime bağlı dizide $a_{100}$ nasıl bulunur?', line: 'Yaz, tekrarı yakala, kalana bak.', means: 'Kural yalnız önceki terimlere baktığı için aynı terimler gelince devamı da aynı olur. Periyot 6 ise $100 = 16 \\cdot 6 + 4$: cevap 4. terim.' },
      check: (rng) => oncekiSor(rng),
    },
  ],
  patterns: [
    {
      id: 'iki-kosul', title: 'İki koşul, iki bilinmeyen', exam: 'AYT',
      see: '“Aritmetik dizide $a_3 + a_9 = 30$ ve $a_8 - a_5 = 12$ ise $a_{15}$ kaçtır?”',
      move: 'Farkta ilk terim gider, $d$ kalır; bölmede ilk terim gider, $r$ kalır. Önce onu bul.',
      trap: 'Adım sayısını yanlış yazmak: $a_8 - a_5 = 3d$.',
      make: (rng) => ikiKosul(rng, false),
    },
    {
      id: 'uc-terim', title: 'Aritmetik dizinin üç terimi geometrik', exam: 'AYT',
      see: '“Ortak farkı 3 olan aritmetik dizinin 2., 4. ve 8. terimleri geometrik dizi oluşturuyor”',
      move: 'Ortadakinin karesini yaz. Kısa yol: iki aradaki adım sayılarının oranı $r$ eder.',
      trap: '$d = 0$ da denklemi sağlar; terimler farklıysa atılır.',
      make: (rng) => {
        const [p, i, j, d] = until(rng, () => [int(rng, 1, 5), int(rng, 1, 4), int(rng, 2, 9), int(rng, -6, 8)], ([, x, y, z]) => z && y > x && (x * x * z) % (y - x) === 0); const vp = (i * i * d) / (j - i); const at = (k) => vp + (k - p) * d; const [q, s] = [p + i, p + i + j]; const u = until(rng, () => int(rng, 1, 16), (k) => ![p, q, s].includes(k)); const r = rat(j, i);
        return quiz(rng, { stem: `Ortak farkı ${say(d)} olan bir aritmetik dizinin ${p}., ${q}. ve ${s}. terimleri, bu sırayla bir geometrik dizinin ardışık üç terimidir. Buna göre, $${A(u)}$ kaçtır?`, right: at(u), wrong: [[vp, `Bu, ${p}. terim.`], [at(u + 1), 'Bir adım fazla ya da eksik sayılmış.'], [at(u - 1), 'Bir adım fazla ya da eksik sayılmış.'], [at(q), `Bu, ${q}. terim.`], [at(u + 2), null]], first: `Aralar ${i} ve ${j} adım: $r = ${r.d === 1 ? r.n : tex(r)}$.`, solution: [`$${A(q)} = ${tex(r)} \\cdot ${A(p)}$ ve $${A(q)} = ${A(p)} ${signed(i * d)}$.`, `$${A(p)} = ${vp}$.`, `$${A(u)} = ${vp} ${u > p ? '+' : '-'} ${Math.abs(u - p)} \\cdot ${par(d)} = ${at(u)}$.`], data: { p, q, s, d, u } });
      },
    },
    {
      id: 'kismi-toplam', title: 'Toplam verilmiş, terim isteniyor', exam: 'AYT',
      see: '“İlk $n$ terimin toplamı $S_n = n^2 + 4n$ ise $a_7$ kaçtır?”',
      move: '$a_n = S_n - S_{n-1}$: iki toplam arasındaki tek fark son terim.',
      trap: '$S_7$ değerini $a_7$ sanmak.',
      make: (rng) => {
        const geo = rng() < 0.3; const [c, b, r] = until(rng, () => [int(rng, 1, 4), int(rng, -6, 9), int(rng, 2, 3)], ([, y]) => y); const f = (n) => (geo ? c * (r ** n - 1) : c * n * n + b * n); const src = geo ? `${c === 1 ? '' : `${c} \\cdot `}${r}^n - ${c}` : poly([0, b, c], 'n');
        if (!geo && rng() < 0.45) { const [p, q] = until(rng, () => [int(rng, 3, 9), int(rng, 6, 16)], ([x, y]) => y - x >= 3); const right = f(q) - f(p - 1); return quiz(rng, { stem: `Bir $(a_n)$ dizisinin ilk $n$ teriminin toplamı $S_n = ${src}$ olduğuna göre, $${A(p)} + ${A(p + 1)} + \\dots + ${A(q)}$ toplamı kaçtır?`, right, wrong: [[f(q) - f(p), `$${A(p)}$ de toplamda; $${S(p - 1)}$ çıkarılmalı.`], [f(q), `İlk ${p - 1} terim çıkarılmamış.`], [f(q) - f(p - 2), null], [right + c, null], [right - c, null]], first: `$${S(q)}$ içinden hangi terimler fazla?`, solution: [`$${S(q)} - ${S(p - 1)} = ${f(q)} - ${par(f(p - 1))} = ${right}$.`, `${p - 1}. terime kadar olanlar çıktı, ${ek(p, 'den')} başlayanlar kaldı.`], data: { geo, c, b, r, src, p, q } }); }
        const k = int(rng, 4, geo ? 7 : 12); const right = f(k) - f(k - 1); return quiz(rng, { stem: `Bir $(a_n)$ dizisinin ilk $n$ teriminin toplamı $S_n = ${src}$ olduğuna göre, $${A(k)}$ kaçtır?`, right, wrong: [[f(k), `Bu, ilk ${k} terimin toplamı.`], [f(k + 1) - f(k), `Bu, $${A(k + 1)}$.`], [f(k - 1), null], [f(k - 1) - f(k - 2), `Bu, $${A(k - 1)}$.`], [right + c, null]], first: `$${A(k)} = ${S(k)} - ${S(k - 1)}$.`, solution: [`$${S(k)} = ${f(k)}$, $${S(k - 1)} = ${f(k - 1)}$.`, `$${A(k)} = ${right}$.`], data: { geo, c, b, r, src, p: k, q: k } });
      },
    },
    {
      id: 'teleskop', title: 'Farkları alt alta topla', exam: 'AYT',
      see: '“$a_1 = 3$ ve $a_{n+1} = a_n + 2n$ ise $a_{20}$ kaçtır?”',
      move: 'Eşitlikleri alt alta yazıp topla: ortadaki terimler gider, ilk ve son terim kalır.',
      trap: '20 fark eklemek; $a_1$’den $a_{20}$’ye 19 fark var.',
      make: (rng) => altAlta(rng, false),
    },
    kalip('oran-carp', 'Oranları alt alta çarp', '“$a_1 = 4$ ve $a_{n+1} = \\dfrac{n + 2}{n} a_n$ ise $a_{12}$ kaçtır?”', 'Çarpanları yan yana yaz; pay, sonraki paydayla sadeleşir. Uçlar kalır.', 'Çarpan sayısını bir fazla almak.', (rng) => altAlta(rng, true)),
    {
      id: 'fark-araligi', title: 'Eşitsizlikten ortak fark', exam: 'AYT',
      see: '“$a_{30} - a_{25} < 53$ ve $a_{25} - a_8 > 53$; $d$ kaç tam sayı olabilir?”',
      move: 'Her farkı “adım sayısı çarpı $d$” yaz: $5d < 53$, $17d > 53$.',
      trap: 'Bölümü yuvarlarken yönü şaşırmak: $d > 3{,}1$ ise en küçük tam sayı 4.',
      make: (rng) => {
        const [k, i, j, M, N] = until(rng, () => [int(rng, 6, 20), int(rng, 2, 7), int(rng, 5, 15), int(rng, 20, 80), int(rng, 20, 80)], ([z, x, y, m, n]) => { const c = range(1, 60).filter((d) => x * d < m && y * d > n).length; return y > x && y < z && m % x && n % y && c >= 3 && c <= 9; }); const D = range(1, 60).filter((d) => i * d < M && j * d > N); const ask = pick(rng, ['say', 'toplam']); const of = (L) => (ask === 'say' ? L.length : total(L));
        return quiz(rng, { stem: `Ortak farkı $d$ olan bir aritmetik dizide $${A(k + i)} - ${A(k)} < ${M}$ ve $${A(k)} - ${A(k - j)} > ${N}$ olduğuna göre, $d$${ask === 'say' ? ' kaç farklı **tam sayı** değeri alabilir' : '’nin alabileceği **tam sayı** değerlerinin toplamı kaçtır'}?`, right: of(D), valid: (x) => x > 0, wrong: [[of([D[0] - 1, ...D]), `$${D[0] - 1} \\cdot ${j} = ${(D[0] - 1) * j}$; ${N} sayısından büyük değil.`], [of([...D, D.at(-1) + 1]), `$${D.at(-1) + 1} \\cdot ${i} = ${(D.at(-1) + 1) * i}$; ${M} sayısından küçük değil.`], [of(D.slice(1)), null], [of(D.slice(0, -1)), null], [of(range(1, D.at(-1))), 'İkinci koşul kullanılmamış.']], first: `İlk fark ${i} adım, ikinci fark ${j} adım.`, solution: [`$${i}d < ${M}$ ve $${j}d > ${N}$.`, `$d$: ${D.join(', ')}. ${ask === 'say' ? `${D.length} değer` : `Toplam ${of(D)}`}.`], data: { p: [k + i, k], q: [k, k - j], M, N, ask } });
      },
    },
    kalip('dizi-mi', 'Dizi olabilir mi?', '“Aşağıdakilerden hangisi bir dizinin genel terimi **olamaz**?”', '$n = 1, 2, 3, \\dots$ koy: tek bir sıra bile boş kalırsa dizi değildir.', 'Sıra olmayan değere takılmak: $2n = 7$ hiçbir sırada olmaz.', (rng) => kuralSor(rng, 'olamaz')),
    kalip('kacinci-terim', 'Kaçıncı terim?', '“Genel terimi $a_n = 4n + 3$ olan dizide $a_k = 51$”', 'Değeri genel terime eşitle, $n$’yi çöz.', 'Verilen değeri $n$ yerine yazmak.', (rng) => kuralSor(rng, 'sira')),
    kalip('terim-isareti', 'Kaç terim negatif?', '“$a_n = n^2 - 10n + 16$ dizisinin kaç terimi negatiftir?”', 'Eşitsizliği çöz, aralıktaki pozitif tam sayıları say.', '0 olan terimi ya da 0. sırayı da saymak.', (rng) => kuralSor(rng, 'negatif')),
    kalip('tam-sayi-terim', 'Kaç terim tam sayı?', '“$a_n = \\dfrac{3n + 20}{n + 1}$ dizisinin kaç terimi tam sayıdır?”', 'Payı paydaya böl; payda, kalan sayının böleni olmalı.', 'Paydanın alabileceği en küçük değeri unutmak.', (rng) => kuralSor(rng, 'tam')),
    kalip('terim-yaz', 'Sıra numarasını yerine yaz', '“$a_n = n^2 - 3n$ ise $a_7 - a_2$ kaçtır?”', 'Her terimde $n$ yerine kendi sıra numarasını yaz, ayrı ayrı hesapla.', '$a_7 - a_2$ yerine $a_5$ hesaplamak.', (rng) => {
      const [b, c, p, q] = until(rng, () => [int(rng, -5, 6), int(rng, -6, 9), int(rng, 1, 4), int(rng, 5, 9)], ([x, y]) => x && y); const at = (n) => n * n + b * n + c; const src = poly([c, b, 1], 'n');
      if (rng() < 0.5) { const right = at(1) + at(2) + at(3); return quiz(rng, { stem: `Genel terimi $a_n = ${src}$ olan dizinin ilk üç teriminin toplamı kaçtır?`, right, wrong: [[at(3), 'Bu, üçüncü terim; ilk üçünün toplamı değil.'], [at(0) + at(1) + at(2), 'Sıra numarası 0’dan değil, 1’den başlar.'], [at(6), 'Sıra numaraları toplanmış; değerler toplanmalı.'], [at(1) + at(2), null], [right + 2, null], [right - 3, null]], first: '$n = 1$, $n = 2$, $n = 3$ yaz.', solution: [`$a_1 = ${at(1)}$, $a_2 = ${at(2)}$, $a_3 = ${at(3)}$.`, `Toplam ${say(right)}.`], data: { src, L: [1, 2, 3], w: [1, 1, 1] } }); }
      const right = at(q) - at(p); return quiz(rng, { stem: `Genel terimi $a_n = ${src}$ olan dizide $${A(q)} - ${A(p)}$ farkı kaçtır?`, right, wrong: [[at(q - p), `Bu, $${A(q - p)}$. Sıra numaraları değil, değerler çıkarılır.`], [at(q), `$${A(p)}$ çıkarılmamış.`], [at(q) + at(p), 'Fark yerine toplam alınmış.'], [right + 2, null], [right - 2, null], [right + 5, null]], first: 'İki terimi ayrı ayrı bul.', solution: [`$${A(q)} = ${at(q)}$, $${A(p)} = ${at(p)}$.`, `$${at(q)} - ${par(at(p))} = ${right}$.`], data: { src, L: [q, p], w: [1, -1] } });
    }),
    kalip('terim-orani', 'İki terimin oranı', '“$a_n = \\dfrac{3^n}{(n + 1)!}$ ise $\\dfrac{a_{11}}{a_{10}}$ kaçtır?”', 'İki terimi yaz; kuvvetten bir çarpan, faktöriyelden bir çarpan kalır.', 'Faktöriyelin içindeki ek sayıyı unutmak.', (rng) => {
      const [c, k, p, up] = [int(rng, 2, 7), int(rng, 0, 3), int(rng, 5, 20), rng() < 0.5]; const f = k ? `(n + ${k})!` : 'n!'; const m = p + 1 + k; const src = up ? `${c}^n \\cdot ${f}` : `\\dfrac{${c}^n}{${f}}`; const right = up ? c * m : val(rat(c, m));
      return quiz(rng, { stem: `Genel terimi $a_n = ${src}$ olan dizide $\\dfrac{${A(p + 1)}}{${A(p)}}$ oranı kaçtır?`, right, valid: (x) => x > 0, wrong: up ? [[c * (m - 1), `Üstte kalan çarpan ${m} olmalı.`], [m, `$${c}^n$ kısmından da bir ${c} kalır.`], [c + m, 'Kalan iki çarpan toplanmış.'], [c * (m + 1), null], [c * m + c * c, null]] : [[val(rat(c, m - 1)), `Altta kalan çarpan ${m} olmalı.`], [val(rat(m, c)), 'Oran ters yazılmış.'], [rat(1, m), `$${c}^n$ kısmından bir ${c} kalır.`], [val(rat(c, m + 1)), null], [val(rat(c * c, m)), null], [val(rat(c, m + 2)), null]],
        first: `$${A(p + 1)}$ içinde $${m}!$, $${A(p)}$ içinde $${m - 1}!$ var.`, solution: [`$${c}^{${p + 1}} \\div ${c}^{${p}} = ${c}$.`, `$${m}! = ${m} \\cdot ${m - 1}!$: faktöriyelden ${up ? 'üstte' : 'altta'} ${m} kalır.`, `Oran $${up ? `${c} \\cdot ${m} = ${c * m}` : tex(rat(c, m))}$.`], data: { c, k, p, up } });
    }),
    kalip('indis-kaydir', 'Kural kaydırılmış', '“$a_{2n + 1} = 3n + 4$ ise $a_9$ kaçtır?”', 'Alttaki ifadeyi istenen sıraya eşitle, $n$’yi bul; kurala onu yaz.', 'Kurala doğrudan 9 yazmak; 9, $n$ değil $2n + 1$.', (rng) => {
      const [s, t] = pick(rng, [[2, 1], [2, -1], [3, 1], [3, -1], [3, 2], [1, 1], [1, 2], [1, 3], [2, 0]]); const [p, q, n] = until(rng, () => [int(rng, 2, 6), int(rng, -7, 9), int(rng, 3, 12)], ([, y]) => y); const m = s * n + t; const src = lin(p, q); const at = (x) => p * x + q; const left = lin(s, t);
      return quiz(rng, { stem: `Her pozitif tam sayı $n$ için $a_{${left}} = ${src}$ olduğuna göre, $${A(m)}$ kaçtır?`, right: at(n), wrong: [[at(m), `${m}, $n$ değil: $${left} = ${m}$.`], [n, 'Bu, $n$ değeri; terim değil.'], [at(s * m + t), 'Kaydırma ters yönde yapılmış.'], [at(n + 1), null], [at(n - 1), null], [at(n) + 1, null]], first: `$${left} = ${m}$ çöz.`, solution: [`$${left} = ${m}$ ise $n = ${n}$.`, `$${A(m)} = ${p} \\cdot ${n} ${signed(q)} = ${at(n)}$.`], data: { s, t, src, m } });
    }),
    kalip('parcali-dizi', 'Tek sıraya bir kural, çift sıraya başka', '“$n$ tek ise $a_n = 2n - 1$, çift ise $a_n = n^2$; $a_5 + a_8$ kaçtır?”', 'Önce sıra numarasına bak; kuralı o seçer.', 'Kuralı değerin tekliğine göre seçmek.', (rng) => {
      const [p, q, r, i, j, minus] = until(rng, () => [int(rng, 2, 6), int(rng, -6, 7), int(rng, -5, 8), pick(rng, [3, 5, 7, 9, 11]), pick(rng, [2, 4, 6, 8, 10]), rng() < 0.4], ([, y, z]) => y && z); const f = (n) => p * n + q; const g = (n) => n * n + r; const mix = (x, y) => (minus ? x - y : x + y); const right = mix(g(j), f(i));
      return quiz(rng, { stem: '$(a_n)$ dizisi', lines: [`$n$ tek ise $a_n = ${lin(p, q)}$`, `$n$ çift ise $a_n = ${poly([r, 0, 1], 'n')}$`], ask: `kuralıyla tanımlanıyor. $${A(j)} ${minus ? '-' : '+'} ${A(i)}$ kaçtır?`, right, wrong: [[mix(f(j), g(i)), 'Kurallar yer değiştirmiş.'], [mix(g(j), g(i)), `${i} tek; ona ilk kural uygulanır.`], [mix(f(j), f(i)), `${j} çift; ona ikinci kural uygulanır.`], [mix(g(j), -f(i)), minus ? 'Fark yerine toplam alınmış.' : 'Toplam yerine fark alınmış.'], [right + p, null], [right - 1, null]], first: `${i} tek, ${j} çift.`, solution: [`$${A(i)} = ${p} \\cdot ${i} ${signed(q)} = ${f(i)}$.`, `$${A(j)} = ${j}^2 ${signed(r)} = ${g(j)}$.`, `$${g(j)} ${minus ? '-' : '+'} ${par(f(i))} = ${right}$.`], data: { p, q, r, i, j, minus } });
    }),
    kalip('en-kucuk-terim', 'En küçük ya da en büyük terim', '“$a_n = n^2 - 7n + 20$ dizisinin en küçük terimi kaçtır?”', 'Tepenin yerini bul, ona **en yakın** sıra numarasını yaz.', 'Tepedeki değeri yazmak; 3,5. sıra yoktur.', (rng) => {
      const [u, c, neg] = [int(rng, 3, 15), int(rng, -12, 30), rng() < 0.4]; const g = neg ? -1 : 1; const at = (n) => g * (n * n - u * n) + c; const m = Math.floor(u / 2); const right = at(m); const src = poly([c, -g * u, g], 'n');
      return quiz(rng, { stem: `Genel terimi $a_n = ${src}$ olan dizinin **${neg ? 'en büyük' : 'en küçük'}** terimi kaçtır?`, right, wrong: [[u % 2 ? rat(4 * c - g * u * u, 4) : null, `Tepe $n = ${tex(u / 2)}$ değerinde; orada sıra yok.`], [at(1), 'Bu, ilk terim.'], [m, 'Bu, terimin sırası; değeri değil.'], [c, '$n = 0$ alınmış; diziler 1’den başlar.'], [right - g, null], [right - 2 * g, null], [right + 3 * g, null]], first: `Tepe $n = \\dfrac{${u}}{2}$ değerinde.`, solution: [u % 2 ? `$\\dfrac{${u}}{2} = ${tex(u / 2)}$ bir sıra numarası değil; en yakın sıralar ${m} ve ${m + 1}.` : `$\\dfrac{${u}}{2} = ${m}$ bir sıra numarası.`, `$${A(m)} = ${right}$${u % 2 ? `, $${A(m + 1)} = ${at(m + 1)}$` : ''}.`], data: { src, neg } });
    }),
    kalip('sabit-dizi', 'Sabit dizi', '“$a_n = \\dfrac{6n - 4}{9n + k}$ sabit dizi ise $k$ kaçtır?”', 'Pay, paydanın **katı** olmalı: $n$’lerin oranı ile sabitlerin oranını eşitle.', 'Paydaki sabiti paydaya aynen yazmak.', (rng) => {
      const [a, b, s, t] = until(rng, () => [int(rng, 1, 5), int(rng, -7, 7), int(rng, 1, 5), int(rng, 1, 6)], ([x, y, z, w]) => y && z !== w && !(y < 0 && y % x === 0) && Math.abs(y * w) <= 36); const [p, c, r, k] = [a * s, b * s, a * t, b * t]; const v = tex(rat(s, t));
      return quiz(rng, { stem: `Genel terimi $a_n = \\dfrac{${lin(p, c)}}{${coef(r, 'n')} + k}$ olan dizi **sabit** olduğuna göre, $k$ kaçtır?`, right: k, wrong: [[-k, 'İşaret ters alınmış.'], [c, 'Paydaki sabit paydaya aynen yazılmış.'], [c + r - p, 'Oranlar yerine farklar eşitlenmiş.'], [k + r, null], [k - 1, null], [k + 2, null]], first: `$n$’lerin oranı $\\dfrac{${p}}{${r}} = ${v}$; sabitlerin oranı da bu olmalı.`, solution: [`$\\dfrac{${c}}{k} = ${v}$.`, `$k = ${k}$. O zaman her terim $${v}$.`], data: { p, c, r } });
    }),
    kalip('adim-adim', 'Önceki terimden sonrakine', '“$n$ tekken $a_{n+1} = 2a_n$, çiftken $a_{n+1} = a_n - 3$”', 'Bir satır yaz, bir satır daha yaz; geri gidiyorsan işlemleri tersine çevir.', 'Tek ile çifti $n + 1$’e göre seçmek; kural $n$’ye bakıyor.', (rng) => oncekiSor(rng, 'parcali')),
    kalip('basa-donen', 'Başa dönen dizi', '“Ardışık her üç teriminin toplamı 9; $a_{50}$ kaçtır?”', 'Birkaç terim yaz, tekrarı yakala; sıra numarasını periyoda böl, kalana bak.', 'Kalan 0 iken ilk terimi almak; 0 kalan, periyodun **son** terimidir.', (rng) => oncekiSor(rng, pick(rng, ['fark', 'uclu']))),
    kalip('silinen-toplam', 'Ortası silinen toplam', '“$a_n = \\dfrac{1}{(n + 1)(n + 2)}$ dizisinin ilk 20 teriminin toplamı kaçtır?”', 'Terimi iki parçanın **farkı** olarak yaz; toplamda komşular birbirini siler.', 'İlk ya da son parçayı bir sıra kaydırmak.', (rng) => {
      if (rng() < 0.4) { const [u, v] = until(rng, () => [int(rng, 1, 4), int(rng, 4, 11)], ([x, y]) => y - x >= 2); const [a, N] = [u * u - 1, v * v - u * u]; const root = (k) => `\\sqrt{${k ? `n + ${k}` : 'n'}}`; const src = `\\dfrac{1}{${root(a + 1)} + ${root(a)}}`;
        return quiz(rng, { stem: `Genel terimi $a_n = ${src}$ olan dizinin ilk ${N} teriminin toplamı kaçtır?`, right: v - u, valid: (x) => x > 0, wrong: [[v, `Baştaki $\\sqrt{${u * u}} = ${u}$ çıkarılmamış.`], [v + u, 'Uçlar toplanmış; farkları alınmalı.'], [v - u + 1, null], [v - u - 1, null], [v - u + 2, null]], first: 'Eşlenikle çarp: terim, iki kökün farkı olur.', solution: [`$a_n = ${root(a + 1)} - ${root(a)}$.`, `Toplam $\\sqrt{${v * v}} - \\sqrt{${u * u}} = ${v} - ${u} = ${v - u}$.`], data: { src, N } }); }
      const [a, N] = [int(rng, 0, 5), int(rng, 6, 30)]; const [lo, hi] = [a + 1, N + a + 1]; const f = (k) => (k ? `(n + ${k})` : 'n'); const src = `\\dfrac{1}{${f(a)}${f(a + 1)}}`; const piece = (k) => `\\dfrac{1}{${k ? `n + ${k}` : 'n'}}`;
      return quiz(rng, { stem: `Genel terimi $a_n = ${src}$ olan dizinin ilk ${N} teriminin toplamı kaçtır?`, right: rat(N, lo * hi), wrong: [[val(rat(1, lo)), `Sondaki $\\dfrac{1}{${hi}}$ çıkarılmamış.`], [rat(1, hi * (hi - 1)), 'Bu, son terim; toplam değil.'], [rat(N - 1, lo * (hi - 1)), 'Bir terim eksik toplanmış.'], [rat(N + 1, lo * (hi + 1)), 'Bir terim fazla toplanmış.'], [val(rat(lo + hi, lo * hi)), 'Uçlar toplanmış; farkları alınmalı.']], first: 'Terimi iki kesrin farkı olarak yaz.', solution: [`$a_n = ${piece(a)} - ${piece(a + 1)}$.`, `Ortadakiler silinir: $${lo === 1 ? '1' : `\\dfrac{1}{${lo}}`} - \\dfrac{1}{${hi}} = ${tex(rat(N, lo * hi))}$.`], data: { src, N } });
    }),
    kalip('ikili-grup', 'İşareti değişen toplam', '“$a_n = (-1)^n(3n - 2)$ dizisinin ilk 35 teriminin toplamı kaçtır?”', 'İkişer ikişer topla: her ikili **aynı** sayıyı verir. Tek kalanı sona ekle.', 'Terim sayısı tekken sonda kalanı unutmak.', (rng) => {
      const [p, q, N] = until(rng, () => [int(rng, 2, 7), int(rng, -5, 6), int(rng, 15, 45)], ([, y]) => y); const g = Math.floor(N / 2); const last = p * N + q; const lone = N % 2 === 1; const right = g * p - (lone ? last : 0);
      return quiz(rng, { stem: `Genel terimi $a_n = (-1)^n(${lin(p, q)})$ olan dizinin ilk ${N} teriminin toplamı kaçtır?`, right, wrong: [[lone ? g * p : -g * p, lone ? `Sonda tek kalan $${A(N)}$ unutulmuş.` : 'Her ikilinin işareti ters alınmış.'], [lone ? g * p + last : null, `${N} tek; son terim eksi işaretli.`], [N * p, 'İkili sayısı yerine terim sayısı kullanılmış.'], [right + p, null], [right - p, null], [right + 2 * p, null]], first: '$a_1 + a_2$ ile $a_3 + a_4$ toplamlarını bul.', solution: [`$a_1 + a_2 = ${-(p + q)} ${signed(2 * p + q)} = ${p}$; her ikili ${p} ediyor.`, `${g} ikili: $${g} \\cdot ${p} = ${g * p}$.`, ...(lone ? [`Sonda $${A(N)} = -${last}$ kaldı: $${g * p} - ${last} = ${right}$.`] : [])], data: { p, q, N } });
    }),
    kalip('sabit-fark', 'Kılık değiştirmiş aritmetik dizi', '“$3a_{n+1} = 3a_n + 4$ ve $a_2 = 1$ ise $a_{20}$ kaçtır?”', '$a_{n+1} - a_n$ farkını yalnız bırak: sabitse o, ortak farktır.', 'Farkı 4 sanmak; 3’e bölmeyi unutmak.', (rng) => {
      const [c, e, p, vp, g] = until(rng, () => [int(rng, 2, 6), int(rng, -7, 9), int(rng, 1, 4), int(rng, -6, 10), int(rng, 2, 10)], ([x, y]) => y % x !== 0); const s = p + g * c; const right = vp + g * e; const d = rat(e, c);
      return quiz(rng, { stem: `Her pozitif tam sayı $n$ için $${c}a_{n+1} = ${c}a_n ${signed(e)}$ ve $${A(p)} = ${vp}$ olduğuna göre, $${A(s)}$ kaçtır?`, right, wrong: [[vp + g * c * e, `Ortak fark $${e}$ değil, $${tex(d)}$.`], [val(rat(vp * c + (g * c + 1) * e, c)), 'Bir adım fazla sayılmış.'], [val(rat(vp * c + (g * c - 1) * e, c)), 'Bir adım eksik sayılmış.'], [val(rat(vp * c + s * e, c)), `Adım sayısı ${s} değil, ${s - p}.`], [right + 1, null], [right - 2, null]], first: '$a_{n+1} - a_n$ farkını yalnız bırak.', solution: [`$a_{n+1} - a_n = ${tex(d)}$: ortak fark.`, `${p}. terimden ${s}. terime ${s - p} adım: $${s - p} \\cdot ${e < 0 ? `\\left(${tex(d)}\\right)` : tex(d)} = ${g * e}$.`, `$${A(s)} = ${vp} ${signed(g * e)} = ${right}$.`], data: { c, e, p, vp, s } });
    }),
    kalip('aritmetik-terim', 'Aritmetik dizide istenen terim', '“$a_4 = 31$ ve $a_{10} = 13$ ise $a_{19}$ kaçtır?”', 'İki terim arasındaki adımı say; farkı adım sayısına böl.', 'Adım sayısını sıra numarası sanmak.', (rng) => adimSor(rng, pick(rng, ['ucuncu', 'ucuncu', 'kacinci']))),
    kalip('araya-aritmetik', 'Araya sayı yerleştir (toplama)', '“7 ile 49 arasına 6 sayı, hepsi aritmetik dizi olsun”', 'Araya $m$ sayı girerse $m + 1$ adım olur.', 'Yerleşen sayı kadar adım saymak.', (rng) => adimSor(rng, 'yerlestir')),
    kalip('araya-geometrik', 'Araya sayı yerleştir (çarpma)', '“3 ile 96 arasına 4 sayı, hepsi geometrik dizi olsun”', 'Araya $m$ sayı girerse $m + 1$ çarpış olur.', 'Yerleşen sayı kadar çarpış saymak.', (rng) => katSor(rng, 'yerlestir')),
    kalip('ardisik-uc', 'Ardışık üç terimde $x$', '“$x + 2$, $4x + 1$, $2x + 10$ aritmetik dizinin ardışık terimleri”', 'Ortadakinin **iki katı**, komşularının toplamına eşit.', 'Ortadakini iki katına çıkarmadan eşitlemek.', (rng) => {
      const [x, v, d, a, b, c] = until(rng, () => [int(rng, -4, 9), int(rng, -6, 20), int(rng, -8, 9), int(rng, 1, 4), int(rng, 1, 5), int(rng, 1, 4)], ([y, , e, i, j, k]) => y && e && 2 * j !== i + k); const L = [[a, v], [b, v + d], [c, v + 2 * d]].map(([m, t]) => [m, t - m * x]); const show3 = L.map(([m, u]) => `$${lin(m, u, 'x')}$`).join(', '); const next = rng() < 0.4; const right = next ? v + 3 * d : x; const [m, k] = [a + c - b, L[1][1] - L[0][1] - L[2][1]];
      return quiz(rng, { stem: `${show3} sayıları, bu sırayla bir aritmetik dizinin ardışık üç terimidir. Buna göre, ${next ? 'dizinin **bir sonraki** terimi' : '$x$'} kaçtır?`, right, wrong: next ? [[v + 2 * d, 'Bu, üçüncü terim.'], [d, 'Bu, ortak fark.'], [x, 'Bu, $x$.'], [v + 4 * d, 'Bir adım fazla atılmış.'], [right + 1, null], [right - 2, null]] : [[m && k % m === 0 ? k / m : null, 'Ortadaki iki katına çıkarılmamış.'], [-x, 'İşaret hatası.'], [v, 'Bu, ilk terim.'], [d, 'Bu, ortak fark.'], [x + 1, null], [x - 1, null], [x + 2, null]], first: 'Ortadakinin iki katını, öbür ikisinin toplamına eşitle.', solution: [`$2(${lin(...L[1], 'x')}) = (${lin(...L[0], 'x')}) + (${lin(...L[2], 'x')})$, $x = ${x}$.`, `Terimler: ${say(v)}, ${say(v + d)}, ${say(v + 2 * d)}${next ? `; sonraki ${say(v + 3 * d)}` : ''}.`], data: { L, next } });
    }),
    kalip('numara-toplami', 'Numaralar toplamı aynı', '“$a_{22} + a_{14} + a_{45} = 39$ ise $a_{21} + a_{33}$ kaçtır?”', 'Numaraları topla: toplam ortadaki terimin iki katını ya da üç katını verir.', 'Tek tek terim bulmaya çalışmak.', (rng) => ortaSor(rng, 'orta')),
    kalip('aritmetik-toplam', 'Aritmetik toplam', '“İlk terimi 6, ortak farkı 4 olan dizinin ilk 40 teriminin toplamı kaçtır?”', 'İlk ile sonu topla, terim sayısının yarısıyla çarp.', 'Son terimi $a_1 + nd$ almak.', (rng) => ortaSor(rng, pick(rng, ['toplam', 'cift']))),
    kalip('toplam-farki', 'Toplamların farkı', '“Aritmetik dizide $S_{10} - S_7 = 45$ ise $a_9$ kaçtır?”', 'Farkı terimlere aç: $S_{10} - S_7 = a_8 + a_9 + a_{10}$, yani $3a_9$.', '$S_7$ çıkınca $a_7$’nin de kaldığını sanmak.', (rng) => {
      const [p, m, a, d] = until(rng, () => [int(rng, 2, 12), pick(rng, [3, 5, 7]), int(rng, -9, 15), int(rng, -5, 7)], ([, , , y]) => y); const at = (k) => a + (k - 1) * d; const block = (from, count) => { const mid = from + (count + 1) / 2; return { p: from, q: from + count, m: count, mid, V: count * at(mid) }; }; const x = block(p, m); const tell = (g) => `$${S(g.q)} - ${S(g.p)} = ${g.V}$`;
      if (rng() < 0.4) { const y = block(p + int(rng, 3, 8), pick(rng, [3, 5])); const w = y.mid - x.mid; if (w > 0) return quiz(rng, { stem: `Bir aritmetik dizinin ilk $n$ teriminin toplamı $S_n$ ile gösteriliyor. ${tell(x)} ve ${tell(y)} olduğuna göre, dizinin ortak farkı kaçtır?`, right: d, wrong: [[-d, 'İşaret ters: ikinci grup daha ileride.'], [w * d, `Bu, ${w} adımın toplamı.`], [val(rat(y.V - x.V, w)), 'Toplamlar terim sayısına bölünmeden çıkarılmış.'], [d + 1, null], [d - 1, null], [d + 2, null]], first: 'Her farkı “terim sayısı çarpı ortadaki terim” olarak yaz.', solution: [`$${x.m}${A(x.mid)} = ${x.V}$, $${A(x.mid)} = ${at(x.mid)}$.`, `$${y.m}${A(y.mid)} = ${y.V}$, $${A(y.mid)} = ${at(y.mid)}$.`, `$${w === 1 ? '' : w}d = ${at(y.mid) - at(x.mid)}$, $d = ${d}$.`], data: { G: [x, y].map((g) => [g.p, g.q, g.V]), ask: 'd' } }); }
      const v = at(x.mid); return quiz(rng, { stem: `Bir aritmetik dizinin ilk $n$ teriminin toplamı $S_n$ ile gösteriliyor. ${tell(x)} olduğuna göre, $${A(x.mid)}$ kaçtır?`, right: v, wrong: [[val(rat(x.V, m + 1)), `Kalan terim sayısı $${x.q} - ${x.p} = ${m}$; ${m + 1} alınmış.`], [val(rat(x.V, m - 1)), `Kalan terim sayısı $${x.q} - ${x.p} = ${m}$; ${m - 1} alınmış.`], [x.V, 'Bu, toplam; ortadaki terim değil.'], [v + 1, null], [v - 1, null], [v + 3, null]], first: `$${S(x.p)}$ çıkınca hangi terimler kalır?`, solution: [`Kalanlar $${A(x.p + 1)}$ ile $${A(x.q)}$ arası: ${m} terim, ortadaki $${A(x.mid)}$.`, `$${m}${A(x.mid)} = ${x.V}$, $${A(x.mid)} = ${v}$.`], data: { G: [[x.p, x.q, x.V]], ask: 'orta', t: x.mid } });
    }),
    kalip('gunluk-artis', 'Her adımda eşit artış', '“İlk sırada 12 koltuk, her sırada bir öncekinden 4 fazla; toplam kaç koltuk?”', 'İlk terimi, farkı ve adım sayısını işaretle; “kaçıncı” mı, “toplam” mı diye bak.', 'Son terim ile toplamı karıştırmak.', (rng) => {
      const [a, d, n, k] = [int(rng, 5, 30), int(rng, 2, 9), int(rng, 8, 20), int(rng, 0, STORY.length - 1)]; const Y = STORY[k]; const u = Y.unit; const last = a + (n - 1) * d; const sum = (n * (a + last)) / 2; const kind = pick(rng, ['toplam', 'sira', 'hangi']); const open = Y.open(a * u, d * u);
      if (kind === 'toplam') return quiz(rng, { stem: `${open} ${Y.sum(n)}`, right: sum * u, valid: (x) => x > 0, step: d * u, wrong: [[last * u, 'Bu, son terim; toplam değil.'], [n * (a + last) * u, 'Dikdörtgenin tamamı bulunmuş; yarısı alınmalı.'], [(sum + (n * d) / 2) * u, `${n - 1} adım var; ${n} alınmış.`], [n * a * u, 'Artış hiç hesaba katılmamış.']], first: `Son terim: ${n - 1} adım sonrası.`, solution: [`Son terim $${a * u} + ${n - 1} \\cdot ${d * u} = ${last * u}$.`, `Toplam $\\dfrac{${n} \\cdot (${a * u} + ${last * u})}{2} = ${sum * u}$.`], data: { kind, a: a * u, d: d * u, n } });
      if (kind === 'sira') return quiz(rng, { stem: `${open} ${Y.which(last * u)}`, right: n, valid: (x) => x > 0, wrong: [[n - 1, 'Bu, adım sayısı; sıra numarası bir fazlası.'], [n + 1, null], [n + 2, null], [n - 2, null], [n + 3, null]], first: 'Önce kaç adım atıldığını bul.', solution: [`$\\dfrac{${last * u} - ${a * u}}{${d * u}} = ${n - 1}$ adım.`, `$1 + ${n - 1} = ${n}$.`], data: { kind, a: a * u, d: d * u, V: last * u } });
      return quiz(rng, { stem: `${open} ${Y.many(sum * u)}`, right: n, valid: (x) => x > 0, wrong: [[n - 1, null], [n + 1, `${n + 1} olsaydı toplam ${((n + 1) * (a + last + d) * u) / 2} olurdu.`], [n + 2, null], [n - 2, null], [n + 4, null]], first: 'Toplamı $n$ ile yaz, şıkları dene.', solution: [`$\\dfrac{n(2 \\cdot ${a * u} + (n - 1) \\cdot ${d * u})}{2} = ${sum * u}$.`, `$n = ${n}$: son terim ${last * u}, toplam $\\dfrac{${n} \\cdot ${(a + last) * u}}{2} = ${sum * u}$.`], data: { kind, a: a * u, d: d * u, T: sum * u } });
    }),
    kalip('iki-kosul-geo', 'Geometrik dizide iki koşul', '“$a_1 + a_2 = 12$ ve $a_3 + a_4 = 108$ ise $a_5$ kaçtır?”', 'Taraf tarafa böl: ilk terim gider, $r$’nin kuvveti kalır.', 'Taraf tarafa çıkarmak; burada sabit olan oran.', (rng) => ikiKosul(rng, true)),
    kalip('ortak-carpan', 'Genel terimden ortak çarpan', '“$a_n = 5 \\cdot 2^{3n + 1}$ geometrik dizisinin ortak çarpanı kaçtır?”', '$n$ bir artınca terim kaç katına çıkıyor? Cevap ortak çarpan.', 'Tabanı ortak çarpan sanmak.', (rng) => {
      const [c, r, p, q] = until(rng, () => [int(rng, 1, 7), pick(rng, [2, 3, 5]), pick(rng, [1, 2, 3, 2, 3, -1, -2]), int(rng, -3, 5)], ([, x, y, z]) => x ** Math.abs(y) <= 130 && z); const R = p > 0 ? rat(r ** p) : rat(1, r ** -p); const times = (n, d) => val(rat(R.n * n, R.d * d)); const src = `${c > 1 ? `${c} \\cdot ` : ''}${r}^{${lin(p, q)}}`;
      return quiz(rng, { stem: `Genel terimi $a_n = ${src}$ olan geometrik dizinin ortak çarpanı kaçtır?`, right: val(R), wrong: [[r, `Üs her adımda $${p}$ değişiyor; ortak çarpan $${r}^{${p}}$.`], [val(rat(R.d, R.n)), 'Oran ters alınmış.'], [c > 1 ? times(c, 1) : null, `Baştaki ${c} oranda sadeleşir.`], [r * Math.abs(p), 'Kuvvet yerine çarpım alınmış.'], [times(r, 1), null], [times(1, r), null], [times(r * r, 1), null]], first: '$a_1$ ve $a_2$ terimlerini yaz, böl.', solution: [`$n$ bir artınca üs $${p}$ ${p < 0 ? 'azalıyor' : 'artıyor'}.`.replace('$-', '$'), `$r = ${r}^{${p}} = ${tex(R)}$.`], data: { src } });
    }),
    kalip('geometrik-terim', 'Geometrik dizide istenen terim', '“$a_4 = 24$ ve $a_7 = 192$ ise $a_9$ kaçtır?”', 'İki terimi böl: adım sayısı kadar $r$ kalır.', 'Fark almak; burada sabit olan oran.', (rng) => katSor(rng, 'ucuncu')),
    kalip('ardisik-uc-geo', 'Ardışık üç terim: geometrik', '“$x$, $x + 4$, $x + 12$ geometrik dizinin ardışık terimleri”', 'Ortadakinin **karesi**, komşularının çarpımına eşit.', 'Aritmetikteki gibi iki katını yazmak.', (rng) => katSor(rng, 'orta')),
    kalip('carpim-esitligi', 'Çarpımda numaralar toplanır', '“Pozitif terimli geometrik dizide $a_4 \\cdot a_{10} = 144$ ise $a_7$ kaçtır?”', 'Numaraları topla: çarpım, ortadaki terimin **karesi** ya da küpüdür.', 'Aritmetikteki gibi ikiye bölmek; burada kök alınır.', (rng) => {
      const [m, g, v, k] = until(rng, () => [int(rng, 5, 16), int(rng, 1, 7), int(rng, 2, 15), pick(rng, [2, 2, 3])], ([x, y, z, w]) => y < x && (w === 2 || z <= 9)); const V = v ** k; const L = k === 3 ? [m - g, m, m + g] : [m - g, m + g];
      return quiz(rng, { stem: `Bütün terimleri pozitif olan bir geometrik dizide $${L.map(A).join(' \\cdot ')} = ${V}$ olduğuna göre, $${A(m)}$ kaçtır?`, right: v, valid: (x) => x > 0, wrong: [[val(rat(V, k)), `Çarpımda ${k === 2 ? 'ikiye' : 'üçe'} bölünmez, kök alınır.`], [V, null], [v * v, k === 3 ? 'Küpkök alınacak.' : null], [v + 1, null], [v - 1, null], [2 * v, null]], first: `$${L.join(' + ')} = ${k} \\cdot ${m}$.`, solution: [`$${L.map(A).join(' \\cdot ')} = ${A(m)}^${k}$.`.replace(/a_(\{\d+\}|\d)\^/, '(a_$1)^'), `$${A(m)} = ${v}$.`], data: { L, V, m } });
    }),
    kalip('geometrik-toplam', 'Geometrik toplam', '“İlk terimi $\\dfrac{1}{4}$, ortak çarpanı 3 olan dizinin ilk 6 teriminin toplamı kaçtır?”', '$S_n = a_1 \\cdot \\dfrac{r^n - 1}{r - 1}$.', '$r - 1$ ile bölmeyi unutmak.', (rng) => geoSor(rng, pick(rng, ['toplam', 'toplam', 'kac']))),
    kalip('toplam-orani', 'Toplamların oranı', '“Pozitif terimli geometrik dizide $S_8 = 82S_4$ ise $r$ kaçtır?”', 'İkinci grup, ilk grubun $r^n$ katı: $S_{2n} = S_n(1 + r^n)$.', '82’den 1 çıkarmayı unutmak.', (rng) => geoSor(rng, 'oran')),
    kalip('gunluk-kat', 'Her adımda aynı kat', '“243 cm’den bırakılan top her çarpmada $\\dfrac{2}{3}$ kadar yükseliyor”', 'Başlangıcı ve katı bul; katın **kaç kez** uygulandığını say.', 'Başlangıçtaki değeri de bir adım saymak.', (rng) => {
      const kind = pick(rng, ['top', 'top', 'yol', 'cogal']);
      if (kind === 'cogal') { const [a, t, k] = [int(rng, 3, 40), pick(rng, [10, 15, 20, 30]), int(rng, 4, 8)]; const right = a * 2 ** k; return quiz(rng, { stem: `Bir kültürdeki bakteri sayısı her ${t} dakikada 2 katına çıkıyor. Başlangıçta ${a} bakteri olduğuna göre, ${t * k} dakika sonra kaç bakteri olur?`, right, valid: (x) => x > 0, wrong: [[a * 2 ** (k - 1), `$${t * k} \\div ${t} = ${k}$ kez katlanır; bir eksik sayılmış.`], [a * 2 ** (k + 1), 'Bir kez fazla katlanmış.'], [2 * a * k, 'Üs yerine çarpım kullanılmış.'], [a + 2 ** k, 'Başlangıç sayısı eklenmiş; çarpılmalı.'], [right + a, null]], first: 'Kaç kez katlandığını bul.', solution: [`$${t * k} \\div ${t} = ${k}$ kez katlanıyor.`, `$${a} \\cdot 2^{${k}} = ${right}$.`], data: { kind, a, t, T: t * k } }); }
      const [[p, q], n, c] = until(rng, () => [pick(rng, [[1, 2], [2, 3], [1, 3], [3, 4], [2, 5], [3, 5]]), int(rng, 2, 5), pick(rng, [1, 1, 2, 3])], ([[, y], z, w]) => w * y ** z <= 1300); const h = (i) => c * p ** i * q ** (n - i); const R = `\\dfrac{${p}}{${q}}`; const open = `${h(0)} cm yükseklikten bırakılan bir top, yere her çarptığında bir önceki yüksekliğinin $${R}$ katı kadar yükseliyor.`;
      if (kind === 'yol') { const mid = total(range(1, n - 1).map(h)); const right = h(0) + 2 * mid; return quiz(rng, { stem: `${open} Top, yere ${n}. kez çarptığı ana kadar düşey doğrultuda toplam kaç cm yol alır?`, right, valid: (x) => x > 0, wrong: [[h(0) + mid, 'Ara yükseklikler hem çıkış hem iniş: iki kez sayılır.'], [2 * h(0) + 2 * mid, 'İlk düşüşün çıkışı yok; bir kez sayılır.'], [right + 2 * h(n), `${n}. çarpmadan sonrası da eklenmiş.`], [right - h(0), null], [right + h(1), null], [right + h(n), null]], first: 'İlk düşüş bir kez, ara yükseklikler ikişer kez.', solution: [`Ara yükseklikler: ${range(1, n - 1).map(h).join(', ')}.`, `$${h(0)} + 2 \\cdot ${n > 2 ? `(${range(1, n - 1).map(h).join(' + ')})` : h(1)} = ${right}$.`], data: { kind, H: h(0), p, q, n } }); }
      return quiz(rng, { stem: `${open} Top, yere ${n}. kez çarptıktan sonra kaç cm yükselir?`, right: h(n), valid: (x) => x > 0, wrong: [[h(n - 1), `Bu, ${n - 1}. çarpmadan sonraki yükseklik.`], [val(rat(h(n) * p, q)), `Kat ${n + 1} kez uygulanmış.`], [val(rat(h(0) * p, q * n)), 'Kuvvet yerine bölme yapılmış.'], [h(0) - h(n), null], [2 * h(n), null], [h(n) + 1, null]], first: `Kat ${n} kez uygulanıyor.`, solution: [`$${h(0)} \\cdot \\left(${R}\\right)^{${n}}$.`, `Sırayla ${range(1, n).map(h).join(', ')}.`], data: { kind, H: h(0), p, q, n } });
    }),
    kalip('sonsuz-yol', 'Durana kadar alınan yol', '“90 metreden bırakılan top durana kadar düşeyde kaç metre yol alır?”', 'İnişlerin toplamı $\\dfrac{H}{1 - r}$; çıkışlar bundan ilk düşüş kadar eksik.', 'Yalnız inişleri saymak ya da ilk düşüşü iki kez saymak.', (rng) => {
      const [[p, q], k] = [pick(rng, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]), int(rng, 4, 40)]; const H = (q - p) * k; const down = q * k; const right = 2 * down - H;
      return quiz(rng, { stem: `${H} metre yükseklikten bırakılan bir top, yere her çarptığında bir önceki yüksekliğinin $\\dfrac{${p}}{${q}}$ katı kadar yükseliyor. Top durana kadar düşey doğrultuda toplam kaç metre yol alır?`, right, valid: (x) => x > 0, wrong: [[down, 'Yalnız inişler toplanmış; çıkışlar da var.'], [2 * down, 'İlk düşüşün çıkışı yok; bir kez sayılır.'], [down - H, 'Yalnız çıkışlar toplanmış.'], [right + p, null], [right - q, null], [right + q, null]], first: 'Önce bütün inişleri topla.', solution: [`İnişler: $\\dfrac{${H}}{1 - \\frac{${p}}{${q}}} = ${down}$.`, `Çıkışlar ilk düşüş kadar eksik: $${down} - ${H} = ${down - H}$.`, `Toplam $${down} + ${down - H} = ${right}$.`], data: { H, p, q } });
    }),
    kalip('hem-hem', 'Hem aritmetik hem geometrik', '“$x + 2$, $y$, $3y - 12$ hem aritmetik hem geometrik dizinin ardışık terimleri”', 'Bütün terimler **aynıdır**: üçünü birbirine eşitle.', 'İki ayrı denklem kurup uzun hesaba girmek.', (rng) => {
      const [u, m, v, w] = until(rng, () => [int(rng, -9, 9), int(rng, 2, 4), int(rng, -12, 12), int(rng, 2, 20)], ([a, b, c, k]) => a && c && (k - c) % b === 0 && k !== a && k !== c); const [x, y] = [w - u, (w - v) / m];
      return quiz(rng, { stem: `$x ${signed(u)}$, $${lin(m, v, 'y')}$, $${w}$ sayıları, hem bir aritmetik dizinin hem de bir geometrik dizinin ardışık üç terimidir. Buna göre, $x + y$ kaçtır?`, right: x + y, wrong: [[2 * w, 'Terimler toplanmış; istenen $x + y$.'], [x, 'Bu, yalnız $x$.'], [y, 'Bu, yalnız $y$.'], [x - y, 'Toplam yerine fark alınmış.'], [x + y + 1, null], [x + y - 2, null]], first: `Üç terim de ${w}.`, solution: [`Hem eşit eklenen hem eşit çarpılan üçlü sabittir: hepsi ${w}.`, `$x = ${x}$, $y = ${y}$.`, `$x + y = ${x + y}$.`], data: { u, m, v, w } });
    }),
    kalip('fibonacci-terim', 'Fibonacci dizisi', '“1, 1, 2, 3, 5, 8, …; $F_7 + F_9$ kaçtır?”', 'Son iki terimi topla, sıradakini yaz; terimleri numaralandır.', 'Baştaki iki 1’i tek terim saymak.', (rng) => {
      const F = [0, 1]; while (F.length < 20) F.push(F.at(-1) + F.at(-2)); const kind = pick(rng, ['toplam', 'harf', 'merdiven']); const list = (n, change = {}) => range(1, n).map((k) => change[k] ?? F[k]).join(', '); const FN = (k) => `F_${k > 9 ? `{${k}}` : k}`;
      if (kind === 'harf') { const [i, j] = until(rng, () => [int(rng, 5, 9), int(rng, 7, 12)], ([x, y]) => y - x >= 2 && (F[x] + F[y]) % 2 === 0); const [a, b] = [(F[i] + F[j]) / 2, (F[j] - F[i]) / 2]; return quiz(rng, { stem: `Fibonacci dizisinin ilk terimleri sırayla $${list(j + 1, { [i]: 'a - b', [j]: 'a + b' })}, \\dots$ olduğuna göre, $a \\cdot b$ kaçtır?`, right: a * b, valid: (x) => x > 0, wrong: [[F[i] * F[j], 'Boşluklara gelen iki sayı çarpılmış; önce $a$ ile $b$ bulunmalı.'], [a + b, 'Bu, $a + b$.'], [a * a, null], [a * b + F[i], null], [2 * a * b, null]], first: 'Boş yerlere komşu iki terimin toplamını yaz.', solution: [`$a - b = ${F[i]}$, $a + b = ${F[j]}$.`, `Taraf tarafa topla: $2a = ${F[i] + F[j]}$, $a = ${a}$, $b = ${b}$.`, `$a \\cdot b = ${a * b}$.`], data: { kind, i, j } }); }
      if (kind === 'merdiven') { const n = int(rng, 6, 12); return quiz(rng, { stem: `Bir merdiven her adımda 1 ya da 2 basamak atlanarak çıkılıyor. 1 basamaklı merdiven 1, 2 basamaklı merdiven 2, 3 basamaklı merdiven 3 farklı şekilde çıkılabildiğine göre, ${n} basamaklı merdiven kaç farklı şekilde çıkılabilir?`, right: F[n + 1], valid: (x) => x > 0, wrong: [[F[n], `Bu, ${n - 1} basamaklı merdivenin sayısı.`], [F[n + 2], `Bu, ${n + 1} basamaklı merdivenin sayısı.`], [n, 'Örüntü 4 basamakta bozulur; 4 değil 5 yol var.'], [2 ** (n - 1), 'Her basamakta serbest seçim varmış gibi sayılmış.'], [F[n + 1] + 1, null]], first: 'Son adım ya 1 ya 2 basamak: iki öncekilerin toplamı.', solution: [`Son adım 1 ise önce ${n - 1}, 2 ise önce ${n - 2} basamak çıkılmıştır.`, `1, 2, 3, 5, 8, … dizisinin ${n}. terimi: ${F[n + 1]}.`], data: { kind, n } }); }
      const [p, q, minus] = until(rng, () => [int(rng, 5, 11), int(rng, 6, 14), rng() < 0.4], ([x, y]) => y > x + 1); const at = (x, y) => (minus ? y - x : x + y); return quiz(rng, { stem: `İlk iki terimi 1 olan, sonraki her terimi kendinden önceki iki terimin toplamına eşit olan Fibonacci dizisinde $${FN(q)} ${minus ? '-' : '+'} ${FN(p)}$ kaçtır?`, right: at(F[p], F[q]), valid: (x) => x > 0, wrong: [[at(F[p - 1], F[q - 1]), 'Numaralar bir eksik okunmuş.'], [at(F[p + 1], F[q + 1]), 'Baştaki iki 1, tek terim sayılmış.'], [minus ? F[q - p] : F[p + q > 19 ? 19 : p + q], 'Sıra numaralarıyla işlem yapılmış; değerlerle yapılmalı.'], [at(F[p], F[q]) + 1, null], [at(F[p], F[q]) + 5, null]], first: `Diziyi $${FN(q)}$ terimine kadar yaz.`, solution: [`${list(q)}.`, `$${F[q]} ${minus ? '-' : '+'} ${F[p]} = ${at(F[p], F[q])}$.`], data: { kind, p, q, minus } });
    }),
    kalip('sekil-sayi', 'Üçgensel ve karesel sayılar', '“1, 3, 6, 10, … üçgensel sayılar; $T_{12} - T_{10}$ kaçtır?”', 'Şekli satırlara ayır: üçgensel $1 + 2 + \\dots + n$, karesel $1 + 3 + \\dots + (2n - 1)$.', 'Üçgensel sayıyı $\\dfrac{n^2}{2}$ sanmak.', (rng) => {
      const kind = pick(rng, ['fark', 'ardisik', 'tek']); const F = (n) => (n * (n + 1)) / 2; const TN = (k) => `T_${k > 9 ? `{${k}}` : k}`;
      if (kind === 'ardisik') { const n = int(rng, 6, 25); return quiz(rng, { stem: `1, 3, 6, 10, … sayılarına üçgensel sayılar denir. Ardışık iki üçgensel sayının toplamı ${n * n} olduğuna göre, bu sayıların **büyüğü** kaçtır?`, right: F(n), valid: (x) => x > 0, wrong: [[F(n - 1), 'Bu, küçüğü.'], [n, 'Bu, büyüğün sıra numarası.'], [F(n + 1), null], [F(n) + 1, null], [F(n) - 2, null]], first: 'İki ardışık üçgen birleşince bir kare olur.', solution: [`$${n * n} = ${n}^2$: üçgenler ${n - 1}. ve ${n}. sayılar.`, `Büyüğü $\\dfrac{${n} \\cdot ${n + 1}}{2} = ${F(n)}$.`], data: { kind, K: n * n } }); }
      if (kind === 'tek') { const m = int(rng, 7, 30); return quiz(rng, { stem: `$1 + 3 + 5 + \\dots + ${2 * m - 1}$ toplamı kaçtır?`, right: m * m, valid: (x) => x > 0, wrong: [[(m - 1) ** 2, 'Bir terim eksik sayılmış.'], [(m + 1) ** 2, 'Bir terim fazla sayılmış.'], [m * (m + 1), 'Bu, ilk çift sayıların toplamı.'], [(2 * m - 1) ** 2, 'Son sayının karesi alınmış; terim sayısının karesi alınmalı.'], [m * m + m, null]], first: 'Kaç terim var?', solution: [`$2n - 1 = ${2 * m - 1}$ ise $n = ${m}$ terim.`, `İlk $n$ tek sayının toplamı $n^2$: $${m}^2 = ${m * m}$.`], data: { kind, last: 2 * m - 1 } }); }
      const [p, q] = until(rng, () => [int(rng, 6, 16), int(rng, 8, 22)], ([x, y]) => y - x >= 2 && y - x <= 6); return quiz(rng, { stem: `1’den $n$’ye kadar olan sayıların toplamına $n$. üçgensel sayı denir ve $T_n$ ile gösterilir. $${TN(q)} - ${TN(p)}$ kaçtır?`, right: F(q) - F(p), valid: (x) => x > 0, wrong: [[F(q - p), 'Sıra numaraları çıkarılmış; değerler çıkarılmalı.'], [F(q) - F(p) + p, `${p} sayısı da toplanmış.`], [F(q) - F(p) - q, `${q} sayısı unutulmuş.`], [F(q) - F(p) + 1, null], [F(q) - F(p) - 2, null], [F(q) - F(p) + 3, null]], first: 'Ortak kısım gider; hangi sayılar kalır?', solution: [`Kalan: $${range(p + 1, q).join(' + ')}$.`, `Toplam ${F(q) - F(p)}.`], data: { kind, p, q } });
    }),
    kalip('sekil-oruntusu', 'Kibrit çöpü örüntüsü', '“Yan yana altıgenler, komşular bir çöpü paylaşıyor; 10 altıgen için kaç çöp?”', 'Baştaki parçayı ayır: her yeni şekil **aynı sayıda** parça ekler.', 'Ortak kenarı iki kez saymak.', (rng) => {
      const [[k, name], n, back] = [pick(rng, [[3, 'üçgen'], [4, 'kare'], [5, 'beşgen'], [6, 'altıgen'], [8, 'sekizgen']]), int(rng, 8, 40), rng() < 0.5]; const g = k - 1; const N = g * n + 1; const open = `Kibrit çöpleriyle yan yana eş ${name}ler yapılıyor; komşu her iki ${name} bir çöpü ortak kullanıyor.`;
      if (back) return quiz(rng, { stem: `${open} ${N} çöple kaç ${name} yapılabilir?`, right: n, valid: (x) => x > 0, wrong: [[Math.floor(N / k), `Her ${name} için ${k} çöp sayılmış; ilkinden sonrakiler ${g} çöp ister.`], [n - 1, null], [n + 1, null], [n + 2, null], [n - 2, null]], first: 'Baştaki tek çöpü ayır.', solution: [`$${N} = 1 + ${g}n$.`, `$n = ${n}$.`], data: { k, N } });
      return quiz(rng, { stem: `${open} ${n} ${name} için kaç çöp gerekir?`, right: N, valid: (x) => x > 0, wrong: [[k * n, 'Ortak çöpler iki kez sayılmış.'], [g * n, 'Baştaki çöp unutulmuş.'], [N - g, 'Bir şekil eksik sayılmış.'], [N + g, null], [N + 1, null]], first: 'Baştaki tek çöpü ayır; sonra her şekil kaç çöp ekliyor?', solution: [`Baştaki 1 çöpten sonra her ${name} ${g} çöp ekler.`, `$1 + ${n} \\cdot ${g} = ${N}$.`], data: { k, n } });
    }),
    kalip('sigma-ac', 'Toplam sembolünü aç', '“$\\sum_{k=4}^{20} (3k - 2)$ kaçtır?”', 'Alt sınırı yaz, üst sınırı yaz: ilk ve son terim çıkar. Terim sayısı: üst − alt + 1.', 'Terim sayısını üst − alt almak.', (rng) => {
      const [p, q, a, b] = until(rng, () => [int(rng, 1, 5), int(rng, 8, 18), int(rng, 2, 6), int(rng, -6, 9)], ([, , , y]) => y); const src = lin(a, b, 'k'); const at = (k) => a * k + b; const m = q - p + 1; const ends = at(p) + at(q); const right = (m * ends) / 2; const half = (x) => (x % 2 ? null : x / 2);
      return quiz(rng, { stem: `$\\sum_{k=${p}}^{${q}} (${src})$ toplamı kaçtır?`, right, wrong: [[half((m - 1) * ends), `Terim sayısı $${q} - ${p} + 1 = ${m}$.`], [m * ends, 'Yarısı alınmamış.'], [p > 1 ? half(q * (at(1) + at(q))) : null, `Toplam $k = ${p}$ değerinden başlıyor.`], [right + a, null], [right - a, null], [right + 2 * a, null]], first: 'İlk ve son terimi yaz.', solution: [`İlk terim ${say(at(p))}, son terim ${say(at(q))}; $${q} - ${p} + 1 = ${m}$ terim.`, `Toplam $\\dfrac{${m} \\cdot ${ends}}{2} = ${right}$.`], data: { src, p, q } });
    }),
  ],
  real: [
    { code: 'AYT_Sayisal-0199', stop: 'adim', first: 'Bütün terimleri $r$ ile yaz: $a_1 = 3r$, her adımda $r$ ekle.', steps: ['$a_6 = 8r$, $a_2 = 4r$, $a_4 = 6r$.', '$8r = 24r^2$. Terimler farklı, yani $r \\neq 0$: $r = \\dfrac{1}{3}$.', '$a_{10} = 3r + 9r = 12r = 4$.'] },
    { code: 'AYT_Sayisal-0204', stop: 'adim', first: 'İlk terimler aynı. $a$’da 4 adım ile $b$’de 6 adım aynı yere çıkıyor.', steps: ['$a$’da 2 adım, $b$’de 3 adıma denk.', '$a_{11}$ için $a$’da 10 adım: $b$’de 15 adım.', '$k = 1 + 15 = 16$.'] },
    { code: 'AYT_Sayisal-0203', stop: 'orta', first: '$6 + 22 = 14 + 14$: $a_6 + a_{22} = 2a_{14}$.', steps: ['$a_{14} = 17$.', '$a_2 = 2a_1 + 1$ ise $d = a_1 + 1$, yani $a_1 = d - 1$.', '$a_{14} = d - 1 + 13d = 17$: $14d = 18$, $7d = 9$.', '$a_7 = d - 1 + 6d = 7d - 1 = 8$.'] },
    { code: 'AYT_Sayisal-0202', stop: 'kat', first: 'Hepsini $a_3$ ile yaz: $a_5 = a_3 r^2$, $a_7 = a_3 r^4$.', steps: ['$r^4 = r^2 + 12$; $r^2 = t$ de: $t^2 - t - 12 = 0$, $t = 4$.', 'Terimler pozitif: $r = 2$, $a_1 = \\dfrac{5}{2}$.', '$a_8 = \\dfrac{5}{2} \\cdot 2^7 = 320$.'] },
    { code: 'AYT_Sayisal-0206', stop: 'kat', first: 'Ortak çarpan $2 \\div \\dfrac{4}{3} = \\dfrac{3}{2}$; aritmetik dizinin farkı da bu.', steps: ['$b_7 = b_2 \\cdot r^5 = 2 \\cdot \\dfrac{243}{32} = \\dfrac{243}{16}$.', '$a_{11} = a_1 + 10 \\cdot \\dfrac{3}{2} = a_1 + 15$.', '$a_1 = \\dfrac{243 - 240}{16} = \\dfrac{3}{16}$.'] },
    { code: 'AYT_Sayisal-0200', stop: 'onceki', first: '$a_1 + a_2 + a_3 = a_2 + a_3 + a_4$ ise $a_4 = a_1$: dizi 3 terimde bir tekrar eder.', steps: ['$a_2 + a_3 + a_4 = 2 + 2 = 4$: her üçlünün toplamı 4.', '25 terim, 8 üçlü ve bir terim eder.', '$8 \\cdot 4 + a_{25} = 32 + a_1 = 32 + a_4 = 34$.'] },
    { code: 'AYT_Sayisal-0201', stop: 'onceki', first: '$n$ tekken çarpan $1 - \\dfrac{1}{2}$, çiftken $1 + \\dfrac{1}{2}$.', steps: ['$a_1$’den $a_5$’e 4 adım: $\\dfrac{1}{2}, \\dfrac{3}{2}, \\dfrac{1}{2}, \\dfrac{3}{2}$.', '$a_5 = \\dfrac{9}{16}a_1 = 18$.', '$a_1 = 32$.'] },
    { code: 'AYT_Sayisal-0205', first: '$n = 1, 2, 3, \\dots$ yaz, terimleri sırayla bul.', steps: ['$n = 1$: $0 - a_2 = 2$, $a_2 = -2$. $n = 2$: $-2 + a_3 = 4$, $a_3 = 6$.', '$n = 3$: $a_4 = -2$. $n = 4$: $a_5 = 18$. $n = 5$: $a_6 = -14$.', '$6 - 2 + 18 - 14 = 8$.'] },
    { code: 'AYT_Sayisal-0207', first: 'Farkları adım sayısıyla yaz: $a_{30} - a_{25} = 5r$, $a_{25} - a_8 = 17r$.', steps: ['$5r < 53$: $r$ en çok 10.', '$17r > 53$: $r$ en az 4.', '$4 + 5 + 6 + 7 + 8 + 9 + 10 = 49$.'] },
    { code: 'AYT_Sayisal-0208', first: 'İki eşitliği böl: $a_2 \\cdot a_3$ sadeleşir.', steps: ['$\\dfrac{a_4}{a_1} = 7$: $a_1 + 3d = 7a_1$, $d = 2a_1$.', 'Terimler $a_1, 3a_1, 5a_1, 7a_1, 9a_1$.', '$\\dfrac{a_3 a_4 a_5}{a_1 a_2 a_3} = \\dfrac{7 \\cdot 9}{3} = 21$: çarpım $2 \\cdot 21 = 42$.'] },
    { code: 'AYT_Sayisal-0209', first: 'Farkları yaz: $g_2 - g_1 = 12r$, $g_3 - g_2 = 18r$.', steps: ['Geometrik dizide ardışık farkların oranı da $r$: $r = \\dfrac{18}{12} = \\dfrac{3}{2}$.', 'Sıradaki fark $\\dfrac{3}{2} \\cdot 18r = 27r$: 27 adım daha.', '$k = 31 + 27 = 58$.'] },
  ],
};
