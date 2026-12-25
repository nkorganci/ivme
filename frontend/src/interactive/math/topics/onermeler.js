import { ek, int, pick, quiz, shuffle, until } from '../make.js';
import { envs, flip, form, not, same, truth } from '../logic.js';

const PQR = ['p', 'q', 'r'];
const ROWS = envs(PQR);
const triple = (e) => PQR.map((n) => +e[n]).join(', ');
const lit = (rng, x, share = 0.4) => (rng() < share ? not(x) : x);
const is = (v) => (v ? '1’dir' : '0’dır');
/** De Morgan sahnesindeki iki ifade. */
export const leftOf = (s) => not([s.sol, 'p', 'q']);
export const rightOf = (s) => [s.bag, s.np ? not('p') : 'p', s.nq ? not('q') : 'q'];
/** Ağaç sahnesinin iki ifadesi. */
export const TREES = { a: ['ve', not(['veya', 'p', not('q')]), 'r'], b: ['veya', ['ve', 'p', 'q'], not('r')] };

/** Beş ifadeden yalnız biri istenen değerdedir; şıkları ve gerekçeleri kurar. */
function oneOf(rng, env, want, make) {
  const right = until(rng, make, (x) => truth(x, env) === want);
  const wrong = [];
  while (wrong.length < 4) { const x = until(rng, make, (y) => truth(y, env) !== want && ![right, ...wrong].some((z) => form(z) === form(y))); wrong.push(x); }
  return { right: `$${form(right)}$`, wrong: wrong.map((x) => [`$${form(x)}$`, `$${form(x, env)} \\equiv ${+truth(x, env)}$.`]), work: `$${form(right)}$ için $${form(right, env)} \\equiv ${+want}$.` };
}

const PAIRS = [
  ['Kapı açık', 'Kapı açık değil', 'ışık yanıyor', 'ışık yanmıyor'],
  ['Hava sıcak', 'Hava sıcak değil', 'yağmur yağıyor', 'yağmur yağmıyor'],
  ['Sayı çift', 'Sayı çift değil', 'sayı 3’e bölünüyor', 'sayı 3’e bölünmüyor'],
  ['Ece geldi', 'Ece gelmedi', 'Can geldi', 'Can gelmedi'],
  ['Kitap ince', 'Kitap ince değil', 'kitap resimli', 'kitap resimli değil'],
  ['Su ılık', 'Su ılık değil', 'bardak dolu', 'bardak dolu değil'],
];
const WORD = { ve: 've', veya: 'veya' };
const COLORS = { Kırmızı: 'kırmızıdır', Mavi: 'mavidir', Yeşil: 'yeşildir' };
const SWAP = { ve: 'veya', veya: 've' };

