import { gcd, int, lcm, pick, quiz, range, rat, tex, until } from '../make.js';

/** 12 tuğlalık duvarda birlikte bitirme süresi. */
const together = (s) => 12 / (12 / s.a + 12 / s.b);
const near = (a, b) => Math.abs(a - b) < 1e-9;
const whole = (v) => (Number.isInteger(v) ? v : undefined);
/** Birlikte süresi tam sayı olan (a, b, t) üçlüleri. */
const PAIRS = range(3, 40).flatMap((a) => range(a + 1, 60).filter((b) => (a * b) % (a + b) === 0).map((b) => [a, b, (a * b) / (a + b)])).filter(([, , t]) => t >= 2);
const TRIOS = range(4, 24).flatMap((a) => range(a + 1, 30).flatMap((b) => range(b + 1, 60).map((c) => [a, b, c, (a * b * c) / (a * b + b * c + a * c)]))).filter(([, , , t]) => Number.isInteger(t) && t >= 2);
/** Musluk a saatte doldurur, delik b saatte boşaltır (a < b): dolma süresi tam. */
const FLOWS = range(2, 24).flatMap((a) => range(a + 1, 60).filter((b) => (a * b) % (b - a) === 0).map((b) => [a, b, (a * b) / (b - a)])).filter(([a, , t]) => t <= 60 && t > a);

