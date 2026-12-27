import { coef, int, pick, quiz, range, rat, shuffle, signed, tex, until } from '../make.js';

/** px + qy + c → KaTeX. */
function lin([p, q, c]) {
  const out = [];
  if (p) out.push(coef(p, 'x'));
  if (q) out.push(out.length ? `${q > 0 ? '+' : '-'} ${coef(Math.abs(q), 'y')}` : coef(q, 'y'));
  if (c || !out.length) out.push(out.length ? signed(c) : tex(c));
  return out.join(' ');
}
const plus = (u, v, k = 1) => u.map((x, i) => x + k * v[i]);
const at = (t, [x, y]) => t[0] * x + t[1] * y + t[2];
/** Bölge, örnek nokta ve o bölgede işareti belli olan ifadeler. */
const ZONES = [
  ['$x < 0 < y$', [-3, 2], [[1, -1, 0], [-1, 1, 0], [1, 0, 0], [0, 1, 0], [1, -2, 0]]],
  ['$x < y < 0$', [-5, -2], [[1, -1, 0], [1, 1, 0], [1, 0, 0], [0, 1, 0], [-1, 1, 0]]],
  ['$0 < x < y$', [2, 5], [[1, -1, 0], [1, 1, 0], [-1, 1, 0], [0, -1, 0], [1, -2, 0]]],
  ['$1 < x < 4$', [2, 0], [[1, 0, -1], [1, 0, -4], [1, 0, -6], [1, 0, 3], [-1, 0, 0], [2, 0, -9]]],
  ['$-2 < x < 3$', [1, 0], [[1, 0, 2], [1, 0, -3], [1, 0, -5], [1, 0, 4], [2, 0, 5]]],
];
/** x − c biçimi (c kesir olabilir). */
const away = (c) => { const v = rat(-(c.n ?? c), c.d ?? 1); return v.n ? `x ${signed(v)}` : 'x'; };
const total = (s) => Math.abs(s.x - s.a) + Math.abs(s.x - s.b);

