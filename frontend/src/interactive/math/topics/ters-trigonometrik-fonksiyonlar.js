import { coef, gcd, int, pick, quiz, range, rat, say, shuffle, signed, tex, until } from '../make.js';
import { rootTex, surd } from './sinus-kosinus-teoremleri.js';
import { piOpt, piTex, rest } from './trigonometri-acilar.js';
import { exactTex, ratio } from './trigonometrik-fonksiyonlar.js';

const wrap = (t) => `$${t}$`;
const RAD = Math.PI / 180;
/** Aynı sin / cos / tan değerini veren, esas aralıktaki açı (derece). */
export const principal = (f, deg) => { const v = Math.max(-1e9, Math.min(1e9, ratio(f, deg))); return Number(((f === 'sin' ? Math.asin(v) : f === 'cos' ? Math.acos(v) : Math.atan(v)) / RAD).toFixed(3)) || 0; };
/** Pencere [w, w + 180]: her yükseklik tam bir kez mi? */
export const once = (f, w) => rest(f === 'cos' ? w : w - 90, 180) === 0;
/** Ayna sahnesinin girdileri: [değer, KaTeX, düz metin]. */
export const INPUT = [[-1.25, '-1{,}25', '−1,25'], [-1, '-1', '−1'], [-Math.sqrt(3) / 2, '-\\dfrac{\\sqrt{3}}{2}', '−√3/2'], [-Math.SQRT1_2, '-\\dfrac{\\sqrt{2}}{2}', '−√2/2'], [-0.5, '-\\dfrac{1}{2}', '−1/2'], [0, '0', '0'], [0.5, '\\dfrac{1}{2}', '1/2'], [Math.SQRT1_2, '\\dfrac{\\sqrt{2}}{2}', '√2/2'], [Math.sqrt(3) / 2, '\\dfrac{\\sqrt{3}}{2}', '√3/2'], [1, '1', '1'], [1.25, '1{,}25', '1,25']];
/** f⁻¹(v), derece; tanımsızsa null. */
export const back = (f, v) => (f !== 'tan' && Math.abs(v) > 1 ? null : Number(((f === 'sin' ? Math.asin(v) : f === 'cos' ? Math.acos(v) : Math.atan(v)) / RAD).toFixed(3)) || 0);
/** Oranı p/q olan dar açının dik üçgeni: kenarların kareleri [karşı, komşu, hipotenüs]; kurulamazsa null. */
export const build = ({ f, p, q }) => (f === 'tan' ? [p * p, q * q, p * p + q * q] : p >= q ? null : f === 'sin' ? [p * p, q * q - p * p, q * q] : [q * q - p * p, p * p, q * q]);
/** √a / √b, paydası köksüz: [katsayı, kök içi]. */
export const quot = (a, b) => { const t = rootTex(a * b); const [, k = '1', m = '1'] = t.match(/^(\d+)?(?:\\sqrt\{(\d+)\})?$/); return [rat(Number(k), b), Number(m)]; };
export const quotTex = (a, b) => surd(...quot(a, b));

const RANGE = { sin: '$\\left[-\\dfrac{\\pi}{2}, \\dfrac{\\pi}{2}\\right]$', cos: '$[0, \\pi]$', tan: '$\\left(-\\dfrac{\\pi}{2}, \\dfrac{\\pi}{2}\\right)$' };
const MAIN = { sin: [-90, -60, -45, -30, 0, 30, 45, 60, 90], cos: [0, 30, 45, 60, 90, 120, 135, 150, 180], tan: [-60, -45, -30, 0, 30, 45, 60] };
const paren = (t) => (/^-|dfrac/.test(t) ? `\\left(${t}\\right)` : ` ${t}`);
/** \arcsin(-1/2) yazımı; deg, esas değer. */
const arc = (f, deg) => `\\arc${f}${paren(exactTex(f, deg))}`;
const at = (deg) => (deg < 0 ? `(${deg}^\\circ)` : ` ${deg}^\\circ`);
const pi = (deg) => piTex(deg, 180);
const TRIPLES = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25]];

