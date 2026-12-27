import { coef, int, pick, quiz, range, rat, say, shuffle, signed, tex, until } from '../make.js';

/** Grafik ve eşleme sahnelerinin tabanları. */
export const BASES = [rat(1, 4), rat(1, 3), rat(1, 2), rat(1), rat(2), rat(3), rat(4)];
/** Kesir tabanın tam sayı kuvveti. */
export const power = ({ n, d }, k) => (k >= 0 ? rat(n ** k, d ** k) : rat(d ** -k, n ** -k));
/** Kuvvet yazımı: kesirli taban paranteze girer. */
export const pow = (base, e) => `${/dfrac|-/.test(base) ? `\\left(${base}\\right)` : base}^{${e}}`;
/** Bir saatte b katına çıkanın, saatin n'de birindeki katı. */
export const part = (b, n) => { const k = Math.round(b ** (1 / n)); return k ** n === b ? k : b ** (1 / n); };
/** Karo sahnesinde tabana göre en büyük k. */
export const MOST = { 2: 5, 3: 3, 5: 2 };
/** Kaydırma, sıralama ve tur sahnelerinin tabanları. */
export const SHIFT = [rat(1, 2), rat(2), rat(3)];
export const RACE = [rat(1, 4), rat(1, 2), rat(3, 2), rat(2), rat(3), rat(4)];
export const LAP = [rat(1, 2), rat(2), rat(3)];
/** Faizin yılda işleme sayısı. */
export const TIMES = [1, 2, 4, 12, 52, 365];
export const grow = (n) => (1 + 1 / n) ** n;

const val = (r) => (r.d === 1 ? r.n : r);
const total = (L) => L.reduce((s, x) => s + x, 0);
const lin = (p, q, v = 'x') => `${coef(p, v)}${q ? ` ${signed(q)}` : ''}`;
/** Katsayılı kuvvet terimi: 6·2^x, 1 ise yalnız 2^x. */
const times = (k, body) => (Math.abs(k) === 1 ? body : `${Math.abs(k)} \\cdot ${body}`);
const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((o) => `$${o.map((i) => 'abc'[i]).join(' < ')}$`);
const E_FORMS = [[-3, '\\left(\\dfrac{1}{e}\\right)^3'], [-2, 'e^{-2}'], [-1, '\\dfrac{1}{e}'], [-0.5, '\\dfrac{1}{\\sqrt{e}}'], [0, '1'], [0.5, '\\sqrt{e}'], [1, 'e'], [2, '\\left(\\dfrac{1}{e}\\right)^{-2}'], [3, 'e^3']];
/** Bileşik faiz sorusu: dönem oranı kata çevrilir, dönem sayısı üsse yazılır. */
const interest = (rng) => {
  const [r, per, t, A] = until(rng, () => [...pick(rng, [[10, 1, 2], [10, 1, 3], [20, 1, 2], [20, 1, 3], [50, 1, 2], [50, 1, 3], [20, 2, 1], [40, 2, 1], [100, 2, 1], [40, 4, 1], [20, 2, 1.5], [40, 2, 1.5]]), pick(rng, [1000, 2000, 4000, 5000, 10000])], ([a, b, c, d]) => Number.isInteger(Number((d * (1 + a / b / 100) ** (b * c)).toFixed(6)))); const N = per * t; const rate = r / per; const end = (k, n) => Number((A * (1 + k / 100) ** n).toFixed(4)); const right = end(rate, N); const time = t === 1.5 ? '18 ay' : `${t} yıl`;
  return quiz(rng, { stem: `${A} lira, yıllık %${r} bileşik faizle yatırılıyor. Faiz ${per === 1 ? 'yılda bir' : per === 2 ? '6 ayda bir' : '3 ayda bir'} işletiliyor. ${time} sonra hesapta kaç lira olur?`, right, valid: (v) => v > A && Number.isInteger(v), wrong: [[A * (1 + (r * t) / 100), 'Basit faiz: faizin faizi unutulmuş.'], [per > 1 ? end(r, N) : null, 'Her dönemde yıllık oranın tamamı verilmiş.'], [per > 1 && t === 1 ? end(r, 1) : end(rate, N + 1), per > 1 && t === 1 ? 'Faiz yılda bir işletilmiş.' : 'Bir dönem fazla sayılmış.'], [right + A / 100, null], [right + A / 10, null], [right - A / 100, null]], step: A / 100, first: `Her dönemde kat: $1 + \\dfrac{${rate}}{100}$. Kaç dönem var?`, solution: [`Dönem oranı %${rate}, dönem sayısı ${N}.`, `$${A} \\cdot ${tex(1 + rate / 100)}^{${N}} = ${tex(right)}$ lira.`], data: { kind: 'faiz', A, r, per, N } });
};

