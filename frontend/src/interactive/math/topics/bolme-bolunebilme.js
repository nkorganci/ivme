import { ek, int, pick, quiz, range, until } from '../make.js';

const sum = (list) => list.reduce((a, b) => a + b, 0);
const digits = range(0, 9);
/** Bölünebilme kuralları: yalnız gereken basamaklara bakar. */
const RULE = { 2: (d) => d.at(-1) % 2 === 0, 5: (d) => d.at(-1) % 5 === 0, 4: (d) => (10 * d.at(-2) + d.at(-1)) % 4 === 0, 3: (d) => sum(d) % 3 === 0, 9: (d) => sum(d) % 9 === 0 };
const PAIRS = { 12: [4, 3], 15: [5, 3], 18: [2, 9], 36: [4, 9], 45: [5, 9] };
const WHY = { 2: 'son rakam çift', 5: 'son rakam 0 ya da 5', 4: 'son iki basamak 4’ün katı', 3: 'rakamlar toplamı 3’ün katı', 9: 'rakamlar toplamı 9’un katı' };
/** base kuvvetlerinin m ile kalanları 1’e dönene kadar. */
const cycle = (base, m) => { const out = [1]; for (let v = base % m; v !== 1 && out.length < 40; v = (v * base) % m) out.push(v); return out; };
const DAYS = ['pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi', 'pazar'];

