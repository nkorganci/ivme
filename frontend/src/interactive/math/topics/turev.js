import { coef, ek, gcd, int, numeric, pick, plug, poly, polyAt, quiz, range, rat, say, shuffle, signed, statements, tex, until } from '../make.js';
import { LIM, cases } from './limit.js';

/** Radar sahnesi: araba t saniyede t² metre gider; [a, a + h] aralığının ortalama hızı. */
export const trip = (t) => t * t;
export const speed = ({ a, h }) => 2 * a + h;
/** Teğet sahnesinin eğrisi ve eğimi. */
export const HILL = { f: (x) => x ** 3 / 3 - x * x, m: (x) => x * x - 2 * x };
/** Kenarı d uzayan karede alanın, küpte hacmin d başına büyümesi. */
export const growth = ({ n, x, d }) => (n === 2 ? 2 * x + d : 3 * x * x + 3 * x * d + d * d);
/** 4’e 3’lük dikdörtgen: kenarların hızından alanın hızı. */
export const RECT = { u: 4, v: 3 };
export const flow = ({ du, dv }) => du * RECT.v + RECT.u * dv;
/** İki makine: x → u = 2x − 1 → y = u²; her birinin küçük bir adımı kaç kat büyüttüğü. */
export const relay = (x) => ({ u: 2 * x - 1, y: (2 * x - 1) ** 2, inner: 2, outer: 2 * (2 * x - 1) });
/** Ek yeri x = 1: solda x², sağda ax + b. gap: yükseklik farkı, turn: eğim farkı. */
export const seam = ({ a, b }) => ({ gap: a + b - 1, turn: a - 2 });
/** Polinomun türevi (katsayı dizisi). */
export const slopeOf = (c) => c.slice(1).map((k, i) => k * (i + 1));

const val = (r) => (r.d === 1 ? r.n : r);
const lin = (k, n, v = 'x') => poly([n, k], v);
const par = (v) => (numeric(v) < 0 ? `(${tex(v)})` : tex(v));
/** a + kh gibi bir adım: step(2, 3) → "2 + 3h". */
const step = (a, k) => `${a} ${k < 0 ? '-' : '+'} ${coef(Math.abs(k), 'h')}`;
const HLIM = '\\lim\\limits_{h \\to 0}';
const good = (...list) => new Set(list.map((v) => numeric(v).toFixed(6))).size === list.length;

/** Uçları ve uç eğimleri verilen pürüzsüz yay (Hermite), 25 noktayla. */
const arc = ([x0, y0, m0], [x1, y1, m1]) => range(0, 24).map((i) => { const t = i / 24; const h = x1 - x0; return [x0 + h * t, y0 * (1 + 2 * t) * (1 - t) ** 2 + h * m0 * t * (1 - t) ** 2 + y1 * t * t * (3 - 2 * t) - h * m1 * t * t * (1 - t)]; });
/** Ek yerinde türevli olsun: iki satırlık kuraldaki a ile b. */
function seamQuiz(rng) {
  const curve = rng() < 0.5; const sum = rng() < 0.5; const of = (u, v) => (sum ? u + v : u * v); const ask = sum ? 'a + b' : 'a \\cdot b';
  if (curve) {
    const [c, p, a, b] = until(rng, () => { const [x, k] = [pick(rng, [-3, -2, -1, 1, 2, 3]), int(rng, -6, 6)]; return [x, k, 2 * x + k, -x * x]; }, ([x, k, u, v]) => k && u && good(of(u, v), of(u, x * x + k * x), of(k, x * x), u, v));
    const src = poly([0, p, 1]);
    return quiz(rng, {
      stem: `$f(x) = ${cases([[src, `x < ${c}`], ['ax + b', `x \\ge ${c}`]])}$ fonksiyonu $x = ${c}$ noktasında türevli olduğuna göre, $${ask}$ kaçtır?`, right: of(a, b),
      wrong: [[of(a, c * c + p * c), `$b$ yerine $f(${c})$ alınmış.`], [of(p, c * c), `$x^2$’nin türevi unutulmuş; eğim yalnız ${say(p)} sanılmış.`], [a, 'Bu yalnız $a$.'], [b, 'Bu yalnız $b$.']],
      first: `$x = ${c}$ için iki koşul: değerler eşit, türevler eşit.`, solution: [`Türevler: $2x ${signed(p)} = a$; $x = ${c}$ için $a = ${a}$.`, `Değerler: $${polyAt([0, p, 1], c)} = ${coef(c, 'a')} + b$, $b = ${b}$.`, `$${ask} = ${of(a, b)}$.`], data: { kind: 'ab', c, L: src, R: 'ax + b', ask },
    });
  }
  const [c, a, b, k, m] = until(rng, () => { const [x, u, v] = [pick(rng, [-3, -2, -1, 1, 2, 3]), pick(rng, [-3, -2, -1, 1, 2, 3]), int(rng, -7, 7)]; return [x, u, v, 2 * u * x, v - u * x * x]; }, ([x, u, v, s, n]) => v && n && Math.abs(s) < 13 && good(of(u, v), of(s, n), of(2 * u, v), of(u, n), u + v + 99));
  return quiz(rng, {
    stem: `$f(x) = ${cases([['ax^2 + b', `x \\le ${c}`], [lin(k, m), `x > ${c}`]])}$ fonksiyonu $x = ${c}$ noktasında türevli olduğuna göre, $${ask}$ kaçtır?`, right: of(a, b),
    wrong: [[of(k, m), 'Alt satırın katsayıları doğrudan alınmış.'], [of(2 * a, b), "$(ax^2)' = 2ax$: 2’ye bölünmemiş."], [of(a, m), '$b$ için değerler eşitlenmemiş.'], [a, 'Bu yalnız $a$.'], [b, 'Bu yalnız $b$.']],
    first: `$x = ${c}$ için iki koşul: değerler eşit, türevler eşit.`, solution: [`Türevler: $2ax = ${k}$; $x = ${c}$ için $${coef(2 * c, 'a')} = ${k}$, $a = ${a}$.`, `Değerler: $${a * c * c} + b = ${k * c + m}$, $b = ${b}$.`, `$${ask} = ${of(a, b)}$.`], data: { kind: 'ab', c, L: 'ax^2 + b', R: lin(k, m), ask },
  });
}

