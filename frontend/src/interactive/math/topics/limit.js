import { coef, ek, gcd, int, pick, plug, poly, polyAt, polyMul, quiz, range, rat, say, shuffle, signed, statements, tex, until } from '../make.js';

/** Limit işareti: LIM(2) iki yandan, LIM(2, '-') soldan, LIM(2, '+') sağdan. */
export const LIM = (a, side = '') => `\\lim\\limits_{x \\to ${a}${side ? `^{${side}}` : ''}}`;
/** Büyüteç sahnesi: x = 2’de tanımsız üç kural; f, 2 dışındaki değerler; m, 2’deki eğim. */
export const HOLES = [
  { name: '\\dfrac{x^2 - 4}{x - 2}', f: (x) => x + 2, L: 4, m: 1 },
  { name: '\\dfrac{x^2 - 5x + 6}{x - 2}', f: (x) => x - 3, L: -1, m: 1 },
  { name: '\\dfrac{x^3 - 8}{x - 2}', f: (x) => x * x + 2 * x + 4, L: 12, m: 6 },
];
/** Sadeleştirme sahnesi: paydası x − 2 olan, x = 2’de 0/0 veren üç kesir. */
export const ZEROS = [
  { name: 'x^2 - 4', other: 'x + 2', rest: 'x + 2', f: (x) => x + 2 },
  { name: 'x^2 - 4x + 4', other: 'x − 2', rest: 'x - 2', f: (x) => x - 2 },
  { name: '5x - 10', other: '5', rest: '5', f: () => 5 },
];
/** (x² + ax + b)/(x − 2) kesrinin x = 2’deki payı. */
export const top = ({ a, b }) => 4 + 2 * a + b;

const val = (r) => (r.d === 1 ? r.n : r);
const lin = (k, n) => poly([n, k]);
/** Parçalı fonksiyon: satırlar [ifade, koşul]. */
export const cases = (L) => `\\begin{cases} ${L.map(([p, when]) => `${p}, & ${when}`).join(' \\\\ ')} \\end{cases}`;
const par = (v) => (v < 0 ? `(${tex(v)})` : tex(v));
/** (x − a) çarpanı. */
const root = (a) => (a ? `(${lin(1, -a)})` : 'x');
const factor = (c) => (c.length === 1 ? tex(c[0]) : `(${poly(c)})`);
/** Kopuk yerleri olan kırık çizgi grafiği. P: [x, soldan, sağdan, değer]; değer yoksa null. Plot öğeleri. */
export const broken = (start, P, end, color = 'blue') => {
  const tip = [start, ...P.flatMap(([x, l, r]) => [[x, l], [x, r]]), end]; const lines = range(0, P.length).map((i) => ({ type: 'poly', points: [tip[2 * i], tip[2 * i + 1]], color, width: 3 }));
  return [...lines, ...P.flatMap(([x, l, r, v]) => (l === r && v === l ? [] : [...[...new Set([l, r])].filter((y) => y !== v).map((y) => ({ type: 'point', x, y, color, r: 6, hollow: true })), ...(v === null ? [] : [{ type: 'point', x, y: v, color, r: 6 }])]))];
};
/** Kopuk yerlerin ekran okuyucu metni. */
export const told = (P) => P.map(([x, l, r, v]) => `x = ${say(x)}: soldan ${say(l)}, sağdan ${say(r)}, ${v === null ? 'değer yok' : `değer ${say(v)}`}`).join('; ');
/** Kareli zeminde soru şekli. */
export const frame = (x, items, ariaLabel) => ({ x, y: [-3, 6], xTickStep: 1, yTickStep: 1, xLabel: 'x', yLabel: 'y', height: 290, items, ariaLabel });

/** Tek bilgi lim f = L iken hangi öncüller her zaman doğru? */
const limitYargi = (rng) => {
  const [a, L] = until(rng, () => [int(rng, 1, 6), int(rng, -5, 9)], ([, y]) => y !== 0);
  const pool = [
    ['deger', `$f(${a}) = ${L}$`, false, 'Limit, noktadaki değere bakmaz; $f(' + a + ')$ başka bir sayı olabilir.'],
    ['tanim', `$f$ fonksiyonu $x = ${a}$ noktasında tanımlıdır.`, false, 'Grafikte orada delik olabilir; limit yine vardır.'],
    ['nokta', `$f(${tex(a + 0.001)}) = ${L}$`, false, 'Yakındaki değer, limite yakın olur; eşit olması gerekmez.'],
    ['sol', `$${LIM(a, '-')} f(x) = ${L}$`, true, 'Limit varsa iki yandan da aynı sayıya yaklaşılır.'],
    ['esit', `$${LIM(a, '-')} f(x) = ${LIM(a, '+')} f(x)$`, true, 'Limit varsa soldan ve sağdan limitler eşittir.'],
    ['yakin', `$x \\neq ${a}$ sayısı ${ek(a, 'e')} yeterince yakın seçilirse $f(x)$ ile ${say(L)} arasındaki fark 0,01’den küçük olur.`, true, 'Limit tam olarak bunu söyler: fark istenildiği kadar küçültülebilir.'],
  ];
  const three = until(rng, () => shuffle(rng, pool).slice(0, 3), (l) => l.some((c) => c[2]) && l.some((c) => !c[2]));
  return statements(rng, { stem: `Bir $f$ fonksiyonu için $${LIM(a)} f(x) = ${L}$ olduğuna göre,`, items: three.map(([, text, ok, why]) => [text, ok, why]), first: `Limit, $x = ${a}$ noktasının kendisi hakkında bir şey söyler mi?`, data: { kind: 'oncul', a, L, claims: three.map(([id]) => id) } });
};
/** lim f ile lim g iki denklemden bulunur. */
const kuralDenklem = (rng, a = int(rng, 1, 5)) => {
  const [A, B, u, v] = until(rng, () => [int(rng, -6, 8), int(rng, -6, 8), int(rng, 1, 3), int(rng, 1, 3)], ([x, y, k, m]) => x && y && x !== y && k !== m && k * x - m * y !== 0 && x + y !== 0); const S = u * A - v * B; const T = A + B; const [ask, right] = pick(rng, [['f(x) \\cdot g(x)', A * B], ['f(x) - g(x)', A - B], ['\\dfrac{f(x)}{g(x)}', val(rat(A, B))]]); const mix = `${coef(u, 'f(x)')} - ${coef(v, 'g(x)')}`; const sum = (u + v) * B;
  return quiz(rng, {
    stem: `$${LIM(a)} \\left(${mix}\\right) = ${S}$ ve $${LIM(a)} \\left(f(x) + g(x)\\right) = ${T}$ olduğuna göre, $${LIM(a)} ${ask.startsWith('\\') ? ask : `\\left(${ask}\\right)`}$ kaçtır?`, right,
    wrong: [[ask.includes('cdot') ? S * T : ask.includes('frac') ? val(rat(S, T)) : S - T, 'Verilen iki limit doğrudan kullanılmış; önce $\\lim f$ ve $\\lim g$ bulunur.'], [ask.includes('frac') ? val(rat(B, A)) : ask.includes('cdot') ? -A * B : B - A, ask.includes('frac') ? 'Kesir ters çevrilmiş.' : 'İşaret hatası.'], [A, 'Bu, $f$’nin limiti.'], [B, 'Bu, $g$’nin limiti.'], [A + B, null], [A * B + 1, null]],
    first: '$\\lim f = A$, $\\lim g = B$ de; iki denklem yaz.', solution: [`$${coef(u, 'A')} - ${coef(v, 'B')} = ${S}$ ve $A + B = ${T}$.`, `$B$’yi bul: $${coef(u, '(A + B)')} - (${coef(u, 'A')} - ${coef(v, 'B')}) = ${u + v}B = ${sum}$, $B = ${B}$, $A = ${A}$.`, `Sonuç $${tex(right)}$.`], data: { kind: 'kural', u, v, S, T, ask: ask.includes('cdot') ? 'carp' : ask.includes('frac') ? 'bol' : 'cik' },
  });
};
/** İki fonksiyonun limiti var ya da yok; toplam, çarpım, oran için hangi öncüller her zaman doğru? */
const ikiYargi = (rng, a = int(rng, 1, 5)) => {
  const given = pick(rng, ['yokyok', 'sayi', 'esit']); const A = pick(rng, [0, 1, 2, 3]);
  const pool = given === 'yokyok' ? [
    ['toplamYok', '$f + g$ fonksiyonunun limiti yoktur.', false, 'Soldan $1 + 4$, sağdan $2 + 3$ ise toplam iki yandan da 5.'], ['carpimYok', '$f \\cdot g$ fonksiyonunun limiti yoktur.', false, 'Soldan $1 \\cdot 4$, sağdan $2 \\cdot 2$ ise çarpım iki yandan da 4.'], ['ucKat', '$3f$ fonksiyonunun limiti yoktur.', true, 'Farklı iki sayıyı 3 ile çarpmak eşitlemez.'],
    ['ikisi', '$f + g$ ile $f - g$ fonksiyonlarının ikisinin birden limiti olamaz.', true, 'Olsaydı toplamları $2f$’nin de limiti olurdu.'], ['kareYok', '$f^2$ fonksiyonunun limiti yoktur.', false, 'Soldan $-1$, sağdan $1$ ise kareler iki yandan da 1.'], ['artiBes', '$f + 5$ fonksiyonunun limiti yoktur.', true, 'İki yana da 5 eklemek aradaki farkı kapatmaz.'],
  ] : given === 'sayi' ? [
    ['toplamYok', '$f + g$ fonksiyonunun limiti yoktur.', true, 'Olsaydı $(f + g) - f = g$’nin de limiti olurdu.'], ['carpimYok', '$f \\cdot g$ fonksiyonunun limiti yoktur.', A !== 0, A ? `Olsaydı $\\dfrac{f \\cdot g}{f} = g$’nin de limiti olurdu; $f$’nin limiti ${A}, 0 değil.` : '$f$ 0’a gittiği için çarpım 0’a gidebilir: $f(x) = 0$ al.'], ['gKare', '$g^2$ fonksiyonunun limiti yoktur.', false, '$g$ soldan $-1$, sağdan $1$ ise $g^2$ iki yandan da 1.'], ['fark', '$f - 2g$ fonksiyonunun limiti yoktur.', true, 'Olsaydı $f$’den çıkarınca $2g$’nin de limiti olurdu.'], ['fKare', '$f^2$ fonksiyonunun limiti vardır.', true, `$${A} \\cdot ${A} = ${A * A}$.`],
  ] : [
    ['deger', `$f(${a}) = g(${a})$`, false, 'Limitler eşit olabilir, noktadaki değerler farklı kalabilir.'], ['farkSifir', `$${LIM(a)} \\left(f(x) - g(x)\\right) = 0$`, true, '$L - L = 0$.'], ['oranBir', `$${LIM(a)} \\dfrac{f(x)}{g(x)} = 1$`, false, `$L = 0$ olabilir: $f(x) = 2(x - ${a})$, $g(x) = x - ${a}$ için oran 2.`], ['carpimKare', `$${LIM(a)} \\left(f(x) \\cdot g(x)\\right) = L^2$`, true, '$L \\cdot L = L^2$.'], ['mutlak', `$${LIM(a)} |f(x)| = |L|$`, true, 'Değerler $L$’ye yaklaşırken mutlak değerleri $|L|$’ye yaklaşır.'],
  ];
  const three = until(rng, () => shuffle(rng, pool).slice(0, 3), (l) => l.some((c) => c[2]) && l.some((c) => !c[2]));
  const stem = given === 'yokyok' ? `Gerçel sayılarda tanımlı $f$ ve $g$ fonksiyonlarının $x = ${a}$ noktasında limitleri **yoktur**. Buna göre bu noktada` : given === 'sayi' ? `Gerçel sayılarda tanımlı $f$ ve $g$ fonksiyonları için $${LIM(a)} f(x) = ${A}$; $g$ fonksiyonunun $x = ${a}$ noktasında limiti **yoktur**. Buna göre bu noktada` : `$L$ bir gerçel sayı olmak üzere gerçel sayılarda tanımlı $f$ ve $g$ fonksiyonları için $${LIM(a)} f(x) = ${LIM(a)} g(x) = L$ olduğuna göre,`;
  return statements(rng, { stem, items: three.map(([, text, ok, why]) => [text, ok, why]), first: given === 'esit' ? '$L = 0$ olabilir mi? $f(' + a + ')$ limiti ilgilendirir mi?' : 'Soldan ve sağdan gelen sayıları kendin seçip dene.', data: { kind: 'oncul', given, A, claims: three.map(([id]) => id) } });
};

