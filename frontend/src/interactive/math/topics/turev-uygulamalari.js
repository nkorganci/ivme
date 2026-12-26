import { coef, int, numeric, pick, plug, poly, polyAt, quiz, range, rat, say, shuffle, signed, statements, until } from '../make.js';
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
/** Eğim · uzaklık terimi; 1 katsayısı yazılmaz: gain(-3, 'c + 4') → "- 3(c + 4)". */
const gain = (k, by) => `${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}(${by})`;
const good = (...list) => new Set(list.map((v) => numeric(v).toFixed(6))).size === list.length;
/** Türevinin kökleri r ve s olan x³ + ax² + bx + c. */
const cubic = (r, s, c) => [c, 3 * r * s, (-3 * (r + s)) / 2, 1];
const twin = (rng, lo = -4, hi = 5) => until(rng, () => [int(rng, lo, hi - 2), int(rng, lo + 2, hi)], ([r, s]) => s > r && (s - r) % 2 === 0 && r + s);
const span = (a, b) => `$(${a}, ${b})$`;
const order = (list, f = 'f') => `$${list.map((x) => `${f}(${x})`).join(' < ')}$`;

export default {
  id: 'turev-uygulamalari',
  scenes: {
    yon: { title: 'İşaretleri seç, yol kendini çizsin', initial: { a: -1, b: -1, c: -1, t: 0 }, smooth: ['t'] },
    iz: { title: 'Türevin grafiğinden fonksiyonu çiz', initial: { x: -2.4, hi: -2.4 }, smooth: ['x', 'hi'] },
    kubik: { title: 'Türevin parabolünü yerleştir', initial: { a: -3, b: 0 }, smooth: ['a', 'b'] },
    aralik: { title: 'Aralığın uçlarını oynat', initial: { lo: -1.5, hi: 1.5 }, smooth: ['lo', 'hi'] },
    kutu: { title: 'Kartondan en büyük kutu', initial: { x: 1, lo: 1, hi: 1 }, smooth: ['x', 'lo', 'hi'] },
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
      check: (rng) => {
        const sort = rng() < 0.3;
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
      },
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
          figure: { x: [c - 7, c + 7], y: [-6, 6], xTickStep: 100, yTickStep: 100, xLabel: 'x', yLabel: 'f′', height: 260, items: [{ type: 'segment', from: [c, 0], to: [c, L], color: 'line', dashed: true, width: 2 }, { type: 'segment', from: [c, 0], to: [c, R], color: 'line', dashed: true, width: 2 }, { type: 'segment', from: [c - 7, L], to: [c, L], color: 'red', width: 4 }, { type: 'segment', from: [c, R], to: [c + 7, R], color: 'blue', width: 4 }, { type: 'point', x: c, y: L, color: 'red', r: 6, hollow: true }, { type: 'point', x: c, y: R, color: 'blue', r: 6, hollow: true }, { type: 'text', x: c - 6, y: L, text: say(L), color: 'red', dy: -9 }, { type: 'text', x: c + 6, y: R, text: say(R), color: 'blue', dy: -9 }, { type: 'text', x: c, y: 0, text: 'c', color: 'ink', dx: 6, dy: 16 }], ariaLabel: `Türev, x küçüktür c için ${say(L)}, x büyüktür c için ${say(R)}` },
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
  ],
  real: [
    { code: 'AYT_Sayisal-0224', stop: 'yon', first: "$f'$ grafiği 0 ile 2 arasında eksenin altına iniyor mu?", steps: ["0 ile 2 arasında $f' \\ge 0$. Yalnız $x = 1$’de 0; iki yanında da pozitif.", '$f$ hep artıyor: $f(0) < f(1) < f(2)$.'] },
    { code: 'AYT_Sayisal-0238', stop: 'yon', first: "Türevlerin yalnız işaretine bak: $g' > 0$, $h' < 0$.", steps: ['$f(1) = g(1) + h(1)$ ve üçü eşit: $f(1) = g(1) = h(1) = 0$.', '$g$ artan: $g(2) > 0$. $h$ azalan: $h(2) < 0$.', '$f(2) = g(2) + h(2)$: pozitif sayıdan küçük, negatif sayıdan büyük. $h(2) < f(2) < g(2)$.'] },
    { code: 'AYT_Sayisal-0244', stop: 'turev-grafigi', first: 'Eğim önce $-2$, sonra 3: $f$ iki doğru parçası. Dönüş noktasına $c$ de.', steps: ['5’ten $c$’ye iniş: $f(c) = 0 - 2(c - 5)$.', '$c$’den 20’ye çıkış: $f(c) = 0 - 3(20 - c)$.', '$-2c + 10 = 3c - 60$, $c = 14$; $f(14) = -18$.'] },
    { code: '2026-AYT-MAT-23', stop: 'turev-grafigi', first: "$f(0) = f'(0) < 0$ ve $f(4) = f'(4) > 0$. Sonra $f'$ işaretlerini oku.", steps: ['$f$: 0–1 azalır, 1–2 artar, 2–3 azalır, 3–4 artar. Eksi başlayıp artı bitiyor.', 'Kök 1–2 arasında olabilir: 2’de artıya geçer, 3’te artı kalır. 3–4 arasında da olabilir: 2’de hâlâ eksidir.', '2–3 arasında azalarak kesmesi için 2’de artı olmalı; o zaman 1–2 arasında bir kök daha çıkar. Tek kök olmaz.', 'I ve III.'] },
    { code: 'AYT_Sayisal-0234', stop: 'kubik', first: "Yön 1 ve 5’te değişiyor: $f'$ kökleri 1 ve 5.", steps: ["$f'(x) = 3x^2 + 2ax + b = 3(x - 1)(x - 5) = 3x^2 - 18x + 15$.", '$a = -9$, $b = 15$.', '$f(2) = 8 - 36 + 30 + 1 = 3$.'] },
    { code: 'AYT_Sayisal-0239', stop: 'kubik', first: '$f(-1) = 0$ ile $a$’yı $b$ cinsinden yaz.', steps: ['$-a + b - 1 + 7 = 0$, $a = b + 6$.', "$f'(x) = 3ax^2 + 2bx + 1 \\ge 0$: $\\Delta = 4b^2 - 12a \\le 0$, $b^2 \\le 3a$.", '$b^2 - 3b - 18 \\le 0$, $(b - 6)(b + 3) \\le 0$: $-3 \\le b \\le 6$. Bu aralıkta $a = b + 6 > 0$.', 'Toplam $-3 - 2 - 1 + 0 + 1 + \\dots + 6 = 15$.'] },
    { code: 'AYT_Sayisal-0226', stop: 'kutu', first: 'Artış sayısı $x$: ücret $40 + 5x$, müşteri $1000 - 50x$.', steps: ['$G(x) = (40 + 5x)(1000 - 50x)$.', "$G'(x) = 5(1000 - 50x) - 50(40 + 5x) = 3000 - 500x = 0$, $x = 6$.", 'Ücret $40 + 5 \\cdot 6 = 70$ TL.'] },
    { code: 'AYT_Sayisal-0241', stop: 'kutu', first: 'Dikdörtgenin yüksekliğine $h$ de; iki üst köşenin apsisini $h$ ile yaz.', steps: ['Solda $h = 2 + 3x$: $x = \\dfrac{h - 2}{3}$. Sağda $h = 12 - x$: $x = 12 - h$.', 'Taban $12 - h - \\dfrac{h - 2}{3} = \\dfrac{38 - 4h}{3}$; alan $\\dfrac{38h - 4h^2}{3}$.', 'Türev 0: $38 - 8h = 0$, $h = \\dfrac{19}{4}$. Taban $\\dfrac{38 - 19}{3} = \\dfrac{19}{3}$.'] },
    { code: 'AYT_Sayisal-0240', first: "$f'(-1) = 0$ ve $g'(-1) = 0$. $g$ bir çarpım.", steps: ["$f'(x) = 6x^2 - 18x - m$; $f'(-1) = 24 - m = 0$, $m = 24$.", "$g'(x) = 3x^2 f(x) + x^3 f'(x)$; $g'(-1) = 3f(-1) - f'(-1) = 0$, $f(-1) = 0$.", '$f(-1) = -2 - 9 + 24 - k = 0$, $k = 13$. $k + m = 37$.'] },
    { code: 'AYT_Sayisal-0233', first: 'Önce 100 km için yakıtı yaz: süre $\\dfrac{100}{V}$ saat.', steps: ['Yakıt $Y(V) = \\dfrac{100}{V} \\cdot f(V) = 100\\left(\\dfrac{V^2}{20} - 7V + 265\\right)$.', "$Y'(V) = 100\\left(\\dfrac{V}{10} - 7\\right) = 0$, $V = 70$.", '$Y(70) = 100(245 - 490 + 265) = 2000$.'] },
    { code: 'AYT_Sayisal-0232', first: "Eksenler silinmiş, ama $f'$ doğrusunun 0 olduğu yer $f$’nin tepesinin tam altında.", steps: ["Tepe noktasının sütununda $f' = 0$: $x$ ekseni, $f'$ doğrusunun o sütundaki noktasından geçer. Tepe bu noktadan 2 kare yukarıda.", 'Karenin kenarı $c$ birim olsun. Parabol tepeden 3 kare gidince 2 kare yükseliyor: $f(x) = 2c + k(x - t)^2$, $2c = k(3c)^2$, $k = \\dfrac{2}{9c}$.', "$f'$ doğrusunun eğimi 1 (1 kare sağa, 1 kare yukarı): $2k = 1$, $\\dfrac{4}{9c} = 1$, $c = \\dfrac{4}{9}$.", 'En küçük değer $2c = \\dfrac{8}{9}$.'] },
  ],
};