export default {
  id: 'ters-trigonometrik-fonksiyonlar',
  scenes: {
    pencere: { title: 'Dalgaya pencere aç', initial: { f: 'sin', w: -30, k: 0.5 }, smooth: ['w', 'k'] },
    takas: { title: 'Eksenleri takas et', initial: { f: 'sin', i: 5 } },
    geri: { title: 'Geri sar: hangi açı döner?', initial: { f: 'sin', n: 2 }, smooth: ['n'] },
    kur: { title: 'Açıya ad ver, üçgeni kur', initial: { f: 'sin', p: 1, q: 2 } },
  },
  stops: [
    {
      id: 'pencere', short: 'Esas aralık', title: 'Sinüsü geri almak için pencere seç',
      scene: 'pencere', setup: { f: 'sin', w: -30, k: 0.5 },
      wonder: {
        say: 'Arkadaşın bir açı tuttu, sana yalnız sinüsünü söyledi: $\\dfrac{1}{2}$.',
        ask: 'Açıyı kesin olarak bilebilir misin?',
        options: ['Evet, 30°', 'Hayır; 30° de olur, 150° de', 'Hayır, sinüsten açı bulunmaz'], answer: 1,
        why: 'Aynı yüksekliğe birçok açıda gelinir. Tek cevap için “hangi aralıktan” diye anlaşmak gerekir.',
      },
      mission: {
        say: 'Sarı pencereyi kaydır. Her yükseklik pencerede **tam bir kez** görünmeli.',
        goals: [{ text: '$\\sin$ için böyle bir yer bul; **0°** da pencerede olsun.', done: (s) => s.f === 'sin' && s.w === -90 }, { text: '$\\cos$ için bul; pencerede **eksi açı** olmasın.', done: (s) => s.f === 'cos' && s.w === 0 }],
        hints: ['Sinüsün dipten tepeye tek yönlü çıktığı parçayı çerçevele.', 'Kosinüs tepeden dibe nerede iner?'],
        sample: { f: 'cos', w: 0 },
      },
      story: [
        { say: 'Yükseklik $\\dfrac{1}{2}$: 30°, 150° ve daha niceleri. Geri dönüş tek değil.', set: { f: 'sin', w: 0, k: 0.5 } },
        { say: '0°–180° penceresi olmaz: $\\dfrac{1}{2}$ iki kez var, eksi yükseklikler hiç yok.', set: { k: -0.5 } },
        { say: '$-90^\\circ$ ile $90^\\circ$ arasında sinüs hep artar: her yükseklik bir kez. Cevabı buradan verene **arcsin** denir.', set: { w: -90, k: 0.5 } },
        { say: 'Kosinüs o pencerede aynı değeri iki kez alır; onunki 0° ile 180° arası: **arccos**.', set: { f: 'cos', w: 0, k: -0.5 } },
        { say: 'Tanjantın bir kolu $-90^\\circ$ ile $90^\\circ$ arasında bütün sayıları alır: **arctan**.', set: { f: 'tan', w: -90, k: 1 } },
      ],
      rule: '- $\\arcsin x$: sinüsü $x$ olan ve $\\left[-\\dfrac{\\pi}{2}, \\dfrac{\\pi}{2}\\right]$ aralığındaki açı\n- $\\arccos x$: kosinüsü $x$ olan ve $[0, \\pi]$ aralığındaki açı\n- $\\arctan x$: tanjantı $x$ olan ve $\\left(-\\dfrac{\\pi}{2}, \\dfrac{\\pi}{2}\\right)$ aralığındaki açı\n\n$\\arcsin x$, $\\sin^{-1} x$ diye de yazılır; $\\dfrac{1}{\\sin x}$ demek **değildir**.',
      hook: { icon: '🪟', cue: 'arcsin ve arccos hangi aralıktan cevap verir?', line: 'arcsin sağ yarıdan, arccos üst yarıdan cevap verir.', means: 'Çemberin sağ yarısında yükseklik, üst yarısında yatay uzaklık her değeri bir kez alır. Bu yüzden $\\arcsin$ eksi açı verebilir, $\\arccos$ vermez.' },
      check: (rng) => {
        const f = pick(rng, ['sin', 'cos', 'tan']); const d = pick(rng, MAIN[f].filter((x) => x && x !== 180)); const twin = { sin: 180 - d, cos: -d, tan: d + 180 }[f];
        return quiz(rng, { stem: `$${arc(f, d)}$ ifadesinin değeri kaç radyandır?`, right: rat(d, 180), format: piOpt, wrong: [[rat(twin, 180), `$\\${f}$ değeri aynı, ama ${RANGE[f]} aralığında değil.`], [rat(-d, 180), 'İşarete ve aralığa dikkat.'], [f === 'tan' ? null : rat(90 - d, 180), '$\\arcsin$ ile $\\arccos$ karışmış.'], [rat(d + 180, 180), null], [rat(180 - d, 180), null], [rat(d + 360, 180), 'Bir tur fazla: aralığın dışında.'], [rat(d - 180, 180), null]], first: `$\\${f}$ değeri $${exactTex(f, d)}$ olan ve ${RANGE[f]} aralığındaki açıyı ara.`, solution: [`$\\${f}${at(d)} = ${exactTex(f, d)}$ ve ${say(d)}° aralığın içinde.`, `Değer $${pi(d)}$.`], data: { f, d } });
      },
    },
    {
      id: 'takas', short: 'Tanım ve görüntü', title: 'Eksenler yer değiştirir: girdi oran, çıktı açı',
      scene: 'takas', setup: { f: 'sin', i: 5 },
      wonder: {
        say: 'Hesap makinesine $\\arcsin 2$ yazdın; “hata” verdi.',
        ask: 'Neden?',
        options: ['2 çok büyük bir açı', 'Sinüsü 2 olan açı yok', 'Makine radyanda kalmış'], answer: 1,
        why: '$\\arcsin$’e verilen sayı bir **sinüs değeridir**; o da $-1$ ile 1 arasında olur.',
      },
      mission: {
        say: 'Mavi eğri $\\sin$’in penceresi, yeşil eğri onun $y = x$ aynasındaki görüntüsü. $x$’i değiştir.',
        goals: [{ text: '$\\arccos x = \\dfrac{2\\pi}{3}$ olsun.', done: (s) => s.f === 'cos' && s.i === 4 }, { text: '$\\arcsin x$ **tanımsız** olsun.', done: (s) => s.f === 'sin' && back('sin', INPUT[s.i][0]) === null }],
        hints: ['$\\cos 120^\\circ$ kaç?', '$-1$ ile 1 arasından çık.'],
        sample: { f: 'sin', i: 10 },
      },
      story: [
        { say: '$\\sin 30^\\circ = \\dfrac{1}{2}$: mavi noktada girdi açı, çıktı oran.', set: { f: 'sin', i: 6 } },
        { say: 'Yeşil noktada takas: girdi $\\dfrac{1}{2}$, çıktı $\\dfrac{\\pi}{6}$. Noktanın koordinatları yer değiştirdi.', set: {} },
        { say: 'Sinüsün çıktıları $[-1, 1]$ idi; artık **girdi** onlar. $x = 1{,}25$’te yeşil eğri yok.', set: { i: 10 } },
        { say: '$\\arccos$: girdi yine $[-1, 1]$, çıktı $[0, \\pi]$. $\\arccos\\left(-\\dfrac{1}{2}\\right) = \\dfrac{2\\pi}{3}$, eksi değil.', set: { f: 'cos', i: 4 } },
        { say: '$\\arctan$ her sayıyı alır; çıktısı $\\pm\\dfrac{\\pi}{2}$’ye yaklaşır ama ulaşmaz.', set: { f: 'tan', i: 9 } },
      ],
      rule: '- $\\arcsin$: tanım $[-1, 1]$, görüntü $\\left[-\\dfrac{\\pi}{2}, \\dfrac{\\pi}{2}\\right]$\n- $\\arccos$: tanım $[-1, 1]$, görüntü $[0, \\pi]$\n- $\\arctan$: tanım bütün gerçek sayılar, görüntü $\\left(-\\dfrac{\\pi}{2}, \\dfrac{\\pi}{2}\\right)$\n\n$\\arcsin(-x) = -\\arcsin x$, ama $\\arccos(-x) = \\pi - \\arccos x$.',
      hook: { icon: '🪞', cue: '$\\arcsin$’in içine hangi sayılar yazılır?', line: 'Sinüsün çıktısı, arcsin’in girdisi: $-1$ ile 1 arası.', means: 'Ters fonksiyonda girdi ile çıktı yer değiştirir. Sinüs $-1$ ile 1 arasında değer verdiği için $\\arcsin$ yalnız bu sayıları kabul eder.' },
      check: (rng) => {
        const seg = (a, b) => wrap(`\\left[${a}, ${b}\\right]`);
        if (rng() < 0.5) {
          const [b, c] = until(rng, () => [int(rng, 2, 5), int(rng, -7, 7)], ([, y]) => y); const f = pick(rng, ['sin', 'cos']); const S = (lo, hi) => seg(tex(lo), tex(hi)); const r = (v) => rat(v, b);
          return quiz(rng, { stem: `$f(x) = \\arc${f}(${b}x ${signed(c)})$ fonksiyonunun en geniş **tanım kümesi** aşağıdakilerden hangisidir?`, right: S(r(-1 - c), r(1 - c)), wrong: [[S(r(-1 + c), r(1 + c)), 'Sabit karşıya geçerken işaret değiştirir.'], [S(rat(-1), rat(1)), `$-1$ ile 1 arasında kalması gereken $x$ değil, $${b}x ${signed(c)}$.`], [S(rat(-1 - c), rat(1 - c)), '$x$’in katsayısına bölünmemiş.'], [S(rat(-1, b), rat(1, b)), 'Sabit terim unutulmuş.'], [S(r(-2 - c), r(2 - c)), null]], first: `$-1 \\le ${b}x ${signed(c)} \\le 1$.`, solution: [`$${-1 - c} \\le ${b}x \\le ${1 - c}$.`, `$${tex(r(-1 - c))} \\le x \\le ${tex(r(1 - c))}$.`], data: { kind: 'tanim', f, b, c } });
        }
        const [a, c, f] = until(rng, () => [pick(rng, [1, 2, 3, 4, 6]), pick(rng, [-2, -1, 0, 1, 2]), pick(rng, ['sin', 'cos'])], ([x, y]) => x > 1 || y); const [lo, hi] = f === 'sin' ? [-90, 90] : [0, 180]; const S = (u, v) => seg(piTex(u, 180), piTex(v, 180)); const plus = c ? ` ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : 2}\\pi` : ''; const [l2, h2] = f === 'sin' ? [0, 180] : [-90, 90]; const k = 180 * c;
        return quiz(rng, { stem: `$f(x) = ${a === 1 ? '' : a}\\arc${f} x${plus}$ fonksiyonunun **görüntü kümesi** aşağıdakilerden hangisidir?`, right: S(a * lo + k, a * hi + k), wrong: [[S(a * l2 + k, a * h2 + k), '$\\arcsin$ ile $\\arccos$’un aralıkları karışmış.'], [S(lo + k, hi + k), 'Çarpan aralığı da büyütür.'], [S(a * lo, a * hi), 'Eklenen sayı aralığı kaydırır.'], [S(a * lo - k, a * hi - k), 'Kayma yönü ters.'], [S(2 * a * lo + k, 2 * a * hi + k), null], [S(a * l2 - k, a * h2 - k), null], [S(a * lo + k + 90, a * hi + k + 90), null]], first: `$\\arc${f} x$, ${RANGE[f]} aralığında değer alır.`, solution: [`${a > 1 ? `${a} ile çarp: $${piTex(a * lo, 180)}$ ile $${piTex(a * hi, 180)}$ arası. ` : ''}${c ? `${a > 1 ? 'Sonra' : 'Aralığa'} $${c < 0 ? '-' : ''}${Math.abs(c) === 1 ? '' : 2}\\pi$ ekle.` : 'Kayma yok.'}`, `Görüntü ${S(a * lo + k, a * hi + k)}.`], data: { kind: 'goruntu', f, a, c } });
      },
    },
    {
      id: 'geri', short: 'arcsin(sin θ)', title: 'Geri sarınca hep aynı açı gelmez',
      scene: 'geri', setup: { f: 'sin', n: 2 },
      wonder: {
        say: 'Hesap makinesinde önce $\\sin 150^\\circ$, sonra sonucun $\\arcsin$’ini aldın.',
        ask: 'Ekranda ne yazar?',
        options: ['150°', '30°', '−150°'], answer: 1,
        why: 'Makine yalnız $\\dfrac{1}{2}$’yi gördü; 150°’den geldiğini bilmez. Kendi aralığından cevap verir: 30°.',
      },
      mission: {
        say: 'Lacivert noktayı döndür. Yeşil nokta, aynı değeri veren **izinli yaydaki** açı.',
        goals: [{ text: '$\\arcsin(\\sin\\theta) = 30^\\circ$ olsun, ama $\\theta$ 30° **olmasın**.', done: (s) => s.f === 'sin' && rest(Math.round(s.n), 24) === 10 }, { text: '$\\arccos(\\cos\\theta) = 60^\\circ$ olsun, ama $\\theta$ 60° **olmasın**.', done: (s) => s.f === 'cos' && rest(Math.round(s.n), 24) === 20 }],
        hints: ['Aynı yükseklikteki öteki nokta.', 'Aynı yatay uzaklık, alt yarıda.'],
        sample: { f: 'cos', n: 20 },
      },
      story: [
        { say: '30° zaten izinli yayda: geri sarınca kendisi gelir.', set: { f: 'sin', n: 2 } },
        { say: '150° izinli yayın dışında. Aynı yükseklikten yatay gidince izinli yayda 30°’ye varılır.', set: { n: 10 } },
        { say: '240°: yükseklik eksi. İzinli yaydaki karşılığı $-60^\\circ$.', set: { n: 16 } },
        { say: '$\\arccos$ dikey hizalar: 240° ile aynı yatay uzaklıkta, üst yarıda **120°** var.', set: { f: 'cos', n: 16 } },
        { say: 'Ters sıra sorunsuz: $\\sin(\\arcsin x) = x$. Aralığın içinden çıkan açı değerini hep geri verir.', set: { f: 'sin', n: 4 } },
      ],
      rule: '- $\\sin(\\arcsin x) = x$ ($-1 \\le x \\le 1$)\n- $\\arcsin(\\sin\\theta) = \\theta$ **yalnız** $\\theta \\in \\left[-\\dfrac{\\pi}{2}, \\dfrac{\\pi}{2}\\right]$ ise\n- $\\arccos(\\cos\\theta) = \\theta$ **yalnız** $\\theta \\in [0, \\pi]$ ise\n\nDışarıdaysa aynı değeri veren aralık içi açıyı bul.',
      hook: { icon: '📸', cue: '$\\arcsin(\\sin 150^\\circ)$ neden 150° değil?', line: 'arcsin fotoğrafa bakar: yüksekliği görür, nereden geldiğini görmez.', means: '150° ile 30°’nin yüksekliği aynı. $\\arcsin$ yalnız bu yüksekliği alır ve sağ yarıdaki açıyı söyler.' },
      check: (rng) => {
        const f = pick(rng, ['sin', 'cos', 'tan']); const d = until(rng, () => 10 * int(rng, -17, 36), (x) => { const v = principal(f, x); return Math.abs(x) % 90 !== 0 && v !== x; }); const v = principal(f, d);
        return quiz(rng, { stem: `$\\arc${f}(\\${f}${at(d)})$ kaç derecedir?`, right: v, step: 10, format: (x) => `${say(x)}°`, wrong: [[d, `${say(d)}°, ${RANGE[f]} aralığında değil.`], [-v, 'İşaret: aynı değeri veren açıyı ara.'], [180 - v, f === 'sin' ? 'Aynı yükseklikte ama aralığın dışında.' : null], [90 - v, null], [v + 180, null], [d - 180, null]], first: `Aynı $\\${f}$ değerini veren ve ${RANGE[f]} aralığında olan açı hangisi?`, solution: [{ sin: `$\\sin${at(d)} = \\sin${at(v)}$ (aynı yükseklik).`, cos: `$\\cos${at(d)} = \\cos${at(v)}$ (aynı yatay uzaklık).`, tan: `$\\tan${at(d)} = \\tan${at(v)}$ (yarım tur fark).` }[f], `${say(v)}° aralığın içinde: cevap ${say(v)}°.`], data: { f, d } });
      },
    },
    {
      id: 'ucgen', short: 'Üçgeni kur', title: '“arc” gördün mü: açıya ad ver, üçgen çiz',
      scene: 'kur', setup: { f: 'sin', p: 1, q: 2 },
      wonder: {
        say: '$\\cos\\left(\\arcsin \\dfrac{3}{5}\\right)$ soruluyor.',
        ask: 'Önce açının kaç derece olduğunu bulmak gerekir mi?',
        options: ['Evet, başka yolu yok', 'Hayır, üçgen yeter'], answer: 1,
        why: '$\\arcsin \\dfrac{3}{5}$, sinüsü $\\dfrac{3}{5}$ olan açının **adıdır**. Karşı 3, hipotenüs 5; komşu 4 çıkar, kosinüs $\\dfrac{4}{5}$.',
      },
      mission: {
        say: '“arc”ın içindeki kesir iki kenarı verir; üçüncüyü Pisagor tamamlar.',
        goals: [{ text: '$\\theta = \\arctan \\dfrac{3}{4}$ üçgenini kur. Hipotenüs kaç?', done: (s) => s.f === 'tan' && s.p === 3 && s.q === 4 }, { text: '$\\theta = \\arccos \\dfrac{5}{13}$ üçgenini kur. Karşı kenar kaç?', done: (s) => s.f === 'cos' && s.p === 5 && s.q === 13 }],
        hints: ['Tanjant: karşı bölü komşu.', 'Kosinüs: komşu bölü hipotenüs.'],
        sample: { f: 'cos', p: 5, q: 13 },
      },
      story: [
        { say: '$\\theta = \\arcsin \\dfrac{3}{5}$: karşı kenar 3, hipotenüs 5.', set: { f: 'sin', p: 3, q: 5 } },
        { say: 'Pisagor: komşu $\\sqrt{25 - 9} = 4$. Artık her oran okunur: $\\cos\\theta = \\dfrac{4}{5}$, $\\tan\\theta = \\dfrac{3}{4}$.', set: {} },
        { say: '$\\arctan 2 = \\arctan \\dfrac{2}{1}$: karşı 2, komşu 1, hipotenüs $\\sqrt{5}$.', set: { f: 'tan', p: 2, q: 1 } },
        { say: '$\\arcsin \\dfrac{4}{3}$ kurulamaz: karşı kenar hipotenüsten uzun olamaz. Tanım kümesi burada da çıktı.', set: { f: 'sin', p: 4, q: 3 } },
        { say: 'Üçgenin öteki dar açısının kosinüsü de $\\dfrac{3}{5}$. İki dar açının toplamı 90°: $\\arcsin x + \\arccos x = \\dfrac{\\pi}{2}$.', set: { f: 'sin', p: 3, q: 5 } },
      ],
      rule: '- $\\arcsin \\dfrac{a}{b}$: karşı $a$, hipotenüs $b$\n- $\\arccos \\dfrac{a}{b}$: komşu $a$, hipotenüs $b$\n- $\\arctan \\dfrac{a}{b}$: karşı $a$, komşu $b$\n\nÜçüncü kenarı Pisagor’dan bul. İçerideki sayı eksiyse işareti esas aralıktan koy. Ayrıca $\\arcsin x + \\arccos x = \\dfrac{\\pi}{2}$.',
      hook: { icon: '🏷️', cue: '$\\cos(\\arcsin a)$ nasıl bulunur?', line: '“arc” bir isim etiketi: açının adı bu, üçgenini çiz.', means: 'Açının kaç derece olduğunu bilmek gerekmez. Etiketteki oran iki kenarı söyler; istenen oran üçgenden okunur.' },
      check: (rng) => {
        const [o, a, h] = pick(rng, TRIPLES); const f = pick(rng, ['sin', 'cos', 'tan']); const R = { sin: rat(o, h), cos: rat(a, h), tan: rat(o, a), cot: rat(a, o) }; const g = pick(rng, ['sin', 'cos', 'tan', 'cot'].filter((x) => x !== f && !(f === 'tan' && x === 'cot'))); const inv = (r) => rat(r.d, r.n);
        return quiz(rng, { stem: `$\\${g}\\left(\\arc${f} ${tex(R[f])}\\right)$ ifadesinin değeri kaçtır?`, right: R[g], wrong: [[inv(R[g]), 'Oran ters kurulmuş.'], [R[f], 'Bu, verilen oran.'], [R[{ sin: 'cos', cos: 'sin', tan: 'sin', cot: 'cos' }[g]], 'Yanlış kenar okunmuş.'], [R.tan, null], [R.cot, null], [rat(h - o, h), null], [rat(o, a + h), null]], first: `Açıya $\\theta$ de: $\\${f}\\theta = ${tex(R[f])}$. Üçgenini çiz.`, solution: [`Kenarlar: karşı ${o}, komşu ${a}, hipotenüs ${h}.`, `$\\${g}\\theta = ${tex(R[g])}$.`], data: { f, g, x: R[f].n / R[f].d } });
      },
    },
  ],
  patterns: [
    {
      id: 'deger', title: 'Esas değerleri topla', exam: 'AYT',
      see: '“$\\arcsin\\left(-\\dfrac{1}{2}\\right) + \\arccos\\left(-\\dfrac{1}{2}\\right)$ işleminin sonucu”',
      move: 'Her birini kendi aralığından yaz; sonra topla.',
      trap: '$\\arccos$’a eksi girince eksi açı yazmak. $\\arccos(-x) = \\pi - \\arccos x$.',
      make: (rng) => {
        const [A, B, s] = until(rng, () => [0, 1].map(() => { const f = pick(rng, ['sin', 'cos', 'cos', 'tan']); return [f, pick(rng, MAIN[f])]; }).concat([rng() < 0.6 ? 1 : -1]), ([[f, a], [g, b]]) => (f !== g) && a && b && (exactTex(f, a).startsWith('-') || exactTex(g, b).startsWith('-'))); const v = A[1] + s * B[1]; const slip = ([f, d]) => (f === 'cos' && d > 90 ? d - 180 : d);
        return quiz(rng, { stem: `$${arc(...A)} ${s < 0 ? '-' : '+'} ${arc(...B)}$ işleminin sonucu kaç radyandır?`, right: rat(v, 180), format: piOpt, wrong: [[rat(slip(A) + s * slip(B), 180), '$\\arccos$ eksi açı vermez; $\\pi - \\arccos x$ yazılır.'], [rat(A[1] - s * B[1], 180), 'İşlem işaretine dikkat.'], [rat(Math.abs(A[1]) + s * Math.abs(B[1]), 180), 'Eksi girdinin işareti düşmüş.'], [rat(v + 30, 180), null], [rat(v - 30, 180), null], [rat(v + 60, 180), null], [rat(v + 90, 180), null]], first: 'İki değeri ayrı ayrı, kendi aralığından yaz.', solution: [`$${arc(...A)} = ${pi(A[1])}$, $${arc(...B)} = ${pi(B[1])}$.`, `Sonuç $${pi(v)}$.`], data: { A, B, s } });
      },
    },
    {
      id: 'bilesik', title: 'İçerideki oran eksi ya da kök çıkıyor', exam: 'AYT',
      see: '“$\\tan\\left(\\arccos\\left(-\\dfrac{2}{3}\\right)\\right)$ kaçtır?”',
      move: 'Üçgeni işaretsiz kur. Sonra açının bölgesine bakıp işareti koy.',
      trap: '$\\arccos$’un eksi girdide **II. bölge** açısı verdiğini unutmak.',
      make: (rng) => {
        const [f, p, q, neg] = until(rng, () => [pick(rng, ['sin', 'cos', 'tan']), int(rng, 1, 5), int(rng, 2, 6), rng() < 0.6], ([t, x, y]) => gcd(x, y) === 1 && (t === 'tan' ? x !== y : x < y)); const [o, a, h] = build({ f, p, q }); const S = { sin: [o, h], cos: [a, h], tan: [o, a], cot: [a, o] }; const g = pick(rng, ['sin', 'cos', 'tan', 'cot'].filter((x) => x !== f && !(f === 'tan' && x === 'cot')));
        const minus = neg && { sin: { cos: false, tan: true, cot: true }, cos: { sin: false, tan: true, cot: true }, tan: { sin: true, cos: false } }[f][g]; const T = (k, m) => wrap(`${m ? '-' : ''}${quotTex(...S[k])}`); const x = `${neg ? '-' : ''}\\dfrac{${p}}{${q}}`; const where = neg ? { sin: 'IV. bölge tarafında (eksi açı)', cos: 'II. bölgede', tan: 'IV. bölge tarafında (eksi açı)' }[f] : 'I. bölgede';
        return quiz(rng, { stem: `$\\${g}\\left(\\arc${f}${neg ? `\\left(${x}\\right)` : ` ${x}`}\\right)$ ifadesinin değeri kaçtır?`, right: T(g, minus), wrong: [[T(g, !minus), `Açı ${where}; $\\${g}$ orada ${minus ? 'eksi' : 'artı'}.`], ...shuffle(rng, ['sin', 'cos', 'tan', 'cot']).filter((k) => k !== g).map((k) => [T(k, minus), 'Yanlış kenarlar okunmuş.']), [T(g === 'sin' ? 'cos' : 'sin', !minus), null]], first: `$\\theta = \\arc${f}${neg ? `\\left(${x}\\right)` : ` ${x}`}$ de; açı hangi bölgede?`, solution: [`İşaretsiz üçgen: karşı $${rootTex(o)}$, komşu $${rootTex(a)}$, hipotenüs $${rootTex(h)}$.`, `$\\theta$ ${where}: $\\${g}\\theta = ${minus ? '-' : ''}${quotTex(...S[g])}$.`], data: { f, g, x: ((neg ? -1 : 1) * p) / q } });
      },
    },
    {
      id: 'geri-sar', title: 'arccos(cos 7π/6) gibi geri sarmalar', exam: 'AYT',
      see: '“$\\arccos\\left(\\cos\\dfrac{7\\pi}{6}\\right)$ ifadesinin değeri”',
      move: 'Açı esas aralıkta mı? Değilse aynı değeri veren aralık içi açıyı yaz.',
      trap: 'İki fonksiyonu “birbirini götürür” deyip silmek.',
      make: (rng) => {
        const f = pick(rng, ['sin', 'cos', 'tan']); const d = until(rng, () => pick(rng, [30, 45, 36, 40]) * int(rng, -8, 16), (x) => x % 90 !== 0 && principal(f, x) !== x && Math.abs(x) < 660); const v = principal(f, d);
        return quiz(rng, { stem: `$\\arc${f}\\left(\\${f}${d < 0 ? `\\left(${pi(d)}\\right)` : ` ${pi(d)}`}\\right)$ ifadesinin değeri kaç radyandır?`, right: rat(v, 180), format: piOpt, wrong: [[rat(d, 180), `Bu açı ${RANGE[f]} aralığında değil.`], [rat(-v, 180), 'İşarete dikkat.'], [rat(180 - v, 180), null], [rat(v + 180, 180), null], [rat(90 - v, 180), null], [rat(rest(d), 180), 'Esas ölçü yetmez; esas **aralık** gerekir.'], [rat(v - 90, 180), null]], first: `Aralık: ${RANGE[f]}.`, solution: [`$\\${f}${d < 0 ? `\\left(${pi(d)}\\right)` : ` ${pi(d)}`} = \\${f}${v < 0 ? `\\left(${pi(v)}\\right)` : ` ${pi(v)}`}$.`, `$${pi(v)}$ aralığın içinde.`], data: { f, d } });
      },
    },
    {
      id: 'tanim', title: 'Tanım kümesindeki tam sayılar', exam: 'AYT',
      see: '“$f(x) = \\arcsin\\left(\\dfrac{2x - 1}{5}\\right)$ fonksiyonunun tanım kümesinde kaç tam sayı vardır?”',
      move: 'İçeriyi $-1$ ile 1 arasına koy, eşitsizliği çöz.',
      trap: 'Uçları atmak: $\\arcsin 1$ ve $\\arcsin(-1)$ tanımlıdır.',
      make: (rng) => {
        const [a, b, c] = until(rng, () => [int(rng, 1, 4), int(rng, -7, 7), int(rng, 2, 13)], ([x, y, z]) => y && 2 * z > x * 2); const f = pick(rng, ['sin', 'cos']); const L = range(-40, 40).filter((x) => Math.abs(a * x + b) <= c); const right = L.length; const [lo, hi] = [rat(-c - b, a), rat(c - b, a)]; const open = L.filter((x) => Math.abs(a * x + b) < c).length;
        return quiz(rng, { stem: `$f(x) = \\arc${f}\\left(\\dfrac{${coef(a, 'x')} ${signed(b)}}{${c}}\\right)$ fonksiyonunun en geniş tanım kümesinde kaç **tam sayı** vardır?`, right, valid: (v) => v >= 0, wrong: [[open, 'Uçlar da tanım kümesinde.'], [2 * c + 1, a > 1 ? `$x$’in katsayısı ${a}; bölmeyi unutma.` : null], [right + 1, null], [right + 2, null], [Math.max(0, right - 2), null], [L.filter((x) => x > 0).length, 'Yalnız pozitifler sayılmış.']], first: `$-1 \\le \\dfrac{${coef(a, 'x')} ${signed(b)}}{${c}} \\le 1$.`, solution: [`$-${c} \\le ${coef(a, 'x')} ${signed(b)} \\le ${c}$.`, `$${tex(lo)} \\le x \\le ${tex(hi)}$: ${right} tam sayı (${right > 3 ? `${say(L[0])}, …, ${say(L.at(-1))}` : L.map((x) => say(x)).join(', ')}).`], data: { a, b, c } });
      },
    },
    {
      id: 'denklem', title: 'x, “arc”ın içinde', exam: 'AYT',
      see: '“$\\arcsin x = \\arccos \\dfrac{3}{5}$ olduğuna göre $x$ kaçtır?”',
      move: 'İki yana da dıştaki fonksiyonu uygula: $\\arccos u = \\alpha$ ise $u = \\cos\\alpha$.',
      trap: 'Açıyı radyan sayısı gibi $x$’le işleme sokmak.',
      make: (rng) => {
        if (rng() < 0.4) {
          const [o, a, h] = pick(rng, TRIPLES); const [f, g] = pick(rng, [['sin', 'cos'], ['cos', 'sin'], ['tan', 'sin'], ['tan', 'cos'], ['sin', 'tan'], ['cos', 'tan']]); const R = { sin: rat(o, h), cos: rat(a, h), tan: rat(o, a) };
          return quiz(rng, { stem: `$\\arc${f} x = \\arc${g} ${tex(R[g])}$ olduğuna göre, $x$ kaçtır?`, right: R[f], wrong: [[R[g], 'Fonksiyonlar farklı; oranlar da farklı.'], [rat(R[f].d, R[f].n), 'Oran ters.'], [R[['sin', 'cos', 'tan'].find((k) => k !== f && k !== g)], 'Yanlış kenar okunmuş.'], [rat(a, o), null], [rat(h, a), null], [rat(o, a + o), null]], first: `Ortak açıya $\\theta$ de: $\\${g}\\theta = ${tex(R[g])}$, istenen $\\${f}\\theta$.`, solution: [`Kenarlar: karşı ${o}, komşu ${a}, hipotenüs ${h}.`, `$x = \\${f}\\theta = ${tex(R[f])}$.`], data: { kind: 'esit', f, g, v: R[g].n / R[g].d } });
        }
        const [f, d, c, b] = until(rng, () => { const t = pick(rng, ['sin', 'cos', 'tan']); return [t, pick(rng, { sin: [-90, -30, 30, 90], cos: [60, 120, 180, 90], tan: [-45, 45] }[t]), 2 * int(rng, 1, 6), int(rng, -9, 9)]; }, ([, , , y]) => y); const v = Math.round(2 * ratio(f, d)) / 2; const x = v * c - b; const u = tex(rat(2 * v, 2));
        return quiz(rng, { stem: `$\\arc${f}\\left(\\dfrac{x ${signed(b)}}{${c}}\\right) = ${pi(d)}$ olduğuna göre, $x$ kaçtır?`, right: x, wrong: [[-v * c - b, `$\\${f}${at(d)} = ${u}$; işarete dikkat.`], [v * c + b, 'Sabit karşıya geçerken işaret değiştirir.'], [v * c, 'Sabit terim unutulmuş.'], [c - b, null], [x + 2, null], [x - 1, null]], first: `İçerisi $\\${f}${at(d)}$ olmalı.`, solution: [`$\\dfrac{x ${signed(b)}}{${c}} = ${u}$.`, `$x ${signed(b)} = ${v * c}$, $x = ${x}$.`], data: { kind: 'dogru', f, d, b, c } });
      },
    },
  ],
  real: [],
};
