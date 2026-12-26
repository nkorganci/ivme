import { ek, int, pick, quiz, range, shuffle, until } from '../make.js';
import { PQR, ROWS, cardQuiz, envs, flip, form, lit, not, oneOf, same, triple, truth } from '../logic.js';

/** Sayı tablosu sahnesindeki özellikler. */
export const KATLAR = { 4: ['4’ün katı', (x) => x % 4 === 0], 6: ['6’nın katı', (x) => x % 6 === 0], 3: ['3’ün katı', (x) => x % 3 === 0], 2: ['çift', (x) => x % 2 === 0], 23: ['hem 2’nin hem 3’ün katı', (x) => x % 2 === 0 && x % 3 === 0], 12: ['12’nin katı', (x) => x % 12 === 0] };
const NUMBERS = Array.from({ length: 24 }, (_, i) => i + 1);
export const holds = (a, b) => NUMBERS.every((x) => !KATLAR[a][1](x) || KATLAR[b][1](x));
/** Niceleyici sahnesinin kümesi (out: çıkarılan sayıların sırası) ve iddiaları. */
export const SET = [-2, -1, 0, 0.5, 1, 2];
export const kept = (s) => SET.filter((_, i) => !s.out.includes(i));
export const CLAIMS = { a: ['x^2 \\ge 0', (x) => x * x >= 0], b: ['x^2 \\ge x', (x) => x * x >= x], c: ['x^2 = x', (x) => x * x === x], d: ['x + 5 < 0', (x) => x + 5 < 0] };

const RULES = [
  { who: 'Bir sayı', p: ['4’ün katı ise', '4’ün katı değilse', '4’ün katıdır', '4’ün katı değildir'], q: ['çift ise', 'çift değilse', 'çifttir', 'çift değildir'] },
  { who: 'Bir dörtgen', p: ['kare ise', 'kare değilse', 'karedir', 'kare değildir'], q: ['dikdörtgen ise', 'dikdörtgen değilse', 'dikdörtgendir', 'dikdörtgen değildir'] },
  { who: 'Bir sayı', p: ['9’un katı ise', '9’un katı değilse', '9’un katıdır', '9’un katı değildir'], q: ['3’ün katı ise', '3’ün katı değilse', '3’ün katıdır', '3’ün katı değildir'] },
  { who: 'Bir sayı', p: ['12’den büyük ise', '12’den büyük değilse', '12’den büyüktür', '12’den büyük değildir'], q: ['pozitif ise', 'pozitif değilse', 'pozitiftir', 'pozitif değildir'] },
  { who: 'Bir kişi', p: ['İzmirli ise', 'İzmirli değilse', 'İzmirlidir', 'İzmirli değildir'], q: ['Egeli ise', 'Egeli değilse', 'Egelidir', 'Egeli değildir'] },
];
const NAMES = { karsit: 'karşıtı', ters: 'tersi', kt: 'karşıt tersi' };
const WHY = { asil: 'Bu önermenin kendisi.', karsit: 'Bu karşıtı: yalnız yer değişti.', ters: 'Bu tersi: yalnız değiller alındı.', kt: 'Bu karşıt tersi: hem yer değişti hem değiller alındı.' };

const FRAMES = [
  ['Sınıftaki', 'öğrenci', 'gözlüklüdür', 'gözlüklü değildir'], ['Kutudaki', 'top', 'kırmızıdır', 'kırmızı değildir'], ['Raftaki', 'kitap', 'romandır', 'roman değildir'],
  ['Bahçedeki', 'ağaç', 'meyvelidir', 'meyveli değildir'], ['Listedeki', 'sayı', 'çifttir', 'çift değildir'], ['Salondaki', 'koltuk', 'doludur', 'dolu değildir'],
];
const REL = { '<': '\\ge', '\\ge': '<', '>': '\\le', '\\le': '>', '=': '\\neq', '\\neq': '=' };
const MIRROR = { '<': '\\le', '\\ge': '\\le', '>': '\\ge', '\\le': '\\ge', '=': '<', '\\neq': '<' };

