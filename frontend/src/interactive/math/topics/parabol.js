import { coef, int, pick, poly, quiz, say, shuffle, signed, statements, tex, until } from '../make.js';
import { fac } from './ikinci-derece-esitsizlikler.js';

const wrap = (t) => `$${t}$`;
const par = (v) => (v < 0 ? `(${tex(v)})` : tex(v));
const pt = (x, y) => `$(${tex(x)}, ${tex(y)})$`;
const lead = (a) => (a === 1 ? '' : a === -1 ? '-' : tex(a));
/** a(x − r)² + k yazımı. */
export const peak = (a, r, k) => `${lead(a)}${r ? `(x ${signed(-r)})^2` : 'x^2'}${k ? ` ${signed(k)}` : ''}`;
/** a(x − p)(x − q) yazımı; 0 kökü öne yazılır. */
export const split = (a, p, q) => `${lead(a)}${[p, q].sort((u, v) => (u === 0 ? -1 : v === 0 ? 1 : 0)).map(fac).join('')}`;
/** Aynı parabolün üç yazımı ve gösterdikleri noktalar. */
export const forms = ({ p, q, a }) => { const r = (p + q) / 2; const k = a * (r - p) * (r - q); return { r, k, c: a * p * q, genel: poly([a * p * q, -a * (p + q), a]), carpan: split(a, p, q), tepe: peak(a, r, k) }; };
/** Verilen iki köke ya da tepeye uyan parabol ailesi; hedef noktayı yalnız biri tutturur. */
export const FAMILY = {
  kok: { of: (a) => (x) => a * (x + 1) * (x - 3), eq: (a) => split(a, -1, 3), marks: [[-1, 0], [3, 0]], aim: [0, 6], a: -2 },
  tepe: { of: (a) => (x) => a * (x - 2) ** 2 - 3, eq: (a) => peak(a, 2, -3), marks: [[2, -3]], aim: [0, 1], a: 1 },
};
/** Üç kenarı 20 m telle çevrilen bahçe. */
export const area = (x) => x * (20 - 2 * x);

const REGION = ['I. bölge', 'II. bölge', 'III. bölge', 'IV. bölge', 'Kesin bilinemez'];
const plusMinus = (l) => l.map((v) => (v > 0 ? '+' : '−')).join(', ');

