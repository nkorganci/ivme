import { int, pick, quiz, range, say, shuffle, until } from '../make.js';

// Küme ifadesi: 'A' | 'B' | ['n', x] (tümleyen) | ['kes' | 'bir' | 'fark', x, y].
const SIGN = { kes: '\\cap', bir: '\\cup', fark: '\\setminus' };
export const tx = (x) => (typeof x === 'string' ? x : x[0] === 'n' ? (Array.isArray(x[1]) ? `(${tx(x[1])})'` : `${x[1]}'`) : [x[1], x[2]].map((y) => (Array.isArray(y) && y[0] !== 'n' ? `(${tx(y)})` : tx(y))).join(` ${SIGN[x[0]]} `));
const member = (x, a, b) => { if (x === 'A') return a; if (x === 'B') return b; const p = member(x[1], a, b); if (x[0] === 'n') return !p; const q = member(x[2], a, b); return x[0] === 'kes' ? p && q : x[0] === 'bir' ? p || q : p && !q; };
/** Dört bölge: yalnız A, ortak, yalnız B, dışarı. */
export const mask = (x) => [[true, false], [true, true], [false, true], [false, false]].map(([a, b]) => +member(x, a, b)).join('');
const n = (x) => ['n', x];
export const TARGETS = { kesisim: ['kes', 'A', 'B'], birlesim: ['bir', 'A', 'B'], fark: ['fark', 'A', 'B'], tum: n('A'), dm1: n(['bir', 'A', 'B']), dm2: n(['kes', 'A', 'B']) };
export const NAMES = {
  '1000': 'yalnız $A$’da olanlar', '0100': 'ortak elemanlar', '0010': 'yalnız $B$’de olanlar', '0001': 'ikisinin de dışındakiler', '1100': '$A$’nın tamamı', '0110': '$B$’nin tamamı', '1110': '$A$ ile $B$’nin birleşimi',
  '0011': '$A$’nın dışındakiler', '1001': '$B$’nin dışındakiler', '1011': 'ortaklar dışındaki herkes', '1010': 'yalnız birinde olanlar', '0111': 'yalnız $A$’da olanlar dışındaki herkes', '1101': 'yalnız $B$’de olanlar dışındaki herkes', '0101': 'ortaklar ile dışarıdakiler', '1111': 'evrensel kümenin tamamı', '0000': 'boş küme',
};
/** Üçlü Venn sahnesinin verileri ve bölgeleri. */
export const CLUES = { A: 20, B: 18, C: 15, AB: 8, AC: 6, BC: 5, ABC: 3 };
export const NEED = { ABC: [], AB: ['ABC'], AC: ['ABC'], BC: ['ABC'], A: ['ABC', 'AB', 'AC'], B: ['ABC', 'AB', 'BC'], C: ['ABC', 'AC', 'BC'] };
export const REGION = { ABC: 3, AB: 5, AC: 3, BC: 2, A: 9, B: 8, C: 7 };

const swap = (x) => (x === 'A' ? 'B' : x === 'B' ? 'A' : x.map((y, i) => (i ? swap(y) : y)));
const EQUAL = [
  [['fark', 'A', 'B'], ['kes', 'A', n('B')]], [n(['bir', 'A', 'B']), ['kes', n('A'), n('B')]], [n(['kes', 'A', 'B']), ['bir', n('A'), n('B')]], [['bir', ['fark', 'A', 'B'], ['kes', 'A', 'B']], 'A'],
  [['kes', ['bir', 'A', 'B'], n('A')], ['fark', 'B', 'A']], [['kes', 'A', ['bir', n('A'), 'B']], ['kes', 'A', 'B']], [['fark', 'A', ['fark', 'A', 'B']], ['kes', 'A', 'B']], [n(['fark', 'A', 'B']), ['bir', n('A'), 'B']], [['bir', 'A', ['kes', n('A'), 'B']], ['bir', 'A', 'B']], [['fark', 'A', ['kes', 'A', 'B']], ['fark', 'A', 'B']],
];
const SIMPLE = ['A', 'B', ['kes', 'A', 'B'], ['bir', 'A', 'B'], ['fark', 'A', 'B'], ['fark', 'B', 'A'], n('A'), n('B'), ['kes', n('A'), n('B')], ['bir', n('A'), n('B')], ['bir', n('A'), 'B'], ['bir', 'A', n('B')]];
const setOf = (l) => (l.length ? `$\\{${l.join(', ')}\\}$` : '$\\varnothing$');
const LANG = ['İngilizce', 'Almanca', 'Fransızca'];