export default {
  id: 'limit',
  scenes: {
    buyutec: { title: 'Deliğin yanına yaklaş', initial: { k: 0, z: 0 }, smooth: ['z'] },
    kopru: { title: 'İki yandan yürü', initial: { sol: 4, sag: 1, nok: 1, t: 0 }, smooth: ['t'] },
    sadeles: { title: 'Pay, paydanın kaç katı?', initial: { k: 2, z: 0, sil: false }, smooth: ['z'] },
    ikili: { title: 'İki fonksiyonu birleştir', initial: { fr: 2, gl: 3, gr: 3, op: '+' } },
    patlama: { title: 'Patlayan eğri, kalan delik', initial: { a: -1, b: 4 } },
    yuru: { title: 'Grafikte yürü', initial: { x0: 1, yan: '-', t: 0 }, smooth: ['t'] },
    zincir: { title: 'İçtekinin yönünü izle', initial: { ic: 1, yan: '-', t: 0 }, smooth: ['t'] },
    yaris: { title: 'Sıfırların yarışı', initial: { p: 1, q: 1 } },
    serit: { title: 'Karenin kenarı ne kadar uzar?', initial: { k: 4, ac: false }, smooth: ['k'] },
    arada: { title: 'İki eğrinin arasında kal', initial: { x: 2 } },
    ikiegri: { title: 'Aynı yerde sıfır olan iki eğri', initial: { k: 0, z: 0 }, smooth: ['z'] },
    tekrar: { title: 'Parça kendini tekrar ediyor', initial: { n: 1 } },
    kirik: { title: 'Mutlak değer yön değiştirir', initial: { x: 1 } },
    kapi: { title: 'İki yolu ek yerinde buluştur', initial: { k: 1 }, smooth: ['k'] },
    duzle: { title: 'Eğriyi yatay doğruya indir', initial: { a: 4, b: 1 }, smooth: ['a', 'b'] },
  },
  stops: [
    {
      id: 'yaklas', short: 'Yanına bak', title: 'Limit, varılan değil yaklaşılan sayıdır',
      scene: 'buyutec', setup: { k: 0, z: 0 },
      wonder: {
        say: '$f(x) = \\dfrac{x^2 - 4}{x - 2}$. $x = 2$ yazınca $\\dfrac{0}{0}$ çıkıyor; $f(2)$ yok. Yanındakiler var: $f(1{,}9) = 3{,}9$, $f(2{,}1) = 4{,}1$.',
        ask: '$x$, 2’ye yaklaşırken $f(x)$ ne yapar?',
        options: ['0’a yaklaşır', '4’e yaklaşır', 'Hiçbir sayıya yaklaşmaz, çünkü $f(2)$ yok'], answer: 1,
        why: '$f(1{,}99) = 3{,}99$ ve $f(2{,}01) = 4{,}01$. 2’de değer yok, ama yaklaşılan sayı belli: 4.',
      },
      mission: {
        say: 'Büyüteç, $x = 2$’deki deliğin üstünde. Mavi nokta soldan, kırmızı nokta sağdan geliyor.',
        goals: [{ text: 'İlk kuralda iki değer de 4’e **0,01’den yakın** olsun.', done: (s) => s.k === 0 && s.z === 3 }, { text: 'Üçüncü kuralda yaklaşılan sayıyı bul: **1000 kat** büyüt.', done: (s) => s.k === 2 && s.z === 3 }],
        hints: ['×100’de fark tam 0,01. Bir adım daha.', 'Kuralı $\\dfrac{x^3 - 8}{x - 2}$ yap; iki değerin arasındaki tam sayı kaç?'],
        sample: { k: 2, z: 3 },
      },
      story: [
        { say: '$x = 2$ yazınca pay da payda da 0. Değer yok; grafikte o noktada bir **delik** var.', set: { k: 0, z: 0 } },
        { say: '10 kat yaklaş: 1,9’da 3,9; 2,1’de 4,1.', set: { z: 1 } },
        { say: '100 kat yaklaş: 1,99’da 3,99; 2,01’de 4,01. Delik hâlâ orada, ama iki yan 4’e sıkışıyor.', set: { z: 2 } },
        { say: 'Yaklaşılan sayının adı **limit**: $\\lim\\limits_{x \\to 2} f(x) = 4$. $f(2)$ sorulmadı, yanındakiler soruldu.', set: { z: 3 } },
        { say: 'Nedeni: $x \\neq 2$ iken $\\dfrac{(x - 2)(x + 2)}{x - 2} = x + 2$. Eğri, bir noktası delik bir doğru; deliğin yüksekliği $2 + 2 = 4$.', set: {} },
      ],
      rule: '$\\lim\\limits_{x \\to a} f(x) = L$: $x$, $a$’ya yaklaşırken $f(x)$, $L$’ye yaklaşır.\n\n- $x = a$ noktasının kendisi sayılmaz. $f(a)$ tanımsız ya da başka bir sayı olabilir.\n- Grafikte limit, deliğin **yüksekliğidir**.',
      hook: { icon: '🔍', cue: '$\\lim\\limits_{x \\to 2} f(x)$ kime sorar?', line: 'Kapıya kadar git, içeri girme.', means: 'Limit, $x$ 2’ye yaklaşırken $f(x)$’in nereye gittiğini sorar. $f(2)$’nin kaç olduğu, hatta olup olmadığı cevabı değiştirmez.' },
      check: (rng) => {
        if (rng() < 0.4) return limitYargi(rng);
        const [a, p, v] = until(rng, () => [int(rng, -3, 4), rng() < 0.5 ? [int(rng, -8, 8), pick(rng, [-3, -2, 2, 3, 4])] : [int(rng, -6, 6), int(rng, -4, 4), 1], int(rng, -9, 12)], ([x, c, y]) => { const w = polyAt(c, x); return w && y && y !== w && y !== -w; });
        const L = polyAt(p, a); const both = rng() < 0.45; const src = poly(p);
        return quiz(rng, {
          stem: `Gerçel sayılar kümesinde $f(x) = ${cases([[src, `x \\neq ${a}`], [String(v), `x = ${a}`]])}$ biçiminde tanımlanan $f$ fonksiyonu için $${LIM(a)} f(x)${both ? ` + f(${a})` : ''}$ kaçtır?`, right: both ? L + v : L,
          wrong: both ? [[2 * L, `$f(${a})$ için alt satır kullanılır: ${say(v)}.`], [2 * v, 'Limitte noktanın kendisine değil, yanındakilere bakılır: üst satır.'], [L, `$f(${a})$ eklenmemiş.`], [v, 'Limit eklenmemiş.'], [L - v, null]]
            : [[v, `Bu, $f(${a})$. Limit yanındakilere bakar: üst satır.`], [L + v, 'Limit ile noktadaki değer toplanmış.'], [polyAt(p, a + 1), null], [polyAt(p, a - 1), null], [L + 3, null]],
          first: `$x$, ${ek(a, 'e')} yaklaşırken hangi satır geçerli?`,
          solution: [`Yaklaşırken $x \\neq ${a}$: $${LIM(a)} (${src}) = ${L}$.`, both ? `$f(${a}) = ${v}$; toplam $${L} ${signed(v)} = ${L + v}$.` : `$f(${a}) = ${v}$ olması limiti değiştirmez.`], data: { kind: 'parcali', a, src, v, both },
        });
      },
    },
    {
      id: 'iki-yan', short: 'Soldan, sağdan', title: 'İki yol aynı yere çıkmalı',
      scene: 'kopru', setup: { sol: 4, sag: 1, nok: 1, t: 0 },
      wonder: {
        say: 'Otopark 1 saate kadar 50 lira, 1 saati geçince 80 lira.',
        ask: 'Süre 1 saate yaklaşırken ücret tek bir sayıya mı yaklaşır?',
        options: ['Evet, 50’ye', 'Evet, ortası olan 65’e', 'Hayır; önceden 50’ye, sonradan 80’e'], answer: 2,
        why: '59 dakikada 50, 61 dakikada 80. İki yandan farklı sayılar geliyor; tek bir limit yok.',
      },
      mission: {
        say: 'Mavi yol soldan, kırmızı yol sağdan 2’ye geliyor. Mor nokta $f(2)$. Yolların bittiği yüksekliği değiştir.',
        goals: [{ text: 'İki yol **aynı yükseklikte** buluşsun.', done: (s) => s.sol === s.sag }, { text: 'Limit **3**, ama $f(2) = 5$ olsun.', done: (s) => s.sol === 3 && s.sag === 3 && s.nok === 5 }],
        hints: ['Soldan ve sağdan gelen sayıları eşitle.', 'Limit için iki yolu 3’e getir; mor noktayı ayrıca 5’e koy.'],
        sample: { sol: 3, sag: 3, nok: 5, t: 1 },
      },
      story: [
        { say: '2’ye iki yandan gelinir. Soldan gelen mavi yolda, sağdan gelen kırmızı yolda yürüyor.', set: { sol: 4, sag: 1, nok: 1, t: 0 } },
        { say: 'Soldan gelen 4’e yaklaşıyor: $\\lim\\limits_{x \\to 2^{-}} f(x) = 4$. Sağdan gelen 1’e: $\\lim\\limits_{x \\to 2^{+}} f(x) = 1$.', set: { t: 1 } },
        { say: 'Yollar farklı yerde bitti. Yaklaşılan tek bir sayı yok: $\\lim\\limits_{x \\to 2} f(x)$ **yoktur**.', set: {} },
        { say: 'Sağdaki yolu 4’e kaldır. Şimdi iki yandan da 4 geliyor: limit var ve 4.', set: { sag: 4 } },
        { say: '$f(2)$ hâlâ 1. Mor nokta yolların dışında kaldı, limit yine 4.', set: {} },
      ],
      rule: '$\\lim\\limits_{x \\to a^{-}} f(x)$ soldan, $\\lim\\limits_{x \\to a^{+}} f(x)$ sağdan limittir.\n\n- İkisi aynı sayı $L$ ise $\\lim\\limits_{x \\to a} f(x) = L$.\n- Farklıysa limit yoktur; ortalaması alınmaz.\n- Parçalı fonksiyonda soldan limit için $x < a$ satırı, sağdan limit için $x > a$ satırı kullanılır.',
      hook: { icon: '🌉', cue: 'Limit ne zaman vardır?', line: 'İki yol aynı yerde buluşuyorsa köprü kurulur.', means: 'Soldan ve sağdan yaklaşılan sayılar eşitse limit o sayıdır. Köprünün ortasındaki taş, yani $f(a)$, buna karışmaz.' },
      check: (rng) => {
        const kind = pick(rng, ['iki', 'uc', 'k']);
        const any = () => (rng() < 0.4 ? [int(rng, -5, 6), pick(rng, [-2, 0, 0, 2]), pick(rng, [1, 1, -1])] : [int(rng, -9, 9), pick(rng, [-3, -2, -1, 1, 2, 3])]);
        if (kind === 'k') {
          const [a, b, q] = until(rng, () => [pick(rng, [-3, -2, 2, 3, 4]), int(rng, -9, 9), any()], ([x, y, c]) => { const w = (polyAt(c, x) - y) / x; return y && Number.isInteger(w) && w && Math.abs(w) < 12 && polyAt(c, x); }); const Q = polyAt(q, a); const k = (Q - b) / a; const bad = (Q + b) / a;
          return quiz(rng, {
            stem: `$f(x) = ${cases([[`kx ${signed(b)}`, `x < ${a}`], [poly(q), `x > ${a}`]])}$ fonksiyonunun $x = ${a}$ noktasında limiti olduğuna göre, $k$ kaçtır?`, right: k,
            wrong: [[Number.isInteger(bad) ? bad : val(rat(Q + b, a)), 'Sabit terim karşıya işaret değiştirmeden geçmiş.'], [-k, 'İşaret hatası.'], [Q, 'Bu, limitin değeri; $k$ değil.'], [k + 1, null], [k - 1, null]],
            first: 'Soldan limiti sağdan limite eşitle.', solution: [`Soldan $${coef(a, 'k')} ${signed(b)}$, sağdan ${say(Q)}.`, `$${coef(a, 'k')} = ${Q - b}$, $k = ${k}$.`], data: { kind, a, P: [[`kx ${signed(b)}`, -1e9, a], [poly(q), a, 1e9]] },
          });
        }
        const [a, w] = [int(rng, -3, 2), int(rng, 2, 4)]; const b = a + w; const three = kind === 'uc';
        const L = until(rng, () => [any(), any(), any()], ([p, q, r]) => { const v = [polyAt(p, a), polyAt(q, a), polyAt(q, b), polyAt(r, b)]; return v[0] !== v[1] && v[2] !== v[3] && v.every((x) => x && Math.abs(x) < 30) && (three ? new Set([v[0] + v[2], v[0] + v[3], v[1] + v[2], v[1] + v[3]]).size === 4 : v[0] !== -v[1]); });
        const [pa, qa, qb, rb] = [polyAt(L[0], a), polyAt(L[1], a), polyAt(L[1], b), polyAt(L[2], b)]; const src = L.map((c) => poly(c));
        if (!three) return quiz(rng, {
          stem: `$f(x) = ${cases([[src[0], `x < ${a}`], [src[1], `x \\ge ${a}`]])}$ olduğuna göre, $${LIM(a, '-')} f(x) + ${LIM(a, '+')} f(x)$ kaçtır?`, right: pa + qa,
          wrong: [[2 * qa, `Soldan gelirken $x < ${a}$ satırı kullanılır.`], [2 * pa, `Sağdan gelirken $x > ${a}$ satırı kullanılır.`], [pa - qa, 'Limitler toplanmamış, çıkarılmış.'], [qa, 'Yalnız sağdan limit.'], [pa, 'Yalnız soldan limit.']],
          first: 'Her yan için doğru satırı seç.', solution: [`Soldan: $${src[0]}$ satırı, ${say(pa)}. Sağdan: $${src[1]}$ satırı, ${say(qa)}.`, `Toplam $${pa} ${signed(qa)} = ${pa + qa}$.`], data: { kind, P: [[src[0], -1e9, a], [src[1], a, 1e9]], ask: [[a, '-'], [a, '+']] },
        });
        const [s, t] = [pick(rng, ['-', '+']), pick(rng, ['-', '+'])]; const [A, B] = [s === '-' ? pa : qa, t === '-' ? qb : rb]; const [A2, B2] = [s === '-' ? qa : pa, t === '-' ? rb : qb]; const name = (x) => (x === '-' ? 'soldan' : 'sağdan');
        return quiz(rng, {
          stem: `$f(x) = ${cases([[src[0], `x < ${a}`], [src[1], `${a} \\le x < ${b}`], [src[2], `x \\ge ${b}`]])}$ olduğuna göre, $${LIM(a, s)} f(x) + ${LIM(b, t)} f(x)$ kaçtır?`, right: A + B,
          wrong: [[A2 + B, `${ek(a, 'e')} yanlış yandan gelinmiş.`], [A + B2, `${ek(b, 'e')} yanlış yandan gelinmiş.`], [A2 + B2, 'İki noktaya da yanlış yandan gelinmiş.'], [A - B, null], [A + B + 1, null]],
          first: `${ek(a, 'e')} ${name(s)}, ${ek(b, 'e')} ${name(t)}: hangi satırlar?`, solution: [`${ek(a, 'e')} ${name(s)} gelirken $${s === '-' ? src[0] : src[1]}$: ${say(A)}.`, `${ek(b, 'e')} ${name(t)} gelirken $${t === '-' ? src[1] : src[2]}$: ${say(B)}.`, `Toplam ${say(A + B)}.`], data: { kind, P: [[src[0], -1e9, a], [src[1], a, b], [src[2], b, 1e9]], ask: [[a, s], [b, t]] },
        });
      },
    },
    {
      id: 'sadelestir', short: '0/0 ne demek?', title: 'Sıfır bölü sıfır: cevap henüz belli değil',
      scene: 'sadeles', setup: { k: 2, z: 0, sil: false },
      wonder: {
        say: 'Üç kesir: $\\dfrac{x^2 - 4}{x - 2}$, $\\dfrac{x^2 - 4x + 4}{x - 2}$, $\\dfrac{5x - 10}{x - 2}$. $x = 2$ yazınca üçü de $\\dfrac{0}{0}$.',
        ask: '$x \\to 2$ iken limitleri için ne söylenir?',
        options: ['Üçü de 0', 'Üçü de 1', 'Henüz bir şey söylenemez'], answer: 2,
        why: 'Limitler 4, 0 ve 5. $\\dfrac{0}{0}$ bir sayı değil; “pay da payda da 0’a gidiyor, kaç katı olduğuna bak” demek.',
      },
      mission: {
        say: 'Çubuklarda payda hep **bir boy** çizilir. Pay onun kaç katı, ona bak. Sonra ortak çarpanı sil.',
        goals: [{ text: '$\\dfrac{x^2 - 4}{x - 2}$ kesrinde ortak çarpanı sil.', done: (s) => s.k === 0 && s.sil }, { text: 'Limiti **0** olan kesri bul ve sil.', done: (s) => s.k === 1 && s.sil }],
        hints: ['Üst karolarla alt karoda aynı olan hangisi?', 'Pay, paydadan daha hızlı küçülüyor: $(x - 2)^2$.'],
        sample: { k: 1, sil: true },
      },
      story: [
        { say: '$x$, 2’ye yaklaşınca pay da payda da küçülüyor. Soru şu: pay, paydanın **kaç katı**?', set: { k: 2, z: 0, sil: false } },
        { say: '$5x - 10$ hep $x - 2$’nin 5 katı. Ne kadar yaklaşırsan yaklaş 5 boy.', set: { z: 2 } },
        { say: '$x^2 - 4$ için kat sayısı değişiyor: 3’te 5 kat, 2,1’de 4,1 kat, 2,01’de 4,01 kat. 4’e gidiyor.', set: { k: 0 } },
        { say: 'Nedeni çarpanlarda: $\\dfrac{(x - 2)(x + 2)}{x - 2}$. $x \\neq 2$ olduğu için $x - 2$ sadeleşir. Kalan $x + 2$; şimdi 2 yaz: 4.', set: { sil: true } },
        { say: '$\\dfrac{(x - 2)(x - 2)}{x - 2}$ için kalan $x - 2$, limit 0. Aynı $\\dfrac{0}{0}$, başka cevap.', set: { k: 1 } },
      ],
      rule: '$x = a$ yazınca $\\dfrac{0}{0}$ çıkarsa:\n\n1. Payı ve paydayı çarpanlarına ayır.\n2. Ortak $x - a$ çarpanını sadeleştir ($x \\neq a$).\n3. Kalan ifadede $x = a$ yaz.\n\nPayda 0 çıkmıyorsa uğraşma, doğrudan yaz.',
      hook: { icon: '🕳️', cue: '$x = a$ yazdın, $\\dfrac{0}{0}$ çıktı. Sonra?', line: 'Önce sadeleştir, sonra koy.', means: '$\\dfrac{0}{0}$, pay ile paydanın ortak bir $x - a$ çarpanı taşıdığını haber verir. O çarpan gidince delik kalır, yüksekliği okunur.' },
      check: (rng) => {
        const kind = pick(rng, ['kare', 'kare', 'dogru', 'kup']);
        if (kind === 'kup') {
          const a = pick(rng, [2, 3, 4, 5, -2, -3, -4]); const way = int(rng, 0, 2); const cube = `x^3 ${signed(-(a ** 3))}`; const sq = `x^2 - ${a * a}`; const quad = poly([a * a, a, 1]);
          const [src, R] = [[`\\dfrac{${cube}}{${sq}}`, rat(3 * a, 2)], [`\\dfrac{${cube}}{${lin(1, -a)}}`, rat(3 * a * a)], [`\\dfrac{${sq}}{${cube}}`, rat(2, 3 * a)]][way];
          const wrong = [[[a, '$x^3$ ile $x^2$ sadeleştirilmiş; toplam içinden sadeleştirme yapılmaz.'], [0, '$\\dfrac{0}{0}$, 0 demek değil.'], [rat(2, 3 * a), 'Kesir ters çevrilmiş.'], [val(rat(a, 2)), null], [3 * a, null]],
            [[a * a, `$${quad}$ çarpanında yalnız bir terim alınmış.`], [0, '$\\dfrac{0}{0}$, 0 demek değil.'], [2 * a * a, null], [3 * a, null], [a * a + a, null]],
            [[rat(1, a), '$x^2$ ile $x^3$ sadeleştirilmiş; toplam içinden sadeleştirme yapılmaz.'], [0, '$\\dfrac{0}{0}$, 0 demek değil.'], [val(rat(3 * a, 2)), 'Kesir ters çevrilmiş.'], [rat(1, 3 * a), null], [val(rat(2, a)), null]]][way];
          return quiz(rng, { stem: `$${LIM(a)} ${src}$ limitinin değeri kaçtır?`, right: val(R), wrong, first: `Ortak çarpan $${lin(1, -a)}$. Küpü çarpanlarına ayır.`,
            solution: [`$${cube} = ${root(a)}(${quad})$${way === 1 ? '' : ` ve $${sq} = (x - ${Math.abs(a)})(x + ${Math.abs(a)})$`}.`, `Sadeleşince $${[`\\dfrac{${quad}}{${lin(1, a)}}`, quad, `\\dfrac{${lin(1, a)}}{${quad}}`][way]}$; $x = ${a}$ için $${tex(R)}$.`], data: { src, a } });
        }
        const flat = kind === 'dogru';
        const [a, p, q, r, s] = until(rng, () => [int(rng, -4, 5), int(rng, 1, 3), int(rng, -7, 7), flat ? 0 : int(rng, 1, 2), flat ? 1 : int(rng, -7, 7)], ([x, k, m, u, v]) => x && m && v && k * x + m && u * x + v && (k * x + m) !== (u * x + v) && k * v !== m * u);
        const num = poly(polyMul([-a, 1], [q, p])); const low = [s, r].slice(0, flat ? 1 : 2); const den = poly(polyMul([-a, 1], low)); const src = `\\dfrac{${num}}{${den}}`; const [N, D] = [p * a + q, r * a + s]; const R = rat(N, D);
        return quiz(rng, {
          stem: `$${LIM(a)} ${src}$ limitinin değeri kaçtır?`, right: val(R),
          wrong: [[0, '$\\dfrac{0}{0}$, 0 demek değil; ortak çarpan var.'], [flat ? q : val(rat(p, r)), flat ? `Kalan $${lin(p, q)}$ ifadesinde $x$ yerine 0 yazılmış.` : 'Yalnız $x^2$ katsayıları bölünmüş.'], [flat ? -N : val(rat(q, s)), flat ? 'İşaret hatası.' : 'Yalnız sabit terimler bölünmüş.'], [flat ? N + p : val(rat(D, N)), flat ? null : 'Kesir ters çevrilmiş.'], [1, '$\\dfrac{0}{0}$, 1 demek değil.'], [flat ? N - p : val(rat(-N, D)), null], [val(rat(N + D, D)), null]],
          first: `$x = ${a}$ yazınca $\\dfrac{0}{0}$: iki yerde de $${lin(1, -a)}$ çarpanı var.`,
          solution: [`$${src} = \\dfrac{${root(a)}${factor([q, p])}}{${flat ? lin(1, -a) : `${root(a)}${factor([s, r])}`}}$.`, `Kalan $${flat ? lin(p, q) : `\\dfrac{${lin(p, q)}}{${lin(r, s)}}`}$; $x = ${a}$ için $${tex(R)}$.`], data: { src, a },
        });
      },
    },
    {
      id: 'kurallar', short: 'Limitle işlem', title: 'Toplamın limiti olabilir, parçaların olmayabilir',
      scene: 'ikili', setup: { fr: 2, gl: 3, gr: 3, op: '+' },
      wonder: {
        say: '$f$’nin $x = 2$’de limiti yok: soldan 1, sağdan 2. $g$’nin de limiti yok.',
        ask: '$f + g$ fonksiyonunun $x = 2$’de limiti olabilir mi?',
        options: ['Olamaz', 'Olabilir'], answer: 1,
        why: '$g$ soldan 4, sağdan 3 ise: soldan $1 + 4 = 5$, sağdan $2 + 3 = 5$. Toplamın limiti 5.',
      },
      mission: {
        say: 'Soldan gelenler kendi arasında, sağdan gelenler kendi arasında işleme girer. $g$’yi ayarla.',
        goals: [{ text: '$f + g$’nin limiti **olsun**.', done: (s) => s.fr === 2 && s.op === '+' && 1 + s.gl === s.fr + s.gr }, { text: '$f \\cdot g$’nin limiti **4** olsun.', done: (s) => s.fr === 2 && s.op === '·' && s.gl === 4 && s.gr === 2 }],
        hints: ['$1 + g_{sol} = 2 + g_{sağ}$ olmalı.', 'Soldan $1 \\cdot {?} = 4$, sağdan $2 \\cdot {?} = 4$.'],
        sample: { gl: 4, gr: 2, op: '·' },
      },
      story: [
        { say: 'Soldan: $1 + 3 = 4$. Sağdan: $2 + 3 = 5$. Toplamın limiti yok.', set: { fr: 2, gl: 3, gr: 3, op: '+' } },
        { say: '$g$ soldan 4, sağdan 3 olsun: $1 + 4 = 5$, $2 + 3 = 5$. İkisinin de limiti yok, toplamın **var**.', set: { gl: 4 } },
        { say: 'Aynı $g$ ile çarpım: $1 \\cdot 4 = 4$, $2 \\cdot 3 = 6$. Çarpımın limiti yok. Her işlem ayrı bakılır.', set: { op: '·' } },
        { say: '$f$’nin limiti olsun (1). $f + g$’nin limiti için artık $g$’nin de limiti olmalı: 1 + 4 ile 1 + 3 eşit değil.', set: { fr: 1, op: '+' } },
        { say: 'İkisinin de limiti varsa iş kolay: limit, işlemin içine girer. $1 + 3 = 4$.', set: { gl: 3 } },
      ],
      rule: '$\\lim f = A$ ve $\\lim g = B$ birer sayıysa (aynı noktada):\n\n- $\\lim (f + g) = A + B$, $\\lim (f \\cdot g) = A \\cdot B$\n- $\\lim \\dfrac{f}{g} = \\dfrac{A}{B}$, yalnız $B \\neq 0$ ise\n\nLimiti olmayan varsa iki yanı ayrı ayrı hesapla.',
      hook: { icon: '🧩', cue: '$f$’nin de $g$’nin de limiti yok. $f + g$’nin?', line: 'Soldan soldanla, sağdan sağdanla; sonra karşılaştır.', means: 'İki bozukluk birbirini kapatabilir: $1 + 4 = 2 + 3$. Bu yüzden “limiti yok” demeden önce iki yanı ayrı topla.' },
      check: (rng) => {
        const a = int(rng, 1, 5); return rng() < 0.45 ? kuralDenklem(rng, a) : ikiYargi(rng, a);
      },
    },
    {
      id: 'pay-sifir', short: 'Payda sıfırsa', title: 'Payda 0’a giderken limit sayıysa pay da 0’a gider',
      scene: 'patlama', setup: { a: -1, b: 4 },
      wonder: {
        say: '$\\lim\\limits_{x \\to 2} \\dfrac{x^2 + ax + b}{x - 2} = 5$. Payda 0’a gidiyor.',
        ask: 'Limit 5 çıktığına göre pay neye gitmeli?',
        options: ['0’a', '5’e', '10’a'], answer: 0,
        why: 'Pay 10’a gitseydi: $\\dfrac{10}{0{,}01} = 1000$, $\\dfrac{10}{0{,}001} = 10\\,000$. Bölüm sınırsız büyürdü, 5’te durmazdı.',
      },
      mission: {
        say: 'Eğri: $\\dfrac{x^2 + ax + b}{x - 2}$. $x = 2$’de iki yandan sınırsız uzaklaşıyor. $a$ ve $b$’yi değiştir.',
        goals: [{ text: 'Kopuş gitsin, yalnız bir **delik** kalsın.', done: (s) => top(s) === 0 }, { text: 'Delik tam **5** yüksekliğinde olsun.', done: (s) => top(s) === 0 && 4 + s.a === 5 }],
        hints: ['$x = 2$ yazınca pay 0 olmalı: $4 + 2a + b = 0$.', 'Sadeleşince kalan $x + a + 2$; $x = 2$ için $4 + a = 5$.'],
        sample: { a: 1, b: -6 },
      },
      story: [
        { say: '$x = 2$’de pay $4 - 2 + 4 = 6$, payda 0. $\\dfrac{6}{0{,}01} = 600$, $\\dfrac{6}{0{,}001} = 6000$: sonu yok.', set: { a: -1, b: 4 } },
        { say: 'Pay küçülse de 0 olmadıkça aynı şey olur: pay 1 iken $\\dfrac{1}{0{,}001} = 1000$.', set: { b: -1 } },
        { say: 'Pay tam 0 olunca kopuş gitti: $x^2 - x - 2 = (x - 2)(x + 1)$. Geriye $x + 1$ kaldı; limit 3.', set: { b: -2 } },
        { say: 'Demek ki limit bir sayıysa ve payda 0’a gidiyorsa, pay da 0’a gitmek **zorunda**. Bu, birinci denklem: $4 + 2a + b = 0$.', set: {} },
        { say: 'İkinci denklem sadeleştirdikten sonra gelir. Limit 5 ise $4 + a = 5$: $a = 1$, $b = -6$.', set: { a: 1, b: -6 } },
      ],
      rule: '$\\lim\\limits_{x \\to a} \\dfrac{P(x)}{Q(x)}$ bir sayıysa ve $Q(a) = 0$ ise $P(a) = 0$ olmalıdır.\n\n1. $P(a) = 0$ yaz: ilk denklem.\n2. $x - a$ çarpanını sadeleştir, verilen limite eşitle: ikinci denklem.\n\nTersi de var: pay 0’a gidiyor ve limit 0’dan **farklı** bir sayıysa payda da 0’a gider.',
      hook: { icon: '🧯', cue: 'Limit bir sayı, payda 0’a gidiyor. Pay?', line: 'Payda sıfırsa pay da sıfır; yoksa patlar.', means: 'Sıfır olmayan bir sayıyı 0’a yaklaşan sayılara bölersen sonuç sınırsız büyür. Limit bir sayı çıktıysa pay da 0’a gidiyordur.' },
      check: (rng) => {
        const kind = pick(rng, ['lin', 'kare', 'alt']);
        const [c, r] = until(rng, () => [int(rng, -4, 5), int(rng, -6, 8)], ([x, y]) => x && y && x !== y && x !== -y && (kind !== 'alt' || Math.abs(x - y) > 1)); const [a, b] = [-(c + r), c * r];
        const [src, R] = kind === 'lin' ? [`\\dfrac{x^2 + ax + b}{${lin(1, -c)}}`, rat(c - r)] : kind === 'kare' ? [`\\dfrac{x^2 + ax + b}{x^2 - ${c * c}}`, rat(c - r, 2 * c)] : [`\\dfrac{${lin(1, -c)}}{x^2 + ax + b}`, rat(1, c - r)];
        const [ask, f] = pick(rng, [['a + b', (x, y) => x + y], ['a - b', (x, y) => x - y], ['a \\cdot b', (x, y) => x * y]]); const right = f(a, b); const slip = c - r; const rest = lin(1, -r);
        return quiz(rng, {
          stem: `$a$ ve $b$ gerçel sayılar olmak üzere $${LIM(c)} ${src} = ${tex(R)}$ olduğuna göre, $${ask}$ kaçtır?`, right,
          wrong: [[f(-a, b), '$a$’nın işareti ters: köklerin toplamı $-a$.'], [f(-(c + slip), c * slip), 'Limitin değeri, payın öteki kökü sanılmış.'], [f(a, -b), '$b$’nin işareti ters.'], [a, 'Bu, yalnız $a$.'], [b, 'Bu, yalnız $b$.'], [right + 2, null], [right - 2, null]],
          first: kind === 'alt' ? 'Pay 0’a gidiyor, limit 0 değil: payda da 0’a gider.' : `Payda $x = ${c}$ için 0; limit bir sayı: pay da 0.`,
          solution: [`$x^2 + ax + b = ${root(c)}(x - k)$.`, `Sadeleşince ${kind === 'lin' ? `$${par(c)} - k = ${tex(R)}$` : kind === 'kare' ? `$\\dfrac{${c} - k}{${2 * c}} = ${tex(R)}$` : `$\\dfrac{1}{${c} - k} = ${tex(R)}$`}: $k = ${r}$.`, `$${root(c)}(${rest}) = ${poly([b, a, 1])}$: $a = ${a}$, $b = ${b}$, $${ask} = ${right}$.`], data: { src, c, R: R.n / R.d, ask },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'grafik-limit', title: 'Grafikten limit ve değer', exam: 'AYT',
      see: 'Boş ve dolu noktalı bir grafik; “$\\lim\\limits_{x \\to 1^{-}} f(x) + \\lim\\limits_{x \\to 3^{+}} f(x) + f(1)$ kaçtır?”',
      move: 'Limit için eğrinin üstünde o yandan yürü, vardığın **yüksekliği** oku. $f(1)$ için dolu noktaya bak.',
      trap: 'Limiti dolu noktadan okumak.',
      make: (rng) => {
        const [p, q] = until(rng, () => [int(rng, -3, 1), int(rng, 1, 5)], ([x, y]) => y - x >= 2 && y - x <= 5);
        const [y0, pl, pr, ql, qr, y3] = until(rng, () => range(1, 6).map(() => int(rng, -2, 5)), ([, b, c, d, e]) => b !== c && d !== e && [b, c, d, e].every((v) => v));
        const other = (L) => until(rng, () => int(rng, -2, 5), (v) => v && !L.includes(v)); const fp = pick(rng, [pl, pr, other([pl, pr])]); const fq = pick(rng, [ql, qr, other([ql, qr])]);
        const V = { '-p': pl, '+p': pr, '=p': fp, '-q': ql, '+q': qr, '=q': fq }; const at = { p, q };
        const terms = until(rng, () => [pick(rng, ['-p', '+p']), pick(rng, ['-q', '+q']), pick(rng, ['=p', '=q'])], (t) => new Set(t.map((k) => V[k])).size > 1); const text = (k) => (k[0] === '=' ? `f(${at[k[1]]})` : `${LIM(at[k[1]], k[0])} f(x)`); const sum = (t) => t.reduce((s, k) => s + V[k], 0); const flip = (k) => (k[0] === '-' ? '+' : '-') + k[1]; const right = sum(terms);
        const dots = [[p, pl, fp], [p, pr, fp], [q, ql, fq], [q, qr, fq]].filter(([, y, v]) => y !== v).map(([x, y]) => ({ type: 'point', x, y, color: 'blue', r: 6, hollow: true }));
        return quiz(rng, {
          stem: `Şekilde $f$ fonksiyonunun grafiği verilmiştir. Buna göre $${terms.map(text).join(' + ')}$ kaçtır?`, right,
          wrong: [[sum([flip(terms[0]), terms[1], terms[2]]), `${ek(p, 'e')} yanlış yandan yaklaşılmış.`], [sum([terms[0], flip(terms[1]), terms[2]]), `${ek(q, 'e')} yanlış yandan yaklaşılmış.`], [sum(['=p', '=q', terms[2]]), 'Limitler dolu noktalardan okunmuş.'], [sum(terms.slice(0, 2)), `$${text(terms[2])}$ eklenmemiş.`], [right + 1, null]],
          figure: { x: [p - 2.6, q + 2.6], y: [-3, 6], xTickStep: 1, yTickStep: 1, xLabel: 'x', yLabel: 'y', height: 290, items: [{ type: 'poly', points: [[p - 2.2, y0], [p, pl]], color: 'blue', width: 3 }, { type: 'poly', points: [[p, pr], [q, ql]], color: 'blue', width: 3 }, { type: 'poly', points: [[q, qr], [q + 2.2, y3]], color: 'blue', width: 3 }, ...dots, { type: 'point', x: p, y: fp, color: 'blue', r: 6 }, { type: 'point', x: q, y: fq, color: 'blue', r: 6 }],
            ariaLabel: `f grafiği: x = ${say(p)} için soldan yükseklik ${say(pl)}, sağdan ${say(pr)}, dolu nokta ${say(fp)}; x = ${say(q)} için soldan ${say(ql)}, sağdan ${say(qr)}, dolu nokta ${say(fq)}` },
          first: 'Her terim için: soldan mı, sağdan mı, yoksa noktanın kendisi mi?', solution: [`${terms.map((k) => `$${text(k)} = ${V[k]}$`).join(', ')}.`, `Toplam ${say(right)}.`], data: { ask: terms.map((k) => [k[0], at[k[1]]]) },
        });
      },
    },
    {
      id: 'koklu', title: 'Kök varsa eşlenik', exam: 'AYT',
      see: '“$\\lim\\limits_{x \\to 5} \\dfrac{\\sqrt{x + 4} - 3}{x - 5}$ kaçtır?”',
      move: 'Kökün olduğu yeri eşleniğiyle çarp: $(\\sqrt{u} - c)(\\sqrt{u} + c) = u - c^2$. Ortak çarpan ortaya çıkar.',
      trap: 'Sonda eşlenik çarpanını unutmak; $x = 5$ için $\\sqrt{x + 4} + 3 = 6$.',
      make: (rng) => {
        const way = pick(rng, ['ust', 'ust', 'alt', 'kare']); const [a, k, c] = until(rng, () => [int(rng, -5, 12), way === 'alt' ? 1 : pick(rng, [1, 1, 2, 3, 4]), int(rng, 1, 6)], ([x, m, y]) => x && y * y !== m * x + 0.5 && Math.abs(y * y - m * x) < 30 && (way !== 'kare' || Math.abs(x) < 7)); const b = c * c - k * a; const u = `\\sqrt{${b ? lin(k, b) : coef(k, 'x')}}`; const conj = `${u} - ${c}`;
        const [src, R] = way === 'ust' ? [`\\dfrac{${conj}}{${lin(1, -a)}}`, rat(k, 2 * c)] : way === 'alt' ? [`\\dfrac{${lin(1, -a)}}{${conj}}`, rat(2 * c)] : [`\\dfrac{${conj}}{x^2 - ${a * a}}`, rat(k, 4 * a * c)];
        const wrong = way === 'ust' ? [[0, '$\\dfrac{0}{0}$, 0 demek değil.'], [val(rat(k, c)), `Eşlenik $x = ${a}$ için $${c} + ${c} = ${2 * c}$ olur; ${c} alınmış.`], [val(rat(2 * c, k)), 'Kesir ters çevrilmiş.'], [k > 1 ? rat(1, 2 * c) : val(rat(k, 4 * c)), k > 1 ? `$${coef(k, 'x')}$ teriminin katsayısı unutulmuş.` : null], [val(rat(-k, 2 * c)), null], [1, null]]
          : way === 'alt' ? [[0, '$\\dfrac{0}{0}$, 0 demek değil.'], [c, `Eşlenik $x = ${a}$ için $${c} + ${c} = ${2 * c}$ olur.`], [rat(1, 2 * c), 'Kesir ters çevrilmiş.'], [c * c, null], [2 * c + 1, null]]
            : [[0, '$\\dfrac{0}{0}$, 0 demek değil.'], [val(rat(k, 2 * c)), `$${lin(1, a)}$ çarpanı unutulmuş.`], [val(rat(k, 2 * a * c)), `Eşlenik ${2 * c} olur; ${c} alınmış.`], [val(rat(4 * a * c, k)), 'Kesir ters çevrilmiş.'], [val(rat(-k, 4 * a * c)), null], [val(rat(k, 4 * a)), null]];
        return quiz(rng, { stem: `$${LIM(a)} ${src}$ limitinin değeri kaçtır?`, right: val(R), wrong, first: `Eşleniği $${u} + ${c}$ ile genişlet.`,
          solution: [`$(${conj})(${u} + ${c}) = ${poly([b, k])} - ${c * c} = ${k > 1 ? `${k}${root(a)}` : lin(1, -a)}$.`, `Sadeleşince $${way === 'ust' ? `\\dfrac{${k}}{${u} + ${c}}` : way === 'alt' ? `${u} + ${c}` : `\\dfrac{${k}}{${root(-a)}(${u} + ${c})}`}$; $x = ${a}$ için $${tex(R)}$.`], data: { src, a } });
      },
    },
    {
      id: 'fonksiyonlu', title: 'Bilinen limiti kullan', exam: 'AYT',
      see: '“$\\lim\\limits_{x \\to 3} \\dfrac{f(x)}{x - 3} = 12$ ise $\\lim\\limits_{x \\to 3} \\dfrac{f(x)}{x^2 - 9}$ kaçtır?”',
      move: 'İstenen kesri, verilen kesir çarpı bir şey diye yaz: $\\dfrac{f(x)}{x - 3} \\cdot \\dfrac{1}{x + 3}$.',
      trap: '$f(x)$’i bulmaya çalışmak. Yalnız verilen limit yeter.',
      make: (rng) => {
        const way = pick(rng, ['bol', 'ters', 'kare']); const [a, K, m] = until(rng, () => [int(rng, -4, 6), int(rng, -12, 12), int(rng, -5, 6)], ([x, y, z]) => x && Math.abs(y) > 1 && z && x + z && z !== x && z !== -x);
        if (way === 'kare') { const b = until(rng, () => int(rng, -5, 6), (x) => x && x !== K); const right = 2 * b * K; return quiz(rng, { stem: `$${LIM(a)} \\dfrac{f(x) ${signed(-b)}}{${lin(1, -a)}} = ${K}$ olduğuna göre, $${LIM(a)} \\dfrac{\\left(f(x)\\right)^2 - ${b * b}}{${lin(1, -a)}}$ kaçtır?`, right, wrong: [[K * K, 'Verilen limitin karesi alınmış.'], [b * K, `$f(x) ${signed(b)}$ çarpanı $${2 * b}$ sayısına gider; $${b}$ alınmış.`], [0, '$f(x) ' + signed(b) + '$ çarpanı 0’a gitmez.'], [K * K - b * b, null], [-right, 'İşaret hatası.'], [2 * K, null]], first: `Payı iki kare farkı olarak ayır; $f(x)$, $x \\to ${a}$ iken neye gider?`, solution: [`Payda 0’a gidiyor, limit bir sayı: $f(x) \\to ${b}$.`, `$\\dfrac{f(x) ${signed(-b)}}{${lin(1, -a)}} \\cdot (f(x) ${signed(b)}) \\to ${K} \\cdot ${par(2 * b)} = ${right}$.`], data: { way, a, b, K, ask: `\\dfrac{y^2 - ${b * b}}{${lin(1, -a)}}` } }); }
        const quad = poly(polyMul([-a, 1], [m, 1])); const R = way === 'bol' ? rat(K, a + m) : rat(a + m, K); const ask = way === 'bol' ? `\\dfrac{f(x)}{${quad}}` : `\\dfrac{${quad}}{f(x)}`;
        return quiz(rng, { stem: `$${LIM(a)} \\dfrac{f(x)}{${lin(1, -a)}} = ${K}$ olduğuna göre, $${LIM(a)} ${ask}$ kaçtır?`, right: val(R), wrong: [[val(rat(R.d, R.n)), 'Kesir ters çevrilmiş.'], [K * (a + m), `$${lin(1, m)}$ çarpanı yanlış yerde.`], [val(rat(way === 'bol' ? K : a - m, way === 'bol' ? a - m : K)), `Kalan çarpan $${lin(1, m)}$; işareti ters alınmış.`], [0, '$\\dfrac{0}{0}$, 0 demek değil.'], [K, `$${lin(1, m)}$ çarpanı unutulmuş.`], [val(rat(-R.n, R.d)), null]], first: `$${quad}$ ifadesini çarpanlarına ayır; $${lin(1, -a)}$ çıkacak.`,
          solution: [`$${quad} = ${root(a)}(${lin(1, m)})$.`, way === 'bol' ? `$\\dfrac{f(x)}{${lin(1, -a)}} \\cdot \\dfrac{1}{${lin(1, m)}} \\to ${K} \\cdot \\dfrac{1}{${a + m}} = ${tex(R)}$.` : `$\\dfrac{${lin(1, -a)}}{f(x)} \\cdot (${lin(1, m)}) \\to \\dfrac{1}{${K}} \\cdot ${par(a + m)} = ${tex(R)}$.`], data: { way, a, b: 0, K, ask: way === 'bol' ? `\\dfrac{y}{${quad}}` : `\\dfrac{${quad}}{y}` } });
      },
    },
    {
      id: 'mutlak', title: 'Mutlak değerli limit', exam: 'AYT',
      see: '“$\\lim\\limits_{x \\to 3^{-}} \\dfrac{x^2 - 9}{|x - 3|}$ kaçtır?”',
      move: 'Hangi yandan gelindiğine bak: soldan $x < 3$, yani $|x - 3| = -(x - 3)$. Sonra sadeleştir.',
      trap: 'Mutlak değeri işaretine bakmadan kaldırmak.',
      make: (rng) => {
        const way = pick(rng, ['payda', 'payda', 'pay', 'toplam']); const [a, m] = until(rng, () => [int(rng, -4, 6), int(rng, -5, 7)], ([x, y]) => x && y && x + y && Math.abs(x + y) > 1 && y !== -x); const s = pick(rng, ['-', '+']); const g = s === '-' ? -1 : 1; const quad = poly(polyMul([-a, 1], [m, 1])); const V = a + m; const u = lin(1, -a); const cmp = s === '-' ? '<' : '>';
        const open = `|${u}| = ${s === '-' ? `-(${u})` : u}`;
        if (way === 'toplam') { const right = 2 * V; const src = `\\dfrac{${quad}}{|${u}|}`; return quiz(rng, { stem: `$${LIM(a, '+')} ${src} - ${LIM(a, '-')} ${src}$ kaçtır?`, right, wrong: [[0, 'İki yandan limit aynı sanılmış; mutlak değer yüzünden zıt işaretli.'], [V, 'Yalnız bir yan alınmış.'], [-right, 'İşaret hatası.'], [-V, null], [right + 2, null]], first: 'Mutlak değeri her yan için ayrı aç.', solution: [`Sağdan $|${u}| = ${u}$: limit $${V}$.`, `Soldan $|${u}| = -(${u})$: limit $${-V}$.`, `$${V} - ${par(-V)} = ${right}$.`], data: { a, ask: [[src, '+', 1], [src, '-', -1]] } }); }
        const src = way === 'payda' ? `\\dfrac{${quad}}{|${u}|}` : `\\dfrac{|${u}|}{${quad}}`; const R = way === 'payda' ? rat(g * V) : rat(g, V);
        return quiz(rng, { stem: `$${LIM(a, s)} ${src}$ limitinin değeri kaçtır?`, right: val(R), wrong: [[val(rat(-R.n, R.d)), s === '-' ? `Soldan $${u} < 0$; mutlak değer işaret değiştirir.` : `Sağdan $${u} > 0$; mutlak değer işaret değiştirmez.`], [val(rat(R.d, R.n)), 'Kesir ters çevrilmiş.'], [0, '$\\dfrac{0}{0}$, 0 demek değil.'], [way === 'payda' ? g * (a - m) : val(rat(g, a - m || 1)), `Kalan çarpan $${lin(1, m)}$; işareti ters alınmış.`], [g, `$${lin(1, m)}$ çarpanı unutulmuş.`], [val(rat(R.n + R.d, R.d)), null]], first: `$x ${cmp} ${a}$ iken $${u}$ ifadesinin işareti ne?`, solution: [`$x ${cmp} ${a}$: $${open}$.`, `$${quad} = ${root(a)}(${lin(1, m)})$; sadeleşince $${way === 'payda' ? `${g < 0 ? '-' : ''}(${lin(1, m)})` : `${g < 0 ? '-' : ''}\\dfrac{1}{${lin(1, m)}}`}$.`, `$x = ${a}$ için $${tex(R)}$.`], data: { a, ask: [[src, s, 1]] } });
      },
    },
    {
      id: 'trigli', title: 'Trigonometrik 0/0', exam: 'AYT',
      see: '“$\\lim\\limits_{x \\to 0} \\dfrac{1 - \\cos 2x}{\\sin^2 x}$ kaçtır?”',
      move: 'Özdeşlikle aynı fonksiyona çevir: $1 - \\cos 2x = 2\\sin^2 x$, $\\cos^2 x = (1 - \\sin x)(1 + \\sin x)$. Sonra sadeleştir.',
      trap: '$\\sin 2x$ içinden 2’yi dışarı alıp $2\\sin x$ yazmak.',
      make: (rng) => {
        const [k, m] = until(rng, () => [int(rng, 1, 6), int(rng, 1, 5)], ([x, y]) => gcd(x, y) === 1); const K = (t) => (k > 1 ? `${k}${t}` : t); const M = (t) => (m > 1 ? `${m}${t}` : t); const c = until(rng, () => int(rng, -4, 6), (x) => x && x !== 1);
        const t2 = 'Özdeşlikteki 2 çarpanı unutulmuş.'; const one = 'Kalan çarpan $1 + 1 = 2$ eder; 1 alınmış.'; const same = 'Hangi özdeşlik pay ile paydaya ortak bir çarpan verir?'; const mid = c + 1 ? `${c + 1 > 0 ? '-' : '+'} ${Math.abs(c + 1) > 1 ? Math.abs(c + 1) : ''}` : '';
        const [src, at, R, how, slip, why, hint] = pick(rng, [
          [`\\dfrac{${K('\\sin 2x')}}{${M('\\sin x')}}`, [0, 1], rat(2 * k, m), '$\\sin 2x = 2\\sin x \\cos x$; $\\sin x$ sadeleşir, $\\cos 0 = 1$ kalır.', rat(k, m), t2, same],
          [`\\dfrac{${K('\\cos^2 x')}}{${m > 1 ? `${m} - ${m}\\sin x` : '1 - \\sin x'}}`, [1, 2], rat(2 * k, m), '$\\cos^2 x = (1 - \\sin x)(1 + \\sin x)$; $1 - \\sin x$ sadeleşir, $1 + \\sin \\dfrac{\\pi}{2} = 2$ kalır.', rat(k, m), one, same],
          [`\\dfrac{${K('\\sin^2 x')}}{${m > 1 ? `${m} - ${m}\\cos x` : '1 - \\cos x'}}`, [0, 1], rat(2 * k, m), '$\\sin^2 x = (1 - \\cos x)(1 + \\cos x)$; $1 - \\cos x$ sadeleşir, $1 + \\cos 0 = 2$ kalır.', rat(k, m), one, same],
          [`\\dfrac{${k > 1 ? `${k} - ${k}\\cos 2x` : '1 - \\cos 2x'}}{${M('\\sin^2 x')}}`, [0, 1], rat(2 * k, m), '$1 - \\cos 2x = 2\\sin^2 x$; $\\sin^2 x$ sadeleşir.', rat(k, m), t2, same],
          [`\\dfrac{${K('\\sin 2x')}}{${M('\\cos x')}}`, [1, 2], rat(2 * k, m), '$\\sin 2x = 2\\sin x \\cos x$; $\\cos x$ sadeleşir, $\\sin \\dfrac{\\pi}{2} = 1$ kalır.', rat(k, m), t2, same],
          [`\\dfrac{\\sin^2 x ${mid && `${mid}\\sin x `}${signed(c)}}{\\sin x - 1}`, [1, 2], rat(1 - c), `$\\sin x = t$ de: $t^2 ${mid && `${mid}t `}${signed(c)} = (t - 1)(t ${signed(-c)})$. Kalan $\\sin x ${signed(-c)}$, $\\sin \\dfrac{\\pi}{2} = 1$.`, rat(1 + c), `Kalan çarpan $\\sin x ${signed(-c)}$; işareti ters alınmış.`, '$\\sin x = t$ de, payı çarpanlarına ayır.'],
        ]);
        const place = at[0] === 0 ? '0' : '\\frac{\\pi}{2}'; const V = val(R);
        return quiz(rng, { stem: `$${LIM(place)} ${src}$ limitinin değeri kaçtır?`, right: V, wrong: [[val(slip), why], [0, '$\\dfrac{0}{0}$, 0 demek değil.'], [R.n && Math.abs(R.n) !== R.d ? val(rat(R.d, R.n)) : null, 'Kesir ters çevrilmiş.'], [1, '$\\dfrac{0}{0}$, 1 demek değil.'], [val(rat(-R.n, R.d)), 'İşaret hatası.'], [val(rat(2 * R.n, R.d)), null], [val(rat(R.n + R.d, R.d)), null]], first: `$x = ${place}$ yazınca $\\dfrac{0}{0}$. ${hint}`, solution: [how, `Limit $${tex(R)}$.`], data: { src, at } });
      },
    },
    {
      id: 'kural-denklem', title: 'İki limitten üçüncüsü', exam: 'AYT',
      see: '$f$ ile $g$’nin kuralı yok; “$\\lim (2f(x) - g(x)) = 5$ ve $\\lim (f(x) + g(x)) = 4$” gibi iki eşitlik var.',
      move: '$\\lim f = A$, $\\lim g = B$ de. İki denklemi çöz, isteneni $A$ ve $B$ ile yaz.',
      trap: 'Verilen iki sonucu doğrudan çarpmak ya da bölmek.',
      make: kuralDenklem,
    },
    {
      id: 'her-zaman', title: 'Limit bilgisinden kesin çıkanlar', exam: 'AYT',
      see: 'Kural ve grafik yok; bir limit bilgisi ile I, II, III. “Hangileri **her zaman** doğrudur?”',
      move: 'Her ifadeyi bozan bir örnek ara: noktadaki değer başka olsun, limit 0 olsun, iki sıçrama birbirini kapatsın.',
      trap: 'Bilgiye uymayan bir örnekle ifadeyi elemek.',
      make: (rng) => (rng() < 0.35 ? limitYargi(rng) : ikiYargi(rng)),
    },
    {
      id: 'yerine-yaz', title: 'Doğrudan yerine yaz', exam: 'AYT',
      see: '“$\\lim\\limits_{x \\to 6} \\dfrac{x^2 - \\sqrt{x + 3}}{x - 5}$ kaçtır?” $x = 6$ için payda 0 değil.',
      move: 'Önce $x = a$ yaz. Payda 0 olmuyorsa çıkan sayı limittir; iş bitti.',
      trap: 'Her limitte çarpan aramak. $\\dfrac{0}{0}$ çıkmadıysa sadeleştirecek bir şey yok.',
      make: (rng) => {
        const way = pick(rng, ['kesir', 'kesir', 'kok', 'sifir']); const [a, d] = until(rng, () => [int(rng, -4, 6), int(rng, -7, 7)], ([x, y]) => x && y && Math.abs(x + y) > 1); const D = a + d; const den = lin(1, d); const first = `$x = ${a}$ yaz: payda 0 oluyor mu?`;
        const low = `Payda $${a} ${signed(d)} = ${D}$; 0 değil.`;
        if (way === 'sifir') {
          const r = until(rng, () => int(rng, -6, 7), (x) => x && x !== a && x !== -a && x !== -d); const c = polyMul([-a, 1], [-r, 1]); const src = `\\dfrac{${poly(c)}}{${den}}`;
          return quiz(rng, { stem: `$${LIM(a)} ${src}$ limitinin değeri kaçtır?`, right: 0, wrong: [[a - r, `Payda $x = ${a}$ için ${say(D)}; sadeleşecek ortak çarpan yok.`], [val(rat(a - r, D)), 'Pay 0; kalan çarpanla bölme yapılmaz.'], [D, 'Bu, yalnız payda.'], [1, null], [-1, null]], first, solution: [`Pay $${plug(c, a)}$.`, low, `$\\dfrac{0}{${D}} = 0$. Bölünen 0 ise sonuç 0’dır; tanımsız olan, 0’a bölmektir.`], data: { src, a } });
        }
        if (way === 'kok') {
          const c = until(rng, () => int(rng, 1, 6), (x) => x * x !== a && x !== a * a); const m = c * c - a; const u = `\\sqrt{${m ? lin(1, m) : 'x'}}`; const N = a * a - c; const src = `\\dfrac{x^2 - ${u}}{${den}}`;
          return quiz(rng, { stem: `$${LIM(a)} ${src}$ limitinin değeri kaçtır?`, right: val(rat(N, D)), wrong: [[val(rat(a * a + c, D)), 'Kökün önündeki eksi unutulmuş.'], [val(rat(a * a - c * c, D)), `Kök alınmamış: $\\sqrt{${c * c}} = ${c}$.`], [N, 'Paydaya bölünmemiş.'], [val(rat(-N, D)), 'İşaret hatası.'], [val(rat(N + 1, D)), null], [val(rat(N - 1, D)), null], [val(rat(N + D, D)), null]], first, solution: [`Pay $${a * a} - \\sqrt{${c * c}} = ${N}$.`, low, `Limit $${tex(rat(N, D))}$.`], data: { src, a } });
        }
        const [p, q] = until(rng, () => [int(rng, -6, 6), int(rng, -9, 9)], ([x, y]) => x && y && a * a + x * a + y); const c = [q, p, 1]; const N = polyAt(c, a); const src = `\\dfrac{${poly(c)}}{${den}}`;
        return quiz(rng, { stem: `$${LIM(a)} ${src}$ limitinin değeri kaçtır?`, right: val(rat(N, D)), wrong: [[val(rat(N - 2 * p * a, D)), `$${coef(p, 'x')}$ teriminde işaret hatası.`], [val(rat(N - 2 * a * a, D)), a < 0 ? `$(${a})^2 = ${a * a}$; eksi alınmış.` : null], [N, 'Paydaya bölünmemiş.'], [val(rat(-N, D)), 'İşaret hatası.'], [val(rat(N + 1, D)), null], [val(rat(N - 1, D)), null], [val(rat(N + D, D)), null]], first, solution: [`Pay $${plug(c, a)}$.`, low, `Limit $${tex(rat(N, D))}$.`], data: { src, a } });
      },
    },
    {
      id: 'grafik-yargi', title: 'Grafik üzerinde üç yargı', exam: 'AYT',
      see: 'Boş ve dolu noktalı bir grafik, altında soldan limit, sağdan limit ve değer hakkında üç cümle.',
      move: 'Her cümle için parmağını o yandan yürüt, vardığın yüksekliği yaz; sonra cümleyle karşılaştır.',
      trap: 'Dolu nokta başka yerde diye “limit yok” demek. Limitin olup olmadığına iki **yol** karar verir.',
      make: (rng) => {
        const [p, q] = until(rng, () => [int(rng, -3, 1), int(rng, 1, 5)], ([x, y]) => y - x >= 2 && y - x <= 5); const h = () => int(rng, -2, 5);
        const P = until(rng, () => [p, q].map((x) => { const l = h(); const r = rng() < 0.45 ? l : h(); return [x, l, r, rng() < 0.2 ? null : pick(rng, [l, r, h()])]; }), (L) => L.every(([, l, r, v]) => l !== r || v !== l) && L.some(([, l, r]) => l === r) && L.some(([, l, r]) => l !== r));
        const [y0, y3] = until(rng, () => [h(), h()], ([u, v]) => u !== P[0][1] && v !== P[1][2]);
        const pool = P.flatMap(([x, l, r, v]) => {
          const meet = l === r; const far = until(rng, h, (y) => y !== l && y !== r); const [u, w] = [pick(rng, [l, l, meet ? far : r]), pick(rng, [r, r, meet ? far : l])]; const z = pick(rng, [v ?? l, l]);
          return [
            ['sol', x, u, `$${LIM(x, '-')} f(x) = ${u}$`, u === l, `Soldan yürüyen ${ek(l, 'e')} varıyor.`],
            ['sag', x, w, `$${LIM(x, '+')} f(x) = ${w}$`, w === r, `Sağdan yürüyen ${ek(r, 'e')} varıyor.`],
            ['yok', x, 0, `$f$ fonksiyonunun $x = ${x}$ noktasında limiti yoktur.`, !meet, meet ? `İki yandan da ${ek(l, 'e')} varılıyor; limit ${say(l)}.` : `Soldan ${say(l)}, sağdan ${say(r)}.`],
            ['iki', x, l, `$${LIM(x)} f(x) = ${l}$`, meet, meet ? `İki yandan da ${ek(l, 'e')} varılıyor.` : `Soldan ${say(l)}, sağdan ${say(r)}; tek bir limit yok.`],
            ['deger', x, z, `$f(${x}) = ${z}$`, v === z, v === null ? `$x = ${x}$ noktasında dolu nokta yok; değer tanımsız.` : `Dolu nokta ${say(v)} yüksekliğinde.`],
          ];
        }).concat([['ara', p, q, `$(${p}, ${q})$ aralığındaki her noktada $f$ fonksiyonunun limiti vardır.`, true, `${say(p)} ile ${say(q)} arasında çizgi hiç kopmuyor.`]]);
        const three = until(rng, () => shuffle(rng, pool).slice(0, 3), (L) => L.some((c) => c[4]) && L.some((c) => !c[4]) && new Set(L.map((c) => c[0])).size === 3);
        return statements(rng, { stem: 'Şekilde $f$ fonksiyonunun grafiği verilmiştir. Buna göre', ask: 'ifadelerinden hangileri doğrudur?', items: three.map(([, , , text, ok, why]) => [text, ok, why]), first: 'Cümle hangisini soruyor: soldan mı, sağdan mı, noktanın kendisini mi?', figure: frame([p - 2.6, q + 2.6], broken([p - 2.2, y0], P, [q + 2.2, y3]), told(P)), data: { claims: three.map(([id, x, v]) => [id, x, v]) } });
      },
    },
    {
      id: 'limitsiz-nokta', title: 'Kaç noktada limit var?', exam: 'AYT',
      see: 'Delikli, sıçramalı, köşeli bir grafik; “$x$’in kaç tam sayı değeri için $f$’nin **limiti vardır**?”',
      move: 'Limiti bozan tek şey **sıçrama**dır. Delik, kaymış nokta ve köşe limiti bozmaz.',
      trap: 'Boş nokta görünce “limit yok” demek. İki yol aynı boş noktaya geliyorsa limit vardır.',
      make: (rng) => {
        const from = int(rng, -5, -2); const h = () => int(rng, -2, 5); const X = []; let at = from; for (let i = 0; i < 4; i += 1) { at += int(rng, 1, 2); X.push(at); } const to = at + int(rng, 1, 2);
        const kinds = until(rng, () => X.map(() => pick(rng, ['sicrama', 'kayik', 'delik', 'kirik'])), (L) => { const j = L.filter((k) => k === 'sicrama').length; return j >= 1 && j <= 2 && L.some((k) => k === 'kayik' || k === 'delik'); });
        const P = X.map((x, i) => { const l = h(); const r = kinds[i] === 'sicrama' ? until(rng, h, (v) => Math.abs(v - l) > 1) : l; return [x, l, r, kinds[i] === 'delik' ? null : kinds[i] === 'kayik' ? until(rng, h, (v) => Math.abs(v - l) > 1) : pick(rng, [l, r])]; });
        const [y0, y9] = [h(), h()]; const J = kinds.filter((k) => k === 'sicrama').length; const other = kinds.filter((k) => k === 'kayik' || k === 'delik').length; const all = to - from - 1; const right = all - J; const bad = X.filter((_, i) => kinds[i] === 'sicrama');
        const items = [...broken([from, y0], P, [to, y9]), { type: 'point', x: from, y: y0, color: 'blue', r: 6, hollow: true }, { type: 'point', x: to, y: y9, color: 'blue', r: 6, hollow: true }];
        return quiz(rng, {
          stem: `Şekilde $(${from}, ${to})$ aralığında tanımlı $f$ fonksiyonunun grafiği verilmiştir. Bu aralıkta $x$’in kaç farklı **tam sayı** değeri için $f$ fonksiyonunun limiti vardır?`, right, valid: (x) => x >= 0,
          wrong: [[right - other, 'Delikli ve kaymış noktalar da elenmiş. Oralarda iki yol buluşuyor; limit var.'], [all, 'Sıçrama olan yerler de sayılmış.'], [J, 'Limitin **olmadığı** yerler sayılmış.'], [right + 2, 'Aralığın uçları da sayılmış.'], [right + 1, null], [right - 1, null]],
          first: 'Yalnız sıçrama olan $x$’leri bul; gerisinde limit var.', figure: frame([from - 0.6, to + 0.6], items, `${told(P)}; uçlar x = ${say(from)} ve x = ${say(to)}`), solution: [`Aralıkta ${all} tam sayı var: ${say(from + 1)}, …, ${say(to - 1)}.`, `Sıçrama: ${bad.map((x) => `$x = ${x}$`).join(', ')}.`, `$${all} - ${J} = ${right}$.`], data: { from, to },
        });
      },
    },
    {
      id: 'tekrar-limit', title: 'Tekrar eden fonksiyonda limit', exam: 'AYT',
      see: '“Her $x$ için $f(x) = f(x + 3)$. Buna göre $\\lim\\limits_{x \\to 50^{+}} f(x)$ kaçtır?”',
      move: 'Uzaktaki sayıyı tekrar boyuna böl; **kalan** hangi noktaysa limit oradakiyle aynı.',
      trap: 'Tam bölünen yerde soldan limiti 0’ın solundan okumayı unutmak: orası, parçanın **sağ ucu**.',
      make: (rng) => {
        const [T, k, n] = until(rng, () => [int(rng, 3, 5), pick(rng, [-2, -1, 1, 2, 3]), int(rng, -4, 6)], ([t, a, b]) => b && a * t + b); const row = lin(k, n); const f = (r) => k * r + n; const stem = `Gerçel sayılar kümesinde tanımlı $f$ fonksiyonu her $x$ için $f(x) = f(x + ${T})$ eşitliğini sağlıyor. $0 \\le x < ${T}$ iken $f(x) = ${row}$ olduğuna göre,`;
        if (rng() < 0.45) {
          const [N, r] = until(rng, () => { const m = int(rng, 10, 32); return [m, m % T]; }, ([, x]) => x); const cycle = range(0, T - 1).reduce((s, x) => s + f(x), 0); const full = Math.floor(N / T); const rest = range(1, r).reduce((s, x) => s + f(x), 0); const right = full * cycle + rest;
          return quiz(rng, { stem: `${stem} $\\lim\\limits_{x \\to 1^{+}} f(x) + \\lim\\limits_{x \\to 2^{+}} f(x) + \\dots + \\lim\\limits_{x \\to ${N}^{+}} f(x)$ toplamı kaçtır?`, right, step: Math.max(1, Math.abs(k)), wrong: [[full * cycle, `Artan ${r} terim eklenmemiş.`], [(full + 1) * cycle, 'Yarım kalan tekrar tam sayılmış.'], [full * range(1, T).reduce((s, x) => s + f(x), 0) + rest, `$x = ${T}$ noktasında sağdan limit ${say(f(0))}; parça yeniden başlar.`], [range(1, N).reduce((s, x) => s + f(x), 0), 'Tekrar hesaba katılmamış; kural bütün sayılara uygulanmış.']], first: `Bir tekrarda (${T} ardışık noktada) toplam kaç?`, solution: [`Bir tekrar: ${range(1, T).map((x) => `$${f(x % T)}$`).join(', ')}; toplam ${say(cycle)}.`, `$${N} = ${full} \\cdot ${T} + ${r}$: ${full} tam tekrar, artan ${range(1, r).map((x) => `$${f(x)}$`).join(', ')}.`, `$${full} \\cdot ${par(cycle)} ${signed(rest)} = ${right}$.`], data: { T, k, n, sum: N } });
        }
        const [M, A] = until(rng, () => [T * int(rng, 4, 20), int(rng, 20, 99)], ([, y]) => y % T); const r = A % T; const [L, B] = [f(T), f(r)]; const right = L + B;
        return quiz(rng, { stem: `${stem} $${LIM(M, '-')} f(x) + ${LIM(A)} f(x)$ kaçtır?`, right, wrong: [[f(0) + B, `${ek(M, 'e')} soldan gelirken parçanın sağ ucuna varılır: ${say(L)}.`], [f(M) + f(A), 'Tekrar hesaba katılmamış; kural doğrudan uygulanmış.'], [L + f(T - r), 'Kalan ters yönden sayılmış.'], [L, 'İkinci limit eklenmemiş.'], [right + k, null], [right - k, null]], first: `${M} ve ${ek(A, 'i')} ${ek(T, 'e')} böl: kalanlar ne?`, solution: [`$${M} = ${M / T} \\cdot ${T}$; soldan gelirken $x \\to ${T}^{-}$ gibidir: $${k === 1 ? '' : k === -1 ? '-' : `${k} \\cdot `}${T} ${signed(n)} = ${L}$.`, `$${A} = ${Math.floor(A / T)} \\cdot ${T} + ${r}$: $f$, $x = ${r}$ noktasındaki gibi davranır; limit ${say(B)}.`, `Toplam ${say(right)}.`], data: { T, k, n, ask: [[M, '-'], [A, '+']] } });
      },
    },
    {
      id: 'bileske-limit', title: 'Grafikten bileşke limiti', exam: 'AYT',
      see: 'Kopuk bir grafik; “$\\lim\\limits_{x \\to 1^{+}} (f \\circ f)(x)$ kaçtır?”',
      move: 'İki adım at. Önce içteki $f(x)$ **hangi sayıya, hangi yandan** gidiyor? Sonra o sayıya o yandan yaklaş.',
      trap: 'Dıştaki için de baştaki yanı kullanmak. Yanı artık $x$ değil, $f(x)$ belirler.',
      make: (rng) => {
        const h = () => int(rng, -2, 5);
        const { P, start, end, a, s, w, o } = until(rng, () => { const p = int(rng, -2, 1); const q = p + int(rng, 2, 3); const L = [p, q].map((x) => { const [l, r] = [h(), h()]; return [x, l, r, pick(rng, [l, r, h()])]; }); const [y0, y3] = [h(), h()]; const i = int(rng, 0, 1); const side = pick(rng, ['-', '+']); return { P: L, start: [p - 2, y0], end: [q + 2, y3], a: L[i][0], s: side, w: L[i][side === '-' ? 1 : 2], o: side === '-' ? [y0, L[0][2]][i] : [L[1][1], y3][i] }; }, (g) => { const t = g.P.find(([x]) => x === g.w); return t && g.o !== g.w && g.P.every(([, l, r]) => l !== r) && t[1] !== g.w && t[2] !== g.w; });
        const t = P.find(([x]) => x === w); const up = o > w; const [R, F] = up ? [t[2], t[1]] : [t[1], t[2]]; const yan = up ? '+' : '-';
        return quiz(rng, {
          stem: `Şekilde $f$ fonksiyonunun grafiği verilmiştir. Buna göre $${LIM(a, s)} (f \\circ f)(x)$ kaçtır?`, right: R,
          wrong: [[F, `$f(x)$ değerleri ${ek(w, 'den')} ${up ? 'büyük' : 'küçük'}; ${ek(w, 'e')} ${up ? 'sağdan' : 'soldan'} gidiliyor.`], [t[3], 'Dolu nokta okunmuş; limit noktanın değerine bakmaz.'], [w, 'Yalnız içteki limit bulunmuş; $f$ bir kez daha uygulanacak.'], [R + 1, null], [R - 1, null], [R + 2, null]],
          first: `$x$, ${ek(a, 'e')} ${s === '-' ? 'soldan' : 'sağdan'} giderken $f(x)$ hangi sayıya, **hangi yandan** gidiyor?`, figure: frame([P[0][0] - 2.4, P[1][0] + 2.4], broken(start, P, end), told(P)),
          solution: [`$x \\to ${a}^{${s}}$ iken $f(x) \\to ${w}$. Yol üzerindeki değerler ${ek(w, 'den')} ${up ? 'büyük' : 'küçük'}: ${ek(w, 'e')} **${up ? 'sağdan' : 'soldan'}**.`, `$${LIM(w, yan)} f(x) = ${R}$.`], data: { a, s },
        });
      },
    },
    {
      id: 'bileske-parcali', title: 'Parçalı fonksiyonda bileşke limiti', exam: 'AYT',
      see: 'İki satırlı $f$; “$\\lim\\limits_{x \\to 1^{-}} (f \\circ f)(x)$ kaçtır?” İçteki değer tam ek yerine gidiyor.',
      move: 'İçteki satırın değeri ek yerine **alttan mı üstten mi** geliyor, işaretine bak. Dıştaki satırı bu seçer.',
      trap: '$x$ soldan geliyor diye dışta da “küçük” satırını kullanmak. Azalan satır yönü çevirir.',
      make: (rng) => {
        const steps = [-3, -2, -1, 1, 2, 3]; const [c, a, m, u, v, s] = until(rng, () => [int(rng, -2, 3), int(rng, -4, 5), pick(rng, steps), pick(rng, steps), int(rng, -8, 8), pick(rng, ['-', '+'])], ([x, y, k, l, b]) => { const n = x - k * y; const [A, B] = [k * x + n, l * x + b]; return x !== y && y && b && n && A !== B && A !== x && B !== x && Math.abs(A) < 25; });
        const n = c - m * a; const low = a < c; const [mine, other] = [lin(m, n), lin(u, v)]; const [A, B] = [m * c + n, u * c + v]; const up = (m > 0) === (s === '+'); const own = up !== low; const [R, F] = own ? [A, B] : [B, A]; const rows = low ? [mine, other] : [other, mine]; const word = up ? 'büyük' : 'küçük';
        return quiz(rng, {
          stem: `$f(x) = ${cases([[rows[0], `x < ${c}`], [rows[1], `x \\ge ${c}`]])}$ olduğuna göre, $${LIM(a, s)} (f \\circ f)(x)$ kaçtır?`, right: R,
          wrong: [[F, `$x \\to ${a}^{${s}}$ iken $${mine}$ değerleri ${ek(c, 'den')} ${word}; dıştaki satırı bu seçer.`], [c, 'Yalnız içteki limit bulunmuş; $f$ bir kez daha uygulanacak.'], [A + B, 'İki satırın değeri toplanmış.'], [R + 1, null], [R - 1, null], [R + 2, null]],
          first: `$x = ${a}$ hangi satırda? O satır ${ek(c, 'e')} üstten mi, alttan mı yaklaşıyor?`, solution: [`$${a} ${low ? '<' : '>'} ${c}$: içteki satır $${mine}$, limiti ${say(c)}.`, `$x ${s === '-' ? '<' : '>'} ${a}$ iken $${mine} ${up ? '>' : '<'} ${c}$: dışta $x ${up ? '\\ge' : '<'} ${c}$ satırı, $${rows[up ? 1 : 0]}$.`, `$x = ${c}$ için ${say(R)}.`], data: { P: [[rows[0], -1e9, c], [rows[1], c, 1e9]], a, s },
        });
      },
    },
    {
      id: 'limitle-tanimli', title: 'Limitle tanımlanan yeni fonksiyon', exam: 'AYT',
      see: '“Her $x_0$ için $g(x_0) = 2f(x_0) - \\lim\\limits_{x \\to x_0^{+}} f(x)$.” $f$’nin grafiği verilmiş, $g(5)$ soruluyor.',
      move: 'Tanımı tarif gibi oku: $x_0$ yerine sayıyı koy; bir **dolu nokta**, bir **sağdan yükseklik** oku.',
      trap: '$f(x_0)$ ile limiti aynı sayı sanmak. Kopuk yerde ikisi farklı.',
      make: (rng) => {
        const [p, q] = until(rng, () => [int(rng, -3, 1), int(rng, 1, 5)], ([x, y]) => y - x >= 2 && y - x <= 5); const h = () => int(rng, -2, 5); const [u, v, s] = pick(rng, [[1, 1, '+'], [2, -1, '+'], [1, 1, '-'], [2, 1, '-'], [3, -1, '-'], [1, 2, '+']]); const side = (r, w) => r[w === '-' ? 1 : 2]; const sum = (P, f) => P.reduce((t, r) => t + f(r), 0);
        const P = until(rng, () => [p, q].map((x) => { const [l, r] = [h(), h()]; return [x, l, r, pick(rng, [l, r])]; }), (L) => L.every(([, l, r]) => l !== r) && L.some((r) => r[3] !== side(r, s)) && sum(L, (r) => u * r[3] + v * side(r, s)) !== sum(L, (r) => (u + v) * r[3])); const [y0, y3] = [h(), h()]; const T = s === '-' ? '+' : '-'; const right = sum(P, (r) => u * r[3] + v * side(r, s));
        const rule = `${coef(u, 'f(x_0)')} ${v < 0 ? '-' : '+'} ${Math.abs(v) > 1 ? Math.abs(v) : ''}${LIM('x_0', s)} f(x)`; const one = ([x, , , d], w) => `$g(${x}) = ${u > 1 ? `${u} \\cdot ${par(d)}` : d} ${v < 0 ? '-' : '+'} ${Math.abs(v) > 1 ? `${Math.abs(v)} \\cdot ` : ''}${par(w)} = ${u * d + v * w}$`;
        return quiz(rng, {
          stem: `Şekilde $f$ fonksiyonunun grafiği verilmiştir. $g$ fonksiyonu her $x_0 \\in \\mathbb{R}$ için $g(x_0) = ${rule}$ biçiminde tanımlanıyor. Buna göre $g(${p}) + g(${q})$ kaçtır?`, right,
          wrong: [[sum(P, (r) => u * r[3] + v * side(r, T)), `Limitler ${s === '-' ? 'soldan' : 'sağdan'} okunacaktı.`], [sum(P, (r) => (u + v) * r[3]), 'Limit yerine de dolu nokta okunmuş.'], [sum(P, (r) => (u + v) * side(r, s)), '$f(x_0)$ yerine de limit okunmuş.'], [right - (u * P[1][3] + v * side(P[1], s)), `$g(${q})$ eklenmemiş.`], [right + 1, null], [right - 1, null]],
          first: `$x_0 = ${p}$ için iki sayı oku: dolu nokta ve ${s === '-' ? 'soldan' : 'sağdan'} yükseklik.`, figure: frame([p - 2.6, q + 2.6], broken([p - 2.2, y0], P, [q + 2.2, y3]), told(P)), solution: [`${one(P[0], side(P[0], s))}.`, `${one(P[1], side(P[1], s))}.`, `Toplam ${say(right)}.`], data: { u, v, s, at: [p, q] },
        });
      },
    },
    {
      id: 'ic-kaydir', title: 'İçerideki hangi yandan geliyor?', exam: 'AYT',
      see: '“$f$’nin 2’de soldan limiti 6, sağdan limiti 3. $\\lim\\limits_{x \\to 3^{+}} f(5 - x)$ kaçtır?”',
      move: 'Parantezin içini ayrı hesapla: hangi sayıya, **hangi yandan** gidiyor? $x$ biraz büyükse $5 - x$ biraz küçüktür.',
      trap: '$x \\to 3^{+}$ görünce hep sağdan limiti yazmak. İçteki $-x$ yönü ters çevirir.',
      make: (rng) => {
        const [a, b, L, R, s] = until(rng, () => [int(rng, -4, 5), int(rng, -4, 6), int(rng, -6, 9), int(rng, -6, 9), pick(rng, ['-', '+'])], ([x, y, l, r]) => x && y && x !== y && l && r && Math.abs(l) !== Math.abs(r)); const same = [lin(1, b - a), lin(2, b - 2 * a), ...(a > 0 ? [`x^2${b - a * a ? ` ${signed(b - a * a)}` : ''}`] : [])]; const turn = [a + b ? `${a + b} - x` : '-x', `${b + 2 * a ? `${b + 2 * a} - 2x` : '-2x'}`];
        const [i, j] = [pick(rng, turn), pick(rng, same)]; const [k, l] = [pick(rng, [1, 2, 3]), pick(rng, [-2, -1, 1, 2])]; const flip = s === '-' ? '+' : '-'; const at = (w) => (w === '-' ? L : R); const [A, B] = [at(flip), at(s)]; const right = k * A + l * B; const name = (w) => (w === '-' ? 'soldan' : 'sağdan'); const term = (c, u) => `${Math.abs(c) > 1 ? Math.abs(c) : ''}f(${u})`;
        return quiz(rng, {
          stem: `$f$ fonksiyonu için $${LIM(b, '-')} f(x) = ${L}$ ve $${LIM(b, '+')} f(x) = ${R}$ olduğuna göre, $${LIM(a, s)} \\left(${term(k, i)} ${l < 0 ? '-' : '+'} ${term(l, j)}\\right)$ kaçtır?`, right,
          wrong: [[k * B + l * B, `$${i}$ azalan; $x$ ${s === '-' ? 'artarak' : 'azalarak'} gelirken o, ${ek(b, 'e')} ${name(flip)} gider.`], [k * B + l * A, 'İki yan yer değiştirmiş.'], [k * A + l * A, `$${j}$ yönü çevirmez; ${ek(b, 'e')} ${name(s)} gider.`], [A + B, 'Katsayılar unutulmuş.'], [right + 1, null], [right - 1, null], [right + 2, null]],
          first: `$x$, ${ek(a, 'den')} biraz ${s === '-' ? 'küçükken' : 'büyükken'} $${i}$ ne olur: ${ek(b, 'den')} büyük mü, küçük mü?`, solution: [`$${i} \\to ${b}^{${flip}}$: $f$ değeri ${say(A)}.`, `$${j} \\to ${b}^{${s}}$: $f$ değeri ${say(B)}.`, `$${k > 1 ? `${k} \\cdot ${par(A)}` : A} ${l < 0 ? '-' : '+'} ${Math.abs(l) > 1 ? `${Math.abs(l)} \\cdot ` : ''}${par(B)} = ${right}$.`], data: { a, s, b, L, R, terms: [[k, i], [l, j]] },
        });
      },
    },
    {
      id: 'kayan-grafik', title: 'Kaydırılmış fonksiyonun limiti', exam: 'AYT',
      see: '$f$’nin grafiği; “$\\lim\\limits_{x \\to 1^{-}} f(3 - x) + \\lim\\limits_{x \\to -1^{+}} f(x + 1)$ kaçtır?”',
      move: 'Grafiği kaydırma. Parantezin içi hangi sayıya, hangi yandan gidiyor, onu bul; **eldeki** grafikte oraya bak.',
      trap: 'Grafikte $x$’in kendisine bakmak. $f(3 - x)$ için $x = 1$’e değil, $3 - 1 = 2$’ye bakılır.',
      make: (rng) => {
        const h = () => int(rng, -2, 5); const [p, q] = until(rng, () => [int(rng, -3, 1), int(rng, 1, 5)], ([x, y]) => y - x >= 2 && y - x <= 5); const P = until(rng, () => [p, q].map((x) => { const [l, r] = [h(), h()]; return [x, l, r, pick(rng, [l, r])]; }), (L) => L.every(([, l, r]) => l !== r)); const [y0, y3] = [h(), h()];
        const term = (row, turn) => { const [x] = row; const a = until(rng, () => int(rng, -4, 5), (v) => v && v !== x && (!turn || v + x)); const s = pick(rng, ['-', '+']); const w = turn ? (s === '-' ? '+' : '-') : s; return { a, s, w, x, inner: turn ? `${a + x} - x` : lin(1, x - a), v: row[w === '-' ? 1 : 2], miss: row[w === '-' ? 2 : 1], dot: row[3] }; };
        const turn = rng() < 0.5; const [A, B] = shuffle(rng, [term(P[0], turn), term(P[1], !turn)]); const right = A.v + B.v; const line = (t) => `$x \\to ${t.a}^{${t.s}}$ iken $${t.inner} \\to ${t.x}^{${t.w}}$: grafikte ${ek(t.x, 'e')} ${t.w === '-' ? 'soldan' : 'sağdan'} gelince ${say(t.v)}.`; const turned = [A, B].find((t) => t.w !== t.s);
        return quiz(rng, {
          stem: `Şekilde $f$ fonksiyonunun grafiği verilmiştir. Buna göre $${LIM(A.a, A.s)} f(${A.inner}) + ${LIM(B.a, B.s)} f(${B.inner})$ kaçtır?`, right,
          wrong: [[right - turned.v + turned.miss, `$${turned.inner}$ yönü çevirir; ${ek(turned.x, 'e')} ${turned.w === '-' ? 'soldan' : 'sağdan'} gidilir.`], [A.miss + B.miss, 'İki yan da ters alınmış.'], [A.dot + B.dot, 'Dolu noktalar okunmuş.'], [A.v, 'İkinci limit eklenmemiş.'], [right + 1, null], [right - 1, null], [right + 2, null]],
          first: `Önce parantezler: $${A.inner}$ ve $${B.inner}$ hangi sayılara gidiyor?`, figure: frame([p - 2.6, q + 2.6], broken([p - 2.2, y0], P, [q + 2.2, y3]), told(P)), solution: [line(A), line(B), `Toplam ${say(right)}.`], data: { terms: [A, B].map((t) => [t.inner, t.a, t.s]) },
        });
      },
    },
    {
      id: 'iki-grafik', title: 'İki grafik, tek limit', exam: 'AYT',
      see: '$f$ ve $g$’nin grafikleri; “$\\lim\\limits_{x \\to 1} (f(x) + g(x))$ kaçtır?” İkisi de 1’de kopuk.',
      move: 'Soldan iki yüksekliği oku ve işlemi yap; sonra sağdan. İki sonuç aynıysa limit odur.',
      trap: '“İkisinin de limiti yok, öyleyse toplamın da yok” demek.',
      make: (rng) => {
        const one = rng() < 0.45; const op = pick(rng, one ? ['+', '-', '·'] : ['+', '+', '·', '-']); const of = (x, y) => (op === '+' ? x + y : op === '-' ? x - y : x * y); const h = () => int(rng, -2, 5); const c = int(rng, -1, 3);
        const [F, G] = until(rng, () => [0, 0].map(() => { const [l, r] = [h(), h()]; return [c, l, r, pick(rng, [l, r])]; }), ([f, g]) => f[1] !== f[2] && g[1] !== g[2] && ![f[1], f[2]].some((y) => [g[1], g[2]].includes(y)) && (one || of(f[1], g[1]) === of(f[2], g[2])) && (!one || of(f[1], g[1]) !== of(f[2], g[2])) && [f[1], f[2], g[1], g[2]].every(Boolean));
        const ends = until(rng, () => [h(), h(), h(), h()], ([a, b, d, e]) => Math.abs(a - d) > 1 && Math.abs(b - e) > 1); const s = pick(rng, ['-', '+']); const i = s === '-' ? 1 : 2; const right = of(F[i], G[i]); const other = of(F[3 - i], G[3 - i]); const dots = of(F[3], G[3]); const mix = `f(x) ${op === '·' ? '\\cdot' : op} g(x)`; const sg = op === '·' ? '\\cdot' : op; const name = (text, y, color) => ({ type: 'text', x: c - 2.2, y, text, color, dx: -10, dy: 5, anchor: 'end' });
        const items = [...broken([c - 2.2, ends[0]], [F], [c + 2.2, ends[1]]), ...broken([c - 2.2, ends[2]], [G], [c + 2.2, ends[3]], 'red'), name('f', ends[0], 'blue'), name('g', ends[2], 'red')]; const cross = of(F[1], G[2]);
        return quiz(rng, {
          stem: `Şekilde $f$ (mavi) ve $g$ (kırmızı) fonksiyonlarının grafikleri verilmiştir. Buna göre $${LIM(c, one ? s : '')} \\left(${mix}\\right)$ kaçtır?`, right,
          wrong: one ? [[other, `${s === '-' ? 'Sağdan' : 'Soldan'} yükseklikler okunmuş.`], [dots, 'Dolu noktalar okunmuş.'], [cross, 'Biri soldan, öteki sağdan okunmuş.'], [right + 1, null], [right - 1, null], [right + 2, null]] : [['Limit yoktur', `$f$ ile $g$’nin limiti yok; ama işlemin sonucu iki yandan da ${say(right)}.`], [cross, 'Biri soldan, öteki sağdan okunmuş.'], [dots, 'Dolu noktalar okunmuş.'], [right + 1, null], [right - 1, null], [right + 2, null]],
          first: one ? `İki grafikte de ${ek(c, 'e')} ${s === '-' ? 'soldan' : 'sağdan'} yürü.` : 'İki yanı ayrı ayrı hesapla, sonra karşılaştır.', figure: frame([c - 2.9, c + 2.6], items, `f: ${told([F])}; g: ${told([G])}`),
          solution: one ? [`${s === '-' ? 'Soldan' : 'Sağdan'}: $f \\to ${F[i]}$, $g \\to ${G[i]}$.`, `$${F[i]} ${sg} ${par(G[i])} = ${right}$.`] : [`Soldan: $${F[1]} ${sg} ${par(G[1])} = ${right}$.`, `Sağdan: $${F[2]} ${sg} ${par(G[2])} = ${right}$.`, `İki yan aynı: limit ${say(right)}.`], data: { c, s: one ? s : '', op },
        });
      },
    },
    {
      id: 'harf-degistir', title: 'Harf değiştir, tanıdık kesre dönsün', exam: 'AYT',
      see: 'Üslü ya da köklü $\\dfrac{0}{0}$: “$\\lim\\limits_{x \\to 0} \\dfrac{4^x + 3 \\cdot 2^x - 4}{2^x - 1}$”.',
      move: 'Tekrar eden parçaya $t$ de. $2^x = t$ ise $4^x = t^2$. $x \\to 0$ iken $t \\to 1$; artık çarpanlara ayır.',
      trap: '$x$’in gittiği sayıyı $t$’ye de yazmak. $x \\to 0$ iken $t \\to 2^0 = 1$.',
      make: (rng) => {
        const way = pick(rng, ['us', 'us', 'kok', 'kup']);
        if (way === 'kup') {
          const [t, k, m, flip] = until(rng, () => [pick(rng, [1, 2]), int(rng, 1, 5), int(rng, 1, 5), rng() < 0.5], ([, x, y]) => gcd(x, y) === 1); const [c, r] = ['\\sqrt[3]{x}', '\\sqrt{x}']; const X = t ** 6; const P = [`${k > 1 ? k : ''}${c} - ${k * t * t}`, `${m > 1 ? m : ''}${r} - ${m * t ** 3}`]; const base = rat(2 * k, 3 * m * t); const R = flip ? rat(base.d, base.n) : base; const src = `\\dfrac{${flip ? P[1] : P[0]}}{${flip ? P[0] : P[1]}}`; const plain = flip ? rat(m, k) : rat(k, m);
          return quiz(rng, { stem: `$${LIM(X)} ${src}$ limitinin değeri kaçtır?`, right: val(R), wrong: [[val(rat(R.d, R.n)), 'Kesir ters çevrilmiş.'], [val(plain), 'Yalnız katsayılar bölünmüş.'], [0, '$\\dfrac{0}{0}$, 0 demek değil.'], [1, '$\\dfrac{0}{0}$, 1 demek değil.'], [val(rat(-R.n, R.d)), null], [val(rat(R.n + R.d, R.d)), null], [val(rat(2 * R.n, R.d)), null]], first: '$x = t^6$ de: küpkök $t^2$, karekök $t^3$ olur.', solution: [`$x = t^6$: $\\sqrt[3]{x} = t^2$, $\\sqrt{x} = t^3$; $t \\to ${t}$.`, `$t^2 - ${t * t} = (t - ${t})(t + ${t})$, $t^3 - ${t ** 3} = (t - ${t})(${poly([t * t, t, 1], 't')})$; $t - ${t}$ sadeleşir.`, `$t = ${t}$: ortak çarpandan kalanlar ${2 * t} ve ${3 * t * t}. Katsayılarla limit $${tex(R)}$.`], data: { src, a: X } });
        }
        const [b, k] = way === 'us' ? [pick(rng, [2, 3, 5]), pick(rng, [0, 0, 1])] : [int(rng, 2, 7), 0]; const t = way === 'us' ? b ** k : b; const r = until(rng, () => int(rng, -7, 8), (x) => x && x !== t && x !== -t && t - x !== t); const S = t + r; const Q = t * r; const mid = (u, dot) => `${S > 0 ? '-' : '+'} ${Math.abs(S) > 1 ? `${Math.abs(S)}${dot}` : ''}${u}`; const X = way === 'us' ? k : t * t;
        const src = way === 'us' ? `\\dfrac{${b * b}^x ${mid(`${b}^x`, ' \\cdot ')} ${signed(Q)}}{${b}^x - ${t}}` : `\\dfrac{x ${mid('\\sqrt{x}', '')} ${signed(Q)}}{\\sqrt{x} - ${t}}`; const u = way === 'us' ? `${b}^x` : '\\sqrt{x}'; const right = t - r;
        return quiz(rng, { stem: `$${LIM(X)} ${src}$ limitinin değeri kaçtır?`, right, wrong: [[X - r, `$t$ yerine $x$’in gittiği sayı yazılmış; $t \\to ${t}$.`], [t + r, `Kalan çarpan $t ${signed(-r)}$; işareti ters alınmış.`], [0, '$\\dfrac{0}{0}$, 0 demek değil.'], [1, '$\\dfrac{0}{0}$, 1 demek değil.'], [right + 1, null], [right - 1, null]], first: `$${u} = t$ de. $x \\to ${X}$ iken $t$ hangi sayıya gider?`, solution: [`$${u} = t$, $${way === 'us' ? `${b * b}^x` : 'x'} = t^2$; $t \\to ${t}$.`, `$t^2 ${mid('t', '')} ${signed(Q)} = (t - ${t})(t ${signed(-r)})$; $t - ${t}$ sadeleşir.`, `$t = ${t}$: $${t} ${signed(-r)} = ${right}$.`], data: { src, a: X } });
      },
    },
    {
      id: 'grafikten-kesir', title: 'Paydaki fonksiyon grafikte', exam: 'AYT',
      see: 'Parabolün grafiği; “$\\lim\\limits_{x \\to 3} \\dfrac{f(x)}{2x - 6}$ kaçtır?” $f(3) = 0$, payda da 0.',
      move: 'Kökleri grafikten oku, $f(x) = a(x - r_1)(x - r_2)$ yaz. $a$’yı $y$ eksenini kestiği nokta verir. Sonra sadeleştir.',
      trap: 'Baştaki $a$ katsayısını unutup yalnız $(x - r_1)(x - r_2)$ yazmak.',
      make: (rng) => {
        const [A, r, z, k] = until(rng, () => [pick(rng, [1, -1, 2, -2]), int(rng, -4, 5), int(rng, -4, 5), pick(rng, [1, 2, 3, -1, -2])], ([w, x, y]) => x && y && Math.abs(x - y) > 1 && Math.abs(w) * (x - y) ** 2 <= 36 && Math.abs(w * x * y) <= 9); const f = (x) => A * (x - r) * (x - z); const y0 = f(0); const top = f((r + z) / 2); const R = rat(A * (r - z), k); const den = lin(k, -k * r); const [lo, hi] = [Math.min(r, z), Math.max(r, z)]; const [yl, yh] = [Math.min(0, y0, top) - 2, Math.max(0, y0, top) + 2]; const dot = (x, y) => ({ type: 'point', x, y, color: 'blue', r: 5 });
        return quiz(rng, {
          stem: `Şekilde ikinci dereceden $f$ fonksiyonunun grafiği verilmiştir. Buna göre $${LIM(r)} \\dfrac{f(x)}{${den}}$ kaçtır?`, right: val(R),
          wrong: [[val(rat(r - z, k)), A === 1 ? null : `Baş katsayı unutulmuş: $f(0) = ${y0}$ koşulundan $a = ${A}$.`], [val(rat(-R.n, R.d)), 'İşaret hatası.'], [val(rat(A * (r - z))), Math.abs(k) === 1 ? null : `Paydadaki ${say(k)} çarpanı unutulmuş.`], [0, '$\\dfrac{0}{0}$, 0 demek değil.'], [val(rat(A * (r + z), k)), 'Öteki kökün işareti ters alınmış.'], [val(rat(R.n + R.d, R.d)), null], [val(rat(R.n - R.d, R.d)), null]],
          first: 'Kökler hangi sayılar? $f(0)$ kaç?', figure: { x: [Math.min(lo, 0) - 1.6, Math.max(hi, 0) + 1.6], y: [yl, yh], xTickStep: 1, yTickStep: 2, xLabel: 'x', yLabel: 'y', height: 290, items: [{ type: 'fn', f, color: 'blue', width: 3 }, dot(r, 0), dot(z, 0), dot(0, y0), { type: 'text', x: 0, y: y0, text: say(y0), color: 'blue', dx: 10, dy: y0 > 0 ? -8 : 18, anchor: 'start' }], ariaLabel: `Parabol, x eksenini ${say(lo)} ve ${say(hi)}, y eksenini ${say(y0)} noktasında kesiyor` },
          solution: [`Kökler ${say(r)} ve ${say(z)}: $f(x) = a${root(r)}${root(z)}$. $f(0) = ${y0}$ için $a = ${A}$.`, `$\\dfrac{${A === 1 ? '' : A === -1 ? '-' : A}${root(r)}${root(z)}}{${k === 1 ? root(r).replace(/[()]/g, '') : `${k === -1 ? '-' : k}${root(r)}`}}$: $${root(r).replace(/[()]/g, '')}$ sadeleşir.`, `$x = ${r}$: limit $${tex(R)}$.`], data: { r, den },
        });
      },
    },
    {
      id: 'sekil-limit', title: 'Şekil kur, oranı sadeleştir', exam: 'AYT',
      see: 'Kare, küp ya da daire dilimi; alan ya da hacim $x$’e bağlı ve “$x \\to a$ iken oran kaça yaklaşır?” deniyor.',
      move: 'Alanı ya da hacmi $x$ ile yaz, kesri kur. Bundan sonrası bildiğin $\\dfrac{0}{0}$: çarpanla, sadeleştir.',
      trap: 'Şekli çizmeden formülü yazmaya çalışmak; hangi uzunluk $x$, hangisi $x - a$ karışır.',
      make: (rng) => {
        const way = pick(rng, ['cerceve', 'kup', 'kenar', 'dilim']); const a = int(rng, 2, 8); const u = `x - ${a}`;
        if (way === 'cerceve') { const k = pick(rng, [1, 2, 3]); const R = rat(2 * a, k); return quiz(rng, { stem: `$x > ${a}$ olmak üzere, bir kenarı $x$ santimetre olan kare kartondan bir kenarı ${a} santimetre olan kare kesilip atılıyor. Kalan parçanın alanı $A(x)$ santimetrekare olduğuna göre, $${LIM(a, '+')} \\dfrac{A(x)}{${lin(k, -k * a)}}$ kaçtır?`, right: val(R), wrong: [[0, '$\\dfrac{0}{0}$, 0 demek değil.'], [val(rat(a, k)), `Kalan çarpan $x + ${a}$; $x = ${a}$ için ${2 * a} eder.`], [val(rat(a * a, k)), 'Atılan karenin alanı alınmış.'], [val(rat(4 * a, k)), 'Çevre alınmış.'], [val(rat(R.n + R.d, R.d)), null], [val(rat(R.n + 2 * R.d, R.d)), null], [val(rat(1, 2 * a)), null]], first: '$A(x)$’i $x$ ile yaz: iki karenin alan farkı.', solution: [`$A(x) = x^2 - ${a * a} = (${u})(x + ${a})$.`, `$${u}$ sadeleşir; kalan $${k > 1 ? `\\dfrac{x + ${a}}{${k}}` : `x + ${a}`}$.`, `$x = ${a}$: $${tex(R)}$.`], data: { way, a, k } }); }
        if (way === 'kup') { const sq = rng() < 0.5; const R = sq ? rat(3 * a, 2) : rat(3 * a * a); return quiz(rng, { stem: `$x > ${a}$ olmak üzere, bir ayrıtı $x$ birim olan küp biçimindeki tahta bloktan bir ayrıtı ${a} birim olan küp çıkarılıyor. Kalan parçanın hacmi $V(x)$ birimküp olduğuna göre, $${LIM(a, '+')} \\dfrac{V(x)}{${sq ? `x^2 - ${a * a}` : u}}$ kaçtır?`, right: val(R), wrong: [[0, '$\\dfrac{0}{0}$, 0 demek değil.'], [sq ? a : a * a, sq ? '$x^3$ ile $x^2$ sadeleştirilmiş; toplam içinden sadeleştirme yapılmaz.' : `Kalan çarpanda yalnız bir terim alınmış; üçü de ${a * a}.`], [sq ? val(rat(2, 3 * a)) : 2 * a * a, sq ? 'Kesir ters çevrilmiş.' : null], [sq ? 3 * a : a ** 3, sq ? `Paydadan kalan $x + ${a} = ${2 * a}$ unutulmuş.` : 'Çıkarılan küpün hacmi alınmış.'], [val(rat(R.n + R.d, R.d)), null], [val(rat(R.n - R.d, R.d)), null]], first: '$V(x)$’i $x$ ile yaz: iki küpün hacim farkı.', solution: [`$V(x) = x^3 - ${a ** 3} = (${u})(${poly([a * a, a, 1])})$.`, sq ? `Paydada $(${u})(x + ${a})$ var; $${u}$ sadeleşir.` : `$${u}$ sadeleşir.`, `$x = ${a}$: $${sq ? `\\dfrac{${3 * a * a}}{${2 * a}} = ${tex(R)}` : R.n}$.`], data: { way, a, sq } }); }
        if (way === 'kenar') { const r = until(rng, () => int(rng, -6, a - 1), (x) => x && x !== -a); const c = polyMul([-a, 1], [-r, 1]); const right = a - r; return quiz(rng, { stem: `$x > ${a}$ olmak üzere, alanı $${poly(c)}$ birimkare olan bir dikdörtgenin kısa kenarı $${u}$ birimdir. $x$, ${ek(a, 'e')} yaklaşırken bu dikdörtgenin **uzun kenarı** kaç birime yaklaşır?`, right, valid: (x) => x >= 0, wrong: [[0, 'Kısa kenar 0’a yaklaşıyor; uzun kenar değil.'], [a + r > 0 ? a + r : null, `Öteki çarpan $${lin(1, -r)}$; işareti ters alınmış.`], [a, null], [right + 1, null], [right - 1, null], [right + 2, null]], first: 'Uzun kenar = alan bölü kısa kenar. Alanı çarpanlarına ayır.', solution: [`$${poly(c)} = (${u})(${lin(1, -r)})$.`, `Kısa kenar $${u}$, uzun kenar $${lin(1, -r)}$.`, `$x \\to ${a}$: uzun kenar ${ek(right, 'e')} yaklaşır. Alan ile kısa kenar 0’a giderken oranları sabit kalıyor.`], data: { way, a, c } }); }
        const [deg, w] = pick(rng, [[40, rat(1, 3)], [60, rat(1, 2)], [90, rat(3, 4)], [120, rat(1)], [240, rat(2)]]); const R = rat(2 * a * w.d, w.n);
        return quiz(rng, { stem: `$x > ${a}$ olmak üzere, merkez açısı $${deg}^\\circ$ ve yarıçapı $${u}$ birim olan daire diliminin alanı $S(x)$ birimkaredir. $\\pi$ yerine 3 alındığına göre, $${LIM(a, '+')} \\dfrac{(${u})(x^2 - ${a * a})}{S(x)}$ kaçtır?`, right: val(R), wrong: [[0, '$\\dfrac{0}{0}$, 0 demek değil.'], [val(rat(a * w.d, w.n)), `Kalan çarpan $x + ${a}$; $x = ${a}$ için ${2 * a} eder.`], [val(rat(2 * a * w.n, w.d)), 'Alandaki katsayıya bölmek yerine çarpılmış.'], [2 * a, 'Dilimin alanındaki katsayı unutulmuş.'], [val(rat(2 * a, 3)), 'Tam dairenin alanı alınmış.'], [val(rat(R.n + R.d, R.d)), null], [val(rat(R.n + 2 * R.d, R.d)), null], [val(rat(R.n - R.d, R.d)), null]], first: `Dilimin alanı: $\\pi r^2 \\cdot \\dfrac{${deg}}{360}$, $r = ${u}$.`, solution: [`$S(x) = 3 (${u})^2 \\cdot \\dfrac{${deg}}{360} = ${w.n === 1 && w.d === 1 ? '' : tex(w)}(${u})^2$.`, `Pay $(${u})^2(x + ${a})$; $(${u})^2$ sadeleşir.`, `$x = ${a}$: $${w.n === 1 && w.d === 1 ? 2 * a : `${2 * a} \\div ${tex(w)} = ${tex(R)}`}$.`], data: { way, a, deg } });
      },
    },
    {
      id: 'log-limit', title: 'Logaritma farkının limiti', exam: 'AYT',
      see: '“$\\lim\\limits_{x \\to 3^{+}} \\left(\\log_2 (x^2 - 9) - \\log_2 (x - 3)\\right)$”: iki terim de tek başına sınırsız küçülüyor.',
      move: 'Farkı tek logaritmada topla: $\\log \\dfrac{A}{B}$. İçini sadeleştir, sonra limiti **içeriye** al.',
      trap: 'Terimlerin limitini ayrı ayrı almak. İkisi de bir sayı değil; farkları sayı.',
      make: (rng) => {
        const [b, k] = pick(rng, [[2, 1], [2, 2], [2, 3], [3, 1], [3, 2], [5, 1]]); const G = b ** k; const a = until(rng, () => int(rng, -5, 6), (x) => x && x !== G && 2 * x !== G); const r = a - G; const quad = poly(polyMul([-a, 1], [-r, 1])); const u = lin(1, -a); const flip = rng() < 0.35; const [A, B] = flip ? [u, quad] : [quad, u]; const right = flip ? -k : k; const inner = flip ? `\\dfrac{${u}}{${root(a)}${root(r)}}` : `\\dfrac{${root(a)}${root(r)}}{${u}}`;
        return quiz(rng, {
          stem: `$${LIM(a, '+')} \\left(\\log_{${b}} (${A}) - \\log_{${b}} (${B})\\right)$ kaçtır?`, right,
          wrong: [[flip ? val(rat(1, G)) : G, 'Sadeleşen ifadenin değeri; logaritması alınmamış.'], [0, 'İki terim de sınırsız küçülüyor; farkları 0 demek değil.'], [-right, flip ? 'Bölünen ile bölen yer değiştirmiş.' : 'İşaret hatası.'], [right + 1, null], [right - 1, null], [right + 2, null]],
          first: 'İki logaritmayı tek logaritmada birleştir.', solution: [`$\\log_{${b}} ${inner}$; $${u}$ sadeleşir.`, `Kalan $${flip ? `\\dfrac{1}{${lin(1, -r)}}` : lin(1, -r)}$; $x = ${a}$ için $${flip ? `\\dfrac{1}{${G}}` : G}$.`, `$\\log_{${b}} ${flip ? `\\dfrac{1}{${G}}` : G} = ${right}$.`], data: { b, A, B, a },
        });
      },
    },
    {
      id: 'sikistir', title: 'İki eğrinin arasında kalan', exam: 'AYT',
      see: '“Her $x$ için $4 - x^2 \\le f(x) \\le x^2 + 4$. $\\lim\\limits_{x \\to 0} f(x)$ kaçtır?” $f$’nin kuralı yok.',
      move: 'Alt ve üst sınırın limitini ayrı ayrı bul. **Aynı sayı** çıkıyorsa arada kalan $f$ de oraya gider.',
      trap: '$f$’nin kuralını bulmaya çalışmak. Kuralı bilinmez ama yolu kapalıdır.',
      make: (rng) => {
        const [a, c, k, m] = until(rng, () => [int(rng, -4, 5), int(rng, -6, 9), pick(rng, [1, 1, 2, 3]), pick(rng, [1, 1, 2])], ([x, y]) => x && y && x !== y); const lo = [c - m * a * a, 2 * m * a, -m]; const hi = [c + k * a * a, -2 * k * a, k]; const extra = pick(rng, [0, 0, 1, 2]); const e = until(rng, () => int(rng, -5, 6), (x) => x && x * c !== c); const [ask, right, slip] = extra === 0 ? ['f(x)', c, null] : extra === 1 ? [`\\left(f(x) ${signed(e)}\\right)`, c + e, c] : ['\\left(x \\cdot f(x)\\right)', a * c, c];
        return quiz(rng, {
          stem: `$f$ fonksiyonu her $x$ gerçel sayısı için $${poly(lo)} \\le f(x) \\le ${poly(hi)}$ eşitsizliğini sağlıyor. Buna göre $${LIM(a)} ${ask}$ kaçtır?`, right,
          wrong: [[slip, 'Bu, yalnız $f$’nin limiti.'], [lo[0], 'Alt sınırın sabit terimi alınmış.'], [hi[0], 'Üst sınırın sabit terimi alınmış.'], [right + a, null], [right + 1, null], [right - 1, null], [right + 2, null]],
          first: `$x = ${a}$ değerini alt sınıra da üst sınıra da yaz.`, solution: [`Alt sınır: $${plug(lo, a)}$.`, `Üst sınır: $${plug(hi, a)}$.`, `Arada başka yer yok: $${LIM(a)} f(x) = ${c}$.`, ...(extra ? [`İstenen $${extra === 1 ? `${c} ${signed(e)}` : `${a} \\cdot ${par(c)}`} = ${right}$.`] : [])], data: { lo: poly(lo), hi: poly(hi), a, ask: extra === 0 ? 'y' : extra === 1 ? `y ${signed(e)}` : 'x \\cdot y' },
        });
      },
    },
    {
      id: 'sabit-limit', title: 'Her noktada aynı limit', exam: 'AYT',
      see: '“**Her** $k$ gerçel sayısı için $\\lim\\limits_{x \\to k} f(x) = 6$.” $f$ harfli bir polinom.',
      move: 'Her yerde aynı yüksekliğe gidiyorsa grafik yatay doğrudur: $x$’li terimlerin katsayıları 0, sabit terim 6.',
      trap: '$k$ yerine bir sayı koyup tek denklemle yetinmek. “Her $k$” üç ayrı koşul verir.',
      make: (rng) => {
        const [p, q, c, L] = until(rng, () => [int(rng, 1, 7), int(rng, -6, 6), int(rng, -8, 8), int(rng, -6, 9)], ([, y, z, w]) => y && z && w && w !== z); const s = L - c; const text = `ax^2 - ${p === 1 ? '' : p}x^2 ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}x - bx + c ${signed(s)}`; const [ask, f] = pick(rng, [['a + b + c', (x, y, z) => x + y + z], ['a + b - c', (x, y, z) => x + y - z], ['a \\cdot b + c', (x, y, z) => x * y + z]]); const right = f(p, q, c);
        return quiz(rng, {
          stem: `$f(x) = ${text}$ fonksiyonu **her** $k$ gerçel sayısı için $\\lim\\limits_{x \\to k} f(x) = ${L}$ koşulunu sağladığına göre, $${ask}$ kaçtır?`, right,
          wrong: [[f(p, q, L), `Sabit terim $c ${signed(s)}$; $c = ${L}$ sanılmış.`], [f(p, -q, c), '$b$’nin işareti ters.'], [f(-p, q, c), '$a$’nın işareti ters.'], [f(p, q, L + s), 'Sabit terimin işareti karşıya geçerken değişmemiş.'], [right + 1, null], [right - 1, null], [right + 2, null]],
          first: 'Her noktada aynı limit: grafik nasıl bir çizgi olmalı?', solution: [`$f(x) = (a - ${p})x^2 + (${q} - b)x + (c ${signed(s)})$.`, `Yatay doğru için $a = ${p}$, $b = ${q}$.`, `$c ${signed(s)} = ${L}$, $c = ${c}$. $${ask} = ${right}$.`], data: { text, L, ask },
        });
      },
    },
    {
      id: 'koklu-bilinmeyen', title: 'Kökün içinde bilinmeyen', exam: 'AYT',
      see: '“$\\lim\\limits_{x \\to 3} \\dfrac{\\sqrt{x + a} - 2}{x - 3} = b$ ise $a \\cdot b$ kaçtır?” İki harf, tek eşitlik.',
      move: 'Payda 0’a gidiyor, limit bir sayı: pay da 0. Bu $a$’yı verir. Sonra eşlenikle $b$’yi bul.',
      trap: '$a$’yı bulunca durmak ya da $b$ için eşlenik çarpanını unutmak.',
      make: (rng) => {
        const alt = rng() < 0.4; const [k, c, m] = until(rng, () => [int(rng, -6, 9), int(rng, 1, 6), alt ? 1 : pick(rng, [1, 1, 2, 3])], ([x, y, z]) => x && y * y !== z * x && Math.abs(y * y - z * x) < 25); const a = c * c - m * k; const u = `\\sqrt{${m > 1 ? m : ''}x + a}`; const den = lin(1, -k); const src = alt ? `\\dfrac{${den}}{${u} - ${c}}` : `\\dfrac{${u} - ${c}}{${den}}`; const b = alt ? rat(2 * c) : rat(m, 2 * c); const plus = rng() < 0.5; const of = (x, y) => (plus ? rat(x * y.d + y.n, y.d) : rat(x * y.n, y.d)); const R = of(a, b); const v = (r) => val(r);
        return quiz(rng, {
          stem: `$a$ ve $b$ sıfırdan farklı gerçel sayılar olmak üzere $${LIM(k)} ${src} = b$ olduğuna göre, $a ${plus ? '+' : '\\cdot'} b$ kaçtır?`, right: v(R),
          wrong: [[v(of(a, alt ? rat(c) : rat(m, c))), `Eşlenik $x = ${k}$ için $${c} + ${c} = ${2 * c}$ olur; ${c} alınmış.`], [v(of(c - m * k, b)), `$\\sqrt{${m > 1 ? `${m} \\cdot ${par(k)}` : k} + a} = ${c}$ eşitliğinde karesi alınmamış.`], [v(of(a, rat(b.d, b.n))), '$b$ ters çevrilmiş.'], [a, 'Bu, yalnız $a$.'], [v(of(-a, b)), '$a$’nın işareti ters.'], [v(rat(R.n + R.d, R.d)), null], [v(rat(R.n - R.d, R.d)), null], [v(rat(R.n + 2 * R.d, R.d)), null]],
          first: `$x = ${k}$ için $${den}$ sıfır; limit bir sayı. $${u} - ${c}$ ne olmalı?`, solution: [`$\\sqrt{${m > 1 ? `${m} \\cdot ${par(k)}` : k} + a} = ${c}$: $a = ${a}$.`, `Eşlenikle: $${alt ? `${u.replace('+ a', signed(a))} + ${c}` : `\\dfrac{${m}}{${u.replace('+ a', signed(a))} + ${c}}`}$; $x = ${k}$ için $b = ${tex(b)}$.`, `$a ${plus ? '+' : '\\cdot'} b = ${tex(R)}$.`], data: { src, k, plus },
        });
      },
    },
    {
      id: 'cift-kok', title: 'Paydada kare varsa', exam: 'AYT',
      see: '“$\\lim\\limits_{x \\to 1} \\dfrac{x^3 + mx + n}{(x - 1)^2} = k$, $k$ bir gerçel sayı.” Paydada $x - 1$ iki kez var.',
      move: 'Payda iki kez 0 oluyorsa pay da **iki kez** olmalı: pay $(x - 1)^2 (x - r)$ biçimindedir. $r$’yi köklerin toplamından bul.',
      trap: 'Yalnız $P(1) = 0$ yazmak. Tek çarpan sadeleşir, paydada bir $x - 1$ daha kalır.',
      make: (rng) => {
        const way = pick(rng, ['x', 'kare', 'tam']); const a = way === 'kare' ? pick(rng, [2, -2, 4, -4]) : pick(rng, way === 'x' ? [1, 2, 3, -1, -2, -3] : [2, 3, -1, -2]); const r = way === 'x' ? -2 * a : way === 'kare' ? -a / 2 : until(rng, () => int(rng, -5, 5), (v) => v && v !== a && v !== -2 * a); const P = polyMul([-a, 1], [-a, 1], [-r, 1]); const K = a - r; const den = `(${lin(1, -a)})^2`;
        const [top, m, n] = way === 'x' ? ['x^3 + mx + n', P[1], P[0]] : way === 'kare' ? ['x^3 + mx^2 + n', P[2], P[0]] : [`x^3 + mx^2 + nx ${signed(P[0])}`, P[2], P[1]]; const [ask, right] = way === 'tam' ? ['m + n', m + n] : ['m + n + k', m + n + K]; const why = way === 'x' ? `$x^2$ terimi yok: köklerin toplamı 0, $r = ${r}$.` : way === 'kare' ? `$x$ terimi yok: köklerin ikişerli çarpımları toplamı 0, $${a * a} ${signed(2 * a)}r = 0$, $r = ${r}$.` : `Sabit terim: $-${a * a === 1 ? '' : `${a * a}`}r = ${P[0]}$, $r = ${r}$.`;
        return quiz(rng, {
          stem: `$m$, $n$ ve $k$ gerçel sayılar olmak üzere $${LIM(a)} \\dfrac{${top}}{${den}} = k$ olduğuna göre, $${ask}$ kaçtır?`, right,
          wrong: [way === 'tam' ? [m, 'Bu, yalnız $m$.'] : [m + n, '$k$ eklenmemiş.'], [way === 'tam' ? m - n : m + n - K, 'İşaret hatası.'], [way === 'tam' ? m + n + K : K, way === 'tam' ? '$k$ de eklenmiş.' : 'Bu, yalnız $k$.'], [right + 1, null], [right - 1, null], [right + 2, null]],
          first: `Paydada $${lin(1, -a)}$ iki kez var. Pay kaç kez taşımalı?`, solution: [`Pay $${root(a)}^2(x - r)$ olmalı. ${why}`, `$${root(a)}^2${root(r)} = ${poly(P)}$: $m = ${m}$, $n = ${n}$.`, way === 'tam' ? `$m + n = ${right}$.` : `Kalan $${lin(1, -r)}$: $k = ${K}$. $m + n + k = ${right}$.`], data: { top, a, ask },
        });
      },
    },
    {
      id: 'polinom-limit', title: 'Limitlerden polinomu bul', exam: 'AYT',
      see: '“$P$ üçüncü dereceden. $\\lim\\limits_{x \\to 1} \\dfrac{P(x)}{x - 1} = -8$, $\\lim\\limits_{x \\to 3} \\dfrac{P(x)}{x - 3} = 10$.” Polinomun kendisi verilmemiş.',
      move: 'Her limit iki şey söyler: orada **kök var** ve öteki çarpanların o noktadaki çarpımı bu sayı.',
      trap: 'Baş katsayıyı 1 sanmak. $P(x) = a(x - 1)(x - 3)(x - r)$ diye $a$ ile başla.',
      make: (rng) => {
        if (rng() < 0.5) {
          const [K, p, r] = until(rng, () => [pick(rng, [2, 3, -1, -2, 4]), int(rng, -4, 5), int(rng, -5, 6)], ([, x, y]) => x && y && x !== y && x !== -y); const U = K * (p - r); const [ask, right] = pick(rng, [['öteki kökü', r], [`$P(0)$ değeri`, K * p * r]]);
          return quiz(rng, { stem: `$b$ ve $c$ gerçel sayılar olmak üzere $P(x) = ${coef(K, 'x^2')} + bx + c$ polinomu için $${LIM(p)} \\dfrac{P(x)}{${lin(1, -p)}} = ${U}$ olduğuna göre, ${ask === 'öteki kökü' ? `$P(x)$ polinomunun ${ek(p, 'den')} farklı kökü` : '$P(0)$'} kaçtır?`, right, wrong: ask === 'öteki kökü' ? [[p - U, `Baş katsayı unutulmuş: $${K} \\cdot (${p} - r) = ${U}$.`], [-r, 'İşaret hatası.'], [U, 'Bu, verilen limit.'], [right + 1, null], [right - 1, null], [right + 2, null]] : [[p * r, `Baş katsayı ${say(K)} unutulmuş.`], [-right, 'İşaret hatası.'], [U, 'Bu, verilen limit.'], [right + 1, null], [right - 1, null], [right + 2, null]], first: `Payda $x = ${p}$ için 0, limit bir sayı: $P(${p})$ kaç?`, solution: [`$P(${p}) = 0$: $P(x) = ${K === -1 ? '-' : K}${root(p)}(x - r)$.`, `Sadeleşince $${K === -1 ? `-(${p} - r)` : `${K} \\cdot (${p} - r)`} = ${U}$, $r = ${r}$.`, ask === 'öteki kökü' ? `Öteki kök ${say(r)}.` : `$P(0) = ${K} \\cdot ${par(-p)} \\cdot ${par(-r)} = ${right}$.`], data: { kind: 'iki', K, p, U, ask: ask === 'öteki kökü' ? 'kok' : 'sifir' } });
        }
        const [A, p, q, r] = until(rng, () => [pick(rng, [1, 2, -1, -2, 3]), int(rng, -3, 4), int(rng, -3, 5), int(rng, -4, 6)], ([w, x, y, z]) => { const v = w * (z - x) * (z - y); return x < y && z !== x && z !== y && x && y && z && Math.abs(v) < 90 && v !== w * (x - y) * (x - z) && v !== w * (y - x) * (y - z); }); const g = (x, y, z) => A * (x - y) * (x - z); const [U, V, right] = [g(p, q, r), g(q, p, r), g(r, p, q)]; const gap = q - p;
        return quiz(rng, { stem: `Üçüncü dereceden bir $P$ polinomu için $${LIM(p)} \\dfrac{P(x)}{${lin(1, -p)}} = ${U}$ ve $${LIM(q)} \\dfrac{P(x)}{${lin(1, -q)}} = ${V}$ veriliyor. $P(${r}) = 0$ olduğuna göre, $${LIM(r)} \\dfrac{P(x)}{${lin(1, -r)}}$ kaçtır?`, right, wrong: [[right / A, A === 1 ? null : `Baş katsayı ${say(A)} unutulmuş.`], [-right, 'İşaret hatası.'], [U + V, 'Verilen limitler toplanmış.'], [0, '$\\dfrac{0}{0}$, 0 demek değil.'], [right + A, null], [right - A, null], [right + 2 * A, null]], first: `$P(x) = a${root(p)}${root(q)}${root(r)}$ yaz; ilk limit ne diyor?`, solution: [`$x \\to ${p}$: $a \\cdot ${par(-gap)} \\cdot ${par(p - r)} = ${U}$, $a = ${A}$.`, `Denetle, $x \\to ${q}$: $${A} \\cdot ${par(gap)} \\cdot ${par(q - r)} = ${V}$.`, `$x \\to ${r}$: $${A} \\cdot ${par(r - p)} \\cdot ${par(r - q)} = ${right}$.`], data: { kind: 'uc', p, q, r, U, V } });
      },
    },
    {
      id: 'parcali-bilinmeyen', title: 'Her noktada limiti olan parçalı fonksiyon', exam: 'AYT',
      see: 'Üç satırlı, harfli bir fonksiyon; “gerçel sayılar kümesinde **limitli** olduğuna göre $a \\cdot b$ kaçtır?”',
      move: 'Kuşkulu yer yalnız ek yerleri. Her ekte soldaki satır ile sağdaki satırı eşitle: her ek bir denklem.',
      trap: '$x = 2$ satırındaki tek sayıyı denkleme katmak. Limit o noktanın değerine bakmaz.',
      make: (rng) => {
        const steps = [-3, -2, -1, 1, 2, 3, 4];
        if (rng() < 0.45) {
          const [c, k, q, r, v] = until(rng, () => [pick(rng, [-3, -2, 2, 3, 4]), int(rng, -6, 7), pick(rng, steps), int(rng, -8, 9), int(rng, -9, 12)], ([x, y, z, w, u]) => y && w && u && u !== z * x + w && (z * x + w - x * y)); const Q = q * c + r; const p = Q - c * k; const bad = rat(v - p, c);
          return quiz(rng, { stem: `$f(x) = ${cases([[`kx ${signed(p)}`, `x < ${c}`], [String(v), `x = ${c}`], [lin(q, r), `x > ${c}`]])}$ fonksiyonunun $x = ${c}$ noktasında limiti olduğuna göre, $k$ kaçtır?`, right: k, wrong: [[val(bad), `Limit, $f(${c}) = ${v}$ değerine bakmaz; soldan ile sağdan eşitlenir.`], [-k, 'İşaret hatası.'], [val(rat(Q + p, c)), 'Sabit terim karşıya işaret değiştirmeden geçmiş.'], [k + 1, null], [k - 1, null], [k + 2, null]], first: 'Üç satırdan hangileri limite karışır?', solution: [`Soldan $${coef(c, 'k')} ${signed(p)}$, sağdan ${say(Q)}. Ortadaki ${say(v)} limite karışmaz.`, `$${coef(c, 'k')} = ${Q - p}$, $k = ${k}$.`], data: { kind: 'tek', c, A: `kx ${signed(p)}`, B: lin(q, r) } });
        }
        const [b, q, c, d] = until(rng, () => [int(rng, -5, 6), pick(rng, steps), pick(rng, [-2, -1, 1, 2]), pick(rng, [2, 3, 4])], ([x, y, z, w]) => { const u = y * w + x * (1 - w); const p = y * z + x - u * z; return x && z < w && z * (w - 1) !== -1 && u && p && u !== x && Math.abs(u) < 13 && Math.abs(p) < 25; }); const a = q * d + b * (1 - d); const p = q * c + b - a * c; const [ask, f] = pick(rng, [['a \\cdot b', (x, y) => x * y], ['a + b', (x, y) => x + y], ['a - b', (x, y) => x - y]]); const right = f(a, b); const rows = [`ax ${signed(p)}`, `${coef(q, 'x')} + b`, 'bx + a']; const letter = (n, l) => (n === 1 ? l : n === -1 ? `-${l}` : `${n}${l}`);
        return quiz(rng, { stem: `$a$ ve $b$ gerçel sayılar olmak üzere, gerçel sayılar kümesinde tanımlı $f(x) = ${cases([[rows[0], `x < ${c}`], [rows[1], `${c} \\le x < ${d}`], [rows[2], `x \\ge ${d}`]])}$ fonksiyonunun her noktada limiti olduğuna göre, $${ask}$ kaçtır?`, right, wrong: [[f(a, -b), '$b$’nin işareti ters.'], [f(-a, b), '$a$’nın işareti ters.'], [a, 'Bu, yalnız $a$.'], [b, 'Bu, yalnız $b$.'], [right + 1, null], [right - 1, null], [right + 2, null]], first: `$x = ${c}$ ve $x = ${d}$ eklerinde iki yanı eşitle.`, solution: [`$x = ${c}$: $${letter(c, 'a')} ${signed(p)} = ${q * c} + b$.`, `$x = ${d}$: $${q * d} + b = ${letter(d, 'b')} + a$.`, `İki denklemi birlikte çöz: $a = ${a}$, $b = ${b}$. $${ask} = ${right}$.`], data: { kind: 'iki', rows, c, d, ask } });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0212', stop: 'sadelestir', first: 'Paylar tam kare: $(x - 2)^2$ ve $(x - 3)^2$.', steps: ['Sadeleştir: $f(x) = (x - 2) + \\dfrac{x - 3}{2}$ ($x \\neq 2$, $x \\neq 3$).', '$x \\to 2$: $0 - \\dfrac{1}{2} = -\\dfrac{1}{2}$. $x \\to 3$: $1 + 0 = 1$.', 'Toplam $\\dfrac{1}{2}$.'] },
    { code: 'AYT_Sayisal-0218', stop: 'sadelestir', first: 'Paydayı çarpanla: $-x^2 + 9x - 8 = (1 - x)(x - 8)$.', steps: ['$1 - x = (1 - \\sqrt{x})(1 + \\sqrt{x})$; ortak çarpan $1 - \\sqrt{x}$ gider.', 'Kalan $\\dfrac{\\sqrt[3]{x} - 2}{(1 + \\sqrt{x})(x - 8)}$.', '$x = 1$: $\\dfrac{-1}{2 \\cdot (-7)} = \\dfrac{1}{14}$.'] },
    { code: 'AYT_Sayisal-0210', stop: 'kurallar', first: 'Limit $f(2)$’ye bakmaz. Bölümde $L = 0$ olabilir.', steps: ['I: limitler eşit, noktadaki değerler farklı olabilir. Her zaman değil.', 'II: $L - L = 0$. Doğru.', 'III: $f(x) = 2(x - 2)$, $g(x) = x - 2$ al: ikisinin limiti 0, bölüm 2. Her zaman değil.', 'Yalnız II.'] },
    { code: 'AYT_Sayisal-0216', stop: 'pay-sifir', first: 'Payda $x = a$ için 0; limit bir sayı, öyleyse pay da 0.', steps: ['$a^2 - 7a + 10 = 0$: $a = 2$ ya da $a = 5$.', '$a = 2$: kalan $x - 5$, limit $-3$. $3^b$ negatif olamaz.', '$a = 5$: kalan $x - 2$, limit 3. $c = 3$ ve $3^b = 3$, $b = 1$.', '$5 + 1 + 3 = 9$.'] },
    { code: 'AYT_Sayisal-0222', stop: 'pay-sifir', first: '$f(x) = ax^2 + 2 > 0$. Çarpımın limiti 0 ise $g(a) = 0$.', steps: ['İkinci limitte payda 0’a gidiyor; pay da 0: $f(a) = a^3 + 2 = 10$, $a = 2$.', '$g$’nin bir kökü 2, ötekine $k$ de: $\\dfrac{2x^2 - 8}{(x - 2)(x - k)} = \\dfrac{2(x + 2)}{x - k}$.', '$x = 2$: $\\dfrac{8}{2 - k} = -2$, $k = 6$.', 'Kökler $b$ ile $c$: $b + c = 8$. Toplam $2 + 8 = 10$.'] },
    { code: 'AYT_Sayisal-0214', first: 'Üssü topla: $e^{f(x)} = \\dfrac{(x^2 - 1)^3 (x^3 - 1)^2}{(x - 1)^5}$.', steps: ['$x^2 - 1 = (x - 1)(x + 1)$, $x^3 - 1 = (x - 1)(x^2 + x + 1)$.', 'Payda $(x - 1)^{3 + 2}$ ile sadeleşir: $(x + 1)^3 (x^2 + x + 1)^2$.', '$x = 1$: $8 \\cdot 9 = 72$.'] },
    { code: 'AYT_Sayisal-0220', first: '$f^{-1}(x) = \\dfrac{x - b}{a}$: $x \\to b$ iken payda 0’a gider.', steps: ['Pay da 0’a gitmeli: $f(b) = ab + b = b(a + 1) = 0$.', '$f(1) = a + b = 3$. $b = 0$ ise $a = 3$: $f(x) = 3x$, $f^{-1}(x) = \\dfrac{x}{3}$, bölüm 9.', '$a = -1$ ise $b = 4$: $f(x) = 4 - x$ ve $f^{-1}(x) = 4 - x$, bölüm 1.', '$9 + 1 = 10$.'] },
  ],
};