export default {
  id: 'kosullu-onerme',
  scenes: {
    soz: { title: '“Yağmur yağarsa şemsiye alırım.”', initial: { p: 1, q: 1, seen: [] } },
    halka: { title: 'İzmirli ise Egelidir', initial: { yer: 'ic', cumle: 'asil' } },
    sayilar: { title: '1’den 24’e karşı örnek avı', initial: { p: '4', q: '2' } },
    kume: { title: 'Altı sayı, bir iddia', initial: { claim: 'a', out: [] } },
  },
  stops: [
    {
      id: 'soz', short: 'Söz (ise)', title: 'Söz yalnız “oldu ama yapmadı”da bozulur',
      scene: 'soz', setup: { p: 1, q: 1, seen: [] },
      wonder: {
        say: 'Ece “Yağmur yağarsa şemsiye alırım.” dedi. Yağmur yağmadı ama Ece şemsiye aldı.',
        ask: 'Sözünü bozdu mu?',
        options: ['Evet', 'Hayır'], answer: 1,
        why: 'Söz, yağmur yağmazsa ne olacağını söylemiyordu. $0 \\Rightarrow 1 \\equiv 1$.',
      },
      mission: {
        say: 'Havayı ve şemsiyeyi değiştir. Söz ne zaman bozuluyor?',
        goals: [{ text: 'Sözü **boz**.', done: (s) => Boolean(s.p) && !s.q }, { text: 'Yağmur **yokken** bozmayı dene: şemsiyeli de şemsiyesiz de çık.', done: (s) => !s.p && ['01', '00'].every((k) => s.seen.includes(k)) }],
        hints: ['Koşul gerçekleşsin, sonuç gerçekleşmesin.', 'Yağmuru kapat; şemsiyeyi bir al, bir bırak.'],
        sample: { p: 0, q: 0, seen: ['01', '00'] },
      },
      story: [
        { say: 'Yağdı, aldı: söz tutuldu. $1 \\Rightarrow 1 \\equiv 1$.', set: { p: 1, q: 1, seen: [] } },
        { say: 'Yağdı, almadı: söz **bozuldu**. Tek 0 burada: $1 \\Rightarrow 0 \\equiv 0$.', set: { q: 0, seen: ['11'] } },
        { say: 'Yağmadı, aldı: söz bu durum için bir şey demiyordu.', set: { p: 0, q: 1, seen: ['11', '10'] } },
        { say: 'Yağmadı, almadı: yine bozulmadı. $0 \\Rightarrow 0 \\equiv 1$.', set: { q: 0, seen: ['11', '10', '01'] } },
        { say: "Söz yalnız $p \\wedge q'$ iken bozuluyor. Demek $p \\Rightarrow q \\equiv p' \\vee q$.", set: {} },
      ],
      rule: "- $p \\Rightarrow q$ yalnız $1 \\Rightarrow 0$ iken 0.\n- $p \\Rightarrow q \\equiv p' \\vee q$, değili $p \\wedge q'$.\n- $p \\Rightarrow q \\equiv 0$ verilirse iki değer birden kesindir: $p \\equiv 1$, $q \\equiv 0$.\n- $0 \\Rightarrow p \\equiv 1$, $p \\Rightarrow 1 \\equiv 1$, $1 \\Rightarrow p \\equiv p$, $p \\Rightarrow 0 \\equiv p'$",
      hook: { icon: '☔', cue: '“İse” ne zaman yanlış olur?', line: 'Yağdı ama almadı.', means: 'Koşul gerçekleşip sonuç gerçekleşmezse söz bozulur. Koşul gerçekleşmediyse söz sınanmamıştır, yanlış sayılmaz.' },
      check: (rng) => {
        const env = until(rng, () => ({ p: rng() < 0.5, q: rng() < 0.5, r: rng() < 0.5 }), (e) => e.p !== e.q || e.q !== e.r); const want = rng() < 0.3;
        const make = () => { const [a, b, c] = shuffle(rng, PQR).map((x) => lit(rng, x, 0.35)); return pick(rng, [['ise', a, b], ['ise', a, b], ['ise', [pick(rng, ['ve', 'veya']), a, b], c], ['ise', a, [pick(rng, ['ve', 'veya']), b, c]], ['ve', ['ise', a, b], c]]); }; const set = oneOf(rng, env, want, make);
        return quiz(rng, {
          stem: `$p \\equiv ${+env.p}$, $q \\equiv ${+env.q}$ ve $r \\equiv ${+env.r}$ olduğuna göre hangisinin doğruluk değeri ${want ? '1’dir' : '0’dır'}?`, right: set.right, wrong: set.wrong,
          first: want ? 'Yerine yaz; 1 ⇒ 0 gördüğünü ele.' : 'Yerine yaz; 1 ⇒ 0 olanı ara.', solution: [set.work, 'İse yalnız $1 \\Rightarrow 0$ iken 0.'], data: { env, want: +want },
        });
      },
    },
    {
      id: 'karsit-ters', short: 'Karşıt ters', title: 'Yalnız karşıt ters aynı şeyi söyler',
      scene: 'halka', setup: { yer: 'ic', cumle: 'asil' },
      wonder: {
        say: '“İzmirli olan herkes Egelidir.” Bu cümle doğru.',
        ask: 'Hangisi de **kesin** doğru?',
        options: ['Egeli olan herkes İzmirlidir', 'Egeli olmayan İzmirli de değildir'], answer: 1,
        why: 'Manisalı biri Egelidir ama İzmirli değildir; ilk seçenek bozulur. Ege’nin dışında duran biri ise İzmir’de olamaz.',
      },
      mission: {
        say: 'Cümleyi seç, sonra kişiyi gezdir. Cümleyi bozan birini ara.',
        goals: [{ text: '**Karşıtını** ($q \\Rightarrow p$) bozan kişiyi bul.', done: (s) => s.cumle === 'karsit' && s.yer === 'halka' }, { text: "**Tersini** ($p' \\Rightarrow q'$) bozan kişiyi bul.", done: (s) => s.cumle === 'ters' && s.yer === 'halka' }],
        hints: ['Egeli olup İzmirli olmayan biri.', 'Aynı kişi iş görür mü?'],
        sample: { yer: 'halka', cumle: 'ters' },
      },
      story: [
        { say: 'Asıl: İzmirli ise Egelidir. İzmir halkası Ege’nin içinde; bozan yok.', set: { yer: 'ic', cumle: 'asil' } },
        { say: 'Karşıt: Egeli ise İzmirlidir. Manisalı bunu bozar.', set: { yer: 'halka', cumle: 'karsit' } },
        { say: 'Ters: İzmirli değilse Egeli değildir. Aynı Manisalı bunu da bozar.', set: { cumle: 'ters' } },
        { say: 'Karşıt ters: Egeli değilse İzmirli değildir. Dışarıda duran içeride olamaz; bozan yok.', set: { yer: 'dis', cumle: 'kt' } },
        { say: "Harfle: $p \\Rightarrow q \\equiv q' \\Rightarrow p'$. Karşıt ile ters de birbirine denktir.", set: {} },
      ],
      rule: "$p \\Rightarrow q$ için:\n\n- Karşıtı: $q \\Rightarrow p$ (yer değiştir)\n- Tersi: $p' \\Rightarrow q'$ (değillerini al)\n- Karşıt tersi: $q' \\Rightarrow p'$ (ikisini de yap)\n\nAsıl önermeye **yalnız karşıt ters** denktir.",
      hook: { icon: '🎯', cue: 'Hangisi asıl önermeye denk?', line: 'Dış halkayı kaçıran, içi de kaçırır.', means: 'İç halka dış halkanın içindedir. Dış halkada değilsen iç halkada da değilsin: karşıt ters budur.' },
      check: (rng) => {
        const ask = pick(rng, ['denk', 'kt', 'karsit', 'ters']); const best = ask === 'denk' ? 'kt' : ask; const wordy = rng() < 0.5;
        if (wordy) {
          const c = pick(rng, RULES); const say = { asil: `${c.who} ${c.p[0]} ${c.q[2]}.`, karsit: `${c.who} ${c.q[0]} ${c.p[2]}.`, ters: `${c.who} ${c.p[1]} ${c.q[3]}.`, kt: `${c.who} ${c.q[1]} ${c.p[3]}.`, bozuk: `${c.who} ${c.p[0]} ${c.q[3]}.` };
          return quiz(rng, {
            stem: `“${say.asil}” önermesi${ask === 'denk' ? ' hangisine denktir' : `nin ${NAMES[ask]} hangisidir`}?`, right: say[best],
            wrong: ['karsit', 'ters', 'kt'].filter((k) => k !== best).map((k) => [say[k], WHY[k]]).concat([[say.bozuk, 'Yalnız sonucun değili alındı.']]),
            first: '$p$ ile $q$’yu ayır.', solution: [`$p \\Rightarrow q$ için ${ask === 'denk' ? 'denk olan karşıt terstir' : NAMES[ask]}: $${{ karsit: 'q \\Rightarrow p', ters: "p' \\Rightarrow q'", kt: "q' \\Rightarrow p'" }[best]}$.`, say[best]], data: { kind: 'cumle', ask, p: c.p, q: c.q, who: c.who },
          });
        }
        const [x, y] = shuffle(rng, pick(rng, [['p', 'q'], ['q', 'r'], ['p', 'r']])).map((n) => lit(rng, n, 0.35)); const forms = { karsit: ['ise', y, x], ters: ['ise', flip(x), flip(y)], kt: ['ise', flip(y), flip(x)], bozuk: ['ise', x, flip(y)], bozuk2: ['ise', flip(x), y] }; const t = (k) => `$${form(forms[k])}$`;
        return quiz(rng, {
          stem: `$${form(['ise', x, y])}$ önermesi${ask === 'denk' ? ' hangisine denktir' : `nin ${NAMES[ask]} hangisidir`}?`, right: t(best),
          wrong: ['karsit', 'ters', 'kt'].filter((k) => k !== best).map((k) => [t(k), WHY[k]]).concat([[t('bozuk'), 'Yalnız sonucun değili alındı.'], [t('bozuk2'), 'Yalnız koşulun değili alındı.']]),
          first: 'Yer mi değişecek, değil mi alınacak?', solution: [ask === 'denk' ? 'Denk olan karşıt terstir: yer değiştir, ikisinin de değilini al.' : `${{ karsit: 'Karşıt: yalnız yer değiştir.', ters: 'Ters: yalnız değillerini al.', kt: 'Karşıt ters: yer değiştir ve değillerini al.' }[ask]}`, `Sonuç ${t(best)}.`], data: { kind: 'harf', ask, f: form(['ise', x, y]) },
        });
      },
    },
    {
      id: 'iki-yonlu', short: 'Ancak ve ancak', title: 'İki yönlü önerme: değerler hep aynı',
      scene: 'sayilar', setup: { p: '4', q: '2' },
      wonder: {
        say: '4’ün katı olan her sayı çifttir.',
        ask: '“4’ün katı olmak” ile “çift olmak” **aynı** şey mi?',
        options: ['Aynı', 'Değil; 6 çifttir ama 4’ün katı değildir'], answer: 1,
        why: 'Bir yön doğru, öbür yön yanlış. “Aynı şey” demek için iki yön de doğru olmalı: $p \\Leftrightarrow q$.',
      },
      mission: {
        say: 'Mavi: yalnız $p$. Kırmızı: yalnız $q$. Yeşil: ikisi de. Özellikleri değiştir.',
        goals: [{ text: 'Yalnız $q \\Rightarrow p$ doğru olsun.', done: (s) => holds(s.q, s.p) && !holds(s.p, s.q) }, { text: '**İki yön** de doğru olsun.', done: (s) => holds(s.q, s.p) && holds(s.p, s.q) }],
        hints: ['Kırmızı kalmasın, mavi kalsın: $q$ daha seçici olsun.', 'Ne mavi ne kırmızı kalsın: aynı sayıları boyayan iki özellik.'],
        sample: { p: '6', q: '23' },
      },
      story: [
        { say: '4’ün katları çift sayıların içinde: mavi kutu yok, $p \\Rightarrow q$ doğru.', set: { p: '4', q: '2' } },
        { say: 'Kırmızılar (2, 6, 10, …) çift ama 4’ün katı değil: $q \\Rightarrow p$ yanlış.', set: {} },
        { say: '$q$ “12’nin katı” olunca tersine döndü: mavi var, kırmızı yok.', set: { q: '12' } },
        { say: '“6’nın katı” ile “hem 2’nin hem 3’ün katı” aynı kutuları boyuyor.', set: { p: '6', q: '23' } },
        { say: '$p \\Leftrightarrow q \\equiv (p \\Rightarrow q) \\wedge (q \\Rightarrow p)$: her sayıda iki değer aynı.', set: {} },
      ],
      rule: "- $p \\Leftrightarrow q$ (ancak ve ancak): değerler **aynıysa** 1, farklıysa 0.\n- $p \\Leftrightarrow q \\equiv (p \\Rightarrow q) \\wedge (q \\Rightarrow p)$\n- “Ya da”nın tersidir: $(p \\Leftrightarrow q)' \\equiv p \\veebar q \\equiv p \\Leftrightarrow q'$",
      hook: { icon: '🪞', cue: '“Ancak ve ancak” ne ister?', line: 'Ayna gibi: biri neyse öbürü o.', means: 'İki yön de doğruysa iki önerme ya birlikte doğru ya birlikte yanlıştır. Biri değişirse öbürü de değişir.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const kat = (n) => [`${ek(n, 'in')} katıdır`, (x) => x % n === 0]; const make = () => { const n = pick(rng, [2, 3, 4, 5, 6]); const m = n * pick(rng, [2, 3]); const [wide, narrow] = [n === 2 && rng() < 0.6 ? ['çifttir', (x) => x % 2 === 0] : kat(n), kat(m)]; const op = pick(rng, ['ise', 'denk']); const [a, b] = rng() < 0.5 ? [wide, narrow] : [narrow, wide]; const f = ([t]) => `$x$ ${t}`; const xs = Array.from({ length: 61 }, (_, i) => i); const ok = xs.every((x) => (op === 'ise' ? !a[1](x) || b[1](x) : a[1](x) === b[1](x))); return { text: `${f(a)} $${op === 'ise' ? '\\Rightarrow' : '\\Leftrightarrow'}$ ${f(b)}`, ok, bad: xs.find((x) => a[1](x) !== b[1](x)) }; };
          const same2 = pick(rng, [[6, 2, 3], [10, 2, 5], [15, 3, 5], [12, 3, 4]]); const both = rng() < 0.5; const right = both ? { text: `$x$ ${ek(same2[0], 'in')} katıdır $\\Leftrightarrow$ $x$ hem ${ek(same2[1], 'in')} hem ${ek(same2[2], 'in')} katıdır`, ok: true } : until(rng, make, (z) => z.ok); const wrong = []; while (wrong.length < 4) wrong.push(until(rng, make, (z) => !z.ok && ![right, ...wrong].some((w) => w.text === z.text)));
          return quiz(rng, {
            stem: '$x$ bir doğal sayı olmak üzere hangisi her $x$ için doğrudur?', right: right.text, wrong: wrong.map((z) => [z.text, `$x = ${z.bad}$ bozar.`]),
            first: 'Her biri için bozan bir sayı ara.', solution: [both ? `${same2[1]} ile ${same2[2]} aralarında asal: ikisine de bölünen sayı ${ek(same2[0], 'e')} bölünür. Tersi de doğru.` : 'Büyük sayının katı olan, onun böleninin de katıdır; tersi doğru değildir.', `Doğru olan: ${right.text}.`], data: { kind: 'sayi' },
          });
        }
        const [f, v, g, w, e] = until(rng, () => {
          const [a, b, c] = shuffle(rng, PQR).map((x) => lit(rng, x, 0.35)); const x = ['denk', a, b]; const [y, t] = pick(rng, [[['ise', b, c], false], [['ve', b, c], true], [['veya', b, c], false], [['ise', c, b], false]]); const u = rng() < 0.55; const hit = ROWS.filter((row) => truth(x, row) === u && truth(y, row) === t);
          return [x, u, y, t, hit.length === 1 ? hit[0] : null];
        }, (x) => x[4]);
        return quiz(rng, {
          stem: `$${form(f)} \\equiv ${+v}$ ve $${form(g)} \\equiv ${+w}$ olduğuna göre $p$, $q$, $r$ önermelerinin doğruluk değerleri sırasıyla nedir?`, right: triple(e),
          wrong: shuffle(rng, ROWS.filter((row) => row !== e)).slice(0, 4).map((row) => [triple(row), truth(g, row) !== w ? `$${form(g, row)}$ ifadesi ${+w} değil.` : `$${form(f, row)}$ ifadesi ${+v} değil.`]),
          first: 'İkinci ifade iki değeri birden verir.', solution: [`$${form(g)} \\equiv ${+w}$: ${g[0] === 'ise' ? 'yalnız $1 \\Rightarrow 0$ iken' : `iki taraf da ${+w}`}.`, `$${form(f)} \\equiv ${+v}$: iki taraf ${v ? 'aynı' : 'farklı'}.`, `$p, q, r$: ${triple(e)}.`], data: { kind: 'uclu', list: [[form(f), +v], [form(g), +w]] },
        });
      },
    },
    {
      id: 'niceleyici', short: 'Her, en az bir', title: '“Her”i tek örnek bozar',
      scene: 'kume', setup: { claim: 'a', out: [] },
      wonder: {
        say: '“Sınıftaki her öğrenci gözlüklüdür.” cümlesi **yanlış** çıktı.',
        ask: 'Kesin olan ne?',
        options: ['Hiçbiri gözlüklü değil', 'En az biri gözlüklü değil'], answer: 1,
        why: '“Her”i bozmak için tek gözlüksüz öğrenci yeter. Diğerleri gözlüklü olabilir.',
      },
      mission: {
        say: 'Yeşil sayı iddiayı sağlıyor, kırmızı sağlamıyor. Sayıya dokununca kümeden çıkar, yeniden dokununca döner.',
        goals: [{ text: '$x^2 \\ge x$ iddiasında **tek sayı** çıkararak “her $x$”i doğru yap.', done: (s) => s.claim === 'b' && s.out.length === 1 && kept(s).every(CLAIMS.b[1]) }, { text: '“En az bir $x$” **yanlış** olsun.', done: (s) => !kept(s).some(CLAIMS[s.claim][1]) }],
        hints: ['Kırmızı duran sayıya dokun.', 'Hiç yeşil kalmasın.'],
        sample: { claim: 'd', out: [] },
      },
      story: [
        { say: '$x^2 \\ge 0$: altı sayı da yeşil. “Her” doğru.', set: { claim: 'a', out: [] } },
        { say: '$x^2 \\ge x$: yalnız $\\dfrac{1}{2}$ kırmızı, çünkü karesi $\\dfrac{1}{4}$. Beş yeşile rağmen “her” yanlış.', set: { claim: 'b' } },
        { say: 'O tek sayı çıkınca “her” yeniden doğru. Demek “her”in yanlış olması “hiçbiri” demek değil, “en az biri sağlamıyor” demek.', set: { out: [3] } },
        { say: '$x^2 = x$: 0 ve 1 yeşil. “En az bir” için tek yeşil yeter.', set: { claim: 'c', out: [] } },
        { say: "Harfle: $(\\forall x,\\; p(x))' \\equiv \\exists x,\\; p'(x)$ ve $(\\exists x,\\; p(x))' \\equiv \\forall x,\\; p'(x)$.", set: {} },
      ],
      rule: 'Değil alınırken iki şey değişir:\n\n- “her” ($\\forall$) ↔ “en az bir” ($\\exists$)\n- $=$ ↔ $\\neq$, $<$ ↔ $\\ge$, $>$ ↔ $\\le$\n\n“Bazı” = en az bir. “En az bir … vardır”ın değili “hiçbir … yoktur”.',
      hook: { icon: '🦢', cue: '“Her” sözünü bozmak için kaç örnek gerekir?', line: 'Bir siyah kuğu yeter.', means: '“Bütün kuğular beyazdır” sözünü tek siyah kuğu bozar. Bu yüzden değili “en az biri değil”dir, “hiçbiri” değildir.' },
      check: (rng) => {
        if (rng() < 0.45) {
          const [who, one, yes, no] = pick(rng, FRAMES); const all = rng() < 0.6; const say = { her: `${who} her ${one} ${yes}.`, varY: `${who} en az bir ${one} ${yes}.`, varN: `${who} en az bir ${one} ${no}.`, hic: `${who} hiçbir ${one} ${no}.` };
          return quiz(rng, {
            stem: `“${all ? say.her : say.varY}” önermesinin değili hangisidir?`, right: all ? say.varN : say.hic,
            wrong: all ? [[say.hic, '“Her”i bozmak için bir tane yeter; hiçbiri olmaması gerekmez.'], [say.varY, 'Cümlenin içini değillemedin.'], [`${who} yalnız bir ${one} ${no}.`, 'Sayısı belli değil: bir de olabilir, daha çok da.']] : [[say.varN, 'Başka biri sağlıyor olabilir; “en az bir” de değişmeli.'], [say.her, 'Bu, değili değil; daha güçlü bir iddia.'], [`${who} yalnız bir ${one} ${no}.`, '“Yalnız bir” başka bir iddia.']],
            first: '“Her” ile “en az bir” yer değiştirir.', solution: [all ? '“Her … dır” ifadesinin değili “en az bir … değildir”.' : '“En az bir … dır” ifadesinin değili “hiçbir … değildir”.', all ? say.varN : say.hic], data: { kind: 'cumle', all, frame: [who, one, yes, no] },
          });
        }
        // Tanım kümesinde eşitlik, büyük ve küçük birlikte görülsün; yoksa iki şık aynı şeyi söyler.
        const all = rng() < 0.55; const rel = pick(rng, Object.keys(REL)); const [dom, lhs, rhs] = until(rng, () => {
          const [set, xs] = pick(rng, [['\\mathbb{R}', range(-10, 10, 0.5)], ['\\mathbb{Z}', range(-10, 10)], ['\\mathbb{N}', range(0, 10)]]); const [t, f] = pick(rng, [['x^2', (x) => x * x], ['x + 1', (x) => x + 1], ['2x', (x) => 2 * x], ['x^2 - x', (x) => x * x - x], ['3x - 1', (x) => 3 * x - 1]]); const n = int(rng, 0, 9); const plus = rng() < 0.35; const signs = new Set(xs.map((x) => Math.sign(f(x) - (plus ? x + n : n))));
          return signs.size === 3 && !(t === 'x + 1' && plus) ? [set, t, plus ? (n ? `x + ${n}` : 'x') : String(n)] : null;
        }, Boolean); const write = (a, r) => `$${a ? '\\forall' : '\\exists'} x \\in ${dom},\\; ${lhs} ${r} ${rhs}$`;
        return quiz(rng, {
          stem: `${write(all, rel)} önermesinin değili hangisidir?`, right: write(!all, REL[rel]),
          wrong: [[write(all, REL[rel]), 'Niceleyici de değişmeli.'], [write(!all, rel), 'İçteki ifadeyi değillemedin.'], [write(!all, MIRROR[rel]), `$${rel}$ işaretinin değili $${REL[rel]}$.`], [write(all, MIRROR[rel]), 'Hem niceleyici hem işaret yanlış.']],
          first: 'İki değişiklik: niceleyici ve işaret.', solution: [`$${all ? '\\forall' : '\\exists'}$ yerine $${all ? '\\exists' : '\\forall'}$, $${rel}$ yerine $${REL[rel]}$.`, `Değili ${write(!all, REL[rel])}.`], data: { kind: 'sembol', stem: write(all, rel) },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'ise-yanlis', title: 'İç içe “ise” yanlışsa', exam: 'TYT',
      see: '“$(p \\Rightarrow q) \\Rightarrow (r \\Rightarrow q) \\equiv 0$ olduğuna göre…”',
      move: 'En dıştaki ise 0: sol taraf 1, sağ taraf 0. Sonra aynı kuralı içeride uygula.',
      trap: 'Sol taraftan başlama; önce tek duruma inen (0 olan) parçayı çöz.',
      make: (rng) => {
        const [a, b, c] = shuffle(rng, PQR).map((x) => lit(rng, x, 0.25)); const f = pick(rng, [['ise', ['ise', a, b], ['ise', c, b]], ['ise', ['veya', a, b], ['ise', c, a]], ['ise', ['ve', a, b], c], ['ise', a, ['veya', b, c]], ['ise', ['denk', a, b], ['ise', c, b]], ['ise', ['yada', a, b], ['ise', a, c]]]); const e = ROWS.find((row) => !truth(f, row));
        return quiz(rng, {
          stem: `$${form(f)} \\equiv 0$ olduğuna göre $p$, $q$, $r$ önermelerinin doğruluk değerleri sırasıyla nedir?`, right: triple(e),
          wrong: shuffle(rng, ROWS.filter((row) => row !== e)).slice(0, 4).map((row) => [triple(row), `Yerine yaz: $${form(f, row)} \\equiv 1$.`]),
          solution: [`Dıştaki ise 0: $${form(f[1])} \\equiv 1$ ve $${form(f[2])} \\equiv 0$.`, `İkincisinden: ${Array.isArray(f[2]) && f[2][0] === 'ise' ? `$${form(f[2][1])} \\equiv 1$, $${form(f[2][2])} \\equiv 0$` : Array.isArray(f[2]) && f[2][0] === 'veya' ? `$${form(f[2][1])} \\equiv 0$, $${form(f[2][2])} \\equiv 0$` : `$${form(f[2])} \\equiv 0$`}.`, `Yerine koy: $p, q, r$ = ${triple(e)}.`], data: { f: form(f) },
        });
      },
    },
    {
      id: 'kart-ise', title: 'Yanlış “ise”den nesneye', exam: 'TYT',
      see: '“… önermesi **yanlış** olduğuna göre bu kişi (kart, tarih) hangisi olabilir?”',
      move: 'Yanlış ise iki değeri kesinleştirir. Değerleri cümleye çevir, şıkları ele.',
      trap: 'Yanlış çıkan önermenin **değili** doğrudur; şıklarda onu ara.',
      make: (rng) => { const [a, b, c] = shuffle(rng, PQR).map((x) => lit(rng, x, 0.4)); return cardQuiz(rng, pick(rng, [['ise', ['ve', a, b], c], ['ise', a, ['veya', b, c]], ['ise', a, ['ise', b, c]], ['veya', ['ise', a, b], c]]), false); },
    },
    {
      id: 'ise-sade', title: '“İse”yi “veya”ya çevir', exam: 'TYT',
      see: '“$(p \\Rightarrow q) \\wedge p$ önermesinin en sade biçimi hangisidir?”',
      move: "$p \\Rightarrow q$ yerine $p' \\vee q$ yaz, dağıt, sadeleştir.",
      trap: "$(p \\Rightarrow q)'$ ifadesi $p' \\Rightarrow q'$ değildir; $p \\wedge q'$ olur.",
      make: (rng) => {
        const [x, y] = shuffle(rng, ['p', 'q']).map((n) => lit(rng, n, 0.3)); const [nx, ny] = [flip(x), flip(y)]; const t = (z) => form(z); const or = `(${t(nx)} \\vee ${t(y)})`;
        const [f, right, ...steps] = pick(rng, [
          [['ve', ['ise', x, y], x], ['ve', x, y], `$${or} \\wedge ${t(x)}$.`, `Dağıt: $0 \\vee (${t(y)} \\wedge ${t(x)})$.`],
          [['veya', ['ise', x, y], x], 1, `$${or} \\vee ${t(x)}$ içinde $${t(nx)} \\vee ${t(x)} \\equiv 1$ var.`],
          [not(['ise', x, y]), ['ve', x, ny], `$${or}'$.`, `De Morgan: $${t(x)} \\wedge ${t(ny)}$.`],
          [['ve', ['ise', x, y], ['ise', x, ny]], nx, `$${or} \\wedge (${t(nx)} \\vee ${t(ny)})$.`, `Ortak $${t(nx)}$: $${t(nx)} \\vee (${t(y)} \\wedge ${t(ny)}) \\equiv ${t(nx)} \\vee 0$.`],
          [['ve', ['ise', x, y], ['ise', nx, y]], y, `$${or} \\wedge (${t(x)} \\vee ${t(y)})$.`, `Ortak $${t(y)}$: $${t(y)} \\vee (${t(nx)} \\wedge ${t(x)}) \\equiv ${t(y)} \\vee 0$.`],
          [['ise', x, ['ve', x, y]], ['veya', nx, y], `$${t(nx)} \\vee (${t(x)} \\wedge ${t(y)})$.`, `Dağıt: $1 \\wedge ${or}$.`],
          [['ise', ['ise', x, y], x], x, `$${or}' \\vee ${t(x)} \\equiv (${t(x)} \\wedge ${t(ny)}) \\vee ${t(x)}$.`, `$${t(x)} \\equiv 1$ ise 1, $${t(x)} \\equiv 0$ ise 0.`],
          [['ve', ['ise', x, y], ny], ['ve', nx, ny], `$${or} \\wedge ${t(ny)}$.`, `Dağıt: $(${t(nx)} \\wedge ${t(ny)}) \\vee 0$.`],
        ]);
        const pool = shuffle(rng, [x, y, nx, ny, ['ve', x, y], ['veya', x, y], ['ve', x, ny], ['ve', nx, y], ['veya', nx, y], ['ve', nx, ny], 0, 1]).filter((z) => !same(z, right, ['p', 'q'])).slice(0, 4); const bad = (z) => { const e = envs(['p', 'q']).find((row) => truth(z, row) !== truth(f, row)); return `$p \\equiv ${+e.p}$, $q \\equiv ${+e.q}$ iken ifade ${+truth(f, e)}, bu ${+truth(z, e)}.`; };
        return quiz(rng, { stem: `$${form(f)}$ önermesinin en sade biçimi hangisidir?`, right: `$${form(right)}$`, wrong: pool.map((z) => [`$${form(z)}$`, bad(z)]), solution: [...steps, `Sonuç $${form(right)}$.`], data: { f: form(f) } });
      },
    },
    {
      id: 'kume-iddia', title: 'Kümede “her” ve “en az bir”', exam: 'TYT',
      see: '“$A = \\{-2, -1, 0, 1, 3\\}$ olmak üzere hangisi doğrudur?”',
      move: '“Her” için bozan ara, “en az bir” için sağlayan ara.',
      trap: 'Bir sayının sağlaması “her”i kanıtlamaz.',
      make: (rng) => {
        const A = until(rng, () => shuffle(rng, [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5]).slice(0, 5).sort((x, y) => x - y), (l) => l[0] < 0 && l[4] > 1);
        const make = () => { const n = int(rng, -3, 9); const k = int(rng, 1, 4); const [t, f] = pick(rng, [[`x^2 \\ge ${n}`, (x) => x * x >= n], [`x^2 = ${k * k}`, (x) => x * x === k * k], ['x^2 > x', (x) => x * x > x], [`x + ${k} > 0`, (x) => x + k > 0], [`2x < ${n}`, (x) => 2 * x < n], [`x^2 \\le ${Math.abs(n) + 3}`, (x) => x * x <= Math.abs(n) + 3]]); const all = rng() < 0.5; const hit = A.filter(f); return { text: `$${all ? '\\forall' : '\\exists'} x \\in A,\\; ${t}$`, ok: all ? hit.length === A.length : hit.length > 0, why: all ? `$x = ${A.find((x) => !f(x))}$ sağlamaz.` : 'Kümedeki hiçbir sayı sağlamaz.', yes: all ? 'Beş sayı da sağlar.' : `$x = ${hit[0]}$ sağlar.` }; };
        const right = until(rng, make, (z) => z.ok); const wrong = []; while (wrong.length < 4) wrong.push(until(rng, make, (z) => !z.ok && ![right, ...wrong].some((w) => w.text === z.text)));
        return quiz(rng, { stem: `$A = \\{${A.join(', ')}\\}$ olmak üzere hangisi doğrudur?`, right: right.text, wrong: wrong.map((z) => [z.text, z.why]), solution: [`${right.text}: ${right.yes}`, ...wrong.slice(0, 2).map((z) => `${z.text} yanlış: ${z.why}`)], data: { A } });
      },
    },
  ],
  real: [
    { code: 'TYT-0750', stop: 'soz', first: 'Karttaki bilgiden $r$’nin değerini hemen bul; sonra “ise” 0 olsun.' },
    { code: 'TYT-0752', stop: 'soz', first: 'En dıştaki “ise” 0: sol taraf 1, sağ taraf 0. Sağdan başla.' },
    { code: 'TYT-0753', first: 'Önce $p$, $q$, $r$ değerlerini bul. Yanlış çıkan önerme de bir bilgi verir.' },
  ],
};
