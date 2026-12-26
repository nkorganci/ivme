import { ek, int, pick, quiz, range, say, shuffle, until } from '../make.js';

/** İç içe küme: sayı → 2, dizi → \{2, 3\}, boş dizi → ∅. */
const write = (x) => (Array.isArray(x) ? (x.length ? `\\{${x.map(write).join(', ')}\\}` : '\\varnothing') : String(x));
const has = (set, x) => set.some((y) => JSON.stringify(y) === JSON.stringify(x));
const inside = (x, set) => Array.isArray(x) && x.every((y) => has(set, y));
/** Kutu sahnesi: A kümesi ve eldeki şeyler. */
export const BOX = [1, [2, 3], [], 4];
export const HELD = { ikiUc: [2, 3], bir: 1, iki: 2, birDort: [1, 4], bos: [] };
export const isIn = (k) => has(BOX, HELD[k]);
export const isSub = (k) => inside(HELD[k], BOX);
/** Eşleştirme sahnesi: A = {a + 2, 4}, B = {7, b − 1}. */
export const setA = (s) => [...new Set([s.a + 2, 4])];
export const setB = (s) => [...new Set([7, s.b - 1])];
export const equalSets = (s) => setA(s).length === setB(s).length && setA(s).every((x) => setB(s).includes(x));

const pow = (n) => 2 ** n;
const LETTERS = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
const letters = (list) => list.map((x) => `$${x}$`).join(' ve ');

