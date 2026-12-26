import { ek, int, lcm, pick, quiz, range, rat, tex, until } from '../make.js';
import { add, inside, mul, near, not, over } from './olasilik.js';

/** 12 kişi A, 8 kişi B şubesinde: bilgiden sonra [gözlüklü, evren]. */
export const group = ({ gA, gB, bilgi }) => ({ yok: [gA + gB, 20], A: [gA, 12], B: [gB, 8] })[bilgi];
/** Kısa çöpün tam k. çekişte çıkması: zincirin [pay, payda] halkaları. */
export const chain = (n, k) => range(1, k).map((i) => [i < k ? n - i : 1, n - i + 1]);
/** A torbası 2 top (a kırmızı), B torbası 4 top (c kırmızı): dört ucun olasılığı. */
export const leaves = ({ a, c }) => [rat(a, 4), rat(2 - a, 4), rat(c, 8), rat(4 - c, 8)];

const F = (list) => list.map(([n, d]) => rat(n, d));
const CHANCE = F([[1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [3, 5], [1, 4], [4, 5], [1, 5]]);
const FACES = [['çift', [2, 4, 6]], ['tek', [1, 3, 5]], ['asal', [2, 3, 5]], ['4’ten büyük', [5, 6]], ['3’ten büyük', [4, 5, 6]], ['5’ten küçük', [1, 2, 3, 4]], ['3’ün katı', [3, 6]]];
/** İki sınıflı topluluk: n kişi, s tanesinde özellik var. */
const school = (rng) => until(rng, () => [...[0, 0].map(() => pick(rng, [12, 15, 16, 18, 20, 24, 25, 30])), int(rng, 3, 18), int(rng, 3, 18)], ([n1, n2, s1, s2]) => s1 < n1 - 1 && s2 < n2 - 1 && s1 !== s2 && s1 * n2 !== s2 * n1 && rat(s2, n2).d <= 10 && rat(s2, s1 + s2).d <= 12);
const trip = (n1, n2, s1, s2) => `Bir geziye 11. sınıflardan ${n1}, 12. sınıflardan ${n2} öğrenci katılıyor. 11. sınıfların ${ek(s1, 'si')}, 12. sınıfların ${ek(s2, 'si')} kamera getirmiş.`;
const bags = (rng) => until(rng, () => [int(rng, 1, 4), int(rng, 1, 4), int(rng, 1, 4), int(rng, 1, 4)], ([a, b, c, d]) => a + b !== c + d && a * (c + d) !== c * (a + b) && 2 * (a + b) * (c + d) <= 60);
const bagText = (a, b, c, d) => `A torbasında ${a} kırmızı ${b} mavi, B torbasında ${c} kırmızı ${d} mavi top var. Rastgele seçilen bir torbadan bir top çekiliyor.`;

export default {
  id: 'kosullu-olasilik',
  scenes: {
    evren: { title: 'Bilgi evreni küçültür', initial: { gA: 5, gB: 4, bilgi: 'yok' } },
    test: { title: '100 kişilik köy', initial: { h: 4, f: 10, bak: 'hasta' } },
    kura: { title: 'Sırayla çöp çekmek', initial: { n: 5, k: 1 } },
    kare: { title: 'Kare evren', initial: { b: 6, q: 8, r: 3 } },
    agac: { title: 'İki torbalı ağaç', initial: { a: 1, c: 1, geri: 0 } },
  },
  stops: [
    {
      id: 'evren', short: 'Evren küçülür', title: 'Bilgi, uymayanları siler',
      scene: 'evren', setup: { gA: 5, gB: 4, bilgi: 'yok' },
      wonder: {
        say: '20 kişilik grupta 9 kişi gözlüklü. Rastgele birini seçtik ve **A şubesinde** olduğunu öğrendik.',
        ask: 'Gözlüklü olma olasılığını artık nasıl hesaplarız?',
        options: ['Yine 9 : 20', 'A’daki gözlüklüler : A’daki herkes', 'A’daki gözlüklüler : 20'], answer: 1,
        why: 'Kişinin A’da olduğu kesin; B’dekiler ihtimal dışı kaldı. Sayım yalnız A’nın 12 kişisi içinde yapılır: $\\dfrac{5}{12}$.',
      },
      mission: {
        say: 'Bilgi ver; uymayanlar silinsin. Gözlüklü sayılarını da değiştirebilirsin.',
        goals: [{ text: '“B şubesinde” bilgisiyle olasılığı **3/4** yap.', done: (s) => s.bilgi === 'B' && s.gB === 6 }, { text: '“A şubesinde” bilgisi, gözlüklü olma olasılığını **artırsın**.', done: (s) => s.bilgi === 'A' && s.gA / 12 > (s.gA + s.gB) / 20 }],
        hints: ['8 kişinin dörtte üçü kaç kişi?', 'A’daki oran, bütün gruptaki orandan büyük olmalı.'],
        sample: { gA: 10, gB: 6, bilgi: 'A' },
      },
      story: [
        { say: 'Bilgi yok: evren 20 kişi, 9’u gözlüklü. Olasılık $\\dfrac{9}{20}$.', set: { gA: 5, gB: 4, bilgi: 'yok' } },
        { say: '“A şubesinde” dendi: 8 kişi silindi, evren 12 kişi kaldı.', set: { bilgi: 'A' } },
        { say: 'Kalan 12 kişinin 5’i gözlüklü: $\\dfrac{5}{12}$. Pay da payda da **küçük evrenden** sayıldı.', set: {} },
        { say: '“B şubesinde” denseydi evren 8 kişi olurdu: $\\dfrac{4}{8} = \\dfrac{1}{2}$.', set: { bilgi: 'B' } },
        { say: 'Yazılışı: $P(G \\mid B) = \\dfrac{s(G \\cap B)}{s(B)} = \\dfrac{4}{8}$. Çizginin sağındaki, yani **bilinen**, paydaya gider.', set: {} },
      ],
      rule: '“… olduğu bilindiğine göre” deyince evren küçülür.\n\n$P(A \\mid B) = \\dfrac{s(A \\cap B)}{s(B)}$\n\n1. Bilineni ($B$) bul, gerisini sil.\n2. Kalanların içinde isteneni say.',
      hook: { icon: '🔦', cue: '“… olduğu bilindiğine göre” deyince paydaya ne yazılır?', line: 'Bilgi gelir, evren küçülür.', means: 'Fener yalnız bilgiye uyanları aydınlatır. Payda artık bütün sonuçlar değil, aydınlıkta kalanlardır; pay da onların içinden sayılır.' },
      check: (rng) => {
        const kind = pick(rng, ['grup', 'grup', 'zar', 'kart']);
        if (kind === 'zar') {
          const [[a, A], [b, B]] = until(rng, () => [pick(rng, FACES), pick(rng, FACES)], ([[, x], [, y]]) => { const c = x.filter((v) => y.includes(v)).length; return x !== y && c > 0 && c < y.length; });
          const both = B.filter((v) => A.includes(v)); const c = both.length;
          return quiz(rng, {
            stem: `Bir zar atılıyor. Üste gelen sayının **${b}** olduğu bilindiğine göre, ${a} olma olasılığı kaçtır?`, right: rat(c, B.length), valid: inside,
            wrong: [[rat(c, 6), `Evren 6 sonuç değil; ${B.length} sonuç kaldı.`], [rat(c, A.length), 'Payda, **bilinen** olayın eleman sayısıdır.'], [rat(A.length, 6), 'Verilen bilgi kullanılmamış.'], [rat(B.length, 6), 'Bu, bilginin kendi olasılığı.'], ...near(c, B.length), ...near(1, 5)],
            first: 'Önce evreni yaz: bilgiye uyan sonuçlar.', solution: [`Evren: ${B.join(', ')}.`, `İçinde ${a} olanlar: ${both.join(', ')}. Olasılık $${over(c, B.length)}$.`], data: { kind, A, B },
          });
        }
        if (kind === 'kart') {
          const [N, a, b] = until(rng, () => [pick(rng, [20, 24, 30, 36, 40]), int(rng, 2, 6), int(rng, 2, 6)], ([n, x, y]) => x % y !== 0 && Math.floor(n / lcm(x, y)) > 0 && Math.floor(n / lcm(x, y)) < Math.floor(n / x));
          const m = lcm(a, b); const [B, AB, A] = [a, m, b].map((k) => Math.floor(N / k));
          return quiz(rng, {
            stem: `1’den ${ek(N, 'e')} kadar numaralanmış ${N} karttan biri çekiliyor. Karttaki sayının **${ek(a, 'in')} katı** olduğu bilindiğine göre, ${ek(b, 'in')} ${b === 6 ? 'da' : 'de'} katı olma olasılığı kaçtır?`, right: rat(AB, B), valid: inside,
            wrong: [[rat(AB, N), `Evren ${N} kart değil; ${ek(a, 'in')} katı olan ${B} kart.`], [rat(A, N), 'Verilen bilgi kullanılmamış.'], [rat(AB, A), 'Payda, **bilinen** olayın eleman sayısıdır.'], ...near(AB, B), ...near(1, 7)],
            first: `Evren: ${ek(a, 'in')} katı olan kartlar.`, solution: [`${ek(a, 'in')} katı ${B} kart, hem ${ek(a, 'in')} hem ${ek(b, 'in')} (yani ${ek(m, 'in')}) katı ${AB} kart.`, `$${over(AB, B)}$.`], data: { kind, N, a, b },
          });
        }
        const [n1, n2, s1, s2] = school(rng);
        return quiz(rng, {
          stem: `${trip(n1, n2, s1, s2)} Rastgele seçilen öğrencinin **12. sınıfta olduğu bilindiğine göre**, kamera getirmiş olma olasılığı kaçtır?`, right: rat(s2, n2), valid: inside,
          wrong: [[rat(s2, n1 + n2), 'Payda bütün öğrenciler değil; yalnız 12. sınıflar.'], [rat(s2, s1 + s2), 'Yön ters: bu, kamera getirenin 12. sınıfta olması.'], [rat(s1 + s2, n1 + n2), 'Verilen bilgi kullanılmamış.'], [rat(s1, n1), 'Bu, 11. sınıflar için.'], ...near(s2, n2)],
          first: `Evren: 12. sınıftaki ${n2} öğrenci.`, solution: [`${n2} öğrencinin ${ek(s2, 'si')} kamera getirmiş.`, `$${over(s2, n2)}$.`], data: { kind, n1, n2, s1, s2 },
        });
      },
    },
    {
      id: 'yon', short: 'Yön ters dönerse', title: 'Çizginin sağı evrendir',
      scene: 'test', setup: { h: 4, f: 10, bak: 'hasta' },
      wonder: {
        say: '100 kişilik köyde 4 hasta var. Test bütün hastaları yakalıyor; ama 16 sağlam kişiye de “pozitif” diyor.',
        ask: 'Testi pozitif çıkan birinin hasta olma olasılığı kaçtır?',
        options: ['%100: test bütün hastaları yakalıyor', '%84', '%20'], answer: 2,
        why: 'Pozitif çıkan $4 + 16 = 20$ kişi var, hasta olan yalnız 4’ü: $\\dfrac{4}{20}$, yani %20. “Hastaysa pozitif” kesin; “pozitifse hasta” kesin değil.',
      },
      mission: {
        say: 'Kırmızı: hasta. Mavi: sağlam ama testi pozitif. Hangi evrende saydığına dikkat et.',
        goals: [{ text: 'Pozitif çıkanların **yarısı** hasta olsun.', done: (s) => s.bak === 'poz' && s.h === s.f }, { text: 'Pozitif çıkanların yalnız **beşte biri** hasta olsun.', done: (s) => s.bak === 'poz' && s.f === 4 * s.h }],
        hints: ['Kırmızı ile mavi sayısı eşit olmalı.', '1 hastaya karşı 4 yanlış alarm.'],
        sample: { h: 4, f: 16, bak: 'poz' },
      },
      story: [
        { say: 'Evren **hastalar**: 4 kişi, dördünün de testi pozitif. $P(\\text{pozitif} \\mid \\text{hasta}) = 1$.', set: { h: 4, f: 16, bak: 'hasta' } },
        { say: 'Evren **testi pozitif olanlar**: 4 hasta, 16 sağlam; 20 kişi.', set: { bak: 'poz' } },
        { say: '$P(\\text{hasta} \\mid \\text{pozitif}) = \\dfrac{4}{20} = \\dfrac{1}{5}$. Aynı 4 kişi, başka payda.', set: {} },
        { say: 'Hasta sayısı 16 olsaydı: $\\dfrac{16}{32} = \\dfrac{1}{2}$. Test aynı, evren başka.', set: { h: 16 } },
        { say: 'İki yönün payı aynı, paydası farklı: $P(A \\mid B) = \\dfrac{s(A \\cap B)}{s(B)}$, $P(B \\mid A) = \\dfrac{s(A \\cap B)}{s(A)}$.', set: {} },
      ],
      rule: '$P(A \\mid B)$ ile $P(B \\mid A)$ farklıdır.\n\n- Çizginin **sağı** evrendir, paydaya yazılır.\n- Pay ikisinde de $s(A \\cap B)$.\n- Olasılık verilmişse: $P(A \\mid B) = \\dfrac{P(A \\cap B)}{P(B)}$',
      hook: { icon: '🧭', cue: '$P(A \\mid B)$ ile $P(B \\mid A)$ aynı mı?', line: 'Çizginin sağı evrendir.', means: 'Her penguen kuştur, ama her kuş penguen değildir. “Hastaysa pozitif” ile “pozitifse hasta” da böyle: payı aynı, evreni farklı.' },
      check: (rng) => {
        const kind = pick(rng, ['test', 'ters', 'formul', 'formul']);
        if (kind === 'test') {
          const [h, f] = until(rng, () => [int(rng, 2, 12), int(rng, 6, 36)], ([x, y]) => y > x && rat(x, x + y).d <= 10);
          return quiz(rng, {
            stem: `100 kişiye bir test yapılıyor. Test, hasta olan ${h} kişinin hepsinde, sağlam olanların da ${f} tanesinde pozitif çıkıyor. **Testi pozitif çıkan** birinin hasta olma olasılığı kaçtır?`, right: rat(h, h + f), valid: (v) => v > 0 && v <= 1,
            wrong: [[1, 'Yön ters: bu, hasta olanın testinin pozitif çıkması.'], [rat(h, 100), `Evren 100 kişi değil, pozitif çıkan ${h + f} kişi.`], [rat(f, h + f), 'Bu, sağlam olma olasılığı.'], [rat(h, f), 'Pay ile paydanın geri kalanı oranlanmış; payda bütün pozitifler.'], ...near(h, h + f)],
            first: 'Evren: testi pozitif çıkanlar.', solution: [`Pozitif çıkan: $${h} + ${f} = ${h + f}$ kişi.`, `Hasta olan ${h}: $${over(h, h + f)}$.`], data: { kind, h, f },
          });
        }
        if (kind === 'ters') {
          const [n1, n2, s1, s2] = school(rng);
          return quiz(rng, {
            stem: `${trip(n1, n2, s1, s2)} Rastgele seçilen öğrencinin **kamera getirdiği bilindiğine göre**, 12. sınıfta olma olasılığı kaçtır?`, right: rat(s2, s1 + s2), valid: inside,
            wrong: [[rat(s2, n2), 'Yön ters: bu, 12. sınıftakinin kamera getirmesi.'], [rat(s2, n1 + n2), 'Payda bütün öğrenciler değil; yalnız kamera getirenler.'], [rat(n2, n1 + n2), 'Verilen bilgi kullanılmamış.'], [rat(s1, s1 + s2), 'Bu, 11. sınıfta olma olasılığı.'], ...near(s2, s1 + s2)],
            first: 'Evren: kamera getirenler.', solution: [`Kamera getiren: $${s1} + ${s2} = ${s1 + s2}$ öğrenci.`, `12. sınıfta olan ${s2}: $${over(s2, s1 + s2)}$.`], data: { kind, n1, n2, s1, s2 },
          });
        }
        const [N, a, b, c] = until(rng, () => [pick(rng, [10, 12, 15, 20, 30]), int(rng, 3, 18), int(rng, 3, 18), int(rng, 1, 9)], ([n, x, y, z]) => x !== y && z < x && z < y && x + y - z < n && rat(z, x).d <= 9 && rat(z, y).d <= 9); const AB = rng() < 0.5; const [top, bot] = AB ? [b, a] : [a, b];
        return quiz(rng, {
          stem: `$P(A) = ${tex(rat(a, N))}$, $P(B) = ${tex(rat(b, N))}$ ve $P(A \\cap B) = ${tex(rat(c, N))}$ olduğuna göre, $P(${AB ? 'A \\mid B' : 'B \\mid A'})$ kaçtır?`, right: rat(c, top), valid: inside,
          wrong: [[rat(c, bot), `Bu, $P(${AB ? 'B \\mid A' : 'A \\mid B'})$: çizginin sağı paydaya yazılır.`], [rat(c, N), 'Bu kesişim; bilinen olayın olasılığına böl.'], [mul(rat(a, N), rat(b, N)), 'Çarpım, bağımsız olaylarda **kesişimi** verir.'], ...near(c, top), ...near(1, 5)],
          first: `Payda: $P(${AB ? 'B' : 'A'})$.`, solution: [`$\\dfrac{P(A \\cap B)}{P(${AB ? 'B' : 'A'})} = ${tex(rat(c, N))} : ${tex(rat(top, N))} = ${tex(rat(c, top))}$.`], data: { kind, N, a, b, c, AB },
        });
      },
    },
    {
      id: 'zincir', short: 'Çarpım zinciri', title: 'Her halka kalanla yazılır',
      scene: 'kura', setup: { n: 5, k: 1 },
      wonder: {
        say: 'Dört kişi sırayla çöp çekiyor. Çöplerden biri kısa; çekilen çöp geri konmuyor.',
        ask: 'Kısa çöpü çekme olasılığı en büyük olan kim?',
        options: ['İlk çeken', 'Son çeken', 'Hepsinin olasılığı eşit'], answer: 2,
        why: 'Üçüncünün kısa çekmesi için önce iki kişi uzun çekmeli: $\\dfrac{3}{4} \\cdot \\dfrac{2}{3} \\cdot \\dfrac{1}{2} = \\dfrac{1}{4}$. Her sırada sonuç $\\dfrac{1}{4}$.',
      },
      mission: {
        say: 'Her satır bir çekiş; yeşil parça kısa çöpün **tam o anda** çıkması. Bir satıra dokun, zincirini gör.',
        goals: [{ text: '**4** çöpte **3.** çekenin zincirini kur.', done: (s) => s.n === 4 && s.k === 3 }, { text: '**6** çöpte **son** çekenin zincirini kur.', done: (s) => s.n === 6 && s.k === 6 }],
        hints: ['Çöp sayısını 4 yap, üçüncü satıra dokun.', 'Son satırda tek çöp kalır.'],
        sample: { n: 6, k: 6 },
      },
      story: [
        { say: 'İlk çeken: 4 çöpten biri kısa. $\\dfrac{1}{4}$.', set: { n: 4, k: 1 } },
        { say: 'İkinci: önce ilki uzun çekmeli ($\\dfrac{3}{4}$), sonra kalan 3 çöpten kısası gelmeli ($\\dfrac{1}{3}$). Çarpım $\\dfrac{1}{4}$.', set: { k: 2 } },
        { say: 'Üçüncü: $\\dfrac{3}{4} \\cdot \\dfrac{2}{3} \\cdot \\dfrac{1}{2} = \\dfrac{1}{4}$. Her kesir o anda **kalan** çöplere göre yazıldı.', set: { k: 3 } },
        { say: 'Dördüncüye tek çöp kalır, son halka 1. Sonuç yine $\\dfrac{1}{4}$: sıranın önemi yok.', set: { k: 4 } },
        { say: 'Genel: $P(A \\cap B) = P(A) \\cdot P(B \\mid A)$. İkinci kesir, ilki **olmuş gibi** yazılır.', set: {} },
      ],
      rule: '$P(A \\cap B) = P(A) \\cdot P(B \\mid A)$\n\n- Geri konmuyorsa her adımda payda 1 azalır.\n- Aynı türden çekiliyorsa pay da azalır.\n- “Tam üçüncüde” demek, ilk ikisinde **olmadı** demektir; onlar da zincire girer.',
      hook: { icon: '🔗', cue: 'Geri koymadan çekişte ikinci kesir neye göre yazılır?', line: 'Her halka, önceki olmuş gibi yazılır.', means: 'Zincirin ikinci halkası birinciye takılıdır. İlk çekiliş gerçekleşti sayılır, kalan toplar yeniden sayılır, sonra çarpılır.' },
      check: (rng) => {
        const kind = pick(rng, ['deneme', 'renk', 'ikisi', 'carpim']);
        if (kind === 'deneme') {
          const n = int(rng, 4, 7); const k = int(rng, 2, n - 1);
          return quiz(rng, {
            stem: `${n} anahtardan yalnız biri kilidi açıyor; denenen anahtar kenara konuyor. Kilidin **tam ${k}. denemede** açılma olasılığı kaçtır?`, right: rat(1, n), valid: inside,
            wrong: [[rat(1, n - k + 1), 'Bu yalnız son halka; önceki denemelerin tutmaması da gerekir.'], [rat(k, n), `Bu, **en geç** ${k}. denemede açılması.`], [rat(n - k, n), null], [rat(n - 1, n), 'Bu, ilk denemenin tutmaması.'], [rat(1, n - k + 2), null], [rat(1, n + 1), null], [rat(1, n * k), null]],
            first: 'Önceki denemelerin tutmaması zincire girer.', solution: [`$${chain(n, k).map(([p, q]) => `\\dfrac{${p}}{${q}}`).join(' \\cdot ')} = \\dfrac{1}{${n}}$.`], data: { kind, n, k },
          });
        }
        if (kind === 'carpim') {
          const [p, q] = until(rng, () => [pick(rng, CHANCE), pick(rng, CHANCE)], ([x, y]) => x !== y); const right = mul(p, q); const back = rng() < 0.4;
          return quiz(rng, {
            stem: back ? `$P(A \\cap B) = ${tex(right)}$ ve $P(B) = ${tex(p)}$ olduğuna göre, $P(A \\mid B)$ kaçtır?` : `$P(B) = ${tex(p)}$ ve $P(A \\mid B) = ${tex(q)}$ olduğuna göre, $P(A \\cap B)$ kaçtır?`, right: back ? q : right, valid: inside,
            wrong: back ? [[mul(right, p), 'Çarpma değil, bölme gerekir.'], [rat(right.n * p.d - p.n * right.d, right.d * p.d), null], [not(q), null], ...near(q.n, q.d), ...near(1, 5)] : [[rat(p.n * q.d, p.d * q.n), 'Bölme değil, çarpma: $P(B) \\cdot P(A \\mid B)$.'], [q, 'Bu yalnız koşullu olasılık.'], [p, 'Bu yalnız $P(B)$.'], ...near(right.n, right.d)],
            first: '$P(A \\cap B) = P(B) \\cdot P(A \\mid B)$.', solution: [back ? `$${tex(right)} : ${tex(p)} = ${tex(q)}$.` : `$${tex(p)} \\cdot ${tex(q)} = ${tex(right)}$.`], data: { kind, p, q, back, k: right },
          });
        }
        const [k, m] = until(rng, () => [int(rng, 2, 6), int(rng, 2, 6)], ([x, y]) => x !== y && x + y <= 10); const n = k + m; const same = kind === 'ikisi'; const [t, u] = [k * (same ? k - 1 : m), n * (n - 1)];
        return quiz(rng, {
          stem: `Bir torbada ${k} kırmızı, ${m} mavi top var. Geri konmadan art arda iki top çekiliyor. ${same ? '**İkisinin de kırmızı**' : '**Birincinin kırmızı, ikincinin mavi**'} olma olasılığı kaçtır?`, right: rat(t, u), valid: inside,
          wrong: [[rat(k * (same ? k : m), n * n), `İkinci çekişte ${n - 1} top kaldı.`], same ? [rat(k * k, u), 'İlk kırmızı gitti: ikinci payda da pay da 1 eksilir.'] : [rat(2 * t, u), 'Sıra belli: yalnız önce kırmızı, sonra mavi.'], [same ? rat(k, n) : rat(k * (m - 1), u), same ? 'Bu yalnız ilk çekiliş.' : 'Mavilerden eksilen olmadı.'], [rat(m * (m - 1), u), null], ...near(t, u)],
          first: `İlk halka $\\dfrac{${k}}{${n}}$; ikinci halkada ${n - 1} top var.`, solution: [`$\\dfrac{${k}}{${n}} \\cdot \\dfrac{${same ? k - 1 : m}}{${n - 1}} = ${over(t, u)}$.`], data: { kind, k, m },
        });
      },
    },
    {
      id: 'bagimsiz', short: 'Bağımsız olaylar', title: 'Bilgi oranı bozmuyorsa',
      scene: 'kare', setup: { b: 6, q: 8, r: 3 },
      wonder: {
        say: 'Bir rafta 40 kitap var, 10’u roman. Romanların 4’ü ciltli. Kitabın roman olduğunu bilmek, ciltli olma olasılığını **değiştirmiyor**.',
        ask: 'Rafta toplam kaç ciltli kitap vardır?',
        options: ['4', '10', '16'], answer: 2,
        why: 'Romanlarda ciltli oranı $\\dfrac{4}{10}$. Bilgi oranı değiştirmiyorsa bütün rafta da oran aynı: $40 \\cdot \\dfrac{4}{10} = 16$.',
      },
      mission: {
        say: 'Kare bütün evren: sol sütun $B$, sağ sütun $B^{\\prime}$, dolu kısım $A$. Yuvarlakları sürükle.',
        goals: [{ text: 'Üstteki çizgiyi **düz** yap: $B$ bilgisi $A$’nın oranını değiştirmesin.', done: (s) => s.q === s.r }, { text: 'Çizgi düzken $P(A \\cap B) = 0{,}3$ olsun.', done: (s) => s.q === s.r && s.b * s.q === 30 }],
        hints: ['İki sütundaki dolu yükseklik aynı olmalı.', 'Yeşil alan: genişlik çarpı yükseklik.'],
        sample: { b: 6, q: 5, r: 5 },
      },
      story: [
        { say: '$B$ içinde $A$’nın payı 0,8; dışında 0,3. $B$ bilgisi oranı değiştiriyor: olaylar **bağımlı**.', set: { b: 6, q: 8, r: 3 } },
        { say: 'İki yükseklik de 0,5: çizgi düz. $B$ bilinse de bilinmese de $A$’nın oranı 0,5: olaylar **bağımsız**.', set: { q: 5, r: 5 } },
        { say: 'Yeşil alan genişlik çarpı yükseklik: $P(A \\cap B) = 0{,}6 \\cdot 0{,}5 = P(B) \\cdot P(A)$.', set: {} },
        { say: '$B$’nin genişliği değişse de çizgi düz kalır; çarpma kuralı bozulmaz.', set: { b: 3 } },
        { say: '“Ayrık” başka şeydir: birlikte olamıyorlarsa $B$ bilgisi $A$’yı **sıfırlar**. Çizgi kırık; ayrık olaylar bağımsız değildir.', set: { b: 6, q: 0, r: 5 } },
      ],
      rule: '$A$ ile $B$ bağımsızsa:\n\n- $P(A \\mid B) = P(A)$\n- $P(A \\cap B) = P(A) \\cdot P(B)$\n- $P(A \\cup B) = P(A) + P(B) - P(A) \\cdot P(B)$\n\nEşit olan sayılar değil, **oranlardır**.',
      hook: { icon: '📏', cue: 'İki olayın bağımsız olduğu nasıl anlaşılır?', line: 'Bilgi oranı bozmuyorsa bağımsız.', means: 'Kareyi düşün: $B$ sütununda da dışında da dolu kısım aynı yükseklikteyse çizgi düzdür. Bir tarafa geçmek hiçbir şeyi değiştirmez.' },
      check: (rng) => {
        const kind = pick(rng, ['menu', 'menu', 'birlesim', 'bul']);
        if (kind === 'menu') {
          const [u, v] = pick(rng, [[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [1, 4], [1, 3], [3, 8]]); const [t, w] = until(rng, () => [int(rng, 2, 5), int(rng, 2, 8)], ([x, y]) => x !== y && v * (x + y) <= 60); const [a, c, rest, right] = [v * t, u * t, v * w, u * w]; const N = a + rest;
          return quiz(rng, {
            stem: `${N} kişilik bir kursta ${a} kişi satranç biliyor; bunların ${ek(c, 'si')} gözlüklü. Seçilen kişinin satranç bilmesi ile gözlüklü olması **bağımsız** olaylardır. Satranç **bilmeyen** kaç gözlüklü vardır?`, right, valid: (x) => x > 0,
            wrong: [[right + c, 'Bu, bütün gözlüklüler; satranç bilenleri çıkar.'], [c, 'Eşit olan sayılar değil, oranlar.'], [rest - right, 'Bu, satranç bilmeyen **gözlüksüzler**.'], [a - c, 'Bu, satranç bilen gözlüksüzler.']],
            first: 'Gözlüklü oranı iki grupta aynıdır.', solution: [`Satranç bilenlerde oran $${over(c, a)}$.`, `Bilmeyen ${rest} kişide: $${rest} \\cdot ${tex(rat(c, a))} = ${right}$.`], data: { kind, N, a, c },
          });
        }
        const [p, q] = until(rng, () => [pick(rng, CHANCE), pick(rng, CHANCE)], ([x, y]) => x !== y && x.d * y.d <= 20); const pq = mul(p, q); const u = not(mul(not(p), not(q)));
        if (kind === 'bul') {
          return quiz(rng, {
            stem: `$A$ ve $B$ bağımsız olaylardır. $P(A) = ${tex(p)}$ ve $P(A \\cup B) = ${tex(u)}$ olduğuna göre, $P(B)$ kaçtır?`, right: q, valid: inside,
            wrong: [[add(u, rat(-p.n, p.d)), 'Kesişim 0 değil: bağımsız olaylar ayrık değildir.'], [pq, 'Bu, $P(A \\cap B)$.'], [not(q), 'Bu, $B$’nin olmaması.'], ...near(q.n, q.d), ...near(1, 5), ...near(3, 7)],
            first: '$P(B) = x$ yaz: kesişim $P(A) \\cdot x$.', solution: [`$${tex(p)} + x - ${tex(p)}x = ${tex(u)}$.`, `$${tex(not(p))}x = ${tex(add(u, rat(-p.n, p.d)))}$, $x = ${tex(q)}$.`], data: { kind, p, u },
          });
        }
        return quiz(rng, {
          stem: `$A$ ve $B$ bağımsız olaylardır. $P(A) = ${tex(p)}$ ve $P(B) = ${tex(q)}$ olduğuna göre, $P(A \\cup B)$ kaçtır?`, right: u, valid: inside,
          wrong: [[add(p, q), 'Kesişim iki kez sayıldı: $P(A) \\cdot P(B)$ çıkar.'], [pq, 'Bu, $P(A \\cap B)$.'], [not(u), 'Bu, ikisinin de olmaması.'], [add(u, rat(-pq.n, pq.d)), 'Bu, **yalnız biri**; ikisi birden de sayılır.'], ...near(u.n, u.d)],
          first: 'Kesişimi çarparak bul.', solution: [`$P(A \\cap B) = ${tex(p)} \\cdot ${tex(q)} = ${tex(pq)}$.`, `$${tex(p)} + ${tex(q)} - ${tex(pq)} = ${tex(u)}$.`], data: { kind, p, q },
        });
      },
    },
    {
      id: 'agac', short: 'Ağaç', title: 'Dalda çarp, uçta topla',
      scene: 'agac', setup: { a: 1, c: 1, geri: 0 },
      wonder: {
        say: 'A torbasında 1 kırmızı 1 mavi, B torbasında 1 kırmızı 3 mavi top var. Rastgele bir torba seçilip içinden bir top çekiliyor.',
        ask: 'Kırmızı gelme olasılığı $\\dfrac{2}{6}$ mıdır?',
        options: ['Evet: 6 topun 2’si kırmızı', 'Hayır, daha büyük', 'Hayır, daha küçük'], answer: 1,
        why: 'Önce **torba** seçiliyor; A’daki tek kırmızı, B’dekinden daha sık çıkar. $\\dfrac{1}{2} \\cdot \\dfrac{1}{2} + \\dfrac{1}{2} \\cdot \\dfrac{1}{4} = \\dfrac{3}{8}$.',
      },
      mission: {
        say: 'Dal kalınlığı olasılıktır. Torbalardaki kırmızı sayısını değiştir.',
        goals: [{ text: 'Kırmızı gelme olasılığını **1/2** yap.', done: (s) => s.geri === 0 && 2 * s.a + s.c === 4 }, { text: 'Kırmızı geldiği bilinirken, A’dan gelmiş olma olasılığını **4/5** yap.', done: (s) => s.geri === 1 && s.a === 2 && s.c === 1 }],
        hints: ['A’daki bir kırmızı 1/4, B’deki bir kırmızı 1/8 ekler.', '“Kırmızı geldi” düğmesini aç; A’nın payı B’ninkinin 4 katı olmalı.'],
        sample: { a: 2, c: 1, geri: 1 },
      },
      story: [
        { say: 'İlk dal torba seçimi: $\\dfrac{1}{2}$ ve $\\dfrac{1}{2}$.', set: { a: 1, c: 1, geri: 0 } },
        { say: 'Dal boyunca **çarp**: A’dan kırmızı $\\dfrac{1}{2} \\cdot \\dfrac{1}{2} = \\dfrac{1}{4}$, B’den kırmızı $\\dfrac{1}{2} \\cdot \\dfrac{1}{4} = \\dfrac{1}{8}$.', set: {} },
        { say: 'Kırmızıya giden iki uç var, **topla**: $\\dfrac{1}{4} + \\dfrac{1}{8} = \\dfrac{3}{8}$.', set: {} },
        { say: 'Şimdi sonuç biliniyor: top kırmızı. Mavi uçlar silindi, evren $\\dfrac{3}{8}$ oldu.', set: { geri: 1 } },
        { say: 'A’dan gelmiş olma: $\\dfrac{1}{4} : \\dfrac{3}{8} = \\dfrac{2}{3}$. Geriye sormak da evreni küçültmektir.', set: {} },
      ],
      rule: '1. Aşamaları sırayla dallandır.\n2. Dal **boyunca** çarp.\n3. İstenen sonuca giden **uçları** topla.\n4. Sonuç bilinip ilk aşama soruluyorsa: istenen uç : o sonuca giden bütün uçlar.',
      hook: { icon: '🌳', cue: 'Ağaç diyagramında nerede çarpılır, nerede toplanır?', line: 'Dal boyunca çarp, uçlarda topla.', means: 'Bir dalda yürümek “bu **ve** şu”dur: çarpılır. Ayrı uçlar “bu **ya da** şu”dur: toplanır.' },
      check: (rng) => {
        const kind = pick(rng, ['torba', 'torba', 'geri', 'yuzde']);
        if (kind === 'yuzde') {
          const [p, x, y] = until(rng, () => [10 * int(rng, 2, 8), 5 * int(rng, 4, 16), 5 * int(rng, 1, 8)], ([a, b, c]) => b > c + 5 && (a * b + (100 - a) * c) % 100 === 0 && a !== 50); const right = (p * x + (100 - p) * y) / 100;
          return quiz(rng, {
            stem: `Yarın yağmur yağma olasılığı %${p}. Servis, yağmurlu günde %${x}, yağmursuz günde %${y} olasılıkla gecikiyor. Servisin yarın gecikme olasılığı **yüzde** kaçtır?`, right, valid: (v) => v > 0 && v < 100 && Number.isInteger(v),
            wrong: [[(x + y) / 2, 'Dallar eş olası değil; her dalı kendi olasılığıyla çarp.'], [(p * x) / 100, 'Yağmursuz günde de gecikebilir.'], [((100 - p) * y) / 100, 'Yağmurlu dal unutulmuş.'], [((100 - p) * x + p * y) / 100, 'Dallar yer değiştirmiş.'], [x + y, null]],
            first: 'İki dal: yağmurlu, yağmursuz.', solution: [`$\\dfrac{${p}}{100} \\cdot \\dfrac{${x}}{100} + \\dfrac{${100 - p}}{100} \\cdot \\dfrac{${y}}{100} = \\dfrac{${right}}{100}$.`], data: { kind, p, x, y },
          });
        }
        const [a, b, c, d] = bags(rng); const [n, m] = [a + b, c + d]; const [left, up] = [rat(a, 2 * n), rat(c, 2 * m)]; const red = add(left, up);
        if (kind === 'geri') {
          const right = rat(a * m, a * m + c * n);
          return quiz(rng, {
            stem: `${bagText(a, b, c, d)} Topun **kırmızı geldiği bilindiğine göre**, A torbasından çekilmiş olma olasılığı kaçtır?`, right, valid: inside,
            wrong: [[rat(a, a + c), 'Toplar tek torbada değil; önce torba seçiliyor.'], [left, 'Bu, A seçilip kırmızı gelmesi; kırmızı evrenine böl.'], [rat(1, 2), 'Kırmızı bilgisi, torbaların olasılığını değiştirir.'], [not(right), 'Bu, B torbası.'], [rat(a, n), 'Yön ters: bu, A’dan çekilince kırmızı gelmesi.']],
            first: 'Evren: kırmızıya giden iki uç.', solution: [`A ucu $\\dfrac{1}{2} \\cdot \\dfrac{${a}}{${n}} = ${tex(left)}$, B ucu $\\dfrac{1}{2} \\cdot \\dfrac{${c}}{${m}} = ${tex(up)}$.`, `$${tex(left)} : \\left(${tex(left)} + ${tex(up)}\\right) = ${tex(right)}$.`], data: { kind, a, b, c, d },
          });
        }
        return quiz(rng, {
          stem: `${bagText(a, b, c, d)} Topun **kırmızı** olma olasılığı kaçtır?`, right: red, valid: inside,
          wrong: [[rat(a + c, n + m), 'Toplar tek torbada değil; önce torba seçiliyor.'], [add(rat(a, n), rat(c, m)), 'Torba seçiminin $\\dfrac{1}{2}$’si unutulmuş.'], [mul(rat(a, n), rat(c, m)), 'Tek top çekiliyor; dallar çarpılmaz, toplanır.'], [not(red), 'Bu, mavi olma olasılığı.'], [left, 'B torbası dalı unutulmuş.'], ...near(red.n, red.d)],
          first: 'İki dal: A torbası, B torbası.', solution: [`$\\dfrac{1}{2} \\cdot \\dfrac{${a}}{${n}} + \\dfrac{1}{2} \\cdot \\dfrac{${c}}{${m}} = ${tex(left)} + ${tex(up)} = ${tex(red)}$.`], data: { kind, a, b, c, d },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'tablo', title: 'Tablodan koşullu okuma', exam: 'AYT',
      see: '“Seçilen kişinin öğrenci olduğu bilindiğine göre, macera filmine gelmiş olma olasılığı…”',
      move: 'Bilinen satırı ya da sütunu işaretle; payda yalnız **onun toplamı**.',
      trap: 'Genel toplama bölmek.',
      make: (rng) => {
        const films = ['Komedi', 'Macera', 'Belgesel']; const x = until(rng, () => films.map(() => [int(rng, 2, 15), int(rng, 2, 15)]), (m) => { const s = m.reduce((t, r) => t + r[0], 0); return s % 5 === 0 && s <= 40; }); const i = int(rng, 0, 2); const row = rng() < 0.5; const [stu, adult] = [0, 1].map((j) => x.reduce((t, r) => t + r[j], 0)); const c = x[i][0]; const film = x[i][0] + x[i][1]; const bot = row ? film : stu; const name = films[i].toLocaleLowerCase('tr');
        return quiz(rng, {
          stem: 'Bir sinemada üç salona gelenlerin sayıları:', lines: films.map((f, j) => `**${f}:** ${x[j][0]} öğrenci, ${x[j][1]} yetişkin`),
          ask: row ? `Rastgele seçilen kişinin **${name} salonunda olduğu bilindiğine göre**, öğrenci olma olasılığı kaçtır?` : `Rastgele seçilen kişinin **öğrenci olduğu bilindiğine göre**, ${name} salonunda olma olasılığı kaçtır?`, right: rat(c, bot), valid: inside,
          wrong: [[rat(c, row ? stu : film), 'Payda, **bilinen** grubun toplamıdır.'], [rat(c, stu + adult), 'Genel toplama bölünmüş; bilgi evreni küçültür.'], [rat(row ? stu : film, stu + adult), 'Verilen bilgi kullanılmamış.'], ...near(c, bot)],
          first: row ? `Evren: ${name} salonundaki ${film} kişi.` : `Evren: ${stu} öğrenci.`, solution: [row ? `${name[0].toLocaleUpperCase('tr')}${name.slice(1)} salonu $${x[i][0]} + ${x[i][1]} = ${film}$ kişi.` : `Öğrenciler $${x.map((r) => r[0]).join(' + ')} = ${stu}$ kişi.`, `$${over(c, bot)}$.`], data: { x, i, row },
        });
      },
    },
    {
      id: 'iki-zar-bilgi', title: 'İki zarda ipucu', exam: 'AYT',
      see: '“Toplamlarının 8 olduğu bilindiğine göre, zarlardan birinin 5 gelmiş olma olasılığı…”',
      move: 'Payda 36 değil: bilgiye uyan **ikilileri** yaz, içinden say.',
      trap: '(3, 5) ile (5, 3) ayrı sonuçlardır; (4, 4) tektir.',
      make: (rng) => {
        const kind = pick(rng, ['var', 'var', 'ayni', 'farkli', 'grup']);
        if (kind === 'grup') {
          const even = rng() < 0.5; const t = 2 * int(rng, even ? 3 : 2, even ? 5 : 4); const c = 3 - Math.abs(t - (even ? 8 : 6)) / 2;
          return quiz(rng, {
            stem: `İki zar atılıyor. İki sayının da **${even ? 'çift' : 'tek'}** olduğu bilindiğine göre, toplamın ${t} olma olasılığı kaçtır?`, right: rat(c, 9), valid: inside,
            wrong: [[rat(c, 36), 'Evren 36 değil: $3 \\cdot 3 = 9$ sonuç kaldı.'], [rat(6 - Math.abs(7 - t), 36), 'Verilen bilgi kullanılmamış.'], [rat(c, 18), null], ...near(c, 9)],
            first: `Evren: iki sayı da ${even ? 'çift' : 'tek'}, $3 \\cdot 3 = 9$ sonuç.`, solution: [`Toplamı ${t} olan ${c} sonuç var. $${over(c, 9)}$.`], data: { known: [even ? 'cift' : 'tek'], ask: ['toplam', t] },
          });
        }
        if (kind === 'farkli') {
          const t = int(rng, 4, 10); const c = 6 - Math.abs(7 - t) - (t % 2 ? 0 : 1);
          return quiz(rng, {
            stem: `İki zar atılıyor. Üste gelen sayıların **farklı** olduğu bilindiğine göre, toplamın ${t} olma olasılığı kaçtır?`, right: rat(c, 30), valid: inside,
            wrong: [[rat(6 - Math.abs(7 - t), 36), 'Verilen bilgi kullanılmamış.'], [rat(c, 36), 'Evren 36 değil; eşit gelen 6 sonuç silindi.'], [t % 2 ? null : rat(c + 1, 30), `(${t / 2}, ${t / 2}) farklı değil; silinmişti.`], ...near(c, 30)],
            first: 'Evren: $36 - 6 = 30$ sonuç.', solution: [`Toplamı ${t} olan, sayıları farklı ${c} sonuç var. $${over(c, 30)}$.`], data: { known: ['farkli'], ask: ['toplam', t] },
          });
        }
        const [t, v] = until(rng, () => [int(rng, 4, 10), int(rng, 1, 6)], ([x, y]) => (kind === 'ayni' ? x % 2 === 0 : x - y >= 1 && x - y <= 6 && x !== 2 * y)); const n = 6 - Math.abs(7 - t); const c = kind === 'ayni' ? 1 : 2;
        return quiz(rng, {
          stem: `İki zar atılıyor. Üste gelen sayıların toplamının **${t}** olduğu bilindiğine göre, ${kind === 'ayni' ? 'iki sayının aynı olma' : `sayılardan birinin ${v} olma`} olasılığı kaçtır?`, right: rat(c, n), valid: inside,
          wrong: [[rat(c, 36), `Evren 36 değil; toplamı ${t} olan ${n} sonuç.`], [kind === 'ayni' ? rat(1, 6) : rat(1, n), kind === 'ayni' ? 'Verilen bilgi kullanılmamış.' : `(${v}, ${t - v}) ile (${t - v}, ${v}) ayrı sonuçlar.`], [kind === 'ayni' ? rat(2, n) : rat(11, 36), kind === 'ayni' ? `(${t / 2}, ${t / 2}) tek sonuçtur.` : 'Verilen bilgi kullanılmamış.'], ...near(c, n), ...near(1, 7)],
          first: `Toplamı ${t} olan ikilileri yaz.`, solution: [`Evren: ${range(Math.max(1, t - 6), Math.min(6, t - 1)).map((a) => `(${a}, ${t - a})`).join(', ')}.`, `${n} sonucun ${ek(c, 'si')} uygun: $${over(c, n)}$.`], data: { known: ['toplam', t], ask: kind === 'ayni' ? ['ayni'] : ['var', v] },
        });
      },
    },
    {
      id: 'ilk-basari', title: 'Aranan tam kaçıncıda çıkıyor?', exam: 'AYT',
      see: '“Yanlış kartı elinde tutup bir daha çekiyor; otobüs kartını üçüncü denemede bulma olasılığı…”',
      move: 'Önceki başarısızlıkları da zincire yaz, her adımda payı ve paydayı azalt.',
      trap: 'Yalnız son halkayı yazmak.',
      make: (rng) => {
        const t = pick(rng, [2, 3, 3]); const [k, m] = until(rng, () => [int(rng, 1, 5), int(rng, 2, 6)], ([x, y]) => y >= t && x + y >= 5 && x + y <= 9); const n = k + m; const fail = range(0, t - 2).map((i) => [m - i, n - i]); const list = [...fail, [k, n - t + 1]]; const [a, b] = [0, 1].map((j) => list.reduce((p, x) => p * x[j], 1)); const [fa, fb] = [0, 1].map((j) => fail.reduce((p, x) => p * x[j], 1));
        return quiz(rng, {
          stem: `Bir kutuda ${k} dolu, ${m} boş pil var. Piller birer birer deneniyor, denenen kutuya geri konmuyor. **İlk dolu pilin ${t}. denemede** bulunma olasılığı kaçtır?`, right: rat(a, b), valid: inside,
          wrong: [[rat(k, n - t + 1), 'Bu yalnız son halka; önceki denemelerin boş çıkması da zincire girer.'], [rat(m ** (t - 1) * k, n ** t), 'Denenen pil geri konmuyor; pay ve payda azalmalı.'], [rat(fa, fb), `Bu, ilk ${t === 2 ? '' : '2 '}pilin boş çıkması; ${t}. pil de dolu gelmeli.`], [rat(k, n), 'Bu, ilk denemede bulma.'], ...near(a, b)],
          first: `İlk ${t === 2 ? '' : '2 '}deneme boş, ${t}. deneme dolu.`, solution: [`$${list.map(([p, q]) => `\\dfrac{${p}}{${q}}`).join(' \\cdot ')} = ${tex(rat(a, b))}$.`], data: { k, m, t },
        });
      },
    },
    {
      id: 'sonuc-biliniyor', title: 'Sonuçtan geriye sorma', exam: 'AYT',
      see: '“Seçilen parçanın kusurlu olduğu bilindiğine göre, A makinesinde üretilmiş olma olasılığı…”',
      move: 'Kusurluya giden uçları bul: istenen uç : bütün kusurlu uçlar.',
      trap: 'Kusur yüzdesini doğrudan cevap sanmak; makinelerin üretim payı da girer.',
      make: (rng) => {
        const [p, x, y] = until(rng, () => [10 * int(rng, 2, 8), int(rng, 1, 10), int(rng, 1, 10)], ([a, b, c]) => b !== c && a !== 50 && rat(a * b, a * b + (100 - a) * c).d <= 13); const [A, B] = [p * x, (100 - p) * y]; const right = rat(A, A + B);
        return quiz(rng, {
          stem: `Bir fabrikada parçaların %${ek(p, 'si')} A, kalanı B makinesinde üretiliyor. A’nın ürettiklerinin %${ek(x, 'si')}, B’nin ürettiklerinin %${ek(y, 'si')} kusurlu. Rastgele seçilen parçanın **kusurlu olduğu bilindiğine göre**, A makinesinde üretilmiş olma olasılığı kaçtır?`, right, valid: inside,
          wrong: [[rat(x, x + y), 'Makinelerin üretim payı da girer.'], [not(right), 'Bu, B makinesi.'], [rat(p, 100), 'Kusurlu bilgisi kullanılmamış.'], [rat(x, 100), 'Yön ters: bu, A’nın parçasının kusurlu olması.'], ...near(right.n, right.d)],
          first: '1000 parça düşün; kusurluları say.', solution: [`1000 parçada A’dan ${10 * p}, kusurlu ${A / 10}; B’den ${1000 - 10 * p}, kusurlu ${B / 10}.`, `$\\dfrac{${A / 10}}{${A / 10} + ${B / 10}} = ${tex(right)}$.`], data: { p, x, y },
        });
      },
    },
    {
      id: 'ayni-yer', title: 'İki kez seçip aynı yere gelmek', exam: 'AYT',
      see: '“Arabasını hangi otoparka koyduğunu unutuyor… aradığı otoparkın doğru otopark olma olasılığı…”',
      move: 'Her yer için olasılığını **kendisiyle** çarp (iki seçim bağımsız), sonra topla.',
      trap: 'Yerleri eş olası saymak: önce kapı seçiliyorsa az seçenekli kapının yerleri daha olasıdır.',
      make: (rng) => {
        const [n, m] = until(rng, () => [int(rng, 2, 6), int(rng, 2, 7)], ([x, y]) => x < y && lcm(x, y) <= 30); const right = rat(n + m, 4 * n * m);
        return quiz(rng, {
          stem: `Bir otelin birinci katında ${n}, ikinci katında ${m} oda var. Bir konuk önce rastgele bir kat, sonra o kattan rastgele bir oda seçiyor; ertesi gün seçimi baştan yapıyor. **Aynı odayı** seçme olasılığı kaçtır?`, right, valid: inside,
          wrong: [[rat(1, n + m), 'Odalar eş olası değil: önce kat seçiliyor.'], [rat(n + m, 2 * n * m), 'İkinci günün kat seçimi de $\\dfrac{1}{2}$ olasılıklı.'], [rat(1, 4 * n * m), 'Uygun odaların hepsini topla.'], [rat(1, 2 * n), null], [rat(1, 2 * m), null], ...near(right.n, right.d)],
          first: `Birinci kattan bir oda: $\\dfrac{1}{2} \\cdot \\dfrac{1}{${n}}$.`, solution: [`Birinci katta bir oda $\\dfrac{1}{${2 * n}}$, ikinci katta $\\dfrac{1}{${2 * m}}$.`, `$${n} \\cdot \\left(\\dfrac{1}{${2 * n}}\\right)^2 + ${m} \\cdot \\left(\\dfrac{1}{${2 * m}}\\right)^2 = \\dfrac{1}{${4 * n}} + \\dfrac{1}{${4 * m}} = ${tex(right)}$.`], data: { n, m },
        });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0134', stop: 'evren', first: 'Bilgi: çarpım çift. Önce bu evreni say.', steps: ['7 rakamdan 2’si $C(7, 2) = 21$ yolla seçilir. Çarpımı tek olanlar $C(4, 2) = 6$. Evren $21 - 6 = 15$.', 'Çarpım da toplam da çiftse iki rakam da çifttir: $C(3, 2) = 3$.', '$\\dfrac{3}{15} = \\dfrac{1}{5}$.'] },
    { code: 'AYT_Sayisal-0132', stop: 'zincir', first: 'Üçüncüde bulmak için ilk iki kart yanlış olmalı.', steps: ['Çekilen kart elde kaldığı için her adımda bir kart eksilir.', '$\\dfrac{3}{4} \\cdot \\dfrac{2}{3} \\cdot \\dfrac{1}{2} = \\dfrac{1}{4}$.'] },
    { code: 'AYT_Sayisal-0123', stop: 'bagimsiz', first: 'Bağımsızsa acılı oranı, etlilerde ve bütün menüde aynıdır.', steps: ['Etli yemek $8 + 6 = 14$, acılı oranı $\\dfrac{8}{14} = \\dfrac{4}{7}$.', 'Bütün menüde acılı: $35 \\cdot \\dfrac{4}{7} = 20$.', 'Etsiz ve acılı: $20 - 8 = 12$.'] },
    { code: 'AYT_Sayisal-0137', stop: 'agac', first: 'Önce otobüsün geliş dalı, sonra yetişen süreler.', steps: ['09.02’de gelirse 120 saniye var; yalnız 100 saniyelik yol yetişir: $\\dfrac{1}{2}$.', '09.03’te gelirse 180 saniye var; 100 ve 150 saniye yetişir: $\\dfrac{1}{2} + \\dfrac{3}{10} = \\dfrac{8}{10}$.', '$\\dfrac{7}{10} \\cdot \\dfrac{5}{10} + \\dfrac{3}{10} \\cdot \\dfrac{8}{10} = \\dfrac{35 + 24}{100} = \\dfrac{59}{100}$.'] },
    { code: 'AYT_Sayisal-0138', stop: 'agac', first: 'Her otopark için: park etme olasılığı çarpı arama olasılığı.', steps: ['Birinci kapının bir otoparkı $\\dfrac{1}{2} \\cdot \\dfrac{1}{2} = \\dfrac{1}{4}$, ikinci kapının bir otoparkı $\\dfrac{1}{2} \\cdot \\dfrac{1}{3} = \\dfrac{1}{6}$.', '$2 \\cdot \\left(\\dfrac{1}{4}\\right)^2 + 3 \\cdot \\left(\\dfrac{1}{6}\\right)^2 = \\dfrac{1}{8} + \\dfrac{1}{12} = \\dfrac{5}{24}$.'] },
    { code: 'AYT_Sayisal-0131', first: 'Her karıncanın 3 ayrıtı var: $3 \\cdot 3 = 9$ eş olası seçim.', steps: ['İkisi de aradaki ayrıtı seçerse yolda karşılaşırlar: 1 durum.', 'İkisi de aynı üçüncü köşeye giderse orada karşılaşırlar: 2 köşe, 2 durum.', '$\\dfrac{1 + 2}{9} = \\dfrac{1}{3}$.'] },
    { code: 'AYT_Sayisal-0133', first: 'Zaten 5 doğru var; geriye “her bölümden en az 2” koşulu kalıyor.', steps: ['8 sorudan 5’i $C(8, 5) = 56$ yolla seçilir.', 'Uygun dağılım 2 + 3 ya da 3 + 2: $2 \\cdot C(4, 2) \\cdot C(4, 3) = 48$.', '$\\dfrac{48}{56} = \\dfrac{6}{7}$.'] },
    { code: 'AYT_Sayisal-0135', first: 'Kapak ve tencere birlikte seçiliyor: $3 \\cdot 6 = 18$ ikili.', steps: ['Büyük kapak 6, orta kapak 5, küçük kapak 3 tencereyi kapatır.', '$\\dfrac{6 + 5 + 3}{18} = \\dfrac{14}{18} = \\dfrac{7}{9}$.'] },
    { code: 'AYT_Sayisal-0136', first: 'Önce seçeneği dar olanı yerleştir: Zehra.', steps: ['Çekler iki kıza $4 \\cdot 3 = 12$ yolla dağıtılır.', 'Zehra’ya 600 ya da 800: 2 yol. Yasemin’e 400, 600, 800’den kalan ikisinden biri: 2 yol.', '$\\dfrac{2 \\cdot 2}{12} = \\dfrac{1}{3}$.'] },
  ],
};
