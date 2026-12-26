import { coef, ek, gcd, int, pick, poly, polyAt, polyMul, quiz, range, rat, say, shuffle, signed, statements, tex, until } from '../make.js';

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

export default {
  id: 'limit',
  scenes: {
    buyutec: { title: 'Deliğin yanına yaklaş', initial: { k: 0, z: 0 }, smooth: ['z'] },
    kopru: { title: 'İki yandan yürü', initial: { sol: 4, sag: 1, nok: 1, t: 0 }, smooth: ['t'] },
    sadeles: { title: 'Pay, paydanın kaç katı?', initial: { k: 2, z: 0, sil: false }, smooth: ['z'] },
    ikili: { title: 'İki fonksiyonu birleştir', initial: { fr: 2, gl: 3, gr: 3, op: '+' } },
    patlama: { title: 'Patlayan eğri, kalan delik', initial: { a: -1, b: 4 } },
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
        if (rng() < 0.4) {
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
        }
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
        const a = int(rng, 1, 5);
        if (rng() < 0.45) {
          const [A, B, u, v] = until(rng, () => [int(rng, -6, 8), int(rng, -6, 8), int(rng, 1, 3), int(rng, 1, 3)], ([x, y, k, m]) => x && y && x !== y && k !== m && k * x - m * y !== 0 && x + y !== 0); const S = u * A - v * B; const T = A + B; const [ask, right] = pick(rng, [['f(x) \\cdot g(x)', A * B], ['f(x) - g(x)', A - B], ['\\dfrac{f(x)}{g(x)}', val(rat(A, B))]]); const mix = `${coef(u, 'f(x)')} - ${coef(v, 'g(x)')}`; const sum = (u + v) * B;
          return quiz(rng, {
            stem: `$${LIM(a)} \\left(${mix}\\right) = ${S}$ ve $${LIM(a)} \\left(f(x) + g(x)\\right) = ${T}$ olduğuna göre, $${LIM(a)} ${ask.startsWith('\\') ? ask : `\\left(${ask}\\right)`}$ kaçtır?`, right,
            wrong: [[ask.includes('cdot') ? S * T : ask.includes('frac') ? val(rat(S, T)) : S - T, 'Verilen iki limit doğrudan kullanılmış; önce $\\lim f$ ve $\\lim g$ bulunur.'], [ask.includes('frac') ? val(rat(B, A)) : ask.includes('cdot') ? -A * B : B - A, ask.includes('frac') ? 'Kesir ters çevrilmiş.' : 'İşaret hatası.'], [A, 'Bu, $f$’nin limiti.'], [B, 'Bu, $g$’nin limiti.'], [A + B, null], [A * B + 1, null]],
            first: '$\\lim f = A$, $\\lim g = B$ de; iki denklem yaz.', solution: [`$${coef(u, 'A')} - ${coef(v, 'B')} = ${S}$ ve $A + B = ${T}$.`, `$B$’yi bul: $${coef(u, '(A + B)')} - (${coef(u, 'A')} - ${coef(v, 'B')}) = ${u + v}B = ${sum}$, $B = ${B}$, $A = ${A}$.`, `Sonuç $${tex(right)}$.`], data: { kind: 'kural', u, v, S, T, ask: ask.includes('cdot') ? 'carp' : ask.includes('frac') ? 'bol' : 'cik' },
          });
        }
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
