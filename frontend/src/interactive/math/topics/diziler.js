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

export default {
  id: 'diziler',
  scenes: {
    daire: { title: 'Noktaları birleştir, parçaları say', initial: { n: 3 } },
    merdiven: { title: 'Her adımda eşit ekle', initial: { a: 2, d: 3, p: 1, q: 4 } },
    cift: { title: 'Merdiven ve ters kopyası', initial: { a: 1, d: 2, n: 6, k: 1, ust: 0 }, smooth: ['ust'] },
    katla: { title: 'Her adımda aynı sayıyla çarp', initial: { a: 3, r: 2, p: 1, q: 4 } },
    kaydir: { title: 'Toplam ve onun katı', initial: { r: 2, n: 4, kay: 0, sil: false }, smooth: ['kay'] },
    satir: { title: 'Terimleri satırlara diz', initial: { k: 0, w: 4 } },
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
      check: (rng) => {
        const kind = pick(rng, ['sira', 'negatif', 'tam', 'olamaz']);
        if (kind === 'sira') { const [p, b, N] = until(rng, () => [int(rng, 2, 9), int(rng, -20, 20), int(rng, 6, 30)], ([x, y, z]) => y && x * z + y > z + 5); const V = p * N + b; return quiz(rng, { stem: `Genel terimi $a_n = ${lin(p, b)}$ olan dizide $a_k = ${V}$ olduğuna göre, $k$ kaçtır?`, right: N, valid: (x) => x > 0, wrong: [[p * V + b, `$n$ yerine ${V} yazılmış; ${V} sıra değil, değer.`], [(V + b) % p === 0 ? (V + b) / p : null, 'Sabit terimin işareti ters alınmış.'], [N + 1, null], [N - 1, null], [N + 2, null]], first: `$${lin(p, b)} = ${V}$ çöz.`, solution: [`$${coef(p, 'k')} = ${V - b}$.`, `$k = ${N}$.`], data: { kind, src: lin(p, b), V } }); }
        if (kind === 'negatif') { const [u, v] = until(rng, () => [int(rng, -3, 3), int(rng, 5, 12)], ([x, y]) => x + y !== 0 && y - x >= 4); const N = range(1, v - 1).filter((n) => n > u); const src = poly([u * v, -u - v, 1], 'n'); return quiz(rng, { stem: `Genel terimi $a_n = ${src}$ olan dizinin kaç terimi **negatiftir**?`, right: N.length, valid: (x) => x > 0, wrong: [[u < 1 ? v - u - 1 : null, 'Sıra numarası pozitif tam sayıdır; 0 ve negatifler sayılmaz.'], [u > 0 ? N.length + 2 : N.length + 1, 'Değeri 0 olan terim negatif değildir.'], [N.length - 1, null], [N.length + 3, null], [N.length + 4, null]], first: 'Çarpanlara ayır: iki kökün arası negatif.', solution: [`$${u ? `(${lin(1, -u)})` : 'n'}(${lin(1, -v)}) < 0$: $${u} < n < ${v}$.`, `$n$ pozitif tam sayı: ${N[0]}, …, ${N.at(-1)}; ${N.length} terim.`], data: { kind, src } }); }
        if (kind === 'tam') { const [c, m, K] = [int(rng, 1, 4), int(rng, 0, 3), pick(rng, [12, 16, 18, 20, 24, 30, 36])]; const D = range(1, K).filter((x) => K % x === 0); const X = D.filter((x) => x > m); const den = lin(1, m); const src = `\\dfrac{${lin(c, K + c * m)}}{${den}}`; return quiz(rng, { stem: `Genel terimi $a_n = ${src}$ olan dizinin kaç terimi **tam sayıdır**?`, right: X.length, valid: (x) => x > 0, wrong: [[m ? D.length : null, `$${den}$ en az ${m + 1} olur; ${D.filter((x) => x <= m).join(', ').replace(/, (\d)$/, ' ve $1')} $n$’yi pozitif yapmaz.`], [2 * D.length, 'Negatif bölenler de sayılmış; $n$ pozitif.'], [X.length - 1, null], [X.length + 2, null], [X.length + 3, null]], first: 'Payı paydaya böl: tam kısım ve kalan kesir.', solution: [`$a_n = ${c} + \\dfrac{${K}}{${den}}$.`, `$${den}$, ${ek(K, 'in')} böleni${m ? ` ve en az ${m + 1}` : ''}: ${X.join(', ')}. ${X.length} terim.`], data: { kind, src } }); }
        const [t, why] = pick(rng, BAD); return quiz(rng, { stem: 'Aşağıdakilerden hangisi bir dizinin genel terimi **olamaz**?', right: wrap(t), wrong: shuffle(rng, GOOD).slice(0, 4).map(([g, note]) => [wrap(g), note]), first: '$n = 1, 2, 3, \\dots$ sayılarının hepsinde tanımlı mı?', solution: [why, 'Dizide her sıra numarasının bir değeri olmalı.'], data: { kind } });
      },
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
      check: (rng) => {
        const kind = pick(rng, ['ucuncu', 'ucuncu', 'yerlestir', 'kacinci']);
        if (kind === 'yerlestir') { const [a, d, m] = until(rng, () => [int(rng, -6, 14), int(rng, -7, 9), int(rng, 3, 9)], ([, y]) => Math.abs(y) > 1); const b = a + (m + 1) * d; return quiz(rng, { stem: `${say(a)} ile ${say(b)} arasına, hepsi birlikte aritmetik dizi oluşturacak şekilde ${m} sayı yerleştiriliyor. Dizinin ortak farkı kaçtır?`, right: d, wrong: [[val(rat(b - a, m)), `Arada ${m} sayı varsa ${m + 1} adım var.`], [val(rat(b - a, m + 2)), 'Terim sayısına bölünmüş; adım sayısına bölünecek.'], [-d, 'İşaret ters: sondan başa hesaplanmış.'], [d + 1, null], [d - 1, null]], first: `${m} sayı yerleşince kaç adım olur?`, solution: [`${m + 1} adımda ${say(a)} sayısından ${say(b)} sayısına varılıyor.`, `$d = \\dfrac{${b} - ${par(a)}}{${m + 1}} = ${d}$.`], data: { kind, a, b, m } }); }
        if (kind === 'kacinci') { const [a, d, N] = [int(rng, 3, 20), pick(rng, [2, 3, 4, 5, 6, 7, 8, -2, -3, -4]), int(rng, 10, 40)]; const V = a + (N - 1) * d; return quiz(rng, { stem: `İlk terimi ${a}, ortak farkı ${say(d)} olan aritmetik dizide $a_k = ${V}$ olduğuna göre, $k$ kaçtır?`, right: N, valid: (x) => x > 0, wrong: [[N - 1, `${N - 1}, atılan adım sayısı; sıra numarası bir fazlası.`], [N + 1, null], [N + 2, null], [N - 2, null], [N + 3, null]], first: 'Önce kaç adım atıldığını bul.', solution: [`$\\dfrac{${V} - ${a}}{${tex(d)}} = ${N - 1}$ adım.`, `$k = 1 + ${N - 1} = ${N}$.`], data: { kind, a, d, V } }); }
        const [a, d, p, q, s] = until(rng, () => [int(rng, -9, 15), int(rng, -6, 8), int(rng, 2, 8), int(rng, 5, 16), int(rng, 1, 30)], ([, y, i, j, k]) => y && j - i >= 2 && (k > j + 1 || k < i - 1)); const at = (k) => a + (k - 1) * d; const g = s - q;
        return quiz(rng, { stem: `Bir aritmetik dizide $${A(p)} = ${at(p)}$ ve $${A(q)} = ${at(q)}$ olduğuna göre, $${A(s)}$ kaçtır?`, right: at(s), wrong: [[at(s + p - 1), `${p}. terim, ilk terim gibi kullanılmış.`], [at(s + 1), 'Bir adım fazla ya da eksik sayılmış.'], [at(s - 1), 'Bir adım fazla ya da eksik sayılmış.'], [at(q) - g * d, 'Yön ters: geri gidilecek yerde ileri gidilmiş ya da tersi.'], [at(s) + 2 * d, null]], first: `${p}. terimden ${q}. terime ${q - p} adım var.`, solution: [`${q - p} adımdaki değişim $${at(q)} - ${par(at(p))} = ${at(q) - at(p)}$: $d = ${d}$.`, `$${A(s)} = ${A(q)} ${g > 0 ? '+' : '-'} ${Math.abs(g)}d = ${at(s)}$.`], data: { kind, p, q, s, vp: at(p), vq: at(q) } });
      },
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
      check: (rng) => {
        const kind = pick(rng, ['orta', 'cift', 'toplam']);
        if (kind === 'toplam') { const [a, d, n] = [int(rng, 1, 9), pick(rng, [2, 3, 4, 5, 6, -1, -2]), int(rng, 8, 20)]; const last = a + (n - 1) * d; const right = (n * (a + last)) / 2; return quiz(rng, { stem: `İlk terimi ${a}, ortak farkı ${say(d)} olan aritmetik dizinin ilk ${n} teriminin toplamı kaçtır?`, right, wrong: [[(n * n * d) % 2 ? null : (n * (2 * a + n * d)) / 2, 'Son terim $a_1 + nd$ alınmış; doğrusu $a_1 + (n - 1)d$.'], [n * (a + last), 'Dikdörtgenin tamamı bulunmuş; yarısı alınmalı.'], [last, 'Bu, son terim; toplam değil.'], [right + d, null], [right - n, null]], first: `Önce ${n}. terimi bul.`, solution: [`$${A(n)} = ${a} + ${n - 1} \\cdot ${par(d)} = ${last}$.`, `$${S(n)} = \\dfrac{${n} \\cdot (${a} ${signed(last)})}{2} = ${right}$.`], data: { kind, a, d, n } }); }
        if (kind === 'cift') { const [n, p, T] = until(rng, () => [int(rng, 9, 30), int(rng, 2, 9), int(rng, 7, 40)], ([x, y, z]) => x + 1 - y > y && (x * z) % 2 === 0); const q = n + 1 - p; const right = (n * T) / 2; return quiz(rng, { stem: `Bir aritmetik dizide $${A(p)} + ${A(q)} = ${T}$ olduğuna göre, ilk ${n} terimin toplamı kaçtır?`, right, valid: (x) => x > 0, wrong: [[n * T, 'Dikdörtgenin tamamı bulunmuş; yarısı alınmalı.'], [((n - 1) * T) / 2, `${n} terim var; ${n - 1} alınmış.`], [((n + 1) * T) / 2, `${n} terim var; ${n + 1} alınmış.`], [right + T, null], [right - T, null]], first: `$${p} + ${q} = 1 + ${n}$.`, solution: [`$a_1 + ${A(n)} = ${A(p)} + ${A(q)} = ${T}$.`, `$${S(n)} = \\dfrac{${n} \\cdot ${T}}{2} = ${right}$.`], data: { kind, p, q, n, T } }); }
        const [m, g, v] = until(rng, () => [int(rng, 5, 16), int(rng, 2, 8), int(rng, 5, 40)], ([x, y]) => y < x); const T = 2 * v; return quiz(rng, { stem: `Bir aritmetik dizide $${A(m - g)} + ${A(m + g)} = ${T}$ olduğuna göre, $${A(m)}$ kaçtır?`, right: v, valid: (x) => x > 0, wrong: [[T, 'İki terimin toplamı, ortadakinin **2 katı**.'], [v % 2 === 0 ? v / 2 : null, 'İki kez yarıya bölünmüş.'], [v + 1, null], [v - 1, null], [v + 2, null]], first: `$${m}$, $${m - g}$ ile $${m + g}$ sayılarının tam ortası.`, solution: [`$${A(m - g)} + ${A(m + g)} = 2${A(m)}$.`, `$${A(m)} = ${v}$.`], data: { kind, p: m - g, q: m + g, m, T } });
      },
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
      check: (rng) => {
        const kind = pick(rng, ['ucuncu', 'ucuncu', 'orta', 'yerlestir']);
        if (kind === 'orta') { const [g, r] = until(rng, () => [int(rng, 1, 16), pick(rng, [rat(2), rat(3), rat(4), rat(3, 2), rat(5, 2), rat(1, 2)])], ([x, y]) => (x * y.n * y.n) % (y.d * y.d) === 0 && !(x === 1 && y.n === 2)); const y = (g * r.n) / r.d; const z = (y * r.n) / r.d; const [u, v] = [y - g, z - g]; return quiz(rng, { stem: `$x$, $x ${signed(u)}$, $x ${signed(v)}$ sayıları, bu sırayla bir geometrik dizinin ardışık üç terimidir. Buna göre, $x$ kaçtır?`, right: g, wrong: [[y, 'Bu, ortadaki terim.'], [z, 'Bu, üçüncü terim.'], [-g, 'İşaret hatası.'], [g + 1, null], [g + 2, null]], first: 'Ortadakinin karesi, komşularının çarpımı.', solution: [`$(x ${signed(u)})^2 = x(x ${signed(v)})$.`, `$x^2$ sadeleşir: $${coef(2 * u, 'x')} + ${u * u} = ${coef(v, 'x')}$, $x = ${g}$.`], data: { kind, u, v } }); }
        if (kind === 'yerlestir') { const [a, r, m] = until(rng, () => [int(rng, 1, 7), int(rng, 2, 5), int(rng, 2, 5)], ([x, y, z]) => x * y ** (z + 1) < 3500); const b = a * r ** (m + 1); return quiz(rng, { stem: `${a} ile ${b} arasına, hepsi birlikte pozitif terimli bir geometrik dizi oluşturacak şekilde ${m} sayı yerleştiriliyor. Dizinin ortak çarpanı kaçtır?`, right: r, valid: (x) => x > 0, wrong: [[m + 1, 'Bu, çarpış sayısı; ortak çarpan değil.'], [b / a, `Oranın tamamı; ${m + 1} çarpışa dağıtılmalı.`], [r * r, null], [r + 1, null], [r + 2, null]], first: `${m} sayı yerleşince ${m + 1} çarpış olur.`, solution: [`$r^{${m + 1}} = \\dfrac{${b}}{${a}} = ${b / a}$.`, `$r = ${r}$.`], data: { kind, a, b, m } }); }
        const [r, c, p, i, j] = until(rng, () => [pick(rng, [2, 2, 3, 0.5]), int(rng, 1, 7), int(rng, 2, 5), int(rng, 2, 4), int(rng, 1, 3)], ([x, y, , z, w]) => y * Math.max(x, 1 / x) ** (z + w) < 2500); const start = r < 1 ? c * 2 ** (i + j) : c; const at = (k) => start * r ** (k - p); const [q, s] = [p + i, p + i + j]; const step = (at(q) - at(p)) / i; const R = r < 1 ? rat(1, 2) : rat(r);
        return quiz(rng, { stem: `Bütün terimleri pozitif olan bir geometrik dizide $${A(p)} = ${at(p)}$ ve $${A(q)} = ${at(q)}$ olduğuna göre, $${A(s)}$ kaçtır?`, right: at(s), valid: (x) => x > 0, wrong: [[Number.isInteger(step) ? at(q) + j * step : null, 'Fark sabit sanılmış; sabit olan oran.'], [at(s + 1), 'Bir çarpış fazla yapılmış.'], [at(s - 1), 'Bir çarpış eksik yapılmış.'], [at(s + 2), null], [at(s) + at(p), null]].map(([x, note]) => [x === null || Number.isInteger(x) ? x : rat(Math.round(x * 16), 16), note]), first: 'İki terimi böl.', solution: [`$\\dfrac{${A(q)}}{${A(p)}} = r^${i} = ${tex(power(R, i))}$, $r = ${tex(R)}$.`, `$${A(s)} = ${A(q)} \\cdot r${j > 1 ? `^${j}` : ''} = ${at(s)}$.`], data: { kind, p, q, s, vp: at(p), vq: at(q) } });
      },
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
      check: (rng) => {
        const kind = pick(rng, ['toplam', 'toplam', 'oran', 'kac']);
        if (kind === 'oran') { const [r, n] = until(rng, () => [int(rng, 2, 6), int(rng, 2, 6)], ([x, y]) => x ** y <= 700); const K = r ** n + 1; return quiz(rng, { stem: `Bütün terimleri pozitif olan bir geometrik dizide ilk $n$ terimin toplamı $S_n$ ile gösterilsin. $\\dfrac{${S(2 * n)}}{${S(n)}} = ${K}$ olduğuna göre, dizinin ortak çarpanı kaçtır?`, right: r, valid: (x) => x > 0, wrong: [[K - 1, `$r^{${n}} = ${K - 1}$ bulunmuş; ortak çarpan $r$.`], [n, null], [r + 1, null], [r + 2, null], [2 * r, null]], first: `$\\dfrac{r^{${2 * n}} - 1}{r^{${n}} - 1}$ yaz; pay, iki kare farkı.`, solution: [`$\\dfrac{(r^{${n}} - 1)(r^{${n}} + 1)}{r^{${n}} - 1} = r^{${n}} + 1 = ${K}$.`, `$r^{${n}} = ${K - 1}$, $r = ${r}$.`], data: { kind, n, K } }); }
        const [a, r, n] = until(rng, () => [int(rng, 1, 6), int(rng, 2, 4), int(rng, 4, 9)], ([x, y, z]) => (x * (y ** z - 1)) / (y - 1) < 2100); const sum = (a * (r ** n - 1)) / (r - 1);
        if (kind === 'kac') return quiz(rng, { stem: `İlk terimi ${a}, ortak çarpanı ${r} olan geometrik dizinin ilk $n$ teriminin toplamı ${sum} olduğuna göre, $n$ kaçtır?`, right: n, valid: (x) => x > 0, wrong: [[n - 1, null], [n + 1, `$${r}^{${n + 1}} = ${r ** (n + 1)}$ olurdu.`], [n + 2, null], [n - 2, null], [n + 3, null]], first: 'Toplam formülünde $r^n$’yi yalnız bırak.', solution: [`$${a} \\cdot \\dfrac{${r}^n - 1}{${r - 1}} = ${sum}$, $${r}^n = ${r ** n}$.`, `$n = ${n}$.`], data: { kind, a, r, sum } });
        return quiz(rng, { stem: `İlk terimi ${a}, ortak çarpanı ${r} olan geometrik dizinin ilk ${n} teriminin toplamı kaçtır?`, right: sum, valid: (x) => x > 0, wrong: [[r > 2 ? a * (r ** n - 1) : null, `$r - 1 = ${r - 1}$ sayısına bölünmemiş.`], [(a * (r ** (n - 1) - 1)) / (r - 1), `Üs ${n} olmalı; ${n - 1} alınmış.`], [a * r ** (n - 1), 'Bu, son terim; toplam değil.'], [sum + a, null], [a * r ** n, null]], first: 'Katını al, çıkar: uçlar kalır.', solution: [`$${r}S - S = ${a > 1 ? `${a} \\cdot ` : ''}${r}^{${n}} - ${a} = ${a * r ** n - a}$.`, `$S = ${r > 2 ? `\\dfrac{${a * r ** n - a}}{${r - 1}} = ` : ''}${sum}$.`], data: { kind, a, r, n } });
      },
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
      check: (rng) => {
        const kind = pick(rng, ['fark', 'uclu', 'uclu', 'parcali', 'parcali']);
        if (kind === 'fark') { const [x, y] = until(rng, () => [int(rng, -6, 9), int(rng, -6, 9)], ([p, q]) => p && q && p !== q && p !== -q && q !== 2 * p && p !== 2 * q); const N = int(rng, 20, 120); const C = [x, y, y - x, -x, -y, x - y]; const at = (n) => C[(n + 599) % 6]; return quiz(rng, { stem: `$a_1 = ${x}$, $a_2 = ${y}$ ve her pozitif tam sayı $n$ için $a_{n+2} = a_{n+1} - a_n$ olduğuna göre, $${A(N)}$ kaçtır?`, right: at(N), wrong: [[at(N + 1), 'Kalan bir fazla okunmuş.'], [at(N - 1), 'Kalan bir eksik okunmuş.'], [-at(N), 'Periyot 3 alınmış; üç adımda işaret değişir.'], [at(N + 2), null], [at(N + 4), null]], first: 'İlk 8 terimi yaz.', solution: [`${C.map((v) => say(v)).join(', ')}, sonra yine ${say(x)}, ${say(y)}: periyot 6.`, `$${N} = ${Math.floor(N / 6)} \\cdot 6 + ${N % 6}$: ${N % 6 || 6}. terim, ${say(at(N))}.`], data: { kind, x, y, N } }); }
        if (kind === 'uclu') { const [x, y, z] = until(rng, () => [int(rng, -5, 12), int(rng, -5, 12), int(rng, -5, 12)], ([p, q, r]) => p !== q && q !== r && p !== r && p * q * r !== 0 && p + q + r > 0); const C = [x, y, z]; const T = x + y + z; const [p, q, N] = until(rng, () => [int(rng, 1, 6), int(rng, 5, 14), int(rng, 20, 100)], ([i, j, k]) => i < j && i % 3 !== j % 3 && (k % 3) !== (i % 3)); const at = (n) => C[(n - 1) % 3]; const ask = rng() < 0.5; const [g, r] = [Math.floor(N / 3), N % 3]; const sum = total(range(1, N).map(at));
          if (ask && r) return quiz(rng, { stem: `Herhangi ardışık üç teriminin toplamı ${T} olan bir $(a_n)$ dizisinde $${A(p)} = ${at(p)}$ ve $${A(q)} = ${at(q)}$ olduğuna göre, ilk ${N} terimin toplamı kaçtır?`, right: sum, wrong: [[g * T, `${g} üçlünün dışında ${r} terim daha var.`], [(g + 1) * T, `${g + 1}. üçlü tamamlanmıyor.`], [sum + at(1), null], [sum - at(2), null], [sum + at(3), null]], first: 'Dizi 3 terimde bir tekrar eder.', solution: [`Terimler: $a_1 = ${x}$, $a_2 = ${y}$, $a_3 = ${z}$, sonra baştan.`, `$${N} = ${g} \\cdot 3 + ${r}$: $${g} \\cdot ${T} ${signed(x)}${r === 2 ? ` ${signed(y)}` : ''} = ${sum}$.`], data: { kind, T, p, q, vp: at(p), vq: at(q), N, ask: 'toplam' } });
          return quiz(rng, { stem: `Herhangi ardışık üç teriminin toplamı ${T} olan bir $(a_n)$ dizisinde $${A(p)} = ${at(p)}$ ve $${A(q)} = ${at(q)}$ olduğuna göre, $${A(N)}$ kaçtır?`, right: at(N), wrong: [...C.filter((v) => v !== at(N)).map((v) => [v, 'Kalanı farklı olan terim alınmış.']), [T, 'Bu, üç terimin toplamı.'], [at(N) + 2, null], [at(N) - 1, null]], first: 'Dizi 3 terimde bir tekrar eder.', solution: [`$${p}$, $${q}$ ve $${N}$ sayılarını 3’e böl: kalanlar ${p % 3}, ${q % 3}, ${N % 3}.`, N % 3 === q % 3 ? `$${A(N)}$ ile $${A(q)}$ aynı: ${say(at(N))}.` : `$${A(N)} = ${T} - ${par(at(p))} - ${par(at(q))} = ${at(N)}$.`], data: { kind, T, p, q, vp: at(p), vq: at(q), N, ask: 'terim' } }); }
        const [a, c, e, N, back] = until(rng, () => [int(rng, 1, 9), pick(rng, [2, 2, 3]), pick(rng, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), int(rng, 5, 7), rng() < 0.4], ([x, y, z]) => x * y + z !== x); const go = (from, odd) => range(1, N - 1).reduce((v, n) => ((n % 2 === 1) === odd ? c * v : v + e), from); const end = go(a, true); const lines = [`$n$ tek ise $a_{n+1} = ${c}a_n$`, `$n$ çift ise $a_{n+1} = a_n ${signed(e)}$`];
        return quiz(rng, { stem: '$(a_n)$ dizisi her pozitif tam sayı $n$ için', lines, ask: `koşullarını sağlıyor. $${back ? A(N) : 'a_1'} = ${back ? end : a}$ olduğuna göre, $${back ? 'a_1' : A(N)}$ kaçtır?`, right: back ? a : end, wrong: back ? [[a + 1, null], [a + 2, null], [a - 1, null], [2 * a, null], [a + 3, null]] : [[go(a, false), 'Tek ile çift yer değiştirmiş.'], [N % 2 === 0 ? end + e : c * end, 'Bir adım fazla atılmış.'], [N % 2 === 0 ? end / c : null, 'Bir adım eksik atılmış.'], [end + c, null], [end - e, null]], first: back ? 'Sondan başa git: çarpma bölme olur, toplama çıkarma.' : `$a_1$’den $${A(N)}$ terimine ${N - 1} adım; her adımda $n$ tek mi çift mi, bak.`, solution: [`Terimler: ${range(1, N).map((k) => say(range(1, k - 1).reduce((v, n) => (n % 2 ? c * v : v + e), a))).join(', ')}.`, `$${back ? 'a_1' : A(N)} = ${back ? a : end}$.`], data: { kind, c, e, N, back, v: back ? end : a } });
      },
    },
  ],
  patterns: [
    {
      id: 'iki-kosul', title: 'İki koşul, iki bilinmeyen', exam: 'AYT',
      see: '“Aritmetik dizide $a_3 + a_9 = 30$ ve $a_8 - a_5 = 12$ ise $a_{15}$ kaçtır?”',
      move: 'Farkta ilk terim gider, $d$ kalır; bölmede ilk terim gider, $r$ kalır. Önce onu bul.',
      trap: 'Adım sayısını yanlış yazmak: $a_8 - a_5 = 3d$.',
      make: (rng) => {
        if (rng() < 0.4) { const [a, r, k, u] = until(rng, () => [int(rng, 1, 6), pick(rng, [2, 2, 3, 4]), int(rng, 1, 3), int(rng, 1, 6)], ([x, y, z, w]) => x * (1 + y) * y ** z < 900 && x * y ** (w - 1) < 1200); const [P, Q] = [a * (1 + r), a * (1 + r) * r ** k]; const right = a * r ** (u - 1); return quiz(rng, { stem: `Bütün terimleri pozitif olan bir geometrik dizide $a_1 + a_2 = ${P}$ ve $${A(1 + k)} + ${A(2 + k)} = ${Q}$ olduğuna göre, $${A(u)}$ kaçtır?`, right, valid: (x) => x > 0, wrong: [[right * r, 'Bir çarpış fazla yapılmış.'], [u > 1 ? right / r : null, 'Bir çarpış eksik yapılmış.'], [r, 'Bu, ortak çarpan.'], [right + a, null], [right + r, null]], first: `İkinci eşitlik birincinin $r${k > 1 ? `^${k}` : ''}$ katı: taraf tarafa böl.`, solution: [`$r${k > 1 ? `^${k}` : ''} = \\dfrac{${Q}}{${P}} = ${r ** k}$, $r = ${r}$.`, `$a_1(1 + ${r}) = ${P}$, $a_1 = ${a}$.`, `$${A(u)} = ${right}$.`], data: { geo: true, k, P, Q, u } }); }
        const [a, d, p, q, t, s, u] = until(rng, () => [int(rng, -8, 12), int(rng, -5, 7), int(rng, 1, 6), int(rng, 5, 14), int(rng, 2, 8), int(rng, 4, 14), int(rng, 1, 25)], ([, y, i, j, k, l, m]) => y && j > i && l - k >= 2 && ![i, j, k, l].includes(m)); const at = (k) => a + (k - 1) * d; const T = at(p) + at(q);
        return quiz(rng, { stem: `Bir aritmetik dizide $${A(p)} + ${A(q)} = ${T}$ ve $${A(s)} - ${A(t)} = ${at(s) - at(t)}$ olduğuna göre, $${A(u)}$ kaçtır?`, right: at(u), wrong: [[at(u + 1), 'Bir adım fazla ya da eksik sayılmış.'], [at(u - 1), 'Bir adım fazla ya da eksik sayılmış.'], [at(u) + 2 * d, null], [at(u) - 2 * d, null], [at(u) + 3 * d, null]], first: `$${A(s)} - ${A(t)} = ${s - t}d$.`, solution: [`$${s - t}d = ${at(s) - at(t)}$, $d = ${d}$.`, `$${A(p)} + ${A(q)} = 2a_1 + ${p + q - 2}d = ${T}$: $a_1 = ${a}$.`, `$${A(u)} = ${a}${u > 1 ? ` + ${u - 1} \\cdot ${par(d)} = ${at(u)}` : ''}$.`], data: { p, q, T, s, t, D: at(s) - at(t), u } });
      },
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
      make: (rng) => {
        if (rng() < 0.3) { const [m, a, N] = [pick(rng, [1, 2]), int(rng, 2, 8), int(rng, 8, 30)]; const f = (k) => (m === 1 ? a * k : (a * k * (k + 1)) / 2); return quiz(rng, { stem: `$a_1 = ${a}$ ve her pozitif tam sayı $n$ için $a_{n+1} = \\dfrac{n + ${m}}{n} \\cdot a_n$ olduğuna göre, $${A(N)}$ kaçtır?`, right: f(N), valid: (x) => x > 0, wrong: [[f(N + 1), 'Bir çarpan fazla alınmış.'], [f(N - 1), 'Bir çarpan eksik alınmış.'], [N > a ? N : null, m === 1 ? '$a_1$ ile çarpılmamış.' : null], [f(N) + a, null], [f(N) + N, null]], first: 'Çarpanları yan yana yaz; paylar sonraki paydalarla sadeleşir.', solution: [`$${A(N)} = ${a} \\cdot \\dfrac{${1 + m}}{1} \\cdot \\dfrac{${2 + m}}{2} \\cdots \\dfrac{${N - 1 + m}}{${N - 1}}$.`, m === 1 ? `Kalan: $${a} \\cdot ${N} = ${f(N)}$.` : `Kalan: $${a} \\cdot \\dfrac{${N} \\cdot ${N + 1}}{2} = ${f(N)}$.`], data: { m, a, N } }); }
        const [a, p, b, N] = until(rng, () => [int(rng, -5, 12), int(rng, 1, 4), int(rng, -5, 6), int(rng, 8, 25)], ([x]) => x); const f = (k) => a + (p * k * (k - 1)) / 2 + b * (k - 1); const src = lin(p, b);
        return quiz(rng, { stem: `$a_1 = ${a}$ ve her pozitif tam sayı $n$ için $a_{n+1} - a_n = ${src}$ olduğuna göre, $${A(N)}$ kaçtır?`, right: f(N), wrong: [[f(N + 1), `Bir fark fazla eklenmiş; ${N - 1} fark var.`], [f(N) - a, '$a_1$ eklenmemiş.'], [f(N - 1), 'Bir fark eksik eklenmiş.'], [f(N) + p, null], [f(N) - p, null]], first: `$n = 1$’den $n = ${N - 1}$ değerine kadar yaz, alt alta topla.`, solution: [`$${A(N)} - a_1$, $n = 1, \\dots, ${N - 1}$ için $${src}$ değerlerinin toplamı.`, `$${p === 1 ? '' : `${p} \\cdot `}\\dfrac{${N - 1} \\cdot ${N}}{2}${b ? ` ${b < 0 ? '-' : '+'} ${N - 1}${Math.abs(b) > 1 ? ` \\cdot ${Math.abs(b)}` : ''}` : ''} = ${f(N) - a}$.`, `$${A(N)} = ${a} ${signed(f(N) - a)} = ${f(N)}$.`], data: { a, src, N } });
      },
    },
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