export default {
  id: 'onermeler',
  scenes: {
    devre: { title: 'İki düğme, bir lamba', initial: { bag: 've', p: 1, q: 0, seen: [] } },
    merdiven: { title: 'Merdiven lambası', initial: { bag: 'yada', p: 0, q: 0, seen: [] } },
    harita: { title: 'Doğru olduğu kutular', initial: { sol: 've', np: 0, bag: 've', nq: 0 } },
    agac: { title: 'İçten dışa doğruluk', initial: { f: 'a', p: 1, q: 0, r: 0 } },
  },
  stops: [
    {
      id: 've-veya', short: 'Ve, veya', title: '“Ve” arka arkaya, “veya” yan yana düğmedir',
      scene: 'devre', setup: { bag: 've', p: 1, q: 0, seen: [] },
      wonder: {
        say: 'Bir devrede iki düğme **arka arkaya** bağlı. Akım lambaya ulaşmak için ikisinden de geçiyor.',
        ask: 'Lamba ne zaman yanar?',
        options: ['Birine basınca', 'İkisine de basınca'], answer: 1,
        why: 'Düğmelerden biri basılı değilse yol orada kesilir. Bu “ve” bağlacıdır: $p \\wedge q$ yalnız ikisi de 1 iken 1.',
      },
      mission: {
        say: 'Düğmelere dokun. Basılı düğme 1, basılı olmayan 0.',
        goals: [{ text: '**Ve** devresinde lambayı yak.', done: (s) => s.bag === 've' && s.p && s.q }, { text: '**Veya** devresinde lambayı **tek düğmeyle** yak.', done: (s) => s.bag === 'veya' && s.p + s.q === 1 }],
        hints: ['Yol iki düğmeden de geçiyor.', 'Veya devresine geç; bir düğmeyi bırak.'],
        sample: { bag: 'veya', p: 1, q: 0 },
      },
      story: [
        { say: 'Ve: düğmeler arka arkaya. $p$ basılı ama yol $q$’da kesik.', set: { bag: 've', p: 1, q: 0, seen: [] } },
        { say: 'İkisi de basılı: akım geçti. $1 \\wedge 1 \\equiv 1$, diğer üç durum 0.', set: { q: 1, seen: ['ve10', 've01', 've00'] } },
        { say: 'Veya: düğmeler yan yana. Akıma tek yol yeter: $1 \\vee 0 \\equiv 1$.', set: { bag: 'veya', p: 1, q: 0, seen: [] } },
        { say: 'Veya yalnız iki yol da kesikken 0.', set: { p: 0, seen: ['veya11', 'veya10', 'veya01'] } },
        { say: 'Kısa yol: ve’de tek bir 0 sonucu 0 yapar, veya’da tek bir 1 sonucu 1 yapar.', set: { q: 1 } },
      ],
      rule: "- $p \\wedge q$ (ve): ikisi de 1 ise 1, yoksa 0.\n- $p \\vee q$ (veya): en az biri 1 ise 1.\n- $p'$ (değil): 1’i 0, 0’ı 1 yapar.\n\nÖnce değilleri yaz, sonra parantezin içinden dışına ilerle.",
      hook: { icon: '💡', cue: 'Ve ile veya hangi kapılara benzer?', line: 'Ve: art arda iki kapı. Veya: yan yana iki kapı.', means: 'Art arda iki kapıdan geçmek için ikisi de açık olmalı. Yan yana iki kapıdan birinin açık olması yeter.' },
      check: (rng) => {
        const env = until(rng, () => ({ p: rng() < 0.5, q: rng() < 0.5, r: rng() < 0.5 }), (e) => e.p !== e.q || e.q !== e.r); const want = rng() < 0.65;
        const make = () => { const [a, b, c] = shuffle(rng, PQR).map((x) => lit(rng, x)); return [pick(rng, ['ve', 'veya']), [pick(rng, ['ve', 'veya']), a, b], c]; }; const set = oneOf(rng, env, want, make);
        return quiz(rng, {
          stem: `$p \\equiv ${+env.p}$, $q \\equiv ${+env.q}$ ve $r \\equiv ${+env.r}$ olduğuna göre hangisinin doğruluk değeri ${is(want)}?`, right: set.right, wrong: set.wrong,
          first: 'Harflerin yerine 0 ve 1 yaz; önce değiller.', solution: [set.work, 'Diğerlerinde aynı yolla öbür değer çıkar.'], data: { env, want: +want },
        });
      },
    },
    {
      id: 'ya-da', short: 'Ya da', title: '“Ya da” yalnız biri doğruyken 1',
      scene: 'merdiven', setup: { p: 0, q: 0, seen: [] },
      wonder: {
        say: 'Merdivenin altında ve üstünde birer düğme var. Alttakine bastın, lamba yandı. Yukarı çıkınca üsttekine de basıyorsun.',
        ask: 'Lamba ne olur?',
        options: ['Yanık kalır', 'Söner'], answer: 1,
        why: 'Merdiven lambası “ya da” devresidir: düğmelerden **yalnız biri** basılıyken yanar. $1 \\veebar 1 \\equiv 0$.',
      },
      mission: {
        say: 'İki düğmeyi dene. Akım hangi telden gidiyor?',
        goals: [{ text: 'Lambayı **yak**.', done: (s) => s.p !== s.q }, { text: 'İki düğme de basılıyken lambaya bak.', done: (s) => s.p && s.q }],
        hints: ['Düğmelerden birine bas.', 'Öbürüne de bas.'],
        sample: { p: 1, q: 1 },
      },
      story: [
        { say: 'İkisi de basılı değil: iki kol farklı tellerde, yol yok.', set: { p: 0, q: 0, seen: [] } },
        { say: 'Alttaki basıldı: iki kol aynı telde buluştu, lamba yandı.', set: { p: 1 } },
        { say: 'Üstteki de basıldı: kollar yine ayrıldı, lamba söndü.', set: { q: 1 } },
        { say: 'Değerler farklıysa 1, aynıysa 0. Her basış sonucu tersine çevirir.', set: { p: 0, q: 1, seen: ['yada11', 'yada10', 'yada00'] } },
        { say: "Harfle: $p \\veebar q \\equiv (p \\wedge q') \\vee (p' \\wedge q)$. Yani biri doğru, öbürü yanlış.", set: {} },
      ],
      rule: "- $p \\veebar q$ (ya da): değerler **farklıysa** 1, aynıysa 0.\n- $p \\veebar q \\equiv (p \\wedge q') \\vee (p' \\wedge q)$\n\n“Veya” ikisi birden doğruyken 1, “ya da” 0’dır. Tek fark bu satır.",
      hook: { icon: '🪜', cue: 'Veya ile ya da nerede ayrılır?', line: 'Ya da ikisini birden kabul etmez.', means: '“Ya çay ya kahve” yalnız birini seçmektir. İkisi birden doğruysa “veya” 1, “ya da” 0 olur.' },
      check: (rng) => {
        const [f, g, v, w, e] = until(rng, () => {
          const [a, b, c] = shuffle(rng, PQR); const x = ['yada', lit(rng, a), lit(rng, b)]; const [y, t] = pick(rng, [[['ve', lit(rng, b), lit(rng, c)], true], [['veya', lit(rng, b), lit(rng, c)], false]]); const u = rng() < 0.65; const hit = ROWS.filter((row) => truth(x, row) === u && truth(y, row) === t);
          return [x, y, u, t, hit.length === 1 ? hit[0] : null];
        }, (x) => x[4]);
        const others = shuffle(rng, ROWS.filter((row) => row !== e)).slice(0, 4); const why = (row) => (truth(g, row) !== w ? `$${form(g, row)}$ ifadesi ${+w} değil.` : `$${form(f, row)}$ ifadesi ${+v} değil.`);
        return quiz(rng, {
          stem: `$${form(f)} \\equiv ${+v}$ ve $${form(g)} \\equiv ${+w}$ olduğuna göre $p$, $q$, $r$ önermelerinin doğruluk değerleri sırasıyla nedir?`, right: triple(e), wrong: others.map((row) => [triple(row), why(row)]),
          first: `İkinci ifade daha kesin: iki tarafı da ${+w}.`, solution: [`$${form(g)} \\equiv ${+w}$ ise iki tarafı da ${+w}.`, `$${form(f)} \\equiv ${+v}$ ise iki taraf ${v ? 'farklı' : 'aynı'}.`, `$p, q, r$: ${triple(e)}.`], data: { list: [[form(f), +v], [form(g), +w]] },
        });
      },
    },
    {
      id: 'de-morgan', short: 'De Morgan', title: 'Değil içeri girince ve ile veya yer değiştirir',
      scene: 'harita', setup: { sol: 've', np: 0, bag: 've', nq: 0 },
      wonder: {
        say: '“Hem süt hem ekmek aldım.” Bu sözün **yanlış** olduğunu öğrendin.',
        ask: 'Kesin olan hangisi?',
        options: ['İkisini de almadı', 'En az birini almadı'], answer: 1,
        why: "“İkisini de” sözünü bozmak için birinin eksik olması yeter: $(p \\wedge q)' \\equiv p' \\vee q'$.",
      },
      mission: {
        say: 'Boyalı kutular ifadenin 1 olduğu durumlar. Sağdaki ifadeyi soldakiyle aynı boyat.',
        goals: [{ text: "$(p \\wedge q)'$ ile aynı kutuları boyayan ifadeyi kur.", done: (s) => s.sol === 've' && same(leftOf(s), rightOf(s), ['p', 'q']) }, { text: "$(p \\vee q)'$ için aynısını yap.", done: (s) => s.sol === 'veya' && same(leftOf(s), rightOf(s), ['p', 'q']) }],
        hints: ['Üç kutu boyanmalı. Tek kutu boyayan bağlaç “ve”, üç kutu boyayan “veya”.', 'Tek kutu boyanmalı: ikisi de 0.'],
        sample: { sol: 'veya', np: 1, bag: 've', nq: 1 },
      },
      story: [
        { say: '$p \\wedge q$ bir kutudur. Değili geri kalan **üç** kutu.', set: { sol: 've', np: 0, bag: 've', nq: 0 } },
        { say: "$p' \\wedge q'$ tek kutu boyar: “ikisi de değil”. Aynı değil.", set: { np: 1, nq: 1, bag: 've' } },
        { say: "$p' \\vee q'$ üç kutu boyar: “en az biri değil”. Aynı.", set: { bag: 'veya' } },
        { say: "$(p \\vee q)'$ tek kutudur: “hiçbiri”. Karşılığı $p' \\wedge q'$.", set: { sol: 'veya', bag: 've' } },
        { say: 'Değil parantezin içine girerken üç şey değişir: iki harf ve bağlaç.', set: {} },
      ],
      rule: "- $(p \\wedge q)' \\equiv p' \\vee q'$\n- $(p \\vee q)' \\equiv p' \\wedge q'$\n\nSadeleştirirken:\n\n- $p \\wedge p' \\equiv 0$, $p \\vee p' \\equiv 1$\n- $p \\wedge 1 \\equiv p$, $p \\vee 0 \\equiv p$\n- $p \\vee (p \\wedge q) \\equiv p$",
      hook: { icon: '🔄', cue: '“Hem o hem bu” sözünün tersi ne?', line: 'Değil içeri girer, bağlacı ters çevirir.', means: '“İkisi de” bozulsun diye biri yeter: “en az biri değil”. “En az biri” bozulsun diye ikisi de düşmeli: “hiçbiri”.' },
      check: (rng) => {
        if (rng() < 0.45) {
          const [a, na, b, nb] = pick(rng, PAIRS); const bag = pick(rng, ['ve', 'veya']); const [x, y] = [rng() < 0.75, rng() < 0.75]; const [A, B] = [x ? a : na, y ? b : nb]; const [NA, NB] = [x ? na : a, y ? nb : b]; const say = (m, k, n) => `${m} ${WORD[k]} ${n}.`;
          return quiz(rng, {
            stem: `“${say(A, bag, B)}” önermesinin değili hangisidir?`, right: say(NA, SWAP[bag], NB),
            wrong: [[say(NA, bag, NB), 'Bağlaç da değişmeli.'], [say(NA, SWAP[bag], B), 'İkinci cümlenin de değilini al.'], [say(A, SWAP[bag], NB), 'İlk cümlenin de değilini al.'], [say(A, SWAP[bag], B), 'Yalnız bağlacı değiştirdin.']],
            first: 'İki cümle ve bağlaç: üçü de değişir.', solution: [`$(p ${bag === 've' ? '\\wedge' : '\\vee'} q)' \\equiv p' ${bag === 've' ? '\\vee' : '\\wedge'} q'$.`, `${say(NA, SWAP[bag], NB)}`], data: { kind: 'cumle', pairs: [a, na, b, nb], stem: [A, WORD[bag], B] },
          });
        }
        const [a, b] = shuffle(rng, pick(rng, [['p', 'q'], ['q', 'r'], ['p', 'r']])); const bag = pick(rng, ['ve', 'veya']); const [x, y] = [lit(rng, a), lit(rng, b)]; const inner = [bag, x, y]; const right = [SWAP[bag], flip(x), flip(y)];
        return quiz(rng, {
          stem: `$${form(not(inner))}$ önermesi hangisine denktir?`, right: `$${form(right)}$`,
          wrong: [[`$${form([bag, flip(x), flip(y)])}$`, 'Bağlaç da değişmeli.'], [`$${form([SWAP[bag], x, y])}$`, 'Harflerin değilini almadın.'], [`$${form([SWAP[bag], flip(x), y])}$`, 'İkinci harfin de değilini al.'], [`$${form([SWAP[bag], x, flip(y)])}$`, 'İlk harfin de değilini al.']],
          first: 'İki harf ve bağlaç: üçü de değişir.', solution: [`$${form(not(inner))} \\equiv ${form(not(x))} ${bag === 've' ? '\\vee' : '\\wedge'} ${form(not(y))}$.`, `Sonuç $${form(right)}$.`], data: { kind: 'denk', f: form(not(inner)), names: [a, b] },
        });
      },
    },
    {
      id: 'cikarim', short: 'Sonuçtan geri', title: 'Kesin konuşan bağlaçtan başla',
      scene: 'agac', setup: { f: 'a', p: 1, q: 0, r: 0 },
      wonder: {
        say: 'İki bilgiden biri: “$p \\wedge q \\equiv 1$” ya da “$p \\vee q \\equiv 1$”.',
        ask: 'Hangisi $p$ ve $q$’yu **kesin** söyler?',
        options: ['$p \\wedge q \\equiv 1$', '$p \\vee q \\equiv 1$'], answer: 0,
        why: 'Ve’nin 1 olduğu tek satır var: ikisi de 1. Veya üç satırda 1’dir; hangisi olduğu belli olmaz.',
      },
      mission: {
        say: 'Yaprakları ($p$, $q$, $r$) değiştir; değerler içten dışa akar.',
        goals: [{ text: "$(p \\vee q')' \\wedge r$ ifadesini **1** yap.", done: (s) => s.f === 'a' && truth(TREES.a, s) }, { text: "$(p \\wedge q) \\vee r'$ ifadesini **0** yap.", done: (s) => s.f === 'b' && !truth(TREES.b, s) }],
        hints: ['Son bağlaç “ve”: iki kolu da 1 olmalı.', 'Son bağlaç “veya”: iki kolu da 0 olmalı.'],
        sample: { f: 'b', p: 1, q: 0, r: 1 },
      },
      story: [
        { say: 'Sonucun 1 olmasını istiyoruz. Son bağlaç “ve”: iki kol da 1 olmalı. Alt kol için $r \\equiv 1$.', set: { f: 'a', p: 1, q: 1, r: 1 } },
        { say: "Üst kol da 1 olmalı: $(p \\vee q')' \\equiv 1$. Değili kaldır: $p \\vee q' \\equiv 0$.", set: {} },
        { say: "Veya yalnız iki kolu da 0 iken 0: $p \\equiv 0$, $q' \\equiv 0$, yani $q \\equiv 1$. Sonuç 1 oldu.", set: { p: 0 } },
        { say: "Öbür ifade: $(p \\wedge q) \\vee r' \\equiv 0$. İki kol da 0: $r \\equiv 1$ kesin.", set: { f: 'b', p: 1, q: 0, r: 1 } },
        { say: '$p \\wedge q \\equiv 0$ ise üç ihtimal var; $p$ ve $q$ için kesin söz yok.', set: { p: 0, q: 1 } },
      ],
      rule: 'Kesin bilgi verenler:\n\n- $\\wedge \\equiv 1$: iki taraf da 1\n- $\\vee \\equiv 0$: iki taraf da 0\n- $\\veebar \\equiv 1$: taraflar farklı; $\\veebar \\equiv 0$: taraflar aynı\n\n$\\wedge \\equiv 0$ ve $\\vee \\equiv 1$ tek başına kesin bilgi vermez.',
      hook: { icon: '🔎', cue: 'Uzun önermede hangi parçadan başlanır?', line: 'Ve 1 derse, veya 0 derse: herkes konuşur.', means: 'Ve’nin 1, veya’nın 0 olduğu tek satır vardır. Bu yüzden iki tarafın değerini birden verirler.' },
      check: (rng) => {
        const [a, b, c] = shuffle(rng, PQR).map((x) => lit(rng, x));
        if (rng() < 0.5) {
          const [f, v] = pick(rng, [[['ve', not(['veya', a, b]), c], 1], [['ve', ['ve', a, b], c], 1], [['veya', ['veya', a, b], c], 0], [['veya', not(['ve', a, b]), c], 0], [['ve', c, not(['veya', a, b])], 1], [['veya', c, not(['ve', a, b])], 0]]); const e = ROWS.find((row) => +truth(f, row) === v); const others = shuffle(rng, ROWS.filter((row) => row !== e)).slice(0, 4);
          return quiz(rng, {
            stem: `$${form(f)} \\equiv ${v}$ olduğuna göre $p$, $q$, $r$ önermelerinin doğruluk değerleri sırasıyla nedir?`, right: triple(e), wrong: others.map((row) => [triple(row), `Yerine yaz: $${form(f, row)} \\equiv ${+truth(f, row)}$.`]),
            first: 'En dıştaki bağlaç hangisi?', solution: [`En dıştaki bağlaç ${v ? '“ve”, sonuç 1: iki kol da 1' : '“veya”, sonuç 0: iki kol da 0'}.`, 'Parantezin içinde aynı soruyu tekrar sor.', `$p, q, r$: ${triple(e)}.`], data: { kind: 'uclu', f: form(f), v },
          });
        }
        const [f, v, sure] = pick(rng, [[['veya', ['ve', a, b], c], 0, flip(c)], [['ve', ['veya', a, b], c], 1, c], [['ve', not(['ve', a, b]), c], 1, c], [['veya', not(['veya', a, b]), c], 0, flip(c)], [['ve', c, ['yada', a, b]], 1, c]]);
        return quiz(rng, {
          stem: `$${form(f)} \\equiv ${v}$ olduğuna göre hangisi **kesinlikle** doğrudur (değeri 1’dir)?`, right: `$${form(sure)}$`, wrong: [a, flip(a), b, flip(b)].map((x) => [`$${form(x)}$`, 'Bu harf iki değeri de alabiliyor.']),
          first: 'En dıştaki bağlaç kesin bilgi veriyor mu?', solution: [`En dıştaki bağlaçtan: $${form(c)} \\equiv ${v}$${v ? '' : `, yani $${form(flip(c))} \\equiv 1$`}.`, 'Parantezin içi için birden çok ihtimal kalır; oradaki harfler kesin değildir.'], data: { kind: 'kesin', f: form(f), v },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'kart', title: 'Önermeleri nesneye çevir', exam: 'TYT',
      see: '“$p$: kart kırmızıdır, $q$: sayı çifttir… ifade doğru olduğuna göre hangi kart?”',
      move: 'Önce $p$, $q$, $r$ değerlerini bul, sonra her değeri cümleye çevir.',
      trap: "$p'$ doğruysa kart başka bir renktir; hangi renk olduğu belli değildir.",
      make: (rng) => {
        const [a, b, c] = shuffle(rng, PQR).map((x) => lit(rng, x, 0.5)); const f = pick(rng, [['ve', ['ve', a, b], c], ['ve', not(['veya', a, b]), c], ['ve', a, ['veya', b, c]], ['ve', a, ['yada', b, c]]]); const cut = int(rng, 4, 6); const color = pick(rng, Object.keys(COLORS)); const cards = shuffle(rng, Object.keys(COLORS).flatMap((k) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ name: `${k} ${n}`, env: { p: k === color, q: n % 2 === 0, r: n > cut } })))); const good = cards.find((x) => truth(f, x.env)); const bad = cards.filter((x) => !truth(f, x.env)); const wrong = bad.filter((x, i) => bad.findIndex((y) => triple(y.env) === triple(x.env)) === i).concat(bad).slice(0, 4);
        return quiz(rng, {
          stem: `Bir kart için $p$: “Kart ${COLORS[color]}.”, $q$: “Üzerindeki sayı çifttir.”, $r$: “Üzerindeki sayı ${ek(cut, 'den')} büyüktür.” önermeleri veriliyor. $${form(f)} \\equiv 1$ olduğuna göre kart hangisi olabilir?`, right: good.name,
          wrong: wrong.map((x) => [x.name, `Bu kartta $${form(f, x.env)} \\equiv 0$.`]),
          solution: [`${good.name}: $p \\equiv ${+good.env.p}$, $q \\equiv ${+good.env.q}$, $r \\equiv ${+good.env.r}$.`, `$${form(f, good.env)} \\equiv 1$.`], data: { f: form(f), color, cut },
        });
      },
    },
    {
      id: 'sayisal', title: 'Önce cümlelerin değerini bul', exam: 'TYT',
      see: '“$p$: 51 asal sayıdır. $q$: $3^2 = 6$. … hangisi doğrudur?”',
      move: 'Her cümleyi hesapla, yanına 0 ya da 1 yaz; sonra bağlaçlara bak.',
      trap: 'Yanlış hüküm de önermedir; değeri 0’dır.',
      make: (rng) => {
        const facts = shuffle(rng, [
          () => { const n = pick(rng, [1, 2, 9, 11, 13, 21, 23, 27, 39, 51, 57, 61, 91]); return ['asal', n, `${n} asal sayıdır.`, n > 1 && ![2, 3, 5, 7].some((d) => n % d === 0 && n !== d)]; },
          () => { const [a, ok] = [int(rng, 3, 12), rng() < 0.5]; const b = ok ? a * a : 2 * a; return ['kare', a, b, `$${a}^2 = ${b}$`, ok]; },
          () => { const [a, b] = until(rng, () => [int(rng, 1, 9), int(rng, 1, 9)], ([x, y]) => x !== y); return ['kucuk', -a, -b, `$-${a} < -${b}$`, a > b]; },
          () => { const n = int(rng, 100, 999); return ['uce', n, `${n} sayısı 3 ile tam bölünür.`, n % 3 === 0]; },
          () => { const [a, b] = until(rng, () => [int(rng, 2, 9), int(rng, 2, 9)], ([x, y]) => x !== y); return ['kesir', a, b, `$\\dfrac{1}{${a}} > \\dfrac{1}{${b}}$`, a < b]; },
        ]).slice(0, 3).map((make) => make()); const env = { p: facts[0].at(-1), q: facts[1].at(-1), r: facts[2].at(-1) };
        const make = () => { const [a, b, c] = shuffle(rng, PQR).map((x) => lit(rng, x)); return rng() < 0.4 ? [pick(rng, ['ve', 'veya', 'yada']), a, b] : [pick(rng, ['ve', 'veya']), [pick(rng, ['ve', 'veya', 'yada']), a, b], c]; }; const set = oneOf(rng, env, true, make);
        return quiz(rng, {
          stem: 'Aşağıdaki önermelere göre hangisi doğrudur?', lines: PQR.map((n, i) => `$${n}$: ${facts[i].at(-2)}`), right: set.right, wrong: set.wrong,
          solution: [`$p \\equiv ${+env.p}$, $q \\equiv ${+env.q}$, $r \\equiv ${+env.r}$.`, set.work], data: { facts: facts.map((x) => x.slice(0, -2)) },
        });
      },
    },
    {
      id: 'sadelestir', title: 'En sade biçimi', exam: 'TYT',
      see: "“$(p \\vee q)' \\vee (p' \\wedge q)$ önermesinin en sade biçimi hangisidir?”",
      move: 'Değilleri içeri dağıt, ortak harfi parantez dışına al.',
      trap: 'Emin değilsen dört satırı dene: iki harfli ifadede yalnız 4 durum var.',
      make: (rng) => {
        const [x, y] = shuffle(rng, ['p', 'q']).map((n) => lit(rng, n, 0.35)); const [nx, ny] = [flip(x), flip(y)]; const t = (z) => form(z);
        const [f, right, ...steps] = pick(rng, [
          [['veya', ['ve', x, y], ['ve', x, ny]], x, `Ortak $${t(x)}$: $${t(x)} \\wedge (${t(y)} \\vee ${t(ny)}) \\equiv ${t(x)} \\wedge 1$.`],
          [['ve', ['veya', x, y], ['veya', x, ny]], x, `Ortak $${t(x)}$: $${t(x)} \\vee (${t(y)} \\wedge ${t(ny)}) \\equiv ${t(x)} \\vee 0$.`],
          [['veya', x, ['ve', x, y]], x, `$${t(x)} \\equiv 1$ ise sonuç 1; $${t(x)} \\equiv 0$ ise sonuç 0.`],
          [['ve', x, ['veya', x, y]], x, `$${t(x)} \\equiv 1$ ise sonuç 1; $${t(x)} \\equiv 0$ ise sonuç 0.`],
          [['veya', x, ['ve', nx, y]], ['veya', x, y], `Dağıt: $(${t(x)} \\vee ${t(nx)}) \\wedge (${t(x)} \\vee ${t(y)}) \\equiv 1 \\wedge (${t(x)} \\vee ${t(y)})$.`],
          [['ve', x, ['veya', nx, y]], ['ve', x, y], `Dağıt: $(${t(x)} \\wedge ${t(nx)}) \\vee (${t(x)} \\wedge ${t(y)}) \\equiv 0 \\vee (${t(x)} \\wedge ${t(y)})$.`],
          [['veya', not(['veya', x, y]), ['ve', nx, y]], nx, `De Morgan: $(${t(nx)} \\wedge ${t(ny)}) \\vee (${t(nx)} \\wedge ${t(y)})$.`, `Ortak $${t(nx)}$: $${t(nx)} \\wedge 1$.`],
          [['ve', not(['ve', x, y]), x], ['ve', x, ny], `De Morgan: $(${t(nx)} \\vee ${t(ny)}) \\wedge ${t(x)}$.`, `Dağıt: $0 \\vee (${t(ny)} \\wedge ${t(x)})$.`],
          [['ve', x, not(['veya', x, y])], 0, `De Morgan: $${t(x)} \\wedge (${t(nx)} \\wedge ${t(ny)})$; $${t(x)} \\wedge ${t(nx)} \\equiv 0$.`],
          [['veya', x, not(['ve', x, y])], 1, `De Morgan: $${t(x)} \\vee (${t(nx)} \\vee ${t(ny)})$; $${t(x)} \\vee ${t(nx)} \\equiv 1$.`],
        ]);
        const pool = shuffle(rng, [x, y, nx, ny, ['ve', x, y], ['veya', x, y], ['ve', x, ny], ['ve', nx, y], ['veya', nx, y], 0, 1]).filter((z) => !same(z, right, ['p', 'q'])).slice(0, 4); const bad = (z) => { const e = envs(['p', 'q']).find((row) => truth(z, row) !== truth(f, row)); return `$p \\equiv ${+e.p}$, $q \\equiv ${+e.q}$ iken ifade ${+truth(f, e)}, bu ${+truth(z, e)}.`; };
        return quiz(rng, {
          stem: `$${form(f)}$ önermesinin en sade biçimi hangisidir?`, right: `$${form(right)}$`, wrong: pool.map((z) => [`$${form(z)}$`, bad(z)]),
          solution: [...steps, `Sonuç $${form(right)}$.`], data: { f: form(f) },
        });
      },
    },
    {
      id: 'satir', title: 'Tabloda kaç satır?', exam: 'TYT',
      see: '“$n$ farklı önermenin doğruluk tablosu kaç satırdır?”',
      move: 'Her önerme 2 değer alır: $n$ önerme için $2^n$ satır.',
      trap: '$2n$ değil $2^n$: her yeni önerme satırları ikiye katlar.',
      make: (rng) => {
        if (rng() < 0.35) { const [n, back] = [int(rng, 3, 9), rng() < 0.4]; return quiz(rng, {
          stem: back ? `Birbirinden farklı $n$ önermenin doğruluk tablosu ${2 ** n} satırdan oluştuğuna göre $n$ kaçtır?` : `Birbirinden farklı ${n} önermenin birlikte alabileceği kaç farklı doğruluk durumu vardır?`, right: back ? n : 2 ** n, valid: (v) => v > 0,
          wrong: back ? [[2 ** n / 2, 'Satır sayısı $2^n$; ikiye bölmek yetmez.'], [n + 1, null], [n - 1, null], [n + 2, null]] : [[2 * n, 'Her önerme satırları ikiye **katlar**.'], [n * n, 'Taban 2, üs önerme sayısı.'], [2 ** (n - 1), null], [2 ** n - 1, null]],
          solution: [`Her önerme 1 ya da 0: ${n} kez 2 ile çarp.`, `$2^{${n}} = ${2 ** n}$.`], data: { kind: back ? 'geri' : 'sayi', n: back ? undefined : n, rows: back ? 2 ** n : undefined },
        }); }
        const [a, b, c] = shuffle(rng, PQR).map((x) => lit(rng, x)); const f = [pick(rng, ['ve', 'veya']), [pick(rng, ['ve', 'veya', 'yada']), a, b], c]; const n = ROWS.filter((e) => truth(f, e)).length;
        return quiz(rng, {
          stem: `$p$, $q$ ve $r$ önermelerinin doğruluk tablosunda $${form(f)}$ ifadesi kaç satırda 1 olur?`, right: n, valid: (v) => v >= 0 && v <= 8,
          wrong: [[8 - n, 'Bu, 0 olduğu satırların sayısı.'], [n + 1, null], [n - 1, null], [n + 2, null]],
          solution: [`Parantez ${f[1][0] === 've' ? '4 satırın 1’inde' : f[1][0] === 'veya' ? '4 satırın 3’ünde' : '4 satırın 2’sinde'} 1; her biri için $${form(c)}$ iki değer alır.`, f[0] === 've' ? `İkisi de 1 olan ${n} satır var.` : `İkisi de 0 olan ${8 - n} satır var; $8 - ${8 - n} = ${n}$.`], data: { kind: 'dogru', f: form(f) },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0748', stop: 'de-morgan', first: "$(p \\vee q)'$ parçasını De Morgan ile aç; sonra “her” sözünün değilini yaz." },
    { code: 'TYT-0751', stop: 'cikarim', first: 'Sonuç 1 ve bağlaç “ve”: her parça 1. Önce tek harfli parçaları bul.' },
    { code: 'TYT-0749', stop: 'cikarim', first: 'Üç önermenin değerini bul, sonra yol ayrımlarında sırayla uygula.' },
  ],
};
