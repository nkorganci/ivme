import { coef, ek, gcd, int, numeric, pick, plug, poly, polyAt, quiz, range, rat, say, shuffle, signed, statements, tex, until } from '../make.js';
import { slopeOf } from './turev.js';

const BEND = (x) => x ** 3 / 3 - 2 * x * x + 3 * x;
/** Yön sahnesi: 1 ve 3’te eğimi 0 olan yol. Üç aralığın işareti (+1 çıkış, −1 iniş) yolu tek başına belirler. */
export const path = ([a, b, c]) => {
  const raw = (x) => 1.2 * (x < 1 ? a * BEND(x) : x < 3 ? (a * 4) / 3 + b * (4 / 3 - BEND(x)) : ((a + b) * 4) / 3 + c * BEND(x)); const H = [0, 1, 3, 4].map(raw); const mid = (Math.max(...H) + Math.min(...H)) / 2; return (x) => raw(x) - mid;
};
/** Kritik noktada işaret değişimi: 'max', 'min' ya da '' (uç değer yok). */
export const turn = (l, r) => (l > 0 && r < 0 ? 'max' : l < 0 && r > 0 ? 'min' : '');
/** Türev grafiği sahnesi: d, −2 ve 4’te ekseni keser, 1’de değip döner; f onun ters türevi. */
export const TRAIL = { d: (x) => -0.1 * (x + 2) * (x - 1) ** 2 * (x - 4), f: (x) => -0.1 * (x ** 5 / 5 - x ** 4 - x ** 3 + 7 * x * x - 8 * x) };
/** x³ + ax² + bx + 1 fonksiyonunun türevini 0 yapan noktalar. */
export const bumps = ({ a, b }) => { const D = a * a - 3 * b; return D < 0 ? [] : D === 0 ? [-a / 3] : [(-a - Math.sqrt(D)) / 3, (-a + Math.sqrt(D)) / 3]; };
/** Kapalı aralık sahnesi: x³ − 3x; adaylar iki uç ve aralığın içindeki kritik noktalar. */
export const WAVE = (x) => x ** 3 - 3 * x;
export const spots = ({ lo, hi }) => [['sol', lo], ['tepe', -1], ['cukur', 1], ['sag', hi]].map(([id, x]) => ({ id, x, y: WAVE(x), in: id === 'sol' || id === 'sag' || (x > lo && x < hi) }));
export const winner = (s, sign) => { const l = spots(s).filter((p) => p.in).sort((p, q) => sign * (q.y - p.y)); return Math.abs(l[0].y - l[1].y) < 1e-9 ? '' : l[0].id; };
/** 12’ye 12 kartondan, köşelerinden x’lik kareler kesilen kutunun hacmi. */
export const box = (x) => x * (12 - 2 * x) ** 2;

const val = (r) => (r.d === 1 ? r.n : r);
/** Yalnız tam sayı çıkan çeldirici; kesirliyse kullanılmaz. */
const whole = (r) => (r.d === 1 ? r.n : null);
/** Eğim · uzaklık terimi; 1 katsayısı yazılmaz: gain(-3, 'c + 4') → "- 3(c + 4)". */
const gain = (k, by) => `${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}(${by})`;
const good = (...list) => new Set(list.map((v) => numeric(v).toFixed(6))).size === list.length;
/** Türevinin kökleri r ve s olan x³ + ax² + bx + c. */
const cubic = (r, s, c) => [c, 3 * r * s, (-3 * (r + s)) / 2, 1];
const twin = (rng, lo = -4, hi = 5) => until(rng, () => [int(rng, lo, hi - 2), int(rng, lo + 2, hi)], ([r, s]) => s > r && (s - r) % 2 === 0 && r + s);
const span = (a, b) => `$(${a}, ${b})$`;
const order = (list, f = 'f') => `$${list.map((x) => `${f}(${x})`).join(' < ')}$`;

/** f′ grafiği kırık çizgi: yerel uçları okutur ya da (sort) f değerlerini sıralatır. */
const zigzag = (rng, sort) => {
  const [Z, T, s0, H] = until(rng, () => { const z = int(rng, -4, 0); const l = [z, z + pick(rng, [2, 3])]; l.push(l[1] + pick(rng, [2, 3])); return [l, l.map(() => (sort || rng() < 0.4 ? 'deg' : 'kes')), pick(rng, [1, -1]), [int(rng, 1, 2), int(rng, 1, 3), int(rng, 1, 3), int(rng, 1, 2)]]; }, ([, t, , h]) => (sort ? h[1] !== h[2] : t.includes('deg') && t.includes('kes')));
  const sg = [s0]; T.forEach((t, i) => sg.push(t === 'kes' ? -sg[i] : sg[i])); const mids = [Z[0] + 1, Z[1] + 1];
  const nodes = [[Z[0] - 2, 2 * sg[0] * H[0]], [Z[0], 0], [mids[0], sg[1] * H[1]], [Z[1], 0], [mids[1], sg[2] * H[2]], [Z[2], 0], [Z[2] + 2, 2 * sg[3] * H[3]]];
  const figure = { x: [Z[0] - 2, Z[2] + 2], y: [-4.4, 4.4], xTickStep: 1, yTickStep: 2, xLabel: 'x', yLabel: 'f′', height: 300, items: [{ type: 'poly', points: nodes, color: 'blue', width: 3.4 }], ariaLabel: `f türevinin grafiği kırık çizgi: ${nodes.map(([x, y]) => `x = ${say(x)} için ${say(y)}`).join('; ')}` };
  const stem = "Şekilde, gerçel sayılarda türevli bir $f$ fonksiyonunun **türevinin** grafiğinin bir bölümü verilmiştir.";
  const kind = Z.map((z, i) => (T[i] === 'deg' ? 'yok' : sg[i] > 0 ? 'max' : 'min')); const of = (k) => Z.filter((z, i) => kind[i] === k);
  if (sort) {
    const X = [mids[0], Z[1], mids[1]]; const up = sg[1] > 0; const right = order(up ? X : [...X].reverse()); const [a, b, c] = X;
    return quiz(rng, {
      stem: `${stem} $f(${a})$, $f(${b})$ ve $f(${c})$ değerlerinin doğru sıralanışı hangisidir?`, right, format: String,
      wrong: [[order([...X].sort((u, v) => nodes.find((n) => n[0] === u)[1] - nodes.find((n) => n[0] === v)[1])), "$f'$ grafiğindeki yükseklikler sıralanmış; sorulan $f$ değerleri."], [order(up ? [c, b, a] : [a, b, c]), `$f'$ burada ${up ? 'pozitif: $f$ artıyor' : 'negatif: $f$ azalıyor'}.`], [order([a, c, b]), null], [order([b, a, c]), null], [order([c, a, b]), null]],
      first: `${say(a)} ile ${say(c)} arasında $f'$ hangi işarette?`, solution: [`${say(a)} ile ${say(c)} arasında $f' ${up ? '\\ge' : '\\le'} 0$; yalnız $x = ${b}$ için 0, işaret değişmiyor.`, `$f$ hep ${up ? 'artıyor' : 'azalıyor'}: ${right}.`], figure, data: { kind: 'sirala', X },
    });
  }
  const single = ['max', 'min', 'yok'].filter((k) => of(k).length === 1); const ask = rng() < 0.25 || !single.length ? 'say' : pick(rng, single);
  const why = { max: "burada $f'$ ekseni üstten alta kesiyor: yerel maksimum.", min: "burada $f'$ ekseni alttan üste kesiyor: yerel minimum.", yok: "burada $f'$ eksene değip dönüyor; işaret değişmiyor." };
  if (ask === 'say') { const n = 3 - of('yok').length; return quiz(rng, {
    stem: `${stem} Bu bölümde $f$ fonksiyonunun kaç yerel ekstremum noktası vardır?`, right: n, valid: (v) => v >= 0, wrong: [[3, "$f' = 0$ olan her nokta sayılmış; işareti değişmeyenler uç değer değil."], [of('yok').length, 'Uç değer olmayan noktalar sayılmış.'], [3 + 2, "$f'$ grafiğinin kendi tepeleri de sayılmış."]],
    first: "$f'$ ekseni kaç yerde **kesip geçiyor**?", solution: Z.map((z, i) => `$x = ${z}$: ${why[kind[i]]}`), figure, data: { kind: 'say' },
  }); }
  const right = of(ask)[0]; const name = { max: 'yerel maksimum noktasının apsisi', min: 'yerel minimum noktasının apsisi' }[ask];
  return quiz(rng, {
    stem: name ? `${stem} $f$ fonksiyonunun ${name} kaçtır?` : `${stem} $f'(a) = 0$ olduğu hâlde $f$ fonksiyonunun $x = a$ noktasında yerel ekstremumu yoktur. $a$ kaçtır?`, right,
    wrong: [...Z.filter((z) => z !== right).map((z) => [z, `$x = ${z}$: ${why[kind[Z.indexOf(z)]]}`]), ...mids.map((m) => [m, `$x = ${m}$ için $f'$ 0 değil; burası $f'$ grafiğinin tepesi ya da çukuru.`]), [Z[2] + 1, null], [Z[0] - 1, null]],
    first: ask === 'yok' ? "$f'$ eksene nerede değip geri dönüyor?" : `$f'$ ekseni nerede ${ask === 'max' ? 'üstten alta' : 'alttan üste'} kesiyor?`, solution: Z.map((z, i) => `$x = ${z}$: ${why[kind[i]]}`), figure, data: { kind: ask },
  });
};
/** x > 0 iken f’nin işareti (s) ve yönü (d) biliniyor: her ifadenin türevi ve türevdeki terimlerin işaretleri. */
export const MIX = [
  { id: 'xf', tex: 'x \\cdot f(x)', der: "f(x) + x \\cdot f'(x)", parts: (s, d) => [s, d] },
  { id: 'kare', tex: '[f(x)]^2', der: "2 \\cdot f(x) \\cdot f'(x)", parts: (s, d) => [s * d] },
  { id: 'ters', tex: '\\dfrac{1}{f(x)}', der: "-\\dfrac{f'(x)}{[f(x)]^2}", parts: (s, d) => [-d] },
  { id: 'bolu', tex: '\\dfrac{f(x)}{x}', der: "\\dfrac{x \\cdot f'(x) - f(x)}{x^2}", parts: (s, d) => [d, -s] },
  { id: 'arti', tex: 'f(x) + x', der: "f'(x) + 1", parts: (s, d) => [d, 1] },
  { id: 'cikar', tex: 'f(x) - x', der: "f'(x) - 1", parts: (s, d) => [d, -1] },
  { id: 'xxf', tex: 'x^2 \\cdot f(x)', der: "2x \\cdot f(x) + x^2 \\cdot f'(x)", parts: (s, d) => [s, d] },
  { id: 'kup', tex: '[f(x)]^3', der: "3 \\cdot [f(x)]^2 \\cdot f'(x)", parts: (s, d) => [d] },
  { id: 'xbolu', tex: '\\dfrac{x}{f(x)}', der: "\\dfrac{f(x) - x \\cdot f'(x)}{[f(x)]^2}", parts: (s, d) => [s, -d] },
  { id: 'xeksi', tex: 'x^2 - f(x)', der: "2x - f'(x)", parts: (s, d) => [1, -d] },
];
/** Terimlerin hepsi aynı işaretteyse yön kesindir (1 ya da −1); karışıksa 0. */
export const sure = (parts) => (parts.every((v) => v > 0) ? 1 : parts.every((v) => v < 0) ? -1 : 0);
/** Ekseni Z noktalarında kesen, E noktalarında tepe ve çukur yapan pürüzsüz eğri; uçlarda düz çizgiyle sürer. */
export const wave = ([a, b, c], [p, q], s = 1) => {
  const [u, v] = [s * (b - p), -s * (q - b)]; const half = (H, e, z) => (x) => H * Math.cos((Math.PI * (x - e)) / (2 * (z - e))); const tilt = (H, e, z) => (-H * Math.PI) / (2 * (z - e));
  return (x) => (x < a ? tilt(u, p, a) * (x - a) : x < p ? half(u, p, a)(x) : x < b ? half(u, p, b)(x) : x < q ? half(v, q, b)(x) : x < c ? half(v, q, c)(x) : tilt(v, q, c) * (x - c));
};
/** Basamaklı türev: [baş, son, eğim] parçaları; A başlangıç değerinden x’e kadar biriken fonksiyon. */
export const STEPS = [[0, 2, 3], [2, 5, -2], [5, 8, 1]];
export const climb = (steps, A) => (x) => steps.reduce((y, [a, b, m]) => y + m * Math.max(0, Math.min(x, b) - a), A);
/** A(3, 0) noktasının y = x² eğrisindeki (x, x²) noktasına uzaklığının karesi. */
export const far = (x) => (x - 3) ** 2 + x ** 4;