export default {
  id: 'turev',
  scenes: {
    sekant: { title: 'Aralığı daralt, hızı yakala', initial: { a: 2, h: 2 }, smooth: ['h'] },
    teget: { title: 'Teğeti gezdir, eğimi kaydet', initial: { x: 1, lo: 1, hi: 1 }, smooth: ['x', 'lo', 'hi'] },
    kuvvet: { title: 'Kareyi ve küpü az büyüt', initial: { n: 2, x: 3, d: 1 }, smooth: ['d'] },
    carpim: { title: 'İki kenarı birden büyüt', initial: { du: 2, dv: 1, t: 1 }, smooth: ['t'] },
    zincir: { title: 'Bir adım iki makineden geçiyor', initial: { x: 1 }, smooth: ['x'] },
    kose: { title: 'Doğruyu eğriye ekle', initial: { a: 1, b: 1 } },
    adim: { title: 'İki nokta arası kaç h?', initial: { p: 2, q: 1, h: 1 }, smooth: ['h'] },
    kalan: { title: 'Kökün yanına büyüteç tut', initial: { r: 1, w: 2 }, smooth: ['w'] },
    katla: { title: 'Mutlak değer eğriyi katlar', initial: { c: 4, x: 1 }, smooth: ['x'] },
    tara: { title: 'Köşe avı: nerede türev yok?', initial: { i: 0 } },
    yolculuk: { title: 'Konum, hız, ivme aynı anda', initial: { t: 0 }, smooth: ['t'] },
    kaydir: { title: 'Sabit terim eğimi değiştirir mi?', initial: { x: 1, c: 0 }, smooth: ['c'] },
    kisa: { title: 'Aynı eğri, kısa yazılış', initial: { i: 0, ac: 0 } },
    yuksek: { title: 'Eğimi yükseklikten oku', initial: { x: 1 }, smooth: ['x'] },
    sutun: { title: 'Sütun sütun eşitle', initial: { b: 0, c: 0 } },
    geri: { title: 'Teğet üstünde geri yürü', initial: { a: 2, k: 0 } },
    degdir: { title: 'Doğruyu eğriye değdir', initial: { m: 2, p: 2 } },
    ortak: { title: 'İki eğri, tek teğet', initial: { a: 1, k: 1 } },
    donme: { title: 'Teğet eğriyi yeniden keser', initial: { t: 2 }, smooth: ['t'] },
    dik: { title: 'İki teğet nerede buluşur?', initial: { p: -1, q: 2, n: 0 } },
    distan: { title: 'Dışarıdan iki teğet çek', initial: { p: 1, q: -3 } },
    bagli: { title: 'Merdiven kayıyor', initial: { x: 1.4 }, smooth: ['x'] },
  },
  stops: [
    {
      id: 'ani-hiz', short: 'Anlık hız', title: 'Bir andaki hız: aralığı daralt',
      scene: 'sekant', setup: { a: 2, h: 2 },
      wonder: {
        say: 'Bir araba $t$ saniyede $t^2$ metre gidiyor. Radar tam 2. saniyedeki hızı istiyor. Bir anın süresi 0, o anda gidilen yol da 0.',
        ask: 'Tam 2. saniyedeki hız nasıl bulunur?',
        options: ['Bulunamaz: $\\dfrac{0}{0}$ çıkar', '2. saniyenin yanındaki çok kısa bir aralıkta yolu süreye bölerek', 'Gidilen bütün yolu geçen bütün süreye bölerek'], answer: 1,
        why: '2 ile 2,1 arasında 0,41 metre: hız 4,1. 2 ile 2,01 arasında 4,01. Aralık kısaldıkça hız 4’e yaklaşıyor.',
      },
      mission: {
        say: 'Turuncu kiriş eğrinin iki noktasından geçiyor. Eğimi, o iki an arasındaki **ortalama hız**.',
        goals: [{ text: '2. saniyedeki **anlık hızı** gör: aralığı 0,01’e indir.', done: (s) => s.a === 2 && s.h < 0.011 }, { text: 'Anlık hızın **8 m/sn** olduğu anı bul.', done: (s) => s.a === 4 && s.h < 0.011 }],
        hints: ['Aralık düğmelerinden en küçüğüne bas.', '2. saniyede 4, 3. saniyede 6. 8 kaçıncı saniyede?'],
        sample: { a: 4, h: 0.01 },
      },
      story: [
        { say: '2. ile 4. saniye arası: $16 - 4 = 12$ metre, 2 saniye. Ortalama hız 6 m/sn.', set: { a: 2, h: 2 } },
        { say: 'Aralığı 1 saniyeye indir: $9 - 4 = 5$ metre. Ortalama hız 5; kiriş biraz yattı.', set: { h: 1 } },
        { say: 'Aralık 0,1: $\\dfrac{2{,}1^2 - 2^2}{0{,}1} = \\dfrac{0{,}41}{0{,}1} = 4{,}1$.', set: { h: 0.1 } },
        { say: 'Aralık 0,01: 4,01. Hızlar 4’e yaklaşıyor. İki nokta birleşirken kiriş **teğete** dönüyor.', set: { h: 0.01 } },
        { say: "Nedeni: $\\dfrac{(2 + h)^2 - 2^2}{h} = \\dfrac{4h + h^2}{h} = 4 + h$; $h \\to 0$ iken 4. Bu limitin adı **türev**: $f'(2) = 4$.", set: {} },
      ],
      rule: "$f'(a) = \\lim\\limits_{h \\to 0} \\dfrac{f(a + h) - f(a)}{h}$\n\n- Bölüm, iki nokta arasındaki **ortalama** değişim hızıdır: kirişin eğimi.\n- Limit, tam $x = a$ noktasındaki **anlık** değişim hızıdır: teğetin eğimi.\n- Aynı limitin öbür yazılışı: $\\lim\\limits_{x \\to a} \\dfrac{f(x) - f(a)}{x - a}$.",
      hook: { icon: '🚗', cue: "$f'(2)$ ne demek?", line: 'Kirişi kısalt, kısalt: teğet olsun.', means: "$f'(2)$, $x = 2$ noktasındaki anlık değişim hızıdır. Yanındaki kısa aralığın ortalama hızı, aralık 0’a giderken bu sayıya yaklaşır." },
      check: (rng) => {
        const kind = pick(rng, ['ort', 'an', 'an', 'hangi']); const [p, q] = [pick(rng, [1, 1, 2, 3]), int(rng, 1, 7)]; const src = poly([0, q, p], 't'); const s = (t) => p * t * t + q * t; const rest = coef(p, 'h');
        const stem = (tail) => `Doğrusal bir yolda ilerleyen bir aracın $t$ saniyede aldığı yol $s(t) = ${src}$ metredir. ${tail}`;
        if (kind === 'ort') {
          const a = int(rng, 1, 4); const b = a + int(rng, 2, 4); const right = p * (a + b) + q;
          return quiz(rng, {
            stem: stem(`Aracın ${a}. saniye ile ${b}. saniye arasındaki **ortalama hızı** kaç m/sn’dir?`), right,
            wrong: [[s(b) - s(a), 'Bu, alınan yol; süreye bölünmemiş.'], [p * b + q, `Bu, ilk ${b} saniyenin ortalaması; aralık ${a}. saniyede başlıyor.`], [2 * p * b + q, `Bu, ${b}. saniyedeki anlık hız.`], [2 * p * a + q, `Bu, ${a}. saniyedeki anlık hız.`]],
            first: 'Alınan yolu geçen süreye böl.', solution: [`$s(${b}) - s(${a}) = ${s(b)} - ${s(a)} = ${s(b) - s(a)}$ metre.`, `Süre ${b - a} saniye: $\\dfrac{${s(b) - s(a)}}{${b - a}} = ${right}$.`], data: { kind, src, a, b },
          });
        }
        const a = int(rng, 2, 7); const v = 2 * p * a + q;
        if (kind === 'hangi') return quiz(rng, {
          stem: stem(`Aracın anlık hızı kaçıncı saniyede ${v} m/sn olur?`), right: a, valid: (x) => x > 0,
          wrong: [[2 * a, `Bu, ilk $t$ saniyenin **ortalama** hızının ${v} olduğu an.`], [a + 1, null], [a - 1, null], [a + 2, null], [a + 3, null]],
          first: '$t$ anındaki hızı, $t$ ile $t + h$ arasındaki ortalama hızdan bul.', solution: [`$\\dfrac{s(t + h) - s(t)}{h} = ${lin(2 * p, q, 't')} + ${rest}$; $h \\to 0$ iken $${lin(2 * p, q, 't')}$.`, `$${lin(2 * p, q, 't')} = ${v}$, $t = ${a}$.`], data: { kind, src, v },
        });
        return quiz(rng, {
          stem: stem(`Aracın ${a}. saniyedeki **anlık hızı** kaç m/sn’dir?`), right: v,
          wrong: [[s(a), 'Bu, alınan yol; hız değil.'], [p * a + q, `Bu, ilk ${a} saniyenin ortalama hızı.`], [2 * p * a, `$${coef(q, 't')}$ teriminin hızı unutulmuş: ${q} m/sn.`], [p * (2 * a + 1) + q, `Bu, ${a}. ile ${a + 1}. saniye arasındaki ortalama hız.`]],
          first: `${a} ile $${a} + h$ arasındaki ortalama hızı yaz, sonra $h$’yi 0’a götür.`, solution: [`$\\dfrac{s(${a} + h) - s(${a})}{h} = ${v} + ${rest}$.`, `$h \\to 0$ iken ${v}.`], data: { kind, src, a },
        });
      },
    },
    {
      id: 'teget', short: 'Teğetin eğimi', title: 'Türev, teğetin eğimidir',
      scene: 'teget', setup: { x: 1, lo: 1, hi: 1 },
      wonder: {
        say: 'Bir dağ yolunun yükseklik grafiğine bakıyorsun. Bisikletli tam **tepe noktasında**.',
        ask: 'Tepe noktasında yolun eğimi kaçtır?',
        options: ['En büyük değerini alır', 'Yolun yüksekliği kadardır', '0'], answer: 2,
        why: 'Tepede yol ne çıkıyor ne iniyor: teğet yatay, eğim 0. Yükseklik büyük olabilir; eğim yüksekliği değil, yüksekliğin **değişimini** ölçer.',
      },
      mission: {
        say: 'Üstte eğri ve teğeti var. Noktayı gezdir: altta her $x$ için teğetin eğimi işaretleniyor.',
        goals: [{ text: 'Teğeti **yatay** yap.', done: (s) => Math.abs(HILL.m(s.x)) < 1e-6 }, { text: "Eğim izini $-1$’den 3’e kadar **tamamla**.", done: (s) => s.lo <= -1 && s.hi >= 3 }],
        hints: ['Eğrinin çukuruna ya da tepesine git: $x = 2$ ya da $x = 0$.', 'Noktayı en sola, sonra en sağa götür.'],
        sample: { x: 3, lo: -1, hi: 3 },
      },
      story: [
        { say: "$x = 3$’teki teğette 1 birim sağa git: 3 birim yukarı çıkarsın. Eğim 3, yani $f'(3) = 3$.", set: { x: 3, lo: 3, hi: 3 } },
        { say: "$x = 2$: teğet yatay. 1 birim sağa, 0 birim yukarı; $f'(2) = 0$. Burası çukurun dibi.", set: { x: 2, lo: 2 } },
        { say: "$x = 1$: 1 birim sağa, 1 birim **aşağı**. Eğri iniyor; $f'(1) = -1$.", set: { x: 1, lo: 1 } },
        { say: "Her $x$’in eğimini alta işaretledik. Noktalar yeni bir eğri çizdi: $f'$ de bir **fonksiyon**.", set: { x: -1, lo: -1 } },
        { say: "Teğet bir doğru: $(3, 0)$ noktasından geçiyor, eğimi 3. Denklemi $y - 0 = 3(x - 3)$.", set: { x: 3 } },
      ],
      rule: "$f'(a)$, $x = a$ noktasındaki teğetin **eğimidir**.\n\n- Teğetin denklemi: $y - f(a) = f'(a) \\cdot (x - a)$.\n- Eğri çıkarken $f' > 0$, inerken $f' < 0$, teğet yatayken $f' = 0$.\n- $f(a)$ yüksekliği, $f'(a)$ eğimi söyler. İkisi ayrı sayıdır.",
      hook: { icon: '🎢', cue: "$f(a)$ ile $f'(a)$ grafikte nerede?", line: 'Vagonun yüksekliği $f$, burnunun eğimi türev.', means: "Hız treninde vagon rayın üstünde durur: yüksekliği $f(a)$. Burnu teğetin yönünü gösterir: eğimi $f'(a)$." },
      check: (rng) => {
        const kind = pick(rng, ['dogru', 'dogru', 'kesim', 'nokta']);
        const [a, m, n] = until(rng, () => [pick(rng, [-3, -2, -1, 1, 2, 3, 4]), pick(rng, [-4, -3, -2, 2, 3, 4, 5]), int(rng, -9, 9)], ([x, k, c]) => c && x * k + c && good(x * k + c + k, c + k, x * k + c, x * k + 2 * c, x * k + c - k) && good(c, k, x * k + c, 2 * x * k + c, x * k + c - k)); const p = m * a + n;
        if (kind === 'dogru') return quiz(rng, {
          stem: `$f$ fonksiyonunun grafiğine $x = ${a}$ noktasında çizilen teğetin denklemi $y = ${lin(m, n)}$ olduğuna göre, $f(${a}) + f'(${a})$ toplamı kaçtır?`, right: p + m,
          wrong: [[n + m, `$f(${a})$ yerine sabit terim alınmış. $f(${a})$, teğetin $x = ${a}$ için aldığı değerdir.`], [p, `Bu yalnız $f(${a})$; eğim eklenmemiş.`], [p + n, 'Eğim, $x$’in katsayısıdır; sabit terim değil.'], [p - m, null]],
          first: 'Teğet denkleminden iki sayı oku: eğim ve değme noktasının yüksekliği.', solution: [`Eğim: $f'(${a}) = ${m}$.`, `Değme noktası teğetin de üstünde: $f(${a}) = ${m} \\cdot ${par(a)} ${signed(n)} = ${p}$.`, `Toplam ${say(p + m)}.`], data: { kind, a, line: lin(m, n) },
        });
        if (kind === 'kesim') return quiz(rng, {
          stem: `$f(${a}) = ${p}$ ve $f'(${a}) = ${m}$ olduğuna göre, $f$ fonksiyonunun grafiğine $x = ${a}$ noktasında çizilen teğet, $y$ eksenini ordinatı kaç olan noktada keser?`, right: n,
          wrong: [[p + m * a, `$x = 0$ yazınca $x - ${par(a)}$ yerine ${say(-a)} gelir; işaret kaçmış.`], [p, `Bu, teğetin $x = ${a}$ için yüksekliği; $x = 0$ için değil.`], [m, 'Bu, teğetin eğimi.'], [p - m, null]],
          first: 'Teğetin denklemini yaz, sonra $x = 0$ koy.', solution: [`$y ${signed(-p)} = ${coef(m, `(x ${signed(-a)})`)}$.`, `$x = 0$: $y = ${p} ${signed(-m * a)} = ${n}$.`], data: { kind, a, p, m },
        });
        const c = until(rng, () => a + pick(rng, [-4, -3, -2, 2, 3, 4]), (x) => x !== 0); const q = m * c + n;
        return quiz(rng, {
          stem: `$f(${a}) = ${p}$ olmak üzere, $f$ fonksiyonunun grafiğine $x = ${a}$ noktasında çizilen teğet $(${c}, ${q})$ noktasından geçiyor. $f'(${a})$ kaçtır?`, right: m,
          wrong: [[-m, 'İşaret: iki farkı da aynı sırayla al.'], [val(rat(c - a, q - p)), 'Ters bölünmüş: eğim, dikey fark bölü yatay fark.'], [q - p, 'Yatay farka bölünmemiş.'], [m + 1, null], [m - 1, null]],
          first: `Teğet iki noktadan geçiyor: $(${a}, ${p})$ ve $(${c}, ${q})$.`, solution: [`$f'(${a}) = \\dfrac{${q} ${signed(-p)}}{${c} ${signed(-a)}} = \\dfrac{${q - p}}{${c - a}} = ${m}$.`], data: { kind, a, p, c, q },
        });
      },
    },
    {
      id: 'kuvvet', short: 'Kuvvet kuralı', title: 'Karede iki kenar, küpte üç yüz büyür',
      scene: 'kuvvet', setup: { n: 2, x: 3, d: 1 },
      wonder: {
        say: 'Kare bir halının kenarı 3 metre, alanı $3^2 = 9$. Kenarı 1 santim uzatıyorsun.',
        ask: 'Eklenen kumaşın **neredeyse tamamı** nerede?',
        options: ['İki kenardaki ince şeritlerde', 'Köşedeki küçük karede', 'Halının her yerine eşit yayılmış'], answer: 0,
        why: 'İki şerit $2 \\cdot 3 \\cdot 0{,}01 = 0{,}06$; köşe $0{,}01^2 = 0{,}0001$ metrekare. Köşe yok denecek kadar küçük.',
      },
      mission: {
        say: 'Kenar $x$, uzama $d$. Renkli parçalar büyüme. Sağda büyümenin $d$’ye bölümü var.',
        goals: [{ text: 'Karede $\\text{büyüme} \\div d$ sayısını **8’e** yaklaştır.', done: (s) => s.n === 2 && s.x === 4 && s.d < 0.11 }, { text: 'Küpte aynı sayıyı **12’ye** yaklaştır.', done: (s) => s.n === 3 && s.x === 2 && s.d < 0.11 }],
        hints: ['$d$’yi 0,1 yap. İki şerit $2x$ veriyor: $2x = 8$.', 'Küpte üç yüz büyür: $3x^2 = 12$. $d$ yine 0,1.'],
        sample: { n: 3, x: 2, d: 0.1 },
      },
      story: [
        { say: 'Kenarı 3 olan kare 1 uzadı: alan 9’dan 16’ya çıktı. 7 birimin 6’sı iki şerit, 1’i köşe.', set: { n: 2, x: 3, d: 1 } },
        { say: 'Uzama 0,1: şeritler $2 \\cdot 3 \\cdot 0{,}1 = 0{,}6$, köşe 0,01. Bölüm $\\dfrac{0{,}61}{0{,}1} = 6{,}1$.', set: { d: 0.1 } },
        { say: "$\\dfrac{(x + d)^2 - x^2}{d} = 2x + d$. $d \\to 0$ iken köşe kaybolur: $(x^2)' = 2x$.", set: {} },
        { say: 'Küpte $x^2$ alanlı **üç yüz** kalınlaşır: $3x^2 \\cdot d$. Kenar çubukları ve köşe yine küçücük.', set: { n: 3, d: 0.5 } },
        { say: "$(x^3)' = 3x^2$. Öne inen 3, büyüyen yüz sayısı; üs 2, yüzün boyutu. Genel kural: $(x^n)' = n x^{n-1}$.", set: { d: 0.1 } },
      ],
      rule: "$(x^n)' = n \\cdot x^{n-1}$: kuvvet öne iner, üs bir azalır.\n\n- Katsayı bekler: $(5x^3)' = 5 \\cdot 3x^2 = 15x^2$.\n- Toplam terim terim: $(x^3 + 2x)' = 3x^2 + 2$.\n- Sabitin türevi 0: değişmeyen şeyin hızı yok.\n- Kök ve kesir de kuvvettir: $\\sqrt{x} = x^{\\frac{1}{2}}$ için $\\dfrac{1}{2\\sqrt{x}}$; $\\dfrac{1}{x} = x^{-1}$ için $-\\dfrac{1}{x^2}$.",
      hook: { icon: '🧊', cue: "$(x^5)'$ nasıl alınır?", line: 'Kuvvet öne iner, üs bir eksilir.', means: "$(x^5)' = 5x^4$. Karede iki kenar, küpte üç yüz büyüdüğü için öne o sayı gelir." },
      check: (rng) => {
        const kind = pick(rng, ['poli', 'poli', 'katsayi', 'kok', 'ters']);
        if (kind === 'poli') {
          const [t, c] = until(rng, () => [pick(rng, [-2, -1, 1, 2, 3]), [int(rng, -9, 9), int(rng, -7, 7), int(rng, -5, 5), pick(rng, [-1, 1, 1, 2, 3])]], ([x, k]) => { const d = slopeOf(k); return k[0] && k[1] && k[2] && Math.abs(x) + Math.abs(k[3]) < 5 && good(polyAt(d, x), polyAt(k, x), polyAt(d, x) + k[0], x * polyAt(d, x), polyAt(k.slice(1), x)); }); const d = slopeOf(c);
          return quiz(rng, {
            stem: `$f(x) = ${poly(c)}$ olduğuna göre, $f'(${t})$ kaçtır?`, right: polyAt(d, t),
            wrong: [[polyAt(c, t), `Bu, $f(${t})$; türev alınmamış.`], [polyAt(d, t) + c[0], 'Sabit terimin türevi 0’dır.'], [t * polyAt(d, t), 'Üsler bir azaltılmamış.'], [polyAt(c.slice(1), t), 'Kuvvetler öne inmemiş.']],
            first: 'Terim terim türev al, sayıyı en son yaz.', solution: [`$f'(x) = ${poly(d)}$.`, `$f'(${t}) = ${plug(d, t)}$.`], data: { src: poly(c), t },
          });
        }
        if (kind === 'katsayi') {
          const [t, k, p, q] = until(rng, () => [pick(rng, [-2, -1, 1, 2, 3]), int(rng, -6, 6), int(rng, -7, 7), int(rng, -9, 9)], ([x, u, v, w]) => u && v && w && 3 * x * x + 2 * u * x + v); const V = 3 * t * t + 2 * k * t + p;
          return quiz(rng, {
            stem: `$f(x) = x^3 + kx^2 ${p < 0 ? '-' : '+'} ${coef(Math.abs(p), 'x')} ${signed(q)}$ ve $f'(${t}) = ${V}$ olduğuna göre, $k$ kaçtır?`, right: k,
            wrong: [[2 * k, "$(kx^2)' = 2kx$: 2’ye bölünmemiş."], [-k, 'İşaret hatası.'], [val(rat(V - t ** 3 - p * t - q, t * t)), `$f(${t}) = ${V}$ alınmış; verilen türev.`], [k + 1, null], [k - 1, null]],
            first: 'Önce türevi $k$ ile yaz.', solution: [`$f'(x) = 3x^2 + 2kx ${signed(p)}$.`, `$f'(${t}) = ${3 * t * t} ${2 * t < 0 ? '-' : '+'} ${coef(Math.abs(2 * t), 'k')} ${signed(p)} = ${V}$.`, `$k = ${k}$.`], data: { kind, p, q, t, V },
          });
        }
        if (kind === 'kok') {
          const [r, j, c, e] = until(rng, () => [int(rng, 1, 3), int(rng, 1, 4), int(rng, 1, 6), int(rng, 0, 1)], ([x, y, u, w]) => good(y + u + 2 * w * x * x, 2 * y + u + 2 * w * x * x, 2 * x * y * x + u * x * x + w * x ** 4, x * y + u + 2 * w * x * x, y + 2 * w * x * x)); const [t, p] = [r * r, 2 * r * j]; const more = c + 2 * e * t;
          return quiz(rng, {
            stem: `$f(x) = ${coef(p, '\\sqrt{x}')} + ${poly([0, c, e])}$ olduğuna göre, $f'(${t})$ kaçtır?`, right: j + more,
            wrong: [[2 * j + more, "$(\\sqrt{x})' = \\dfrac{1}{2\\sqrt{x}}$; paydadaki 2 unutulmuş."], [r * j + more, 'Kök paydaya inmemiş.'], [p * r + c * t + e * t * t, `Bu, $f(${t})$; türev alınmamış.`], [j + 2 * e * t, `$${coef(c, 'x')}$ teriminin türevi unutulmuş.`]],
            first: '$\\sqrt{x} = x^{\\frac{1}{2}}$ yaz; kural aynı.', solution: [`$f'(x) = ${p} \\cdot \\dfrac{1}{2\\sqrt{x}} + ${poly(slopeOf([0, c, e]))}$.`, `$f'(${t}) = \\dfrac{${p}}{${2 * r}} + ${more} = ${j + more}$.`], data: { src: `${p}\\sqrt{x} + ${poly([0, c, e])}`, t },
          });
        }
        const [t, j, c] = until(rng, () => [int(rng, 1, 3), int(rng, 1, 5), pick(rng, [-4, -3, -2, 2, 3, 4, 5])], ([x, y, u]) => good(u - y, u + y, u - y * x, y * x + u * x, u)); const p = j * t * t;
        return quiz(rng, {
          stem: `$f(x) = \\dfrac{${p}}{x} ${c < 0 ? '-' : '+'} ${coef(Math.abs(c), 'x')}$ olduğuna göre, $f'(${t})$ kaçtır?`, right: c - j,
          wrong: [[c + j, '$\\dfrac{1}{x} = x^{-1}$: kuvvet $-1$, öne eksiyle iner.'], [c - j * t, 'Üs bir azalır: $x^{-1}$’den $x^{-2}$’ye.'], [j * t + c * t, `Bu, $f(${t})$; türev alınmamış.`], [c, `$\\dfrac{${p}}{x}$ sabit sanılmış; türevi 0 değil.`]],
          first: `$\\dfrac{${p}}{x} = ${coef(p, 'x^{-1}')}$ yaz; kural aynı.`, solution: [`$f'(x) = -\\dfrac{${p}}{x^2} ${signed(c)}$.`, `$f'(${t}) = -${j} ${signed(c)} = ${c - j}$.`], data: { src: `\\dfrac{${p}}{x} ${c < 0 ? '-' : '+'} ${Math.abs(c)}x`, t },
        });
      },
    },
    {
      id: 'carpim', short: 'Çarpım ve bölüm', title: 'Çarpımın türevi iki şeritten oluşur',
      scene: 'carpim', setup: { du: 2, dv: 1, t: 1 },
      wonder: {
        say: 'Bir ekranın genişliği 4, yüksekliği 3. Genişlik saniyede 2, yükseklik saniyede 1 artıyor.',
        ask: 'Şu anda alan saniyede kaç artıyor?',
        options: ['$2 \\cdot 1 = 2$', '$2 \\cdot 3 + 4 \\cdot 1 = 10$', '$2 + 1 = 3$'], answer: 1,
        why: 'Genişlik büyürken **3 yüksekliğinde**, yükseklik büyürken **4 genişliğinde** bir şerit eklenir. Hızları çarpmak bu şeritleri görmez.',
      },
      mission: {
        say: "Genişlik $u = 4$, yükseklik $v = 3$. Hızları $u'$ ve $v'$ ile sen ayarla.",
        goals: [{ text: 'Alanın hızını tam **11** yap.', done: (s) => flow(s) === 11 }, { text: 'Genişlik **hiç değişmesin**, alan yine büyüsün.', done: (s) => s.du === 0 && s.dv > 0 }],
        hints: ["Mavi şerit $3u'$, kırmızı şerit $4v'$: $3u' + 4v' = 11$.", "$u' = 0$ yap. Kırmızı şerit kalıyor mu?"],
        sample: { du: 0, dv: 1, t: 0.1 },
      },
      story: [
        { say: '1 saniyede ekran 4’e 3’ten 6’ya 4’e çıkıyor: alan $12 \\to 24$.', set: { du: 2, dv: 1, t: 1 } },
        { say: 'Eklenen 12: mavi şerit $2 \\cdot 3 = 6$, kırmızı şerit $4 \\cdot 1 = 4$, köşe $2 \\cdot 1 = 2$.', set: {} },
        { say: 'Süreyi 0,1’e indir. Eklenen alanı süreye böl: mavi yine 6, kırmızı yine 4, köşe 0,2’ye düştü.', set: { t: 0.1 } },
        { say: "Köşenin payı 0’a gidiyor, iki şerit kalıyor: $(u \\cdot v)' = u'v + uv' = 2 \\cdot 3 + 4 \\cdot 1 = 10$.", set: {} },
        { say: "Bölüm de buradan çıkar. $q = \\dfrac{u}{v}$ ise $u = qv$, $u' = q'v + qv'$. $q'$ yalnız kalınca $q' = \\dfrac{u'v - uv'}{v^2}$.", set: {} },
      ],
      rule: "- **Çarpım:** $(u \\cdot v)' = u'v + uv'$\n- **Bölüm:** $\\left(\\dfrac{u}{v}\\right)' = \\dfrac{u'v - uv'}{v^2}$\n\nBiri değişirken öteki yerinde durur, sonra rolleri değişir. Türevleri çarpmak ya da bölmek yanlış sonuç verir.",
      hook: { icon: '🏃', cue: "$(u \\cdot v)'$ nasıl alınır?", line: 'Biri koşarken öteki bekler, sonra yer değişirler.', means: "$u'v + uv'$: önce $u$ değişir, $v$ bekler; sonra $v$ değişir, $u$ bekler. Bölümde araya eksi girer, altta $v^2$ durur." },
      check: (rng) => {
        const kind = pick(rng, ['deger', 'deger', 'xli', 'kesir']);
        if (kind === 'xli') {
          const [k, a, F, G] = until(rng, () => [pick(rng, [2, 3]), pick(rng, [-2, -1, 1, 2, 3]), int(rng, -6, 6), int(rng, -5, 6)], ([e, x, u, v]) => u && v && Math.abs(x ** e) < 10 && good(e * x ** (e - 1) * u + x ** e * v, e * x ** (e - 1) * v, x ** e * v, e * x ** (e - 1) * u, x ** e * u)); const [A, B] = [k * a ** (k - 1), a ** k];
          return quiz(rng, {
            stem: `$f(${a}) = ${F}$, $f'(${a}) = ${G}$ ve $h(x) = x^${k} \\cdot f(x)$ olduğuna göre, $h'(${a})$ kaçtır?`, right: A * F + B * G,
            wrong: [[A * G, `Türevler çarpılmış; iki şerit toplanmalı.`], [B * G, `$x^${k}$ teriminin türevi unutulmuş.`], [A * F, "$f$’nin türevi unutulmuş."], [B * F, `Bu, $h(${a})$; türev değil.`]],
            first: `$h$ bir çarpım: $x^${k}$ ile $f(x)$.`, solution: [`$h'(x) = ${coef(k, k === 2 ? 'x' : 'x^2')} \\cdot f(x) + x^${k} \\cdot f'(x)$.`, `$h'(${a}) = ${A} \\cdot ${par(F)} ${B < 0 ? '-' : '+'} ${Math.abs(B)} \\cdot ${par(G)} = ${A * F + B * G}$.`], data: { kind, k, a, F, G },
          });
        }
        if (kind === 'kesir') {
          const [p, q, r, s, t] = until(rng, () => [int(rng, -4, 5), int(rng, -7, 7), pick(rng, [1, 1, 2, 3]), int(rng, -5, 6), int(rng, -2, 3)], ([a, b, c, d, x]) => { const w = c * x + d; const k = a * d - b * c; return a && b && d && k && Math.abs(w) > 0 && Math.abs(w) < 5 && a * x + b && good(rat(k, w * w), rat(-k, w * w), rat(a, c), rat(a * x + b, w), rat(k, w), rat(a * w + (a * x + b) * c, w * w)); });
          const w = r * t + s; const k = p * s - q * r; const u = p * t + q;
          return quiz(rng, {
            stem: `$f(x) = \\dfrac{${lin(p, q)}}{${lin(r, s)}}$ olduğuna göre, $f'(${t})$ kaçtır?`, right: val(rat(k, w * w)),
            wrong: [[val(rat(p, r)), 'Payın türevi paydanın türevine bölünmüş; bölüm kuralı böyle değil.'], [val(rat(-k, w * w)), 'Sıra ters: önce payın türevi.'], [val(rat(p * w + u * r, w * w)), 'Payın içinde iki çarpım toplanmış; aralarında eksi var.'], [val(rat(u, w)), `Bu, $f(${t})$; türev alınmamış.`], [val(rat(k, w)), 'Paydanın karesi alınmamış.']],
            first: `Pay $u = ${lin(p, q)}$, payda $v = ${lin(r, s)}$: $\\dfrac{u'v - uv'}{v^2}$.`, solution: [`$f'(x) = \\dfrac{${p} \\cdot (${lin(r, s)}) - (${lin(p, q)}) \\cdot ${r}}{(${lin(r, s)})^2} = \\dfrac{${k}}{(${lin(r, s)})^2}$.`, `$f'(${t}) = \\dfrac{${k}}{${par(w)}^2} = ${tex(rat(k, w * w))}$.`], data: { src: `\\dfrac{${lin(p, q)}}{${lin(r, s)}}`, t },
          });
        }
        const over = rng() < 0.45; const a = int(rng, 1, 5);
        const [F, dF, G, dG] = until(rng, () => [int(rng, -5, 6), int(rng, -4, 6), over ? pick(rng, [-3, -2, -1, 1, 2, 3]) : int(rng, -5, 6), int(rng, -4, 6)], ([u, x, v, y]) => u && x && v && y && (over ? good(rat(x * v - u * y, v * v), rat(x, y), rat(x * v + u * y, v * v), rat(u * y - x * v, v * v), rat(x * v - u * y, v)) && x * v !== u * y : good(x * v + u * y, x * y, x * v - u * y, x * v, u * v)));
        const given = `$f(${a}) = ${F}$, $f'(${a}) = ${dF}$, $g(${a}) = ${G}$ ve $g'(${a}) = ${dG}$ olduğuna göre,`;
        if (!over) return quiz(rng, {
          stem: `${given} $(f \\cdot g)'(${a})$ kaçtır?`, right: dF * G + F * dG,
          wrong: [[dF * dG, 'Türevler çarpılmış; iki şerit toplanmalı.'], [dF * G - F * dG, 'Çarpımda araya artı girer; eksi bölümde.'], [dF * G, 'İkinci şerit unutulmuş.'], [F * G, `Bu, $(f \\cdot g)(${a})$; türev değil.`]],
          first: "$f'g + fg'$ yaz, sayıları sonra koy.", solution: [`$(f \\cdot g)' = f'g + fg'$.`, `$${dF} \\cdot ${par(G)} ${F < 0 ? '-' : '+'} ${Math.abs(F)} \\cdot ${par(dG)} = ${dF * G + F * dG}$.`], data: { kind, over, a, F, dF, G, dG },
        });
        return quiz(rng, {
          stem: `${given} $\\left(\\dfrac{f}{g}\\right)'(${a})$ kaçtır?`, right: val(rat(dF * G - F * dG, G * G)),
          wrong: [[val(rat(dF, dG)), 'Türevler bölünmüş.'], [val(rat(dF * G + F * dG, G * G)), 'Payın içinde iki çarpım toplanmış; aralarında eksi var.'], [val(rat(F * dG - dF * G, G * G)), 'Sıra ters: önce payın türevi.'], [val(rat(dF * G - F * dG, G)), 'Paydanın karesi alınmamış.'], [val(rat(F, G)), 'Bu, bölümün değeri; türev değil.']],
          first: "$\\dfrac{f'g - fg'}{g^2}$ yaz, sayıları sonra koy.", solution: [`Pay: $${dF} \\cdot ${par(G)} ${F < 0 ? '+' : '-'} ${Math.abs(F)} \\cdot ${par(dG)} = ${dF * G - F * dG}$.`, `Payda: $${par(G)}^2 = ${G * G}$.`, `Sonuç $${tex(rat(dF * G - F * dG, G * G))}$.`], data: { kind, over, a, F, dF, G, dG },
        });
      },
    },
    {
      id: 'zincir', short: 'Zincir kuralı', title: 'İç içe fonksiyonda hızlar çarpılır',
      scene: 'zincir', setup: { x: 1 },
      wonder: {
        say: 'Üç dişli birbirine bağlı. A bir tur atınca B 2 tur, B bir tur atınca C 3 tur atıyor.',
        ask: 'A bir tur atınca C kaç tur atar?',
        options: ['5', '3', '6'], answer: 2,
        why: 'A’nın 1 turu B’de 2 tur; onların her biri C’de 3 tur: $2 \\cdot 3 = 6$. Hızlar toplanmaz, **çarpılır**.',
      },
      mission: {
        say: 'İç makine $u = 2x - 1$, dış makine $y = u^2$. $x$’teki küçük adımın yolda kaç kat büyüdüğüne bak.',
        goals: [{ text: 'Toplam büyütme **12 kat** olsun.', done: (s) => s.x === 2 }, { text: '$u$ kıpırdarken $y$ **kıpırdamasın**.', done: (s) => s.x === 0.5 }],
        hints: ['İç makine hep 2 kat. Dış makine $2u$ kat: $2u = 6$ için $u = 3$.', '$2u = 0$ olsun: $u = 0$, yani $2x - 1 = 0$.'],
        sample: { x: 0.5 },
      },
      story: [
        { say: '$y = (2x - 1)^2$ iki makineden oluşuyor. $x = 1$ önce $u = 1$’e, sonra $y = 1$’e gider.', set: { x: 1 } },
        { say: '$x = 2$: $u = 3$, $y = 9$. $x$’i 0,01 oynat: iç makine bu adımı **2 kat** büyütür, $u$ 0,02 oynar.', set: { x: 2 } },
        { say: "Dış makine $u^2$: büyütmesi $2u = 6$ kat. Dikkat: $2x = 4$ değil. Dış makine $x$’i hiç görmez, **$u$’yu görür**.", set: {} },
        { say: "Büyütmeler çarpılır: $2 \\cdot 6 = 12$. Genel hâli $y' = 2(2x - 1) \\cdot 2$.", set: {} },
        { say: '$x = 0{,}5$: $u = 0$. Dış makine hiç büyütmüyor, toplam $2 \\cdot 0 = 0$. Zincirde bir halka 0 ise türev 0.', set: { x: 0.5 } },
      ],
      rule: "$(f(g(x)))' = f'(g(x)) \\cdot g'(x)$\n\n- Dıştakinin türevi, **içteki değerde** okunur: $f'(g(a))$, $f'(a)$ değil.\n- Sonra içtekinin türeviyle çarpılır.\n- $((ax + b)^n)' = n(ax + b)^{n-1} \\cdot a$.",
      hook: { icon: '⚙️', cue: "$(f \\circ g)'(2)$ nasıl bulunur?", line: 'Dıştakini içeride oku, içtekinin hızıyla çarp.', means: "$f'(g(2)) \\cdot g'(2)$. Dış dişli 2’yi değil, $g(2)$’yi görür; bu yüzden $f'$ orada okunur." },
      check: (rng) => {
        const kind = pick(rng, ['kuvvet', 'bileske', 'bileske', 'ic', 'kok']);
        if (kind === 'kuvvet') {
          const [p, q, n, t] = until(rng, () => [pick(rng, [-3, -2, 2, 3, 4, 5]), int(rng, -9, 9), int(rng, 3, 5), pick(rng, [-2, -1, 1, 2, 3])], ([a, b, k, x]) => { const w = a * x + b; return b && w && Math.abs(w) < 4 && Math.abs(w) ** k < 100 && good(k * w ** (k - 1) * a, k * w ** (k - 1), w ** (k - 1) * a, w ** k, k * x ** (k - 1) * a); }); const w = p * t + q;
          return quiz(rng, {
            stem: `$f(x) = (${lin(p, q)})^${n}$ olduğuna göre, $f'(${t})$ kaçtır?`, right: n * w ** (n - 1) * p,
            wrong: [[n * w ** (n - 1), `İçtekinin türevi unutulmuş: ${say(p)} ile çarpılmalı.`], [w ** (n - 1) * p, 'Kuvvet öne inmemiş.'], [w ** n, `Bu, $f(${t})$; türev alınmamış.`], [n * t ** (n - 1) * p, `Dıştaki türev ${say(t)} için değil, içteki değer ${say(w)} için hesaplanır.`]],
            first: `İç: $${lin(p, q)}$. Dış: $u^${n}$.`, solution: [`$f'(x) = ${n}(${lin(p, q)})^${n - 1} \\cdot ${par(p)}$.`, `$x = ${t}$ için içteki değer ${say(w)}: $${n} \\cdot ${par(w)}^${n - 1} \\cdot ${par(p)} = ${n * w ** (n - 1) * p}$.`], data: { src: `(${lin(p, q)})^${n}`, t },
          });
        }
        if (kind === 'kok') {
          const [p, q, t, w] = until(rng, () => { const [a, x, r] = [pick(rng, [1, 2, 3, 4, 5, 6]), int(rng, 1, 5), int(rng, 2, 5)]; return [a, r * r - a * x, x, r]; }, ([a, b, , r]) => b && Math.abs(b) < 20 && good(rat(a, 2 * r), rat(1, 2 * r), rat(a, r), r, rat(a, 2 * r * r)));
          return quiz(rng, {
            stem: `$f(x) = \\sqrt{${lin(p, q)}}$ olduğuna göre, $f'(${t})$ kaçtır?`, right: val(rat(p, 2 * w)),
            wrong: [[val(rat(1, 2 * w)), p === 1 ? null : `İçtekinin türevi unutulmuş: ${p} ile çarpılmalı.`], [val(rat(p, w)), 'Paydadaki 2 unutulmuş.'], [w, `Bu, $f(${t})$; türev alınmamış.`], [val(rat(p, 2 * w * w)), 'Paydada kökün kendisi durur, içi değil.'], [val(rat(-p, 2 * w)), null]],
            first: `İç: $${lin(p, q)}$. Dış: $\\sqrt{u}$.`, solution: [`$f'(x) = \\dfrac{1}{2\\sqrt{${lin(p, q)}}}${p === 1 ? '' : ` \\cdot ${p}`}$.`, `$x = ${t}$ için kök ${w}: $\\dfrac{${p}}{${2 * w}}${numeric(rat(p, 2 * w)) === p / (2 * w) && rat(p, 2 * w).d === 2 * w ? '' : ` = ${tex(rat(p, 2 * w))}`}$.`], data: { src: `\\sqrt{${lin(p, q)}}`, t },
          });
        }
        if (kind === 'ic') {
          const [t, c, V] = until(rng, () => [pick(rng, [-3, -2, -1, 2, 3]), int(rng, -5, 6), pick(rng, [-4, -3, -2, 2, 3, 4, 5])], ([x, k, v]) => k && x * x + k !== x && good(2 * x * v, v, 2 * x + v, x * x * v, (x * x + k) * v)); const k = t * t + c;
          return quiz(rng, {
            stem: `$f'(${k}) = ${V}$ ve $h(x) = f(x^2 ${signed(c)})$ olduğuna göre, $h'(${t})$ kaçtır?`, right: 2 * t * V,
            wrong: [[V, 'İçtekinin türevi $2x$ unutulmuş.'], [2 * t + V, 'Büyütmeler toplanmaz, çarpılır.'], [k * V, `İçtekinin değeri değil, türevi çarpılır.`], [t * t * V, null]],
            first: `$h$ iç içe: içte $x^2 ${signed(c)}$, dışta $f$.`, solution: [`$h'(x) = f'(x^2 ${signed(c)}) \\cdot 2x$.`, `$x = ${t}$ için içteki değer ${say(k)}: $f'(${k}) \\cdot 2 \\cdot ${par(t)} = ${V} \\cdot ${par(2 * t)} = ${2 * t * V}$.`], data: { kind, t, c, V },
          });
        }
        const [a, b, p, q, r] = until(rng, () => [int(rng, 1, 5), int(rng, -3, 7), pick(rng, [-3, -2, 2, 3, 4]), pick(rng, [-4, -3, -2, 2, 3, 5]), pick(rng, [-5, -3, -2, 2, 4, 6])], ([x, y, k, l, z]) => x !== y && good(k * l, z * k, l, k + l, y * k));
        return quiz(rng, {
          stem: `$g(${a}) = ${b}$, $g'(${a}) = ${p}$, $f'(${a}) = ${r}$ ve $f'(${b}) = ${q}$ olduğuna göre, $(f \\circ g)'(${a})$ kaçtır?`, right: p * q,
          wrong: [[r * p, `$f'(${a})$ kullanılmış; dış fonksiyon $g(${a}) = ${b}$ sayısını görür.`], [q, 'İçtekinin türeviyle çarpılmamış.'], [p + q, 'Büyütmeler toplanmaz, çarpılır.'], [b * p, null]],
          first: `İç fonksiyon $g$: $g(${a})$ kaç?`, solution: [`$(f \\circ g)'(${a}) = f'(g(${a})) \\cdot g'(${a}) = f'(${b}) \\cdot g'(${a})$.`, `$${q} \\cdot ${par(p)} = ${p * q}$. $f'(${a})$ fazladan verilmiş.`], data: { kind, a, b, p, q },
        });
      },
    },
    {
      id: 'kose', short: 'Köşede türev', title: 'Türev için yol hem bitişik hem pürüzsüz olmalı',
      scene: 'kose', setup: { a: 1, b: 1 },
      wonder: {
        say: '$f(x) = |x|$’in grafiği tek parça, ama $x = 0$’da sivri bir köşesi var. Solunda eğim $-1$, sağında 1.',
        ask: 'Köşede $f\'(0)$ kaçtır?',
        options: ['0, çünkü ikisinin ortası', 'Yoktur', '1'], answer: 1,
        why: 'Soldan gelen kirişler hep $-1$, sağdan gelenler hep 1 eğimli. Tek bir sayıya yaklaşmıyorlar: limit yok, türev yok.',
      },
      mission: {
        say: 'Solda $x^2$, sağda $ax + b$. Ek yeri $x = 1$. $a$ ve $b$’yi sen seç.',
        goals: [{ text: 'Uçlar **birleşsin** ama arada **köşe** kalsın.', done: (s) => seam(s).gap === 0 && seam(s).turn !== 0 }, { text: 'Köşeyi de yok et: $f$, $x = 1$’de **türevli** olsun.', done: (s) => seam(s).gap === 0 && seam(s).turn === 0 }],
        hints: ['Solda $1^2 = 1$. Sağda $a + b = 1$ olacak; örneğin $a = 1$, $b = 0$.', "Solda eğim $2 \\cdot 1 = 2$. Sağda eğim $a$. İkisini eşitle, sonra $b$’yi ayarla."],
        sample: { a: 2, b: -1 },
      },
      story: [
        { say: '$x = 1$’de mavi 1’e, kırmızı 2’ye geliyor. Yol **kopuk**; burada teğet yok, türev yok.', set: { a: 1, b: 1 } },
        { say: '$a + b = 1$: uçlar birleşti, $f$ sürekli. Ama soldan eğim 2, sağdan eğim 1: **köşe**.', set: { a: 1, b: 0 } },
        { say: '$\\dfrac{f(1 + h) - f(1)}{h}$ soldan 2’ye, sağdan 1’e yaklaşıyor. İki yandan farklı: limit yok, türev yok.', set: {} },
        { say: "$a = 2$, $b = -1$: değerler de eğimler de eşit. Yol pürüzsüz; $f'(1) = 2$.", set: { a: 2, b: -1 } },
        { say: 'Sıra bu yüzden hep aynı: önce **değerleri** eşitle, sonra **türevleri**. İki koşul, iki bilinmeyen.', set: {} },
      ],
      rule: '$f$, $x = a$ noktasında türevliyse orada **süreklidir**. Tersi doğru değil: köşede sürekli, ama türevsiz.\n\nTürevin olmadığı yerler:\n\n- **Kopukluk:** iki yan farklı yükseklikte.\n- **Köşe:** iki yan farklı eğimde.\n\nParçalı fonksiyonun ek yerinde iki koşul yaz: değerler eşit, türevler eşit.',
      hook: { icon: '🛹', cue: 'Köşede türev var mı?', line: 'Kaykay boşlukta düşer, köşede takılır.', means: 'Türev için yol önce bitişik (sürekli), sonra pürüzsüz (iki yandan aynı eğim) olmalı.' },
      check: (rng) => {
        const kind = pick(rng, ['ab', 'ab', 'grafik', 'oncul']);
        if (kind === 'oncul') {
          const [a, c, m] = [int(rng, -3, 5), pick(rng, [0, 0, 2, 3, 5]), pick(rng, [-3, -2, 1, 2, 4])]; const P = `$x = ${a}$ noktasında`;
          const pool = [
            ['surekli', `$f$ fonksiyonu ${P} süreklidir.`, true, 'Türevli olan yerde kopukluk olamaz.'],
            ['limit', `$${LIM(a)} f(x) = ${c}$`, true, `Türevli olduğu için sürekli; limit, $f(${a})$ değerine eşit.`],
            ['tanim', `$${HLIM} \\dfrac{f(${a} + h) - f(${a})}{h} = ${m}$`, true, 'Türevin tanımı.'],
            ['mutlak', `$|f(x)|$ fonksiyonu ${P} türevlidir.`, c !== 0, c ? `$f(${a}) = ${c}$ pozitif; yakınında $|f(x)| = f(x)$.` : `$f(${a}) = 0$ ve eğim 0 değil: $|f|$ orada köşe yapar.`],
            ['sag', `$f$ fonksiyonu $x > ${a}$ için türevlidir.`, false, 'Bilgi yalnız tek nokta hakkında; ileride köşe ya da kopukluk olabilir.'],
            ['deger', `$f'(x) = ${m}$ eşitliği her $x$ için doğrudur.`, false, `Eğim yalnız $x = ${a}$ için ${say(m)}; başka yerde farklı olabilir.`],
          ];
          const three = until(rng, () => shuffle(rng, pool).slice(0, 3), (l) => l.some((x) => x[2]) && l.some((x) => !x[2]));
          return statements(rng, { stem: `Gerçel sayılarda tanımlı bir $f$ fonksiyonu ${P} türevlidir; $f(${a}) = ${c}$ ve $f'(${a}) = ${m}$ veriliyor. Buna göre,`, items: three.map(([, text, ok, why]) => [text, ok, why]), first: 'Türevli olmak, sürekli olmayı da getirir. Bilgi yalnız bu nokta için.', data: { kind, a, c, m, claims: three.map(([id]) => id) } });
        }
        if (kind === 'grafik') {
          const N = int(rng, 3, 5);
          const [X, E] = until(rng, () => { const s = int(rng, -4, 6 - 2 * N + 1); return [range(0, N - 1).map((i) => s + 2 * i), range(0, N - 1).map(() => { const l = int(rng, -1, 5); return rng() < 0.4 ? [l, pick(rng, [l - 3, l - 2, l + 2, l + 3])] : [l, l]; })]; }, ([, e]) => { const jump = e.filter(([l, r]) => l !== r).length; return jump && jump < N && e.every(([, r]) => r >= -2 && r <= 6) && e.every(([l, r], i) => l !== r || ((i ? (l - e[i - 1][1]) / 2 : 1) !== (i < N - 1 ? (e[i + 1][0] - r) / 2 : -0.5))); });
          const ask = pick(rng, ['kose', 'hepsi']); const corners = E.filter(([l, r]) => l === r).length; const right = ask === 'kose' ? corners : N;
          const nodes = [[X[0] - 3, E[0][0] - 3], ...X.flatMap((x, i) => [[x, E[i][0]], [x, E[i][1]]]), [X[N - 1] + 3, E[N - 1][1] - 1.5]]; const seg = range(0, N).map((i) => [nodes[2 * i], nodes[2 * i + 1]]);
          const dots = X.flatMap((x, i) => (E[i][0] === E[i][1] ? [] : [{ type: 'point', x, y: E[i][0], color: 'blue', r: 6 }, { type: 'point', x, y: E[i][1], color: 'blue', r: 6, hollow: true }]));
          return quiz(rng, {
            stem: `Şekilde $f$ fonksiyonunun grafiğinin bir bölümü verilmiştir. Bu bölümde $f$ fonksiyonunun ${ask === 'kose' ? '**sürekli olup türevinin olmadığı**' : '**türevinin olmadığı**'} kaç nokta vardır?`, right, valid: (v) => v >= 0,
            wrong: ask === 'kose' ? [[N, 'Kopuk noktalar da sayılmış; oralarda $f$ sürekli değil.'], [N - corners, 'Yalnız kopuk noktalar sayılmış.']] : [[corners, 'Yalnız köşeler sayılmış; kopuk noktalarda da türev yok.'], [N - corners, 'Yalnız kopuk noktalar sayılmış; köşelerde de türev yok.']],
            first: 'Her kırılma noktasına bak: yol kopuk mu, yalnız köşe mi?', solution: [`Kopuk noktalar: ${X.filter((x, i) => E[i][0] !== E[i][1]).map((x) => `$x = ${x}$`).join(', ')}.`, `Köşeler: ${X.filter((x, i) => E[i][0] === E[i][1]).map((x) => `$x = ${x}$`).join(', ')}.`, ask === 'kose' ? `Köşelerde sürekli ama türevsiz: ${corners}.` : `İkisinde de türev yok: $${N - corners} + ${corners} = ${N}$.`],
            figure: { x: [X[0] - 2.4, X[N - 1] + 2.4], y: [-4, 7], xTickStep: 1, yTickStep: 2, xLabel: 'x', yLabel: 'y', height: 300, items: [...seg.map((points) => ({ type: 'poly', points, color: 'blue', width: 3 })), ...dots], ariaLabel: `f grafiği doğru parçalarından oluşuyor. ${X.map((x, i) => `x = ${say(x)}: ${E[i][0] === E[i][1] ? `köşe, yükseklik ${say(E[i][0])}` : `kopuk, soldan ${say(E[i][0])}, sağdan ${say(E[i][1])}`}`).join('; ')}` },
            data: { kind, ask },
          });
        }
        return seamQuiz(rng);
      },
    },
    {
      id: 'teget-dogrusu', short: 'Teğet doğrusu', title: 'Teğetin denklemi için üç sayı yeter',
      scene: 'geri', setup: { a: 2, k: 0 },
      wonder: {
        say: 'Bir eğrinin $x = 2$ noktasında yüksekliği 3, eğimi 2. Eğri $y$ eksenini 1’de kesiyor. O noktadaki teğeti sola doğru uzatıyorsun.',
        ask: 'Teğet $y$ eksenini hangi yükseklikte keser?',
        options: ['1’de: eğri nerede kesiyorsa orada', '3’te: değme noktasının yüksekliğinde', '$-1$’de'], answer: 2,
        why: '$y$ eksenine kadar sola 2 adım var. Eğim 2: her adımda 2 inersin. $3 - 2 \\cdot 2 = -1$. Teğet, eğriyi değil kendi eğimini izler.',
      },
      mission: {
        say: 'Turuncu doğru, mavi noktadaki teğet. **Sola adım** düğmesi seni teğetin üstünde yürütüyor; kırmızı parça her adımdaki iniş.',
        goals: [{ text: '$a = 2$ iken teğetin $y$ eksenini **kestiği yere** kadar yürü.', done: (s) => s.a === 2 && s.k === 2 }, { text: '$y$ eksenini $-7$’de kesen teğeti bul.', done: (s) => s.a === 4 && s.k === 4 }],
        hints: ['$x = 2$’den $x = 0$’a kaç adım var?', '$a$ büyüdükçe eğim de büyür; daha çok adım, daha derin iniş. $a = 4$’ü dene.'],
        sample: { a: 4, k: 4 },
      },
      story: [
        { say: 'Doğruyu kurmak için üç bilgi yeter. **Yer** $a = 2$, **yükseklik** $f(2) = 3$, **yokuş** $f\'(2) = 2$.', set: { a: 2, k: 0 } },
        { say: 'Yokuş 2: 1 birim sağa gidince 2 çıkarsın. Öyleyse 1 birim sola gidince 2 **inersin**. Yükseklik 1.', set: { k: 1 } },
        { say: 'Bir adım daha: yükseklik $-1$. $x = 0$’dasın; teğet $y$ eksenini burada kesiyor.', set: { k: 2 } },
        { say: 'Yürüyüşün yazılışı: $y - 3 = 2(x - 2)$. $x - 2$ kaç adım gittiğin, 2 ise her adımda ne kadar çıktığın.', set: {} },
        { say: 'Eğri değişse de tarif aynı. Burada yer 3, yükseklik 5,5, yokuş 3: $y - 5{,}5 = 3(x - 3)$. $x = 0$ yazınca $-3{,}5$.', set: { a: 3, k: 3 } },
      ],
      rule: "Önce üç sayı: yer $a$, yükseklik $f(a)$, yokuş $f'(a)$.\n\n$y - f(a) = f'(a) \\cdot (x - a)$\n\n- **Paralel** doğruların eğimleri eşittir.\n- **Dik** doğruların eğimleri çarpımı $-1$’dir.\n- **Normal**, teğete değme noktasında dik olan doğrudur: eğimi $-\\dfrac{1}{f'(a)}$.\n- Eğri verilen doğruya teğetse değme noktasında iki eşitlik var: değerler eşit, eğimler eşit.",
      hook: { icon: '📍', cue: 'Teğetin denklemi için neler lazım?', line: 'Üç Y: yer, yükseklik, yokuş.', means: "Yer $a$, yükseklik $f(a)$, yokuş $f'(a)$. Üçünü bulunca doğru hazır: $y - f(a) = f'(a) \\cdot (x - a)$." },
      check: (rng) => {
        const kind = pick(rng, ['denklem', 'denklem', 'ordinat', 'egim']);
        if (kind === 'denklem') {
          const eq = (m, n) => `$y = ${lin(m, n)}$`; const all = (t, c) => { const [F, m] = [polyAt(c, t), polyAt(slopeOf(c), t)]; return [[m, F - m * t], [m, F], [m, F + m * t], [F, m - F * t], [m, c[0]]]; };
          const [t, c] = until(rng, () => [pick(rng, [-2, -1, 1, 2, 3]), [int(rng, -9, 9), int(rng, -6, 6), pick(rng, [1, 1, 2, -1])]], ([x, k]) => { const l = all(x, k); return k[0] && k[1] && l.every(([m, n]) => m && n && Math.abs(m) < 16 && Math.abs(n) < 40) && new Set(l.map(([m, n]) => eq(m, n))).size === 5; });
          const [right, high, sign, swap, cross] = all(t, c); const [m, F] = high;
          return quiz(rng, {
            stem: `$f(x) = ${poly(c)}$ eğrisine $x = ${t}$ noktasında çizilen teğetin denklemi hangisidir?`, right: eq(...right),
            wrong: [[eq(...high), `Sabit terim yerine $f(${t}) = ${F}$ yazılmış; o yükseklik $x = 0$ için değil.`], [eq(...sign), `$x ${signed(-t)}$ yerine $x ${signed(t)}$ yazılmış.`], [eq(...swap), 'Eğim ile yükseklik yer değiştirmiş.'], [eq(...cross), 'Eğrinin $y$ eksenini kestiği yer alınmış; teğet orada başka yükseklikte.']],
            first: `Üç sayı: yer ${say(t)}, yükseklik $f(${t})$, yokuş $f'(${t})$.`, solution: [`$f(${t}) = ${F}$; $f'(x) = ${poly(slopeOf(c))}$, $f'(${t}) = ${m}$.`, `$y ${signed(-F)} = ${coef(m, `(x ${signed(-t)})`)}$.`, `$y = ${lin(...right)}$.`], data: { kind, src: poly(c), t },
          });
        }
        if (kind === 'ordinat') {
          const [a, p, m, s] = until(rng, () => [int(rng, -4, 5), int(rng, -9, 9), pick(rng, [-4, -3, -2, 2, 3, 4, 5]), int(rng, -6, 9)], ([x, y, k, z]) => { const d = z - x; return x && z && y && Math.abs(d) > 1 && Math.abs(d) < 7 && good(y + k * d, y + k * z, y + k, k * d, y - k * d); }); const d = s - a; const right = p + m * d;
          return quiz(rng, {
            stem: `$f(${a}) = ${p}$ ve $f'(${a}) = ${m}$ veriliyor. $f$ fonksiyonunun grafiğine $x = ${a}$ noktasında çizilen teğetin üzerinde, apsisi ${say(s)} olan noktanın ordinatı kaçtır?`, right,
            wrong: [[p + m * s, `Gidilen yol ${say(s)} değil, $${s} ${signed(-a)} = ${d}$ birim.`], [p + m, 'Yalnız bir adım gidilmiş.'], [m * d, 'Başlangıç yüksekliği eklenmemiş.'], [p - m * d, 'Yön ters: sağa gidince eğim kadar çıkılır, sola gidince inilir.']],
            first: `$x = ${a}$ noktasından $x = ${s}$ noktasına kaç adım var?`, solution: [`Yatay adım: $${s} ${signed(-a)} = ${d}$.`, `Her adımda ${say(m)}: $${m} \\cdot ${par(d)} = ${m * d}$.`, `$${p} ${signed(m * d)} = ${right}$.`], data: { kind, a, p, m, s },
          });
        }
        const dik = rng() < 0.6;
        const [A, B, C, a] = until(rng, () => [pick(rng, [-4, -3, -2, 2, 3, 4, 5]), pick(rng, [-3, -2, -1, 1, 2, 3]), int(rng, -9, 9), int(rng, 1, 5)], ([u, v, w]) => w && gcd(u, v) === 1 && Math.abs(u) !== Math.abs(v) && good(rat(-u, v), rat(v, u), rat(u, v), rat(-v, u), w)); const m = rat(-A, B); const line = `${coef(A, 'x')} ${B < 0 ? '-' : '+'} ${coef(Math.abs(B), 'y')} ${signed(C)} = 0`;
        return quiz(rng, {
          stem: `$f$ fonksiyonunun grafiğine $x = ${a}$ noktasında çizilen teğet, $${line}$ doğrusuna **${dik ? 'dik' : 'paralel'}** olduğuna göre, $f'(${a})$ kaçtır?`, right: val(dik ? rat(B, A) : m),
          wrong: [[val(dik ? m : rat(B, A)), dik ? 'Bu, doğrunun eğimi; teğet ona paralel değil, dik.' : 'Bu, dik doğrunun eğimi.'], [val(rat(A, B)), dik ? 'İşareti değişmiş ama ters çevrilmemiş.' : 'Doğrunun eğimi okunurken işaret kaçmış.'], [val(rat(-B, A)), dik ? 'Ters çevrilmiş ama işaret değişmemiş.' : 'Bölüm ters çevrilmiş.'], [C, 'Sabit terim eğimi etkilemez.']],
          first: 'Önce doğrunun eğimini bul: $y$’yi yalnız bırak.', solution: [`$y$ yalnız kalınca $x$’in katsayısı $${tex(m)}$: doğrunun eğimi bu.`, dik ? `Dik doğruların eğimleri çarpımı $-1$: $f'(${a}) = ${tex(rat(B, A))}$.` : `Paralel doğruların eğimleri eşit: $f'(${a}) = ${tex(m)}$.`], data: { kind, line, dik },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'teget-denklemi', title: 'Teğeti verilen harfli eğri', exam: 'AYT',
      see: 'Eğrinin kuralında harfler var; bir noktadaki teğetin denklemi verilmiş.',
      move: "Değme noktasında **iki** eşitlik yaz: eğrinin türevi, doğrunun eğimine; eğrinin değeri, doğrunun değerine eşit.",
      trap: 'Yalnız eğimleri eşitlemek. Değme noktası hem eğrinin hem doğrunun üstündedir.',
      make: (rng) => {
        const [n, t, a, b] = until(rng, () => [pick(rng, [2, 2, 3]), pick(rng, [-2, -1, 1, 2, 3]), int(rng, -7, 7), int(rng, -9, 9)], ([k, x, u, v]) => { const m = k * x ** (k - 1) + u; const w = x ** k + u * x + v - m * x; return u && v && m && w && Math.abs(m) < 20 && Math.abs(w) < 25 && x ** k < 20; });
        const m = n * t ** (n - 1) + a; const w = t ** n + a * t + b - m * t; const sum = rng() < 0.6; const of = (u, v) => (sum ? u + v : u * v); const ask = sum ? 'a + b' : 'a \\cdot b';
        return quiz(rng, {
          stem: `$f(x) = x^${n} + ax + b$ fonksiyonunun grafiğine $x = ${t}$ noktasında çizilen teğetin denklemi $y = ${lin(m, w)}$ olduğuna göre, $${ask}$ kaçtır?`, right: of(a, b),
          wrong: [[of(m, w - t ** n), `$x^${n}$ teriminin türevi unutulmuş; $a = ${m}$ sanılmış.`], [of(a, w), '$b$ yerine teğetin sabit terimi alınmış.'], [of(m, w), 'Teğetin katsayıları doğrudan alınmış.'], [a, 'Bu yalnız $a$.'], [b, 'Bu yalnız $b$.']],
          first: `$x = ${t}$ için hem türevi hem değeri teğetle eşitle.`, solution: [`$f'(x) = ${n === 2 ? '2x' : '3x^2'} + a$; $f'(${t}) = ${n * t ** (n - 1)} + a = ${m}$, $a = ${a}$.`, `Teğetin $x = ${t}$ için değeri ${say(m * t + w)}: $f(${t}) = ${t ** n} ${signed(a * t)} + b = ${m * t + w}$, $b = ${b}$.`, `$${ask} = ${of(a, b)}$.`], data: { n, t, m, w, ask },
        });
      },
    },
    {
      id: 'tanim-limiti', title: 'Limit kılığında türev', exam: 'AYT',
      see: 'Limitin payında $f$’nin iki değerinin farkı var; payda da 0’a gidiyor.',
      move: "İki noktanın **yatay uzaklığını** bul. Limit, $f'(a)$ ile (yatay uzaklık $\\div$ payda) çarpımıdır.",
      trap: '$f(a + 3h) - f(a)$ farkında yatay adım $h$ değil, $3h$.',
      make: (rng) => {
        const kind = pick(rng, ['kat', 'iki', 'kare', 'poli']);
        if (kind === 'poli') {
          const [t, c] = until(rng, () => [pick(rng, [-2, -1, 1, 2, 3]), [int(rng, -9, 9), int(rng, -6, 6), int(rng, -4, 4), pick(rng, [0, 1, 1, 2])]], ([x, k]) => k[0] && k[1] && k[2] && good(polyAt(slopeOf(k), x), polyAt(k, x), 0, x * polyAt(slopeOf(k), x), polyAt(slopeOf(k), x) + 1)); const V = polyAt(slopeOf(c), t); const x = rng() < 0.5;
          return quiz(rng, {
            stem: `$f(x) = ${poly(c)}$ olduğuna göre, $${x ? `${LIM(t)} \\dfrac{f(x) - f(${t})}{x ${signed(-t)}}` : `${HLIM} \\dfrac{f(${t} + h) - f(${t})}{h}`}$ kaçtır?`, right: V,
            wrong: [[polyAt(c, t), `Bu, $f(${t})$; sorulan değişim hızı.`], [0, '$\\dfrac{0}{0}$, 0 demek değildir; limit türevi verir.'], [t * V, 'Türevde üsler bir azaltılmamış.'], [V + 1, null], [V - 1, null]],
            first: `Bu limit, $x = ${t}$ için türevin tanımı. Türevi kuralla al.`, solution: [`Limit $f'(${t})$ sayısına eşit.`, `$f'(x) = ${poly(slopeOf(c))}$; $f'(${t}) = ${plug(slopeOf(c), t)}$.`], data: { kind, src: poly(c), t, x },
          });
        }
        const [a, V] = until(rng, () => [pick(rng, [-3, -2, 1, 2, 3, 4, 5]), pick(rng, [-6, -5, -4, -3, 2, 3, 4, 5, 6, 8])], ([x, v]) => x !== v && (kind !== 'kare' || x !== 1));
        if (kind === 'kat') {
          const k = until(rng, () => pick(rng, [-4, -3, -2, -1, 2, 3, 4, 5]), (x) => good(x * V, V, -x * V, rat(V, x), V + x) || x === -1);
          return quiz(rng, {
            stem: `$f'(${a}) = ${V}$ olduğuna göre, $${HLIM} \\dfrac{f(${step(a, k)}) - f(${a})}{h}$ kaçtır?`, right: k * V,
            wrong: [[V, `Yatay adım $h$ değil, $${coef(k, 'h')}$.`], [k === -1 ? 0 : -k * V, k === -1 ? '$\\dfrac{0}{0}$, 0 demek değildir.' : null], [val(rat(V, k)), `${say(k)} ile bölünmez, çarpılır.`], [V + k, `${say(k)} toplanmaz, çarpılır.`], [2 * V, null]],
            first: `$${step(a, k)}$ ile ${say(a)} arasındaki yatay uzaklık kaç?`, solution: [`Yatay adım $${coef(k, 'h')}$: $\\dfrac{f(${step(a, k)}) - f(${a})}{${coef(k, 'h')}}$ bölümü $f'(${a}) = ${V}$ sayısına gider.`, `Payda $h$ olduğundan sonuç ${say(k)} katı: ${say(k * V)}.`], data: { kind, a, V, k },
          });
        }
        if (kind === 'iki') {
          const [p, q] = [int(rng, 1, 4), int(rng, 1, 4)];
          return quiz(rng, {
            stem: `$f'(${a}) = ${V}$ olduğuna göre, $${HLIM} \\dfrac{f(${step(a, p)}) - f(${step(a, -q)})}{h}$ kaçtır?`, right: (p + q) * V,
            wrong: [[(p - q) * V, `İki nokta ${say(a)} sayısının iki yanında; uzaklıklar toplanır.`], [V, `Yatay uzaklık $h$ değil, $${coef(p + q, 'h')}$.`], [p * V, 'İkinci noktanın uzaklığı sayılmamış.'], [-(p + q) * V, null], [(p + q + 1) * V, null]],
            first: `$${step(a, p)}$ ile $${step(a, -q)}$ arasındaki yatay uzaklık kaç?`, solution: [`Yatay uzaklık $${coef(p, 'h')} + ${coef(q, 'h')} = ${coef(p + q, 'h')}$.`, `Limit $${p + q} \\cdot f'(${a}) = ${p + q} \\cdot ${par(V)} = ${(p + q) * V}$.`], data: { kind, a, V, p, q },
          });
        }
        const W = until(rng, () => pick(rng, [-8, -6, -5, -4, -3, 2, 3, 4, 5, 6, 8, 10, 12]), (v) => good(rat(v, 2 * a), v, 2 * a * v, rat(v, a), rat(-v, 2 * a)));
        return quiz(rng, {
          stem: `$f'(${a}) = ${W}$ olduğuna göre, $${LIM(a)} \\dfrac{f(x) - f(${a})}{x^2 - ${a * a}}$ kaçtır?`, right: val(rat(W, 2 * a)),
          wrong: [[W, `Payda $x ${signed(-a)}$ değil, $x^2 - ${a * a}$.`], [2 * a * W, `$x ${signed(a)}$ çarpanı paydada; bölünür.`], [val(rat(W, a)), `$x ${signed(a)}$ çarpanı $x = ${a}$ için ${say(2 * a)} olur.`], [val(rat(-W, 2 * a)), null], [val(rat(W, 2 * a + 1)), null]],
          first: `Paydayı çarpanlarına ayır: $(x ${signed(-a)})(x ${signed(a)})$.`, solution: [`$\\dfrac{f(x) - f(${a})}{x ${signed(-a)}} \\cdot \\dfrac{1}{x ${signed(a)}}$.`, `İlk çarpan $f'(${a}) = ${W}$ sayısına, ikincisi $${a < 0 ? '-' : ''}\\dfrac{1}{${Math.abs(2 * a)}}$ sayısına gider: $${tex(rat(W, 2 * a))}$.`], data: { kind, a, V: W },
        });
      },
    },
    {
      id: 'grafikten-turev', title: 'Teğeti çizili grafikten türev', exam: 'AYT',
      see: 'Grafikte bir teğet çizili; sorulan, $f$ ile kurulan başka bir fonksiyonun türevi.',
      move: "Grafikten iki sayı oku: değme noktasının yüksekliği $f(a)$, teğetin eğimi $f'(a)$. Sonra kuralı uygula.",
      trap: 'Yükseklik ile eğimi karıştırmak. Eğim, teğet üzerindeki iki noktadan hesaplanır.',
      make: (rng) => {
        const kind = pick(rng, ['xf', 'kare', 'bolu', 'xxf']);
        const of = { xf: (a, p, m) => p + a * m, xxf: (a, p, m) => 2 * a * p + a * a * m, kare: (a, p, m) => 2 * p * m, bolu: (a, p, m) => rat(a * m - p, a * a) }[kind];
        const traps = { xf: (a, p, m) => [[m, "Çarpımın türevi iki terimdir: $f + xf'$."], [a * m, '$x$’in türevi unutulmuş.'], [p + m, `$f'(${a})$ önündeki $x = ${a}$ unutulmuş.`], [a * p, `Bu, $g(${a})$; türev değil.`]],
          xxf: (a, p, m) => [[2 * a * m, 'Türevler çarpılmış; iki terim toplanmalı.'], [a * a * m, '$x^2$ teriminin türevi unutulmuş.'], [2 * a * p, "$f$’nin türevi unutulmuş."], [a * a * p, `Bu, $g(${a})$; türev değil.`]],
          kare: (a, p, m) => [[2 * p, "İçtekinin türevi $f'$ unutulmuş."], [m * m, 'Türevin karesi alınmış.'], [p * p, `Bu, $g(${a})$; türev değil.`], [p * m, '2 öne inmemiş.']],
          bolu: (a, p, m) => [[val(rat(p - a * m, a * a)), 'Sıra ters: önce payın türevi.'], [m, 'Türevler bölünmüş; bölüm kuralı böyle değil.'], [val(rat(a * m + p, a * a)), 'Payın içinde iki çarpım toplanmış; aralarında eksi var.'], [val(rat(p, a)), `Bu, $g(${a})$; türev değil.`], [a * m - p, 'Paydanın karesine bölünmemiş.']] }[kind];
        const [a, p, m] = until(rng, () => [int(rng, 1, 3), int(rng, 1, 5), pick(rng, [-3, -2, -1, 1, 2, 3])], ([x, y, k]) => { const n = y - k * x; return n >= -4 && n <= 7 && n !== 0 && (kind !== 'bolu' || x > 1) && good(of(x, y, k), ...traps(x, y, k).slice(0, 4).map(([v]) => v)); });
        const n = p - m * a; const e = (m > 0 ? 1 : -1) * pick(rng, [0.5, 0.7]) * (rng() < 0.5 ? 1 : -1); const right = kind === 'bolu' ? val(of(a, p, m)) : of(a, p, m); const f = (x) => p + m * (x - a) + e * (x - a) ** 2;
        const g = { xf: 'x \\cdot f(x)', xxf: 'x^2 \\cdot f(x)', kare: '(f(x))^2', bolu: '\\dfrac{f(x)}{x}' }[kind]; const rule = { xf: "f(x) + x \\cdot f'(x)", xxf: "2x \\cdot f(x) + x^2 \\cdot f'(x)", kare: "2f(x) \\cdot f'(x)", bolu: "\\dfrac{f'(x) \\cdot x - f(x)}{x^2}" }[kind];
        const put = { xf: `${p} + ${a} \\cdot ${par(m)}`, xxf: `${2 * a} \\cdot ${p} + ${a * a} \\cdot ${par(m)}`, kare: `2 \\cdot ${p} \\cdot ${par(m)}`, bolu: `\\dfrac{${m} \\cdot ${a} - ${p}}{${a * a}}` }[kind];
        const [lo, hi] = [Math.min(0, n, p) - 2, Math.max(n, p, 2) + 2];
        return quiz(rng, {
          stem: `Şekilde $f$ fonksiyonunun grafiği ve $x = ${a}$ noktasındaki teğeti $d$ verilmiştir. $g(x) = ${g}$ olduğuna göre, $g'(${a})$ kaçtır?`, right, wrong: traps(a, p, m),
          first: `Grafikten $f(${a})$ ve $f'(${a})$ değerlerini ayrı ayrı oku.`, solution: [`Değme noktası $(${a}, ${p})$: $f(${a}) = ${p}$.`, `$d$, $(0, ${n})$ noktasından da geçiyor: $f'(${a}) = \\dfrac{${p} ${signed(-n)}}{${a}} = ${m}$.`, `$g'(x) = ${rule}$.`, `$g'(${a}) = ${put} = ${tex(right)}$.`],
          figure: { x: [-1.6, a + 3], y: [lo, hi], xTickStep: 1, yTickStep: 1, xLabel: 'x', yLabel: 'y', height: 340, items: [{ type: 'fn', f, domain: [a - 2.6, a + 2.6], color: 'blue', width: 3.4 }, { type: 'line', a: m, b: -1, c: -n, color: 'red', width: 2.6 }, { type: 'point', x: 0, y: n, color: 'red', r: 4 }, { type: 'point', x: a, y: p, color: 'blue', r: 7 }], ariaLabel: `Mavi eğri f. Kırmızı teğet d, eğriye (${a}, ${say(p)}) noktasında değiyor ve y eksenini ${say(n)} noktasında kesiyor.` },
          data: { kind, a },
        });
      },
    },
    {
      id: 'degerli', title: 'Kuralı yok, değerleri var', exam: 'AYT',
      see: "$f$ ile $g$’nin kuralı verilmemiş; $f(a)$, $f'(a)$, $g(a)$ gibi birkaç değer var.",
      move: 'Önce türevi harflerle yaz: çarpım, bölüm ya da zincir. Sayıları en son koy.',
      trap: "$f(g(x))$’in türevinde $f'(a)$ kullanmak. Doğrusu $f'(g(a))$.",
      make: (rng) => {
        const kind = pick(rng, ['xfg', 'kup', 'xbolu', 'toplam']); const nz = (lo, hi) => until(rng, () => int(rng, lo, hi), (v) => v !== 0);
        if (kind === 'xfg') {
          const [a, b, F, P, Q] = until(rng, () => [int(rng, 1, 3), int(rng, 2, 6), nz(-5, 6), nz(-4, 5), nz(-3, 4)], ([x, y, u, p, q]) => x !== y && good(2 * x * u + x * x * p * q, 2 * x * u + x * x * p, 2 * x * p * q, x * x * p * q, 2 * x * u + p * q));
          return quiz(rng, {
            stem: `$g(${a}) = ${b}$, $g'(${a}) = ${Q}$, $f(${b}) = ${F}$ ve $f'(${b}) = ${P}$ veriliyor. $h(x) = x^2 \\cdot f(g(x))$ olduğuna göre, $h'(${a})$ kaçtır?`, right: 2 * a * F + a * a * P * Q,
            wrong: [[2 * a * F + a * a * P, `İçtekinin türevi $g'(${a}) = ${Q}$ unutulmuş.`], [2 * a * P * Q, 'Türevler çarpılmış; iki terim toplanmalı.'], [a * a * P * Q, '$x^2$ teriminin türevi unutulmuş.'], [2 * a * F + P * Q, a === 1 ? null : `İkinci terimin önündeki $x^2 = ${a * a}$ unutulmuş.`], [a * a * F, `Bu, $h(${a})$; türev değil.`]],
            first: '$h$ bir çarpım; ikinci çarpanı ayrıca bir zincir.', solution: ["$h'(x) = 2x \\cdot f(g(x)) + x^2 \\cdot f'(g(x)) \\cdot g'(x)$.", `$${2 * a} \\cdot ${par(F)} + ${a * a} \\cdot ${par(P)} \\cdot ${par(Q)} = ${2 * a * F + a * a * P * Q}$.`], data: { kind, a, b, F, P, Q },
          });
        }
        if (kind === 'kup') {
          const n = pick(rng, [2, 3, 3]); const [a, F, P] = until(rng, () => [int(rng, 1, 6), pick(rng, [-3, -2, -1, 1, 2, 3, 4]), nz(-4, 5)], ([, u, p]) => good(n * u ** (n - 1) * p, n * u ** (n - 1), n * p ** (n - 1), u ** (n - 1) * p, u ** n));
          return quiz(rng, {
            stem: `$f(${a}) = ${F}$ ve $f'(${a}) = ${P}$ veriliyor. $h(x) = (f(x))^${n}$ olduğuna göre, $h'(${a})$ kaçtır?`, right: n * F ** (n - 1) * P,
            wrong: [[n * F ** (n - 1), "İçtekinin türevi $f'$ unutulmuş."], [n * P ** (n - 1), 'Kuvvetin içinde $f$ kalır, türevi değil.'], [F ** (n - 1) * P, `${n} öne inmemiş.`], [F ** n, `Bu, $h(${a})$; türev değil.`]],
            first: `Dışta $u^${n}$, içte $f(x)$ var.`, solution: [`$h'(x) = ${n}${n === 2 ? 'f(x)' : '(f(x))^2'} \\cdot f'(x)$.`, `$${n} \\cdot ${par(F)}${n === 3 ? '^2' : ''} \\cdot ${par(P)} = ${n * F ** (n - 1) * P}$.`], data: { kind, n, a, F, P },
          });
        }
        if (kind === 'xbolu') {
          const [a, F, P] = until(rng, () => [int(rng, 1, 5), pick(rng, [-3, -2, -1, 2, 3, 4]), nz(-4, 5)], ([x, u, p]) => u !== x * p && good(rat(u - x * p, u * u), rat(1, p), rat(x * p - u, u * u), rat(u + x * p, u * u), rat(x, u)));
          return quiz(rng, {
            stem: `$f(${a}) = ${F}$ ve $f'(${a}) = ${P}$ veriliyor. $h(x) = \\dfrac{x}{f(x)}$ olduğuna göre, $h'(${a})$ kaçtır?`, right: val(rat(F - a * P, F * F)),
            wrong: [[val(rat(1, P)), 'Türevler bölünmüş; bölüm kuralı böyle değil.'], [val(rat(a * P - F, F * F)), 'Sıra ters: önce payın türevi.'], [val(rat(F + a * P, F * F)), 'Payın içinde iki çarpım toplanmış; aralarında eksi var.'], [val(rat(a, F)), `Bu, $h(${a})$; türev değil.`]],
            first: 'Pay $x$, payda $f(x)$: bölüm kuralı.', solution: ["$h'(x) = \\dfrac{1 \\cdot f(x) - x \\cdot f'(x)}{(f(x))^2}$.", `$\\dfrac{${F} - ${a} \\cdot ${par(P)}}{${par(F)}^2} = ${tex(rat(F - a * P, F * F))}$.`], data: { kind, a, F, P },
          });
        }
        const [a, F, P, G, Q, k] = until(rng, () => [int(rng, 1, 4), nz(-5, 6), nz(-4, 5), nz(-5, 6), nz(-4, 5), pick(rng, [-1, 1])], ([x, u, p, v, q, s]) => good(p * v + u * q + 2 * s * x, p * q + 2 * s * x, p * v + u * q, u * v + s * x * x, p * v - u * q + 2 * s * x)); const right = P * G + F * Q + 2 * k * a; const sign = k > 0 ? '+' : '-';
        return quiz(rng, {
          stem: `$f(${a}) = ${F}$, $f'(${a}) = ${P}$, $g(${a}) = ${G}$ ve $g'(${a}) = ${Q}$ veriliyor. $h(x) = f(x) \\cdot g(x) ${sign} x^2$ olduğuna göre, $h'(${a})$ kaçtır?`, right,
          wrong: [[P * Q + 2 * k * a, 'Türevler çarpılmış; iki terim toplanmalı.'], [P * G + F * Q, '$x^2$ teriminin türevi unutulmuş.'], [F * G + k * a * a, `Bu, $h(${a})$; türev değil.`], [P * G - F * Q + 2 * k * a, 'Çarpımda araya artı girer; eksi bölümde.']],
          first: "$f \\cdot g$ için çarpım kuralı, $x^2$ için kuvvet kuralı.", solution: [`$h'(x) = f'(x) \\cdot g(x) + f(x) \\cdot g'(x) ${sign} 2x$.`, `$${P} \\cdot ${par(G)} ${F < 0 ? '-' : '+'} ${Math.abs(F)} \\cdot ${par(Q)} ${sign} ${2 * a} = ${right}$.`], data: { kind, a, F, P, G, Q, k },
        });
      },
    },
    {
      id: 'ikinci-turev', title: 'İkinci türevden katsayı', exam: 'AYT',
      see: "Soruda $f''$ (ikinci türev) geçiyor; $f$ bir polinom ya da $(ax + b)^n$.",
      move: "Önce $f'$, sonra $f''$ yazılır. En az bilinmeyenli eşitlik genellikle $f''$’dir; oradan başla.",
      trap: '$x$ yerine sayıyı türevden önce yazmak. Sabit olan ifadenin türevi 0 çıkar.',
      make: (rng) => {
        const kind = pick(rng, ['katsayi', 'katsayi', 'deger', 'kuvvet']);
        if (kind === 'deger') {
          const [t, c] = until(rng, () => [pick(rng, [-2, -1, 1, 2]), [int(rng, -9, 9), int(rng, -7, 7), int(rng, -6, 6), int(rng, -3, 3), pick(rng, [-1, 1, 1, 2])]], ([x, k]) => { const [d, e] = [slopeOf(k), slopeOf(slopeOf(k))]; return k.every(Boolean) && good(polyAt(e, x), polyAt(d, x), polyAt(k, x), x * polyAt(e, x), polyAt(slopeOf(e), x)); }); const [d, e] = [slopeOf(c), slopeOf(slopeOf(c))];
          return quiz(rng, {
            stem: `$f(x) = ${poly(c)}$ olduğuna göre, $f''(${t})$ kaçtır?`, right: polyAt(e, t),
            wrong: [[polyAt(d, t), 'Bu, birinci türev; bir kez daha türev al.'], [polyAt(c, t), `Bu, $f(${t})$; türev alınmamış.`], [t * polyAt(e, t), 'Üsler ikinci türevde bir daha azaltılmamış.'], [polyAt(slopeOf(e), t), 'Bir türev fazla alınmış.']],
            first: "Türevi iki kez al, $x$’i en son yaz.", solution: [`$f'(x) = ${poly(d)}$.`, `$f''(x) = ${poly(e)}$.`, `$f''(${t}) = ${plug(e, t)}$.`], data: { kind, src: poly(c), t },
          });
        }
        if (kind === 'kuvvet') {
          const [p, q, n, t] = until(rng, () => [pick(rng, [-2, 2, 3]), int(rng, -8, 8), int(rng, 3, 5), pick(rng, [-2, -1, 1, 2, 3])], ([a, b, k, x]) => { const w = a * x + b; return b && w && Math.abs(w) < 3 && good(k * (k - 1) * w ** (k - 2) * a * a, k * (k - 1) * w ** (k - 2), k * (k - 1) * w ** (k - 2) * a, k * w ** (k - 1) * a, k * k * w ** (k - 2) * a * a); }); const w = p * t + q; const right = n * (n - 1) * w ** (n - 2) * p * p;
          return quiz(rng, {
            stem: `$f(x) = (${lin(p, q)})^${n}$ olduğuna göre, $f''(${t})$ kaçtır?`, right,
            wrong: [[n * (n - 1) * w ** (n - 2), `İçtekinin türevi ${say(p)}, iki türevde de çarpılmalı.`], [n * (n - 1) * w ** (n - 2) * p, `İçtekinin türevi ${say(p)} yalnız bir kez çarpılmış.`], [n * w ** (n - 1) * p, 'Bu, birinci türev; bir kez daha türev al.'], [n * n * w ** (n - 2) * p * p, `İkinci türevde öne ${n} değil, ${n - 1} iner.`]],
            first: 'Her türevde zincir kuralını uygula.', solution: [`$f'(x) = ${n} \\cdot ${par(p)} \\cdot (${lin(p, q)})^${n - 1} = ${n * p}(${lin(p, q)})^${n - 1}$.`, `$f''(x) = ${n * p} \\cdot ${n - 1} \\cdot ${par(p)} \\cdot ${n === 3 ? `(${lin(p, q)})` : `(${lin(p, q)})^${n - 2}`}$.`, `$x = ${t}$ için içteki değer ${say(w)}: sonuç ${say(right)}.`], data: { kind, src: `(${lin(p, q)})^${n}`, t },
          });
        }
        const [a, b, s, t] = until(rng, () => [int(rng, -6, 6), int(rng, -7, 7), pick(rng, [-2, -1, 1, 2]), pick(rng, [-1, 1, 2])], ([u, v, x, y]) => u && v && 6 * x + 2 * u && 3 * y * y + 2 * u * y + v && good(u + v, u, v, 2 * u + v, u - v)); const [B, A] = [6 * s + 2 * a, 3 * t * t + 2 * a * t + b];
        return quiz(rng, {
          stem: `$f(x) = x^3 + ax^2 + bx + 1$ fonksiyonu için $f'(${t}) = ${A}$ ve $f''(${s}) = ${B}$ olduğuna göre, $a + b$ kaçtır?`, right: a + b,
          wrong: [[2 * a + b, "$(ax^2)'' = 2a$: 2’ye bölünmemiş."], [a, 'Bu yalnız $a$.'], [b, 'Bu yalnız $b$.'], [a - b, null]],
          first: "$f''$ eşitliğinde yalnız $a$ var; oradan başla.", solution: [`$f''(x) = 6x + 2a$; $${6 * s} + 2a = ${B}$, $a = ${a}$.`, `$f'(x) = 3x^2 ${signed(2 * a)}x + b$; $${3 * t * t} ${signed(2 * a * t)} + b = ${A}$, $b = ${b}$.`, `$a + b = ${a + b}$.`], data: { kind, s, t, A, B },
        });
      },
    },
    {
      id: 'ortalama-hiz', title: 'Aralığın ortalama hızı', exam: 'AYT',
      see: '“$[2, 5]$ aralığındaki **ortalama** değişim hızı kaçtır?” ya da bu hız verilmiş, ucu soruluyor.',
      move: 'İki uçtaki değerin farkını aralığın boyuna böl: $\\dfrac{f(b) - f(a)}{b - a}$. Türev alma.',
      trap: 'Farkı bulup aralığın boyuna bölmeyi unutmak.',
      make: (rng) => {
        const kind = pick(rng, ['deger', 'kok', 'uc', 'aralik']);
        if (kind === 'kok') {
          const [a, b, m, c] = until(rng, () => [int(rng, 1, 3), int(rng, 2, 5), int(rng, 1, 4), int(rng, 1, 9)], ([x, y]) => y > x && y - x < 4); const k = m * (a + b);
          return quiz(rng, {
            stem: `Doğrusal bir yolda ilerleyen bir hareketlinin $t$ saat sonraki konumu $x(t) = ${coef(k, '\\sqrt{t}')} + ${c}$ kilometredir. Hareketlinin ${a * a}. saat ile ${b * b}. saat arasındaki ortalama hızı kaç km/sa’tir?`, right: m,
            wrong: [[k * (b - a), 'Bu, alınan yol; süreye bölünmemiş.'], [k, 'Kökün katsayısı hız değildir.'], [val(rat(k, 2 * b)), `Bu, ${b * b}. saatteki anlık hız.`], [m + 1, null], [m + 2, null]],
            first: 'İki andaki konumu bul, farkı süreye böl.', solution: [`$x(${b * b}) - x(${a * a}) = ${k * b + c} - ${k * a + c} = ${k * (b - a)}$.`, `Süre $${b * b} - ${a * a} = ${b * b - a * a}$ saat: $\\dfrac{${k * (b - a)}}{${b * b - a * a}} = ${m}$.`], data: { kind, src: `${k}\\sqrt{x} + ${c}`, a: a * a, b: b * b },
          });
        }
        const [p, q, r] = until(rng, () => [pick(rng, [1, 1, 2, 3]), int(rng, -6, 7), int(rng, -8, 9)], ([, y, z]) => y && z); const src = poly([r, q, p]);
        if (kind === 'uc') {
          const m = int(rng, 2, 4); const a = until(rng, () => int(rng, -3, 8), (v) => v && v !== m); const V = p * (2 * a - m) + q;
          return quiz(rng, {
            stem: `$f(x) = ${src}$ fonksiyonunun $[a - ${m}, a]$ aralığındaki ortalama değişim hızı ${say(V)} olduğuna göre, $a$ kaçtır?`, right: a,
            wrong: [[a - m, `Bu, aralığın sol ucu; soru sağ ucu istiyor.`], [val(rat(V - q, 2 * p)), 'Bu, **anlık** hızın o sayı olduğu nokta: aralığın ortası.'], [a + m, null], [-a, 'İşaret hatası.']],
            first: `$\\dfrac{f(a) - f(a - ${m})}{${m}}$ yaz.`, solution: [`$\\dfrac{f(a) - f(a - ${m})}{${m}} = ${coef(p, `(2a - ${m})`)} ${signed(q)}$.`, `$${coef(p, `(2a - ${m})`)} ${signed(q)} = ${V}$, $a = ${a}$.`], data: { kind, src, m, V },
          });
        }
        if (kind === 'aralik') {
          const list = until(rng, () => range(1, 5).map(() => { const x = int(rng, -5, 3); return [x, x + int(rng, 1, 4)]; }), (l) => new Set(l.map(([x, y]) => x + y)).size === 5); const best = [...list].sort((x, y) => y[0] + y[1] - x[0] - x[1]); const name = ([x, y]) => `$[${x}, ${y}]$`;
          return quiz(rng, {
            stem: `$f(x) = ${src}$ fonksiyonunun ortalama değişim hızı aşağıdaki aralıkların hangisinde **en büyüktür**?`, right: name(best[0]),
            wrong: best.slice(1).map((s) => [name(s), `Bu aralıkta ortalama hız ${say(p * (s[0] + s[1]) + q)}; doğru aralıkta ${say(p * (best[0][0] + best[0][1]) + q)}.`]),
            first: 'Kısa yol: ikinci derecede ortalama hız, uçların **toplamına** bağlıdır.', solution: [`$\\dfrac{f(b) - f(a)}{b - a} = ${coef(p, '(a + b)')} ${signed(q)}$.`, `Uçların toplamı en büyük olan aralık ${name(best[0])}: $${best[0][0]} ${signed(best[0][1])} = ${best[0][0] + best[0][1]}$.`], data: { kind, src },
          });
        }
        const [a, b] = until(rng, () => [int(rng, -4, 4), int(rng, 0, 7)], ([x, y]) => y - x > 1); const f = (x) => p * x * x + q * x + r; const right = p * (a + b) + q;
        return quiz(rng, {
          stem: `$f(x) = ${src}$ fonksiyonunun $[${a}, ${b}]$ aralığındaki ortalama değişim hızı kaçtır?`, right,
          wrong: [[f(b) - f(a), 'Bu, uçlardaki değerlerin farkı; aralığın boyuna bölünmemiş.'], [2 * p * b + q, `Bu, $x = ${b}$ noktasındaki anlık hız.`], [2 * p * a + q, `Bu, $x = ${a}$ noktasındaki anlık hız.`], [val(rat(f(a) + f(b), 2)), 'Değerlerin ortalaması alınmış; hız değil.']],
          first: 'İki uçtaki değeri bul.', solution: [`$f(${b}) = ${f(b)}$, $f(${a}) = ${f(a)}$.`, `$\\dfrac{${f(b)} ${signed(-f(a))}}{${b} ${signed(-a)}} = \\dfrac{${f(b) - f(a)}}{${b - a}} = ${right}$.`], data: { kind, src, a, b },
        });
      },
    },
    {
      id: 'konum-hiz', title: 'Konum, hız, ivme', exam: 'AYT',
      see: '“$t$ saniyede aldığı yol $s(t) = t^3 - 4t^2 + 7t$ metredir. 6. saniyedeki hızı / ivmesi kaçtır?”',
      move: 'Bir türev hız, iki türev ivme: $v = s\'$, $a = v\'$. Sayıyı en son yaz.',
      trap: '$s(6)$’yı hız sanmak. $s(6)$ alınan yoldur.',
      make: (rng) => {
        const kind = pick(rng, ['hiz', 'ivme', 'andaki', 'ivme-sifir']); const stem = (src, tail) => `Doğrusal bir yolda ilerleyen bir hareketlinin $t$ saniyede aldığı yol $s(t) = ${src}$ metredir. ${tail}`;
        if (kind === 'ivme-sifir') {
          const [m, r] = until(rng, () => [int(rng, 1, 4), int(rng, 5, 60)], ([x, y]) => y - 3 * x * x > 0 && y - 3 * x * x < 20); const src = poly([0, r, -3 * m, 1], 't'); const v = r - 3 * m * m;
          return quiz(rng, {
            stem: stem(src, 'Hareketlinin **ivmesinin 0 olduğu** andaki hızı kaç m/sn’dir?'), right: v,
            wrong: [[m, 'Bu, ivmenin 0 olduğu an; hız değil.'], [m ** 3 - 3 * m ** 3 + r * m, 'Bu, o ana kadar alınan yol.'], [r, 'Bu, başlangıçtaki hız.'], [0, 'İvme 0 iken hız 0 olmak zorunda değil; o an hız değişmiyor.']],
            first: 'İvme için iki kez türev al, 0’a eşitle.', solution: [`$v(t) = ${poly([r, -6 * m, 3], 't')}$, $a(t) = ${poly([-6 * m, 6], 't')}$.`, `$a(t) = 0$: $t = ${m}$.`, `$v(${m}) = ${3 * m * m} - ${6 * m * m} + ${r} = ${v}$.`], data: { kind, src },
          });
        }
        const [p, q, r, t] = until(rng, () => [pick(rng, [1, 1, 2]), int(rng, -4, 5), int(rng, 1, 9), int(rng, 1, 5)], ([a, b, c, x]) => b && 3 * a * x * x + 2 * b * x + c > 0 && (b > 0 || b * b < 3 * a * c) && good(3 * a * x * x + 2 * b * x + c, 6 * a * x + 2 * b, a * x ** 3 + b * x * x + c * x)); const src = poly([0, r, q, p], 't'); const [v, w, s] = [3 * p * t * t + 2 * q * t + r, 6 * p * t + 2 * q, p * t ** 3 + q * t * t + r * t]; const V = `$v(t) = ${poly([r, 2 * q, 3 * p], 't')}$`; const A = `$a(t) = ${poly([2 * q, 6 * p], 't')}$`;
        if (kind === 'hiz') return quiz(rng, {
          stem: stem(src, `Hareketlinin ${t}. saniyedeki anlık hızı kaç m/sn’dir?`), right: v,
          wrong: [[s, `Bu, ${t} saniyede alınan yol.`], [w, 'Bu, ivme; bir türev fazla alınmış.'], [val(rat(s, t)), `Bu, ilk ${t} saniyenin ortalama hızı.`], [v - r, `$${coef(r, 't')}$ teriminin hızı unutulmuş.`]],
          first: 'Hız, yolun türevidir.', solution: [`${V}.`, `$v(${t}) = ${plug([r, 2 * q, 3 * p], t)}$.`], data: { kind, src, t },
        });
        if (kind === 'ivme') return quiz(rng, {
          stem: stem(src, `Hareketlinin ${t}. saniyedeki ivmesi kaç m/sn$^2$’dir?`), right: w,
          wrong: [[v, 'Bu, hız; ivme için bir kez daha türev al.'], [s, `Bu, ${t} saniyede alınan yol.`], [6 * p * t, 'İkinci terimin ivmesi unutulmuş.'], [val(rat(v, t)), 'Hız süreye bölünmüş; ivme hızın türevidir.']],
          first: 'İvme, hızın türevidir: iki kez türev al.', solution: [`${V}, ${A}.`, `$a(${t}) = ${plug([2 * q, 6 * p], t)}$.`], data: { kind, src, t },
        });
        const [m, c] = [int(rng, 1, 4), int(rng, 2, 9)]; const [P, Q] = [pick(rng, [1, 1, 2]), int(rng, 1, 5)]; const S = poly([0, c, Q, P], 't'); const [U, W] = [3 * P * m * m + 2 * Q * m + c, 6 * P * m + 2 * Q];
        return quiz(rng, {
          stem: stem(S, `Hareketlinin hızının ${U} m/sn olduğu andaki ivmesi kaç m/sn$^2$’dir?`), right: W,
          wrong: [[m, 'Bu, o an; ivme değil.'], [6 * P * U + 2 * Q, `İvmede $t$ yerine hız yazılmış.`], [2 * Q, `Bu, başlangıçtaki ivme.`], [6 * P * m, '$t^2$ teriminin ivmesi unutulmuş.']],
          first: 'Önce hangi an olduğunu bul: hızı o sayıya eşitle.', solution: [`$v(t) = ${poly([c, 2 * Q, 3 * P], 't')} = ${U}$: $t = ${m}$.`, `$a(t) = ${poly([2 * Q, 6 * P], 't')}$, $a(${m}) = ${W}$.`], data: { kind, src: S, V: U },
        });
      },
    },
    {
      id: 'turev-tanimi', title: 'Bu limit, türevin kendisi', exam: 'AYT',
      see: '“$\\lim\\limits_{x \\to 5} \\dfrac{f(x) - f(5)}{x - 5}$” ya da “$\\lim\\limits_{h \\to 0} \\dfrac{f(5 + h) - f(5)}{h}$”; $f$’nin kuralı belli.',
      move: 'Limiti hesaplama; **tanı**: bu $f\'(5)$ demek. Kuralın türevini al, 5 yaz.',
      trap: '$\\dfrac{0}{0}$ görüp 0 demek ya da uzun uzun yerine yazıp sadeleştirmek.',
      make: (rng) => {
        const kind = pick(rng, ['poli', 'poli', 'mutlak', 'kuralli', 'uzun']); const lim = (a, x, F = `f(${a})`) => (x ? `${LIM(a)} \\dfrac{f(x) - ${F}}{x ${signed(-a)}}` : `${HLIM} \\dfrac{f(${a} + h) - ${F}}{h}`); const x = rng() < 0.5;
        if (kind === 'uzun') {
          const n = int(rng, 8, 30); const R = (n * (n + 1)) / 2;
          return quiz(rng, {
            stem: `$f(x) = 1 + x + x^2 + x^3 + \\dots + x^{${n}}$ olduğuna göre, $${lim(1, x)}$ kaçtır?`, right: R,
            wrong: [[n + 1, 'Bu, $f(1)$; türev alınmamış.'], [n, `Yalnız son terimin türevi alınmış.`], [(n * (n - 1)) / 2, `Son terimin katkısı ${n} unutulmuş.`], [((n + 1) * (n + 2)) / 2, `Toplam ${n} yerine ${ek(n + 1, 'e')} kadar gidiyor.`], [0, '$\\dfrac{0}{0}$, 0 demek değildir.']],
            first: "Bu limit $f'(1)$. Her terimin türevinde $x = 1$ yaz: geriye üs kalır.", solution: [`$f'(x) = 1 + 2x + 3x^2 + \\dots + ${n}x^{${n - 1}}$.`, `$f'(1) = 1 + 2 + \\dots + ${n} = \\dfrac{${n} \\cdot ${n + 1}}{2} = ${R}$.`], data: { kind, n },
          });
        }
        if (kind === 'mutlak') {
          const [c, a] = until(rng, () => [int(rng, 2, 7), int(rng, -3, 6)], ([u, v]) => v && v < u && u !== 2 * v && good(u - 2 * v, 2 * v - u, v * (u - v), 0, u - v)); const R = c - 2 * a;
          return quiz(rng, {
            stem: `$f(x) = x \\cdot |x - ${c}|$ olduğuna göre, $${lim(a, x)}$ kaçtır?`, right: R,
            wrong: [[-R, `$x = ${a}$ için $x - ${c}$ negatif: mutlak değer işareti çevirir.`], [a * (c - a), `Bu, $f(${a})$; türev alınmamış.`], [0, '$\\dfrac{0}{0}$, 0 demek değildir.'], [c - a, 'Yalnız ilk çarpanın türevi alınmış.']],
            first: `Bu limit $f'(${a})$. $${a} < ${c}$ olduğu için $|x - ${c}| = ${c} - x$.`, solution: [`$x$, ${say(a)} yakınındayken $f(x) = x(${c} - x) = ${c}x - x^2$.`, `$f'(x) = ${c} - 2x$, $f'(${a}) = ${R}$.`], data: { kind, a, c },
          });
        }
        if (kind === 'kuralli') {
          const [a, d, V] = until(rng, () => [pick(rng, [-2, -1, 2, 3, 4]), [int(rng, -9, 9), int(rng, -5, 5), pick(rng, [1, 2, 3])], int(rng, -9, 9)], ([u, k, v]) => k[0] && k[1] && v && good(polyAt(k, u), v, 0, polyAt(k, u) - v, polyAt(slopeOf(k), u)));
          return quiz(rng, {
            stem: `$f'(x) = ${poly(d)}$ ve $f(${a}) = ${V}$ olduğuna göre, $${LIM(a)} \\dfrac{f(x) ${signed(-V)}}{x ${signed(-a)}}$ kaçtır?`, right: polyAt(d, a),
            wrong: [[polyAt(slopeOf(d), a), 'Türev zaten verilmiş; bir kez daha alınmış.'], [V, `Bu, $f(${a})$; limitin değeri değil.`], [0, '$\\dfrac{0}{0}$, 0 demek değildir.'], [polyAt(d, a) - V, null]],
            first: `Paydaki sayı $f(${a})$. Öyleyse bu limit ne demek?`, solution: [`$${V} = f(${a})$: limit $f'(${a})$ sayısıdır.`, `$f'(${a}) = ${plug(d, a)}$.`], data: { kind, a, d: poly(d) },
          });
        }
        const [a, c] = until(rng, () => [pick(rng, [-2, -1, 1, 2, 3]), [int(rng, -9, 9), int(rng, -6, 6), int(rng, -4, 4), pick(rng, [0, 1, 1, 2])]], ([u, k]) => k[0] && k[1] && k[2] && good(polyAt(slopeOf(k), u), polyAt(k, u), 0, u * polyAt(slopeOf(k), u))); const R = polyAt(slopeOf(c), a);
        return quiz(rng, {
          stem: `$f(x) = ${poly(c)}$ olduğuna göre, $${lim(a, x)}$ kaçtır?`, right: R,
          wrong: [[polyAt(c, a), `Bu, $f(${a})$; sorulan değişim hızı.`], [0, '$\\dfrac{0}{0}$, 0 demek değildir; limit türevi verir.'], [a * R, 'Türevde üsler bir azaltılmamış.'], [R + 1, null]],
          first: `Bu limit, $f'(${a})$ sayısının tanımı.`, solution: [`$f'(x) = ${poly(slopeOf(c))}$.`, `$f'(${a}) = ${plug(slopeOf(c), a)}$.`], data: { kind, src: poly(c), a },
        });
      },
    },
    {
      id: 'limitten-bilgi', title: 'Limitten iki bilgi', exam: 'AYT',
      see: '“$\\lim\\limits_{x \\to 2} \\dfrac{f(x) - 5}{x - 2} = 3$” verilmiş; $f$’nin kuralı yok ya da harfli.',
      move: 'Bu tek satır iki bilgi taşır. Limit bir sayı: $f(2) = 5$. Limitin değeri türev: $f\'(2) = 3$.',
      trap: 'Yalnız 3’ü kullanmak. Paydaki 5 de bilgidir: $f(2)$.',
      make: (rng) => {
        const kind = pick(rng, ['carpim', 'ic', 'kural']);
        if (kind === 'kural') {
          const [c, a, b] = until(rng, () => [pick(rng, [-3, -2, -1, 1, 2, 3]), int(rng, -7, 7), int(rng, -9, 9)], ([u, x, y]) => { const [V, M] = [u * u + x * u + y, 2 * u + x]; return x && y && V && M && good(x + y, V + M, x + V, M + y, x - y); }); const [V, M] = [c * c + a * c + b, 2 * c + a];
          return quiz(rng, {
            stem: `$a$ ve $b$ gerçel sayılar olmak üzere $f(x) = x^2 + ax + b$ fonksiyonu için $${LIM(c)} \\dfrac{f(x) ${signed(-V)}}{x ${signed(-c)}} = ${M}$ olduğuna göre, $a + b$ kaçtır?`, right: a + b,
            wrong: [[a, 'Bu yalnız $a$.'], [b, 'Bu yalnız $b$.'], [a + V, `$b$ yerine $f(${c})$ alınmış.`], [M + V, 'Limitteki iki sayı doğrudan toplanmış.'], [a - b, null]],
            first: `Limit bir sayı: $f(${c})$ kaç? Limitin değeri neyin türevi?`, solution: [`$f'(${c}) = ${M}$: $${2 * c} + a = ${M}$, $a = ${a}$.`, `$f(${c}) = ${V}$: $${c * c} ${signed(a * c)} + b = ${V}$, $b = ${b}$.`, `$a + b = ${a + b}$.`], data: { kind, c, V, M },
          });
        }
        const [a, V, M] = until(rng, () => [pick(rng, [-2, -1, 1, 2, 3]), int(rng, -7, 8), pick(rng, [-4, -3, -2, 2, 3, 4, 5])], ([u, v, m]) => v && v !== m && good(2 * u * v + u * u * m, u * u * m, 2 * u * m, 2 * u * v, u * u * v)); const given = `$${LIM(a)} \\dfrac{f(x) ${signed(-V)}}{x ${signed(-a)}} = ${M}$`;
        if (kind === 'ic') {
          const [k, t] = until(rng, () => [pick(rng, [2, 3, 4, 5, -2]), int(rng, -2, 2)], ([p, s]) => good(p * M, M, p * V, p + M, V)); const c = a - k * t; const inner = lin(k, c);
          return quiz(rng, {
            stem: `Türevlenebilir bir $f$ fonksiyonu için ${given} veriliyor. $h(x) = f(${inner})$ olduğuna göre, $h'(${t})$ kaçtır?`, right: k * M,
            wrong: [[M, `İçtekinin türevi ${say(k)} unutulmuş.`], [k * V, `$f'(${a})$ yerine $f(${a})$ kullanılmış.`], [k + M, 'Büyütmeler toplanmaz, çarpılır.'], [V, `Bu, $f(${a})$.`]],
            first: `Limitten $f'(${a})$ okunur. $x = ${t}$ için içteki değer kaç?`, solution: [`$f'(${a}) = ${M}$.`, `$x = ${t}$ için $${inner} = ${a}$: $h'(${t}) = f'(${a}) \\cdot ${par(k)} = ${k * M}$.`], data: { kind, a, V, M, inner, t },
          });
        }
        return quiz(rng, {
          stem: `Türevlenebilir bir $f$ fonksiyonu için ${given} veriliyor. $g(x) = x^2 \\cdot f(x)$ olduğuna göre, $g'(${a})$ kaçtır?`, right: 2 * a * V + a * a * M,
          wrong: [[a * a * M, '$x^2$ teriminin türevi unutulmuş.'], [2 * a * M, 'Türevler çarpılmış; iki terim toplanmalı.'], [2 * a * V, "$f$’nin türevi unutulmuş."], [a * a * V, `Bu, $g(${a})$; türev değil.`]],
          first: `Limitten iki sayı oku: $f(${a})$ ve $f'(${a})$.`, solution: [`$f(${a}) = ${V}$, $f'(${a}) = ${M}$.`, "$g'(x) = 2x \\cdot f(x) + x^2 \\cdot f'(x)$.", `$g'(${a}) = ${2 * a} \\cdot ${par(V)} + ${a * a} \\cdot ${par(M)} = ${2 * a * V + a * a * M}$.`], data: { kind, a, V, M },
        });
      },
    },
    {
      id: 'koklu-kuvvet', title: 'Kökü ve kesri üsse çevir', exam: 'AYT',
      see: '$\\sqrt{x^3}$, $\\sqrt[3]{x^2}$, $x\\sqrt{x}$ ya da $\\dfrac{7}{x^2}$ gibi terimler.',
      move: 'Hepsini $x^n$ biçiminde yaz: kökün derecesi paydaya, paydadaki üs eksiyle. Sonra tek kural.',
      trap: '$\\dfrac{1}{x^2}$’nin türevine $\\dfrac{1}{2x}$ demek. Üs $-2$’dir: $-2x^{-3}$.',
      make: (rng) => {
        const LIST = [['x\\sqrt{x}', 3, 2], ['\\sqrt{x^3}', 3, 2], ['\\sqrt[3]{x^2}', 2, 3], ['\\sqrt[3]{x}', 1, 3], ['\\dfrac{1}{x^2}', -2, 1], ['\\dfrac{1}{x^3}', -3, 1], ['\\dfrac{1}{\\sqrt{x}}', -1, 2], ['x^2\\sqrt{x}', 5, 2], ['\\sqrt{x}', 1, 2], ['\\dfrac{1}{x}', -1, 1]];
        const us = (p, q) => (q === 1 ? `${p}` : `${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}`); const put = (k, [t]) => (t.startsWith('\\dfrac{1}') ? `${k < 0 ? '-' : ''}${t.replace('{1}', `{${Math.abs(k)}}`)}` : coef(k, t));
        if (rng() < 0.5) {
          const [A, B, k, l] = until(rng, () => { const [u, v] = shuffle(rng, LIST).slice(0, 2); return [u, v, pick(rng, [2, 3, 4, 6]) * (u[2] > 1 ? u[2] / gcd(u[2], 2) : 1), pick(rng, [-6, -4, -3, -2, 2, 3, 4, 6])]; }, ([u, v, x, y]) => u[1] * v[2] !== v[1] * u[2] && Number.isInteger((x * u[1]) / u[2]) && Number.isInteger((y * v[1]) / v[2]) && good((x * u[1]) / u[2] + (y * v[1]) / v[2], x + y, (x * u[1]) / u[2] - (y * v[1]) / v[2], (x * u[1]) / u[2], (y * v[1]) / v[2])); const [a, b] = [(k * A[1]) / A[2], (l * B[1]) / B[2]]; const src = `${put(k, A)} ${l < 0 ? '-' : '+'} ${put(Math.abs(l), B)}`;
          return quiz(rng, {
            stem: `$f(x) = ${src}$ olduğuna göre, $f'(1)$ kaçtır?`, right: a + b,
            wrong: [[k + l, 'Bu, $f(1)$; üsler öne inmemiş.'], [a - b, `İkinci terimin üssü ${B[1] < 0 ? 'eksi' : 'artı'}; işaret kaçmış.`], [a, 'İkinci terimin türevi unutulmuş.'], [b, 'İlk terimin türevi unutulmuş.']],
            first: '$x = 1$ için bütün kuvvetler 1’dir: geriye katsayı çarpı üs kalır.', solution: [`$${A[0]} = x^{${us(A[1], A[2])}}$, $${B[0]} = x^{${us(B[1], B[2])}}$.`, `$f'(1) = ${k} \\cdot ${A[1] < 0 ? `\\left(${us(A[1], A[2]).replace('\\frac', '\\dfrac')}\\right)` : us(A[1], A[2]).replace('\\frac', '\\dfrac')} ${l < 0 ? '-' : '+'} ${Math.abs(l)} \\cdot ${B[1] < 0 ? `\\left(${us(B[1], B[2]).replace('\\frac', '\\dfrac')}\\right)` : us(B[1], B[2]).replace('\\frac', '\\dfrac')} = ${a + b}$.`], data: { src, t: 1 },
          });
        }
        const [I, s, k] = until(rng, () => [pick(rng, LIST), pick(rng, [2, 2, 3]), pick(rng, [1, 2, 3, 6, 12])], ([u, r, x]) => { const v = rat(x * u[1] * (u[1] >= u[2] ? r ** (u[1] - u[2]) : 1), u[2] * (u[1] < u[2] ? r ** (u[2] - u[1]) : 1)); return v.d < 30 && Math.abs(v.n) < 60 && r ** u[2] < 28; }); const [p, q] = [I[1], I[2]]; const t = s ** q; const pw = (e) => (e >= 0 ? rat(s ** e) : rat(1, s ** -e)); const mul = (r, n, d = 1) => rat(r.n * n, r.d * d); const R = mul(pw(p - q), k * p, q); const src = put(k, I);
        return quiz(rng, {
          stem: `$f(x) = ${src}$ olduğuna göre, $f'(${t})$ kaçtır?`, right: val(R),
          wrong: [[val(mul(pw(p), k)), `Bu, $f(${t})$; türev alınmamış.`], [val(mul(pw(p), k * p, q)), 'Üs öne inmiş ama bir azaltılmamış.'], [val(mul(pw(p - q), k)), 'Üs bir azaltılmış ama öne inmemiş.'], [val(rat(-R.n, R.d)), p < 0 ? 'Üs eksi: öne eksiyle iner.' : null], [val(rat(R.n + R.d, R.d)), null], [val(rat(R.n * 2, R.d)), null], [val(rat(R.n, R.d * 2)), null]],
          first: `$${I[0]}$ ifadesini $x^n$ biçiminde yaz: $n$ kaç?`, solution: [`$f(x) = ${coef(k, `x^{${us(p, q)}}`)}$.`, `$f'(x) = ${coef(val(rat(k * p, q)), `x^{${us(p - q, q)}}`)}$.`, `$x = ${t}$: $${tex(R)}$.`], data: { src, t },
        });
      },
    },
    {
      id: 'harfli-us', title: 'Üsler harf ya da logaritma', exam: 'AYT',
      see: '$f(x) = mx^{m} + nx^{n}$ gibi, üsleri harf olan bir kural; $f(1)$ verilmiş, $f\'(1)$ soruluyor.',
      move: 'Kural aynı: üs öne iner. $x = 1$ yazınca kuvvetler 1 olur; geriye $m^2 + n^2$ gibi bir ifade kalır: $(m + n)^2 - 2mn$.',
      trap: '$m$ ile $n$’yi tek tek aramak. Toplam ile çarpım yeter.',
      make: (rng) => {
        const kind = pick(rng, ['mn', 'mn', 'ab', 'log']);
        if (kind === 'log') {
          const [b, k] = until(rng, () => [pick(rng, [2, 3, 5]), int(rng, 3, 12)], ([x, y]) => { let v = y; while (v % x === 0) v /= x; return v > 1; }); const M = b * k; const L = `\\log_{${b}} ${M}`;
          return quiz(rng, {
            stem: `$f(x) = x^{${L}}$ olduğuna göre, $f'(${b})$ aşağıdakilerden hangisine eşittir?`, right: `$${k}${L}$`,
            wrong: [[`$${M}${L}$`, 'Üs öne inmiş ama bir azaltılmamış.'], [`$${M}$`, `Bu, $f(${b})$; türev alınmamış.`], [`$${L}$`, `Kuvvetin değeri $${b}^{${L} - 1}$ unutulmuş.`], [`$${k}$`, 'Üs öne inmemiş.']],
            first: `Üs bir sayı: $n = ${L}$. $f'(x) = nx^{n - 1}$.`, solution: [`$f'(${b}) = ${L} \\cdot ${b}^{${L} - 1} = ${L} \\cdot \\dfrac{${b}^{${L}}}{${b}}$.`, `$${b}^{${L}} = ${M}$: sonuç $${L} \\cdot \\dfrac{${M}}{${b}} = ${k}${L}$.`], data: { kind, b, M },
          });
        }
        const [m, n] = until(rng, () => [int(rng, 1, 6), int(rng, 2, 9)], ([x, y]) => y > x && x + y < 13); const [S, P] = [m + n, m * n];
        if (kind === 'ab') {
          const T = m * m + n * n;
          return quiz(rng, {
            stem: `$a$ ve $b$ pozitif tam sayılar olmak üzere $f(x) = ax^a + bx^b$ fonksiyonu için $f(1) = ${S}$ ve $f'(1) = ${T}$ olduğuna göre, $a \\cdot b$ kaçtır?`, right: P,
            wrong: [[2 * P, '$2ab$ bulunmuş; 2’ye bölünmemiş.'], [T - S, 'İki bilgi doğrudan çıkarılmış.'], [S, 'Bu, $a + b$.'], [S * S - T + 1, null]],
            first: "$f(1)$ ve $f'(1)$ sayılarını $a$ ile $b$ cinsinden yaz.", solution: [`$f(1) = a + b = ${S}$; $f'(x) = a^2x^{a - 1} + b^2x^{b - 1}$, $f'(1) = a^2 + b^2 = ${T}$.`, `$(a + b)^2 = a^2 + b^2 + 2ab$: $${S * S} = ${T} + 2ab$, $ab = ${P}$.`], data: { kind, S, T },
          });
        }
        const c = int(rng, 1, 4); const R = S * S - 2 * P - c * S;
        return quiz(rng, {
          stem: `$m$ ve $n$ gerçel sayılar olmak üzere $f(x) = mx^{m - ${c}} + nx^{n - ${c}}$ fonksiyonu için $f(1) = ${S}$ ve $m \\cdot n = ${P}$ olduğuna göre, $f'(1)$ kaçtır?`, right: R,
          wrong: [[S * S - 2 * P, `Üs $m$ değil, $m - ${c}$: ${c === 1 ? '' : `$${c}$ kez `}$m + n$ çıkarılmalı.`], [S * S - c * S, '$m^2 + n^2$ yerine $(m + n)^2$ alınmış.'], [S * S - P - c * S, '$2mn$ yerine $mn$ çıkarılmış.'], [S - 2 * c, 'Öne inen üsler toplanmış; $m$ ile $n$ katsayıları unutulmuş.']],
          first: "$f'(1)$ değerini $m$ ve $n$ ile yaz; toplam ile çarpıma benzet.", solution: [`$f'(1) = m(m - ${c}) + n(n - ${c}) = m^2 + n^2 - ${c === 1 ? '' : c}(m + n)$.`, `$m^2 + n^2 = ${S}^2 - 2 \\cdot ${P} = ${S * S - 2 * P}$.`, `$${S * S - 2 * P} - ${c * S} = ${R}$.`], data: { kind, S, P, c },
        });
      },
    },
    {
      id: 'turevden-katsayi', title: 'Türev verilmiş, katsayı aranıyor', exam: 'AYT',
      see: '“$f(x) = ax^3 - 4x + b$, $f(1) = 2$, $f\'(-1) = 5$ ise $a + b$ kaçtır?”',
      move: 'Her bilgi bir denklem. Türevli olandan başla: sabit terim orada yok, denklem daha kısa.',
      trap: '$f\'(-1) = 5$ bilgisini $f(-1) = 5$ gibi kullanmak.',
      make: (rng) => {
        const kind = pick(rng, ['iki', 'polinom', 'carpim']);
        if (kind === 'polinom') {
          const [b, c, p, q, r] = until(rng, () => [int(rng, -6, 6), int(rng, -8, 9), int(rng, -2, 3), int(rng, -2, 3), int(rng, -3, 5)], ([x, y, u, v, w]) => { const f = (z) => z * z + x * z + y; return x && y && u !== w && v !== w && good(f(w), f(u), 2 * v + x, w * w + (2 * v + x) * w + y, w * w + x * w); }); const f = (x) => x * x + b * x + c;
          return quiz(rng, {
            stem: `Başkatsayısı 1 olan ikinci dereceden bir $f$ polinomu için $f(${p}) = ${f(p)}$ ve $f'(${q}) = ${2 * q + b}$ olduğuna göre, $f(${r})$ kaçtır?`, right: f(r),
            wrong: [[r * r + b * r, 'Sabit terim unutulmuş.'], [f(p), 'Bu, verilen değer.'], [2 * r + b, `Bu, $f'(${r})$; sorulan $f(${r})$.`], [r * r + (2 * q + b) * r + c, `$b$ yerine $f'(${q})$ alınmış; $2 \\cdot ${par(q)}$ çıkarılmamış.`]],
            first: "$f(x) = x^2 + bx + c$ yaz. $f'$ içinde yalnız $b$ var.", solution: [`$f'(x) = 2x + b$; $f'(${q}) = ${2 * q} + b = ${2 * q + b}$, $b = ${b}$.`, `$f(${p}) = ${p * p} ${signed(b * p)} + c = ${f(p)}$, $c = ${c}$.`, `$f(${r}) = ${r * r} ${signed(b * r)} ${signed(c)} = ${f(r)}$.`], data: { kind, p, q, r, F: f(p), D: 2 * q + b },
          });
        }
        if (kind === 'carpim') {
          const [p, q, k, t] = until(rng, () => [int(rng, -4, 4), int(rng, -5, 6), int(rng, -6, 6), pick(rng, [-2, -1, 1, 2, 3])], ([a, b, c, x]) => a && b && c && 2 * x + a && good(c, -c, c + x, c - x, c + 99)); const V = (2 * t + p) * (t + k) + (t * t + p * t + q);
          return quiz(rng, {
            stem: `$f(x) = (${poly([q, p, 1])})(x + k)$ ve $f'(${t}) = ${V}$ olduğuna göre, $k$ kaçtır?`, right: k,
            wrong: [[k + t, `Bu, $${t} + k$; $k$ değil.`], [-k, 'İşaret hatası.'], [val(rat(V, 2 * t + p)), 'İkinci terim $f$’nin öbür parçası: $uv\'$ unutulmuş.'], [k - t, null]],
            first: "Çarpımın türevi: $u'v + uv'$. Sonra $x$ yerine sayıyı yaz.", solution: [`$f'(x) = (${poly([p, 2])})(x + k) + (${poly([q, p, 1])})$.`, `$x = ${t}$: $${2 * t + p} \\cdot (${t} + k) ${signed(t * t + p * t + q)} = ${V}$.`, `$${t} + k = ${t + k}$, $k = ${k}$.`], data: { kind, u: poly([q, p, 1]), t, V },
          });
        }
        const [a, b, p, s, t] = until(rng, () => [pick(rng, [-3, -2, -1, 1, 2, 3, 4]), int(rng, -9, 9), int(rng, -6, 6), pick(rng, [-2, -1, 1, 2]), pick(rng, [-1, 1, 2])], ([x, y, z, u, v]) => y && z && u !== v && good(x * y, x + y, x, y, -x * y)); const [A, B] = [3 * a * t * t + p, a * s ** 3 + p * s - b];
        return quiz(rng, {
          stem: `$f(x) = ax^3 ${p < 0 ? '-' : '+'} ${coef(Math.abs(p), 'x')} - b$ fonksiyonu için $f(${s}) = ${B}$ ve $f'(${t}) = ${A}$ olduğuna göre, $a \\cdot b$ kaçtır?`, right: a * b,
          wrong: [[-a * b, '$b$’nin işareti ters.'], [a + b, 'Toplamı alınmış.'], [a, 'Bu yalnız $a$.'], [b, 'Bu yalnız $b$.']],
          first: "$f'$ içinde $b$ yok; oradan başla.", solution: [`$f'(x) = 3ax^2 ${signed(p)}$; $${coef(3 * t * t, 'a')} ${signed(p)} = ${A}$, $a = ${a}$.`, `$f(${s}) = ${a * s ** 3} ${signed(p * s)} - b = ${B}$, $b = ${b}$.`, `$a \\cdot b = ${a * b}$.`], data: { kind, p, s, t, A, B },
        });
      },
    },
    {
      id: 'bolum', title: 'Kesrin türevi', exam: 'AYT',
      see: '$f(x) = \\dfrac{3x - 2}{x + 4}$ ya da $\\dfrac{x^2 - 3x}{x + 1}$; türevi ya da bir noktadaki değeri soruluyor.',
      move: '$\\dfrac{u\'v - uv\'}{v^2}$. Sayı isteniyorsa açıp düzenleme: $u$, $u\'$, $v$, $v\'$ sayılarını bul, yerine yaz.',
      trap: 'Payın türevini paydanın türevine bölmek ya da eksiden sonraki sırayı çevirmek.',
      make: (rng) => {
        const kind = pick(rng, ['ifade', 'deger', 'deger', 'denklem']);
        const [p, q, r, s] = until(rng, () => [int(rng, -4, 5), int(rng, -7, 7), pick(rng, [1, 1, 2, 3]), int(rng, -5, 6)], ([a, b, c, d]) => a && b && d && a * d - b * c && Math.abs(a * d - b * c) !== Math.abs(a * d + b * c) && (kind !== 'denklem' || range(-3, 4).some((x) => Math.abs(c * x + d) === 1))); const K = p * s - q * r; const v = lin(r, s); const src = `\\dfrac{${lin(p, q)}}{${v}}`;
        if (kind === 'ifade') {
          const F = (n, d) => `$${n < 0 ? '-' : ''}\\dfrac{${Math.abs(n)}}{${d}}$`;
          return quiz(rng, {
            stem: `$f(x) = ${src}$ olduğuna göre, $f'(x)$ aşağıdakilerden hangisidir?`, right: F(K, `(${v})^2`),
            wrong: [[F(-K, `(${v})^2`), 'Sıra ters: önce payın türevi.'], [F(p * s + q * r, `(${v})^2`), 'Payın içinde iki çarpım toplanmış; aralarında eksi var.'], [F(K, v), 'Paydanın karesi alınmamış.'], [r === 1 ? `$${p}$` : `$${tex(rat(p, r))}$`, 'Payın türevi paydanın türevine bölünmüş.']],
            first: `Pay $u = ${lin(p, q)}$, payda $v = ${v}$.`, solution: [`$\\dfrac{${p} \\cdot (${v}) - (${lin(p, q)}) \\cdot ${r}}{(${v})^2}$.`, `Payın içinde $x$’li terimler gider, sayı kalır: $${p * s} ${signed(-q * r)} = ${K}$.`], data: { kind, src },
          });
        }
        if (kind === 'denklem') {
          const [k, g, t] = until(rng, () => [pick(rng, [2, 3, -2]), pick(rng, [-3, -2, 2, 3, 4]), int(rng, -3, 4)], ([, , x]) => Math.abs(r * x + s) === 1); const R = K - k * g;
          return quiz(rng, {
            stem: `Türevlenebilir $f$ ve $g$ fonksiyonları arasında $f(x) ${k < 0 ? '-' : '+'} ${coef(Math.abs(k), 'g(x)')} = ${src}$ bağıntısı vardır. $g'(${t}) = ${g}$ olduğuna göre, $f'(${t})$ kaçtır?`, right: R,
            wrong: [[K + k * g, `Bilinen terim karşıya işaret değiştirerek geçer.`], [K, `$g'(${t})$ hiç kullanılmamış.`], [K - g, `$g'$ önündeki ${say(k)} katsayısı unutulmuş.`], [-K - k * g, 'Bölümün türevinde sıra ters.']],
            first: 'Eşitliğin iki yanının da türevini al.', solution: [`$f'(x) ${k < 0 ? '-' : '+'} ${coef(Math.abs(k), "g'(x)")} = \\dfrac{${K}}{(${v})^2}$.`, `$x = ${t}$: payda $${par(r * t + s)}^2 = 1$; $f'(${t}) ${signed(k * g)} = ${K}$.`, `$f'(${t}) = ${R}$.`], data: { kind, src, k, g, t },
          });
        }
        const [a, b, c, t] = until(rng, () => [pick(rng, [1, 1, 2]), int(rng, -5, 5), int(rng, -6, 7), int(rng, -2, 4)], ([x, y, z, w]) => { const [m, n] = [r * w + s, x * w * w + y * w + z]; return y && z && m && Math.abs(m) < 5 && n && (2 * x * w + y) * m - n * r && good(rat((2 * x * w + y) * m - n * r, m * m), rat((2 * x * w + y) * m + n * r, m * m), rat(2 * x * w + y, r), rat(n, m), rat(n * r - (2 * x * w + y) * m, m * m), rat((2 * x * w + y) * m - n * r, m)) === (Math.abs(m) !== 1) || (Math.abs(m) === 1 && good(rat((2 * x * w + y) * m - n * r), rat((2 * x * w + y) * m + n * r), rat(2 * x * w + y, r), rat(n, m), rat(n * r - (2 * x * w + y) * m))); }); const [V, U, D] = [r * t + s, a * t * t + b * t + c, 2 * a * t + b]; const N = D * V - U * r; const S = `\\dfrac{${poly([c, b, a])}}{${v}}`;
        return quiz(rng, {
          stem: `$f(x) = ${S}$ olduğuna göre, $f'(${t})$ kaçtır?`, right: val(rat(N, V * V)),
          wrong: [[val(rat(D, r)), 'Payın türevi paydanın türevine bölünmüş.'], [val(rat(D * V + U * r, V * V)), 'Payın içinde iki çarpım toplanmış; aralarında eksi var.'], [val(rat(-N, V * V)), 'Sıra ters: önce payın türevi.'], [val(rat(U, V)), `Bu, $f(${t})$; türev alınmamış.`], [val(rat(N, V)), 'Paydanın karesi alınmamış.']],
          first: `$x = ${t}$ için dört sayı: $u$, $u'$, $v$, $v'$.`, solution: [`$u = ${U}$, $u' = ${D}$, $v = ${V}$, $v' = ${r}$.`, `$\\dfrac{${D} \\cdot ${par(V)} - ${par(U)} \\cdot ${r}}{${par(V)}^2} = ${tex(rat(N, V * V))}$.`], data: { kind, src: S, t },
        });
      },
    },
    {
      id: 'sifir-carpan', title: 'Çarpanlardan biri 0', exam: 'AYT',
      see: '$f(x) = (x - 3)(x - 2)(x - 1)(x + 1)$ gibi uzun bir çarpım; $f\'(2)$ soruluyor ve 2, çarpanlardan birini **0** yapıyor.',
      move: 'O çarpanı kapat, kalanlarda 2 yaz, çarp. Bitti.',
      trap: 'Hepsini açmaya kalkmak ya da “bir çarpan 0, türev de 0” demek.',
      make: (rng) => {
        const kind = pick(rng, ['uclu', 'uclu', 'kuvvet', 'uzun', 'bolum']); const root = (a) => (a ? `(x ${signed(-a)})` : 'x');
        if (kind === 'uzun') {
          const n = int(rng, 5, 12); const minus = rng() < 0.5; const s = minus && n % 2 ? -1 : 1; const F = (k, m) => `$${k < 0 ? '-' : ''}${m}!$`; const list = `x(x ${minus ? '-' : '+'} 1)(x ${minus ? '-' : '+'} 2) \\cdots (x ${minus ? '-' : '+'} ${n})`;
          return quiz(rng, {
            stem: `$f(x) = ${list}$ olduğuna göre, $f'(0)$ kaçtır?`, right: F(s, n),
            wrong: [[F(-s, n), `Eksi çarpan sayısı ${minus ? `${n}: ${n % 2 ? 'tek, sonuç eksi' : 'çift, sonuç artı'}` : '0; sonuç artı'}.`], ['0', '$f(0) = 0$, ama türev 0 değil: 0 olan çarpan türevde kalkar.'], [F(s, n + 1), `Kalan çarpanlar ${n} tane; ${n + 1} değil.`], [F(s, n - 1), `Son çarpan da sayılır: kalan ${n} çarpan var.`]],
            first: '$x$ çarpanını kapat; kalanlarda 0 yaz.', solution: [`$f'(0) = ${minus ? `(-1)(-2) \\cdots (-${n})` : `1 \\cdot 2 \\cdots ${n}`}$.`, `Sonuç $${s < 0 ? '-' : ''}${n}!$.`], data: { kind, n, minus },
          });
        }
        if (kind === 'kuvvet') {
          const [t, p, q, n] = until(rng, () => [pick(rng, [-2, -1, 1, 2, 3]), int(rng, -4, 4), int(rng, -6, 6), pick(rng, [2, 3])], ([a, b, c, e]) => { const w = a * a + b * a + c; return b && c && Math.abs(w) > 1 && Math.abs(w) < 6 && good(w ** e, 0, e * w ** (e - 1) * (2 * a + b), w ** e + 1, e * w ** (e - 1)); }); const w = t * t + p * t + q; const Q = poly([q, p, 1]);
          return quiz(rng, {
            stem: `$f(x) = ${root(t)}(${Q})^${n}$ olduğuna göre, $f'(${t})$ kaçtır?`, right: w ** n,
            wrong: [[0, `$f(${t}) = 0$, ama türev 0 değil: 0 olan çarpanın türevi 1.`], [n * w ** (n - 1) * (2 * t + p), `Bu, öteki çarpanın türevi; önünde $${t} ${signed(-t)} = 0$ duruyor.`], [w, `${n === 2 ? 'Karesi' : 'Küpü'} alınmamış.`], [n * w ** (n - 1), 'Öteki çarpanın türevine gerek yok.']],
            first: `$x = ${t}$ hangi çarpanı 0 yapıyor?`, solution: [`$f'(x) = 1 \\cdot (${Q})^${n} + ${root(t)} \\cdot (\\dots)$.`, `$x = ${t}$: ikinci terim 0. $${t * t} ${signed(p * t)} ${signed(q)} = ${w}$, sonuç $${par(w)}^${n} = ${w ** n}$.`], data: { kind, src: `${root(t)}(${Q})^${n}`, t },
          });
        }
        if (kind === 'bolum') {
          const [t, a, c, d] = until(rng, () => [pick(rng, [-2, -1, 1, 2, 3]), int(rng, -6, 6), pick(rng, [1, 1, 2]), int(rng, -5, 6)], ([x, y, z, w]) => { const [u, v] = [x + y, z * x + w]; return y && w && y !== -x && u && v && Math.abs(v) > 1 && good(rat(u, v), 0, rat(u, v * v), rat(v, u), rat(-u, v), u); }); const [u, v] = [t + a, c * t + d]; const src = `\\dfrac{${root(t)}(x ${signed(a)})}{${lin(c, d)}}`;
          return quiz(rng, {
            stem: `$f(x) = ${src}$ olduğuna göre, $f'(${t})$ kaçtır?`, right: val(rat(u, v)),
            wrong: [[0, `$f(${t}) = 0$, ama türev 0 değil.`], [val(rat(u, v * v)), 'Pay 0 olduğundan bölüm kuralında $v^2$’nin biri sadeleşir.'], [u, `Payda da sayılır: $x = ${t}$ için ${say(v)}.`], [val(rat(-u, v)), 'İşaret hatası.'], [val(rat(v, u)), 'Ters bölünmüş.']],
            first: `$${root(t)}$ çarpanını kapat, kalan kesirde ${say(t)} yaz.`, solution: [`$f(x) = ${root(t)} \\cdot \\dfrac{x ${signed(a)}}{${lin(c, d)}}$.`, `$f'(${t}) = \\dfrac{${t} ${signed(a)}}{${c * t} ${signed(d)}} = ${tex(rat(u, v))}$.`], data: { kind, src, t },
          });
        }
        const [L, t] = until(rng, () => { const l = shuffle(rng, range(-3, 4)).slice(0, pick(rng, [4, 4, 5])).sort((a, b) => b - a); return [l, pick(rng, l)]; }, ([l, x]) => { const v = l.filter((r) => r !== x).reduce((a, r) => a * (x - r), 1); return Math.abs(v) > 2 && Math.abs(v) < 130; }); const rest = L.filter((r) => r !== t); const R = rest.reduce((a, r) => a * (t - r), 1); const src = L.map(root).join('');
        return quiz(rng, {
          stem: `$f(x) = ${src}$ olduğuna göre, $f'(${t})$ kaçtır?`, right: R,
          wrong: [[0, `$f(${t}) = 0$, ama türev 0 değil: 0 olan çarpan türevde kalkar.`], [-R, 'Eksi çarpanların sayısı tek mi, çift mi? İşaret kaçmış.'], [rest.reduce((a, r) => a + (t - r), 0), 'Kalan çarpanlar toplanmış; çarpılmalı.'], [L.reduce((a, r) => a * (r || 1), 1), null]],
          first: `$x = ${t}$ hangi çarpanı 0 yapıyor? Onu kapat.`, solution: [`$${root(t)}$ çarpanı kalkar.`, `Kalanlarda $x = ${t}$: $${rest.map((r) => par(t - r)).join(' \\cdot ')} = ${R}$.`], data: { kind, src, t },
        });
      },
    },
    {
      id: 'once-sadelestir', title: 'Türevden önce sadeleştir', exam: 'AYT',
      see: 'Korkutucu bir kesir ya da çarpım; ama bölünebiliyor, çarpanlarına ayrılıyor ya da özdeşlikle kısalıyor.',
      move: 'Türev almadan önce kuralı **kısalt**. Kısa kuralın türevi tek satırdır.',
      trap: 'Bölüm kuralına hemen dalmak. Doğru sonuç çıkar ama on kat uzun sürer.',
      make: (rng) => {
        const kind = pick(rng, ['bol', 'bol', 'geo', 'kok', 'tele']);
        if (kind === 'geo') {
          const n = int(rng, 8, 60); const N = n + 1;
          return quiz(rng, {
            stem: `$f(x) = \\dfrac{1 + x + x^2 + \\dots + x^{${2 * n + 1}}}{1 + x + x^2 + \\dots + x^{${n}}}$ olduğuna göre, $f'(1)$ kaçtır?`, right: N,
            wrong: [[2, 'Bu, $f(1)$; türev alınmamış.'], [n, `Paydada ${n + 1} terim var; sadeleşince $1 + x^{${N}}$ kalır.`], [2 * n + 1, 'Payın son üssü alınmış.'], [N + 1, null]],
            first: `Payın ${2 * n + 2}, paydanın ${n + 1} terimi var. Payı iki eşit gruba ayır.`, solution: [`Pay $(1 + x + \\dots + x^{${n}}) + x^{${N}}(1 + x + \\dots + x^{${n}})$.`, `Sadeleşince $f(x) = 1 + x^{${N}}$.`, `$f'(x) = ${N}x^{${n}}$, $f'(1) = ${N}$.`], data: { kind, n },
          });
        }
        if (kind === 'kok') {
          const [a, s] = until(rng, () => [int(rng, 2, 7), int(rng, 1, 6)], ([x, y]) => x !== y);
          return quiz(rng, {
            stem: `$f(x) = \\dfrac{x - ${a * a}}{\\sqrt{x} - ${a}}$ olduğuna göre, $f'(${s * s})$ kaçtır?`, right: rat(1, 2 * s),
            wrong: [[2 * s, 'Payın türevi paydanın türevine bölünmüş.'], [s + a, `Bu, $f(${s * s})$; türev alınmamış.`], [rat(1, s), s === 1 ? null : "$(\\sqrt{x})' = \\dfrac{1}{2\\sqrt{x}}$: 2 unutulmuş."], [rat(1, 2 * s * s), 'Kökün içi değil, kendisi paydada durur.'], [rat(1, 2 * (s + a)), null], [rat(1, 2 * a), null], [rat(1, 4 * s), null]],
            first: `$x - ${a * a} = (\\sqrt{x} - ${a})(\\sqrt{x} + ${a})$.`, solution: [`Sadeleşince $f(x) = \\sqrt{x} + ${a}$.`, `$f'(x) = \\dfrac{1}{2\\sqrt{x}}$, $f'(${s * s}) = \\dfrac{1}{${2 * s}}$.`], data: { kind, a, t: s * s },
          });
        }
        if (kind === 'tele') {
          const [a, N] = [int(rng, 0, 4), int(rng, 5, 11)]; const den = a ? poly([a * (a + 1), -(2 * a + 1), 1]) : 'x^2 - x'; const [from, to] = [a + 2, a + N];
          return quiz(rng, {
            stem: `$f(x) = \\dfrac{1}{${den}}$ olduğuna göre, $f'(${from}) + f'(${from + 1}) + \\dots + f'(${to})$ toplamı kaçtır?`, right: rat(1 - N * N, N * N),
            wrong: [[rat(N * N - 1, N * N), 'İşaret ters: kalan ilk terim eksili.'], [rat(1 - N, N), 'Paydaların karesi alınmamış.'], [-1, 'Son terim unutulmuş.'], [rat(1, N * N), 'İlk terim unutulmuş.'], [rat(-N * N - 1, N * N), null]],
            first: `Paydayı çarpanla: $${a ? `(x - ${a})(x - ${a + 1})` : 'x(x - 1)'}$. Kesri iki kesrin farkı yap.`, solution: [`$f(x) = \\dfrac{1}{x - ${a + 1}} - \\dfrac{1}{${a ? `x - ${a}` : 'x'}}$.`, `$f'(x) = -\\dfrac{1}{(x - ${a + 1})^2} + \\dfrac{1}{${a ? `(x - ${a})^2` : 'x^2'}}$; toplarken aradaki terimler gider.`, `Kalan $-\\dfrac{1}{1^2} + \\dfrac{1}{${N}^2} = -\\dfrac{${N * N - 1}}{${N * N}}$.`], data: { kind, den, from, to },
          });
        }
        const [a, b, m, t] = until(rng, () => [pick(rng, [1, 1, 2, 3]), int(rng, -6, 7), int(rng, -4, 5), int(rng, 1, 3)], ([x, y, z, w]) => y && z && good(2 * x * w + y - z, 2 * x * w + y + z, 3 * x * w * w + 2 * y * w, x * w * w + y * w + z * w, 2 * x * w + y)); const c = m * t * t; const src = `\\dfrac{${poly([c, 0, b, a])}}{x}`; const R = 2 * a * t + b - m;
        return quiz(rng, {
          stem: `$f(x) = ${src}$ olduğuna göre, $f'(${t})$ kaçtır?`, right: R,
          wrong: [[2 * a * t + b + m, '$\\dfrac{1}{x}$ türevlenince $-\\dfrac{1}{x^2}$ olur; işaret kaçmış.'], [3 * a * t * t + 2 * b * t, 'Yalnız payın türevi alınmış.'], [2 * a * t + b, 'Kesirli terim sabit sanılmış; onun da türevi var.'], [a * t * t + b * t + m * t, `Bu, $f(${t})$; türev alınmamış.`]],
          first: 'Payda tek terim: payı parça parça böl.', solution: [`$f(x) = ${poly([0, b, a])} ${c < 0 ? '-' : '+'} \\dfrac{${Math.abs(c)}}{x}$.`, `$f'(x) = ${poly([b, 2 * a])} ${c < 0 ? '+' : '-'} \\dfrac{${Math.abs(c)}}{x^2}$.`, `$f'(${t}) = ${2 * a * t + b} ${signed(-m)} = ${R}$.`], data: { kind, src, t },
        });
      },
    },
    {
      id: 'f-cinsinden', title: 'Türevi f(x) ile yaz', exam: 'AYT',
      see: '“$f\'(x)$’in $f(x)$ **cinsinden** eşiti hangisidir?” Şıklarda $x$ yerine $f(x)$ var.',
      move: 'Türevi normal al. Sonra türevdeki parçayı $f(x)$ ile ifade et: $\\dfrac{1}{x - 5}$ ne kadar $f(x)$ eder?',
      trap: 'Şıkları tek tek açmak. Bir $x$ değeri seçip $f(x)$ ile $f\'(x)$’i hesaplarsan şıklar kendiliğinden elenir.',
      make: (rng) => {
        const kind = pick(rng, ['kesir', 'kesir', 'kok', 'ters']);
        if (kind === 'ters') {
          const [k, m] = [until(rng, () => int(rng, -6, 6), Boolean), pick(rng, [1, 2, 3])]; const src = `\\dfrac{1}{${lin(m, k)}}`; const c = (n) => (n === 1 ? '' : n === -1 ? '-' : `${n}`);
          return quiz(rng, {
            stem: `$f(x) = ${src}$ olduğuna göre, $f'(x)$ fonksiyonunun $f(x)$ cinsinden eşiti aşağıdakilerden hangisidir?`, right: `$${c(-m)}(f(x))^2$`,
            wrong: [[`$${c(m)}(f(x))^2$`, 'Paydanın türevi öne eksiyle iner.'], [`$${c(-m)}f(x)$`, 'Payda karesi alınınca $f(x)$’in de karesi gelir.'], [`$${c(m)}f(x)$`, null], [m === 1 ? '$-\\dfrac{1}{(f(x))^2}$' : '$-(f(x))^2$', m === 1 ? 'Ters çevrilmiş.' : `İçtekinin türevi ${m} unutulmuş.`]],
            first: "Önce $f'(x)$’i $x$ ile yaz.", solution: [`$f'(x) = -\\dfrac{${m}}{(${lin(m, k)})^2}$.`, `$\\dfrac{1}{${lin(m, k)}} = f(x)$: sonuç $${c(-m)}(f(x))^2$.`], data: { src },
          });
        }
        if (kind === 'kok') {
          const [a, b, c] = until(rng, () => [pick(rng, [1, 1, 2, 3]), int(rng, -5, 5), int(rng, 1, 12)], ([x, y, z]) => y && y * y < x * z); const src = `\\sqrt{${poly([c, 2 * b, a])}}`;
          return quiz(rng, {
            stem: `$f(x) = ${src}$ olduğuna göre, $f'(x)$ aşağıdakilerden hangisine eşittir?`, right: `$\\dfrac{${lin(a, b)}}{f(x)}$`,
            wrong: [[`$\\dfrac{${lin(2 * a, 2 * b)}}{f(x)}$`, 'Paydadaki 2 unutulmuş.'], [`$\\dfrac{1}{2f(x)}$`, 'İçtekinin türevi unutulmuş.'], [`$\\dfrac{${lin(a, b)}}{(f(x))^2}$`, 'Paydada kökün kendisi durur, karesi değil.'], [`$(${lin(2 * a, 2 * b)}) \\cdot f(x)$`, 'Kök paydaya inmemiş.']],
            first: `$(\\sqrt{u})' = \\dfrac{u'}{2\\sqrt{u}}$; $\\sqrt{u}$ burada $f(x)$.`, solution: [`$f'(x) = \\dfrac{${lin(2 * a, 2 * b)}}{2\\sqrt{${poly([c, 2 * b, a])}}}$.`, `2 sadeleşir, kök $f(x)$: $\\dfrac{${lin(a, b)}}{f(x)}$.`], data: { src },
          });
        }
        const [k, m] = until(rng, () => [pick(rng, [-5, -4, -3, -2, 2, 3, 4, 5]), pick(rng, [1, 1, 2, 3])], ([x]) => x); const src = `\\dfrac{${coef(m, 'x')}}{x ${signed(-k)}}`; const K = m * k; const F = (n, body, plus = false) => { const s = (n < 0) !== plus ? '' : '-'; return `$${s}\\dfrac{${body}}{${Math.abs(n)}}$`; };
        // f − m = mk/(x − k), f' = −mk/(x − k)² = −(f − m)²/(mk)
        return quiz(rng, {
          stem: `$f(x) = ${src}$ olduğuna göre, $f'(x)$ fonksiyonunun $f(x)$ cinsinden eşiti aşağıdakilerden hangisidir?`, right: F(K, `(f(x) - ${m})^2`),
          wrong: [[F(K, `(f(x) - ${m})^2`, true), 'İşaret ters.'], [F(K, `f(x) - ${m}`), `$(x ${signed(-k)})^2$ paydada: $f(x) - ${m}$ ifadesinin karesi gelir.`], [F(K, `(f(x) + ${m})^2`), `$f(x)$’ten ${m} **çıkarınca** pay sabit kalır.`], [F(K, '(f(x))^2'), `Önce $f(x) - ${m}$ yazılmalı.`]],
          first: `$f(x) - ${m}$ farkını hesapla: pay sabit çıkar.`, solution: [`$f(x) - ${m} = \\dfrac{${K}}{x ${signed(-k)}}$, $f'(x) = ${K > 0 ? '-' : ''}\\dfrac{${Math.abs(K)}}{(x ${signed(-k)})^2}$.`, `$(f(x) - ${m})^2 = \\dfrac{${K * K}}{(x ${signed(-k)})^2}$; $f'(x)$ bunun $${tex(rat(-1, K))}$ katı.`], data: { src },
        });
      },
    },
    {
      id: 'zincir-tablo', title: 'y → u → t → x zinciri', exam: 'AYT',
      see: '$y = u^2 + 3$, $u = 4t - 1$, $t = x^2$ gibi **alt alta** üç dört kural; $\\dfrac{dy}{dx}$ soruluyor.',
      move: 'Aşağıdan yukarı sayıları bul: $x \\to t \\to u$. Sonra her satırın türevini **kendi harfinde** hesaplayıp çarp.',
      trap: 'Her türevde $x$’in değerini kullanmak. $y$’nin türevi $u$’nun değerini ister.',
      make: (rng) => {
        const nz = (lo, hi) => until(rng, () => int(rng, lo, hi), Boolean); const sq = rng() < 0.4;
        const [a, b, c, d, e, f, x0] = until(rng, () => [pick(rng, [1, 1, 2]), nz(-5, 5), pick(rng, [-2, 2, 3]), nz(-6, 6), pick(rng, [-2, -1, 2, 3]), nz(-5, 6), int(rng, -2, 3)], ([p, q, r, s, m, n, x]) => { const w = m * x + n; const z = sq ? w * w + s : r * w + s; const dz = sq ? 2 * w : r; const dy = 2 * p * z + q; return w && Math.abs(z) < 8 && z !== x && dy && Math.abs(dy * dz * m) < 130 && good(dy * dz * m, (2 * p * x + q) * dz * m, dy, dy * dz, dy + dz + m); });
        const T = e * x0 + f; const [u, du] = sq ? [T * T + d, 2 * T] : [c * T + d, c]; const dy = 2 * a * u + b; const R = dy * du * e; const [srcY, su, st] = [poly([0, b, a], 'u'), sq ? `t^2 ${signed(d)}` : lin(c, d, 't'), lin(e, f)];
        return quiz(rng, {
          stem: `$y = ${srcY}$, $u = ${su}$ ve $t = ${st}$ olduğuna göre, $x = ${x0}$ için $\\dfrac{dy}{dx}$ kaçtır?`, right: R,
          wrong: [[(2 * a * x0 + b) * du * e, `$y$’nin türevinde $u$ yerine $x = ${x0}$ yazılmış; $u = ${u}$.`], [dy, 'Zincirin yalnız ilk halkası; öteki iki türevle çarpılmalı.'], [dy * du, '$t$’nin $x$’e göre türevi unutulmuş.'], [dy + du + e, 'Türevler toplanmış; çarpılmalı.'], [a * u * u + b * u, 'Bu, $y$’nin değeri.']],
          first: `$x = ${x0}$ için önce $t$, sonra $u$ kaç?`, solution: [`$t = ${T}$, $u = ${u}$.`, `$\\dfrac{dy}{du} = ${poly([b, 2 * a], 'u')} = ${dy}$, $\\dfrac{du}{dt} = ${sq ? `2t = ${du}` : du}$, $\\dfrac{dt}{dx} = ${e}$.`, `$${dy} \\cdot ${par(du)} \\cdot ${par(e)} = ${R}$.`], data: { y: srcY, u: su, t: st, x0 },
        });
      },
    },
    {
      id: 'bileske-turev', title: 'Bileşkenin türevi', exam: 'AYT',
      see: '$(f \\circ g)\'(3)$ ya da “$(g \\circ f)\'(x) = 0$ eşitliğini sağlayan $x$ değerleri”.',
      move: '$(f \\circ g)\'(a) = f\'(g(a)) \\cdot g\'(a)$. Sıfır soruluyorsa **iki çarpanı** da ayrı ayrı 0 yap.',
      trap: 'Yalnız $f\'(x) = 0$ demek. $g\'(f(x)) = 0$ olduğu yerler de köktür.',
      make: (rng) => {
        const kind = pick(rng, ['deger', 'kendisi', 'sifir', 'sifir']);
        if (kind === 'sifir') {
          const [b, r, s, k] = until(rng, () => [2 * int(rng, -3, 3), int(rng, -5, 4), int(rng, -4, 6), int(rng, -4, 6)], ([x, y, z, w]) => x && z > y && y + z === -x && y * z && w); const c = r * s + k; const v = -b / 2; const ask = rng() < 0.5; const R = ask ? r + s + v : r * s * v; const src = poly([c, b, 1]);
          return quiz(rng, {
            stem: `$f(x) = ${src}$ fonksiyonu ile gerçel sayılarda türevlenebilir bir $g$ fonksiyonu veriliyor. $g'(x) = 0$ eşitliği yalnız $x = ${k}$ için sağlandığına göre, $(g \\circ f)'(x) = 0$ eşitliğini sağlayan $x$ değerlerinin ${ask ? 'toplamı' : 'çarpımı'} kaçtır?`, right: R,
            wrong: [[ask ? r + s : r * s, `$f'(x) = 0$ kökü ${say(v)} unutulmuş.`], [v, `Yalnız $f'(x) = 0$ kullanılmış; $f(x) = ${k}$ kökleri de var.`], [ask ? v + k : v * k, `$g'$ kökü ${say(k)}, $x$ değil $f(x)$’tir.`], [-R, 'İşaret hatası.']],
            first: "$(g \\circ f)'(x) = g'(f(x)) \\cdot f'(x)$: hangi çarpan ne zaman 0?", solution: [`$f'(x) = ${poly([b, 2])} = 0$: $x = ${v}$.`, `$g'(f(x)) = 0$: $f(x) = ${k}$, $${poly([c - k, b, 1])} = 0$; $x = ${r}$ ya da $x = ${s}$.`, `${ask ? 'Toplam' : 'Çarpım'} ${say(R)}.`], data: { kind, src, k, ask: ask ? 'toplam' : 'carpim' },
          });
        }
        if (kind === 'kendisi') {
          const [p, q, r, t] = until(rng, () => [pick(rng, [1, 1, 2]), int(rng, -4, 4), int(rng, -5, 5), int(rng, -2, 3)], ([a, b, c, x]) => { const w = a * x * x + b * x + c; const [m, n] = [2 * a * w + b, 2 * a * x + b]; return b && c && w !== x && Math.abs(w) < 7 && n && m && good(m * n, n * n, m, n, w * n); }); const w = p * t * t + q * t + r; const [m, n] = [2 * p * w + q, 2 * p * t + q]; const src = poly([r, q, p]);
          return quiz(rng, {
            stem: `$f(x) = ${src}$ olduğuna göre, $(f \\circ f)'(${t})$ kaçtır?`, right: m * n,
            wrong: [[n * n, `İki kez $f'(${t})$ alınmış; dıştaki $f(${t}) = ${w}$ sayısını görür.`], [m, 'İçtekinin türeviyle çarpılmamış.'], [n, `Bu yalnız $f'(${t})$.`], [w * n, null]],
            first: `$f(${t})$ kaç? Dıştaki $f$ o sayıyı görür.`, solution: [`$f(${t}) = ${w}$; $f'(x) = ${poly([q, 2 * p])}$.`, `$(f \\circ f)'(${t}) = f'(${w}) \\cdot f'(${t}) = ${m} \\cdot ${par(n)} = ${m * n}$.`], data: { kind, f: src, g: src, t },
          });
        }
        const [p, q, r, s, t] = until(rng, () => [pick(rng, [1, 1, 2, 3]), int(rng, -5, 6), int(rng, -3, 3), int(rng, -5, 5), int(rng, -2, 3)], ([a, b, c, d, x]) => { const w = x * x + c * x + d; const [m, n] = [2 * a * w + b, 2 * x + c]; return b && c && d && w !== x && Math.abs(w) < 7 && m && n && good(m * n, (2 * a * x + b) * n, m, m + n, w * n); }); const w = t * t + r * t + s; const [m, n] = [2 * p * w + q, 2 * t + r]; const [F, G] = [poly([0, q, p]), poly([s, r, 1])];
        return quiz(rng, {
          stem: `$f(x) = ${F}$ ve $g(x) = ${G}$ olduğuna göre, $(f \\circ g)'(${t})$ kaçtır?`, right: m * n,
          wrong: [[(2 * p * t + q) * n, `$f'(${t})$ kullanılmış; dıştaki $g(${t}) = ${w}$ sayısını görür.`], [m, 'İçtekinin türeviyle çarpılmamış.'], [m + n, 'Büyütmeler toplanmaz, çarpılır.'], [w * n, null]],
          first: `Bileşkeyi açma. $g(${t})$ kaç?`, solution: [`$g(${t}) = ${w}$, $g'(${t}) = ${n}$.`, `$f'(x) = ${poly([q, 2 * p])}$, $f'(${w}) = ${m}$.`, `$${m} \\cdot ${par(n)} = ${m * n}$.`], data: { kind, f: F, g: G, t },
        });
      },
    },
    {
      id: 'ic-ifade', title: 'f(5x − 1) verilmiş, f′(9) soruluyor', exam: 'AYT',
      see: '$f(5x - 1) = x^3 + 2x$ gibi içi dolu bir kural; soru $f\'(9)$ istiyor.',
      move: 'Önce $x$’i bul: $5x - 1 = 9$, $x = 2$. İki yanın türevini al, $x = 2$ yaz, içtekinin türevine böl.',
      trap: 'Kurala 9 yazmak. 9, içtekinin değeridir; $x$ değil.',
      make: (rng) => {
        const cubic = () => [int(rng, -9, 9), int(rng, -6, 6), int(rng, -4, 4), pick(rng, [0, 1, 1, 2])];
        if (rng() < 0.4) {
          const [h, t, c] = until(rng, () => [pick(rng, [1, 2, 3, -1, -2, -3]), int(rng, -4, 4), cubic()], ([a, x, k]) => { const [i, o] = [2 * x + 2 * a, polyAt(slopeOf(k), x)]; const y = -2 * a - x; const [i2, o2] = [2 * y + 2 * a, polyAt(slopeOf(k), y)]; return k[1] && k[2] && i && o && y !== x && good(rat(o, i), rat(o2, i2), o, rat(o, x * x + 2 * a * x || 1), rat(i, o)); }); const inner = poly([0, 2 * h, 1]); const k = t * t + 2 * h * t; const less = t < -h; const other = -2 * h - t; const [i, o] = [2 * t + 2 * h, polyAt(slopeOf(c), t)];
          return quiz(rng, {
            stem: `$x ${less ? '<' : '>'} ${-h}$ olmak üzere $f(${inner}) = ${poly(c)}$ olduğuna göre, $f'(${k})$ kaçtır?`, right: val(rat(o, i)),
            wrong: [[val(rat(polyAt(slopeOf(c), other), 2 * other + 2 * h)), `$x = ${other}$ alınmış; $x ${less ? '<' : '>'} ${-h}$ koşulu onu eler.`], [o, 'İçtekinin türevine bölünmemiş.'], [val(rat(i, o)), 'Ters bölünmüş.'], [val(rat(-o, i)), 'İşaret hatası.'], [polyAt(c, t), `Bu, $f(${k})$; türev alınmamış.`], [val(rat(o + i, i)), null], [val(rat(o - i, i)), null]],
            first: `$${inner} = ${k}$ denkleminin iki kökü var. Hangisi koşula uyuyor?`, solution: [`$${inner} = ${k}$: $x = ${t}$ ya da $x = ${other}$. Koşula uyan ${say(t)}.`, `Türev: $f'(${inner}) \\cdot (${poly([2 * h, 2])}) = ${poly(slopeOf(c))}$.`, `$x = ${t}$: $f'(${k}) \\cdot ${par(i)} = ${o}$, $f'(${k}) = ${tex(rat(o, i))}$.`], data: { inner, src: poly(c), k, less, h },
          });
        }
        const [p, q, t, c] = until(rng, () => [pick(rng, [2, 3, 4, 5, -2]), int(rng, -7, 7), int(rng, -3, 3), cubic()], ([a, b, x, k]) => { const o = polyAt(slopeOf(k), x); return b && k[1] && k[2] && o && a * x + b !== x && o % a === 0 && good(o / a, o, polyAt(k, x), o * a); }); const k = p * t + q; const o = polyAt(slopeOf(c), t); const z = polyAt(slopeOf(c), k) / p;
        return quiz(rng, {
          stem: `$f(${lin(p, q)}) = ${poly(c)}$ olduğuna göre, $f'(${k})$ kaçtır?`, right: o / p,
          wrong: [[o, `İçtekinin türevi ${say(p)} ile bölünmemiş.`], [o * p, `${say(p)} ile çarpılmış; sol yandaki ${say(p)} karşıya **bölen** olarak geçer.`], [polyAt(c, t), `Bu, $f(${k})$; türev alınmamış.`], [Number.isInteger(z) && Math.abs(z) < 999 ? z : null, `$x$ yerine ${say(k)} yazılmış; ${say(k)}, içtekinin değeri.`]],
          first: `$${lin(p, q)} = ${k}$ için $x$ kaç?`, solution: [`$x = ${t}$.`, `Türev: $f'(${lin(p, q)}) \\cdot ${par(p)} = ${poly(slopeOf(c))}$.`, `$x = ${t}$: $f'(${k}) \\cdot ${par(p)} = ${o}$, $f'(${k}) = ${o / p}$.`], data: { inner: lin(p, q), src: poly(c), k },
        });
      },
    },
    {
      id: 'iki-yan-turev', title: 'Eşitliğin iki yanını türetle', exam: 'AYT',
      see: '$f$ ile $g$ aynı eşitlikte, içleri farklı: $f(x^2) = g(3x) + kx$. Kuralları yok, birkaç değerleri var.',
      move: 'İki yanın da türevini al. Sonra verilen değerlerin içini tutturan $x$’i yaz.',
      trap: '$f(x^2)$’nin türevine $f\'(x^2)$ demek. İçtekinin türevi $2x$ de gelir.',
      make: (rng) => {
        const kind = pick(rng, ['kuvvet', 'kuvvet', 'carpim', 'fonksiyonel']);
        if (kind === 'fonksiyonel') {
          const [a, c, t] = until(rng, () => [pick(rng, [1, 1, 2, 3]), int(rng, -7, 7), int(rng, -4, 5)], ([u, v, w]) => v && w && good(2 * u * w + v, 2 * u * w, v, u * w * w + v * w, 2 * u * w - v));
          return quiz(rng, {
            stem: `Gerçel sayılarda türevlenebilir bir $f$ fonksiyonu her $x$ ve $y$ için $f(x + y) = f(x) + ${a === 1 ? '' : a}y^2 ${c < 0 ? '-' : '+'} ${coef(Math.abs(c), 'y')} + ${2 * a}xy$ eşitliğini sağlıyor. $f'(${t})$ kaçtır?`, right: 2 * a * t + c,
            wrong: [[2 * a * t, `$${coef(c, 'y')}$ teriminden gelen ${say(c)} unutulmuş.`], [c, `Bu, $f'(0)$.`], [2 * a * t - c, 'İşaret hatası.'], [a * t * t + c * t, `Bu, $f(${t}) - f(0)$; türev değil.`]],
            first: '$f(x)$’i sola al, iki yanı $y$’ye böl. $y \\to 0$ iken sol yan ne olur?', solution: [`$\\dfrac{f(x + y) - f(x)}{y} = ${coef(a, 'y')} ${signed(c)} + ${2 * a}x$.`, `$y \\to 0$: $f'(x) = ${lin(2 * a, c)}$.`, `$f'(${t}) = ${2 * a * t + c}$.`], data: { kind, a, c, t },
          });
        }
        if (kind === 'carpim') {
          const [p, r, t, F, dF, G, dG, k] = until(rng, () => [pick(rng, [2, 3]), int(rng, 1, 4), pick(rng, [1, 2, -1]), pick(rng, [-3, -2, -1, 1, 2, 3]), pick(rng, [-3, -2, 1, 2, 3]), int(rng, 1, 5), pick(rng, [-3, -2, -1, 1, 2, 3]), pick(rng, [1, 2, 3])], ([a, , x, f, df, g, dg, s]) => { const D = a * df * g + f * dg * 2 * x; const e = D - 2 * s * x; return D && e && Math.abs(e) < 16 && Math.abs(f * g - s * x * x - e * x) < 40; }); const [u, v] = [p * t - 1, t * t + r]; const D = p * dF * G + F * dG * 2 * t; const C = [0, D - 2 * k * t, k];
          const c0 = F * G - (C[2] * t * t + C[1] * t); const S = poly([c0, C[1], C[2]]);
          return quiz(rng, {
            stem: `Türevlenebilir $f$ ve $g$ fonksiyonları $f(${lin(p, -1)}) \\cdot g(x^2 + ${r}) = ${S}$ eşitliğini sağlıyor. $f(${u}) = ${F}$, $f'(${u}) = ${dF}$ ve $g(${v}) = ${G}$ olduğuna göre, $g'(${v})$ kaçtır?`, right: dG,
            wrong: [[2 * t * dG, `$g(x^2 + ${r})$ türetilirken gelen $2x = ${2 * t}$ ile bölünmemiş.`], [val(rat(D - dF * G, F * 2 * t)), `$f(${lin(p, -1)})$ türetilirken gelen ${p} unutulmuş.`], [val(rat(D, F * 2 * t)), 'Çarpımın türevinde ilk terim unutulmuş.'], [-dG, 'İşaret hatası.'], [dG + 1, null], [dG - 1, null]],
            first: `Hangi $x$ için $${lin(p, -1)} = ${u}$ ve $x^2 + ${r} = ${v}$?`, solution: [`$x = ${t}$.`, `$${p}f'(${lin(p, -1)}) \\cdot g(x^2 + ${r}) + f(${lin(p, -1)}) \\cdot g'(x^2 + ${r}) \\cdot 2x = ${poly(slopeOf([c0, C[1], C[2]]))}$.`, `$x = ${t}$: $${p} \\cdot ${par(dF)} \\cdot ${G} ${F * 2 * t < 0 ? '-' : '+'} ${Math.abs(F * 2 * t)}g'(${v}) = ${D}$.`, `$g'(${v}) = ${dG}$.`], data: { kind, p, r, S, u, v, F, dF, G, t },
          });
        }
        const [m, n, t, A, B] = until(rng, () => { const l = shuffle(rng, [2, 3, 4]).slice(0, 2); return [l[0], l[1], pick(rng, [-1, 1, -1, 2]), pick(rng, [-3, -2, -1, 1, 2, 3, 4]), pick(rng, [-3, -2, -1, 1, 2, 3, 4])]; }, ([a, b, x, u, v]) => { const k = a * x ** (a - 1) * u - b * x ** (b - 1) * v; return (x !== 2 || a * b < 8) && k && Math.abs(k) < 60 && good(k, u - v, -k, a * x ** (a - 1) * u + b * x ** (b - 1) * v); }); const [p, q] = [m * t ** (m - 1), n * t ** (n - 1)]; const k = p * A - q * B;
        return quiz(rng, {
          stem: `Türevlenebilir $f$ ve $g$ fonksiyonları $f(x^${m}) = g(x^${n}) + kx$ eşitliğini sağlıyor. $f'(${t ** m}) = ${A}$ ve $g'(${t ** n}) = ${B}$ olduğuna göre, $k$ kaçtır?`, right: k,
          wrong: [[A - B, 'İçtekilerin türevleri unutulmuş.'], [-k, 'İşaret hatası.'], [p * A + q * B, 'Karşıya geçen terimin işareti değişmemiş.'], [p * A, `$g$’li terim unutulmuş.`], [m * A - n * B, t < 0 ? `$x = ${t}$ yerine 1 yazılmış.` : null]],
          first: `Hangi $x$ için $x^${m} = ${t ** m}$ ve $x^${n} = ${t ** n}$?`, solution: [`$x = ${t}$.`, `$f'(x^${m}) \\cdot ${coef(m, m === 2 ? 'x' : `x^${m - 1}`)} = g'(x^${n}) \\cdot ${coef(n, n === 2 ? 'x' : `x^${n - 1}`)} + k$.`, `$${par(A)} \\cdot ${par(p)} = ${par(B)} \\cdot ${par(q)} + k$: $k = ${k}$.`], data: { kind, m, n, t, A, B },
        });
      },
    },
    {
      id: 'mutlak-turev', title: 'Mutlak değerin türevi', exam: 'AYT',
      see: '$f(x) = |x^2 - 6| + 4x$ için $f\'(1) + f\'(3)$ gibi bir toplam.',
      move: 'Her noktada önce **içini** hesapla. Artıysa içinin türevi, eksiyse ters işaretlisi.',
      trap: 'Mutlak değeri türevin üstüne koymak: $|f\'|$ almak. İşareti türev değil, **içinin değeri** belirler.',
      make: (rng) => {
        const [r, s, p, q] = until(rng, () => [int(rng, -4, 2), int(rng, 0, 6), int(rng, -5, 7), int(rng, -5, 7)], ([a, b, x, y]) => b - a > 2 && a + b && a * b && x > a && x < b && (y < a || y > b) && 2 * x !== a + b && good(-(2 * x - a - b) + 2 * y - a - b, 2 * x - a - b + 2 * y - a - b, -(2 * x - a - b), 2 * y - a - b, Math.abs(2 * x - a - b) + Math.abs(2 * y - a - b))); const m = (x) => 2 * x - r - s; const src = poly([r * s, -r - s, 1]); const u = (x) => (x - r) * (x - s); const [first, second] = p < q ? [p, q] : [q, p]; const e = (x) => (u(x) < 0 ? -1 : 1); const extra = rng() < 0.4 ? pick(rng, [-3, -2, 2, 3]) : 0; const R = e(p) * m(p) + e(q) * m(q) + 2 * extra;
        return quiz(rng, {
          stem: `$f(x) = |${src}|${extra ? ` ${extra < 0 ? '-' : '+'} ${Math.abs(extra)}x` : ''}$ olduğuna göre, $f'(${first}) + f'(${second})$ toplamı kaçtır?`, right: R,
          wrong: [[m(p) + m(q) + 2 * extra, `$x = ${p}$ için içi ${say(u(p))}: negatif, işaret çevrilmeli.`], [Math.abs(m(p)) + Math.abs(m(q)) + 2 * extra, 'Türevlerin mutlak değeri alınmış; işareti içinin değeri belirler.'], [-R, null], [extra ? R - 2 * extra : R + 2, extra ? `$${extra}x$ teriminin türevi unutulmuş.` : null]],
          first: `$x = ${first}$ ve $x = ${second}$ için mutlak değerin içi artı mı, eksi mi?`, solution: [`$x = ${p}$: içi ${say(u(p))}, negatif. Türev $-(${poly([-r - s, 2])})$, yani ${say(-m(p))}.`, `$x = ${q}$: içi ${say(u(q))}, pozitif. Türev $${poly([-r - s, 2])}$, yani ${say(m(q))}.`, ...(extra ? [`$${extra}x$ teriminden her noktada ${say(extra)} gelir.`] : []), `Toplam ${say(R)}.`], data: { src, extra, at: [first, second] },
        });
      },
    },
    {
      id: 'turevsiz-kural', title: 'Kuraldan türevsiz noktalar', exam: 'AYT',
      see: '$f(x) = |x^2 - 1| + |x - 6|$ gibi bir kural; “türevsiz olduğu noktaların apsisleri toplamı kaçtır?”',
      move: 'Her mutlak değerin içini 0 yapan sayılar köşedir. Payda 0 olan yerler ve kökün ucu da listeye girer.',
      trap: 'Çift katlı kökü de saymak: $|(x - 2)^2|$ zaten $(x - 2)^2$’dir, köşesi yok.',
      make: (rng) => {
        const kind = pick(rng, ['toplam', 'toplam', 'cift', 'kesir']);
        if (kind === 'cift') {
          const [a, r] = until(rng, () => [pick(rng, [-4, -3, -2, 1, 2, 3, 4, 5]), pick(rng, [-5, -4, -3, -1, 1, 3, 5, 6])], ([x, y]) => x !== y && x + y);
          return quiz(rng, {
            stem: `$f(x) = |x^2 ${signed(-2 * a)}x + ${a * a}| + |x ${signed(-r)}|$ fonksiyonunun türevsiz olduğu noktaların apsisleri toplamı kaçtır?`, right: r,
            wrong: [[a + r, `$x = ${a}$ çift katlı kök: $|(x ${signed(-a)})^2| = (x ${signed(-a)})^2$, köşe yok.`], [a, `Köşe $|x ${signed(-r)}|$ teriminde; tam karenin köşesi yok.`], [2 * a + r, 'Çift katlı kök iki kez sayılmış.'], [-r, 'İşaret hatası.']],
            first: 'İlk mutlak değerin içi tam kare mi?', solution: [`$x^2 ${signed(-2 * a)}x + ${a * a} = (x ${signed(-a)})^2$ hiç negatif olmaz: mutlak değer kalkar, köşe yok.`, `$|x ${signed(-r)}|$ yalnız $x = ${r}$ noktasında köşe yapar.`, `Toplam ${say(r)}.`], data: { kind, src: `|x^2 ${signed(-2 * a)}x + ${a * a}| + |x ${signed(-r)}|` },
          });
        }
        if (kind === 'kesir') {
          const [r, s, k] = until(rng, () => [int(rng, -5, 1), int(rng, 1, 6), int(rng, -6, 7)], ([a, b, c]) => a && b && c && new Set([a, b, c]).size === 3 && a + b && good(a + b + c, a + b, c, -a - b + c, -a - b - c));
          return quiz(rng, {
            stem: `$f(x) = \\dfrac{|x ${signed(-k)}|}{${poly([r * s, -r - s, 1])}}$ fonksiyonunun türevsiz olduğu noktaların apsisleri toplamı kaçtır?`, right: r + s + k,
            wrong: [[r + s, `Mutlak değerin köşesi $x = ${k}$ unutulmuş.`], [k, 'Paydayı 0 yapan yerler unutulmuş; $f$ orada tanımlı bile değil.'], [k - r - s, 'Kökler toplamının işareti ters.'], [-r - s - k, 'İşaret hatası.']],
            first: 'Türevsiz yerler: paydanın kökleri ve mutlak değerin köşesi.', solution: [`Payda: $x = ${r}$ ve $x = ${s}$.`, `Köşe: $x = ${k}$; orada payda 0 değil.`, `Toplam ${say(r + s + k)}.`], data: { kind, src: `\\dfrac{|x ${signed(-k)}|}{${poly([r * s, -r - s, 1])}}` },
          });
        }
        const [r, s, k, m] = until(rng, () => [int(rng, -5, 3), int(rng, -2, 6), int(rng, -6, 7), pick(rng, [1, 1, 2])], ([a, b, c]) => b > a && c && new Set([a, b, c]).size === 3 && a + b && a * b && good(a + b + c, a + b, c, -a - b + c, -a - b - c)); const src = `|${poly([r * s, -r - s, 1])}| + |${lin(m, -m * k)}|`;
        return quiz(rng, {
          stem: `$f(x) = ${src}$ fonksiyonunun türevsiz olduğu noktaların apsisleri toplamı kaçtır?`, right: r + s + k,
          wrong: [[r + s, `İkinci mutlak değerin köşesi $x = ${k}$ unutulmuş.`], [k, 'İlk mutlak değerin köşeleri unutulmuş.'], [k - r - s, 'Kökler toplamının işareti ters.'], [-r - s - k, 'İşaret hatası.']],
          first: 'Her mutlak değerin içi nerede 0 olup işaret değiştiriyor?', solution: [`İlk içi 0: $x = ${r}$ ve $x = ${s}$.`, `İkinci içi 0: $x = ${k}$.`, `Toplam ${say(r + s + k)}.`], data: { kind, src },
        });
      },
    },
    {
      id: 'her-yerde-turevli', title: 'Her yerde türevli olsun', exam: 'AYT',
      see: '$|x^2 - 8x + k|$ ya da $\\dfrac{x + 1}{x^2 - 2x + k}$ “her gerçel sayıda türevli”; $k$ soruluyor.',
      move: 'Köşe ya da kopukluk, içteki parabol ekseni **kestiği** için çıkar. Kesmesin: $\\Delta$ şartı yaz.',
      trap: 'Eşitliği karıştırmak. Mutlak değerde $\\Delta = 0$ serbest (değip dönen parabol köşe yapmaz), paydada yasak.',
      make: (rng) => {
        const kind = pick(rng, ['mutlak', 'kesir', 'tek']); const [h, c] = [pick(rng, [-4, -3, -2, 2, 3, 4, 5]), int(rng, 0, 5)]; const inner = `x^2 ${signed(-2 * h)}x + k${c ? ` + ${c}` : ''}`; const edge = h * h - c;
        if (kind === 'tek') return quiz(rng, {
          stem: `$f(x) = \\dfrac{x^2 + 1}{${inner}}$ fonksiyonu yalnız **bir** noktada türevsiz olduğuna göre, $k$ kaçtır?`, right: edge,
          wrong: [[h * h + c, 'Sabit karşıya işaret değiştirmeden geçmiş.'], [4 * h * h - c, '$\\Delta = b^2 - 4ac$ içindeki 4 unutulmuş.'], [-edge, 'İşaret hatası.'], [Math.abs(h), null]],
          first: 'Pay hiç 0 olmaz. Paydanın kaç kökü olmalı?', solution: [`Payda tek yerde 0 olmalı: $\\Delta = ${4 * h * h} - ${c ? `4(k + ${c})` : '4k'} = 0$.`, `${c ? `$k + ${c} = ${h * h}$, ` : ''}$k = ${edge}$.`], data: { kind, h, c },
        });
        const abs = kind === 'mutlak'; const R = abs ? edge : edge + 1;
        return quiz(rng, {
          stem: `$f(x) = ${abs ? `|${inner}|` : `\\dfrac{x + ${h + 9}}{${inner}}`}$ fonksiyonu her gerçel sayıda türevli olduğuna göre, $k$ tam sayısı **en az** kaçtır?`, right: R,
          wrong: [[abs ? edge + 1 : edge, abs ? '$\\Delta = 0$ da olur: tam karenin mutlak değeri kendisidir, köşe yok.' : '$\\Delta = 0$ iken payda bir yerde 0 olur; orada türev yok.'], [h * h + c, 'Sabit karşıya işaret değiştirmeden geçmiş.'], [4 * h * h - c, '$\\Delta = b^2 - 4ac$ içindeki 4 unutulmuş.'], [edge - 1, null], [edge + 2, null]],
          first: abs ? 'Mutlak değerin içi eksiye düşmesin. $\\Delta$ ne olmalı?' : 'Payda hiç 0 olmasın. $\\Delta$ ne olmalı?', solution: [`$\\Delta = ${4 * h * h} - ${c ? `4(k + ${c})` : '4k'} ${abs ? '\\le' : '<'} 0$.`, `$k ${abs ? '\\ge' : '>'} ${edge}$: en küçük tam sayı ${say(R)}.`], data: { kind, h, c },
        });
      },
    },
    {
      id: 'turevsiz-grafik', title: 'Grafikte türevsiz yerler', exam: 'AYT',
      see: 'Kuralı verilmeyen, dalgalı bir grafik; “türevinin olmadığı kaç nokta vardır?”',
      move: 'Soldan sağa parmağınla yürü. Üç yerde dur: **boşluk**, **delik**, **sivri köşe**. Yuvarlak tepede durma.',
      trap: 'Yuvarlak tepeyi de saymak. Orada teğet yataydır: türev var ve 0.',
      make: (rng) => {
        const ask = pick(rng, ['turevsiz', 'turevsiz', 'kose', 'toplam']); const N = pick(rng, [4, 5]);
        const K = until(rng, () => range(1, N).map(() => pick(rng, ['tepe', 'kose', 'kose', 'kopuk', 'delik'])), (l) => l.includes('tepe') && l.includes('kose') && (l.includes('kopuk') || l.includes('delik')));
        const from = int(rng, -5, -1); const X = range(0, N - 1).map((i) => from + 2 * i); const up = pick(rng, [0, 1]); const top = (i) => (i + up) % 2 === 0; const side = (i) => (top(i) ? 1 : -1);
        const Y = X.map((_, i) => pick(rng, top(i) ? [4, 5] : [-1, 0])); const left = X.map((x, i) => [x, Y[i], { tepe: 0, delik: 0, kose: 2, kopuk: 0.8 }[K[i]] * side(i)]); const right = X.map((x, i) => (K[i] === 'kopuk' ? [x, Y[i] - 2 * side(i), -0.6 * side(i)] : [x, Y[i], -left[i][2]]));
        const [first, last] = [[X[0] - 2, top(0) ? 0 : 4, 0], [X[N - 1] + 2, top(N - 1) ? 0 : 4, 0]]; const parts = range(0, N).map((i) => arc(i ? right[i - 1] : first, i < N ? left[i] : last));
        const dots = X.flatMap((x, i) => { const solid = rng() < 0.5; const at = (y, hollow) => ({ type: 'point', x, y, color: 'blue', r: 6, ...(hollow ? { hollow } : {}) }); return K[i] === 'kopuk' ? [at(Y[i], solid), at(right[i][1], !solid)] : K[i] === 'delik' ? [at(Y[i], true), at(Y[i] - 2 * side(i))] : []; });
        const count = (k) => K.filter((x) => x === k).length; const where = (k) => X.filter((_, i) => K[i] === k); const list = (l) => l.map((x) => `$x = ${x}$`).join(', '); const total = (l) => l.reduce((a, b) => a + b, 0);
        const bad = X.filter((_, i) => K[i] !== 'tepe'); const [corners, gaps, tops] = [count('kose'), count('kopuk') + count('delik'), count('tepe')]; const R = { turevsiz: bad.length, kose: corners, toplam: total(bad) }[ask];
        const wrong = { turevsiz: [[N, 'Yuvarlak tepe ya da çukur da sayılmış; orada teğet yatay, türev 0.'], [corners, 'Yalnız köşeler sayılmış; boşlukta ve delikte de türev yok.'], [gaps, 'Yalnız boşluk ve delikler sayılmış; köşede de türev yok.']], kose: [[corners + gaps, 'Boşluk ve delikler de sayılmış; oralarda $f$ sürekli değil.'], [corners + tops, 'Yuvarlak tepe ya da çukur da sayılmış; orada türev var, 0.'], [gaps, 'Süreksiz noktalar sayılmış.']], toplam: [[total(X), 'Yuvarlak tepe ya da çukur da eklenmiş; orada türev 0.'], [total(where('kose')), 'Yalnız köşeler toplanmış.'], [total(X) - total(bad), 'Türevin 0 olduğu yerler toplanmış.']] }[ask];
        return quiz(rng, {
          stem: `Şekilde $f$ fonksiyonunun grafiğinin bir bölümü verilmiştir. Bu bölümde $f$ fonksiyonunun ${{ turevsiz: '**türevinin olmadığı** kaç nokta vardır?', kose: '**sürekli olup türevinin olmadığı** kaç nokta vardır?', toplam: '**türevinin olmadığı** noktaların apsisleri toplamı kaçtır?' }[ask]}`, right: R, valid: ask === 'toplam' ? undefined : (v) => v >= 0, wrong,
          first: 'Soldan sağa yürü: nerede düşersin, nerede takılırsın?', solution: [`Sivri köşe: ${list(where('kose'))}.`, ...(gaps ? [`Boşluk ya da delik: ${list(X.filter((_, i) => K[i] === 'kopuk' || K[i] === 'delik'))}.`] : []), `Yuvarlak dönüş: ${list(where('tepe'))}; teğet yatay, türev 0. Sayılmaz.`, ask === 'kose' ? `Yalnız köşelerde hem sürekli hem türevsiz: ${corners}.` : ask === 'toplam' ? `Toplam ${say(R)}.` : `$${corners} + ${gaps} = ${R}$.`],
          figure: { x: [X[0] - 1.7, X[N - 1] + 1.7], y: [-3, 7], xTickStep: 1, yTickStep: 2, xLabel: 'x', yLabel: 'y', height: 300, items: [...parts.map((points) => ({ type: 'poly', points, color: 'blue', width: 3 })), ...dots], ariaLabel: `f grafiği. ${X.map((x, i) => `x = ${say(x)}: ${{ tepe: top(i) ? 'yuvarlak tepe' : 'yuvarlak çukur', kose: 'sivri köşe', kopuk: 'grafik kopuk', delik: 'içi boş nokta; dolu nokta başka yükseklikte' }[K[i]]}`).join('; ')}` },
          data: { ask },
        });
      },
    },
    {
      id: 'parcali-deger', title: 'Doğru satırı seç, türevini al', exam: 'AYT',
      see: 'Kural iki satır; soru $f\'(-2) + f\'(5)$ gibi **ek yerinden uzak** noktaları ya da ek yerinin iki yanını soruyor.',
      move: 'Her nokta için önce satırını bul, o satırın türevini al, sayıyı yaz.',
      trap: 'Ek yerinde tek satırın türevine güvenmek. Orada değerler de iki yanın eğimi de tutmalı.',
      make: (rng) => {
        if (rng() < 0.4) {
          const [c, k, n, p, q] = until(rng, () => [int(rng, 1, 4), pick(rng, [-5, -4, -3, -2, 2, 3, 4, 5]), int(rng, -9, 9), pick(rng, [1, 2]), int(rng, -6, 6)], ([x, u, v, a, b]) => { const r = u * x + v - a * x * x - b * x; return v && b && r && Math.abs(r) < 16 && 2 * a * x + b !== u && 2 * a * x + b; }); const r = k * c + n - p * c * c - q * c; const [L, S] = [[n, k], [r, q, p]]; const [s, t] = [c - int(rng, 1, 3), c + int(rng, 1, 2)]; const d = 2 * p * c + q; const claim = (at, v) => `$f'(${at}) = ${v}$`;
          return quiz(rng, {
            stem: `$f(x) = ${cases([[poly(L), `x < ${c}`], [poly(S), `x \\ge ${c}`]])}$ fonksiyonunun $x = ${c}$ noktasındaki soldan türevi $f'(${c}^-)$, sağdan türevi $f'(${c}^+)$ ile gösteriliyor. Buna göre aşağıdakilerden hangisi **yanlıştır**?`, right: claim(c, d),
            wrong: [[claim(`${c}^-`, k), `Doğru: solda eğim hep ${say(k)}.`], [claim(`${c}^+`, d), `Doğru: alt satırın türevi $${poly(slopeOf(S))}$, $x = ${c}$ için ${say(d)}.`], [claim(s, k), `Doğru: $${s} < ${c}$, üst satır.`], [claim(t, 2 * p * t + q), `Doğru: $${t} > ${c}$, alt satır.`]],
            first: `$x = ${c}$ ek yeri: iki yanın eğimi aynı mı?`, solution: [`Üst satırın türevi ${say(k)}, alt satırınki $${poly(slopeOf(S))}$.`, `$x = ${c}$ için soldan ${say(k)}, sağdan ${say(d)}: farklı. $f'(${c})$ yok.`], data: { kind: 'yanlis', L: poly(L), R: poly(S), c },
          });
        }
        const [c, L, S, p, q] = until(rng, () => { const x = int(rng, -2, 3); return [x, [int(rng, -9, 9), int(rng, -7, 7), pick(rng, [-2, -1, 1, 2, 3])], [int(rng, -9, 9), int(rng, -6, 6), int(rng, -3, 3), pick(rng, [0, 1])], x - int(rng, 1, 3), x + int(rng, 1, 2)]; }, ([, l, s, u, v]) => { const [a, b] = [slopeOf(l), slopeOf(s)]; return l[0] && l[1] && s[0] && s[1] && (s[2] || s[3]) && good(polyAt(a, u) + polyAt(b, v), polyAt(a, u) + polyAt(a, v), polyAt(b, u) + polyAt(b, v), polyAt(b, u) + polyAt(a, v), polyAt(l, u) + polyAt(s, v)); }); const [a, b] = [slopeOf(L), slopeOf(S)]; const R = polyAt(a, p) + polyAt(b, q);
        return quiz(rng, {
          stem: `$f(x) = ${cases([[poly(L), `x < ${c}`], [poly(S), `x \\ge ${c}`]])}$ olduğuna göre, $f'(${p}) + f'(${q})$ toplamı kaçtır?`, right: R,
          wrong: [[polyAt(a, p) + polyAt(a, q), `$${q} \\ge ${c}$: ikinci terim alt satırdan gelir.`], [polyAt(b, p) + polyAt(b, q), `$${p} < ${c}$: ilk terim üst satırdan gelir.`], [polyAt(b, p) + polyAt(a, q), 'Satırlar ters seçilmiş.'], [polyAt(L, p) + polyAt(S, q), `Bu, $f(${p}) + f(${q})$; türev alınmamış.`]],
          first: `${say(p)} hangi satırda, ${say(q)} hangi satırda?`, solution: [`$${p} < ${c}$: üst satır, $f'(x) = ${poly(a)}$, $f'(${p}) = ${polyAt(a, p)}$.`, `$${q} \\ge ${c}$: alt satır, $f'(x) = ${poly(b)}$, $f'(${q}) = ${polyAt(b, q)}$.`, `Toplam ${say(R)}.`], data: { kind: 'toplam', L: poly(L), R: poly(S), c, p, q },
        });
      },
    },
    {
      id: 'parcali-bilinmeyen', title: 'İki satırı pürüzsüz birleştir', exam: 'AYT',
      see: 'İki satırlık kural, içinde $a$ ile $b$; “türevlenebilir olduğuna göre $a + b$ kaçtır?”',
      move: 'Ek yerinde iki eşitlik yaz: **türevler eşit**, **değerler eşit**. Türevle başla; orada genellikle tek harf kalır.',
      trap: 'Yalnız türevleri eşitlemek. Eğimler tutsa da yol kopuk olabilir.',
      make: (rng) => {
        if (rng() < 0.7) return seamQuiz(rng);
        const [c, p, q] = until(rng, () => [pick(rng, [-1, 1]), pick(rng, [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), int(rng, -6, 6)], ([s, x, y]) => { const b = s > 0 ? 2 * y - x : x - 2 * y; const a = s > 0 ? 3 * y - 2 * x : 3 * y + 2 * x - 0; return y && a && b && Math.abs(a) < 25; });
        // ax² + px ile bx³ + q, x = c = ±1: a + pc = bc + q, 2ac + p = 3b
        const b = c > 0 ? 2 * q - p : -(2 * q + p); const a = c > 0 ? 3 * q - 2 * p : 3 * q + 2 * p; const [L, R] = [`ax^2 ${p < 0 ? '-' : '+'} ${coef(Math.abs(p), 'x')}`, `bx^3 ${signed(q)}`]; const sum = rng() < 0.5; const of = (x, y) => (sum ? x + y : x * y); const ask = sum ? 'a + b' : 'a \\cdot b';
        return quiz(rng, {
          stem: `$f(x) = ${cases([[L, `x < ${c}`], [R, `x \\ge ${c}`]])}$ fonksiyonu $x = ${c}$ noktasında türevli olduğuna göre, $${ask}$ kaçtır?`, right: of(a, b),
          wrong: [[a, 'Bu yalnız $a$.'], [b, 'Bu yalnız $b$.'], [of(p, q), 'Kuraldaki sayılar doğrudan alınmış.'], [a - b, null]],
          first: `$x = ${c}$ için iki koşul: değerler eşit, türevler eşit.`, solution: [`Değerler: $a ${signed(p * c)} = ${c > 0 ? 'b' : '-b'} ${signed(q)}$.`, `Türevler: $${coef(2 * c, 'a')} ${signed(p)} = 3b$.`, `İki denklemden $a = ${a}$, $b = ${b}$; $${ask} = ${of(a, b)}$.`], data: { kind: 'ab', c, L, R, ask },
        });
      },
    },
    {
      id: 'turevli-denklem', title: 'f ile f′ aynı denklemde', exam: 'AYT',
      see: '$f(x) + f\'(x) = x^2 + 6x + 3$ ya da $f(x) = x^2f\'(2) + 6x$ gibi; kural verilmemiş, **ilişki** verilmiş.',
      move: '$f$ polinomsa derecesini tahmin et, harflerle yaz, katsayıları eşitle. $f\'(2)$ gibi parçalar ise birer **sayıdır**: harf ver, geç.',
      trap: '$f\'(2)$’yi türev alırken fonksiyon sanmak. O bir sabit; türevde katsayı gibi durur.',
      make: (rng) => {
        const kind = pick(rng, ['topla', 'topla', 'sabit', 'xf']); const nz = (lo, hi) => until(rng, () => int(rng, lo, hi), Boolean);
        if (kind === 'sabit') {
          const [p, B, t] = until(rng, () => [pick(rng, [-3, -1, 2, 3]), nz(-4, 4), pick(rng, [-3, -2, -1, 2, 3, 4])], ([x, y, z]) => good(y * z - y * z * z, y * (1 - x) * z, y * z, -y * z * z, y * z + y * z * z)); const q = B * (1 - p); const R = B * t - B * t * t; const src = `x^2 \\cdot f'(1) ${p < 0 ? '-' : '+'} ${coef(Math.abs(p), 'x')} \\cdot f'(0) ${q < 0 ? '-' : '+'} ${coef(Math.abs(q), 'x')}`;
          return quiz(rng, {
            stem: `Gerçel sayılarda türevli bir $f$ fonksiyonu $f(x) = ${src}$ eşitliğini sağlıyor. $f(${t})$ kaçtır?`, right: R,
            wrong: [[q * t, "$f'(1)$ ile $f'(0)$ yok sayılmış; ikisi de 0 değil."], [B * t, "$f'(1)$ terimi unutulmuş."], [-B * t * t, "Yalnız $f'(1)$ terimi alınmış."], [B * t + B * t * t, "$f'(1)$’in işareti ters."]],
            first: "$f'(1)$ ile $f'(0)$ birer sayı. $m$ ve $n$ de, türevi al.", solution: [`$f'(x) = 2mx ${p < 0 ? '-' : '+'} ${coef(Math.abs(p), 'n')} ${signed(q)}$.`, `$x = 0$: $n = ${coef(p, 'n')} ${signed(q)}$, $n = ${B}$.`, `$x = 1$: $m = 2m ${signed(p * B + q)}$, $m = ${-B}$.`, `$f(x) = ${poly([0, B, -B])}$, $f(${t}) = ${R}$.`], data: { kind, p, q, t },
          });
        }
        if (kind === 'xf') {
          const [a, b, m, s, t] = until(rng, () => [pick(rng, [-3, -2, 1, 2, 3]), nz(-6, 8), nz(-7, 7), int(rng, 1, 3), int(rng, 1, 5)], ([x, y, z, u, v]) => u !== v && good(x * v * v + y * v - z, x * v * v - z, x * v * v + y * v + z, x * u * u + y * u - z, y)); const V = a * s * s + b * s - m; const R = a * t * t + b * t - m;
          return quiz(rng, {
            stem: `Bir $f$ polinom fonksiyonu $x \\cdot f'(x) - f(x) = ${poly([m, 0, a])}$ eşitliğini sağlıyor. $f(${s}) = ${V}$ olduğuna göre, $f(${t})$ kaçtır?`, right: R,
            wrong: [[a * t * t - m, "$x$’li terim unutulmuş: $x \\cdot f' - f$ işleminde o terim kendini götürür."], [R + 2 * m, 'Sabit terimin işareti ters.'], [V, 'Bu, verilen değer.'], [b, "Bu, $x$’in katsayısı."]],
            first: "$f(x) = px^2 + qx + r$ yaz; $x \\cdot f'(x) - f(x)$ ne kalır?", solution: [`$x(2px + q) - (px^2 + qx + r) = px^2 - r$: $p = ${a}$, $r = ${-m}$; $q$ kaybolur.`, `$f(${s}) = ${a * s * s} + ${coef(s, 'q')} ${signed(-m)} = ${V}$: $q = ${b}$.`, `$f(${t}) = ${plug([-m, b, a], t)}$.`], data: { kind, a, m, s, V, t },
          });
        }
        const e = pick(rng, [-1, 1]); const [a, b, c, t] = until(rng, () => [pick(rng, [1, 1, 2, 3]), int(rng, -6, 7), int(rng, -8, 9), int(rng, -2, 3)], ([x, y, z, v]) => { const g = [z + e * y, y + 2 * e * x, x]; return y && z && g[0] && g[1] && good(polyAt([z, y, x], v), polyAt(g, v), 2 * x * v + y, polyAt([g[0], y, x], v), polyAt([z, g[1], x], v) + 0.5); }); const g = [c + e * b, b + 2 * e * a, a]; const R = polyAt([c, b, a], t);
        return quiz(rng, {
          stem: `Bir $f$ polinom fonksiyonu $f(x) ${e > 0 ? '+' : '-'} f'(x) = ${poly(g)}$ eşitliğini sağlıyor. $f(${t})$ kaçtır?`, right: R,
          wrong: [[polyAt(g, t), "Sağ tarafta $x$ yerine sayı yazılmış; bu $f$ değil, $f$ ile $f'$ birlikte."], [2 * a * t + b, `Bu, $f'(${t})$.`], [polyAt([g[0], b, a], t), "Sabit terimde $f'$’den gelen parça unutulmuş."], [polyAt([c, g[1], a], t), "$x$’li terimde $f'$’den gelen parça unutulmuş."]],
          first: "$f'$ derecesi küçük: $x^2$ yalnız $f$’den gelir. $f$ ikinci derecedendir.", solution: [`$f(x) = ${a === 1 ? '' : a}x^2 + bx + c$, $f'(x) = ${2 * a}x + b$.`, `$x$’in katsayısı: $b ${signed(2 * e * a)} = ${g[1]}$, $b = ${b}$.`, `Sabit: $c ${e > 0 ? '+' : '-'} b = ${g[0]}$, $c = ${c}$.`, `$f(${t}) = ${plug([c, b, a], t)}$.`], data: { kind, e, g: poly(g), t },
        });
      },
    },
    {
      id: 'grafikten-egim', title: 'Grafikten türevi oku', exam: 'AYT',
      see: 'Şekilde bir doğru, bir parabol ya da bir eğri ile teğeti var; $f\'(5)$ ya da türevin tanımı olan limit soruluyor.',
      move: 'Doğruysa eğimini oku: iki noktanın dikey farkı bölü yatay farkı. Parabolse önce kuralını yaz, sonra türev al.',
      trap: 'Noktanın yüksekliğini türev sanmak. Yükseklik $f$’dir, eğim $f\'$.',
      make: (rng) => {
        const kind = pick(rng, ['dogru', 'parabol', 'teget', 'teget']); const fig = (x, y, items, ariaLabel) => ({ x, y, xTickStep: 1, yTickStep: y[1] - y[0] > 13 ? 2 : 1, xLabel: 'x', yLabel: 'y', height: 330, items, ariaLabel }); const dot = (x, y, color = 'red') => ({ type: 'point', x, y, color, r: 5 });
        if (kind === 'dogru') {
          const [a, b, t] = until(rng, () => [pick(rng, [-5, -4, -3, -2, 2, 3, 4, 5]), pick(rng, [-5, -4, -3, -2, 2, 3, 4, 5]), int(rng, 6, 20)], ([x, y]) => Math.abs(x) !== Math.abs(y)); const m = rat(-b, a);
          return quiz(rng, {
            stem: `Şekildeki doğru, $f$ fonksiyonunun grafiğidir. $f'(${t})$ kaçtır?`, right: val(m), wrong: [[val(rat(b, a)), 'İşaret: doğru soldan sağa çıkıyor mu, iniyor mu?'], [val(rat(-a, b)), 'Ters bölünmüş: eğim, dikey fark bölü yatay fark.'], [val(rat(a, b)), 'Hem ters bölünmüş hem işaret kaçmış.'], [b, 'Bu, $f(0)$; eğim değil.'], [0, 'Doğru yatay değil; eğimi 0 olamaz.']],
            first: `Doğrunun eğimi her yerde aynı: $x = ${t}$ için ayrı hesap yok.`, solution: [`Doğru $(${a}, 0)$ ve $(0, ${b})$ noktalarından geçiyor.`, `$f'(${t}) = \\dfrac{${b} - 0}{0 ${signed(-a)}} = ${tex(m)}$.`],
            figure: fig([Math.min(0, a) - 2.4, Math.max(0, a) + 2.4], [Math.min(0, b) - 2, Math.max(0, b) + 2], [{ type: 'line', a: m.n, b: -m.d, c: -b * m.d, color: 'blue', width: 3 }, dot(a, 0), dot(0, b)], `Mavi doğru, x eksenini ${say(a)} noktasında, y eksenini ${say(b)} noktasında kesiyor.`), data: { kind },
          });
        }
        if (kind === 'parabol') {
          const [k, r, s, t] = until(rng, () => [pick(rng, [-1, 1, -2, 2]), int(rng, -5, -1), int(rng, 1, 5), int(rng, -5, 6)], ([u, x, y, z]) => { const w = u * x * y; const v = 2 * u * z - u * (x + y); const h = Math.abs(u) * ((y - x) / 2) ** 2; return h < 10 && v && z !== x && z !== y && good(v, w, u * (z - x) * (z - y), -v, u * (x + y)); }); const f = (x) => k * (x - r) * (x - s); const w = k * r * s; const R = k * (2 * t - r - s); const h = -k * ((s - r) / 2) ** 2; const c = [w, -k * (r + s), k];
          return quiz(rng, {
            stem: `Şekilde $f$ ikinci dereceden fonksiyonunun grafiği verilmiştir. $f'(${t})$ kaçtır?`, right: R, wrong: [[f(t), `Bu, $f(${t})$; türev alınmamış.`], [-R, 'İşaret hatası.'], [w, 'Bu, $f(0)$.'], [k === 1 ? R + 2 : val(rat(R, k)), k === 1 ? null : `Başkatsayı ${say(k)} unutulmuş.`]],
            first: `Kökler ${say(r)} ve ${say(s)}: $f(x) = a(x ${signed(-r)})(x ${signed(-s)})$. $a$’yı $f(0)$’dan bul.`, solution: [`$f(0) = ${coef(r * s, 'a')} = ${w}$: $a = ${k}$.`, `$f(x) = ${poly(c)}$, $f'(x) = ${poly(slopeOf(c))}$.`, `$f'(${t}) = ${plug(slopeOf(c), t)}$.`],
            figure: fig([r - 2, s + 2], [Math.min(0, h, w) - 1.6, Math.max(0, h, w) + 1.6], [{ type: 'fn', f, domain: [r - 1.4, s + 1.4], color: 'blue', width: 3.2 }, dot(r, 0), dot(s, 0), dot(0, w)], `Parabol x eksenini ${say(r)} ve ${say(s)} noktalarında, y eksenini ${say(w)} noktasında kesiyor.`), data: { kind, t },
          });
        }
        const [a, c, p] = until(rng, () => [int(rng, 1, 5), int(rng, -4, 6), int(rng, 2, 6)], ([x, y, z]) => y !== x && y && Math.abs(x - y) > 1 && Math.abs(rat(z, x - y).n) < 7 && Math.abs(z / (x - y)) < 3.1 && good(rat(z, x - y), rat(-z, x - y), rat(x - y, z), z, rat(z, x))); const m = rat(p, a - c); const M = p / (a - c); const e = (rng() < 0.5 ? 1 : -1) * 0.5; const lim = rng() < 0.6;
        return quiz(rng, {
          stem: `Şekilde $f$ fonksiyonunun grafiği ve $x = ${a}$ noktasındaki teğeti $d$ verilmiştir. ${lim ? `$${LIM(a)} \\dfrac{f(x) - f(${a})}{x - ${a}}$` : `$f'(${a})$`} kaçtır?`, right: val(m),
          wrong: [[val(rat(-p, a - c)), 'İşaret: teğet soldan sağa çıkıyor mu, iniyor mu?'], [val(rat(a - c, p)), 'Ters bölünmüş: eğim, dikey fark bölü yatay fark.'], [p, `Bu, $f(${a})$; eğim değil.`], [val(rat(p, a)), `Yatay fark 0’dan değil, teğetin $x$ eksenini kestiği ${say(c)} noktasından ölçülür.`], [0, null]],
          first: lim ? `Bu limit $f'(${a})$ demek: teğetin eğimini oku.` : 'Teğetin geçtiği iki noktayı oku.', solution: [`Teğet $(${c}, 0)$ ve $(${a}, ${p})$ noktalarından geçiyor.`, `$f'(${a}) = \\dfrac{${p} - 0}{${a} ${signed(-c)}} = ${tex(m)}$.`],
          figure: fig([Math.min(0, a, c) - 1.6, Math.max(a, c) + 1.8], [Math.min(0, p) - 2, p + 2.6], [{ type: 'fn', f: (x) => p + M * (x - a) + e * (x - a) ** 2, domain: [a - 2.2, a + 2.2], color: 'blue', width: 3.2 }, { type: 'line', a: M, b: -1, c: M * a - p, color: 'red', width: 2.6 }, dot(a, p, 'blue'), dot(c, 0)], `Mavi eğri f. Kırmızı teğet d, eğriye (${a}, ${p}) noktasında değiyor ve x eksenini ${say(c)} noktasında kesiyor.`), data: { kind },
        });
      },
    },
    {
      id: 'teget-egim', title: 'Teğetin eğiminden katsayı', exam: 'AYT',
      see: 'Kuralda bir harf var; teğetin eğimi, açısı ya da paralel olduğu doğru verilmiş.',
      move: 'Verilen bilgiyi tek sayıya çevir: eğim $m$. Sonra $f\'(a) = m$ yaz.',
      trap: '135°’lik teğetin eğimini 1 sanmak. Geniş açıda doğru iner: eğim $-1$.',
      make: (rng) => {
        const kind = pick(rng, ['katsayi', 'aci', 'paralel', 'esit']); const nz = (lo, hi) => until(rng, () => int(rng, lo, hi), Boolean); const cubic = (p, body, q) => `x^3 ${p < 0 ? '-' : '+'} ${coef(Math.abs(p), 'x^2')} ${body} ${signed(q)}`;
        if (kind === 'aci') {
          const [t, k, p, q, m] = until(rng, () => [pick(rng, [-2, -1, 1, 2, 3]), nz(-7, 7), nz(-14, 9), nz(-9, 9), pick(rng, [-1, 1])], ([x, u, v, , w]) => 3 * x * x + 2 * u * x + v === w && good(u, u - w / x, 2 * u, -u)); const other = val(rat(-m - 3 * t * t - p, 2 * t));
          return quiz(rng, {
            stem: `$f(x) = x^3 + kx^2 ${p < 0 ? '-' : '+'} ${coef(Math.abs(p), 'x')} ${signed(q)}$ eğrisine $x = ${t}$ noktasında çizilen teğet, $x$ ekseniyle pozitif yönde $${m > 0 ? 45 : 135}^\\circ$ açı yapıyor. $k$ kaçtır?`, right: k,
            wrong: [[other, `$\\tan ${m > 0 ? 45 : 135}^\\circ = ${m}$; işaret ters alınmış.`], [2 * k, '2’ye bölünmemiş.'], [-k, 'İşaret hatası.'], [k + 1, null], [k - 1, null]],
            first: `$\\tan ${m > 0 ? 45 : 135}^\\circ$ kaç? Eğim odur.`, solution: [`Eğim $\\tan ${m > 0 ? 45 : 135}^\\circ = ${m}$.`, `$f'(x) = 3x^2 + 2kx ${signed(p)}$, $f'(${t}) = ${3 * t * t} ${2 * t < 0 ? '-' : '+'} ${coef(Math.abs(2 * t), 'k')} ${signed(p)} = ${m}$.`, `$k = ${k}$.`], data: { kind, p, q, t, deg: m > 0 ? 45 : 135 },
          });
        }
        if (kind === 'paralel') {
          const [t, p, q, m, B, C] = until(rng, () => [pick(rng, [-2, -1, 1, 2]), nz(-4, 4), nz(-9, 9), nz(-6, 7), pick(rng, [1, 1, 2, 3]), nz(-9, 9)], ([x, u, , v, b]) => { const k = v - 3 * x * x - 2 * u * x; return k && Math.abs(v * b) < 19 && good(k, -v - 3 * x * x - 2 * u * x, v * b - 3 * x * x - 2 * u * x, v - 3 * x * x) === (b !== 1) || (b === 1 && k && good(k, -v - 3 * x * x - 2 * u * x, v - 3 * x * x)); }); const A = m * B; const k = m - 3 * t * t - 2 * p * t; const line = `${coef(A, 'x')} - ${coef(B, 'y')} ${signed(C)} = 0`;
          return quiz(rng, {
            stem: `$f(x) = ${cubic(p, '+ kx', q)}$ eğrisine $x = ${t}$ noktasında çizilen teğet $${line}$ doğrusuna paralel olduğuna göre, $k$ kaçtır?`, right: k,
            wrong: [[-m - 3 * t * t - 2 * p * t, `Doğrunun eğimi ${say(m)}: $y$ yalnız bırakılınca işaret değişir.`], [A - 3 * t * t - 2 * p * t, B === 1 ? null : `Eğim ${say(A)} değil; $y$’nin katsayısına bölünür.`], [m - 3 * t * t, '$x^2$ teriminin türevi unutulmuş.'], [m, 'Bu, doğrunun eğimi.']],
            first: '$y$’yi yalnız bırak: doğrunun eğimi kaç?', solution: [`$y = ${coef(m, 'x')} ${tex(rat(C, B)).startsWith('-') ? '-' : '+'} ${tex(rat(Math.abs(C), B))}$: eğim ${say(m)}.`, `$f'(x) = 3x^2 ${signed(2 * p)}x + k$, $f'(${t}) = ${3 * t * t} ${signed(2 * p * t)} + k = ${m}$.`, `$k = ${k}$.`], data: { kind, p, q, t, line },
          });
        }
        if (kind === 'esit') {
          const [p, q, r, s, t, u] = until(rng, () => [nz(-4, 4), nz(-6, 6), pick(rng, [1, 2, 3]), pick(rng, [-2, -1, 1, 2]), pick(rng, [-2, -1, 1, 2]), nz(-8, 8)], ([a, , b, x, y]) => { const S = 3 * x * x + 2 * a * x; return S && good(S - 2 * b * y, S, S - b * y * y, S + 2 * b * y, S - 2 * b * x) === (x !== y) || (x === y && S && good(S - 2 * b * y, S, S + 2 * b * y)); }); const S = 3 * s * s + 2 * p * s; const a = S - 2 * r * t;
          return quiz(rng, {
            stem: `$f(x) = ${poly([q, 0, p, 1])}$ ve $g(x) = ${coef(r, 'x^2')} + ax ${signed(u)}$ veriliyor. $f$ eğrisinin $x = ${s}$ noktasındaki teğeti ile $g$ eğrisinin $x = ${t}$ noktasındaki teğeti paraleldir. $a$ kaçtır?`, right: a,
            wrong: [[S, `Bu, $f'(${s})$; $g$ türevindeki $${coef(2 * r, 'x')}$ unutulmuş.`], [S - r * t * t, '$g$’nin türevi alınmamış.'], [S + 2 * r * t, 'Karşıya geçerken işaret kaçmış.'], [S - 2 * r * s, s === t ? null : `$g$ türevinde ${say(t)} yerine ${say(s)} yazılmış.`]],
            first: 'Paralel teğetler: iki türev eşit.', solution: [`$f'(x) = ${poly([0, 2 * p, 3])}$, $f'(${s}) = ${S}$.`, `$g'(x) = ${coef(2 * r, 'x')} + a$, $g'(${t}) = ${2 * r * t} + a$.`, `$${2 * r * t} + a = ${S}$, $a = ${a}$.`], data: { kind, f: poly([q, 0, p, 1]), r, u, s, t },
          });
        }
        const [t, p, q, k] = until(rng, () => [pick(rng, [-2, -1, 1, 2, 3]), nz(-5, 5), nz(-9, 9), nz(-9, 9)], ([x, u, , v]) => { const m = 3 * x * x + 2 * u * x - v; return m && good(v, -v, 3 * x * x + 2 * u * x, 3 * x * x - m); }); const m = 3 * t * t + 2 * p * t - k;
        return quiz(rng, {
          stem: `$f(x) = ${cubic(p, '- kx', q)}$ eğrisine $x = ${t}$ noktasında çizilen teğetin eğimi ${say(m)} olduğuna göre, $k$ kaçtır?`, right: k,
          wrong: [[-k, '$-kx$’in türevi $-k$; işaret kaçmış.'], [k + m, `Eğim ${say(m)} hiç kullanılmamış.`], [3 * t * t - m, '$x^2$ teriminin türevi unutulmuş.'], [val(rat(t ** 3 + p * t * t + q - m, t)), `$f(${t}) = ${m}$ alınmış; verilen eğim.`]],
          first: `Eğim, $f'(${t})$ demek.`, solution: [`$f'(x) = 3x^2 ${signed(2 * p)}x - k$.`, `$f'(${t}) = ${3 * t * t} ${signed(2 * p * t)} - k = ${m}$, $k = ${k}$.`], data: { kind, p, q, t, m },
        });
      },
    },
    {
      id: 'egimi-verilen', title: 'Eğim belli, nokta aranıyor', exam: 'AYT',
      see: '“$4x - y + 1 = 0$ doğrusuna **paralel** teğetinin değme noktası” ya da “teğetleri dik kesişiyor”.',
      move: 'Doğrunun eğimini bul; dikse $-\\dfrac{1}{m}$ yap. $f\'(x) = $ eğim denklemini çöz: kökler değme noktalarının apsisleri.',
      trap: 'Bulduğun $x$’te durmak. Ordinat için $x$’i $f$’ye yaz, $f\'$’ye değil.',
      make: (rng) => {
        const kind = pick(rng, ['paralel', 'dik', 'kok', 'eksi-bir']); const nz = (lo, hi) => until(rng, () => int(rng, lo, hi), Boolean);
        if (kind === 'eksi-bir') {
          const [a, c] = [int(rng, 1, 6), nz(-9, 9)];
          return quiz(rng, {
            stem: `$k$ pozitif bir sayı olmak üzere, $y = ${poly([c, 0, a])}$ parabolüne $x = k$ ve $x = -k$ noktalarında çizilen teğetler birbirine dik olduğuna göre, $k$ kaçtır?`, right: rat(1, 2 * a),
            wrong: [[rat(1, a), a === 1 ? null : '$x^2$’nin türevindeki 2 unutulmuş.'], [rat(1, 4 * a * a), 'Bu, $k^2$; karekökü alınmamış.'], [2 * a, 'Ters çevrilmiş.'], [rat(1, 4 * a), null], [a, null], [rat(1, 2 * a + 1), null]],
            first: 'Dik doğruların eğimleri çarpımı $-1$.', solution: [`$y' = ${coef(2 * a, 'x')}$: eğimler $${coef(2 * a, 'k')}$ ve $-${coef(2 * a, 'k')}$.`, `$-${4 * a * a}k^2 = -1$, $k = \\dfrac{1}{${2 * a}}$.`], data: { kind, src: poly([c, 0, a]) },
          });
        }
        if (kind === 'kok') {
          const [j, c, d, m, sum] = until(rng, () => [nz(-3, 3), int(rng, -9, 12), nz(-9, 9), nz(-6, 9), rng() < 0.5], ([x, y, , w, s]) => y && (s || (y - w) % 3 === 0) && y !== w && 36 * x * x - 12 * (y - w) > 0 && good(s ? -2 * x : (y - w) / 3, s ? 2 * x : (w - y) / 3, s ? -6 * x : y / 3, s ? -3 * x : y - w)); const R = sum ? -2 * j : (c - m) / 3; const src = poly([d, c, 3 * j, 1]);
          return quiz(rng, {
            stem: `$f(x) = ${src}$ eğrisine çizilen ve eğimi ${say(m)} olan teğetlerin değme noktalarının apsisleri ${sum ? 'toplamı' : 'çarpımı'} kaçtır?`, right: R,
            wrong: sum ? [[2 * j, 'Kökler toplamı $-\\dfrac{b}{a}$; işaret kaçmış.'], [-6 * j, 'Başkatsayı 3’e bölünmemiş.'], [-3 * j, "Köklerin toplamı $f'$ yerine $f$’den alınmış."], [j, null]] : [[(m - c) / 3, 'Eğim karşıya geçerken işaret kaçmış.'], [val(rat(c, 3)), `Eğim ${say(m)} çıkarılmamış.`], [c - m, 'Başkatsayı 3’e bölünmemiş.'], [-d, "Köklerin çarpımı $f'$ yerine $f$’den alınmış."]],
            first: `$f'(x) = ${m}$ denklemini yaz. Kökleri tek tek bulman gerekmez.`, solution: [`$f'(x) = ${poly([c, 6 * j, 3])} = ${m}$, $${poly([c - m, 6 * j, 3])} = 0$.`, sum ? `Kökler toplamı $-\\dfrac{${6 * j}}{3} = ${R}$.` : `Kökler çarpımı $\\dfrac{${c - m}}{3} = ${R}$.`], data: { kind, src, m, sum },
          });
        }
        const [t, b, c, n] = until(rng, () => [nz(-4, 5), int(rng, -8, 8), nz(-9, 9), kind === 'dik' ? pick(rng, [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]) : 1], ([x, y, z, k]) => { const m = 2 * x + y; const f = x * x + y * x + z; return y && m && f && Math.abs(m) < 9 && (kind === 'paralel' || (m === -k && Math.abs(m) > 1)) && Math.abs(f) < 30; }); const m = 2 * t + b; const F = t * t + b * t + c; const src = poly([c, b, 1]); const mul = rng() < 0.5; const of = (x, y) => (mul ? x * y : x + y); const C = nz(-9, 9); const line = kind === 'dik' ? `y = ${n < 0 ? '-' : ''}\\dfrac{1}{${Math.abs(n)}}x ${signed(C)}` : `${m < 0 ? `${coef(-m, 'x')} + y` : `${coef(m, 'x')} - y`} ${signed(C)} = 0`;
        return quiz(rng, {
          stem: `$f(x) = ${src}$ eğrisine çizilen bir teğet $${line}$ doğrusuna **${kind === 'dik' ? 'dik' : 'paralel'}** olduğuna göre, değme noktasının koordinatları ${mul ? 'çarpımı' : 'toplamı'} kaçtır?`, right: of(t, F),
          wrong: [[t, 'Bu yalnız apsis.'], [F, 'Bu yalnız ordinat.'], [of(t, m), "Ordinat için $x$, $f$’ye değil $f'$’ye yazılmış."], [kind === 'dik' ? of((n - b) / 2, ((n - b) / 2) ** 2 + (b * (n - b)) / 2 + c) : of((-m - b) / 2, ((-m - b) / 2) ** 2 + (b * (-m - b)) / 2 + c), kind === 'dik' ? 'Dik doğrularda eğim ters çevrilir **ve** işareti değişir.' : 'Doğrunun eğiminde işaret kaçmış.']],
          first: kind === 'dik' ? 'Dik doğruların eğimleri çarpımı $-1$: teğetin eğimi kaç?' : '$y$’yi yalnız bırak: doğrunun eğimi kaç?', solution: [kind === 'dik' ? `Doğrunun eğimi $${tex(rat(1, n))}$, teğetinki ${say(m)}.` : `Doğrunun eğimi ${say(m)}; teğetinki de.`, `$f'(x) = ${poly([b, 2])} = ${m}$: $x = ${t}$.`, `$f(${t}) = ${plug([c, b, 1], t)}$.`, `${mul ? 'Çarpım' : 'Toplam'} ${say(of(t, F))}.`], data: { kind, src, line, mul },
        });
      },
    },
    {
      id: 'yatay-teget', title: 'Teğeti x eksenine paralel', exam: 'AYT',
      see: '“$x$ eksenine **paralel** teğetleri” ya da “eğri $x$ eksenine **teğettir**”.',
      move: 'Paralel: yalnız $f\'(x) = 0$. Eksene teğet: hem $f\'(x) = 0$ hem $f(x) = 0$.',
      trap: 'İkisini karıştırmak. Paralel teğet ekseni kesmez; yüksekliği 0 olmak zorunda değil.',
      make: (rng) => {
        const kind = pick(rng, ['uzaklik', 'apsis', 'eksen', 'parabol']); const nz = (lo, hi) => until(rng, () => int(rng, lo, hi), Boolean);
        if (kind === 'parabol') {
          const [c, s] = [int(rng, 2, 9), pick(rng, [-1, 1])];
          return quiz(rng, {
            stem: `$k$ ${s > 0 ? 'pozitif' : 'negatif'} bir sayı olmak üzere, $f(x) = x^2 + kx + ${c * c}$ parabolü $x$ eksenine teğet olduğuna göre, $k$ kaçtır?`, right: 2 * s * c,
            wrong: [[s * c, 'Tam karede ortadaki terim $2c$ olur; 2 unutulmuş.'], [-2 * s * c, `$k$ ${s > 0 ? 'pozitif' : 'negatif'} verilmiş.`], [4 * c * c, 'Bu, $k^2$.'], [s * c * c, null]],
            first: 'Eksene teğet: türev de değer de 0. İkinci derecede bu, $\\Delta = 0$ demek.', solution: [`$k^2 - 4 \\cdot ${c * c} = 0$, $k^2 = ${4 * c * c}$.`, `$k$ ${s > 0 ? 'pozitif' : 'negatif'}: $k = ${2 * s * c}$.`], data: { kind, c: c * c, s },
          });
        }
        if (kind === 'eksen') {
          const [m, t, a, b] = until(rng, () => { const [k, x, u] = [pick(rng, [1, 1, 2]), pick(rng, [-2, -1, 1, 2]), nz(-9, 9)]; const p = -3 * k * x * x - 2 * u * x; return [k, x, u, k * x ** 3 + u * x * x + p * x]; }, ([k, x, u, v]) => v && 3 * k * x * x + 2 * u * x && Math.abs(v) < 40 && good(u * v, -u * v, u + v, u, v)); const p = -3 * m * t * t - 2 * a * t; const src = `${coef(m, 'x^3')} + ax^2 ${p < 0 ? '-' : '+'} ${coef(Math.abs(p), 'x')} - b`;
          return quiz(rng, {
            stem: `$f(x) = ${src}$ eğrisi $x = ${t}$ noktasında $x$ eksenine teğet olduğuna göre, $a \\cdot b$ kaçtır?`, right: a * b,
            wrong: [[-a * b, '$b$’nin işareti ters.'], [a + b, 'Toplamı alınmış.'], [a, 'Bu yalnız $a$.'], [b, 'Bu yalnız $b$.']],
            first: `İki koşul: $f(${t}) = 0$ ve $f'(${t}) = 0$. Hangisinde $b$ yok?`, solution: [`$f'(${t}) = ${3 * m * t * t} ${2 * t < 0 ? '-' : '+'} ${coef(Math.abs(2 * t), 'a')} ${signed(p)} = 0$, $a = ${a}$.`, `$f(${t}) = ${m * t ** 3} ${signed(a * t * t)} ${signed(p * t)} - b = 0$, $b = ${b}$.`, `$a \\cdot b = ${a * b}$.`], data: { kind, m, p, t },
          });
        }
        if (kind === 'apsis') {
          const sum = rng() < 0.5; const [p, q, c] = until(rng, () => [nz(-9, 9), nz(-15, 12), nz(-9, 9)], ([x, y]) => 4 * x * x - 12 * y > 0 && good(rat(-2 * x, 3), rat(y, 3), rat(2 * x, 3), -x, y, rat(-y, 3))); const R = sum ? rat(-2 * p, 3) : rat(q, 3); const src = poly([c, q, p, 1]);
          return quiz(rng, {
            stem: `$f(x) = ${src}$ eğrisinin $x$ eksenine paralel teğetlerinin değme noktalarının apsisleri ${sum ? 'toplamı' : 'çarpımı'} kaçtır?`, right: val(R),
            wrong: sum ? [[val(rat(2 * p, 3)), 'Kökler toplamı $-\\dfrac{b}{a}$; işaret kaçmış.'], [-p, "Köklerin toplamı $f'$ yerine $f$’den alınmış."], [-2 * p, 'Başkatsayı 3’e bölünmemiş.'], [val(rat(q, 3)), 'Bu, köklerin çarpımı.'], [0, null]] : [[val(rat(-2 * p, 3)), 'Bu, köklerin toplamı.'], [q, 'Başkatsayı 3’e bölünmemiş.'], [-c, "Köklerin çarpımı $f'$ yerine $f$’den alınmış."], [val(rat(-q, 3)), 'İşaret hatası.'], [0, null], [p, null]],
            first: "Yatay teğet: $f'(x) = 0$. Kökleri bulmadan toplam ya da çarpım yazılır.", solution: [`$f'(x) = ${poly([q, 2 * p, 3])} = 0$.`, sum ? `Kökler toplamı $-\\dfrac{${2 * p}}{3} = ${tex(R)}$.` : `Kökler çarpımı (sabit terim bölü başkatsayı) $${tex(R)}$.`], data: { kind, src, sum },
          });
        }
        const [r, s, c] = until(rng, () => [int(rng, -4, 2), int(rng, -1, 5), nz(-9, 9)], ([x, y]) => y > x && (y - x) % 2 === 0 && y - x < 7 && x * y); const [B, C] = [(-3 * (r + s)) / 2, 3 * r * s]; const f = [c, C, B, 1]; const [hi, lo] = [polyAt(f, r), polyAt(f, s)];
        return quiz(rng, {
          stem: `$f(x) = ${poly(f)}$ eğrisinin $x$ eksenine paralel teğetleri arasındaki uzaklık kaç birimdir?`, right: hi - lo, valid: (v) => v > 0,
          wrong: [[s - r, 'Bu, değme noktalarının apsisleri arasındaki uzaklık; teğetler yatay, uzaklık **dikey** ölçülür.'], [Math.abs(hi + lo), 'Yükseklikler toplanmış; farkı alınmalı.'], [Math.abs(hi), 'Yalnız bir teğetin yüksekliği.'], [(hi - lo) / 2, null]],
          first: "$f'(x) = 0$ köklerini bul; teğetlerin yükseklikleri $f$ değerleridir.", solution: [`$f'(x) = ${poly(slopeOf(f))} = 0$: $x = ${r}$, $x = ${s}$.`, `$f(${r}) = ${hi}$, $f(${s}) = ${lo}$: teğetler $y = ${hi}$ ve $y = ${lo}$.`, `Uzaklık $${hi} ${signed(-lo)} = ${hi - lo}$.`], data: { kind, src: poly(f) },
        });
      },
    },
    {
      id: 'teget-kesim', title: 'Teğetin denklemini yaz', exam: 'AYT',
      see: 'Teğetin $y$ eksenini, $x$ eksenini kestiği yer, geçtiği nokta ya da eksenlerle yaptığı üçgenin alanı soruluyor.',
      move: 'Üç sayı bul: $a$, $f(a)$, $f\'(a)$. Sonra $y - f(a) = f\'(a)(x - a)$ yaz; sorulan yerine göre 0 koy.',
      trap: 'Eğim yerine $f\'(x)$’i $x$’li bırakmak. Teğetin eğimi **sayıdır**.',
      make: (rng) => {
        const kind = pick(rng, ['y', 'x', 'nokta', 'alan']); const cube = kind === 'alan' ? 0 : pick(rng, [0, 0, 1]);
        const [t, c] = until(rng, () => [pick(rng, [-2, -1, 1, 2, 3]), [int(rng, -9, 9), int(rng, -7, 7), pick(rng, [1, 1, 2, -1]), cube]], ([x, k]) => { const [F, m] = [polyAt(k, x), polyAt(slopeOf(k), x)]; const n = F - m * x; return k[0] && k[1] && F && m && n && Math.abs(m) < 13 && Math.abs(n) < 25 && good(n, F, m, F + m * x) && (kind !== 'x' || (n % m === 0 && good(-n / m, n / m, n, x))) && (kind !== 'alan' || (Number.isInteger((n * n) / (2 * m)) && (n * n) / (2 * Math.abs(m)) < 60)); }); const [F, m] = [polyAt(c, t), polyAt(slopeOf(c), t)]; const n = F - m * t; const src = poly(c); const head = `$f(x) = ${src}$ eğrisine $x = ${t}$ noktasında çizilen teğet`; const steps = [`$f(${t}) = ${F}$; $f'(x) = ${poly(slopeOf(c))}$, $f'(${t}) = ${m}$.`, `Teğet: $y ${signed(-F)} = ${coef(m, `(x ${signed(-t)})`)}$, yani $y = ${lin(m, n)}$.`]; const first = `$f(${t})$ ve $f'(${t})$: teğet için iki sayı yeter.`;
        if (kind === 'x') return quiz(rng, {
          stem: `${head}, $x$ eksenini apsisi kaç olan noktada keser?`, right: -n / m,
          wrong: [[n, 'Bu, $y$ eksenini kestiği yer.'], [n / m, 'Karşıya geçerken işaret kaçmış.'], [t, 'Bu, değme noktasının apsisi.'], [m, 'Bu, teğetin eğimi.']],
          first, solution: [...steps, `$y = 0$: $x = ${-n / m}$.`], data: { kind, src, t },
        });
        if (kind === 'nokta') {
          const s = until(rng, () => t + pick(rng, [-4, -3, -2, 2, 3, 4]), Boolean); const k = m * s + n;
          return quiz(rng, {
            stem: `${head} $(${s}, k)$ noktasından geçtiğine göre, $k$ kaçtır?`, right: k,
            wrong: [[polyAt(c, s), `$x = ${s}$ eğriye yazılmış; nokta eğrinin değil teğetin üstünde.`], [F, `Bu, $f(${t})$.`], [m * s, 'Teğetin sabit terimi unutulmuş.'], [F + m * s, `Yatay fark ${say(s)} değil, $${s} ${signed(-t)}$.`]],
            first, solution: [...steps, `$x = ${s}$: $k = ${m * s} ${signed(n)} = ${k}$.`], data: { kind, src, t, s },
          });
        }
        if (kind === 'alan') return quiz(rng, {
          stem: `${head} ile koordinat eksenleri arasında kalan üçgenin alanı kaç birimkaredir?`, right: (n * n) / (2 * Math.abs(m)), valid: (v) => v > 0,
          wrong: [[(n * n) / Math.abs(m), 'Üçgenin alanında 2’ye bölünmemiş.'], [Math.abs(n), 'Yalnız bir dik kenar alınmış.'], [val(rat(Math.abs(F * n), 2)), null], [val(rat(n * n, 2)), `Yatay kenar ${Math.abs(n)} değil, $\\dfrac{${Math.abs(n)}}{${Math.abs(m)}}$.`]],
          first: 'Üçgenin iki dik kenarı, teğetin eksenleri kestiği uzaklıklardır.', solution: [...steps, `Eksenleri $(0, ${n})$ ve $\\left(${tex(rat(-n, m))}, 0\\right)$ noktalarında keser.`, `Alan $\\dfrac{1}{2} \\cdot ${Math.abs(n)} \\cdot ${tex(rat(Math.abs(n), Math.abs(m)))} = ${(n * n) / (2 * Math.abs(m))}$.`], data: { kind, src, t },
        });
        return quiz(rng, {
          stem: `${head}, $y$ eksenini ordinatı kaç olan noktada keser?`, right: n,
          wrong: [[F, `Bu, $f(${t})$: değme noktasının yüksekliği.`], [m, 'Bu, teğetin eğimi.'], [F + m * t, '$x = 0$ yazınca işaret kaçmış.'], [c[0], `Bu, eğrinin $y$ eksenini kestiği yer.`]],
          first, solution: [...steps, `$x = 0$: $y = ${n}$.`], data: { kind, src, t },
        });
      },
    },
    {
      id: 'ortak-teget', title: 'İki eğriye tek teğet', exam: 'AYT',
      see: 'İki kural var; birinin teğeti öbürüne de değiyor.',
      move: 'Teğet tek bir doğrudur: $y = mx + n$. Her eğri için “eğim $m$, değer $mx + n$” yaz.',
      trap: 'İki eğriyi birbirine eşitlemek. Aynı doğruya farklı noktalarda değebilirler; eğrilerin ortak noktası olmayabilir.',
      make: (rng) => {
        const nz = (lo, hi) => until(rng, () => int(rng, lo, hi), Boolean);
        if (rng() < 0.45) {
          const [p, q, r, u, v] = until(rng, () => { const [a, x, y] = [2 * int(rng, -3, 3), int(rng, -3, 4), nz(-3, 3)]; return [a, nz(-6, 9), 2 * x + a + 2 * y, x, y]; }, ([a, b, d, x, y]) => x && d && 2 * x + a && Math.abs(d) < 11 && good(b - x * x - y * y, b - x * x + y * y, b - x * x, -(b - x * x - y * y), b)); const m = 2 * u + p; const n = q - u * u; const k = n - v * v; const [F, G] = [poly([q, p, 1]), `-x^2 ${r < 0 ? '-' : '+'} ${coef(Math.abs(r), 'x')} + k`];
          return quiz(rng, {
            stem: `$f(x) = ${F}$ ve $g(x) = ${G}$ parabollerinin ortak teğetinin eğimi ${say(m)} olduğuna göre, $k$ kaçtır?`, right: k,
            wrong: [[n, `Bu, teğetin sabit terimi.`], [n + v * v, '$g$ tarafında işaret kaçmış.'], [q, "Bu, $f$’nin sabit terimi."], [-k, 'İşaret hatası.']],
            first: `Önce teğetin tamamını bul: $f'(x) = ${m}$ hangi $x$ için?`, solution: [`$${poly([p, 2])} = ${m}$: $x = ${u}$, $f(${u}) = ${polyAt([q, p, 1], u)}$. Teğet $y = ${lin(m, n)}$.`, `$g'(x) = ${poly([r, -2])} = ${m}$: $x = ${v}$.`, `$g(${v}) = ${-v * v + r * v} + k$, teğette $${m * v} ${signed(n)} = ${m * v + n}$: $k = ${k}$.`], data: { kind: 'egim', f: F, g: G, m },
          });
        }
        const [s, t, p, a, b] = until(rng, () => { const [x, y, z] = [nz(-3, 3), pick(rng, [-2, -1, 1, 2]), nz(-3, 3)]; return [x, y, z, 3 * y * y + 2 * z * y - 2 * x, 2 * y ** 3 + z * y * y - x * x]; }, ([x, y, z, u, v]) => x !== y && u && v && Math.abs(u) < 20 && Math.abs(v) < 25 && good(u + v, u, v, u - v, u + v + x * x)); const m = 2 * s + a; const G = `x^3 ${p < 0 ? '-' : '+'} ${coef(Math.abs(p), 'x^2')} + b`;
        return quiz(rng, {
          stem: `$f(x) = x^2 + ax$ eğrisinin $x = ${s}$ noktasındaki teğeti, $g(x) = ${G}$ eğrisine $x = ${t}$ noktasında teğettir. $a + b$ kaçtır?`, right: a + b,
          wrong: [[a, 'Bu yalnız $a$.'], [b, 'Bu yalnız $b$.'], [a - b, null], [a + b + s * s, `Teğetin sabit terimi $-${s * s}$ unutulmuş.`]],
          first: 'Teğeti $a$ ile yaz: eğimi ve sabit terimi ne?', solution: [`$f'(${s}) = ${2 * s} + a$, $f(${s}) = ${s * s} ${s < 0 ? '-' : '+'} ${coef(Math.abs(s), 'a')}$: teğet $y = (a ${signed(2 * s)})x - ${s * s}$.`, `$g'(${t}) = ${3 * t * t + 2 * p * t}$: $a ${signed(2 * s)} = ${m}$, $a = ${a}$.`, `$g(${t}) = ${t ** 3 + p * t * t} + b$, teğette ${say(m * t - s * s)}: $b = ${b}$.`, `$a + b = ${a + b}$.`], data: { kind: 'iki', s, t, g: G },
        });
      },
    },
    {
      id: 'teget-yeniden', title: 'Teğet eğriyi yeniden kesiyor', exam: 'AYT',
      see: 'Üçüncü derece bir eğri; “$x = 2$ noktasındaki teğeti eğriyi bir noktada **daha** kesiyor”.',
      move: 'Teğet, değdiği yerde iki kök sayılır: $t + t + s = -\\dfrac{b}{a}$. Üçüncü kök hemen çıkar.',
      trap: 'Değme noktasını bir kez saymak. $t + s$ değil, $2t + s$.',
      make: (rng) => {
        const kind = pick(rng, ['apsis', 'toplam', 'geri']); const [t, b, c, d, a] = until(rng, () => [int(rng, -3, 3), int(rng, -5, 5), int(rng, -6, 6), int(rng, -8, 8), pick(rng, [1, 1, 1, -1])], ([x, y, z, w, k]) => { const s = -y / k - 2 * x; const f = [w, z, y, k]; return Number.isInteger(s) && s !== x && x && z && w && Math.abs(s) < 7 && Math.abs(polyAt(f, s)) < 100 && good(s, x, -y / k - x, -2 * x + (y ? 0 : 0.5), -s + (s ? 0 : 0.25)) && good(x, s, -y / k - s, (-y / k - x) / 2 + 0.01); }); const s = -b / a - 2 * t; const f = [d, c, b, a]; const src = poly(f); const S = polyAt(f, s);
        if (kind === 'geri') return quiz(rng, {
          stem: `$f(x) = ${src}$ eğrisine $x = t$ noktasında çizilen teğet, eğriyi $x = ${s}$ noktasında yeniden kesiyor. $t$ kaçtır?`, right: t,
          wrong: [[-b / a - s, 'Değme noktası iki kez sayılır: 2’ye bölünmemiş.'], [s, 'Bu, kesim noktası.'], [-t, 'İşaret hatası.'], [t + 1, null], [t - 1, null]],
          first: 'Eğri ile teğetin farkı üçüncü derece; değme noktası iki kök sayılır.', solution: [`Kökler toplamı $-\\dfrac{b}{a} = ${-b / a || 0}$.`, `$t + t ${signed(s)} = ${-b / a || 0}$: $2t = ${2 * t}$, $t = ${t}$.`], data: { kind, src, s },
        });
        const sum = kind === 'toplam'; const R = sum ? s + S : s; const [m, F] = [polyAt(slopeOf(f), t), polyAt(f, t)];
        return quiz(rng, {
          stem: `$f(x) = ${src}$ eğrisine $x = ${t}$ noktasında çizilen teğet, eğriyi bir noktada daha kesiyor. Bu noktanın ${sum ? 'koordinatları toplamı' : 'apsisi'} kaçtır?`, right: R,
          wrong: sum ? [[s, 'Bu yalnız apsis.'], [S, 'Bu yalnız ordinat.'], [t + F, 'Bu, değme noktasının koordinatları toplamı.'], [-b / a - t + polyAt(f, -b / a - t), 'Değme noktası iki kez sayılır.']] : [[-b / a - t, 'Değme noktası iki kez sayılır: $2t + s$.'], [t, 'Bu, değme noktası.'], [-s, 'İşaret hatası.'], [b / a - 2 * t, b ? 'Kökler toplamı $-\\dfrac{b}{a}$; işaret kaçmış.' : null]],
          first: 'Eğri ile teğetin farkının kökleri: değme noktası iki kez, kesim noktası bir kez.', solution: [`Kökler toplamı $-\\dfrac{b}{a} = ${-b / a || 0}$: $${t} ${signed(t)} + s = ${-b / a || 0}$, $s = ${s}$.`, ...(sum ? [`$f(${s}) = ${S}$; toplam ${say(R)}.`] : []), `Denetle: teğet $y = ${lin(m, F - m * t)}$, $x = ${s}$ için ${say(m * s + F - m * t)}; eğri de ${say(S)}.`], data: { kind, src, t },
        });
      },
    },
    {
      id: 'iki-teget', title: 'İki teğet buluşuyor', exam: 'AYT',
      see: 'Bir parabolün iki noktasındaki teğetler ya da kesişen iki eğrinin teğetleri: buluşma noktası veya aradaki açı.',
      move: 'Parabolde teğetler, değme noktalarının **tam ortasında** buluşur. Açı için eğimler: $\\tan \\alpha = \\left|\\dfrac{m_1 - m_2}{1 + m_1 m_2}\\right|$.',
      trap: 'Açıyı eğimlerin farkı sanmak. Payda $1 + m_1m_2$ unutulur.',
      make: (rng) => {
        const kind = pick(rng, ['bulusma', 'bulusma', 'aci', 'dik']); const nz = (lo, hi) => until(rng, () => int(rng, lo, hi), Boolean);
        if (kind === 'aci') {
          const [a, x, p, r, q] = until(rng, () => [pick(rng, [1, 2, 3]), nz(-3, 4), nz(-15, 9), nz(-15, 9), nz(-9, 9)], ([k, z, u, v]) => { const [m, n] = [2 * k * z + u, 2 * k * z + v]; return u !== v && Math.abs(u - v) < 5 && m && n && Math.abs(m) < 8 && 1 + m * n > 0 && 1 + m * n < 40 && good(rat(Math.abs(u - v), 1 + m * n), Math.abs(u - v), rat(1 + m * n, Math.abs(u - v)), rat(Math.abs(m + n), 1 + m * n), rat(Math.abs(u - v), 2 + m * n)); }); const s = q + (p - r) * x; const [m, n] = [2 * a * x + p, 2 * a * x + r]; const R = rat(Math.abs(m - n), 1 + m * n); const [F, G] = [poly([q, p, a]), poly([s, r, a])];
          return quiz(rng, {
            stem: `$f(x) = ${F}$ ve $g(x) = ${G}$ eğrilerinin kesim noktasında bu eğrilere çizilen teğetler arasındaki dar açının tanjantı kaçtır?`, right: val(R),
            wrong: [[Math.abs(m - n), 'Eğimlerin farkı alınmış; $1 + m_1m_2$ ile bölünmeli.'], [val(rat(1 + m * n, Math.abs(m - n))), 'Ters bölünmüş.'], [val(rat(Math.abs(m + n), 1 + m * n)), 'Eğimler toplanmış; payın içinde farkları olmalı.'], [val(rat(Math.abs(m - n), 2 + m * n)), null], [val(rat(1, 1 + m * n)), null], [val(rat(2, 1 + m * n)), null]],
            first: `$f(x) = g(x)$: kesim noktası hangi $x$?`, solution: [`$${coef(p - r, 'x')} = ${s - q}$: $x = ${x}$.`, `Eğimler: $f'(${x}) = ${m}$, $g'(${x}) = ${n}$.`, `$\\tan \\alpha = \\dfrac{${Math.abs(m - n)}}{1 + ${par(m)} \\cdot ${par(n)}} = ${tex(R)}$.`], data: { kind, f: F, g: G },
          });
        }
        const [a, b, c, p, q] = until(rng, () => [pick(rng, [1, 1, 2, 3, -1, -2]), int(rng, -6, 6), nz(-9, 9), int(rng, -5, 4), int(rng, -3, 7)], ([, , , x, y]) => y > x && x && y && x + y);
        if (kind === 'dik') {
          const [u, e, k] = until(rng, () => [int(rng, -5, 5), pick(rng, [-1, 1]), int(rng, -4, 4)], ([x, y, z]) => (y - z) % 2 === 0 && (-y - z) % 2 === 0 && x && z && z !== 2 * x); const [s, t] = [(e - k) / 2, (-e - k) / 2]; const src = poly([u, k, 1]);
          return quiz(rng, {
            stem: `$f(x) = ${src}$ eğrisine $x = ${s}$ noktasında çizilen teğet, $x = t$ noktasında çizilen teğete diktir. $t$ kaçtır?`, right: t,
            wrong: [[s, 'Aynı nokta; teğetler dik olmaz.'], [-s, null], [(e - k) / 2 + e, null], [-e, 'Bu, ikinci teğetin eğimi; apsisi değil.'], [-k, null]],
            first: `$f'(${s})$ kaç? Dik teğetin eğimi ne olur?`, solution: [`$f'(x) = ${poly([k, 2])}$, $f'(${s}) = ${e}$.`, `Dik teğetin eğimi ${say(-e)}: $${poly([k, 2], 't')} = ${-e}$, $t = ${t}$.`], data: { kind, src, s },
          });
        }
        const src = poly([c, b, a]);
        return quiz(rng, {
          stem: `$y = ${src}$ parabolüne $x = ${p}$ ve $x = ${q}$ noktalarında çizilen teğetler hangi apsiste kesişir?`, right: val(rat(p + q, 2)),
          wrong: [[p + q, 'Ortası alınmamış: 2’ye bölünmeli.'], [val(rat(-b, 2 * a)), 'Bu, parabolün tepe noktası.'], [val(rat(q - p, 2)), 'Fark alınmış; orta nokta için toplam gerekir.'], [p * q, 'Apsisler çarpılmış.'], [0, null], [val(rat(p + q + 2, 2)), null], [val(rat(p + q - 2, 2)), null]],
          first: 'İki teğeti yazıp eşitle; ya da kısa yolu dene: değme noktalarının ortası.', solution: [`Teğetler: $y = ${lin(2 * a * p + b, c - a * p * p)}$ ve $y = ${lin(2 * a * q + b, c - a * q * q)}$.`, `Eşitle: $${coef(2 * a * (p - q), 'x')} = ${a * (p * p - q * q)}$, $x = ${tex(rat(p + q, 2))}$.`, `Kısa yol: $\\dfrac{${p} ${signed(q)}}{2}$, değme noktalarının tam ortası.`], data: { kind, src, p, q },
        });
      },
    },
    {
      id: 'dis-nokta', title: 'Dışarıdaki noktadan teğet', exam: 'AYT',
      see: 'Eğrinin **üstünde olmayan** bir $A$ noktası verilmiş; ondan çizilen teğetlerin değme noktaları soruluyor.',
      move: 'Değme noktasına $t$ de. Teğeti $t$ ile yaz, $A$’yı yerine koy: $t$’li ikinci derece bir denklem kalır.',
      trap: '$A$’nın apsisini $f\'$’ye yazmak. $A$ eğrinin üstünde değil; orada teğet yok.',
      make: (rng) => {
        const kind = pick(rng, ['toplam', 'carpim', 'orijin', 'dik']); const nz = (lo, hi) => until(rng, () => int(rng, lo, hi), Boolean);
        if (kind === 'dik') {
          const c = int(rng, 1, 9);
          return quiz(rng, {
            stem: `$f(x) = x^2 - kx + ${c}$ parabolüne başlangıç noktasından çizilen iki teğet birbirine dik olduğuna göre, $k$’nin alabileceği değerlerin çarpımı kaçtır?`, right: 1 - 4 * c,
            wrong: [[4 * c - 1, 'Bu, $k^2$; iki kökün çarpımı bunun eksilisi.'], [-4 * c, 'Eğimler çarpımı $-1$ eşitliğinde 1 unutulmuş.'], [-1 - 4 * c, '$-1$ karşıya geçerken işaret kaçmış.'], [1 - c, null]],
            first: 'Değme noktası $(t, f(t))$; teğet orijinden geçsin: $f(t) = t \\cdot f\'(t)$.', solution: [`$t^2 - kt + ${c} = t(2t - k)$: $t^2 = ${c}$.`, `Eğimler $2t - k$ ve $-2t - k$; çarpımları $k^2 - 4t^2 = k^2 - ${4 * c} = -1$.`, `$k^2 = ${4 * c - 1}$: kökler çarpımı $-${4 * c - 1}$.`], data: { kind, c },
          });
        }
        if (kind === 'orijin') {
          const [a, r, b] = until(rng, () => [pick(rng, [1, 1, 2]), int(rng, 1, 4), int(rng, -7, 7)], ([k, x, y]) => y && good(2 * k * x + y, 2 * k * x, y, k * x * x, -2 * k * x + y)); const c = a * r * r; const src = poly([c, b, a]);
          return quiz(rng, {
            stem: `$f(x) = ${src}$ parabolüne başlangıç noktasından çizilen teğetlerden, değme noktasının apsisi **pozitif** olanın eğimi kaçtır?`, right: 2 * a * r + b,
            wrong: [[b - 2 * a * r, 'Bu, öteki teğetin eğimi.'], [b, "Bu, $f'(0)$; orijin eğrinin üstünde değil."], [r, 'Bu, değme noktasının apsisi.'], [2 * a * r, `$${coef(b, 'x')}$ teriminin eğimi unutulmuş.`]],
            first: 'Değme noktasına $t$ de. Orijinden geçen teğetin eğimi hem $\\dfrac{f(t)}{t}$ hem $f\'(t)$.', solution: [`$f(t) = t \\cdot f'(t)$: $${poly([c, b, a], 't')} = ${poly([0, b, 2 * a], 't')}$.`, `$${coef(a, 't^2')} = ${c}$, $t = ${r}$.`, `$f'(${r}) = ${2 * a * r} ${signed(b)} = ${2 * a * r + b}$.`], data: { kind, src },
          });
        }
        const [u, v, a, b] = until(rng, () => [int(rng, -5, 3), int(rng, -2, 7), pick(rng, [1, 1, 2]), int(rng, -5, 5)], ([x, y]) => y > x && (x + y) % 2 === 0 && x + y && x * y); const p = (u + v) / 2; const c = nz(-8, 8); const q = a * u * v + b * p + c; const src = poly([c, b, a]); const sum = kind === 'toplam'; const R = sum ? u + v : u * v;
        return quiz(rng, {
          stem: `$f(x) = ${src}$ parabolüne dışındaki $A(${p}, ${q})$ noktasından çizilen teğetlerin değme noktalarının apsisleri ${sum ? 'toplamı' : 'çarpımı'} kaçtır?`, right: R,
          wrong: sum ? [[p, `Bu, $A$ noktasının apsisi; değme noktaları onun iki yanında.`], [-R, 'İşaret hatası.'], [u * v, 'Bu, apsislerin çarpımı.'], [2 * a * p + b, `$A$ noktası $f'$ türevine yazılmış.`]] : [[-R, 'İşaret hatası.'], [u + v, 'Bu, apsislerin toplamı.'], [q, 'Bu, $A$ noktasının ordinatı.'], [2 * a * p + b, `$A$ noktası $f'$ türevine yazılmış.`]],
          first: 'Değme noktasının apsisi $t$ olsun; teğeti $t$ ile yaz.', solution: [`Teğet: $y = (${poly([b, 2 * a], 't')})x ${a < 0 ? '+' : '-'} ${coef(Math.abs(a), 't^2')} ${signed(c)}$.`, `$A(${p}, ${q})$ yerine yazılır: $${poly([a * u * v, -a * (u + v), a], 't')} = 0$.`, `Kökler ${sum ? 'toplamı' : 'çarpımı'} ${say(R)}.${sum ? ` Kısa yol: $2 \\cdot ${par(p)}$, çünkü $A$ iki değme noktasının tam ortasında.` : ''}`], data: { kind, src, p, q },
        });
      },
    },
    {
      id: 'normal', title: 'Teğete dik doğru: normal', exam: 'AYT',
      see: '“Normalin eğimi” ya da “normalinin denklemi”.',
      move: 'Teğetin eğimi $m = f\'(a)$. Normal aynı noktadan geçer, eğimi $-\\dfrac{1}{m}$.',
      trap: 'Ters çevirip eksiyi unutmak ya da eksiyi koyup ters çevirmemek.',
      make: (rng) => {
        const kind = pick(rng, ['egim', 'egim', 'katsayi', 'kesim']); const nz = (lo, hi) => until(rng, () => int(rng, lo, hi), Boolean);
        if (kind === 'katsayi') {
          const [t, m, k, c] = until(rng, () => { const [x, y] = [pick(rng, [-3, -2, -1, 1, 2, 3]), pick(rng, [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6])]; return [x, y, y - 2 * x, nz(-9, 9)]; }, ([x, y, z]) => z && good(z, -y - 2 * x, y, z - x)); const N = rat(-1, m);
          return quiz(rng, {
            stem: `$f(x) = x^2 + kx ${signed(c)}$ eğrisinin $x = ${t}$ noktasındaki normalinin eğimi $${tex(N)}$ olduğuna göre, $k$ kaçtır?`, right: k,
            wrong: [[-m - 2 * t, `Teğetin eğimi ${say(m)}: ters çevrilirken işaret de değişir.`], [m, `Bu, teğetin eğimi; $2 \\cdot ${par(t)}$ çıkarılmamış.`], [m - t, '$x^2$’nin türevi $2x$; 2 unutulmuş.'], [-k, 'İşaret hatası.']],
            first: `Teğet ile normalin eğimleri çarpımı $-1$: teğetin eğimi kaç?`, solution: [`Teğetin eğimi ${say(m)}.`, `$f'(${t}) = ${2 * t} + k = ${m}$, $k = ${k}$.`], data: { kind, t, N, c },
          });
        }
        const [t, a, b, c] = until(rng, () => [pick(rng, [-3, -2, -1, 1, 2, 3, 4]), pick(rng, [1, 1, 2, -1]), nz(-7, 7), nz(-9, 9)], ([x, k, y, z]) => { const m = 2 * k * x + y; return Math.abs(m) > 1 && Math.abs(m) < 10 && (kind !== 'kesim' || (x % m === 0 && good(polyAt([z, y, k], x) + x / m, polyAt([z, y, k], x) - m * x, polyAt([z, y, k], x), polyAt([z, y, k], x) - x / m))); }); const m = 2 * a * t + b; const F = polyAt([c, b, a], t); const src = poly([c, b, a]);
        if (kind === 'kesim') return quiz(rng, {
          stem: `$f(x) = ${src}$ eğrisinin $x = ${t}$ noktasındaki normali, $y$ eksenini ordinatı kaç olan noktada keser?`, right: F + t / m,
          wrong: [[F - m * t, 'Bu, teğetin kestiği yer; soru normali istiyor.'], [F - t / m, 'Ters çevrilmiş ama eksi unutulmuş.'], [F, `Bu, $f(${t})$.`], [F + m * t, 'Eksi konmuş ama ters çevrilmemiş.']],
          first: `Teğetin eğimi kaç? Normalinki $-\\dfrac{1}{m}$.`, solution: [`$f(${t}) = ${F}$, $f'(${t}) = ${m}$; normalin eğimi $${tex(rat(-1, m))}$.`, `$y ${signed(-F)} = ${tex(rat(-1, m))}(x ${signed(-t)})$.`, `$x = 0$: $y = ${F} ${signed(t / m)} = ${F + t / m}$.`], data: { kind, src, t },
        });
        return quiz(rng, {
          stem: `$f(x) = ${src}$ eğrisine $x = ${t}$ noktasında çizilen normalin eğimi kaçtır?`, right: rat(-1, m),
          wrong: [[m, 'Bu, teğetin eğimi.'], [rat(1, m), 'Ters çevrilmiş ama eksi unutulmuş.'], [-m, 'Eksi konmuş ama ters çevrilmemiş.'], [rat(-1, m + (m > 0 ? 1 : -1)), null], [rat(-2, m), null], [0, null]],
          first: `Önce teğetin eğimi: $f'(${t})$.`, solution: [`$f'(x) = ${poly([b, 2 * a])}$, $f'(${t}) = ${m}$.`, `Normalin eğimi $-\\dfrac{1}{m} = ${tex(rat(-1, m))}$.`], data: { kind, src, t },
        });
      },
    },
    {
      id: 'bagli-hiz', title: 'Birinin hızından ötekinin hızı', exam: 'AYT',
      see: 'Şişen balon, büyüyen kare, kayan merdiven: bir uzunluğun **saniyedeki** değişimi verilmiş, başka bir şeyin hızı soruluyor.',
      move: 'İki büyüklüğü bağlayan formülü yaz. İki yanın **zamana göre** türevini al; o anın sayılarını en son koy.',
      trap: 'Sayıyı türevden önce yazmak. Değişen uzunluk sayıya dönüşürse türevi 0 olur.',
      make: (rng) => {
        const kind = pick(rng, ['kare', 'cevre', 'kure', 'merdiven', 'dikdortgen', 'kup', 'daire']);
        if (kind === 'merdiven') {
          const [[x, y, L], v] = until(rng, () => [pick(rng, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [4, 3, 5], [8, 6, 10], [12, 5, 13], [15, 8, 17]]), int(rng, 1, 8)], ([[a, b], s]) => good(rat(a * s, b), rat(b * s, a), s, rat(a, b), rat(s * b, a + b)));
          return quiz(rng, {
            stem: `${L} metre uzunluğundaki bir merdiven dik bir duvara dayalıdır. Alt ucu duvardan saniyede ${v} santimetre uzaklaşıyor. Alt uç duvardan ${x} metre uzaktayken üst uç saniyede kaç santimetre aşağı kayar?`, right: val(rat(x * v, y)),
            wrong: [[v, 'İki ucun hızı aynı değildir; oran o andaki kenarlara bağlı.'], [val(rat(y * v, x)), 'Kenarlar ters yazılmış.'], [val(rat(L * v, y)), 'Merdivenin boyu değişmiyor; türevi 0.'], [val(rat(x, y)), `Alt ucun hızı ${v} unutulmuş.`], [val(rat(x * v, L)), null]],
            first: 'Merdiven, duvar ve yer bir dik üçgen: $x^2 + y^2$ sabit.', solution: [`$x = ${x}$ iken $y = ${y}$ (Pisagor).`, "$x^2 + y^2 = L^2$ eşitliğinin zamana göre türevi: $2x \\cdot x' + 2y \\cdot y' = 0$.", `$${x} \\cdot ${v} + ${y} \\cdot y' = 0$: $y' = ${tex(rat(-x * v, y))}$. Eksi, aşağı kaydığını söyler.`], data: { kind, x, L, v },
          });
        }
        if (kind === 'kure') {
          const [r, v] = [int(rng, 2, 6), int(rng, 1, 5)]; const R = 4 * r * r * v;
          return quiz(rng, {
            stem: `Küre biçimindeki bir balonun yarıçapı saniyede ${v} santimetre artıyor. Yarıçap ${r} santimetre olduğu anda balonun hacmi saniyede kaç $\\pi$ santimetreküp artar?`, right: R,
            wrong: [[val(rat(4 * r ** 3 * v, 3)), 'Hacim formülünün türevi alınmamış.'], [4 * r * r, v === 1 ? null : `Yarıçapın hızı ${v} unutulmuş.`], [8 * r * v, 'Bu, yüzey alanının hızı.'], [r * r * v, '$\\left(\\dfrac{4}{3}\\pi r^3\\right)\' = 4\\pi r^2$; 4 unutulmuş.']],
            first: '$V = \\dfrac{4}{3}\\pi r^3$. Zamana göre türevi ne?', solution: ["$V' = 4\\pi r^2 \\cdot r'$: küre yüzeyi kadar bir kabuk ekleniyor.", `$4\\pi \\cdot ${r * r} \\cdot ${v} = ${R}\\pi$.`], data: { kind, r, v },
          });
        }
        if (kind === 'daire') {
          const [r, v] = [int(rng, 2, 9), int(rng, 1, 5)]; const R = 2 * r * v;
          return quiz(rng, {
            stem: `Suya düşen bir taşın yaptığı halkanın yarıçapı saniyede ${v} santimetre artıyor. Yarıçap ${r} santimetre olduğu anda halkanın içindeki alan saniyede kaç $\\pi$ santimetrekare artar?`, right: R,
            wrong: [[r * r * v, 'Alan formülünün türevi alınmamış.'], [2 * r, v === 1 ? null : `Yarıçapın hızı ${v} unutulmuş.`], [2 * v, 'Bu, çevrenin hızı.'], [r * v, '2 öne inmemiş.']],
            first: '$A = \\pi r^2$. Zamana göre türevi ne?', solution: ["$A' = 2\\pi r \\cdot r'$: çevre kadar bir şerit ekleniyor.", `$2\\pi \\cdot ${r} \\cdot ${v} = ${R}\\pi$.`], data: { kind, r, v },
          });
        }
        if (kind === 'dikdortgen') {
          const [x, d, v] = until(rng, () => [int(rng, 4, 15), int(rng, 1, 7), int(rng, 1, 4)], ([a, b, s]) => good((2 * a + b) * s, 2 * a * s, (a + b) * s, 4 * s, s * s));
          return quiz(rng, {
            stem: `Bir dikdörtgenin uzun kenarı kısa kenarından hep ${d} santimetre fazladır. Kısa kenar saniyede ${v} santimetre artıyor. Kısa kenar ${x} santimetre olduğu anda alan saniyede kaç santimetrekare artar?`, right: (2 * x + d) * v,
            wrong: [[(x + d) * v, 'Uzun kenar da uzuyor; ikinci şerit unutulmuş.'], [x * v, 'Yalnız uzun kenarın büyümesi sayılmış.'], [v * v, 'Kenarların hızları çarpılmış.'], [2 * x * v, `Kenarlar eşit sanılmış; farkları ${d}.`]],
            first: `Kısa kenar $x$, uzun kenar $x + ${d}$. Alanı $x$ ile yaz.`, solution: [`$A = x^2 + ${coef(d, 'x')}$, $A' = (2x + ${d}) \\cdot x'$.`, `$(${2 * x} + ${d}) \\cdot ${v} = ${(2 * x + d) * v}$.`], data: { kind, x, d, v },
          });
        }
        if (kind === 'kup') {
          const [a, S] = until(rng, () => [int(rng, 2, 10), int(rng, 2, 20)], ([x, y]) => good(rat(4 * y, x), rat(y, 3 * x * x), y, rat(12 * x, y), rat(y, x)) && rat(4 * y, x).d < 6);
          return quiz(rng, {
            stem: `Isıtılan bir küpün hacmi saniyede ${S} santimetreküp artıyor. Bir ayrıtı ${a} santimetre olduğu anda yüzey alanı saniyede kaç santimetrekare artar?`, right: val(rat(4 * S, a)),
            wrong: [[val(rat(S, 3 * a * a)), 'Bu, ayrıtın hızı; soru yüzey alanını istiyor.'], [val(rat(S, a)), '4 unutulmuş: $\\dfrac{12a}{3a^2} = \\dfrac{4}{a}$.'], [S, 'Hacim ile yüzey aynı hızda artmaz.'], [val(rat(2 * S, a)), 'Yüzey alanı $6a^2$: türevi $12a$.'], [val(rat(6 * S, a)), null]],
            first: 'Önce ayrıtın hızını bul: $V = a^3$.', solution: [`$V' = 3a^2 \\cdot a'$: $${S} = ${3 * a * a}a'$, $a' = ${tex(rat(S, 3 * a * a))}$.`, `$A = 6a^2$, $A' = 12a \\cdot a' = ${12 * a} \\cdot ${tex(rat(S, 3 * a * a))} = ${tex(rat(4 * S, a))}$.`], data: { kind, a, S },
          });
        }
        if (kind === 'cevre') {
          const [a, S] = until(rng, () => [int(rng, 3, 20), int(rng, 2, 60)], ([x, y]) => (2 * y) % x === 0 && good((2 * y) / x, y / (2 * x), y, (4 * y) / x, y / x));
          return quiz(rng, {
            stem: `Kare biçimindeki bir levhanın alanı saniyede ${S} santimetrekare artıyor. Bir kenarı ${a} santimetre olduğu anda çevresi saniyede kaç santimetre artar?`, right: (2 * S) / a,
            wrong: [[val(rat(S, 2 * a)), 'Bu, bir kenarın hızı; çevrede dört kenar var.'], [(4 * S) / a, '$x^2$’nin türevindeki 2 unutulmuş.'], [S, 'Alan ile çevre aynı hızda artmaz.'], [val(rat(S, a)), null]],
            first: 'Önce bir kenarın hızını bul: $A = x^2$.', solution: [`$A' = 2x \\cdot x'$: $${S} = ${2 * a}x'$, $x' = ${tex(rat(S, 2 * a))}$.`, `Çevre $4x$: hızı $4x' = ${(2 * S) / a}$.`], data: { kind, a, S },
          });
        }
        const [a, v] = until(rng, () => [int(rng, 3, 15), int(rng, 1, 6)], ([x, y]) => good(2 * x * y, x * y, 4 * y, x * x * y, y * y));
        return quiz(rng, {
          stem: `Kare biçimindeki bir levhanın bir kenarı saniyede ${v} santimetre uzuyor. Kenar ${a} santimetre olduğu anda levhanın alanı saniyede kaç santimetrekare artar?`, right: 2 * a * v,
          wrong: [[a * v, 'İki şerit ekleniyor; yalnız biri sayılmış.'], [v * v, 'Hızın karesi alınmış.'], [4 * v, 'Bu, çevrenin hızı.'], [a * a * v, 'Alan formülünün türevi alınmamış.']],
          first: '$A = x^2$. Zamana göre türevi ne?', solution: ["$A' = 2x \\cdot x'$.", `$2 \\cdot ${a} \\cdot ${v} = ${2 * a * v}$.`], data: { kind, a, v },
        });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0229', stop: 'teget', first: 'Doğrunun türevi, eğimidir. Mutlak değer yalnız dikliği söyler.', steps: ["Şekil 2: $|f'| > |g'| > |h'|$. En dik doğru $f$, en yatık doğru $h$.", 'Şekil 1: en dik kırmızı, sonra mavi, en yatık kahverengi. $f$ kırmızı, $g$ mavi, $h$ kahverengi.', '$y$ ekseninde aşağıdan yukarı: $h(0) < f(0) < g(0)$.'] },
    { code: 'AYT_Sayisal-0237', stop: 'teget-dogrusu', first: 'Değme noktası $x = 1$: türevler eşit, değerler eşit.', steps: ["$f'(x) = 3x^2 - 2x + b$; $f'(1) = 1 + b = 3$, $b = 2$.", '$f(1) = 1 - 1 + 2 + 4 = 6$.', 'Teğet de $x = 1$ için 6 olmalı: $3 + a = 6$, $a = 3$. $a + b = 5$.'] },
    { code: 'AYT_Sayisal-0231', stop: 'kuvvet', first: "$f(1)$ ve $f'(1)$ değerlerini $a$ ile $b$ cinsinden yaz.", steps: ["$f'(x) = a^2 x^{a-1} + b^2 x^{b-1}$. $f(1) = a + b = 6$, $f'(1) = a^2 + b^2 = 20$.", '$36 = 20 + 2ab$, $ab = 8$: sayılar 2 ile 4.', "$f''(1) = a^2(a - 1) + b^2(b - 1) = 4 \\cdot 1 + 16 \\cdot 3 = 52$."] },
    { code: 'AYT_Sayisal-0236', stop: 'carpim', first: 'Üçgenin tabanı $x$, yüksekliği $f(x)$: alanı bir çarpım.', steps: ['$g(x) = \\dfrac{x \\cdot f(x)}{2}$.', "$g'(x) = \\dfrac{f(x) + x \\cdot f'(x)}{2}$.", "$g'(3) = \\dfrac{1 + 3 \\cdot 7}{2} = 11$."] },
    { code: 'AYT_Sayisal-0225', stop: 'carpim', first: 'Bölümün türevini al; $x = a$ için teğetin eğimine eşitle.', steps: ["$y' = \\dfrac{0 \\cdot (a + x) - a \\cdot 1}{(a + x)^2} = -\\dfrac{a}{(a + x)^2}$.", '$x = a$: $-\\dfrac{a}{4a^2} = -\\dfrac{1}{4a} = -\\dfrac{1}{8}$, $a = 2$.', '$b = \\dfrac{2}{2 + 2} = \\dfrac{1}{2}$. Teğette $x = 2$: $\\dfrac{1}{2} = -\\dfrac{2}{8} + c$, $c = \\dfrac{3}{4}$.', '$a + b + c = \\dfrac{13}{4}$.'] },
    { code: 'AYT_Sayisal-0235', stop: 'zincir', first: "$(g \\circ f)'(1) = g'(f(1)) \\cdot f'(1)$: üç sayıyı grafiklerden oku.", steps: ["$f$ doğrusu $(0, 0)$ ve $(1, 2)$’den geçiyor: $f(1) = 2$, $f'(1) = 2$.", "$g'$ doğrusu $(0, 3)$ ve $(3, 0)$’dan geçiyor: $g'(x) = 3 - x$, $g'(2) = 1$.", '$1 \\cdot 2 = 2$.'] },
    { code: 'AYT_Sayisal-0227', stop: 'zincir', first: "$g(x^2)$ iç içe: türevi $g'(x^2) \\cdot 2x$.", steps: ["$f'(x) = 2x \\cdot g'(x^2) + 3kx^2$.", "$x = -1$: $f'(-1) = -2g'(1) + 3k$.", '$2 = -4 + 3k$, $k = 2$.'] },
    { code: 'AYT_Sayisal-0230', stop: 'teget-dogrusu', first: 'Teğet doğrusunu $a$ ile yaz; aynı doğru $g$’ye de değiyor.', steps: ["$f(2) = 4 + 2a$, $f'(2) = 4 + a$: doğru $y = (4 + a)x - 4$.", "$x = 1$ için $g$ ile: değerler $b = (4 + a) - 4 = a$, eğimler $3b = 4 + a$.", '$3a = 4 + a$, $a = b = 2$; $a \\cdot b = 4$.'] },
    { code: 'AYT_Sayisal-0245', first: '$f(x) = ax^3 + bx^2$ yaz; iki bilgi, iki bilinmeyen.', steps: ["$f(1) = a + b = 1$; $f'(2) = 12a + 4b = 2$.", '$8a = -2$: $a = -\\dfrac{1}{4}$, $b = \\dfrac{5}{4}$.', "$f''(x) = 6ax + 2b$; $f''(3) = -\\dfrac{9}{2} + \\dfrac{5}{2} = -2$."] },
    { code: 'AYT_Sayisal-0228', first: "$(g \\circ f)'(x) = g'(f(x)) \\cdot f'(x) = 0$: çarpanlardan biri 0.", steps: ["$f'(x) = 2x + 1 = 0$: $x = -\\dfrac{1}{2}$.", "$g'(f(x)) = 0$ yalnız $f(x) = 2$ iken: $x^2 + x - 6 = 0$, $x = 2$ ya da $x = -3$.", 'Çarpım $-\\dfrac{1}{2} \\cdot 2 \\cdot (-3) = 3$.'] },
    { code: 'AYT_Sayisal-0242', first: 'Sol tarafı zincirle aç: $3(f(x))^2 \\cdot f\'(x)$. Sonra sadeleştir.', steps: ["$3(f(x))^2 = (f'(x))^3$.", 'Dereceler: $2n = 3(n - 1)$, $n = 3$.', 'Baş katsayılar: $3a^2 = (3a)^3 = 27a^3$, $a = \\dfrac{1}{9}$. $a \\cdot n = \\dfrac{1}{3}$.'] },
    { code: 'AYT_Sayisal-0243', first: "Teğetlerden $f(2)$, $f'(2)$, $f(5)$, $f'(5)$ değerlerini oku.", steps: ["$f(2) = 5$, $f'(2) = 3$; $f(5) = 14$, $f'(5) = 2$.", "$g'(x) = 2x \\cdot f(f(x)) + x^2 \\cdot f'(f(x)) \\cdot f'(x)$.", "$g'(2) = 4 \\cdot f(5) + 4 \\cdot f'(5) \\cdot 3 = 56 + 24 = 80$."] },
    { code: '2018-AYT-MAT-20', first: "Bu soru üç hazır türev kullanır: $(e^x)' = e^x$, $(\\cos x)' = -\\sin x$, $(\\sin x)' = \\cos x$. Birkaç türev al, tekrarı ara.", steps: ["$f'(x) = e^x(\\cos x - \\sin x)$, $f''(x) = -2e^x \\sin x$.", "$f'''(x) = -2e^x(\\sin x + \\cos x)$, dördüncü türev $-4e^x \\cos x = -4f(x)$.", 'Her dört türevde sonuç $-4$ ile çarpılıyor: 16. türev $(-4)^4 \\cdot f(x)$; $x = 0$ için 256.'] },
  ],
};
