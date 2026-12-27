import { ek, int, lcm, pick, quiz, rat, tex, until } from '../make.js';

// Kesirden sonra ek paydanın okunuşuna uyar: 2/5’i, 1/2’si; belirtme hâli 2/5’ini, 1/2’sini.
const tail = (d) => ek(d, 'si').split('’')[1];
const F = (p, q) => `$\\dfrac{${p}}{${q}}$’${tail(q)}`;
const Fi = (p, q) => `${F(p, q)}n${tail(q).at(-1)}`;
const left = (t) => { const [p, q] = t.split('/').map(Number); return (q - p) / q; };
const near = (a, b) => Math.abs(a - b) < 1e-9;
/** Tam sayı değilse şık olmaz. */
const whole = (v) => (Number.isInteger(v) ? v : undefined);
const SPLITS = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 6]];

export default {
  id: 'sayi-kesir-problemleri',
  scenes: {
    serit: { title: 'Cümleyi şeride çevir', initial: { kind: 'a', x: 5 } },
    kalan: { title: 'İki günde okunan kitap', initial: { a: '2/5', b: '1/2', step: 2 } },
    ucuz: { title: 'Hepsini ucuz say', initial: { set: 0, x: 2 } },
    geri: { title: 'Parayı geri sar', initial: { mode: 'ileri', x: 40, end: 35, ops: [] } },
  },
  stops: [
    {
      id: 'cumle', short: 'Cümleden denkleme', title: 'Cümleyi duyduğun sırayla çiz',
      scene: 'serit', setup: { kind: 'a', x: 5 },
      wonder: {
        say: '“Bir sayının 3 katının 7 fazlası” ve “bir sayının 7 fazlasının 3 katı”.',
        ask: 'İkisi aynı sayıyı mı verir?',
        options: ['Aynı, sözcükler aynı', 'İkincisi hep 14 büyük', 'Sayıya göre değişir'], answer: 1,
        why: 'İkincide 7 de üç kez alınır: $3(x + 7) = 3x + 21$. Birincide 7 bir kez eklenir: $3x + 7$. Fark 14.',
      },
      mission: {
        say: 'Mavi kutu bilinmeyen sayı. Cümleyi seç, kutunun boyunu değiştir.',
        goals: [{ text: '3 katının 7 fazlası **40** olsun.', done: (s) => s.kind === 'a' && s.x === 11 }, { text: '7 fazlasının 3 katı **48** olsun.', done: (s) => s.kind === 'b' && s.x === 9 }],
        hints: ['40’tan 7’yi çıkar, 3 kutuya böl.', 'Üç eş paket var: bir paket 16.'],
        sample: { kind: 'b', x: 9 },
      },
      story: [
        { say: 'Bilinmeyen sayı bir kutu: $x$. Katı deyince kutuyu çoğalt: $3x$.', set: { kind: 'uc', x: 8 } },
        { say: '“3 katının 7 fazlası”: sona bir 7 ekle. $3x + 7$.', set: { kind: 'a' } },
        { say: '“7 fazlasının 3 katı”: önce 7 ekle, sonra bütün paketi 3 kez al. $3(x + 7)$.', set: { kind: 'b' } },
        { say: '$3x + 7 = 40$ ise 7’yi çıkar, 3 kutuya böl: $x = 11$.', set: { kind: 'a', x: 11 } },
        { say: 'İki kişide küçüğe $x$ de. Ali, Ece’nin 3 katından 4 eksik: $3x - 4$. Toplam 44 ise $4x - 4 = 44$, $x = 12$.', set: { kind: 'c', x: 12 } },
      ],
      rule: '- “katı” çarpar, “fazlası” ekler, “eksiği” çıkarır.\n- Sonraki sözcük, o ana kadarki **bütün** sonuca uygulanır: $3x + 7$ ile $3(x + 7)$ farklıdır.\n- İki kişi varsa küçüğe $x$ de, diğerini onunla yaz.\n- Ardışık sayılarda ortadakine $x$ de: toplam $3x$.',
      hook: { icon: '🗣️', cue: '“3 katının 7 fazlası” nasıl yazılır?', line: 'Duyduğun sırayla yap.', means: 'Önce “katı” dendi, önce çarparsın; sonra “fazlası” dendi, sonra eklersin. Sıra değişirse parantez gerekir.' },
      check: (rng) => {
        const kind = pick(rng, ['fazla', 'paket', 'kisi', 'ardisik']);
        if (kind === 'ardisik') {
          const [m, d] = [int(rng, 11, 40), pick(rng, [1, 2])]; const mid = d === 2 && m % 2 ? m + 1 : m; const T = 3 * mid; const big = rng() < 0.5; const right = big ? mid + d : mid - d;
          return quiz(rng, {
            stem: `Ardışık üç ${d === 2 ? 'çift ' : ''}sayının toplamı ${T}. En ${big ? 'büyüğü' : 'küçüğü'} kaçtır?`, right, valid: (v) => v > 0,
            wrong: [[mid, 'Bu ortadaki sayı.'], [big ? mid - d : mid + d, `Bu en ${big ? 'küçüğü' : 'büyüğü'}.`], [d === 2 ? (big ? mid + 1 : mid - 1) : right + 1, d === 2 ? 'Çift sayılar 2’şer artar.' : null], [right + (big ? d : -d), null]],
            first: 'Ortadakine $x$ de.', solution: [`Sayılar $x - ${d}$, $x$, $x + ${d}$; toplam $3x = ${T}$.`, `$x = ${mid}$, istenen ${right}.`], data: { kind, T, d, big },
          });
        }
        if (kind === 'kisi') {
          const [p, q, x] = until(rng, () => [int(rng, 2, 5), int(rng, 2, 12), int(rng, 6, 25)], ([a, b, c]) => a * c - b > c + 2); const y = p * x - q; const T = x + y; const big = rng() < 0.5; const right = big ? y : x;
          return quiz(rng, {
            stem: `Ali’nin parası, Ece’nin parasının ${p} katından ${q} lira eksiktir. İkisinin toplam ${T} lirası olduğuna göre ${big ? 'Ali’nin' : 'Ece’nin'} kaç lirası vardır?`, right, valid: (v) => v > 0,
            wrong: [[big ? x : y, `Bu ${big ? 'Ece’nin' : 'Ali’nin'} parası.`], [big ? p * x : Math.round((T - q) / (p + 1)), big ? `${q} lira eksiği unuttun.` : `Eksik ${q} lirayı toplama geri ekle, sonra böl.`], [Math.round(T / (p + 1)), 'Eksik lirayı hesaba katmadın.'], [right + q, null]],
            first: 'Az olana $x$ de.', solution: [`Ece $x$, Ali $${p}x - ${q}$.`, `$${p + 1}x - ${q} = ${T}$, $x = ${x}$.`, big ? `Ali $${p} \\cdot ${x} - ${q} = ${y}$.` : `Ece ${x}.`], data: { kind, p, q, T, big },
          });
        }
        const [p, q, x] = [int(rng, 2, 6), int(rng, 3, 15), int(rng, 4, 20)]; const T = kind === 'fazla' ? p * x + q : p * (x + q); const other = kind === 'fazla' ? T / p - q : (T - q) / p;
        return quiz(rng, {
          stem: kind === 'fazla' ? `Bir sayının ${p} katının ${q} fazlası ${T} olduğuna göre bu sayı kaçtır?` : `Bir sayının ${q} fazlasının ${p} katı ${T} olduğuna göre bu sayı kaçtır?`, right: x, valid: (v) => v > 0,
          wrong: [[Number.isInteger(other) ? other : x + 1, kind === 'fazla' ? `“${q} fazlasının ${p} katı” diye okudun.` : `“${p} katının ${q} fazlası” diye okudun.`], [kind === 'fazla' ? T - q : T / p, kind === 'fazla' ? `Son adım: ${ek(p, 'e')} böl.` : `Bu ${q} fazlası; ${ek(q, 'i')} çıkar.`], [x + q, null], [x - 1, null]],
          first: kind === 'fazla' ? 'Önce çarp, sonra ekle: $px + q$.' : 'Önce ekle, sonra bütünü çarp: $p(x + q)$.',
          solution: kind === 'fazla' ? [`$${p}x + ${q} = ${T}$.`, `$${p}x = ${T - q}$, $x = ${x}$.`] : [`$${p}(x + ${q}) = ${T}$.`, `$x + ${q} = ${T / p}$, $x = ${x}$.`],
          lab: p === 3 && q === 7 && x <= 14 ? { scene: 'serit', state: { kind: kind === 'fazla' ? 'a' : 'b', x: 5 } } : undefined, data: { kind, p, q, T },
        });
      },
    },
    {
      id: 'kalan', short: 'Kalanın kesri', title: '“Kalanın” dendiğinde bütün değişir',
      scene: 'kalan', setup: { a: '2/5', b: '1/2', step: 2 },
      wonder: {
        say: 'Kitabın $\\dfrac{2}{5}$’ini okudun. Ertesi gün **kalanın** $\\dfrac{1}{2}$’sini okudun.',
        ask: 'Kitabın ne kadarı kaldı?',
        options: ['$\\dfrac{1}{10}$', '$\\dfrac{3}{10}$', '$\\dfrac{1}{2}$'], answer: 1,
        why: 'İkinci gün kitabın değil kalan $\\dfrac{3}{5}$’in yarısı okundu. Öbür yarısı kaldı: $\\dfrac{3}{5} \\cdot \\dfrac{1}{2} = \\dfrac{3}{10}$.',
      },
      mission: {
        say: 'Üstte kitabın tamamı, altında yalnız kalan kısım yeniden bölünüyor. Yeşil: okunmayan.',
        goals: [{ text: 'Kitabın tam **yarısı** kalsın.', done: (s) => s.step === 2 && near(left(s.a) * left(s.b), 1 / 2) }, { text: 'Kitabın **beşte biri** kalsın.', done: (s) => s.step === 2 && near(left(s.a) * left(s.b), 1 / 5) }],
        hints: ['İlk gün az oku: $\\dfrac{3}{4}$ kalsın. Onun $\\dfrac{2}{3}$’ü yarım eder.', '$\\dfrac{3}{5}$’in üçte biri $\\dfrac{1}{5}$’tir.'],
        sample: { a: '2/5', b: '2/3' },
      },
      story: [
        { say: 'Kitap 5 eş parça. İlk gün 2 parça okundu; $\\dfrac{3}{5}$ kaldı.', set: { a: '2/5', b: '1/2', step: 1 } },
        { say: '“Kalanın yarısı”: yeni bütün bu 3 parça. Onu ikiye böl.', set: { step: 2 } },
        { say: 'Kalan: $\\dfrac{3}{5} \\cdot \\dfrac{1}{2} = \\dfrac{3}{10}$.', set: {} },
        { say: 'Kısa yol: okunanları değil **kalan oranları** çarp. $\\left(1 - \\dfrac{1}{4}\\right)\\left(1 - \\dfrac{1}{3}\\right) = \\dfrac{3}{4} \\cdot \\dfrac{2}{3} = \\dfrac{1}{2}$.', set: { a: '1/4', b: '1/3' } },
        { say: '$\\dfrac{3}{10}$’u 60 sayfaysa $\\dfrac{1}{10}$’u 20 sayfa, kitap 200 sayfa.', set: { a: '2/5', b: '1/2' } },
      ],
      rule: 'Her “kalanın” sözcüğünde yeni bütün, o anki kalandır.\n\nKalan $= N \\cdot \\left(1 - \\dfrac{p}{q}\\right) \\cdot \\left(1 - \\dfrac{r}{s}\\right)$\n\n“Bütünün” ya da “kitabın” diyorsa çarpma: iki kesir aynı bütündendir, doğrudan topla ya da çıkar.',
      hook: { icon: '🍰', cue: '“Kalanın yarısı” neyin yarısıdır?', line: 'Yeni pasta, kalan dilim.', means: 'İkinci kişi bütün pastayı değil önündeki dilimi böler. Bu yüzden kalan oranlar çarpılır.' },
      check: (rng) => {
        const kind = pick(rng, ['oran', 'butun', 'ikinci']); const [[p, a], [q, b], k] = until(rng, () => [pick(rng, SPLITS), pick(rng, SPLITS), int(rng, 2, 9)], ([[, x], [, y], z]) => x * y * z <= 240 && x * y * z >= 30); const N = a * b * k; const rest = N - (N * p) / a; const second = (rest * q) / b; const L = rest - second; const r = rat((a - p) * (b - q), a * b);
        const direct = 1 - p / a - q / b; const story = `Bir kitabın önce ${F(p, a)}, sonra **kalanın** ${F(q, b)} okunuyor.`;
        if (kind === 'oran') return quiz(rng, {
          stem: `${story} Kitabın kaçta kaçı okunmamıştır?`, right: r, valid: (v) => v > 0 && v < 1,
          wrong: [[direct > 1e-9 ? rat(a * b - p * b - q * a, a * b) : rat(p * b, a * b), direct > 1e-9 ? 'İkinci kesir kitabın değil kalanın kesri.' : 'Bu ilk gün okunan kısım.'], [rat(a * b - (a - p) * (b - q), a * b), 'Bu okunan kısım.'], [rat(p * q, a * b), 'Okunan oranları çarptın; kalan oranları çarp.'], [rat((a - p) * q, a * b), 'Bu ikinci gün okunan kısım.'], [rat(1, a * b), null], [rat((a - p) * (b - q) + 1, a * b), null], [rat((a - p) * (b - q) + 2, a * b), null]],
          first: 'İlk günden kalanı yeni bütün say.', solution: [`İlk günden kalan $${tex(rat(a - p, a))}$.`, `Onun $${tex(rat(b - q, b))}$ kadarı kaldı: $${tex(rat(a - p, a))} \\cdot ${tex(rat(b - q, b))} = ${tex(r)}$.`], data: { kind, p, a, q, b, N },
        });
        const whole = kind === 'butun'; const right = whole ? N : second; const naive = whole ? L / direct : (N * q) / b;
        return quiz(rng, {
          stem: whole ? `${story} Geriye ${L} sayfa kaldığına göre kitap kaç sayfadır?` : `${N} sayfalık bir kitabın önce ${F(p, a)}, sonra **kalanın** ${F(q, b)} okunuyor. İkinci okumada kaç sayfa okunmuştur?`, right, valid: (v) => v > 0, step: whole ? a * b : 1,
          wrong: whole ? [[Number.isInteger(naive) && naive > 0 ? naive : L * b, 'İkinci kesri de kitabın kesri saydın.'], [rest, 'Bu ikinci okumadan önce kalan; ilk okumayı da geri al.'], [N + L, null], [N - L, 'Bu okunan sayfa sayısı.']] : [[naive, 'Kitabın değil kalanın kesri.'], [L, 'Bu en sonda kalan.'], [(N * p) / a, 'Bu ilk okuma.'], [rest, 'Bu ikinci okumadan önce kalan.']],
          first: 'İlk okumadan kalanı yeni bütün say.',
          solution: whole ? [`Kalan oran $${tex(rat(a - p, a))} \\cdot ${tex(rat(b - q, b))} = ${tex(r)}$.`, `$${tex(r)} N = ${L}$, $N = ${N}$.`] : [`İlk okumadan kalan ${rest}.`, `Onun $${tex(rat(q, b))}$ kadarı: ${second}.`], data: { kind, p, a, q, b, N, L },
        });
      },
    },
    {
      id: 'ucuz-say', short: 'Adet ve tutar', title: 'Hepsini ucuz say, fazlayı farka böl',
      scene: 'ucuz', setup: { set: 0, x: 2 },
      wonder: {
        say: '10 bilet aldın. Öğrenci bileti 20, tam bilet 35 lira. Toplam 275 lira ödedin.',
        ask: 'Tam bilet kaç tane?',
        options: ['4', '5', '6'], answer: 1,
        why: 'Hepsi öğrenci bileti olsa 200 lira tutardı. 75 lira fazla ödendi ve her tam bilet 15 lira ekler: $75 \\div 15 = 5$.',
      },
      mission: {
        say: 'Sütunun boyu fiyat. Mavi kısım herkeste var, kırmızı kısım yalnız pahalı olanda. Sütuna dokun ya da kaydır.',
        goals: [{ text: 'Bilet: toplam **275** lira olsun.', done: (s) => s.set === 0 && s.x === 5 }, { text: 'Masa: 12 masaya tam **38** kişi otursun.', done: (s) => s.set === 1 && s.x === 7 }],
        hints: ['Mavi taban 200 lira. Kırmızıların toplamı 75 olmalı.', 'Mavi taban 24 kişi; 14 kişi daha gerek, her büyük masa 2 ekler.'],
        sample: { set: 1, x: 7 },
      },
      story: [
        { say: 'Hepsini öğrenci say: $10 \\cdot 20 = 200$ lira.', set: { set: 0, x: 0 } },
        { say: 'Birini tam bilete çevir: adet aynı, tutar 15 lira arttı.', set: { x: 1 } },
        { say: 'Aranan fazlalık $275 - 200 = 75$. $75 \\div 15 = 5$ tam bilet.', set: { x: 5 } },
        { say: 'Denklemi de aynı şeyi söyler: $20 \\cdot 10 + 15x = 275$.', set: {} },
        { say: 'Masada da öyle: $2 \\cdot 12 = 24$ taban, $38 - 24 = 14$, $14 \\div 2 = 7$ büyük masa.', set: { set: 1, x: 7 } },
      ],
      rule: '1. Hepsini ucuz (küçük) tür say.\n2. Gerçek toplamla farkı bul.\n3. Farkı, iki türün birim farkına böl: **pahalı** türün adedi çıkar.\n\nDenklemle: $ax + b(n - x) = T$.',
      hook: { icon: '🎟️', cue: 'İki tür nesne, toplam adet ve tutar verilmiş. İlk adım?', line: 'Hepsini ucuz say, fazlayı farka böl.', means: 'Bir ucuzu pahalıya çevirmek adedi değiştirmez, tutarı hep aynı farkla artırır. Kaç kez arttıysa o kadar pahalı vardır.' },
      check: (rng) => {
        const ctx = pick(rng, [{ s: (n, T, lo, hi) => `Öğrenci bileti ${lo}, tam bilet ${hi} liradır. ${n} bilet için ${T} lira ödenmiştir.`, hi: 'Tam bilet', lo: 'Öğrenci bileti', v: [[20, 30], [25, 40], [30, 45], [40, 60], [15, 25]] }, { s: (n, T, lo, hi) => `Bir otoparkta motosiklet ve otomobillerden oluşan ${n} araç, toplam ${T} tekerlek vardır.`, hi: 'Otomobil', lo: 'Motosiklet', v: [[2, 4]] }, { s: (n, T, lo, hi) => `Bir salondaki ${n} masanın bir kısmı ${lo}, diğerleri ${hi} kişiliktir. Salonda ${T} kişilik yer vardır.`, hi: 'Büyük masa', lo: 'Küçük masa', v: [[2, 5], [3, 5], [4, 6], [3, 4]] }, { s: (n, T, lo, hi) => `Bir kumbarada ${lo} ve ${hi} liralık ${n} banknot, toplam ${T} lira vardır.`, hi: 'Büyük banknot', lo: 'Küçük banknot', v: [[5, 10], [10, 50], [20, 50]] }]);
        const [lo, hi] = pick(rng, ctx.v); const [n, x] = until(rng, () => [int(rng, 10, 40), int(rng, 3, 30)], ([u, v]) => v < u - 2 && v !== u - v); const T = lo * n + (hi - lo) * x; const big = rng() < 0.6; const right = big ? x : n - x; const over = T - lo * n;
        return quiz(rng, {
          stem: `${ctx.s(n, T, lo, hi)} ${big ? ctx.hi : ctx.lo} sayısı kaçtır?`, right, valid: (v) => v > 0 && v < n,
          wrong: [[big ? n - x : x, `Bu ${big ? 'ucuz ya da küçük' : 'pahalı ya da büyük'} türün adedi.`], [Math.round(over / hi), 'Fazlayı pahalının kendisine değil aradaki farka böl.'], [Math.round(T / hi), 'Hepsi pahalı değil.'], [right + 1, null], [right - 1, null]],
          first: 'Hepsini ucuz (küçük) say.', solution: [`Hepsi ${lo} olsa $${n} \\cdot ${lo} = ${n * lo}$.`, `Fazlalık $${T} - ${n * lo} = ${over}$; her biri $${hi} - ${lo} = ${hi - lo}$ ekler.`, `$${over} \\div ${hi - lo} = ${x}$${big ? '.' : `; diğeri $${n} - ${x} = ${n - x}$.`}`], data: { n, T, lo, hi, big },
        });
      },
    },
    {
      id: 'geri-sar', short: 'Sondan başa', title: 'Sonu biliyorsan filmi geri sar',
      scene: 'geri', setup: { mode: 'ileri', x: 40, end: 35, ops: [] },
      wonder: {
        say: 'Paranın yarısını, sonra 10 lira, sonra kalanın yarısını harcadın. 35 liran kaldı.',
        ask: 'Başa dönmek için ilk ne yaparsın?',
        options: ['10 eklerim', '2 ile çarparım', '2’ye bölerim'], answer: 1,
        why: 'En son olan ilk geri alınır. Son adımda para yarıya inmişti, geri alırken 2 ile çarpılır: 70.',
      },
      mission: {
        say: 'Önce “İleri”: baştaki parayı kaydır. Sonra “Geri”: adımları alttan başlayarak doğru işlemle geri al.',
        goals: [{ text: 'İleri: sonunda **20** lira kalsın.', done: (s) => s.mode === 'ileri' && s.x === 100 }, { text: 'Geri: sonda 35 lira var, baştaki parayı bul.', done: (s) => s.mode === 'geri' && s.ops.join() === 'x2,+10,x2' }],
        hints: ['Son adımdan önce 40, ondan önce 50 lira olmalı.', 'En alttaki adım “÷ 2”. Tersi “× 2”.'],
        sample: { mode: 'geri', ops: ['x2', '+10', 'x2'] },
      },
      story: [
        { say: '100 lira: yarısı gitti 50, 10 gitti 40, yarısı gitti 20.', set: { mode: 'ileri', x: 100 } },
        { say: 'Şimdi yalnız sonu bil: 20 lira. Başı bilinmiyor.', set: { mode: 'geri', end: 20, ops: [] } },
        { say: 'En son adım yarılamaydı; tersi 2 ile çarpmak: 40.', set: { ops: ['x2'] } },
        { say: 'Ondan önce 10 çıkmıştı; tersi eklemek: 50.', set: { ops: ['x2', '+10'] } },
        { say: 'İlk adım yarılamaydı: 100. Hem işlem ters hem sıra ters.', set: { ops: ['x2', '+10', 'x2'] } },
      ],
      rule: 'Sonuç verilmiş, baş soruluyorsa sondan başla.\n\n- $+ \\leftrightarrow -$, $\\times \\leftrightarrow \\div$\n- Son yapılan işlem ilk geri alınır.\n- “Kalanın $\\dfrac{1}{3}$’ü gitti” ise elde $\\dfrac{2}{3}$ kaldı: geri alırken $\\dfrac{3}{2}$ ile çarp.',
      hook: { icon: '🧦', cue: 'Sondan başa giderken sıra nasıl?', line: 'Önce ayakkabı çıkar, sonra çorap.', means: 'Çorap önce giyilir, sonra ayakkabı. Çıkarırken son giyilen önce çıkar; işlemler de son yapılandan başlayarak geri alınır.' },
      check: (rng) => {
        const kind = pick(rng, ['para', 'makine']);
        if (kind === 'makine') {
          const [p, q, r, x, plus] = until(rng, () => [int(rng, 2, 6), int(rng, 2, 15), int(rng, 2, 6), int(rng, 3, 20), rng() < 0.5], ([a, b, c, d, e]) => { const mid = a * d + (e ? b : -b); return mid > 0 && mid % c === 0 && a !== c; }); const T = (p * x + (plus ? q : -q)) / r; const badOrder = (T * r) / p - (plus ? q : -q);
          return quiz(rng, {
            stem: `Bir sayı ${p} ile çarpılıyor, ${plus ? `sonuca ${q} ekleniyor` : `sonuçtan ${q} çıkarılıyor`}, çıkan sayı ${ek(r, 'e')} bölünüyor ve ${T} bulunuyor. Başlangıçtaki sayı kaçtır?`, right: x, valid: (v) => v > 0,
            wrong: [[Number.isInteger(badOrder) ? badOrder : x + 2, 'Sırayı karıştırdın: son yapılan ilk geri alınır.'], [T * r + (plus ? -q : q), `Son adım: ${ek(p, 'e')} böl.`], [Math.round((T * r + (plus ? q : -q)) / p), plus ? 'Eklenen, geri alırken çıkarılır.' : 'Çıkarılan, geri alırken eklenir.'], [x + 1, null]],
            first: 'Sondan başla: bölmeyi çarpmayla geri al.', solution: [`$${T} \\cdot ${r} = ${T * r}$.`, `$${T * r} ${plus ? '-' : '+'} ${q} = ${p * x}$.`, `$${p * x} \\div ${p} = ${x}$.`], data: { kind, p, q, r, T, plus },
          });
        }
        const [[p, a], c, [q, b], x] = until(rng, () => [pick(rng, SPLITS), 5 * int(rng, 1, 8), pick(rng, SPLITS), 10 * int(rng, 6, 48)], ([[m, n], z, [u, v], s0]) => { const one = (s0 * (n - m)) / n; const two = one - z; return Number.isInteger(one) && two > 10 && Number.isInteger((two * (v - u)) / v); }); const one = (x * (a - p)) / a; const two = one - c; const T = (two * (b - q)) / b; const skip = (two * a) / (a - p); const wrongRate = (((T * b) / q + c) * a) / (a - p);
        return quiz(rng, {
          stem: `Deniz önce parasının ${Fi(p, a)}, sonra ${c} lira, en son da kalan parasının ${Fi(q, b)} harcıyor. Geriye ${T} lirası kaldığına göre başlangıçta kaç lirası vardı?`, right: x, valid: (v) => v > 0, step: 10,
          wrong: [[Number.isInteger(skip) ? skip : x - c, `Harcanan ${c} lirayı geri eklemedin.`], [2 * p === a ? one : x + c, 2 * p === a ? 'İlk harcamayı da geri al.' : null], [Number.isInteger(wrongRate) ? wrongRate : x + 2 * c, 'Harcanan değil kalan orana böl.'], [one, 'Bu ilk harcamadan sonraki para.']],
          first: 'En son harcamayı ilk geri al.', solution: [`Son adımdan önce: $${T} \\div ${tex(rat(b - q, b))} = ${two}$.`, `${c} harcanmadan önce $${two} + ${c} = ${one}$.`, `Başta $${one} \\div ${tex(rat(a - p, a))} = ${x}$.`], data: { kind, p, a, c, q, b, T },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'kesir-farki', title: 'Kesirlerin farkı bir miktar', exam: 'TYT',
      see: '“$\\dfrac{1}{4}$’ü dolu; 30 litre eklenince $\\dfrac{2}{3}$’ü doluyor.”',
      move: 'İki kesri çıkar; bu fark verilen miktara eşittir. Sonra bütüne geç.',
      trap: '30 litre deponun $\\dfrac{2}{3}$’ü değil, iki kesrin **farkı**dır.',
      make: (rng) => {
        const [[p, a], [q, b], k] = until(rng, () => [pick(rng, SPLITS), pick(rng, SPLITS), int(rng, 2, 12)], ([[m, n], [u, v]]) => u / v - m / n > 0.05 && n !== v); const L = lcm(a, b); const N = L * k; const D = (N * q) / b - (N * p) / a; const diff = rat(q * a - p * b, a * b); const kind = pick(rng, ['ekle', 'harca']);
        return quiz(rng, {
          stem: kind === 'ekle' ? `Bir su deposunun ${F(p, a)} doludur. Depoya ${D} litre su eklenince ${F(q, b)} doluyor. Depo tam doluyken kaç litre su alır?` : `Bir yolun ${F(q, b)} ile ${F(p, a)} arasındaki fark ${D} km’dir. Yolun tamamı kaç km’dir?`, right: N, valid: (v) => v > 0, step: L,
          wrong: [[diff.n !== 1 ? D * diff.d : (N * q) / b, diff.n !== 1 ? `Fark $${tex(diff)}$; ${diff.n} parçayı 1 parça saydın.` : 'Bu dolu kısım.'], [Number.isInteger((D * b) / q) ? (D * b) / q : N - L, `${D}, bütünün $${tex(rat(q, b))}$ kadarı değil; farkı.`], [N - D, null], [N + L, null]],
          solution: [`Fark: $${tex(rat(q, b))} - ${tex(rat(p, a))} = ${tex(diff)}$.`, `$${tex(diff)} N = ${D}$.`, `$N = ${N}$.`], data: { p, a, q, b, D },
        });
      },
    },
    {
      id: 'sira', title: 'Baştan ve sondan sıra', exam: 'TYT',
      see: '“Baştan 8., sondan 12. sırada” ya da “aralarında 5 kişi var”.',
      move: 'Küçük bir sıra çiz. Aynı kişi iki kez sayıldıysa 1 çıkar.',
      trap: 'Baştan ve sondan sayınca kişinin kendisi iki sayıda da vardır.',
      make: (rng) => {
        const kind = pick(rng, ['toplam', 'sondan', 'ara']); const [a, b, m] = [int(rng, 5, 24), int(rng, 5, 24), int(rng, 2, 9)];
        if (kind === 'ara') { const right = a + m + b; return quiz(rng, {
          stem: `Bir bilet kuyruğunda Ece baştan ${a}., Mert sondan ${b}. sıradadır. Ece, Mert’in önündedir ve aralarında ${m} kişi vardır. Kuyrukta kaç kişi vardır?`, right, valid: (v) => v > 0,
          wrong: [[a + b, 'Aradakileri saymadın.'], [a + b - m - 2, 'Bu, Mert önde olsaydı çıkardı.'], [right - 1, 'Burada kimse iki kez sayılmadı.'], [right + 1, null]],
          solution: [`Ece dahil önde ${a}, arada ${m}, Mert dahil arkada ${b}.`, `Toplam $${a} + ${m} + ${b} = ${right}$.`], data: { kind, a, b, m } }); }
        const n = a + b - 1; const right = kind === 'toplam' ? n : b;
        return quiz(rng, {
          stem: kind === 'toplam' ? `Bir sırada Deniz baştan ${a}., sondan ${b}. kişidir. Sırada kaç kişi vardır?` : `${n} kişilik bir sırada Deniz baştan ${a}. kişidir. Deniz sondan kaçıncıdır?`, right, valid: (v) => v > 0,
          wrong: [[kind === 'toplam' ? a + b : n - a, kind === 'toplam' ? 'Deniz’i iki kez saydın.' : 'Bu arkasındaki kişi sayısı; kendisini de say.'], [right - 1, null], [right + 2, null], [kind === 'toplam' ? a + b + 1 : n - a + 2, null]],
          solution: kind === 'toplam' ? [`Baştan ${a} ve sondan ${b} sayılınca Deniz iki kez sayılır.`, `$${a} + ${b} - 1 = ${n}$.`] : [`Arkasında $${n} - ${a} = ${n - a}$ kişi var.`, `Kendisiyle birlikte sondan ${b}.`], data: { kind, a, b, n },
        });
      },
    },
    {
      id: 'direk-aralik', title: 'Direk mi, aralık mı?', exam: 'TYT',
      see: 'Eşit aralıkla ağaç, direk, durak; ya da çubuğu eş parçalara kesme.',
      move: 'Önce **aralık** sayısını bul. İki uçta da direk varsa direk = aralık + 1.',
      trap: 'Çevrede (kapalı yol) direk = aralık. Kesim sayısı parça sayısından 1 az.',
      make: (rng) => {
        const kind = pick(rng, ['yol', 'iki', 'cevre', 'kesim']);
        if (kind === 'kesim') {
          const [m, n, u] = until(rng, () => [int(rng, 3, 8), int(rng, 4, 14), int(rng, 2, 6)], ([x, y]) => x !== y); const t = (m - 1) * u; const right = (n - 1) * u;
          return quiz(rng, {
            stem: `Bir çubuk ${t} dakikada ${m} parçaya ayrılıyor. Her kesim eşit sürdüğüne göre aynı çubuk kaç dakikada ${n} parçaya ayrılır?`, right, valid: (v) => v > 0,
            wrong: [[n * u, 'Kesim sayısı parça sayısından 1 eksik.'], [Math.round((t * n) / m), 'Süre parçayla değil kesimle orantılı.'], [right - u, null], [right + 1, null]],
            solution: [`${m} parça için ${m - 1} kesim: bir kesim ${u} dakika.`, `${n} parça için ${n - 1} kesim: $${n - 1} \\cdot ${u} = ${right}$.`], data: { kind, m, n, t },
          });
        }
        const [d, g] = [int(rng, 3, 15), int(rng, 6, 30)]; const Lh = d * g; const right = kind === 'cevre' ? g : kind === 'iki' ? 2 * (g + 1) : g + 1;
        return quiz(rng, {
          stem: kind === 'cevre' ? `Çevresi ${Lh} metre olan yuvarlak bir göletin çevresine ${d} metre arayla ağaç dikiliyor. Kaç ağaç gerekir?` : kind === 'iki' ? `${Lh} metrelik düz bir yolun iki tarafına, uçlar dahil ${d} metre arayla direk dikiliyor. Kaç direk gerekir?` : `${Lh} metrelik düz bir yolun bir tarafına, uçlar dahil ${d} metre arayla direk dikiliyor. Kaç direk gerekir?`, right, valid: (v) => v > 0,
          wrong: [[kind === 'cevre' ? g + 1 : kind === 'iki' ? 2 * g : g, kind === 'cevre' ? 'Kapalı yolda son aralık ilk ağaca bağlanır.' : 'Bu aralık sayısı; uçtaki direği ekle.'], [kind === 'iki' ? g + 1 : g - 1, kind === 'iki' ? 'Yolun iki tarafı var.' : null], [kind === 'iki' ? 2 * g + 1 : 2 * (g + 1), kind === 'iki' ? 'İki tarafta da uçtaki direği ekle.' : null], [right + 2, null]],
          solution: [`Aralık: $${Lh} \\div ${d} = ${g}$.`, kind === 'cevre' ? `Kapalı yolda ağaç = aralık: ${g}.` : `Bir tarafta $${g} + 1 = ${g + 1}$ direk${kind === 'iki' ? `, iki tarafta ${right}` : ''}.`], data: { kind, L: Lh, d },
        });
      },
    },
    {
      id: 'fazla-eksik', title: 'Biri artıyor, biri yetmiyor', exam: 'TYT',
      see: '“4’er verirse 6 artıyor, 5’er verirse 3 eksik kalıyor.”',
      move: 'İki dağıtımın farkı $6 + 3 = 9$. Kişi başı fark $5 - 4 = 1$. Kişi = $9 \\div 1$.',
      trap: 'Artan ile eksik toplanır; ikisi de artansa çıkarılır.',
      make: (rng) => {
        const [a, d, n, r, u] = until(rng, () => [int(rng, 2, 8), int(rng, 1, 3), int(rng, 6, 30), int(rng, 1, 20), rng() < 0.7], ([, y, z, w, e]) => (e ? y * z - w >= 1 && y * z - w <= 40 : w - y * z >= 1)); const b = a + d; const T = a * n + r; const s = u ? b * n - T : T - b * n; const people = rng() < 0.5; const right = people ? n : T;
        return quiz(rng, {
          stem: `Bir öğretmen kalemleri öğrencilere ${ek(a, 'er')} dağıtırsa ${r} kalem artıyor, ${ek(b, 'er')} dağıtırsa ${s} kalem ${u ? 'eksik kalıyor' : 'artıyor'}. ${people ? 'Kaç öğrenci vardır?' : 'Kaç kalem vardır?'}`, right, valid: (v) => v > 0,
          wrong: [[people ? T : n, people ? 'Bu kalem sayısı.' : 'Bu öğrenci sayısı.'], people ? [whole(Math.abs(r + (u ? -s : s)) / d), u ? 'Artan ile eksiğin farkını değil toplamını al.' : 'İkisi de artıyor: farkını al.'] : [a * n, 'Artan kalemleri eklemedin.'], people ? [n + d, null] : [b * n, 'Bu ikinci dağıtımda gereken sayı.'], [right + 1, null]],
          solution: [`Toplam fark $${r} ${u ? '+' : '-'} ${s} = ${d * n}$, kişi başı fark ${d}.`, `Öğrenci: $${d * n} \\div ${d} = ${n}$.`, ...(people ? [] : [`Kalem: $${a} \\cdot ${n} + ${r} = ${T}$.`])], data: { a, b, r, s, u, people },
        });
      },
    },
    {
      id: 'orta-nokta', title: 'Orta nokta ne kadar kayar?', exam: 'TYT',
      see: '“Telin bir ucundan kesilince orta noktası 6 cm kayıyor.”',
      move: 'Kesilen uzunluk $c$ ise orta nokta $\\dfrac{c}{2}$ kayar.',
      trap: 'Kayma miktarı kesilenin kendisi değil **yarısı**.',
      make: (rng) => {
        const [[p, q], k] = until(rng, () => [pick(rng, SPLITS), int(rng, 2, 12)], ([[u, v], w]) => (u * w) % 2 === 0 && v * w <= 120); const N = q * k; const c = p * k; const shift = c / 2; const back = rng() < 0.65; const right = back ? N : shift;
        return quiz(rng, {
          stem: back ? `Bir telin bir ucundan ${F(p, q)} kesilince orta noktası ${shift} cm kayıyor. Telin ilk uzunluğu kaç cm’dir?` : `${N} cm uzunluğundaki bir telin bir ucundan ${F(p, q)} kesiliyor. Telin orta noktası kaç cm kayar?`, right, valid: (v) => v > 0,
          wrong: back ? [[Number.isInteger((shift * q) / p) ? (shift * q) / p : N - c, 'Kesilen parça kaymanın iki katıdır.'], [N - c, 'Bu kalan telin uzunluğu.'], [c, 'Bu kesilen parça.'], [N + q, null]] : [[c, 'Bu kesilen parça; orta nokta yarısı kadar kayar.'], [N / 2, 'Bu ilk orta noktanın yeri.'], [(N - c) / 2, 'Bu yeni orta noktanın yeri.'], [shift + 1, null]],
          solution: back ? [`Kesilen $2 \\cdot ${shift} = ${c}$ cm.`, `$${tex(rat(p, q))} N = ${c}$, $N = ${N}$.`] : [`Kesilen $${N} \\cdot ${tex(rat(p, q))} = ${c}$ cm.`, `Orta nokta $${c} \\div 2 = ${shift}$ cm kayar.`], data: { p, q, back, shift, N },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0651', stop: 'cumle', first: 'Para üstünü iki cümleden iki ayrı eşitlikle yaz: kiraz $K$, muz $M$.' },
    { code: 'TYT-0659', stop: 'cumle', first: 'Boş yerin azalması, giren ile çıkanın farkıdır; toplamları da verilmiş.' },
    { code: 'TYT-0712', stop: 'kalan', first: 'Her sergide satılmayan oranı bul; üstüne aynı kadar yeni tablo gelir.', steps: ['Satılmayan $\\dfrac{2}{5}$; üstüne aynı kadar yeni tablo gelir. Her sergi bir öncekinin $\\dfrac{4}{5}$’i.', 'İlk sergi $x$ ise 3. sergi $\\dfrac{4}{5} \\cdot \\dfrac{4}{5} \\cdot x = \\dfrac{16}{25}x$.', 'Satılan $\\dfrac{3}{5} \\cdot \\dfrac{16}{25}x = \\dfrac{48}{125}x = 96$.', '$x = 96 \\cdot \\dfrac{125}{48} = 250$.'] },
    { code: 'TYT-0677', stop: 'kalan', first: 'Koşulan yola $x$, parkura $L$ de; iki cümleyi iki eşitliğe çevir.', steps: ['Koşulan $x$, parkur $L$. İkinci cümle: $\\dfrac{4}{3}x = \\dfrac{3}{5}L$, $x = \\dfrac{9}{20}L$.', 'Birinci cümle: $240 = \\dfrac{7}{12}L - \\dfrac{9}{20}L = \\dfrac{35 - 27}{60}L = \\dfrac{2}{15}L$.', '$L = 240 \\cdot \\dfrac{15}{2} = 1800$ m.'] },
    { code: 'TYT-0676', stop: 'ucuz-say', first: 'Fotoğraflardaki kişi sayısını iki yoldan say.', steps: ['Kardeşleri tek tek say: $3 \\cdot 83 = 249$.', '100 fotoğrafın hepsinde 2 kardeş olsaydı 200 olurdu.', 'Üçünün birlikte olduğu her fotoğraf 1 fazla sayar: $249 - 200 = 49$.'] },
    { code: 'TYT-0674', stop: 'ucuz-say', first: 'Bir kişi seçimini değiştirince tutar ne kadar değişir? Net değişime bak.', steps: ['Sebzeden ete geçen $+20$ TL, etten sebzeye geçen $-20$ TL.', 'Artış $80 = 20 \\cdot 4$: ete geçenler 4 kişi fazla.', 'Toplam 10, fark 4: 7 ve 3. Sebzeyi etle değiştiren 7 kişi.'] },
    { code: 'TYT-0655', first: 'Her yeni bardak kuleyi aynı kadar uzatır: $a + (n - 1)d$.' },
    { code: 'TYT-0660', first: 'Eksik kalan toplamı bul, tam ödeyen dört kişiye böl.' },
    { code: 'TYT-0737', first: 'Sıra sayısı $r$, sütun sayısı $c$: iki durumu çarpımla yaz.', steps: ['Sıra $r$, sütun $c$: $(r - 2)(c - 1) = (r - 1)(c - 3)$.', 'Açınca $2r - c = 1$, $c = 2r - 1$.', '$r(2r - 1) = 120$: $r = 8$, $c = 15$.', '$(8 - 2)(15 - 1) = 6 \\cdot 14 = 84$.'] },
    { code: 'TYT-0694', first: 'Budamadan önceki hafta sayısına $k$ de; boyu iki dönemde kur.', steps: ['Budanana kadar $k$ hafta: $40 + 2k$. Budanınca $40 + 2k - 25 = 15 + 2k$.', 'Kalan $11 - k$ haftada 3’er cm uzar: $15 + 2k + 3(11 - k) = 40$.', '$48 - k = 40$, $k = 8$.', 'Budandıktan hemen sonra $15 + 2 \\cdot 8 = 31$ cm.'] },
    { code: 'TYT-0682', first: 'Klasör → alt klasör → test → soru: zinciri çarpımla kur, silineni çıkar.', steps: ['Hepsi: $5 \\cdot n \\cdot p \\cdot 12 = 60np$ soru.', 'Silinen bir alt klasör: $p$ test, $12p$ soru.', '$60np - 12p = 12p(5n - 1)$.'] },
    { code: 'TYT-0556', first: 'Bardağın kendi ağırlığını çıkar; geriye yalnız su kalsın.', steps: ['Bardak doluyken su: $400 - 280 = 120$ gram.', 'Son tartıda su: $355 - 280 = 75$ gram.', 'Dolu kısım: $\\dfrac{75}{120} = \\dfrac{5}{8}$.'] },
  ],
};
