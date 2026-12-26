import { ek, int, pick, quiz, range, rat, rngFrom, say, tex, until } from '../make.js';
import { C } from './kombinasyon.js';
import { fact, perm } from './sayma-permutasyon.js';

/** İki zar ızgarası: m mavi, k kırmızı zar. */
const EVENTS = { toplam: (m, k, t) => m + k === t, cift: (m, k) => m === k, buyuk: (m, k) => m > k };
export const cells = ({ olay, t }) => range(1, 6).flatMap((k) => range(1, 6).filter((m) => EVENTS[olay](m, k, t)).map((m) => [m, k]));

/** 1000 atışlık tekrarlanabilir para denemesi; 1 tura, 0 yazı. */
export const toss = (tohum) => { const r = rngFrom(tohum * 7919 + 13); return Array.from({ length: 1000 }, () => (r() < 0.5 ? 1 : 0)); };
export const heads = (list, n) => list.slice(0, n).reduce((a, b) => a + b, 0);
/** İlk n atışta, 5 turanın hemen ardından gelen atışların sıra numaraları. */
export const afterFive = (list, n) => range(5, n - 1).filter((i) => list.slice(i - 5, i).every((x) => x === 1));
const wild = (s) => Math.abs(heads(toss(s.tohum), 10) - 5) >= 2;
const RUN = toss(10); const [H10, H100, H1000] = [10, 100, 1000].map((n) => heads(RUN, n)); const NEXT = afterFive(RUN, 1000).map((i) => RUN[i]); const NEXT_T = NEXT.filter((x) => x).length;

export const kart = (a, b, N = 30) => { const all = range(1, N); return { A: all.filter((x) => x % a === 0), B: all.filter((x) => x % b === 0), AB: all.filter((x) => x % a === 0 && x % b === 0) }; };
/** n zarda en az bir 6 gelme olasılığı. */
export const six = (n) => 1 - (5 / 6) ** n;
/** Torba: k kırmızı, m mavi; hücre = (1. top, 2. top). */
export function draw({ k, m, mod, olay }) {
  const all = range(0, k + m - 1).flatMap((i) => range(0, k + m - 1).filter((j) => mod === 'geri' || (mod === 'ayni' ? i < j : i !== j)).map((j) => [i, j]));
  return { all, hit: all.filter(([i, j]) => (olay === 'kk' ? i < k && j < k : (i < k) !== (j < k))) };
}
const ratio = (s) => { const d = draw(s); return d.hit.length / d.all.length; };