export default {
  id: 'yas-isci-problemleri',
  scenes: {
    yaslar: { title: 'Baba ile çocuk', initial: { t: 0 } },
    mumlar: { title: 'Üç kardeşin mumları', initial: { t: 0 } },
    duvar: { title: '12 tuğlalık duvar', initial: { a: 12, b: 6, day: 0 }, smooth: ['day'] },
    havuz: { title: 'Musluk ve delik', initial: { a: 3, b: 6, t: 0 }, smooth: ['t'] },
  },
  stops: [
    {
      id: 'yas-farki', short: 'Yaş farkı', title: 'Fark kilitli, kat kayar',
      scene: 'yaslar', setup: { t: 0 },
      wonder: {
        say: 'Baba 40, çocuk 12 yaşında.',
        ask: 'Kaç yıl sonra babanın yaşı çocuğun yaşının 2 katı olur?',
        options: ['8', '16', '28'], answer: 1,
        why: '8 desek çocuk 20 olur ama baba da 48 olur. Fark hep 28’dir; baba 2 kat olduğunda bu fark çocuğun yaşına eşittir. Çocuk 28 olur: 16 yıl sonra.',
      },
      mission: {
        say: 'Yılları kaydır. Turuncu parça aradaki fark. Babanın çubuğuna kaç “çocuk” sığdığına bak.',
        goals: [{ text: 'Baba çocuğun tam **3** katı olsun.', done: (s) => s.t === 2 }, { text: 'Baba çocuğun tam **2** katı olsun.', done: (s) => s.t === 16 }],
        hints: ['3 katı ise fark 28, iki çocuk eder.', '2 katı ise fark 28, bir çocuk eder.'],
        sample: { t: 16 },
      },
      story: [
        { say: 'Bugün 40 ve 12. Fark 28.', set: { t: 0 } },
        { say: '10 yıl geçti: ikisi de 10 büyüdü. Fark yine 28.', set: { t: 10 } },
        { say: 'Baba 2 kat olunca çubuğu iki “çocuk” uzunluğunda: fark = çocuk = 28.', set: { t: 16 } },
        { say: '3 kat olduğunda fark iki “çocuk”: çocuk $28 \\div 2 = 14$ yaşında.', set: { t: 2 } },
        { say: 'Denklemle: $40 + t = 2(12 + t)$, $t = 16$. İki yana da $t$ eklenir.', set: { t: 16 } },
      ],
      rule: '- İki kişinin yaş **farkı** hiç değişmez.\n- $t$ yıl sonra herkese $+t$, $t$ yıl önce herkese $-t$.\n- Büyük, küçüğün $n$ katı olduğunda: küçük $= \\dfrac{\\text{fark}}{n - 1}$.\n- “Kardeşi onun yaşına geldiğinde” demek, fark kadar yıl geçti demektir.',
      hook: { icon: '🔒', cue: 'Yaş sorusunda hiç değişmeyen ne?', line: 'Fark kilitli, kat kayar.', means: 'Her yıl ikisi de 1 büyür; aradaki fark aynı kalır. Aynı fark büyüyen yaşların yanında küçüldüğü için kat azalır.' },
      check: (rng) => {
        const kind = pick(rng, ['sonra', 'once', 'gelince']);
        if (kind === 'gelince') {
          const [A, B] = until(rng, () => [int(rng, 9, 24), int(rng, 3, 20)], ([x, y]) => x - y >= 2 && x - y <= 9); const d = A - B; const right = 2 * A + d;
          return quiz(rng, {
            stem: `Ece ${A}, kardeşi Mert ${B} yaşındadır. Mert, Ece’nin bugünkü yaşına geldiğinde ikisinin yaşları toplamı kaç olur?`, right, valid: (v) => v > 0,
            wrong: [[2 * A, 'O sırada Ece de büyür.'], [A + B, 'Bu bugünkü toplam.'], [A + d, 'Bu yalnız Ece’nin o günkü yaşı.'], [A + B + d, `İkisi de ${d} yıl büyür.`]],
            first: 'Kaç yıl geçer? Yaş farkı kadar.', solution: [`Fark ${d}: Mert ${A} olana kadar ${d} yıl geçer.`, `Ece $${A} + ${d} = ${A + d}$ olur.`, `$${A} + ${A + d} = ${right}$.`], data: { kind, A, B },
          });
        }
        const later = kind === 'sonra'; const [b, c, n, t] = until(rng, () => { const [x, y, m] = [int(rng, 27, 60), int(rng, 3, 30), int(rng, 2, 6)]; return [x, y, m, (later ? x - m * y : m * y - x) / (m - 1)]; }, ([x, y, , s]) => Number.isInteger(s) && s >= 2 && s <= 30 && x - y >= 20 && (later || y - s >= 1));
        return quiz(rng, {
          stem: `Bir baba ${b}, çocuğu ${c} yaşındadır. Kaç yıl ${later ? 'sonra babanın yaşı, çocuğunun yaşının' : 'önce babanın yaşı, çocuğunun yaşının'} ${n} katı${later ? ' olur' : 'ydı'}?`, right: t, valid: (v) => v > 0,
          wrong: [[whole(Math.abs(b / n - c)), 'Yalnız çocuğun yaşını değiştirdin; baba da değişir.'], [(b - c) / (n - 1), 'Bu, o yıl çocuğun yaşı.'], [b - c, 'Bu yaş farkı.'], [t + 1, null]],
          first: 'Farkı bul: o yıl fark, çocuğun yaşının $n - 1$ katıdır.',
          solution: [`Fark $${b} - ${c} = ${b - c}$.`, `O yıl fark ${n - 1} çocuk eder: çocuk $${b - c} \\div ${n - 1} = ${(b - c) / (n - 1)}$ yaşında.`, `$${later ? `${(b - c) / (n - 1)} - ${c}` : `${c} - ${(b - c) / (n - 1)}`} = ${t}$ yıl.`], lab: b === 40 && c === 12 ? { scene: 'yaslar', state: { t: 0 } } : undefined, data: { kind, b, c, n },
        });
      },
    },
    {
      id: 'toplam', short: 'Yaşlar toplamı', title: 'Her yıl kişi sayısı kadar mum eklenir',
      scene: 'mumlar', setup: { t: 0 },
      wonder: {
        say: 'Üç kardeş 9, 5 ve 2 yaşında. Yaşları toplamı 16.',
        ask: '4 yıl önce yaşları toplamı kaçtı?',
        options: ['4', '6', '12'], answer: 1,
        why: 'En küçük 2 yaşında; 4 yıl önce yoktu. Öbür ikisi $9 - 4 = 5$ ve $5 - 4 = 1$ yaşındaydı: toplam 6.',
      },
      mission: {
        say: 'Her kare bir yaş, bir mum. Yılı ileri ve geri kaydır.',
        goals: [{ text: 'Yaşlar toplamı **28** olsun.', done: (s) => s.t === 4 }, { text: 'Yaşlar toplamı **6** olsun.', done: (s) => s.t === -4 }],
        hints: ['Her yıl 3 mum eklenir; 12 mum gerek.', 'Geriye git. En küçüğün doğduğu yıla dikkat et.'],
        sample: { t: -4 },
      },
      story: [
        { say: 'Bugün 9, 5, 2: toplam 16 mum.', set: { t: 0 } },
        { say: 'Bir yıl geçince herkese bir mum: $16 + 3 = 19$.', set: { t: 1 } },
        { say: '4 yıl sonra $16 + 3 \\cdot 4 = 28$.', set: { t: 4 } },
        { say: '2 yıl önce $16 - 3 \\cdot 2 = 10$. En küçük yeni doğmuş, 0 yaşında.', set: { t: -2 } },
        { say: '4 yıl önce o yoktu. $16 - 12 = 4$ yanlış; doğrusu $5 + 1 = 6$.', set: { t: -4 } },
      ],
      rule: '$n$ kişinin yaşları toplamı $t$ yıl sonra $n \\cdot t$ artar.\n\n$t$ yıl önce $n \\cdot t$ azalır, ama yalnız **herkes doğmuşsa**. Doğmamış kişiyi hesaptan çıkar.\n\nOrtalama verilirse önce toplama çevir: toplam = kişi · ortalama.',
      hook: { icon: '🎂', cue: '$n$ kişinin yaş toplamı bir yılda ne kadar artar?', line: 'Herkese bir mum.', means: 'Bir yılda her pastaya bir mum eklenir; toplam kişi sayısı kadar artar. Pastası olmayana (doğmayana) mum konmaz.' },
      check: (rng) => {
        const kind = pick(rng, ['sonra', 'zaman', 'dogmamis', 'kisi']);
        if (kind === 'dogmamis') {
          const [x, y, z, t] = until(rng, () => [int(rng, 9, 20), int(rng, 6, 15), int(rng, 1, 6), int(rng, 3, 10)], ([a, b, c, d]) => a > b && b > d && d > c); const right = x + y - 2 * t;
          return quiz(rng, {
            stem: `Üç kardeş ${x}, ${y} ve ${z} yaşındadır. ${t} yıl önce doğmuş olan kardeşlerin yaşları toplamı kaçtı?`, right, valid: (v) => v >= 0,
            wrong: [[x + y + z - 3 * t, `${z} yaşındaki kardeş ${t} yıl önce doğmamıştı.`], [x + y - t, 'İki kardeşin ikisi de küçülür.'], [x + y + z - t, 'Her kardeşten ayrı ayrı çıkarılır.'], [right + 1, null]],
            first: `${t} yıl önce kim doğmuştu?`, solution: [`${z} yaşındaki kardeş o zaman yoktu.`, `$${x} - ${t} = ${x - t}$, $${y} - ${t} = ${y - t}$.`, `Toplam ${right}.`], data: { kind, x, y, z, t },
          });
        }
        const [n, S, t] = [int(rng, 3, 7), int(rng, 40, 160), int(rng, 2, 12)]; const S2 = S + n * t; const right = kind === 'sonra' ? S2 : kind === 'zaman' ? t : n;
        return quiz(rng, {
          stem: kind === 'sonra' ? `${n} kişilik bir ailede yaşlar toplamı ${S}. ${t} yıl sonra aynı kişilerin yaşları toplamı kaç olur?` : kind === 'zaman' ? `${n} kişilik bir grubun yaşları toplamı ${S}. Aynı grubun yaşları toplamı kaç yıl sonra ${S2} olur?` : `Bir arkadaş grubunun bugünkü yaşları toplamı ${S}, ${t} yıl sonraki yaşları toplamı ${S2}. Grupta kaç kişi vardır?`, right, valid: (v) => v > 0,
          wrong: kind === 'sonra' ? [[S + t, `Her kişi ${t} yıl büyür; ${n} kez ekle.`], [S + n, null], [S + n * (t - 1), null], [S + n * (t + 1), null]] : [[S2 - S, `Bu toplam artış; ${kind === 'zaman' ? 'kişi sayısına' : 'yıla'} böl.`], [kind === 'zaman' ? n : t, null], [right + 1, null], [right - 1, null]],
          first: `Bir yılda toplam kaç artar?`, solution: kind === 'sonra' ? [`Her yıl ${n} artar.`, `$${S} + ${n} \\cdot ${t} = ${S2}$.`] : [`Artış $${S2} - ${S} = ${n * t}$.`, `$${n * t} \\div ${kind === 'zaman' ? n : t} = ${right}$.`], data: { kind, n: kind === 'kisi' ? undefined : n, S, S2, t: kind === 'zaman' ? undefined : t },
        });
      },
    },
    {
      id: 'birlikte', short: 'Birlikte çalışma', title: 'Süreleri değil, bir günü topla',
      scene: 'duvar', setup: { a: 12, b: 6, day: 0 },
      wonder: {
        say: 'Ali bir duvarı tek başına 6 günde, Ece 3 günde örüyor.',
        ask: 'İkisi birlikte kaç günde örer?',
        options: ['9', '4,5', '2'], answer: 2,
        why: 'Birlikte çalışınca hızlı olandan da kısa sürer. Duvar 12 tuğla olsun: Ali günde 2, Ece 4 tuğla koyar. $12 \\div 6 = 2$ gün.',
      },
      mission: {
        say: 'Duvar 12 tuğla. Tek başına sürelerini seç, sonra çalıştır. Ali soldan, Ece sağdan örer.',
        goals: [{ text: 'Duvar birlikte tam **2** günde bitsin.', done: (s) => near(together(s), 2) && s.day >= 2 - 1e-6 }, { text: 'İkisinin süresi de 12’den kısa olsun, birlikte **3** günde bitsin.', done: (s) => s.a < 12 && s.b < 12 && near(together(s), 3) && s.day >= 3 - 1e-6 }],
        hints: ['Günde toplam 6 tuğla gerekir.', 'Günde toplam 4 tuğla: 2 ve 2.'],
        sample: { a: 6, b: 6, day: 3 },
      },
      story: [
        { say: 'Süreler 6 ve 3. Duvarı ikisine de bölünen bir sayı seç: 12 tuğla.', set: { a: 6, b: 3, day: 0 } },
        { say: 'Ali günde $12 \\div 6 = 2$ tuğla, Ece $12 \\div 3 = 4$ tuğla.', set: { day: 1 } },
        { say: 'Birlikte günde 6 tuğla: $12 \\div 6 = 2$ gün.', set: { day: 2 } },
        { say: 'Kesirle: bir günde işin $\\dfrac{1}{6} + \\dfrac{1}{3} = \\dfrac{1}{2}$’si biter.', set: {} },
        { say: 'Harfle: $\\dfrac{1}{a} + \\dfrac{1}{b} = \\dfrac{1}{t}$.', set: {} },
      ],
      rule: '1. İşi, sürelerin EKOK’u kadar parça say.\n2. Herkesin **bir günde** yaptığını bul ve topla.\n3. Toplam işi günlük toplama böl.\n\n$\\dfrac{1}{a} + \\dfrac{1}{b} = \\dfrac{1}{t}$. Denetim: $t$, en kısa süreden de küçük olmalı.',
      hook: { icon: '🧱', cue: 'İki işçi birlikte: ne toplanır?', line: 'Süreleri değil, bir günü topla.', means: 'Kişi eklenince süre uzamaz, kısalır. Toplanan şey günlük tuğladır; süre, toplam tuğla bölü günlük tuğladır.' },
      check: (rng) => {
        const kind = pick(rng, ['iki', 'biri', 'uc']);
        if (kind === 'uc') {
          const [a, b, c, t] = pick(rng, TRIOS); const L = [a, b, c].reduce(lcm);
          return quiz(rng, {
            stem: `Bir işi Ali ${a}, Ece ${b}, Mert ${c} günde bitiriyor. Üçü birlikte kaç günde bitirir?`, right: t, valid: (v) => v > 0,
            wrong: [[whole((a + b + c) / 3), 'Ortalama değil; birlikte daha kısa sürer.'], [whole((a * b) / (a + b)), 'Mert’i katmadın.'], [a, 'En hızlıdan da kısa sürmeli.'], [t + 1, null]],
            first: `İşi ${L} parça say.`, solution: [`İş ${L} parça: günde $${L / a} + ${L / b} + ${L / c} = ${L / t}$.`, `$${L} \\div ${L / t} = ${t}$ gün.`], data: { kind, a, b, c },
          });
        }
        const [p, q, t] = pick(rng, PAIRS); const [a, b] = rng() < 0.5 ? [p, q] : [q, p]; const L = lcm(a, b);
        return quiz(rng, kind === 'iki' ? {
          stem: `Bir havuzu tek başına birinci musluk ${a}, ikinci musluk ${b} saatte dolduruyor. İkisi birlikte kaç saatte doldurur?`, right: t, valid: (v) => v > 0,
          wrong: [[a + b, 'Süreler toplanmaz.'], [whole((a + b) / 2), 'Ortalama değil; birlikte daha kısa sürer.'], [Math.abs(a - b), null], [Math.min(a, b), 'En hızlıdan da kısa sürmeli.']],
          first: `Havuzu ${L} birim say.`, solution: [`Havuz ${L} birim: saatte $${L / a} + ${L / b} = ${L / t}$.`, `$${L} \\div ${L / t} = ${t}$ saat.`], lab: 12 % a === 0 && 12 % b === 0 && a > 2 && b > 2 ? { scene: 'duvar', state: { a, b, day: 0 } } : undefined, data: { kind, a, b },
        } : {
          stem: `Ali bir işi tek başına ${a} günde, Ali ile Ece birlikte ${t} günde bitiriyor. Ece tek başına kaç günde bitirir?`, right: b, valid: (v) => v > 0,
          wrong: [[a - t, 'Süreler çıkarılmaz; bir günlük işler çıkarılır.'], [a + t, null], [whole((a * t) / (a + t)), 'Birlikte süreyi yeniden topladın; bir günlük işi çıkar.'], [b + 1, null]],
          first: 'Ece’nin bir günü = birlikte bir gün − Ali’nin bir günü.', solution: [`$\\dfrac{1}{${t}} - \\dfrac{1}{${a}} = ${tex(rat(a - t, a * t))}$.`, `Ece bir günde işin $${tex(rat(1, b))}$ kadarını yapar: ${b} gün.`], data: { kind, a, t },
        });
      },
    },
    {
      id: 'havuz', short: 'Musluk ve delik', title: 'Boşaltan eksi çalışır',
      scene: 'havuz', setup: { a: 3, b: 6, t: 0 },
      wonder: {
        say: 'Musluk boş havuzu 4 saatte dolduruyor. Dipteki delik dolu havuzu 6 saatte boşaltıyor.',
        ask: 'İkisi birden açık. Boş havuz ne zaman dolar?',
        options: ['Hiç dolmaz', '12 saatte', '2 saatte'], answer: 1,
        why: 'Havuz 12 birim olsun: musluk saatte 3 ekler, delik 2 götürür. Saatte 1 birim yükselir: 12 saat.',
      },
      mission: {
        say: 'Havuz 12 birim. Süreleri seç, saati kaydır.',
        goals: [{ text: 'Havuz tam **12** saatte dolsun.', done: (s) => near(12 / s.a - 12 / s.b, 1) && s.t >= 12 - 1e-6 }, { text: 'İkisi de açıkken su **hiç** yükselmesin; 3 saat bekle.', done: (s) => s.a === s.b && s.t >= 3 - 1e-6 }],
        hints: ['Saatte 1 birim yükselmeli: 3 giren, 2 çıkan.', 'Giren çıkana eşit olmalı.'],
        sample: { a: 4, b: 4, t: 3 },
      },
      story: [
        { say: 'Süreler 4 ve 6. Havuz 12 birim.', set: { a: 4, b: 6, t: 0 } },
        { say: 'Musluk saatte $+3$, delik saatte $-2$.', set: { t: 1 } },
        { say: 'Net $+1$: 6 saatte yarısı doldu.', set: { t: 6 } },
        { say: '$12 \\div 1 = 12$ saatte doldu.', set: { t: 12 } },
        { say: 'Harfle: $\\dfrac{1}{4} - \\dfrac{1}{6} = \\dfrac{1}{12}$. Boşaltan kesir eksi yazılır.', set: {} },
      ],
      rule: 'Dolduran artı, boşaltan eksi:\n\n$\\dfrac{1}{a} - \\dfrac{1}{b} = \\dfrac{1}{t}$\n\n- Dolması için dolduran hızlı olmalı ($a < b$).\n- $h$ saat sonra dolu kısım: $h \\cdot \\left(\\dfrac{1}{a} - \\dfrac{1}{b}\\right)$.',
      hook: { icon: '🛁', cue: 'Tıpası açık küvet: su nasıl hesaplanır?', line: 'Girenden çıkanı düş, kalanla doldur.', means: 'Suyu yükselten yalnız giren ile çıkanın farkıdır. Havuzu bu net farkla doldurursun.' },
      check: (rng) => {
        const kind = pick(rng, ['net', 'seviye', 'uclu']);
        if (kind === 'uclu') {
          const [a, b, c, t] = until(rng, () => { const [x, y, z] = [int(rng, 4, 24), int(rng, 4, 30), int(rng, 5, 36)]; return [x, y, z, 1 / (1 / x + 1 / y - 1 / z)]; }, ([x, y, z, s]) => x < y && z !== x && z !== y && [x, y, z].reduce(lcm) <= 180 && s > 0 && s <= 40 && near(s, Math.round(s))); const T = Math.round(t); const L = [a, b, c].reduce(lcm);
          return quiz(rng, {
            stem: `Bir havuzu birinci musluk ${a}, ikinci musluk ${b} saatte dolduruyor; dipteki musluk dolu havuzu ${c} saatte boşaltıyor. Üçü birden açılırsa boş havuz kaç saatte dolar?`, right: T, valid: (v) => v > 0,
            wrong: [[whole((a * b) / (a + b)), 'Boşaltanı katmadın.'], [whole(1 / (1 / a + 1 / b + 1 / c)), 'Boşaltan eklenmez, çıkarılır.'], [T + 1, null], [T + 2, null]],
            first: `Havuzu ${L} birim say.`, solution: [`Saatte $${L / a} + ${L / b} - ${L / c} = ${L / T}$ birim.`, `$${L} \\div ${L / T} = ${T}$ saat.`], data: { kind, a, b, c },
          });
        }
        const [a, b, t] = pick(rng, FLOWS); const L = lcm(a, b);
        if (kind === 'seviye') {
          const h = int(rng, 1, Math.min(t - 1, 12)); const right = rat(h, t);
          return quiz(rng, {
            stem: `Bir musluk boş havuzu ${a} saatte dolduruyor, dipteki delik dolu havuzu ${b} saatte boşaltıyor. İkisi birlikte açıldıktan ${h} saat sonra boş havuzun kaçta kaçı dolar?`, right, valid: (v) => v > 0 && v < 1,
            wrong: [[rat(h * (a + b), a * b), 'Delik ekler gibi hesapladın; çıkar.'], [rat(h, a), 'Deliği katmadın.'], [rat(t - h, t), 'Bu boş kalan kısım.'], [rat(h + 1, t), null], [rat(1, t + 1), null], [rat(h, t + 2), null]],
            first: 'Bir saatte net ne kadar dolar?', solution: [`Bir saatte $\\dfrac{1}{${a}} - \\dfrac{1}{${b}} = \\dfrac{1}{${t}}$.`, `${h} saatte $${tex(right)}$.`], data: { kind, a, b, h },
          });
        }
        return quiz(rng, {
          stem: `Bir musluk boş havuzu ${a} saatte dolduruyor, dipteki delik dolu havuzu ${b} saatte boşaltıyor. İkisi birlikte açılırsa boş havuz kaç saatte dolar?`, right: t, valid: (v) => v > 0,
          wrong: [[whole((a * b) / (a + b)), 'Delik doldurmaz; saatlik miktarlar çıkarılır.'], [b - a, 'Süreler çıkarılmaz.'], [a + b, null], [t + 1, null]],
          first: `Havuzu ${L} birim say.`, solution: [`Saatte $${L / a} - ${L / b} = ${L / t}$ birim.`, `$${L} \\div ${L / t} = ${t}$ saat.`], lab: 12 % b === 0 && a <= 6 && b <= 12 && t <= 12 && [2, 3, 4, 6].includes(a) ? { scene: 'havuz', state: { a, b, t: 0 } } : undefined, data: { kind, a, b },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'senin-yasindayken', title: '“Ben senin yaşındayken…”', exam: 'TYT',
      see: 'Bir cümle geçmişten, bir cümle gelecekten: “ben senin yaşındayken sen 10’dun; sen benim yaşıma gelince ben 40 olacağım”.',
      move: 'Sayı doğrusuna eşit aralıkla diz: 10, küçük, büyük, 40. Üç aralık, üçü de yaş farkı.',
      trap: 'Zaman geçince iki kişi de büyür; tek kişiyi oynatma.',
      make: (rng) => {
        const [p, d] = [int(rng, 2, 18), int(rng, 3, 14)]; const q = p + 3 * d; const old = rng() < 0.5; const right = old ? p + 2 * d : p + d;
        return quiz(rng, {
          stem: `Ece, Mert’e şöyle diyor: “Ben senin yaşındayken sen ${p} yaşındaydın. Sen benim yaşıma geldiğinde ben ${q} yaşında olacağım.” Buna göre ${old ? 'Ece' : 'Mert'} bugün kaç yaşındadır?`, right, valid: (v) => v > 0,
          wrong: [[old ? p + d : p + 2 * d, `Bu ${old ? 'Mert’in' : 'Ece’nin'} yaşı.`], [d, 'Bu yaş farkı.'], [whole((p + q) / 2), 'Arada iki değil üç eşit adım var.'], [q - d + 1, null]],
          solution: [`${p}, Mert, Ece, ${q}: aralar hep yaş farkı kadar.`, `Fark $(${q} - ${p}) \\div 3 = ${d}$.`, `Mert ${p + d}, Ece ${p + 2 * d}.`], data: { p, q, old },
        });
      },
    },
    {
      id: 'oran-yas', title: 'Yaşların oranı değişiyor', exam: 'TYT',
      see: '“Yaşları oranı $\\dfrac{2}{5}$, 6 yıl sonra $\\dfrac{1}{2}$ olacak.”',
      move: 'Bugünü $2k$ ve $5k$ yaz; ikisine de 6 ekle, yeni oranı kur.',
      trap: 'Oranın pay ve paydasına doğrudan 6 ekleme; önce $k$ gerekir.',
      make: (rng) => {
        const [p, q, k, t, r, s] = until(rng, () => { const [a, b, c, d] = [int(rng, 1, 5), int(rng, 2, 8), int(rng, 2, 10), int(rng, 2, 15)]; const x = a * c + d; const y = b * c + d; const g = gcd(x, y); return [a, b, c, d, x / g, y / g]; }, ([a, b, c, , x, y]) => a < b && gcd(a, b) === 1 && y <= 9 && x !== a && b * c <= 60); const small = rng() < 0.5; const right = small ? p * k : q * k;
        return quiz(rng, {
          stem: `İki kardeşin yaşlarının oranı $\\dfrac{${p}}{${q}}$. ${t} yıl sonra bu oran $\\dfrac{${r}}{${s}}$ olacak. ${small ? 'Küçük' : 'Büyük'} kardeş bugün kaç yaşındadır?`, right, valid: (v) => v > 0,
          wrong: [[small ? q * k : p * k, `Bu ${small ? 'büyük' : 'küçük'} kardeşin yaşı.`], [right + t, `Bu ${t} yıl sonraki yaşı.`], [k, 'Bu ortak çarpan $k$.'], [right + 1, null]],
          solution: [`Bugün $${p === 1 ? '' : p}k$ ve $${q}k$; ${t} yıl sonra ikisine de ${t} eklenir.`, `$${s}(${p === 1 ? '' : p}k + ${t}) = ${r}(${q}k + ${t})$, $k = ${k}$.`, `${small ? 'Küçük' : 'Büyük'}: $${small ? p : q} \\cdot ${k} = ${right}$.`], data: { p, q, t, r, s, small },
        });
      },
    },
    {
      id: 'kalan-is', title: 'Biri bırakıyor, kalan iş kimin?', exam: 'TYT',
      see: '“Birlikte 2 gün çalıştıktan sonra Ali ayrılıyor” ya da “3 gün sonra Ece katılıyor”.',
      move: 'İşi EKOK parçaya böl. Biten parçayı düş, kalanı çalışanın gününe böl.',
      trap: 'İkinci bölümde yalnız kalan iş ve yalnız o an çalışanlar var.',
      make: (rng) => {
        const joins = rng() < 0.45; const [a, b, m, right] = until(rng, () => { const [x, y, z] = [int(rng, 4, 24), int(rng, 4, 24), int(rng, 1, 8)]; const L = lcm(x, y); const rest = joins ? L - z * (L / x) : L - z * (L / x + L / y); return [x, y, z, joins ? rest / (L / x + L / y) : rest / (L / y)]; }, ([x, y, , r]) => x !== y && Number.isInteger(r) && r >= 1 && r <= 20 && lcm(x, y) <= 120); const L = lcm(a, b); const A = L / a; const B = L / b; const rest = joins ? L - m * A : L - m * (A + B);
        return quiz(rng, {
          stem: joins ? `Bir işi Ali ${a}, Ece ${b} günde bitirebiliyor. Ali tek başına ${m} gün çalıştıktan sonra Ece de katılıyor. Kalan iş kaç günde biter?` : `Bir işi Ali ${a}, Ece ${b} günde bitirebiliyor. Birlikte ${m} gün çalıştıktan sonra Ali ayrılıyor. Ece kalan işi kaç günde bitirir?`, right, valid: (v) => v > 0,
          wrong: [[joins ? right + m : b - m, joins ? 'Bu işin tamamının süresi; kalan soruluyor.' : `Ali de ${m} gün çalıştı; onun yaptığını da düş.`], [joins ? whole(rest / A) : whole(rest / A), joins ? 'Ece de çalışıyor.' : 'Kalan işi Ali değil Ece yapıyor.'], [joins ? whole(L / (A + B)) : whole(rest / (A + B)), joins ? 'Bütün işi değil kalanı böl.' : 'Ali ayrıldı; kalan işte yalnız Ece var.'], [right + 1, null]],
          solution: [`İş ${L} parça: Ali günde ${A}, Ece ${B}.`, joins ? `Ali ${m} günde ${m * A} bitirdi; kalan ${rest}.` : `${m} günde $${m} \\cdot ${A + B} = ${m * (A + B)}$ bitti; kalan ${rest}.`, `$${rest} \\div ${joins ? A + B : B} = ${right}$ gün.`], data: { joins, a, b, m },
        });
      },
    },
    {
      id: 'hiz-kati', title: 'Biri diğerinin kaç katı hızlı?', exam: 'TYT',
      see: 'Süreler yok; “Ece, Ali’nin 2 katı hızla çalışıyor, birlikte 6 günde bitiriyorlar” var.',
      move: 'Ali günde 1, Ece günde 2 parça yapsın. Toplam işi parçayla bul.',
      trap: 'Hız 2 kat ise süre 2 kat değil **yarısı**dır.',
      make: (rng) => {
        const [k, t, slow] = until(rng, () => [int(rng, 2, 5), int(rng, 2, 20), rng() < 0.55], ([x, y, z]) => z || (y * (x + 1)) % x === 0); const W = t * (k + 1); const right = slow ? W : W / k;
        return quiz(rng, {
          stem: `Ece’nin çalışma hızı Ali’nin hızının ${k} katıdır. İkisi birlikte bir işi ${t} günde bitirdiğine göre ${slow ? 'Ali' : 'Ece'} aynı işi tek başına kaç günde bitirir?`, right, valid: (v) => v > 0,
          wrong: [[slow ? whole(W / k) : W, `Bu ${slow ? 'Ece’nin' : 'Ali’nin'} süresi.`], [t * k, 'Birlikteki toplam hız, iki hızın toplamıdır.'], [whole(t / k), 'Tek kişi, iki kişiden uzun sürede bitirir.'], [right + t, null]],
          solution: [`Ali günde 1, Ece ${k}: birlikte ${k + 1} parça.`, `İş $${t} \\cdot ${k + 1} = ${W}$ parça.`, slow ? `Ali: ${W} gün.` : `Ece: $${W} \\div ${k} = ${right}$ gün.`], data: { k, t, slow },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0741', stop: 'yas-farki', first: 'Bugünkü yaşlara $A$ ve $C$ de; iki resmin yılına göre ikisinden de aynı yılı çıkar.' },
    { code: 'TYT-0714', stop: 'yas-farki', first: 'Restoranın kuruluş yılını ve 40. yılını yaz; yaşları o yıllara yerleştir.', steps: ['Ali dede 1949’da 11 yaşında: doğum yılı 1938.', 'Restoranın 40. yılı $1949 + 40 = 1989$: torunun doğum yılı.', '2022’de $84 + 33 = 117$.'] },
    { code: 'TYT-0650', stop: 'toplam', first: 'Ortalamayı toplama çevir; ebeveynlerle çocukları iki ayrı toplam yap.' },
    { code: 'TYT-0681', stop: 'toplam', first: 'İkinci gruba $n$, birinciye $n + 10$ de; ağaç iki ziyaret arasında 5 yaş büyür.' },
    { code: 'TYT-0699', first: 'Evin yaşı her yıl 1 artar; verilen yıllardaki yaşları kişilerle eşleştir.', steps: ['Ev $y$ yılında yapılmış olsun. Ayşe $1990 - y$, eşi $2000 - y$ yaşında.', 'Toplamları 2020’deki ev yaşı: $3990 - 2y = 2020 - y$.', '$y = 1970$. Kontrol: $20 + 30 = 50$.'] },
    { code: 'TYT-0683', first: 'Yaşa $x$ de; doğum yılı, bulunma yılı ve yapım yılını $x$ ile yaz.' },
  ],
};