export default {
  id: 'ustel-fonksiyon',
  scenes: {
    adim: { title: 'Saati parçalara böl', initial: { b: 4, n: 1 } },
    egri: { title: 'Tabanı seç, eğride yürü', initial: { t: 4, x: 1 }, smooth: ['x'] },
    esle: { title: 'Üsten değere giden yollar', initial: { t: 4, m: 1, n: 3 } },
    karo: { title: 'Kuvveti karo say', initial: { b: 2, k: 1, e: 0 } },
    faiz: { title: '1 lira bir yılda', initial: { n: 0 } },
    kay: { title: 'Kaydırılmış üstel eğri', initial: { t: 1, h: 0, k: 0 }, smooth: ['h', 'k'] },
    sira: { title: 'Kimin tabanı büyük?', initial: { a: 3, b: 4, c: 1, d: false } },
    kesit: { title: 'Kök eğriye değiyor mu?', initial: { b: 2, p: 2, q: 4 }, smooth: ['p', 'q'] },
    tur: { title: 'Kaç tur döndü?', initial: { k: 1, T: 3, n: 0, h: 0 }, smooth: ['n'] },
  },
  stops: [
    {
      id: 'kat', short: 'Aynı kat', title: 'Eşit sürede hep aynı kat',
      scene: 'adim', setup: { b: 4, n: 1 },
      wonder: {
        say: 'Bir bakteri kolonisi her saat **4 katına** çıkıyor.',
        ask: 'Yarım saatte kaç katına çıkar?',
        options: ['2', '2,5', '3'], answer: 0,
        why: 'İki yarım saat art arda gelir. Yarım saatin katı $k$ ise $k \\cdot k = 4$, yani $k = 2$.',
      },
      mission: {
        say: 'Saati eşit parçalara böl. Her parçada aynı katla çarpılıyor.',
        goals: [{ text: 'Yarım saatin katı **3** olsun.', done: (s) => s.b === 9 && s.n === 2 }, { text: 'Saat 3 parçaya bölünsün, her parçanın katı **2** olsun.', done: (s) => s.b === 8 && s.n === 3 }],
        hints: ['Yarım saat iki kez: $3 \\cdot 3$ kaç eder?', '$2 \\cdot 2 \\cdot 2$, bir saatin katı.'],
        sample: { b: 8, n: 3 },
      },
      story: [
        { say: 'Saatte 16 katına çıkan koloniye 15 dakikada bir bakalım: 1, 2, 4, 8, 16.', set: { b: 16, n: 4 } },
        { say: 'Farklar 1, 2, 4, 8: eşit değil. **Oran** hep 2. Üstel büyüme bu: eşit adımda aynı kat.', set: {} },
        { say: 'Yarım saatin katı: $k \\cdot k = 16$, $k = 4$. Bunu $16^{\\frac{1}{2}}$ diye yazıyoruz.', set: { n: 2 } },
        { say: 'Kesikli doğru eşit **ekleyen** büyüme: yarıda 8,5. İki kez 8,5 kat ise 72 eder, 16 değil.', set: {} },
        { say: '$t$ saatte kat $16^t$. $t$ eksi de olur: bir saat **önce** şimdinin $16^{-1} = \\dfrac{1}{16}$’i vardı.', set: { n: 4 } },
      ],
      rule: '$f(x) = a^x$: her 1 adımda $a$ ile çarp.\n\n- $a^{x + y} = a^x \\cdot a^y$: süreler toplanır, katlar **çarpılır**.\n- $a^{\\frac{1}{n}}$: adımı $n$ eşit parçaya bölünce bir parçanın katı.\n- $a^{-x} = \\dfrac{1}{a^x}$: geri gitmek bölmektir.',
      hook: { icon: '🦠', cue: 'Üstel büyümeyi doğrusaldan nasıl ayırırsın?', line: 'Doğrusal ekler, üstel katlar.', means: 'Eşit adımlarda **fark** sabitse doğrusal, **oran** sabitse üstel. Yarım adımda artışın yarısı değil, katın karekökü gelir.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const [B, n, k] = pick(rng, [[4, 2, 2], [9, 2, 3], [8, 3, 2], [16, 2, 4], [16, 4, 2], [27, 3, 3], [25, 2, 5], [81, 4, 3], [64, 3, 4]]); const j = pick(rng, range(1, 2 * n + 1).filter((v) => v % n && k ** v < 1000)); const right = k ** j; const half = (v) => (Number.isInteger(2 * v) ? v : null); const min = 60 / n;
          return quiz(rng, { stem: `Bir koloni her saat **${B} katına** çıkıyor. ${min * j} dakikada kaç katına çıkar?`, right, valid: (v) => v > 1, wrong: [[half(1 + ((B - 1) * j) / n), 'Eşit **artış** varsayılmış; eşit olan kattır.'], [half((B * j) / n), 'Kat süreyle orantılı değildir.'], [k * j, 'Katlar toplanmaz, çarpılır.'], [k ** (j + 1), null], [2 * right, null], [B, null]], first: `${min} dakikanın katına $k$ de: $k^{${n}} = ${B}$.`, solution: [`$k^{${n}} = ${B}$, $k = ${k}$: her ${min} dakikada ${k} kat.`, `${min * j} dakikada bu ${j} kez olur: ${j > 1 ? `$${k}^{${j}} = ${right}$` : `${k} kat`}.`], data: { kind: 'sure', B, j, n } });
        }
        const [i, j] = pick(rng, [[1, 1], [1, -1], [2, 1], [2, -1], [1, 2]]); const [u, v] = until(rng, () => [int(rng, 2, 9), int(rng, 2, 6)], ([a, b]) => a !== b); const R = rat(u ** i * (j > 0 ? v ** j : 1), j < 0 ? v : 1); const arg = `${coef(i, 'm')} ${j < 0 ? '-' : '+'} ${coef(Math.abs(j), 'n')}`;
        return quiz(rng, { stem: `$f(x) = a^x$ fonksiyonunda $f(m) = ${u}$ ve $f(n) = ${v}$ ise $f(${arg})$ kaçtır?`, right: val(R), valid: (x) => x > 0, wrong: [[i * u + j * v, 'Üsler toplanınca değerler toplanmaz, **çarpılır**.'], [val(rat(i * u * (j > 0 ? j * v : 1), j < 0 ? v : 1)), i > 1 || j > 1 ? 'Üssün katı değerin kuvveti olur, katı değil.' : null], [val(rat(R.n * 2, R.d)), null], [val(rat(R.n + 1, R.d)), null], [val(rat(R.n, R.d * 2)), null], [val(rat(R.n + 2, R.d)), null]], first: '$a^{m+n} = a^m \\cdot a^n$, $a^{2m} = (a^m)^2$.', solution: [`$f(${arg}) = ${i > 1 ? `f(m)^${i}` : 'f(m)'} ${j < 0 ? '\\div' : '\\cdot'} ${Math.abs(j) > 1 ? `f(n)^${j}` : 'f(n)'}$.`, `$${i > 1 ? `${u}^${i}` : u} ${j < 0 ? '\\div' : '\\cdot'} ${Math.abs(j) > 1 ? `${v}^${j}` : v} = ${tex(val(R))}$.`], data: { kind: 'kural', u, v, i, j } });
      },
    },
    {
      id: 'taban', short: 'Taban ve grafik', title: 'Taban 1’in hangi yanında?',
      scene: 'egri', setup: { t: 4, x: 1 },
      wonder: {
        say: '$y = 2^x$ eğrisi sola gittikçe alçalıyor: $1, \\dfrac{1}{2}, \\dfrac{1}{4}, …$',
        ask: '$x$ eksenini nerede keser?',
        options: ['$x = 0$’da', '$x = -100$ dolaylarında', 'Hiçbir yerde'], answer: 2,
        why: '$2^{-100} = \\dfrac{1}{2^{100}}$: çok küçük ama artı. Yarıya bölmek hiçbir zaman sıfır yapmaz.',
      },
      mission: {
        say: 'Tabanı ve $x$’i değiştir. Nokta eğrinin üstünde yürüyor.',
        goals: [{ text: 'Nokta **(2, 9)** olsun.', done: (s) => s.t === 5 && s.x === 2 }, { text: 'Eğri sağa doğru **alçalsın**, nokta **(−2, 4)** olsun.', done: (s) => s.t === 2 && s.x === -2 }],
        hints: ['Hangi sayının karesi 9?', 'Taban 1’den küçük olmalı: $a^{-2} = 4$.'],
        sample: { t: 2, x: -2 },
      },
      story: [
        { say: 'Taban 2: her adımda iki kat. Eğri sağa doğru yükselir.', set: { t: 4, x: 3 } },
        { say: '$x = 0$’da değer 1. Taban ne olursa olsun $a^0 = 1$: eğri hep (0, 1)’den geçer.', set: { x: 0 } },
        { say: 'Sola her adımda 2’ye bölünür: $\\dfrac{1}{2}, \\dfrac{1}{4}, \\dfrac{1}{8}$. Sıfıra yaklaşır, varmaz.', set: { x: -3 } },
        { say: 'Taban $\\dfrac{1}{2}$: her adımda yarıya iner. $\\left(\\dfrac{1}{2}\\right)^x = 2^{-x}$; soluk eğrinin $y$ eksenindeki aynası.', set: { t: 2, x: -2 } },
        { say: 'Taban 1 olsa hep 1 çıkar. Eksi olsa $(-4)^{\\frac{1}{2}}$ gerçek sayı olmaz. Bu yüzden $a > 0$ ve $a \\neq 1$.', set: { t: 3, x: 1 } },
      ],
      rule: '$f(x) = a^x$, $a > 0$, $a \\neq 1$.\n\n- $a > 1$: **artan**. $0 < a < 1$: **azalan**.\n- Hep $(0, 1)$’den geçer.\n- Sonuç her zaman **pozitif**; $x$ ekseni yatay asimptot.\n- $\\left(\\dfrac{1}{a}\\right)^x = a^{-x}$: $y$ eksenine göre ayna.',
      hook: { icon: '🛝', cue: '$a^x$ ne zaman artan, ne zaman azalan?', line: 'Taban 1’i geçtiyse merdiven, geçmediyse kaydırak.', means: 'Her adımda $a$ ile çarpıyorsun. 1’den büyükle çarpmak büyütür, 1’den küçük pozitifle çarpmak küçültür. Sıfıra ise hiç inmez.' },
      check: (rng) => {
        const s = pick(rng, [1, 1, -1]); const v = int(rng, 4, 9); const u = s > 0 ? pick(rng, [-4, -3, -2, -1, 1, 2, 3, 4, 5, 6]) : int(rng, 3, 12); const inner = s > 0 ? `m ${signed(u)}` : `${u} - m`; const base = (m) => (s * m + u) / v; const all = range(-40, 40); const ask = pick(rng, ['say', 'toplam', 'uc']); const f = `$f(x) = \\left(\\dfrac{${inner}}{${v}}\\right)^x$`; const data = { s, u, v, ask };
        if (ask === 'uc') { const M = all.filter((m) => base(m) > 1); const right = s > 0 ? M[0] : M.at(-1); return quiz(rng, { stem: `${f} **artan** bir üstel fonksiyon olduğuna göre, $m$ **en ${s > 0 ? 'az' : 'çok'}** hangi tam sayı olabilir?`, right, wrong: [[right - s, 'Burada taban 1: fonksiyon sabit.'], [s > 0 ? 1 - u : u - 1, 'Taban yalnız pozitif olsun denmiş; 1’den büyük olmalı.'], [right + s, null], [right + 2 * s, null]], first: 'Artan: taban 1’den büyük.', solution: [`$\\dfrac{${inner}}{${v}} > 1$, yani $${inner} > ${v}$.`, `$m ${s > 0 ? '>' : '<'} ${s * (v - u)}$: ${s > 0 ? 'en küçük' : 'en büyük'} tam sayı ${say(right)}.`], data }); }
        const M = all.filter((m) => base(m) > 0 && base(m) < 1); const ends = all.filter((m) => base(m) >= 0 && base(m) <= 1); const of = (L) => (ask === 'say' ? L.length : total(L)); const right = of(M);
        return quiz(rng, { stem: `${f} **azalan** bir üstel fonksiyon olduğuna göre, ${ask === 'say' ? '$m$ kaç farklı **tam sayı** değeri alabilir' : '$m$’nin alabileceği **tam sayı** değerlerinin toplamı kaçtır'}?`, right, valid: ask === 'say' ? (x) => x > 0 : undefined, wrong: [[of(ends.filter((m) => base(m) > 0)), 'Taban 1 olursa fonksiyon sabit, azalan değil.'], [of(ends), 'Taban 0 da 1 de olamaz.'], [of(ends.filter((m) => base(m) < 1)), 'Taban 0 olamaz.'], [of(M.slice(1)), null], [of(M.slice(0, -1)), null]], first: 'Azalan: taban 0 ile 1 arasında.', solution: [`$0 < \\dfrac{${inner}}{${v}} < 1$, yani $0 < ${inner} < ${v}$.`, `$m$: ${M.map((m) => say(m)).join(', ')}. ${ask === 'say' ? `${M.length} değer.` : `Toplam ${say(right)}.`}`], data });
      },
    },
    {
      id: 'yaris', short: 'Karşılaştır', title: 'Üsler yarışınca kim önde?',
      scene: 'esle', setup: { t: 4, m: 1, n: 3 },
      wonder: {
        say: 'İki sayı: $\\left(\\dfrac{1}{2}\\right)^{10}$ ve $\\left(\\dfrac{1}{2}\\right)^{3}$.',
        ask: 'Hangisi daha büyük?',
        options: ['$\\left(\\dfrac{1}{2}\\right)^{10}$', '$\\left(\\dfrac{1}{2}\\right)^{3}$', 'Eşitler'], answer: 1,
        why: 'Her çarpışta yarıya iner. 10 kez yarılanan, 3 kez yarılanandan küçüktür: $\\dfrac{1}{1024} < \\dfrac{1}{8}$.',
      },
      mission: {
        say: 'Altta üsler, üstte değerler. Çizgiler her üssü kendi değerine bağlıyor.',
        goals: [{ text: 'Kırmızının üssü büyük, değeri **küçük** olsun.', done: (s) => s.t < 3 && s.n > s.m }, { text: 'Üsler **farklı**, değerler **eşit** olsun.', done: (s) => s.t === 3 && s.n !== s.m }],
        hints: ['Taban 1’den küçük olunca yollar çaprazlanır.', 'Hangi sayıyla çarpmak hiçbir şeyi değiştirmez?'],
        sample: { t: 3, m: 1, n: 3 },
      },
      story: [
        { say: 'Taban 2: büyük üs, büyük değer. Yollar kesişmez.', set: { t: 4, m: -1, n: 2 } },
        { say: 'Taban $\\dfrac{1}{2}$: yollar çaprazlandı. Büyük üs artık küçük değere gidiyor; eşitsizlik **yön değiştirir**.', set: { t: 2 } },
        { say: 'İki tabanda da her değere tek üs gidiyor. $2^x = 2^5$ ise $x = 5$; başka yol yok.', set: { t: 4, m: 2, n: 2 } },
        { say: 'Tabanlar farklıysa önce aynı tabana çevir: $4^x = 8$, $2^{2x} = 2^3$, $x = \\dfrac{3}{2}$.', set: {} },
        { say: 'Taban 1’de bütün yollar 1’e çıkar. $1^1 = 1^3$ ama $1 \\neq 3$: burada üsleri eşitleyemezsin.', set: { t: 3, m: 1, n: 3 } },
      ],
      rule: 'Önce tabanları eşitle.\n\n- $a^m = a^n \\Rightarrow m = n$ ($a > 0$, $a \\neq 1$)\n- $a > 1$: $a^m < a^n \\Rightarrow m < n$\n- $0 < a < 1$: $a^m < a^n \\Rightarrow m > n$, yön **değişir**.',
      hook: { icon: '🔀', cue: 'Üstel eşitsizlikte yön ne zaman değişir?', line: 'Taban 1’den küçükse yollar çaprazlanır.', means: 'Üs büyüdükçe değer küçülür. Emin olamazsan tabanı ters çevir: $\\left(\\dfrac{1}{2}\\right)^x = 2^{-x}$. Artık taban 1’den büyük, yön aynı kalır.' },
      check: (rng) => {
        const flip = rng() < 0.7; const strict = rng() < 0.5; const [b, p, q, r] = until(rng, () => [pick(rng, [2, 3, 5]), int(rng, 1, 3), int(rng, -7, 7), int(rng, -4, 4)], ([a, i, j, k]) => j && k && a ** Math.abs(k) < 300 && (k - j) / i > 1.4 && (k - j) / i < 11); const a = flip ? rat(1, b) : rat(b); const v = power(a, r); const ask = pick(rng, ['say', 'uc']); const X = range(-20, 20).filter((x) => (strict ? p * x + q < r : p * x + q <= r)); const of = (L) => (ask === 'say' ? L.filter((x) => x > 0).length : L.at(-1)); const right = of(X); const rel = flip ? (strict ? '>' : '\\ge') : strict ? '<' : '\\le';
        return quiz(rng, { stem: `$${pow(tex(a), lin(p, q))} ${rel} ${tex(v)}$ eşitsizliğini sağlayan ${ask === 'say' ? 'kaç farklı **pozitif tam sayı** $x$ vardır' : '**en büyük tam sayı** $x$ kaçtır'}?`, right, valid: ask === 'say' ? (x) => x >= 0 : undefined, wrong: [[of(range(-20, 20).filter((x) => (strict ? p * x + q <= r : p * x + q < r))), strict ? 'Eşitlik dahil değil.' : 'Eşitlik de dahil.'], [of(range(-20, 20).filter((x) => p * x + q < -r)), 'Sağ yanın üssünde işaret hatası.'], [right + 2, null], [right - 1, null], [right + 1, null]], first: `$${tex(v)} = ${pow(tex(a), r)}$ yaz.`, solution: [`$${pow(tex(a), lin(p, q))} ${rel} ${pow(tex(a), r)}$.`, `Taban ${flip ? '1’den küçük, yön **değişir**' : '1’den büyük, yön aynı'}: $${lin(p, q)} ${strict ? '<' : '\\le'} ${r}$, $x ${strict ? '<' : '\\le'} ${tex(rat(r - q, p))}$.`], data: { a: [a.n, a.d], p, q, v: [v.n, v.d], rel, ask } });
      },
    },
    {
      id: 'parantez', short: 'Ortak parantez', title: 'En küçük kuvveti karo say',
      scene: 'karo', setup: { b: 2, k: 1, e: 0 },
      wonder: {
        say: 'İfade: $2^{x+3} - 2^x$.',
        ask: 'Geriye kaç tane $2^x$ kalır?',
        options: ['3', '7', '8'], answer: 1,
        why: '$2^{x+3} = 2^3 \\cdot 2^x$, yani 8 tane $2^x$. Biri çıkınca 7 kalır. Çıkarmada üsler birleşmez.',
      },
      mission: {
        say: 'Bir karo $a^x$. $a^{x+k}$ kaç karo eder, bir karo ekleyip çıkarınca ne olur?',
        goals: [{ text: 'Taban 3 ile sonuç **8 karo** olsun.', done: (s) => s.b === 3 && s.k === 2 && s.e === -1 }, { text: 'Taban 2 ile sonuç **9 karo** olsun.', done: (s) => s.b === 2 && s.k === 3 && s.e === 1 }],
        hints: ['$3^2 = 9$ karodan birini çıkar.', '8 karoya bir tane ekle.'],
        sample: { b: 2, k: 3, e: 1 },
      },
      story: [
        { say: 'Bir karo $2^x$ olsun. Üs 1 artınca karo sayısı 2 katına çıkar: $2^{x+2}$, 4 karo.', set: { b: 2, k: 2, e: 0 } },
        { say: '$2^{x+3}$: 8 karo. Demek ki $2^{x+3} = 8 \\cdot 2^x$.', set: { k: 3 } },
        { say: 'Bir karo çıkar: $2^{x+3} - 2^x = 7 \\cdot 2^x$.', set: { e: -1 } },
        { say: '$3^{x+1} - 3^{x-1}$’de karo, **en küçük** kuvvet: $3^{x-1}$. Büyük olan 9 karo; biri gidince $8 \\cdot 3^{x-1}$.', set: { b: 3, k: 2, e: -1 } },
        { say: '$2^{x+3} + 2^x = 9 \\cdot 2^x$. Bu, $3^y \\cdot 2^5$’e eşitse ($x$, $y$ tam sayı) her asal kendi üssüyle eşleşir: $y = 2$, $x = 5$.', set: { b: 2, k: 3, e: 1 } },
      ],
      rule: 'Toplama ve çıkarmada üsler birleşmez. **En küçük kuvveti** paranteze al:\n\n$a^{x+2} - a^x = a^x(a^2 - 1)$\n\nSonra asal tabanları karşılaştır: $2^y \\cdot 3^m = 2^3 \\cdot 3^5$ ve üsler tam sayıysa $y = 3$, $m = 5$.',
      hook: { icon: '🧱', cue: '$3^{x+2} - 3^x$’i nasıl sadeleştirirsin?', line: 'Aynı karodan kaç tane var, onu say.', means: 'En küçük kuvvet karon olsun. Büyük kuvvet o karodan $3^2 = 9$ tane. Dokuzdan bir çıkar, 8 karo: $8 \\cdot 3^x$.' },
      check: (rng) => {
        const [b, T, x, f, low] = until(rng, () => { const a = pick(rng, [2, 3, 5]); const L = pick(rng, [[[2, 1], [0, -1]], [[1, 1], [0, 1]], [[1, 1], [0, 1], [-1, 1]], [[3, 1], [0, -1]], [[2, 1], [1, -1]], [[1, 1], [-1, -1]], [[2, 1], [0, 1]]]); const m = Math.min(...L.map(([o]) => o)); return [a, L, int(rng, 1, 6), total(L.map(([o, s]) => s * a ** (o - m))), m]; }, ([a, , y, g, m]) => y + m >= 1 && g * a ** (y + m) <= 3200); const N = f * b ** (x + low); const src = T.map(([o, s], i) => `${i ? (s < 0 ? ' - ' : ' + ') : ''}${b}^{${lin(1, o)}}`).join(''); const least = `${b}^{${lin(1, low)}}`;
        return quiz(rng, { stem: `$${src} = ${N}$ olduğuna göre, $x$ kaçtır?`, right: x, wrong: [[low ? x + low : null, `Bu, $${least}$ kuvvetinin üssü.`], [x + 1, null], [x - 1, null], [x + 2, null], [2 * x, null]], first: `En küçük kuvvet $${least}$; onu karo say.`, solution: [`Sol yan $${f} \\cdot ${least}$.`, `$${least} = ${N} \\div ${f} = ${b ** (x + low)} = ${b}^{${x + low}}$, $x = ${x}$.`], data: { src, N } });
      },
    },
    {
      id: 'e', short: 'e sayısı', title: 'Faiz hiç durmadan işlerse',
      scene: 'faiz', setup: { n: 0 },
      wonder: {
        say: '1 liran var, yıllık faiz %100. Yılda bir işlerse yıl sonunda 2 lira. Banka faizi **her saniye** işletmeyi öneriyor.',
        ask: 'Yıl sonunda yaklaşık kaç liran olur?',
        options: ['2,72', '10', 'Sınırsız büyür'], answer: 0,
        why: 'Faiz sıklaştıkça tutar artar ama bir tavana dayanır: $e \\approx 2{,}718$.',
      },
      mission: {
        say: 'Faizi yılda daha sık işlet. Tutar tavana ne kadar yaklaşıyor?',
        goals: [{ text: 'Yıl sonunda **2,6 lirayı** geç.', done: (s) => grow(TIMES[s.n]) > 2.6 }, { text: '**2,71 lirayı** geç.', done: (s) => grow(TIMES[s.n]) > 2.71 }],
        hints: ['Ayda bir işlet.', 'Her gün işlet.'],
        sample: { n: 5 },
      },
      story: [
        { say: 'Yılda bir kez: 1 lira 2 lira oldu.', set: { n: 0 } },
        { say: 'Altı ayda bir %50: $1{,}5 \\cdot 1{,}5 = 2{,}25$. İlk yarının faizi de faiz kazandı.', set: { n: 1 } },
        { say: 'Ayda bir: $\\left(1 + \\dfrac{1}{12}\\right)^{12} \\approx 2{,}61$.', set: { n: 3 } },
        { say: 'Her gün: yaklaşık 2,715. Artış gitgide küçülüyor.', set: { n: 5 } },
        { say: '$n$ büyüdükçe $\\left(1 + \\dfrac{1}{n}\\right)^n$ hep artar ama $e = 2{,}71828…$ sayısını geçmez. $e^x$, tabanı bu sayı olan üstel fonksiyon.', set: {} },
      ],
      rule: '$e = 2{,}718…$; $\\pi$ gibi irrasyonel bir sayı.\n\n- $2 < e < 3$, öyleyse $e^x$ **artan**.\n- $e^0 = 1$, $e^x > 0$; bütün üs kuralları geçerli.\n- Yıllık oran $r$, faiz yılda $n$ kez işlerse bir yılın katı $\\left(1 + \\dfrac{r}{n}\\right)^n$.',
      hook: { icon: '🏦', cue: '$e$ sayısı nereden çıkar?', line: 'Faiz hiç uyumazsa 1 lira 2,72 olur.', means: 'Yılda %100 faizi ne kadar sık işletirsen işlet, $\\left(1 + \\dfrac{1}{n}\\right)^n$ en çok $e$’ye yaklaşır. $e$ bu yüzden kesintisiz büyümenin tabanıdır.' },
      check: (rng) => {
        if (rng() < 0.35) {
          const L = until(rng, () => shuffle(rng, E_FORMS).slice(0, 3), (l) => l.some(([, t]) => t.includes('dfrac{1}{e}') || t.includes('-'))); const at = [0, 1, 2].sort((i, j) => L[i][0] - L[j][0]); const text = (o) => `$${o.map((i) => 'abc'[i]).join(' < ')}$`; const right = text(at);
          return quiz(rng, { stem: `$a = ${L[0][1]}$, $b = ${L[1][1]}$, $c = ${L[2][1]}$ sayılarının sıralaması hangisidir?`, right, wrong: [[text([...at].reverse()), '$e > 1$: büyük üs, büyük değer.'], ...shuffle(rng, ORDERS).map((o) => [o, null])], first: 'Hepsini $e$’nin kuvveti olarak yaz; $e > 1$.', solution: [`Üsler sırayla: ${L.map(([x]) => say(x)).join('; ')}.`, `$e^x$ artan; sıralama ${right}.`], data: { kind: 'sirala', L: L.map(([, t]) => t) } });
        }
        return interest(rng);
      },
    },
  ],
  patterns: [
    {
      id: 'taban-esitle', title: 'Tabanları eşitle', exam: 'AYT',
      see: '“$9^{x+1} = 27^{x-1}$ olduğuna göre, $x$ kaçtır?”',
      move: 'İki yanı aynı asal tabana çevir, üsleri eşitle.',
      trap: 'Üssü yalnız ilk terime dağıtmak: $9^{x+1} = 3^{2x+2}$, $3^{2x+1}$ değil.',
      make: (rng) => {
        const [b, i, j, p, q, r, s, x] = until(rng, () => { const a = pick(rng, [2, 3, 5]); const top = a === 2 ? 4 : a === 3 ? 3 : 2; const [u, v] = [pick(rng, [-1, ...range(1, top)]), pick(rng, range(1, top))]; const [k, l, m, y] = [int(rng, 1, 3), int(rng, -5, 5), int(rng, 0, 2), int(rng, -5, 8)]; const n = (u * (k * y + l) - v * m * y) / v; return [a, u, v, k, l, m, n, y]; }, ([, u, v, k, l, m, n, y]) => u !== v && l && Number.isInteger(n) && n && Math.abs(n) < 10 && y && u * k !== v * m); const word = (e, a, c) => pow(e < 0 ? `\\dfrac{1}{${b}}` : String(b ** e), a ? lin(a, c) : c); const [L, R] = [word(i, p, q), word(j, r, s)]; const whole = (v) => (Number.isInteger(v) ? v : null); const same = (e, a, c) => (!a ? tex(e * c) : e === 1 ? lin(a, c) : `${e < 0 ? '-' : e}(${lin(a, c)})`);
        return quiz(rng, { stem: `$${L} = ${R}$ olduğuna göre, $x$ kaçtır?`, right: x, wrong: [[whole((s - q) / (i * p - j * r)), 'Taban kuvveti yalnız $x$’li terime dağıtılmış.'], [p !== r ? whole((s - q) / (p - r)) : null, 'Tabanlar eşitlenmeden üsler eşitlenmiş.'], [-x, 'İşaret hatası.'], [x + 1, null], [x - 1, null]], first: `İki yanı ${b} tabanında yaz.`, solution: [`$${b}^{${same(i, p, q)}} = ${b}^{${same(j, r, s)}}$.`, `$${same(i, p, q)} = ${same(j, r, s)}$, $x = ${x}$.`], data: { L, R } });
      },
    },
    {
      id: 'asal-karsilastir', title: 'x ve y tam sayı, tek eşitlik', exam: 'AYT',
      see: '“$x$, $y$ tam sayı; $2^{2x+1} - 4^{x-1} = 7^y \\cdot 2^6$; $x + y$ kaçtır?”',
      move: 'En küçük kuvveti paranteze al; kalan sayıyı asal çarpanına ayır, üsleri eşle.',
      trap: 'Terimlerin üslerini birbirinden çıkarmak.',
      make: (rng) => {
        const [b, k, g, c, e] = pick(rng, [[3, 2, -1, 2, 3], [2, 2, -1, 3, 1], [2, 3, 1, 3, 2], [5, 1, -1, 2, 2], [3, 1, -1, 2, 1], [3, 1, 1, 2, 2], [2, 1, 1, 3, 1], [7, 1, 1, 2, 3], [2, 3, -1, 7, 1], [2, 2, 1, 5, 1]]); const [p, q, x, s] = until(rng, () => [pick(rng, [1, 2, 2]), int(rng, -1, 3), int(rng, 1, 6), int(rng, -3, 3)], ([a, u, v]) => a * v + u - k >= 1 && a * v + u - k <= 9); const m = p * x + q - k; const y = e - s; const word = (o) => (p === 2 && o % 2 === 0 ? `${b * b}^{${lin(1, o / 2)}}` : `${b}^{${lin(p, o)}}`); const src = `${word(q)} ${g < 0 ? '-' : '+'} ${word(q - k)}`; const rhs = `${c}^{${s ? `y ${signed(s)}` : 'y'}} \\cdot ${b}^{${m}}`; const ask = pick(rng, ['+', '\\cdot']); const of = (u, v) => (ask === '+' ? u + v : u * v); const f = b ** k + g;
        return quiz(rng, { stem: `$x$ ve $y$ tam sayıları için $${src} = ${rhs}$ eşitliği sağlanıyor. Buna göre, $x ${ask} y$ kaçtır?`, right: of(x, y), wrong: [[of(m, y), `$${b}$’${{ 2: 'nin', 3: 'ün', 5: 'in', 7: 'nin' }[b]} üssü $x$ değil, $${lin(p, q - k)}$.`], [s ? of(x, e) : null, `$${c}$’${{ 2: 'nin', 3: 'ün', 5: 'in', 7: 'nin' }[c]} üssü $y$ değil, $y ${signed(s || 1)}$.`], [of(x, y + 1), null], [of(x + 1, y), null], [of(x, y) + 2, null], [of(x, y) - 1, null]], first: `En küçük kuvvet $${b}^{${lin(p, q - k)}}$.`, solution: [`Sol yan $${b}^{${lin(p, q - k)}}(${b ** k} ${g < 0 ? '-' : '+'} 1) = ${f === c ? c : `${c}^{${e}}`} \\cdot ${b}^{${lin(p, q - k)}}$.`, `${s ? `$y ${signed(s)} = ${e}$, ` : ''}$y = ${y}$; ${p > 1 || q !== k ? `$${lin(p, q - k)} = ${m}$, ` : ''}$x = ${x}$.`], data: { src, rhs, ask } });
      },
    },
    {
      id: 'gizli-ikinci', title: 'Gizli ikinci derece', exam: 'AYT',
      see: '“$4^x - 6 \\cdot 2^x + 8 = 0$ denkleminin köklerinin toplamı kaçtır?”',
      move: '$2^x = t$ de; ikinci dereceyi çöz; $t$’den $x$’e dön.',
      trap: '$t$’nin köklerini cevap sanmak ya da $t \\le 0$ olanı atmamak.',
      make: (rng) => {
        const b = pick(rng, [2, 2, 3, 5]); const top = b === 2 ? 5 : b === 3 ? 3 : 2; const neg = rng() < 0.35; const [i, j] = until(rng, () => [int(rng, 0, top), int(rng, 1, top)], ([u, v]) => u < v); const [t, w] = neg ? [b ** j, -pick(rng, range(1, 7).filter((v) => v !== b ** j))] : [b ** i, b ** j]; const S = t + w; const src = `${b * b}^x${S ? ` ${S > 0 ? '-' : '+'} ${times(S, `${b}^x`)}` : ''} ${t * w < 0 ? '-' : '+'} ${Math.abs(t * w)}`; const X = neg ? [j] : [i, j]; const ask = neg ? pick(rng, ['kac', 'toplam']) : pick(rng, ['toplam', 'toplam', 'carpim']); const right = ask === 'kac' ? X.length : ask === 'toplam' ? total(X) : i * j;
        return quiz(rng, { stem: `$${src} = 0$ denkleminin ${{ kac: 'kaç farklı gerçek kökü vardır', toplam: neg ? 'gerçek kökü kaçtır' : 'gerçek köklerinin toplamı kaçtır', carpim: 'gerçek köklerinin çarpımı kaçtır' }[ask]}?`, right, valid: ask === 'kac' ? (v) => v >= 0 && v < 5 : undefined, wrong: [[ask === 'kac' ? 2 : neg ? t : ask === 'carpim' ? t * w : S, ask === 'kac' ? `$${b}^x$ negatif olamaz.` : neg ? `Bu, $${b}^x$ değeri; $x$’e dönülmemiş.` : `Bu, $${b}^x$ değerlerinin ${ask === 'carpim' ? 'çarpımı' : 'toplamı'}; $x$’e dönülmemiş.`], [neg && ask === 'toplam' ? w : null, `$${b}^x$ negatif olamaz.`], [right + 1, null], [right + 2, null], [right - 1, null]], first: `$${b}^x = t$ de; $${b * b}^x = t^2$.`, solution: [`$t = ${Math.min(t, w)}$ ya da $t = ${Math.max(t, w)}$.`, neg ? `$${b}^x = ${w}$ olamaz. $${b}^x = ${t}$ ise $x = ${j}$.` : `$${b}^x = ${t}$ ise $x = ${i}$; $${b}^x = ${w}$ ise $x = ${j}$.`], data: { src, ask } });
      },
    },
    {
      id: 'grafik-oku', title: 'Grafikten a ve b', exam: 'AYT',
      see: '“Grafik $f(x) = a^x + b$; yatay asimptot $y = -3$, eğri $(1, 1)$’den geçiyor; $f(2)$ kaçtır?”',
      move: 'Asimptot $b$’yi verir ($a^x$ sıfıra yaklaşır). Sonra bir nokta $a$’yı verir.',
      trap: '$y$ eksenini kestiği yeri $b$ sanmak; orada $a^0 = 1$, değer $1 + b$.',
      make: (rng) => {
        const a = pick(rng, [rat(2), rat(3), rat(4), rat(1, 2), rat(1, 3)]); const up = a.d === 1; const b = pick(rng, [-4, -3, -2, -1, 1, 2, 3]); const px = up ? 1 : -1; const y = Math.max(a.n, a.d) + b; const icpt = rng() < 0.45; const k = pick(rng, up ? [2, 3, -1] : [-2, -3, 1]); const add = (c) => rat(power(a, k).n + c * power(a, k).d, power(a, k).d); const R = val(add(b)); const f = (x) => (a.n / a.d) ** x + b; const P = [px, y]; const lo = Math.min(b, 0) - 1.6; const hi = Math.max(y, 1 + b, 1) + 2.2;
        const figure = { x: [-3.6, 3.6], y: [lo, hi], xTickStep: 100, yTickStep: 100, xLabel: 'x', yLabel: 'y', height: 280, items: [...(icpt ? [{ type: 'point', x: 0, y: 1 + b, color: 'blue', r: 5, label: `(0, ${say(1 + b)})`, dx: up ? -10 : 10, dy: -4, anchor: up ? 'end' : 'start' }] : [{ type: 'hline', y: b, color: 'warn' }, { type: 'text', x: up ? -3.4 : 2.7, y: b, text: `y = ${say(b)}`, dy: 13, anchor: up ? 'start' : 'end' }]), { type: 'fn', f, color: 'blue', width: 3.4 }, { type: 'point', x: px, y, color: 'blue', r: 5, label: `(${say(px)}, ${say(y)})`, dx: up ? 10 : -10, dy: y === 0 ? 18 : 5, anchor: up ? 'start' : 'end' }], ariaLabel: `${up ? 'Artan' : 'Azalan'} üstel eğri; ${icpt ? `(0, ${say(1 + b)}) ve ` : `yatay asimptotu y = ${say(b)}, `}(${say(px)}, ${say(y)}) noktasından geçiyor` };
        return quiz(rng, { stem: `Şekilde $f(x) = a^x + b$ fonksiyonunun grafiği verilmiştir. Buna göre, $f(${k})$ kaçtır?`, right: R, wrong: [[val(power(a, k)), `$b = ${b}$ eklenmemiş.`], [val(add(1 + b)), '$a^0 = 1$ unutulmuş: $y$ eksenini kestiği yer $1 + b$.'], [val(add(b - 1)), null], [val(add(b + 2)), null], [val(add(-b)), '$b$’nin işareti ters.'], [val(add(b - 2)), null]], first: icpt ? '$f(0) = 1 + b$.' : 'Asimptot $y = b$.', solution: [icpt ? `$1 + b = ${1 + b}$, $b = ${b}$.` : `$b = ${b}$.`, `$f(${px}) = ${up ? 'a' : '\\dfrac{1}{a}'} ${signed(b)} = ${y}$, $a = ${tex(val(a))}$.`, `$f(${k}) = ${tex(val(power(a, k)))} ${signed(b)} = ${tex(R)}$.`], figure, data: { icpt: icpt ? 1 + b : null, asym: icpt ? null : b, P, k } });
      },
    },
    {
      id: 'kat-suresi', title: 'Katlanma ve yarılanma süresi', exam: 'AYT',
      see: '“Her 3 saatte 2 katına çıkan bakteri 12 saatte kaç katına çıkar?”',
      move: 'Süreyi katlanma süresine böl: kaç tur? Kat, tabanın tur sayısıncı kuvveti.',
      trap: 'Kat ile tur sayısını çarpmak: 4 tur, 8 kat değil $2^4 = 16$ kat.',
      make: (rng) => {
        const kind = pick(rng, ['cogal', 'yari', 'sure']); const T = pick(rng, [3, 4, 5, 6, 8, 10, 12]); const n = int(rng, 3, 5);
        if (kind === 'cogal') { const k = pick(rng, [2, 2, 3]); const A = pick(rng, [5, 10, 20, 50, 100]); const right = A * k ** n; return quiz(rng, { stem: `Başlangıçta ${A} bakteri bulunan bir kültürde sayı her ${T} saatte ${k} katına çıkıyor. ${T * n} saat sonra kaç bakteri olur?`, right, valid: (v) => v > 0, wrong: [[A * k * n, 'Kat ile tur sayısı çarpılmış; katlar üst üste biner.'], [A * k ** (n - 1), 'Bir tur eksik.'], [A * k ** (n + 1), 'Bir tur fazla.'], [A * (1 + k * n), null], [A * k ** n - A, null]], first: `${T * n} saat kaç tane ${T} saat eder?`, solution: [`${n} tur, her turda ${k} kat: $${k}^{${n}} = ${k ** n}$ kat.`, `$${A} \\cdot ${k ** n} = ${right}$.`], data: { kind, A, k, T, end: T * n } }); }
        const m = pick(rng, [2, 3, 5, 6, 10, 12, 15]); const M = m * 2 ** n;
        if (kind === 'yari') return quiz(rng, { stem: `Yarı ömrü ${T} gün olan bir maddeden ${M} gram var. ${T * n} gün sonra kaç gram kalır?`, right: m, valid: (v) => v > 0, wrong: [[Number.isInteger(M / (2 * n)) ? M / (2 * n) : null, 'Her turda **kalanın** yarısı gider; toplu bölünmez.'], [2 * m, 'Bir tur eksik.'], [m % 2 ? null : m / 2, 'Bir tur fazla.'], [M - 2 * n, null], [3 * m, null], [4 * m, null]], first: `${T * n} gün kaç yarı ömür eder?`, solution: [`${n} kez yarılanır: $${M} \\div 2^{${n}}$.`, `$${M} \\div ${2 ** n} = ${m}$ gram.`], data: { kind, M, T, end: T * n } });
        return quiz(rng, { stem: `Yarı ömrü ${T} gün olan bir maddeden ${M} gram vardı, geriye ${m} gram kaldı. Kaç gün geçmiştir?`, right: T * n, valid: (v) => v > 0, step: T, wrong: [[T * 2 ** n, 'Kat, tur sayısı sanılmış.'], [T * (n - 1), 'Bir tur eksik.'], [T * (n + 1), 'Bir tur fazla.'], [2 * T * n, null], [T * (n + 2), null]], first: `${m} grama inmek için kaç kez yarılanmalı?`, solution: [`$${M} \\div ${m} = ${2 ** n} = 2^{${n}}$: ${n} yarı ömür.`, `$${n} \\cdot ${T} = ${T * n}$ gün.`], data: { kind, M, m, T } });
      },
    },
    {
      id: 'bilesik-faiz', title: 'Bileşik faiz', exam: 'AYT',
      see: '“5000 lira, yıllık %20 bileşik faiz, 6 ayda bir işliyor. 1 yıl sonra kaç lira olur?”',
      move: 'Bir dönemin oranını bul, **kata** çevir, dönem sayısını üsse yaz.',
      trap: 'Yıllık oranı her dönemde olduğu gibi kullanmak: altı ayda bir işleyen %20, dönem başına %10’dur.',
      make: (rng) => interest(rng),
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0183', stop: 'parantez', first: '$9^x = 3^{2x}$ yaz; en küçük kuvvet $3^{2x-2}$.', steps: ['$3^{2x} - 3^{2x-2} = 3^{2x-2}(9 - 1) = 2^3 \\cdot 3^{2x-2}$.', 'Sağ yan $2^y \\cdot 3^6$: $y = 3$; $2x - 2 = 6$, $x = 4$.', '$x + y = 7$.'] },
    { code: 'AYT_Sayisal-0190', stop: 'parantez', first: '$8^{x-1} = 2^{3x-3}$ yaz; en küçük kuvvet bu.', steps: ['$2^{3x-1} - 2^{3x-3} = 2^{3x-3}(4 - 1) = 3 \\cdot 2^{3x-3}$.', 'Sağ yan $3^{y+3} \\cdot 2^{2x+2}$: $y + 3 = 1$, $y = -2$; $3x - 3 = 2x + 2$, $x = 5$.', '$x \\cdot y = -10$.'] },
  ],
};
