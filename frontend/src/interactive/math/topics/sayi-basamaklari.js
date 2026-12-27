import { int, pick, quiz, range, until } from '../make.js';

const NAMES = ['yüzler', 'onlar', 'birler'];
const digitsOf = (n) => String(n).split('').map(Number);
const distinct = (n) => new Set(digitsOf(n)).size === digitsOf(n).length;
const sum = (list) => list.reduce((a, b) => a + b, 0);
const value = (s) => 100 * s.a + 10 * s.b + s.c;

export default {
  id: 'sayi-basamaklari',
  scenes: {
    bloklar: { title: 'Onluk bloklar', initial: { h: 2, t: 4, o: 7 } },
    takas: { title: 'Rakamları takas et', initial: { A: 7, B: 2, view: 'fark', swap: 0 }, smooth: ['swap'] },
    kaydir: { title: 'Basamak koltukları', initial: { A: 4, B: 5, C: 3, mode: 'yok', seen: {} } },
    kur: { title: 'Sayıyı soldan kur', initial: { a: 3, b: 4, c: 5 } },
    dolas: { title: 'Koltuk gezisi', initial: { mode: 'iki', h: 'A' } },
    aynala: { title: 'Uçlar yer değiştirir', initial: { A: 7, B: 4, C: 2, t: 0 }, smooth: ['t'] },
    kafes: { title: 'Rakam kutusu', initial: { p: 2, q: 3 } },
    kayma: { title: 'Kaymayan satır', initial: { m: 'dogru' } },
    dagit: { title: 'Pahalı koltuk', initial: { p: 0, cross: false } },
    dene: { title: '9 çizgisi', initial: { p: 2, q: 2 } },
    degis: { title: 'Sayı gizli, değişim açık', initial: { h: -2, t: 5, o: 3, i: 0 } },
    dokuz: { title: 'Sıfırlar 9’a dönüyor', initial: { n: 6, k: 37, t: 0 }, smooth: ['t'] },
    elde: { title: 'Eldenin yolu', initial: { K: 3, M: 4 } },
    rakamlar: { title: 'Rakam şeridi', initial: { n: 9 } },
    palin: { title: 'Serbest koltuklar', initial: { a: 4, b: 7, c: 3, len: 4 } },
    elek: { title: 'Dar elek, geniş elek', initial: { cift: false, on4: false, bas: false } },
    sembol: { title: 'Sembol zinciri', initial: { n: 47, k: 0 } },
  },
  stops: [
    {
      id: 'deger', short: 'Basamak değeri', title: 'Rakamın değerini oturduğu yer belirler',
      scene: 'bloklar', setup: { h: 1, t: 4, o: 4 },
      wonder: {
        say: 'Bir kumbarada 100’lük, 10’luk ve 1’lik jetonlar var. $144$ sayısında iki tane 4 yan yana duruyor.',
        ask: 'Soldaki 4, sağdaki 4’ün kaç katı değerinde?',
        options: ['Aynı, ikisi de 4', '10 katı', '40 katı'], answer: 1,
        why: 'Soldaki 4 onlar basamağında: 4 çubuk, yani 40. Sağdaki 4 birler basamağında: 4 küp. $40$, $4$’ün 10 katıdır.',
      },
      mission: {
        say: 'Bloklar gerçek ölçekte çizildi: bir çubuk 10 küp, bir levha 10 çubuk. Rakamları değiştirip blokları izle.',
        goals: [{ text: '$253$ sayısını kur.', done: (s) => s.h === 2 && s.t === 5 && s.o === 3 }, { text: '$253$’ten başlayıp **tek bir rakamı** değiştirerek sayıyı tam 30 artır.', done: (s) => s.h === 2 && s.t === 8 && s.o === 3 }],
        hints: ['253: 2 levha, 5 çubuk, 3 küp.', '30 artırmak 3 çubuk eklemektir. Hangi basamak çubukları sayıyor?'],
        sample: { h: 2, t: 8, o: 3 },
      },
      story: [
        { say: 'Bir küp 1 birim. 7 küp: $7$.', set: { h: 0, t: 0, o: 7 } },
        { say: 'On küpü birleştir: bir çubuk. 4 çubuk $4 \\cdot 10 = 40$ eder.', set: { h: 0, t: 4, o: 7 } },
        { say: 'On çubuğu birleştir: bir levha. 2 levha $2 \\cdot 100 = 200$ eder.', set: { h: 2, t: 4, o: 7 } },
        { say: 'Toplam: $247 = 2 \\cdot 100 + 4 \\cdot 10 + 7$. Harflerle $ABC = 100A + 10B + C$. Bu yazış **çözümlemedir**.', set: {} },
      ],
      rule: '$$AB = 10A + B$$\n$$ABC = 100A + 10B + C$$\n$AB$ yan yana yazılmış bir **sayıdır**, $A \\cdot B$ çarpımı değildir. Baştaki rakam 0 olamaz.',
      hook: { icon: '💺', cue: 'Bir rakamın basamak değeri neye bağlıdır?', line: 'Yolcu aynı, koltuk farklı: fiyatı koltuk belirler.', means: 'Rakam yolcu, basamak koltuktur. Bir koltuk sola geçen aynı yolcunun değeri 10 katına çıkar.' },
      check: (rng) => {
        const [p, q] = until(rng, () => [int(rng, 0, 2), int(rng, 0, 2)], ([x, y]) => x < y);
        const [u, d] = [int(rng, 2, 5), int(rng, 2, 6)]; const w = [100, 10, 1];
        const right = u * w[p] - d * w[q];
        return quiz(rng, {
          stem: `Üç basamaklı bir doğal sayının ${NAMES[p]} basamağındaki rakam ${u} artırılıp ${NAMES[q]} basamağındaki rakam ${d} azaltılıyor. Sayı nasıl değişir?`,
          right: right > 0 ? `${right} artar` : `${-right} azalır`,
          wrong: [[u - d >= 0 ? `${u - d} artar` : `${d - u} azalır`, 'Rakamları topladın; basamak değerlerini kullanmalısın.'], [`${u * w[p] + d * w[q]} artar`, 'Azalan basamağı da artmış gibi topladın.'], [`${u * w[p]} artar`, `${NAMES[q]} basamağındaki azalmayı unuttun.`], [`${Math.abs(right) + 9} artar`, 'Basamak değerlerini yeniden yaz: 100, 10, 1.'], [`${Math.abs(d * w[p] - u * w[q])} artar`, 'Hangi basamağın arttığını, hangisinin azaldığını karıştırdın.']],
          first: 'Her değişimi blok olarak düşün: yüzler levha, onlar çubuk, birler küp.',
          solution: [`${NAMES[p]} basamağı ${u} arttı: $+${u} \\cdot ${w[p]} = +${u * w[p]}$.`, `${NAMES[q]} basamağı ${d} azaldı: $-${d} \\cdot ${w[q]} = -${d * w[q]}$.`, `Toplam değişim: $${u * w[p]} - ${d * w[q]} = ${right}$.`],
          data: { p, q, u, d },
        });
      },
    },
    {
      id: 'takas', short: 'AB ile BA', title: 'Yer değiştiren her çubuk 9 kaybeder',
      scene: 'takas', setup: { A: 7, B: 2, swap: 0 },
      wonder: {
        say: 'Kasiyer 72 lirayı yanlışlıkla 27 diye yazdı. Kasa 45 lira eksik çıktı. Ertesi gün 81 yerine 18 yazdı: bu kez 63 eksik.',
        ask: 'Rakamların yeri karışınca oluşan fark için hangisi doğru?',
        options: ['Rastgele bir sayı çıkar', 'Hep 9’un katıdır', 'Hep 5’in katıdır'], answer: 1,
        why: 'Takasta her fazla çubuk küpe döner: $10$’dan $1$’e iner, 9 kaybeder. Bu yüzden fark hep 9’un katıdır.',
      },
      mission: {
        say: 'Mavi bloklar iki sayıda da ortak. Kırmızılar takasla değişen kısım. Rakamları seç, **Takas et** düğmesine bas.',
        goals: [{ text: '$AB - BA$ farkını **36** yapan bir sayı bul ve takas et.', done: (s) => s.view === 'fark' && s.A - s.B === 4 && s.swap > 0.98 }, { text: '**Toplam** görünümüne geç; $AB + BA = 99$ yapan bir sayı bul.', done: (s) => s.view === 'toplam' && s.A + s.B === 9 }],
        hints: ['Her kırmızı çubuk 9 kaybediyor. 36 için kaç kırmızı gerekir?', 'Toplamda her parça bir çubuk ve bir küptür: 11. $99 = 11 \\cdot 9$.'],
        sample: { A: 6, B: 3, view: 'toplam', swap: 0 },
      },
      story: [
        { say: '$72$: 7 çubuk, 2 küp. $27$: 2 çubuk, 7 küp.', set: { A: 7, B: 2, view: 'fark', swap: 0 } },
        { say: 'İkisinde de 2 çubuk ve 2 küp ortak. Fark yalnız kalan 5 parçadan gelir.', set: {} },
        { say: 'Takas edince 5 çubuk 5 küpe döner. Her biri $10 - 1 = 9$ kaybeder.', set: { swap: 1 } },
        { say: 'Kayıp $5 \\cdot 9 = 45$. Harfle: $(10A + B) - (10B + A) = 9(A - B)$.', set: {} },
        { say: 'Toplarsan her rakam bir kez çubuk, bir kez küp olur: $AB + BA = 11(A + B)$.', set: { view: 'toplam', swap: 0 } },
      ],
      rule: '$$AB - BA = 9(A - B)$$\n$$AB + BA = 11(A + B)$$\nÜç basamaklıda: $ABC - CBA = 99(A - C)$. Ortadaki rakam sadeleşir.',
      hook: { icon: '🔄', cue: '$AB - BA$ neden 9’un katıdır?', line: 'Çubuk küpe dönerse 9 kaybolur.', means: 'Onlar basamağından birler basamağına inen rakam 10 iken 1 olur. Kaç rakam farkı varsa o kadar 9 kaybolur.' },
      check: (rng) => {
        const [A, B] = until(rng, () => [int(rng, 2, 9), int(rng, 1, 8)], ([x, y]) => x > y);
        const add = rng() < 0.5; const s = A + B; const k = A - B;
        return quiz(rng, {
          stem: add ? `$AB$ ve $BA$ iki basamaklı sayılardır. $AB + BA = ${11 * s}$ ve $A - B = ${k}$ olduğuna göre $AB$ kaçtır?` : `$AB$ ve $BA$ iki basamaklı sayılardır. $AB - BA = ${9 * k}$ ve $A + B = ${s}$ olduğuna göre $AB$ kaçtır?`,
          right: 10 * A + B, valid: (v) => v > 9 && v < 100,
          wrong: [[10 * B + A, 'Rakamların yerini ters yazdın: büyük olan onlar basamağında.'], [10 * A + k, 'Birler basamağına farkı yazdın; $B$’yi bulmalısın.'], [10 * (A - 1) + B + 1, 'Toplam doğru ama fark tutmuyor.'], [10 * A + (9 - B), 'Rakamları denkleme koyup dene.'], [s * k, 'Rakamları çarptın; istenen $10A + B$.']],
          first: add ? '$AB + BA = 11(A + B)$. Önce $A + B$ değerini bul.' : '$AB - BA = 9(A - B)$. Önce $A - B$ değerini bul.',
          solution: [add ? `$11(A+B) = ${11 * s}$ ise $A + B = ${s}$.` : `$9(A-B) = ${9 * k}$ ise $A - B = ${k}$.`, `Toplam ${s}, fark ${k}: $A = \\dfrac{${s} + ${k}}{2} = ${A}$, $B = ${B}$.`, `$AB = ${10 * A + B}$.`],
          lab: { scene: 'takas', state: { A, B, view: add ? 'toplam' : 'fark', swap: 0 } }, data: { add, total: 11 * s, diff: 9 * k, s, k },
        });
      },
    },
    {
      id: 'ekle', short: 'Rakam eklemek', title: 'Sona yazınca herkes bir koltuk kayar',
      scene: 'kaydir', setup: { A: 4, B: 5, C: 3, mode: 'yok' },
      wonder: {
        say: 'Kapı numarası 45 olan bir dairenin tabelasına biri sona 3 yazmış: 453.',
        ask: 'Sona bir 3 yazınca sayı kaç arttı?',
        options: ['3 arttı', '300 arttı', '408 arttı'], answer: 2,
        why: '3 eklemekle kalmadı: 4 ile 5 birer koltuk sola kaydı ve değerleri 10 katına çıktı. $453 - 45 = 408$.',
      },
      mission: {
        say: 'Yeni rakamı önce sağa, sonra sola yaz. Koltuk değiştiren rakamları ve değerlerini izle.',
        goals: [{ text: 'Rakamı **sağa** yaz.', done: (s) => !!s.seen.sag }, { text: 'Rakamı **sola** yaz: eski rakamlar yer değiştirdi mi?', done: (s) => !!s.seen.sol }],
        hints: ['Düğmelerle yeni rakamı sayının sağına ya da soluna yerleştir.', 'Sola yazınca 4 ve 5’in altındaki değerlere bak: aynı kaldılar.'],
        sample: { mode: 'sol', seen: { sag: true, sol: true } },
      },
      story: [
        { say: '$45 = 4 \\cdot 10 + 5$.', set: { A: 4, B: 5, C: 3, mode: 'yok' } },
        { say: 'Sağa 3 yaz: 4 yüzlere, 5 onlara geçti. Eski sayı 10 ile çarpıldı, sonra 3 eklendi: $453 = 10 \\cdot 45 + 3$.', set: { mode: 'sag' } },
        { say: 'Artış: $(10 \\cdot 45 + 3) - 45 = 9 \\cdot 45 + 3 = 408$.', set: {} },
        { say: 'Sola 3 yaz: 4 ve 5 koltuğunda kaldı, başa 300 geldi: $345 = 300 + 45$. Artış yalnız 300.', set: { mode: 'sol' } },
      ],
      rule: 'İki basamaklı $AB$ sayısının\n- sağına $C$ yazılırsa: $ABC = 10 \\cdot AB + C$\n- soluna $C$ yazılırsa: $CAB = 100C + AB$\n\n$AB$’yi tek bir sayı (örneğin $x$) gibi düşünmek işlemi kısaltır.',
      hook: { icon: '🪑', cue: 'Bir sayının sağına rakam yazmak ne demektir?', line: 'Sağa gelen herkesi kaydırır, sola gelen kimseyi kıpırdatmaz.', means: 'Sağa yazılan rakam birler koltuğunu alır; öbürleri bir üst basamağa geçip 10 katına çıkar.' },
      check: (rng) => {
        const x = int(rng, 12, 89); const c = int(rng, 1, 9); const left = rng() < 0.35;
        if (left) {
          const k = pick(rng, [3, 4, 5, 6, 9, 11, 21]); const pairs = range(1, 9).map((d) => [d, (100 * d) / (k - 1)]).filter(([, v]) => Number.isInteger(v) && v >= 10 && v <= 99);
          if (pairs.length) {
            const [d, v] = pick(rng, pairs);
            return quiz(rng, {
              stem: `İki basamaklı bir sayının soluna ${d} yazılınca oluşan üç basamaklı sayı, ilk sayının ${k} katı oluyor. İlk sayı kaçtır?`,
              right: v, valid: (n) => n > 9 && n < 100, step: 5, wrong: [[(100 * d) / k, `Yeni sayı $${100 * d} + x$; yalnız ${100 * d} değil.`], [(100 * d) / (k + 1), '$x$ karşı tarafa geçerken işareti değişir.'], [10 * d + 5, 'Denklemi kur: yeni sayı ile eski sayıyı $x$ cinsinden yaz.']],
              first: 'Sola yazılan rakam yüzler basamağına oturur; eski sayı değişmez.',
              solution: [`İlk sayı $x$ olsun. Yeni sayı $${100 * d} + x$.`, `$${100 * d} + x = ${k}x$ ise $${k - 1}x = ${100 * d}$.`, `$x = ${v}$.`], data: { left, d, k },
            });
          }
        }
        const gain = 9 * x + c;
        return quiz(rng, {
          stem: `İki basamaklı bir sayının sağına ${c} yazılınca sayı ${gain} artıyor. İlk sayı kaçtır?`,
          right: x, valid: (n) => n > 9 && n < 100,
          wrong: [[Math.round(gain / 10), 'Artış, yeni sayı ile eski sayının farkıdır; eski sayıyı çıkarmayı unuttun.'], [x + c, 'Yazılan rakamı artıştan çıkarmayı unuttun.'], [Math.floor(gain / 9) - 1, 'Bölmeyi yeniden kontrol et.']],
          first: 'Sağa yazılan rakam eski sayıyı 10 katına çıkarır: yeni sayı $10x + ' + c + '$.',
          solution: [`İlk sayı $x$ olsun. Yeni sayı $10x + ${c}$.`, `Artış: $10x + ${c} - x = 9x + ${c} = ${gain}$.`, `$9x = ${gain - c}$, $x = ${x}$.`],
          data: { left: false, c, gain },
        });
      },
    },
    {
      id: 'kur', short: 'En büyük, en küçük', title: 'Soldaki basamak patrondur',
      scene: 'kur', setup: { a: 3, b: 4, c: 5 },
      wonder: {
        say: 'Rakamları farklı ve rakamlarının toplamı 12 olan üç basamaklı sayılar yazıyorsun: 345, 912, 750…',
        ask: 'Bunların en küçüğünü kurarken önce hangi basamağa karar verirsin?',
        options: ['Birler basamağına, en küçük rakamı koyarım', 'Yüzler basamağına, olabilecek en küçük rakamı koyarım', 'Fark etmez'], answer: 1,
        why: 'Yüzler basamağı bir artınca sayı 100 büyür; sağdaki basamaklar bunu geri alamaz. Önce $1$, sonra $2$, kalan $9$ en sağa: $129$.',
      },
      mission: {
        say: 'Koşul: rakamlar **farklı**, toplamları **12**. Koşula uyan bütün sayılar çizgide birer işaret. Senin sayın turuncu.',
        goals: [{ text: 'Koşula uyan **en küçük** sayıyı kur.', done: (s) => value(s) === 129 }, { text: 'Koşula uyan **en büyük** sayıyı kur.', done: (s) => value(s) === 930 }],
        hints: ['Yüzler basamağı 0 olamaz; en küçük 1 olur. Sonra onlar basamağını küçült, kalan toplamı en sağa yığ.', 'En büyük için soldan 9 ile başla. Kalan 3’ü rakamlar farklı olacak biçimde dağıt.'],
        sample: { a: 9, b: 3, c: 0 },
      },
      story: [
        { say: 'En küçüğü ararken soldan başla: yüzler $1$. Geriye 11 kaldı.', set: { a: 1, b: 0, c: 0 } },
        { say: 'Onlar $0$ olsa birler 11 olmalıydı, olmaz. Onlar $1$ olsa rakam tekrar eder. Onlar $2$.', set: { a: 1, b: 2, c: 0 } },
        { say: 'Kalan $9$ en sağa: $129$. Büyük rakam en ucuz koltuğa oturdu.', set: { a: 1, b: 2, c: 9 } },
        { say: 'En büyükte tersi: $9$ en pahalı koltuğa. Kalan 3’ü soldan harca: $930$.', set: { a: 9, b: 3, c: 0 } },
      ],
      rule: '- **En büyük:** soldan başla, olabilen en büyük rakamı yaz.\n- **En küçük:** soldan olabilen en küçük rakamı yaz (başa 0 gelmez), kalan toplamı en sağa bırak.\n\nHer adımda koşulu denetle: rakamlar farklı mı, tek mi, toplam yetiyor mu?',
      hook: { icon: '👑', cue: 'En büyük ya da en küçük sayıyı kurarken hangi basamaktan başlarsın?', line: 'Patron soldadır: önce onun sözü geçer.', means: 'Soldaki basamaktaki 1 birimlik değişim, sağındaki bütün basamakların toplamından ağır basar.' },
      check: (rng) => {
        const S = int(rng, 8, 20); const diff = rng() < 0.7; const big = rng() < 0.5;
        const all = range(100, 999).filter((n) => sum(digitsOf(n)) === S && (!diff || distinct(n)));
        const right = big ? all[all.length - 1] : all[0]; const loose = range(100, 999).filter((n) => sum(digitsOf(n)) === S);
        return quiz(rng, {
          stem: `Rakamları ${diff ? 'birbirinden **farklı** ve ' : ''}toplamı ${S} olan üç basamaklı en **${big ? 'büyük' : 'küçük'}** doğal sayı kaçtır?`,
          right, valid: (n) => n > 99 && n < 1000, step: 9,
          wrong: [[big ? loose[loose.length - 1] : loose[0], diff ? 'Rakamlar tekrar ediyor; farklı olmalı.' : null], [big ? all[all.length - 2] : all[1], 'Koşula uyuyor ama uçta değil: bir adım daha gidebilirsin.'], [big ? all[0] : all[all.length - 1], 'Bu öbür uç.'], [big ? all[all.length - 3] : all[2], 'Soldan başlayarak yeniden kur.']],
          first: `Yüzler basamağından başla: olabilen en ${big ? 'büyük' : 'küçük'} rakam ne?`,
          solution: [`Yüzler basamağına olabilen en ${big ? 'büyük' : 'küçük'} rakam: ${digitsOf(right)[0]}.`, `Kalan toplam ${S - digitsOf(right)[0]}; onlar basamağına uygun en ${big ? 'büyük' : 'küçük'} rakam: ${digitsOf(right)[1]}.`, `Birler basamağına kalan ${digitsOf(right)[2]}: sayı ${right}.`],
          data: { S, diff, big },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'uc-harf', title: 'AB + BC + CA toplamı', exam: 'TYT',
      see: 'Aynı harfler farklı basamaklarda dolaşıyor: $AB + BC + CA$ gibi.',
      move: 'Her harfi çözümle: her biri bir kez onlar, bir kez birler basamağında. Toplam $11(A + B + C)$ olur.',
      trap: 'Harfler basamak değildir; $AB$’yi $A \\cdot B$ diye okuma.',
      make: (rng) => {
        const s = int(rng, 8, 22); const big = rng() < 0.6;
        const all = range(100, 999).filter((n) => distinct(n) && !digitsOf(n).includes(0) && sum(digitsOf(n)) === s);
        const right = big ? all[all.length - 1] : all[0];
        return quiz(rng, {
          stem: `$A$, $B$ ve $C$ sıfırdan ve birbirinden farklı rakamlardır. $AB + BC + CA = ${11 * s}$ olduğuna göre üç basamaklı $ABC$ sayısı en ${big ? 'çok' : 'az'} kaçtır?`,
          right, step: 9, valid: (n) => n > 99 && n < 1000,
          wrong: [[big ? all[all.length - 2] : all[1], 'Uç değere bir adım daha var.'], [big ? all[0] : all[all.length - 1], 'Bu öbür uç değer.'], [big ? 100 * 9 + 10 * Math.min(9, s - 9) + Math.max(0, s - 18) : null, 'Rakamların sıfırdan ve birbirinden farklı olduğunu denetle.'], [11 * s, 'Bu verilen toplam; önce $A + B + C$ değerini bul.']],
          solution: [`$AB + BC + CA = 11(A + B + C) = ${11 * s}$, yani $A + B + C = ${s}$.`, `Soldan başla: en ${big ? 'büyük' : 'küçük'} sayı için rakamlar ${digitsOf(right).join(', ')}.`, `$ABC = ${right}$.`],
          data: { total: 11 * s, big },
        });
      },
    },
    {
      id: 'yanlis-rakam', title: 'Çarpanın rakamı yanlış yazılmış', exam: 'TYT',
      see: 'Çarpma yapılırken bir çarpanın bir rakamı yanlış görülmüş; sonucun ne kadar değiştiği soruluyor.',
      move: 'Bütün çarpımı hesaplama. Yanlış rakamın basamak değeri kaç değiştiyse, sonuç **o kadar × öbür çarpan** değişir.',
      trap: 'Onlar basamağındaki 3’lük hata 3 değil 30’dur.',
      make: (rng) => {
        const k = int(rng, 12, 48); const ten = rng() < 0.65; const real = int(rng, 5, 9); const seen = int(rng, 1, real - 2); const diff = real - seen; const w = ten ? 10 : 1;
        return quiz(rng, {
          stem: `İki basamaklı bir sayı ile ${k} çarpılırken sayının ${ten ? 'onlar' : 'birler'} basamağındaki ${real} rakamı yanlışlıkla ${seen} olarak görülmüştür. Bulunan sonuç, doğru sonuçtan kaç **eksiktir**?`,
          right: diff * w * k, step: k,
          wrong: [[diff * k, ten ? 'Onlar basamağındaki değişimi 10 ile çarpmayı unuttun.' : null], [diff * 10 * k, ten ? null : 'Birler basamağındaki rakamın değeri kendisidir.'], [diff * w + k, 'Farkı öbür çarpanla topladın; çarpmalısın.'], [seen * w * k, 'Yanlış görülen rakamı değil, rakamlar arasındaki farkı kullan.'], [real * w * k, 'Bütün basamağı aldın; yalnız fark kadar eksik.']],
          solution: [`${ten ? 'Onlar' : 'Birler'} basamağı ${diff} küçük görülmüş: sayı $${diff * w}$ küçülmüş.`, `Çarpım $${diff * w} \\cdot ${k} = ${diff * w * k}$ eksik çıkar.`],
          data: { k, ten, real, seen },
        });
      },
    },
    {
      id: 'uc-basamak-fark', title: 'ABC − CBA farkı', exam: 'TYT',
      see: 'Üç basamaklı bir sayı ile rakamları ters yazılmış hali çıkarılıyor.',
      move: 'Çözümle: onlar basamağı sadeleşir, geriye $99(A - C)$ kalır.',
      trap: '$C$ sıfır olamaz: $CBA$ da üç basamaklıysa $C \\ne 0$. Sayarken bunu unutma.',
      make: (rng) => {
        const k = int(rng, 2, 7); const ask = pick(rng, ['kaç', 'çok', 'az']);
        const all = range(100, 999).filter((n) => { const [a, , c] = digitsOf(n); return c > 0 && a - c === k; });
        const right = ask === 'kaç' ? all.length : ask === 'çok' ? all[all.length - 1] : all[0];
        const last = { kaç: `${9 - k} çift $(A, C)$ ve $B$ için 10 seçenek: $${9 - k} \\cdot 10 = ${all.length}$.`, çok: `$A = 9$, $C = ${9 - k}$, $B = 9$: ${right}.`, az: `$C = 1$, $A = ${k + 1}$, $B = 0$: ${right}.` }[ask];
        return quiz(rng, {
          stem: `$ABC$ ve $CBA$ üç basamaklı doğal sayılardır. $ABC - CBA = ${99 * k}$ ${ask === 'kaç' ? 'koşulunu sağlayan kaç farklı $ABC$ sayısı vardır?' : `olduğuna göre $ABC$ en **${ask}** kaçtır?`}`,
          right, step: 10, valid: (v) => v > 0,
          wrong: ask === 'kaç'
            ? [[9 - k, '$B$ herhangi bir rakam olabilir; onu saymadın.'], [(10 - k) * 10, '$C = 0$ durumunu da saydın; $CBA$ üç basamaklı olmalı.'], [(9 - k) * 9, '$B$ sıfır da olabilir: 10 seçenek var.']]
            : [[ask === 'çok' ? 900 + 9 - k : 100 * (k + 1) + 91, '$B$ sadeleştiği için serbesttir; onu da uca göre seç.'], [ask === 'çok' ? all[0] : all[all.length - 1], 'Bu öbür uç.'], [ask === 'çok' ? 990 : 100 * k, 'Bu sayıda $C = 0$ olur; $CBA$ üç basamaklı kalmaz.'], [99 * k, 'Bu verilen fark.']],
          solution: [`$ABC - CBA = 99(A - C) = ${99 * k}$, yani $A - C = ${k}$.`, '$B$ sadeleşti: herhangi bir rakam olabilir. $C$ ise 0 olamaz.', last],
          data: { diff: 99 * k, ask },
        });
      },
    },
    {
      id: 'rakam-kati', title: 'Sayı, rakamları toplamının katı', exam: 'TYT',
      see: '“İki basamaklı sayı, rakamları toplamının $k$ katıdır” cümlesi.',
      move: '$10A + B = k(A + B)$ yaz, $A$’ları ve $B$’leri ayrı tarafa topla. Rakam olma koşuluyla çiftleri dene.',
      trap: 'Tek denklemde iki bilinmeyen var diye bırakma: $A$ ve $B$ yalnız rakam olabilir.',
      make: (rng) => {
        const k = pick(rng, [2, 3, 4, 5, 6, 7, 8]); const all = range(10, 99).filter((n) => n === k * sum(digitsOf(n)));
        const ask = all.length > 1 ? pick(rng, ['toplam', 'büyük']) : 'tek'; const right = ask === 'toplam' ? sum(all) : all[all.length - 1];
        const g = (a, b) => (b ? g(b, a % b) : a); const [p, q] = [10 - k, k - 1]; const d = g(p, q);
        return quiz(rng, {
          stem: `İki basamaklı bir doğal sayı, rakamları toplamının ${k} katına eşittir. ${ask === 'toplam' ? 'Bu koşulu sağlayan sayıların toplamı kaçtır?' : ask === 'büyük' ? 'Bu sayı en çok kaç olabilir?' : 'Bu sayı kaçtır?'}`,
          right, step: 9, valid: (v) => v > 0,
          wrong: [[all[0] === right ? null : all[0], ask === 'toplam' ? 'Yalnız ilk sayıyı buldun; hepsini topla.' : 'Bu en küçüğü.'], [ask === 'toplam' ? all[all.length - 1] : sum(all) === right ? null : sum(all), ask === 'toplam' ? 'Yalnız en büyüğünü yazdın.' : 'Hepsini topladın; bir tanesi soruluyor.'], [k * 9, 'Rakamlar toplamını 9 varsaymışsın.'], [all.length, 'Bu, kaç sayı olduğu; soru başka bir şey istiyor.']],
          solution: [`$10A + B = ${k}(A + B)$ ise $${p}A = ${q}B$${d > 1 ? `, yani $${p / d === 1 ? '' : p / d}A = ${q / d === 1 ? '' : q / d}B$` : ''}.`, `Rakam olan çözümler: ${all.join(', ')}.`, `Cevap ${right}.`],
          data: { k, ask },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0581', stop: 'deger', first: 'Kesri ondalık yaz; onda birler ve yüzde birler basamağındaki rakamların yerini değiştir.', steps: ['$\\dfrac{13}{20} = \\dfrac{65}{100} = 0{,}65$.', 'Onda birler ile yüzde birler yer değişince $0{,}56$.', '$\\dfrac{56}{100} = \\dfrac{14}{25}$.'] },
    { code: 'TYT-0555', stop: 'deger', first: 'Farkları çözümle: ortak basamaklar sadeleşir, geriye rakam farkları kalır.', steps: ['$1BA - 1AB = 9(B - A) = 36$: $B = A + 4$.', '$1CA - 1BA = 10(C - B) = 40$: $C = B + 4 = A + 8$.', '$C$ rakam, $A \\neq 0$: $A = 1$, $B = 5$, $C = 9$.', 'Toplam 15.'] },
    { code: 'TYT-0573', stop: 'takas', first: '$AB + BC = CA - 1$ eşitliğini çözümle; onlar ve birleri ayrı ayrı topla.' },
    { code: 'TYT-0590', stop: 'takas', first: '$11 \\cdot AB = 100A + 10(A + B) + B$. $A + B$ 10’u geçerse elde oluşur.', steps: ['$A + B < 10$ ise sonucun rakamları $A$, $A + B$, $B$. Toplamları $2(A + B)$ çift; 15 olamaz.', '$A + B \\ge 10$ ise elde 1 var: rakamlar $A + 1$, $A + B - 10$, $B$.', '$2(A + B) - 9 = 15$, $A + B = 12$.', 'Deneme: $11 \\cdot 57 = 627$, $6 + 2 + 7 = 15$.'] },
    { code: 'AYT_Sayisal-0006', stop: 'ekle', first: 'Son rakamı başa almayı çözümle: hangi koltuk hangi koltuğa geçiyor?' },
    { code: 'TYT-0653', stop: 'ekle', first: 'Tuşa her basışın sayıya ne yaptığını yaz, sonra sondan başa geri git.' },
    { code: 'TYT-0551', stop: 'kur', first: 'Koşulu soldaki basamaktan başlayarak durumlara ayır.' },
    { code: 'TYT-0567', stop: 'kur', first: '“Sıralı sayı” koşulunu iki sayıya birden uygula; ortak rakam adayları eler.', steps: ['$A7B$: rakamlar $\\{5,6,7\\}$, $\\{6,7,8\\}$ ya da $\\{7,8,9\\}$. $B$ 5, 6, 8 ya da 9.', '$3BC$: rakamlar $\\{1,2,3\\}$, $\\{2,3,4\\}$ ya da $\\{3,4,5\\}$. $B$ 1, 2, 4 ya da 5.', 'Ortak $B = 5$; o zaman $A = 6$, $C = 4$.', '$6 + 5 + 4 = 15$.'] },
    { code: 'AYT_Sayisal-0028', stop: 'kur', first: 'En küçüğü ve en büyüğü soldan kur; asal olmayanı ele.', steps: ['En küçük: $A = 1$, $AB = 13$. $BC$ 31 olsa 1 tekrar eder; 37 olur. Sayı 137.', 'En büyük: $A = 9$, $AB = 97$. $BC$ 79 olsa 9 tekrar eder; 73 olur. Sayı 973.', '$137 + 973 = 1110$.'] },
    { code: 'TYT-0578', first: 'İki satırın toplamını çözümle ve eşitle.' },
    { code: 'TYT-0579', first: '$B^2$ değerlerini sırayla dene; birler ve yüzler rakamının iki yazım sırasını da düşün.', steps: ['$AB1$: $B^2$ sayısının rakamları $A$ ile 1. $B = 9$ ($81$, $A = 8$) ya da $B = 4$ ($16$, $A = 6$).', '$BC4$: $C^2$ sayısının rakamları $B$ ile 4. $C = 7$ ($49$, $B = 9$) ya da $C = 8$ ($64$, $B = 6$).', 'Ortak $B = 9$: $A = 8$, $C = 7$.', '$8 + 9 + 7 = 24$.'] },
    { code: 'AYT_Sayisal-0038', first: 'Birler basamağından elde gelip gelmediğini ayrı ayrı incele.', steps: ['Onlar: $2 + 4 = 6$ çift. Tek olması için birlerden elde 1 gelmeli: 7.', '$A + 3 \\ge 10$ ve birler $A - 7$ tek: $A = 8$, birler 1.', 'Yüzler $5 + B$ tek, 7’den farklı ve tek basamaklı: $B = 4$.', '$528 + 443 = 971$; $A + B = 12$.'] },
    { code: 'AYT_Sayisal-0029', stop: 'deger', first: 'Birler basamağından başla: üç tane $T$’nin toplamı 4 ile bitiyor.', steps: ['$3T$, 4 ile biter: $T = 8$, elde 2.', 'Onlar: $2Y + D + 2$, 2 ile biter; $2Y + D$, 10’un katı.', '$TYT < AYT$ ise $A > 8$: $A = 9$.', 'Yüzler: $8 + 9 + Y$ ile onlardan gelen elde $20$ ediyor. Elde 1 ise $Y = 2$, $D = 6$. Elde 2 olsa $Y = 1$, $D = 18$ çıkar; olmaz.', '$2 \\cdot 6 \\cdot 8 = 96$.'] },
    { code: 'TYT-0559', first: '$10^n - 22$ sayısını yaz: dokuzlar ve en sonda 78.', steps: ['$10^n - 22 = 99 \\dots 978$: $n$ basamaklı, başında $n - 2$ tane 9 var.', '3’e böl: $33 \\dots 326$; başında $n - 2$ tane 3.', 'Rakamların toplamı $3(n - 2) + 2 + 6 = 44$.', '$n - 2 = 12$, $n = 14$.'] },
    { code: 'TYT-0571', first: 'Önce sağ taraf: 71024’te kaç farklı rakam var?', steps: ['71024’te 5 farklı rakam var; soldaki iki sembolün toplamı 5 olacak.', 'Üç basamaklı bir sayıda en çok 3 farklı rakam olur: $5 = 3 + 2$. Yalnız **birinde** rakam tekrar ediyor.', '$3A5$’te tekrar: $A = 3$ ya da $5$. $56A$’da tekrar: $A = 5$ ya da $6$.', '$A = 5$ ikisinde de tekrar yapar, elenir. $3 + 6 = 9$.'] },
    { code: 'TYT-0584', first: 'Asal rakamları yasakla: 2, 3, 5 ve 7. Geriye hangi rakamlar kalıyor?', steps: ['Kalan rakamlar $0, 1, 4, 6, 8, 9$.', 'İki basamaklı bir asal çift olamaz: burada son rakam $1$ ya da $9$.', '1 ile bitenler: $11, 41, 61$ asal; $81 = 9 \\cdot 9$ ve $91 = 7 \\cdot 13$ değil.', '9 ile bitenler: $19, 89$ asal; $49$, $69$ ve $99$ değil.', '$11 + 41 + 61 + 19 + 89 = 221$.'] },
  ],
};
