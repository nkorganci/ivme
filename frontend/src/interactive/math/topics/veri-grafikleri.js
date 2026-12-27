import { ek, int, pick, quiz, range, rat, shuffle, tex, until } from '../make.js';

const whole = (v) => (Number.isInteger(v) ? v : undefined);
const fix = (v) => Number(v.toFixed(6));
/** Histogram sahnesinin verisi: 20 yaş. */
export const AGES = [12, 14, 15, 17, 19, 20, 21, 22, 24, 25, 26, 28, 29, 31, 33, 34, 38, 41, 44, 47];
/** Üç grafik sahnesinin ilk üç ayı. */
export const MONTHS = [10, 20, 15];

export default {
  id: 'veri-grafikleri',
  scenes: {
    dilim: { title: 'Dilim ve kişiler', initial: { N: 24, d: 60 }, smooth: ['d'] },
    ucu: { title: 'Aynı veri, üç grafik', initial: { tip: 'sutun', d: 30 }, smooth: ['d'] },
    eksen: { title: 'Eksen nereden başlıyor?', initial: { s: 50 }, smooth: ['s'] },
    artis: { title: 'İki ürünün satışı', initial: { a: 30, b: 100 }, smooth: ['a', 'b'] },
    histo: { title: '20 kişinin yaşı', initial: { k: 5, w: 7 } },
  },
  stops: [
    {
      id: 'daire', short: 'Daire dilimi', title: 'Dilim payı gösterir, sayıyı değil',
      scene: 'dilim', setup: { N: 24, d: 60 },
      wonder: {
        say: 'İki sınıfın daire grafiğinde de “futbol” dilimi 90°. A sınıfı 40, B sınıfı 24 kişi.',
        ask: 'Futbol sevenlerin sayısı eşit mi?',
        options: ['Eşit, dilimler aynı', 'Değil: 10 ve 6'], answer: 1,
        why: '90°, bütünün dörtte biridir. 40 kişinin dörtte biri 10, 24 kişinin dörtte biri 6.',
      },
      mission: {
        say: 'Çemberdeki her nokta bir kişi. Kişi sayısını ve dilimi değiştir.',
        goals: [{ text: '**90°**’lik dilimde tam **9** kişi olsun.', done: (s) => s.d === 90 && s.N === 36 }, { text: '24 kişiden **10**’u dilimde olsun.', done: (s) => s.N === 24 && s.d === 150 }],
        hints: ['Çeyreği 9 kişi olan bütün kaç kişidir?', 'Bir kişi $360 \\div 24 = 15$ derece.'],
        sample: { N: 24, d: 150 },
      },
      story: [
        { say: '24 kişi 360°’yi paylaşıyor: kişi başına $360 \\div 24 = 15$ derece.', set: { N: 24, d: 30 } },
        { say: '10 kişi: $10 \\cdot 15 = 150$ derece.', set: { d: 150 } },
        { say: 'Aynı 150°, 36 kişilik sınıfta 15 kişi eder.', set: { N: 36 } },
        { say: 'Çünkü pay aynı: $\\dfrac{150}{360} = \\dfrac{5}{12}$. 36 kişide $36 \\cdot \\dfrac{5}{12} = 15$.', set: {} },
        { say: 'Harfle: $\\text{açı} = 360 \\cdot \\dfrac{\\text{parça}}{\\text{bütün}}$.', set: {} },
      ],
      rule: '$\\text{açı} = 360 \\cdot \\dfrac{\\text{parça}}{\\text{bütün}}$, $\\quad \\text{parça} = \\text{bütün} \\cdot \\dfrac{\\text{açı}}{360}$\n\n- %1, 3,6 derecedir.\n- İki daire grafiğini sayı olarak karşılaştırmak için iki bütünü de bilmek gerekir.',
      hook: { icon: '🍕', cue: 'Daire grafiğinde 90° kaç kişi?', line: 'Dilim payı söyler, pizzanın boyunu söylemez.', means: 'Çeyrek pizza, büyük pizzada daha çok yer tutar. Kişi sayısını bulmak için bütünü bilmelisin.' },
      check: (rng) => {
        const kind = pick(rng, ['sayi', 'aci', 'butun']); const [N, k] = until(rng, () => [4 * int(rng, 5, 30), int(rng, 3, 50)], ([n, j]) => j < n * 0.7 && (360 * j) % n === 0 && (360 * j) / n >= 24); const A = (360 * k) / N;
        const texts = {
          sayi: { stem: `${N} kişinin en sevdiği spor daire grafiğiyle gösteriliyor. Futbol diliminin merkez açısı ${A}° olduğuna göre kaç kişi futbolu seçmiştir?`, right: k, wrong: [[2 * k, 'Bütün 180° değil 360°.'], [N - k, 'Bu futbolu seçmeyenler.'], [whole((N * A) / 100), 'Açı yüzde değildir; 360’a böl.'], [k + 2, null]], solution: [`Dilimin payı $\\dfrac{${A}}{360} = ${tex(rat(A, 360))}$.`, `$${N} \\cdot ${tex(rat(A, 360))} = ${k}$ kişi.`] },
          aci: { stem: `${N} kişiden ${ek(k, 'si')} futbolu seçmiştir. Bu veri daire grafiğiyle gösterilirse futbol diliminin merkez açısı kaç derece olur?`, right: A, wrong: [[360 - A, 'Bu, futbolu seçmeyenlerin dilimi.'], [whole((100 * k) / N), 'Bu yüzdesi; derece için 360 ile çarp.'], [whole(A / 2), 'Bütün 180° değil 360°.'], [A + 12, null]], solution: [`Futbolun payı $\\dfrac{${k}}{${N}}$.`, `$360 \\cdot \\dfrac{${k}}{${N}} = ${A}$ derece.`] },
          butun: { stem: `Bir daire grafiğinde futbol diliminin merkez açısı ${A}° ve bu dilim ${k} kişiyi gösteriyor. Grafik toplam kaç kişiyi göstermektedir?`, right: N, wrong: [[N - k, 'Bu futbolu seçmeyenler.'], [whole(N / 2), 'Bütün 180° değil 360°.'], [whole((100 * k) / A), 'Açı yüzde değildir; 360 kullan.'], [N + 12, null]], solution: [`$\\dfrac{${A}}{360} = ${tex(rat(A, 360))}$: dilim bütünün bu kadarı.`, `$${k} \\div ${tex(rat(A, 360))} = ${N}$ kişi.`] },
        }[kind];
        return quiz(rng, { ...texts, valid: (v) => v > 0, first: 'Dilim bütünün kaçta kaçı?', step: kind === 'aci' ? 6 : 2, data: { kind, N: kind === 'butun' ? undefined : N, k: kind === 'sayi' ? undefined : k, A: kind === 'aci' ? undefined : A } });
      },
    },
    {
      id: 'secim', short: 'Üç grafik', title: 'Her grafik başka bir soruyu cevaplar',
      scene: 'ucu', setup: { tip: 'sutun', d: 30 },
      wonder: {
        say: 'Dört ayda 10, 20, 15 ve 45 kitap satıldı.',
        ask: '“4. ay toplamın yarısı” hangi grafikte tek bakışta görünür?',
        options: ['Sütun', 'Çizgi', 'Daire'], answer: 2,
        why: 'Toplam 90, 4. ay 45: daire grafiğinin yarısı. Sütunda yalnız en uzun olduğu görünür; yarısı olduğunu anlamak için toplaman gerekir.',
      },
      mission: {
        say: '4. ayın satışını ve grafiğin türünü değiştir.',
        goals: [{ text: '4. ay, **ilk üç ayın toplamı** kadar olsun.', done: (s) => s.d === 45 }, { text: 'Bunun **yarım** olduğunu gösteren grafiğe geç.', done: (s) => s.d === 45 && s.tip === 'daire' }],
        hints: ['$10 + 20 + 15$.', 'Bütünü hangi grafik çiziyor?'],
        sample: { tip: 'daire', d: 45 },
      },
      story: [
        { say: 'Sütun: hangisi çok, hangisi az? Boylar yan yana.', set: { tip: 'sutun', d: 45 } },
        { say: 'Çizgi: zamanla nasıl değişti? 3. ayda düştü, sonra en dik çıkış.', set: { tip: 'cizgi' } },
        { say: 'Daire: toplamın kaçta kaçı? 4. ay 180°, yani yarısı.', set: { tip: 'daire' } },
        { say: 'Çevirirken önce toplam: $10 + 20 + 15 + 45 = 90$. Kitap başına $360 \\div 90 = 4$ derece.', set: {} },
        { say: 'Dilimler: $40^\\circ$, $80^\\circ$, $60^\\circ$, $180^\\circ$. Toplamları 360.', set: {} },
      ],
      rule: '- Karşılaştırma: **sütun**\n- Zamanla değişim: **çizgi**\n- Bütünün parçaları: **daire**\n- Aralıklara ayrılmış sayılar: **histogram**\n\nBir grafikten öbürüne geçerken önce **toplamı** bul.',
      hook: { icon: '📊', cue: 'Hangi soruya hangi grafik?', line: 'Boy yarışı sütun, yolculuk çizgi, pasta payı daire.', means: 'Sütunlar yan yana boy karşılaştırır, çizgi zamanla gidişi izler, daire bütünden düşen payı gösterir.' },
      check: (rng) => {
        const kind = pick(rng, ['aci', 'sayi']); const [list, unit] = until(rng, () => { const u = pick(rng, [2, 3, 4, 5, 6, 8]); const T = 360 / u; const a = shuffle(rng, range(2, 14)).slice(0, 3).map((x) => x * (T >= 90 ? 5 : 2)); return [[...a, T - a[0] - a[1] - a[2]], u]; }, ([l, u]) => l[3] >= 5 && l[3] * u <= 200 && new Set(l).size === 4); const T = list.reduce((x, y) => x + y, 0); const i = int(rng, 0, 3); const j = (i + 1 + int(rng, 0, 2)) % 4; const A = list.map((v) => v * unit);
        if (kind === 'aci') return quiz(rng, {
          stem: `Bir kitapçı ilk dört ayda sırasıyla ${list.join(', ')} kitap satmıştır. Bu veri daire grafiğiyle gösterilirse ${i + 1}. ayın merkez açısı kaç derece olur?`, right: A[i], valid: (v) => v > 0 && v < 360, step: 6,
          wrong: [[list[i], 'Bu kitap sayısı; açıya çevir.'], [whole((100 * list[i]) / T), 'Bu yüzdesi; 100 yerine 360 ile çarp.'], [A[j], `Bu ${j + 1}. ayın açısı.`], [360 - A[i], 'Bu geri kalan üç ayın açısı.']],
          first: 'Önce toplam kaç?', solution: [`Toplam ${T} kitap; kitap başına $360 \\div ${T} = ${unit}$ derece.`, `$${list[i]} \\cdot ${unit} = ${A[i]}$ derece.`], data: { kind, list, i },
        });
        return quiz(rng, {
          stem: `Bir kitapçının dört aylık satışını gösteren daire grafiğinde ilk üç ayın merkez açıları sırasıyla ${A[0]}°, ${A[1]}° ve ${A[2]}°’dir. İlk ay ${list[0]} kitap satıldığına göre dördüncü ay kaç kitap satılmıştır?`, right: list[3], valid: (v) => v > 0,
          wrong: [[A[3], 'Bu dilimin açısı; kitaba çevir.'], [list[2], 'Bu 3. ayın satışı.'], [T, 'Bu dört ayın toplamı.'], [list[3] + 5, null]],
          first: 'Dördüncü dilimin açısı kaç?', solution: [`4. dilim $360 - ${A[0]} - ${A[1]} - ${A[2]} = ${A[3]}$ derece.`, `Kitap başına $${A[0]} \\div ${list[0]} = ${unit}$ derece; $${A[3]} \\div ${unit} = ${list[3]}$.`], data: { kind, A: A.slice(0, 3), n: list[0] },
        });
      },
    },
    {
      id: 'eksen', short: 'Kesik eksen', title: 'Eksen sıfırdan başlamazsa fark büyür',
      scene: 'eksen', setup: { s: 50 },
      wonder: {
        say: 'Bir reklamda ikinci sütun birincinin 2 katı uzunlukta. Tepelerinde 120 ve 140 yazıyor; eksen 100’den başlıyor.',
        ask: 'İkinci değer birinciden yüzde kaç fazla?',
        options: ['%100', '%20', 'Yaklaşık %17'], answer: 2,
        why: 'Fark 20, başlangıç 120: $20 \\div 120 \\approx 0{,}17$. Eksenin altı kesildiği için sütunlar 20 ve 40 boyunda çizildi.',
      },
      mission: {
        say: 'Değerler hep 120 ve 140. Eksenin başladığı sayıyı kaydır.',
        goals: [{ text: 'Kırmızı sütun mavinin **2 katı** görünsün.', done: (s) => s.s === 100 }, { text: 'Boylar **gerçek oranı** göstersin.', done: (s) => s.s === 0 }],
        hints: ['Görünen boy, değer eksi başlangıçtır.', 'Sütunun altından hiçbir şey kesilmesin.'],
        sample: { s: 0 },
      },
      story: [
        { say: 'Eksen 0’dan başlıyor. Kırmızı, maviden biraz uzun.', set: { s: 0 } },
        { say: '60’tan başlatınca ikisinin de altından 60 kesildi: görünen 60 ve 80.', set: { s: 60 } },
        { say: '100’den başlatınca görünen 20 ve 40. Kırmızı 2 kat gibi duruyor.', set: { s: 100 } },
        { say: 'Tepedeki sayılar hiç değişmedi: 120 ve 140.', set: {} },
        { say: 'Görünen oran $\\dfrac{140 - s}{120 - s}$, gerçek oran $\\dfrac{140}{120}$. Yalnız $s = 0$ iken eşitler.', set: { s: 0 } },
      ],
      rule: '1. Eksenin **başladığı** sayıya bak.\n2. Değeri sütunun boyundan değil eksendeki sayıdan oku.\n3. “Kaç katı”, “yüzde kaç” sorularında bu sayıları kullan.',
      hook: { icon: '✂️', cue: 'Sütun 2 kat uzun ama değer 2 kat değil. Neden?', line: 'Etek kesildi, boy farkı büyüdü.', means: 'Eksen 0’dan başlamazsa her sütunun altından aynı uzunluk atılır. Fark aynı kalır ama kalan boylara göre büyük görünür.' },
      check: (rng) => {
        const kind = pick(rng, ['gorunen', 'yuzde', 'baslangic']); const [s, p, q, k] = until(rng, () => { const [a, b, m] = [10 * int(rng, 2, 40), 10 * int(rng, 1, 8), int(rng, 2, 5)]; return [a, a + b, a + m * b, m]; }, ([, y, z]) => z <= 900 && Number.isInteger((100 * (z - y)) / y) && (100 * (z - y)) / y <= 80); const pct = (100 * (q - p)) / p;
        const texts = {
          gorunen: { stem: `Bir sütun grafiğinin dikey ekseni ${s} sayısından başlıyor. ${p} değerini gösteren sütunun boyu 1 birim olduğuna göre ${q} değerini gösteren sütunun boyu kaç birimdir?`, right: k, step: 1, wrong: [[rat(q, p), 'Bu gerçek oran; sütunların altı kesik.'], [k + 1, null], [k - 1, null], [k + 2, null]], solution: [`Görünen boylar $${p} - ${s} = ${p - s}$ ve $${q} - ${s} = ${q - s}$.`, `$${q - s} \\div ${p - s} = ${k}$.`] },
          yuzde: { stem: `Dikey ekseni ${s} sayısından başlayan bir grafikte ${q} değerini gösteren sütun, ${p} değerini gösteren sütunun ${k} katı uzunluktadır. Büyük değer küçük değerden yüzde kaç fazladır?`, right: pct, step: 5, wrong: [[100 * (k - 1), 'Görünen boyları karşılaştırdın.'], [whole((100 * (q - p)) / q), 'Küçük değere böl.'], [q - p, q - p <= 100 ? 'Bu fark; yüzde için küçük değere böl.' : null], [100 * k, null]], solution: [`Fark $${q} - ${p} = ${q - p}$.`, `$${q - p} \\div ${p} = ${tex(pct / 100)}$: %${pct}.`] },
          baslangic: { stem: `Bir sütun grafiğinde ${q} değerini gösteren sütun, ${p} değerini gösteren sütunun ${k} katı uzunluktadır. Dikey eksen hangi sayıdan başlamaktadır?`, right: s, step: 10, wrong: [[0, `0’dan başlasaydı ${k} kat görünmezdi.`], [q - p, 'Bu iki değerin farkı.'], [whole(q / k), 'Büyük değeri doğrudan böldün; ikisinin de altı kesik.'], [s + 10, null]], solution: [`$${q} - s = ${k}(${p} - s)$.`, `$${k - 1 === 1 ? '' : k - 1}s = ${k * p} - ${q} = ${k * p - q}$, $s = ${s}$.`] },
        }[kind];
        return quiz(rng, { ...texts, valid: (v) => v >= 0, first: 'Görünen boy = değer − eksenin başlangıcı.', data: { kind, s: kind === 'baslangic' ? undefined : s, p, q, k: kind === 'gorunen' ? undefined : k } });
      },
    },
    {
      id: 'artis', short: 'Artış ve yüzdesi', title: 'Çok artan mı, hızlı artan mı?',
      scene: 'artis', setup: { a: 30, b: 100 },
      wonder: {
        say: 'A ürününün satışı 20’den 30’a, B’ninki 80’den 100’e çıktı.',
        ask: 'Hangisi **yüzde** olarak daha çok arttı?',
        options: ['A', 'B'], answer: 0,
        why: 'A 10 arttı, 20’nin yarısı: %50. B 20 arttı, 80’in çeyreği: %25. B’nin başlangıcı dört kat büyük.',
      },
      mission: {
        say: 'Koyu parça artış. İkinci yılın satışlarını değiştir.',
        goals: [{ text: 'İkisi de **%50** artsın.', done: (s) => s.a === 30 && s.b === 120 }, { text: 'İkisi de **20 adet** artsın; yüzdelere bak.', done: (s) => s.a === 40 && s.b === 100 }],
        hints: ['80’in yarısı 40.', '$20 + 20$ ve $80 + 20$.'],
        sample: { a: 40, b: 100 },
      },
      story: [
        { say: 'A: 20’den 30’a. Artış 10, başlangıcın yarısı: %50.', set: { a: 30, b: 80 } },
        { say: 'B: 80’den 100’e. Artış 20, başlangıcın çeyreği: %25.', set: { b: 100 } },
        { say: 'Artış **miktarı** koyu parçadır. Artış **yüzdesi**, koyu parçanın başlangıca oranı.', set: {} },
        { say: 'B’nin de %50 artması için 40 eklenmeli: 120.', set: { b: 120 } },
        { say: 'Harfle: $\\dfrac{\\text{yeni} - \\text{eski}}{\\text{eski}} \\cdot 100$. Bölen hep eski değer.', set: { b: 100 } },
      ],
      rule: '- Artış miktarı: yeni − eski\n- Artış yüzdesi: $\\dfrac{\\text{yeni} - \\text{eski}}{\\text{eski}} \\cdot 100$\n- İki grubun toplam artış yüzdesi, yüzdelerin ortalaması **değildir**: toplam artışı toplam eskiye böl.',
      hook: { icon: '🌱', cue: '“Yüzde kaç arttı?” Neye böleceksin?', line: 'Fidanı kendi eski boyuyla ölç.', means: '10 cm uzamak 20 cm’lik fidan için çok, 2 metrelik ağaç için azdır. Yüzde, artışı başlangıca böler.' },
      check: (rng) => {
        const kind = pick(rng, ['yuzde', 'sira', 'toplam']);
        if (kind === 'sira') {
          const v = until(rng, () => { const l = [5 * int(rng, 3, 12)]; for (let i = 0; i < 4; i += 1) l.push(l[i] + 5 * int(rng, 1, 12)); return l; }, (l) => { const d = l.slice(1).map((x, i) => x - l[i]); const r = d.map((x, i) => x / l[i]); const top = (z) => { const m = Math.max(...z); return z.filter((x) => Math.abs(x - m) < 0.02).length === 1 ? z.indexOf(m) : -1; }; return top(d) >= 0 && top(r) >= 0 && top(d) !== top(r); }); const d = v.slice(1).map((x, i) => x - v[i]); const r = d.map((x, i) => x / v[i]); const best = r.indexOf(Math.max(...r)); const big = d.indexOf(Math.max(...d));
          return quiz(rng, {
            stem: `Bir çizgi grafiğinde 2021, 2022, 2023, 2024 ve 2025 yıllarının satışları sırasıyla ${v.join(', ')} olarak okunuyor. Satış, bir önceki yıla göre **yüzde** olarak en çok hangi yıl artmıştır?`, right: 2022 + best, count: 4,
            wrong: [[2022 + big, 'Bu yıl artış miktarı en büyük; yüzdesi değil.'], ...range(0, 3).map((i) => [2022 + i, null])],
            first: 'Her artışı kendi eski değerine böl.', solution: [`Artışlar: ${d.map((x, i) => `$\\dfrac{${x}}{${v[i]}}$`).join(', ')}.`, `En büyüğü ${best + 1}. kesir: ${2022 + best}.`], data: { kind, v },
          });
        }
        if (kind === 'toplam') {
          const [a0, a1, b0, b1] = until(rng, () => { const [x, z, m, n] = [10 * int(rng, 2, 20), 10 * int(rng, 2, 30), 10 * int(rng, 1, 10), 10 * int(rng, 1, 10)]; return [x, x + (x * m) / 100, z, z + (z * n) / 100, m, n]; }, ([x, y, z, w, m, n]) => { const t = (100 * (y + w - x - z)) / (x + z); return x !== z && m !== n && Number.isInteger(t) && t !== (m + n) / 2; }); const [m, n] = [(100 * (a1 - a0)) / a0, (100 * (b1 - b0)) / b0]; const right = (100 * (a1 + b1 - a0 - b0)) / (a0 + b0);
          return quiz(rng, {
            stem: `A ürününün satışı ${a0} adetten ${a1} adede, B ürününün satışı ${b0} adetten ${b1} adede çıkmıştır. İki ürünün **toplam** satışı yüzde kaç artmıştır?`, right, valid: (x) => x > 0,
            wrong: [[(m + n) / 2, 'Yüzdelerin ortalaması alınmaz; başlangıçlar farklı.'], [m + n, 'Yüzdeler toplanmaz.'], [a1 + b1 - a0 - b0, 'Bu artış miktarı.'], [Math.max(m, n), null]],
            first: 'Toplamların eskisini ve yenisini yaz.', solution: [`Eski toplam ${a0 + b0}, yeni toplam ${a1 + b1}.`, `$${a1 + b1 - a0 - b0} \\div ${a0 + b0} = ${tex(right / 100)}$: %${right}.`], data: { kind, a0, a1, b0, b1 },
          });
        }
        const [x, y] = until(rng, () => [5 * int(rng, 4, 50), 5 * int(rng, 4, 70)], ([p, q]) => p !== q && Number.isInteger((100 * (q - p)) / p) && Math.abs((q - p) / p) >= 0.1 && (q - p) / p <= 1); const right = (100 * Math.abs(y - x)) / x; const up = y > x;
        return quiz(rng, {
          stem: `Bir ürünün aylık satışı ${x} adetten ${y} adede ${up ? 'çıkmıştır' : 'düşmüştür'}. Satış yüzde kaç ${up ? 'artmıştır' : 'azalmıştır'}?`, right, valid: (v) => v > 0, step: 5,
          wrong: [[whole(fix((100 * Math.abs(y - x)) / y)), 'Eski değere böl, yeniye değil.'], [Math.abs(y - x), 'Bu miktar; yüzde değil.'], [whole((100 * y) / x), 'Bu, yeni satışın eskiye oranı.'], [right + 10, null]],
          first: 'Farkı bul, eski değere böl.', solution: [`Fark ${Math.abs(y - x)}.`, `$${Math.abs(y - x)} \\div ${x} = ${tex(right / 100)}$: %${right}.`], lab: x === 80 && [80, 100, 120, 140, 160].includes(y) ? { scene: 'artis', state: { a: 30, b: y } } : undefined, data: { kind, x, y },
        });
      },
    },
    {
      id: 'histogram', short: 'Histogram', title: 'Grup genişliği: son veri de sığsın',
      scene: 'histo', setup: { k: 5, w: 7 },
      wonder: {
        say: 'Yaşlar 12 ile 47 arasında; 5 gruplu histogram çizilecek. Açıklık $47 - 12 = 35$ ve $35 \\div 5 = 7$.',
        ask: 'Grup genişliği 7 olabilir mi?',
        options: ['Olur, tam bölündü', 'Olmaz, 8 gerekir'], answer: 1,
        why: '12’den 47’ye 36 tam sayı var. Genişliği 7 olan 5 grup 35 sayı kapsar: 47 açıkta kalır.',
      },
      mission: {
        say: 'Grup sayısını ve genişliği değiştir. Açıkta kalan yaş kırmızı görünür.',
        goals: [{ text: '**5 grup**: kimse açıkta kalmasın, genişlik en küçük olsun.', done: (s) => s.k === 5 && s.w === 8 }, { text: '**3 grup** ile aynısını yap.', done: (s) => s.k === 3 && s.w === 12 }],
        hints: ['Son grup 47’yi içine almalı.', '$35 \\div 3 \\approx 11{,}7$; bundan büyük ilk tam sayı.'],
        sample: { k: 3, w: 12 },
      },
      story: [
        { say: '12’den başla, 7’şer say: son grup 40–46. 47 açıkta.', set: { k: 5, w: 7 } },
        { say: 'Genişlik 8: gruplar 12–19, 20–27, 28–35, 36–43, 44–51. Herkes içeride.', set: { w: 8 } },
        { say: 'Sütunun boyu, o aralığa düşen kişi sayısı: 5, 6, 5, 2, 2.', set: {} },
        { say: 'Grup azalınca sütun genişler, ayrıntı kaybolur.', set: { k: 3, w: 12 } },
        { say: 'Kural: $\\dfrac{\\text{açıklık}}{\\text{grup sayısı}}$ bölümünden **büyük** ilk tam sayı.', set: { k: 5, w: 8 } },
      ],
      rule: '1. Açıklık = en büyük − en küçük\n2. Grup genişliği: $\\dfrac{\\text{açıklık}}{\\text{grup sayısı}}$ bölümünden **büyük** en küçük tam sayı (bölüm tam çıksa da 1 fazlası)\n3. Gruplar en küçük veriden başlar; sütun boyu o gruptaki veri sayısıdır.',
      hook: { icon: '🪣', cue: 'Grup genişliğinde bölüm tam çıkarsa?', line: 'Son damla taşmasın: kovayı bir büyüt.', means: 'İki uç da sayıldığı için arada açıklıktan 1 fazla tam sayı vardır. Genişlik bölüme eşit kalırsa en büyük veri dışarıda kalır.' },
      check: (rng) => {
        const kind = pick(rng, ['genislik', 'genislik', 'aralik', 'frekans']); const [m, k, w] = [int(rng, 5, 60), int(rng, 4, 8), int(rng, 4, 14)]; const M = m + k * (w - 1) + int(rng, 0, k - 1); const j = until(rng, () => int(rng, 2, k), (t) => kind !== 'frekans' || m + t * w - 1 < M); const [lo, hi] = [m + (j - 1) * w, m + j * w - 1];
        if (kind === 'genislik') { const exact = (M - m) % k === 0; return quiz(rng, {
          stem: `En küçüğü ${m}, en büyüğü ${M} olan tam sayı verileri ${k} gruba ayrılarak histogram çizilecektir. Grup genişliği en az kaç olmalıdır?`, right: w, valid: (v) => v > 0,
          wrong: [[w - 1, exact ? 'Bölüm tam çıksa da bir büyütülür; yoksa en büyük veri açıkta kalır.' : 'Bu genişlikle en büyük veri açıkta kalır.'], [Math.floor(M / k) + 1, 'En küçük veriyi çıkarmadın.'], [M - m, 'Bu açıklık.'], [w + 1, 'Bu da kapsar ama en küçüğü değil.']],
          first: 'Açıklığı grup sayısına böl.', solution: [`Açıklık $${M} - ${m} = ${M - m}$; $${M - m} \\div ${k} ${Math.abs((M - m) / k - Number(((M - m) / k).toFixed(1))) < 1e-9 ? '=' : '\\approx'} ${tex((M - m) / k, 1)}$.`, `Bölümden büyük en küçük tam sayı ${w}.`], data: { kind, m, M, k },
        }); }
        if (kind === 'aralik') return quiz(rng, {
          stem: `En küçük verisi ${m} ve grup genişliği ${w} olan bir histogramda gruplar en küçük veriden başlıyor. Veriler tam sayı olduğuna göre ${j}. grup hangi aralıktır?`, right: `${lo}–${hi}`,
          wrong: [[`${lo}–${hi + 1}`, `Bu aralıkta ${w + 1} sayı var.`], [`${lo + w}–${hi + w}`, 'Bir grup fazla ilerledin.'], [`${lo - 1}–${hi - 1}`, null], [`${lo - w}–${hi - w}`, 'Bir grup geride kaldın.']],
          first: 'Her grubun başı bir öncekinden genişlik kadar ileride.', solution: [`${j}. grubun başı $${m} + ${j - 1} \\cdot ${w} = ${lo}$.`, `${w} sayı kapsar: ${lo}–${hi}.`], data: { kind, m, w, j },
        });
        const list = until(rng, () => shuffle(rng, [m, M, ...range(1, 8).map(() => int(rng, m + 1, M - 1))]), (l) => { const n = l.filter((x) => x >= lo && x <= hi).length; return n >= 2 && n <= 5 && (l.includes(lo) || l.includes(hi)); }); const n = list.filter((x) => x >= lo && x <= hi).length;
        return quiz(rng, {
          stem: `Veriler: ${list.join(', ')}. Gruplar en küçük veriden başlıyor ve genişlikleri ${w}. Histogramda ${j}. sütunun boyu kaçtır?`, right: n, valid: (v) => v >= 0,
          wrong: [[list.filter((x) => x >= lo - w && x <= hi - w).length, 'Bir önceki gruba baktın.'], [list.filter((x) => x > lo && x <= hi).length, 'Grubun ilk sayısı da içeride.'], [n + 1, null], [n + 2, null]],
          first: 'Sorulan grubun başını ve sonunu yaz.', solution: [`${j}. grup ${lo}–${hi}.`, `Bu aralıktaki veriler: ${[...list].sort((x, y) => x - y).filter((x) => x >= lo && x <= hi).join(', ')}: ${n} tane.`], data: { kind, list, w, j },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'iki-grafik', title: 'İki grafikten birimin değeri', exam: 'TYT',
      see: '“1. grafik top sayılarını, 2. grafik toplam ağırlıkları gösteriyor; birer topun ağırlıklarını karşılaştır.”',
      move: 'Her türde ikinci grafiğin payını birinci grafiğin payına böl.',
      trap: 'Dilimi büyük olan türün teki daha ağır olmak zorunda değil.',
      make: (rng) => {
        const make3 = () => { const [a, b] = [30 * int(rng, 1, 7), 30 * int(rng, 1, 7)]; return [a, b, 360 - a - b]; }; const [n, w] = until(rng, () => [make3(), make3()], ([x, y]) => x[2] >= 30 && y[2] >= 30 && x[0] !== x[1] && y[0] * x[1] !== x[0] * y[1] && y[0] !== y[1] && x[0] * y[0] !== x[1] * y[1]); const right = rat(w[0] * n[1], n[0] * w[1]);
        return quiz(rng, {
          stem: `A, B ve C toplarının **sayılarını** gösteren daire grafiğinde merkez açıları sırasıyla ${n[0]}°, ${n[1]}°, ${n[2]}°; türlerin **toplam ağırlıklarını** gösteren grafikte ${w[0]}°, ${w[1]}°, ${w[2]}°’dir. Aynı türden toplar eşit ağırlıktadır. Bir A topu, bir B topunun kaç katı ağırlıktadır?`, right, valid: (v) => v > 0,
          wrong: [[rat(w[0], w[1]), 'Yalnız toplam ağırlıkları karşılaştırdın.'], [rat(n[0], n[1]), 'Bu top sayılarının oranı.'], [rat(n[0] * w[1], w[0] * n[1]), 'Oranı ters çevirdin.'], [rat(w[0] * n[0], w[1] * n[1]), 'Sayıya böl, çarpma.'], [rat(right.n + right.d, right.d), null], [rat(right.n, right.d + right.n), null]],
          solution: [`Bir A topu $\\dfrac{${w[0]}}{${n[0]}} = ${tex(rat(w[0], n[0]))}$, bir B topu $\\dfrac{${w[1]}}{${n[1]}} = ${tex(rat(w[1], n[1]))}$ birim.`, `Oran $${tex(right)}$.`], data: { n, w },
        });
      },
    },
    {
      id: 'dilim-yuzdesi', title: 'Dilimin içinden yüzde', exam: 'TYT',
      see: '“B ürünlerinin %14’ü iade edilmiş, bu da 168 adet; B dilimi 160°.”',
      move: 'Önce dilimin kaç adet olduğunu bul, sonra açıyla bütüne geç.',
      trap: 'Yüzde o dilimin yüzdesidir; bütünün değil.',
      make: (rng) => {
        const [A, p, N] = until(rng, () => [pick(rng, [30, 36, 40, 45, 60, 72, 80, 90, 108, 120, 135, 144, 150, 160]), int(rng, 5, 40), 20 * int(rng, 6, 150)], ([a, y, n]) => Number.isInteger((n * a) / 360) && Number.isInteger((n * a * y) / 36000) && n * a * y >= 36000 * 6 && y !== 100 && (n * a) / 360 >= 20); const slice = (N * A) / 360; const r = (slice * p) / 100;
        return quiz(rng, {
          stem: `Bir mağazanın satışlarını gösteren daire grafiğinde B ürününün merkez açısı ${A}°’dir. Satılan B ürünlerinin %${ek(p, 'si')} iade edilmiştir ve bu ${r} adettir. Mağazada toplam kaç ürün satılmıştır?`, right: N, valid: (v) => v > 0, step: 20,
          wrong: [[slice, 'Bu yalnız B ürününün satışı.'], [whole((r * 360) / A), 'İade yüzdesini kullanmadın.'], [whole((slice * 100) / p), null], [N - slice, 'Bu B dışındakiler.'], [N + 60, null]],
          solution: [`B satışı: $${r} \\div ${tex(p / 100)} = ${slice}$.`, `$${slice} \\cdot \\dfrac{360}{${A}} = ${N}$.`], data: { A, p, r },
        });
      },
    },
    {
      id: 'oranli-dilim', title: 'Açılar orantılı verilirse', exam: 'TYT',
      see: '“Merkez açıları 2, 3 ve 4 ile orantılı; en büyük dilimde en küçükten 40 kişi fazla.”',
      move: 'Parçalara $2k$, $3k$, $4k$ de; farkı $k$ ile yaz.',
      trap: 'Verilen fark bir pay değil, payların **farkı** kadar paydır.',
      make: (rng) => {
        const [a, b, c, k] = until(rng, () => [int(rng, 1, 5), int(rng, 2, 7), int(rng, 3, 10), int(rng, 3, 24)], ([x, y, z]) => x < y && y < z && z - x > 1 && 360 % (x + y + z) === 0); const S = a + b + c; const ask = pick(rng, ['toplam', 'orta', 'aci']); const right = ask === 'toplam' ? S * k : ask === 'orta' ? b * k : (360 / S) * c; const diff = (c - a) * k;
        return quiz(rng, {
          stem: `Bir okuldaki A, B ve C kulüplerinin üye sayılarını gösteren daire grafiğinde merkez açıları sırasıyla ${a}, ${b} ve ${c} ile orantılıdır. C kulübünün A kulübünden ${diff} fazla üyesi vardır. ${ask === 'toplam' ? 'Üç kulübün toplam kaç üyesi vardır?' : ask === 'orta' ? 'B kulübünün kaç üyesi vardır?' : 'C kulübünün merkez açısı kaç derecedir?'}`, right, valid: (v) => v > 0, step: ask === 'aci' ? 12 : 2,
          wrong: [ask === 'aci' ? [(360 / S) * b, 'Bu B kulübünün açısı.'] : [S * diff, 'Fark bir pay değil.'], ask === 'aci' ? [c * k, 'Bu üye sayısı.'] : [ask === 'toplam' ? c * k : S * k, ask === 'toplam' ? 'Bu yalnız C.' : 'Bu üç kulübün toplamı.'], [ask === 'aci' ? (360 / S) * (c - a) : (ask === 'toplam' ? b : c) * k, null], [right + (ask === 'aci' ? 24 : k), null]],
          solution: [`Pay toplamı ${S}; $${c}k - ${a === 1 ? '' : a}k = ${c - a}k = ${diff}$, $k = ${k}$.`, ask === 'toplam' ? `$${S} \\cdot ${k} = ${right}$ üye.` : ask === 'orta' ? `$${b} \\cdot ${k} = ${right}$ üye.` : `$360 \\div ${S} = ${360 / S}$; $${c} \\cdot ${360 / S} = ${right}$ derece.`], data: { a, b, c, diff, ask },
        });
      },
    },
    {
      id: 'silinen', title: 'Silinen sütun', exam: 'TYT',
      see: '“Sütun grafiğinde son sütun silinmiş; aynı verinin daire grafiğinde o dilim 120°.”',
      move: 'Bilinenlerin toplamı, kalan açıya karşılık gelir. Oradan silineni bul.',
      trap: 'Bilinen sütunların toplamı bütün değildir; silinen parça eksik.',
      make: (rng) => {
        const [l, A] = until(rng, () => [range(1, 3).map(() => 5 * int(rng, 2, 16)), pick(rng, [40, 60, 72, 90, 120, 144, 160, 180])], ([x, a]) => { const s = x[0] + x[1] + x[2]; return new Set(x).size === 3 && Number.isInteger((s * a) / (360 - a)) && Number.isInteger((s * a) / 360); }); const S = l[0] + l[1] + l[2]; const right = (S * A) / (360 - A);
        return quiz(rng, {
          stem: `Dört sınıfın topladığı kitap sayısını gösteren sütun grafiğinde ilk üç sınıf ${l.join(', ')} kitap toplamıştır; dördüncü sütun silinmiştir. Aynı verinin daire grafiğinde dördüncü sınıfın merkez açısı ${A}°’dir. Dördüncü sınıf kaç kitap toplamıştır?`, right, valid: (v) => v > 0, step: 5,
          wrong: [[(S * A) / 360, 'İlk üç sınıfın toplamı bütün değil.'], [S + right, 'Bu dört sınıfın toplamı.'], [A, 'Bu açı.'], [right + 10, null]],
          solution: [`İlk üç sınıf $360 - ${A} = ${360 - A}$ derece ve $${l.join(' + ')} = ${S}$ kitap.`, `$${S} \\cdot \\dfrac{${A}}{${360 - A}} = ${right}$ kitap.`], data: { l, A },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0796', stop: 'daire', first: 'Her marka için ikinci grafiğin açısını birinci grafiğin açısına böl.' },
    { code: 'TYT-0809', stop: 'daire', first: 'Sarı dilimlerin açısından toplam paketi ve toplam topu yaz.' },
    { code: 'TYT-0798', stop: 'secim', first: 'İade yüzdesinden B’nin satışını bul; açıyla bütüne geç.' },
  ],
};
