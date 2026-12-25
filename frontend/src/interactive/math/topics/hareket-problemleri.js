import { gcd, int, lcm, pick, quiz, range, rat, say, tex, until } from '../make.js';

const EPS = 1e-6;
const whole = (v) => (Number.isInteger(v) ? v : undefined);
const fix = (v) => Number(v.toFixed(6));
/** KaTeX içinde ondalık. */
const d = (v) => say(fix(v)).replace(',', '{,}');
const clock = (m) => `${m >= 60 ? `${Math.floor(m / 60)} saat ` : ''}${m % 60 ? `${m % 60} dakika` : ''}`.trim();
const mean = (p, q) => (2 * p * q) / (p + q);
const MEANS = range(20, 120, 5).flatMap((p) => range(p + 5, 150, 5).map((q) => [p, q, mean(p, q)])).filter(([, , m]) => Number.isInteger(m));

export default {
  id: 'hareket-problemleri',
  scenes: {
    yol: { title: 'Saat saat yol', initial: { v: 60, t: 1 }, smooth: ['t'] },
    karsi: { title: '360 km’lik yol', initial: { a: 50, b: 40, t: 0 }, smooth: ['t'] },
    yetis: { title: 'Kırmızı 120 km önde', initial: { a: 80, b: 60, t: 0 }, smooth: ['t'] },
    ortalama: { title: 'Gidiş 180 km, dönüş 180 km', initial: { p: 60, q: 60 } },
    tren: { title: 'Tren ve tünel', initial: { L: 200, T: 500, x: 0 }, smooth: ['x'] },
  },
  stops: [
    {
      id: 'yol', short: 'Yol = hız · süre', title: 'Hız, bir saatte alınan yoldur',
      scene: 'yol', setup: { v: 60, t: 1 },
      wonder: {
        say: 'Araç saatte 75 km hızla 2 saat 24 dakika gidiyor.',
        ask: 'Kaç km yol alır?',
        options: ['168', '180', '224'], answer: 1,
        why: '24 dakika $24 \\div 60 = 0{,}4$ saattir. $75 \\cdot 2{,}4 = 180$ km. Süreyi 2,24 saat yazan 168 bulur.',
      },
      mission: {
        say: 'Her blok bir saatte alınan yol. Hızı ve süreyi değiştir.',
        goals: [{ text: '**3 saatte** 270 km git.', done: (s) => s.v === 90 && Math.abs(s.t - 3) < EPS }, { text: 'Saatte 80 km hızla **2 saat 30 dakika** git.', done: (s) => s.v === 80 && Math.abs(s.t - 2.5) < EPS }],
        hints: ['Bir saatte $270 \\div 3$ km gerekir.', '30 dakika yarım saat: 2,5.'],
        sample: { v: 80, t: 2.5 },
      },
      story: [
        { say: 'Saatte 75 km: bir saatte 75 km’lik bir blok.', set: { v: 75, t: 1 } },
        { say: '2 saatte iki blok: $75 \\cdot 2 = 150$ km.', set: { t: 2 } },
        { say: '24 dakika daha, bloğun $\\dfrac{24}{60} = 0{,}4$ kadarı: 30 km.', set: { t: 2.4 } },
        { say: 'Toplam $75 \\cdot 2{,}4 = 180$ km. Harfle $x = v \\cdot t$.', set: {} },
        { say: 'Metre–saniye gerekiyorsa 3,6’ya böl: saatte 72 km, saniyede $72 \\div 3{,}6 = 20$ metre.', set: {} },
      ],
      rule: '$x = v \\cdot t$, $v = \\dfrac{x}{t}$, $t = \\dfrac{x}{v}$\n\n- Önce birimleri eşle: km/sa ile saat, m/sn ile saniye.\n- Dakikayı saate çevirirken 60’a böl.\n- km/sa → m/sn: 3,6’ya böl ($1000 \\div 3600$).',
      hook: { icon: '⏱️', cue: '2 saat 24 dakika kaç saat?', line: 'Dakika 60’lık, virgül 100’lük.', means: 'Virgülden sonrası bütünü ona, yüze böler; saat ise 60 dakikaya bölünür. Bu yüzden 24 dakika 0,24 değil 0,4 saattir.' },
      check: (rng) => {
        const kind = pick(rng, ['yol', 'sure', 'birim']);
        if (kind === 'birim') {
          const [k, sn] = [int(rng, 2, 8), 5 * int(rng, 2, 12)]; const v = 18 * k; const right = 5 * k * sn;
          return quiz(rng, {
            stem: `Saatte ${v} km sabit hızla giden bir araç ${sn} saniyede kaç metre yol alır?`, right, valid: (x) => x > 0, step: 25,
            wrong: [[v * sn, 'km/sa ile saniye çarpılmaz; önce m/sn’ye çevir.'], [5 * k, 'Bu 1 saniyede alınan yol.'], [whole(fix(v * 3.6 * sn)), '3,6 ile çarptın; böl.'], [right + 50, null]],
            first: 'Hızı m/sn’ye çevir.', solution: [`$${v} \\div 3{,}6 = ${5 * k}$ m/sn.`, `$${5 * k} \\cdot ${sn} = ${right}$ m.`], data: { kind, v, sn },
          });
        }
        const [v, m] = until(rng, () => [5 * int(rng, 8, 24), 6 * int(rng, 5, 45)], ([a, b]) => b % 60 !== 0 && Number.isInteger((a * b) / 60)); const D = (v * m) / 60; const [h, r] = [Math.floor(m / 60), m % 60];
        return quiz(rng, kind === 'yol' ? {
          stem: `Saatte ${v} km hızla giden bir araç ${clock(m)}da kaç km yol alır?`, right: D, valid: (x) => x > 0, step: 5,
          wrong: [[whole(fix(v * (h + r / 100))), `${r} dakika, saatin $\\dfrac{${r}}{60}$ kadarıdır; 100’e bölünmez.`], [h ? v * h : undefined, 'Dakikaları saymadın.'], [v * (h + 1), 'Süreyi tam saate yuvarladın.'], [D + 10, null]],
          first: 'Dakikayı 60’a bölüp saate çevir.', solution: [`${r} dakika $= ${d(r / 60)}$ saat${h ? `; süre $${d(m / 60)}$ saat` : ''}.`, `$${v} \\cdot ${d(m / 60)} = ${D}$ km.`], lab: v <= 100 && m <= 240 ? { scene: 'yol', state: { v, t: 1 } } : undefined, data: { kind, v, m },
        } : {
          stem: `Bir araç ${D} km’lik yolu saatte ${v} km hızla kaç dakikada alır?`, right: m, valid: (x) => x > 0, step: 6,
          wrong: [[whole(fix((D / v) * 100)), 'Saatin ondalığını 100 dakika saydın.'], [m > 60 ? r : undefined, 'Tam saatleri de dakikaya çevir.'], [m + 60, null], [m + 10, null]],
          first: 'Önce saat olarak bul: yol ÷ hız.', solution: [`$${D} \\div ${v} = ${d(m / 60)}$ saat.`, `$${d(m / 60)} \\cdot 60 = ${m}$ dakika.`], data: { kind, v, D },
        });
      },
    },
    {
      id: 'karsilasma', short: 'Karşılaşma', title: 'Karşılıklı gidişte hızlar toplanır',
      scene: 'karsi', setup: { a: 50, b: 40, t: 0 },
      wonder: {
        say: 'Aralarında 360 km olan iki şehirden iki araç aynı anda birbirine doğru çıkıyor. Hızları 70 ve 50 km/sa.',
        ask: 'Kaç saat sonra karşılaşırlar?',
        options: ['3', '6', '18'], answer: 0,
        why: 'Aradaki yolu ikisi birden kısaltır: saatte $70 + 50 = 120$ km. $360 \\div 120 = 3$ saat.',
      },
      mission: {
        say: 'Mavi soldan, kırmızı sağdan gelir. Hızları seç, sonra yürüt.',
        goals: [{ text: 'Tam **3** saatte karşılaşsınlar.', done: (s) => s.a + s.b === 120 && s.t >= 3 - EPS }, { text: 'Mavi **240** km gittiğinde karşılaşsınlar.', done: (s) => s.a === 2 * s.b && s.t >= 360 / (s.a + s.b) - EPS }],
        hints: ['Hızların toplamı 120 olmalı.', 'Kırmızıya 120 km kalır: mavi iki kat hızlı.'],
        sample: { a: 80, b: 40, t: 3 },
      },
      story: [
        { say: 'Bir saatte mavi 70, kırmızı 50 km yaklaştı. Ara 120 km kapandı.', set: { a: 70, b: 50, t: 1 } },
        { say: 'Her saat 120 km kapanıyor: $360 \\div 120 = 3$ saat.', set: { t: 3 } },
        { say: 'Karşılaşma yeri ortada değil: mavi $70 \\cdot 3 = 210$, kırmızı $50 \\cdot 3 = 150$ km gitti.', set: {} },
        { say: 'Süre aynı olduğu için yollar hızlarla orantılı: $210 : 150 = 7 : 5$.', set: {} },
        { say: 'Harfle: $t = \\dfrac{\\text{ara}}{v_1 + v_2}$. Zıt yöne giderken ara aynı hızla açılır.', set: {} },
      ],
      rule: '- Birbirine doğru: $t = \\dfrac{\\text{ara}}{v_1 + v_2}$\n- Aynı noktadan zıt yöne: ara $= (v_1 + v_2) \\cdot t$\n- Aynı sürede alınan yollar hızlarla orantılıdır.\n- Biri önce çıktıysa önce onun aldığı yolu aradan düş.',
      hook: { icon: '🤝', cue: 'Karşı karşıya gelen iki araçta hızlar ne yapılır?', line: 'İkisi de yolu yiyor: topla.', means: 'Aradaki yolu iki araç da kısaltır. Bir saatte kapanan yol, iki hızın toplamıdır.' },
      check: (rng) => {
        const kind = pick(rng, ['sure', 'yer', 'erken']);
        if (kind === 'erken') {
          const [a, b, h, t] = until(rng, () => [10 * int(rng, 4, 11), 10 * int(rng, 4, 11), int(rng, 1, 3), int(rng, 2, 6)], ([x, y]) => x !== y); const D = a * h + (a + b) * t; const right = h + t;
          return quiz(rng, {
            stem: `Aralarında ${D} km olan iki şehirden birinden saatte ${a} km hızla bir araç çıkıyor. ${h} saat sonra diğer şehirden saatte ${b} km hızla ikinci araç ona doğru yola çıkıyor. İlk aracın çıkışından kaç saat sonra karşılaşırlar?`, right, valid: (x) => x > 0,
            wrong: [[t, 'Bu, ikinci aracın yolda geçirdiği süre.'], [whole(fix(D / (a + b))), 'Aynı anda çıkmadılar.'], [right + 1, null], [right + 2, null]],
            first: `İlk aracın tek başına aldığı ${h} saatlik yolu düş.`, solution: [`İlk ${h} saatte $${a} \\cdot ${h} = ${a * h}$ km; ara ${D - a * h} km kaldı.`, `$${D - a * h} \\div ${a + b} = ${t}$ saat.`, `$${h} + ${t} = ${right}$ saat.`], data: { kind, D, a, b, h },
          });
        }
        const [a, b, t] = until(rng, () => [10 * int(rng, 4, 11), 10 * int(rng, 4, 11), int(rng, 2, 8)], ([x, y]) => x !== y); const D = (a + b) * t; const place = kind === 'yer'; const right = place ? a * t : t;
        return quiz(rng, {
          stem: `Aralarında ${D} km olan iki şehirden aynı anda birbirine doğru çıkan iki aracın hızları saatte ${a} km ve ${b} km’dir. ${place ? `Karşılaştıklarında hızı ${a} km olan araç kaç km yol almıştır?` : 'Kaç saat sonra karşılaşırlar?'}`, right, valid: (x) => x > 0, step: place ? 10 : 1,
          wrong: place ? [[b * t, 'Bu diğer aracın yolu.'], [D / 2, 'Ortada karşılaşmazlar; hızlı olan daha çok gider.'], [right + 20, null], [right - 10, null]] : [[whole(D / Math.abs(a - b)), 'Karşılıklı gidişte hızlar çıkarılmaz, toplanır.'], [whole(D / Math.max(a, b)), 'Diğer araç da yaklaşıyor.'], [right + 1, null], [right + 2, null]],
          first: 'Bir saatte ara ne kadar kapanır?', solution: [`Kapanma hızı $${a} + ${b} = ${a + b}$ km/sa.`, `$${D} \\div ${a + b} = ${t}$ saat.`, ...(place ? [`$${a} \\cdot ${t} = ${right}$ km.`] : [])], lab: D === 360 && a <= 100 && b <= 100 ? { scene: 'karsi', state: { a, b, t: 0 } } : undefined, data: { kind, D, a, b },
        });
      },
    },
    {
      id: 'yetisme', short: 'Yetişme', title: 'Yetişirken yalnız hız farkı işler',
      scene: 'yetis', setup: { a: 80, b: 60, t: 0 },
      wonder: {
        say: 'Kırmızı araç 120 km önde, saatte 60 km ile gidiyor. Mavi arkasından saatte 90 km ile geliyor.',
        ask: 'Mavi kaç saatte yetişir?',
        options: ['2', '4', '8'], answer: 1,
        why: 'Kırmızı da ilerliyor; ara saatte yalnız $90 - 60 = 30$ km kapanır. $120 \\div 30 = 4$ saat.',
      },
      mission: {
        say: 'Çizgiler iki aracın yeri. Yeşil parça aradaki yol. Hızları değiştir, saati kaydır.',
        goals: [{ text: 'Mavi **4** saatte yetişsin.', done: (s) => s.a - s.b === 30 && s.t >= 4 - EPS }, { text: 'Mavi **2** saatte yetişsin.', done: (s) => s.a - s.b === 60 && s.t >= 2 - EPS }],
        hints: ['Saatte 30 km kapanmalı.', 'Saatte 60 km kapanmalı: hız farkı 60.'],
        sample: { a: 120, b: 60, t: 2 },
      },
      story: [
        { say: 'Başta ara 120 km.', set: { a: 90, b: 60, t: 0 } },
        { say: 'Bir saat sonra mavi 90, kırmızı 180. km’de. Ara 90: yalnız 30 km kapandı.', set: { t: 1 } },
        { say: '$120 \\div 30 = 4$ saatte ara sıfır. Çizgiler kesişti.', set: { t: 4 } },
        { say: 'Hızlar eşitse çizgiler paralel: ara hiç kapanmaz.', set: { a: 60 } },
        { say: 'Harfle: $t = \\dfrac{\\text{ara}}{v_1 - v_2}$. Grafikte dik çizgi hızlı araçtır.', set: { a: 90 } },
      ],
      rule: '- Aynı yönde yetişme: $t = \\dfrac{\\text{ara}}{v_1 - v_2}$\n- Öndeki $h$ saat önce çıktıysa ara $= v_2 \\cdot h$.\n- Konum–zaman grafiğinde eğim hızdır; kesişim yetişme anıdır.',
      hook: { icon: '🏃', cue: 'Arkadan yetişirken hangi hız önemli?', line: 'Kaçanın hızını düş.', means: 'Öndeki de ilerlediği için ara, iki hızın farkı kadar kapanır.' },
      check: (rng) => {
        const kind = pick(rng, ['mesafe', 'erken', 'yer']);
        const [a, b, t, h] = until(rng, () => [10 * int(rng, 6, 13), 10 * int(rng, 3, 10), int(rng, 2, 9), int(rng, 1, 5)], ([x, y, z, w]) => x > y && (kind !== 'erken' || y * w === (x - y) * z)); const gap = (a - b) * t; const place = kind === 'yer'; const right = place ? a * t : t;
        return quiz(rng, {
          stem: kind === 'erken' ? `Bir kamyon saatte ${b} km hızla yola çıkıyor. ${h} saat sonra aynı yerden aynı yöne saatte ${a} km hızla bir otomobil çıkıyor. Otomobil kamyona kaç saatte yetişir?` : `Saatte ${b} km hızla giden bir kamyonun ${gap} km gerisindeki otomobil, aynı yönde saatte ${a} km hızla gidiyor. Otomobil kamyona ${place ? 'yetişene kadar kaç km yol alır?' : 'kaç saatte yetişir?'}`, right, valid: (x) => x > 0, step: place ? 10 : 1,
          wrong: place ? [[b * t, 'Bu kamyonun aldığı yol.'], [gap, 'Kamyon da ilerledi.'], [right + a, null], [right - 10, null]] : [[whole(gap / a), 'Kamyon durmuyor; hız farkına böl.'], [whole(gap / (a + b)), 'Aynı yönde hızlar toplanmaz.'], [kind === 'erken' ? t + h : right + 2, kind === 'erken' ? 'Bu kamyonun yolda geçirdiği süre.' : null], [right + 1, null]],
          first: kind === 'erken' ? 'Önce arayı bul: kamyonun erken aldığı yol.' : 'Ara saatte ne kadar kapanır?', solution: [...(kind === 'erken' ? [`Ara $${b} \\cdot ${h} = ${gap}$ km.`] : []), `Saatte $${a} - ${b} = ${a - b}$ km kapanır: $${gap} \\div ${a - b} = ${t}$ saat.`, ...(place ? [`$${a} \\cdot ${t} = ${right}$ km.`] : [])],
          lab: gap === 120 && a <= 120 && b >= 30 && b <= 90 ? { scene: 'yetis', state: { a, b, t: 0 } } : undefined, data: { kind, gap: kind === 'erken' ? undefined : gap, h: kind === 'erken' ? h : undefined, a, b },
        });
      },
    },
    {
      id: 'ortalama', short: 'Ortalama hız', title: 'Ortalama hız, hızların ortası değil',
      scene: 'ortalama', setup: { p: 60, q: 60 },
      wonder: {
        say: '180 km’lik yola saatte 90 km ile gittin, 60 km ile döndün.',
        ask: 'Ortalama hızın kaç?',
        options: ['72', '75'], answer: 0,
        why: 'Gidiş 2, dönüş 3 saat: 5 saatte 360 km, saatte 72. Yavaş hızda daha uzun kaldığın için ortalama 60’a yakın.',
      },
      mission: {
        say: 'En süre, boy hız, alan yol. İki dikdörtgenin alanı da 180 km. Yeşil çizgi ortalama hız.',
        goals: [{ text: 'Ortalama hız **72** olsun.', done: (s) => mean(s.p, s.q) === 72 }, { text: 'Gidiş **30** olsun; dönüşü öyle seç ki ortalama **40** olsun.', done: (s) => s.p === 30 && mean(s.p, s.q) === 40 }],
        hints: ['Toplam 360 km, 5 saatte alınmalı: 2 ve 3 saat.', '$360 \\div 40 = 9$ saat; gidiş 6 saat sürdü.'],
        sample: { p: 30, q: 60 },
      },
      story: [
        { say: 'Gidiş 90 km/sa, 2 saat: alan $90 \\cdot 2 = 180$ km.', set: { p: 90, q: 90 } },
        { say: 'Dönüş 60 km/sa: aynı alan için daha geniş, 3 saat.', set: { q: 60 } },
        { say: 'İki alanı düzle: 360 km, 5 saat. $360 \\div 5 = 72$.', set: {} },
        { say: '30 ile giden, 120 ile dönse bile $360 \\div 7{,}5 = 48$. Yavaş yol zamanı yer.', set: { p: 30, q: 120 } },
        { say: 'Eşit yolda $\\dfrac{2 v_1 v_2}{v_1 + v_2}$. Eşit **sürede** ise tam orta: $\\dfrac{v_1 + v_2}{2}$.', set: { p: 90, q: 60 } },
      ],
      rule: 'Ortalama hız $= \\dfrac{\\text{toplam yol}}{\\text{toplam süre}}$\n\n- Eşit yollar: $\\dfrac{2 v_1 v_2}{v_1 + v_2}$\n- Eşit süreler: $\\dfrac{v_1 + v_2}{2}$\n\nYol verilmemişse kolay bir yol seç (iki hıza da bölünen).',
      hook: { icon: '🐢', cue: 'Gidiş–dönüşte ortalama neden yavaş hıza yakın?', line: 'Yavaşta daha uzun kalırsın.', means: 'Ortalama, sürelere göre ağırlıklıdır. Aynı yolu yavaş gitmek daha çok saat alır; ortalama o hıza çekilir.' },
      check: (rng) => {
        const kind = pick(rng, ['esit-yol', 'esit-yol', 'esit-sure', 'istenen']);
        if (kind === 'esit-sure') {
          const [v1, v2, h] = until(rng, () => [10 * int(rng, 4, 12), 10 * int(rng, 4, 12), int(rng, 2, 4)], ([x, y]) => x !== y && Math.abs(x - y) >= 20); const right = (v1 + v2) / 2;
          return quiz(rng, {
            stem: `Bir araç ${h} saat boyunca saatte ${v1} km, sonraki ${h} saat boyunca saatte ${v2} km hızla gidiyor. Tüm yoldaki ortalama hızı saatte kaç km’dir?`, right, valid: (x) => x > 0,
            wrong: [[whole(fix(mean(v1, v2))) ?? right + 4, 'Bu formül eşit yollar için; burada süreler eşit.'], [v1 + v2, 'Hızlar toplanmaz.'], [Math.max(v1, v2), null], [right - 5, null]],
            first: 'Yollar mı eşit, süreler mi?', solution: [`Toplam yol $${v1 * h} + ${v2 * h} = ${(v1 + v2) * h}$ km, süre ${2 * h} saat.`, `$${(v1 + v2) * h} \\div ${2 * h} = ${right}$.`], data: { kind, v1, v2 },
          });
        }
        const [p, q, m] = pick(rng, MEANS); const [v1, v2] = rng() < 0.5 ? [p, q] : [q, p];
        if (kind === 'istenen') return quiz(rng, {
          stem: `Bir sürücü yolun yarısını saatte ${v1} km hızla gidiyor. Tüm yolda ortalama hızının saatte ${m} km olması için kalan yarıyı saatte kaç km hızla gitmelidir?`, right: v2, valid: (x) => x > 0, step: 5,
          wrong: [[2 * m - v1, 'Hızların ortasını aldın; yollar eşit, süreler değil.'], [m, null], [v2 + 5, null], [v2 + 10, null]],
          first: 'Yolu seç, süreleri yaz.', solution: [`Yarı yol $x$: $\\dfrac{2x}{${m}} = \\dfrac{x}{${v1}} + \\dfrac{x}{v}$.`, `$\\dfrac{1}{v} = \\dfrac{2}{${m}} - \\dfrac{1}{${v1}} = ${tex(rat(1, v2))}$, $v = ${v2}$.`], data: { kind, v1, avg: m },
        });
        const L = lcm(v1, v2);
        return quiz(rng, {
          stem: `Bir araç iki şehir arasını giderken saatte ${v1} km, dönerken saatte ${v2} km hızla alıyor. Gidiş–dönüşteki ortalama hızı saatte kaç km’dir?`, right: m, valid: (x) => x > 0,
          wrong: [[(v1 + v2) / 2, 'Hızların ortası; süreler eşit değil.'], [Math.min(v1, v2), null], [m + 2, null], [m - 1, null]],
          first: 'Kolay bir yol seç, süreleri topla.', solution: [`Yol ${L} km olsun: $${L / v1} + ${L / v2} = ${L / v1 + L / v2}$ saat.`, `$${2 * L} \\div ${L / v1 + L / v2} = ${m}$.`], lab: [30, 36, 45, 60, 90, 120].includes(v1) && [30, 36, 45, 60, 90, 120].includes(v2) ? { scene: 'ortalama', state: { p: v1, q: v2 } } : undefined, data: { kind, v1, v2 },
        });
      },
    },
    {
      id: 'tren', short: 'Tren ve tünel', title: 'Tren, kendi boyu kadar fazla gider',
      scene: 'tren', setup: { L: 200, T: 500, x: 0 },
      wonder: {
        say: '200 metrelik tren 500 metrelik tünele giriyor.',
        ask: 'Tamamen çıkana kadar kaç metre yol alır?',
        options: ['500', '700', '300'], answer: 1,
        why: 'Ön uç 500 metrede çıkışa varır ama arka uç hâlâ içeridedir. Onun da çıkması için tren 200 metre daha gider.',
      },
      mission: {
        say: 'Kırmızı nokta trenin ön ucu. Treni yürüt, boyları değiştir.',
        goals: [{ text: 'Treni tünelden **tamamen** çıkar.', done: (s) => s.x >= s.T + s.L - EPS }, { text: 'Tamamen çıkmak tam **600** metre sürsün, treni çıkar.', done: (s) => s.T + s.L === 600 && s.x >= 600 - EPS }],
        hints: ['Ön uç çıkışı geçtikten sonra da yürüt.', 'Tünel + tren 600 olmalı.'],
        sample: { L: 100, T: 500, x: 600 },
      },
      story: [
        { say: 'Ön uç girişte: yol 0.', set: { L: 200, T: 500, x: 0 } },
        { say: '200 metre sonra tren bütünüyle içeride.', set: { x: 200 } },
        { say: '500 metrede ön uç çıkışta. Trenin tamamı daha içeride.', set: { x: 500 } },
        { say: '700 metrede arka uç da çıktı: $500 + 200$.', set: { x: 700 } },
        { say: 'Süre $= \\dfrac{\\text{tünel} + \\text{tren}}{v}$. Direği geçerken tünel 0’dır: yol yalnız trenin boyu.', set: {} },
      ],
      rule: '- Tünelden ya da köprüden tamamen geçme: yol = tünel + tren.\n- Direğin, ağacın, duran kişinin yanından geçme: yol = tren.\n- Süre saniye, uzunluk metre ise hızı m/sn’ye çevir (3,6’ya böl).',
      hook: { icon: '🚆', cue: 'Tren tünelden tamamen çıkınca kaç metre gitmiştir?', line: 'Kuyruğunu da çıkar.', means: 'Ön uç çıkışa vardığında trenin boyu kadar kısmı daha içeridedir. Yol, tünel ile trenin boyunun toplamıdır.' },
      check: (rng) => {
        const kind = pick(rng, ['tunel', 'direk', 'boy']); const [k, L, T] = until(rng, () => [int(rng, 2, 8), 10 * int(rng, 8, 40), 10 * int(rng, 20, 120)], ([x, y, z]) => (y + z) % (5 * x) === 0 && (kind !== 'direk' || y % (5 * x) === 0) && z !== y); const ms = 5 * k; const v = 18 * k; const s = kind === 'direk' ? L / ms : (L + T) / ms;
        if (kind === 'boy') return quiz(rng, {
          stem: `Saatte ${v} km hızla giden bir tren, ${T} metrelik bir tünelden tamamen ${s} saniyede geçiyor. Trenin boyu kaç metredir?`, right: L, valid: (x) => x > 0, step: 10,
          wrong: [[ms * s, 'Bu tünel ile trenin toplamı.'], [T, null], [L + 50, null], [L + 20, null]],
          first: 'Hızı m/sn’ye çevir.', solution: [`$${v} \\div 3{,}6 = ${ms}$ m/sn; $${ms} \\cdot ${s} = ${ms * s}$ m.`, `$${ms * s} - ${T} = ${L}$ m.`], data: { kind, T, v, s },
        });
        return quiz(rng, {
          stem: kind === 'direk' ? `Saatte ${v} km hızla giden ${L} metrelik bir tren, bir direğin önünden kaç saniyede geçer?` : `Saatte ${v} km hızla giden ${L} metrelik bir tren, ${T} metrelik bir tünelden tamamen kaç saniyede çıkar?`, right: s, valid: (x) => x > 0,
          wrong: [[kind === 'direk' ? whole((2 * L) / ms) : whole(T / ms), kind === 'direk' ? 'Direğin boyu yok; yol yalnız trenin boyu.' : 'Trenin boyunu eklemedin.'], [whole(((kind === 'direk' ? L : L + T)) / v), 'km/sa’i m/sn’ye çevirmedin.'], [s + 2, null], [s + 1, null]],
          first: 'Alınan yol kaç metre?', solution: [`$${v} \\div 3{,}6 = ${ms}$ m/sn.`, kind === 'direk' ? `$${L} \\div ${ms} = ${s}$ saniye.` : `$(${T} + ${L}) \\div ${ms} = ${s}$ saniye.`], data: { kind, L, T: kind === 'direk' ? undefined : T, v },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'akinti', title: 'Akıntıyla ve akıntıya karşı', exam: 'TYT',
      see: '“Durgun suda hızı 20, akıntı 4 km/sa olan nehirde gidip dönüyor.”',
      move: 'Akıntı yönünde hızları topla, karşı yönde çıkar; iki süreyi ayrı bul.',
      trap: 'Gidişte kazanılan süre dönüşte aynen kaybedilmez; daha fazlası kaybedilir.',
      make: (rng) => {
        const kind = pick(rng, ['toplam', 'mesafe']); const [v, c, D, t] = until(rng, () => { const [x, y, k] = [int(rng, 6, 30), int(rng, 1, 8), int(rng, 1, 5)]; const L = lcm(x + y, x - y || 1) * k; return [x, y, L, L / (x + y) + L / (x - y)]; }, ([x, y, l]) => x > y + 3 && l <= 160 && l >= 12); const [t1, t2] = [D / (v + c), D / (v - c)];
        return quiz(rng, {
          stem: `Durgun suda hızı saatte ${v} km olan bir tekne, akıntı hızı saatte ${c} km olan bir nehirde ${kind === 'toplam' ? `${D} km gidip aynı yoldan geri dönüyor. Yolculuk toplam kaç saat sürer?` : `bir limana gidip aynı yoldan geri dönüyor. Yolculuk toplam ${t} saat sürdüğüne göre liman kaç km uzaktadır?`}`, right: kind === 'toplam' ? t : D, valid: (x) => x > 0,
          wrong: kind === 'toplam' ? [[whole((2 * D) / v), 'Akıntı yokmuş gibi hesapladın.'], [2 * t1, 'Dönüşte akıntı ters yönde.'], [2 * t2, 'Bir yönde akıntı yardım eder.'], [t1, 'Bu yalnız bir yön.']] : [[2 * D, 'Bu gidiş–dönüş yolu.'], [whole((v * t) / 2), 'Akıntı yokmuş gibi hesapladın.'], [D + v, null], [D - c, null]],
          solution: [`Akıntı yönünde $${v} + ${c} = ${v + c}$, karşı yönde $${v} - ${c} = ${v - c}$ km/sa.`, ...(kind === 'toplam' ? [`$${D} \\div ${v + c} = ${t1}$, $${D} \\div ${v - c} = ${t2}$ saat.`, `Toplam ${t} saat.`] : [`$\\dfrac{x}{${v + c}} + \\dfrac{x}{${v - c}} = ${t}$.`, `$x = ${D}$ km.`])], data: { kind, v, c, D: kind === 'toplam' ? D : undefined, t: kind === 'toplam' ? undefined : t },
        });
      },
    },
    {
      id: 'pist', title: 'Dairesel pistte ilk buluşma', exam: 'TYT',
      see: '“Çevresi 600 m olan pistte aynı noktadan aynı anda koşmaya başlıyorlar.”',
      move: 'Zıt yönde ara = çevre, hızları topla. Aynı yönde hızlı olan bir tur fark atar: hızları çıkar.',
      trap: 'Aynı yönde buluşmak için bir **tam tur** fark gerekir.',
      make: (rng) => {
        const yon = pick(rng, ['ayni', 'zit']); const [a, b, C] = until(rng, () => [10 * int(rng, 8, 30), 10 * int(rng, 6, 28), 50 * int(rng, 4, 30)], ([x, y, z]) => x > y && z % (yon === 'ayni' ? x - y : x + y) === 0 && z / (yon === 'ayni' ? x - y : x + y) >= 2 && z / (yon === 'ayni' ? x - y : x + y) <= 60); const right = C / (yon === 'ayni' ? a - b : a + b);
        return quiz(rng, {
          stem: `Çevresi ${C} metre olan dairesel bir pistte iki koşucu aynı noktadan aynı anda ${yon === 'ayni' ? 'aynı yöne' : 'zıt yönlere'} koşmaya başlıyor. Hızları dakikada ${a} ve ${b} metredir. İlk kez kaç dakika sonra yan yana gelirler?`, right, valid: (x) => x > 0,
          wrong: [[whole(C / (yon === 'ayni' ? a + b : a - b)), yon === 'ayni' ? 'Bu zıt yönde koşsalardı olurdu.' : 'Bu aynı yönde koşsalardı olurdu.'], [whole(C / a), 'Diğer koşucu da hareket ediyor.'], [right + 1, null], [right + 2, null]],
          solution: [yon === 'ayni' ? `Hızlı olan bir tur, ${C} m fark atmalı.` : `İkisi birlikte bir tur, ${C} m tamamlar.`, `$${C} \\div (${a} ${yon === 'ayni' ? '-' : '+'} ${b}) = ${right}$ dakika.`], data: { C, a, b, yon },
        });
      },
    },
    {
      id: 'varis-farki', title: 'Aynı yol, iki hız, varış farkı', exam: 'TYT',
      see: '“60 km/sa ile giderse 11.00’de, 100 km/sa ile giderse 09.00’da varıyor.”',
      move: 'Süreler farkını yaz: $\\dfrac{x}{60} - \\dfrac{x}{100} = 2$.',
      trap: 'Hız farkını süre farkıyla çarpma; yol o değildir.',
      make: (rng) => {
        const [a, b, h, x] = until(rng, () => { const [p, q, s] = [10 * int(rng, 3, 9), 10 * int(rng, 4, 12), pick(rng, [0.5, 1, 1.5, 2, 3])]; return [p, q, s, (s * p * q) / (q - p)]; }, ([p, q, , w]) => q > p && Number.isInteger(w) && w <= 720); const late = h === 0.5 ? '30 dakika' : h === 1.5 ? '1 saat 30 dakika' : `${h} saat`;
        return quiz(rng, {
          stem: `Bir sürücü yolu saatte ${a} km hızla giderse, saatte ${b} km hızla gittiğinden ${late} geç varıyor. Yol kaç km’dir?`, right: x, valid: (v) => v > 0, step: 20,
          wrong: [[whole((b - a) * h), 'Hız farkı ile süre farkı çarpılmaz.'], [whole((a + b) * h), null], [whole(x / 2), null], [x + 30, null]],
          solution: [`$\\dfrac{x}{${a}} - \\dfrac{x}{${b}} = ${d(h)}$.`, `$${tex(rat(b - a, a * b))}x = ${d(h)}$, $x = ${x}$ km.`], data: { a, b, h },
        });
      },
    },
    {
      id: 'karsilasma-sonrasi', title: 'Karşılaştıktan sonraki süreler', exam: 'TYT',
      see: '“Karşılaştıktan sonra biri 250, öbürü 160 dakikada varıyor.”',
      move: 'Karşılaşmaya kadarki süreye $t$ de. Bir aracın sonraki yolu, öbürünün önceki yoludur: $t^2 = 250 \\cdot 160$.',
      trap: 'Sürelerin ortalamasını alma; yollar çapraz eşleşir.',
      make: (rng) => {
        const kind = pick(rng, ['sure', 'hiz']); const [g, x, y] = until(rng, () => [int(rng, 1, 30), int(rng, 1, 9), int(rng, 1, 9)], ([k, m, n]) => m !== n && gcd(m, n) === 1 && k * m * m <= 300 && k * n * n <= 300 && k * m * m >= 10 && k * n * n >= 10); const [p, q] = [g * x * x, g * y * y]; const t = g * x * y; const right = kind === 'sure' ? t : rat(y, x);
        return quiz(rng, {
          stem: `A ve B şehirlerinden aynı anda birbirine doğru çıkan iki araç karşılaştıktan sonra A’dan çıkan ${p} dakikada B’ye, B’den çıkan ${q} dakikada A’ya varıyor. ${kind === 'sure' ? 'Yola çıktıktan kaç dakika sonra karşılaşmışlardır?' : 'A’dan çıkan aracın hızının, B’den çıkanın hızına oranı kaçtır?'}`, right, valid: (v) => v > 0,
          wrong: kind === 'sure' ? [[whole((p + q) / 2), 'Ortalama değil; yollar çapraz eşleşir.'], [Math.abs(p - q), null], [t + 10, null], [t + 5, null]] : [[rat(x, y), 'Oranın yönü ters: sonraki yolu kısa sürede bitiren hızlıdır.'], [rat(q, p), 'Sürelerin oranının karekökü gerekir.'], [rat(p, q), 'Süre uzun olan yavaştır.'], [rat(y + 1, x), null], [rat(y, x + 1), null]],
          solution: [`A’dan çıkanın son yolu, B’den çıkanın ilk $t$ dakikadaki yolu: $V_A \\cdot ${p} = V_B \\cdot t$.`, `Aynı şekilde $V_B \\cdot ${q} = V_A \\cdot t$.`, kind === 'sure' ? `Çarp: $t^2 = ${p * q}$, $t = ${t}$.` : `$t = ${t}$, $\\dfrac{V_A}{V_B} = \\dfrac{${t}}{${p}} = ${tex(rat(y, x))}$.`], data: { kind, p, q },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0666', stop: 'yol', first: 'Varış saatleri arasındaki fark, iki sürenin farkıdır: $\\dfrac{x}{60} - \\dfrac{x}{100}$.' },
    { code: 'TYT-0700', stop: 'karsilasma', first: 'Grafikte aradaki uzaklık artıyor; ilk parçanın eğimi iki hızın toplamı.' },
    { code: 'TYT-0673', stop: 'karsilasma', first: 'Karşılaşmaya kadarki süreye $t$ de; bir aracın son yolu öbürünün ilk yoludur.' },
    { code: 'TYT-0685', first: '3. geçiş ile 7. geçiş arasında kaç tur var?' },
  ],
};
