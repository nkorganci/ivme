import { int, pick, quiz, until } from '../make.js';

const whole = (v) => (Number.isInteger(v) ? v : undefined);
const fee = (t) => 40 + 15 * Math.max(0, Math.ceil(t - 2 - 1e-9));
const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const drawn = (s) => s.r + s.b + s.g;

export default {
  id: 'grafik-rutin-olmayan',
  scenes: {
    yuruyus: { title: 'Evden uzaklık grafiği', initial: { a: 40, b: 20, c: 20, t: 30 }, smooth: ['t'] },
    otopark: { title: 'Otopark tarifesi', initial: { t: 1.5 } },
    torba: { title: 'Şanssız çekiliş', initial: { r: 0, b: 0, g: 0 } },
    kibrit: { title: 'Kibrit dizisi', initial: { tip: 'kare', n: 1 } },
  },
  stops: [
    {
      id: 'grafik', short: 'Grafiği oku', title: 'Eğim hızdır, yatay çizgi durmaktır',
      scene: 'yuruyus', setup: { a: 40, b: 20, c: 20, t: 30 },
      wonder: {
        say: 'Ece’nin evden uzaklığının grafiği önce yükseliyor, 10. ile 20. dakika arasında yatay, sonra alçalıyor.',
        ask: '10. ile 20. dakika arasında ne yaptı?',
        options: ['Düz bir yolda yürüdü', 'Durdu', 'Yavaşladı'], answer: 1,
        why: 'Grafik yolun resmi değil. Yatay çizgi, süre geçerken uzaklığın değişmediğini söyler: Ece durdu.',
      },
      mission: {
        say: 'Üç bölümün hızını sen seç; grafik kendisi çizilir. Eksi hız eve dönüştür.',
        goals: [{ text: 'İkinci 10 dakikada **dur**.', done: (s) => s.b === 0 }, { text: 'Evden uzaklaş, **30. dakikada tam evde** ol.', done: (s) => s.a > 0 && s.a + s.b + s.c === 0 }],
        hints: ['Durmak için hız 0.', 'Gidilen metre kadar geri dön: grafiğin sonu yatay eksene değmeli.'],
        sample: { a: 40, b: 0, c: -40 },
      },
      story: [
        { say: 'Dakikada 40 metre, 10 dakika: grafik 400’e çıktı.', set: { a: 40, b: 0, c: 0, t: 10 } },
        { say: 'Hız 0: süre ilerliyor, uzaklık 400’de kalıyor. Çizgi yatay.', set: { t: 20 } },
        { say: 'Dakikada −20: eve doğru 200 metre. Çizgi iniyor.', set: { c: -20, t: 30 } },
        { say: 'Daha dik inen çizgi daha hızlı dönüş: 10 dakikada eve vardı.', set: { c: -40 } },
        { say: 'Harfle: hız = eğim $= \\dfrac{\\Delta y}{\\Delta x}$. Önce eksenlerde ne yazdığını oku.', set: {} },
      ],
      rule: '1. Eksenleri ve birimleri oku.\n2. Eğim $\\dfrac{\\Delta y}{\\Delta x}$: dikse hızlı, yataysa değişim yok, iniyorsa azalma.\n3. Kesişen iki grafik: o anda iki büyüklük eşit.\n\nGrafik yolun şekli değildir.',
      hook: { icon: '📈', cue: 'Grafikte yatay çizgi ne der?', line: 'Saat işler, sayı yerinde sayar.', means: 'Yatay eksen ilerlerken dikey değer değişmiyor. Uzaklık grafiğinde bu durmak, su grafiğinde musluğun kapanmasıdır.' },
      check: (rng) => {
        const [t1, w, t3, v1, v3, d2] = until(rng, () => [int(rng, 5, 15), int(rng, 4, 12), int(rng, 5, 20), 10 * int(rng, 3, 9), 10 * int(rng, 2, 9), 50 * int(rng, 0, 12)], ([a, , c, v, u, e]) => a * v - c * u === e && a * v <= 1200); const d1 = t1 * v1; const [x1, x2, x3] = [t1, t1 + w, t1 + w + t3]; const kind = pick(rng, ['hiz', 'durma', 'toplam']); const right = kind === 'hiz' ? v3 : kind === 'durma' ? w : d1 + (d1 - d2);
        return quiz(rng, {
          stem: `Ece’nin evden uzaklığını (metre) zamana (dakika) göre gösteren grafik; $(0, 0)$, $(${x1}, ${d1})$, $(${x2}, ${d1})$ ve $(${x3}, ${d2})$ noktalarını sırayla birleştiren doğru parçalarıdır. ${kind === 'hiz' ? 'Ece eve doğru dönerken dakikada kaç metre yürümüştür?' : kind === 'durma' ? 'Ece kaç dakika durmuştur?' : `Ece ${x3} dakikada toplam kaç metre yürümüştür?`}`, right, valid: (v) => v > 0, step: kind === 'hiz' ? 10 : kind === 'durma' ? 1 : 100,
          wrong: kind === 'hiz' ? [[v1, 'Bu gidiş hızı.'], [whole(d1 / x3), 'Son noktanın saatini değil, dönüş süresini kullan.'], [whole((d1 - d2) / x3), 'Dönüş süresi son parçanın eni kadar.'], [right + 10, null]] : kind === 'durma' ? [[x2, 'Bu durmanın bittiği an.'], [t1, 'Bu ilk yürüyüşün süresi.'], [t3, 'Bu dönüşün süresi.'], [right + 1, null]] : [[d2, 'Bu son andaki uzaklık; yürünen yol değil.'], [d1, 'Dönüşte yürüdüğünü eklemedin.'], [d1 + d2, 'Dönüşte uzaklık farkı kadar yürür.'], [right + 100, null]],
          first: 'Noktaları çiz: hangi parça iniyor, hangisi yatay?', solution: kind === 'hiz' ? [`Son parça: ${t3} dakikada $${d1} - ${d2} = ${d1 - d2}$ metre.`, `$${d1 - d2} \\div ${t3} = ${v3}$.`] : kind === 'durma' ? [`Yatay parça ${x1}. ile ${x2}. dakika arasında.`, `$${x2} - ${x1} = ${w}$ dakika.`] : [`Gidiş ${d1}, dönüş $${d1} - ${d2} = ${d1 - d2}$ metre.`, `Toplam ${right} metre.`], data: { kind, pts: [[0, 0], [x1, d1], [x2, d1], [x3, d2]] },
        });
      },
    },
    {
      id: 'tarife', short: 'Tarife', title: 'Önce sabit, sonra başlayan her birim',
      scene: 'otopark', setup: { t: 1.5 },
      wonder: {
        say: 'Otopark: ilk 2 saat 40 lira, sonra **başlayan** her saat 15 lira.',
        ask: '2 saat 10 dakika kalan kaç lira öder?',
        options: ['40', '42,5', '55'], answer: 2,
        why: 'Üçüncü saat başladı. 10 dakika da olsa o saatin tamamı ödenir: $40 + 15 = 55$.',
      },
      mission: {
        say: 'Süreyi kaydır. Ücret merdiven gibi atlar.',
        goals: [{ text: 'Ücret **70** lira olsun.', done: (s) => fee(s.t) === 70 }, { text: '**100** lira öde ama olabildiğince **uzun** kal.', done: (s) => s.t === 6 }],
        hints: ['40’ın üstüne iki kez 15.', '40’tan sonra dört kez 15: basamağın en sağı.'],
        sample: { t: 6 },
      },
      story: [
        { say: '2 saate kadar ücret hep 40 lira.', set: { t: 2 } },
        { say: '2 saati geçtiğin an yeni basamak: 55 lira.', set: { t: 2.25 } },
        { say: '3 saate kadar 55. Her basamak 1 saat, her çıkış 15 lira.', set: { t: 3 } },
        { say: '100 lira: $100 - 40 = 60$, $60 \\div 15 = 4$ ek saat. En çok $2 + 4 = 6$ saat.', set: { t: 6 } },
        { say: 'Aynı 100 lirayı 5 saati geçen herkes öder: süre $5 < t \\le 6$.', set: { t: 5.25 } },
      ],
      rule: '1. Sabit kısmı ayır.\n2. Aşan miktarı bul; “başlayan” diyorsa **yukarı** yuvarla.\n3. Aşan · birim ücret, sabitle topla.\n\nTersine: ücretten sabiti düş, birime böl.',
      hook: { icon: '🪜', cue: '“Başlayan her saat” ne demek?', line: 'Basamağa bastın, bedelini ödedin.', means: 'Saatin bir dakikası bile başlasa bütün saat sayılır. Ücret düz bir çizgi değil merdivendir.' },
      check: (rng) => {
        const kind = pick(rng, ['ucret', 'sure', 'karsilastir']);
        if (kind === 'karsilastir') {
          const [A, B, a, b] = until(rng, () => [10 * int(rng, 5, 20), 10 * int(rng, 0, 12), int(rng, 1, 6), int(rng, 3, 12)], ([p, q, x, y]) => p > q && y > x && (p - q) / (y - x) >= 4 && (p - q) / (y - x) <= 40); const n = Math.floor((A - B) / (b - a)) + 1; const eq = (A - B) / (b - a);
          return quiz(rng, {
            stem: `Bir hattın iki tarifesi var. A: aylık ${A} lira, dakikası ${a} lira. B: aylık ${B} lira, dakikası ${b} lira. En az kaç dakika konuşan biri için A tarifesi daha ucuzdur?`, right: n, valid: (v) => v > 0,
            wrong: [[Number.isInteger(eq) ? eq : Math.floor(eq), Number.isInteger(eq) ? 'Bu dakikada iki tarife eşit.' : 'Bu dakikada B hâlâ ucuz.'], [whole((A - B) / b), 'A’nın dakikası da paralı.'], [n + 1, null], [n + 2, null]],
            first: 'Eşit oldukları dakikayı bul.', solution: [`$${A} + ${a === 1 ? '' : a}n < ${B ? `${B} + ` : ''}${b}n$.`, `$${A - B} < ${b - a === 1 ? '' : b - a}n$; en küçük tam sayı ${n}.`], data: { kind, A, B, a, b },
          });
        }
        const [H, F, p, h, m] = [int(rng, 1, 3), 10 * int(rng, 3, 9), 5 * int(rng, 2, 6), int(rng, 1, 6), 10 * int(rng, 1, 5)]; const P = F + p * (h + 1);
        return quiz(rng, kind === 'ucret' ? {
          stem: `Bir otoparkta ilk ${H} saat ${F} lira, sonra başlayan her saat ${p} liradır. ${H + h} saat ${m} dakika kalan bir araç kaç lira öder?`, right: P, valid: (v) => v > 0, step: 5,
          wrong: [[F + p * h, 'Başlayan son saati saymadın.'], [F + p * (H + h + 1), `İlk ${H} saat sabit ücrete dahil.`], [whole(F + p * (h + m / 60)), 'Dakikaya göre bölünmez; başlayan saat tam ödenir.'], [P + p, null]],
          first: 'Sabit süreyi düş, kalanı yukarı yuvarla.', solution: [`Aşan süre ${h} saat ${m} dakika: ${h + 1} saat sayılır.`, `$${F} + ${h + 1} \\cdot ${p} = ${P}$ lira.`], data: { kind, H, F, p, min: (H + h) * 60 + m },
        } : {
          stem: `Bir otoparkta ilk ${H} saat ${F} lira, sonra başlayan her saat ${p} liradır. ${P} lira ödeyen bir araç otoparkta **en çok** kaç saat kalmıştır?`, right: H + h + 1, valid: (v) => v > 0,
          wrong: [[h + 1, `İlk ${H} saati eklemedin.`], [H + h, 'Bu, bir önceki basamağın sonu.'], [whole(P / p), 'Sabit ücreti düşmedin.'], [H + h + 2, null]],
          first: 'Önce sabit ücreti düş.', solution: [`$${P} - ${F} = ${P - F}$, $${P - F} \\div ${p} = ${h + 1}$ ek saat.`, `En çok $${H} + ${h + 1} = ${H + h + 1}$ saat.`], data: { kind, H, F, p, P },
        });
      },
    },
    {
      id: 'en-kotu', short: 'En kötü durum', title: 'Emin olmak: en şanssız çekiliş + 1',
      scene: 'torba', setup: { r: 0, b: 0, g: 0 },
      wonder: {
        say: 'Torbada 5 kırmızı, 4 mavi, 3 yeşil bilye var. Bakmadan çekiyorsun.',
        ask: 'Aynı renkten 3 bilye **kesin** olsun diye en az kaç tane çekmelisin?',
        options: ['3', '7', '9'], answer: 1,
        why: 'En şanssız durumda her renkten 2 gelir: 6 bilye, hâlâ üçlü yok. 7. bilye hangi renk gelirse gelsin üçlü olur.',
      },
      mission: {
        say: 'Sen şanssızlığı oyna: üçlü **oluşmasın** diye uğraş. Bilyeye dokun.',
        goals: [{ text: 'Aynı renkten 3 bilye olmadan **en çok** bilyeyi çek.', done: (s) => drawn(s) === 6 && Math.max(s.r, s.b, s.g) < 3 }, { text: 'Bir bilye daha çek: 7. bilyede üçlüden kaçabiliyor musun?', done: (s) => drawn(s) === 7 }],
        hints: ['Her renkten kaç tane çekebilirsin?', 'Hangi rengi çekersen çek 3 olur.'],
        sample: { r: 3, b: 2, g: 2 },
      },
      story: [
        { say: 'Şanslı çekiliş: 3 bilye, üçü de kırmızı. Ama buna güvenilmez.', set: { r: 3, b: 0, g: 0 } },
        { say: 'Şanssız çekiliş her renkten 2 tane verir: 6 bilye, üçlü yok.', set: { r: 2, b: 2, g: 2 } },
        { say: '7. bilye mutlaka bir rengi 3 yapar.', set: { g: 3 } },
        { say: 'Harfle: $k$ aynı renk için her renkten $k - 1$ al, sonra 1 ekle.', set: {} },
        { say: '“Yeşil kesin çıksın” denirse en kötüsü bütün diğerleri: $5 + 4 + 1 = 10$.', set: { r: 5, b: 4, g: 1 } },
      ],
      rule: '“En az kaç … **kesin** / **emin**” sorusu:\n\n1. İstenen olmadan çekilebilecek **en çok** sayıyı bul.\n2. 1 ekle.\n\nBir renkten yeterince yoksa olanın hepsini say.',
      hook: { icon: '🧦', cue: '“Emin olmak için en az” deyince?', line: 'En şanssız günü yaşa, bir tane daha al.', means: 'Karanlıkta iki renk çoraptan önce birer tane gelir; üçüncüsü mutlaka eşleşir. Emin olmak, en kötü durumda bile olmasıdır.' },
      check: (rng) => {
        const kind = pick(rng, ['ayni', 'her', 'belirli']); const [r, b, g, k] = until(rng, () => [int(rng, 3, 9), int(rng, 3, 9), int(rng, 2, 8), int(rng, 2, 4)], ([x, y, z, w]) => new Set([x, y, z]).size === 3 && (kind !== 'ayni' || Math.max(x, y, z) >= w)); const list = [r, b, g]; const T = r + b + g; const worst = kind === 'ayni' ? list.reduce((s, c) => s + Math.min(c, k - 1), 0) : kind === 'her' ? T - Math.min(...list) : r + b; const right = worst + 1;
        return quiz(rng, {
          stem: `Bir torbada ${r} kırmızı, ${b} mavi ve ${g} yeşil bilye vardır. Torbadan bakmadan bilye çekiliyor. ${kind === 'ayni' ? `Aynı renkten ${k} bilye çekildiğinden` : kind === 'her' ? 'Her renkten en az bir bilye çekildiğinden' : 'En az bir yeşil bilye çekildiğinden'} emin olmak için en az kaç bilye çekilmelidir?`, right, valid: (v) => v > 0 && v <= T,
          wrong: [[worst, 'Bu en şanssız çekiliş; 1 eklemelisin.'], [kind === 'ayni' ? k : kind === 'her' ? 3 : 1, 'Bu şans isteyen durum; emin değilsin.'], [kind === 'ayni' ? 3 * k : kind === 'her' ? T - Math.max(...list) + 1 : r + 1, kind === 'ayni' ? 'Her renkten bir eksiği yeterli.' : 'En kötü durum bu değil.'], [right + 1, null]],
          first: 'İstenen olmadan en çok kaç bilye çekilebilir?', solution: [kind === 'ayni' ? `En şanssız durum: her renkten en çok ${k - 1}, toplam ${worst}.` : kind === 'her' ? `En şanssız durum: en az olan renk hiç gelmez, diğer ${worst} bilye çıkar.` : `En şanssız durum: önce ${r} kırmızı ve ${b} mavi, toplam ${worst}.`, `$${worst} + 1 = ${right}$.`], data: { kind, r, b, g, k },
        });
      },
    },
    {
      id: 'oruntu', short: 'Örüntü', title: 'Her adım kaç tane ekliyor?',
      scene: 'kibrit', setup: { tip: 'kare', n: 1 },
      wonder: {
        say: 'Kibritlerle yan yana kareler yapılıyor: 1 kare 4, 2 kare 7 kibrit.',
        ask: '10 kare için kaç kibrit gerekir?',
        options: ['40', '34', '31'], answer: 2,
        why: 'Yeni kare, öncekiyle bir kibriti paylaşır; 3 kibrit ekler. Baştaki 1 kibritle birlikte $1 + 10 \\cdot 3 = 31$.',
      },
      mission: {
        say: 'Kırmızı kibrit baştaki tek kibrit. Her adımda eklenenleri say.',
        goals: [{ text: 'Kare dizisinde tam **28** kibrit kullan.', done: (s) => s.tip === 'kare' && s.n === 9 }, { text: 'Üçgen dizisinde tam **17** kibrit kullan.', done: (s) => s.tip === 'ucgen' && s.n === 8 }],
        hints: ['Baştaki kibriti ayır: 27 kaldı, her kare 3 kibrit.', 'Üçgen her adımda 2 ekler: $16 \\div 2$.'],
        sample: { tip: 'ucgen', n: 8 },
      },
      story: [
        { say: 'Baştaki kibrit 1. İlk kare onun yanına 3 ekler: 4.', set: { tip: 'kare', n: 1 } },
        { say: 'İkinci kare yine 3 ekler: 7.', set: { n: 2 } },
        { say: '$n$ kare: 1 + $3n$. 10 kare için 31.', set: { n: 10 } },
        { say: 'Üçgende her adım 2 ekler: $1 + 2n$.', set: { tip: 'ucgen', n: 5 } },
        { say: 'Eklenen sayı katsayı olur, baştaki fazlalık sabit olur. Kuralı küçük bir adımla dene.', set: {} },
      ],
      rule: '1. İlk 3–4 adımı yaz: 4, 7, 10, 13.\n2. Artış sabitse (3) kural $3n + c$.\n3. İlk adımla $c$’yi bul: $3 \\cdot 1 + c = 4$, $c = 1$.\n\nArtış da değişiyorsa ya da liste tekrar ediyorsa: farkların farkına veya döngü uzunluğuna bak.',
      hook: { icon: '🧩', cue: 'Örüntünün kuralı nasıl yazılır?', line: 'Eklenen kat olur, baştaki kalır.', means: 'Her adımda aynı sayı eklenirse $n$ adımda $n$ kez eklenmiştir. Geriye kuralın sabiti olan başlangıç fazlası kalır.' },
      check: (rng) => {
        const kind = pick(rng, ['kare', 'ucgen', 'masa', 'ters']); const shape = kind === 'ters' ? pick(rng, ['kare', 'ucgen']) : kind; const n = int(rng, 7, 40); const [step, base] = { kare: [3, 1], ucgen: [2, 1], masa: [2, 2] }[shape]; const N = step * n + base; const right = kind === 'ters' ? n : N; const word = shape === 'kare' ? 'kare' : 'üçgen'; const start = step + base;
        return quiz(rng, {
          stem: kind === 'masa' ? `Dört kişilik kare masalar yan yana birleştiriliyor. 1 masada 4, birleşik 2 masada 6, birleşik 3 masada 8 kişi oturuyor. ${n} masa birleştirilince kaç kişi oturur?` : `Kibrit çöpleriyle yan yana ${word}ler yapılıyor: 1 ${word} için ${start}, 2 ${word} için ${start + step}, 3 ${word} için ${start + 2 * step} çöp kullanılıyor. ${kind === 'ters' ? `${N} çöple kaç ${word} yapılır?` : `${n} ${word} için kaç çöp gerekir?`}`, right, valid: (v) => v > 0,
          wrong: kind === 'ters' ? [[Math.floor(N / start), 'Her yeni şekil bir çöpü paylaşır.'], [whole((N - start) / step), 'İlk şekli saymadın.'], [n + 1, null], [n - 1, null]] : [[start * n, 'Ortak kenarları iki kez saydın.'], [step * n, 'Baştaki fazlalığı eklemedin.'], [start + step * n, 'İlk şekli iki kez saydın.'], [N + 2, null]],
          first: 'Her adım kaç ekliyor?', solution: kind === 'ters' ? [`Kural $${step}n + ${base}$.`, `$${step}n + ${base} = ${N}$, $n = ${n}$.`] : [`Her adım ${step} ekler; kural $${step}n + ${base}$.`, `$${step} \\cdot ${n} + ${base} = ${N}$.`], lab: kind !== 'masa' ? { scene: 'kibrit', state: { tip: shape, n: 3 } } : undefined, data: { kind, shape, n: kind === 'ters' ? undefined : n, N: kind === 'ters' ? N : undefined },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'kesisen', title: 'Biri artarken öbürü azalıyor', exam: 'TYT',
      see: 'İki doğrusal grafik: biri yükseliyor, biri alçalıyor; “ne zaman eşit?”',
      move: 'Her birini “başlangıç ± hız · süre” yaz, eşitle.',
      trap: 'Süre bulununca bitmez: soru süreyi mi, o andaki miktarı mı istiyor?',
      make: (rng) => {
        const [A, B, a, b, t] = until(rng, () => [5 * int(rng, 0, 20), 5 * int(rng, 16, 60), int(rng, 2, 9), int(rng, 2, 9), int(rng, 5, 30)], ([p, q, x, y, z]) => q - p === (x + y) * z && q - y * z > 0); const kind = pick(rng, ['sure', 'miktar']); const V = A + a * t; const right = kind === 'sure' ? t : V;
        return quiz(rng, {
          stem: `Birinci depoda ${A ? `${A} litre su var ve su` : 'su yok; su'} dakikada ${a} litre artıyor. İkinci depoda ${B} litre su var ve su dakikada ${b} litre azalıyor. ${kind === 'sure' ? 'Kaç dakika sonra iki depodaki su miktarı eşit olur?' : 'İki depodaki su miktarı eşit olduğunda her birinde kaç litre su vardır?'}`, right, valid: (v) => v > 0,
          wrong: kind === 'sure' ? [[whole((B - A) / Math.abs(a - b)), 'Biri artıp biri azalıyor: fark hızların toplamıyla kapanır.'], [V, 'Bu eşit oldukları miktar.'], [t + 1, null], [t + 2, null]] : [[t, 'Bu geçen süre.'], [whole((A + B) / 2), a !== b ? 'Hızlar farklı; ortada buluşmazlar.' : null], [V + a, null], [V - b, null]],
          solution: [`$${A ? `${A} + ` : ''}${a}t = ${B} - ${b}t$.`, `$${a + b}t = ${B - A}$, $t = ${t}$ dakika.`, ...(kind === 'miktar' ? [`$${A ? `${A} + ` : ''}${a} \\cdot ${t} = ${V}$ litre.`] : [])], data: { kind, A, B, a, b },
        });
      },
    },
    {
      id: 'hafta', title: 'Haftalık döngü, sonra kalan gün', exam: 'TYT',
      see: '“Hafta içi 20, hafta sonu 25 lira atıyor; ilk kez hangi gün 500’ü geçer?”',
      move: 'Bir haftanın toplamını bul, tam haftaları at, kalanı gün gün yürü.',
      trap: 'Tam haftalar haftanın gününü değiştirmez; kalan günler başlangıç gününden sayılır.',
      make: (rng) => {
        const [a, b, s, T] = until(rng, () => [5 * int(rng, 2, 8), 5 * int(rng, 3, 14), int(rng, 0, 6), 50 * int(rng, 6, 30)], ([x, y, , z]) => x !== y && z % (5 * x + 2 * y) !== 0 && z > 2 * (5 * x + 2 * y) && z < 7 * (5 * x + 2 * y)); const week = 5 * a + 2 * b; let sum = 0; let day = s - 1; while (sum < T) { day += 1; sum += day % 7 < 5 ? a : b; } const end = DAYS[day % 7]; const full = Math.floor(T / week);
        return quiz(rng, {
          stem: `Elif kumbarasına hafta içi her gün ${a} lira, cumartesi ve pazar günleri ${b} lira atıyor. ${DAYS[s]} günü başladığına göre kumbaradaki para ilk kez hangi gün en az ${T} lira olur?`, right: end, count: 5,
          wrong: [[DAYS[(day + 6) % 7], 'Bir gün erken: o gün para henüz yetmiyor.'], [DAYS[(day + 1) % 7], 'Bir gün geç.'], [DAYS[(day + 2) % 7], null], [DAYS[(day + 4) % 7], null]],
          solution: [`Bir hafta: $5 \\cdot ${a} + 2 \\cdot ${b} = ${week}$ lira.`, `${full} tam hafta: ${full * week} lira; yine ${DAYS[s]} gününe gelinir.`, `Kalan ${T - full * week} lira gün gün eklenince ${end} günü tamamlanır.`], data: { a, b, s, T },
        });
      },
    },
    {
      id: 'iki-kosul', title: 'İki koşulun ortak aralığı', exam: 'TYT',
      see: '“12 puan daha alsa en az 60, 8 puan kaybetse en çok 50 olurdu.”',
      move: 'Her cümleyi bir eşitsizliğe çevir, ortak aralıktaki tam sayıları say.',
      trap: 'Uçlar dahil: sayı adedi büyük − küçük **+ 1**.',
      make: (rng) => {
        const [a, p, b, q] = until(rng, () => [int(rng, 5, 20), int(rng, 50, 80), int(rng, 3, 15), int(rng, 35, 75)], ([x, y, z, w]) => w + z - (y - x) >= 2 && w + z - (y - x) <= 15 && w + z < 100); const [lo, hi] = [p - a, q + b]; const right = hi - lo + 1;
        return quiz(rng, {
          stem: `Mert’in sınav puanı bir tam sayıdır. ${a} puan fazla alsaydı puanı en az ${p}, ${b} puan eksik alsaydı en çok ${q} olacaktı. Mert’in puanı kaç farklı değer alabilir?`, right, valid: (v) => v > 0,
          wrong: [[hi - lo, 'İki ucu da say: 1 ekle.'], [hi - lo - 1, 'Uçlar dahil; “en az” ve “en çok” sınırı içerir.'], [right + 1, null], [right + 2, null]],
          solution: [`$x + ${a} \\ge ${p}$, $x \\ge ${lo}$.`, `$x - ${b} \\le ${q}$, $x \\le ${hi}$.`, `$${hi} - ${lo} + 1 = ${right}$ değer.`], data: { a, p, b, q },
        });
      },
    },
    {
      id: 'mola', title: 'Tekrarlar ve aradaki molalar', exam: 'TYT',
      see: '“24 hareket, her biri 35 saniye, aralarında 10 saniye dinlenme.”',
      move: '$n$ hareketin arasında $n - 1$ mola var. İkisini ayrı topla.',
      trap: 'Son hareketten sonra mola yok.',
      make: (rng) => {
        const [n, w, r] = until(rng, () => [int(rng, 6, 40), 5 * int(rng, 4, 14), 5 * int(rng, 1, 5)], ([x, y, z]) => (x * y + (x - 1) * z) % 60 === 0); const right = (n * w + (n - 1) * r) / 60;
        return quiz(rng, {
          stem: `Bir antrenman ${n} hareketten oluşuyor. Her hareket ${w} saniye sürüyor ve ardışık iki hareket arasında ${r} saniye dinleniliyor. İlk hareketin başından son hareketin sonuna kadar kaç dakika geçer?`, right, valid: (v) => v > 0,
          wrong: [[whole((n * (w + r)) / 60), 'Son hareketten sonra mola yok.'], [whole((n * w) / 60), 'Molaları eklemedin.'], [right + 1, null], [right - 1, null]],
          solution: [`Hareket: $${n} \\cdot ${w} = ${n * w}$ saniye. Mola: $${n - 1} \\cdot ${r} = ${(n - 1) * r}$ saniye.`, `Toplam ${right * 60} saniye = ${right} dakika.`], data: { n, w, r },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0692', stop: 'grafik', first: 'Grafiğin iki parçasının eğimini bul; iki çıkış saati için süreyi eşitle.' },
    { code: 'TYT-0704', stop: 'oruntu', first: 'Bir haftada biriken parayı bul, tam haftaları at.' },
    { code: 'TYT-0670', first: 'Her simge bir aralık. İki bilgiyi eşitsizliğe çevirip ortak sayıları bul.' },
    { code: 'TYT-0550', stop: 'oruntu', first: '5’er geri sayıp 15’e geliyorsa ulaştığı sayı 5’in katıdır.', steps: ['6’şar ileri: $56, 62, 68, 74, 80, 86, 92, 98$.', '15’e 5’er inmek için sayı 0 ya da 5 ile bitmeli.', 'Listede yalnız $80$ var: $8 + 0 = 8$.'] },
    { code: 'TYT-0549', first: 'Önce ana caddeye uzaklıkla noktalara ağaç adlarını yaz, sonra ara sokağa yeniden bak.', steps: ['Ana cadde sağda: en sağdaki nokta elma, en soldaki armut, kalan nokta ceviz.', 'Ara sokak yukarıda: en yukarıdaki armut, sonra elma, en aşağıdaki ceviz.', 'Yakından uzağa: Armut - Elma - Ceviz.'] },
    { code: 'TYT-0583', first: 'Üç paketle 7 meyve kaç türlü yapılır? Tek olan 5’li paketten başla.', steps: ['Paketler: bir tane 5’li (çilek), iki tane 4’lü (elma), üç tane 3’lü (armut), dört tane 2’li (muz), beş tane 1’li (ananas).', '5’li pakete yalnız iki tane 1’li eklenir: $5 + 1 + 1$. Her 4’lüye bir 2’li, bir 1’li: iki kez $4 + 2 + 1$.', 'Kalan $3, 3, 3, 2, 2, 1$ iki kişiye: $3 + 3 + 1$ ve $3 + 2 + 2$.', 'Türleri aynı olan ikili $4 + 2 + 1$ alanlar: Ayşenur ile Cansu. Ortak türü olmayan ikili $5 + 1 + 1$ ile $3 + 2 + 2$: Merve ile Rabia.', 'Sibel’e $3 + 3 + 1$ kalır: armut ve ananas.'] },
    { code: 'TYT-0612', first: 'En az kâğıt para: her adımda verilebilecek **en büyük** parayı ver.', steps: ['$495 = 4 \\cdot 100 + 50 + 2 \\cdot 20 + 5$: $4 + 1 + 2 + 1 = 8$ kâğıt.', '$265 = 2 \\cdot 100 + 50 + 10 + 5$: $2 + 1 + 1 + 1 = 5$ kâğıt.', '$550 = 5 \\cdot 100 + 50$: $5 + 1 = 6$ kâğıt.', '$P_B < P_C < P_A$.'] },
    { code: 'AYT_Sayisal-0004', first: 'Hepsi toplansaydı sonuç kaç olurdu? 4’e inmek için ne kadar eksilmiş?', steps: ['$1 + 2 + 3 + 4 + 5 + 6 + 7 = 28$.', '$A$ ile $B$ toplanmak yerine çıkarılıyor: sonuç $2(A + B)$ kadar azalır.', '$28 - 2(A + B) = 4$, $A + B = 12$.', '7’ye kadar toplamı 12 olan iki farklı sayı 5 ile 7: $5 \\cdot 7 = 35$.'] },
  ],
};
