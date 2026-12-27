import { ek, int, pick, quiz, range, until } from '../make.js';

export const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
export const perm = (n, r) => range(0, r - 1).reduce((p, i) => p * (n - i), 1);
/** Bir listenin bütün sıralanışları (sözlük sırasıyla). */
export const perms = (list) => (list.length < 2 ? [list] : list.flatMap((x, i) => perms([...list.slice(0, i), ...list.slice(i + 1)]).map((p) => [x, ...p])));

/** Kutu sahnesinin kuralları: pos 0 yüzler, 1 onlar, 2 birler. */
export const RULES = {
  sifir: { digits: [0, 1, 2, 3, 4], ok: (pos, d) => pos !== 0 || d !== 0, say: 'yüzler 0 olamaz', busy: 0 },
  tek: { digits: [1, 2, 3, 4, 5], ok: (pos, d) => pos !== 2 || d % 2 === 1, say: 'sayı tek olacak', busy: 2 },
  cift: { digits: [0, 1, 2, 3, 4], ok: (pos, d) => (pos !== 0 || d !== 0) && (pos !== 2 || d % 2 === 0), say: 'yüzler 0 olamaz, sayı çift olacak', busy: 2 },
};
/** Kutular verilen sırayla dolarken her adımda olabilen seçenek sayıları ve toplam sayı adedi (gerçekten sayarak). */
export function fill({ kural, order }) {
  const { digits, ok } = RULES[kural]; let list = [[]];
  const counts = order.map((pos) => { const seen = new Set(); list = list.flatMap((p) => { const free = digits.filter((d) => ok(pos, d) && !p.includes(d)); seen.add(free.length); return free.map((d) => [...p, d]); }); return [...seen].sort((a, b) => a - b); });
  return { counts, total: list.length, clean: counts.every((c) => c.length === 1) };
}
const neat = (kural) => (s) => s.kural === kural && s.order.length === 3 && fill(s).clean;

const ALL = perms([...'ABCDE']);
/** Evren sahnesi: 120 dizilişten hangileri koşulu sağlıyor? */
export const TESTS = {
  hepsi: () => true,
  yan: (p) => Math.abs(p.indexOf('A') - p.indexOf('B')) === 1,
  ayri: (p) => Math.abs(p.indexOf('A') - p.indexOf('B')) > 1,
  solda: (p) => p.indexOf('A') < p.indexOf('B'),
};
export const universe = (kosul) => ALL.map((p) => ({ p, on: TESTS[kosul](p) }));

export const WORDS = { ANA: 2, KASA: 2, BABA: 4 };
/** Harfler renkliyken bütün dizilişler; renksizken aynı okunanlar aynı grupta. */
export function groups(word) {
  const letters = [...word].map((ch, i) => ({ ch, copy: [...word].slice(0, i).filter((x) => x === ch).length })); const out = new Map();
  for (const p of perms(letters)) { const key = p.map((l) => l.ch).join(''); out.set(key, [...(out.get(key) ?? []), p]); }
  return [...out.entries()];
}

const SPLIT = [['ANKARA', '3'], ['ADANA', '3'], ['MASAL', '2'], ['KARAR', '2,2'], ['KAYAK', '2,2'], ['BABA', '2,2'], ['LALE', '2'], ['MAKAS', '2'], ['ANANAS', '3,2'], ['KAZAK', '2,2'], ['SARAY', '2'], ['TARAK', '2']];
const over = (n, list) => `\\dfrac{${n}!}{${list.map((k) => `${k}!`).join(' \\cdot ')}}`;
/** a sağ, b yukarı kareli yolun çizimi; via: uğranan nokta. */
const grid = (a, b, via) => ({
  x: [-0.6, a + 0.6], y: [-0.6, b + 0.6], xTickStep: 99, yTickStep: 99, grid: false, axes: false, ariaLabel: `${a} birim eninde, ${b} birim boyunda kareli yol; A sol altta, B sağ üstte${via ? `, C noktası ${via[0]} sağ, ${via[1]} yukarıda` : ''}`,
  items: [...range(0, a).map((i) => ({ type: 'segment', from: [i, 0], to: [i, b], color: 'line', width: 3 })), ...range(0, b).map((j) => ({ type: 'segment', from: [0, j], to: [a, j], color: 'line', width: 3 })), { type: 'point', x: 0, y: 0, color: 'blue', r: 8, label: 'A', dx: -10, dy: 22, anchor: 'end' }, { type: 'point', x: a, y: b, color: 'red', r: 8, label: 'B', dx: 10, dy: -10 }, ...(via ? [{ type: 'point', x: via[0], y: via[1], color: 'green', r: 8, label: 'C', dx: 10, dy: -10 }] : [])],
});