export default {
  id: 'bolme-bolunebilme',
  scenes: {
    kutu: { title: 'Gruplar ve artanlar', initial: { A: 23, B: 5 } },
    dokuz: { title: 'Dokuzları ayır', initial: { a: 4, b: 3, c: 8, m: 9, t: 0 }, smooth: ['t'] },
    kuyruk: { title: 'Ön kısım ve kuyruk', initial: { front: 73, tail: 14, m: 4, seen: {} } },
    kesisim: { title: 'İki kural birden', initial: { p: 2, q: 3 } },
    saat: { title: 'Kalan saati', initial: { m: 7, base: 2, n: 0 } },
    sema: { title: 'Şema ve şerit', initial: { m: 'tek', B: 6, C: 4, K: 3, n: 1 } },
    duvar: { title: 'Kalanın duvarı', initial: { m: 'sayi', B: 9, y: 4 } },
    esles: { title: 'Her gruba bir artan', initial: { B: 6, k: 3, m: 1, t: 0 }, smooth: ['t'] },
    koli: { title: 'Kutu, koli, açıkta kalan', initial: { k: 1, w: 2, r: 3, m: 10 } },
    kose: { title: 'Kalanlar köşede buluşur', initial: { m: 5, x: 12, y: 8 } },
    bolen: { title: 'Artanı çıkar, bölenleri dene', initial: { A: 47, K: 5, i: 4 } },
    yasak: { title: 'Rakam kutusunda yasak köşe', initial: { i: 0, wall: false } },
    uclar: { title: 'Son iki basamak tablosu', initial: { m: 4, k: 0, odd: false } },
    tamamla: { title: 'Dokuzluk tepsiler', initial: { x: 0, m: 9 } },
    salla: { title: 'Artılar boşlukları doldurur', initial: { a: 5, b: 8, c: 3, t: 0 }, smooth: ['t'] },
    kilit: { title: 'İki kilit, 100 aday', initial: { m: 45, a: false, b: false } },
    parcala: { title: 'Kalanı parçalara dağıt', initial: { m: 36, r: 23 } },
    fark: { title: 'Fark kadar yürü', initial: { r: 6, t: 0, h: 0 } },
    vagon: { title: 'Sayı treni', initial: { n: 3, e: 0, m: 9 } },
    ifade: { title: 'Bölenin katını ekle', initial: { m: 'kare', a: 6, t: 0 }, smooth: ['t'] },
    direk: { title: 'Direkler ve aralıklar', initial: { p: 7, q: 0 } },
    takvim: { title: 'Takvimde yürü', initial: { g: 1, step: 5, k: 4 } },
    kelime: { title: 'Dönen kelime', initial: { w: 0, n: 23 } },
    ipucu: { title: 'Şifre koltukları', initial: { bes: false, tek: false, fark: false, dokuz: false } },
    cokgen: { title: 'Köşelere dağıt', initial: { n: 23, k: 3 } },
    sabit: { title: 'Sabit konuşur, harf susar', initial: { m: 8, n: 2 } },
  },
  stops: [
    {
      id: 'kalan', short: 'Kalan', title: 'Kalan, bir grubu daha dolduramayan artandır',
      scene: 'kutu', setup: { A: 23, B: 5 },
      wonder: {
        say: '23 yumurta 5’erli kutulara konuyor. 4 kutu doluyor, 3 yumurta açıkta kalıyor.',
        ask: '5’erli kutularla dizerken açıkta en çok kaç yumurta kalabilir?',
        options: ['3', '4', '5'], answer: 1,
        why: 'Açıkta 5 yumurta kalsaydı bir kutu daha dolardı. Bu yüzden kalan hep bölenden küçüktür: en çok $5 - 1 = 4$.',
      },
      mission: {
        say: 'Her sütun bir kutu. Dolan kutular yeşil, dolmayan turuncu. Sayıyı ve böleni değiştir.',
        goals: [{ text: 'Bölen **7** olsun; kalanı olabilecek en büyük değere getir.', done: (s) => s.B === 7 && s.A % 7 === 6 }, { text: 'Bölen 7 iken sayıyı bir artır: turuncu kutu ne oldu?', done: (s) => s.B === 7 && s.A > 0 && s.A % 7 === 0 }],
        hints: ['7’lik kutuda turuncu kutunun yalnız bir yeri boş kalsın.', 'Bir tane daha gelince kutu dolar: kalan 0, bölüm 1 artar.'],
        sample: { A: 28, B: 7 },
      },
      story: [
        { say: '23’ü 5’erli kutulara diz: 4 kutu doldu, 3 tane arttı.', set: { A: 23, B: 5 } },
        { say: 'Geri toplarsan $5 \\cdot 4 + 3 = 23$. Her bölme bu eşitliktir.', set: {} },
        { say: 'Bir tane daha: 24. Kutuda tek boş yer var, kalan 4. Bölüm hâlâ 4.', set: { A: 24 } },
        { say: 'Bir tane daha: 25. Kutu doldu, kalan 0’a döndü, bölüm 5 oldu.', set: { A: 25 } },
        { say: 'Harfle: $A = B \\cdot C + K$ ve $0 \\le K < B$. Sorudaki gizli bilgi çoğu zaman bu eşitsizliktir.', set: { A: 23 } },
      ],
      rule: '$$A = B \\cdot C + K \\qquad 0 \\le K < B$$\nBölünen = bölen · bölüm + kalan. Kalan en çok $B - 1$ olur.',
      hook: { icon: '🥚', cue: 'Kalan en çok kaç olabilir?', line: 'Kutu dolarsa kalan kalmaz.', means: 'Kalan bölene ulaşınca bir kutu daha dolar. Bu yüzden kalan bölenden en az 1 küçüktür.' },
      check: (rng) => {
        const C = int(rng, 4, 15);
        if (rng() < 0.5) {
          const B = int(rng, 6, 15);
          return quiz(rng, {
            stem: `Bir doğal sayı ${B} ile bölündüğünde bölüm ${C} oluyor. Bu sayı en **çok** kaçtır?`, right: B * C + B - 1,
            wrong: [[B * C, 'Kalanı 0 aldın; en çok soruluyor.'], [B * C + B, `Kalan ${B} olamaz: bir grup daha dolar, bölüm ${C + 1} olur.`], [B * C + B - 2, 'Kalan bir birim daha artabilir.'], [B * C + C - 1, 'Kalanı bölümle sınırladın; kalan **bölenden** küçüktür.']],
            first: `Eşitliği yaz: $A = ${B} \\cdot ${C} + K$. $K$ en çok kaç olur?`,
            solution: [`$A = ${B} \\cdot ${C} + K$ ve $K < ${B}$.`, `En büyük kalan ${B - 1}: $A = ${B * C} + ${B - 1} = ${B * C + B - 1}$.`], data: { mode: 'enCok', B, C },
          });
        }
        const K = int(rng, 4, 12);
        return quiz(rng, {
          stem: `Bir doğal sayı pozitif bir tam sayıya bölündüğünde bölüm ${C}, kalan ${K} oluyor. Bölünen sayı en **az** kaçtır?`, right: (K + 1) * C + K,
          wrong: [[K * C + K, `Bölen ${K} olursa kalan ${K} olamaz; bölen en az ${K + 1}.`], [(K + 2) * C + K, 'Bölen bir küçük de olabilir.'], [(K + 1) * C, 'Kalanı eklemeyi unuttun.'], [(K + 1) * C + 1, `Kalan ${K} olmalı.`]],
          first: `Kalan ${K} ise bölen en az kaç olabilir?`,
          solution: [`Kalan bölenden küçüktür: bölen en az ${K + 1}.`, `$A = ${K + 1} \\cdot ${C} + ${K} = ${(K + 1) * C + K}$.`], data: { mode: 'enAz', C, K },
        });
      },
    },
    {
      id: 'rakam-toplami', short: '9 ve 3 kuralı', title: 'Dokuzları ayır, geriye rakamlar kalır',
      scene: 'dokuz', setup: { a: 4, b: 3, c: 8, m: 9, t: 0 },
      wonder: {
        say: '438 lira 9 kişiye eşit bölünecek. Biri hiç bölme yapmadan “$4 + 3 + 8 = 15$, 15’ten 9 çıkar: 6 lira artar” dedi. Sonuç doğru.',
        ask: 'Rakamları toplamak neden işe yarıyor?',
        options: ['Rastlantı', '100 ve 10, 9’un bir katından tam 1 fazla', '9 en büyük rakam olduğu için'], answer: 1,
        why: '$100 = 99 + 1$ ve $10 = 9 + 1$. 9’un katları ayrılınca her yüzlükten ve her onluktan 1 küp kalır. Kalan küplerin sayısı rakamlar toplamıdır.',
      },
      mission: {
        say: 'Yeşil kısımlar 9’un katı. **Dokuzları ayır** düğmesi yeşilleri kaldırır, turuncu küpleri 9’arlı dizer.',
        goals: [{ text: 'Dokuzları ayır: kaç turuncu küp kaldı?', done: (s) => s.t > 0.98 }, { text: 'Yalnız onlar basamağını değiştirip $4\\square 8$ sayısını 9’a tam bölünür yap.', done: (s) => s.a === 4 && s.c === 8 && (12 + s.b) % 9 === 0 }],
        hints: ['Düğme sahnenin altında.', '4 ile 8 toplamı 12. 9’un katına ulaşmak için kaç eksik?'],
        sample: { a: 4, b: 6, c: 8, t: 1 },
      },
      story: [
        { say: 'Bir yüzlük: 99 yeşil küp ve 1 turuncu küp. $99 = 9 \\cdot 11$.', set: { a: 1, b: 0, c: 0, t: 0 } },
        { say: 'Bir onluk: 9 yeşil ve 1 turuncu.', set: { a: 1, b: 1, c: 0 } },
        { say: '438’de 4 yüzlük, 3 onluk, 8 küp var. Turuncular: $4 + 3 + 8 = 15$.', set: { a: 4, b: 3, c: 8 } },
        { say: 'Yeşiller 9’a tam bölünür, onları ayır. Kalanı yalnız turuncular belirler.', set: { t: 1 } },
        { say: '15 küp: bir tane 9’luk grup, 6 artan. $438$’in 9 ile kalanı 6.', set: {} },
        { say: '3 için de aynı: 99 ve 9, 3’ün de katıdır. Bu kez 3’erli diz.', set: { m: 3 } },
      ],
      rule: '$$ABC = \\underbrace{99A + 9B}_{\\text{9’un katı}} + (A + B + C)$$\nSayının 9 ile (ve 3 ile) kalanı, **rakamlar toplamının** kalanıdır.',
      hook: { icon: '🧊', cue: '9 kuralı neden rakamlar toplamına bakar?', line: 'Her yüzlük, her onluk geride 1 küp bırakır.', means: '100, 10 ve 1000’in 9 ile kalanı hep 1’dir. Rakam kaçsa o kadar küp kalır.' },
      check: (rng) => {
        const base = [int(rng, 1, 9), int(rng, 0, 9), int(rng, 0, 9)]; const at = int(rng, 1, 3);
        const text = [...base.slice(0, at), 'a', ...base.slice(at)].join(''); const S = sum(base);
        if (rng() < 0.45) {
          const hit = digits.filter((d) => (S + d) % 3 === 0);
          return quiz(rng, {
            stem: `Dört basamaklı $${text}$ sayısı 3 ile tam bölünüyor. $a$ yerine yazılabilecek rakamların **toplamı** kaçtır?`, right: sum(hit), valid: (v) => v > 0,
            wrong: [[sum(digits.filter((d) => (S + d) % 9 === 0)), '9 kuralını kullandın; 3’ün katı yeterli.'], [hit.length, 'Bu, kaç rakam olduğu; toplamları soruluyor.'], [hit[0], 'Yalnız en küçük rakamı aldın.'], [hit.at(-1), 'Yalnız en büyük rakamı aldın.'], [18, null], [12, null], [15, null]],
            first: `Bilinen rakamların toplamı ${S}. Buna $a$ eklenince 3’ün katı olmalı.`,
            solution: [`Rakamlar toplamı $${S} + a$, 3’ün katı olmalı.`, `$a$: ${hit.join(', ')}.`, `Toplam ${sum(hit)}.`], data: { text, m: 3 },
          });
        }
        const a = int(rng, 1, 8); const r = (S + a) % 9;
        return quiz(rng, {
          stem: r ? `Dört basamaklı $${text}$ sayısının 9 ile bölümünden kalan ${r}. $a$ kaçtır?` : `Dört basamaklı $${text}$ sayısı 9 ile tam bölünüyor. $a$ kaçtır?`,
          right: a, valid: (v) => v >= 0 && v <= 9,
          wrong: [[(18 - (S % 9)) % 9, r ? `Sayıyı 9’un katı yaptın; kalan ${r} olmalı.` : null], [r, 'Bu verilen kalan.'], [S % 9, 'Bilinen rakamların kalanını yazdın; $a$’yı bulmalısın.'], [9 - a, 'Eksik ile fazlayı karıştırdın.']],
          first: `Bilinen rakamların toplamı ${S}. $a$ eklenince 9 ile kalan ${r} olmalı.`,
          solution: [`Rakamlar toplamı $${S} + a$.`, `$${S} + a = ${S + a}$ olunca 9 ile kalan ${r}.`, `$a = ${a}$.`], data: { text, m: 9, r },
        });
      },
    },
    {
      id: 'kuyruk', short: '2, 5 ve 4 kuralı', title: 'Ön kısım susar, kuyruk konuşur',
      scene: 'kuyruk', setup: { front: 73, tail: 14, m: 4 },
      wonder: {
        say: '7316 sayısının 4’e bölünüp bölünmediğine bakan bir öğrenci yalnız 16’yı böldü.',
        ask: 'Öndeki 73’ü hiç hesaba katmaması doğru mu?',
        options: ['Hayır, sayının tamamını bölmeli', 'Evet, 7300 zaten 4’ün katı'], answer: 1,
        why: '$100 = 4 \\cdot 25$. Önde kaç tane 100 olursa olsun hepsi 4’e tam bölünür. Kalanı son iki basamak belirler.',
      },
      mission: {
        say: 'Yeşil kısım 100’lüklerden oluşur. Turuncu kuyruk 4’erli dizilir. İki kaydırıcıyı ayrı ayrı oynat.',
        goals: [{ text: '**Ön kısmı** değiştir: kalan değişiyor mu?', done: (s) => !!s.seen.front }, { text: '**Kuyruğu** değiştirip sayıyı 4’e tam bölünür yap.', done: (s) => s.m === 4 && s.tail % 4 === 0 }],
        hints: ['Üstteki kaydırıcıyı oynat ve alttaki noktalara bak.', 'Dolmayan sütun kalmasın: 12, 16, 20…'],
        sample: { front: 73, tail: 16, m: 4 },
      },
      story: [
        { say: '$7314 = 73 \\cdot 100 + 14$.', set: { front: 73, tail: 14, m: 4 } },
        { say: 'Bir yüzlüğü dörde böl: her parça 25. $100 = 4 \\cdot 25$, artan yok.', set: {} },
        { say: 'Ön kısım 20 de olsa 73 de olsa kalan aynı: 14’ün kalanı, 2.', set: { front: 20 } },
        { say: '5 ve 2 için 10’luklar yeter: $10 = 5 \\cdot 2$. Yalnız son rakama bakılır.', set: { front: 73, m: 5 } },
        { say: '8 için 1000’e çıkarsın: $1000 = 8 \\cdot 125$. Son üç basamağa bakılır.', set: { m: 4 } },
      ],
      rule: '- 2 ve 5: **son rakam** ($10 = 2 \\cdot 5$)\n- 4: **son iki** basamak ($100 = 4 \\cdot 25$)\n- 8: **son üç** basamak ($1000 = 8 \\cdot 125$)\n\nKural bölünmeyi de kalanı da verir.',
      hook: { icon: '🐍', cue: '4 kuralında neden son iki basamağa bakılır?', line: '2 → 1 basamak, 4 → 2 basamak, 8 → 3 basamak.', means: '$10$, $100$, $1000$ içinde sırayla bir, iki, üç tane 2 çarpanı vardır. Bölenin 2’leri kaçsa kuyruk o kadar uzundur.' },
      check: (rng) => {
        const [m, text, hit] = until(rng, () => {
          const mm = pick(rng, [4, 4, 8]); const d = [int(rng, 1, 9), int(rng, 0, 9), int(rng, 0, 9), int(rng, 0, 9)]; const at = mm === 4 ? int(rng, 2, 3) : int(rng, 1, 3);
          const tail = (v) => { const e = d.map((x, i) => (i === at ? v : x)); return mm === 4 ? 10 * e[2] + e[3] : 100 * e[1] + 10 * e[2] + e[3]; };
          return [mm, d.map((x, i) => (i === at ? 'a' : x)).join(''), digits.filter((v) => tail(v) % mm === 0)];
        }, ([, , h]) => h.length >= 2);
        return quiz(rng, {
          stem: `Dört basamaklı $${text}$ sayısı ${m} ile tam bölünüyor. $a$ yerine yazılabilecek rakamların **toplamı** kaçtır?`, right: sum(hit), valid: (v) => v > 0,
          wrong: [[hit.length, 'Bu, kaç rakam olduğu; toplamları soruluyor.'], [hit.at(-1), 'Yalnız en büyüğünü aldın.'], [20, 'Bütün çift rakamları toplamışsın; kuyruğu dene.'], [25, 'Bütün tek rakamları toplamışsın; kuyruğu dene.'], [sum(hit) - hit.at(-1), 'Bir rakamı atladın.']],
          first: `${m} için son ${m === 4 ? 'iki' : 'üç'} basamak yeter; öndeki rakamlara bakma.`,
          solution: [`Son ${m === 4 ? 'iki' : 'üç'} basamak: $${text.slice(m === 4 ? -2 : -3)}$. ${ek(m, 'in')} katı olmalı.`, `$a$: ${hit.join(', ')}.`, `Toplam ${sum(hit)}.`], data: { text, m },
        });
      },
    },
    {
      id: 'birlikte', short: '12, 36, 45', title: 'Böleni aralarında asal iki parçaya ayır',
      scene: 'kesisim', setup: { p: 2, q: 3 },
      wonder: {
        say: 'Bir sayı hem 2’ye hem 6’ya tam bölünüyor. Üstelik $2 \\cdot 6 = 12$.',
        ask: 'Bu sayı 12’ye de bölünmek zorunda mı?',
        options: ['Evet, $2 \\cdot 6 = 12$', 'Hayır'], answer: 1,
        why: '18 hem 2’ye hem 6’ya bölünür, 12’ye bölünmez. 6’ya bölünen her sayı zaten 2’ye de bölünür; 2 yeni bilgi vermez. 12 için 3 ile 4 gerekir.',
      },
      mission: {
        say: 'Mavi: birinci sayının katları. Kırmızı: ikincinin katları. Mor: ikisine birden bölünenler.',
        goals: [{ text: 'Mor sayılar tam **12’nin katları** olsun; çarpımı 12 olan çifti bul.', done: (s) => s.p * s.q === 12 && s.p % 2 !== s.q % 2 }, { text: 'Çarpımı yine 12 olan ama işe **yaramayan** çifti bul.', done: (s) => s.p * s.q === 12 && s.p % 2 === 0 && s.q % 2 === 0 }],
        hints: ['Çarpımı 12 olan çiftler: 3 ile 4, 2 ile 6.', '2 ile 6’yı dene: mor sayılar arasında 6 ve 18 de var mı?'],
        sample: { p: 2, q: 6 },
      },
      story: [
        { say: '2’nin katları mavi, 3’ün katları kırmızı. Mor: 6, 12, 18… 6’nın katları.', set: { p: 2, q: 3 } },
        { say: '3 ile 4: mor sayılar 12, 24, 36… Tam 12’nin katları.', set: { p: 3, q: 4 } },
        { say: '2 ile 6: mor sayılar yine 6, 12, 18… 2 zaten 6’nın içinde.', set: { p: 2, q: 6 } },
        { say: '4 ile 9 aralarında asal: ortak çarpanları yok. Mor sayılar 36’nın katları.', set: { p: 4, q: 9 } },
        { say: 'Kural: $m = p \\cdot q$ ve $p$ ile $q$ aralarında asalsa, $m$’ye bölünmek iki kuralı birlikte sağlamaktır.', set: {} },
      ],
      rule: '- $12 = 3 \\cdot 4$, $15 = 3 \\cdot 5$, $18 = 2 \\cdot 9$\n- $36 = 4 \\cdot 9$, $45 = 5 \\cdot 9$, $72 = 8 \\cdot 9$\n\nParçalar **aralarında asal** olmalı. Önce son basamağa bakan kural, sonra rakamlar toplamı.',
      hook: { icon: '🔐', cue: '36’ya bölünme nasıl denetlenir?', line: 'İki farklı kilit iste; aynı kilidin iki kopyası bir işe yaramaz.', means: '4 ile 9 farklı bilgi ister. 6 ile 6 ya da 3 ile 12 aynı çarpanı tekrar sorar.' },
      check: (rng) => {
        const [m, d, all] = until(rng, () => { const mm = Number(pick(rng, Object.keys(PAIRS))); const e = [int(rng, 1, 9), int(rng, 0, 9)]; const [p, q] = PAIRS[mm]; return [mm, e, digits.flatMap((a) => digits.map((b) => [a, b])).filter(([a, b]) => { const n = [e[0], a, e[1], b]; return RULE[p](n) && RULE[q](n); })]; }, ([, , l]) => l.length >= 2 && l.length <= 9 && new Set(l.map(sum)).size > 1);
        const [p, q] = PAIRS[m]; const big = rng() < 0.6; const sums = all.map(sum); const right = Math[big ? 'max' : 'min'](...sums);
        return quiz(rng, {
          stem: `Dört basamaklı $${d[0]}a${d[1]}b$ sayısı ${m} ile tam bölünüyor. $a + b$ toplamı en **${big ? 'çok' : 'az'}** kaçtır?`, right, valid: (v) => v >= 0 && v <= 18,
          wrong: [[big ? Math.min(...sums) : Math.max(...sums), 'Bu öbür uç.'], [sums.find((v) => v !== right), 'Koşula uyuyor ama uç değer değil.'], [big ? right + (q === 9 ? 9 : 3) : right + (q === 9 ? 9 : 3), `${p} kuralını da sağla.`], [big ? 18 : 0, 'Rakamları serbest seçemezsin; iki kural birden geçerli.']],
          first: `$${m} = ${p} \\cdot ${q}$. Önce $b$’yi ${p} kuralıyla daralt.`,
          solution: [`${p} kuralı: ${WHY[p]}. $b$: ${[...new Set(all.map(([, b]) => b))].join(', ')}.`, `${q} kuralı: ${WHY[q]}. Uyan $(a, b)$ çiftleri: ${all.map(([a, b]) => `$(${a}, ${b})$`).join(', ')}.`, `En ${big ? 'büyük' : 'küçük'} toplam ${right}.`],
          data: { d, m, big },
        });
      },
    },
    {
      id: 'saat', short: 'Kalan saati', title: 'Kalanlar saat gibi döner',
      scene: 'saat', setup: { m: 7, base: 2, n: 0 },
      wonder: {
        say: 'Saat 9 iken 5 saat sonrası 14 değil 2’dir: tam tur atılır, kalan okunur.',
        ask: '$2^{20}$ sayısının 7 ile bölümünden kalanı bulmak için $2^{20}$’yi hesaplamak gerekir mi?',
        options: ['Evet, başka yolu yok', 'Hayır, kalanlar bir turda döner'], answer: 1,
        why: '2’nin kuvvetleri 7’ye bölününce kalanlar $1, 2, 4, 1, 2, 4, \\dots$ diye döner. $20 = 3 \\cdot 6 + 2$ olduğu için kalan, 2. adımdaki gibi 4’tür.',
      },
      mission: {
        say: 'Her adımda sayı tabanla çarpılır; saatte yalnız kalan görünür. Üssü birer birer artır.',
        goals: [{ text: 'Taban 2, bölen 7: kalan ilk kez yeniden **1** olunca dur.', done: (s) => s.m === 7 && s.base === 2 && s.n === 3 }, { text: 'Taban 3, bölen 5: kalan ilk kez yeniden **1** olunca dur.', done: (s) => s.m === 5 && s.base === 3 && s.n === 4 }],
        hints: ['1 → 2 → 4 → ? Sıradaki kalan $4 \\cdot 2 = 8$, yani 1.', '3’ün kuvvetleri: 3, 9, 27, 81. 5 ile kalanlarına bak.'],
        sample: { m: 5, base: 3, n: 4 },
      },
      story: [
        { say: '$2^0 = 1$. Saat 7 dilimli; ibre 1’de.', set: { m: 7, base: 2, n: 0 } },
        { say: '2 ile çarp: $2$. Bir daha: $4$.', set: { n: 2 } },
        { say: 'Bir daha: $8 = 7 + 1$. Tam tur gitti, kalan 1.', set: { n: 3 } },
        { say: 'Başa döndük: bundan sonra aynı üç kalan sırayla gelir. Tur uzunluğu 3.', set: { n: 9 } },
        { say: '$2^{20}$ için üssü 3’e böl: $20 = 3 \\cdot 6 + 2$. Altı tam tur boşa, 2 adım kaldı: kalan 4.', set: { n: 11 } },
        { say: 'Aynı düşünce işlemde de geçerli: sayının yerine **kalanını** koy, sonucu yine böl.', set: {} },
      ],
      rule: '1. Kuvvetlerin kalanını 1 çıkana kadar yaz: tur uzunluğu $k$.\n2. Üssü $k$’ye böl, kalan üssü al.\n\nToplama ve çarpmada sayıların yerine kalanlarını koyabilirsin.',
      hook: { icon: '🕒', cue: 'Çok büyük bir kuvvetin kalanı nasıl bulunur?', line: 'Tam turları at, artan adımları yürü.', means: 'Kalan 1’e dönünce dizi baştan başlar. Üssün tur uzunluğuna bölümünden kalan, saatte kaç adım yürüneceğini söyler.' },
      check: (rng) => {
        const [base, m] = until(rng, () => [int(rng, 2, 9), pick(rng, [5, 7, 9, 10, 11, 13])], ([b, d]) => { const c = cycle(b, d); return b % d > 1 && c.length > 2 && c.length < 13; });
        const c = cycle(base, m); const k = c.length; const n = int(rng, 20, 120); const right = c[n % k];
        return quiz(rng, {
          stem: `$${base}^{${n}}$ sayısının ${m} ile bölümünden kalan kaçtır?`, right, valid: (v) => v >= 0 && v < m,
          wrong: [[c[(n + 1) % k], 'Bir adım fazla yürüdün.'], [c[(n + k - 1) % k], 'Bir adım eksik yürüdün.'], [n % k, 'Bu, kalan üs; tabanın o kuvvetinin kalanını almalısın.'], [base % m, `Üssün ${k} ile kalanı 1 değil.`], [0, `${base} ile ${m} aralarında asal: kalan 0 olamaz.`], [1, `Üs ${ek(k, 'in')} katı olsaydı kalan 1 olurdu.`]],
          first: `${ek(base, 'in')} kuvvetlerinin ${m} ile kalanlarını 1 çıkana kadar yaz.`,
          solution: [`Kalanlar: ${c.join(', ')}, sonra yine 1. Tur uzunluğu ${k}.`, `$${n} = ${k} \\cdot ${Math.floor(n / k)} + ${n % k}$.`, `Kalan, $${base}^{${n % k}}$ ile aynı: ${right}.`],
          lab: m <= 11 ? { scene: 'saat', state: { m, base, n: Math.min(13, k) } } : undefined, data: { base, m, n },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'bolum-kalan', title: 'Bölüm ile kalan arasında bağ var', exam: 'TYT',
      see: '“Bölüm, kalanın 3 katıdır” gibi bir cümle.',
      move: 'Kalana $k$ de, bölümü $k$ ile yaz: $A = B \\cdot (3k) + k$. Sonra $k < B$ sınırını kullan.',
      trap: 'Sınır bölüm için değil **kalan** için geçerli: $k$ en çok $B - 1$.',
      make: (rng) => {
        const B = int(rng, 5, 12); const t = int(rng, 2, 5); const big = rng() < 0.6; const k = big ? B - 1 : 1; const right = (B * t + 1) * k;
        return quiz(rng, {
          stem: `Pozitif bir tam sayı ${B} ile bölündüğünde bölüm, kalanın ${t} katı oluyor. ${big ? 'Bu sayı en **çok** kaçtır?' : 'Kalan sıfırdan farklı olduğuna göre bu sayı en **az** kaçtır?'}`, right, step: B * t + 1, valid: (v) => v > 0,
          wrong: [[(B * t + 1) * B, `Kalan ${B} olamaz.`], [big ? (B + t) * k : B + t, 'Bölümü kalanla topladın; $A = B \\cdot C + K$ eşitliğini kur.'], [B * t * k, 'Kalanı eklemeyi unuttun.'], [big ? B * (B - 1) + (B - 1) : 2 * (B * t + 1), 'Bağı yeniden yaz: bölüm = kalanın katı.']],
          solution: [`Kalan $k$ olsun; bölüm $${t}k$. $A = ${B} \\cdot ${t}k + k = ${B * t + 1}k$.`, `$k$ en ${big ? `çok ${B - 1}` : 'az 1'}.`, `$A = ${B * t + 1} \\cdot ${k} = ${right}$.`], data: { B, t, big },
        });
      },
    },
    {
      id: 'kalan-islem', title: 'Kalanı verilen sayılarla işlem', exam: 'TYT · AYT',
      see: '“$x$’in 7 ile kalanı 3, $y$’nin kalanı 5; $x^2 + y$’nin kalanı kaç?”',
      move: 'Harflerin yerine kalanlarını koy, işlemi yap, sonucu yine 7’ye böl.',
      trap: 'Çıkarmada sonuç eksi çıkarsa bölenin katını ekle: $-2$ yerine $5$.',
      make: (rng) => {
        const m = pick(rng, [5, 6, 7, 8, 9]); const r = int(rng, 2, m - 1); const s = int(rng, 1, m - 1);
        const [text, f] = pick(rng, [['x^{2} + y', (x, y) => x * x + y], ['x \\cdot y + 2', (x, y) => x * y + 2], ['2x + 3y', (x, y) => 2 * x + 3 * y], ['x^{2} + y^{2}', (x, y) => x * x + y * y], ['3x - y', (x, y) => 3 * x - y], ['x \\cdot y - x', (x, y) => x * y - x]]);
        const raw = f(r, s); const right = ((raw % m) + m) % m;
        return quiz(rng, {
          stem: `$x$ sayısının ${m} ile bölümünden kalan ${r}, $y$ sayısının ${m} ile bölümünden kalan ${s}. $${text}$ sayısının ${m} ile bölümünden kalan kaçtır?`, right, valid: (v) => v >= 0 && v < m,
          wrong: [[(r + s) % m, 'Yalnız kalanları topladın; verilen işlemi yap.'], [(r * s) % m, 'Yalnız kalanları çarptın.'], [r, 'Bu $x$’in kalanı.'], [s, 'Bu $y$’nin kalanı.'], [(right + 1) % m, null], [(right + 2) % m, null], [(right + 3) % m, null]],
          solution: [`$x$ yerine ${r}, $y$ yerine ${s} koy: sonuç ${String(raw).replace('-', '−')}.`, raw >= 0 ? `$${raw} = ${m} \\cdot ${Math.floor(raw / m)} + ${right}$.` : `Eksi çıktı; ${ek(m, 'in')} katını ekle: ${right}.`, `Kalan ${right}.`], data: { text, m, r, s },
        });
      },
    },
    {
      id: 'art-arda', title: 'Bölüm bir daha bölünüyor', exam: 'TYT',
      see: 'Bir sayı bölünüyor, çıkan **bölüm** yeniden bölünüyor; baştaki sayının kalanı soruluyor.',
      move: 'İki eşitlik yaz, ikinciyi birinciye koy: $N = m(nt + s) + r$.',
      trap: 'İkinci kalan da $m$ ile çarpılır; kalanları doğrudan toplama.',
      make: (rng) => {
        const m = int(rng, 3, 8); const n = int(rng, 3, 8); const r = int(rng, 1, m - 1); const s = int(rng, 1, n - 1); const right = m * s + r;
        return quiz(rng, {
          stem: `Bir $N$ sayısı ${m} ile bölündüğünde bölüm $M$, kalan ${r} oluyor. $M$ sayısı ${n} ile bölündüğünde kalan ${s}. $N$ sayısının ${m * n} ile bölümünden kalan kaçtır?`, right, valid: (v) => v >= 0 && v < m * n,
          wrong: [[r + s, `İkinci kalan da ${m} ile çarpılmalı.`], [n * r + s, 'Eşitlikleri ters sırada yerine koydun.'], [r * s, 'Kalanlar çarpılmaz.'], [m * s, 'Birinci kalanı eklemeyi unuttun.']],
          solution: [`$N = ${m}M + ${r}$ ve $M = ${n}t + ${s}$.`, `$N = ${m}(${n}t + ${s}) + ${r} = ${m * n}t + ${right}$.`, `Kalan ${right}.`], data: { m, n, r, s },
        });
      },
    },
    {
      id: 'gun', title: 'Kaç gün sonra hangi gün?', exam: 'TYT',
      see: 'Haftanın günü, nöbet sırası, ışık sırası: belli sayıda adımda başa dönen bir dizi.',
      move: 'Adım sayısını tur uzunluğuna böl; kalan kadar ilerle (ya da geri git).',
      trap: 'Bugün 0. gündür. Kalan 0 ise yine bugünkü güne gelirsin.',
      make: (rng) => {
        const d = int(rng, 0, 6); const n = int(rng, 40, 400); const back = rng() < 0.35; const r = n % 7; const at = (k) => DAYS[(((d + k) % 7) + 7) % 7]; const right = at(back ? -r : r);
        return quiz(rng, {
          stem: `Bugün günlerden ${DAYS[d]}. ${n} gün ${back ? 'önce' : 'sonra'} hangi gün${back ? 'dü' : 'dür'}?`, right,
          wrong: [[at(back ? r : -r), 'Ters yöne yürüdün.'], [at((back ? -r : r) + 1), 'Bir gün kaydı: bugün 0. gündür.'], [at((back ? -r : r) - 1), 'Bir gün kaydı: bugün 0. gündür.'], [at((back ? -r : r) + 2), 'Bölmeyi yeniden kontrol et.'], [at((back ? -r : r) + 3), 'Bölmeyi yeniden kontrol et.']],
          solution: [`$${n} = 7 \\cdot ${Math.floor(n / 7)} + ${r}$: ${Math.floor(n / 7)} hafta boşa, ${r} gün kaldı.`, `${DAYS[d]} gününden ${r} gün ${back ? 'geri' : 'ileri'}: **${right}**.`], data: { d, n, back },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0600', stop: 'kalan', first: '49’u 9’a böl; $m$ sayısında bölüm ile kalan yer değiştiriyor.', steps: ['$49 = 9 \\cdot 5 + 4$: bölüm 5, kalan 4.', '$m$ için bölüm 4, kalan 5.', '$m = 9 \\cdot 4 + 5 = 41$.'] },
    { code: 'AYT_Sayisal-0014', stop: 'kalan', first: 'İki sayıyı çözümle, sonra $A = B \\cdot C + K$ eşitliğine koy.' },
    { code: 'TYT-0597', stop: 'rakam-toplami', first: 'Kat ilişkisi aday üretir; 3 kuralı (rakamlar toplamı) adayları eler.' },
    { code: 'TYT-0599', stop: 'rakam-toplami', first: 'Ortak kalan 5’ten küçüktür. 9 ile kalanı rakamlar toplamından yaz.' },
    { code: 'AYT_Sayisal-0005', stop: 'kuyruk', first: 'Sırayla: 5 kuralı $B$’yi, 4 kuralı $C$’yi, 9 kuralı $A$’yı verir.', steps: ['$CAB$ 5’e bölünüyor, $B \\neq 0$: $B = 5$.', '$ABC$ 4’e bölünüyor: son iki basamak 52 ya da 56, $C = 2$ ya da 6.', '$BCA$: $5 + C + A$ 9’un katı. $C = 2$ ise $A = 2$, aynı rakam olmaz. $C = 6$ ise $A = 7$.', '$7 \\cdot 5 \\cdot 6 = 210$.'] },
    { code: 'TYT-0593', stop: 'birlikte', first: 'Hangi sayının 5’e bölündüğü söylenmiyor: iki duruma ayır. $12 = 3 \\cdot 4$.' },
    { code: 'TYT-0594', stop: 'birlikte', first: '$30 = 2 \\cdot 3 \\cdot 5$. Her asal için iki çarpandan hangisinin bölündüğünü sor.' },
    { code: 'TYT-0596', stop: 'saat', first: 'Etiketler 4’lük ve 3’lük döngüde; 175’in kalanlarına bak.', steps: ['Birinci makine 4’te bir tekrar eder: normal, normal, dar, dar. $175 = 4 \\cdot 43 + 3$: üçüncü, DAR.', 'İkinci makine 3’te bir tekrar eder: S, M, L. $175 = 3 \\cdot 58 + 1$: birinci, S.', 'DAR KESİM, S.'] },
    { code: 'AYT_Sayisal-0003', stop: 'saat', first: 'Pas her seferinde 3 kişi atlıyor: 5 kişilik bir saat düşün.', steps: ['Ali 0, Büşra 1, Cem 2, Deniz 3, Ekin 4 olsun. Her pas 3 ekler, 5’te başa döner.', '$99 \\cdot 3 = 297 = 5 \\cdot 59 + 2$.', '2 numara Cem.'] },
    { code: 'TYT-0595', first: '11 kuralı hangi sayının 11’e bölündüğünü seçtirir; öbürü için $12 = 3 \\cdot 4$.', steps: ['$ABB$ için $A - B + B = A$: 11’e bölünemez. 11’e bölünen $BAB$, 12’ye bölünen $ABB$.', '$ABB$ 4’e bölünüyor: $BB$ 44 ya da 88.', '$BAB$: $2B - A$ 0 ya da 11. $B = 4$ ise $A = 8$; $B = 8$ ise $A = 5$.', '3 kuralı: 844’te toplam 16, olmaz; 588’de 21, olur. $A + B = 13$.'] },
    { code: 'AYT_Sayisal-0027', first: '$20 = 4 \\cdot 5$, $18 = 2 \\cdot 9$, $15 = 3 \\cdot 5$: her ayrışımın kuralını aynı rakamlara uygula.', steps: ['$ABCD$ 20’ye bölünüyor: $D = 0$, $C$ çift.', '$C0A$ 15’e bölünüyor: $A$ 0 ya da 5; ilk basamak 0 olamaz, $A = 5$. $C + 5$ 3’ün katı ve $C$ çift: $C = 4$.', '$50B$ 18’e bölünüyor: $B$ çift, $5 + B$ 9’un katı: $B = 4$.', '$5 + 4 + 4 + 0 = 13$.'] },
    { code: 'TYT-0592', first: 'Yüzler basamağından başla; onlar rakamı öbür ikisini bölmeli.' },
    { code: 'TYT-0548', first: 'Bölümlerin tam kısımlarını eşitle, aralıkları kesiştir.', steps: ['$\\dfrac{19}{4} = 4{,}75$: tam kısım 4.', 'Altıgen: $24 \\le AB < 30$. Beşgen: $20 \\le AB < 25$.', 'Ortak sayı 24; $A + B = 6$.'] },
    { code: 'TYT-0601', first: 'Tanımı eşitliğe çevir: $100 - 1$ sayısının bölenleri aranıyor.', steps: ['$k$ tane $n$-genin $kn$ kenarı var; yan yana gelince $k - 1$ kenar ortaklaşır: $kn - (k - 1) = k(n - 1) + 1$.', 'Örnek: $3 \\cdot 6 + 1 = 19$, tutuyor.', '$k(n - 1) = 99$: $n - 1$, 99’u bölmeli.', '$n - 1$ üçgende 2, karede 3, beşgende 4, altıgende 5, sekizgende 7. Yalnız 3 böler: 33 kare.'] },
    { code: 'AYT_Sayisal-0041', first: 'Üç koşulu ayrı ayrı yaz, sonra kesiştir: 11 kuralı, rakam çarpımı, rakam toplamı.', steps: ['Sayı $ABC$ olsun. Rakamlar toplamı 13 ya da 26.', '11 kuralı: $A + C - B$ 0 ya da 11. Toplam 13 için yalnız 11 uyar: $B = 1$, $A + C = 12$. 26’da uygun rakam çıkmaz.', '$A \\cdot C$ 12’nin katı: 27, 32, 35 olmaz; $6 \\cdot 6 = 36$ olur.', 'Sayı 616, çarpım 36.'] },
    { code: 'AYT_Sayisal-0030', first: '$25!$ içinde $23!$ çarpanını ayır; kalanın bölenden küçük olduğunu unutma.', steps: ['$25! = 25 \\cdot 24 \\cdot 23! = 600 \\cdot 23!$.', '$600 \\cdot 23! = 600(23! - a) + 600a$.', '$600a$ bölenden küçük; kalan odur: $600a = 3600$.', '$a = 6$.'] },
    { code: 'TYT-0543', stop: 'rakam-toplami', first: '$333 \\dots 3$ sayısı 9’a tam bölünüyor. En az kaç tane 3 gerekir?', steps: ['9’a bölünmesi için rakamlarının toplamı 9’un katı olmalı: en az üç tane 3.', '$n = 333 \\div 9 = 37$.', 'Rakamlarının toplamı $3 + 7 = 10$.'] },
    { code: 'AYT_Sayisal-0002', first: 'Üç durum aç: $n$ yalnız 2’ye, yalnız 3’e ya da ikisine birden bölünüyor.', steps: ['Yalnız 2’ye: $\\dfrac{n}{2} = 10$, $n = 20$. 3’e bölünmez; uyar.', 'Yalnız 3’e: $\\dfrac{n}{3} = 10$, $n = 30$. Ama 30, 2’ye de bölünür; uymaz.', 'İkisine de: $\\dfrac{n}{2} + \\dfrac{n}{3} = \\dfrac{5n}{6} = 10$, $n = 12$; uyar.', '$20 + 12 = 32$.'] },
  ],
};