export default {
  id: 'mutlak-deger',
  scenes: {
    uzaklik: { title: 'Aynı uzaklıkta kaç nokta var?', initial: { a: 3, d: 4, x: 3, seen: {} } },
    katlama: { title: 'Eksi tarafı katla', initial: { a: 3, x: 1, fold: 0 }, smooth: ['fold', 'x'] },
    bant: { title: 'Merkez ve yarıçap', initial: { a: 9, r: 5, lo: 11, hi: 15, out: false } },
    toplam: { title: 'İki ev arasında yürüyüş', initial: { a: 2, b: 8, x: 0 }, smooth: ['x'] },
  },
  stops: [
    {
      id: 'uzaklik', short: 'Uzaklık', title: 'Mutlak değer uzaklık ölçer, yön sormaz',
      scene: 'uzaklik', setup: { a: 3, d: 4, x: 3, seen: {} },
      wonder: {
        say: 'Durak 3. kilometrede. Ali duraktan 4 km uzakta.',
        ask: 'Ali kaçıncı kilometrede?',
        options: ['Kesinlikle 7', '7 ya da −1', 'Kesinlikle −1'], answer: 1,
        why: '“4 km uzakta” yönü söylemez. Sağda 7, solda −1 var. Mutlak değerli denklem bu yüzden iki kök verir.',
      },
      mission: {
        say: 'Turuncu yolcuyu sürükle. Mor ayraç durakla yolcu arasını ölçüyor.',
        goals: [{ text: 'Durağa tam **4** uzaklıkta bir yer bul.', done: (s) => Object.keys(s.seen).length >= 1 }, { text: '4 uzaklıktaki **öbür** yeri de bul.', done: (s) => Object.keys(s.seen).length >= 2 }],
        hints: ['3’ten sağa 4 adım say.', 'Aynı adımı sola say.'],
        sample: { x: -1, seen: { 7: 1, '-1': 1 } },
      },
      story: [
        { say: '$|x - 3|$: $x$ ile 3 arasındaki uzaklık. Yolcu 3’te, uzaklık 0.', set: { a: 3, d: 4, x: 3, seen: {} } },
        { say: 'Sağa 4: $x = 7$.', set: { x: 7, seen: { 7: 1 } } },
        { say: 'Sola 4: $x = -1$. $|{-1} - 3| = |{-4}| = 4$. Uzaklık eksi olmaz.', set: { x: -1, seen: { 7: 1, '-1': 1 } } },
        { say: 'İki kök durağa göre simetrik. Toplamları durağın iki katı: $7 + (-1) = 2 \\cdot 3$.', set: {} },
        { say: '$|x + 2| = 5$ ise durak nerede? $x + 2 = x - (-2)$: durak **$-2$**. Kökler 3 ve $-7$.', set: { a: -2, d: 5, x: 3, seen: { 3: 1, '-7': 1 } } },
      ],
      rule: '$|x - a|$: $x$ ile $a$ arasındaki uzaklık.\n\n$|x - a| = d$ ve $d > 0$ ise $x = a + d$ veya $x = a - d$.\n- $d = 0$: tek kök.\n- $d < 0$: kök yok, uzaklık eksi olamaz.',
      hook: { icon: '📏', cue: '|x − a| = d neden iki kök verir?', line: 'Metre yön bilmez.', means: 'Metre yalnız ne kadar uzak olduğunu söyler. Aynı uzaklık sağda da solda da vardır; iki kök buradan gelir.' },
      check: (rng) => {
        const [m, p, q] = until(rng, () => [pick(rng, [1, 1, 2, 3]), int(rng, -9, 6), int(rng, -4, 12)], ([k, u, v]) => u < v && (k * (u + v)) % 2 === 0 && u !== 0 && v !== 0 && u + v !== 0); const n = (m * (p + q)) / 2; const k = (m * (q - p)) / 2; const kind = pick(rng, ['toplam', 'carpim', 'kucuk']); const right = kind === 'toplam' ? p + q : kind === 'carpim' ? p * q : p;
        return quiz(rng, {
          stem: `$|${coef(m, 'x')} ${signed(-n)}| = ${k}$ denkleminin ${kind === 'toplam' ? 'köklerinin toplamı' : kind === 'carpim' ? 'köklerinin çarpımı' : 'küçük kökü'} kaçtır?`, right,
          wrong: [[kind === 'kucuk' ? q : q, kind === 'kucuk' ? 'Bu büyük kök.' : 'Yalnız bir kökü aldın; uzaklık iki yöne de olur.'], [-right, 'Merkezin işaretine bak: $|x + a|$ ifadesinde merkez $-a$’dır.'], [kind === 'toplam' ? n * 2 : kind === 'carpim' ? p + q : p + 1, kind === 'toplam' && m > 1 ? `$x$’in katsayısı ${m}: sonunda bölmeyi unutma.` : null], [kind === 'kucuk' ? -q : q - p, null]],
          first: 'İçi $+$ ve $-$ alarak iki denklem yaz.',
          solution: [`$${coef(m, 'x')} ${signed(-n)} = ${k}$ ise $x = ${q}$.`, `$${coef(m, 'x')} ${signed(-n)} = ${-k}$ ise $x = ${p}$.`, `Cevap $${right}$.`],
          lab: m === 1 && Math.abs(n) <= 5 && k <= 8 && p >= -10 && q <= 10 ? { scene: 'uzaklik', state: { a: n, d: k, x: q, seen: { [q]: 1, [p]: 1 } } } : undefined, data: { m, n, k, kind },
        });
      },
    },
    {
      id: 'katlama', short: 'Çubukları kır', title: 'İçi eksiyse, kâğıdı eksenden katla',
      scene: 'katlama', setup: { a: 3, x: 1, fold: 0 },
      wonder: {
        say: 'Öğretmen soruyor: $x < 3$ olduğunu biliyoruz.',
        ask: '$|x - 3|$ neye eşit?',
        options: ['$x - 3$', '$3 - x$', '$x + 3$'], answer: 1,
        why: '$x = 1$ dene: $|1 - 3| = 2$. $x - 3 = -2$ olmaz, $3 - x = 2$ olur. İçi eksiyse işaretini çeviririz.',
      },
      mission: {
        say: 'Çizgi $y = x - 3$. Kırmızı kısım eksenin altında. **Katla** düğmesiyle mutlak değeri al, noktayı sürükle.',
        goals: [{ text: 'Katla; içi **eksi** olan bir $x$’te dur.', done: (s) => s.fold === 1 && s.x < s.a }, { text: 'Katlı hâlde, sonucu içiyle **aynı** kalan bir $x$ seç.', done: (s) => s.fold === 1 && s.x > s.a }],
        hints: ['3’ün solunda $x - 3$ eksidir.', '3’ün sağına geç: katlanan bir şey yok.'],
        sample: { fold: 1, x: 5 },
      },
      story: [
        { say: '$y = x - 3$. 3’ün solunda sonuç eksi, sağında artı.', set: { a: 3, x: 1, fold: 0 } },
        { say: '$x = 1$: içi $-2$. Mutlak değer uzaklıktır, eksi olamaz.', set: { x: 1, fold: 0 } },
        { say: 'Alttaki parçayı eksenden yukarı katla. $-2$ yerine 2.', set: { fold: 1 } },
        { say: 'Katlamak $-1$ ile çarpmaktır: $x < 3$ için $|x - 3| = -(x - 3) = 3 - x$.', set: {} },
        { say: 'Sağ tarafa dokunulmadı: $x \\ge 3$ için $|x - 3| = x - 3$.', set: { x: 6 } },
      ],
      rule: '$|A| = A$, eğer $A \\ge 0$ ise. $|A| = -A$, eğer $A < 0$ ise.\n\n1. Verilen aralıktan bir sayı seç, içinin işaretini bul.\n2. Artıysa olduğu gibi, eksiyse bütün işaretlerini çevirerek çıkar.\n\n$\\sqrt{A^2} = |A|$: kökten çıkarken de aynı soru sorulur.',
      hook: { icon: '📄', cue: 'Mutlak değerin içi eksiyse ne yapılır?', line: 'Alttaysa yukarı katla.', means: 'Eksenin altında kalan parça yukarı katlanır; her değerin işareti değişir. Üstte kalana dokunulmaz.' },
      check: (rng) => {
        const [zone, spot, list, signs, sum] = until(rng, () => { const [text, p, all] = pick(rng, ZONES); const t = shuffle(rng, all).slice(0, int(rng, 2, 3)); const s = t.map((_, i) => (i && rng() < 0.4 ? -1 : 1)); return [text, p, t, s, t.reduce((acc, u, i) => plus(acc, u, s[i] * Math.sign(at(u, p))), [0, 0, 0])]; }, ([, p, t]) => t.some((u) => at(u, p) < 0) && t.every((u, i) => t.every((v, j) => i === j || !plus(u, v).every((w) => !w))));
        const raw = list.reduce((acc, u, i) => plus(acc, u, signs[i]), [0, 0, 0]); const text = list.map((u, i) => `${i ? (signs[i] > 0 ? '+ ' : '- ') : ''}|${lin(u)}|`).join(' '); const twice = (u, i) => plus(sum, u, -2 * signs[i] * Math.sign(at(u, spot)));
        const neat = (t) => t.replaceAll('|-', '|{-}'); // açan çubuktan sonraki eksi işarettir; çıkarma gibi boşluklu dizilmesin
        return quiz(rng, {
          stem: `${zone} olduğuna göre $${neat(text)}$ ifadesinin eşiti hangisidir?`, right: `$${lin(sum)}$`,
          wrong: [[`$${lin(raw)}$`, 'Çubukları işarete bakmadan kaldırdın.'], ...list.map((u, i) => [`$${lin(twice(u, i))}$`, `$${lin(u)}$ bu aralıkta ${at(u, spot) < 0 ? 'eksi: işaretini çevirmelisin' : 'artı: olduğu gibi çıkar'}.`]), [`$${lin(sum.map((v) => -v))}$`, 'Bütün işaretler ters.'], [`$${lin(plus(sum, list[0]))}$`, null], [`$${lin(plus(sum, list[1], -1))}$`, null], [`$${lin(plus(sum, [1, 0, 1]))}$`, null]],
          first: 'Aralıktan bir sayı seç, her çubuğun içinin işaretini yaz.',
          solution: [...list.map((u) => `$${lin(u)}$ ${at(u, spot) < 0 ? 'eksi' : 'artı'}: $${neat(`|${lin(u)}|`)} = ${lin(at(u, spot) < 0 ? u.map((v) => -v) : u)}$.`), `Topla: $${lin(sum)}$.`], data: { zone, text },
        });
      },
    },
    {
      id: 'bant', short: 'Bant', title: 'Küçükse bandın içi, büyükse dışı',
      scene: 'bant', setup: { a: 9, r: 5, lo: 11, hi: 15, out: false },
      wonder: {
        say: 'Buzdolabı sıcaklığı 11 ile 15 derece arasında olmalı.',
        ask: 'Bunu tek mutlak değerle nasıl yazarsın?',
        options: ['$|x - 13| \\le 2$', '$|x - 13| \\le 4$', '$|x - 11| \\le 15$'], answer: 0,
        why: 'Orta nokta 13. Ortadan uçlara uzaklık 2. “13’ten en çok 2 uzak” demek 11 ile 15 arası demektir.',
      },
      mission: {
        say: 'Merkezi ve yarıçapı ayarla; yeşil bant hedef ayraca tam otursun.',
        goals: [{ text: 'Bandı 11 ile 15 arasına oturt.', done: (s) => !s.out && s.a - s.r === s.lo && s.a + s.r === s.hi }, { text: 'Aynı merkezle bandın **dışını** boya.', done: (s) => s.out && s.a - s.r === s.lo && s.a + s.r === s.hi }],
        hints: ['Merkez iki ucun ortası, yarıçap genişliğin yarısı.', 'İşareti $\\ge$ yap.'],
        sample: { a: 13, r: 2, out: true },
      },
      story: [
        { say: 'Hedef: 11 ile 15 arası, uçlar dahil.', set: { a: 13, r: 0, lo: 11, hi: 15, out: false } },
        { say: 'Merkez: $\\dfrac{11 + 15}{2} = 13$.', set: { a: 13, r: 0 } },
        { say: 'Yarıçap: $\\dfrac{15 - 11}{2} = 2$. Genişliğin tamamı değil, yarısı.', set: { r: 2 } },
        { say: '$|x - 13| \\le 2$: 13’e en çok 2 uzakta. Bandın içi.', set: { out: false } },
        { say: '$|x - 13| \\ge 2$: en az 2 uzakta. Bandın dışı, iki ayrı parça.', set: { out: true } },
      ],
      rule: '- $|A| \\le c$ ise $-c \\le A \\le c$ (tek parça).\n- $|A| \\ge c$ ise $A \\le -c$ **veya** $A \\ge c$ (iki parça).\n\nAralıktan denkleme: merkez $\\dfrac{\\text{uçların toplamı}}{2}$, yarıçap $\\dfrac{\\text{uçların farkı}}{2}$.',
      hook: { icon: '🎯', cue: '|x − a| ≤ r içeride mi dışarıda mı?', line: 'Yakınlar içeride, uzaklar dışarıda.', means: '“Uzaklık küçük” demek merkeze yakın demektir, bandın içi. “Uzaklık büyük” demek bandın dışında iki taraf demektir.' },
      check: (rng) => {
        if (rng() < 0.45) {
          const [lo, hi] = until(rng, () => [int(rng, -12, 20), int(rng, -6, 40)], ([a, b]) => b - a >= 4 && b - a <= 16 && a + b !== 0); const c = rat(lo + hi, 2); const r = rat(hi - lo, 2); const f = (m, k, sign = '\\le') => `$|${away(m)}| ${sign} ${tex(k)}$`;
          return quiz(rng, {
            stem: `Bir seranın sıcaklığı $x$ derece, en az ${tex(lo).replace('-', '−')} ve en çok ${hi} olmalıdır. Bu koşul aşağıdakilerden hangisidir?`, right: f(c, r),
            wrong: [[f(c, hi - lo), 'Genişliğin tamamını aldın; yarıçap yarısıdır.'], [f(lo, hi - lo), 'Merkez alt uç değil, iki ucun ortasıdır.'], [f(c, r, '\\ge'), 'Bu, bandın dışıdır.'], [f(rat(-(lo + hi), 2), r), 'Merkezin işareti ters: $|x + a|$ ifadesinde merkez $-a$’dır.']],
            first: 'Uçların ortasını ve yarı genişliği bul.',
            solution: [`Merkez: $\\dfrac{${lo} ${signed(hi)}}{2} = ${tex(c)}$.`, `Yarıçap: $\\dfrac{${hi} ${signed(-lo)}}{2} = ${tex(r)}$.`, f(c, r)], lab: lo >= 0 && hi <= 24 && c.d === 1 ? { scene: 'bant', state: { a: c.n, r: r.n, lo, hi, out: false } } : undefined, data: { lo, hi },
          });
        }
        const [m, n, k, eq] = until(rng, () => [int(rng, 1, 3), int(rng, -9, 9), int(rng, 3, 14), rng() < 0.5], ([a, b, c]) => b !== 0 && range(-40, 40).filter((x) => Math.abs(a * x + b) < c).length >= 3); const hit = range(-40, 40).filter((x) => (eq ? Math.abs(m * x + n) <= k : Math.abs(m * x + n) < k)); const right = hit.length;
        return quiz(rng, {
          stem: `$|${coef(m, 'x')} ${signed(n)}| ${eq ? '\\le' : '<'} ${k}$ eşitsizliğini sağlayan kaç tane $x$ tam sayısı vardır?`, right, valid: (v) => v > 0,
          wrong: [[hit.filter((x) => x > 0).length, 'Yalnız artı tarafı saydın.'], [right + 1, 'Uçları yeniden denetle.'], [right - 1, 'Uçları yeniden denetle.'], [2 * k + 1, m > 1 ? 'Katsayıyı bölmeyi unuttun.' : 'Uçlar dahil mi diye bak.']],
          first: `İçini $${-k}$ ile $${k}$ arasına yaz.`,
          solution: [`$${-k} ${eq ? '\\le' : '<'} ${coef(m, 'x')} ${signed(n)} ${eq ? '\\le' : '<'} ${k}$.`, `Tam sayılar $${hit[0]}$ ile $${hit.at(-1)}$ arası, uçlar dahil.`, `${right} tane.`], data: { m, n, k, eq },
        });
      },
    },
    {
      id: 'toplam', short: 'Toplamın en küçüğü', title: 'İki evin arasında toplam yol değişmez',
      scene: 'toplam', setup: { a: 2, b: 8, x: 0 },
      wonder: {
        say: 'Mavi ev 2’de, kırmızı ev 8’de. Bir yere duracaksın.',
        ask: 'İki eve uzaklığın toplamı en az kaç olur?',
        options: ['0', '6', 'Tam ortada durursam 3'], answer: 1,
        why: 'Evlerin arasındaysan iki uzaklık birlikte 2’den 8’e kadar olan yolu doldurur: hep 6. Dışarı çıkınca fazladan yol gelir.',
      },
      mission: {
        say: 'Yolcuyu sürükle. Alttaki çubuk iki uzaklığı uç uca ekliyor.',
        goals: [{ text: 'Toplamı en küçük yap.', done: (s) => total(s) === s.b - s.a }, { text: 'Toplam **12** olsun.', done: (s) => total(s) === 12 }],
        hints: ['Evlerin arasına gir.', 'Dışarı her 1 adım toplamı 2 artırır.'],
        sample: { x: 11 },
      },
      story: [
        { say: '$x = 0$: mavi eve 2, kırmızı eve 8. Toplam 10.', set: { a: 2, b: 8, x: 0 } },
        { say: '$x = 4$: $2 + 4 = 6$.', set: { x: 4 } },
        { say: '$x = 7$: $5 + 1 = 6$. Arada olduğun sürece biri azalır, öbürü aynı kadar artar.', set: { x: 7 } },
        { say: '$x = 10$: $8 + 2 = 10$. Dışarıda iki uzaklık birlikte büyür.', set: { x: 10 } },
        { say: 'Harfle: $|x - a| + |x - b|$ en az $|a - b|$ olur ve bu, $x$ ikisinin arasındayken gerçekleşir.', set: { x: 5 } },
      ],
      rule: '$|x - a| + |x - b|$ ifadesinin en küçük değeri $|a - b|$.\n\n- $a$ ile $b$ arasındaki **her** $x$ bu değeri verir.\n- Dışarıda her adım toplamı 2 artırır.\n- Üç terim varsa ortadaki noktaya git.',
      hook: { icon: '🏠', cue: '|x − a| + |x − b| en az kaç olur?', line: 'Arada yürü, toplam aynı kalsın.', means: 'İki evin arasındayken iki uzaklık yolu ikiye böler; yolun boyu değişmez. En küçük toplam iki evin arasıdır.' },
      check: (rng) => {
        const [a, b] = until(rng, () => [int(rng, -9, 6), int(rng, -4, 12)], ([p, q]) => q - p >= 3 && p !== 0 && q !== 0); const kind = pick(rng, ['min', 'kac', 'esit']); const e = int(rng, 1, 4); const text = shuffle(rng, [a, b]).map((c) => `|${away(c)}|`).join(' + '); const right = kind === 'min' ? b - a : kind === 'kac' ? b - a + 1 : b + e;
        return quiz(rng, {
          stem: kind === 'min' ? `$x$ bir gerçek sayı olduğuna göre $${text}$ ifadesinin en küçük değeri kaçtır?` : kind === 'kac' ? `$${text}$ ifadesini en küçük yapan kaç tane $x$ tam sayısı vardır?` : `$${text} = ${b - a + 2 * e}$ denklemini sağlayan en **büyük** $x$ değeri kaçtır?`, right,
          wrong: kind === 'min' ? [[0, 'İki uzaklık aynı anda 0 olamaz.'], [Math.abs(a + b), 'Merkezlerin işaretine bak; aradaki uzaklık fark ile bulunur.'], [Math.floor((b - a) / 2), 'Bu, orta noktanın tek bir eve uzaklığı.'], [Math.max(Math.abs(a), Math.abs(b)), null]]
            : kind === 'kac' ? [[b - a, 'Uçlardan birini saymadın.'], [b - a - 1, 'Uçlar da en küçük değeri verir.'], [1, 'Yalnız orta nokta değil, aradaki her sayı verir.'], [2, null]]
              : [[a - e, 'Bu en küçük kök.'], [b, 'Burada toplam en küçük değerindedir.'], [b + 2 * e, `Dışarı her adım toplamı 2 artırır: ${2 * e} için ${e} adım.`], [b - a + 2 * e, null]],
          first: 'İki noktayı sayı doğrusunda işaretle.',
          solution: kind === 'min' ? [`Noktalar $${a}$ ve $${b}$.`, `Aralarında toplam hep $${b} ${signed(-a)} = ${b - a}$.`] : kind === 'kac' ? [`En küçük değer $${a} \\le x \\le ${b}$ için alınır.`, `$${b} ${signed(-a)} + 1 = ${right}$ tam sayı.`] : [`Arada toplam ${b - a}. ${2 * e} fazlası gerekiyor.`, `Dışarı her adım 2 ekler: $${b}$ noktasından ${e} adım sağa, $x = ${b + e}$.`],
          lab: a >= -4 && b <= 14 && kind !== 'esit' ? { scene: 'toplam', state: { a, b, x: Math.floor((a + b) / 2) } } : undefined, data: { a, b, kind, sum: b - a + 2 * e },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'ic-ice', title: 'Çubuk içinde çubuk', exam: 'AYT',
      see: '$||x - 2| - 5| = 3$ gibi iç içe mutlak değer.',
      move: 'Dıştan içe git: önce $|x - 2| = 5 + 3$ ve $|x - 2| = 5 - 3$ yaz.',
      trap: 'İçteki mutlak değer eksi bir sayıya eşit çıkarsa o kol çözüm vermez.',
      make: (rng) => {
        const [a, b, c] = until(rng, () => [int(rng, -6, 8), int(rng, 1, 7), int(rng, 1, 9)], ([p]) => p !== 0); const inner = [b + c, b - c].filter((v) => v >= 0); const roots = [...new Set(inner.flatMap((v) => [a + v, a - v]))]; const count = rng() < 0.5; const right = count ? roots.length : Math.max(...roots);
        return quiz(rng, {
          stem: `$||${away(a)}| - ${b}| = ${c}$ denklemin${count ? 'in kaç farklı gerçek kökü vardır?' : 'i sağlayan en büyük $x$ değeri kaçtır?'}`, right, valid: count ? (v) => v >= 0 && v <= 6 : undefined,
          wrong: count ? [[4, b < c ? `$|${away(a)}| = ${b - c}$ kolu çözüm vermez.` : 'Kökleri yaz, aynı olanları say.'], [2, 'Dıştaki çubuk iki kol açar; ikisini de denetle.'], [3, null], [1, null]] : [[Math.min(...roots), 'Bu en küçük kök.'], [a + Math.abs(b - c), 'Dıştaki eşitliğin öbür kolu daha büyük kök verir.'], [b + c, `Merkez $${a}$; onu eklemeyi unuttun.`], [a + b, null]],
          solution: [`$|${away(a)}| = ${b + c}$ veya $|${away(a)}| = ${b - c}$.`, ...(b < c ? ['İkinci kol boş: uzaklık eksi olamaz.'] : []), `Kökler: $${[...roots].sort((p, q) => p - q).join(', ')}$.`], data: { a, b, c, count },
        });
      },
    },
    {
      id: 'sifir-toplam', title: 'Mutlak değerlerin toplamı 0', exam: 'TYT',
      see: '$|x + y - 7| + |x - y - 1| = 0$: iki mutlak değerin toplamı sıfır.',
      move: 'İkisi de eksi olamaz; toplam 0 ise **her biri** 0. İki denklem yaz.',
      trap: 'Kare ve karekök için de aynısı geçerlidir: $(x-2)^2 + |y+1| = 0$.',
      make: (rng) => {
        const [x, y, p, q] = until(rng, () => [int(rng, -5, 8), int(rng, -5, 8), int(rng, 1, 3), int(rng, 1, 3)], ([u, v, r, s]) => u && v && u !== v && r * s !== 1 && u + v !== 0); const square = rng() < 0.4; const c1 = p * x + y; const c2 = x - q * y; const kind = pick(rng, ['x + y', 'x \\cdot y']); const right = kind === 'x + y' ? x + y : x * y; const term = (l, c) => `${l}${c ? ` ${signed(-c)}` : ''}`;
        const A = term(`${coef(p, 'x')} + y`, c1); const B = term(`x - ${coef(q, 'y')}`, c2);
        return quiz(rng, {
          stem: `$x$ ve $y$ gerçek sayılardır. $${square ? `(${A})^{2} + |${B}|` : `|${A}| + |${B}|`} = 0$ olduğuna göre $${kind}$ kaçtır?`, right,
          wrong: [[kind === 'x + y' ? x - y : -x * y, 'İşaretleri yeniden denetle.'], [kind === 'x + y' ? x * y : x + y, `Sorulan $${kind}$.`], [x, 'Bu yalnız $x$.'], [y, 'Bu yalnız $y$.']],
          solution: [`Her terim 0: $${coef(p, 'x')} + y = ${c1}$ ve $x - ${coef(q, 'y')} = ${c2}$.`, `Sistemi çöz: $x = ${x}$, $y = ${y}$.`, `$${kind} = ${right}$.`], data: { p, q, c1, c2, kind },
        });
      },
    },
    {
      id: 'iki-sinir', title: 'İki sınır arasında uzaklık', exam: 'TYT',
      see: '$2 < |x - 3| \\le 6$: uzaklığın hem altı hem üstü sınırlı.',
      move: 'Merkezin sağını say, solunu da simetriden al.',
      trap: 'Sağdaki parçayı sayıp soldakini unutma; merkezin yakını dahil değil.',
      make: (rng) => {
        const [a, p, q, l, h] = until(rng, () => [int(rng, -6, 9), int(rng, 1, 4), int(rng, 4, 9), rng() < 0.5, rng() < 0.5], ([c, u, v]) => c !== 0 && v - u >= 3); const ok = (x) => { const d = Math.abs(x - a); return (l ? d >= p : d > p) && (h ? d <= q : d < q); }; const hit = range(-30, 30).filter(ok); const right = hit.length;
        return quiz(rng, {
          stem: `$${p} ${l ? '\\le' : '<'} |${away(a)}| ${h ? '\\le' : '<'} ${q}$ eşitsizliğini sağlayan kaç tane $x$ tam sayısı vardır?`, right, step: 2, valid: (v) => v > 0,
          wrong: [[right / 2, 'Yalnız bir tarafı saydın.'], [right + 1, null], [right + 2, 'Uçlara bak: hangisi dahil?'], [range(-30, 30).filter((x) => (h ? Math.abs(x - a) <= q : Math.abs(x - a) < q)).length, 'Merkeze çok yakın olanları çıkarmadın.']],
          solution: [`Sağ taraf: uzaklık ${l ? p : p + 1}, …, ${h ? q : q - 1}. Bunlar ${right / 2} tane.`, 'Sol taraf simetrik, aynı sayıda.', `Toplam ${right}.`], data: { a, p, q, l, h },
        });
      },
    },
    {
      id: 'yakin-nokta', title: 'Hangisine daha yakın?', exam: 'TYT',
      see: '$|x - 35| < |x - 27|$ ya da “en iyi tahmin”, “en yakın durak” sözleri.',
      move: 'İki noktanın ortasını bul. Yakın olduğu tarafa geç.',
      trap: 'Orta noktanın kendisi iki tarafa eşit uzak; $<$ varsa dahil değil.',
      make: (rng) => {
        const [a, b] = until(rng, () => [int(rng, 5, 60), int(rng, 5, 60)], ([p, q]) => Math.abs(p - q) >= 4 && Math.abs(p - q) <= 24); const mid = (a + b) / 2; const right = a < b ? Math.ceil(mid) - 1 : Math.floor(mid) + 1; const dir = a < b ? 'büyük' : 'küçük';
        return quiz(rng, {
          stem: `Bir kavanozda $x$ bilye var. Ece ${a}, Can ${b} tahmin etti; Ece’nin tahmini gerçeğe daha yakın çıktı. $x$ en ${dir} kaç olabilir?`, right, valid: (v) => v > 0,
          wrong: [[Number.isInteger(mid) ? mid : a < b ? right + 1 : right - 1, Number.isInteger(mid) ? 'Tam ortada iki tahmin eşit uzaklıkta; Ece daha yakın olmaz.' : 'Bu sayı Can’a daha yakın.'], [a, 'Bu Ece’nin tahmini; sınır daha ileride.'], [b + (a < b ? -1 : 1), 'Bu sayı Can’a daha yakın.'], [Math.abs(a - b), null]],
          solution: [`$|x - ${a}| < |x - ${b}|$: $x$, ${a} sayısına daha yakın.`, `Orta nokta $\\dfrac{${a} + ${b}}{2} = ${tex(mid)}$.`, `$x ${a < b ? '<' : '>'} ${tex(mid)}$; en ${dir} tam sayı ${right}.`], data: { a, b },
        });
      },
    },
    {
      id: 'kok-denetle', title: 'Dışarıda da x var', exam: 'AYT',
      see: '$|x - 4| = 2x + 1$: mutlak değerin karşısında $x$’li ifade var.',
      move: 'İki kolu çöz, sonra her kökü ilk denklemde dene.',
      trap: 'Sağ taraf bir uzaklığa eşit; eksi çıkarıyorsa o kök sahtedir.',
      make: (rng) => {
        const [a, n] = until(rng, () => [int(rng, -6, 9), int(rng, -9, 9)], ([p, q]) => (p - q) % 3 === 0 && 2 * p + q !== 0 && p !== 0 && q !== 0 && -p - q !== (p - q) / 3); const r1 = -a - n; const r2 = (a - n) / 3; const right = 2 * r1 + n >= 0 ? r1 : r2; const fake = right === r1 ? r2 : r1;
        return quiz(rng, {
          stem: `$|${away(a)}| = 2x ${signed(n)}$ denkleminin gerçek köklerinin toplamı kaçtır?`, right,
          wrong: [[r1 + r2, `$x = ${fake}$ yerine konunca sağ taraf eksi çıkar; o kök sahte.`], [fake, 'Bu sahte kök: sağ taraf eksi oluyor.'], [-right, null], [right + n, null]],
          solution: [`$${away(a)} = 2x ${signed(n)}$ ise $x = ${r1}$.`, `$${away(a)} = -(2x ${signed(n)})$ ise $x = ${r2}$.`, `$x = ${fake}$ için sağ taraf $${2 * fake + n}$: eksi, sahte kök. Kalan kök $${right}$.`], data: { a, n },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0608', stop: 'uzaklik', first: 'Noktaların 0’a uzaklığı $\\dfrac{A}{2}$: iki tarafı da düşün.' },
    { code: 'TYT-0619', stop: 'uzaklik', first: 'Saat farkı yön söylemez; her fark için iki saat yaz.', steps: ['$|A - B| = 4$: $B$ 10.00 ya da 18.00.', '$|B - C| = 3$: 10.00’dan 07.00 ya da 13.00; 18.00’den 15.00 ya da 21.00.', '17.00 çıkmaz.'] },
    { code: 'TYT-0628', stop: 'katlama', first: 'Çubuğu olası her yere koy; içi eksi olunca ne değiştiğine bak.', steps: ['Çizgiyi her sayının sağına koyup dene.', '5’in sağında: $|{-3} + 4 - 5| + 6 - 7 = 4 - 1 = 3$. Tutar.', '3’ün sağında 1, 4 ve 6’nın sağında $-5$, 7’nin sağında 5 çıkar.'] },
    { code: 'AYT_Sayisal-0040', stop: 'katlama', first: 'Her eşitlikten yalnız işaret bilgisini çıkar.', steps: ['$|abc| = ab$: $ab > 0$ ve $|c| = 1$.', '$|c - b| = -b$: $b < 0$, öyleyse $a < 0$.', '$|a - c| = |c|$, $a \\neq 0$: $a = 2c$. $a$ negatif: $c = -1$, $a = -2$.', '$|{-1} - b| = -b$: $1 + b = -b$, $b = -\\dfrac{1}{2}$.', 'Toplam $-2 - \\dfrac{1}{2} - 1 = -\\dfrac{7}{2}$.'] },
    { code: 'TYT-0605', stop: 'bant', first: 'Artışı başlangıç sıcaklığına ekle, sonra ortayı ve yarıçapı bul.' },
    { code: 'TYT-0615', stop: 'bant', first: 'Paraşütün açıldığı yüksekliğin iki ucunu yaz.', steps: ['400 m sonra yükseklik $800 - 400 = 400$ m, 500 m sonra 300 m.', '$300 \\le x \\le 400$: ortası 350, uçlara uzaklığı 50.', '$|x - 350| \\le 50$.'] },
    { code: 'AYT_Sayisal-0013', stop: 'toplam', first: '$t = 2x + y$ yaz: $|t| + |t - 1|$ en az kaç?', steps: ['$t = 2x + y$ tam sayı: $|t| + |t - 1|$ en az 1. 1 olması için $t = 0$ ya da $t = 1$.', 'Toplam 1 olduğundan $|x - 3| = 0$, $x = 3$.', '$6 + y$ 0 ya da 1: $y = -6$ ya da $-5$. Toplam $-11$.'] },
    { code: 'TYT-0621', first: 'Tahminlerin orta noktalarını bul; yakınlık orada el değiştirir.' },
    { code: 'TYT-0618', first: 'İki eşitsizliği ayrı aralığa çevir, seçenekleri yerleştir.' },
    { code: 'TYT-0622', first: 'Kâr ve zarar koşulundan aralığı bul; sonra merkez ve yarıçap.', steps: ['Bin TL ile yaz: takımın maliyeti $18 + 22 + b = 40 + b$.', 'Kâr: $2b + 30 > 40 + b$, yani $b > 10$.', 'Zarar: $3b - 20 < 40 + b$, yani $b < 30$.', '$10 < b < 30$: ortası 20, uçlara uzaklığı 10. $|b - 20\\,000| < 10\\,000$.'] },
    { code: 'AYT_Sayisal-0034', first: '$|1 - y| = 3$ için $y$’nin iki yerini yaz.', steps: ['$|1 - y| = 3$: $y = 4$ ya da $y = -2$.', '$y = -2$ ise $x = 0$, ama $x$ solda olmalı. $y = 4$: $|x| = 6$, solda olduğu için $x = -6$.', 'Aralık $(4 - (-6)) : 2 = 5$: $A = -1$, $B = 9$.', '$A + B = 8$.'] },
    { code: 'TYT-0625', stop: 'bant', first: '$|x - 4| < 3$: $x$’in 4’e uzaklığı 3’ten az. $x$ hangi tam sayılar olabilir?', steps: ['$1 < x < 7$: gol farkı $x$, 2 ile 6 arasında.', 'İlk devrede $2 + 1 = 3$ gol var. İkinci devrede $3 + x$ ya da $3 - x$ gol atılmış.', 'İki takımın golleri eşit: toplam çift. $6 + x$ ya da $6 - x$ çift olduğundan $x$ çift: $2, 4, 6$.', 'Toplam $6 + x$: $8, 10, 12$. Toplam $6 - x$: yalnız $x = 2$ olur ($3 - x$ eksi olamaz), $4$.', 'Bir takımın golü $2, 4, 5$ ya da $6$ olabilir; $3$ olamaz.'] },
    { code: 'AYT_Sayisal-0026', first: 'En kolay satır sonuncusu: $a - b = 8$. Sonra $a + b$’ye tek harf gibi bak.', steps: ['$a + b = s$ yaz. $|s + c| = s$: ya $s + c = s$, yani $c = 0$; ya da $s + c = -s$, yani $c = -2s$.', '$c = 0$ olsa $|s \\cdot c|$ 8 değil 0 olurdu. $c = -2s$.', '$|s \\cdot (-2s)| = 2s^2 = 8$. $s$ bir mutlak değere eşit, eksi olamaz: $s = 2$, $c = -4$.', '$a + b = 2$, $a - b = 8$: $a = 5$, $b = -3$.', '$5 \\cdot (-3) \\cdot (-4) = 60$.'] },
  ],
};