export const mul = (...l) => rat(l.reduce((p, x) => p * x.n, 1), l.reduce((p, x) => p * x.d, 1));
export const add = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d);
export const not = (p) => rat(p.d - p.n, p.d);
const F = (list) => list.map(([n, d]) => rat(n, d));
const CHANCE = F([[1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [3, 5], [1, 4], [4, 5]]);
export const inside = (v) => v > 0 && v < 1;
/** Doldurma şıkları: payı bir oynat, tümleyenini yaz. */
export const near = (n, d) => [[rat(n + 1, d), null], [n > 1 ? rat(n - 1, d) : null, null], [rat(d - n, d), null], [rat(n + 2, d), null]];
const cut = (n, d) => { const r = rat(n, d); return r.d === d ? '' : ` = ${tex(r)}`; };
export const over = (n, d) => `\\dfrac{${n}}{${d}}${cut(n, d)}`;

const FACES = [['çift', [2, 4, 6]], ['tek', [1, 3, 5]], ['asal', [2, 3, 5]], ['4’ten büyük', [5, 6]], ['3’ten küçük', [1, 2]], ['3’ün katı', [3, 6]]];

export default {
  id: 'olasilik',
  scenes: {
    zarlar: { title: '36 kutu', initial: { olay: 'toplam', t: 4 } },
    para: { title: 'Para deneyi', initial: { n: 10, tohum: 2, iz: 0 }, smooth: ['n'] },
    kart: { title: '30 karttan biri', initial: { a: 2, b: 3 } },
    alti: { title: 'En az bir 6', initial: { n: 1 } },
    torba: { title: 'İki top çek', initial: { k: 3, m: 2, mod: 'sirali', olay: 'kk' } },
  },
  stops: [
    {
      id: 'uzay', short: 'Eş olası sonuçlar', title: 'Değerleri değil, kutuları say',
      scene: 'zarlar', setup: { olay: 'toplam', t: 4 },
      wonder: {
        say: 'İki zar atılıyor. Toplam 2, 3, …, 12 olabilir: 11 farklı değer.',
        ask: 'Toplamın 7 gelme olasılığı $\\dfrac{1}{11}$ midir?',
        options: ['Evet: 11 değerden biri', 'Hayır: 7 daha sık gelir', 'Hayır: 7 daha seyrek gelir'], answer: 1,
        why: '11 değer eş olası değil. Eş olası olan, zarların 36 sonucu. Bunların 6’sında toplam 7: $\\dfrac{6}{36} = \\dfrac{1}{6}$.',
      },
      mission: {
        say: 'Her kutu bir sonuç: sütun mavi zar, satır kırmızı zar. Toplamı değiştir.',
        goals: [{ text: 'Olasılığı $\\dfrac{5}{36}$ olan bir toplam bul.', done: (s) => s.olay === 'toplam' && cells(s).length === 5 }, { text: '**En olası** toplamı bul.', done: (s) => s.olay === 'toplam' && s.t === 7 }],
        hints: ['5 kutunun yandığı köşegen.', 'En uzun köşegen.'],
        sample: { olay: 'toplam', t: 7 },
      },
      story: [
        { say: 'Toplam 2 için tek kutu var: $(1, 1)$. Olasılığı $\\dfrac{1}{36}$.', set: { olay: 'toplam', t: 2 } },
        { say: 'Toplam 3 için iki kutu: mavi 1, kırmızı 2 **ve** mavi 2, kırmızı 1. Zarlar ayrı; bunlar iki ayrı sonuç.', set: { t: 3 } },
        { say: 'Toplam 7 bütün köşegeni yakar: 6 kutu, $\\dfrac{6}{36} = \\dfrac{1}{6}$. Sağdaki en uzun sütun.', set: { t: 7 } },
        { say: 'İki zarın aynı gelmesi öbür köşegen: yine 6 kutu, $\\dfrac{1}{6}$.', set: { olay: 'cift' } },
        { say: 'Aynı olmayan 30 kutunun yarısında mavi büyük: $\\dfrac{15}{36}$. Kural hep aynı: yanan kutular : bütün kutular.', set: { olay: 'buyuk' } },
      ],
      rule: '- Sonuçlar **eş olası** olmalı: $P(A) = \\dfrac{\\text{istenen}}{\\text{hepsi}}$\n- İki zar: $6 \\cdot 6 = 36$ sonuç; $(2, 3)$ ile $(3, 2)$ ayrı.\n- $n$ para: $2^n$ sonuç.\n- Olasılık 0 ile 1 arasındadır.',
      hook: { icon: '🎲', cue: 'Olasılıkta paydaya ne yazılır?', line: 'Değerleri değil, kutuları say.', means: 'Toplam 7 altı kutudan, toplam 2 tek kutudan gelir. Eş olası olan kutulardır, toplamlar değil; payda kutu sayısıdır.' },
      check: (rng) => {
        const kind = pick(rng, ['toplam', 'enaz', 'fark', 'para', 'kart']); const box = (t) => 6 - Math.abs(t - 7);
        if (kind === 'toplam') {
          const t = int(rng, 3, 11); const c = box(t); const u = range(1, 6).filter((m) => t - m >= m && t - m <= 6).length;
          return quiz(rng, {
            stem: `İki zar atılıyor. Üst yüze gelen sayıların toplamının **${t}** olma olasılığı kaçtır?`, right: rat(c, 36), valid: inside,
            wrong: [[rat(1, 11), 'Toplamlar eş olası değil; 36 kutuyu say.'], [rat(u, 21), '$(2, 3)$ ile $(3, 2)$ ayrı sonuç; payda 36.'], [rat(t, 36), 'Toplamın kendisi değil, kutu sayısı yazılır.'], ...near(c, 36)],
            first: `Toplamı ${t} olan sıralı ikilileri yaz.`, solution: [`${c} ikili var: ${range(Math.max(1, t - 6), Math.min(6, t - 1)).map((m) => `$(${m}, ${t - m})$`).join(', ')}.`, `$${over(c, 36)}$.`], data: { kind, t },
          });
        }
        if (kind === 'enaz') {
          const t = int(rng, 8, 11); const list = range(t, 12); const c = list.reduce((s, x) => s + box(x), 0);
          return quiz(rng, {
            stem: `İki zar atılıyor. Üst yüze gelen sayıların toplamının **en az ${t}** olma olasılığı kaçtır?`, right: rat(c, 36), valid: inside,
            wrong: [[rat(box(t), 36), `Bu, toplamın tam ${t} olması.`], [rat(c - box(t), 36), `“En az ${t}”, ${ek(t, 'i')} de içerir.`], [rat(list.length, 11), 'Toplamlar eş olası değil; 36 kutuyu say.'], ...near(c, 36)],
            first: `${list.join(', ')} toplamlarının kutularını say.`, solution: [`Kutu sayısı $${list.map(box).join(' + ')} = ${c}$.`, `$${over(c, 36)}$.`], data: { kind, t },
          });
        }
        if (kind === 'fark') {
          const d = int(rng, 1, 4); const c = 2 * (6 - d);
          return quiz(rng, {
            stem: `İki zar atılıyor. Gelen sayıların **farkının ${d}** olma olasılığı kaçtır? (Büyükten küçük çıkarılıyor.)`, right: rat(c, 36), valid: inside,
            wrong: [[rat(6 - d, 36), 'Büyük olan hangi zar? İki yönü de say.'], [rat(1, 6), 'Farklar (0–5) eş olası değil.'], [rat(d, 36), 'Farkın kendisi değil, kutu sayısı yazılır.'], ...near(c, 36)],
            first: 'Büyük olanın mavi ve kırmızı olduğu iki durum.', solution: [`Mavi büyükse ${6 - d} kutu, kırmızı büyükse ${6 - d} kutu.`, `$${over(c, 36)}$.`], data: { kind, d },
          });
        }
        if (kind === 'para') {
          const n = int(rng, 3, 5); const k = int(rng, 1, n - 1); const c = C(n, k); const all = 2 ** n;
          return quiz(rng, {
            stem: `${n} para birlikte atılıyor. **Tam ${k}** tanesinin tura gelme olasılığı kaçtır?`, right: rat(c, all), valid: inside,
            wrong: [[rat(1, n + 1), 'Tura sayıları (0, 1, …) eş olası değil.'], [rat(1, all), `Bu, belli ${k === 1 ? 'bir paranın' : `${k} paranın`} tura gelmesi; hangileri olduğunu da say.`], [rat(k, n), null], ...near(c, all)],
            first: `${n} para: $2^{${n}} = ${all}$ sonuç.`, solution: [`Hangi ${k} para tura: $C(${n}, ${k}) = ${c}$.`, `$${over(c, all)}$.`], data: { kind, n, k },
          });
        }
        const [N, d] = until(rng, () => [pick(rng, [20, 24, 25, 30, 36, 40, 50]), int(rng, 3, 8)], ([x, y]) => Math.floor(x / y) > 2); const c = Math.floor(N / d);
        return quiz(rng, {
          stem: `1’den ${ek(N, 'e')} kadar numaralanmış ${N} karttan biri rastgele çekiliyor. Çekilen sayının **${ek(d, 'in')} katı** olma olasılığı kaçtır?`, right: rat(c, N), valid: inside,
          wrong: [[N % d ? rat(1, d) : null, `${N}, ${ek(d, 'in')} katı değil; katları tek tek say.`], [rat(d, N), 'Sayının kendisi değil, kaç katı olduğu yazılır.'], ...near(c, N)],
          first: `${N} : ${d} bölümü kaç kat olduğunu verir.`, solution: [`${ek(d, 'in')} katları: ${d}, ${2 * d}, …, ${c * d}; ${c} tane.`, `$${over(c, N)}$.`], data: { kind, N, d },
        });
      },
    },
    {
      id: 'hafiza', short: 'Bağımsız adımlar', title: 'Paranın hafızası yok',
      scene: 'para', setup: { n: 10, tohum: 2, iz: 0 },
      wonder: {
        say: 'Hilesiz bir para 5 kez üst üste tura geldi.',
        ask: 'Altıncı atışta yazı gelme olasılığı kaç?',
        options: ['$\\dfrac{1}{2}$’den büyük: sıra yazıda', 'Tam $\\dfrac{1}{2}$', '$\\dfrac{1}{2}$’den küçük: tura serisi sürer'], answer: 1,
        why: 'Para öncekileri bilmez; her atış yeniden başlar. Birazdan 1000 atışta 5 turadan sonra ne geldiğini sayacaksın.',
      },
      mission: {
        say: 'Çizgi, tura oranını atış atış gösteriyor. “Yeni deneme” ile başka bir seri başlar.',
        goals: [{ text: '10 atışta oranı 0,5’ten **en az 0,2** uzak bir deneme bul.', done: (s) => s.n === 10 && wild(s) }, { text: 'Aynı denemeyi **1000** atışa uzat.', done: (s) => s.n === 1000 && wild(s) }],
        hints: ['Birkaç kez “Yeni deneme” de: 3 ya da daha az, 7 ya da daha çok tura ara.', 'Atış sayısını 1000 yap; ilk 10 atış aynı kalıyor.'],
        sample: { n: 1000, tohum: 10 },
      },
      story: [
        { say: `Bu denemede ilk 10 atışın ${ek(H10, 'si')} tura: oran ${say(H10 / 10)}. Az atışta oran çok oynar.`, set: { n: 10, tohum: 10, iz: 0 } },
        { say: `100 atışta ${H100} tura: oran ${say(H100 / 100)}.`, set: { n: 100 } },
        { say: `1000 atışta ${H1000} tura: oran ${say(H1000 / 1000)}. Çizgi 0,5’e oturdu.`, set: { n: 1000 } },
        { say: `Denge, sıra yazıya geçtiği için gelmedi: 5 tura üst üste ${NEXT.length} kez oldu, hemen ardından ${NEXT_T} tura, ${NEXT.length - NEXT_T} yazı geldi.`, set: { iz: 1 } },
        { say: 'Baştaki fark kapanmadı, çok atışın içinde eridi. Adımlar birbirini etkilemiyorsa (**bağımsız**) olasılıklar çarpılır: iki kez tura $\\dfrac{1}{2} \\cdot \\dfrac{1}{2} = \\dfrac{1}{4}$.', set: {} },
      ],
      rule: '- Önceki atışlar sonrakini **değiştirmez**.\n- Bağımsız adımlar: $P(A \\text{ ve } B) = P(A) \\cdot P(B)$\n- Çok denemede oran, olasılığa yaklaşır; tek bir atışı tahmin ettirmez.',
      hook: { icon: '🪙', cue: 'Beş turadan sonra yazı gelme olasılığı?', line: 'Paranın hafızası yok.', means: 'Her atış aynı parayla yeniden başlar, olasılık yine $\\dfrac{1}{2}$. Uzun denemede oran dengelenir, çünkü baştaki fark çok atışın içinde erir; sonraki atışlar onu kapatmaz.' },
      check: (rng) => {
        const kind = pick(rng, ['sonraki', 'seri', 'iki', 'tam1']);
        if (kind === 'sonraki') {
          const k = int(rng, 3, 7); const die = rng() < 0.5;
          return quiz(rng, {
            stem: die ? `Hilesiz bir zar ${k} kez atılmış, hiç 6 gelmemiştir. Sonraki atışta 6 gelme olasılığı kaçtır?` : `Hilesiz bir para ${k} kez atılmış, hepsinde tura gelmiştir. Sonraki atışta **yazı** gelme olasılığı kaçtır?`, right: die ? rat(1, 6) : rat(1, 2), valid: inside,
            wrong: [[die ? (k < 6 ? rat(k, 6) : rat(5, 6)) : rat(k, k + 1), 'Sıra gelmez; önceki atışlar sonrakini değiştirmez.'], [die ? rat(1, k + 1) : rat(1, 2 ** (k + 1)), die ? null : `Bu, ${k + 1} atışın baştan belirlenmiş bir sırada gelmesi.`], [die ? rat(1, 2) : rat(1, k + 1), null], [die ? rat(1, 3) : rat(1, k), null]],
            first: `İlk ${k} atış bitti; soru yalnız sonraki atış.`, solution: [die ? 'Her atışta 6 yüzden biri: $\\dfrac{1}{6}$.' : 'Her atışta iki yüzden biri: $\\dfrac{1}{2}$.'], data: { kind, die, k },
          });
        }
        if (kind === 'seri') {
          const p = pick(rng, CHANCE); const r = p.d < 4 ? int(rng, 2, 4) : int(rng, 2, 3); const right = rat(p.n ** r, p.d ** r);
          return quiz(rng, {
            stem: `Bir okçunun her atışta hedefi vurma olasılığı $${tex(p)}$ olarak biliniyor. Atışlar bağımsızdır. ${r} atışın **hepsinde** hedefi vurma olasılığı kaçtır?`, right, valid: inside,
            wrong: [[p, 'Bu, tek atış.'], [rat(p.n * r, p.d), 'Adımlar **ve** ile bağlı: toplama değil çarpma.'], [rat((p.d - p.n) ** r, p.d ** r), 'Bu, hiç vuramama olasılığı.'], [rat(p.n * r, p.d * r + 1), null], [not(right), 'Bu, en az bir kez ıskalama olasılığı.'], [rat(p.n ** r, p.d ** r + 1), null]],
            first: `${r} bağımsız adım, hepsi vuruş.`, solution: [`$${Array(r).fill(tex(p)).join(' \\cdot ')} = ${tex(right)}$.`], data: { kind, p, r },
          });
        }
        if (kind === 'iki') {
          const [name, set] = pick(rng, [...FACES, ['6', [6]], ['5’ten küçük', [1, 2, 3, 4]]]); const c = set.length; const side = pick(rng, ['tura', 'yazı']);
          return quiz(rng, {
            stem: `Bir para ve bir zar birlikte atılıyor. Paranın **${side}**, zarın **${name}** gelme olasılığı kaçtır?`, right: rat(c, 12), valid: inside,
            wrong: [[rat(3 + c, 6), 'İki koşul **birlikte** isteniyor: çarp.'], [rat(c, 6), 'Paranın koşulunu da kat.'], [rat(1 + c, 8), 'Sonuçlar $2 + 6$ değil, $2 \\cdot 6 = 12$ tane.'], [rat(1, 2), 'Zarın koşulunu da kat.'], ...near(c, 12)],
            first: 'Para ile zar birbirini etkilemez: çarp.', solution: [`$\\dfrac{1}{2} \\cdot \\dfrac{${c}}{6} = ${over(c, 12)}$.`], data: { kind, set },
          });
        }
        const [p, q] = until(rng, () => [pick(rng, CHANCE), pick(rng, CHANCE)], ([x, y]) => x.n !== y.n || x.d !== y.d); const [a, b] = [mul(p, not(q)), mul(not(p), q)]; const right = add(a, b);
        return quiz(rng, {
          stem: `İki basketbolcunun serbest atışı sayıya çevirme olasılıkları $${tex(p)}$ ve $${tex(q)}$. Birer atış yapıyorlar. **Yalnız birinin** sayı yapma olasılığı kaçtır?`, right, valid: inside,
          wrong: [[mul(p, q), 'Bu, ikisinin de sayı yapması.'], [a, 'Öbür yolu da ekle: birinci kaçırır, ikinci atar.'], [b, 'Öbür yolu da ekle: birinci atar, ikinci kaçırır.'], [add(right, mul(p, q)), 'Bu, en az birinin sayı yapması.'], [not(right), null]],
          first: 'İki yol: birinci atar, ikinci kaçırır; ya da tersi.', solution: [`Birinci atar, ikinci kaçırır: $${tex(p)} \\cdot ${tex(not(q))} = ${tex(a)}$.`, `Birinci kaçırır, ikinci atar: $${tex(not(p))} \\cdot ${tex(q)} = ${tex(b)}$.`, `Toplam $${tex(right)}$.`], data: { kind, p, q },
        });
      },
    },
    {
      id: 'birlesim', short: 'A ya da B', title: 'İki listede olanı bir kez say',
      scene: 'kart', setup: { a: 2, b: 3 },
      wonder: {
        say: '1’den 30’a kadar numaralı kartlardan biri çekiliyor. 2’nin katı 15 kart, 3’ün katı 10 kart var.',
        ask: '2’nin **ya da** 3’ün katı olma olasılığı $\\dfrac{25}{30}$ mudur?',
        options: ['Evet: 15 + 10', 'Hayır: daha küçük', 'Hayır: daha büyük'], answer: 1,
        why: '6, 12, 18, 24, 30 iki listede de var; iki kez toplandı. $15 + 10 - 5 = 20$, olasılık $\\dfrac{20}{30} = \\dfrac{2}{3}$.',
      },
      mission: {
        say: 'Mavi ve kırmızı sayıyı değiştir. Mor kartlar ikisinin de katı.',
        goals: [{ text: 'Ortak (mor) kart **kalmasın**.', done: (s) => kart(s.a, s.b).AB.length === 0 }, { text: 'Bir renk **bütünüyle** öbürünün içinde kalsın.', done: (s) => s.a !== s.b && (s.a % s.b === 0 || s.b % s.a === 0) }],
        hints: ['Ortak katları 30’dan büyük iki sayı: 5 ve 7 gibi.', '6’nın her katı 2’nin de katıdır.'],
        sample: { a: 2, b: 6 },
      },
      story: [
        { say: 'Mavi: 2’nin katları, 15 kart. Kırmızı: 3’ün katları, 10 kart. Morlar iki listede de var.', set: { a: 2, b: 3 } },
        { say: 'Morlar 6’nın katı, 5 kart. İki kez toplandı; bir kez çıkar: $15 + 10 - 5 = 20$. Olasılık $\\dfrac{20}{30} = \\dfrac{2}{3}$.', set: {} },
        { say: '5 ile 7’nin 30’a kadar ortak katı yok: **ayrık** olaylar. Doğrudan topla, $6 + 4 = 10$. Olasılık $\\dfrac{1}{3}$.', set: { a: 5, b: 7 } },
        { say: '6’nın katları zaten 2’nin katı: hepsi mor. $15 + 5 - 5 = 15$. Olasılık $\\dfrac{1}{2}$.', set: { a: 2, b: 6 } },
        { say: 'Üç durumun kuralı tek: $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$. Ayrıksa son terim 0.', set: { a: 2, b: 3 } },
      ],
      rule: '- $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$\n- Ortak sonuç yoksa (**ayrık**) doğrudan topla.\n- “Hiçbiri”: $1 - P(A \\cup B)$',
      hook: { icon: '🎴', cue: '“A ya da B” olasılığı nasıl bulunur?', line: 'Topla, ortağı bir kez çıkar.', means: 'Ortak sonuçlar hem A’nın hem B’nin sayımında vardır. Bir kez çıkarınca her sonuç tam bir kez sayılmış olur.' },
      check: (rng) => {
        const kind = pick(rng, ['kart', 'sinif', 'zar', 'kesisim']);
        if (kind === 'kart') {
          const [N, a, b] = until(rng, () => [pick(rng, [20, 24, 30, 36, 40, 50, 60]), int(rng, 2, 6), int(rng, 3, 7)], ([n, x, y]) => x < y && y % x && kart(x, y, n).AB.length > 0); const { A, B, AB } = kart(a, b, N); const u = A.length + B.length - AB.length;
          return quiz(rng, {
            stem: `1’den ${ek(N, 'e')} kadar numaralanmış ${N} karttan biri rastgele çekiliyor. Çekilen sayının **${ek(a, 'in')} ya da ${ek(b, 'in')}** katı olma olasılığı kaçtır?`, right: rat(u, N), valid: inside,
            wrong: [[rat(u + AB.length, N), 'Ortak katlar iki kez sayıldı.'], [rat(u - AB.length, N), 'Ortakları bütünüyle attın; bir kez kalmalı.'], [rat(AB.length, N), 'Bu, ikisinin de katı olma olasılığı.'], [rat(A.length, N), `${ek(b, 'in')} katlarını da ekle.`], ...near(u, N)],
            first: 'İki listeyi topla, ortak katları bir kez çıkar.', solution: [`${ek(a, 'in')} katı ${A.length}, ${ek(b, 'in')} katı ${B.length}, ikisinin de katı ${AB.length}.`, `$${A.length} + ${B.length} - ${AB.length} = ${u}$; olasılık $${over(u, N)}$.`], data: { kind, N, a, b },
          });
        }
        if (kind === 'sinif') {
          const [a, b, c] = until(rng, () => [5 * int(rng, 5, 13), 5 * int(rng, 5, 12), 5 * int(rng, 2, 7)], ([x, y, z]) => x !== y && z < Math.min(x, y) && x + y - z < 100); const u = a + b - c; const none = rng() < 0.5; const [A, B] = pick(rng, [['müzik', 'spor'], ['satranç', 'tiyatro'], ['İngilizce', 'Almanca']]);
          return quiz(rng, {
            stem: `Bir okuldaki öğrencilerin %${ek(a, 'si')} ${A}, %${ek(b, 'si')} ${B} kursuna, %${ek(c, 'si')} her iki kursa birden gidiyor. Rastgele seçilen bir öğrencinin bu kurslardan **${none ? 'hiçbirine gitmeme' : 'en az birine gitme'}** olasılığı yüzde kaçtır?`, right: none ? 100 - u : u, valid: (v) => v > 0 && v < 100, step: 5,
            wrong: [[none ? u : 100 - u, none ? 'Bu, en az birine gitme olasılığı.' : 'Bu, hiçbirine gitmeme olasılığı.'], [a + b < 100 ? (none ? 100 - a - b : a + b) : null, 'İki kursa da gidenler iki kez sayıldı.'], [a + b - 2 * c, 'Bu, yalnız birine gidenler.'], [c, 'Bu, ikisine de gidenler.']],
            first: 'Önce “en az biri”: topla, ortağı bir kez çıkar.', solution: [`En az biri: $${a} + ${b} - ${c} = ${u}$.`, ...(none ? [`Hiçbiri: $100 - ${u} = ${100 - u}$.`] : [])], data: { kind, a, b, c, none },
          });
        }
        if (kind === 'zar') {
          const [[n1, s1], [n2, s2]] = until(rng, () => [pick(rng, FACES), pick(rng, FACES)], ([x, y]) => { const w = x[1].filter((v) => y[1].includes(v)).length; const u = x[1].length + y[1].length - w; return x[0] !== y[0] && w > 0 && w < Math.min(x[1].length, y[1].length) && u < 6; }); const w = s1.filter((v) => s2.includes(v)); const u = s1.length + s2.length - w.length;
          return quiz(rng, {
            stem: `Bir zar atılıyor. Gelen sayının **${n1} ya da ${n2}** olma olasılığı kaçtır?`, right: rat(u, 6), valid: inside,
            wrong: [[rat(u + w.length, 6), `${w.join(', ')} iki listede de var; iki kez sayıldı.`], [rat(w.length, 6), 'Bu, iki koşulun birden sağlanması.'], [rat(u - w.length, 6), 'Ortakları bütünüyle attın; bir kez kalmalı.'], [rat(s1.length, 6), null], [rat(s2.length, 6), null], [rat(u - 1, 6), null], [rat(1, 6), null]],
            first: 'İki listeyi yaz, birleştir.', solution: [`${n1}: ${s1.join(', ')}. ${n2}: ${s2.join(', ')}.`, `Birleşimde ${u} sayı: $${over(u, 6)}$.`], data: { kind, s1, s2 },
          });
        }
        const [d, a, b, c] = until(rng, () => [pick(rng, [8, 10, 12, 15]), int(rng, 3, 9), int(rng, 3, 9), int(rng, 1, 4)], ([n, x, y, z]) => x !== y && z < Math.min(x, y) && x + y - z < n && x < n && y < n); const u = a + b - c;
        return quiz(rng, {
          stem: `$P(A) = ${tex(rat(a, d))}$, $P(B) = ${tex(rat(b, d))}$ ve $P(A \\cup B) = ${tex(rat(u, d))}$ olduğuna göre $P(A \\cap B)$ kaçtır?`, right: rat(c, d), valid: inside,
          wrong: [[rat(a * b, d * d), 'Olayların bağımsız olduğu söylenmedi; birleşim kuralını kullan.'], [rat(u - a, d), 'Bu, yalnız B’de olanlar.'], [rat(u - b, d), 'Bu, yalnız A’da olanlar.'], ...near(c, d)],
          first: 'Birleşim kuralında tek bilinmeyen kesişim.', solution: [`$P(A \\cap B) = P(A) + P(B) - P(A \\cup B)$.`, `$\\dfrac{${a} + ${b} - ${u}}{${d}} = ${over(c, d)}$.`], data: { kind, a, b, u, d },
        });
      },
    },
    {
      id: 'tumleyen', short: 'En az bir: 1 − hiç', title: '“En az bir” için hiç olmayanı bul',
      scene: 'alti', setup: { n: 1 },
      wonder: {
        say: 'Bir zar 6 kez atılıyor. Biri $6 \\cdot \\dfrac{1}{6} = 1$ diyor.',
        ask: 'En az bir kez 6 gelmesi kesin mi?',
        options: ['Kesin', 'Kesin değil, yaklaşık %67', 'Kesin değil, tam %50'], answer: 1,
        why: 'Hiç 6 gelmeme olasılığı $\\left(\\dfrac{5}{6}\\right)^6 \\approx 0{,}33$. Geriye %67 kalır. Toplayan kişi, birden çok 6 gelen atışları tekrar tekrar saymış.',
      },
      mission: {
        say: 'Her yeni zar, gri (hiç 6 yok) parçanın altıda birini yeşile çevirir.',
        goals: [{ text: 'En az zarla **yarıyı** geç.', done: (s) => s.n === 4 }, { text: 'En az zarla **%90’ı** geç.', done: (s) => s.n === 13 }],
        hints: ['Üç zar %42’de kalıyor.', 'Yeşil parça her adımda daha az büyüyor; 10’dan çok zar gerekecek.'],
        sample: { n: 13 },
      },
      story: [
        { say: 'Bir zar: 6 gelir $\\dfrac{1}{6}$, gelmez $\\dfrac{5}{6}$.', set: { n: 1 } },
        { say: 'İkinci zar yalnız **kalan** gri parçayı böler. Hiç 6 yok: $\\dfrac{5}{6} \\cdot \\dfrac{5}{6} = \\dfrac{25}{36}$. En az bir 6: $\\dfrac{11}{36}$.', set: { n: 2 } },
        { say: 'Dört zarda gri parça yarının altına indi: $\\left(\\dfrac{5}{6}\\right)^4 \\approx 0{,}48$. En az bir 6: %52.', set: { n: 4 } },
        { say: 'Altı zarda %67. Yeşil hep büyür ama 1 olmaz: gri parça küçülür, bitmez.', set: { n: 6 } },
        { say: 'Kural: $P(\\text{en az bir}) = 1 - P(\\text{hiç})$. “Hiç” tek durum; çarparak bulunur.', set: {} },
      ],
      rule: `- $P(A') = 1 - P(A)$: bir olay ile tersinin toplamı 1.\n- $P(\\text{en az bir}) = 1 - P(\\text{hiç})$\n- “Hiç”, bağımsız adımların çarpımıdır: $n$ zarda hiç 6 yok, $\\left(\\dfrac{5}{6}\\right)^n$`,
      hook: { icon: '🧮', cue: '“En az bir” olasılığında ilk hamle?', line: 'Bütünden “hiç”i çıkar.', means: '“En az bir” birçok durumdur: bir kez, iki kez, … “Hiç” ise tek durumdur. İkisi birlikte 1 eder; kolayını bul, 1’den çıkar.' },
      check: (rng) => {
        const kind = pick(rng, ['zar', 'para', 'secim', 'atis', 'ikikisi']);
        if (kind === 'zar') {
          const n = int(rng, 2, 3); const face = int(rng, 1, 6); const [bad, all] = [5 ** n, 6 ** n];
          return quiz(rng, {
            stem: `${n} zar birlikte atılıyor. **En az birinin ${face}** gelme olasılığı kaçtır?`, right: rat(all - bad, all), valid: inside,
            wrong: [[rat(n, 6), `Birden çok ${face} gelen sonuçları tekrar tekrar saydın.`], [rat(bad, all), `Bu, hiç ${face} gelmemesi.`], [rat(1, all), `Bu, hepsinin ${face} gelmesi.`], [rat(n * 5 ** (n - 1), all), `Bu, tam bir tane ${face} gelmesi.`], ...near(all - bad, all)],
            first: `1’den, hiç ${face} gelmemesini çıkar.`, solution: [`Hiç ${face} yok: $${Array(n).fill('\\dfrac{5}{6}').join(' \\cdot ')} = \\dfrac{${bad}}{${all}}$.`, `$1 - \\dfrac{${bad}}{${all}} = \\dfrac{${all - bad}}{${all}}$.`], data: { kind, n, face },
          });
        }
        if (kind === 'para') {
          const n = int(rng, 3, 6); const all = 2 ** n; const side = pick(rng, ['tura', 'yazı']);
          return quiz(rng, {
            stem: `Bir para ${n} kez atılıyor. **En az bir kez ${side}** gelme olasılığı kaçtır?`, right: rat(all - 1, all), valid: inside,
            wrong: [[rat(1, all), `Bu, hiç ${side} gelmemesi.`], [rat(n, all), `Bu, tam bir kez ${side} gelmesi.`], [rat(1, 2), 'Bu, tek atış.'], [rat(n, n + 1), null], [rat(all - n, all), null]],
            first: `1’den, hiç ${side} gelmemesini çıkar.`, solution: [`Hiç ${side} yok: $\\dfrac{1}{2^{${n}}} = \\dfrac{1}{${all}}$.`, `$1 - \\dfrac{1}{${all}} = \\dfrac{${all - 1}}{${all}}$.`], data: { kind, n },
          });
        }
        if (kind === 'secim') {
          const [n, s, r] = until(rng, () => [int(rng, 5, 10), int(rng, 2, 3), int(rng, 2, 3)], ([x, y, z]) => x - y > z); const [bad, all] = [C(n - s, r), C(n, r)]; const one = s * C(n - s, r - 1);
          return quiz(rng, {
            stem: `${s} tanesi kusurlu olan ${n} üründen rastgele ${r} tanesi seçiliyor. Seçilenlerden **en az birinin kusurlu** olma olasılığı kaçtır?`, right: rat(all - bad, all), valid: inside,
            wrong: [[rat(bad, all), 'Bu, hiçbirinin kusurlu olmaması.'], [rat(one, all), 'Bu, tam birinin kusurlu olması.'], [rat(s * r, n), 'Seçimleri tekrar tekrar saydın.'], [rat(C(s, r) || s, all), null], ...near(all - bad, all)],
            first: '1’den, hepsinin sağlam olmasını çıkar.', solution: [`Hepsi sağlam: $\\dfrac{C(${n - s}, ${r})}{C(${n}, ${r})} = ${over(bad, all)}$.`, `$1 - ${tex(rat(bad, all))} = ${tex(rat(all - bad, all))}$.`], data: { kind, n, s, r },
          });
        }
        if (kind === 'atis') {
          const p = pick(rng, CHANCE.slice(0, 7)); const r = p.d < 4 ? int(rng, 2, 3) : 2; const none = rat((p.d - p.n) ** r, p.d ** r);
          return quiz(rng, {
            stem: `Bir atıcının her atışta hedefi vurma olasılığı $${tex(p)}$ olarak biliniyor. Atışlar bağımsızdır. ${r} atışta hedefi **en az bir kez** vurma olasılığı kaçtır?`, right: not(none), valid: inside,
            wrong: [[none, 'Bu, hiç vuramama olasılığı.'], [rat(p.n ** r, p.d ** r), 'Bu, hepsinde vurma olasılığı.'], [p, 'Bu, tek atış.'], [rat(p.n * r, p.d), 'Birden çok vuruşu tekrar tekrar saydın.'], [rat(r * p.n * (p.d - p.n) ** (r - 1), p.d ** r), 'Bu, tam bir kez vurma olasılığı.'], ...near(none.d - none.n, none.d)],
            first: '1’den, hiç vuramamayı çıkar.', solution: [`Hiç vuramaz: $${Array(r).fill(tex(not(p))).join(' \\cdot ')} = ${tex(none)}$.`, `$1 - ${tex(none)} = ${tex(not(none))}$.`], data: { kind, p, r },
          });
        }
        const [p, q] = until(rng, () => [pick(rng, CHANCE), pick(rng, CHANCE)], ([x, y]) => x.n !== y.n || x.d !== y.d); const none = mul(not(p), not(q)); const right = not(none);
        return quiz(rng, {
          stem: `Bir soruyu Ada’nın çözme olasılığı $${tex(p)}$, Ege’nin çözme olasılığı $${tex(q)}$. İkisi birbirinden bağımsız uğraşıyor. Sorunun **çözülme** olasılığı kaçtır?`, right, valid: inside,
          wrong: [[none, 'Bu, ikisinin de çözememesi.'], [mul(p, q), 'Bu, ikisinin de çözmesi; birinin çözmesi yeter.'], [add(p, q), 'İkisinin de çözdüğü durum iki kez sayıldı.'], [add(mul(p, not(q)), mul(not(p), q)), 'Bu, yalnız birinin çözmesi.'], ...near(right.n, right.d)],
          first: 'Soru çözülür: en az biri çözer.', solution: [`İkisi de çözemez: $${tex(not(p))} \\cdot ${tex(not(q))} = ${tex(none)}$.`, `$1 - ${tex(none)} = ${tex(right)}$.`], data: { kind, p, q },
        });
      },
    },
    {
      id: 'cekis', short: 'Torbadan çekiş', title: 'Payı da paydayı da aynı yöntemle say',
      scene: 'torba', setup: { k: 3, m: 2, mod: 'sirali', olay: 'kk' },
      wonder: {
        say: 'Torbada 3 kırmızı, 2 mavi top var. İki top çekilecek: ya **aynı anda** ya da **geri koymadan art arda**.',
        ask: 'İkisinin de kırmızı olma olasılığı hangisinde büyük?',
        options: ['Aynı anda çekince', 'Art arda çekince', 'İkisinde de aynı'], answer: 2,
        why: 'Art arda: $\\dfrac{3 \\cdot 2}{5 \\cdot 4} = \\dfrac{6}{20}$. Aynı anda: $\\dfrac{C(3, 2)}{C(5, 2)} = \\dfrac{3}{10}$. Sıra sayılınca pay da payda da 2 katına çıkar, oran değişmez.',
      },
      mission: {
        say: 'Her kutu bir çekiliş: satır birinci top, sütun ikinci top.',
        goals: [{ text: '**Aynı anda** çekişte “ikisi de kırmızı” olasılığı $\\dfrac{1}{2}$ olsun.', done: (s) => s.mod === 'ayni' && s.olay === 'kk' && Math.abs(ratio(s) - 0.5) < 1e-9 }, { text: '**Geri koyarak** çekişte bu olasılık $\\dfrac{4}{9}$ olsun.', done: (s) => s.mod === 'geri' && s.olay === 'kk' && Math.abs(ratio(s) - 4 / 9) < 1e-9 }],
        hints: ['Bir mavi top yeter; kaç kırmızı gerekir?', '$\\dfrac{4}{9} = \\dfrac{2}{3} \\cdot \\dfrac{2}{3}$: toplardan üçte ikisi kırmızı.'],
        sample: { k: 2, m: 1, mod: 'geri', olay: 'kk' },
      },
      story: [
        { say: 'Art arda, geri koymadan: birinci top 5, ikinci 4 seçenek. 20 kutu; köşegen boş, aynı top iki kez çekilmez.', set: { k: 3, m: 2, mod: 'sirali', olay: 'kk' } },
        { say: 'İkisi de kırmızı: $3 \\cdot 2 = 6$ kutu. $\\dfrac{6}{20} = \\dfrac{3}{10}$.', set: {} },
        { say: 'Aynı anda: sıra yok, tablonun yarısı kalır. 10 ikilinin 3’ü kırmızı: yine $\\dfrac{3}{10}$.', set: { mod: 'ayni' } },
        { say: 'Top **geri konursa** köşegen de dolar: 25 kutu, 9’u kırmızı. $\\dfrac{3}{5} \\cdot \\dfrac{3}{5} = \\dfrac{9}{25}$.', set: { mod: 'geri' } },
        { say: 'Aynı anda, farklı renk: 3 kırmızıdan biri **ve** 2 maviden biri, $3 \\cdot 2 = 6$ ikili. $\\dfrac{6}{10} = \\dfrac{3}{5}$.', set: { mod: 'ayni', olay: 'farkli' } },
      ],
      rule: '- Aynı anda: $\\dfrac{C(3, 2)}{C(5, 2)}$, geri koymadan art arda: $\\dfrac{3}{5} \\cdot \\dfrac{2}{4}$. **Sonuç aynı.**\n- Geri koyarak: $\\dfrac{3}{5} \\cdot \\dfrac{3}{5}$\n- Eş olası olan renkler değil, **toplar**.',
      hook: { icon: '👜', cue: 'Torbadan iki top: pay ve payda nasıl sayılır?', line: 'İkisini de aynı gözle say.', means: 'Payda sıralı sayıldıysa pay da sıralı, payda sırasızsa pay da sırasız olmalı. Karıştırırsan sonuç iki katına ya da yarıya kayar.' },
      check: (rng) => {
        const kind = pick(rng, ['kk', 'farkli', 'ayni', 'geri', 'uc']); const [k, m] = until(rng, () => [int(rng, 3, 6), int(rng, 2, 5)], ([x, y]) => x !== y); const n = k + m; const all = C(n, 2); const [A, B] = pick(rng, [['kırmızı', 'mavi'], ['beyaz', 'siyah'], ['sarı', 'yeşil']]); const bag = `Bir torbada ${k} ${A}, ${m} ${B} top var.`; const [rr, bb] = [C(k, 2), C(m, 2)];
        if (kind === 'geri') {
          return quiz(rng, {
            stem: `${bag} Bir top çekilip rengine bakılıyor, **geri konuyor** ve yeniden bir top çekiliyor. İkisinin de ${A} olma olasılığı kaçtır?`, right: rat(k * k, n * n), valid: inside,
            wrong: [[rat(rr, all), 'Bu, top geri konmazsa.'], [rat(k, n), 'Bu, tek top çekmek.'], [rat(m * m, n * n), `Bu, ikisinin de ${B} olması.`], ...near(k * k, n * n)],
            first: 'Top geri kondu: iki çekiliş aynı.', solution: [`$\\dfrac{${k}}{${n}} \\cdot \\dfrac{${k}}{${n}} = ${over(k * k, n * n)}$.`], data: { kind, k, m },
          });
        }
        if (kind === 'uc') {
          const [t, a3] = [C(n, 3), C(k, 3)];
          return quiz(rng, {
            stem: `${bag} Aynı anda çekilen **3 topun üçünün de ${A}** olma olasılığı kaçtır?`, right: rat(a3, t), valid: inside,
            wrong: [[rat(k ** 3, n ** 3), 'Bu, her top geri konursa.'], [rat(perm(k, 3), t), 'Pay sıralı, payda sırasız sayılmış.'], [rat(k, n), 'Bu, tek top çekmek.'], [rat(rr, all), 'Bu, 2 top çekmek.'], ...near(a3, t)],
            first: `${n} toptan 3 top: paydayı da payı da kombinasyonla say.`, solution: [`$\\dfrac{C(${k}, 3)}{C(${n}, 3)} = ${over(a3, t)}$.`], data: { kind, k, m },
          });
        }
        const Q = {
          kk: { ask: `**ikisinin de ${A}** olma`, c: rr, wrong: [[rat(k * (k - 1), all), 'Pay sıralı, payda sırasız sayılmış.'], [rat(k * k, n * n), 'Bu, top geri konursa.'], [rat(1, 3), 'Renk durumları eş olası değil; topları say.'], [rat(k, n), 'Bu, tek top çekmek.']], solution: `$\\dfrac{C(${k}, 2)}{C(${n}, 2)} = ${over(rr, all)}$.` },
          farkli: { ask: '**farklı renkte** olma', c: k * m, wrong: [[rat(k * m, n * (n - 1)), 'Pay sırasız, payda sıralı sayılmış.'], [rat(rr + bb, all), 'Bu, aynı renkte olmaları.'], [rat(1, 2), 'Aynı ya da farklı: iki durum eş olası değil.']], solution: `$\\dfrac{${k} \\cdot ${m}}{C(${n}, 2)} = ${over(k * m, all)}$.` },
          ayni: { ask: '**aynı renkte** olma', c: rr + bb, wrong: [[rat(rr, all), `İkisinin de ${B} olduğu durum da uygun.`], [rat(k * m, all), 'Bu, farklı renkte olmaları.'], [rat(1, 2), 'Aynı ya da farklı: iki durum eş olası değil.']], solution: `$\\dfrac{C(${k}, 2) + C(${m}, 2)}{C(${n}, 2)} = \\dfrac{${rr} + ${bb}}{${all}} = ${tex(rat(rr + bb, all))}$.` },
        }[kind];
        return quiz(rng, { stem: `${bag} Aynı anda çekilen 2 topun ${Q.ask} olasılığı kaçtır?`, right: rat(Q.c, all), valid: inside, wrong: [...Q.wrong, ...near(Q.c, all)], first: `Bütün ikililer: $C(${n}, 2) = ${all}$.`, solution: [Q.solution], data: { kind, k, m } });
      },
    },
  ],
  patterns: [
    {
      id: 'zincir', title: 'Art arda adımlar: yolları yaz', exam: 'TYT',
      see: '“T tuşuna basınca T görünme olasılığı $\\dfrac{3}{4}$, Y görünme olasılığı $\\dfrac{1}{4}$…”',
      move: 'İstenen sonucu adım adım yaz. Adımlar arasında **çarp**; aynı sonuca giden başka yol varsa yolları **topla**.',
      trap: 'Tek yolu bulup durma: “eşit çıkma” gibi sonuçlar birden çok yoldan gelir.',
      make: (rng) => {
        const kind = pick(rng, ['esit', 'hepsi', 'takil']);
        if (kind === 'esit') {
          const [u, a] = until(rng, () => [10 * int(rng, 1, 4), 10 * int(rng, 1, 4)], ([x, y]) => x !== y && x + y < 90); const c = 100 - u - a; const right = (u * c + c * a) / 100; const T = int(rng, 18, 30);
          return quiz(rng, {
            stem: `Bir termometre her ölçümde gerçek sıcaklığı %${u} olasılıkla 1 derece **fazla**, %${a} olasılıkla 1 derece **az**, %${c} olasılıkla **doğru** gösteriyor. Gerçek sıcaklıkları ${T} ve ${T + 1} derece olan iki odada birer ölçüm yapılıyor. İki ölçümün **eşit çıkma** olasılığı yüzde kaçtır?`, right, valid: (v) => v > 0 && v < 100, step: 2,
            wrong: [[(u * c) / 100, 'Öbür yol: birinci doğru, ikinci 1 az.'], [(a * c) / 100, 'Öbür yol: birinci 1 fazla, ikinci doğru.'], [(u * a) / 100, `Birinci fazla, ikinci az çıkarsa ${T + 1} ve ${T} okunur; eşit değil.`], [(c * c) / 100, 'İkisi de doğruysa ölçümler farklıdır.'], [u + a, null]],
            first: 'Eşit çıkmanın yollarını yaz.', solution: [`Birinci fazla, ikinci doğru (${T + 1}, ${T + 1}): $${tex(u / 100)} \\cdot ${tex(c / 100)} = ${tex((u * c) / 10000)}$.`, `Birinci doğru, ikinci az (${T}, ${T}): $${tex(c / 100)} \\cdot ${tex(a / 100)} = ${tex((a * c) / 10000)}$.`, `Toplam yüzde ${say(right)}.`], data: { kind, u, a, c },
          });
        }
        const [p, q, r] = until(rng, () => [pick(rng, CHANCE), pick(rng, CHANCE), pick(rng, CHANCE)], ([x, y, z]) => x.d * y.d * z.d <= 80 && new Set([x, y, z].map((v) => v.n / v.d)).size === 3); const last = kind === 'hepsi' ? r : not(r); const right = mul(p, q, last);
        return quiz(rng, {
          stem: `Bir yarışmacının birinci, ikinci ve üçüncü engeli geçme olasılıkları sırasıyla $${tex(p)}$, $${tex(q)}$ ve $${tex(r)}$. ${kind === 'hepsi' ? 'Üç engeli **de geçme**' : 'İlk iki engeli geçip **üçüncüde takılma**'} olasılığı kaçtır?`, right, valid: inside,
          wrong: [[mul(p, q, not(last)), kind === 'hepsi' ? 'Üçüncü engeli de geçmesi gerekiyor.' : 'Üçüncüde takılacak: tersini al.'], [mul(p, q), 'Üçüncü adımı da yaz.'], [kind === 'hepsi' ? mul(not(p), not(q), not(r)) : not(r), kind === 'hepsi' ? 'Bu, hiçbirini geçememesi.' : 'Önce ilk iki engeli geçmesi gerekiyor.'], [rat(p.n + q.n + last.n, p.d + q.d + last.d), 'Adımlar **ve** ile bağlı: çarp.'], [not(right), null]],
          first: 'Üç adım art arda: çarp.', solution: [`$${tex(p)} \\cdot ${tex(q)} \\cdot ${tex(last)} = ${tex(right)}$.`], data: { kind, list: [p, q, last] },
        });
      },
    },
    {
      id: 'yan-yana', title: 'Rastgele sıralanınca', exam: 'TYT',
      see: '“6 kişi rastgele yan yana sıralanıyor; Ece ile Can’ın yan yana olma olasılığı…”',
      move: 'Yalnız iki kişinin yerlerine bak: $n(n - 1)$ sıralı yer ikilisi var, $2(n - 1)$ tanesi komşu. Olasılık $\\dfrac{2}{n}$.',
      trap: '“Ece, Can’dan önce” yan yana demek değildir; olasılığı $\\dfrac{1}{2}$.',
      make: (rng) => {
        const kind = pick(rng, ['yan', 'ayri', 'bas', 'uclar', 'once']); const n = int(rng, 4, 9); const [p, pOf, q, qOf, also, qFrom] = pick(rng, [['Ece', 'Ece’nin', 'Can', 'Can’ın', 'da', 'Can’dan'], ['Ada', 'Ada’nın', 'Ege', 'Ege’nin', 'de', 'Ege’den'], ['Deniz', 'Deniz’in', 'Mert', 'Mert’in', 'de', 'Mert’ten']]); const pairs = n * (n - 1);
        const Q = {
          yan: { ask: `${p} ile ${qOf} **yan yana olma** olasılığı kaçtır?`, c: 2 * (n - 1), wrong: [[rat(1, n), 'İki sıra var: hangisi solda?'], [rat(1, 2), 'Yan yana ya da değil: iki durum eş olası değil.'], [rat(2, pairs), null]], solution: [`Komşu yer ikilisi ${n - 1}, iki sıra: ${2 * (n - 1)}.`] },
          ayri: { ask: `${p} ile ${qOf} **yan yana olmama** olasılığı kaçtır?`, c: pairs - 2 * (n - 1), wrong: [[rat(2, n), 'Bu, yan yana olmaları; 1’den çıkar.'], [rat(1, 2), 'Yan yana ya da değil: iki durum eş olası değil.'], [rat(n - 1, n), 'Yan yanaysa iki sıra var; hangisi solda?']], solution: [`Yan yana: $\\dfrac{2 \\cdot ${n - 1}}{${n} \\cdot ${n - 1}} = ${tex(rat(2, n))}$.`] },
          bas: { ask: `${pOf} **en başta olma** olasılığı kaçtır?`, c: n - 1, wrong: [[rat(1, 2), 'Başta ya da değil: iki durum eş olası değil.'], [rat(2, n), 'Bu, iki uçtan birinde olması.'], [rat(1, n - 1), null]], solution: [`${n} yerden biri.`] },
          uclar: { ask: `${pOf} **en başta**, ${qOf} **en sonda** olma olasılığı kaçtır?`, c: 1, wrong: [[rat(1, n), `${q} için de bir yer belli.`], [rat(2, pairs), `Bu, ${p} ile ${q} yer değiştirebilirse.`], [rat(1, n * n), `${p} yerleşince ${n - 1} yer kalır.`]], solution: [`${p} için ${n}, ${q} için ${n - 1} yer: ${pairs} sıralı ikili, biri uygun.`] },
          once: { ask: `${pOf} ${qFrom} **önce** gelme olasılığı kaçtır? (Bitişik olmaları gerekmez.)`, c: pairs / 2, wrong: [[rat(2, n), 'Bu, yan yana olmaları.'], [rat(1, n), null], [rat(n - 1, n), null], [rat(1, 3), null]], solution: ['İkisinin yerini değiştirince her uygun sıralama uygun olmayana döner: tam yarısı.'] },
        }[kind];
        return quiz(rng, { stem: `Aralarında ${p} ile ${qOf} ${also} bulunduğu ${n} kişi rastgele yan yana sıralanıyor. ${Q.ask}`, right: rat(Q.c, pairs), valid: inside, wrong: [...Q.wrong, ...near(Q.c, pairs)], solution: [...Q.solution, `$${over(Q.c, pairs)}$.`], first: 'Yalnız bu iki kişinin yerlerini düşün.', data: { kind, n } });
      },
    },
    {
      id: 'tersine', title: 'Olasılık verilmiş, sayı isteniyor', exam: 'TYT',
      see: '“25 halıdan 2’si seçiliyor; ikisinin de defolu olma olasılığı %1. Kaç halı defolu?”',
      move: 'Bilinmeyene harf ver, istenen : hepsi oranını yaz, verilen olasılığa eşitle.',
      trap: 'Torbaya top eklenince **payda da** artar.',
      make: (rng) => {
        const kind = pick(rng, ['ekle', 'toplam', 'ikili']);
        if (kind === 'ekle') {
          const [a, b, x] = until(rng, () => [int(rng, 2, 9), int(rng, 3, 12), int(rng, 1, 10)], ([u, v, w]) => rat(u + w, u + v + w).d <= 6 && u !== v); const p = rat(a + x, a + b + x);
          return quiz(rng, {
            stem: `Bir torbada ${a} kırmızı, ${b} mavi top var. Torbaya kaç **kırmızı** top eklenirse çekilen bir topun kırmızı olma olasılığı $${tex(p)}$ olur?`, right: x, valid: (v) => v > 0,
            wrong: [[a + x, 'Bu, eklendikten sonraki kırmızı top sayısı.'], [Number.isInteger((p.n * (a + b)) / p.d - a) ? (p.n * (a + b)) / p.d - a : null, 'Eklenen toplar toplamı da artırır.'], [x + 2, null], [x + 1, null]],
            first: '$x$ top eklenince kırmızı $x$, toplam da $x$ artar.', solution: [`$\\dfrac{${a} + x}{${a + b} + x} = ${tex(p)}$.`, `Mavi oranı $${tex(not(p))}$, mavi top ${b} tane: toplam ${a + b + x}, $x = ${x}$.`], data: { kind, a, b, p },
          });
        }
        if (kind === 'toplam') {
          const p = pick(rng, F([[2, 5], [3, 8], [2, 7], [3, 7], [4, 9], [3, 5], [5, 8], [1, 4], [2, 9]])); const c = int(rng, 2, 5); const [n, a] = [p.d * c, p.n * c];
          return quiz(rng, {
            stem: `Yalnız sarı ve yeşil bilye bulunan bir kutudan rastgele çekilen bilyenin sarı olma olasılığı $${tex(p)}$. Kutuda **${n - a} yeşil** bilye olduğuna göre toplam kaç bilye vardır?`, right: n, valid: (v) => v > 0,
            wrong: [[a, 'Bu, sarı bilyelerin sayısı.'], [n + p.d, null], [n - p.d, null], [Number.isInteger(((n - a) * p.d) / p.n) ? ((n - a) * p.d) / p.n : null, `${n - a} yeşil bilye; sarının payı değil.`], [n + a, null]],
            first: `Yeşil olma olasılığı $${tex(not(p))}$.`, solution: [`Yeşil $${tex(not(p))}$: ${p.d} payın ${p.d - p.n} tanesi ${n - a} bilye, bir pay ${c} bilye.`, `Toplam $${p.d} \\cdot ${c} = ${n}$.`], data: { kind, p, g: n - a },
          });
        }
        const [n, d] = until(rng, () => [pick(rng, [9, 10, 12, 15, 16, 20, 21, 25]), int(rng, 3, 7)], ([x, y]) => y < x / 2 && rat(C(y, 2), C(x, 2)).d <= 60); const p = rat(C(d, 2), C(n, 2));
        return quiz(rng, {
          stem: `${n} lambadan rastgele 2 tanesi seçiliyor. İkisinin de bozuk olma olasılığı $${tex(p)}$ olduğuna göre kaç lamba bozuktur?`, right: d, valid: (v) => v > 1,
          wrong: [[C(d, 2), 'Bu, bozuk lambalardan kurulan ikililerin sayısı.'], [d + 1, null], [d - 1, null], [d + 2, null]],
          first: `$\\dfrac{C(d, 2)}{C(${n}, 2)}$ oranını yaz.`, solution: [`$C(${n}, 2) = ${C(n, 2)}$; $C(d, 2) = ${C(n, 2)} \\cdot ${tex(p)} = ${C(d, 2)}$.`, `$d(d - 1) = ${d * (d - 1)}$, $d = ${d}$.`], data: { kind, n, p },
        });
      },
    },
    {
      id: 'tek-dogru', title: 'Rastgele seçimde tam isabet', exam: 'TYT',
      see: '“9 kareden rastgele 4’ü seçiliyor; doğru dörtlüyü bulma olasılığı…”',
      move: 'Doğru seçim **bir** tane. Payda: bütün seçimlerin sayısı.',
      trap: 'Sıra önemsizse paydada kombinasyon; sıra önemliyse (şifre) permütasyon.',
      make: (rng) => {
        const kind = pick(rng, ['kare', 'sifre', 'paket', 'eslestir']);
        const one = (stem, all, wrong, first, solution, data) => quiz(rng, { stem, right: rat(1, all), valid: inside, wrong: [...wrong, [rat(1, all + 1), null], [rat(2, all), null], [rat(1, 2 * all), null]], first, solution, data });
        if (kind === 'kare') {
          const [n, r] = until(rng, () => [int(rng, 5, 9), int(rng, 2, 4)], ([x, y]) => y < x - 1); const all = C(n, r);
          return one(`Bir testte ${n} ifadenin **tam ${r}** tanesi doğrudur. Rastgele ${r} ifade işaretleyen birinin, doğru olanların hepsini bulma olasılığı kaçtır?`, all, [[rat(1, perm(n, r)), 'İşaretleme sırası önemsiz.'], [rat(r, n), 'Bu, tek ifade işaretlemek.'], [rat(1, n), null]], `${n} ifadeden ${r} tanesi kaç farklı seçilir?`, [`$C(${n}, ${r}) = ${all}$ seçim var, biri doğru: $\\dfrac{1}{${all}}$.`], { kind, n, r });
        }
        if (kind === 'sifre') {
          const [r, known] = [int(rng, 3, 4), rng() < 0.5]; const n = known ? r : int(rng, 5, 7); const all = perm(n, r);
          return one(known ? `Bir kasanın ${r} basamaklı şifresinin birbirinden farklı ${r} rakamını bilen ama **sırasını unutan** biri, rastgele bir sıra deniyor. İlk denemede kasayı açma olasılığı kaçtır?` : `Bir kasanın ${r} basamaklı şifresi, 1’den ${ek(n, 'e')} kadar rakamlardan ${r} **farklı** rakamla oluşturulmuştur. Bunu bilen biri rastgele uygun bir şifre deniyor. İlk denemede kasayı açma olasılığı kaçtır?`, all, [[known ? rat(1, r) : rat(1, C(n, r)), known ? `${r} rakamın ${r} değil, $${r}! = ${all}$ sırası var.` : 'Şifrede sıra önemli.'], [rat(1, n ** r), 'Rakamlar farklı; seçenek her basamakta azalır.'], [rat(1, 10 ** r), 'Kullanılan rakamlar belli.']], 'Kaç farklı şifre denenebilir?', [`$${range(0, r - 1).map((i) => n - i).join(' \\cdot ')} = ${all}$ şifre, biri doğru: $\\dfrac{1}{${all}}$.`], { kind, n, r });
        }
        if (kind === 'paket') {
          const [a, b, c] = pick(rng, [[1, 2, 2], [1, 2, 3], [1, 1, 3], [2, 2, 2], [1, 1, 2], [1, 3, 3]]); const n = a + b + c; const all = fact(n) / (fact(a) * fact(b) * fact(c));
          return one(`Üç kardeşe sırasıyla ${a}, ${b} ve ${c} mektup gelmiştir. ${n} farklı mektup, adlarına bakılmadan rastgele ve herkese **kendi mektup sayısı kadar** dağıtılıyor. Herkesin kendi mektuplarını almış olma olasılığı kaçtır?`, all, [[rat(1, fact(n)), 'Aynı kişiye giden mektupların sırası önemsiz.'], [rat(1, a * b * c + n), null], [rat(1, C(n, c)), 'Kalan iki kardeşe dağıtımı da say.']], 'Kaç farklı dağıtım var?', [`$C(${n}, ${a}) \\cdot C(${n - a}, ${b}) \\cdot C(${c}, ${c}) = ${all}$ dağıtım, biri doğru: $\\dfrac{1}{${all}}$.`], { kind, a, b, c });
        }
        const n = int(rng, 3, 6); const all = fact(n);
        return one(`${n} kapının ${n} farklı anahtarı var; her anahtar yalnız bir kapıyı açıyor. Anahtarlar rastgele birer kapıya asılıyor. **Hepsinin** doğru kapıda olma olasılığı kaçtır?`, all, [[rat(1, n), `Bu, yalnız bir anahtarın doğru olması.`], [rat(1, n * n), null], [rat(1, n ** n), 'Bir anahtar iki kapıya asılamaz; seçenek azalır.']], 'Anahtarların kaç farklı dizilişi var?', [`$${n}! = ${all}$ diziliş, biri doğru: $\\dfrac{1}{${all}}$.`], { kind, n });
      },
    },
    {
      id: 'buyuk-kucuk', title: 'Birinci ikinciden büyük olsun', exam: 'TYT',
      see: '“İki zar atılıyor; birincinin ikinciden büyük olma olasılığı…”',
      move: 'Eşitleri ayır; kalanın **tam yarısında** birinci büyüktür. İki zar: $\\dfrac{36 - 6}{2} = 15$ kutu.',
      trap: 'Eşitlik olabiliyorsa yanıt $\\dfrac{1}{2}$ değildir. Eşitlik olamıyorsa (kart geri konmuyorsa) tam $\\dfrac{1}{2}$.',
      make: (rng) => {
        const kind = pick(rng, ['buyuk', 'enaz', 'geriyok', 'zar']); const n = kind === 'zar' ? 6 : int(rng, 4, 12); const all = kind === 'geriyok' ? n * (n - 1) : n * n; const c = kind === 'enaz' ? (n * n + n) / 2 : (n * n - n) / 2;
        const stem = kind === 'zar' ? `Biri mavi, biri kırmızı iki zar atılıyor. ${pick(rng, ['Mavi zardaki sayının kırmızıdakinden', 'Kırmızı zardaki sayının mavidekinden'])} **${pick(rng, ['büyük', 'küçük'])}** olma olasılığı kaçtır?` : `1’den ${ek(n, 'e')} kadar numaralı ${n} karttan biri çekiliyor, ${kind === 'geriyok' ? '**geri konmadan**' : '**geri konduktan sonra**'} bir kart daha çekiliyor. Birinci sayının ikinciden ${kind === 'enaz' ? '**küçük olmama**' : '**büyük olma**'} olasılığı kaçtır?`;
        return quiz(rng, {
          stem, right: rat(c, all), valid: inside,
          wrong: [[rat(1, 2), 'İki sayı eşit de çıkabilir.'], [rat(1, n), 'Bu, eşit çıkma olasılığı.'], [kind === 'enaz' ? rat((n * n - n) / 2, all) : kind === 'geriyok' ? rat(n - 1, 2 * n) : rat((n * n + n) / 2, all), kind === 'enaz' ? 'Eşit olduğu durumlar da uygun.' : kind === 'geriyok' ? 'Kart geri konmuyor; eşitlik olamaz.' : 'Eşit olduğu durumlar uygun değil.'], [kind === 'geriyok' ? rat(n + 1, 2 * n) : rat(n - 1, n), null], [rat(1, 3), null], [rat(2, 5), null]],
          first: kind === 'geriyok' ? 'Eşitlik olamaz; iki sıralama simetrik.' : 'Önce eşit olanları ayır.', solution: kind === 'geriyok' ? ['Sayılar farklı; her ikilinin iki sırasından birinde birinci büyük: $\\dfrac{1}{2}$.'] : [`$${n} \\cdot ${n} = ${n * n}$ sonuç, ${n} tanesinde eşitler.`, `Kalan ${n * n - n} sonucun ${kind === 'zar' ? 'yarısı uygun' : 'yarısında birinci büyük'}: ${(n * n - n) / 2}.${kind === 'enaz' ? ` Eşitlerle birlikte ${c}.` : ''}`, `$${over(c, all)}$.`], data: { kind, n },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0773', stop: 'uzay', first: 'Bütün ikilileri yaz: hangi toplam iki kez çıkıyor?', steps: ['Dört karttan 6 ikili çıkar; toplamlar 14, 16, 18, 18, 20, 22.', '$\\dfrac{1}{3} = \\dfrac{2}{6}$: iki ikiliden gelen toplam 18 ($6 + 12$ ve $8 + 10$).'] },
    { code: 'TYT-0774', stop: 'uzay', first: 'Satır satır seç; sütunlar farklı olsun.', steps: ['Birinci satırdan 3, ikinciden 2, üçüncüden 1 seçenek: 6 seçim.', 'İkinci satırda tek olan yalnız 5. Hepsi tek olan seçimler: 1–5–9 ve 3–5–7.', '$\\dfrac{2}{6} = \\dfrac{1}{3}$.'] },
    { code: 'TYT-0776', stop: 'hafiza', first: 'Üç tuş, üç bağımsız adım.', steps: ['Basılan T, T, Y; görünen T, Y, T olmalı.', 'Adımlar: $\\dfrac{3}{4}$, $\\dfrac{1}{4}$, $\\dfrac{1}{3}$.', 'Çarpım $\\dfrac{3}{4} \\cdot \\dfrac{1}{4} \\cdot \\dfrac{1}{3} = \\dfrac{1}{16}$.'] },
    { code: 'TYT-0772', stop: 'hafiza', first: 'Eşit çıkmanın iki yolu var.', steps: ['80 kilogramlık kişi 1 fazla, öbürü doğru: $0{,}2 \\cdot 0{,}5 = 0{,}10$.', '80 kilogramlık kişi doğru, öbürü 1 az: $0{,}5 \\cdot 0{,}3 = 0{,}15$.', 'Toplam $0{,}25$: yüzde 25.'] },
    { code: 'TYT-0779', stop: 'tumleyen', first: '1’den, ikisinin de hediye almamasını çıkar.', steps: ['6 arkadaştan 2’si: $C(6, 2) = 15$.', 'Doğa ve Duru dışındaki 4 kişiden: $C(4, 2) = 6$.', '$1 - \\dfrac{6}{15} = \\dfrac{3}{5}$.'] },
    { code: 'TYT-0777', stop: 'cekis', first: 'Dört tuştan iki tuş: kaç ikili?', steps: ['$C(4, 2) = 6$ ikili.', 'Bir orta ve küçük bölme: $2 \\cdot 1 = 2$ ikili.', '$\\dfrac{2}{6} = \\dfrac{1}{3}$.'] },
    { code: 'TYT-0775', stop: 'cekis', first: 'Doğru dörtlü yalnız bir tane.', steps: ['9 kareden 4’ü: $C(9, 4) = 126$ seçim.', 'Araba 4 karede; yalnız bir seçim doğru: $\\dfrac{1}{126}$.'] },
    { code: 'TYT-0778', first: 'Herkesin kaç paket aldığı belli; paketlerin kaç farklı dağıldığını say.', steps: ['$C(6, 1) \\cdot C(5, 2) \\cdot C(3, 3) = 6 \\cdot 10 \\cdot 1 = 60$ dağıtım.', 'Yalnız biri doğru: $\\dfrac{1}{60}$.'] },
    { code: 'TYT-0780', first: 'Önce defolu halı sayısını bul.', steps: ['$C(25, 2) = 300$; yüzde 1’i 3. $C(d, 2) = 3$ ise $d = 3$.', 'Defosuz 22 halı: $C(22, 2) = 231$.', '$\\dfrac{231}{300} = \\dfrac{77}{100}$: yüzde 77.'] },
  ],
};