export default {
  id: 'parabol',
  scenes: {
    eksen: { title: 'Aynı yükseklikteki iki nokta', initial: { p: 1, q: 5, h: 0 }, smooth: ['p', 'q', 'h'] },
    katsayi: { title: 'a, b, c ne yapar?', initial: { a: 1, b: 0, c: 0 }, smooth: ['a', 'b', 'c'] },
    bicim: { title: 'Tek parabol, üç yazım', initial: { p: 1, q: 5, a: 1, tab: 'carpan' }, smooth: ['p', 'q'] },
    yaz: { title: 'Aileden birini seç', initial: { mod: 'kok', a: 1 }, smooth: ['a'] },
    bahce: { title: 'Duvar kenarındaki bahçe', initial: { x: 1 }, smooth: ['x'] },
    pencere: { title: 'Pencereden bak', initial: { l: -1, r: 4 }, smooth: ['l', 'r'] },
    kopru: { title: 'Köprüde tepeden ölç', initial: { tur: 'kemer', x: 2 }, smooth: ['x'] },
    kose: { title: 'Köşesi eğride gezen dikdörtgen', initial: { tur: 'tek', t: 1 }, smooth: ['t'] },
    dogru: { title: 'Doğruyu parabole yaklaştır', initial: { m: 2, n: 4 }, smooth: ['n'] },
    iz: { title: 'Tepelerin izi', initial: { m: 0, iz: 0 }, smooth: ['m'] },
    gelir: { title: 'Zam yap, geliri izle', initial: { x: 0 }, smooth: ['x'] },
  },
  stops: [
    {
      id: 'simetri', short: 'Tepe ortada', title: 'Tepe, köklerin tam ortasında',
      scene: 'eksen', setup: { p: 1, q: 5, h: 0 },
      wonder: {
        say: 'Bir parabol $x$ eksenini 1’de ve 5’te kesiyor.',
        ask: 'En alçak noktası $x$ kaçken?',
        options: ['2', '3', 'Baş katsayı bilinmeden söylenemez'], answer: 1,
        why: 'Parabol ortasından katlanınca iki yarısı üst üste gelir. Aynı yükseklikteki iki nokta katlama çizgisine eşit uzaktır: 1 ile 5’in ortası 3.',
      },
      mission: {
        say: 'Turuncu çizgiyi kaldır, indir; değdiği iki noktanın ortasına bak.',
        goals: [{ text: 'İki nokta arası **8** birim olsun. Ortası değişti mi?', done: (s) => s.h - forms({ ...s, a: 1 }).k === 16 }, { text: 'Kökleri öyle seç ki tepe $x = 1$’de olsun.', done: (s) => s.p + s.q === 2 }],
        hints: ['Çizgiyi yukarı taşıdıkça noktalar açılır.', 'Kökler 1’den eşit uzakta: 0 ile 2 ya da $-1$ ile 3.'],
        sample: { p: -1, q: 3, h: 0 },
      },
      story: [
        { say: 'Çizgi $x$ ekseninde: değdiği noktalar kökler, 1 ve 5. Ortası 3.', set: { p: 1, q: 5, h: 0 } },
        { say: 'Çizgi 12’ye çıktı: noktalar $-1$ ve 7. Ortası **yine 3**.', set: { h: 12 } },
        { say: 'Çizgi indikçe iki nokta birbirine yaklaşır, $-4$’te birleşir: tepe $(3, -4)$.', set: { h: -4 } },
        { say: 'Demek ki tepe köklerin ortasında: $r = \\dfrac{x_1 + x_2}{2}$. Yüksekliği için $x = 3$ yazarsın.', set: { h: 0 } },
        { say: 'Kökler toplamı $-\\dfrac{b}{a}$ idi; yarısı $r = -\\dfrac{b}{2a}$. $x^2 - 6x + 5$ için $r = \\dfrac{6}{2} = 3$. Kök olmasa da bu geçerli.', set: {} },
      ],
      rule: '$f(x) = ax^2 + bx + c$ için simetri ekseni $x = r$:\n\n- $r = \\dfrac{x_1 + x_2}{2} = -\\dfrac{b}{2a}$, tepe $T(r, f(r))$\n- $f(m) = f(n)$ ve $m \\ne n$ ise $r = \\dfrac{m + n}{2}$.',
      hook: { icon: '🦋', cue: 'Tepenin $x$’i nasıl bulunur?', line: 'Kelebeği katla: kanat uçlarının ortası gövde.', means: 'Aynı yükseklikteki iki nokta kanat uçlarıdır; katlama çizgisi, yani tepe, tam ortadadır. Uçlar kök olmak zorunda değil.' },
      check: (rng) => {
        const kind = pick(rng, ['oteki', 'formul', 'esit']);
        if (kind === 'oteki') { const [r, p] = until(rng, () => [int(rng, -5, 7), int(rng, -9, 9)], ([u, v]) => u !== v && u && v && 2 * u - v); const q = 2 * r - p; return quiz(rng, { stem: `Simetri ekseni $x = ${r}$ doğrusu olan bir parabolün $x$ eksenini kestiği noktalardan biri $(${p}, 0)$ olduğuna göre, diğer noktanın apsisi kaçtır?`, right: q, wrong: [[-p, 'Simetri $y$ eksenine göre değil.'], [(r + p) / 2, 'Ortası verilmiş; öteki uç isteniyor.'], [2 * p - r, 'Eksen ile kök yer değiştirmiş.'], [r + Math.abs(p), null], [q + 2, null]], first: `$${r}$, iki kökün ortası.`, solution: [`$\\dfrac{${p} + x}{2} = ${r}$: $x = ${2 * r} ${signed(-p)} = ${q}$.`], data: { kind, r, p } }); }
        if (kind === 'formul') { const [a, r, c] = until(rng, () => [pick(rng, [1, 2, 3, -1, -2]), int(rng, -5, 6), int(rng, -9, 12)], ([, y, z]) => y && z); const b = -2 * a * r; const src = poly([c, b, a]); return quiz(rng, { stem: `$f(x) = ${src}$ parabolünün simetri ekseni $x = r$ doğrusudur. Buna göre $r$ kaçtır?`, right: r, wrong: [[-r, 'Formülde eksi var: $r = -\\dfrac{b}{2a}$.'], [2 * r, 'Paydadaki 2 unutulmuş; o, kökler toplamı.'], [a !== 1 ? a * r : null, 'Baş katsayıya bölünmemiş.'], [c, null], [b, null]], first: '$r = -\\dfrac{b}{2a}$.', solution: [`$a = ${a}$, $b = ${b}$: $r = -\\dfrac{${b}}{2 \\cdot ${par(a)}} = ${r}$.`], data: { kind, src } }); }
        const [m, n, s] = until(rng, () => [int(rng, -8, 6), int(rng, -4, 11), int(rng, -9, 12)], ([x, y, z]) => x < y && ![x, y].includes(z) && 2 * z !== x + y && x + y); const t = m + n - s;
        return quiz(rng, { stem: `$f(x) = ax^2 + bx + c$ fonksiyonu için $f(${m}) = f(${n})$ olduğuna göre, $f(${s}) = f(t)$ eşitliğini sağlayan ve $${s}$ sayısından farklı olan $t$ kaçtır?`, right: t, wrong: [[-s, 'Eksen $x = 0$ değil.'], [(m + n) / 2, 'Bu, simetri ekseninin yeri.'], [m + n, null], [n - m + s, null], [t + 1, null], [t - 2, null]], first: `Eksen $${m}$ ile $${n}$ sayılarının ortası.`, solution: [`$${m} ${signed(n)} = ${s} + t$: aynı yükseklikteki çiftlerin toplamı hep aynı.`, `$t = ${m + n} ${signed(-s)} = ${t}$.`], data: { kind, m, n, s } });
      },
    },
    {
      id: 'katsayi', short: 'a, b, c işaretleri', title: 'Grafiğe bak, üç işareti söyle',
      scene: 'katsayi', setup: { a: 1, b: 0, c: 0 },
      wonder: {
        say: '$y = ax^2 + bx + c$ parabolünün yalnız resmi var, sayı yok.',
        ask: '$c$’nin işareti resmin neresinden okunur?',
        options: ['Kolların yönünden', '$y$ eksenini kestiği yerden', 'Tepenin yerinden'], answer: 1,
        why: '$x = 0$ yazınca $ax^2$ ile $bx$ kaybolur, yalnız $c$ kalır: $f(0) = c$.',
      },
      mission: {
        say: 'Yeşil çizgi, parabolün $y$ eksenini geçerkenki yönü.',
        goals: [{ text: 'Kollar **aşağı**, $c > 0$ ve tepe $y$ ekseninin **sağında** olsun.', done: (s) => s.a < 0 && s.c > 0 && s.b > 0 }, { text: '$a$, $b$, $c$ **üçü de negatif** olsun. Tepe nerede?', done: (s) => s.a < 0 && s.b < 0 && s.c < 0 }],
        hints: ['Tepe sağdaysa parabol $y$ eksenini tırmanarak geçer.', 'Üç düğmeyi de eksiye al; tepe hangi yana kaydı?'],
        sample: { a: -1, b: -3, c: -1 },
      },
      story: [
        { say: '$y = x^2$: tepe orijinde.', set: { a: 1, b: 0, c: 0 } },
        { say: '**$c$**: $x = 0$’da yalnız $c$ kalır. Parabol $y$ eksenini 2’de kesiyor.', set: { c: 2 } },
        { say: '**$a$**: $x$ büyüdükçe $x^2$ ötekileri bastırır; kolların yönünü $a$ belirler.', set: { a: -1 } },
        { say: '**$b$**: $x$ sıfıra çok yakınken $x^2$ ihmal edilecek kadar küçük; parabol $y = bx + c$ doğrusu gibi. $b > 0$: $y$ eksenini **tırmanarak** geçer.', set: { a: 1, b: 3, c: 1 } },
        { say: '$b < 0$: **inerek** geçer. Kollar yukarıyken iniyorsa dip daha ileride: tepe sağda. $a$ ile $b$ zıtsa sağda, aynıysa solda.', set: { b: -3 } },
      ],
      rule: 'Resimden işaret okuma:\n\n- $a$: kollar yukarı ise $+$, aşağı ise $-$\n- $c$: $y$ eksenini kestiği yer\n- $b$: $y$ eksenini tırmanarak geçiyorsa $+$, inerek geçiyorsa $-$\n\nTepeden de okunur: $r = -\\dfrac{b}{2a}$. $a$ ile $b$ aynı işaretliyse tepe solda, zıtsa sağda.',
      hook: { icon: '🚲', cue: 'Grafikten $b$’nin işareti nasıl okunur?', line: 'y eksenini geçerken yokuş yukarıysan b artı.', means: '$x = 0$ yakınında $x^2$ çok küçüktür; parabol orada $y = bx + c$ doğrusuna benzer ve eğimi $b$’dir.' },
      check: (rng) => {
        if (rng() < 0.65) {
          const [a, r, k] = until(rng, () => [pick(rng, [0.4, 0.6, 0.9, -0.4, -0.6, -0.9]), pick(rng, [-2.4, -2, -1.6, -1.2, 1.2, 1.6, 2, 2.4]), pick(rng, [-3.4, -2.6, -1.8, 1.8, 2.6, 3.4])], ([x, y, z]) => { const c = x * y * y + z; return Math.abs(c) >= 0.9 && Math.abs(c) <= 4; }); const f = (x) => a * (x - r) ** 2 + k; const S = [a, -2 * a * r, f(0)]; const flip = (...at) => plusMinus(S.map((v, i) => (at.includes(i) ? -v : v)));
          return quiz(rng, {
            stem: 'Şekilde $y = ax^2 + bx + c$ parabolü verilmiştir. Buna göre $a$, $b$ ve $c$ sayılarının işaretleri sırasıyla aşağıdakilerden hangisidir?', right: plusMinus(S),
            wrong: [[flip(1), `$y$ eksenini ${S[1] > 0 ? 'tırmanarak' : 'inerek'} geçiyor: $b ${S[1] > 0 ? '>' : '<'} 0$.`], [flip(0), 'Kolların yönüne bak.'], [flip(2), '$y$ eksenini kestiği yer eksenin üstünde mi, altında mı?'], [flip(0, 1), 'Kolların yönüne bak; $b$ de buna göre değişir.'], [flip(1, 2), null]],
            figure: { x: [-5, 5], y: [-5, 5], xTickStep: 100, yTickStep: 100, xLabel: 'x', yLabel: 'y', height: 260, items: [{ type: 'fn', f, color: 'blue', width: 3.4 }, { type: 'point', x: 0, y: f(0), color: 'blue', r: 4.5 }], ariaLabel: `Kolları ${a > 0 ? 'yukarı' : 'aşağı'}, tepesi y ekseninin ${r > 0 ? 'sağında' : 'solunda'}, y eksenini ${f(0) > 0 ? 'x ekseninin üstünde' : 'x ekseninin altında'} kesen parabol` },
            first: 'Kollar, $y$ eksenini kestiği yer, orada tırmanıyor mu?', solution: [`Kollar ${a > 0 ? 'yukarı: $a > 0$' : 'aşağı: $a < 0$'}. $y$ eksenini ${f(0) > 0 ? 'üstte kesiyor: $c > 0$' : 'altta kesiyor: $c < 0$'}.`, `Orada ${S[1] > 0 ? 'tırmanıyor: $b > 0$' : 'iniyor: $b < 0$'}.`], data: { kind: 'isaret', P: [-1, 0, 2].map((x) => [x, f(x)]) },
          });
        }
        const [a, b, c] = [pick(rng, [1, -1]), pick(rng, [1, -1]), pick(rng, [1, -1, 0])]; const C = c || -a; const sure = a * C < 0; const right = !sure ? 5 : -b * a > 0 ? (a < 0 ? 1 : 4) : (a < 0 ? 2 : 3); const sg = (n, v) => `$${n} ${v > 0 ? '>' : '<'} 0$`;
        return quiz(rng, { stem: `$y = ax^2 + bx + c$ parabolünde ${sg('a', a)}, ${sg('b', b)} ve ${sg('c', C)} olduğuna göre, parabolün tepe noktası hangi bölgededir?`, right, wrong: [1, 2, 3, 4, 5].filter((v) => v !== right).map((v) => [v, v === 5 ? `$c$ ile $a$ zıt işaretli: tepe $x$ ekseninin ${a > 0 ? 'altında' : 'üstünde'} kalmak zorunda.` : !sure ? '$b^2 - 4ac$’nin işareti belli değil; tepe eksenin üstünde de altında da olabilir.' : '$r = -\\dfrac{b}{2a}$’nın işaretine ve kolların yönüne bak.']), valid: (v) => v >= 1 && v <= 5, format: (v) => REGION[v - 1], first: '$r = -\\dfrac{b}{2a}$: tepe sağda mı, solda mı?', solution: [`$a$ ile $b$ ${a * b > 0 ? 'aynı' : 'zıt'} işaretli: tepe ${a * b > 0 ? 'solda' : 'sağda'}.`, sure ? `Parabol $y$ eksenini ${C > 0 ? 'üstte' : 'altta'} kesiyor ve kollar ${a > 0 ? 'yukarı; dip ondan da aşağıda' : 'aşağı; tepe ondan da yukarıda'}: ${REGION[right - 1]}.` : `Kollar ${a > 0 ? 'yukarı' : 'aşağı'}, $y$ eksenini ${C > 0 ? 'üstte' : 'altta'} kesiyor; tepe eksenin iki yanında da olabilir.`], data: { kind: 'bolge', s: [a, b, C] } });
      },
    },
    {
      id: 'bicim', short: 'Üç yazım', title: 'Aynı parabol, üç yazım: soruya göre seç',
      scene: 'bicim', setup: { p: 1, q: 5, a: 1, tab: 'carpan' },
      wonder: {
        say: '$x^2 - 6x + 5$, $(x - 1)(x - 5)$ ve $(x - 3)^2 - 4$ aynı parabol.',
        ask: '“En küçük değeri kaçtır?” sorusunun cevabı hangisinde **hazır** duruyor?',
        options: ['$x^2 - 6x + 5$', '$(x - 1)(x - 5)$', '$(x - 3)^2 - 4$'], answer: 2,
        why: 'Kare en az 0 olur; o an geriye $-4$ kalır. En küçük değer $-4$, $x = 3$’te.',
      },
      mission: {
        say: 'Üç düğme aynı parabolün üç yazımı. Seçtiğin yazım hangi noktayı gösteriyor?',
        goals: [{ text: 'Tepe biçimine geç, tepeyi $(2, -1)$ yap.', done: (s) => s.tab === 'tepe' && s.a === 1 && s.p === 1 && s.q === 3 }, { text: 'Genel biçime geç: parabol $y$ eksenini **8**’de kessin, tepe $x = 3$’te olsun.', done: (s) => s.tab === 'genel' && s.a * s.p * s.q === 8 && s.p + s.q === 6 }],
        hints: ['Kökler 2’den eşit uzakta, araları 2 birim.', 'Çarpımları 8, toplamları 6 olan iki kök.'],
        sample: { tab: 'genel', p: 2, q: 4, a: 1 },
      },
      story: [
        { say: '**Çarpan biçimi** $(x - 1)(x - 5)$: kökler hazır, 1 ve 5.', set: { p: 1, q: 5, a: 1, tab: 'carpan' } },
        { say: '**Tepe biçimi**: köklerin ortası 3, $f(3) = 2 \\cdot (-2) = -4$. Yazım $(x - 3)^2 - 4$; tepe hazır.', set: { tab: 'tepe' } },
        { say: '**Genel biçim** $x^2 - 6x + 5$: $y$ eksenini 5’te keser; sabit terim hazır.', set: { tab: 'genel' } },
        { say: 'Soru kök diyorsa çarpan, en büyük ya da en küçük diyorsa tepe, $y$ ekseni diyorsa genel biçim.', set: { tab: 'tepe' } },
        { say: 'Baş katsayı üçünde de aynıdır, başa yazılır: $-(x - 3)^2 + 4$, $-(x - 1)(x - 5)$, $-x^2 + 6x - 5$.', set: { a: -1 } },
      ],
      rule: '- Genel: $ax^2 + bx + c$ → $y$ eksenini $c$’de keser.\n- Çarpan: $a(x - x_1)(x - x_2)$ → kökler $x_1$, $x_2$.\n- Tepe: $a(x - r)^2 + k$ → tepe $(r, k)$; $a > 0$ ise en küçük değer $k$, $a < 0$ ise en büyük değer $k$.',
      hook: { icon: '🪪', cue: 'Parabolün üç yazımı neyi hazır verir?', line: 'Üç kimlik, tek kişi: genel → c, çarpan → kökler, kare → tepe.', means: 'Üçü de aynı eğri; açılmış, çarpanlara ayrılmış ve kareye tamamlanmış hâlleri. Biri istenen bilgiyi hesapsız gösterir.' },
      check: (rng) => {
        const kind = pick(rng, ['carpan', 'genel', 'uzaklik', 'y']); const a = pick(rng, [1, 1, 2, -1, -2]);
        if (kind === 'carpan' || kind === 'genel') {
          const [r, d] = until(rng, () => [int(rng, -4, 6), int(rng, 1, 4)], ([x, y]) => x && x !== y && x !== -y); const [p, q, k] = [r - d, r + d, -a * d * d]; const src = kind === 'carpan' ? split(a, p, q) : poly([a * p * q, -a * (p + q), a]);
          return quiz(rng, { stem: `$f(x) = ${src}$ fonksiyonunun en ${a > 0 ? 'küçük' : 'büyük'} değeri kaçtır?`, right: k, wrong: [[r, `Bu, tepenin apsisi. Değer $f(${r})$.`], [a * p * q, 'Bu $f(0)$: $y$ eksenini kestiği yer.'], [-k, 'İşarete dikkat: tepe eksenin öbür yanında.'], [a !== 1 && a !== -1 ? -d * d * Math.sign(a) : null, 'Baş katsayı unutulmuş.'], [k + a, null], [k - 2 * a, null]], first: kind === 'carpan' ? 'Kökler hazır; ortasını al.' : 'Önce tepenin apsisi: $r = -\\dfrac{b}{2a}$.', solution: [kind === 'carpan' ? `Köklerin ortası $\\dfrac{${p} ${signed(q)}}{2} = ${r}$.` : `$r = -\\dfrac{b}{2a} = ${r}$.`, `$f(${r}) = ${k}$.`], data: { kind: 'uc', src } });
        }
        if (kind === 'uzaklik') { const [r, d] = [int(rng, -6, 6), int(rng, 1, 5)]; const k = -a * d * d; const src = peak(a, r, k); return quiz(rng, { stem: `$y = ${src}$ parabolünün $x$ eksenini kestiği iki nokta arasındaki uzaklık kaç birimdir?`, right: 2 * d, valid: (v) => v > 0, wrong: [[d, 'Bu, tepeden bir köke uzaklık.'], [d * d, 'Karekök almayı unuttun.'], [2 * d * d, null], [2 * Math.abs(r), 'Eksenin yeri uzaklığı değiştirmez.'], [2 * d + 1, null], [2 * d + 2, null]], first: '$y = 0$ yaz, kareyi yalnız bırak.', solution: [`$${r ? `(x ${signed(-r)})^2` : 'x^2'} = ${d * d}$: $${r ? `x ${signed(-r)}` : 'x'} = \\pm ${d}$.`, `Kökler $${r - d}$ ve $${r + d}$, uzaklık ${2 * d}.`], data: { kind, src } }); }
        const [r, k] = until(rng, () => [int(rng, -5, 5), int(rng, -9, 9)], ([x, y]) => x && y); const src = peak(a, r, k); const c = a * r * r + k; return quiz(rng, { stem: `$y = ${src}$ parabolü $y$ eksenini hangi noktada keser?`, right: pt(0, c), wrong: [[pt(0, k), `$k$ tepenin yüksekliği; $x = 0$ yazınca kare 0 olmaz.`], [pt(r, k), 'Bu, tepe noktası.'], [pt(0, a * r * r), `$${signed(k)}$ unutulmuş.`], [pt(0, -a * r * r + k), 'Karenin sonucu eksi olmaz.'], [pt(c, 0), 'Koordinatların sırası ters.'], [pt(0, a * r + k), 'Kare alınmamış.']], first: '$x = 0$ yaz.', solution: [`$${lead(a) ? `${tex(a)} \\cdot ` : ''}${par(-r)}^2 ${signed(k)} = ${c}$.`], data: { kind, src } });
      },
    },
    {
      id: 'yaz', short: 'Denklemi yaz', title: 'Verilene göre biçim, son nokta a’yı bulur',
      scene: 'yaz', setup: { mod: 'kok', a: 1 },
      wonder: {
        say: 'Bir parabolün kökleri $-1$ ve 3.',
        ask: 'Bu bilgiyle kaç parabol çizilebilir?',
        options: ['Bir', 'İki', 'Sonsuz'], answer: 2,
        why: '$y = a(x + 1)(x - 3)$; her $a \\ne 0$ için kökler aynı. Hangisi olduğunu bir nokta daha söyler.',
      },
      mission: {
        say: 'Soluk eğriler aynı ailenin öteki üyeleri. $a$ ile turuncu noktadan geçeni bul.',
        goals: [{ text: '**İki kök** ailesinden doğru üyeyi seç.', done: (s) => s.mod === 'kok' && s.a === FAMILY.kok.a }, { text: '**Tepe** ailesinden doğru üyeyi seç.', done: (s) => s.mod === 'tepe' && s.a === FAMILY.tepe.a }],
        hints: ['$x = 0$ yazınca $a \\cdot 1 \\cdot (-3)$; bu 6 olmalı.', '$x = 0$ yazınca $4a - 3$; bu 1 olmalı.'],
        sample: { mod: 'tepe', a: 1 },
      },
      story: [
        { say: 'Kökler belliyse çarpan biçimi: $y = a(x + 1)(x - 3)$. Tek bilinmeyen $a$.', set: { mod: 'kok', a: 1 } },
        { say: '$a$ değişince eğri gerilir ya da ters döner; kökler kıpırdamaz.', set: { a: -1 } },
        { say: '$(0, 6)$ üstünde olmalı: $a \\cdot 1 \\cdot (-3) = 6$, $a = -2$.', set: { a: -2 } },
        { say: 'Tepe $(2, -3)$ belliyse tepe biçimi: $y = a(x - 2)^2 - 3$.', set: { mod: 'tepe', a: 2 } },
        { say: '$(0, 1)$ üstünde olmalı: $4a - 3 = 1$, $a = 1$. Her seferinde bir bilinmeyen, bir denklem.', set: { a: 1 } },
      ],
      rule: '1. Verilene bak: iki kök → $a(x - x_1)(x - x_2)$; tepe → $a(x - r)^2 + k$.\n2. Kalan noktayı yerine yaz, $a$’yı bul.\n\n$x$ eksenine $x = r$’de **teğet** ise $k = 0$: $y = a(x - r)^2$. Özel nokta yoksa genel biçim ve üç denklem.',
      hook: { icon: '🔧', cue: 'Parabolün denklemi nasıl yazılır?', line: 'Verilen neyse o biçim; a’yı son nokta bulur.', means: 'Doğru biçim iki bilinmeyeni baştan yok eder. Geriye yalnız eğrinin ne kadar gerildiği, yani $a$ kalır.' },
      check: (rng) => {
        const kind = pick(rng, ['kok', 'tepe', 'teget']); const a = pick(rng, [1, 2, -1, -2, 3]);
        if (kind === 'kok') { const [p, q, s] = until(rng, () => [int(rng, -4, 3), int(rng, -2, 6), int(rng, -4, 6)], ([x, y, z]) => x < y && x && y && z && ![x, y].includes(z) && z !== x + y); const f = (x) => a * (x - p) * (x - q); return quiz(rng, { stem: `Bir parabol $x$ eksenini ${pt(p, 0)} ve ${pt(q, 0)} noktalarında, $y$ eksenini ${pt(0, f(0))} noktasında kesiyor. Bu parabol $(${s}, n)$ noktasından geçtiğine göre, $n$ kaçtır?`, right: f(s), wrong: [[a !== 1 ? f(s) / a : null, `Baş katsayı 1 alınmış; ${pt(0, f(0))} onu belirler.`], [-f(s), null], [a * (s + p) * (s + q), 'Kök $p$ ise çarpan $x - p$.'], [f(0), 'Bu $f(0)$.'], [f(s) + a, null], [f(s) - 2, null]], first: `$y = a${split(1, p, q)}$.`, solution: [`$x = 0$: $a \\cdot ${par(-p)} \\cdot ${par(-q)} = ${f(0)}$, $a = ${a}$.`, `$n = ${a === 1 ? '' : a === -1 ? '-1 \\cdot ' : `${a} \\cdot `}${par(s - p)} \\cdot ${par(s - q)} = ${f(s)}$.`], data: { P: [[p, 0], [q, 0], [0, f(0)]], s } }); }
        const [r, k, m, s] = until(rng, () => [int(rng, -4, 5), kind === 'teget' ? 0 : int(rng, -7, 8), int(rng, -4, 6), int(rng, -5, 7)], ([x, y, z, w]) => x && z !== x && w !== x && w !== z && w !== 2 * x - z && (kind === 'teget' || y) && Math.abs(w - x) < 5); const f = (x) => a * (x - r) ** 2 + k;
        return quiz(rng, { stem: kind === 'teget' ? `$x$ eksenine ${pt(r, 0)} noktasında **teğet** olan bir parabol ${pt(m, f(m))} noktasından geçiyor. Bu parabol $(${s}, n)$ noktasından da geçtiğine göre, $n$ kaçtır?` : `Tepe noktası ${pt(r, k)} olan bir parabol ${pt(m, f(m))} noktasından geçiyor. Bu parabol $(${s}, n)$ noktasından da geçtiğine göre, $n$ kaçtır?`, right: f(s), wrong: [[a !== 1 ? (s - r) ** 2 + k : null, 'Baş katsayı 1 alınmış; verilen nokta onu belirler.'], [k ? a * (s - r) ** 2 : null, 'Tepenin ordinatı eklenmemiş.'], [a * (s + r) ** 2 + k, `Tepe apsisi $${r}$ ise kare $(x ${signed(-r)})^2$.`], [f(m), null], [f(s) + a, null], [f(s) - 3, null]], first: `$y = a(x ${signed(-r)})^2${k ? ` ${signed(k)}` : ''}$.`, solution: [`${pt(m, f(m))}: $${(m - r) ** 2 === 1 ? '' : (m - r) ** 2}a${k ? ` ${signed(k)}` : ''} = ${f(m)}$, $a = ${a}$.`, `$n = ${a === 1 ? '' : `${a} \\cdot `}${par(s - r)}^2${k ? ` ${signed(k)}` : ''} = ${f(s)}$.`], data: { P: [[r, k], [m, f(m)], [2 * r - m, f(m)]], s } });
      },
    },
    {
      id: 'enbuyuk', short: 'En büyük, en küçük', title: 'Sıfır olduğu iki yerin ortasında zirve var',
      scene: 'bahce', setup: { x: 1 },
      wonder: {
        say: '20 metre tel var. Bir kenarı duvar olan dikdörtgen bahçenin **üç** kenarı bu telle çevrilecek.',
        ask: 'En büyük bahçe hangisi?',
        options: ['Üç kenarı eşit: yaklaşık 6,7 m', 'Duvara dik kenarlar 5 m, karşı kenar 10 m', 'Hepsinin alanı aynı; tel aynı'], answer: 1,
        why: '$5 \\cdot 10 = 50$ m². Üç kenar eşit olsaydı yaklaşık 44,4 m² olurdu. Neden 5 olduğunu parabol söyler.',
      },
      mission: {
        say: 'Duvara dik kenarı ($x$) değiştir. Alttaki grafik alanı çiziyor.',
        goals: [{ text: 'Alanı **42 m²** yap. İkinci bir $x$ daha var mı?', done: (s) => area(s.x) === 42 }, { text: 'Alanı **en büyük** yap.', done: (s) => s.x === 5 }],
        hints: ['$3 \\cdot 14$ ya da $7 \\cdot 6$.', 'Aynı alanı veren iki $x$’in ortasını dene.'],
        sample: { x: 5 },
      },
      story: [
        { say: '$x = 1$: karşı kenar $20 - 2 = 18$. Uzun ve dar; alan 18.', set: { x: 1 } },
        { say: '$x = 3$: $3 \\cdot 14 = 42$.', set: { x: 3 } },
        { say: '$x = 7$: $7 \\cdot 6 = 42$. Başka bahçe, **aynı alan**.', set: { x: 7 } },
        { say: 'Aynı alanı veren iki değerin ortası 5: zirve orada. $5 \\cdot 10 = 50$ m².', set: { x: 5 } },
        { say: 'Çizmeden: $A = x(20 - 2x)$ ifadesinin kökleri 0 ve 10. Ortası 5, en büyük alan $A(5) = 50$. Parantezi açmaya gerek yok.', set: {} },
      ],
      rule: '1. Değişen şeye $x$ de, sorulanı $x$ ile yaz.\n2. İfade ikinci dereceden ise kökleri bul, **ortasını** al: $x = r$.\n3. $r$’yi yerine koy. $a < 0$ ise en büyük, $a > 0$ ise en küçük değer.\n\nBelli bir aralık verildiyse önce $r$ o aralıkta mı bak; değilse uçlara bak.',
      hook: { icon: '⛰️', cue: 'En büyük alan hangi $x$’te?', line: 'Alan iki uçta sıfır; zirve tam ortada.', means: 'Bahçe çok dar olunca da çok yassı olunca da alan 0’a iner. Parabol simetrik olduğundan en yüksek yer iki sıfırın ortasıdır.' },
      check: (rng) => {
        const kind = pick(rng, ['cit', 'fiyat', 'top']);
        if (kind === 'cit') { const k = int(rng, 3, 13); const L = 4 * k; return quiz(rng, { stem: `Bir kenarı duvar olan dikdörtgen biçiminde bir bahçenin duvar dışındaki **üç** kenarına toplam ${L} metre tel çekilecektir. Bu bahçenin alanı **en çok** kaç metrekare olabilir?`, right: 2 * k * k, wrong: [[k * k, 'Dört kenar da telle çevrilmiş gibi.'], [L % 3 === 0 ? (L / 3) ** 2 : null, 'Üç kenarı eşit almak en büyük alanı vermez.'], [4 * k * k, null], [k * (2 * k - 1), null], [2 * k * k + k, null], [2 * k * k - 2, null]], valid: (v) => v > 0, first: `Duvara dik kenar $x$: alan $x(${L} - 2x)$.`, solution: [`Kökler 0 ve ${L / 2}; ortası ${k}.`, `$${k} \\cdot (${L} - ${2 * k}) = ${k} \\cdot ${2 * k} = ${2 * k * k}$.`], data: { kind, L } }); }
        if (kind === 'fiyat') { const [p, k, z] = until(rng, () => [5 * int(rng, 4, 12), pick(rng, [2, 3, 4, 5]), int(rng, 3, 15)], ([x, , y]) => y < x); const n = k * (p + 2 * z); return quiz(rng, { stem: `Tanesi ${p} TL’den günde ${n} adet satılan bir ürünün fiyatı her 1 TL artırıldığında günlük satış ${k} adet azalıyor. Günlük gelirin **en yüksek** olması için ürünün fiyatı kaç TL olmalıdır?`, right: p + z, wrong: [[z, 'Bu, yapılacak artış; fiyat istenmiş.'], [p + 2 * z, 'Bu fiyatta satış 0 olur.'], [p, 'Fiyatı artırınca gelir artıyor; dene.'], [p + z + 5, null], [p + z - 2, null], [p + z + 3, null]], valid: (v) => v > 0, first: `$x$ TL artış: $(${p} + x)(${n} - ${k}x)$.`, solution: [`Kökler $-${p}$ ve $\\dfrac{${n}}{${k}} = ${n / k}$; ortası ${z}.`, `Fiyat $${p} + ${z} = ${p + z}$ TL.`], data: { kind, p, n, k } }); }
        const [m, h] = [int(rng, 1, 5), 5 * int(rng, 1, 9)]; const v = 10 * m; return quiz(rng, { stem: `Yerden ${h} metre yüksekten yukarı atılan bir topun $t$ saniye sonraki yüksekliği $h(t) = -5t^2 + ${v}t + ${h}$ metredir. Topun çıktığı **en büyük** yükseklik kaç metredir?`, right: 5 * m * m + h, valid: (x) => x > 0, wrong: [[5 * m * m, 'Başlangıç yüksekliği eklenmemiş.'], [m, 'Bu, zirveye varma süresi.'], [v + h, null], [h, 'Bu, atıldığı yükseklik.'], [5 * m * m + h + 5, null], [10 * m * m + h, null]], first: `Zirve $t = -\\dfrac{${v}}{2 \\cdot (-5)}$ anında.`, solution: [`$t = ${m}$ saniye.`, `$h(${m}) = -5 \\cdot ${m * m} + ${v} \\cdot ${m} + ${h} = ${5 * m * m + h}$.`], data: { kind, v, h } });
      },
    },
  ],
  patterns: [
    {
      id: 'esit-deger', title: 'f(m) = f(n) verilmiş', exam: 'AYT',
      see: '“$f(x) = x^2 + bx + c$ için $f(-1) = f(7)$ olduğuna göre $b$ kaçtır?”',
      move: 'İki $x$’in ortası simetri ekseni: $\\dfrac{m + n}{2} = -\\dfrac{b}{2a}$.',
      trap: '$f(m)$ ile $f(n)$’yi açıp uzun denklem kurmak; $c$ zaten sadeleşir.',
      make: (rng) => {
        const [m, n, a] = until(rng, () => [int(rng, -7, 5), int(rng, -3, 9), pick(rng, [1, 1, 2, 3, -1])], ([x, y]) => x < y && x + y); const b = -a * (m + n); const c = int(rng, 1, 9);
        return quiz(rng, {
          stem: `$b$ bir gerçel sayı olmak üzere, $f(x) = ${coef(a, 'x^2')} + bx + ${c}$ fonksiyonu için $f(${m}) = f(${n})$ olduğuna göre, $b$ kaçtır?`, right: b,
          wrong: [[-b, 'Formüldeki eksi unutulmuş.'], [a !== 1 && a !== -1 ? -(m + n) : null, 'Baş katsayı hesaba katılmamış.'], [(b / 2) % 1 === 0 ? b / 2 : null, 'Ortalama alınmış ama 2 ile çarpılmamış.'], [m + n + c, null], [b + 1, null], [b - 2, null]],
          first: `Eksen: $\\dfrac{${m} ${signed(n)}}{2}$.`, solution: [`$-\\dfrac{b}{${2 * a}} = \\dfrac{${m + n}}{2}$.`, `$b = ${b}$. $c = ${c}$ bilgisi hiç gerekmedi.`], data: { a, c, m, n },
        });
      },
    },
    {
      id: 'aralik', title: 'Kapalı aralıkta en büyük, en küçük', exam: 'AYT',
      see: '“$[-1, 4]$ aralığında $f(x) = x^2 - 4x + 1$’in alabileceği en büyük ve en küçük değerlerin toplamı”',
      move: 'Tepe aralıkta mı bak. Aralıktaysa üç değere (tepe, iki uç), değilse yalnız iki uca bak.',
      trap: 'Yalnız uçları yerine yazmak; dip ya da zirve arada kalabilir.',
      make: (rng) => {
        const [a, r, k, m, w] = until(rng, () => [pick(rng, [1, 1, -1, 2]), int(rng, -3, 5), int(rng, -6, 6), int(rng, -5, 4), int(rng, 3, 6)], ([, y, , u, v]) => y && y !== u && y !== u + v && y > u - 3 && y < u + v + 3); const M = m + w; const f = (x) => a * (x - r) ** 2 + k; const inn = r > m && r < M; const all = [f(m), f(M), ...(inn ? [k] : [])]; const [lo, hi] = [Math.min(...all), Math.max(...all)]; const src = poly([a * r * r + k, -2 * a * r, a]); const sum = rng() < 0.6;
        const join = (x, y) => (sum ? x + y : Math.abs(x - y)); return quiz(rng, {
          stem: `$[${m}, ${M}]$ aralığında tanımlı $f(x) = ${src}$ fonksiyonunun alabileceği en büyük ve en küçük değerlerin ${sum ? 'toplamı' : 'farkı'} kaçtır?`, right: join(hi, lo),
          wrong: [[join(f(m), f(M)), inn ? 'Yalnız uçlara bakılmış; tepe aralığın içinde.' : null], [!inn ? join(k, a > 0 ? hi : lo) : null, 'Tepe aralığın dışında; o değer hiç alınmaz.'], [hi, 'Bu, en büyük değer.'], [lo, 'Bu, en küçük değer.'], [join(hi, lo) + 1, null], [join(hi, lo) - 2, null]],
          first: `Tepe $x = ${r}$; $[${m}, ${M}]$ içinde mi?`, solution: [`$f(${m}) = ${f(m)}$, $f(${M}) = ${f(M)}$${inn ? `, tepe $f(${r}) = ${k}$` : '; tepe aralığın dışında'}.`, `En büyük ${say(hi)}, en küçük ${say(lo)}: ${sum ? 'toplam' : 'fark'} ${say(join(hi, lo))}.`], data: { src, m, M, sum },
        });
      },
    },
    {
      id: 'grafik-yorum', title: 'Grafikten a + b + c ve benzerleri', exam: 'AYT',
      see: 'Kökleri görünen bir parabol; “$a + b + c > 0$, $b^2 - 4ac > 0$ … hangileri doğrudur?”',
      move: 'İfadeyi değer olarak oku: $a + b + c = f(1)$, $a - b + c = f(-1)$, $4a + 2b + c = f(2)$. Sonra grafikte o $x$’e bak.',
      trap: '$a$, $b$, $c$’yi tek tek bulmaya çalışmak.',
      make: (rng) => {
        const all = (a, p, q) => { const f = (x) => a * (x - p) * (x - q); const [b, c] = [-a * (p + q), a * p * q]; const side = (v) => (v > 0 ? 'üstünde' : 'altında'); const at = (x) => `$x = ${x}$’de grafik eksenin ${side(f(x))}.`; return [
          ['a + b + c > 0', f(1), `Bu $f(1)$; ${at(1)}`], ['a - b + c < 0', -f(-1), `Bu $f(-1)$; ${at(-1)}`], ['4a + 2b + c > 0', f(2), `Bu $f(2)$; ${at(2)}`], ['a \\cdot c < 0', -a * c, `Kökler ${p * q < 0 ? 'zıt' : 'aynı'} işaretli; çarpımları $\\dfrac{c}{a}$.`],
          ['a \\cdot b > 0', a * b, `Tepe $y$ ekseninin ${p + q > 0 ? 'sağında: $a$ ile $b$ zıt işaretli' : 'solunda: $a$ ile $b$ aynı işaretli'}.`], ['b^2 - 4ac > 0', 1, 'Grafik ekseni iki noktada kesiyor.'], ['c > 0', c, `$y$ eksenini ${c > 0 ? 'üstte' : 'altta'} kesiyor.`]]; };
        const [a, p, q, L] = until(rng, () => { const u = pick(rng, [1, -1]); const v = int(rng, -4, 2); const w = int(rng, 0, 5); return [u, v, w, v < w ? shuffle(rng, all(u, v, w)).slice(0, 3) : []]; }, ([, u, v, l]) => l.length === 3 && u && v && u + v && v - u >= 2 && l.every(([, t]) => t !== 0) && l.some(([, t]) => t > 0) && l.some(([, t]) => t < 0));
        const h = (q - p) / 2; const A = (a * 3.6) / (h * h); const f = (x) => A * (x - p) * (x - q);
        return statements(rng, {
          stem: 'Şekilde $y = ax^2 + bx + c$ parabolü verilmiştir. Buna göre', items: L.map(([t, v, why]) => [wrap(t), v > 0, why]), ask: 'ifadelerinden hangileri doğrudur?',
          figure: { x: [Math.min(p, -1) - 1.5, Math.max(q, 2) + 1.5], y: [-4.6, 4.6], xTickStep: 1, yTickStep: 100, xLabel: 'x', yLabel: 'y', height: 260, items: [{ type: 'fn', f, color: 'blue', width: 3.4 }, { type: 'point', x: p, y: 0, color: 'blue', r: 4.5 }, { type: 'point', x: q, y: 0, color: 'blue', r: 4.5 }], ariaLabel: `Kolları ${a > 0 ? 'yukarı' : 'aşağı'}, x eksenini ${say(p)} ve ${say(q)} noktalarında kesen parabol` },
          first: '$a + b + c$, $x = 1$ yazınca çıkan sayıdır.', data: { P: [[p, 0], [q, 0], [(p + q) / 2, f((p + q) / 2)]], items: L.map(([t]) => t) },
        });
      },
    },
    {
      id: 'ucgen', title: 'Eksenleri kestiği noktalarla üçgen', exam: 'AYT',
      see: '“$y = x^2 - 2x - 8$ parabolünün eksenleri kestiği $A$, $B$, $C$ noktalarını köşe kabul eden üçgenin alanı”',
      move: 'Taban kökler arası uzaklık, yükseklik $|c|$: alan $\\dfrac{|x_1 - x_2| \\cdot |c|}{2}$.',
      trap: 'Kökleri toplamak. Taban, **farklarıdır**.',
      make: (rng) => {
        const [a, p, q] = until(rng, () => [pick(rng, [1, 1, 2, -1, -2]), int(rng, -7, 5), int(rng, -2, 8)], ([, x, y]) => x < y && x && y && Math.abs(x * y) < 30); const c = a * p * q; const right = ((q - p) * Math.abs(c)) / 2; const src = poly([c, -a * (p + q), a]);
        return quiz(rng, {
          stem: `$y = ${src}$ parabolü $x$ eksenini $A$ ve $B$, $y$ eksenini $C$ noktasında kesiyor. Buna göre $ABC$ üçgeninin alanı kaç birimkaredir?`, right, valid: (v) => v > 0,
          wrong: [[2 * right, 'Yarısı alınmamış.'], [(Math.abs(p + q) * Math.abs(c)) / 2, 'Taban köklerin toplamı değil, aralarındaki uzaklık.'], [(q - p) * Math.abs(c) === right ? null : ((Math.abs(p) + Math.abs(q)) * Math.abs(c)) / 2, 'İki kök de aynı yandaysa uzaklık farktır.'], [right + 3, null], [right + Math.abs(c), null], [right / 2, null], [right + 1, null]],
          first: 'Kökler tabanı, $f(0)$ yüksekliği verir.', solution: [`$${split(a, p, q)} = 0$: kökler $${p}$ ve $${q}$, uzaklık ${q - p}.`, `$C(0, ${c})$. Alan $\\dfrac{${q - p} \\cdot ${Math.abs(c)}}{2} = ${tex(right)}$.`], data: { src },
        });
      },
    },
    {
      id: 'tepe-kosul', title: 'Tepe bir doğrunun üstünde', exam: 'AYT',
      see: '“$y = x^2 - 2mx + 9$ parabolünün tepe noktası $x$ ekseni üzerindedir” ya da “… $y = 2x - 1$ doğrusu üzerindedir”.',
      move: 'Tepeyi $m$ cinsinden yaz: $r = -\\dfrac{b}{2a}$, $k = f(r)$. Sonra koşula koy.',
      trap: '“$x$ ekseni üzerinde” sözünü $r = 0$ sanmak. $x$ ekseninde **ordinat** 0’dır.',
      make: (rng) => {
        const kind = pick(rng, ['x', 'y', 'dogru', 'dogru']);
        if (kind === 'x') { const n = int(rng, 2, 11); return quiz(rng, { stem: `$m$ pozitif bir gerçel sayı olmak üzere, $y = x^2 - 2mx + ${n * n}$ parabolünün tepe noktası $x$ ekseni üzerindedir. Buna göre $m$ kaçtır?`, right: n, valid: (v) => v > 0, wrong: [[2 * n, 'Orta terim zaten $2m$.'], [n * n, 'Karekök alınmamış.'], [n / 2, null], [n + 1, null], [n + 2, null]], first: 'Tepe eksendeyse ifade tam karedir.', solution: [`$r = m$, $k = ${n * n} - m^2 = 0$.`, `$m^2 = ${n * n}$ ve $m > 0$: $m = ${n}$.`], data: { src: `x^2 - 2mx + ${n * n}`, line: '0', pos: true } }); }
        if (kind === 'y') { const [p, c, a] = [int(rng, -9, 9) || 4, int(rng, -8, 8) || 5, pick(rng, [1, 2, -1])]; const src = `${coef(a, 'x^2')} + (m ${signed(-p)})x ${signed(c)}`; return quiz(rng, { stem: `$y = ${src}$ parabolünün tepe noktası $y$ ekseni üzerinde olduğuna göre, $m$ kaçtır?`, right: p, wrong: [[-p, 'İşaret ters: orta katsayı 0 olmalı.'], [c, 'Sabit terim tepeyi yana kaydırmaz.'], [0, 'Sıfır olan $m$ değil, $x$’in katsayısı.'], [p + 2 * a, null], [p - 1, null]], first: '$y$ ekseninde apsis 0: $r = 0$.', solution: [`$x$’in katsayısı 0 olmalı: $m ${signed(-p)} = 0$, $m = ${p}$.`], data: { src, axis: true } }); }
        const [r, u, v] = until(rng, () => [int(rng, -4, 5), pick(rng, [1, 2, -1, 3, -2]), int(rng, -5, 6)], ([x, , z]) => x && z); const m = r * r + u * r + v; const src = `x^2 ${signed(-2 * r)}x + m`; const line = `${coef(u, 'x')} ${signed(v)}`;
        return quiz(rng, { stem: `$y = ${src}$ parabolünün tepe noktası $y = ${line}$ doğrusu üzerinde olduğuna göre, $m$ kaçtır?`, right: m, wrong: [[u * r + v, `Bu, tepenin ordinatı; $m - ${r * r}$ buna eşit.`], [u * r + v - r * r, 'İşlem ters yönde yapılmış.'], [r * r + v, 'Doğruda apsis yerine konmamış.'], [m + u, null], [m - 1, null], [m + 2, null]], first: `$r = ${r}$; tepe $(${r}, m - ${r * r})$.`, solution: [`Doğruda $x = ${r}$: $y = ${u * r + v}$.`, `$m - ${r * r} = ${u * r + v}$, $m = ${m}$.`], data: { src, line } });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0080', stop: 'simetri', first: 'Dıştan başla: $f(u) = 2$, $f(u) = 1$, $f(u) = 0$ için $u$ kaç olabilir?', steps: ['I: $f(u) = 2$ yalnız $u = 1$ için. $f(x) = 1$: 1 yüksekliğindeki çizgi parabolü eksenin iki yanında **2** noktada keser.', 'II: $f(u) = 1$ için iki $u$ var, ikisi de 0 ile 2 arasında. Her biri $f(x) = u$ için 2 çözüm verir: 4 çözüm.', 'III: $f(u) = 0$ için $u = 0$ ya da $u = 2$. $f(x) = 0$’dan 2, $f(x) = 2$’den 1 çözüm: 3 çözüm.', 'Tam iki çözümü olan yalnız I.'] },
    { code: 'AYT_Sayisal-0082', stop: 'katsayi', first: '$y = 6$ doğrusuna tek noktada değiyor: $A$ tepe noktası.', steps: ['Tepe 6 yüksekliğinde, $B$ ile $C$ daha aşağıda: kollar aşağı, $a < 0$.', '$A$, $y$ ekseninin solunda: $-\\dfrac{b}{2a} < 0$, $a$ ile $b$ aynı işaretli: $b < 0$.', '$C$ sağda ve 1 yüksekliğinde; parabol tepeden $C$’ye inerken $y$ eksenini 1’in üstünde geçer: $c > 0$.', 'İşaretler $-, -, +$.'] },
    { code: 'AYT_Sayisal-0083', stop: 'katsayi', first: 'Her grafik için $a$, $c$ ve tepenin yanını oku; sonra çarp.', steps: ['I: kollar yukarı $a > 0$, altta kesiyor $c < 0$, tepe sağda $b < 0$. Çarpım pozitif.', 'II: kollar aşağı $a < 0$, üstte kesiyor $c > 0$, tepe sağda $b > 0$. Çarpım negatif.', 'III: kollar yukarı $a > 0$, üstte kesiyor $c > 0$, tepe solda $b > 0$. Çarpım pozitif.', 'I ve III olabilir.'] },
    { code: 'AYT_Sayisal-0081', stop: 'bicim', first: 'Çarpan biçiminde kökler hazır; $y$ eksenini kestiği yer $f(0) = x_1 \\cdot x_2$.', steps: ['$A(x_1, 0)$ ve $B(0, x_1 x_2)$ orijine eşit uzakta: $x_1 = x_1 x_2$, $x_2 = 1$.', 'Tepe $x = \\dfrac{3}{5}$’te, köklerin ortası: $x_1 + x_2 = \\dfrac{6}{5}$, $x_1 = \\dfrac{1}{5}$.', '$\\dfrac{x_2}{x_1} = 5$.'] },
    { code: 'AYT_Sayisal-0085', stop: 'yaz', first: 'Simetri ekseni $y$ ekseni, kökler arası 2: kökler $\\pm 1$. $y = a(x^2 - 1)$ yaz.', steps: ['1 yukarı kayınca kökler $\\pm 5$: $a(25 - 1) + 1 = 0$, $a = -\\dfrac{1}{24}$.', '2 yukarı kaymış hâli: $-\\dfrac{x^2 - 1}{24} + 2 = 0$, $x^2 = 49$.', 'Kökler $\\pm 7$, uzaklık 14.'] },
  ],
};
