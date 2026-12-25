import { int, pick, quiz, range, rat, shuffle, tex, until } from '../make.js';

const whole = (v) => (Number.isInteger(v) ? v : undefined);
const sum = (l) => l.reduce((x, y) => x + y, 0);
const sorted = (l) => [...l].sort((x, y) => x - y);
const middle = (l) => { const s = sorted(l); const h = s.length / 2; return s.length % 2 ? s[(s.length - 1) / 2] : (s[h - 1] + s[h]) / 2; };

export default {
  id: 'merkezi-egilim',
  scenes: {
    kiris: { title: 'Denge çubuğu', initial: { a: 3, b: 7, c: 17, p: 12 }, smooth: ['p'] },
    duzle: { title: 'Fazlayı eksiğe taşı', initial: { m: 6, n: 4, x: 11, ekli: false } },
    grup: { title: 'İki sınıfın ortak ortalaması', initial: { k: 10, l: 10 } },
    maas: { title: 'Beş çalışan', initial: { top: 40 }, smooth: ['top'] },
    yay: { title: 'Kaydır ve ger', initial: { k: 0, c: 1 }, smooth: ['k', 'c'] },
  },
  stops: [
    {
      id: 'denge', short: 'Denge noktası', title: 'Ortalama, verilerin denge noktasıdır',
      scene: 'kiris', setup: { a: 3, b: 7, c: 17, p: 12 },
      wonder: {
        say: 'Bir çubuğun 3, 7 ve 17 noktalarına eşit ağırlıklar konuyor.',
        ask: 'Destek nereye konursa çubuk dengede kalır?',
        options: ['7: ortadaki ağırlık', '9', '10: uçların ortası'], answer: 1,
        why: 'Soldaki uzaklıklar $6 + 2 = 8$, sağdaki uzaklık 8: 9’da denge. $(3 + 7 + 17) \\div 3 = 9$, yani ortalama.',
      },
      mission: {
        say: 'Desteği kaydır ya da ağırlıkları taşı.',
        goals: [{ text: 'Çubuğu **dengele**: yalnız desteği oynat.', done: (s) => s.a === 3 && s.b === 7 && s.c === 17 && s.p === 9 }, { text: 'Destek **10**’da kalsın; bir ağırlığı taşıyıp dengele.', done: (s) => s.p === 10 && s.a + s.b + s.c === 30 }],
        hints: ['Soldaki uzaklıkların toplamı sağdakine eşit olmalı.', 'Üç sayının toplamı $3 \\cdot 10$ olmalı: 3 birim sağa.'],
        sample: { a: 3, b: 7, c: 20, p: 10 },
      },
      story: [
        { say: 'Destek 12’de: solda uzaklıklar $9 + 5 = 14$, sağda 5. Sola yatıyor.', set: { a: 3, b: 7, c: 17, p: 12 } },
        { say: 'Destek 9’da: solda $6 + 2 = 8$, sağda 8. Denge.', set: { p: 9 } },
        { say: '9 nereden? Toplam 27, üç veri: $27 \\div 3 = 9$.', set: {} },
        { say: '17’yi 20 yap: toplam 3 arttı, denge 1 kaydı.', set: { c: 20, p: 10 } },
        { say: 'Harfle: $\\bar{x} = \\dfrac{x_1 + x_2 + \\dots + x_n}{n}$. Farkların toplamı hep 0.', set: {} },
      ],
      rule: '$\\bar{x} = \\dfrac{\\text{toplam}}{\\text{veri sayısı}}$, $\\quad \\text{toplam} = \\bar{x} \\cdot n$\n\n- Ortalamanın altındaki eksikler, üstündeki fazlalara eşittir.\n- $n$ veriden biri $d$ artarsa ortalama $\\dfrac{d}{n}$ artar.',
      hook: { icon: '⚖️', cue: 'Ortalama tahterevallide neresidir?', line: 'Eksikler solda, fazlalar sağda, destek ortalamada.', means: 'Ortalamadan uzaklıkların solu ve sağı eşittir. Bir veri uzaklaşınca destek ona doğru kayar.' },
      check: (rng) => {
        const kind = pick(rng, ['eksik', 'degisen', 'fark']); const [n, m] = [int(rng, 4, 8), int(rng, 8, 40)];
        if (kind === 'eksik') { const l = until(rng, () => range(1, n - 1).map(() => int(rng, Math.max(1, m - 9), m + 9)), (x) => { const z = n * m - sum(x); return z > 0 && z < 3 * m && Math.abs(z - m) >= 2; }); const x = n * m - sum(l); return quiz(rng, {
          stem: `${l.join(', ')} ve $x$ sayılarının ortalaması ${m} olduğuna göre $x$ kaçtır?`, right: x, valid: (v) => v > 0,
          wrong: [[m, 'Bu ortalama; eklenen sayı fazlayı dengeler.'], [whole((n - 1) * m - sum(l)), '$x$ de bir veri: $n$ sayıyı kullan.'], [whole(sum(l) / (n - 1)), 'Bu, bilinen sayıların ortalaması.'], [x + 2, null]],
          first: 'Toplam = ortalama · veri sayısı.', solution: [`Toplam $${n} \\cdot ${m} = ${n * m}$.`, `$x = ${n * m} - ${sum(l)} = ${x}$.`], data: { kind, l, m },
        }); }
        if (kind === 'degisen') { const [d, old] = [n * int(rng, 1, 4), int(rng, 20, 60)]; const up = rng() < 0.5; const right = up ? m + d / n : m - d / n; return quiz(rng, {
          stem: `Ortalaması ${m} olan ${n} sayıdan biri ${old} yerine ${up ? old + d : old - d} yapılırsa yeni ortalama kaç olur?`, right, valid: (v) => v > 0,
          wrong: [[up ? m + d : m - d, 'Değişim bütün verilere bölünür.'], [up ? m - d / n : m + d / n, 'Yönü ters aldın.'], [m, 'Toplam değişti; ortalama da değişir.'], [right + (up ? 1 : -1), null]],
          first: 'Toplam kaç değişti?', solution: [`Toplam ${d} ${up ? 'arttı' : 'azaldı'}.`, `Ortalama $${d} \\div ${n} = ${d / n}$ ${up ? 'artar' : 'azalır'}: ${right}.`], data: { kind, n, m, old, now: up ? old + d : old - d },
        }); }
        const devs = until(rng, () => range(1, 4).map(() => int(rng, -9, 9)), (x) => sum(x) !== 0 && Math.abs(sum(x)) <= 15 && x.every((v) => v !== 0) && new Set(x).size === 4); const right = -sum(devs);
        return quiz(rng, {
          stem: `Beş sayıdan dördünün ortalamadan farkları ${devs.map((v) => (v > 0 ? `+${v}` : `−${-v}`)).join(', ')}. Beşinci sayının ortalamadan farkı kaçtır?`, right,
          wrong: [[-right, 'Bu, dört farkın toplamı; beşinci onu sıfırlar.'], [0, 'Beşinci sayı ortalamaya eşit olsaydı farklar sıfırlanmazdı.'], [right + 5, null], [right - 5, null]],
          first: 'Farkların toplamı kaç olmalı?', solution: [`Dört farkın toplamı $${tex(sum(devs))}$.`, `Toplam 0 olmalı: beşinci fark $${tex(right)}$.`], data: { kind, devs },
        });
      },
    },
    {
      id: 'toplam', short: 'Veri eklemek', title: 'Yeni veri ortalamayı kendine çeker',
      scene: 'duzle', setup: { m: 6, n: 4, x: 11, ekli: false },
      wonder: {
        say: 'Dört günde, günde ortalama 6 sayfa okudun. Beşinci gün 11 sayfa okuyorsun.',
        ask: 'Yeni ortalama kaç?',
        options: ['7', '8,5', '11'], answer: 0,
        why: '11, ortalamadan 5 fazla. Bu fazlalık 5 güne eşit dağılır: her güne 1. $6 + 1 = 7$.',
      },
      mission: {
        say: 'Yeni sütunu ekle; fazlası diğerlerine eşit dağılsın.',
        goals: [{ text: 'Yeni veriyi **ekle**, ortalama **7** olsun.', done: (s) => s.ekli && (s.n * s.m + s.x) / (s.n + 1) === 7 }, { text: 'Yeni veri ortalamayı **değiştirmesin**.', done: (s) => s.ekli && s.x === s.m }],
        hints: ['Ekle düğmesine bas; yeni veri 11.', 'Fazlası da eksiği de olmayan veri kaçtır?'],
        sample: { m: 6, x: 6, ekli: true },
      },
      story: [
        { say: 'Dört sütunun her biri 6: toplam 24.', set: { m: 6, n: 4, x: 11, ekli: false } },
        { say: 'Yeni sütun 11. Ortalamadan 5 fazla.', set: { ekli: true } },
        { say: '5 fazlalık 5 sütuna paylaşıldı: herkes 1 aldı, 7.', set: {} },
        { say: 'Yeni veri 1 olsaydı 5 eksik olurdu: ortalama 5’e inerdi.', set: { x: 1 } },
        { say: 'Harfle: yeni ortalama $= \\bar{x} + \\dfrac{\\text{yeni} - \\bar{x}}{n + 1}$. Ya da toplamı yaz: $\\dfrac{24 + 11}{5}$.', set: { x: 11 } },
      ],
      rule: '1. Eski toplam: $\\bar{x} \\cdot n$.\n2. Ekleneni topla (çıkanı çıkar).\n3. Yeni **veri sayısına** böl.\n\nKısa yol: yeni verinin ortalamadan farkını yeni kişi sayısına paylaştır.',
      hook: { icon: '🥤', cue: 'Yeni veri gelince ortalama ne kadar değişir?', line: 'Fazlasını masaya paylaştır.', means: 'Bardaklar 6’şar doluyken 11’lik bardak gelirse fazla 5, bütün bardaklara eşit dökülür. Pay, yeni kişi sayısına göredir.' },
      check: (rng) => {
        const kind = pick(rng, ['ekle', 'cikar', 'gereken']); const [n, m, g, x] = until(rng, () => { const [a, b, c] = [int(rng, 4, 24), int(rng, 10, 80), int(rng, -4, 4)]; return [a, b, c, kind === 'cikar' ? a * b - (a - 1) * (b + c) : (a + 1) * (b + c) - a * b]; }, ([, , z, y]) => z !== 0 && y > 0 && y <= 100 && (kind !== 'gereken' || z > 0)); const N = kind === 'cikar' ? n - 1 : n + 1;
        return quiz(rng, {
          stem: kind === 'ekle' ? `${n} sayının ortalaması ${m} iken bu sayılara ${x} sayısı ekleniyor. Yeni ortalama kaçtır?` : kind === 'cikar' ? `${n} sayının ortalaması ${m} iken bu sayılardan ${x} çıkarılıyor. Kalan sayıların ortalaması kaçtır?` : `${n} sınavın ortalaması ${m}. Ortalamanın ${m + g} olması için sonraki sınavdan kaç alınmalıdır?`, right: kind === 'gereken' ? x : m + g, valid: (v) => v > 0,
          wrong: kind === 'gereken' ? [[m + 2 * g, 'Yeni not tek başına ortalamayı böyle çekemez; bütün sınavları hesaba kat.'], [m + g, 'Bu istenen ortalama.'], [m + n * g, 'Yeni sınavın kendisini saymadın.'], [x + 5, null]] : [[whole((m + x) / 2), 'Ortalamayla yeni veri eşit ağırlıkta değil.'], [whole((n * m + (kind === 'ekle' ? x : -x)) / n), 'Veri sayısı da değişti.'], [m, 'Toplam ve sayı değişti.'], [m - g, kind === 'cikar' ? 'Yönü ters aldın.' : null]],
          first: 'Eski toplamı yaz.', solution: [`Eski toplam $${n} \\cdot ${m} = ${n * m}$.`, kind === 'gereken' ? `Yeni toplam $${N} \\cdot ${m + g} = ${N * (m + g)}$; not $${N * (m + g)} - ${n * m} = ${x}$.` : `$(${n * m} ${kind === 'ekle' ? '+' : '-'} ${x}) \\div ${N} = ${m + g}$.`], data: { kind, n, m, x: kind === 'gereken' ? undefined : x, target: kind === 'gereken' ? m + g : undefined },
        });
      },
    },
    {
      id: 'agirlikli', short: 'İki grup', title: 'Ortak ortalama kalabalığa yakın durur',
      scene: 'grup', setup: { k: 10, l: 10 },
      wonder: {
        say: '30 kişilik sınıfın ortalaması 60, 10 kişilik sınıfınki 80.',
        ask: 'İki sınıfın ortak ortalaması kaç?',
        options: ['65', '70', '75'], answer: 0,
        why: 'Toplam $30 \\cdot 60 + 10 \\cdot 80 = 2600$, 40 kişi: 65. Kalabalık olan 60’lık sınıf ortalamayı kendine çeker.',
      },
      mission: {
        say: 'Sınıfların kişi sayısını değiştir. Ortalamalar 60 ve 80 kalır.',
        goals: [{ text: 'Ortak ortalama **65** olsun.', done: (s) => (60 * s.k + 80 * s.l) / (s.k + s.l) === 65 }, { text: 'Ortak ortalama **76** olsun.', done: (s) => (60 * s.k + 80 * s.l) / (s.k + s.l) === 76 }],
        hints: ['65, 60’a 5, 80’e 15 uzak: kişi oranı 3’e 1.', '76, 80’e 4, 60’a 16 uzak: 80’lik sınıf 4 kat kalabalık.'],
        sample: { k: 5, l: 20 },
      },
      story: [
        { say: 'Eşit kalabalık: 10 ve 10 kişi. Denge tam ortada, 70.', set: { k: 10, l: 10 } },
        { say: '60’lık sınıf 30 kişi olunca denge ona yaklaştı: 65.', set: { k: 30, l: 10 } },
        { say: '65’in uzaklıkları 5 ve 15. $30 \\cdot 5 = 10 \\cdot 15$: yine tahterevalli.', set: {} },
        { say: 'Uzaklıkların oranı, kişi oranının tersi: $5 : 15$ ve $30 : 10$.', set: {} },
        { say: 'Harfle: $\\bar{x} = \\dfrac{n_1 \\bar{x}_1 + n_2 \\bar{x}_2}{n_1 + n_2}$.', set: {} },
      ],
      rule: '$\\bar{x} = \\dfrac{n_1 \\bar{x}_1 + n_2 \\bar{x}_2}{n_1 + n_2}$\n\nKısa yol: ortak ortalamanın iki grup ortalamasına uzaklıkları, kişi sayılarıyla **ters** orantılıdır.',
      hook: { icon: '🧲', cue: 'İki grubun ortak ortalaması nereye yakın?', line: 'Kalabalık, ortalamayı kendine çeker.', means: 'Her kişi bir ağırlıktır. Çok ağırlık olan taraf denge noktasına daha yakındır.' },
      check: (rng) => {
        const [g, p, q, a, b] = until(rng, () => [int(rng, 2, 8), int(rng, 1, 5), int(rng, 1, 5), 2 * int(rng, 20, 40), 2 * int(rng, 20, 45)], ([, x, y, m, n]) => x !== y && m !== n && Math.abs(m - n) >= 6 && Number.isInteger((x * m + y * n) / (x + y))); const [n1, n2] = [g * p, g * q]; const mean = (p * a + q * b) / (p + q); const kind = pick(rng, ['ortak', 'oran', 'ikinci']); const right = kind === 'ortak' ? mean : kind === 'oran' ? rat(n1, n2) : b;
        return quiz(rng, {
          stem: kind === 'oran' ? `Bir sınıftaki kızların not ortalaması ${a}, erkeklerin ${b}, bütün sınıfın ${mean}. Kızların sayısının erkeklerin sayısına oranı kaçtır?` : kind === 'ortak' ? `${n1} kızın not ortalaması ${a}, ${n2} erkeğin not ortalaması ${b}. Bütün sınıfın not ortalaması kaçtır?` : `${n1} kız ve ${n2} erkek olan bir sınıfın not ortalaması ${mean}, kızların ortalaması ${a}. Erkeklerin ortalaması kaçtır?`, right, valid: (v) => v > 0,
          wrong: kind === 'oran' ? [[rat(n2, n1), 'Uzaklıklar kişi sayısıyla ters orantılı.'], [rat(a, b), 'Bu notların oranı.'], [rat(p + 1, q), null], [rat(p, q + 1), null], [rat(p + 2, q + 1), null]] : kind === 'ortak' ? [[(a + b) / 2, 'Gruplar eşit kalabalık değil.'], [whole((q * a + p * b) / (p + q)), 'Kişi sayılarını ters eşledin.'], [mean + 1, null], [mean - 1, null]] : [[2 * mean - a, 'Gruplar eşit kalabalık değil.'], [mean, null], [b + 2, null], [b - 2, null]],
          first: kind === 'oran' ? 'Ortak ortalamanın iki tarafa uzaklığını yaz.' : 'Her grubun toplamını yaz.', solution: kind === 'oran' ? [`Uzaklıklar $${Math.abs(mean - a)}$ ve $${Math.abs(b - mean)}$.`, `Kişi oranı bunun tersi: $\\dfrac{${Math.abs(b - mean)}}{${Math.abs(mean - a)}} = ${tex(right)}$.`] : kind === 'ortak' ? [`Toplam $${n1} \\cdot ${a} + ${n2} \\cdot ${b} = ${n1 * a + n2 * b}$.`, `$${n1 * a + n2 * b} \\div ${n1 + n2} = ${mean}$.`] : [`Sınıf toplamı $${n1 + n2} \\cdot ${mean} = ${(n1 + n2) * mean}$, kızlar $${n1} \\cdot ${a} = ${n1 * a}$.`, `$${(n1 + n2) * mean - n1 * a} \\div ${n2} = ${b}$.`], lab: a === 60 && b === 80 && n1 <= 40 && n2 <= 40 ? { scene: 'grup', state: { k: n1, l: n2 } } : undefined, data: { kind, n1: kind === 'oran' ? undefined : n1, n2: kind === 'oran' ? undefined : n2, a, b: kind === 'ikinci' ? undefined : b, mean: kind === 'ortak' ? undefined : mean },
        });
      },
    },
    {
      id: 'ortanca', short: 'Ortanca', title: 'Uç değer ortalamayı sürükler, ortancayı değil',
      scene: 'maas', setup: { top: 40 },
      wonder: {
        say: 'Beş çalışanın maaşı 20, 24, 30, 36 ve 40 bin lira. En yüksek maaş 190 bin oluyor.',
        ask: 'Ortanca maaş kaç bin olur?',
        options: ['30', '60', '36'], answer: 0,
        why: 'Sıralamada ortadaki kişi değişmedi: 30. Ortalama ise 30’dan 60’a fırladı; beş kişiden dördü 60’ın altında.',
      },
      mission: {
        say: 'En yüksek maaşı kaydır. Mavi çizgi ortalama, yeşil sütun ortanca.',
        goals: [{ text: 'Ortalama **40** olsun.', done: (s) => (110 + s.top) / 5 === 40 }, { text: 'Ortalama, ortancanın **2 katı** olsun.', done: (s) => (110 + s.top) / 5 === 60 }],
        hints: ['Toplam 200 olmalı; ilk dördü 110.', 'Ortanca 30; ortalama 60 için toplam 300.'],
        sample: { top: 190 },
      },
      story: [
        { say: 'Beş maaş: ortalama da ortanca da 30.', set: { top: 40 } },
        { say: 'En yüksek maaş 90: toplam 50 arttı, ortalama 10 arttı.', set: { top: 90 } },
        { say: 'Ortadaki kişi hâlâ 3. sıradaki: ortanca 30.', set: {} },
        { say: '190 olunca ortalama 60. Beş kişiden dördü ortalamanın altında kaldı.', set: { top: 190 } },
        { say: 'Uç değer varsa grubu ortanca daha iyi anlatır.', set: {} },
      ],
      rule: '**Önce sırala.**\n\n- $n$ tekse ortanca, $\\dfrac{n + 1}{2}$. sıradaki veri.\n- $n$ çiftse ortadaki iki verinin ortalaması.\n- Tepe değer (mod): en çok tekrar eden veri.\n- Uç değer ortalamayı değiştirir, ortancayı çoğu zaman değiştirmez.',
      hook: { icon: '🚶', cue: 'Ortancayı bulmadan önce ne yaparsın?', line: 'Sıraya diz, ortadakini öne çıkar.', means: 'Ortanca bir sıra bilgisidir: boy sırasında ortadaki kişi. En uzun kişi daha da uzasa ortadaki değişmez.' },
      check: (rng) => {
        const kind = pick(rng, ['tek', 'cift', 'tepe']); const n = kind === 'cift' ? pick(rng, [6, 8]) : pick(rng, [5, 7]);
        const l = until(rng, () => shuffle(rng, range(1, n).map(() => int(rng, 3, 30))), (x) => { const count = {}; x.forEach((v) => { count[v] = (count[v] ?? 0) + 1; }); const top = Math.max(...Object.values(count)); const single = Object.values(count).filter((v) => v === top).length === 1; const s = sorted(x); return Number.isInteger(middle(x)) && middle(x) !== (kind === 'cift' ? (x[n / 2 - 1] + x[n / 2]) / 2 : x[(n - 1) / 2]) && (kind === 'tepe' ? top === 2 && single && Number(Object.keys(count).find((k) => count[k] === 2)) !== middle(x) : kind === 'cift' ? s[n / 2 - 1] !== s[n / 2] : true); }); const s = sorted(l); const med = middle(l); const mode = Number(s.find((v, i) => v === s[i + 1]) ?? med); const right = kind === 'tepe' ? med + mode : med;
        return quiz(rng, {
          stem: `${l.join(', ')} veri grubunun ${kind === 'tepe' ? 'ortancası ile tepe değerinin toplamı' : 'ortancası'} kaçtır?`, right, valid: (v) => v > 0,
          wrong: [[kind === 'tepe' ? mode + l[(n - 1) / 2] : kind === 'cift' ? whole((l[n / 2 - 1] + l[n / 2]) / 2) : l[(n - 1) / 2], 'Önce sıralamalısın.'], [whole(sum(l) / n + (kind === 'tepe' ? mode : 0)), 'Bu ortalamayla bulunan sayı.'], ...(kind === 'cift' ? [[s[n / 2 - 1], 'İki orta verinin ortalamasını al.'], [s[n / 2], 'İki orta verinin ortalamasını al.']] : [[kind === 'tepe' ? 2 * mode : s.at(-1), null]]), [right + 2, null]],
          first: 'Küçükten büyüğe sırala.', solution: [`Sıralı: ${s.join(', ')}.`, kind === 'cift' ? `Ortadaki iki veri ${s[n / 2 - 1]} ve ${s[n / 2]}; ortalamaları ${med}.` : `Ortadaki, ${(n + 1) / 2}. veri: ${med}.`, ...(kind === 'tepe' ? [`Tepe değer ${mode}; toplam ${right}.`] : [])], data: { kind, l },
        });
      },
    },
    {
      id: 'yayilim', short: 'Kaydırma ve germe', title: 'Eklemek kaydırır, çarpmak gerer',
      scene: 'yay', setup: { k: 0, c: 1 },
      wonder: {
        say: 'Bir sınıfta notların ortalaması 60, açıklığı 30. Herkese 10 puan ekleniyor.',
        ask: 'Açıklık kaç olur?',
        options: ['40', '30'], answer: 1,
        why: 'En yüksek de en düşük de 10 arttı; aradaki uzaklık değişmedi. Ortalama ise 70 oldu.',
      },
      mission: {
        say: 'Mavi: ilk veriler. Kırmızı: her veri önce çarpılır, sonra eklenir.',
        goals: [{ text: 'Ortalama **9** olsun ama açıklık **değişmesin**.', done: (s) => s.c === 1 && s.k === 4 }, { text: 'Açıklık **2 katına** çıksın, ortalama **13** olsun.', done: (s) => s.c === 2 && s.k === 3 }],
        hints: ['Yalnız ekle: ortalama 5’ten 9’a.', 'Önce 2 ile çarp: ortalama 10 olur.'],
        sample: { k: 3, c: 2 },
      },
      story: [
        { say: 'Veriler 2, 4, 5, 6, 8: ortalama 5, açıklık 6.', set: { k: 0, c: 1 } },
        { say: 'Hepsine 4 ekle: grup olduğu gibi kaydı. Ortalama 9, açıklık yine 6.', set: { k: 4, c: 1 } },
        { say: 'Hepsini 2 ile çarp: aralar da 2 katına çıktı. Ortalama 10, açıklık 12.', set: { k: 0, c: 2 } },
        { say: 'Standart sapma da açıklık gibi uzaklık ölçer: toplamadan etkilenmez, çarpmayla gerilir.', set: {} },
        { say: 'Harfle: $ax + b$ yapılınca ortalama $a\\bar{x} + b$, sapma $|a| \\cdot s$.', set: { k: 3, c: 2 } },
      ],
      rule: 'Her veri $ax + b$ olursa:\n\n- Ortalama, ortanca, tepe değer: $a \\cdot \\text{eski} + b$\n- Açıklık, standart sapma: $|a| \\cdot \\text{eski}$\n\nStandart sapma: $s = \\sqrt{\\dfrac{(x_1 - \\bar{x})^2 + \\dots + (x_n - \\bar{x})^2}{n - 1}}$. Küçük sapma, birbirine yakın veri demektir.',
      hook: { icon: '🪗', cue: 'Herkese 10 puan eklenirse sapma?', line: 'Akordeonu taşı: boyu aynı. Ger: boyu açılır.', means: 'Eklemek bütün noktaları birlikte taşır, aralar aynı kalır. Çarpmak araları da aynı katla açar.' },
      check: (rng) => {
        const kind = pick(rng, ['donusum', 'sapma', 'aciklik']);
        if (kind === 'sapma') {
          const [l, s] = until(rng, () => { const n = pick(rng, [3, 4, 5]); const x = range(1, n).map(() => int(rng, 1, 16)); const m = sum(x) / n; return [x, Math.sqrt(sum(x.map((v) => (v - m) ** 2)) / (n - 1)), m]; }, ([, y, m]) => Number.isInteger(m) && Number.isInteger(y) && y > 0); const m = sum(l) / l.length; const Q = sum(l.map((v) => (v - m) ** 2));
          return quiz(rng, {
            stem: `${l.join(', ')} veri grubunun standart sapması kaçtır?`, right: s, valid: (v) => v > 0,
            wrong: [[s * s, 'Karekökünü almadın.'], [Math.max(...l) - Math.min(...l), 'Bu açıklık.'], [m, 'Bu ortalama.'], [whole(Math.sqrt(Q)), `$n - 1$’e bölmedin.`], [s + 1, null]],
            first: 'Ortalamayı bul, farkların karelerini topla.', solution: [`Ortalama ${m}; farkların kareleri toplamı ${Q}.`, `$\\sqrt{\\dfrac{${Q}}{${l.length - 1}}} = ${s}$.`], data: { kind, l },
          });
        }
        const [m, r, a, b] = until(rng, () => [int(rng, 10, 40), int(rng, 4, 30), int(rng, 2, 4), int(rng, -9, 12)], ([, , , y]) => y !== 0); const what = kind === 'aciklik' ? pick(rng, ['açıklığı', 'standart sapması']) : 'ortalaması'; const right = kind === 'aciklik' ? a * r : a * m + b;
        return quiz(rng, {
          stem: `Bir veri grubunun ortalaması ${m}, ${kind === 'aciklik' ? what : 'açıklığı'} ${r}. Her veri ${a} ile çarpılıp ${b > 0 ? `${b} ekleniyor` : `${-b} çıkarılıyor`}. Yeni grubun ${what} kaç olur?`, right, valid: (v) => v > 0,
          wrong: kind === 'aciklik' ? [[a * r + b, 'Eklemek araları değiştirmez.'], [r, 'Çarpmak araları da gerer.'], [r + b, 'Yalnız çarpan etkiler.'], [a * m + b, 'Bu yeni ortalama.']] : [[a * m, `${b > 0 ? 'Ekleneni' : 'Çıkarılanı'} unuttun.`], [m + b, 'Çarpmayı unuttun.'], [a * (m + b), 'Önce çarp, sonra ekle.'], [m, 'Ortalama her iki işlemden de etkilenir.']],
          first: kind === 'aciklik' ? 'Eklemek araları değiştirir mi?' : 'Ortalamaya da aynı işlemi uygula.', solution: kind === 'aciklik' ? ['Ekleme etkilemez, çarpma gerer.', `$${a} \\cdot ${r} = ${right}$.`] : [`$${a} \\cdot ${m} ${b > 0 ? `+ ${b}` : `- ${-b}`} = ${right}$.`], data: { kind, m, r, a, b },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'uc-cikinca', title: 'En küçük ya da en büyük çıkınca', exam: 'TYT',
      see: '“1 yaşındaki çıkınca ortalama 45, 92 yaşındaki çıkınca 38.”',
      move: 'Toplama $T$ de, iki denklemi yaz, taraf tarafa çıkar: $T$ gider.',
      trap: 'Kişi sayısı iki durumda da $n - 1$.',
      make: (rng) => {
        const [n, lo, hi, m1, m2] = until(rng, () => { const [k, a, d, m] = [int(rng, 6, 20), int(rng, 1, 20), int(rng, 2, 8), int(rng, 25, 50)]; return [k, a, a + d * (k - 1), m, m - d]; }, ([, a, b, x, y]) => b <= 100 && y > a && x < b);
        return quiz(rng, {
          stem: `Bir grubun en küçüğü ${lo}, en büyüğü ${hi} yaşındadır. En küçük gruptan ayrılırsa yaş ortalaması ${m1}, yalnız en büyük ayrılırsa ${m2} oluyor. Grupta kaç kişi vardır?`, right: n, valid: (v) => v > 0,
          wrong: [[n - 1, 'Bu, biri ayrıldıktan sonraki sayı.'], [whole((hi - lo) / (m1 + m2)), null], [m1 - m2, 'Bu ortalamaların farkı.'], [n + 1, null]],
          solution: [`$T - ${lo} = ${m1}(n - 1)$ ve $T - ${hi} = ${m2}(n - 1)$.`, `Çıkar: $${hi - lo} = ${m1 - m2}(n - 1)$.`, `$n - 1 = ${n - 1}$, $n = ${n}$.`], data: { lo, hi, m1, m2 }, first: 'Toplam yaşa $T$ de.',
        });
      },
    },
    {
      id: 'yanlis-veri', title: 'Yanlış yazılan veri', exam: 'TYT',
      see: '“20 sayının ortalaması 35 bulunmuş; 63 yerine 36 yazıldığı fark edilmiş.”',
      move: 'Toplamdaki hatayı bul, veri sayısına böl, ortalamaya ekle.',
      trap: 'Hata ortalamaya olduğu gibi eklenmez; önce $n$’ye bölünür.',
      make: (rng) => {
        const [n, m, t, o] = until(rng, () => { const [x, y] = [int(rng, 2, 9), int(rng, 1, 9)]; return [int(rng, 3, 30), int(rng, 20, 60), 10 * x + y, 10 * y + x]; }, ([k, , a, b]) => a !== b && (a - b) % k === 0 && Math.abs(a - b) / k <= 9); const right = m + (t - o) / n;
        return quiz(rng, {
          stem: `${n} sayının ortalaması ${m} bulunmuştur. Sonradan ${t} sayısının yanlışlıkla ${o} olarak yazıldığı anlaşılıyor. Doğru ortalama kaçtır?`, right, valid: (v) => v > 0,
          wrong: [[m + t - o, 'Hata tek başına ortalamaya eklenmez; veri sayısına bölünür.'], [m - (t - o) / n, `Yönü ters: doğru sayı daha ${t > o ? 'büyük' : 'küçük'}.`], [m, 'Toplam değişti.'], [right + 2, null]],
          solution: [`Toplam ${Math.abs(t - o)} ${t > o ? 'eksik' : 'fazla'} alınmış.`, `$${m} ${t > o ? '+' : '-'} ${Math.abs(t - o)} \\div ${n} = ${right}$.`], data: { n, m, t, o },
        });
      },
    },
    {
      id: 'uc-sart', title: 'Ortalama, ortanca ve açıklık birlikte', exam: 'TYT',
      see: '“Beş farklı tam sayının ortalaması 12, ortancası 11; en büyüğü en çok kaç?”',
      move: 'Sıraya dizip boşluklar çiz: ortancayı ortaya yaz, diğerlerini uca it.',
      trap: '“Farklı” denmişse eşit yazma; ortancadan büyükler ondan en az 1 fazla.',
      make: (rng) => {
        const rest = (y, z) => (z ? 1 + 2 + y + (y + 1) : 1 + 1 + y + y); const [m, med, d] = until(rng, () => [int(rng, 8, 30), int(rng, 5, 30), rng() < 0.6], ([x, y, z]) => Math.abs(x - y) <= 4 && 5 * x - rest(y, z) > y + 2); const right = 5 * m - rest(med, d);
        return quiz(rng, {
          stem: `Ortalaması ${m}, ortancası ${med} olan beş ${d ? 'farklı ' : ''}pozitif tam sayının **en büyüğü** en çok kaç olabilir?`, right, valid: (v) => v > med,
          wrong: [[5 * m - rest(med, !d), d ? 'Sayılar farklı olmalı.' : 'Farklı olma koşulu yok; eşit sayılar daha küçük toplam verir.'], [right + 2, '0 pozitif değildir; en küçük sayı 1.'], [5 * m - med - 4, 'Ortancanın sağındaki sayı ortancadan küçük olamaz.'], [right - 1, null], [right - 2, null]],
          solution: [`Toplam $5 \\cdot ${m} = ${5 * m}$.`, `Diğer dördü en küçük: ${d ? `1, 2, ${med}, ${med + 1}` : `1, 1, ${med}, ${med}`}.`, `$${5 * m} - ${5 * m - right} = ${right}$.`], data: { m, med, d },
        });
      },
    },
    {
      id: 'ortanca-kosul', title: 'Ortanca değişmesin', exam: 'TYT',
      see: '“Hangi $x$ eklenirse ortanca değişmez?” ya da “ortanca 14 ise $x$ kaç değer alır?”',
      move: 'Bilinenleri sırala; $x$’in soluna, ortasına, sağına düşmesini ayrı dene.',
      trap: 'Veri sayısı çifte dönünce ortanca iki sayının ortalaması olur.',
      make: (rng) => {
        const s = until(rng, () => sorted(range(1, 4).map(() => int(rng, 4, 40))), (x) => new Set(x).size === 4 && x[2] - x[1] >= 3 && x[2] - x[1] <= 12); const kind = pick(rng, ['sol', 'orta', 'orta']); const right = kind === 'orta' ? s[2] - s[1] - 1 : s[1];
        return quiz(rng, {
          stem: kind === 'orta' ? `${shuffle(rng, s).join(', ')} ve $x$ sayılarının ortancası $x$’tir. $x$, bu dört sayıdan farklı bir tam sayı olduğuna göre kaç değer alabilir?` : `${shuffle(rng, s).join(', ')} ve $x$ sayılarının ortancası ${s[1]}. $x$ tam sayısı en çok kaç olabilir?`, right, valid: (v) => v > 0,
          wrong: kind === 'orta' ? [[s[2] - s[1], 'Uçtaki sayıları sayma: $x$ dördünden de farklı.'], [s[2] - s[1] + 1, 'Uçlar dahil değil.'], [s[3] - s[0] - 1, 'Ortadaki olması için iki sayı solda, iki sayı sağda kalmalı.'], [right + 3, null]] : [[s[1] - 1, `$x = ${s[1]}$ de olur; sıralamada yine ortadadır.`], [s[2], 'O zaman ortanca bu sayı olurdu.'], [s[2] - 1, 'O zaman ortanca $x$ olurdu.'], [s[0], null]],
          solution: [`Sıralı: ${s.join(', ')}.`, kind === 'orta' ? `$x$, ${s[1]} ile ${s[2]} arasında olmalı: ${right} tam sayı.` : `Ortanca ${s[1]} kalması için $x \\le ${s[1]}$.`], data: { kind, s },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0799', stop: 'toplam', first: 'Toplam yaşa $T$, kişi sayısına $n$ de; iki durum için iki denklem yaz.' },
    { code: 'TYT-0810', stop: 'yayilim', first: 'Beş sayıyı sırala: $a \\le b \\le c \\le d \\le e$. Ortanca $c$, açıklık $e - a$.' },
    { code: 'TYT-0801', stop: 'ortanca', first: 'Boyları ve yaşları ayrı ayrı sırala; ortadaki sayının iki yanına bak.' },
  ],
};