export default {
  id: 'turev-uygulamalari',
  scenes: {
    yon: { title: 'İşaretleri seç, yol kendini çizsin', initial: { a: -1, b: -1, c: -1, t: 0 }, smooth: ['t'] },
    iz: { title: 'Türevin grafiğinden fonksiyonu çiz', initial: { x: -2.4, hi: -2.4 }, smooth: ['x', 'hi'] },
    kubik: { title: 'Türevin parabolünü yerleştir', initial: { a: -3, b: 0 }, smooth: ['a', 'b'] },
    aralik: { title: 'Aralığın uçlarını oynat', initial: { lo: -1.5, hi: 1.5 }, smooth: ['lo', 'hi'] },
    kutu: { title: 'Kartondan en büyük kutu', initial: { x: 1, lo: 1, hi: 1 }, smooth: ['x', 'lo', 'hi'] },
    hukum: { title: 'Türevin parçaları aynı işarette mi?', initial: { k: 0, s: 1, d: -1 } },
    sabit: { title: 'Türev her yerde 0 olsun', initial: { a: 0.5, b: 1 }, smooth: ['a', 'b'] },
    isaret: { title: 'Yerin işareti, yönün işareti', initial: { x: -4, hi: -4, k: 0 }, smooth: ['x', 'hi'] },
    basamak: { title: 'Eğimi biriktir, yüksekliği bul', initial: { x: 0 }, smooth: ['x'] },
    kat: { title: 'Köşede uç var, düzlükte yok', initial: { k: 0, x: 3 }, smooth: ['x'] },
    hedef: { title: 'Eğriyi hedefte yatır', initial: { a: -1, b: -4 }, smooth: ['a', 'b'] },
    kokler: { title: 'Silik eğriyi yakala', initial: { d: -1, k: 0.5 } },
    yatay: { title: 'Yatay doğru kaç yerde keser?', initial: { c: 4 }, smooth: ['c'] },
    egik: { title: 'Toplamı aynı olan noktalar', initial: { x: 3 }, smooth: ['x'] },
    paylas: { title: 'On ikiyi üslere göre paylaştır', initial: { k: 0, x: 3 }, smooth: ['x'] },
    takas: { title: 'Biri artar, biri azalır', initial: { x: 3 }, smooth: ['x'] },
    cit: { title: 'Teli nasıl paylaştırmalı?', initial: { x: 3 }, smooth: ['x'] },
    ucgen: { title: 'Artan üçgenleri içeri katla', initial: { x: 2, katla: 0 }, smooth: ['x', 'katla'] },
    egri: { title: 'Eğrinin altındaki dikdörtgen', initial: { k: 0, x: 1 }, smooth: ['x'] },
    silindir: { title: 'Koninin içindeki silindir', initial: { r: 1 }, smooth: ['r'] },
    tel: { title: 'Bir telden iki kare', initial: { x: 8 }, smooth: ['x'] },
    gelir: { title: 'Bir zam daha yapılsın mı?', initial: { n: 0 }, smooth: ['n'] },
    yakin: { title: 'En yakın noktaya bak', initial: { x: 2, k: 0 }, smooth: ['x'] },
    yollar: { title: 'İki araç en yakınken', initial: { t: 0, g: 0 }, smooth: ['t'] },
    plaj: { title: 'Kıyıya nereden çıkmalı?', initial: { x: 0 }, smooth: ['x'] },
  },
  stops: [
    {
      id: 'yon', short: 'İşaret yönü söyler', title: 'Türev artıysa çık, eksiyse in',
      scene: 'yon', setup: { a: -1, b: -1, c: -1, t: 0 },
      wonder: {
        say: 'Bir dağ yolunda her noktadaki eğim yazılıyor. Şu an eğim $-2$.',
        ask: 'Bundan ne anlarsın?',
        options: ['Deniz seviyesinin altındasın', 'İniyorsun', 'Yolun en alçak yerindesin'], answer: 1,
        why: 'Eğim eksi: yükseklik azalıyor. Bin metrede de olabilirsin; türev nerede olduğunu değil, **hangi yöne** gittiğini söyler.',
      },
      mission: {
        say: "Yolu sen çizmiyorsun; yalnız üç aralıkta $f'$ işaretini seçiyorsun. Yol kendiliğinden oluşuyor.",
        goals: [{ text: 'Yol **hep çıksın**.', done: (s) => s.a > 0 && s.b > 0 && s.c > 0 }, { text: '$x = 1$’de **tepe**, $x = 3$’te **çukur** olsun.', done: (s) => turn(s.a, s.b) === 'max' && turn(s.b, s.c) === 'min' }],
        hints: ['Üç aralığın üçünde de $+$ seç.', 'Tepe: önce çıkış, sonra iniş. Çukur: önce iniş, sonra çıkış.'],
        sample: { a: 1, b: -1, c: 1, t: 4 },
      },
      story: [
        { say: "İşaretler $+$, $-$, $+$. Başlangıçta $f' > 0$: yol **çıkıyor**.", set: { a: 1, b: -1, c: 1, t: 0 } },
        { say: "$x = 1$’de $f' = 0$ ve işaret $+$’dan $-$’ye geçiyor. Çıkış bitti, iniş başlıyor: **yerel maksimum**.", set: { t: 1 } },
        { say: "$x = 3$’te işaret $-$’den $+$’ya geçiyor. İniş bitti, çıkış başlıyor: **yerel minimum**.", set: { t: 3 } },
        { say: "$f$’nin kuralını hiç görmedik. Yolun biçimini $f'$ işaretleri tek başına verdi.", set: { t: 4 } },
        { say: "Ortadaki işareti de $+$ yap: $f'(1) = 0$, ama işaret değişmiyor. Yol bir an düzleşip çıkmayı sürdürüyor; uç değer **yok**.", set: { b: 1 } },
      ],
      rule: "- $f' > 0$ olan aralıkta $f$ **artar**; $f' < 0$ olan aralıkta **azalır**.\n- $f'$ işareti $+$’dan $-$’ye geçerse **yerel maksimum**, $-$’den $+$’ya geçerse **yerel minimum** vardır.\n\nYol: $f'(x) = 0$ köklerini bul, sayı doğrusuna diz, her aralıkta $f'$ işaretini yaz, okları çiz.",
      hook: { icon: '⛰️', cue: "$f'$ negatifse $f$ ne yapar?", line: 'Türev artı: tırman. Türev eksi: in.', means: "$f'$ işareti yön okudur. Ok yukarıdan aşağıya dönüyorsa tepe, aşağıdan yukarıya dönüyorsa çukur vardır. Yükseklik hakkında bir şey söylemez." },
      check: (rng) => {
        if (rng() < 0.5) {
          const [[r, s], k, c] = until(rng, () => [twin(rng), pick(rng, [1, 1, -1]), int(rng, -9, 9)], ([, , z]) => z); const f = cubic(r, s, c).map((v, i) => (i ? k * v : v)); const down = k > 0;
          return quiz(rng, {
            stem: `$f(x) = ${poly(f)}$ fonksiyonu aşağıdaki aralıkların hangisinde **${down ? 'azalandır' : 'artandır'}**?`, right: span(r, s), format: String,
            wrong: [[span(-s, -r), "$f'(x) = 0$ köklerinin işareti ters alınmış."], [span('-\\infty', r), `Burada $f' ${down ? '> 0' : '< 0'}$: $f$ ${down ? 'artıyor' : 'azalıyor'}.`], [span(s, '\\infty'), `Burada $f' ${down ? '> 0' : '< 0'}$: $f$ ${down ? 'artıyor' : 'azalıyor'}.`], [span(r, '\\infty'), `$x = ${s}$ için işaret bir kez daha değişiyor.`]],
            first: "$f'(x) = 0$ köklerini bul, sonra aralarındaki işarete bak.", solution: [`$f'(x) = ${poly(slopeOf(f))} = ${k * 3}${r ? `(x ${signed(-r)})` : 'x'}${s ? `(x ${signed(-s)})` : 'x'}$.`, `Kökler ${say(r)} ve ${say(s)}. Aralarında $f' ${down ? '< 0' : '> 0'}$: $f$ ${down ? 'azalan' : 'artan'}.`], data: { kind: 'aralik', src: poly(f), down },
          });
        }
        const k = pick(rng, [1, -1]); const [p, q] = until(rng, () => [int(rng, -3, 2), int(rng, 1, 6)], ([x, y]) => y - x >= 3 && y - x <= 5); const [up, dn] = ['> 0', '< 0']; const S = k > 0 ? [up, dn, up] : [dn, up, dn]; const word = (v) => (v > 0 ? 'artıyor' : 'azalıyor'); const lt = (u, v) => `$f(${u}) < f(${v})$`;
        const pool = [
          [['lt', p - 3, p - 1], lt(p - 3, p - 1), k > 0, `$x < ${p}$ için $f$ ${word(k)}.`], [['lt', p + 1, p + 2], lt(p + 1, p + 2), k < 0, `${say(p)} ile ${say(q)} arasında $f$ ${word(-k)}.`], [['lt', q + 1, q + 4], lt(q + 1, q + 4), k > 0, `$x > ${q}$ için $f$ ${word(k)}.`],
          [['max', p], `$x = ${p}$ noktasında yerel maksimum vardır.`, k > 0, `İşaret $${k > 0 ? '+' : '-'}$ iken $${k > 0 ? '-' : '+'}$ oluyor: yerel ${k > 0 ? 'maksimum' : 'minimum'}.`], [['min', q], `$x = ${q}$ noktasında yerel minimum vardır.`, k > 0, `İşaret $${k > 0 ? '-' : '+'}$ iken $${k > 0 ? '+' : '-'}$ oluyor: yerel ${k > 0 ? 'minimum' : 'maksimum'}.`],
          [['pos', p], `$f(${p}) > 0$`, false, "$f'$ işareti yönü söyler, yüksekliği söylemez."], [k > 0 ? ['enb', p] : ['enk', p], `$f(${p})$, $f$ fonksiyonunun en ${k > 0 ? 'büyük' : 'küçük'} değeridir.`, false, `$x > ${q}$ için $f$ ${word(k)}; bu değeri aşabilir.`],
        ];
        const three = until(rng, () => shuffle(rng, pool).slice(0, 3), (l) => l.some((x) => x[2]) && l.some((x) => !x[2]));
        return statements(rng, { stem: `Gerçel sayılarda türevli bir $f$ fonksiyonu için $x < ${p}$ iken $f'(x) ${S[0]}$, $${p} < x < ${q}$ iken $f'(x) ${S[1]}$, $x > ${q}$ iken $f'(x) ${S[2]}$ oluyor. Buna göre,`, items: three.map(([, text, ok, why]) => [text, ok, why]), first: "$f'$ işaretlerini sayı doğrusuna yaz, altına okları çiz.", data: { kind: 'oncul', k, p, q, claims: three.map(([id]) => id) } });
      },
    },
    {
      id: 'turev-grafigi', short: "f′ grafiği okuma", title: 'Sıfır yetmez, işaret değişmeli',
      scene: 'iz', setup: { x: -2.4, hi: -2.4 },
      wonder: {
        say: 'Tepeye çıkan bir patikada kısa bir düzlük var. Orada eğim 0. Düzlükten sonra çıkış sürüyor.',
        ask: 'Düzlük, patikanın bir tepesi mi?',
        options: ['Hayır; önce de sonra da çıkılıyor', 'Evet; eğimi 0 olan her yer tepedir', 'Evet; yürüyen orada en yüksekte'], answer: 0,
        why: 'Tepe için çıkışın **inişe dönmesi** gerekir. Eğimin 0 olması tek başına yetmez.',
      },
      mission: {
        say: "Üstte yalnız $f'$ var. $x$’i sağa götür: alttaki $f$, üstteki yüksekliği **eğim** olarak kullanıp çiziliyor.",
        goals: [{ text: '$f$’nin **yerel maksimum** noktasında dur.', done: (s) => Math.abs(s.x - 4) < 0.05 }, { text: "$f'(x) = 0$ olduğu hâlde uç değer **olmayan** noktada dur.", done: (s) => Math.abs(s.x - 1) < 0.05 }],
        hints: ["$f'$ grafiği ekseni nerede **üstten alta** kesiyor?", "$f'$ eksene nerede değip geri dönüyor?"],
        sample: { x: 1, hi: 4 },
      },
      story: [
        { say: "$x = -2$’ye kadar $f'$ eksenin altında: $f$ iniyor. $x = -2$’de $f'$ üste geçiyor: **yerel minimum**.", set: { x: -2, hi: -2 } },
        { say: "Yeşil bölge: $f' > 0$, $f$ çıkıyor. $f'$ en yüksekteyken $f$ en yüksek değil, **en dik**.", set: { x: -1, hi: -1 } },
        { say: "$x = 1$: $f'$ eksene değip dönüyor. İki yanda da $+$. $f$ bir an düzleşti, uç değer yok.", set: { x: 1, hi: 1 } },
        { say: "$x = 4$: $f'$ ekseni üstten alta kesiyor. Çıkış inişe döndü: **yerel maksimum**.", set: { x: 4, hi: 4 } },
        { say: "Okuma sırası: önce ekseni **kesen** noktalar, sonra kesme yönü. Değip dönenleri ele.", set: { x: 4.4, hi: 4.4 } },
      ],
      rule: "$f'$ grafiği verildiyse yüksekliğe değil, **işarete** bak:\n\n- Eksenin üstünde $f$ artar, altında azalır.\n- $f'$ ekseni **kesip geçiyorsa** uç değer vardır. Üstten alta: maksimum. Alttan üste: minimum.\n- $f'$ eksene **değip dönüyorsa** $f'(a) = 0$, ama uç değer yoktur.\n- $f'$’nin en büyük olduğu yerde $f$ en büyük değil, en hızlı artandır.",
      hook: { icon: '🚦', cue: "$f'(a) = 0$ ise $x = a$’da uç değer var mı?", line: 'Sıfır yetmez, işaret değişsin.', means: "$f'$ sıfır olunca trafik durur; ama yön değişmediyse aynı yöne devam edilir. Uç değer için $f'$ işareti $a$’nın iki yanında farklı olmalı." },
      check: (rng) => zigzag(rng, rng() < 0.3),
    },
    {
      id: 'kubik', short: 'Üçüncü derece', title: 'Kübikte tepe ve çukur, türevin kökleridir',
      scene: 'kubik', setup: { a: -3, b: 0 },
      wonder: {
        say: "$f$ üçüncü dereceden, baş katsayısı pozitif. $f'$ kolları yukarı bakan bir parabol.",
        ask: '$f$ hangi durumda **hiç azalmaz**?',
        options: ["$f'(0)$ pozitifse", 'Parabolün tepesi $y$ ekseni üzerindeyse', 'Parabol $x$ ekseninin altına hiç inmezse'], answer: 2,
        why: "$f'$ eksenin altına inerse o aralıkta $f$ azalır. Hiç inmezse $f$ daima artan olur; eksene değmesi serbest.",
      },
      mission: {
        say: "$f(x) = x^3 + ax^2 + bx + 1$. Altta $f'(x) = 3x^2 + 2ax + b$ parabolü var. $a$ ve $b$’yi sen seç.",
        goals: [{ text: 'Tepe $x = 1$’de, çukur $x = 3$’te olsun.', done: (s) => s.a === -6 && s.b === 9 }, { text: '$a = -6$ kalsın. $f$’yi **daima artan** yapan en küçük $b$’yi bul.', done: (s) => s.a === -6 && s.b === 12 }],
        hints: ['Parabolün kökleri 1 ve 3 olacak: toplam $-\\dfrac{2a}{3} = 4$, çarpım $\\dfrac{b}{3} = 3$.', "$f'(x) = 3x^2 - 12x + b$ eksene yalnız değsin: $\\Delta = 144 - 12b = 0$."],
        sample: { a: -6, b: 12 },
      },
      story: [
        { say: "$f(x) = x^3 - 3x^2 + 1$, $f'(x) = 3x(x - 2)$. Parabolün kökleri 0 ve 2; tepe ve çukur tam orada.", set: { a: -3, b: 0 } },
        { say: 'Köklerin **arasında** parabol eksenin altında: $f$ orada azalıyor. Dışında artıyor.', set: {} },
        { say: "Kökler verilirse katsayılar bulunur. Kökler 1 ve 3 ise $f'(x) = 3(x - 1)(x - 3) = 3x^2 - 12x + 9$: $a = -6$, $b = 9$.", set: { a: -6, b: 9 } },
        { say: "$b$ büyüdükçe parabol yükseliyor, tepe ile çukur birbirine yaklaşıyor. $b = 12$’de birleşip kayboluyorlar.", set: { b: 12 } },
        { say: "Bundan sonra $f' \\ge 0$: $f$ **daima artan**. Koşul $\\Delta \\le 0$, yani $4a^2 - 12b \\le 0$.", set: {} },
      ],
      rule: "$f(x) = x^3 + ax^2 + bx + c$ için $f'(x) = 3x^2 + 2ax + b$ bir paraboldür.\n\n- İki kökü varsa küçük kökte yerel maksimum, büyük kökte yerel minimum vardır.\n- $\\Delta \\le 0$ ise $f$ **daima artandır**. $\\Delta = 0$ da sayılır: $f'$ bir noktada 0 olur, işaret değişmez.\n- Artma ve azalma aralıkları verildiyse uçları $f'$ kökleridir.\n- “$x = p$ noktasında yerel ekstremum var” ise $f'(p) = 0$ yaz.",
      hook: { icon: '🌊', cue: 'Kübik bir fonksiyon ne zaman daima artan olur?', line: 'Parabol suya batmazsa yol hep yukarı.', means: "$f'$ parabolü $x$ ekseninin altına inmiyorsa $f$ hiç azalmaz: baş katsayı pozitif ve $\\Delta \\le 0$." },
      check: (rng) => {
        if (rng() < 0.45) {
          const n = int(rng, 1, 14); const c = int(rng, 1, 9); const R = Math.floor(Math.sqrt(3 * n)); const edge = R * R === 3 * n; const loose = Math.floor(Math.sqrt(12 * n));
          return quiz(rng, {
            stem: `$f(x) = x^3 + mx^2 + ${coef(n, 'x')} + ${c}$ fonksiyonu gerçel sayılarda **daima artan** olduğuna göre, $m$’nin alabileceği kaç tam sayı değeri vardır?`, right: 2 * R + 1, valid: (v) => v > 0,
            wrong: [[edge ? 2 * R - 1 : 2 * R, edge ? "$\\Delta = 0$ atlanmış. $f'$ bir noktada 0 olsa da işaret değişmez; $f$ yine daima artandır." : '$m = 0$ atlanmış.'], [2 * loose + 1, "$f'$ içinde $x$’in katsayısı $m$ değil, $2m$."], [R, 'Yalnız pozitif değerler sayılmış.'], [2 * R + 3, null]],
            first: "$f'(x) \\ge 0$ her $x$ için: $\\Delta \\le 0$.", solution: [`$f'(x) = 3x^2 + 2mx + ${n}$.`, `$\\Delta = 4m^2 - ${12 * n} \\le 0$, $m^2 \\le ${3 * n}$.`, `$m = ${range(-R, R).length > 5 ? `${-R}, \\dots, ${R}` : range(-R, R).join(', ')}$: ${2 * R + 1} değer.`], data: { kind: 'daima', n, c },
          });
        }
        const [[r, s], c, top] = until(rng, () => [twin(rng, -3, 4), int(rng, -9, 9), rng() < 0.5], ([[x, y], k, t]) => { const f = cubic(x, y, k); const [p, q] = t ? [x, y] : [y, x]; return k && good(polyAt(f, p), polyAt(f, q), p, k, polyAt(f, -p)); }); const f = cubic(r, s, c); const [p, q] = top ? [r, s] : [s, r]; const name = top ? 'maksimum' : 'minimum';
        return quiz(rng, {
          stem: `$f(x) = ${poly(f)}$ fonksiyonunun **yerel ${name} değeri** kaçtır?`, right: polyAt(f, p),
          wrong: [[polyAt(f, q), `Bu, yerel ${top ? 'minimum' : 'maksimum'} değeri.`], [p, `Bu, noktanın apsisi; değer için $f(${p})$ hesaplanır.`], [c, `Bu, $f(0)$.`], [polyAt(f, -p), "$f'$ köklerinin işareti ters alınmış."]],
          first: "$f'(x) = 0$ köklerini bul; hangisinde işaret nasıl değişiyor?", solution: [`$f'(x) = ${poly(slopeOf(f))}$; kökleri ${say(r)} ve ${say(s)}.`, `Baş katsayı pozitif: küçük kökte yerel maksimum, büyük kökte yerel minimum.`, `$f(${p}) = ${plug(f, p)}$.`], data: { kind: 'uc', src: poly(f), top },
        });
      },
    },
    {
      id: 'kapali-aralik', short: 'Kapalı aralık', title: 'En büyük değer kapıda da olabilir',
      scene: 'aralik', setup: { lo: -1.5, hi: 1.5 },
      wonder: {
        say: 'Yürüyüş rotasının ortasında küçük bir tepe var. Rota, ondan daha yüksekteki bir yaylada **bitiyor**.',
        ask: 'Rotanın en yüksek noktası neresi?',
        options: ['Küçük tepe; çünkü orada eğim 0', 'Rotanın bittiği yer', 'İkisi de aynı yükseklikte'], answer: 1,
        why: 'Yaylada eğim 0 değil, ama rota orada kesildiği için daha yükseği yok. Uçlar türevle yakalanmaz; ayrıca bakılır.',
      },
      mission: {
        say: '$f(x) = x^3 - 3x$. Tepesi $x = -1$’de, çukuru $x = 1$’de. Aralığın uçlarını sen oynat.',
        goals: [{ text: 'En **büyük** değer **sağ uçta** olsun.', done: (s) => winner(s, 1) === 'sag' }, { text: 'En büyük değer **tepede**, en küçük değer **sol uçta** olsun.', done: (s) => winner(s, 1) === 'tepe' && winner(s, -1) === 'sol' }],
        hints: ['Tepenin yüksekliği 2. Sağ ucu bunu geçecek kadar uzat.', 'Sağ ucu geri çek; sol ucu çukurdan ($-2$) daha derine indir.'],
        sample: { lo: -2.5, hi: 1.5 },
      },
      story: [
        { say: 'Aralık $[-1{,}5;\\ 1{,}5]$. En büyük değer tepede: $f(-1) = 2$. En küçük değer çukurda: $f(1) = -2$.', set: { lo: -1.5, hi: 1.5 } },
        { say: 'Sağ ucu 2,5’e uzat: $f(2{,}5) \\approx 8{,}1$. Tepe hâlâ yerel maksimum, ama en büyük değer artık **uçta**.', set: { hi: 2.5 } },
        { say: 'Sol ucu $-2{,}5$’e uzat: $f(-2{,}5) \\approx -8{,}1$. En küçük değer de sol uca geçti.', set: { lo: -2.5 } },
        { say: 'Sol uç 0 olursa $x = -1$ aralığın dışında kalır; aday olmaktan çıkar.', set: { lo: 0 } },
        { say: 'Dört aday yeter: iki uç ve **aralığın içindeki** kritik noktalar. Değerlerini yan yana yaz, seç.', set: { lo: -1.5, hi: 1.5 } },
      ],
      rule: '$[a, b]$ aralığında en büyük ve en küçük değer için adaylar:\n\n1. Uçlar: $f(a)$ ve $f(b)$.\n2. Aralığın **içindeki** kritik noktalar.\n\nBu değerlerin en büyüğü en büyük, en küçüğü en küçük değerdir.\n\n- Aralığın dışında kalan kritik nokta aday değildir.\n- Yerel maksimum, en büyük değer olmak zorunda değildir.',
      hook: { icon: '🚪', cue: '$[a, b]$ aralığında en büyük değer nerede aranır?', line: 'Tepeyi, çukuru ve iki kapıyı yokla.', means: 'Kritik noktalar (tepe, çukur) türevle bulunur; aralığın iki ucu (kapılar) ayrıca hesaplanır. Sonra değerler karşılaştırılır.' },
      check: (rng) => {
        const [[r, s], c, lo, hi, big] = until(rng, () => [twin(rng, -3, 4), int(rng, -9, 9), int(rng, -4, 3), int(rng, -1, 6), rng() < 0.5], ([[x, y], k, p, q, t]) => {
          if (q - p < 3 || !k) return false; const f = cubic(x, y, k); const inn = [x, y].filter((v) => v > p && v < q); if (!inn.length || [p, q].some((v) => v === x || v === y)) return false; const V = [p, q, ...inn].map((v) => polyAt(f, v)); const w = t ? Math.max(...V) : Math.min(...V); const out = [x, y].filter((v) => !inn.includes(v)).map((v) => polyAt(f, v)); return V.every((v) => Math.abs(v) < 90) && good(...V, ...out) && V.length + out.length === 4 && (out.length === 0 || (t ? out[0] > w || rng() < 0.3 : out[0] < w || rng() < 0.3));
        }); const f = cubic(r, s, c); const inn = [r, s].filter((v) => v > lo && v < hi); const cand = [lo, ...inn, hi]; const V = cand.map((v) => polyAt(f, v)); const right = big ? Math.max(...V) : Math.min(...V); const at = cand[V.indexOf(right)]; const word = big ? 'büyük' : 'küçük';
        const note = (x) => (x === lo || x === hi ? `Bu, $f(${x})$; adaylar arasında daha ${word} değer var.` : `Bu, yerel ${x === r ? 'maksimum' : 'minimum'} değeri: $f(${x})$. Adaylar arasında daha ${word} değer var.`);
        return quiz(rng, {
          stem: `$f(x) = ${poly(f)}$ fonksiyonunun $[${lo}, ${hi}]$ aralığındaki **en ${word}** değeri kaçtır?`, right,
          wrong: [...cand.filter((x) => x !== at).map((x) => [polyAt(f, x), note(x)]), ...[r, s].filter((x) => !inn.includes(x)).map((x) => [polyAt(f, x), `Bu, $f(${x})$; $x = ${x}$ aralığın dışında.`]), [at, `Bu, noktanın apsisi; değer değil.`]],
          first: 'Adayları yaz: iki uç ve aralığın içindeki kritik noktalar.', solution: [`$f'(x) = ${poly(slopeOf(f))}$; kökleri ${say(r)} ve ${say(s)}${inn.length < 2 ? `, aralığın içinde yalnız ${say(inn[0])}` : ''}.`, `${cand.map((x, i) => `$f(${x}) = ${V[i]}$`).join(', ')}.`, `En ${word} değer ${say(right)}.`], data: { src: poly(f), lo, hi, big },
        });
      },
    },
    {
      id: 'kutu', short: 'En büyük kutu', title: 'En iyisini bulmak: tek harfe indir, türevi sıfırla',
      scene: 'kutu', setup: { x: 1, lo: 1, hi: 1 },
      wonder: {
        say: '12’ye 12 kartonun dört köşesinden birer kare kesip kenarları kıvırıyorsun: üstü açık bir kutu.',
        ask: 'Kesilen kare büyüdükçe kutunun hacmi ne olur?',
        options: ['Hep artar, çünkü kutu derinleşir', 'Hep azalır, çünkü taban küçülür', 'Önce artar, sonra azalır'], answer: 2,
        why: 'Çok küçük kare: kutu yayvan ama sığ. Çok büyük kare: derin ama daracık. İkisinde de hacim küçük; en büyüğü arada bir yerde.',
      },
      mission: {
        say: 'Kesilen karenin kenarı $x$. Kutu $x$ ile değişiyor; altta her $x$ için hacim işaretleniyor.',
        goals: [{ text: 'Hacmi **120’den büyük** bir kutu yap.', done: (s) => box(s.x) > 120 }, { text: '**En büyük** kutuyu bul.', done: (s) => s.x === 2 }],
        hints: ['$x$’i 1’den biraz büyüt.', "$V'(x) = (12 - 2x)(12 - 6x)$. Hangi $x$ bunu 0 yapar?"],
        sample: { x: 2, lo: 1, hi: 2 },
      },
      story: [
        { say: '$x = 1$: taban $10 \\times 10$, yükseklik 1. Hacim 100. Yayvan ama sığ.', set: { x: 1, lo: 1, hi: 1 } },
        { say: '$x = 4$: taban $4 \\times 4$, yükseklik 4. Hacim 64. Derin ama daracık.', set: { x: 4, hi: 4 } },
        { say: 'Hacmi tek harfle yaz: $V(x) = x \\cdot (12 - 2x)^2$. İz bir tepe çiziyor; tepede teğet yatay.', set: { x: 5.5, lo: 0.5, hi: 5.5 } },
        { say: "$V'(x) = (12 - 2x)^2 - 4x(12 - 2x) = (12 - 2x)(12 - 6x)$. Kökler 2 ve 6.", set: { x: 2 } },
        { say: '$x = 6$ ile taban kalmaz; $0 < x < 6$ içinde tek aday 2. En büyük hacim $2 \\cdot 8^2 = 128$.', set: { x: 2 } },
      ],
      rule: '1. Büyütülecek ya da küçültülecek şeyi (alan, hacim, gelir, yakıt) **tek değişkenle** yaz.\n2. Değişkenin alabileceği aralığı belirle.\n3. Türevi 0 yapan değeri bul, işaret değişimine bak.\n4. Soruya dön: istenen $x$ mi, en büyük değerin kendisi mi?',
      hook: { icon: '📦', cue: 'En büyük kutuyu nasıl buluruz?', line: 'Tek harfe indir, türevi sıfırla, aralığa bak.', means: 'İki değişken varsa birini öbürü cinsinden yaz. Tepede ne artış ne azalış var: türev 0. Bulduğun değer aralığın içinde mi, kontrol et.' },
      check: (rng) => {
        const kind = pick(rng, ['duvar', 'kutu', 'parabol', 'toplam', 'toplam']);
        if (kind === 'duvar') {
          const k = int(rng, 3, 15); const L = 4 * k; const side = rng() < 0.35;
          return quiz(rng, {
            stem: `Bir kenarı duvar olan dikdörtgen biçimindeki bir bahçenin öbür üç kenarı ${L} metre telle çevrilecektir. ${side ? 'Bahçenin alanının **en büyük** olması için duvara paralel kenar kaç metre olmalıdır?' : 'Bahçenin alanı **en çok** kaç metrekare olabilir?'}`, right: side ? 2 * k : 2 * k * k,
            wrong: side ? [[k, 'Bu, duvara dik kenar.'], [val(rat(L, 3)), 'Üç kenar eşit alınmış; alan böyle en büyük olmaz.'], [2 * k * k, 'Bu, en büyük alan.'], [L, null], [3 * k, null]] : [[val(rat(L * L, 9)), 'Üç kenar eşit alınmış; alan böyle en büyük olmaz.'], [k * k, 'Dört kenara tel çekilmiş gibi kare alınmış.'], [2 * k, 'Bu, duvara paralel kenar.'], [4 * k * k, null], [3 * k * k, null]],
            first: `Duvara dik kenara $x$ de; paralel kenar $${L} - 2x$ olur.`, solution: [`Alan $A(x) = x(${L} - 2x) = ${L}x - 2x^2$.`, `$A'(x) = ${L} - 4x = 0$, $x = ${k}$; paralel kenar ${2 * k}.`, side ? `İstenen ${2 * k} metre.` : `En büyük alan $${k} \\cdot ${2 * k} = ${2 * k * k}$.`], data: { kind, L, side },
          });
        }
        if (kind === 'kutu') {
          const k = int(rng, 1, 5); const L = 6 * k; const cut = rng() < 0.4;
          return quiz(rng, {
            stem: `Kenarı ${L} cm olan kare kartonun dört köşesinden eş kareler kesilip kenarlar kıvrılarak üstü açık bir kutu yapılıyor. ${cut ? 'Kutunun hacminin en büyük olması için kesilen karelerin bir kenarı kaç cm olmalıdır?' : 'Kutunun hacmi en çok kaç $\\text{cm}^3$ olabilir?'}`, right: cut ? k : 16 * k ** 3,
            wrong: cut ? [[3 * k, 'Bu durumda taban kalmaz; hacim 0 olur.'], [2 * k, null], [val(rat(3 * k, 2)), null], [val(rat(k, 2)), null], [k + 1, null]] : [[16 * k * k, 'Bu, tabanın alanı; yükseklikle çarpılmamış.'], [k, 'Bu, kesilen karenin kenarı.'], [8 * k ** 3, null], [32 * k ** 3, null], [18 * k ** 3, null]],
            first: `Kesilen karenin kenarı $x$: taban kenarı $${L} - 2x$, yükseklik $x$.`, solution: [`$V(x) = x(${L} - 2x)^2$.`, `$V'(x) = (${L} - 2x)(${L} - 6x) = 0$; $0 < x < ${3 * k}$ içinde $x = ${k}$.`, cut ? `Kesilen karenin kenarı ${k} cm.` : `$V(${k}) = ${k} \\cdot ${4 * k}^2 = ${16 * k ** 3}$.`], data: { kind, L, cut },
          });
        }
        if (kind === 'parabol') {
          const k = int(rng, 1, 4); const c = 3 * k * k;
          return quiz(rng, {
            stem: `Bir kenarı $x$ ekseni üzerinde, öbür iki köşesi $y = ${c} - x^2$ parabolü üzerinde ve $x$ ekseninin üstünde olan dikdörtgenlerin alanı en çok kaç birimkaredir?`, right: 4 * k ** 3,
            wrong: [[2 * k ** 3, `Taban $x$ değil $2x$: parabol $y$ eksenine göre simetrik.`], [2 * k * k, 'Bu, dikdörtgenin yüksekliği.'], [k === 1 ? 6 : c * k, null], [6 * k ** 3, null], [k, 'Bu, köşenin apsisi.'], [8 * k ** 3, null]],
            first: `Sağ üst köşe $(x, ${c} - x^2)$: taban $2x$, yükseklik $${c} - x^2$.`, solution: [`$A(x) = 2x(${c} - x^2) = ${2 * c}x - 2x^3$.`, `$A'(x) = ${2 * c} - 6x^2 = 0$, $x = ${k}$.`, `$A(${k}) = ${2 * k} \\cdot ${2 * k * k} = ${4 * k ** 3}$.`], data: { kind, c },
          });
        }
        const [k, first] = [int(rng, 1, 5), rng() < 0.4]; const S = 3 * k;
        return quiz(rng, {
          stem: `$x$ ve $y$ pozitif gerçel sayılar, $x + y = ${S}$ olduğuna göre, ${first ? '$x^2 \\cdot y$ çarpımı **en büyük** olduğunda $x$ kaçtır?' : '$x^2 \\cdot y$ çarpımının alabileceği **en büyük değer** kaçtır?'}`, right: first ? 2 * k : 4 * k ** 3,
          wrong: first ? [[k, 'Bu, $y$ değeri.'], [val(rat(S, 2)), 'Sayılar eşit alınmış; çarpımda $x$ iki kez geçiyor.'], [S, 'Bu durumda $y = 0$ olur, çarpım 0.'], [4 * k ** 3, 'Bu, çarpımın en büyük değeri.'], [2 * k + 1, null]] : [[val(rat(S ** 3, 8)), 'Sayılar eşit alınmış; çarpımda $x$ iki kez geçiyor.'], [2 * k ** 3, `$x = ${k}$ ve $y = ${2 * k}$ alınmış; yerleri ters.`], [2 * k, 'Bu, $x$ değeri.'], [5 * k ** 3, null], [3 * k ** 3, null]],
          first: `$y = ${S} - x$ yaz: tek harf kalsın.`, solution: [`$g(x) = x^2(${S} - x) = ${S}x^2 - x^3$.`, `$g'(x) = ${2 * S}x - 3x^2 = 3x(${2 * k} - x) = 0$; $x = ${2 * k}$.`, first ? `Çarpım $x = ${2 * k}$, $y = ${k}$ iken en büyük.` : `$${2 * k}^2 \\cdot ${k} = ${4 * k ** 3}$.`], data: { kind, S, first },
        });
      },
    },
    {
      id: 'en-yakin', short: 'En kısa uzaklık', title: 'En yakın nokta: bakış teğete dik',
      scene: 'yakin', setup: { x: 2, k: 0 },
      wonder: {
        say: 'Denizdesin, kıyı kıvrım kıvrım. Kıyının sana **en yakın** noktasını arıyorsun.',
        ask: 'O noktaya giden düz çizgi, kıyıyla nasıl bir açı yapar?',
        options: ['Kıyı boyunca uzanır, ona teğettir', 'Kıyıya dik gelir', 'Belli olmaz, kıyıya göre değişir'], answer: 1,
        why: 'Dik gelmeseydi, kıyıda bir adım atınca sana **yaklaşan** bir yön kalırdı; demek ki orası en yakın değildi. En yakın noktada iki yöne giden de uzaklaşır.',
      },
      mission: {
        say: 'Kıyı $y = x^2$ eğrisi, sen $A(3, 0)$ noktasındasın. $P$’yi eğride gezdir. Kırmızı çizgi uzaklık, turuncu çizgi teğet.',
        goals: [{ text: 'Uzaklığı **2,5’in altına** indir.', done: (s) => s.k === 0 && far(s.x) < 6.25 }, { text: '**En yakın** noktayı bul.', done: (s) => s.k === 0 && s.x === 1 }],
        hints: ['Uzaklığın karesi $(x - 3)^2 + x^4$. Sola çok gidince ilk terim, sağa gidince ikinci terim büyüyor.', 'Kırmızı ile turuncu arasındaki açıya bak; 90° olunca dur.'],
        sample: { x: 1, k: 0 },
      },
      story: [
        { say: '$P(2, 4)$ çok yukarıda. Uzaklığın karesi $1^2 + 4^2 = 17$.', set: { x: 2, k: 0 } },
        { say: '$P(0, 0)$ bu kez çok solda: $3^2 + 0^2 = 9$. En küçüğü ikisinin arasında bir yerde.', set: { x: 0 } },
        { say: 'Kökle uğraşma. Uzaklık en küçükken **karesi** de en küçüktür: $g(x) = (x - 3)^2 + x^4$.', set: { x: 0.5 } },
        { say: "$g'(x) = 2(x - 3) + 4x^3 = 0$. $x = 1$ tutuyor: $-4 + 4 = 0$. En yakın nokta $(1, 1)$, uzaklık $\\sqrt{5}$.", set: { x: 1 } },
        { say: 'Teğetin eğimi 2, kırmızı çizginin eğimi $-\\dfrac{1}{2}$. Çarpımları $-1$: bakış çizgisi teğete **dik**.', set: {} },
        { say: 'Nokta yerine **doğru** verilirse teğeti doğruya paralel yap. $y = 2x - 3$ için $2x = 2$, $x = 1$.', set: { k: 1 } },
      ],
      rule: "Eğri üzerindeki noktayı $(x, f(x))$ yaz.\n\n- **Noktaya** uzaklık: karesini kur, $g(x) = (x - a)^2 + (f(x) - b)^2$; $g'(x) = 0$.\n- **Doğruya** uzaklık: teğet doğruya paralel olsun, $f'(x) = m$.\n- Apsisleri aynı iki nokta arasındaki **dikey** fark: $h(x) = f(x) - g(x)$; $h'(x) = 0$.",
      hook: { icon: '🧭', cue: 'En kısa uzaklığı ararken kökü ne yapalım?', line: 'Kökü at, karesini küçült.', means: 'Uzaklık pozitiftir; en küçük olduğu yerde karesi de en küçüktür. Karesinde kök yoktur, türevi kısadır. Uzaklığın kendisi sorulduysa sonunda kök almayı unutma.' },
      check: (rng) => {
        const kind = pick(rng, ['kok', 'eksen', 'dogru', 'dogru', 'dikey']);
        if (kind === 'kok') {
          const a = until(rng, () => int(rng, 1, 12), (v) => v !== 3 && v !== 4); return quiz(rng, {
            stem: `$y = \\sqrt{x}$ eğrisinin $A(${a}, 0)$ noktasına **en yakın** noktasının apsisi kaçtır?`, right: rat(2 * a - 1, 2),
            wrong: [[a, '$A$’nın tam üstündeki nokta alınmış; biraz solda daha yakını var.'], [rat(2 * a + 1, 2), 'İşaret hatası.'], [rat(4 * a - 1, 4), 'Bu, en kısa uzaklığın karesi.'], [rat(a, 2), null], [rat(2 * a - 1, 4), null], [0, null]],
            first: 'Uzaklığın **karesini** yaz: kökler kaybolur.', solution: [`$P(x, \\sqrt{x})$: $d^2 = (x - ${a})^2 + (\\sqrt{x})^2 = (x - ${a})^2 + x$.`, `Türevi $2(x - ${a}) + 1 = 0$, $x = ${tex(rat(2 * a - 1, 2))}$.`], data: { kind, a },
          });
        }
        if (kind === 'eksen') {
          const n = int(rng, 1, 9); return quiz(rng, {
            stem: `$y = x^2$ parabolünün $A(0, ${n})$ noktasına **en yakın** noktalarının ordinatı kaçtır?`, right: rat(2 * n - 1, 2),
            wrong: [[n, '$A$ ile aynı yükseklikteki noktalar alınmış; biraz aşağıda daha yakını var.'], [0, `$x = 0$ da türevi 0 yapar, ama orada uzaklık ${n}; daha yakını var.`], [rat(2 * n + 1, 2), 'İşaret hatası.'], [rat(4 * n - 1, 4), 'Bu, en kısa uzaklığın karesi.'], [rat(n, 2), null], [rat(2 * n - 1, 4), null]],
            first: 'Uzaklığın karesinde $x^2$ yerine $y$ yaz.', solution: [`$d^2 = x^2 + (y - ${n})^2$ ve $x^2 = y$: $d^2 = y + (y - ${n})^2$.`, `$y$’ye göre türevi $1 + 2(y - ${n}) = 0$, $y = ${tex(rat(2 * n - 1, 2))}$.`, `Karşılaştır: $d^2 = ${tex(rat(4 * n - 1, 4))}$; tepe noktasında ise ${n * n}.`], data: { kind, n },
          });
        }
        if (kind === 'dogru') {
          const [a, x0, m, c, gap, ask] = until(rng, () => [pick(rng, [1, 1, 2, 3, -1, -2]), int(rng, -3, 4), int(rng, -5, 6), int(rng, -9, 9), int(rng, 1, 9), pick(rng, ['x', 'y', 'xy'])], ([p, x, k, z, , t]) => { const b = k - 2 * p * x; const y = p * x * x + b * x + z; return x && k && b && z && !(p === 3 && x === 1 && k === 4) && Math.abs(y) < 40 && y && good(...{ x: [x, y, -x], y: [y, x, z], xy: [x * y, x, y] }[t]); }); const b = m - 2 * a * x0; const f = [c, b, a]; const y0 = polyAt(f, x0); const line = [y0 - m * x0 - Math.sign(a) * gap, m]; const right = { x: x0, y: y0, xy: x0 * y0 }[ask]; const top = val(rat(-b, 2 * a));
          return quiz(rng, {
            stem: `$y = ${poly(f)}$ parabolünün $y = ${poly(line)}$ doğrusuna **en yakın** noktasının ${{ x: 'apsisi', y: 'ordinatı', xy: 'koordinatları **çarpımı**' }[ask]} kaçtır?`, right,
            wrong: [[ask === 'x' ? top : x0, ask === 'x' ? 'Bu, parabolün tepe noktası; doğruya en yakın nokta o değil.' : 'Bu yalnız apsis.'], [ask === 'y' ? c : y0, ask === 'y' ? 'Bu, parabolün $y$ eksenini kestiği yer.' : 'Bu yalnız ordinat.'], [ask === 'x' ? -x0 : polyAt(line, x0), ask === 'x' ? 'İşaret hatası.' : 'Bu, doğrunun o noktadaki yüksekliği.'], [m, 'Bu, doğrunun eğimi.'], [right + 1, null], [right - 1, null]],
            first: 'En yakın noktada teğet, doğruya nasıl durur?', solution: [`En yakın noktada teğet doğruya **paralel**: eğimi ${say(m)}.`, `$${poly(slopeOf(f))} = ${m}$, $x = ${x0}$.`, ...(ask === 'x' ? [] : [`$y = ${plug(f, x0)}$.${ask === 'xy' ? ` Çarpım $${x0} \\cdot ${y0 < 0 ? `(${y0})` : y0} = ${x0 * y0}$.` : ''}`])], data: { kind, src: poly(f), line: poly(line), ask },
          });
        }
        const [a, x0, m, n, G] = until(rng, () => [pick(rng, [1, -1, -1, 2, -2]), int(rng, -4, 4), int(rng, -5, 5), int(rng, -6, 6), int(rng, -9, 12)], ([p, x, k, z, g]) => { const b = k - 2 * p * x; const c = g + p * x * x + z; return x && k && g && b && c && Math.abs(c) < 30 && !(p === -1 && b === 2 && c === 3) && good(g, x, p * x * x + b * x + c, c - (b * b) / (4 * p)); }); const f = [G + a * x0 * x0 + n, m - 2 * a * x0, a]; const [fy, gy] = [polyAt(f, x0), m * x0 + n]; const [most, own] = a > 0 ? ['en az', 'en küçük'] : ['en çok', 'en büyük'];
        return quiz(rng, {
          stem: `$P(a, b)$ noktası $y = ${poly(f)}$ parabolü, $Q(a, c)$ noktası $y = ${poly([n, m])}$ doğrusu üzerindedir. Buna göre, $b - c$ farkı **${most}** kaç olabilir?`, right: G,
          wrong: [[val(rat(4 * a * f[0] - f[1] * f[1], 4 * a)), `Bu, parabolün kendi ${own} değeri; fark sorulmuş.`], [x0, 'Bu, $a$ değeri.'], [fy, 'Bu yalnız $b$.'], [gy, 'Bu yalnız $c$.'], [-G, 'Fark ters sırada alınmış.'], [G + 1, null]],
          first: 'Apsisler aynı: farkı tek harfle yaz.', solution: [`$h(a) = b - c = ${poly([f[0] - n, f[1] - m, a], 'a')}$.`, `$h'(a) = ${poly([f[1] - m, 2 * a], 'a')} = 0$, $a = ${x0}$.`, `$h(${x0}) = ${plug([f[0] - n, f[1] - m, a], x0)}$.`], data: { kind, src: poly(f), line: poly([n, m]), up: a < 0 },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'aralik-katsayi', title: 'Artma ve azalma aralığından katsayı', exam: 'AYT',
      see: 'Harfli bir polinom için “şu aralıkta artan, şu aralıkta azalan” bilgisi verilmiş.',
      move: "Aralıkların uçları $f'$ kökleridir. $f'(x) = 3(x - r)(x - s)$ yaz, katsayıları eşitle.",
      trap: "Kökleri $f$’nin kökü sanmak. Yön değişen yerde 0 olan $f'$’dir.",
      make: (rng) => {
        const [[r, s], c, k, sum] = until(rng, () => [twin(rng, -3, 6), int(rng, -7, 9), int(rng, -2, 4), rng() < 0.4], ([[x, y], z, t, q]) => { const f = cubic(x, y, z); return z && t && t !== x && t !== y && Math.abs(polyAt(f, t)) < 60 && f[1] && (q ? good(f[2] + f[1], -f[2] + f[1], -(x + y) + x * y, f[2], f[1]) : good(polyAt(f, t), polyAt([z, f[1], -f[2], 1], t), polyAt([z, x * y, -(x + y), 1], t), polyAt(slopeOf(f), t))); });
        const f = cubic(r, s, c);
        return quiz(rng, {
          stem: `$f(x) = x^3 + ax^2 + bx ${signed(c)}$ fonksiyonu $(-\\infty, ${r})$ ve $(${s}, \\infty)$ aralıklarında artan, $(${r}, ${s})$ aralığında azalandır. Buna göre, ${sum ? '$a + b$' : `$f(${k})$`} kaçtır?`, right: sum ? f[2] + f[1] : polyAt(f, k),
          wrong: sum ? [[-f[2] + f[1], 'Kökler toplamının işareti ters alınmış.'], [r * s - (r + s), "$f'$ baş katsayısı 3 hesaba katılmamış."], [f[2], 'Bu yalnız $a$.'], [f[1], 'Bu yalnız $b$.']] : [[polyAt([c, f[1], -f[2], 1], k), 'Kökler toplamının işareti ters alınmış.'], [polyAt([c, r * s, -(r + s), 1], k), "$f'$ baş katsayısı 3 hesaba katılmamış."], [polyAt(slopeOf(f), k), `Bu, $f'(${k})$; sorulan $f(${k})$.`]],
          first: `$f'(x) = 3x^2 + 2ax + b$ parabolünün kökleri ${say(r)} ve ${say(s)}.`, solution: [`$f'(x) = 3${r ? `(x ${signed(-r)})` : 'x'}${s ? `(x ${signed(-s)})` : 'x'} = ${poly(slopeOf(f))}$.`, `$2a = ${2 * f[2]}$, $a = ${f[2]}$; $b = ${f[1]}$.`, sum ? `$a + b = ${f[2] + f[1]}$.` : `$f(${k}) = ${plug(f, k)}$.`], data: { r, s, c, k, sum },
        });
      },
    },
    {
      id: 'daima-artan', title: 'Daima artan: tam sayı katsayılar', exam: 'AYT',
      see: '“Daima artandır” deniyor; bir de $f(1) = 7$ gibi tek bir değer verilmiş.',
      move: "Önce verilen değerle bir harfi yok et. Sonra $f' \\ge 0$ için $\\Delta \\le 0$ eşitsizliğini çöz.",
      trap: "$\\Delta < 0$ yazıp eşitliği atlamak. $f'$ bir noktada 0 olsa da $f$ daima artandır.",
      make: (rng) => {
        const [e, N, c, sum] = [pick(rng, [1, -1]), int(rng, 1, 18), int(rng, 1, 9), rng() < 0.4]; const K = e > 0 ? 1 + c + N : c - 1 - N; const ok = range(-40, 40).filter((m) => m * m + 3 * e * m - 3 * N <= 0); const strict = ok.filter((m) => m * m + 3 * e * m - 3 * N < 0); const total = (l) => l.reduce((a, b) => a + b, 0); const edge = strict.length < ok.length; const [lo, hi] = [ok[0], ok.at(-1)];
        return quiz(rng, {
          stem: `$f(x) = x^3 + mx^2 + nx + ${c}$ fonksiyonu daima artandır ve $f(${e}) = ${K}$ eşitliği sağlanmaktadır. Buna göre, $m$’nin alabileceği ${sum ? 'tam sayı değerlerinin toplamı kaçtır?' : 'kaç farklı tam sayı değeri vardır?'}`, right: sum ? total(ok) : ok.length,
          wrong: sum ? [[edge ? total(strict) : lo + hi, edge ? '$\\Delta = 0$ atlanmış; uçlar da sayılır.' : 'Yalnız uçlar toplanmış.'], [-total(ok), 'İşaret hatası.'], [hi, 'Bu, en büyük değer.'], [ok.length, 'Bu, değerlerin sayısı.']] : [[edge ? strict.length : ok.length - 1, edge ? '$\\Delta = 0$ atlanmış; uçlar da sayılır.' : null], [ok.length + 1, null], [hi, 'Bu, en büyük değer.'], [ok.length + 2, null], [ok.length - 2, null]],
          first: `$f(${e}) = ${K}$ eşitliğinden $n$’yi $m$ ile yaz.`, solution: [`$${e > 0 ? '1 + m + n' : '-1 + m - n'} ${signed(c)} = ${K}$, $n = ${e > 0 ? `${N} - m` : `m + ${N}`}$.`, `$f'(x) = 3x^2 + 2mx + n \\ge 0$: $\\Delta = 4m^2 - 12n \\le 0$, $m^2 \\le 3n$.`, `$m^2 ${e > 0 ? '+' : '-'} 3m - ${3 * N} \\le 0$: $m = ${lo}, \\dots, ${hi}$.`, sum ? `Toplam ${say(total(ok))}.` : `${ok.length} değer.`], data: { e, K, c, sum },
        });
      },
    },
    {
      id: 'sabit-turev', title: 'Türevi parça parça sabit', exam: 'AYT',
      see: "$f'$ grafiği iki yatay çizgi; $f$ sürekli ve iki noktadaki değeri verilmiş.",
      move: "$f$ iki doğru parçasından oluşur. Dönüş noktasına iki yandan gel, iki ifadeyi eşitle.",
      trap: "$f'$ yüksekliklerini $f$’nin değeri sanmak. Onlar eğimdir: 1 birimde ne kadar değiştiğini söyler.",
      make: (rng) => {
        const [k, u, c, v, p, q, A] = until(rng, () => [pick(rng, [1, 1, -1]), int(rng, -4, 6), int(rng, 0, 14), int(rng, 5, 22), int(rng, 1, 4), int(rng, 1, 5), int(rng, -6, 12)], ([, x, y, z, m, n]) => y - x >= 2 && z - y >= 2 && z - x <= 16 && m !== n); const B = A - k * p * (c - u) + k * q * (v - c); const w = A - k * p * (c - u); const name = k > 0 ? 'minimum' : 'maksimum'; const [L, R] = [-k * p, k * q];
        return quiz(rng, {
          stem: `Gerçel sayılarda sürekli $f$ fonksiyonunun türevinin grafiği şekilde verilmiştir. $f(${u}) = ${A}$ ve $f(${v}) = ${B}$ olduğuna göre, $f$ fonksiyonunun yerel ${name} değeri kaçtır?`, right: w,
          wrong: [[c, `Bu, noktanın apsisi; değer değil.`], [A + k * p * (c - u), 'Eğimin işareti ters alınmış.'], [L, `Bu, $f$’nin değeri değil, soldaki eğimi.`], [k > 0 ? Math.min(A, B) : Math.max(A, B), 'Verilen değerlerden biri; dönüş noktası bunların arasında.'], [w - k, null], [w + k, null]],
          first: 'Dönüş noktasına $c$ de; $f(c)$’yi soldan ve sağdan yaz.', solution: [`Soldan: $f(c) = ${A} ${gain(L, `c ${signed(-u)}`)}$.`, `Sağdan: $f(c) = ${B} ${gain(-R, `${v} - c`)}$.`, `Eşitle: $c = ${c}$; $f(${c}) = ${w}$.`],
          figure: { x: [c - 7.05, c + 7.05], y: [-7, 7], xTickStep: 100, yTickStep: 100, xLabel: 'x', yLabel: 'f′', height: 260, items: [{ type: 'segment', from: [c, 0], to: [c, L], color: 'line', dashed: true, width: 2 }, { type: 'segment', from: [c, 0], to: [c, R], color: 'line', dashed: true, width: 2 }, { type: 'segment', from: [c - 6.4, L], to: [c, L], color: 'red', width: 4 }, { type: 'segment', from: [c, R], to: [c + 6.2, R], color: 'blue', width: 4 }, { type: 'point', x: c, y: L, color: 'red', r: 6, hollow: true }, { type: 'point', x: c, y: R, color: 'blue', r: 6, hollow: true }, { type: 'text', x: [c - 6, c - 4.4, c - 2.8].find((x) => x > 1.1 || x < -1.1), y: L, text: say(L), color: 'red', dy: L > 0 ? -7 : 17 }, { type: 'text', x: c + 5, y: R, text: say(R), color: 'blue', dy: R > 0 ? -7 : 17 }, { type: 'text', x: c, y: 0, text: 'c', color: 'ink', dx: R > 0 ? 6 : -13, dy: 16 }], ariaLabel: `Türev, x küçüktür c için ${say(L)}, x büyüktür c için ${say(R)}` },
          data: { u, v, A, B, L, R },
        });
      },
    },
    {
      id: 'yerel-uc', title: 'Yerel ekstremumu verilen fonksiyon', exam: 'AYT',
      see: '“$x = p$ noktasında yerel minimumu (maksimumu) vardır ve değeri şudur” deniyor.',
      move: "İki eşitlik yaz: $f'(p) = 0$ ve $f(p)$ = verilen değer.",
      trap: "Yalnız $f(p)$ değerini kullanmak. Yerel ekstremum, $f'(p) = 0$ bilgisini de getirir.",
      make: (rng) => {
        const [p, a, c, sum] = until(rng, () => [pick(rng, [-3, -2, -1, 1, 2, 3]), int(rng, -6, 6), int(rng, -8, 8), rng() < 0.6], ([x, u, z, q]) => { const b = -3 * x * x - 2 * u * x; const of = (m, n) => (q ? m + n : m * n); return u && z && b && 6 * x + 2 * u && Math.abs(b) < 30 && Math.abs(polyAt([z, b, u, 1], x)) < 60 && good(of(u, b), of(u, -b), of(-u, b), of(u, b) + 77, u, b); }); const b = -3 * p * p - 2 * a * p; const v = polyAt([c, b, a, 1], p); const of = (m, n) => (sum ? m + n : m * n); const ask = sum ? 'a + b' : 'a \\cdot b';
        return quiz(rng, {
          stem: `$f(x) = x^3 + ax^2 + bx ${signed(c)}$ fonksiyonunun $x = ${p}$ noktasında yerel ${6 * p + 2 * a > 0 ? 'minimumu' : 'maksimumu'} vardır. $f(${p}) = ${v}$ olduğuna göre, $${ask}$ kaçtır?`, right: of(a, b),
          wrong: [[of(a, -b), '$b$ için işaret hatası.'], [of(-a, b), '$a$ için işaret hatası.'], [a, 'Bu yalnız $a$.'], [b, 'Bu yalnız $b$.'], [of(a, b) + 1, null]],
          first: `$f'(${p}) = 0$ ve $f(${p}) = ${v}$ yaz.`, solution: [`$f'(${p}) = ${3 * p * p} ${2 * p < 0 ? '-' : '+'} ${coef(Math.abs(2 * p), 'a')} + b = 0$.`, `$f(${p}) = ${p ** 3} + ${coef(p * p, 'a')} ${p < 0 ? '-' : '+'} ${coef(Math.abs(p), 'b')} ${signed(c)} = ${v}$.`, `$a = ${a}$, $b = ${b}$; $${ask} = ${of(a, b)}$.`], data: { p, c, v, ask },
        });
      },
    },
    {
      id: 'gelir', title: 'Zam yapınca satış düşüyor', exam: 'AYT',
      see: 'Fiyat her artışta satılan adedi azaltıyor; **en fazla gelir** soruluyor.',
      move: 'Bilinmeyen, **artış sayısı** olsun: gelir = (yeni fiyat) · (yeni adet). Türevini 0 yap.',
      trap: 'Bulduğun $x$ artış sayısıdır; soru fiyatı istiyor olabilir.',
      make: (rng) => {
        const [P, d, e, x] = until(rng, () => [pick(rng, [10, 20, 24, 30, 40, 50, 60, 80]), pick(rng, [1, 2, 4, 5, 10]), pick(rng, [2, 4, 5, 10, 20, 50]), int(rng, 2, 9)], ([p, m, n, k]) => p % m === 0 && (p * n) % m === 0 && m * k < p * 1.6); const N = 2 * e * x + (P * e) / d; const best = (P + d * x) * (N - e * x); const money = rng() < 0.35;
        return quiz(rng, {
          stem: `Bir işletme bir ürünün tanesini ${P} liradan satarken günde ${N} tane satıyor. Fiyatı her ${d} lira artırdığında günlük satışı ${e} tane azalıyor. ${money ? 'Günlük gelir **en çok** kaç lira olabilir?' : 'Günlük gelirin **en fazla** olması için ürünün fiyatı kaç lira olmalıdır?'}`, right: money ? best : P + d * x,
          wrong: money ? [[P * N, 'Bu, zam yapılmadan önceki gelir.'], [(P + d * (x + 1)) * (N - e * (x + 1)), 'Bir zam fazla yapılmış.'], [best + d * e * 4, null], [(P + d) * (N - e), 'Bu, yalnız bir zamdan sonraki gelir.'], [best + d * e * 9, null]] : [[P, 'Bu, zamdan önceki fiyat.'], [x, 'Bu, kaç kez zam yapılacağı.'], [d * x, 'Bu, toplam zam; eski fiyat eklenmemiş.'], [P + 2 * d * x, 'Bu fiyatta gelir, başlangıçtaki gelire geri düşer.'], [P + d * (x + 1), null]],
          first: `Artış sayısı $x$: fiyat $${P} + ${coef(d, 'x')}$, satış $${N} - ${coef(e, 'x')}$.`, solution: [`$G(x) = (${P} + ${coef(d, 'x')})(${N} - ${coef(e, 'x')})$.`, `$G'(x) = ${d === 1 ? '' : d}(${N} - ${coef(e, 'x')}) - ${e}(${P} + ${coef(d, 'x')}) = ${d * N - e * P} - ${2 * d * e}x = 0$, $x = ${x}$.`, money ? `$G(${x}) = ${P + d * x} \\cdot ${N - e * x} = ${best}$.` : `Fiyat $${P} + ${d === 1 ? x : `${d} \\cdot ${x}`} = ${P + d * x}$ lira.`], data: { P, N, d, e, money },
        });
      },
    },
    {
      id: 'artan-yargi', title: 'Hangisi kesin artan?', exam: 'AYT',
      see: '$f$’nin kuralı yok; yalnız işareti ve yönü söylenmiş. $x \\cdot f(x)$ gibi ifadelerden hangisinin **kesinlikle** artan ya da azalan olduğu soruluyor.',
      move: "İfadenin türevini al, her terimin işaretini altına yaz. Hepsi aynıysa yön kesin; biri farklıysa kesin değil.",
      trap: '“$f$ azalan, öyleyse $x \\cdot f(x)$ de azalan” demek. Çarpımın türevinde iki terim var; işaretleri ayrı ayrı bakılır.',
      make: (rng) => {
        const [s, d, want] = [pick(rng, [1, -1]), pick(rng, [1, -1]), pick(rng, [1, -1])]; const all = shuffle(rng, MIX).map((m) => ({ ...m, v: sure(m.parts(s, d)) })); const R = all.find((m) => m.v === want); const no = all.filter((m) => m.v !== want).sort((p, q) => Math.abs(p.v) - Math.abs(q.v)); const word = (v) => (v > 0 ? 'artan' : 'azalan');
        const note = (m) => (m.v ? `Türevi $${m.der}$ burada hep ${m.v > 0 ? 'pozitif' : 'negatif'}: fonksiyon ${word(m.v)}.` : `Türevi $${m.der}$: iki parça zıt işaretli. Yön $f$’ye göre değişir, kesin değil.`);
        return quiz(rng, {
          stem: `Pozitif gerçel sayılarda türevli bir $f$ fonksiyonu **${s > 0 ? 'pozitif' : 'negatif'}** değerli ve **${word(d)}** bir fonksiyondur. Buna göre, aşağıdakilerden hangisi pozitif gerçel sayılarda **kesinlikle ${word(want)}** bir fonksiyondur?`, right: `$${R.tex}$`, format: String,
          wrong: [...no.slice(0, 3), ...shuffle(rng, no.slice(3))].map((m) => [`$${m.tex}$`, note(m)]),
          first: 'Her şıkkın türevini al, terimlerin işaretine tek tek bak.', solution: [`Bilinenler: $x > 0$, $f(x) ${s > 0 ? '>' : '<'} 0$, $f'(x) ${d > 0 ? '>' : '<'} 0$.`, `$${R.tex}$ ifadesinin türevi $${R.der}$. ${R.parts(s, d).length > 1 ? `İki parça da ${want > 0 ? 'pozitif' : 'negatif'}` : `Bu ifade hep ${want > 0 ? 'pozitif' : 'negatif'}`}: yön kesin.`, 'Öbür şıklarda ya parçalar zıt işaretli ya da yön ters.'], data: { s, d, want },
        });
      },
    },
    {
      id: 'turev-sifir', title: 'Türevi her yerde 0', exam: 'AYT',
      see: "Harfli bir kural ve “her $x$ gerçel sayısı için $f'(x) = 0$” cümlesi. Sonra $f(7)$ ya da harflerin değeri soruluyor.",
      move: "Türevi hep 0 olan fonksiyon **sabittir**. $x$’li her terimin toplam katsayısını 0 yap, geriye kalan sayıyı oku.",
      trap: "$f'(x) = 0$ görünce $f(x) = 0$ yazmak. Eğim 0, yükseklik değil; $f$ yatay bir doğrudur.",
      make: (rng) => {
        const kind = pick(rng, ['harf', 'kare', 'dogru']);
        if (kind === 'harf') {
          const tail = pick(rng, [['a + b', (a, b) => a + b], ['a \\cdot b', (a, b) => a * b], ['a^2 + b', (a, b) => a * a + b], ['a - b', (a, b) => a - b]]); const [a, b, k] = until(rng, () => [int(rng, -6, 7), int(rng, -6, 7), int(rng, 2, 9)], ([p, q]) => p && q && Math.abs(p) !== Math.abs(q) && good(tail[1](p, q), tail[1](p, -q), 0)); const v = tail[1](a, b);
          return quiz(rng, {
            stem: `$a$ ve $b$ gerçel sayılar olmak üzere, $f(x) = (a ${signed(-a)})x^2 + (b ${signed(-b)})x + ${tail[0]}$ fonksiyonu her $x$ gerçel sayısı için $f'(x) = 0$ eşitliğini sağlıyor. Buna göre, $f(${k})$ kaçtır?`, right: v,
            wrong: [[0, 'Türev 0; fonksiyonun kendisi 0 değil, sabit bir sayı.'], [tail[1](-a, -b), 'İki harfin de işareti ters alınmış.'], [tail[1](a, -b), '$b$ için işaret hatası.'], [k, null]],
            first: '$x^2$’nin ve $x$’in katsayısı ne olmalı ki türev hep 0 kalsın?', solution: [`$f'(x) = 2(a ${signed(-a)})x + (b ${signed(-b)})$. Her $x$ için 0 ise iki katsayı da 0: $a = ${a}$, $b = ${b}$.`, `Geriye $f(x) = ${tail[0]} = ${v}$ kalır; $x$ yok.`, `$f(${k}) = ${v}$.`], data: { kind, src: `(a ${signed(-a)})x^2 + (b ${signed(-b)})x + ${tail[0]}`, k },
          });
        }
        if (kind === 'kare') {
          const [p, c, sum] = [until(rng, () => int(rng, -7, 7), (v) => Math.abs(v) > 1 && v !== 2), int(rng, 1, 9), rng() < 0.5]; const n = 2 * p; const right = sum ? n - 1 : -n;
          return quiz(rng, {
            stem: `Her $x$ gerçel sayısı için $f(x) = (x ${signed(-p)})^2 + mx^2 + nx + ${c}$ fonksiyonunun türevi 0 olduğuna göre, $${sum ? 'm + n' : 'm \\cdot n'}$ kaçtır?`, right,
            wrong: [[sum ? -n - 1 : n, '$n$ için işaret hatası.'], [sum ? n + 1 : 2 * n, '$m = 1$ alınmış; $x^2$ terimlerinin birbirini götürmesi gerekir.'], [n, 'Bu yalnız $n$.'], [sum ? n * n / 4 + c : n - 1, null], [-1, 'Bu yalnız $m$.']],
            first: 'Kareyi aç; $x^2$’li ve $x$’li terimler birbirini götürmeli.', solution: [`$(x ${signed(-p)})^2 = x^2 ${signed(-2 * p)}x + ${p * p}$.`, `$x^2$: $1 + m = 0$, $m = -1$. $x$: $${-2 * p} + n = 0$, $n = ${n}$.`, `$${sum ? 'm + n' : 'm \\cdot n'} = ${right}$. $f$ sabit: her yerde ${say(p * p + c)}.`], data: { kind, src: `(x ${signed(-p)})^2 + mx^2 + nx + ${c}`, ask: sum ? 'm + n' : 'm \\cdot n' },
          });
        }
        const [k, a, m, n, t] = until(rng, () => [int(rng, 2, 6), int(rng, -5, 7), int(rng, 2, 5), int(rng, -9, 9), int(rng, 2, 9)], ([p, q, r, z]) => q && z && r * q + z && good(r * q + z, 0, q, -r * q + z) && !(p === 3 && q === 4)); const v = m * a + n;
        return quiz(rng, {
          stem: `Gerçel sayılarda tanımlı $f(x) = (${k}a ${signed(-k * a)})x + ${m}a ${signed(n)}$ fonksiyonunun türevi her noktada 0 olduğuna göre, $f(${t})$ kaçtır?`, right: v,
          wrong: [[0, 'Türev 0; fonksiyonun kendisi değil.'], [a, 'Bu yalnız $a$; $f$ değeri sorulmuş.'], [-m * a + n, '$a$ için işaret hatası.'], [v + t, null]],
          first: '$x$’in katsayısı eğimdir; 0 olmalı.', solution: [`$f'(x) = ${k}a ${signed(-k * a)} = 0$, $a = ${a}$.`, `$f(x) = ${m} \\cdot ${a < 0 ? `(${a})` : a} ${signed(n)} = ${v}$; $x$ ne olursa olsun.`], data: { kind, src: `(${k}a ${signed(-k * a)})x + ${m}a ${signed(n)}`, k: t },
        });
      },
    },
    {
      id: 'turev-sirala', title: "f′ bilgisinden değer sıralama", exam: 'AYT',
      see: "$f'$ grafiği ya da işareti verilmiş; $f(1)$, $f(2)$, $f(3)$ ya da $f(2)$, $g(2)$, $h(2)$ gibi **değerlerin sırası** soruluyor.",
      move: "Sayıların arasında $f'$’nin işaretine bak. Artıysa sağdaki değer büyük, eksiyse küçük. Bir noktada eşitlerse oradan yürü.",
      trap: "$f'$ grafiğindeki yükseklikleri sıralamak. Türev küçülürken de $f$ artıyor olabilir.",
      make: (rng) => {
        if (rng() < 0.5) return zigzag(rng, true);
        const [a, side, minus, up, same] = [int(rng, -3, 6), pick(rng, [1, -1]), rng() < 0.5, pick(rng, [1, -1]), rng() < 0.4]; const b = a + side * int(rng, 1, 3); const T = up * side; const [F, G, H] = ['f', 'g', 'h'].map((n) => `${n}(${b})`); const row = (l) => `$${l.join(' < ')}$`; const good3 = minus ? [H, G, F] : [H, F, G]; const right = row(T > 0 ? good3 : [...good3].reverse()); const turned = row(T > 0 ? [...good3].reverse() : good3); const mixed = minus ? [H, F, G] : [H, G, F];
        const where = side > 0 ? 'sağında' : 'solunda'; const sg = (v) => (v > 0 ? 'pozitif' : 'negatif');
        return quiz(rng, {
          stem: `$g$ ve $h$ gerçel sayılarda türevli; her $x$ için $g'(x) ${up > 0 ? '>' : '<'} 0$ ve $h'(x) ${up > 0 ? '<' : '>'} 0$. $f(x) = g(x) ${minus ? '-' : '+'} h(x)$ ve ${same ? `$f(${a}) = g(${a}) = h(${a})$` : `$g(${a}) = h(${a}) = 0$`} olduğuna göre, $${F}$, $${G}$ ve $${H}$ değerlerinin doğru sıralanışı hangisidir?`, right, format: String,
          wrong: [[turned, `${say(b)}, ${ek(a, 'in')} ${where}; değerlerin işaretleri ters alınmış.`], [row(T > 0 ? mixed : [...mixed].reverse()), `$f$ için ${minus ? '$g - h$: zıt işaretli sayıyı çıkarmak $g$’den uzaklaştırır.' : '$g + h$: zıt işaretli iki sayının toplamı ikisinin arasında kalır.'}`], ...shuffle(rng, [[F, H, G], [G, H, F], [G, F, H], [F, G, H], [H, F, G], [H, G, F]]).map((l) => [row(l), null])],
          first: same ? 'Üç değer eşitse $g$ ve $h$ orada kaçtır?' : `${ek(a, 'den')} ${say(b)} noktasına giderken $g$ ve $h$ hangi yöne gidiyor?`,
          solution: [...(same ? [`${minus ? 'Fark' : 'Toplam'} iki sayıya da eşitse ikisi de 0’dır: $g(${a}) = h(${a}) = 0$.`] : []), `$g$ ${up > 0 ? 'artan' : 'azalan'}, ${say(b)} ise ${ek(a, 'in')} ${where}: $${G}$ ${sg(T)}. $h$ ters yönde: $${H}$ ${sg(-T)}.`, minus ? `$${F} = ${G} - ${H}$: ${T > 0 ? 'pozitiften negatif çıktı, daha büyük' : 'negatiften pozitif çıktı, daha küçük'}.` : `$${F} = ${G} + ${H}$: zıt işaretli iki sayının toplamı aralarında kalır.`, `${right}.`], data: { kind: 'iki', a, b, up, minus },
        });
      },
    },
    {
      id: 'f-grafigi', title: "f grafiğinden f′ işareti", exam: 'AYT',
      see: "Grafik $f$’nin **kendisi**; ama soruda $f(x) \\cdot f'(x) < 0$ ya da $f'(2) = 0$ gibi türevli cümleler var.",
      move: "İki soru sor. Eğri eksenin üstünde mi: $f$’nin işareti. Eğri çıkıyor mu: $f'$’nin işareti. İki işareti çarp.",
      trap: "Eksenin altındaki parçada $f'$’yi de negatif sanmak. Altta kalan eğri de çıkıyor olabilir.",
      make: (rng) => {
        const kind = pick(rng, ['carpim', 'carpim', 'xf', 'oncul']); const [Z, E, s] = until(rng, () => { const g = [0, 0, 0, 0].map(() => int(rng, 1, 3)); const z = int(rng, -5, -1); const n = g.reduce((l, d) => [...l, l.at(-1) + d], [z]); return [[n[0], n[2], n[4]], [n[1], n[3]], pick(rng, [1, 1, -1])]; }, ([z, e]) => z[2] - z[0] <= 9 && z[2] <= 8 && z[2] >= 1 && ![`${z}|${e}`].some((k) => ['-3,1,4|-1,2', '-5,0,5|-2,2', '-4,4,8|2,6'].includes(k)) && (kind !== 'xf' || (!e.includes(0) && z[0] <= 0)));
        const f = wave(Z, E, s); const [L, R] = [Z[0] - 1, Z[2] + 1]; const H = Math.max(...[...E, L, R].map((x) => Math.abs(f(x)))) * 1.18;
        const figure = { x: [L - 0.25, R + 0.25], y: [-H, H], xTickStep: 1, yTickStep: 100, xLabel: 'x', yLabel: 'f', height: 290, items: [...E.map((e) => ({ type: 'segment', from: [e, 0], to: [e, f(e)], color: 'line', dashed: true, width: 2 })), { type: 'poly', points: range(L * 10, R * 10).map((i) => [i / 10, Number(f(i / 10).toFixed(4))]), color: 'navy', width: 3.6 }, ...E.map((e) => ({ type: 'point', x: e, y: f(e), color: 'navy', r: 5 }))], ariaLabel: `f grafiği ekseni ${Z.map((v) => say(v)).join(', ')} noktalarında kesiyor; ${say(E[0])} noktasında yerel ${s > 0 ? 'maksimum' : 'minimum'}, ${say(E[1])} noktasında yerel ${s > 0 ? 'minimum' : 'maksimum'} var` };
        const stem = `Şekilde $[${L}, ${R}]$ aralığında tanımlı $f$ fonksiyonunun grafiği verilmiştir.`; const sgn = (v) => (v > 0 ? 'pozitif' : 'negatif');
        if (kind === 'oncul') {
          const cuts = [L, Z[0], E[0], Z[1], E[1], Z[2], R]; const inner = cuts.slice(1).flatMap((b, i) => (b - cuts[i] > 1 ? [[cuts[i] + 1, i]] : [])); const S = (i) => (i % 2 ? 1 : -1); const up = (x) => (x > E[0] && x < E[1] ? -s : s); const top = pick(rng, [0, 1]); const [e, z] = [pick(rng, E), pick(rng, Z)]; const [p, q] = pick(rng, [[E[0], E[1]], [Z[0], Z[1]], [Z[1], Z[2]]]); const whole = p === E[0]; const big = (top ? -s : s) > 0;
          const pool = [
            [['egim', e], `$f'(${e}) = 0$`, true, `${say(e)} noktasında teğet yatay.`], [['egim', z], `$f'(${z}) = 0$`, false, `${say(z)} noktasında 0 olan $f$’dir; eğri orada ${up(z) > 0 ? 'çıkıyor' : 'iniyor'}.`],
            [['yon', p, q, whole ? -s : 1], `$f$ fonksiyonu $(${p}, ${q})$ aralığında ${(whole ? -s : 1) > 0 ? 'artandır' : 'azalandır'}.`, whole, whole ? `Bu aralıkta eğri hep ${-s > 0 ? 'çıkıyor' : 'iniyor'}.` : 'Eğri bu aralığın içinde yön değiştiriyor.'],
            [['uc', E[top], big ? 'max' : 'min'], `$x = ${E[top]}$ noktasında yerel ${big ? 'maksimum' : 'minimum'} vardır.`, true, `Eğri orada ${big ? 'çıkıştan inişe' : 'inişten çıkışa'} dönüyor.`],
            ...(inner.length ? [pick(rng, inner)].flatMap(([x, i]) => [1, -1].map((w) => [['carpim', x, w], `$f(${x}) \\cdot f'(${x}) ${w > 0 ? '>' : '<'} 0$`, S(i) === w, `$f(${x})$ ${sgn(S(i) * up(x))}, eğri orada ${up(x) > 0 ? 'çıkıyor' : 'iniyor'}: çarpım ${sgn(S(i))}.`])) : []),
          ];
          const three = until(rng, () => shuffle(rng, pool).slice(0, 3), (l) => l.some((x) => x[2]) && l.some((x) => !x[2]) && new Set(l.map(([id]) => (id[0] === 'carpim' ? 'carpim' : id.join()))).size === 3);
          return statements(rng, { stem: `${stem} Buna göre,`, ask: 'ifadelerinden hangileri doğrudur?', items: three.map(([, text, ok, why]) => [text, ok, why]), first: "Eğri üstte mi altta mı: $f$. Çıkıyor mu iniyor mu: $f'$.", figure, data: { kind, claims: three.map(([id]) => id) } });
        }
        const cuts = kind === 'xf' ? [E[0], 0, E[1]].sort((a, b) => a - b) : [Z[0], E[0], Z[1], E[1], Z[2]]; const B = [L, ...cuts, R]; const last = kind === 'xf' ? s : 1; const parts = B.slice(1).map((b, i) => ({ a: B[i], b, v: (B.length - 2 - i) % 2 ? -last : last })); const neg = rng() < 0.65; const okay = parts.filter((x) => (x.v < 0) === neg); const bad = parts.filter((x) => (x.v < 0) !== neg); const R0 = pick(rng, okay); const T = (x) => `$(${x.a}, ${x.b})$`; const what = kind === 'xf' ? "x \\cdot f'(x)" : "f(x) \\cdot f'(x)"; const mid = (x) => (x.a + x.b) / 2; const up = (x) => (x > E[0] && x < E[1] ? -s : s);
        const tell = (x) => (kind === 'xf' ? `$x$ ${sgn(mid(x))}, eğri ${up(mid(x)) > 0 ? 'çıkıyor' : 'iniyor'}` : `eğri ${f(mid(x)) > 0 ? 'eksenin üstünde' : 'eksenin altında'} ve ${up(mid(x)) > 0 ? 'çıkıyor' : 'iniyor'}`);
        return quiz(rng, {
          stem: `${stem} Aşağıdaki aralıkların hangisindeki **her** $x$ için $${what} ${neg ? '<' : '>'} 0$ olur?`, right: T(R0), format: String,
          wrong: [...shuffle(rng, bad).map((x) => [T(x), `Burada ${tell(x)}: çarpım ${sgn(x.v)}.`]), ...shuffle(rng, B.slice(2).map((b, i) => ({ a: B[i], b }))).map((x) => [T(x), 'Aralığın içinde çarpımın işareti değişiyor.'])],
          first: kind === 'xf' ? "$x$’in işareti yere, $f'$’ninki yöne bakar." : "Önce üstte mi altta mı, sonra çıkıyor mu iniyor mu?",
          solution: [`Çarpımın işareti ${cuts.map((v) => say(v)).join(', ')} noktalarında değişir.`, `${T(R0)} aralığında ${tell(R0)}: çarpım ${sgn(R0.v)}.`], figure, data: { kind, neg },
        });
      },
    },
    {
      id: 'basamak-topla', title: 'Basamak basamak yüksel', exam: 'AYT',
      see: "$f'$ aralık aralık **sabit sayı**. $f$’nin bir ucundaki değeri verilmiş, öbür ucundaki soruluyor.",
      move: "Her aralıkta değişim = eğim · uzunluk. Baştaki değere hepsini sırayla ekle.",
      trap: "Eğimleri doğrudan toplamak. 3 eğimi 5 birim sürerse 3 değil, 15 yükselir.",
      make: (rng) => {
        const [x0, W, M, A, stop2] = until(rng, () => [int(rng, -4, 1), [0, 0, 0].map(() => int(rng, 1, 4)), [0, 0, 0].map(() => int(rng, -4, 6)), int(rng, -8, 9), rng() < 0.25], ([, w, m, a]) => { const t = m.reduce((n, k, i) => n + k * w[i], 0); return a && m.every(Boolean) && new Set(m).size === 3 && !(m[0] === 5 && m[1] === 4) && good(a + t, a + m[0] + m[1] + m[2], t, m[2]); });
        const n = stop2 ? 2 : 3; const X = W.reduce((l, w) => [...l, l.at(-1) + w], [x0]); const at = X[n]; const right = A + M.slice(0, n).reduce((t, m, i) => t + m * W[i], 0); const line = (m, i) => `${m}, & ${X[i]} \\le x ${i === 2 ? '\\le' : '<'} ${X[i + 1]}`; const flat = A + M.slice(0, n).reduce((a, b) => a + b, 0); const abs = A + M.slice(0, n).reduce((t, m, i) => t + Math.abs(m) * W[i], 0);
        return quiz(rng, {
          stem: `$[${X[0]}, ${X[3]}]$ aralığında **sürekli** $f$ fonksiyonunun türevi $f'(x) = \\begin{cases} ${M.map(line).join(' \\\\ ')} \\end{cases}$ biçimindedir. $f(${X[0]}) = ${A}$ olduğuna göre, $f(${at})$ kaçtır?`, right,
          wrong: [[flat, 'Eğimler toplanmış; her eğim, sürdüğü uzunlukla çarpılmalı.'], [right - A, `$f(${X[0]}) = ${A}$ eklenmemiş; bu yalnız değişim.`], [abs, 'Negatif eğimde fonksiyon **azalır**.'], [M[n - 1], `Bu, sondaki eğim.`], [right + M[n - 1], 'Son aralık bir birim fazla sayılmış.']],
          first: `İlk aralık ${W[0]} birim uzun ve eğimi ${say(M[0])}: ne kadar değişti?`, solution: [`${M.slice(0, n).map((m, i) => `${say(X[i])} ile ${say(X[i + 1])} arası: $${m} \\cdot ${W[i]} = ${m * W[i]}$`).join('. ')}.`, `$f(${at}) = ${A} ${M.slice(0, n).map((m, i) => signed(m * W[i])).join(' ')} = ${right}$.`], data: { A, at, steps: M.map((m, i) => [X[i], X[i + 1], m]) },
        });
      },
    },
    {
      id: 'ekstremum-bul', title: 'Kuralı verilmiş: tepe ve çukuru bul', exam: 'AYT',
      see: 'Kural sayılarla tam verilmiş; ekstremum noktalarının **apsisleri** ya da **değerleri** üzerinden bir toplam, çarpım, fark soruluyor.',
      move: "$f'(x) = 0$ yaz. Apsislerin toplamı ya da çarpımı soruluyorsa kökleri bulma; kök–katsayı bağıntısı yeter.",
      trap: 'Apsis ile değeri karıştırmak. “Yerel minimum **noktası**” yeri, “yerel minimum **değeri**” yüksekliği sorar.',
      make: (rng) => {
        const kind = pick(rng, ['vieta', 'vieta', 'degerler', 'kesirli']);
        if (kind === 'vieta') {
          const [third, a, b, c, sum] = until(rng, () => [rng() < 0.5, int(rng, -9, 9), int(rng, -20, 20), int(rng, -9, 9), rng() < 0.45], ([t, p, q, z]) => { if (!p || !q || !z || (t && p % 2)) return false; const D = t ? p * p - 4 * q : 4 * p * p - 12 * q; const R = Math.sqrt(D); return D > 0 && !Number.isInteger(R) && good(...(t ? [q, -q, -p, p] : [q / 3, -q / 3, (-2 * p) / 3, (2 * p) / 3])); });
          const d = third ? [b, a, 1] : [b, 2 * a, 3]; const src = third ? `\\dfrac{x^3}{3} ${a === 2 ? '+ x^2' : a === -2 ? '- x^2' : `${signed(a / 2)}x^2`} ${b < 0 ? '-' : '+'} ${coef(Math.abs(b), 'x')} ${signed(c)}` : poly([c, b, a, 1]); const [S, P] = [rat(-d[1], d[2]), rat(d[0], d[2])]; const right = val(sum ? S : P); const neg = (r) => val(rat(-r.n, r.d));
          return quiz(rng, {
            stem: `$f(x) = ${src}$ fonksiyonunun yerel ekstremum noktalarının apsisleri ${sum ? 'toplamı' : 'çarpımı'} kaçtır?`, right,
            wrong: [[neg(sum ? S : P), 'İşaret hatası.'], [val(sum ? P : S), `Bu, apsislerin ${sum ? 'çarpımı' : 'toplamı'}.`], [sum ? (third ? -a / 2 : -a) : third ? 3 * b : b, "Katsayılar $f$’den okunmuş; kökler $f'$’nin kökleri."], [neg(sum ? P : S), null], [c, "Bu, $f(0)$."], [val(rat(2 * (sum ? S : P).n, (sum ? S : P).d)), null], [val(rat((sum ? S : P).n * 3, (sum ? S : P).d)), null]],
            first: "Aranan apsisler $f'(x) = 0$ denkleminin kökleri.", solution: [`$f'(x) = ${poly(d)}$; $\\Delta > 0$, iki farklı kök var.`, sum ? `Kökler toplamı $-\\dfrac{b}{a} = ${tex(S)}$.` : `Kökler çarpımı $\\dfrac{c}{a} = ${tex(P)}$.`, 'Kökleri tek tek bulmaya gerek yok.'], data: { kind, src, sum },
          });
        }
        if (kind === 'degerler') {
          const [[r, s], c, diff] = until(rng, () => [twin(rng, -4, 5), int(rng, -9, 9), rng() < 0.35], ([[x, y], z, t]) => { const f = cubic(x, y, z); const [u, v] = [polyAt(f, x), polyAt(f, y)]; return z && Math.abs(u) < 130 && Math.abs(v) < 130 && good(u + v, u, v, u - v, x + y, t ? 0.5 : (u + v) / 2); }); const f = cubic(r, s, c); const [u, v] = [polyAt(f, r), polyAt(f, s)]; const mid = (r + s) / 2;
          return quiz(rng, {
            stem: `$f(x) = ${poly(f)}$ fonksiyonunun yerel maksimum ve yerel minimum **değerlerinin** ${diff ? 'farkının mutlak değeri' : 'toplamı'} kaçtır?`, right: diff ? u - v : u + v,
            wrong: [[r + s, 'Bu, apsislerin toplamı; değerler sorulmuş.'], [u, 'Bu yalnız yerel maksimum değeri.'], [v, 'Bu yalnız yerel minimum değeri.'], [diff ? u + v : u - v, `Bu, değerlerin ${diff ? 'toplamı' : 'farkı'}.`], [diff ? s - r : (u + v) / 2, diff ? 'Bu, apsislerin farkı.' : 'Toplam ikiye bölünmüş.']],
            first: "$f'(x) = 0$ köklerini bul, ikisini de $f$’de yerine koy.", solution: [`$f'(x) = ${poly(slopeOf(f))}$; kökleri ${say(r)} ve ${say(s)}.`, `$f(${r}) = ${u}$, $f(${s}) = ${v}$.`, diff ? `Fark $${u} ${signed(-v)} = ${u - v}$.` : `Toplam ${say(u + v)}. Denetim: toplam, orta noktanın değerinin iki katı; $2 \\cdot f(${mid}) = ${u + v}$.`], data: { kind, src: poly(f), diff },
          });
        }
        const [k, p, low] = until(rng, () => [int(rng, 2, 7), int(rng, -8, 8), rng() < 0.5], ([m, q]) => q && !(m === 4 && q === 12)); const [top, bot] = [p - 2 * k, p + 2 * k]; const right = low ? bot : top; const name = low ? 'minimum' : 'maksimum';
        return quiz(rng, {
          stem: `$f(x) = \\dfrac{x^2 ${p < 0 ? '-' : '+'} ${coef(Math.abs(p), 'x')} + ${k * k}}{x}$ fonksiyonunun yerel ${name} **değeri** kaçtır?`, right,
          wrong: [[low ? top : bot, `Bu, yerel ${low ? 'maksimum' : 'minimum'} değeri. Payda 0’da kopuk olan grafikte yerel minimum, yerel maksimumdan büyük olabilir.`], [low ? k : -k, 'Bu, noktanın apsisi.'], [2 * k * (low ? 1 : -1), `Sabit terim ${say(p)} unutulmuş.`], [p + k * k + 1, 'Bu, $f(1)$.'], [p, null]],
          first: '$x$’e böl: üç ayrı terim olsun.', solution: [`$f(x) = x ${signed(p)} + \\dfrac{${k * k}}{x}$, $f'(x) = 1 - \\dfrac{${k * k}}{x^2} = 0$: $x = ${k}$ ya da $x = -${k}$.`, `${ek(-k, 'de')} türev artıdan eksiye, ${ek(k, 'de')} eksiden artıya geçer: yerel ${name} ${ek(low ? k : -k, 'de')}.`, `$f(${low ? k : -k}) = ${low ? k : -k} ${signed(p)} ${signed(low ? k : -k)} = ${right}$.`], data: { kind, src: `\\dfrac{x^2 ${p < 0 ? '-' : '+'} ${coef(Math.abs(p), 'x')} + ${k * k}}{x}`, low },
        });
      },
    },
    {
      id: 'kose-uc', title: 'Köşede de uç değer olur', exam: 'AYT',
      see: 'Mutlak değerli ya da iki parçalı bir kural; ekstremum noktaları ya da değerleri soruluyor.',
      move: "Adayları iki listeden topla: $f'(x) = 0$ olan yerler ve türevin **olmadığı** yerler (köşeler). Hepsinde yön değişiyor mu, bak.",
      trap: "Yalnız $f'(x) = 0$ yazıp köşeleri unutmak. $|x|$’in en küçük değeri 0’dadır; orada türev yok.",
      make: (rng) => {
        if (rng() < 0.6) {
          const [r, s, ask] = until(rng, () => [int(rng, -7, 6), int(rng, -5, 9), pick(rng, ['toplam', 'toplam', 'tepe', 'sayi'])], ([x, y, t]) => y - x >= 2 && x + y && !(x === -1 && y === 7) && x !== -y && (t !== 'tepe' || (y - x) % 2 === 0) && (t === 'sayi' || good((3 * (x + y)) / 2, (x + y) / 2, x + y))); const m = rat(r + s, 2); const u = [r * s, -(r + s), 1]; const h = ((s - r) / 2) ** 2; const right = ask === 'toplam' ? val(rat(3 * (r + s), 2)) : ask === 'tepe' ? h : 3; const src = `|${poly(u)}|`;
          return quiz(rng, {
            stem: `$f(x) = ${src}$ fonksiyonunun ${ask === 'toplam' ? 'yerel ekstremum noktalarının apsisleri **toplamı** kaçtır?' : ask === 'tepe' ? 'yerel maksimum **değeri** kaçtır?' : 'kaç yerel ekstremum noktası vardır?'}`, right, valid: ask === 'sayi' ? (v) => v >= 0 && v < 7 : undefined,
            wrong: ask === 'toplam' ? [[val(m), "Yalnız $f'(x) = 0$ olan nokta alınmış; iki köşe de uç noktadır."], [r + s, 'Yalnız köşeler alınmış; aradaki tepe unutulmuş.'], [val(rat(-3 * (r + s), 2)), 'İşaret hatası.'], [val(rat(-(r + s), 2)), null], [val(rat(5 * (r + s), 2)), null]] : ask === 'tepe' ? [[-h, 'Bu, mutlak değerin **içi**. Dışı negatif olamaz.'], [val(m), 'Bu, tepenin apsisi.'], [0, 'Bu, köşelerdeki değer: yerel minimum.'], [Math.abs(r * s), 'Bu, $f(0)$.']] : [[1, "Yalnız $f'(x) = 0$ olan nokta sayılmış."], [2, 'Yalnız köşeler sayılmış.']],
            first: 'İçi nerede 0? Oralar köşe.', solution: [`$${poly(u)} = 0$: $x = ${r}$ ve $x = ${s}$. Köşeler burada; iniş çıkışa döner, yerel minimum.`, `Arada parabol yukarı katlandı; tepesi köklerin ortasında: $x = ${tex(m)}$, yerel maksimum.`, ask === 'toplam' ? `Toplam $${r} ${signed(s)} ${signed(m)} = ${tex(rat(3 * (r + s), 2))}$.` : ask === 'tepe' ? `$${m.d === 1 ? `f(${m.n})` : `f\\left(${tex(m)}\\right)`} = |${-h}| = ${h}$.` : 'İki köşe ve bir tepe: 3 nokta.'], data: { kind: 'mutlak', src, ask },
          });
        }
        const [p, q, c, k, diff] = until(rng, () => [int(rng, -4, 4), int(rng, -6, 9), int(rng, -2, 5), int(rng, 1, 4), rng() < 0.5], ([x, y, z, m]) => { if (!x || !y || !z || z + x < 1 || z + x > 5) return false; const V = z * z + 2 * x * z + y; const U = y - x * x; return !(x === 2 && y === 2 && z === 1) && V + m * z && good(V + U, V - U, V, U, z - x); }); const [L, n] = [[q, 2 * p, 1], c * c + 2 * p * c + q + k * c]; const [V, U] = [polyAt(L, c), q - p * p]; const right = diff ? V - U : V + U;
        return quiz(rng, {
          stem: `$f(x) = \\begin{cases} ${poly(L)}, & x < ${c} \\\\ ${poly([n, -k])}, & x \\ge ${c} \\end{cases}$ fonksiyonunun yerel maksimum ve yerel minimum **değerlerinin** ${diff ? 'farkının mutlak değeri' : 'toplamı'} kaçtır?`, right,
          wrong: [[U, 'Yalnız parabolün çukuru alınmış; ek yerindeki tepe unutulmuş.'], [V, 'Yalnız ek yeri alınmış.'], [diff ? V + U : V - U, `Bu, değerlerin ${diff ? 'toplamı' : 'farkı'}.`], [c - p, 'Bu, apsislerin toplamı.'], [diff ? c + p : right + k, null]],
          first: 'Üç yere bak: iki parçanın içi ve ek yeri.', solution: [`$x < ${c}$: $f'(x) = ${poly([2 * p, 2])} = 0$, $x = ${-p}$; değer $f(${-p}) = ${U}$, yerel minimum.`, `Ek yeri: soldan da sağdan da değer ${say(V)}. Solda eğim artı, sağda $-${k === 1 ? '1' : k}$: çıkış inişe dönüyor, yerel maksimum ${say(V)}.`, diff ? `Fark $${V} ${signed(-U)} = ${right}$.` : `Toplam $${V} ${signed(U)} = ${right}$.`], data: { kind: 'parcali', left: poly(L), right: poly([n, -k]), c, diff },
        });
      },
    },
    {
      id: 'grafikten-denklem', title: 'Grafikten kural yazma', exam: 'AYT',
      see: 'Polinomun grafiği verilmiş: eksene **değdiği** ve **kestiği** yerler ile $y$ eksenindeki sayı belli. Kural ya da $f(3)$ soruluyor.',
      move: 'Kesilen kök tek çarpan, değilen kök kareli çarpan. $f(x) = a(x - r)^2(x - s)$ yaz; $a$’yı $y$ eksenindeki noktadan bul.',
      trap: 'Değen ile kesen kökü karıştırmak ya da $a$’yı yazmamak. Kökler tek başına boyu belirlemez.',
      make: (rng) => {
        const [r, s, k, t, pickForm] = until(rng, () => [int(rng, -3, 3), int(rng, -4, 4), pick(rng, [1, 2, 3, -1, -2, -3]), int(rng, -4, 5), rng() < 0.4], ([a, b, m, x]) => { const Y = -m * a * a * b; const F = (z) => m * (z - a) ** 2 * (z - b); return a && b && a !== b && Math.abs(Y) <= 40 && ![a, b, 0].includes(x) && Math.abs(F(x)) <= 90 && !['1,-2,8', '-1,2,4', '-1,2,2'].includes([a, b, Y].join()) && good(F(x), -F(x), (Y * (x - b) ** 2 * (x - a)) / (-b * b * a), Y); });
        const F = (x) => k * (x - r) ** 2 * (x - s); const Y = F(0); const form = (m, a, b) => `${m === 1 ? '' : m === -1 ? '-' : m}(x ${signed(-a)})^2(x ${signed(-b)})`; const [lo, hi] = [Math.min(r, s, 0) - 0.8, Math.max(r, s, 0) + 0.8]; const V = range(lo * 10, hi * 10).map((i) => F(i / 10)); const core = range(Math.min(r, s, 0) * 10, Math.max(r, s, 0) * 10).map((i) => F(i / 10)); const [d0, d1] = [Math.min(...core), Math.max(...core)]; const pad = (d1 - d0) * 0.28;
        const figure = { x: [lo - 0.4, hi + 0.4], y: [Math.max(Math.min(...V), d0 - pad) - 0.04 * (d1 - d0), Math.min(Math.max(...V), d1 + pad) + 0.04 * (d1 - d0)], xTickStep: 1, yTickStep: 1000, xLabel: 'x', yLabel: 'f', height: 290, items: [{ type: 'poly', points: range(lo * 20, hi * 20).map((i) => [i / 20, F(i / 20)]), color: 'navy', width: 3.6 }, { type: 'point', x: r, y: 0, color: 'green', r: 6 }, { type: 'point', x: s, y: 0, color: 'red', r: 6 }, { type: 'point', x: 0, y: Y, color: 'warn', r: 6 }, { type: 'text', x: 0, y: Y, text: say(Y), color: 'warn', dx: 11, dy: Y > 0 ? -5 : 14, size: 15 }], ariaLabel: `Üçüncü dereceden f grafiği: ${say(r)} noktasında x eksenine değiyor, ${say(s)} noktasında kesiyor, y eksenini ${say(Y)} noktasında kesiyor` };
        const stem = 'Şekilde üçüncü dereceden bir $f$ polinom fonksiyonunun grafiği verilmiştir.'; const base = [`Değilen kök ${say(r)} kareli, kesilen kök ${say(s)} tek: $f(x) = a(x ${signed(-r)})^2(x ${signed(-s)})$.`, `$f(0) = a \\cdot ${r * r} \\cdot ${-s < 0 ? `(${-s})` : -s} = ${Y}$, $a = ${k}$.`];
        if (pickForm) return quiz(rng, {
          stem: `${stem} Buna göre $f(x)$ aşağıdakilerden hangisidir?`, right: `$${form(k, r, s)}$`, format: String,
          wrong: [[`$${form(-k, r, s)}$`, '$y$ ekseninde işaret tutmuyor; uçlar ters yöne gider.'], [`$${form(k, s, r)}$`, 'Değen kök ile kesen kök karışmış.'], [`$${form(k, -r, -s)}$`, 'Köklerin işareti ters yazılmış.'], [`$${form(2 * k, r, s)}$`, `Bu eğri $y$ eksenini ${say(2 * Y)} noktasında keser.`], [`$${form(-k, s, r)}$`, 'Değen kök ile kesen kök karışmış.']],
          first: 'Hangi kökte eksene değip dönüyor? O çarpan kareli.', solution: base, figure, data: { kind: 'secim', r, s, Y },
        });
        return quiz(rng, {
          stem: `${stem} Buna göre, $f(${t})$ kaçtır?`, right: F(t),
          wrong: [[val(rat(Y * (t - s) ** 2 * (t - r), -s * s * r)), 'Değen kök ile kesen kök karışmış.'], [F(t) / k, 'Baş katsayı 1 alınmış; $y$ eksenindeki sayı kullanılmamış.'], [-F(t), 'İşaret hatası.'], [Y, `Bu, $f(0)$.`], [F(t) + Y, null]],
          first: 'Hangi kökte eksene değip dönüyor? O çarpan kareli.', solution: [...base, `$f(${t}) = ${k} \\cdot ${(t - r) ** 2} \\cdot ${t - s < 0 ? `(${t - s})` : t - s} = ${F(t)}$.`], figure, data: { kind: 'deger', r, s, Y, t },
        });
      },
    },
    {
      id: 'kok-sayisi', title: 'Üç farklı kök için', exam: 'AYT',
      see: '“$x^3 - 12x + m = 0$ denkleminin üç farklı gerçel kökü var” ya da “$y = k$ doğrusu eğriyi üç noktada kesiyor”.',
      move: 'Eğrinin tepe ve çukur **yüksekliğini** bul. Yatay doğru bu iki yüksekliğin arasındaysa üç kez keser.',
      trap: 'Uç değerleri de saymak. Doğru tepeye ya da çukura değerse ortak nokta ikiye iner.',
      make: (rng) => {
        const kind = pick(rng, ['say', 'toplam', 'iki']);
        const [[r, s], c] = until(rng, () => [twin(rng, -4, 5), kind === 'toplam' ? 0 : int(rng, -9, 9)], ([[x, y], z]) => { const f = cubic(x, y, z); const [M, m] = [polyAt(f, x), polyAt(f, y)]; return y - x <= (kind === 'toplam' ? 4 : 6) && (z || kind === 'toplam') && !(x === 0 && y === 2 && kind === 'toplam') && !(x === -3 && y === 3) && Math.abs(M) < 120 && Math.abs(m) < 120 && f[1] && (kind !== 'toplam' || M + m) && good(M + m, M - m, M, m, 0.5); });
        const f = cubic(r, s, c); const [M, m] = [polyAt(f, r), polyAt(f, s)]; const n = M - m - 1; const roots = [`$f'(x) = ${poly(slopeOf(f))}$; kökleri ${say(r)} ve ${say(s)}.`];
        if (kind === 'toplam') { const all = range(-M + 1, -m - 1); const right = all.reduce((a, b) => a + b, 0); return quiz(rng, {
          stem: `$${poly(f)} + m = 0$ denkleminin **üç farklı** gerçel kökü olduğuna göre, $m$’nin alabileceği tam sayı değerlerinin toplamı kaçtır?`, right,
          wrong: [[-right, '$m$ karşıya geçince işaret değiştirir.'], [n, 'Bu, değerlerin sayısı.'], [right - M - m, 'Uçlar da sayılmış; orada iki kök vardır.'], [-M - m, 'Yalnız uçlar toplanmış.'], [right + n, null]],
          first: '$m$’yi karşıya at: eğri ile yatay doğru.', solution: [`$${poly(f)} = -m$: sol taraftaki eğriyi $y = -m$ doğrusu kesiyor.`, `${roots[0]} Tepe ${say(M)}, çukur ${say(m)}.`, `$${m} < -m < ${M}$, yani $${-M} < m < ${-m}$. Bu aralıktaki tam sayıların toplamı ${say(right)}.`], data: { kind, src: poly(f) },
        }); }
        if (kind === 'iki') return quiz(rng, {
          stem: `$f(x) = ${poly(f)}$ eğrisi ile $y = k$ doğrusunun **tam iki** ortak noktası vardır. Buna göre, $k$’nın alabileceği değerlerin toplamı kaçtır?`, right: M + m,
          wrong: [[M - m, 'Bu, iki değerin farkı.'], [r + s, 'Bu, uç noktaların apsisleri toplamı.'], [M, `Yalnız tepe alınmış; ${say(m)} için de iki ortak nokta var.`], [m, `Yalnız çukur alınmış; ${say(M)} için de iki ortak nokta var.`], [-M - m, null]],
          first: 'Yatay doğru eğriye bir yerde **değmeli**.', solution: [roots[0], `Doğru tepeye değerse $k = ${M}$, çukura değerse $k = ${m}$.`, `Toplam ${say(M + m)}.`], data: { kind, src: poly(f) },
        });
        return quiz(rng, {
          stem: `$f(x) = ${poly(f)}$ eğrisi ile $y = k$ doğrusu **üç farklı** noktada kesişiyor. Buna göre, $k$’nın alabileceği kaç tam sayı değeri vardır?`, right: n,
          wrong: [[n + 2, 'Uçlar da sayılmış; doğru oralarda eğriye değer, ortak nokta 2’ye iner.'], [n + 1, 'Uçlardan biri sayılmış.'], [M, 'Bu, tepenin yüksekliği.'], [n - 1, null], [n + 3, null]],
          first: 'Tepenin ve çukurun yüksekliğini bul.', solution: [roots[0], `Tepe $f(${r}) = ${M}$, çukur $f(${s}) = ${m}$.`, `$${m} < k < ${M}$: $${M} ${signed(-m)} - 1 = ${n}$ tam sayı.`], data: { kind, src: poly(f) },
        });
      },
    },
    {
      id: 'nokta-toplam', title: 'Eğrideki noktanın koordinatları toplamı', exam: 'AYT',
      see: '“Grafiği üzerindeki bir noktanın **koordinatları toplamı** en az kaç olabilir?”',
      move: 'Noktayı $(x, f(x))$ yaz. Toplam $x + f(x)$: tek harfli yeni bir fonksiyon. Onun türevini 0 yap.',
      trap: '$f$’nin kendi en küçük değerini vermek. Aranan $f(x)$ değil, $x + f(x)$.',
      make: (rng) => {
        const [a, x0, v, w, ask] = until(rng, () => [pick(rng, [1, 1, 2, 3, -1, -2, -3]), int(rng, -4, 4), int(rng, -25, 25), rng() < 0.7 ? 1 : -1, pick(rng, ['deger', 'deger', 'ordinat'])], ([p, x, y, z]) => { const [B, C] = [-2 * p * x - z, y + p * x * x]; return B && C && Math.abs(C) < 40 && x && y && ![[3, 11, -8], [-3, 5, 8]].some((q) => q.join() === [p, B, C].join()) && good(y, x, y - z * x, C - (B * B) / (4 * p)); }); const [b, c] = [-2 * a * x0 - w, v + a * x0 * x0]; const f = [c, b, a]; const g = [c, b + w, a]; const y0 = polyAt(f, x0); const [most, less] = a > 0 ? ['en az', 'en küçük'] : ['en çok', 'en büyük']; const what = w > 0 ? 'koordinatları toplamı' : 'ordinatının apsisinden farkı'; const sum = w > 0 ? 'x + f(x)' : 'f(x) - x'; const own = rat(4 * a * c - b * b, 4 * a);
        return quiz(rng, {
          stem: ask === 'deger' ? `$f(x) = ${poly(f)}$ fonksiyonunun grafiği üzerindeki bir noktanın ${w > 0 ? '**koordinatları toplamı**' : '**ordinatı ile apsisinin farkı** ($y - x$)'} ${most} kaç olabilir?` : `$f(x) = ${poly(f)}$ fonksiyonunun grafiği üzerindeki $P(x, y)$ noktası için $${w > 0 ? 'x + y' : 'y - x'}$ ifadesi ${less} değerini aldığında, $P$ noktasının **ordinatı** kaçtır?`, right: ask === 'deger' ? v : y0,
          wrong: [[own.d <= 4 ? val(own) : null, `Bu, $f(x)$’in kendi ${less} değeri; aranan $${sum}$ için.`], [x0, 'Bu, noktanın apsisi.'], [ask === 'deger' ? y0 : v, ask === 'deger' ? 'Bu yalnız ordinat; apsis eklenmemiş.' : `Bu, $${w > 0 ? 'x + y' : 'y - x'}$ ifadesinin değeri; ordinat sorulmuş.`], [c, 'Bu, $f(0)$.'], [ask === 'deger' ? v - 2 * w * x0 : y0 + 1, null]],
          first: `Noktayı $(x, f(x))$ yaz; ${what} tek harfle ne olur?`, solution: [`$g(x) = ${sum} = ${poly(g)}$.`, `$g'(x) = ${poly([b + w, 2 * a])} = 0$, $x = ${x0}$.`, ask === 'deger' ? `$g(${x0}) = ${plug(g, x0)}$.` : `$f(${x0}) = ${plug(f, x0)}$.`], data: { src: poly(f), w, ask, big: a < 0 },
        });
      },
    },
    {
      id: 'kisitli-ifade', title: 'İki harf bağlı, ifade en büyük', exam: 'AYT',
      see: '$x$ ile $y$ arasında bir eşitlik ($2x + y = 20$) ve ikisinin birlikte geçtiği bir ifade ($x \\cdot y$, $x^2 + y^2$); en büyük ya da en küçük değeri soruluyor.',
      move: 'Eşitlikten bir harfi çek, ifadeye yaz. Tek harf kalınca türevi 0 yap.',
      trap: 'İki harf varken türev almak. Biri değişince öbürü de değişir; önce bağla, sonra türet.',
      make: (rng) => {
        const kind = pick(rng, ['carpim', 'fark', 'kare', 'karma', 'agirlik', 'ters']);
        if (kind === 'carpim' || kind === 'fark') {
          const minus = kind === 'fark'; const [k, m] = until(rng, () => [int(rng, 1, 5), int(rng, 1, 6)], ([p, q]) => (p > 1 || q > 2) && !(minus && p === 4 && q === 2)); const S = 2 * k * m; const kx = coef(k, 'x'); const right = minus ? -k * m * m : k * m * m;
          return quiz(rng, {
            stem: `$x$ ve $y$ gerçel sayıları için $${kx} ${minus ? '-' : '+'} y = ${S}$ olduğuna göre, $x \\cdot y$ çarpımının **en ${minus ? 'küçük' : 'büyük'}** değeri kaçtır?`, right,
            wrong: [[minus ? k * m * m : -k * m * m, 'İşaret hatası.'], [m, 'Bu, $x$’in değeri; çarpım sorulmuş.'], [minus ? -k * m : k * m, 'Bu, $y$’nin değeri.'], [val(rat((minus ? -1 : 1) * S * S, 4)), k > 1 ? `$x = y$ sanılmış; eşit olması gereken $${kx}$ ile $y$.` : null], [right * 2, null], [S, null]],
            first: `$y$’yi çek: $y = ${minus ? `${kx} - ${S}` : `${S} - ${kx}`}$.`, solution: [`$g(x) = x(${minus ? `${kx} - ${S}` : `${S} - ${kx}`}) = ${poly(minus ? [0, -S, k] : [0, S, -k])}$.`, `$g'(x) = ${poly(minus ? [-S, 2 * k] : [S, -2 * k])} = 0$, $x = ${m}$; $y = ${minus ? -k * m : k * m}$.`, `$x \\cdot y = ${right}$.`], data: { kind, k, S },
          });
        }
        if (kind === 'kare') {
          const [k, m] = until(rng, () => [int(rng, 1, 4), int(rng, 1, 5)], ([p, q]) => p * q > 1); const S = (k + 1) * m; const right = k * (k + 1) * m * m; const ky = coef(k, 'y^2');
          return quiz(rng, {
            stem: `$x$ ve $y$ gerçel sayıları için $x + y = ${S}$ olduğuna göre, $x^2 + ${ky}$ ifadesinin **en küçük** değeri kaçtır?`, right,
            wrong: [[k > 1 ? val(rat((k + 1) * S * S, 4)) : S * S, k > 1 ? '$x = y$ alınmış; katsayılar farklıyken en küçük değer orada değil.' : 'Biri 0 alınmış; kareler toplamı böyle büyür.'], [k * m, 'Bu, $x$’in değeri.'], [m, 'Bu, $y$’nin değeri.'], [k * S * S, null], [right + m, null], [2 * right, null]],
            first: `$x = ${S} - y$ yaz.`, solution: [`$g(y) = (${S} - y)^2 + ${ky} = ${poly([S * S, -2 * S, k + 1], 'y')}$.`, `$g'(y) = ${poly([-2 * S, 2 * (k + 1)], 'y')} = 0$, $y = ${m}$; $x = ${k * m}$.`, `$${k * m}^2 + ${k === 1 ? '' : `${k} \\cdot `}${m}^2 = ${right}$.`], data: { kind, k, S },
          });
        }
        if (kind === 'karma') {
          const [h, c] = until(rng, () => [int(rng, -4, 4), int(rng, -6, 7)], ([p, q]) => p && q && !(p === 1 && q === 4) && 2 * p * q - p * p !== -p); const k = 2 * h; const right = k * c - h * h;
          return quiz(rng, {
            stem: `$x$ ve $y$ gerçel sayılar, $x - y ${signed(c)} = 0$ olduğuna göre, $x^2 ${k < 0 ? '-' : '+'} ${coef(Math.abs(k), 'y')}$ ifadesinin alabileceği **en küçük** değer kaçtır?`, right,
            wrong: [[k * c, '$x = 0$ alınmış.'], [k * c + 3 * h * h, '$x$ için işaret hatası.'], [-h, 'Bu, $x$’in değeri; ifade sorulmuş.'], [c - h, 'Bu, $y$’nin değeri.'], [right - 1, null]],
            first: `$y = x ${signed(c)}$ yaz; tek harf kalsın.`, solution: [`$g(x) = x^2 ${k < 0 ? '-' : '+'} ${Math.abs(k)}(x ${signed(c)}) = ${poly([k * c, k, 1])}$.`, `$g'(x) = ${poly([k, 2])} = 0$, $x = ${-h}$.`, `$g(${-h}) = ${plug([k * c, k, 1], -h)}$.`], data: { kind, k, c },
          });
        }
        if (kind === 'agirlik') {
          const [m, n, j, askY] = until(rng, () => [int(rng, 1, 5), int(rng, 1, 5), int(rng, 2, 9), rng() < 0.5], ([p, q, t]) => p !== q && gcd(p, q) === 1 && p + q <= 7 && !(p + q === 7 && t === 10)); const S = (m + n) * j; const w = (l, p) => (p === 1 ? l : `${l}^${p}`); const E = `${w('x', m)} \\cdot ${w('y', n)}`; const right = askY ? n * j : m * j;
          return quiz(rng, {
            stem: `$x$ ve $y$ pozitif gerçel sayılar ve $x + y = ${S}$. $${E}$ ifadesi **en büyük** değerini aldığında $${askY ? 'y' : 'x'}$ kaçtır?`, right,
            wrong: [[val(rat(S, 2)), 'Sayılar eşit alınmış; üsler farklı olduğu için pay da farklı.'], [askY ? m * j : n * j, `Bu, $${askY ? 'x' : 'y'}$ değeri.`], [S, 'Bu durumda öbür sayı 0, çarpım da 0 olur.'], [right + 1, null], [j, null], [right - 1, null]],
            first: `$y = ${S} - x$ yaz, sonra çarpım kuralı.`, solution: [`$g(x) = ${w('x', m)}(${S} - x)${n === 1 ? '' : `^${n}`}$.`, `Türev 0 olunca $${m === 1 ? '' : m}(${S} - x) = ${coef(n, 'x')}$, yani $x : y = ${m} : ${n}$.`, `${S}, $${m} + ${n}$ paya bölünür; bir pay ${j}. $x = ${m * j}$, $y = ${n * j}$.`], data: { kind, m, n, S, askY },
          });
        }
        const [k, plus] = until(rng, () => [int(rng, 1, 9), rng() < 0.4], ([p]) => p !== 4 && p !== 6); const right = plus ? 4 * k : 4 * k * k; const one = k === 1 ? '1' : `\\dfrac{1}{${k}}`;
        return quiz(rng, {
          stem: `$x$ ve $y$ pozitif gerçel sayıları için $\\dfrac{1}{x} + \\dfrac{1}{y} = ${one}$ olduğuna göre, $${plus ? 'x + y' : 'x \\cdot y'}$ ifadesinin **en küçük** değeri kaçtır?`, right,
          wrong: [[plus ? 4 * k * k : 4 * k, `Bu, $${plus ? 'x \\cdot y' : 'x + y'}$ ifadesinin en küçük değeri.`], [2 * k, 'Bu, $x$’in değeri.'], [k * k, `$x = y = ${k}$ alınmış; eşitlik sağlanmıyor.`], [plus ? 2 * k + 1 : 2 * k * k, null], [right + k, null]],
          first: 'Eşitliği düzenle, $y$’yi $x$ ile yaz.', solution: [`$y = \\dfrac{${coef(k, 'x')}}{x - ${k}}$ ($x > ${k}$).`, plus ? `$g(x) = x + \\dfrac{${coef(k, 'x')}}{x - ${k}}$, $g'(x) = 1 - \\dfrac{${k * k}}{(x - ${k})^2} = 0$: $x = ${2 * k}$, $y = ${2 * k}$.` : `$g(x) = \\dfrac{${coef(k, 'x^2')}}{x - ${k}}$, $g'(x) = \\dfrac{${k === 1 ? '' : k}x(x - ${2 * k})}{(x - ${k})^2} = 0$: $x = ${2 * k}$, $y = ${2 * k}$.`, `$${plus ? `${2 * k} + ${2 * k}` : `${2 * k} \\cdot ${2 * k}`} = ${right}$.`], data: { kind, k, plus },
        });
      },
    },
    {
      id: 'kok-ifade', title: 'Kökler üzerinden en büyük ifade', exam: 'AYT',
      see: 'Harfli bir ikinci derece denklem; $x_1^2 x_2 + x_1 x_2^2$ ya da $x_1^2 + x_2^2$ gibi köklü bir ifadenin en büyük ya da en küçük değeri soruluyor.',
      move: 'İfadeyi toplam ve çarpım cinsinden yaz: $x_1 x_2(x_1 + x_2)$. Kök–katsayı bağıntısıyla yalnız harfe bağlı bir fonksiyon kalır; türevini 0 yap.',
      trap: 'Kökleri bulmaya kalkmak. Kökler harfe bağlı; toplam ve çarpım tek satırda çıkar.',
      make: (rng) => {
        const kind = pick(rng, ['sp', 'sp', 'kareler', 'oran']);
        if (kind === 'sp') {
          const [j, flip, askA] = [pick(rng, [5, 6, 7, 8, 9, 10, -2, -3, -4, -5, -6]), rng() < 0.4, rng() < 0.3]; const c = 2 * j; const aAt = flip ? j : -j; const S = flip ? 'a' : '-a'; const P = flip ? `${c} - a` : `a ${signed(c)}`;
          return quiz(rng, {
            stem: `$x^2 ${flip ? '- ax - a' : '+ ax + a'} ${signed(c)} = 0$ denkleminin kökleri $x_1$ ve $x_2$’dir. $x_1^2 \\cdot x_2 + x_1 \\cdot x_2^2$ ifadesi${askA ? ' **en büyük** değerini aldığında $a$ kaçtır?' : 'nin **en büyük** değeri kaçtır?'}`, right: askA ? aAt : j * j,
            wrong: askA ? [[-aAt, 'Kökler toplamının işareti ters alınmış.'], [flip ? c : -c, 'Bu $a$ için ifade 0 olur.'], [j * j, 'Bu, ifadenin en büyük değeri.'], [2 * aAt + 1, null]] : [[-j * j, 'Kökler toplamının işareti ters alınmış.'], [aAt, 'Bu, $a$’nın değeri.'], [j, null], [2 * j * j, null], [c, null]],
            first: 'Ortak çarpan parantezine al: $x_1 x_2 (x_1 + x_2)$.', solution: [`$x_1 + x_2 = ${S}$, $x_1 x_2 = ${P}$.`, `$g(a) = ${flip ? `a(${P})` : `-a(${P})`} = ${poly(flip ? [0, c, -1] : [0, -c, -1], 'a')}$; $g'(a) = 0$: $a = ${aAt}$.`, askA ? `Bu $a$ için kökler gerçel; istenen $a = ${aAt}$.` : `En büyük değer $${j < 0 ? `(${j})` : j} \\cdot ${j < 0 ? `(${j})` : j} = ${j * j}$.`], data: { kind, c, flip, askA },
          });
        }
        if (kind === 'kareler') {
          const [p, q] = until(rng, () => [int(rng, -4, 6), int(rng, -8, 5)], ([x, y]) => x > y && x && y && x !== 1); const right = 2 * (p - q) - 1;
          return quiz(rng, {
            stem: `$x^2 - (a ${signed(p)})x + a ${signed(q)} = 0$ denkleminin kökleri $x_1$ ve $x_2$’dir. $x_1^2 + x_2^2$ ifadesinin **en küçük** değeri kaçtır?`, right,
            wrong: [[right + 1, '$x_1 + x_2 = 0$ alınmış; ama $x_1 x_2$ de $a$’ya bağlı.'], [1 - p, 'Bu, $a$’nın değeri.'], [1, 'Yalnız $(x_1 + x_2)^2$ alınmış.'], [-right, null], [right + 4, null]],
            first: '$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1 x_2$ yaz.', solution: [`$x_1 + x_2 = a ${signed(p)}$, $x_1 x_2 = a ${signed(q)}$.`, `$g(a) = (a ${signed(p)})^2 - 2(a ${signed(q)}) = ${poly([p * p - 2 * q, 2 * p - 2, 1], 'a')}$.`, `$g'(a) = ${poly([2 * p - 2, 2], 'a')} = 0$, $a = ${1 - p}$; $g(${1 - p}) = ${right}$. Bu $a$ için kökler gerçel.`], data: { kind, p, q },
          });
        }
        const [k, m, askN] = until(rng, () => [int(rng, 2, 6), int(rng, 1, 9), rng() < 0.6], ([a, b, t]) => t || (b % a && b > 1)); const right = askN ? k : val(rat(m, k));
        return quiz(rng, {
          stem: `$(n^2 + ${k * k})x^2 - ${coef(2 * m, 'n')}x - 1 = 0$ denkleminin kökleri toplamı ${askN ? '**en büyük** olduğunda $n$ kaçtır?' : 'en çok kaç olabilir?'}`, right,
          wrong: askN ? [[-k, 'Bu değer için toplam en **küçük** olur.'], [0, '$n = 0$ için toplam 0.'], [k * k, `$n^2 = ${k * k}$; karekökü alınmamış.`], [m === k ? 2 * k : m, null], [2 * k, null]] : [[k, 'Bu, $n$ değeri.'], [val(rat(2 * m, k)), null], [val(rat(m, k * k)), null], [m, null], [val(rat(m, 2 * k)), null], [val(rat(k, m)), null]],
          first: 'Kökler toplamını $n$’li bir kesir olarak yaz.', solution: [`$T(n) = \\dfrac{${coef(2 * m, 'n')}}{n^2 + ${k * k}}$.`, `$T'(n) = \\dfrac{${2 * m}(${k * k} - n^2)}{(n^2 + ${k * k})^2} = 0$: $n = ${k}$ ya da $n = -${k}$.`, askN ? `Toplam $n = ${k}$ için pozitif ve en büyük.` : `$T(${k}) = \\dfrac{${2 * m * k}}{${2 * k * k}} = ${tex(rat(m, k))}$.`], data: { kind, k, m, askN },
        });
      },
    },
    {
      id: 'hazir-kural', title: 'Kuralı verilmiş gerçek durum', exam: 'AYT',
      see: 'Fırlatılan taş, maliyet, yakıt: kural soruda **hazır**. En yüksek, en ucuz, en az soruluyor.',
      move: 'Önce soruya dön: kural neyi veriyor, soru neyi istiyor? Gerekirse böl ya da çarp (tane başına, 100 km başına). Sonra türevi 0 yap.',
      trap: 'Toplam maliyeti en küçük yapmaya çalışmak. Soru **bir tanenin** maliyetini istiyorsa önce $x$’e böl.',
      make: (rng) => {
        const kind = pick(rng, ['atis', 'ortalama', 'yakit']);
        if (kind === 'atis') {
          const [T, k, h0, askT] = until(rng, () => [int(rng, 1, 6), pick(rng, [5, 5, 4, 3, 2]), pick(rng, [0, 0, 10, 15, 20, 25]), rng() < 0.3], ([t, m, , q]) => m * t * t < 200 && !(q && t < 2)); const v = 2 * k * T; const top = h0 + k * T * T;
          return quiz(rng, {
            stem: `${h0 ? `${h0} metre yükseklikteki bir balkondan` : 'Yerden'} yukarı doğru atılan bir topun $t$ saniye sonraki yüksekliği $h(t) = ${h0 ? `${h0} + ` : ''}${v}t - ${k}t^2$ metredir. Top ${askT ? 'en yüksek noktaya **kaçıncı saniyede** ulaşır?' : '**en çok** kaç metre yüksekliğe çıkar?'}`, right: askT ? T : top,
            wrong: askT ? [[2 * T, h0 ? 'Bu anda top, atıldığı yüksekliğe geri döner.' : 'Bu anda top yere düşer.'], [top, 'Bu, en büyük yükseklik.'], [v, 'Bu, ilk hız.'], [T + 1, null]] : [[T, 'Bu, süre; yükseklik sorulmuş.'], [h0 ? top - h0 : v, h0 ? 'Balkonun yüksekliği eklenmemiş.' : 'Bu, ilk hız.'], [h0 + v * T, 'Yalnız çıkış terimi alınmış; $t^2$’li terim unutulmuş.'], [h0 + v - k, 'Bu, 1. saniyedeki yükseklik.'], [top + k, null]],
            first: 'En yüksekte hız kaçtır?', solution: [`$h'(t) = ${v} - ${2 * k}t = 0$, $t = ${T}$.`, askT ? 'Tepe noktasında hız 0; top artık inişe geçer.' : `$h(${T}) = ${h0 ? `${h0} + ` : ''}${v * T} - ${k * T * T} = ${top}$ metre.`], data: { kind, v, k, h0, askT },
          });
        }
        if (kind === 'ortalama') {
          const [p, m, q, askX] = until(rng, () => [int(rng, 1, 4), int(rng, 2, 10), int(rng, 3, 30), rng() < 0.35], ([a, b, c]) => !(a === 1 && b === 4 && c === 12) && 2 * a * b !== c); const r = p * m * m; const best = 2 * p * m + q; const C = poly([r, q, p]);
          return quiz(rng, {
            stem: `Bir atölyede $x$ tane ürünün toplam maliyeti $${C}$ TL’dir. ${askX ? '**Bir ürünün** maliyetinin en az olması için kaç ürün üretilmelidir?' : '**Bir ürünün** maliyeti en az kaç TL olabilir?'}`, right: askX ? m : best,
            wrong: askX ? [[best, 'Bu, bir ürünün en az maliyeti.'], [r, 'Bu, sabit gider.'], [m * m, `$x^2 = ${m * m}$; karekökü alınmamış.`], [1, null], [2 * m, null]] : [[q, 'Yalnız ortadaki katsayı alınmış.'], [2 * p * m, `Her üründe bulunan ${q} TL eklenmemiş.`], [m, 'Bu, ürün sayısı.'], [p + q + r, 'Bu, tek ürün üretildiğindeki maliyet.'], [polyAt([r, q, p], m), 'Bu, toplam maliyet; ürün sayısına bölünmemiş.']],
            first: 'Toplam maliyeti $x$’e böl.', solution: [`Tane başına $g(x) = ${coef(p, 'x')} + ${q} + \\dfrac{${r}}{x}$.`, `$g'(x) = ${p} - \\dfrac{${r}}{x^2} = 0$, $x = ${m}$.`, askX ? `Bu sayıda artan parça ile azalan parça eşit: $${p * m} = \\dfrac{${r}}{${m}}$.` : `$g(${m}) = ${p * m} + ${q} + ${p * m} = ${best}$.`], data: { kind, p, q, r, askX },
          });
        }
        const [V, b] = until(rng, () => [pick(rng, [40, 50, 60, 70, 80, 90, 100]), pick(rng, [4, 5, 8, 9, 10, 12, 16, 20])], ([x, y]) => (x * x) % y === 0 && (200 * y) % x === 0 && 200 * y <= 40 * x); const a = (V * V) / b; const L = (200 * b) / V; const askV = rng() < 0.5;
        return quiz(rng, {
          stem: `Sabit $V$ km/sa hızla giden bir araç, bir **saatte** $f(V) = \\dfrac{V^2}{${a}} + ${b}$ litre yakıt harcıyor. Araç 100 km’lik yolu ${askV ? 'en az yakıtla gitmek için saatte kaç km hızla gitmelidir?' : 'en az kaç litre yakıtla gidebilir?'}`, right: askV ? V : L,
          wrong: askV ? [[0, 'Saatlik tüketim en küçük yapılmış; o hızla yol bitmez.'], [b, 'Bu, saatlik sabit tüketim.'], [V + 10, null], [V - 10, null], [V / 2, null]] : [[2 * b, 'Bu, bir saatte harcanan yakıt; yol 100 km.'], [V, 'Bu, hız.'], [b, 'Yalnız sabit terim alınmış.'], [L / 2, null], [L * 2, null]],
          first: '100 km kaç saat sürer? Saatlik tüketimle çarp.', solution: [`Süre $\\dfrac{100}{V}$ saat; yakıt $Y(V) = \\dfrac{100}{V} \\cdot f(V) = 100\\left(\\dfrac{V}{${a}} + \\dfrac{${b}}{V}\\right)$.`, `$Y'(V) = 100\\left(\\dfrac{1}{${a}} - \\dfrac{${b}}{V^2}\\right) = 0$, $V^2 = ${a * b}$, $V = ${V}$.`, askV ? `Hız ${V} km/sa.` : `$Y(${V}) = 100 \\cdot \\dfrac{${2 * b}}{${V}} = ${L}$ litre.`], data: { kind, a, b, askV },
        });
      },
    },
    {
      id: 'cit', title: 'Telle çevrilen bahçe', exam: 'AYT',
      see: 'Bir kenarı duvar olan bahçe, belli uzunlukta tel (birkaç **sıra**, bazen bir **kapı**); alan en çok soruluyor.',
      move: 'Önce bir sıranın uzunluğunu bul: tel ÷ sıra sayısı; kapı varsa ekle. Diklere $x$ de, paralel kenarı yaz, alanı türet.',
      trap: 'Bütün teli çevre sanmak. 3 sıra çekildiyse bir sıra için telin üçte biri var.',
      make: (rng) => {
        const [j, m, n, g, side] = until(rng, () => [int(rng, 3, 20), rng() < 0.7 ? 2 : 3, pick(rng, [1, 2, 3, 4, 5]), pick(rng, [0, 0, 2, 3, 4, 5]), rng() < 0.25], ([a, b, , d]) => b * a > d + 1 && a * b * a <= 1200 && !(a === 10 && b === 2)); const row = 2 * m * j - g; const T = n * row; const [area, long] = [m * j * j, m * j]; const all = whole(rat((T + g) ** 2, 4 * m));
        return quiz(rng, {
          stem: `Bir kenarı duvar olan dikdörtgen biçimindeki bir bahçenin öbür üç kenarına${m === 3 ? ' ve bahçeyi ikiye ayıran, duvara dik bir bölmeye' : ''} ${n > 1 ? `**${n} sıra** ` : ''}tel çekiliyor.${g ? ` Duvarın karşısındaki kenarda ${g} metrelik kapı yerine tel çekilmiyor.` : ''} Kullanılan telin uzunluğu ${T} metre olduğuna göre, ${side ? 'bahçenin alanı **en büyük** olduğunda duvarın karşısındaki kenar kaç metredir?' : 'bahçenin alanı **en çok** kaç metrekaredir?'}`, right: side ? long : area,
          wrong: side ? [[j, 'Bu, duvara dik kenar.'], [area, 'Bu, bahçenin alanı.'], [long - g || null, 'Kapı eklenmemiş.'], [n > 1 ? val(rat(T + g, 2)) : 2 * long, n > 1 ? `Telin ${n} sıra çekildiği unutulmuş.` : null], [long + 1, null]] : [[n > 1 ? all : 2 * area, n > 1 ? `Telin ${n} sıra çekildiği unutulmuş; bir sıra ${row} metre.` : null], [g ? whole(rat(row * row, 4 * m)) : null, 'Kapının yeri de kenara dahildir; eklenmemiş.'], [j * j, 'Yalnız dik kenarın karesi alınmış.'], [long, 'Bu, duvarın karşısındaki kenar.'], [whole(rat((row + g) ** 2, (m + 1) ** 2)), 'Tel çekilen kenarlar eşit alınmış; alan böyle en büyük olmaz.'], [2 * area, null], [area + long, null]],
          first: n > 1 ? `Bir sıra tel kaç metre?` : 'Duvara dik kenara $x$ de; karşı kenarı $x$ ile yaz.', solution: [`${n > 1 ? `Bir sıra $${T} \\div ${n} = ${row}$ metre.` : `Tel ${T} metre.`}${g ? ` Kapıyla birlikte kenarların toplamı $${row} + ${g} = ${row + g}$.` : ''}`, `Dik kenarlar $x$: karşı kenar $${row + g} - ${m}x$. Alan $A(x) = ${poly([0, row + g, -m])}$.`, `$A'(x) = ${poly([row + g, -2 * m])} = 0$, $x = ${j}$; karşı kenar ${long}.${side ? '' : ` Alan $${j} \\cdot ${long} = ${area}$.`}`], data: { T, n, g, m, side },
        });
      },
    },
    {
      id: 'dikdortgen-dogru', title: 'Köşesi doğru üstünde olan dikdörtgen', exam: 'AYT',
      see: 'Eksenlere ya da üçgenin tabanına oturan bir dikdörtgen; bir köşesi **doğru** üzerinde geziyor. En büyük alan soruluyor.',
      move: 'Köşeye $(x, y)$ de. Doğrunun denklemi $y$’yi $x$’e bağlar; alan $x \\cdot y$ tek harfe iner.',
      trap: 'Köşeyi doğrunun bir ucuna koymak. Uçlarda dikdörtgen çizgiye iner, alan 0 olur.',
      make: (rng) => {
        if (rng() < 0.3) {
          const [B, H] = until(rng, () => [2 * int(rng, 2, 15), 2 * int(rng, 2, 15)], ([p, q]) => p !== q && (p * q) % 4 === 0 && !(p === 16 && q === 12) && !(p === 12 && q === 16)); const right = (B * H) / 4;
          return quiz(rng, {
            stem: `$ABC$ üçgeninde $|BC| = ${B}$ cm ve $A$ köşesinden inen yükseklik ${H} cm’dir; $B$ ve $C$ açıları dardır. Bir kenarı $[BC]$ üzerinde, öbür iki köşesi $[AB]$ ve $[AC]$ üzerinde olan dikdörtgenin alanı **en çok** kaç santimetrekaredir?`, right,
            wrong: [[(B * H) / 2, 'Bu, üçgenin alanı.'], [whole(rat(B * H, 3)), null], [whole(rat(B * H, 8)), 'Alan ikiye bir kez fazla bölünmüş.'], [whole(rat(3 * B * H, 8)), null], [B * H, null], [B + H, null]],
            first: 'Dikdörtgenin yüksekliğine $h$ de; üstte kalan küçük üçgen büyüğe benzer.', solution: [`Benzerlik: genişlik $w = ${B} \\cdot \\dfrac{${H} - h}{${H}}$.`, `$A(h) = ${tex(rat(B, H))} \\cdot h(${H} - h)$; türev 0: $h = ${H / 2}$.`, `Genişlik ${B / 2}; alan $${B / 2} \\cdot ${H / 2} = ${right}$. Üçgenin alanının tam yarısı.`], data: { kind: 'ucgen', B, H },
          });
        }
        const [i, j, ask] = until(rng, () => [int(rng, 1, 9), int(rng, 1, 9), pick(rng, ['alan', 'alan', 'apsis'])], ([a, b]) => a !== b && a * b > 2 && !['6,9', '2,4', '4,2', '2,3', '3,2'].includes([a, b].join())); const [A, B] = [2 * i, 2 * j]; const g = gcd(A, B); const [p, q, r] = [B / g, A / g, (A * B) / g]; const line = `${coef(p, 'x')} + ${coef(q, 'y')} = ${r}`; const right = ask === 'alan' ? i * j : i;
        const figure = { x: [-A * 0.09, A * 1.1], y: [-B * 0.11, B * 1.12], xTickStep: 100, yTickStep: 100, xLabel: 'x', yLabel: 'y', height: 270, items: [{ type: 'rect', x: 0, y: 0, w: A * 0.38, h: B * 0.62, color: 'blue', opacity: 0.25 }, { type: 'segment', from: [0, B], to: [A, 0], color: 'navy', width: 3.6 }, { type: 'segment', from: [0, B * 0.62], to: [A * 0.38, B * 0.62], color: 'blue', width: 2.6 }, { type: 'segment', from: [A * 0.38, 0], to: [A * 0.38, B * 0.62], color: 'blue', width: 2.6 }, { type: 'point', x: A * 0.38, y: B * 0.62, color: 'red', r: 7 }, { type: 'text', x: A * 0.38, y: B * 0.62, text: 'B', color: 'red', dx: 11, dy: -6, size: 16 }, { type: 'text', x: A * 0.38, y: 0, text: 'A', color: 'ink', dy: 18, anchor: 'middle', size: 15 }, { type: 'text', x: 0, y: B * 0.62, text: 'C', color: 'ink', dx: -9, dy: 5, anchor: 'end', size: 15 }], ariaLabel: `Eğimi negatif bir doğru ve altında, B köşesi doğru üzerinde olan OABC dikdörtgeni` };
        return quiz(rng, {
          stem: `Dik koordinat düzleminde $OABC$ dikdörtgeninin $A$ ve $C$ köşeleri eksenler, $B$ köşesi birinci bölgede $${line}$ doğrusu üzerindedir. ${ask === 'alan' ? 'Dikdörtgenin alanı **en çok** kaç birimkaredir?' : 'Dikdörtgenin alanı **en büyük** olduğunda $B$ noktasının apsisi kaçtır?'}`, right,
          wrong: ask === 'alan' ? [[2 * i * j, 'Bu, doğrunun eksenlerle oluşturduğu üçgenin alanı; dikdörtgen bunun yarısı kadar olabilir.'], [4 * i * j, null], [whole(rat(r * r, (p + q) ** 2)), 'Kare alınmış; alan böyle en büyük olmaz.'], [i + j, 'Bu, koordinatların toplamı.'], [i * j + i, null], [i * j + j, null]] : [[j, 'Bu, ordinat.'], [A, 'Burada alan 0: köşe eksene iner.'], [val(rat(r, p + q)), 'Kare alınmış; alan böyle en büyük olmaz.'], [i * j, 'Bu, en büyük alan.'], [i + 1, null]],
          first: '$B(x, y)$: alan $x \\cdot y$. Doğru $y$’yi $x$’e nasıl bağlıyor?', solution: [`$y = ${q === 1 ? `${r} - ${coef(p, 'x')}` : `\\dfrac{${r} - ${coef(p, 'x')}}{${q}}`}$; alan $A(x) = ${q === 1 ? `x(${r} - ${coef(p, 'x')})` : `\\dfrac{x(${r} - ${coef(p, 'x')})}{${q}}`}$.`, `$A'(x) = 0$: $${r} - ${2 * p}x = 0$, $x = ${i}$; $y = ${j}$. Köşe, doğru parçasının tam **ortasında**.`, ask === 'alan' ? `Alan $${i} \\cdot ${j} = ${i * j}$.` : `Apsis ${i}.`], figure, data: { kind: 'kose', p, q, r, ask },
        });
      },
    },
    {
      id: 'dikdortgen-egri', title: 'Köşesi eğri üstünde olan dikdörtgen', exam: 'AYT',
      see: 'Parabolün, yarım çemberin ya da $y = \\sqrt{x}$ eğrisinin içine çizilmiş bir dikdörtgen; en büyük alan soruluyor.',
      move: 'Eğri üstündeki köşenin apsisine $x$ de. Yükseklik eğrinin değeri; taban simetri varsa $2x$, yoksa uca kalan uzaklık.',
      trap: 'Simetrik şekilde tabanı $x$ yazmak. Köşe $x$ kadar sağda ise taban $2x$’tir.',
      make: (rng) => {
        const kind = pick(rng, ['parabol', 'ters', 'taban', 'cember', 'karekok', 'kup']);
        if (kind === 'parabol' || kind === 'ters') {
          const k = until(rng, () => int(rng, 1, 5), (v) => kind !== 'ters' || v !== 2); const c = 3 * k * k; const right = 4 * k ** 3; const up = kind === 'ters';
          return quiz(rng, {
            stem: up ? `$y = x^2$ parabolü ile $y = ${c}$ doğrusu arasında kalan bölgeye, iki köşesi parabol, iki köşesi doğru üzerinde olan dikdörtgenler çiziliyor. Bu dikdörtgenlerin alanı **en çok** kaç birimkaredir?` : `Bir kenarı $x$ ekseni üzerinde, öbür iki köşesi $y = ${c} - x^2$ parabolü üzerinde ve $x$ ekseninin üstünde olan dikdörtgenlerin alanı **en çok** kaç birimkaredir?`, right,
            wrong: [[2 * k ** 3, 'Taban $x$ değil $2x$: parabol $y$ eksenine göre simetrik.'], [2 * k * k, 'Bu, dikdörtgenin yüksekliği.'], [k, 'Bu, köşenin apsisi.'], [6 * k ** 3, null], [8 * k ** 3, null], [3 * k ** 3 + 1, null]],
            first: `Sağdaki köşenin apsisi $x$: taban $2x$, yükseklik $${c} - x^2$.`, solution: [`$A(x) = 2x(${c} - x^2) = ${2 * c}x - 2x^3$.`, `$A'(x) = ${2 * c} - 6x^2 = 0$, $x = ${k}$.`, `$A(${k}) = ${2 * k} \\cdot ${2 * k * k} = ${right}$.`], data: { kind, c },
          });
        }
        if (kind === 'taban' || kind === 'kup') {
          const cube = kind === 'kup'; const k = until(rng, () => (cube ? int(rng, 1, 2) : int(rng, 1, 4)), (v) => cube || v !== 2); const n = (cube ? 4 : 3) * k; const at = n - k; const P = cube ? 'x^3' : 'x^2'; const F = (x) => (n - x) * (cube ? x ** 3 : x * x); const right = F(at);
          return quiz(rng, {
            stem: `Bir kenarı $x$ ekseni, bir kenarı $x = ${n}$ doğrusu üzerinde olan ve bir köşesi $y = ${P}$ eğrisinin birinci bölgedeki parçasında bulunan dikdörtgenlerin alanı **en çok** kaç birimkaredir?`, right,
            wrong: [[val(rat(n ** (cube ? 4 : 3), cube ? 16 : 8)), 'Taban, uzunluğun yarısı alınmış.'], [at, 'Bu, köşenin apsisi.'], [cube ? at ** 3 : at * at, 'Bu, dikdörtgenin yüksekliği.'], [k, 'Bu, dikdörtgenin tabanı.'], [F(at - 1) || null, null], [right + n, null]],
            first: `Köşenin apsisi $x$: taban $${n} - x$, yükseklik $${P}$.`, solution: [`$A(x) = (${n} - x) \\cdot ${P} = ${cube ? `${n}x^3 - x^4` : `${n}x^2 - x^3`}$.`, `$A'(x) = ${cube ? `${3 * n}x^2 - 4x^3 = 4x^2(${at} - x)` : `${2 * n}x - 3x^2 = 3x(${at} - x)`} = 0$, $x = ${at}$.`, `Alan $${k} \\cdot ${cube ? at ** 3 : at * at} = ${right}$.`], data: { kind, n },
          });
        }
        if (kind === 'cember') {
          const [r, tri] = until(rng, () => [int(rng, 2, 20), rng() < 0.3], ([a, t]) => ![4, 8, 15].includes(a) && (!t || a % 2 === 0)); if (tri) return quiz(rng, {
            stem: `Merkezi orijin olan $x^2 + y^2 = ${2 * r * r}$ çemberinin birinci bölgedeki parçası üzerinde bir $P(x, y)$ noktası alınıyor. İki kenarı eksenler üzerinde, bir köşesi $P$ olan dikdörtgenin **çevresi** en çok kaç birimdir?`, right: 4 * r,
            wrong: [[r, 'Bu, $P$ noktasının apsisi.'], [2 * r, 'Yalnız $x + y$ alınmış; çevre bunun iki katı.'], [r * r, 'Bu, dikdörtgenin alanı.'], [8 * r, null], [3 * r, null]],
            first: 'Çevre $2(x + y)$. Çemberden $y$’yi yaz.', solution: [`$g(x) = 2\\left(x + \\sqrt{${2 * r * r} - x^2}\\right)$, $g'(x) = 2\\left(1 - \\dfrac{x}{\\sqrt{${2 * r * r} - x^2}}\\right) = 0$.`, `$x = \\sqrt{${2 * r * r} - x^2}$, yani $x = y$; $x^2 = ${r * r}$, $x = ${r}$.`, `Çevre $2(${r} + ${r}) = ${4 * r}$.`], data: { kind: 'cevre', c: 2 * r * r },
          });
          return quiz(rng, {
            stem: `Yarıçapı ${r} birim olan **yarım çemberin** içine, bir kenarı çap üzerinde ve öbür iki köşesi çember üzerinde olan dikdörtgenler çiziliyor. Bu dikdörtgenlerin alanı **en çok** kaç birimkaredir?`, right: r * r,
            wrong: [[val(rat(r * r, 2)), 'Taban $x$ değil $2x$: merkezin iki yanı da var.'], [2 * r * r, 'Taban çap, yükseklik yarıçap alınmış; o köşeler çemberin dışında kalır.'], [2 * r, null], [val(rat(3 * r * r, 4)), null], [r * r + r, null]],
            first: `Köşe $(x, y)$: $x^2 + y^2 = ${r * r}$, alan $2xy$.`, solution: [`$A(x) = 2x\\sqrt{${r * r} - x^2}$. En büyük olduğu yerde karesi de en büyük: $4x^2(${r * r} - x^2)$.`, `Türev 0: $${8 * r * r}x - 16x^3 = 0$, $x^2 = ${tex(rat(r * r, 2))}$; $y^2$ de aynı.`, `$A = 2xy = 2 \\cdot ${tex(rat(r * r, 2))} = ${r * r}$.`], data: { kind, r },
          });
        }
        const m = int(rng, 1, 5); const n = 3 * m * m; const right = 2 * m ** 3;
        return quiz(rng, {
          stem: `Bir kenarı $x$ ekseni, bir kenarı $x = ${n}$ doğrusu üzerinde olan ve bir köşesi $y = \\sqrt{x}$ eğrisi üzerinde bulunan dikdörtgenlerin alanı **en çok** kaç birimkaredir?`, right,
          wrong: [[m, 'Bu, dikdörtgenin yüksekliği.'], [2 * m * m, 'Bu, dikdörtgenin tabanı.'], [m * m, 'Bu, köşenin apsisi.'], [3 * m ** 3, null], [m ** 3, null], [4 * m ** 3, null]],
          first: `Köşenin apsisi $x$: taban $${n} - x$, yükseklik $\\sqrt{x}$.`, solution: [`$A(x) = (${n} - x)\\sqrt{x}$.`, `$A'(x) = -\\sqrt{x} + \\dfrac{${n} - x}{2\\sqrt{x}} = 0$: $${n} - x = 2x$, $x = ${m * m}$.`, `Alan $${2 * m * m} \\cdot ${m} = ${right}$.`], data: { kind, n },
        });
      },
    },
    {
      id: 'kutu-hacmi', title: 'Köşeleri kesilip katlanan karton', exam: 'AYT',
      see: 'Kartonun dört köşesinden eş kareler kesiliyor, kenarlar kıvrılıp **üstü açık kutu** yapılıyor; hacim en çok.',
      move: 'Kesilen karenin kenarı $x$: yükseklik $x$, taban kenarları kartondan $2x$ kısa. Hacmi yaz, türevi 0 yap.',
      trap: 'Taban kenarından bir $x$ çıkarmak. Kesim iki uçta: $2x$ gider.',
      make: (rng) => {
        if (rng() < 0.45) {
          const [[a, b, x], cut] = until(rng, () => [pick(rng, [[5, 8, 1], [10, 16, 2], [15, 24, 3], [16, 21, 3], [9, 24, 2], [14, 30, 3], [24, 45, 5], [20, 32, 4], [18, 48, 4]]), rng() < 0.5], () => true); const V = x * (a - 2 * x) * (b - 2 * x); const other = rat(a * b, 12 * x);
          return quiz(rng, {
            stem: `Kenarları ${a} cm ve ${b} cm olan dikdörtgen biçimindeki kartonun dört köşesinden eş kareler kesilip kenarlar kıvrılarak üstü açık bir kutu yapılıyor. Kutunun hacmi **${cut ? 'en büyük' : 'en çok'}** ${cut ? 'olduğunda kesilen karelerin bir kenarı kaç cm’dir?' : 'kaç $\\text{cm}^3$ olabilir?'}`, right: cut ? x : V,
            wrong: cut ? [[val(other), `Bu kök aralığın dışında: kısa kenar ${a} cm, $x$ en çok ${say(a / 2)} olabilir.`], [val(rat(a, 6)), 'Karton kare sanılmış.'], [val(rat(a, 2)), 'Bu durumda taban kalmaz.'], [x + 1, null], [2 * x, null], [x + 2, null]] : [[(a - x) * (b - x) * x, 'Taban kenarından yalnız bir $x$ çıkarılmış; kesim iki uçta.'], [(a - 2 * x) * (b - 2 * x), 'Bu, tabanın alanı.'], [x, 'Bu, kesilen karenin kenarı.'], [(x + 1) * (a - 2 * x - 2) * (b - 2 * x - 2) || null, `Bu, $x = ${x + 1}$ için hacim; daha büyüğü var.`], [x * (a - 2 * x) * b, 'Kesim yalnız bir kenardan düşülmüş.']],
            first: `Kesilen kenar $x$: taban $${a} - 2x$’e $${b} - 2x$, yükseklik $x$.`, solution: [`$V(x) = x(${a} - 2x)(${b} - 2x) = ${poly([0, a * b, -2 * (a + b), 4])}$.`, `$V'(x) = ${poly([a * b, -4 * (a + b), 12])} = 0$: $x = ${x}$ ya da $x = ${tex(other)}$. İkincisi kısa kenarın yarısını (${say(a / 2)} cm) aşıyor; olmaz.`, cut ? `Kesilen karenin kenarı ${x} cm.` : `$V(${x}) = ${x} \\cdot ${a - 2 * x} \\cdot ${b - 2 * x} = ${V}$.`], data: { a, b, cut },
          });
        }
        const [k, cut] = until(rng, () => [int(rng, 1, 6), rng() < 0.45], ([a, c]) => !(c && (a === 2 || a === 6)) && !(!c && a === 1)); const L = 6 * k;
        return quiz(rng, {
          stem: `Kenarı ${L} cm olan kare kartonun dört köşesinden eş kareler kesilip kenarlar kıvrılarak üstü açık bir kutu yapılıyor. ${cut ? 'Kutunun hacmi **en büyük** olduğunda kesilen karelerin bir kenarı kaç cm’dir?' : 'Kutunun hacmi **en çok** kaç $\\text{cm}^3$ olabilir?'}`, right: cut ? k : 16 * k ** 3,
          wrong: cut ? [[3 * k, 'Bu durumda taban kalmaz; hacim 0 olur.'], [2 * k, 'Taban kenarından yalnız bir $x$ çıkarılmış.'], [val(rat(3 * k, 2)), null], [4 * k, 'Bu, tabanın kenarı.'], [k + 1, null]] : [[16 * k * k, 'Bu, tabanın alanı; yükseklikle çarpılmamış.'], [k, 'Bu, kesilen karenin kenarı.'], [32 * k ** 3, 'Taban kenarından yalnız bir $x$ çıkarılmış.'], [8 * k ** 3, null], [18 * k ** 3, null]],
          first: `Kesilen karenin kenarı $x$: taban kenarı $${L} - 2x$, yükseklik $x$.`, solution: [`$V(x) = x(${L} - 2x)^2$.`, `$V'(x) = (${L} - 2x)(${L} - 6x) = 0$; $0 < x < ${3 * k}$ içinde $x = ${k}$.`, cut ? `Kesilen karenin kenarı ${k} cm; kartonun kenarının altıda biri.` : `$V(${k}) = ${k} \\cdot ${4 * k}^2 = ${16 * k ** 3}$.`], data: { a: L, b: L, cut },
        });
      },
    },
    {
      id: 'cisim', title: 'En büyük hacimli cisim', exam: 'AYT',
      see: 'Koninin içine silindir, döndürülen dikdörtgen, piramit, kare tabanlı depo: bir ölçü sabit, **hacim** en çok.',
      move: 'Hacim formülünde iki harf var. Şekildeki sabit bilgiden (benzerlik, toplam, yüzey) birini öbürüyle yaz; tek harf kalsın.',
      trap: 'Yarıçapı ve yüksekliği ayrı ayrı büyütmeye çalışmak. Biri büyüyünce öbürü küçülür.',
      make: (rng) => {
        const kind = pick(rng, ['koni', 'koni', 'dondur', 'piramit', 'depo']);
        if (kind === 'koni') {
          const [k, j, ask] = until(rng, () => [int(rng, 1, 5), int(rng, 1, 6), pick(rng, ['yukseklik', 'hacim', 'yaricap'])], ([a, b, t]) => a !== b && !(t === 'hacim' && 4 * a * a * b > 300)); const [R, H] = [3 * k, 3 * j]; const right = { yukseklik: j, hacim: 4 * k * k * j, yaricap: 2 * k }[ask]; const m = rat(H, R);
          return quiz(rng, {
            stem: `Taban yarıçapı ${R} cm, yüksekliği ${H} cm olan dik koninin içine, tabanları aynı düzlemde olan dik silindirler yerleştiriliyor. ${{ yukseklik: 'Hacmi **en büyük** olan silindirin yüksekliği kaç cm’dir?', hacim: 'Silindirin hacmi **en çok** kaç $\\pi\\ \\text{cm}^3$ olabilir?', yaricap: 'Hacmi **en büyük** olan silindirin taban yarıçapı kaç cm’dir?' }[ask]}`, right,
            wrong: { yukseklik: [[2 * k, 'Bu, silindirin yarıçapı.'], [val(rat(H, 2)), 'Koninin yüksekliğinin yarısı alınmış.'], [2 * j, `Bu, silindirin üstünde kalan küçük koninin yüksekliği.`], [H, 'Bu durumda silindirin yarıçapı 0 olur.'], [j + 1, null]], hacim: [[9 * k * k * j, 'Bu, koninin hacmi.'], [k * k * 2 * j, 'Yarıçap ile kalan parça karışmış.'], [4 * k * k, 'Bu, tabanın alanı; yükseklikle çarpılmamış.'], [val(rat(27 * k * k * j, 8)), 'Yarıçap ve yükseklik koninin yarısı alınmış.'], [right + 2, null]], yaricap: [[j, 'Bu, silindirin yüksekliği.'], [val(rat(R, 2)), 'Koninin yarıçapının yarısı alınmış.'], [k, null], [R, 'Bu durumda silindirin yüksekliği 0 olur.'], [2 * k + 1, null]] }[ask],
            first: 'Yandan kesite bak: üstte kalan küçük üçgen, büyük üçgene benzer.', solution: [`Silindirin yarıçapı $r$, yüksekliği $h$: $\\dfrac{${H} - h}{${H}} = \\dfrac{r}{${R}}$, $h = ${H} - ${m.d === 1 ? coef(m.n, 'r') : `${tex(m)}r`}$.`, `$V(r) = \\pi r^2 h$, $V'(r) = 0$: $r = ${2 * k}$ (koninin yarıçapının üçte ikisi).`, `$h = ${j}$${ask === 'hacim' ? `; hacim $${4 * k * k} \\cdot ${j} = ${right}$ ($\\pi$ ile)` : ''}.`], data: { kind, R, H, ask },
          });
        }
        if (kind === 'dondur') {
          const [k, ask] = until(rng, () => [int(rng, 1, 6), rng() < 0.6], ([a, t]) => a > 1 || !t); const P = 6 * k; const right = ask ? 4 * k ** 3 : k;
          return quiz(rng, {
            stem: `Çevresi ${P} birim olan bir dikdörtgen, bir kenarı etrafında $360^\\circ$ döndürülerek silindir elde ediliyor. ${ask ? 'Silindirin hacmi **en çok** kaç $\\pi$ birimküptür?' : 'Silindirin hacmi **en büyük** olduğunda yüksekliği kaç birimdir?'}`, right,
            wrong: ask ? [[val(rat(27 * k ** 3, 8)), 'Kenarlar eşit alınmış; formülde yarıçapın karesi var.'], [2 * k ** 3, 'Yarıçap ile yükseklik yer değiştirmiş.'], [2 * k * k, 'Bu, dikdörtgenin alanı.'], [4 * k * k, null], [27 * k ** 3, null]] : [[2 * k, 'Bu, silindirin yarıçapı.'], [val(rat(3 * k, 2)), 'Kenarlar eşit alınmış.'], [3 * k, 'Bu, iki kenarın toplamı.'], [k + 3, null], [4 * k, null]],
            first: `İki komşu kenarın toplamı ${3 * k}. Biri yarıçap, biri yükseklik.`, solution: [`$h = ${3 * k} - r$; $V(r) = \\pi r^2(${3 * k} - r)$.`, `$V'(r) = \\pi(${6 * k}r - 3r^2) = 0$, $r = ${2 * k}$, $h = ${k}$.`, ask ? `$V = ${4 * k * k} \\cdot ${k} \\pi = ${right}\\pi$.` : `Yükseklik ${k} birim.`], data: { kind, P, ask },
          });
        }
        if (kind === 'piramit') {
          const [k, ask] = until(rng, () => [int(rng, 1, 5), rng() < 0.6], ([a, t]) => !(t && a === 2)); const a = 3 * k; const S = 6 * a; const right = ask ? 2 * a ** 3 / 3 : a;
          return quiz(rng, {
            stem: `Taban çevresi ile yüksekliğinin toplamı ${S} birim olan **kare dik piramitler** çiziliyor. ${ask ? 'Bu piramitlerin hacmi **en çok** kaç birimküptür?' : 'Hacmi **en büyük** olan piramidin taban kenarı kaç birimdir?'}`, right,
            wrong: ask ? [[2 * a ** 3, 'Piramidin hacmindeki $\\dfrac{1}{3}$ unutulmuş.'], [a ** 3, null], [a * a, 'Bu, tabanın alanı.'], [2 * a * a, null], [right + a, null]] : [[2 * a, 'Bu, yükseklik.'], [val(rat(S, 5)), 'Beş uzunluk eşit alınmış.'], [4 * a, 'Bu, taban çevresi.'], [val(rat(S, 8)), 'Çevre ile yükseklik eşit alınmış.'], [a + 1, null]],
            first: 'Taban kenarı $a$: çevre $4a$, yükseklik ne kalır?', solution: [`$h = ${S} - 4a$; $V(a) = \\dfrac{a^2(${S} - 4a)}{3}$.`, `$V'(a) = \\dfrac{${2 * S}a - 12a^2}{3} = 0$, $a = ${a}$; $h = ${2 * a}$.`, ask ? `$V = \\dfrac{${a * a} \\cdot ${2 * a}}{3} = ${right}$.` : `Taban kenarı ${a} birim.`], data: { kind, S, ask },
          });
        }
        const [k, ask] = until(rng, () => [int(rng, 1, 5), rng() < 0.6], ([a, t]) => a > 1 || t); const a = 2 * k; const A = 3 * a * a; const right = ask ? (a ** 3) / 2 : a;
        return quiz(rng, {
          stem: `Kare tabanlı, dik ve **üstü açık** bir su deposunun yapımında ${A} metrekare sac kullanılacaktır. ${ask ? 'Deponun hacmi **en çok** kaç metreküp olabilir?' : 'Hacmi **en büyük** olan deponun taban kenarı kaç metredir?'}`, right,
          wrong: ask ? [[a ** 3, 'Yükseklik taban kenarına eşit alınmış; sac yetmez.'], [a * a, 'Bu, tabanın alanı.'], [a, 'Bu, taban kenarı.'], [right + a, null], [2 * a * a, null], [right * 3, null]] : [[k, 'Bu, deponun yüksekliği.'], [val(rat(A, 5)), null], [a * a, `$a^2 = ${a * a}$; karekökü alınmamış.`], [3 * k, null], [a + 1, null]],
          first: 'Taban kenarı $a$, yükseklik $h$: sac alanı $a^2 + 4ah$.', solution: [`$a^2 + 4ah = ${A}$, $h = \\dfrac{${A} - a^2}{4a}$.`, `$V(a) = a^2 h = \\dfrac{${A}a - a^3}{4}$, $V'(a) = \\dfrac{${A} - 3a^2}{4} = 0$, $a = ${a}$.`, ask ? `$h = ${k}$; hacim $${a * a} \\cdot ${k} = ${right}$.` : `Taban kenarı ${a} metre, yükseklik ${k} metre.`], data: { kind, A, ask },
        });
      },
    },
    {
      id: 'sekil-uc', title: 'Şekilde en az, en çok', exam: 'AYT',
      see: 'İkiye bölünen tel, yan yana iki kare, çerçeve içindeki fotoğraf, dik üçgen: şeklin **alanı** ya da uzunluğu en az ya da en çok.',
      move: 'Şekildeki sabit bilgiyi eşitlik olarak yaz, bir harfi yok et, kalan tek harfe göre türet.',
      trap: 'Her soruda “eşit olsun, en büyük olur” demek. Kareler **toplamı** eşitken en küçüktür.',
      make: (rng) => {
        const kind = pick(rng, ['tel', 'kareler', 'ucgen', 'cerceve', 'yamuk']);
        if (kind === 'tel') {
          const k = int(rng, 1, 9); const L = 8 * k; const side = rng() < 0.3; return quiz(rng, {
            stem: `${L} cm uzunluğundaki tel iki parçaya kesilip her parçadan bir **kare** yapılıyor. ${side ? 'Karelerin alanları toplamı en küçük olduğunda parçalardan birinin uzunluğu kaç cm’dir?' : 'Karelerin alanları toplamı **en az** kaç santimetrekaredir?'}`, right: side ? 4 * k : 2 * k * k,
            wrong: side ? [[k, 'Bu, karelerden birinin kenarı.'], [2 * k, null], [L, 'Tel kesilmezse alan en büyük olur.'], [2 * k * k, 'Bu, en küçük toplam alan.'], [4 * k + 1, null]] : [[4 * k * k, 'Bu, telin tamamından yapılan karenin alanı: en büyük değer.'], [k * k, 'Yalnız bir karenin alanı alınmış.'], [32 * k * k, 'Parça uzunluğunun karesi alınmış; kenar parçanın dörtte biri.'], [2 * k, null], [3 * k * k, null]],
            first: `Parçalar $x$ ve $${L} - x$; karelerin kenarı bunların dörtte biri.`, solution: [`$A(x) = \\left(\\dfrac{x}{4}\\right)^2 + \\left(\\dfrac{${L} - x}{4}\\right)^2 = \\dfrac{x^2 + (${L} - x)^2}{16}$.`, `$A'(x) = \\dfrac{4x - ${2 * L}}{16} = 0$, $x = ${4 * k}$: parçalar eşit.`, side ? `Her parça ${4 * k} cm.` : `Kenarlar ${k} cm; toplam $${k}^2 + ${k}^2 = ${2 * k * k}$.`], data: { kind, L, side },
          });
        }
        if (kind === 'kareler') {
          const [k, side] = [int(rng, 1, 9), rng() < 0.45]; const P = 10 * k; return quiz(rng, {
            stem: `Bir karenin yanına, tabanları aynı doğru üzerinde olacak biçimde daha küçük bir kare bitiştiriliyor; küçüğün bir kenarının tamamı büyüğün kenarına dayalı. Oluşan şeklin **çevresi** ${P} cm’dir. ${side ? 'Alanlar toplamı en küçük olduğunda büyük karenin kenarı kaç cm’dir?' : 'İki karenin alanları toplamı **en az** kaç santimetrekaredir?'}`, right: side ? 2 * k : 5 * k * k,
            wrong: side ? [[k, 'Bu, küçük karenin kenarı.'], [val(rat(P, 8)), 'Kareler eşit ve ayrı alınmış.'], [val(rat(P, 6)), 'Kareler eşit alınmış.'], [2 * k + 1, null], [3 * k, null]] : [[whole(rat(P * P, 18)), 'Kareler eşit alınmış; katsayılar farklı olduğu için en küçük orada değil.'], [4 * k * k, 'Yalnız büyük karenin alanı.'], [k * k, 'Yalnız küçük karenin alanı.'], [3 * k, null], [10 * k * k, null], [5 * k * k + k, null]],
            first: 'Büyük $a$, küçük $b$: çevre kaç $a$, kaç $b$?', solution: [`Ortak kenar içeride kalır: çevre $4a + 2b = ${P}$, $b = ${5 * k} - 2a$.`, `$A(a) = a^2 + (${5 * k} - 2a)^2$, $A'(a) = 2a - 4(${5 * k} - 2a) = 10a - ${20 * k} = 0$: $a = ${2 * k}$, $b = ${k}$.`, side ? `Büyük karenin kenarı ${2 * k} cm.` : `Toplam $${2 * k}^2 + ${k}^2 = ${5 * k * k}$.`], data: { kind, P, side },
          });
        }
        if (kind === 'ucgen') {
          const [k, sum] = until(rng, () => [int(rng, 2, 12), rng() < 0.5], ([a, t]) => !(t && a === 5)); const s = sum ? k : 2 * k; const root = `${k}\\sqrt{2}`;
          if (sum) return quiz(rng, {
            stem: `Dik kenarlarının toplamı ${2 * k} birim olan dik üçgenlerin hipotenüsü **en az** kaç birimdir?`, right: `$${root}$`, format: String,
            wrong: [[`$${2 * k}$`, 'Dik kenarlardan biri 0 olursa böyle olur; bu en büyük değere yakın.'], [`$${2 * k}\\sqrt{2}$`, 'Dik kenarlar toplam kadar alınmış.'], [`$${k}$`, 'Bu, dik kenarın uzunluğu.'], [`$${k}\\sqrt{3}$`, null]],
            first: `Dik kenarlar $x$ ve $${2 * k} - x$; hipotenüsün **karesini** küçült.`, solution: [`$d^2 = x^2 + (${2 * k} - x)^2 = ${poly([4 * k * k, -4 * k, 2])}$.`, `Türevi $4x - ${4 * k} = 0$, $x = ${k}$: dik kenarlar eşit.`, `$d = \\sqrt{${2 * k * k}} = ${root}$.`], data: { kind: 'hipotenus', S: 2 * k },
          });
          return quiz(rng, {
            stem: `Hipotenüsü ${s} birim olan dik üçgenlerin alanı **en çok** kaç birimkaredir?`, right: k * k,
            wrong: [[2 * k * k, 'Alan formülündeki $\\dfrac{1}{2}$ unutulmuş.'], [4 * k * k, 'Bu, hipotenüsün karesi.'], [val(rat(k * k, 2)), 'Dik kenarlar hipotenüsün yarısı alınmış; Pisagor tutmaz.'], [2 * k, null], [k * k + k, null]],
            first: `Dik kenarlar $x$, $y$: $x^2 + y^2 = ${s * s}$.`, solution: [`$A = \\dfrac{x \\sqrt{${s * s} - x^2}}{2}$. $A$ en büyükken $A^2 = \\dfrac{x^2(${s * s} - x^2)}{4}$ de en büyük.`, `Türev 0: $x^2 = ${s * s} - x^2 = ${(s * s) / 2}$; dik kenarlar eşit.`, `$A = \\dfrac{x \\cdot y}{2} = \\dfrac{${(s * s) / 2}}{2} = ${k * k}$.`], data: { kind: 'alan', c: s },
          });
        }
        if (kind === 'cerceve') {
          const [m, n, t] = until(rng, () => [int(rng, 1, 4), int(rng, 1, 5), int(rng, 4, 9)], ([p, q]) => p !== q); const area = m * n * t * t; const right = m * n * (t - 2) ** 2; return quiz(rng, {
            stem: `Alanı ${area} birimkare olan dikdörtgen biçimindeki bir çerçevede sağdan ve soldan ${ek(m, 'er')} birim, üstten ve alttan ${ek(n, 'er')} birim boşluk bırakılıp ortaya fotoğraf yerleştiriliyor. Fotoğrafın alanı **en çok** kaç birimkare olabilir?`, right,
            wrong: [[val(rat(area - 4 * m * n, 1)), 'Yalnız köşeler çıkarılmış; kenar şeritleri de gider.'], [m * n * (t - 1) ** 2, 'Boşluk yalnız bir yanda bırakılmış.'], [area, 'Bu, çerçevenin alanı.'], [right + m * n, null], [right - m * n, null]],
            first: `Çerçevenin eni $x$: boyu $\\dfrac{${area}}{x}$. Fotoğrafın kenarları?`, solution: [`$A(x) = (x - ${2 * m})\\left(\\dfrac{${area}}{x} - ${2 * n}\\right) = ${area + 4 * m * n} - ${2 * n}x - \\dfrac{${2 * m * area}}{x}$.`, `$A'(x) = -${2 * n} + \\dfrac{${2 * m * area}}{x^2} = 0$: $x^2 = ${(m * area) / n}$, $x = ${m * t}$; boy ${n * t}.`, `Fotoğraf $${m * (t - 2)} \\cdot ${n * (t - 2)} = ${right}$.`], data: { kind, area, m, n },
          });
        }
        const [L, r] = until(rng, () => [int(rng, 2, 16), pick(rng, [2, 3])], ([a, b]) => !(a === 10 && b === 3)); const right = r === 3 ? L * L : val(rat(3 * L * L, 2)); return quiz(rng, {
          stem: `Alt tabanı üst tabanının ${r} katı, yan kenarları ${L} cm olan **ikizkenar yamukların** alanı en çok kaç santimetrekaredir?`, right,
          wrong: [[val(rat((r === 3 ? 1 : 3) * L * L, r === 3 ? 2 : 4)), 'Yamuğun alanı ikiye bir kez fazla bölünmüş.'], [2 * L * L, null], [r === 3 ? val(rat(3 * L * L, 2)) : L * L, null], [L, 'Bu, yan kenar.'], [3 * L * L, null], [4 * L * L, null]],
          first: `Üst taban $${r === 3 ? 'a' : '2a'}$: iki yanda kalan dik üçgenlerin tabanı $a$.`, solution: [r === 3 ? 'Üst taban $a$, alt taban $3a$: orta taban $2a$, yandaki üçgenlerin tabanı $a$.' : 'Üst taban $2a$, alt taban $4a$: orta taban $3a$, yandaki üçgenlerin tabanı $a$.', `Yükseklik $h$: $a^2 + h^2 = ${L * L}$. Alan $${r === 3 ? 2 : 3}a \\cdot h$.`, `$a^2(${L * L} - a^2)$ en büyük: $a^2 = h^2 = ${tex(rat(L * L, 2))}$. Alan $${r === 3 ? 2 : 3} \\cdot ${tex(rat(L * L, 2))} = ${tex(rat((r === 3 ? 2 : 3) * L * L, 2))}$.`], data: { kind, L, r },
        });
      },
    },
    {
      id: 'hareketli', title: 'İki hareketli en yakınken', exam: 'AYT',
      see: 'Birbirine dik (ya da açılı) iki yol; iki araç **aynı anda** yola çıkıyor. Aralarındaki uzaklığın ne zaman en az olduğu soruluyor.',
      move: 'Her aracın kavşağa uzaklığını $t$ ile yaz. Uzaklığın **karesini** Pisagor’la kur, onun türevini 0 yap.',
      trap: 'İki yolu eşit yapan anı bulmak. En yakın an, kavşağa eşit uzaklıkta oldukları an değildir.',
      make: (rng) => {
        const kind = pick(rng, ['dik', 'dik', 'mesafe', 'acili']);
        if (kind === 'acili') {
          const [[u, v], D] = until(rng, () => [pick(rng, [[2, 1], [1, 2], [4, 2], [2, 4], [3, 3], [5, 5], [6, 6], [3, 5], [5, 3]]), int(rng, 5, 200)], ([[a, b], d]) => { const t = (d * (2 * a + b)) / (2 * (a * a + a * b + b * b)); return Number.isInteger(t) && t > 1 && t < 13 && a * t <= d && !(a === 4 && b === 4); }); const w = u * u + u * v + v * v; const t = (D * (2 * u + v)) / (2 * w);
          return quiz(rng, {
            stem: `$A$ ve $B$ noktaları arası ${D} km’dir. $A$’dan çıkan araç saatte ${u} km hızla $B$’ye doğru, $B$’den çıkan araç saatte ${v} km hızla $BC$ yolunda ilerliyor. $ABC$ açısı $60^\\circ$’dir ve araçlar aynı anda yola çıkıyor. Araçlar arasındaki uzaklık **kaç saat sonra** en az olur?`, right: t,
            wrong: [[val(rat(D, u)), 'Bu anda birinci araç $B$’ye varır.'], [val(rat(D, u + v)), 'Bu anda ikisi $B$’ye eşit uzaklıkta; en yakın an değil.'], [val(rat(D * u, u * u + v * v)), 'Yollar dik sanılmış; $60^\\circ$ için kosinüs teoremi gerekir.'], [t + 1, null], [t + 2, null]],
            first: `$B$’ye uzaklıklar $${D} - ${coef(u, 't')}$ ve $${coef(v, 't')}$; aralarındaki açı $60^\\circ$.`, solution: [`$d^2 = (${D} - ${coef(u, 't')})^2 + (${coef(v, 't')})^2 - (${D} - ${coef(u, 't')})(${coef(v, 't')})$.`, `$d^2 = ${w === 1 ? '' : w}t^2 - ${D * (2 * u + v)}t + ${D * D}$; türevi $${2 * w}t - ${D * (2 * u + v)} = 0$.`, `$t = ${t}$ saat.`], data: { kind, D, u, v },
          });
        }
        const far = kind === 'mesafe'; const [u, v, t] = until(rng, () => (far ? [...pick(rng, [[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5]]), int(rng, 1, 5)] : [int(rng, 1, 6), int(rng, 1, 6), int(rng, 2, 12)]), ([a, b, c]) => { const d = (c * (a * a + b * b)) / a; return Number.isInteger(d) && d <= 200 && !['39,2,3', '136,5,3'].includes([d, a, b].join()) && a !== b; }); const D = (t * (u * u + v * v)) / u; const near = (D * v) / Math.sqrt(u * u + v * v); const right = far ? near : t;
        return quiz(rng, {
          stem: `Birbirini dik kesen iki yolun kavşağı $O$’dur. Birinci araç $O$’ya ${D} km uzaktan saatte ${u} km hızla $O$’ya doğru geliyor. İkinci araç **aynı anda** $O$’dan saatte ${v} km hızla öbür yola çıkıyor. Araçlar arasındaki uzaklık ${far ? '**en az** kaç km olur?' : '**kaç saat sonra** en az olur?'}`, right,
          wrong: far ? [[D, 'Bu, baştaki uzaklık.'], [v * t, 'Bu, ikinci aracın o ana kadar aldığı yol.'], [D - u * t, 'Bu, birinci aracın kavşağa uzaklığı.'], [t, 'Bu, geçen süre.'], [near + t, null]] : [[val(rat(D, u)), 'Bu anda birinci araç kavşağa varır.'], [val(rat(D, u + v)), 'Bu anda ikisi kavşağa eşit uzaklıkta; en yakın an değil.'], [t + 1, null], [t + 2, null], [t - 1, null]],
          first: `Kavşağa uzaklıklar: $${D} - ${coef(u, 't')}$ ve $${coef(v, 't')}$.`, solution: [`$d^2 = (${D} - ${coef(u, 't')})^2 + (${coef(v, 't')})^2$. $d$ en küçükken $d^2$ de en küçük.`, `Türev: $-${2 * u}(${D} - ${coef(u, 't')}) + ${2 * v * v}t = 0$, $${u * u + v * v}t = ${D * u}$, $t = ${t}$.`, far ? `$t = ${t}$: uzaklıklar ${D - u * t} ve ${v * t}; $d = \\sqrt{${(D - u * t) ** 2} + ${(v * t) ** 2}} = ${near}$ km.` : `${t} saat sonra.`], data: { kind: 'dik', D, u, v, far },
        });
      },
    },
    {
      id: 'en-kisa-sure', title: 'En kısa süre, en ucuz hat', exam: 'AYT',
      see: 'Yolun bir kısmı yavaş (su, deniz altı), bir kısmı hızlı (kara). Nereden **çıkılacağı** soruluyor.',
      move: 'Çıkış noktasının uzaklığına $x$ de. İki parçanın süresini (ya da maliyetini) ayrı yaz, topla, türet.',
      trap: 'En kısa **yolu** aramak. Düz çizgi en kısa yol ama en kısa süre değil; yavaş kısım uzun kalıyor.',
      make: (rng) => {
        const [[p, q, w], k, tree, extra] = until(rng, () => [pick(rng, [[3, 5, 4], [3, 5, 4], [4, 5, 3], [5, 13, 12]]), int(rng, 1, 6), rng() < 0.6, int(rng, 2, 12)], () => true); const d = w * k; const x = p * k; const L = x + extra; const money = !tree; const time = rng() < 0.35;
        // Suda (ya da deniz altında) p, karada q birimlik hız; maliyette tersine: deniz q, kara p.
        const cost = money ? q * q * k + p * extra : null;
        if (money) return quiz(rng, {
          stem: `Denizde, kıyıdan ${d} km açıktaki $A$ platformundan kıyıdaki $C$ tesisine boru hattı döşenecektir. $A$’nın kıyıdaki dik izdüşümü $B$, $|BC| = ${L}$ km’dir. Bir kilometrelik hattın maliyeti deniz altında ${q}, karada ${p} milyon TL’dir. ${time ? 'Hattın toplam maliyeti **en az** kaç milyon TL olur?' : 'Toplam maliyetin **en az** olması için hattın kıyıya çıktığı nokta $B$’den kaç km uzakta olmalıdır?'}`, right: time ? cost : x,
          wrong: time ? [[q * d + p * L, 'Hat dik olarak $B$’ye çıkarılmış; daha pahalı.'], [q * d + p * L + p, null], [q * q * k, 'Bu yalnız deniz altındaki parça.'], [p * extra, 'Bu yalnız karadaki parça.'], [cost + p, null], [cost - q, null]] : [[0, 'Deniz kısmı en kısa, ama kara kısmı gereksiz uzun.'], [L, 'Yol en kısa, ama tamamı pahalı deniz altından geçiyor.'], [extra, 'Bu, karadaki parçanın uzunluğu.'], [q * k, 'Bu, deniz altındaki parçanın uzunluğu.'], [x + 1, null]],
          first: `Çıkış noktası $B$’den $x$ km: deniz $\\sqrt{${d * d} + x^2}$, kara $${L} - x$.`, solution: [`$M(x) = ${q}\\sqrt{${d * d} + x^2} + ${p}(${L} - x)$.`, `$M'(x) = \\dfrac{${q}x}{\\sqrt{${d * d} + x^2}} - ${p} = 0$: $${q}x = ${p}\\sqrt{${d * d} + x^2}$, $${q * q}x^2 = ${p * p}(${d * d} + x^2)$.`, `$${q * q - p * p}x^2 = ${p * p * d * d}$, $x = ${x}$.${time ? ` Deniz ${q * k} km, kara ${extra} km: $${q} \\cdot ${q * k} + ${p} \\cdot ${extra} = ${cost}$.` : ''}`], data: { kind: 'boru', d, L, sea: q, land: p, time },
        });
        return quiz(rng, {
          stem: `Kıyıdan ${d * 10} m açıkta, $A$ noktasında bulunan yüzücünün kıyıdaki dik izdüşümü $B$’dir. Yüzücü, kıyıda $B$’den ${L * 10} m uzaktaki cankurtaran kulesine gitmek istiyor. Suda dakikada ${p * 10} m yüzüyor, kıyıda dakikada ${q * 10} m yürüyor. **En kısa sürede** varması için kıyıya $B$’den kaç metre uzakta çıkmalıdır?`, right: x * 10,
          wrong: [[0, 'Yüzme en kısa, ama yürüyüş gereksiz uzun.'], [L * 10, 'Yol en kısa, ama tamamı yavaş kısımdan geçiyor.'], [extra * 10, 'Bu, yürünen yol.'], [q * k * 10, 'Bu, yüzülen yol.'], [x * 10 + 10, null]],
          first: `Çıkış noktası $B$’den $x$ m: yüzme $\\sqrt{${(d * 10) ** 2} + x^2}$, yürüme $${L * 10} - x$. Süreye çevir.`, solution: [`$T(x) = \\dfrac{\\sqrt{${(d * 10) ** 2} + x^2}}{${p * 10}} + \\dfrac{${L * 10} - x}{${q * 10}}$.`, `$T'(x) = \\dfrac{x}{${p * 10}\\sqrt{${(d * 10) ** 2} + x^2}} - \\dfrac{1}{${q * 10}} = 0$: $${q}x = ${p}\\sqrt{${(d * 10) ** 2} + x^2}$.`, `Kare al: $${q * q - p * p}x^2 = ${p * p} \\cdot ${(d * 10) ** 2}$, $x = ${x * 10}$.`], data: { kind: 'yuzucu', d: d * 10, L: L * 10, swim: p * 10, walk: q * 10 },
        });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0224', stop: 'yon', first: "$f'$ grafiği 0 ile 2 arasında eksenin altına iniyor mu?", steps: ["0 ile 2 arasında $f' \\ge 0$. Yalnız $x = 1$’de 0; iki yanında da pozitif.", '$f$ hep artıyor: $f(0) < f(1) < f(2)$.'] },
    { code: 'AYT_Sayisal-0238', stop: 'yon', first: "Türevlerin yalnız işaretine bak: $g' > 0$, $h' < 0$.", steps: ['$f(1) = g(1) + h(1)$ ve üçü eşit: $f(1) = g(1) = h(1) = 0$.', '$g$ artan: $g(2) > 0$. $h$ azalan: $h(2) < 0$.', '$f(2) = g(2) + h(2)$: pozitif sayıdan küçük, negatif sayıdan büyük. $h(2) < f(2) < g(2)$.'] },
    { code: 'AYT_Sayisal-0244', stop: 'turev-grafigi', first: 'Eğim önce $-2$, sonra 3: $f$ iki doğru parçası. Dönüş noktasına $c$ de.', steps: ['5’ten $c$’ye iniş: $f(c) = 0 - 2(c - 5)$.', '$c$’den 20’ye çıkış: $f(c) = 0 - 3(20 - c)$.', '$-2c + 10 = 3c - 60$, $c = 14$; $f(14) = -18$.'] },
    { code: 'AYT_Sayisal-0234', stop: 'kubik', first: "Yön 1 ve 5’te değişiyor: $f'$ kökleri 1 ve 5.", steps: ["$f'(x) = 3x^2 + 2ax + b = 3(x - 1)(x - 5) = 3x^2 - 18x + 15$.", '$a = -9$, $b = 15$.', '$f(2) = 8 - 36 + 30 + 1 = 3$.'] },
    { code: 'AYT_Sayisal-0239', stop: 'kubik', first: '$f(-1) = 0$ ile $a$’yı $b$ cinsinden yaz.', steps: ['$-a + b - 1 + 7 = 0$, $a = b + 6$.', "$f'(x) = 3ax^2 + 2bx + 1 \\ge 0$: $\\Delta = 4b^2 - 12a \\le 0$, $b^2 \\le 3a$.", '$b^2 - 3b - 18 \\le 0$, $(b - 6)(b + 3) \\le 0$: $-3 \\le b \\le 6$. Bu aralıkta $a = b + 6 > 0$.', 'Toplam $-3 - 2 - 1 + 0 + 1 + \\dots + 6 = 15$.'] },
    { code: 'AYT_Sayisal-0226', stop: 'kutu', first: 'Artış sayısı $x$: ücret $40 + 5x$, müşteri $1000 - 50x$.', steps: ['$G(x) = (40 + 5x)(1000 - 50x)$.', "$G'(x) = 5(1000 - 50x) - 50(40 + 5x) = 3000 - 500x = 0$, $x = 6$.", 'Ücret $40 + 5 \\cdot 6 = 70$ TL.'] },
    { code: 'AYT_Sayisal-0241', stop: 'kutu', first: 'Dikdörtgenin yüksekliğine $h$ de; iki üst köşenin apsisini $h$ ile yaz.', steps: ['Solda $h = 2 + 3x$: $x = \\dfrac{h - 2}{3}$. Sağda $h = 12 - x$: $x = 12 - h$.', 'Taban $12 - h - \\dfrac{h - 2}{3} = \\dfrac{38 - 4h}{3}$; alan $\\dfrac{38h - 4h^2}{3}$.', 'Türev 0: $38 - 8h = 0$, $h = \\dfrac{19}{4}$. Taban $\\dfrac{38 - 19}{3} = \\dfrac{19}{3}$.'] },
    { code: 'AYT_Sayisal-0240', first: "$f'(-1) = 0$ ve $g'(-1) = 0$. $g$ bir çarpım.", steps: ["$f'(x) = 6x^2 - 18x - m$; $f'(-1) = 24 - m = 0$, $m = 24$.", "$g'(x) = 3x^2 f(x) + x^3 f'(x)$; $g'(-1) = 3f(-1) - f'(-1) = 0$, $f(-1) = 0$.", '$f(-1) = -2 - 9 + 24 - k = 0$, $k = 13$. $k + m = 37$.'] },
    { code: 'AYT_Sayisal-0233', first: 'Önce 100 km için yakıtı yaz: süre $\\dfrac{100}{V}$ saat.', steps: ['Yakıt $Y(V) = \\dfrac{100}{V} \\cdot f(V) = 100\\left(\\dfrac{V^2}{20} - 7V + 265\\right)$.', "$Y'(V) = 100\\left(\\dfrac{V}{10} - 7\\right) = 0$, $V = 70$.", '$Y(70) = 100(245 - 490 + 265) = 2000$.'] },
    { code: 'AYT_Sayisal-0232', first: "Eksenler silinmiş, ama $f'$ doğrusunun 0 olduğu yer $f$’nin tepesinin tam altında.", steps: ["Tepe noktasının sütununda $f' = 0$: $x$ ekseni, $f'$ doğrusunun o sütundaki noktasından geçer. Tepe bu noktadan 2 kare yukarıda.", 'Karenin kenarı $c$ birim olsun. Parabol tepeden 3 kare gidince 2 kare yükseliyor: $f(x) = 2c + k(x - t)^2$, $2c = k(3c)^2$, $k = \\dfrac{2}{9c}$.', "$f'$ doğrusunun eğimi 1 (1 kare sağa, 1 kare yukarı): $2k = 1$, $\\dfrac{4}{9c} = 1$, $c = \\dfrac{4}{9}$.", 'En küçük değer $2c = \\dfrac{8}{9}$.'] },
  ],
};