export default {
  id: 'kumeler-temel',
  scenes: {
    kutu: { title: 'Kutunun içinde kutu', initial: { el: 'ikiUc' } },
    salter: { title: 'Her eleman: al ya da alma', initial: { n: 3, on: [1, 0, 1, 0] } },
    kilit: { title: 'Kararı verilmiş elemanlar', initial: { k: [0, 0, 0, 0], iki: 'yok' } },
    esle: { title: 'Eşini karşıda ara', initial: { a: 1, b: 2 } },
  },
  stops: [
    {
      id: 'eleman', short: 'Eleman mı?', title: 'Kapalı kutu tek elemandır',
      scene: 'kutu', setup: { el: 'ikiUc' },
      wonder: {
        say: 'Çantanda bir defter, bir silgi ve içinde iki kalem olan bir **kalem kutusu** var.',
        ask: 'Çantayı açınca kaç eşya görürsün?',
        options: ['3', '4'], answer: 0,
        why: 'Kalem kutusu kapalı; içindekiler ayrıca sayılmaz. $\\{1, 4, \\{2, 3\\}\\}$ kümesi de bu yüzden 3 elemanlıdır.',
      },
      mission: {
        say: 'Eline bir şey al. $\\in$: bu şey $A$’da **hazır duruyor mu**? $\\subseteq$: elindeki kutunun **içindekiler** $A$’da var mı?',
        goals: [{ text: '$\\in$ de $\\subseteq$ de doğru olan bir kutu bul.', done: (s) => Array.isArray(HELD[s.el]) && isIn(s.el) && isSub(s.el) }, { text: '$\\subseteq$ doğru, $\\in$ yanlış olan bir kutu bul.', done: (s) => isSub(s.el) && !isIn(s.el) }],
        hints: ['İçinde hiçbir şey olmayan kutuyu dene.', 'İçindeki sayılar $A$’da ayrı ayrı dursun.'],
        sample: { el: 'birDort' },
      },
      story: [
        { say: '$A$’da dört şey duruyor: 1, bir dolu kutu, bir boş kutu, 4. Yani $s(A) = 4$.', set: { el: 'bir' } },
        { say: '2, $A$’nın elemanı değil: yalnız iç kutunun içinde.', set: { el: 'iki' } },
        { say: '$\\{2, 3\\}$ kutusu $A$’da duruyor: $\\{2, 3\\} \\in A$. Ama 2 ile 3 tek başına yok: $\\{2, 3\\} \\nsubseteq A$.', set: { el: 'ikiUc' } },
        { say: '1 ile 4 $A$’da var; ikisini bir kutuya koyabilirsin: $\\{1, 4\\} \\subseteq A$.', set: { el: 'birDort' } },
        { say: 'Boş kutunun $A$’da olmayan bir elemanı yok: $\\varnothing \\subseteq A$. Bu her küme için doğrudur.', set: { el: 'bos' } },
      ],
      rule: '- $x \\in A$: $x$, $A$’nın elemanlarından biri.\n- $B \\subseteq A$: $B$’nin **her** elemanı $A$’da var.\n- $\\varnothing \\subseteq A$ ve $A \\subseteq A$ her küme için doğru.\n- Tekrar eden eleman bir kez sayılır, sıra önemsizdir.',
      hook: { icon: '📦', cue: 'İç içe kümede kaç eleman var?', line: 'Kapalı kutu tek eşyadır.', means: 'Kalem kutusunun içinde kaç kalem olursa olsun çantada bir eşyadır. $\\{2, 3\\}$ de $A$’da bir elemandır; 2 ve 3 ayrıca sayılmaz.' },
      check: (rng) => {
        const nums = shuffle(rng, range(1, 9)).slice(0, 3); const rest = shuffle(rng, range(1, 9).filter((x) => !nums.includes(x))); const pair = pick(rng, [[rest[0], rest[1]], [nums[0], rest[0]], [rest[0], rest[1]], [nums[0], nums[1]]]).sort((x, y) => x - y); const empty = rng() < 0.4; const lone = rng() < 0.35 ? [pick(rng, [nums[2], rest[2]])] : null;
        const A = shuffle(rng, [...nums, pair, ...(empty ? [[]] : []), ...(lone ? [lone] : [])]); const name = `$A = ${write(A)}$`;
        if (rng() < 0.3) {
          const twice = rng() < 0.5; const shown = twice ? shuffle(rng, [...A, nums[1]]) : A; const n = A.length;
          return quiz(rng, {
            stem: `$A = ${write(shown)}$ kümesinin eleman sayısı kaçtır?`, right: n, valid: (v) => v > 0,
            wrong: [[n + (twice ? 1 : 0) || null, 'Tekrar eden eleman bir kez sayılır.'], [new Set(shown.flat(9)).size + (empty ? 1 : 0), 'İç kümenin elemanlarını ayrı ayrı saydın.'], [empty ? n - 1 : null, 'Burada $\\varnothing$ de bir eleman.'], [n + 1, null], [n - 1, null]],
            first: 'Kapalı kutuları birer eleman say.', solution: [`Elemanlar: ${A.map((x) => `$${write(x)}$`).join('; ')}.`, `$s(A) = ${n}$.`], data: { kind: 'say', A: write(shown) },
          });
        }
        const claim = (x, rel) => {
          const ok = rel === 'in' ? has(A, x) : inside(x, A); const t = `$${write(x)}$`; const miss = Array.isArray(x) ? x.find((y) => !has(A, y)) : null;
          const why = rel === 'in' ? (ok ? `${t}, $A$’nın elemanlarından biri.` : Array.isArray(x) && inside(x, A) && x.length ? `${t} diye bir eleman yok; içindekiler $A$’da ayrı duruyor.` : `$A$’da ${t} diye bir eleman yok.`) : ok ? (x.length ? `${t} kümesinin her elemanı $A$’da var.` : 'Boş küme her kümenin alt kümesidir.') : `$${write(miss)}$, $A$’nın elemanı değil.`;
          return [`$${write(x)} ${rel === 'in' ? '\\in' : '\\subseteq'} A$`, ok, why];
        };
        const two = [nums[0], nums[2]].sort((x, y) => x - y); const list = [claim(nums[1], 'in'), claim(rest[0], 'in'), claim([nums[1]], 'in'), claim([nums[1]], 'sub'), claim([rest[1]], 'sub'), claim(pair, 'in'), claim(pair, 'sub'), claim([pair], 'sub'), claim([], 'sub'), claim([], 'in'), claim(two, 'sub'), claim(two, 'in'), claim([rest[0], nums[2]].sort((x, y) => x - y), 'sub'), ...(lone ? [claim(lone, 'in'), claim(lone, 'sub')] : [])].filter((x, i, l) => l.findIndex((y) => y[0] === x[0]) === i);
        const want = rng() < 0.6; const right = pick(rng, list.filter((x) => x[1] === want)); const others = shuffle(rng, list.filter((x) => x[1] !== want)).slice(0, 4);
        return quiz(rng, {
          stem: `${name} kümesi için hangisi **${want ? 'doğrudur' : 'yanlıştır'}**?`, right: right[0], wrong: others.map((x) => [x[0], want ? x[2] : `Bu doğru: ${x[2]}`]),
          first: '$\\in$ ise şeyi ara, $\\subseteq$ ise içindekileri ara.', solution: [right[2], `Bu yüzden ${right[0]} ${want ? 'doğru' : 'yanlış'}.`], data: { kind: 'iddia', A: write(A), want },
        });
      },
    },
    {
      id: 'alt-kume', short: '2ⁿ', title: 'Her eleman alt küme sayısını ikiye katlar',
      scene: 'salter', setup: { n: 3, on: [1, 0, 1, 0] },
      wonder: {
        say: 'Pizzana mantar, mısır, zeytin koydurabilirsin. Her birini ister **alırsın** ister **almazsın**; sade de olur.',
        ask: 'Kaç farklı pizza çıkar?',
        options: ['3', '6', '8'], answer: 2,
        why: 'Her malzeme için iki seçenek var ve seçenekler çarpılıyor: $2 \\cdot 2 \\cdot 2 = 8$. Sade pizza boş kümedir.',
      },
      mission: {
        say: 'Şalterleri aç kapa: seçtiğin alt küme tabloda yanar.',
        goals: [{ text: '**Boş kümeyi** seç.', done: (s) => s.on.slice(0, s.n).every((x) => !x) }, { text: 'Tabloda **16** alt küme olsun.', done: (s) => s.n === 4 }],
        hints: ['Bütün şalterleri kapat.', 'Bir eleman daha ekle.'],
        sample: { n: 4 },
      },
      story: [
        { say: 'İki eleman: $\\varnothing$, $\\{a\\}$, $\\{b\\}$, $\\{a, b\\}$. Dört alt küme.', set: { n: 2, on: [0, 0, 0, 0] } },
        { say: '$c$ geldi. Eski dört alt küme duruyor (üst satır); her birine $c$ eklenince dört yenisi çıktı (alt satır).', set: { n: 3, on: [0, 0, 1, 0] } },
        { say: '$d$ de aynısını yapıyor: 8’in iki katı, 16. Her yeni eleman sayıyı ikiye katlar.', set: { n: 4, on: [0, 0, 0, 1] } },
        { say: 'Hepsi kapalı: boş küme. Hepsi açık: kümenin kendisi. İkisi de alt kümedir.', set: { on: [1, 1, 1, 1] } },
        { say: '$n$ eleman için $2 \\cdot 2 \\cdots 2 = 2^n$. Kendisi sayılmazsa **öz** alt küme: $2^n - 1$.', set: {} },
      ],
      rule: '- $n$ elemanlı kümenin alt küme sayısı $2^n$.\n- Öz alt küme sayısı $2^n - 1$: kümenin kendisi sayılmaz.\n- $k$ eleman eklenirse alt küme sayısı $2^k$ katına çıkar.',
      hook: { icon: '🍕', cue: '$n$ elemanın kaç alt kümesi var?', line: 'Her eleman için: al ya da alma.', means: 'Her eleman iki seçenek verir ve seçenekler çarpılır: $2 \\cdot 2 \\cdots 2 = 2^n$. Hiçbirini almamak boş kümedir.' },
      check: (rng) => {
        const kind = pick(rng, ['oz', 'toplam', 'liste', 'ters']);
        if (kind === 'liste') {
          const lo = int(rng, -4, 2); const n = int(rng, 3, 6); const hi = lo + n;
          return quiz(rng, {
            stem: `$A = \\{x \\mid x \\in \\mathbb{Z},\\; ${lo} \\le x < ${hi}\\}$ kümesinin kaç alt kümesi vardır?`, right: pow(n),
            wrong: [[pow(n + 1), `${say(hi)} kümede yok; işaret $<$.`], [pow(n - 1), `${say(lo)} kümede var; işaret $\\le$.`], [2 * n, 'Seçenekler toplanmaz, çarpılır.'], [pow(n) - 1, 'Bu, öz alt küme sayısı.']],
            first: 'Önce elemanları yaz ve say.', solution: [`$A = \\{${range(lo, hi - 1).join(', ')}\\}$: ${n} eleman.`, `$2^{${n}} = ${pow(n)}$.`], data: { kind, lo, hi },
          });
        }
        const n = int(rng, 3, 7);
        if (kind === 'oz') return quiz(rng, {
          stem: `${n} elemanlı bir kümenin kaç **öz** alt kümesi vardır?`, right: pow(n) - 1,
          wrong: [[pow(n), 'Kümenin kendisi öz alt küme değildir.'], [2 * n, 'Seçenekler toplanmaz, çarpılır.'], [pow(n - 1), null], [pow(n) - 2, 'Boş küme de öz alt kümedir.']],
          first: 'Önce bütün alt kümeler: $2^n$.', solution: [`$2^{${n}} = ${pow(n)}$ alt küme.`, `Kümenin kendisi çıkar: ${pow(n) - 1}.`], data: { kind, n },
        });
        const total = kind === 'toplam' ? 2 * pow(n) - 1 : pow(n) - 1;
        return quiz(rng, {
          stem: kind === 'toplam' ? `Bir kümenin alt küme sayısı ile öz alt küme sayısının toplamı ${total} olduğuna göre bu küme kaç elemanlıdır?` : `Öz alt küme sayısı ${total} olan küme kaç elemanlıdır?`, right: n, valid: (v) => v > 0,
          wrong: [[n + 1, kind === 'toplam' ? 'Toplam $2^n + (2^n - 1)$.' : `$2^{${n + 1}} - 1 = ${2 * pow(n) - 1}$ olurdu.`], [n - 1, null], [n + 2, null], [n - 2, null]],
          first: 'Alt küme sayısına $2^n$ de.', solution: kind === 'toplam' ? [`$2^n + (2^n - 1) = ${total}$.`, `$2 \\cdot 2^n = ${total + 1}$, $2^n = ${pow(n)}$, $n = ${n}$.`] : [`$2^n - 1 = ${total}$.`, `$2^n = ${pow(n)}$, $n = ${n}$.`], data: { kind, total },
        });
      },
    },
    {
      id: 'sartli', short: 'Şartlı', title: 'Kararı verilen eleman seçenek bırakmaz',
      scene: 'kilit', setup: { k: [0, 0, 0, 0], iki: 'yok' },
      wonder: {
        say: 'Dört malzemeli pizzada karar verdin: mantar **kesin olsun**, zeytin **kesin olmasın**.',
        ask: 'Geriye kaç farklı pizza kalır?',
        options: ['4', '8', '14'], answer: 0,
        why: 'Mantar ile zeytin için seçenek kalmadı. İki serbest malzeme var: $2 \\cdot 2 = 4$.',
      },
      mission: {
        say: 'Elemana dokun: serbest → var → yok. Koşula uyan alt kümeler yanar.',
        goals: [{ text: '$a$ **bulunsun**, $b$ **bulunmasın**; diğerleri serbest kalsın.', done: (s) => s.iki === 'yok' && s.k.join('') === '1200' }, { text: '$a$ ile $b$’den **en az biri** bulunsun.', done: (s) => s.iki === 'veya' }],
        hints: ['$a$’ya bir kez, $b$’ye iki kez dokun.', 'Alttaki “a ile b” seçimini değiştir.'],
        sample: { iki: 'veya' },
      },
      story: [
        { say: 'Dört eleman da serbest: $2^4 = 16$.', set: { k: [0, 0, 0, 0], iki: 'yok' } },
        { say: '$a$ kesin var: tablonun yarısı söndü, 8 kaldı.', set: { k: [1, 0, 0, 0] } },
        { say: '$b$ kesin yok: bir yarı daha söndü. Serbest iki eleman: $2^2 = 4$.', set: { k: [1, 2, 0, 0] } },
        { say: '“$a$ veya $b$” bir kilit değil. Sönen kısma bak: ikisinin de olmadığı 4 alt küme.', set: { k: [0, 0, 0, 0], iki: 'veya' } },
        { say: 'Hepsinden onları çıkar: $16 - 4 = 12$. “Yalnız biri” ise iki durum: $4 + 4 = 8$.', set: { iki: 'biri' } },
      ],
      rule: '- “Bulunur” ya da “bulunmaz” denen her elemanı kenara ayır; kalan $k$ serbest eleman için $2^k$.\n- “$a$ veya $b$ bulunur” = hepsi − ikisinin de bulunmadıkları: $2^n - 2^{n-2}$.\n- “Yalnız biri bulunur” = iki durum: $2 \\cdot 2^{n-2}$.',
      hook: { icon: '🔒', cue: '“$a$ bulunsun, $b$ bulunmasın” denince?', line: 'Kararı verileni kenara koy, serbestleri say.', means: '$a$ girecek, $b$ girmeyecek: ikisi için seçenek kalmadı. Yalnız serbest elemanlar ikişer seçenek verir.' },
      check: (rng) => {
        const n = int(rng, 5, 7); const all = LETTERS.slice(0, n); const mix = shuffle(rng, all); const name = `$A = \\{${all.join(', ')}\\}$ kümesinin alt kümelerinin kaçında`; const kind = pick(rng, ['kilit', 'kilit', 'veya', 'biri']);
        if (kind === 'kilit') {
          const [i, o] = pick(rng, [[1, 1], [2, 1], [1, 2], [2, 0], [0, 2]]); const ins = mix.slice(0, i).sort(); const outs = mix.slice(i, i + o).sort(); const f = n - i - o;
          return quiz(rng, {
            stem: `${name} ${[ins.length ? `${letters(ins)} bulunur` : '', outs.length ? `${letters(outs)} bulunmaz` : ''].filter(Boolean).join(', ')}?`, right: pow(f), valid: (v) => v > 0,
            wrong: [[pow(n - 1), 'Kararı verilen her eleman bir kez ikiye böler.'], [pow(n) - pow(f), 'Bu, koşula uymayanların sayısı.'], [2 * f, 'Seçenekler çarpılır: $2^k$.'], [pow(f + 1), 'Serbest elemanları yeniden say.'], [pow(f) - 1, 'Boş bırakmak da bir seçenek.']],
            first: 'Kararı verilen elemanları kenara ayır.', solution: [`Kararı verilen ${i + o} eleman, serbest ${f} eleman.`, `$2^{${f}} = ${pow(f)}$.`], data: { n, ins: ins.map((x) => all.indexOf(x)), outs: outs.map((x) => all.indexOf(x)) },
          });
        }
        const two = mix.slice(0, 2).sort(); const q = pow(n - 2); const or = kind === 'veya';
        return quiz(rng, {
          stem: `${name} $${two[0]}$ ${or ? `veya $${two[1]}$` : `ile $${two[1]}$ elemanlarından **yalnız biri**`} bulunur?`, right: or ? 3 * q : 2 * q,
          wrong: [[q, or ? 'Bu, ikisinin de bulunmadıkları.' : 'İki durum var: yalnız biri ve yalnız öbürü.'], [or ? 2 * q : 3 * q, or ? 'Biri ya da öbürü ya da ikisi birden: üç durum.' : 'İkisinin birlikte bulunduklarını da saydın.'], [4 * q, 'Hiçbir koşul koymadın.'], [q + 2, null]],
          first: or ? 'Koşula uymayanları saymak daha kolay.' : 'İki durumu ayrı say.', solution: or ? [`Hepsi $2^{${n}} = ${4 * q}$, ikisi de yok $2^{${n - 2}} = ${q}$.`, `$${4 * q} - ${q} = ${3 * q}$.`] : [`Yalnız $${two[0]}$: $2^{${n - 2}} = ${q}$. Yalnız $${two[1]}$: ${q}.`, `$${q} + ${q} = ${2 * q}$.`], data: { n, two: two.map((x) => all.indexOf(x)), kind },
        });
      },
    },
    {
      id: 'esitlik', short: 'Eşit kümeler', title: 'Eşit kümede her elemanın karşıda eşi var',
      scene: 'esle', setup: { a: 1, b: 2 },
      wonder: {
        say: '$\\{a + 2,\\; 4\\} = \\{7,\\; b - 1\\}$ eşitliği veriliyor.',
        ask: '4’ün karşı kümedeki eşi hangisi?',
        options: ['7', '$b - 1$'], answer: 1,
        why: '7 zaten 4 değil. O hâlde 4, $b - 1$ olmalı: $b = 5$. Yazılış sırası önemsizdir.',
      },
      mission: {
        say: 'Sürgülerle sayıları değiştir. Eşit elemanlar birbirine bağlanır.',
        goals: [{ text: 'İki kümeyi **eşitle**.', done: equalSets }, { text: '$A$’yı **tek elemanlı** yap.', done: (s) => setA(s).length === 1 }],
        hints: ['4 ile 7 birbirine eşit olamaz; ikisine de harfli bir eş bul.', '$a + 2$ de 4 olsun.'],
        sample: { a: 2 },
      },
      story: [
        { say: 'Şimdilik hiçbir elemanın eşi yok.', set: { a: 1, b: 2 } },
        { say: '4, $B$’de de olmalı. 7 değil; demek $b - 1 = 4$, yani $b = 5$.', set: { b: 5 } },
        { say: '7, $A$’da da olmalı. 4 değil; demek $a + 2 = 7$, yani $a = 5$.', set: { a: 5 } },
        { say: 'Şimdi $\\{7, 4\\} = \\{7, 4\\}$. $\\{4, 7\\}$ diye yazılsaydı da aynı kümeydi.', set: {} },
        { say: '$a = 2$ olsaydı $\\{4, 4\\} = \\{4\\}$ olurdu: tekrar eden eleman bir kez sayılır.', set: { a: 2 } },
      ],
      rule: '- $A = B$: elemanları aynı. Sıra ve tekrar önemsiz.\n- $A \\subseteq B$ ve $B \\subseteq A$ ise $A = B$.\n- Kesin bilinen sayıdan başla; eşi karşı kümedeki harfli ifadedir.',
      hook: { icon: '🧩', cue: 'İki küme eşitse nereden başlanır?', line: 'Yalnız sayı eşini karşıda arar.', means: 'Bilinen sayı karşı kümede de bulunmalı. Oradaki sayı ona eşit değilse eşi harfli ifadedir; denklem oradan gelir.' },
      check: (rng) => {
        const [x, y, a, p, c, t] = until(rng, () => [int(rng, 2, 9), int(rng, 2, 9), pick(rng, [1, 1, 2, 3]), int(rng, -5, 5), pick(rng, [1, 1, 2]), int(rng, -5, 5)], ([x0, y0, a0, p0, c0, t0]) => p0 && t0 && a0 * x0 + p0 !== c0 * y0 + t0 && a0 * x0 + p0 > 0 && c0 * y0 + t0 > 0 && x0 !== y0);
        const [r, q] = [a * x + p, c * y + t]; const term = (k, l, m) => `${k === 1 ? '' : k}${l} ${m < 0 ? '-' : '+'} ${Math.abs(m)}`; const [L, R] = [shuffle(rng, [term(a, 'x', p), String(q)]), shuffle(rng, [String(r), term(c, 'y', t)])]; const ask = pick(rng, ['x - y', 'x \\cdot y', '2x + y']); const f = (u, v) => (ask === 'x - y' ? u - v : ask === 'x \\cdot y' ? u * v : 2 * u + v); const swap = [(q - p) / a, (r - t) / c];
        const both = rng() < 0.4; const A = `\\{${L.join(', ')}\\}`; const B = `\\{${R.join(', ')}\\}`;
        return quiz(rng, {
          stem: both ? `$A = ${A}$ ve $B = ${B}$ kümeleri için $A \\subseteq B$ ve $B \\subseteq A$ olduğuna göre $${ask}$ kaçtır?` : `$${A} = ${B}$ olduğuna göre $${ask}$ kaçtır?`, right: f(x, y),
          wrong: [[swap.every(Number.isInteger) ? f(...swap) : null, 'Sayıyı kendi kümesindeki ifadeyle eşledin; eşi karşı kümede.'], [f(y, x), '$x$ ile $y$ yer değiştirdi.'], [x + y, null], [f(x, y) + 2, null]],
          first: 'Bilinen sayının eşi karşı kümedeki harfli ifade.', solution: [...(both ? ['İki yönlü kapsama: $A = B$.'] : []), `$${term(a, 'x', p)} = ${r}$, $x = ${x}$.`, `$${term(c, 'y', t)} = ${q}$, $y = ${y}$. Sonuç ${say(f(x, y))}.`], data: { L, R, ask },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'kac-eleman', title: 'Koşulu listeye çevir', exam: 'TYT',
      see: '“$A = \\{x \\mid x \\in \\mathbb{Z},\\; x^2 < 20\\}$ kümesinin eleman sayısı…”',
      move: 'Koşulu sağlayanları tek tek yaz; 0’ı ve negatifleri unutma.',
      trap: 'Aynı değer iki kez çıkarsa bir kez sayılır.',
      make: (rng) => {
        const kind = pick(rng, ['kare', 'aralik', 'bolen', 'goruntu']);
        if (kind === 'kare') { const k = pick(rng, [5, 7, 10, 12, 16, 20, 25, 30, 36, 40, 50]); const m = Math.ceil(Math.sqrt(k)) - 1; const n = 2 * m + 1; return quiz(rng, { stem: `$A = \\{x \\mid x \\in \\mathbb{Z},\\; x^2 < ${k}\\}$ kümesinin eleman sayısı kaçtır?`, right: n, valid: (v) => v > 0, wrong: [[m, 'Negatifleri ve 0’ı da yaz.'], [m + 1, 'Negatif sayıların karesi de küçük.'], [2 * m, '0 da koşulu sağlar.'], [n + 2, `${m + 1} için $${m + 1}^2 = ${(m + 1) ** 2}$ koşulu bozar.`]], solution: [`En büyüğü ${m}: $${m}^2 = ${m * m} < ${k}$.`, `$-${m}$ ile ${m} arasında ${n} tam sayı.`], data: { kind, k } }); }
        if (kind === 'aralik') { const lo = int(rng, -7, -1); const hi = int(rng, 2, 8); const [l, r] = [rng() < 0.5, rng() < 0.5]; const n = hi - lo - 1 + l + r; return quiz(rng, { stem: `$A = \\{x \\mid x \\in \\mathbb{Z},\\; ${lo} ${l ? '\\le' : '<'} x ${r ? '\\le' : '<'} ${hi}\\}$ kümesinin eleman sayısı kaçtır?`, right: n, valid: (v) => v > 0, wrong: [[n + 1, 'Uçların işaretine yeniden bak.'], [n - 1, '0 da bir tam sayı; uçları da say.'], [hi - lo, null], [n + 2, null]], solution: [`Elemanlar: ${range(l ? lo : lo + 1, r ? hi : hi - 1).map((v) => say(v)).join(', ')}.`, `Toplam ${n} eleman.`], data: { kind, lo, hi, l, r } }); }
        if (kind === 'bolen') { const N = pick(rng, [12, 16, 18, 20, 24, 28, 30, 36, 40, 45]); const div = range(1, N).filter((d) => N % d === 0); return quiz(rng, { stem: `$A$ kümesi, ${ek(N, 'in')} pozitif tam sayı bölenlerinden oluşuyor. $A$’nın eleman sayısı kaçtır?`, right: div.length, valid: (v) => v > 0, wrong: [[div.length - 2, `1 ve ${ek(N, 'in')} kendisi de bölendir.`], [div.length - 1, null], [div.length % 2 ? null : div.length / 2, 'Çiftin iki sayısını da yaz.'], [div.length + 1, null]], solution: [`Bölenler: ${div.join(', ')}.`, `${div.length} eleman.`], data: { kind, N } }); }
        const m = int(rng, 1, 3); const h = int(rng, m, m + 2); const xs = range(-m, h); const n = new Set(xs.map((v) => v * v)).size;
        return quiz(rng, { stem: `$A = \\{${xs.join(', ')}\\}$ ve $B = \\{x^2 \\mid x \\in A\\}$ olduğuna göre $B$’nin eleman sayısı kaçtır?`, right: n, valid: (v) => v > 0, wrong: [[xs.length, 'Zıt sayıların kareleri aynı; tekrar bir kez sayılır.'], [n - 1, '0’ın karesi de bir eleman.'], [n + 1, null], [2 * n, null]], solution: [`Kareler: ${xs.map((v) => v * v).join(', ')}.`, `Tekrarlar bir kez: ${[...new Set(xs.map((v) => v * v))].sort((p, r) => p - r).join(', ')}. ${n} eleman.`], data: { kind, xs } });
      },
    },
    {
      id: 'artis', title: 'Eleman eklenince alt küme artışı', exam: 'TYT',
      see: '“Kümeye 2 eleman eklenince alt küme sayısı 48 artıyor.”',
      move: 'Eski sayı $2^n$, yeni sayı $2^k \\cdot 2^n$. Farkı yaz, $2^n$ parantezine al.',
      trap: 'Artış eski sayının $2^k$ katı değil, $2^k - 1$ katıdır.',
      make: (rng) => {
        const k = int(rng, 1, 3); const n = int(rng, 2, 6); const down = rng() < 0.3; const D = pow(n) * (pow(k) - 1);
        return quiz(rng, {
          stem: down ? `Bir kümenin ${k} elemanı çıkarılınca alt küme sayısı ${D} azalıyor. **Kalan** kümenin eleman sayısı kaçtır?` : `Bir kümeye ${k} yeni eleman eklenince alt küme sayısı ${D} artıyor. **Başlangıçtaki** eleman sayısı kaçtır?`, right: n, valid: (v) => v > 0,
          wrong: [[n + k, down ? 'Bu, çıkarmadan önceki sayı.' : 'Bu, eklendikten sonraki sayı.'], [n - 1, null], [n + 1, null], [n + 2, null]],
          solution: [`Küçük kümenin alt küme sayısı $2^n$, büyüğün ${pow(k)} katı: $${pow(k)} \\cdot 2^n - 2^n = ${D}$.`, `$${k === 1 ? '' : `${pow(k) - 1} \\cdot `}2^n = ${D}$${k === 1 ? '' : `, $2^n = ${pow(n)}$`}, $n = ${n}$.`], data: { k, D },
        });
      },
    },
    {
      id: 'en-az', title: 'En az iki elemanlı alt kümeler', exam: 'TYT',
      see: '“En az iki elemanlı kaç alt kümesi vardır?”',
      move: 'Hepsinden istenmeyenleri çıkar: boş küme 1 tane, tek elemanlı $n$ tane.',
      trap: 'Boş kümeyi çıkarmayı unutma.',
      make: (rng) => {
        const n = int(rng, 4, 8); const most = rng() < 0.3; const right = most ? n + 1 : pow(n) - 1 - n;
        return quiz(rng, {
          stem: `${n} elemanlı bir kümenin **${most ? 'en çok bir' : 'en az iki'}** elemanlı kaç alt kümesi vardır?`, right,
          wrong: most ? [[n, 'Boş küme de en çok bir elemanlıdır.'], [n + 2, null], [2 * n, null], [1, 'Tek elemanlıları da say.']] : [[pow(n) - n, 'Boş kümeyi de çıkar.'], [pow(n) - 1, 'Tek elemanlıları da çıkar.'], [pow(n) - 2, null], [pow(n), 'Hiçbirini çıkarmadın.']],
          solution: most ? [`Boş küme 1 tane, tek elemanlı ${n} tane.`, `$1 + ${n} = ${n + 1}$.`] : [`Hepsi $2^{${n}} = ${pow(n)}$.`, `Boş küme 1, tek elemanlı ${n}: $${pow(n)} - 1 - ${n} = ${right}$.`], data: { n, most },
        });
      },
    },
    {
      id: 'arada', title: 'İki küme arasında kalan $X$', exam: 'TYT',
      see: '“$A \\subseteq X \\subseteq B$ koşulunu sağlayan kaç $X$ kümesi vardır?”',
      move: '$A$’nın elemanları kesin var. Serbest olanlar yalnız $B$’de fazladan duranlar.',
      trap: '$X = A$ ve $X = B$ de olur; çıkarma.',
      make: (rng) => {
        const b = int(rng, 5, 8); const a = int(rng, 1, 3); const B = range(1, b); const A = shuffle(rng, B).slice(0, a).sort((x, y) => x - y); const f = b - a;
        return quiz(rng, {
          stem: `$A = \\{${A.join(', ')}\\}$ ve $B = \\{${B.join(', ')}\\}$ olmak üzere $A \\subseteq X \\subseteq B$ koşulunu sağlayan kaç $X$ kümesi vardır?`, right: pow(f),
          wrong: [[pow(b), '$A$’nın elemanları $X$’te kesin var; onlar serbest değil.'], [pow(f) - 2, '$X = A$ ve $X = B$ de koşula uyar.'], [pow(f) - 1, '$X = A$ da koşula uyar.'], [f, 'Her serbest eleman iki seçenek verir.'], [pow(a), null]],
          solution: [`Kesin olanlar: ${A.join(', ')}. Serbest olan ${f} eleman: ${B.filter((x) => !A.includes(x)).join(', ')}.`, `$2^{${f}} = ${pow(f)}$.`], data: { A, B },
        });
      },
    },
    {
      id: 'cift', title: 'Tersini say: en az bir çift sayı', exam: 'TYT',
      see: '“Elemanları çarpımı **çift** olan kaç alt kümesi vardır?”',
      move: 'Çarpım çift demek, en az bir çift sayı var demek. Yalnız teklerden kurulanları çıkar.',
      trap: 'Boş küme yalnız teklerden kurulanların içindedir; ayrıca çıkarılmaz.',
      make: (rng) => {
        const S = until(rng, () => shuffle(rng, range(1, 9)).slice(0, int(rng, 5, 7)).sort((x, y) => x - y), (l) => l.filter((x) => x % 2).length >= 2 && l.filter((x) => x % 2 === 0).length >= 2); const n = S.length; const o = S.filter((x) => x % 2).length; const right = pow(n) - pow(o); const word = rng() < 0.5;
        return quiz(rng, {
          stem: `$A = \\{${S.join(', ')}\\}$ kümesinin ${word ? 'elemanları çarpımı **çift sayı** olan' : '**en az bir çift sayı** içeren'} kaç alt kümesi vardır?`, right,
          wrong: [[pow(o), 'Bunlar yalnız tek sayılardan kurulanlar.'], [pow(n - o), 'Tek sayılar da serbestçe girebilir.'], [pow(n) - pow(n - o), 'Çıkarılacak olan, yalnız teklerden kurulanlar.'], [right - 1, 'Boş küme zaten çıkarıldı.'], [right + 1, null]],
          solution: [`Hepsi $2^{${n}} = ${pow(n)}$. Yalnız teklerden ($${S.filter((x) => x % 2).join(', ')}$): $2^{${o}} = ${pow(o)}$.`, `$${pow(n)} - ${pow(o)} = ${right}$.`], data: { S },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0759', stop: 'eleman', first: 'Önce $X$’in harflerini tekrarsız yaz; I ile İ farklı harflerdir.' },
    { code: 'TYT-0758', stop: 'esitlik', first: 'Bilinen ortak elemanları yaz, sonra $a$ için olabilecek eşleri tek tek dene.' },
    { code: 'TYT-0756', first: 'Görünen rakamları kümelere yerleştir; kesişimdeki rakamlar iki kümede de var.' },
  ],
};