export default {
  id: 'sayma-permutasyon',
  scenes: {
    agac: { title: 'Seçim ağacı', initial: { a: 2, b: 3, mod: 've' } },
    kutu: { title: 'Hangi kutu önce?', initial: { kural: 'sifir', order: [] } },
    koltuk: { title: 'Kişiler ve koltuklar', initial: { n: 4, r: 2 } },
    evren: { title: '120 dizilişin hepsi', initial: { kosul: 'hepsi' } },
    harf: { title: 'Boya ve sil', initial: { kelime: 'ANA', renk: 1 } },
  },
  stops: [
    {
      id: 'agac', short: 'Ve: çarp, veya: topla', title: 'Her dal yeniden dallanır',
      scene: 'agac', setup: { a: 2, b: 3, mod: 've' },
      wonder: {
        say: '3 gömlek ve 4 pantolon var. Bir gömlek **ve** bir pantolon giyeceksin.',
        ask: 'Kaç farklı kıyafet çıkar?',
        options: ['7', '12', '81'], answer: 1,
        why: 'Her gömleğin yanına 4 pantolondan biri gelir: $4 + 4 + 4 = 3 \\cdot 4 = 12$.',
      },
      mission: {
        say: 'Dal sayılarını değiştir. Her yaprak bir seçim.',
        goals: [{ text: '“Ve” ağacında **12** yaprak çıkar.', done: (s) => s.mod === 've' && s.a * s.b === 12 }, { text: '“Veya” ile **7** seçenek çıkar.', done: (s) => s.mod === 'veya' && s.a + s.b === 7 }],
        hints: ['$3 \\cdot 4$ ya da $4 \\cdot 3$.', '“Veya”: yalnız bir parça alıyorsun.'],
        sample: { a: 3, b: 4, mod: 'veya' },
      },
      story: [
        { say: '3 gömlek, 1 pantolon: kökten 3 dal çıkıyor, 3 kıyafet.', set: { a: 3, b: 1, mod: 've' } },
        { say: 'Pantolon 4 olunca her dal yeniden 4’e ayrıldı: $4 + 4 + 4 = 3 \\cdot 4 = 12$ yaprak.', set: { b: 4 } },
        { say: 'Yalnız **bir parça** alacaksan dallanma yok: 3 gömlek **veya** 4 pantolon, $3 + 4 = 7$ seçenek.', set: { mod: 'veya' } },
        { say: 'Üçüncü bir seçim gelse (2 ayakkabı), her yaprak 2’ye ayrılır: $3 \\cdot 4 \\cdot 2 = 24$.', set: { mod: 've' } },
        { say: 'Kural: **ve** art arda seçimdir, çarp. **Veya** ayrı durumlardır, topla.', set: {} },
      ],
      rule: '- Art arda yapılan seçimler (**ve**): seçenek sayıları **çarpılır**.\n- Ayrı durumlar (**veya**): **toplanır**.\n- Karışıksa önce durumlara ayır, her durumun içinde çarp, sonra topla.',
      hook: { icon: '🌳', cue: 'Ne zaman çarparız, ne zaman toplarız?', line: '“Ve” dallanır, çarp. “Veya” ayrılır, topla.', means: 'Art arda yapılan her seçim, önceki seçimlerin hepsini yeniden dallandırır. Ayrı durumlarda dallanma yoktur; yalnız sayıları eklenir.' },
      check: (rng) => {
        const kind = pick(rng, ['ve', 'veya', 'karisik', 'yol', 'donus']); const [a, b, c] = until(rng, () => [int(rng, 2, 6), int(rng, 2, 6), int(rng, 2, 5)], ([x, y, z]) => new Set([x, y, z]).size === 3); const data = { kind, a, b, c };
        const Q = {
          ve: { stem: `Bir lokantada ${a} çeşit çorba, ${b} çeşit ana yemek ve ${c} çeşit tatlı var. Bir çorba, bir ana yemek ve bir tatlıdan oluşan kaç farklı menü seçilebilir?`, right: a * b * c, wrong: [[a + b + c, 'Üçü birlikte seçiliyor: çarp.'], [a * b, 'Tatlı seçimi unutuldu.'], [a * b + c, 'Tatlı her menüyü yeniden dallandırır.']], first: 'Üç seçim art arda: **ve**.', solution: [`$${a} \\cdot ${b} \\cdot ${c} = ${a * b * c}$.`] },
          veya: { stem: `Rafta hepsi farklı ${a} roman, ${b} şiir ve ${c} öykü kitabı var. Tatile **yalnız bir** kitap götürecek biri kaç farklı seçim yapabilir?`, right: a + b + c, wrong: [[a * b * c, 'Bir kitap alınıyor: dallanma yok, topla.'], [3, 'Türü değil, kitabı seçiyor.'], [a * b + c, null]], first: 'Tek seçim, ayrı durumlar: **veya**.', solution: [`$${a} + ${b} + ${c} = ${a + b + c}$.`] },
          karisik: { stem: `Bir menü, bir ana yemek ve yanında **ya bir çorba ya da bir tatlı** içeriyor. ${a} çeşit ana yemek, ${b} çeşit çorba ve ${c} çeşit tatlı varsa kaç farklı menü seçilebilir?`, right: a * (b + c), wrong: [[a * b * c, 'Çorba ile tatlı birlikte alınmıyor.'], [a * b + c, 'Tatlının yanına da ana yemek gelir.'], [a + b + c, 'Ana yemek ile yanındaki birlikte: çarp.']], first: 'Yanındaki için kaç seçenek var?', solution: [`Yanındaki: $${b} + ${c} = ${b + c}$ seçenek.`, `$${a} \\cdot ${b + c} = ${a * (b + c)}$.`] },
          yol: { stem: `A’dan B’ye ${a}, B’den C’ye ${b} farklı yol var. Ayrıca A’dan C’ye, B’ye uğramadan giden ${c} yol daha var. A’dan C’ye kaç farklı yoldan gidilebilir?`, right: a * b + c, wrong: [[a + b + c, 'B üzerinden gitmek iki yol art arda: çarp.'], [a * b * c, 'Doğrudan yol ayrı bir durum: topla.'], [a * b, 'Doğrudan yolları unuttun.'], [(a + c) * b, null]], first: 'İki durum: B üzerinden ya da doğrudan.', solution: [`B üzerinden $${a} \\cdot ${b} = ${a * b}$, doğrudan ${c}.`, `Toplam ${a * b + c}.`] },
          donus: { stem: `A’dan B’ye ${a}, B’den C’ye ${b} farklı yol var. A’dan C’ye gidip, **geçtiği hiçbir yolu yeniden kullanmadan** A’ya dönecek biri kaç farklı yolculuk yapabilir?`, right: a * b * (a - 1) * (b - 1), wrong: [[a * a * b * b, 'Giderken geçilen yol dönüşte kullanılamaz.'], [a * b, 'Dönüşü de say.'], [a * b + (a - 1) * (b - 1), 'Gidiş ve dönüş art arda: çarp.'], [2 * a * b, null]], first: 'Dört seçim art arda: iki gidiş, iki dönüş.', solution: [`Gidiş $${a} \\cdot ${b}$, dönüş $${b - 1} \\cdot ${a - 1}$.`, `Çarpım ${a * b * (a - 1) * (b - 1)}.`] },
        }[kind];
        return quiz(rng, { ...Q, valid: (v) => v > 0, data });
      },
    },
    {
      id: 'kutu', short: 'Kutu yöntemi', title: 'Önce en kısıtlı kutuyu doldur',
      scene: 'kutu', setup: { kural: 'sifir', order: [] },
      wonder: {
        say: '0, 1, 2, 3, 4 rakamlarıyla, rakamları farklı üç basamaklı sayılar yazılacak.',
        ask: 'Saymaya hangi basamaktan başlarsın?',
        options: ['Birler', 'Onlar', 'Yüzler'], answer: 2,
        why: 'Yüzlere 0 gelemez. Önce orası dolarsa sayılar temiz çıkar: $4 \\cdot 4 \\cdot 3 = 48$. Sona kalırsa seçeneği, 0’ın kullanılıp kullanılmadığına bağlı olur.',
      },
      mission: {
        say: 'Kutulara **doldurma sırasıyla** dokun; her birinde kaç seçenek kaldığı yazar.',
        goals: [{ text: 'Üç kutuda da **tek bir** sayı çıksın.', done: neat('sifir') }, { text: 'Kuralı “sayı tek” yap, yine temiz say.', done: neat('tek') }],
        hints: ['Koşul hangi kutuda?', 'Tek sayı koşulu birler basamağında.'],
        sample: { kural: 'tek', order: [2, 0, 1] },
      },
      story: [
        { say: 'Rakamlar 0’dan 4’e. Koşul bir kutuda: yüzler 0 olamaz.', set: { kural: 'sifir', order: [] } },
        { say: 'Birlerden başlarsak yüzlere 2 seçenek mi, 3 seçenek mi kalır? 0’ın kullanılıp kullanılmadığına bağlı. Çarpım yazılamaz.', set: { order: [2, 1, 0] } },
        { say: 'Yüzlerden başla: 4. Onlarda 0 artık serbest: 4. Birlerde 3. $4 \\cdot 4 \\cdot 3 = 48$.', set: { order: [0, 1, 2] } },
        { say: 'Rakamlar 1’den 5’e, sayı tek olsun: önce birler (1, 3, 5), sonra 4 ve 3. $3 \\cdot 4 \\cdot 3 = 36$.', set: { kural: 'tek', order: [2, 0, 1] } },
        { say: 'İki kutuda birden koşul varsa (0 var **ve** sayı çift) nereden başlarsan başla bir kutu belirsiz kalır. Durumlara ayır: birler 0 iken, birler 0 değilken. Sonra topla.', set: { kural: 'cift', order: [0, 2, 1] } },
      ],
      rule: '1. Kutuları çiz.\n2. Koşulu olan kutudan başla.\n3. Rakamlar farklıysa her kutuda bir seçenek azalır.\n4. Koşul iki kutuyu birden etkiliyorsa durumlara ayır, topla.',
      hook: { icon: '📦', cue: 'Basamak sorusunda hangi kutudan başlanır?', line: 'Nazlı kutu önce dolar.', means: 'Koşulu olan kutu sona kalırsa seçeneği öncekilere göre değişir, çarpım yazılamaz. Önce dolarsa sonrakilerde yalnız kalanlar sayılır.' },
      check: (rng) => {
        const kind = pick(rng, ['sifir', 'tek', 'tekrar', 'buyuk']); const k = int(rng, 4, 7); const zero = kind === 'sifir' || kind === 'tekrar'; const list = range(zero ? 0 : 1, k).join(', '); const odd = Math.ceil(k / 2); const h = int(rng, 2, k - 1);
        const Q = {
          sifir: { ask: 'rakamları farklı üç basamaklı kaç sayı yazılabilir?', right: k * k * (k - 1), wrong: [[(k + 1) * k * (k - 1), 'Yüzler basamağı 0 olamaz.'], [k * (k + 1) ** 2, 'Rakamlar farklı olmalı.'], [k * (k - 1) * (k - 2), 'Onlar basamağında 0 serbest.']], first: 'Yüzler 0 olamaz: oradan başla.', solution: [`Yüzler ${k}, onlar ${k} (0 serbest), birler ${k - 1}.`, `$${k} \\cdot ${k} \\cdot ${k - 1} = ${k * k * (k - 1)}$.`] },
          tek: { ask: 'rakamları farklı üç basamaklı kaç **tek** sayı yazılabilir?', right: odd * (k - 1) * (k - 2), wrong: [[k * (k - 1) * odd, 'Önce birleri doldur; öbür kutularda seçenek azalır.'], [k * (k - 1) * (k - 2), 'Birler basamağı tek olmalı.'], [odd * k * k, 'Rakamlar farklı olmalı.']], first: 'Koşul birler basamağında: oradan başla.', solution: [`Birler ${odd}, yüzler ${k - 1}, onlar ${k - 2}.`, `$${odd} \\cdot ${k - 1} \\cdot ${k - 2} = ${odd * (k - 1) * (k - 2)}$.`] },
          tekrar: { ask: '(rakamlar tekrar edebilir) üç basamaklı kaç sayı yazılabilir?', right: k * (k + 1) ** 2, wrong: [[(k + 1) ** 3, 'Yüzler basamağı 0 olamaz.'], [k * k * (k - 1), 'Rakamlar tekrar edebilir; seçenek azalmaz.'], [k ** 3, 'Onlar ve birler 0 olabilir.']], first: 'Yüzler 0 olamaz; öbürlerinde her rakam serbest.', solution: [`Yüzler ${k}, onlar ${k + 1}, birler ${k + 1}.`, `$${k} \\cdot ${k + 1} \\cdot ${k + 1} = ${k * (k + 1) ** 2}$.`] },
          buyuk: { ask: `rakamları farklı, ${h}00’den büyük üç basamaklı kaç sayı yazılabilir?`, right: (k - h + 1) * (k - 1) * (k - 2), wrong: [[(k - h) * (k - 1) * (k - 2), `Yüzler ${h} de olabilir.`], [k * (k - 1) * (k - 2), `Yüzler en az ${h} olmalı.`], [(k - h + 1) * k * k, 'Rakamlar farklı olmalı.']], first: 'Koşul yüzler basamağında: oradan başla.', solution: [`Yüzler ${range(h, k).join(', ')}: ${k - h + 1} seçenek. Onlar ${k - 1}, birler ${k - 2}.`, `$${k - h + 1} \\cdot ${k - 1} \\cdot ${k - 2} = ${(k - h + 1) * (k - 1) * (k - 2)}$.`] },
        }[kind];
        return quiz(rng, { stem: `${list} rakamlarıyla ${Q.ask}`, right: Q.right, wrong: Q.wrong, first: Q.first, solution: Q.solution, valid: (v) => v > 0, step: 2, data: { kind, k, h } });
      },
    },
    {
      id: 'siralama', short: 'n! ve P(n, r)', title: 'Her koltukta bir seçenek azalır',
      scene: 'koltuk', setup: { n: 4, r: 2 },
      wonder: {
        say: '4 kişi, 4 koltuğa yan yana oturacak.',
        ask: 'Kaç farklı sıralanış var?',
        options: ['16', '24', '256'], answer: 1,
        why: 'Birinci koltuğa 4, ikinciye 3, üçüncüye 2, sonuncuya 1 kişi kalır: $4 \\cdot 3 \\cdot 2 \\cdot 1 = 24$.',
      },
      mission: {
        say: 'Kişi ve koltuk sayısını değiştir.',
        goals: [{ text: 'Sonuç **20** olsun.', done: (s) => perm(s.n, s.r) === 20 }, { text: '**Herkes** otursun, sonuç **24** olsun.', done: (s) => s.n === s.r && s.n === 4 }],
        hints: ['$5 \\cdot 4$.', '$4 \\cdot 3 \\cdot 2 \\cdot 1$.'],
        sample: { n: 4, r: 4 },
      },
      story: [
        { say: 'Birinci koltuğa 5 kişiden biri oturur: 5 seçenek.', set: { n: 5, r: 1 } },
        { say: 'İkinciye kalan 4 kişiden biri: $5 \\cdot 4 = 20$.', set: { r: 2 } },
        { say: 'Üçüncüye 3 seçenek: $5 \\cdot 4 \\cdot 3 = 60$. Adı $P(5, 3)$.', set: { r: 3 } },
        { say: 'Herkes oturursa $5 \\cdot 4 \\cdot 3 \\cdot 2 \\cdot 1 = 120$. Adı $5!$ (5 faktöriyel).', set: { r: 5 } },
        { say: 'Kısa yazımı $P(5, 3) = \\dfrac{5!}{2!}$: ayakta kalan 2 kişinin çarpanları sadeleşir.', set: { r: 3 } },
      ],
      rule: '- $n! = n \\cdot (n - 1) \\cdots 2 \\cdot 1$, $0! = 1$\n- $P(n, r) = \\dfrac{n!}{(n - r)!}$: $n$’den başla, $r$ tane çarpan yaz.\n- $n! = n \\cdot (n - 1)!$\n\nGörevler farklıysa (başkan, yardımcı) sıra önemlidir.',
      hook: { icon: '💺', cue: '$P(n, r)$ nasıl yazılır?', line: 'n’den başla, koltuk sayısı kadar çarp.', means: 'Her oturan kişi seçenekleri bir azaltır. Koltuk bitince çarpma da biter: $r$ koltuk, $r$ çarpan.' },
      check: (rng) => {
        const kind = pick(rng, ['dizi', 'gorev', 'denklem', 'sade']);
        if (kind === 'dizi') {
          const n = int(rng, 3, 6); const [what, where] = pick(rng, [['farklı kitap', 'bir rafa yan yana'], ['arkadaş', 'bir fotoğraf için yan yana'], ['farklı bayrak', 'bir direğe alt alta']]);
          return quiz(rng, {
            stem: `${n} ${what} ${where} kaç farklı şekilde dizilebilir?`, right: fact(n), valid: (v) => v > 0, wrong: [[n * n, 'Her yerde seçenek bir azalır.'], [(n * (n + 1)) / 2, 'Seçenekler toplanmaz, çarpılır.'], [fact(n - 1), `İlk yer için de ${n} seçenek var.`], [n ** n, 'Aynı eleman iki yerde olamaz.']],
            first: `İlk yer için ${n} seçenek.`, solution: [`$${n}! = ${range(1, n).reverse().join(' \\cdot ')} = ${fact(n)}$.`], data: { kind, n, r: n },
          });
        }
        if (kind === 'gorev') {
          const [n, r] = [int(rng, 5, 9), int(rng, 2, 3)]; const right = perm(n, r); const [who, jobs] = pick(rng, [['kişilik bir kulüpte', r === 2 ? 'bir başkan ve bir yardımcı' : 'bir başkan, bir yardımcı ve bir sayman'], ['kişinin katıldığı bir yarışta', r === 2 ? 'birinci ve ikinci' : 'birinci, ikinci ve üçüncü']]);
          return quiz(rng, {
            stem: `${n} ${who} ${jobs} kaç farklı şekilde ${jobs.startsWith('bir ') ? 'seçilebilir' : 'belirlenebilir'}?`, right, valid: (v) => v > 0, wrong: [[right / fact(r), 'Görevler farklı: aynı kişiler yer değiştirince sonuç değişir.'], [n ** r, 'Bir kişi iki yere giremez.'], [range(0, r - 1).reduce((s, i) => s + n - i, 0), 'Seçimler art arda: çarp.'], [perm(n - 1, r), null]],
            first: `İlki için ${n} seçenek.`, solution: [`$${range(0, r - 1).map((i) => n - i).join(' \\cdot ')} = ${right}$.`], data: { kind, n, r },
          });
        }
        if (kind === 'denklem') {
          const n = int(rng, 5, 12); const v = n * (n - 1);
          return quiz(rng, { stem: `$P(n, 2) = ${v}$ olduğuna göre $n$ kaçtır?`, right: n, valid: (x) => x > 1, wrong: [[n - 1, `$${n} \\cdot ${n - 1} = ${v}$; büyük olan $n$.`], [v / 2, `$P(n, 2)$, $2n$ değildir.`], [n + 1, `$${n + 1} \\cdot ${n} = ${n * (n + 1)}$.`], [n - 2, null], [n + 2, null]], first: 'İki çarpan yaz: $n(n - 1)$.', solution: [`$n(n - 1) = ${v} = ${n} \\cdot ${n - 1}$.`, `$n = ${n}$.`], data: { kind, v } });
        }
        const n = int(rng, 4, 11); const v = n * (n + 1);
        return quiz(rng, { stem: `$\\dfrac{(n + 1)!}{(n - 1)!} = ${v}$ olduğuna göre $n$ kaçtır?`, right: n, valid: (x) => x > 0, wrong: [[n + 1, `$${n + 1} \\cdot ${n} = ${v}$; büyük olan $n + 1$.`], [v / 2, 'İki çarpan kalır: $(n + 1) \\cdot n$.'], [n - 1, null], [n + 2, null], [n - 2, null]], first: 'Pay ile paydayı sadeleştir: iki çarpan kalır.', solution: [`$(n + 1) \\cdot n = ${v} = ${n + 1} \\cdot ${n}$.`, `$n = ${n}$.`], data: { kind, v } });
      },
    },
    {
      id: 'yanyana', short: 'Yan yana, ayrı', title: 'Yan yana olacakları tek parça say',
      scene: 'evren', setup: { kosul: 'hepsi' },
      wonder: {
        say: 'A, B, C, D, E yan yana dizilecek; A ile B **yan yana** duracak.',
        ask: 'A ile B’yi nasıl saymalı?',
        options: ['Tek parça gibi; sonra iç sıralarını da say', 'Ayrı ayrı yerleştir, $5!$ yaz', '$5!$’in yarısını al'], answer: 0,
        why: 'AB bloğuyla 4 parça kalır: $4! = 24$. Blok içinde AB ya da BA: 2. Toplam $24 \\cdot 2 = 48$.',
      },
      mission: {
        say: 'Her küçük şerit bir diziliş. Mavi A, kırmızı B. Koşulu seç, uyanlar yansın.',
        goals: [{ text: 'Tam **48** diziliş yansın.', done: (s) => s.kosul === 'yan' }, { text: 'Tam **72** diziliş yansın.', done: (s) => s.kosul === 'ayri' }],
        hints: ['A ile B bir bloksa 4 parça var.', '$120 - 48$.'],
        sample: { kosul: 'ayri' },
      },
      story: [
        { say: '5 kişi: $5! = 120$ diziliş. Hepsi burada.', set: { kosul: 'hepsi' } },
        { say: 'A ile B’yi yapıştır: 4 parça, $4! = 24$. Blok içinde 2 sıra: $24 \\cdot 2 = 48$.', set: { kosul: 'yan' } },
        { say: 'Yan yana **olmayanlar**: tümünden çıkar, $120 - 48 = 72$.', set: { kosul: 'ayri' } },
        { say: 'Öbür yol: önce C, D, E dizilir ($3! = 6$). Kesik çizgili 4 boşluktan ikisine A ve B girer: $4 \\cdot 3$. $6 \\cdot 12 = 72$.', set: {} },
        { say: 'A, B’nin **solunda** olsun (bitişik olması gerekmez): 60, yani yarısı. A ile B yer değiştirince öbür yarı çıkar.', set: { kosul: 'solda' } },
      ],
      rule: '- **Yan yana**: blok yap, blok içini de diz.\n- **Yan yana değil**: tümünden yan yanaları çıkar; ikiden çok kişi varsa ötekileri diz, boşluklara yerleştir.\n- **Belirli yer** (başta, sonda): önce onu yerleştir.\n- **A, B’den önce**: $\\dfrac{n!}{2}$',
      hook: { icon: '🧷', cue: 'Yan yana olma koşulu nasıl sayılır?', line: 'Yapıştır, diz, sonra içini karıştır.', means: 'Yan yana duranlar birlikte hareket eder; bir parça sayılır. Parçanın içindeki sıralar da farklı diziliştir, o yüzden iç sıralamayla çarpılır.' },
      check: (rng) => {
        const kind = pick(rng, ['blok', 'ayri', 'kitap', 'bosluk']);
        if (kind === 'blok' || kind === 'ayri') {
          const n = int(rng, 4, 6); const near = 2 * fact(n - 1); const right = kind === 'blok' ? near : fact(n) - near;
          return quiz(rng, {
            stem: `Aralarında Ece ile Can’ın da bulunduğu ${n} kişi yan yana dizilecek. Ece ile Can ${kind === 'blok' ? 'yan yana olacak' : '**yan yana olmayacak**'} biçimde kaç farklı diziliş vardır?`, right, valid: (v) => v > 0,
            wrong: kind === 'blok' ? [[fact(n - 1), 'Ece–Can ve Can–Ece ayrı dizilişler: 2 ile çarp.'], [fact(n), 'Bu, koşulsuz dizilişlerin sayısı.'], [fact(n) / 2, 'Bu, Ece’nin solda olduğu dizilişler.'], [2 * fact(n - 2), 'Blok da bir parçadır; onu da diz.']] : [[near, 'Bu, yan yana **oldukları** dizilişler; tümünden çıkar.'], [fact(n) - fact(n - 1), 'Yan yana olanlarda blok içi 2 sıra var.'], [fact(n), 'Bu, koşulsuz dizilişlerin sayısı.'], [fact(n) / 2, null]],
            first: kind === 'blok' ? 'İkisini tek parça say.' : 'Tümünden yan yana olanları çıkar.', solution: [`Yan yana: $${n - 1}! \\cdot 2 = ${near}$.`, ...(kind === 'ayri' ? [`$${n}! - ${near} = ${fact(n)} - ${near} = ${right}$.`] : [])], data: { kind, n },
          });
        }
        if (kind === 'kitap') {
          const [m, f] = until(rng, () => [int(rng, 2, 4), int(rng, 2, 3)], ([x, y]) => x + y <= 6); const right = fact(f + 1) * fact(m);
          return quiz(rng, {
            stem: `${m} farklı matematik ve ${f} farklı fizik kitabı bir rafa dizilecek. **Matematik kitapları bir arada** olacak biçimde kaç farklı diziliş vardır?`, right, valid: (v) => v > 0,
            wrong: [[fact(f) * fact(m), 'Matematik bloğu da bir parçadır; fizik kitaplarının arasına girer.'], [fact(f + 1), 'Blok içindeki kitapları da diz.'], [2 * fact(m) * fact(f) === right ? null : 2 * fact(m) * fact(f), 'Bu, fizik kitapları da bir arada olursa.'], [fact(m + f), 'Bu, koşulsuz dizilişlerin sayısı.']],
            first: 'Matematik kitaplarını tek parça say.', solution: [`${f} fizik kitabı ve 1 blok: $${f + 1}! = ${fact(f + 1)}$.`, `Blok içi $${m}! = ${fact(m)}$. Çarpım ${right}.`], data: { kind, m, f },
          });
        }
        const [e, k] = until(rng, () => [int(rng, 2, 4), int(rng, 2, 3)], ([x, y]) => y <= x + 1 && x + y <= 6); const right = fact(e) * perm(e + 1, k);
        return quiz(rng, {
          stem: `${e} erkek ve ${k} kız yan yana dizilecek. **Hiçbir iki kız yan yana gelmeyecek** biçimde kaç farklı diziliş vardır?`, right, valid: (v) => v > 0,
          wrong: [[fact(e) * fact(k), 'Kızların hangi boşluklara gireceğini de say.'], [fact(e + k) - fact(e + 1) * fact(k) === right ? null : fact(e + k) - fact(e + 1) * fact(k), 'Yalnız “hepsi bir arada” olanları çıkardın; ikisi yan yana olanlar da yasak.'], [fact(e) * perm(e, k), `${e} erkeğin uçlarıyla birlikte ${e + 1} boşluğu var.`], [fact(e + k), 'Bu, koşulsuz dizilişlerin sayısı.']],
          first: 'Önce erkekleri diz, sonra boşluklara bak.', solution: [`Erkekler $${e}! = ${fact(e)}$; uçlarla birlikte ${e + 1} boşluk.`, `Kızlar $${range(0, k - 1).map((i) => e + 1 - i).join(' \\cdot ')} = ${perm(e + 1, k)}$. Çarpım ${right}.`], data: { kind, e, k },
        });
      },
    },
    {
      id: 'tekrar', short: 'Aynı olanlar', title: 'Aynı görünenleri bir kez say',
      scene: 'harf', setup: { kelime: 'ANA', renk: 1 },
      wonder: {
        say: 'ANA kelimesinin harflerinin yeri değiştirilecek.',
        ask: 'Kaç **farklı** kelime yazılır (anlamlı olması gerekmez)?',
        options: ['3', '6', '9'], answer: 0,
        why: 'İki A’yı farklı renkte düşünsek $3! = 6$. Renkler silinince dizilişler ikişer ikişer aynı olur: $6 : 2 = 3$ (ANA, AAN, NAA).',
      },
      mission: {
        say: 'Renkleri sil; aynı görünenler üst üste biner.',
        goals: [{ text: 'ANA’nın renklerini sil. Kaç kelime kaldı?', done: (s) => s.kelime === 'ANA' && s.renk === 0 }, { text: 'Tam **6** farklı kelime kalsın.', done: (s) => s.kelime === 'BABA' && s.renk === 0 }],
        hints: ['“Renkleri sil” düğmesi.', '24’ü 4’e bölen kelime hangisi?'],
        sample: { kelime: 'BABA', renk: 0 },
      },
      story: [
        { say: 'İki A farklı renkte: $3! = 6$ diziliş.', set: { kelime: 'ANA', renk: 1 } },
        { say: 'Renkler silindi. Her kelime 2 kez sayılmış: $\\dfrac{3!}{2!} = 3$.', set: { renk: 0 } },
        { say: 'BABA: 2 B, 2 A. Renkliyken $4! = 24$ diziliş.', set: { kelime: 'BABA', renk: 1 } },
        { say: 'Her kelime $2! \\cdot 2! = 4$ kez sayılmış: $\\dfrac{4!}{2! \\cdot 2!} = 6$.', set: { renk: 0 } },
        { say: 'Sırası **belli** olanlar da böyle: üç film hep 1, 2, 3 sırasıyla izlenecekse $3!$’e böl. Yuvarlak masada dönünce aynı kalan $n$ oturuş bir sayılır: $\\dfrac{n!}{n} = (n - 1)!$.', set: {} },
      ],
      rule: '- Aynı harfler: $\\dfrac{n!}{a! \\cdot b! \\cdots}$\n- Sırası belli $k$ eleman: $k!$’e böl.\n- Yuvarlak masa: $(n - 1)!$\n- En kısa yol ($a$ sağ, $b$ yukarı): $\\dfrac{(a + b)!}{a! \\cdot b!}$',
      hook: { icon: '🎨', cue: 'Aynı harfler varken ne yapılır?', line: 'Boya, say, boyayı sil, böl.', means: 'Aynı harfleri önce farklı renkte sayarsın. Renk silinince kendi aralarındaki $k!$ diziliş tek kelimeye iner; o yüzden $k!$’e bölünür.' },
      check: (rng) => {
        const kind = pick(rng, ['kelime', 'kelime', 'top', 'masa']);
        if (kind === 'kelime') {
          const [word, reps] = pick(rng, SPLIT); const list = reps.split(',').map(Number); const n = word.length; const right = fact(n) / list.reduce((p, k) => p * fact(k), 1);
          return quiz(rng, {
            stem: `**${word}** kelimesinin harfleriyle, anlamlı ya da anlamsız, ${n} harfli kaç farklı kelime yazılabilir?`, right, valid: (v) => v > 0, step: 5,
            wrong: [[fact(n), 'Aynı harfler yer değişince kelime değişmez.'], [fact(n) / list.reduce((p, k) => p * k, 1) === right ? null : fact(n) / list.reduce((p, k) => p * k, 1), 'Tekrar sayısına değil, faktöriyeline böl.'], [list.length > 1 ? fact(n) / fact(list[0]) : null, 'İkinci tekrarlı harfi unuttun.'], [fact(n) / 2 === right ? null : fact(n) / 2, null], [right * 2, null], [right / 2, null]],
            first: 'Tekrar eden harfleri say.', solution: [`$${over(n, list)} = ${right}$.`], data: { kind, word },
          });
        }
        if (kind === 'top') {
          const [a, b] = until(rng, () => [int(rng, 2, 4), int(rng, 1, 3)], ([x, y]) => x + y <= 6 && x + y > 3); const n = a + b; const right = fact(n) / (fact(a) * fact(b));
          return quiz(rng, {
            stem: `Aynı büyüklükte ${a} özdeş kırmızı ve ${b} özdeş mavi top yan yana kaç farklı biçimde dizilebilir?`, right, valid: (v) => v > 0, wrong: [[fact(n), 'Aynı renkte toplar yer değişince görüntü değişmez.'], [a * b === right ? null : a * b, null], [fact(n) / fact(a) === right ? null : fact(n) / fact(a), 'Mavi topların kendi sırasına da böl.'], [fact(a) * fact(b), 'Bu, bölünecek sayı.'], [right + a, null]],
            first: `${n} topu farklı say, sonra böl.`, solution: [`$${over(n, [a, b])} = ${right}$.`], data: { kind, a, b },
          });
        }
        const n = int(rng, 4, 7);
        return quiz(rng, {
          stem: `${n} kişi yuvarlak bir masaya kaç farklı şekilde oturabilir? (Herkes bir yana kayınca oturuş aynı sayılır.)`, right: fact(n - 1), valid: (v) => v > 0, wrong: [[fact(n), `Masa dönünce aynı kalan ${n} oturuş bir sayılır.`], [fact(n) / 2, `2’ye değil, ${ek(n, 'e')} böl.`], [fact(n - 2), null], [n * (n - 1), null]],
          first: 'Bir kişiyi sabitle, ötekileri diz.', solution: [`$\\dfrac{${n}!}{${n}} = ${n - 1}! = ${fact(n - 1)}$.`], data: { kind, n },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'mektup-kutu', title: 'Mektup ve kutu: seçimi kim yapıyor?', exam: 'TYT',
      see: '“4 mektup 3 posta kutusuna kaç farklı şekilde atılabilir?”',
      move: 'Seçimi yapan mektuptur; her mektubun 3 seçeneği var: $3^4$.',
      trap: '$4^3$ değil. Kutu mektup seçmez; bir kutu boş da kalabilir.',
      make: (rng) => {
        const [m, k] = until(rng, () => [int(rng, 2, 5), int(rng, 2, 5)], ([x, y]) => x !== y && y ** x < 700); const one = m <= k && rng() < 0.5; const [things, places, verb] = pick(rng, [['farklı mektup', 'posta kutusuna', 'atılabilir'], ['yolcu', 'otel odasına', 'yerleşebilir'], ['farklı bilye', 'farklı kutuya', 'konabilir']]); const right = one ? perm(k, m) : k ** m;
        return quiz(rng, {
          stem: `${m} ${things}, ${k} ${places} ${one ? '**her birinde en çok bir tane** olacak biçimde ' : ''}kaç farklı şekilde ${verb}?`, right, valid: (v) => v > 0,
          wrong: one ? [[k ** m, 'Aynı yere ikincisi konamaz; seçenek azalır.'], [m ** k, 'Seçimi yapan yer değil.'], [m * k, 'Seçimler art arda: çarpanlar her seferinde bir azalır.'], [fact(m), null]] : [[m ** k, 'Seçimi yapan yer değil; üs, seçim yapanların sayısı.'], [m * k, 'Her biri için ayrı seçim var: çarpım tekrarlanır.'], [m <= k ? perm(k, m) : fact(m), 'Aynı yere birden çoğu gidebilir; seçenek azalmaz.'], [k ** m - 1, null]],
          solution: one ? [`Birincinin ${k}, sonrakinin ${k - 1} seçeneği var: $${range(0, m - 1).map((i) => k - i).join(' \\cdot ')} = ${right}$.`] : [`Her birinin ${k} seçeneği var, ${m} seçim yapılıyor.`, `$${k}^${m} = ${right}$.`], data: { m, k, one },
        });
      },
    },
    {
      id: 'sifirli-cift', title: '0 varken çift sayı', exam: 'TYT',
      see: '“0, 1, 2, 3, 4, 5 rakamlarıyla rakamları farklı üç basamaklı kaç **çift** sayı…”',
      move: 'İki durum: birler 0 iken ($5 \\cdot 4$) ve birler 2 ya da 4 iken ($2 \\cdot 4 \\cdot 4$). Topla: 52.',
      trap: '0’ı öbür çiftlerle birlikte sayma; yüzlerin seçeneğini değiştirir.',
      make: (rng) => {
        const [k, five] = [int(rng, 4, 8), rng() < 0.35]; const K = five ? Math.max(k, 5) : k; const evens = five ? 1 : Math.floor(K / 2); const [z, e] = [K * (K - 1), evens * (K - 1) * (K - 1)]; const right = z + e; const total = K * K * (K - 1);
        return quiz(rng, {
          stem: `${range(0, K).join(', ')} rakamlarıyla, rakamları farklı üç basamaklı, ${five ? '**5 ile tam bölünen**' : '**çift**'} kaç sayı yazılabilir?`, right, valid: (v) => v > 0,
          wrong: [[(evens + 1) * K * (K - 1), 'Yüzler basamağına 0 da yazılmış olur.'], [e, `Birler 0 olan ${z} sayıyı unuttun.`], [z, 'Bu, yalnız birler 0 iken.'], [total, 'Bu, koşulsuz sayıların adedi.'], [(evens + 1) * (K - 1) * (K - 1), 'Birler 0 iken yüzlerin seçeneği bir fazla.']],
          solution: [`Birler 0: yüzler ${K}, onlar ${K - 1}; $${K} \\cdot ${K - 1} = ${z}$.`, `Birler ${five ? '5' : '0 dışında çift'} (${evens} seçenek): yüzler ${K - 1}, onlar ${K - 1}; ${e}.`, `Toplam ${right}.`], data: { K, five },
        });
      },
    },
    {
      id: 'sirasi-belli', title: 'Sırası belli olanlar', exam: 'AYT',
      see: '“Spordan sonra banyo yapılacak, film ödevden sonra izlenecek; kaç farklı sıralama…”',
      move: 'Hepsini diz, sonra sırası belli grupların $k!$ dizilişinden yalnız 1’ini kabul et: $k!$’e böl.',
      trap: '“Sonra”, “hemen sonra” demek değildir; araya başka iş girebilir.',
      make: (rng) => {
        const [n, g, h] = until(rng, () => [int(rng, 4, 6), int(rng, 2, 3), pick(rng, [0, 0, 2, 3])], ([x, y, z]) => y + z <= x && !(z && z < y)); const right = fact(n) / (fact(g) * (h ? fact(h) : 1)); const film = h > 0;
        return quiz(rng, {
          stem: film ? `Bir kişi ${n} filmi art arda izleyecek. Bunlardan ${g} tanesi A serisinin, ${h} tanesi B serisinin filmleri; her seri kendi içinde birinciden sona doğru izlenecek${n > g + h ? `, öbür ${n - g - h} film serbest` : ''}. Kaç farklı izleme sırası vardır?` : `${n} farklı iş art arda yapılacak. Bunlardan ${g} tanesinin birbirine göre sırası belli, ${n > g ? 'öbürleri serbest' : 'hepsi bu'}. Kaç farklı sıralama yapılabilir?`, right, valid: (v) => v > 0,
          wrong: [[fact(n), 'Sırası belli olanlar yer değiştiremez.'], [film ? fact(n) / fact(g) === right ? null : fact(n) / fact(g) : fact(n) / g === right ? null : fact(n) / g, film ? 'B serisinin sırası da belli.' : `${g} iş $${g}!$ farklı sırada dizilir; ona böl.`], [fact(n - g + 1), 'Bu, sırası belli olanlar bitişik olursa.'], [right * 2, null], [fact(n - g), null]],
          solution: [`Hepsi serbest olsa $${n}! = ${fact(n)}$.`, `$${over(n, h ? [g, h] : [g])} = ${right}$.`], data: { n, g, h },
        });
      },
    },
    {
      id: 'en-kisa-yol', title: 'Kareli yolda en kısa yol', exam: 'TYT',
      see: '“A’dan B’ye en kısa yoldan kaç farklı şekilde gidilebilir?” (kareli çizim)',
      move: 'Her en kısa yol aynı adımlardan oluşur: $a$ sağ (S), $b$ yukarı (Y). S ve Y harflerini diz.',
      trap: 'C’ye uğrama koşulu varsa A–C ile C–B’yi ayrı say, **çarp**.',
      make: (rng) => {
        const [a, b] = [int(rng, 2, 4), int(rng, 2, 3)]; const N = (x, y) => fact(x + y) / (fact(x) * fact(y)); const via = rng() < 0.45 ? until(rng, () => [int(rng, 1, a), int(rng, 0, b)], ([x, y]) => x + y < a + b && x + y > 0 && !(x === a && y === 0)) : null; const parts = via ? [N(...via), N(a - via[0], b - via[1])] : null; const right = via ? parts[0] * parts[1] : N(a, b);
        return quiz(rng, {
          stem: `Şekildeki kareli yolda A’dan B’ye ${via ? '**C’ye uğrayarak** ' : ''}en kısa yoldan kaç farklı şekilde gidilebilir?`, right, valid: (v) => v > 0, figure: grid(a, b, via), wrong: [[via ? N(a, b) : 2 ** (a + b), via ? 'C’ye uğramayanlar da var.' : 'Sağ ve yukarı adımların sayısı belli.'], [via ? parts[0] + parts[1] : a * b, via ? 'A–C ve C–B art arda: çarp.' : null], [fact(a + b), 'Aynı yöndeki adımların kendi sırası yok.'], [a + b, 'Bu, adım sayısı.']],
          first: `${a} sağ, ${b} yukarı adım.`, solution: via ? [`A–C: ${via[0]} sağ, ${via[1]} yukarı; ${parts[0]} yol.`, `C–B: ${a - via[0]} sağ, ${b - via[1]} yukarı; ${parts[1]} yol.`, `$${parts[0]} \\cdot ${parts[1]} = ${right}$.`] : [`${a} S ve ${b} Y harfini diz: $${over(a + b, [a, b])} = ${right}$.`], data: { a, b, via },
        });
      },
    },
    {
      id: 'faktoriyel', title: 'Faktöriyelli kesir', exam: 'TYT',
      see: '“$\\dfrac{9! + 8!}{9! - 8!}$ işleminin sonucu…”',
      move: 'En küçük faktöriyeli ortak paranteze al: $\\dfrac{8!(9 + 1)}{8!(9 - 1)} = \\dfrac{10}{8}$.',
      trap: 'Toplamda faktöriyeller tek tek sadeleşmez.',
      make: (rng) => {
        const kind = pick(rng, ['bolum', 'toplam', 'fark']); const n = int(rng, 5, 11);
        if (kind === 'toplam') {
          const right = n + 2;
          return quiz(rng, { stem: `$\\dfrac{${n + 1}! + ${n}!}{${n}!}$ işleminin sonucu kaçtır?`, right, valid: (v) => v > 0, wrong: [[n + 1, `$${n}! : ${n}! = 1$ de eklenir.`], [2 * n + 1, `$${n + 1}! = ${n + 1} \\cdot ${n}!$.`], [(n + 1) * n, null], [n, null], [n + 3, null]], solution: [`$\\dfrac{${n}!(${n + 1} + 1)}{${n}!} = ${right}$.`], data: { text: `(F${n + 1} + F${n}) / F${n}` } });
        }
        if (kind === 'fark') {
          const right = n * n;
          return quiz(rng, { stem: `$\\dfrac{${n + 1}! - ${n}!}{${n - 1}!}$ işleminin sonucu kaçtır?`, right, valid: (v) => v > 0, wrong: [[n * (n + 1), `$${n}!$ de çıkarılacak.`], [n, `$${n}! = ${n} \\cdot ${n - 1}!$; bir çarpan daha var.`], [2, null], [right + n, null], [right - n, null]], solution: [`Pay $${n}!(${n + 1} - 1) = ${n} \\cdot ${n}!$.`, `$\\dfrac{${n} \\cdot ${n} \\cdot ${n - 1}!}{${n - 1}!} = ${right}$.`], data: { text: `(F${n + 1} - F${n}) / F${n - 1}` } });
        }
        const right = n * (n - 1);
        return quiz(rng, { stem: `$\\dfrac{${n}!}{${n - 2}!}$ işleminin sonucu kaçtır?`, right, valid: (v) => v > 0, wrong: [[n, `$${n}!$ içinde $${n - 1}$ çarpanı da var.`], [2, 'Faktöriyeller sayı gibi sadeleşmez.'], [n * (n - 2), null], [(n - 1) * (n - 2), null], [right + 2, null]], solution: [`$\\dfrac{${n} \\cdot ${n - 1} \\cdot ${n - 2}!}{${n - 2}!} = ${right}$.`], data: { text: `F${n} / F${n - 2}` } });
      },
    },
  ],
  real: [
    { code: 'TYT-0763', stop: 'agac', first: 'Her adımda kaç seçenek var?', steps: ['Her küpün bir alt basamakta ortak ayrıtlı 2 komşusu var: her adımda 2 seçenek.', '4 adım art arda: $2 \\cdot 2 \\cdot 2 \\cdot 2 = 16$.'] },
    { code: 'TYT-0767', stop: 'agac', first: 'Ortak çeşidi olmayan sipariş ikililerini say.', steps: ['Ortak çeşidi olmayan ikililer: V ile K, V ile A, K ile A, K ile V–A, A ile V–K. 5 tane.', 'Hangisi Aslı’nın, hangisi Başak’ın: 2 seçenek.', '$5 \\cdot 2 = 10$.'] },
    { code: 'AYT_Sayisal-0114', stop: 'kutu', first: 'Palindromda ilk 3 harf, son 2 harfi belirler.', steps: ['4. harf 2.’nin, 5. harf 1.’nin aynısı: yalnız ilk 3 harf seçilir.', 'Sesliyle başlarsa $3 \\cdot 4 \\cdot 3 = 36$, sessizle başlarsa $4 \\cdot 3 \\cdot 4 = 48$.', '$36 + 48 = 84$.'] },
    { code: 'AYT_Sayisal-0119', stop: 'kutu', first: 'En kısıtlı bölme: muzun önü.', steps: ['Muzun önüne 20 TL’den ucuz meyve gelir: elma, ayva, portakal, kivi. 4 seçenek.', 'Kalan 4 meyve iki sütuna yerleşir: $4! = 24$ dizilişin, her sütunda ucuz öne gelecek biçimde, dörtte biri uygun: 6.', '$4 \\cdot 6 = 24$.'] },
    { code: 'TYT-0765', stop: 'siralama', first: 'Birinci okuldan bir öğrenci seç: kaç rakibi olabilir?', steps: ['A okulundan birinci öğrencinin 4 olası rakibi var. Diyelim B’den biriyle eşleşti.', 'A’nın ikinci öğrencisi C’den biriyle eşleşmeli: 2 seçenek. (B’nin ötekiyle eşleşirse C’nin iki öğrencisi baş başa kalır.)', 'Kalan iki kişi eşleşir: $4 \\cdot 2 = 8$.'] },
    { code: 'AYT_Sayisal-0115', stop: 'yanyana', first: 'Tümünden, yan yana ya da karşı karşıya oldukları oturuşları çıkar.', steps: ['Koşulsuz: $6! = 720$.', 'Yasak sandalye ikilileri: yan yana 4, karşı karşıya 3; toplam 7.', 'Yasak oturuş: $7 \\cdot 2 \\cdot 4! = 336$.', '$720 - 336 = 384$.'] },
    { code: 'TYT-0770', stop: 'tekrar', first: 'Beş işi serbest diz; sonra sırası belli olanlara göre böl.', steps: ['Serbest: $5! = 120$.', 'Spor banyodan önce: 2 sıradan 1’i uygun, 2’ye böl.', 'Ödev, ev işi ve filmden film en sonda: 3 işten sonuncusu film olmalı, 3’e böl.', '$120 : 6 = 20$.'] },
    { code: 'AYT_Sayisal-0121', stop: 'tekrar', first: 'İki serinin de sırası belli: AAABBB harflerini diz.', steps: ['Her seri kendi içinde 1, 2, 3 sırasıyla izlenecek: 3 tane A, 3 tane B harfi gibi.', '$\\dfrac{6!}{3! \\cdot 3!} = 20$.'] },
    { code: 'AYT_Sayisal-0122', first: 'Üç sütuna bak: her sütunda ön ve arka park yeri var.', steps: ['Yasak: önde 13.00 arabası, arkasında 18.00 arabası. Uygun sütunlar: ikisi de 13.00, ikisi de 18.00, önde 18.00 arkada 13.00.', 'Toplam üç tane 13.00 arabası: sütunlara 1, 1, 1 (1 yol) ya da 2, 1, 0 (6 yol). 7 düzen.', 'Arabalar farklı: her düzende $3! \\cdot 3! = 36$.', '$7 \\cdot 36 = 252$.'] },
    { code: 'AYT_Sayisal-0120', first: 'Bir daire, üstündekilerin hepsi ondan küçükse görünür.', steps: ['9 daire üstten alta küçükten büyüğe dizilir; görünmeyen daire, kendinden büyük bir dairenin altına girer.', 'Yarıçapı 1 olan görünmeyecekse 9 yer, 2 olan için 8 yer, …, 9 olan için 1 yer var.', '$9 + 8 + \\cdots + 1 = 45$.'] },
  ],
};
