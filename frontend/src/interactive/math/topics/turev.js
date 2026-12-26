import { coef, int, numeric, pick, plug, poly, polyAt, quiz, range, rat, say, shuffle, signed, statements, tex, until } from '../make.js';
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


export default {
  id: 'turev',
  scenes: {
    sekant: { title: 'Aralığı daralt, hızı yakala', initial: { a: 2, h: 2 }, smooth: ['h'] },
    teget: { title: 'Teğeti gezdir, eğimi kaydet', initial: { x: 1, lo: 1, hi: 1 }, smooth: ['x', 'lo', 'hi'] },
    kuvvet: { title: 'Kareyi ve küpü az büyüt', initial: { n: 2, x: 3, d: 1 }, smooth: ['d'] },
    carpim: { title: 'İki kenarı birden büyüt', initial: { du: 2, dv: 1, t: 1 }, smooth: ['t'] },
    zincir: { title: 'Bir adım iki makineden geçiyor', initial: { x: 1 }, smooth: ['x'] },
    kose: { title: 'Doğruyu eğriye ekle', initial: { a: 1, b: 1 } },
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
            wrong: [[val(rat(p, r)), 'Payın türevi paydanın türevine bölünmüş; bölüm kuralı böyle değil.'], [val(rat(-k, w * w)), 'Sıra ters: önce payın türevi.'], [val(rat(p * w + u * r, w * w)), 'Payda iki çarpım toplanmış; aralarında eksi var.'], [val(rat(u, w)), `Bu, $f(${t})$; türev alınmamış.`], [val(rat(k, w)), 'Paydanın karesi alınmamış.']],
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
          wrong: [[val(rat(dF, dG)), 'Türevler bölünmüş.'], [val(rat(dF * G + F * dG, G * G)), 'Payda iki çarpım toplanmış; aralarında eksi var.'], [val(rat(F * dG - dF * G, G * G)), 'Sıra ters: önce payın türevi.'], [val(rat(dF * G - F * dG, G)), 'Paydanın karesi alınmamış.'], [val(rat(F, G)), 'Bu, bölümün değeri; türev değil.']],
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
        const curve = rng() < 0.5; const sum = rng() < 0.5; const of = (u, v) => (sum ? u + v : u * v); const ask = sum ? 'a + b' : 'a \\cdot b';
        if (curve) {
          const [c, p, a, b] = until(rng, () => { const [x, k] = [pick(rng, [-3, -2, -1, 1, 2, 3]), int(rng, -6, 6)]; return [x, k, 2 * x + k, -x * x]; }, ([x, k, u, v]) => k && u && good(of(u, v), of(u, x * x + k * x), of(k, x * x), u, v));
          const src = poly([0, p, 1]);
          return quiz(rng, {
            stem: `$f(x) = ${cases([[src, `x < ${c}`], ['ax + b', `x \\ge ${c}`]])}$ fonksiyonu $x = ${c}$ noktasında türevli olduğuna göre, $${ask}$ kaçtır?`, right: of(a, b),
            wrong: [[of(a, c * c + p * c), `$b$ yerine $f(${c})$ alınmış.`], [of(p, c * c), `$x^2$’nin türevi unutulmuş; eğim yalnız ${say(p)} sanılmış.`], [a, 'Bu yalnız $a$.'], [b, 'Bu yalnız $b$.']],
            first: `$x = ${c}$ için iki koşul: değerler eşit, türevler eşit.`, solution: [`Türevler: $2x ${signed(p)} = a$; $x = ${c}$ için $a = ${a}$.`, `Değerler: $${polyAt([0, p, 1], c)} = ${coef(c, 'a')} + b$, $b = ${b}$.`, `$${ask} = ${of(a, b)}$.`], data: { kind, c, L: src, R: 'ax + b', ask },
          });
        }
        const [c, a, b, k, m] = until(rng, () => { const [x, u, v] = [pick(rng, [-3, -2, -1, 1, 2, 3]), pick(rng, [-3, -2, -1, 1, 2, 3]), int(rng, -7, 7)]; return [x, u, v, 2 * u * x, v - u * x * x]; }, ([x, u, v, s, n]) => v && n && Math.abs(s) < 13 && good(of(u, v), of(s, n), of(2 * u, v), of(u, n), u + v + 99));
        return quiz(rng, {
          stem: `$f(x) = ${cases([['ax^2 + b', `x \\le ${c}`], [lin(k, m), `x > ${c}`]])}$ fonksiyonu $x = ${c}$ noktasında türevli olduğuna göre, $${ask}$ kaçtır?`, right: of(a, b),
          wrong: [[of(k, m), 'Alt satırın katsayıları doğrudan alınmış.'], [of(2 * a, b), "$(ax^2)' = 2ax$: 2’ye bölünmemiş."], [of(a, m), '$b$ için değerler eşitlenmemiş.'], [a, 'Bu yalnız $a$.'], [b, 'Bu yalnız $b$.']],
          first: `$x = ${c}$ için iki koşul: değerler eşit, türevler eşit.`, solution: [`Türevler: $2ax = ${k}$; $x = ${c}$ için $${coef(2 * c, 'a')} = ${k}$, $a = ${a}$.`, `Değerler: $${a * c * c} + b = ${k * c + m}$, $b = ${b}$.`, `$${ask} = ${of(a, b)}$.`], data: { kind, c, L: 'ax^2 + b', R: lin(k, m), ask },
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
          bolu: (a, p, m) => [[val(rat(p - a * m, a * a)), 'Sıra ters: önce payın türevi.'], [m, 'Türevler bölünmüş; bölüm kuralı böyle değil.'], [val(rat(a * m + p, a * a)), 'Payda iki çarpım toplanmış; aralarında eksi var.'], [val(rat(p, a)), `Bu, $g(${a})$; türev değil.`], [a * m - p, 'Paydanın karesine bölünmemiş.']] }[kind];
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
            wrong: [[val(rat(1, P)), 'Türevler bölünmüş; bölüm kuralı böyle değil.'], [val(rat(a * P - F, F * F)), 'Sıra ters: önce payın türevi.'], [val(rat(F + a * P, F * F)), 'Payda iki çarpım toplanmış; aralarında eksi var.'], [val(rat(a, F)), `Bu, $h(${a})$; türev değil.`]],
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
  ],
  real: [
    { code: 'AYT_Sayisal-0229', stop: 'teget', first: 'Doğrunun türevi, eğimidir. Mutlak değer yalnız dikliği söyler.', steps: ["Şekil 2: $|f'| > |g'| > |h'|$. En dik doğru $f$, en yatık doğru $h$.", 'Şekil 1: en dik kırmızı, sonra mavi, en yatık kahverengi. $f$ kırmızı, $g$ mavi, $h$ kahverengi.', '$y$ ekseninde aşağıdan yukarı: $h(0) < f(0) < g(0)$.'] },
    { code: 'AYT_Sayisal-0237', stop: 'kuvvet', first: 'Değme noktası $x = 1$: türevler eşit, değerler eşit.', steps: ["$f'(x) = 3x^2 - 2x + b$; $f'(1) = 1 + b = 3$, $b = 2$.", '$f(1) = 1 - 1 + 2 + 4 = 6$.', 'Teğet de $x = 1$ için 6 olmalı: $3 + a = 6$, $a = 3$. $a + b = 5$.'] },
    { code: 'AYT_Sayisal-0231', stop: 'kuvvet', first: "$f(1)$ ve $f'(1)$ değerlerini $a$ ile $b$ cinsinden yaz.", steps: ["$f'(x) = a^2 x^{a-1} + b^2 x^{b-1}$. $f(1) = a + b = 6$, $f'(1) = a^2 + b^2 = 20$.", '$36 = 20 + 2ab$, $ab = 8$: sayılar 2 ile 4.', "$f''(1) = a^2(a - 1) + b^2(b - 1) = 4 \\cdot 1 + 16 \\cdot 3 = 52$."] },
    { code: 'AYT_Sayisal-0236', stop: 'carpim', first: 'Üçgenin tabanı $x$, yüksekliği $f(x)$: alanı bir çarpım.', steps: ['$g(x) = \\dfrac{x \\cdot f(x)}{2}$.', "$g'(x) = \\dfrac{f(x) + x \\cdot f'(x)}{2}$.", "$g'(3) = \\dfrac{1 + 3 \\cdot 7}{2} = 11$."] },
    { code: 'AYT_Sayisal-0225', stop: 'carpim', first: 'Bölümün türevini al; $x = a$ için teğetin eğimine eşitle.', steps: ["$y' = \\dfrac{0 \\cdot (a + x) - a \\cdot 1}{(a + x)^2} = -\\dfrac{a}{(a + x)^2}$.", '$x = a$: $-\\dfrac{a}{4a^2} = -\\dfrac{1}{4a} = -\\dfrac{1}{8}$, $a = 2$.', '$b = \\dfrac{2}{2 + 2} = \\dfrac{1}{2}$. Teğette $x = 2$: $\\dfrac{1}{2} = -\\dfrac{2}{8} + c$, $c = \\dfrac{3}{4}$.', '$a + b + c = \\dfrac{13}{4}$.'] },
    { code: 'AYT_Sayisal-0235', stop: 'zincir', first: "$(g \\circ f)'(1) = g'(f(1)) \\cdot f'(1)$: üç sayıyı grafiklerden oku.", steps: ["$f$ doğrusu $(0, 0)$ ve $(1, 2)$’den geçiyor: $f(1) = 2$, $f'(1) = 2$.", "$g'$ doğrusu $(0, 3)$ ve $(3, 0)$’dan geçiyor: $g'(x) = 3 - x$, $g'(2) = 1$.", '$1 \\cdot 2 = 2$.'] },
    { code: 'AYT_Sayisal-0227', stop: 'zincir', first: "$g(x^2)$ iç içe: türevi $g'(x^2) \\cdot 2x$.", steps: ["$f'(x) = 2x \\cdot g'(x^2) + 3kx^2$.", "$x = -1$: $f'(-1) = -2g'(1) + 3k$.", '$2 = -4 + 3k$, $k = 2$.'] },
    { code: 'AYT_Sayisal-0230', first: 'Teğet doğrusunu $a$ ile yaz; aynı doğru $g$’ye de değiyor.', steps: ["$f(2) = 4 + 2a$, $f'(2) = 4 + a$: doğru $y = (4 + a)x - 4$.", "$x = 1$ için $g$ ile: değerler $b = (4 + a) - 4 = a$, eğimler $3b = 4 + a$.", '$3a = 4 + a$, $a = b = 2$; $a \\cdot b = 4$.'] },
    { code: 'AYT_Sayisal-0245', first: '$f(x) = ax^3 + bx^2$ yaz; iki bilgi, iki bilinmeyen.', steps: ["$f(1) = a + b = 1$; $f'(2) = 12a + 4b = 2$.", '$8a = -2$: $a = -\\dfrac{1}{4}$, $b = \\dfrac{5}{4}$.', "$f''(x) = 6ax + 2b$; $f''(3) = -\\dfrac{9}{2} + \\dfrac{5}{2} = -2$."] },
    { code: 'AYT_Sayisal-0228', first: "$(g \\circ f)'(x) = g'(f(x)) \\cdot f'(x) = 0$: çarpanlardan biri 0.", steps: ["$f'(x) = 2x + 1 = 0$: $x = -\\dfrac{1}{2}$.", "$g'(f(x)) = 0$ yalnız $f(x) = 2$ iken: $x^2 + x - 6 = 0$, $x = 2$ ya da $x = -3$.", 'Çarpım $-\\dfrac{1}{2} \\cdot 2 \\cdot (-3) = 3$.'] },
    { code: 'AYT_Sayisal-0242', first: 'Sol tarafı zincirle aç: $3(f(x))^2 \\cdot f\'(x)$. Sonra sadeleştir.', steps: ["$3(f(x))^2 = (f'(x))^3$.", 'Dereceler: $2n = 3(n - 1)$, $n = 3$.', 'Baş katsayılar: $3a^2 = (3a)^3 = 27a^3$, $a = \\dfrac{1}{9}$. $a \\cdot n = \\dfrac{1}{3}$.'] },
    { code: 'AYT_Sayisal-0243', first: "Teğetlerden $f(2)$, $f'(2)$, $f(5)$, $f'(5)$ değerlerini oku.", steps: ["$f(2) = 5$, $f'(2) = 3$; $f(5) = 14$, $f'(5) = 2$.", "$g'(x) = 2x \\cdot f(f(x)) + x^2 \\cdot f'(f(x)) \\cdot f'(x)$.", "$g'(2) = 4 \\cdot f(5) + 4 \\cdot f'(5) \\cdot 3 = 56 + 24 = 80$."] },
    { code: '2018-AYT-MAT-20', first: "Bu soru üç hazır türev kullanır: $(e^x)' = e^x$, $(\\cos x)' = -\\sin x$, $(\\sin x)' = \\cos x$. Birkaç türev al, tekrarı ara.", steps: ["$f'(x) = e^x(\\cos x - \\sin x)$, $f''(x) = -2e^x \\sin x$.", "$f'''(x) = -2e^x(\\sin x + \\cos x)$, dördüncü türev $-4e^x \\cos x = -4f(x)$.", 'Her dört türevde sonuç $-4$ ile çarpılıyor: 16. türev $(-4)^4 \\cdot f(x)$; $x = 0$ için 256.'] },
  ],
};