export default {
  id: 'kume-islemleri',
  scenes: {
    boya: { title: 'Bölgeleri boya', initial: { hedef: 'fark', boya: [0, 0, 0, 0] } },
    ortak: { title: 'Futbol listesi, basketbol listesi', initial: { k: 0 } },
    uclu: { title: 'Üç dil, yedi bölge', initial: { dolu: [], dur: '' } },
    izgara: { title: 'İkililer bir ızgaradır', initial: { m: 3, n: 2, x: 1, y: 1, yon: 'AB' } },
  },
  stops: [
    {
      id: 'bolge', short: 'Bölge', title: 'Her küme işlemi bölge seçer',
      scene: 'boya', setup: { hedef: 'fark', boya: [0, 0, 0, 0] },
      wonder: {
        say: '$A$: futbol oynayanlar, $B$: basketbol oynayanlar.',
        ask: '“Futbol oynayıp basketbol oynamayanlar” hangi bölgedir?',
        options: ['$A$’nın tamamı', '$A$’nın $B$ ile ortak olmayan parçası', 'İkisinin ortak parçası'], answer: 1,
        why: 'İkisini de oynayanlar $A$’nın içindedir ama basketbol da oynar. Onları çıkarınca $A \\setminus B$ kalır.',
      },
      mission: {
        say: 'Hedefi seç, bölgelere dokunarak boya.',
        goals: [{ text: '$A \\setminus B$ hedefini boya.', done: (s) => s.hedef === 'fark' && s.boya.join('') === '1000' }, { text: "$(A \\cap B)'$ hedefini boya.", done: (s) => s.hedef === 'dm2' && s.boya.join('') === '1011' }],
        hints: ['$A$’da olup $B$’de **olmayan** tek parça.', 'Ortadaki parça dışında her yer; dışarısı da.'],
        sample: { hedef: 'dm2', boya: [1, 0, 1, 1] },
      },
      story: [
        { say: '$A \\cap B$: ikisinde birden olanlar. Tek parça, ortadaki.', set: { hedef: 'kesisim', boya: [0, 1, 0, 0] } },
        { say: '$A \\cup B$: en az birinde olanlar. Üç parça.', set: { hedef: 'birlesim', boya: [1, 1, 1, 0] } },
        { say: "$A \\setminus B$: $A$’dan ortayı çıkar. $A'$ ise $A$’nın dışındaki her şey, yani $A \\setminus B = A \\cap B'$.", set: { hedef: 'fark', boya: [1, 0, 0, 0] } },
        { say: "$(A \\cup B)'$: ikisinin de dışı. “$A$’da değil **ve** $B$’de değil”: $A' \\cap B'$.", set: { hedef: 'dm1', boya: [0, 0, 0, 1] } },
        { say: "$(A \\cap B)'$: ortası dışında her yer. “En az birinde değil”: $A' \\cup B'$.", set: { hedef: 'dm2', boya: [1, 0, 1, 1] } },
      ],
      rule: "- $A \\cap B$: ikisinde de olan. $A \\cup B$: en az birinde olan.\n- $A \\setminus B = A \\cap B'$: $A$’da olup $B$’de olmayan.\n- $(A \\cup B)' = A' \\cap B'$, $(A \\cap B)' = A' \\cup B'$ (De Morgan)\n\nAynı bölgeleri boyayan iki ifade eşittir.",
      hook: { icon: '🎨', cue: 'Karışık bir küme ifadesinde ilk hamle ne?', line: 'Önce boya, sonra say.', means: 'İki küme dört bölge oluşturur. Her işlem bu bölgelerden bazılarını seçer; hangilerini seçtiğini boyayarak görürsün.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const place = until(rng, () => range(1, 9).map(() => int(rng, 0, 3)), (l) => [0, 1, 2, 3].every((r) => { const c = l.filter((x) => x === r).length; return c >= 1 && c <= 4; })); const by = (m) => range(1, 9).filter((v) => m[place[v - 1]] === '1'); const f = pick(rng, [['fark', 'A', 'B'], ['fark', 'B', 'A'], ['kes', 'A', n('B')], ['kes', n('A'), 'B'], n(['bir', 'A', 'B']), n(['kes', 'A', 'B']), ['bir', n('A'), n('B')], ['kes', n('A'), n('B')], ['bir', n('A'), 'B']]); const m = mask(f);
          const others = shuffle(rng, ['1000', '0100', '0010', '0001', '1100', '0110', '1110', '1011', '0011', '1010']).filter((x) => x !== m).slice(0, 4);
          return quiz(rng, {
            stem: `$E = \\{1, 2, 3, \\ldots, 9\\}$ evrensel kümesinde $A = \\{${by('1100').join(', ')}\\}$ ve $B = \\{${by('0110').join(', ')}\\}$ veriliyor. $${tx(f)}$ kümesi hangisidir?`, right: setOf(by(m)), wrong: others.map((x) => [setOf(by(x)), `Bunlar ${NAMES[x]}.`]),
            first: 'Elemanları dört bölgeye dağıt.', solution: [`Yalnız $A$: ${by('1000').join(', ')}; ortak: ${by('0100').join(', ')}; yalnız $B$: ${by('0010').join(', ')}; dışarıda: ${by('0001').join(', ')}.`, `$${tx(f)}$: ${NAMES[m]}. ${setOf(by(m))}`], data: { kind: 'liste', f: tx(f), A: by('1100'), B: by('0110') },
          });
        }
        const flip = rng() < 0.5; const [f, g] = pick(rng, EQUAL).map((x) => (flip ? swap(x) : x)); const m = mask(f); const others = shuffle(rng, SIMPLE.filter((x) => mask(x) !== m)).slice(0, 4);
        return quiz(rng, {
          stem: `$${tx(f)}$ kümesi hangisine eşittir?`, right: `$${tx(g)}$`, wrong: others.map((x) => [`$${tx(x)}$`, `Bu, ${NAMES[mask(x)]}.`]),
          first: 'İfadenin bölgelerini boya.', solution: [`$${tx(f)}$: ${NAMES[m]}.`, `Aynı bölgeyi boyayan: $${tx(g)}$.`], data: { kind: 'denk', f: tx(f) },
        });
      },
    },
    {
      id: 'birlesim', short: 'Ortağı çıkar', title: 'İki listede adı olan iki kez sayılır',
      scene: 'ortak', setup: { k: 0 },
      wonder: {
        say: 'Futbol listesinde 7, basketbol listesinde 5 isim var. 3 kişinin adı **iki listede de** yazıyor.',
        ask: 'Spor yapan kaç kişi var?',
        options: ['12', '9', '15'], answer: 1,
        why: '$7 + 5 = 12$ isim var ama 3 kişi iki kez yazıldı. $12 - 3 = 9$ kişi.',
      },
      mission: {
        say: 'Ortak kişi sayısını değiştir. İki listenin toplamı hep 12 isim.',
        goals: [{ text: 'Birleşim **9** kişi olsun.', done: (s) => 12 - s.k === 9 }, { text: 'Birleşim **en az** kaç kişi olabilir? O duruma getir.', done: (s) => s.k === 5 }],
        hints: ['12’den kaç çıkınca 9 kalır?', 'Basketbol listesindeki herkes futbol da oynasın.'],
        sample: { k: 5 },
      },
      story: [
        { say: 'Ortak kimse yok: iki liste ayrık. $7 + 5 = 12$ kişi.', set: { k: 0 } },
        { say: 'Bir kişi iki listede de var. Adı iki kez sayıldı: $12 - 1 = 11$ kişi.', set: { k: 1 } },
        { say: 'Üç ortak: üç fazla sayım var. $12 - 3 = 9$.', set: { k: 3 } },
        { say: 'Beş ortak: basketbol listesi futbol listesinin içinde kaldı. Birleşim 7, daha azı olamaz.', set: { k: 5 } },
        { say: 'Harfle: $s(A \\cup B) = s(A) + s(B) - s(A \\cap B)$ ve $s(A \\setminus B) = s(A) - s(A \\cap B)$.', set: { k: 3 } },
      ],
      rule: '- $s(A \\cup B) = s(A) + s(B) - s(A \\cap B)$\n- $s(A \\setminus B) = s(A) - s(A \\cap B)$\n- $s(A \\cup B) = s(A \\setminus B) + s(A \\cap B) + s(B \\setminus A)$\n\nÜç bölgeye harf ver: yalnız $A$, ortak, yalnız $B$.',
      hook: { icon: '📋', cue: 'Birleşimde neden çıkarma yapılır?', line: 'İki listede adı olan iki kez yazıldı.', means: 'İki listenin uzunluğunu toplarsan ortaklar iki kez sayılır. Fazla sayımı bir kez geri alırsın.' },
      check: (rng) => {
        const [x, o, y] = [int(rng, 2, 14), int(rng, 1, 9), int(rng, 2, 14)]; const [a, b, u] = [x + o, y + o, x + o + y]; const kind = pick(rng, ['birlesim', 'kesisim', 'fark', 'birlesim2']); const sA = '$s(A)'; const base = { valid: (v) => v >= 0 };
        if (kind === 'birlesim') return quiz(rng, { ...base, stem: `${sA} = ${a}$, $s(B) = ${b}$ ve $s(A \\cap B) = ${o}$ olduğuna göre $s(A \\cup B)$ kaçtır?`, right: u, wrong: [[a + b, 'Ortakları iki kez saydın.'], [a + b - 2 * o, 'Ortakları tamamen çıkardın; bir kez kalmalılar.'], [a + b + o, null], [u + 1, null]], first: 'Toplamda ortaklar kaç kez sayılıyor?', solution: [`$${a} + ${b} - ${o} = ${u}$.`], data: { a, b, o, ask: 'u' } });
        if (kind === 'kesisim') return quiz(rng, { ...base, stem: `${sA} = ${a}$, $s(B) = ${b}$ ve $s(A \\cup B) = ${u}$ olduğuna göre $s(A \\cap B)$ kaçtır?`, right: o, wrong: [[u - a, 'Bu, $s(B \\setminus A)$.'], [u - b, 'Bu, $s(A \\setminus B)$.'], [Math.abs(a - b), null], [o + 1, null]], first: 'Listelerin toplamı birleşimden ne kadar fazla?', solution: [`Fazla sayım ortaklardan: $${a} + ${b} - ${u} = ${o}$.`], data: { a, b, u, ask: 'o' } });
        if (kind === 'fark') return quiz(rng, { ...base, stem: `${sA} = ${a}$, $s(B) = ${b}$ ve $s(A \\setminus B) = ${x}$ olduğuna göre $s(B \\setminus A)$ kaçtır?`, right: y, wrong: [[o, 'Bu, ortakların sayısı.'], [b - x < 0 ? null : b - x, '$B$’den ortakları çıkar; $A \\setminus B$ zaten $B$’nin dışında.'], [y + o, 'Bu, $B$’nin tamamı.'], [y + 1, null]], first: 'Önce ortakları bul.', solution: [`Ortak: $${a} - ${x} = ${o}$.`, `$s(B \\setminus A) = ${b} - ${o} = ${y}$.`], data: { a, b, x, ask: 'y' } });
        return quiz(rng, { ...base, stem: `$s(A \\setminus B) = ${x}$, $s(B \\setminus A) = ${y}$ ve $s(A \\cup B) = ${u}$ olduğuna göre $s(A) + s(B)$ kaçtır?`, right: a + b, wrong: [[u, 'Toplamda ortaklar iki kez sayılır.'], [x + y, 'Ortakları hiç katmadın.'], [u + x, null], [a + b + 1, null]], first: 'Üç bölgeyi yaz: yalnız $A$, ortak, yalnız $B$.', solution: [`Ortak: $${u} - ${x} - ${y} = ${o}$.`, `$s(A) + s(B) = ${a} + ${b} = ${a + b}$.`], data: { x, y, u, ask: 'ab' } });
      },
    },
    {
      id: 'uclu', short: 'İçten dışa', title: 'Venn şeması en içten doldurulur',
      scene: 'uclu', setup: { dolu: [], dur: '' },
      wonder: {
        say: '$A$: İngilizce, $B$: Almanca, $C$: Fransızca bilenler. $s(A \\cap B) = 8$ ve üç dili de bilen 3 kişi.',
        ask: '**Yalnız** İngilizce ve Almanca bilen kaç kişi?',
        options: ['8', '5', '11'], answer: 1,
        why: '“İngilizce ve Almanca bilen 8 kişi”nin 3’ü Fransızca da biliyor. $8 - 3 = 5$.',
      },
      mission: {
        say: 'Verilen: $s(A) = 20$, $s(B) = 18$, $s(C) = 15$. İkili ve üçlü ortaklar çizimin altında. Bölgelere dokunarak doldur.',
        goals: [{ text: 'İkili bölgelerden birini doldur.', done: (s) => ['AB', 'AC', 'BC'].some((k) => s.dolu.includes(k)) }, { text: 'Yedi bölgenin **hepsini** doldur.', done: (s) => s.dolu.length === 7 }],
        hints: ['Önce en ortadaki parça.', 'Orta, sonra ikililer, en son yalnızlar.'],
        sample: { dolu: ['ABC', 'AB', 'AC', 'BC', 'A', 'B', 'C'] },
      },
      story: [
        { say: 'Üçünü de bilen 3 kişi: en iç bölge. Başka hiçbir bilgiye bağlı değil.', set: { dolu: ['ABC'], dur: '' } },
        { say: '$A \\cap B$’deki 8 kişinin 3’ü ortada duruyor; kalan $8 - 3 = 5$.', set: { dolu: ['ABC', 'AB'] } },
        { say: 'Aynı yolla $6 - 3 = 3$ ve $5 - 3 = 2$.', set: { dolu: ['ABC', 'AB', 'AC', 'BC'] } },
        { say: '$A$’nın 20 kişisinden $5 + 3 + 3 = 11$’i yerleşti; yalnız İngilizce bilen 9.', set: { dolu: ['ABC', 'AB', 'AC', 'BC', 'A'] } },
        { say: 'Yedi bölge dolunca her soru toplama işi: en az bir dil bilen $9 + 8 + 7 + 5 + 3 + 2 + 3 = 37$.', set: { dolu: ['ABC', 'AB', 'AC', 'BC', 'A', 'B', 'C'] } },
      ],
      rule: 'Sıra: üçü birden → yalnız ikisi → yalnız biri → hiçbiri.\n\n- “Yalnız ikisi” = ikili ortak − üçlü ortak\n- “En az biri” = bütün bölgelerin toplamı\n- “En çok biri” = yalnız biri + hiçbiri',
      hook: { icon: '🧅', cue: 'Venn şemasını doldurmaya nereden başlanır?', line: 'Soğan gibi: içten dışa.', means: '“İkisini de bilen 8 kişi”nin içinde üçünü bilenler de var. İçteki sayı yazılmadan dıştaki bulunamaz.' },
      check: (rng) => {
        const [abc, ab, ac, bc, a, b, c] = [int(rng, 1, 5), int(rng, 1, 6), int(rng, 1, 6), int(rng, 1, 6), int(rng, 2, 10), int(rng, 2, 10), int(rng, 2, 10)]; const T = { A: a + ab + ac + abc, B: b + ab + bc + abc, C: c + ac + bc + abc, AB: ab + abc, AC: ac + abc, BC: bc + abc, ABC: abc }; const pairs = T.AB + T.AC + T.BC;
        const [ask, right, wrong, how] = pick(rng, [
          ['en az bir dil bilen', a + b + c + ab + ac + bc + abc, [[T.A + T.B + T.C - pairs, 'Üç dil bilenler tamamen çıktı; bir kez geri ekle.'], [T.A + T.B + T.C, 'Birden çok dil bilenleri tekrar tekrar saydın.'], [T.A + T.B + T.C - pairs + 2 * abc, null]], `Yedi bölgenin toplamı: $${a} + ${b} + ${c} + ${ab} + ${ac} + ${bc} + ${abc} = ${a + b + c + ab + ac + bc + abc}$.`],
          ['**tam iki** dil bilen', ab + ac + bc, [[pairs, 'Üç dil bilenler her ikilide yeniden sayıldı.'], [pairs - abc, 'Üç dil bilenleri üç kez çıkarmalısın.'], [ab + ac + bc + abc, 'Bu, en az iki dil bilenler.']], `$${ab} + ${ac} + ${bc} = ${ab + ac + bc}$.`],
          ['**yalnız İngilizce** bilen', a, [[T.A - T.AB - T.AC < 0 ? null : T.A - T.AB - T.AC, 'Üç dil bilenleri iki kez çıkardın.'], [T.A - abc, 'İki dil bilenleri de çıkar.'], [T.A, 'Bu, İngilizce bilenlerin hepsi.']], `$${T.A} - (${ab} + ${ac} + ${abc}) = ${a}$.`],
          ['**yalnız bir** dil bilen', a + b + c, [[T.A + T.B + T.C - pairs, 'İki dil bilenler iki listede de var; iki kez çıkmalı.'], [a + b + c + ab + ac + bc + abc, 'Bu, en az bir dil bilenler.'], [a + b + c + abc, null]], `$${a} + ${b} + ${c} = ${a + b + c}$.`],
        ]);
        return quiz(rng, {
          stem: 'Bir kursta dil bilenlerin sayıları şöyledir:', lines: [`${LANG[0]} ${T.A}, ${LANG[1]} ${T.B}, ${LANG[2]} ${T.C}`, `${LANG[0]} ve ${LANG[1]} ${T.AB}, ${LANG[0]} ve ${LANG[2]} ${T.AC}, ${LANG[1]} ve ${LANG[2]} ${T.BC}`, `Üç dil: ${abc}`], ask: `Buna göre ${ask} kaç kişi vardır?`, right, wrong: [...wrong, [right + 1, null], [right + 2, null]], valid: (v) => v >= 0,
          first: 'Üç dil bilenleri ortaya yaz.', solution: [`Orta ${abc}; yalnız ikili bölgeler $${T.AB} - ${abc} = ${ab}$, $${T.AC} - ${abc} = ${ac}$, $${T.BC} - ${abc} = ${bc}$.`, `Yalnız bir dil: ${a}, ${b}, ${c}.`, how], data: { T, ask },
        });
      },
    },
    {
      id: 'kartezyen', short: 'A × B', title: 'Kartezyen çarpım bir ızgaradır',
      scene: 'izgara', setup: { m: 3, n: 2, x: 1, y: 1, yon: 'AB' },
      wonder: {
        say: '3 gömleğin ve 2 pantolonun var. Her gün bir gömlek, bir pantolon giyiyorsun.',
        ask: 'Kaç farklı kıyafet çıkar?',
        options: ['5', '6', '9'], answer: 1,
        why: 'Her gömlek 2 pantolonla eşleşir: $3 \\cdot 2 = 6$. (gömlek, pantolon) ikilileri $A \\times B$’nin elemanlarıdır.',
      },
      mission: {
        say: 'Noktaya dokun, ikiliyi oku. Birinci bileşen yatayda, ikinci bileşen dikeyde.',
        goals: [{ text: '$A \\times B$’de $(3, 2)$ ikilisini seç.', done: (s) => s.yon === 'AB' && s.x === 3 && s.y === 2 }, { text: 'Tam **12** ikili olsun.', done: (s) => s.m * s.n === 12 }],
        hints: ['3 sağa, 2 yukarı.', 'Sütun sayısı ile satır sayısının çarpımı 12.'],
        sample: { m: 4, n: 3 },
      },
      story: [
        { say: '$A = \\{1, 2, 3\\}$, $B = \\{1, 2\\}$. Her nokta bir sıralı ikili.', set: { m: 3, n: 2, x: 1, y: 1, yon: 'AB' } },
        { say: '$(3, 2)$: birinci bileşen $A$’dan, ikinci bileşen $B$’den.', set: { x: 3, y: 2 } },
        { say: '$B \\times A$’da yerler değişir: burada $(2, 3)$ var, $(3, 2)$ yok. Sıra önemli.', set: { yon: 'BA', x: 2, y: 3 } },
        { say: 'Sayıları aynı: 3 sütun, 2 satır ya da 2 sütun, 3 satır. $s(A \\times B) = s(A) \\cdot s(B)$.', set: { yon: 'AB', x: 3, y: 2 } },
        { say: 'İki ikili ancak sırasıyla eşitse eşittir: $(a, b) = (c, d)$ ise $a = c$ ve $b = d$.', set: {} },
      ],
      rule: '- $A \\times B$: birinci bileşeni $A$’dan, ikincisi $B$’den olan bütün ikililer.\n- $s(A \\times B) = s(A) \\cdot s(B)$\n- $(a, b) = (c, d)$ ise $a = c$ ve $b = d$.\n- $A \\neq B$ ve ikisi de boş değilse $A \\times B \\neq B \\times A$.',
      hook: { icon: '👕', cue: '$A \\times B$’nin kaç elemanı var?', line: 'Her gömlek her pantolonla bir kez.', means: '$A$’nın her elemanı $B$’nin bütün elemanlarıyla eşleşir: sütun sayısı çarpı satır sayısı.' },
      check: (rng) => {
        const kind = pick(rng, ['esit', 'esit', 'alt', 'kosul']);
        if (kind === 'esit') {
          const [x, y, a, p, c, k] = until(rng, () => [int(rng, 1, 8), int(rng, 1, 9), int(rng, 2, 4), int(rng, -6, 6), int(rng, 1, 3), int(rng, -5, 6)], ([x0, y0, a0, p0, c0, k0]) => p0 && a0 * x0 + p0 > 0 && c0 * x0 + k0 > 0 && c0 * x0 + k0 !== y0); const r = a * x + p; const z = c * x + k; const q = z - y; const tail = (m) => (m ? ` ${m < 0 ? '-' : '+'} ${Math.abs(m)}` : ''); const lin = (coef, l, m) => `${coef === 1 ? '' : coef}${l}${tail(m)}`; const sum = rng() < 0.6; const right = sum ? x + y : x * y;
          return quiz(rng, {
            stem: `$(${lin(a, 'x', p)},\\; ${lin(1, 'y', q)}) = (${r},\\; ${lin(c, 'x', k)})$ olduğuna göre $${sum ? 'x + y' : 'x \\cdot y'}$ kaçtır?`, right,
            wrong: [[sum ? x + z : x * z, `${say(z)}, $${lin(1, 'y', q)}$ ifadesinin değeri; $y$ değil.`], [sum ? x : y, null], [right + 1, null], [right + x, null], [right + 2, null]],
            first: 'Birinci bileşenler eşit; $x$ oradan çıkar.', solution: [`$${lin(a, 'x', p)} = ${r}$, $x = ${x}$.`, `$${lin(1, 'y', q)} = ${c === 1 ? x : `${c} \\cdot ${x}`}${tail(k)}$${c === 1 && !k ? '' : ` $= ${z}$`}, $y = ${y}$.`, `$${sum ? `${x} + ${y} = ${right}` : `${x} \\cdot ${y} = ${right}`}$.`], data: { kind, L: [lin(a, 'x', p), lin(1, 'y', q)], R: [String(r), lin(c, 'x', k)], sum },
          });
        }
        if (kind === 'alt') {
          const [a, b] = pick(rng, [[2, 2], [2, 3], [3, 2], [1, 4], [1, 5], [4, 2], [1, 3]]); const t = a * b;
          return quiz(rng, {
            stem: `$s(A) = ${a}$ ve $s(B) = ${b}$ olduğuna göre $A \\times B$ kümesinin kaç alt kümesi vardır?`, right: 2 ** t,
            wrong: [[t, 'Bu, ikililerin sayısı. Her ikili alt kümeye girer ya da girmez.'], [2 ** (a + b) === 2 ** t ? null : 2 ** (a + b), 'İkililerin sayısı toplam değil çarpım.'], [2 ** t - 1, 'Bu, öz alt küme sayısı.'], [2 ** (t + 1), null], [2 * t, null]],
            first: 'Önce kaç ikili olduğunu bul.', solution: [`$${a} \\cdot ${b} = ${t}$ ikili.`, `$2^{${t}} = ${2 ** t}$ alt küme.`], data: { kind, a, b },
          });
        }
        const A = shuffle(rng, range(1, 7)).slice(0, int(rng, 3, 4)).sort((u, v) => u - v); const B = shuffle(rng, range(1, 7)).slice(0, int(rng, 2, 3)).sort((u, v) => u - v); const [text, ok, note] = pick(rng, [['birinci bileşeni ikincisinden **büyük**', (u, v) => u > v, 'küçük'], ['bileşenleri toplamı **çift**', (u, v) => (u + v) % 2 === 0, 'tek'], ['birinci bileşeni ikincisinden **küçük**', (u, v) => u < v, 'büyük']]); const list = A.flatMap((u) => B.filter((v) => ok(u, v)).map((v) => `(${u}, ${v})`)); const all = A.length * B.length;
        return quiz(rng, {
          stem: `$A = \\{${A.join(', ')}\\}$ ve $B = \\{${B.join(', ')}\\}$ için $A \\times B$’nin ${text} olan kaç elemanı vardır?`, right: list.length, valid: (v) => v >= 0,
          wrong: [[all, 'Bu, bütün ikililerin sayısı.'], [all - list.length, `Bu, ${note} olanlar ya da eşitler.`], [list.length + 1, null], [list.length - 1, null], [list.length + 2, null]],
          first: 'Her $A$ elemanı için $B$’yi tara.', solution: [list.length ? `İkililer: ${list.join('; ')}.` : 'Uyan ikili yok.', `${list.length} tane.`], data: { kind, A, B, text },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'tablo', title: 'İki ayrı özellik: tablo çiz', exam: 'TYT',
      see: '“Sınıfta kız–erkek, gözlüklü–gözlüksüz…”',
      move: '2’ye 2 tablo çiz: satırlar kız–erkek, sütunlar gözlüklü–gözlüksüz. Bildiğin toplamları kenara yaz.',
      trap: 'Bu bir ortak bölge sorusu değil: herkes tam bir kutuda.',
      make: (rng) => {
        const [kg, kz, eg, ez] = [int(rng, 2, 12), int(rng, 3, 14), int(rng, 2, 12), int(rng, 3, 14)]; const N = kg + kz + eg + ez; const [girls, glass] = [kg + kz, kg + eg];
        return quiz(rng, {
          stem: `${N} kişilik bir sınıfta ${girls} kız, ${glass} gözlüklü öğrenci vardır. Gözlüksüz erkeklerin sayısı ${ez} olduğuna göre **gözlüklü kız** sayısı kaçtır?`, right: kg, valid: (v) => v >= 0,
          wrong: [[eg, 'Bu, gözlüklü erkeklerin sayısı.'], [kz, 'Bu, gözlüksüz kızların sayısı.'], [glass - ez, 'Gözlüksüz erkek, gözlüklülerden çıkarılmaz.'], [kg + 1, null], [kg + 2, null]],
          solution: [`Erkek: $${N} - ${girls} = ${eg + ez}$; gözlüklü erkek: $${eg + ez} - ${ez} = ${eg}$.`, `Gözlüklü kız: $${glass} - ${eg} = ${kg}$.`], data: { N, girls, glass, ez },
        });
      },
    },
    {
      id: 'oran', title: 'Bölgelere harf ver', exam: 'TYT',
      see: '“$s(A \\setminus B) = 2 \\cdot s(B \\setminus A)$, $s(A \\cap B) = 4$, $s(A \\cup B) = 19$…”',
      move: 'Küçük bölgeye $x$ de; üç bölgenin toplamı birleşimdir.',
      trap: 'Sorulan $s(A)$ ise ortakları da ekle.',
      make: (rng) => {
        const k = int(rng, 2, 4); const x = int(rng, 2, 8); const o = int(rng, 1, 9); const u = k * x + o + x; const whole = rng() < 0.6;
        return quiz(rng, {
          stem: `$s(A \\setminus B) = ${k} \\cdot s(B \\setminus A)$, $s(A \\cap B) = ${o}$ ve $s(A \\cup B) = ${u}$ olduğuna göre $${whole ? 's(A)' : 's(B)'}$ kaçtır?`, right: whole ? k * x + o : x + o,
          wrong: [[whole ? k * x : x, 'Ortakları eklemeyi unuttun.'], [whole ? x + o : k * x + o, `Bu, $${whole ? 's(B)' : 's(A)'}$.`], [u - o, 'Ortak dışındakilerin toplamı.'], [(whole ? k * x + o : x + o) + 1, null], [(whole ? k * x + o : x + o) + 2, null]],
          solution: [`$s(B \\setminus A) = x$, $s(A \\setminus B) = ${k}x$: $${k + 1}x + ${o} = ${u}$.`, `$x = ${x}$.`, `$${whole ? `s(A) = ${k * x} + ${o} = ${k * x + o}` : `s(B) = ${x} + ${o} = ${x + o}`}$.`], data: { k, o, u, whole },
        });
      },
    },
    {
      id: 'en-az-en-cok', title: 'Ortak en az, en çok kaç?', exam: 'TYT',
      see: '“30 kişiden 20’si çay, 17’si kahve seviyor. İkisini de seven **en az** kaç kişi?”',
      move: 'En az: listelerin toplamı kişi sayısını ne kadar aşıyor? En çok: küçük liste büyük listenin içinde.',
      trap: 'En az 0 deme; toplam kişi sayısını aşıyorsa ortak olmak zorunda.',
      make: (rng) => {
        const [N, a, b] = until(rng, () => [int(rng, 20, 45), int(rng, 11, 34), int(rng, 11, 34)], ([t, p, q]) => p < t && q < t && p + q > t + 1 && p !== q); const least = rng() < 0.6; const right = least ? a + b - N : Math.min(a, b); const [w1, w2] = pick(rng, [['çay', 'kahve'], ['futbol', 'voleybol'], ['elma', 'armut']]);
        return quiz(rng, {
          stem: `${N} kişilik bir grupta ${a} kişi ${w1}, ${b} kişi ${w2} seviyor. **İkisini de** seven kişi sayısı **en ${least ? 'az' : 'çok'}** kaçtır?`, right, valid: (v) => v >= 0,
          wrong: [[0, `$${a} + ${b} = ${a + b}$, kişi sayısından fazla; ortak olmak zorunda.`], [least ? Math.min(a, b) : a + b - N, `Bu, en ${least ? 'çok' : 'az'} olabilecek değer.`], [Math.abs(a - b), null], [N - Math.max(a, b), null], [right + 1, null]],
          solution: least ? [`Toplam $${a} + ${b} = ${a + b}$ seçim, ${N} kişi.`, `En az $${a + b} - ${N} = ${right}$ kişi iki kez seçmiş olmalı.`] : [`Ortaklar küçük listeden fazla olamaz.`, `En çok ${right}: ${Math.min(a, b)} kişinin hepsi ikisini de sever.`], data: { N, a, b, least },
        });
      },
    },
    {
      id: 'hicbiri', title: 'Hiçbiri, yalnız biri, en çok biri', exam: 'TYT',
      see: '“… en çok birini yapan kaç kişi vardır?”',
      move: 'Dört bölgeyi yaz: yalnız $A$, ortak, yalnız $B$, hiçbiri. Sorulan sözü bölgelere çevir.',
      trap: '“En çok biri” hiçbirini de içerir; dışarıda kalan yalnız ortaklardır.',
      make: (rng) => {
        const [x, o, y, z] = [int(rng, 3, 14), int(rng, 2, 9), int(rng, 3, 14), int(rng, 2, 9)]; const N = x + o + y + z; const [ask, right, how] = pick(rng, [['**hiçbirini** yapmayan', z, `$${N} - (${x} + ${o} + ${y}) = ${z}$.`], ['**yalnız birini** yapan', x + y, `$${x} + ${y} = ${x + y}$.`], ['**en çok birini** yapan', x + y + z, `Ortaklar dışında herkes: $${N} - ${o} = ${x + y + z}$.`]]);
        return quiz(rng, {
          stem: `${N} kişilik bir grupta ${x + o} kişi yüzüyor, ${y + o} kişi koşuyor, ${o} kişi ikisini de yapıyor. Bu iki sporun ${ask} kaç kişi vardır?`, right, valid: (v) => v >= 0,
          wrong: [[z, 'Bu, hiçbirini yapmayanlar.'], [x + y, 'Bu, yalnız birini yapanlar.'], [x + y + z, 'Bu, en çok birini yapanlar.'], [x + o + y, 'Bu, en az birini yapanlar.'], [N - x - y - 2 * o < 0 ? null : N - x - y - 2 * o, 'Ortakları iki kez çıkardın.']].filter(([v]) => v !== right),
          solution: [`Yalnız yüzen $${x + o} - ${o} = ${x}$, yalnız koşan $${y + o} - ${o} = ${y}$, hiçbiri ${z}.`, how], data: { N, a: x + o, b: y + o, o, ask },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0761', stop: 'bolge', first: 'Her bilgi için yaz: bu sayı $B$’de var mı, yok mu, belli değil mi?' },
    { code: 'TYT-0757', stop: 'birlesim', first: 'Kesişimdeki kelimelerin harfleri iki kümede de var; $A$’ya en çok kaç harf daha girebilir?' },
    { code: 'TYT-0760', stop: 'uclu', first: 'Bir sayı tek bölgeye yazılır. Çarpımı 8 olan çiftten başla; 1 kullanılmış.' },
  ],
};
