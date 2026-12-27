import { coef, ek, gcd, int, numeric, pick, plug, poly, polyAt, polyMul, quiz, rat, say, shuffle, signed, statements, tex, until } from '../make.js';
import { cases } from './limit.js';
import { slopeOf } from './turev.js';

/** Aile sahnesi: eğimi 2x olan eğriler y = x² + c. */
export const rise = (x) => 2 * x;
export const member = ({ c, x }) => x * x + c;
/** Geri sarma sahnesi: öğrencinin kurduğu k·xⁿ ile hedef x^p. */
export const PARTS = { '-1': rat(-1), '1/3': rat(1, 3), '1/2': rat(1, 2), '2/3': rat(2, 3), 1: rat(1), '3/2': rat(3, 2), 2: rat(2), 3: rat(3) };
export const GOALS = [{ tex: 'x^2', p: rat(2) }, { tex: '\\sqrt{x}', p: rat(1, 2) }, { tex: '\\dfrac{1}{x^2}', p: rat(-2) }];
/** k·xⁿ ifadesinin türevi: katsayı üs ile çarpılır, üs 1 azalır. */
export const drop = ({ k, n }) => { const [K, N] = [PARTS[k], PARTS[n]]; return { K, N, k: rat(K.n * N.n, K.d * N.d), n: rat(N.n - N.d, N.d) }; };
export const fits = (s) => { const { k, n } = drop(s); const { p } = GOALS[s.q]; return k.n === 1 && k.d === 1 && n.n === p.n && n.d === p.d; };
/** Depo sahnesi: başta c litre var, akış hızı dakikada 2t litre. */
export const tank = ({ c, t }) => c + t * t;
/** İçteki katsayı sahnesi: (ax + b)ⁿ⁺¹ türevinin kaç kat fazla çıktığı. */
export const LINES = [{ tex: '(2x + 1)^3', base: '2x + 1', up: 4, a: 2 }, { tex: '(4x + 1)^2', base: '4x + 1', up: 3, a: 4 }, { tex: '(5 - x)^3', base: '5 - x', up: 4, a: -1 }];
export const times = ({ q, m }) => (LINES[q].up * LINES[q].a) / m;
/** Değişken değiştirme sahnesi: içteki ifadenin türevi ile dışarıdaki çarpan. */
export const INNER = [{ tex: 'x^2 + 1', slope: (x) => 2 * x, name: '2x' }, { tex: 'x^3 - 2', slope: (x) => 3 * x * x, name: '3x²' }, { tex: '3\\sqrt{x} + 2', slope: (x) => 3 / (2 * Math.sqrt(x)), name: '3/(2√x)' }];
export const OUTER = [{ tex: '1', f: () => 1, name: '1' }, { tex: 'x', f: (x) => x, name: 'x' }, { tex: 'x^2', f: (x) => x * x, name: 'x²' }, { tex: '\\dfrac{1}{\\sqrt{x}}', f: (x) => 1 / Math.sqrt(x), name: '1/√x' }];
export const ratios = ({ g, d }) => [1, 2, 3, 4].map((x) => OUTER[d].f(x) / INNER[g].slope(x));
export const steady = (s) => { const r = ratios(s); return r.every((v) => Math.abs(v - r[0]) < 1e-9); };

const lin = (k, n, v = 'x') => poly([n, k], v);
/** Katsayısı p/q olan ifade: over(1, 8, '(2x + 1)^4') → \dfrac{(2x + 1)^4}{8}. */
export const over = (p, q, body) => { const r = rat(p, q); const top = Math.abs(r.n) === 1 ? body : `${Math.abs(r.n)}${body}`; return `${r.n < 0 ? '-' : ''}${r.d === 1 ? top : `\\dfrac{${top}}{${r.d}}`}`; };
/** Integral işaretinin önündeki katsayı: lead(1, 2) → \dfrac{1}{2}. */
export const lead = (p, q) => { const r = rat(p, q); return r.d === 1 && r.n === 1 ? '' : tex(r); };
const du = (p, q) => `${lead(p, q)}\\,du`;
/** Kesir katsayılı, sabit terimsiz polinom: [.., rat, rat] → \dfrac{3x^4}{4} - \dfrac{2x^3}{3}. */
const fracs = (c) => c.map((k, i) => [k, i]).reverse().filter(([k]) => numeric(k)).map(([k, i], at) => `${at ? (k.n < 0 ? ' - ' : ' + ') : k.n < 0 ? '-' : ''}${over(Math.abs(k.n), k.d, i > 1 ? `x^${i}` : 'x')}`).join('');
/** İçteki birinci derece ifade; x’in katsayısı eksiyse sayı öne yazılır: 5 - 2x. */
const line = (a, b) => (a < 0 && b > 0 ? `${b} - ${coef(-a, 'x')}` : poly([b, a]));
const up = (base, n) => (n === 1 ? base : `${base}^${n}`);
const plus = (t) => `$${t} + c$`;
const good = (...list) => new Set(list).size === list.length;
const nz = (rng, lo, hi) => until(rng, () => int(rng, lo, hi), Boolean);
const val = (r) => (r.d === 1 ? r.n : r);
/** Bir toplamın devamı olarak polinom: tail([3, -2]) → - 2x + 3. */
const tail = (c) => { const t = poly(c); return t[0] === '-' ? `- ${t.slice(1)}` : `+ ${t}`; };
/** Sabiti bulan satır: seal(2, 6, 10) → $f(2) = 6 + c = 10$, $c = 4$. */
const seal = (p, K, P) => (K ? `$f(${p}) = ${K} + c = ${P}$, $c = ${P - K}$.` : `$f(${p}) = c = ${P}$.`);
/** İki değerin farkı, işlemiyle: gap(9, 4) → 9 - 4 = 5. */
const gap = (u, v) => (u && v ? `${u} ${signed(-v)} = ${u - v}` : `${u - v}`);
/** Kök, üs ve payda biçimli dört temel ters türev sorusu. */
const roots = (rng) => {
  const k = pick(rng, [3, 6, 9, 12, 15, 18]);
  if (rng() < 0.5) return {
    src: `${k}\\sqrt{x}`, right: plus(`${(2 * k) / 3}x\\sqrt{x}`),
    wrong: [[plus(`${k}x\\sqrt{x}`), 'Üs artmış ama yeni üsse, $\\dfrac{3}{2}$’ye bölünmemiş.'], [plus(tex(rat(3 * k, 2)) + 'x\\sqrt{x}'), '$\\dfrac{3}{2}$ ile çarpılmış; bölmek $\\dfrac{2}{3}$ ile çarpmaktır.'], [plus(`\\dfrac{${k}}{2\\sqrt{x}}`), 'Bu, türev. İntegralde üs azalmaz, artar.'], [plus(`${(2 * k) / 3}\\sqrt{x}`), 'Üs $\\dfrac{1}{2}$ kalmış; 1 artınca $x\\sqrt{x}$ olur.']],
    solution: [`$${k}\\sqrt{x} = ${k}x^{1/2}$. Üs $\\dfrac{1}{2} + 1 = \\dfrac{3}{2}$ olur.`, `$${k} \\cdot \\dfrac{2}{3}\\,x^{3/2} = ${(2 * k) / 3}x\\sqrt{x}$; sonuna $c$ eklenir.`],
  };
  return {
    src: `\\dfrac{${k}}{x^2}`, right: plus(`-\\dfrac{${k}}{x}`),
    wrong: [[plus(`\\dfrac{${k}}{x}`), 'Yeni üs $-1$. $-1$’e bölünce işaret değişir.'], [plus(`-\\dfrac{${2 * k}}{x^3}`), 'Bu, türev: üs $-3$ olmuş. İntegralde $-2 + 1 = -1$.'], [plus(`-\\dfrac{${k / 3}}{x^3}`), '$-2$’nin 1 fazlası $-1$’dir, $-3$ değil.'], [plus(`-\\dfrac{${k}}{x^2}`), 'Üs $-2$ kalmış; 1 artmalıydı.']],
    solution: [`$\\dfrac{${k}}{x^2} = ${k}x^{-2}$. Üs $-2 + 1 = -1$ olur.`, `$${k} \\cdot \\dfrac{x^{-1}}{-1} = -\\dfrac{${k}}{x}$; sonuna $c$ eklenir.`],
  };
};

export default {
  id: 'belirsiz-integral',
  scenes: {
    aile: { title: 'Eğriyi kaydır, eğimlere bak', initial: { c: 0, x: 1 }, smooth: ['c', 'x'] },
    geri: { title: 'Fonksiyonu kur, türevi hedefi versin', initial: { q: 0, k: '1', n: '2' } },
    depo: { title: 'Depodaki suyu bul', initial: { c: 0, t: 0 }, smooth: ['c', 't'] },
    borc: { title: 'Fazlalığı geri al', initial: { q: 0, m: 1 } },
    kilit: { title: 'İçin türevi dışarıda mı?', initial: { g: 0, d: 0 } },
    makine: { title: 'Sabit nerede siliniyor?', initial: { k: 0, n: 0 } },
    cetvel: { title: 'dx küçük, d(x²) kaç kat?', initial: { x: 1, h: 0.5 }, smooth: ['x', 'h'] },
    egim: { title: 'Üstteki yükseklik, alttaki eğim', initial: { q: 0, x: 1, c: 0 }, smooth: ['x', 'c'] },
    terazi: { title: 'İki yanın türevini al', initial: { n: 0 } },
    saglama: { title: 'Şıkkın türevi içini veriyor mu?', initial: { q: 0, a: 0, x: 1 }, smooth: ['x'] },
    bilgi: { title: 'Bir bilgi eğime, bir bilgi yüksekliğe', initial: { k: -2, c: 2 } },
    uckat: { title: 'İki integral, iki sabit', initial: { a: 0, b: 0, x: 1 }, smooth: ['a', 'b', 'x'] },
    dikis: { title: 'İki parçayı uç uca dik', initial: { c: 1, d: 2 } },
    akis: { title: 'Kısa çizgileri izle', initial: { q: 0, y: 2, x: 1 }, smooth: ['x', 'y'] },
    matruska: { title: 'Çarpan içeri girebiliyor mu?', initial: { g: 0, d: 1 } },
    cerceve: { title: 'Dikdörtgeni iki yönden büyüt', initial: { x: 2 }, smooth: ['x'] },
    ceviri: { title: 'Her parçayı u’ya çevir', initial: { k: 0, a: 0, b: 0, d: 0 } },
    kaydir: { title: 'Eğriyi sola kaydır', initial: { h: 0 }, smooth: ['h'] },
  },
  stops: [
    {
      id: 'aile', short: 'Neden + c?', title: 'Türevi geri sar: tek eğri değil, bir aile',
      scene: 'aile', setup: { c: 0, x: 1 },
      wonder: {
        say: 'İki dağcı yan yana iki patikada yürüyor. Her adımda iki patikanın eğimi aynı. Biri 0 metreden, öbürü 500 metreden başladı.',
        ask: 'Bir saat sonra aralarındaki yükseklik farkı kaç metre olur?',
        options: ['Eğimi bilmeden söylenemez', '500', '0; eğimler aynıysa yükseklikler de aynıdır'], answer: 1,
        why: 'Eğim aynıysa ikisi de her adımda aynı kadar yükselir. Baştaki 500 metre fark hiç değişmez.',
      },
      mission: {
        say: 'Turuncu çizgiler, eğimi $2x$ olan eğrilerin teğetleri. $x$ noktayı gezdirir, $c$ eğriyi yukarı aşağı kaydırır.',
        goals: [{ text: 'Eğriyi $(1, 4)$ noktasından geçir.', done: (s) => Math.abs(s.x - 1) < 0.05 && Math.abs(s.c - 3) < 0.05 }, { text: 'İşaretli noktada eğim **4**, yükseklik **1** olsun.', done: (s) => Math.abs(s.x - 2) < 0.05 && Math.abs(s.c + 3) < 0.05 }],
        hints: ['$x = 1$ iken $x^2 = 1$. 4’e çıkmak için kaç birim kaydırmalı?', 'Eğimi yalnız $x$ belirler: $2x = 4$. Sonra yüksekliği $c$ ile ayarla.'],
        sample: { c: -3, x: 2 },
      },
      story: [
        { say: 'Elimizde yalnız eğim var: $f(x) = 2x$. $x = 1$ iken eğim 2.', set: { x: 1, c: 0 } },
        { say: "$x = 2$ iken eğim 4. Bu eğimlere uyan bir eğri $y = x^2$; çünkü $(x^2)' = 2x$.", set: { x: 2 } },
        { say: 'Eğriyi 3 birim yukarı kaydır: $y = x^2 + 3$. Yükseklik değişti, **eğim yine 4**.', set: { c: 3 } },
        { say: '4 birim aşağı: $y = x^2 - 4$. Türevi yine $2x$. Sabitin türevi 0 olduğu için türevde **kayboluyor**.', set: { c: -4 } },
        { say: 'Geri dönerken kaybolan sayı bilinmez; yerine $c$ yazılır: $\\int 2x\\,dx = x^2 + c$.', set: { c: 0, x: 1 } },
      ],
      rule: "$F'(x) = f(x)$ ise $\\int f(x)\\,dx = F(x) + c$.\n\n- $\\int f(x)\\,dx$: “türevi $f(x)$ olan fonksiyonların hepsi”.\n- $c$ herhangi bir sayıdır; grafiği yukarı aşağı kaydırır.\n- Önce integral, sonra türev: $\\left(\\int f(x)\\,dx\\right)' = f(x)$.\n- Önce türev, sonra integral: $\\int f'(x)\\,dx = f(x) + c$.\n\nSağlama: sonucun türevini al. İntegralin içi çıkmalı.",
      hook: { icon: '🏔️', cue: '$\\int f(x)\\,dx$ sonucuna neden $+ c$ yazılır?', line: 'Eğim biçimi verir, yüksekliği vermez.', means: 'Türev sabiti siler. Geri sararken silinen sayı bilinmez; bu yüzden aynı eğimli bütün eğriler, yani $F(x) + c$ ailesi yazılır.' },
      check: (rng) => {
        const kind = pick(rng, ['oncul', 'degil', 'fark']);
        if (kind === 'fark') {
          const [p, t, A, B, C] = until(rng, () => [int(rng, -2, 3), int(rng, 4, 8), int(rng, -6, 9), int(rng, -6, 9), int(rng, -9, 15)], ([, , a, b, c]) => good(a, b, c, a + b) && good(c + a - b, c, c - a + b, a, a + c)); const right = C + A - B;
          return quiz(rng, {
            stem: `Gerçel sayılarda türevli $f$ ve $g$ fonksiyonları için $f'(x) = g'(x)$ eşitliği her $x$ değerinde sağlanıyor. $f(${p}) = ${A}$, $g(${p}) = ${B}$ ve $g(${t}) = ${C}$ olduğuna göre, $f(${t})$ kaçtır?`, right,
            wrong: [[C, 'Türevleri eşit iki fonksiyonun kendisi eşit olmayabilir; aralarında sabit bir fark kalır.'], [C - A + B, 'Fark ters yönde eklenmiş.'], [A, `Bu, $f(${p})$.`], [A + C, null]],
            first: 'Türevleri aynıysa iki fonksiyonun farkı hep aynı sayıdır.', solution: [`$f(x) - g(x)$ sabit: $${A} ${signed(-B)} = ${A - B}$.`, `$f(${t}) = g(${t}) ${signed(A - B)} = ${C} ${signed(A - B)} = ${right}$.`], data: { kind, p, t, A, B, C },
          });
        }
        if (kind === 'degil') {
          const F = [0, nz(rng, -6, 6), nz(rng, -4, 4), pick(rng, [1, 1, 2, -1])]; const f = slopeOf(F); const C = shuffle(rng, [0, ...shuffle(rng, [-7, -5, -4, -2, 1, 3, 6, 8]).slice(0, 4)]); const G = pick(rng, [[C[0], F[1], 2 * F[2], F[3]], [C[0], F[1], F[2], 3 * F[3]], [C[0], 2 * F[1], F[2], F[3]]]); const show = (c, P = F) => `$${poly([c, ...P.slice(1)])}$`;
          return quiz(rng, {
            stem: `Aşağıdakilerden hangisi $f(x) = ${poly(f)}$ fonksiyonunun bir ters türevi **değildir**?`, right: show(C[0], G), format: String,
            wrong: C.slice(1).map((c) => [show(c), `Türevi $${poly(f)}$. Sabit terim türevde kaybolur; bu da bir ters türevdir.`]),
            first: 'Şıkların türevini al; sabit terimlere takılma.', solution: [`$${poly(G)}$ ifadesinin türevi $${poly(slopeOf(G))}$: $f(x)$ değil.`, `Öbür dördü yalnız sabit terimde ayrılıyor; hepsinin türevi $f(x)$.`], data: { kind, src: poly(f) },
          });
        }
        const k = int(rng, 2, 9);
        const pool = [
          ['geri', "$\\left(\\int f(x)\\,dx\\right)' = f(x)$", true, 'Önce integral, sonra türev: sabit kaybolur, $f(x)$ geri gelir.'], ['esit', "$\\int f'(x)\\,dx = f(x)$", false, 'Türevde silinen sabit bilinmez: sonuç $f(x) + c$.'],
          ['fark', "$f'(x) = g'(x)$ ise $f(x) - g(x)$ sabittir.", true, 'Farkın türevi 0: iki grafik birbirinin yukarı aşağı kaydırılmışı.'], ['ayni', "$f'(x) = g'(x)$ ise $f(x) = g(x)$ olur.", false, `Örnek: $x^2$ ile $x^2 + ${k}$.`],
          ['ekle', `$F'(x) = f(x)$ ise $F(x) + ${k}$ ifadesi de $f(x)$’in bir ters türevidir.`, true, 'Eklenen sayının türevi 0.'], ['kat', `$F'(x) = f(x)$ ise $${k}F(x)$ ifadesi de $f(x)$’in bir ters türevidir.`, false, `Türevi $${k}f(x)$ olur; $f(x)$ değil.`],
          ['carpim', '$\\int f(x) \\cdot g(x)\\,dx = \\int f(x)\\,dx \\cdot \\int g(x)\\,dx$', false, 'Örnek: $f(x) = g(x) = x$. Solda $x^3$, sağda $x^4$ çıkar.'], ['toplam', '$\\int (f(x) + g(x))\\,dx = \\int f(x)\\,dx + \\int g(x)\\,dx$', true, 'Toplamın türevi terim terim alınır; geri dönüşü de.'],
        ];
        const three = until(rng, () => shuffle(rng, pool).slice(0, 3), (l) => l.some((x) => x[2]) && l.some((x) => !x[2]));
        return statements(rng, { stem: '$f$ ve $g$, gerçel sayılarda türevli fonksiyonlardır. Buna göre,', items: three.map(([, text, ok, why]) => [text, ok, why]), first: 'Türev sabiti siler: hangi yönde bilgi kayboluyor?', data: { kind, k, claims: three.map(([id]) => id) } });
      },
    },
    {
      id: 'kuvvet', short: 'Kuvvet kuralının tersi', title: 'Son yapılanı önce geri al',
      scene: 'geri', setup: { q: 0, k: '1', n: '2' },
      wonder: {
        say: 'Sabah önce çorabını, sonra ayakkabını giydin. Türev de iki adımlı: önce üssü başa indirir, sonra üssü 1 azaltır.',
        ask: 'Türevi geri sarmak için ilk adım ne olmalı?',
        options: ['Eski üsse bölmek', 'Katsayıyı silmek', 'Üssü 1 artırmak'], answer: 2,
        why: 'Son yapılan önce geri alınır: ayakkabı, sonra çorap. Üs önce 1 artar, sonra **yeni** üsse bölünür.',
      },
      mission: {
        say: 'Katsayı ve üs seçip bir fonksiyon kur. Makine türevini alıyor ve hedefle karşılaştırıyor.',
        goals: [{ text: 'Türevi $x^2$ olan fonksiyonu kur.', done: (s) => s.q === 0 && fits(s) }, { text: 'Türevi $\\sqrt{x}$ olan fonksiyonu kur.', done: (s) => s.q === 1 && fits(s) }],
        hints: ['Üs 2’ye inmeli: baştaki üs kaç olmalı? Sonra katsayıyı 1’e getir.', '$\\sqrt{x} = x^{1/2}$. Üs $\\dfrac{1}{2} + 1 = \\dfrac{3}{2}$. Hangi sayı $\\dfrac{3}{2}$ ile çarpılınca 1 olur?'],
        sample: { q: 1, k: '2/3', n: '3/2' },
      },
      story: [
        { say: "$(x^3)' = 3x^2$: üs başa indi, sonra 1 azaldı. Hedef $x^2$ idi; **3 kat** fazla çıktı.", set: { q: 0, k: '1', n: '3' } },
        { say: 'Baştan $\\dfrac{1}{3}$ ile çarparsan 3’ler sadeleşir: $\\left(\\dfrac{x^3}{3}\\right)\' = x^2$.', set: { k: '1/3' } },
        { say: 'Demek ki üssü 1 artır, **yeni** üsse böl: $\\int x^2\\,dx = \\dfrac{x^3}{3} + c$.', set: {} },
        { say: 'Kökü üslü yaz: $\\sqrt{x} = x^{1/2}$. Yeni üs $\\dfrac{3}{2}$. Ona bölmek $\\dfrac{2}{3}$ ile çarpmaktır.', set: { q: 1, k: '2/3', n: '3/2' } },
        { say: 'Paydadaki $x$ eksi üs demek: $\\dfrac{1}{x^2} = x^{-2}$. Artır: $-1$. Böl: $-x^{-1} = -\\dfrac{1}{x}$.', set: { q: 2, k: '-1', n: '-1' } },
      ],
      rule: '$\\int x^n\\,dx = \\dfrac{x^{n+1}}{n+1} + c$, $n \\neq -1$.\n\n- Toplam terim terim alınır, katsayı olduğu gibi kalır: $\\int (6x^2 - 4x + 5)\\,dx = 2x^3 - 2x^2 + 5x + c$.\n- Yalnız sayı varsa yanına $x$ gelir: $\\int 5\\,dx = 5x + c$.\n- Kökü ve paydayı önce üslü yaz: $\\sqrt{x} = x^{1/2}$, $\\dfrac{1}{x^2} = x^{-2}$.\n- $n = -1$ olursa 0’a bölersin; bu kural $\\dfrac{1}{x}$ için çalışmaz.',
      hook: { icon: '🧦', cue: '$\\int x^n\\,dx$: iki adım hangi sırayla?', line: 'Önce ayakkabı, sonra çorap: artır, sonra böl.', means: 'Türev üssü başa indirir, sonra 1 azaltır. Geri dönerken son adım önce geri alınır: üs 1 artar, sonra yeni üsse bölünür.' },
      check: (rng) => {
        if (rng() < 0.5) { const { src, right, wrong, solution } = roots(rng); return quiz(rng, { stem: `$\\int ${src}\\,dx$ aşağıdakilerden hangisine eşittir?`, right, format: String, wrong, first: 'Önce $x$’in üssünü yaz.', solution, data: { src } }); }
        const [a, b, d] = until(rng, () => [pick(rng, [1, 2, 2, 3, 4, -1, -2]), nz(rng, -5, 5), nz(rng, -7, 7)], ([x, y]) => x !== y); const F = [0, d, b, a]; const f = slopeOf(F);
        return quiz(rng, {
          stem: `$\\int (${poly(f)})\\,dx$ aşağıdakilerden hangisine eşittir?`, right: plus(poly(F)), format: String,
          wrong: [[plus(poly([0, d, 2 * b, 3 * a])), 'Üsler artmış ama yeni üsse bölünmemiş.'], [plus(poly(slopeOf(f))), 'Bu, türev. İntegralde üs azalmaz, artar.'], [plus(poly([d, 0, b, a])), `$${d}$ sayısının integrali $${lin(d, 0)}$ olur.`], [plus(poly([0, d, b, 3 * a])), `$x^2$’li terim 3’e bölünmemiş.`]],
          first: 'Terim terim git: üssü 1 artır, yeni üsse böl.', solution: [`$${poly([0, 0, 3 * a])}$ için $${poly([0, 0, 0, a])}$; $${poly([0, 2 * b])}$ için $${poly([0, 0, b])}$; $${d}$ için $${lin(d, 0)}$.`, `Sağlama: $(${poly(F)} + c)' = ${poly(f)}$.`], data: { src: poly(f) },
        });
      },
    },
    {
      id: 'kosul', short: 'c’yi bulmak', title: 'Bir bilgi, aileden tek eğri seçer',
      scene: 'depo', setup: { c: 0, t: 0 },
      wonder: {
        say: 'Bir depoya su akıyor. $t$. dakikadaki akış hızı dakikada $2t$ litre; giderek hızlanıyor.',
        ask: '3. dakikada depoda kaç litre su vardır?',
        options: ['Başta kaç litre olduğu bilinmeden söylenemez', '6', '9'], answer: 0,
        why: 'Hız, yalnız **eklenen** suyu verir: 3 dakikada 9 litre. Depodaki su, baştaki su ile bu 9 litrenin toplamıdır.',
      },
      mission: {
        say: 'Gri: başta olan su, $c$. Mavi: musluktan eklenen su. Altta depodaki toplam suyun grafiği var.',
        goals: [{ text: '3. dakikada depoda **14 litre** olsun.', done: (s) => Math.abs(s.t - 3) < 0.05 && Math.abs(s.c - 5) < 0.05 }, { text: '1. dakikada 3 litre su ölçülmüş. **4. dakikaya** git, suyu oku.', done: (s) => Math.abs(s.t - 4) < 0.05 && Math.abs(s.c - 2) < 0.05 }],
        hints: ['3 dakikada 9 litre ekleniyor. Baştaki su kaç olmalı?', 'Önce $t = 1$ yap ve toplamı 3 litreye getir. Sonra $c$’ye dokunmadan $t = 4$’e git.'],
        sample: { c: 2, t: 4 },
      },
      story: [
        { say: 'Eklenen su, türevi $2t$ olan ifadedir: $t^2$. 3 dakikada $3^2 = 9$ litre eklendi.', set: { c: 0, t: 3 } },
        { say: 'Başta 5 litre varsa eklenen yine 9 litre. Toplam $9 + 5 = 14$.', set: { c: 5 } },
        { say: 'Depodaki su $m(t) = t^2 + c$. $t = 0$ yazınca $m(0) = c$: **sabit, baştaki su**.', set: { t: 0 } },
        { say: 'Başı ölçmek şart değil, tek ölçüm yeter: $m(1) = 3$ ise $1 + c = 3$ ve $c = 2$.', set: { c: 2, t: 1 } },
        { say: 'Artık her an belli: $m(4) = 16 + 2 = 18$ litre.', set: { t: 4 } },
      ],
      rule: "$f'$ ve $f$’nin **bir** değeri verildiyse:\n\n1. $f'$ ifadesinin integralini al, sonuna $+ c$ yaz.\n2. Bilinen değeri yerine koy, $c$’yi bul.\n3. İstenen $x$’i koy.\n\nHızın integrali yolu, akışın integrali miktarı verir. $t = 0$ koyunca kalan sayı başlangıç değeridir.",
      hook: { icon: '🛢️', cue: "$f'$ verildi. $f(3)$’ü bulmak için ne eksik?", line: 'Musluk ekleneni söyler, baştakini söylemez.', means: "$f'$ yalnız değişimi verir. $f$’nin bilinen tek bir değeri $c$’yi belirler; aileden bir eğri kalır." },
      check: (rng) => {
        const kind = pick(rng, ['deger', 'deger', 'yol', 'sifir']);
        if (kind === 'yol') {
          const [a, b, d, p, q, c] = until(rng, () => [pick(rng, [1, 1, 2]), int(rng, 0, 3), int(rng, 0, 6), int(rng, 1, 2), int(rng, 3, 5), int(rng, 1, 15)], ([, , , x, y]) => y > x + 1); const F = [0, d, b, a]; const v = slopeOf(F); const [S, R] = [polyAt(F, p) + c, polyAt(F, q)];
          return quiz(rng, {
            stem: `Bir kapıdan dümdüz uzaklaşan aracın $t$. saniyedeki hızı $v(t) = ${poly(v, 't')}$ m/sn’dir. Araç ${p}. saniyede kapıdan ${S} metre uzakta olduğuna göre, ${q}. saniyede kaç metre uzaktadır?`, right: R + c,
            wrong: [[R, 'Araç $t = 0$ anında kapıda değildi; baştaki uzaklık eklenmemiş.'], [R + S, `İlk ${p} saniyenin yolu iki kez sayılmış.`], [polyAt(v, q), `Bu, ${q}. saniyedeki hız.`], [S + polyAt(v, q), null]],
            first: 'Hızın integrali yolu verir. $c$’yi verilen uzaklıktan bul.', solution: [`$s(t) = ${poly(F, 't')} + c$.`, `$s(${p}) = ${polyAt(F, p)} + c = ${S}$, $c = ${c}$.`, `$s(${q}) = ${R} + ${c} = ${R + c}$ metre.`], data: { kind, src: poly(v, 't'), p, S, q },
          });
        }
        const zero = kind === 'sifir';
        const [a, b, d, p, q, c] = until(rng, () => [pick(rng, [1, 1, 2, -1]), int(rng, -4, 4), int(rng, -6, 6), pick(rng, [-2, -1, 1, 2, 3]), zero ? 0 : pick(rng, [-2, -1, 1, 2, 3]), nz(rng, -9, 9)], ([x, y, z, r, s, k]) => { const G = [0, z, y, x]; const g = slopeOf(G); return r !== s && polyAt(G, r) && good(polyAt(G, s) + k, polyAt(G, s), polyAt(g, s), polyAt(G, r) + k, ...(zero ? [] : [polyAt(G, s) + polyAt(G, r) + k])); }); const F = [0, d, b, a]; const f = slopeOf(F); const [P, Q] = [polyAt(F, p), polyAt(F, q)];
        return quiz(rng, {
          stem: `Gerçel sayılarda türevli bir $f$ fonksiyonu için $f'(x) = ${poly(f)}$ ve $f(${p}) = ${P + c}$ olduğuna göre, $f(${q})$ kaçtır?`, right: Q + c,
          wrong: [[Q, 'İntegral alınmış ama $c$ bulunmamış.'], [polyAt(f, q), `Bu, $f'(${q})$.`], [P + c, `Bu, $f(${p})$.`], [P + Q + c, `$f(${p})$ değeri doğrudan eklenmiş; önce $c$ bulunmalı.`]],
          first: "$f'$ ifadesinin integralini al, $c$’yi verilen noktadan bul.", solution: [`$f(x) = ${poly(F)} + c$.`, `$f(${p}) = ${P} + c = ${P + c}$, $c = ${c}$.`, zero ? `$f(0) = c = ${c}$.` : `$f(${q}) = ${Q} ${signed(c)} = ${Q + c}$.`], data: { kind: 'deger', src: poly(f), p, S: P + c, q },
        });
      },
    },
    {
      id: 'dogrusal', short: 'İçteki katsayı', title: 'İçte 3x varsa 3’e de böl',
      scene: 'borc', setup: { q: 0, m: 1 },
      wonder: {
        say: 'Koşan birinin videosunu 3 kat hızlı oynatıyorsun. Ekranda saniyede 24 metre koşuyor görünüyor.',
        ask: 'Gerçek hızı saniyede kaç metredir?',
        options: ['72', '8', '24'], answer: 1,
        why: '$f(3x)$, $f$’nin 3 kat hızlı oynatılmış hâlidir; türevi 3 kat büyük çıkar. Geri sararken 3’e bölünür.',
      },
      mission: {
        say: 'Yeşil çubuk istenen: 1 kat. Alttaki çubuk, $(ax + b)^{n+1}$ türevinin kaç kat çıktığını gösteriyor. Bölen sayıyı seç.',
        goals: [{ text: '$(2x + 1)^3$ için fazlalığı **1 kata** indir.', done: (s) => s.q === 0 && times(s) === 1 }, { text: '$(5 - x)^3$ için fazlalığı 1 kata indir.', done: (s) => s.q === 2 && times(s) === 1 }],
        hints: ['Hem üs hem de içteki 2 çarpan bırakıyor.', '$5 - x$ ifadesinde $x$’in katsayısı kaç?'],
        sample: { q: 2, m: -4 },
      },
      story: [
        { say: '$(2x + 1)^4$ türevini al: üs 4 getirir, içteki $2x + 1$ de 2 getirir. $4 \\cdot 2 = 8$ kat çıktı.', set: { q: 0, m: 1 } },
        { say: 'Yalnız üsse, 4’e bölersen hâlâ **2 kat** fazla. İçteki 2 unutuldu.', set: { m: 4 } },
        { say: 'İkisine birden, 8’e böl: $\\int (2x + 1)^3\\,dx = \\dfrac{(2x + 1)^4}{8} + c$.', set: { m: 8 } },
        { say: '$5 - x$ içindeki $x$’in katsayısı $-1$: bölen $4 \\cdot (-1) = -4$. Sonuç eksi: $-\\dfrac{(5 - x)^4}{4} + c$.', set: { q: 2, m: -4 } },
        { say: "Fonksiyonun adı bilinmese de aynı: $\\int f'(3x)\\,dx = \\dfrac{f(3x)}{3} + c$.", set: {} },
      ],
      rule: "İçte $ax + b$ varsa integrali al, sonra **$a$’ya da** böl:\n\n- $\\int (ax + b)^n\\,dx = \\dfrac{(ax + b)^{n+1}}{a(n + 1)} + c$, $n \\neq -1$.\n- $\\int f'(ax + b)\\,dx = \\dfrac{f(ax + b)}{a} + c$.\n\nBu kısayol yalnız iç ifade **birinci dereceden** iken geçerlidir. $\\int (x^2 + 1)^3\\,dx$ için $2x$’e bölmek yanlış olur.",
      hook: { icon: '⏩', cue: "$\\int f'(3x)\\,dx$ sonucunda 3 ne yapar?", line: 'Video 3 kat hızlı: 3’e böl.', means: 'Zincir kuralı içteki katsayıyı çarpan olarak dışarı çıkarır. İntegral bu çarpanı geri alır, yani böler.' },
      check: (rng) => {
        const kind = pick(rng, ['us', 'us', 'fark', 'katsayi']);
        if (kind === 'fark') {
          const [a, u, w, k, P] = until(rng, () => [pick(rng, [2, 3, 4, 5]), int(rng, 0, 3), int(rng, 1, 4), nz(rng, -6, 9), int(rng, -5, 9)], ([, x, y]) => y > x); const Q = P + a * k;
          return quiz(rng, {
            stem: `$f$ türevli, $f'$ sürekli bir fonksiyondur. $f(${a * u}) = ${P}$ ve $f(${a * w}) = ${Q}$ olmak üzere $\\int f'(${a}x)\\,dx = g(x) + c$ olduğuna göre, $g(${w}) - g(${u})$ farkı kaçtır?`, right: k,
            wrong: [[Q - P, `İçteki ${a} unutulmuş: $g(x) = f(${a}x)$ alınmış.`], [a * (Q - P), `${a} ile çarpılmış; bölünmeliydi.`], [-k, 'Çıkarma ters sırada yapılmış.'], [Q + P, null]],
            first: `$f(${a}x)$ türevini al: önüne kaç çarpan geliyor?`, solution: [`$(f(${a}x))' = ${a}f'(${a}x)$ olduğundan $g(x) = \\dfrac{f(${a}x)}{${a}}$.`, `$g(${w}) - g(${u}) = \\dfrac{f(${a * w}) - f(${a * u})}{${a}} = \\dfrac{${Q} ${signed(-P)}}{${a}} = ${k}$.`], data: { kind, a, u, w, P, Q },
          });
        }
        const [a, b, n] = until(rng, () => [pick(rng, [2, 3, 4, 5, 6, -1, -2, -3]), nz(rng, -7, 7), int(rng, 2, 5)], ([x, y]) => (x > 0 || y > 0) && gcd(x, y) === 1); const base = `(${line(a, b)})`; const N = n + 1;
        if (kind === 'katsayi') return quiz(rng, {
          stem: `$k$ ve $m$ tam sayılar olmak üzere $\\int ${base}^${n}\\,dx = \\dfrac{${base}^m}{k} + c$ olduğuna göre, $k + m$ toplamı kaçtır?`, right: a * N + N,
          wrong: [[N + N, `Yalnız yeni üsse bölünmüş; içteki $${a}$ unutulmuş.`], [a + N, 'Yalnız içteki katsayıya bölünmüş; yeni üs unutulmuş.'], [a * n + n, 'Üs 1 artmamış.'], [a * N - N, null]],
          first: 'Yeni üs $m$. Bölen, yeni üs ile içteki katsayının çarpımı.', solution: [`Üs 1 artar: $m = ${N}$.`, `$(${base}^${N})' = ${N} \\cdot ${a < 0 ? `(${a})` : a} \\cdot ${base}^${n}$; $k = ${a * N}$.`, `$k + m = ${a * N} + ${N} = ${a * N + N}$.`], data: { kind, a, b, n },
        });
        return quiz(rng, {
          stem: `$\\int ${base}^${n}\\,dx$ aşağıdakilerden hangisine eşittir?`, right: plus(over(1, a * N, `${base}^${N}`)), format: String,
          wrong: [[plus(over(1, N, `${base}^${N}`)), `Türevini al: içteki $${a}$ çarpan olarak dışarı çıkar. Ona da bölünmeli.`], [plus(over(a, N, `${base}^${N}`)), `$${a}$ ile çarpılmış; bölünmeliydi.`], [plus(over(1, a, `${base}^${N}`)), `Yeni üsse, ${say(N)} sayısına bölünmemiş.`], [plus(over(n * a, 1, up(base, n - 1))), 'Bu, türev. İntegralde üs artar.']],
          first: `$${base}^${N}$ türevini al; kaç kat fazla çıktığına bak.`, solution: [`$(${base}^${N})' = ${N} \\cdot ${a < 0 ? `(${a})` : a} \\cdot ${base}^${n} = ${N * a}${base}^${n}$.`, `$${N * a}$ sayısına böl: $${over(1, a * N, `${base}^${N}`)} + c$.`], data: { kind, src: `${base}^${n}` },
        });
      },
    },
    {
      id: 'yerine', short: 'Değişken değiştirme', title: 'İçine u de: x’ler birlikte gitsin',
      scene: 'kilit', setup: { g: 0, d: 0 },
      wonder: {
        say: 'Bir siparişte ürünler 40 dolar, kargo 200 lira. Toplamı lira olarak istiyorsun.',
        ask: 'Ne yaparsın?',
        options: ['40 ile 200’ü toplarım', 'Doları liraya çevirir, sonra toplarım', 'Kargoyu silerim'], answer: 1,
        why: 'Karışık birim toplanmaz. Değişken değiştirirken de öyle: $x$’lerin **hepsi**, $dx$ dahil, $u$ cinsinden yazılır.',
      },
      mission: {
        say: 'Üstte içteki ifadenin türevi, ortada dışarıdaki çarpan var. Oranları sabitse çarpan ile $dx$ birleşip $du$ olur. Her satır kendi en uzun çubuğuna göre çizildi.',
        goals: [{ text: 'İç $x^2 + 1$ iken oranı **sabitle**.', done: (s) => s.g === 0 && steady(s) }, { text: 'İç $3\\sqrt{x} + 2$ iken oranı sabitle.', done: (s) => s.g === 2 && steady(s) }],
        hints: ["$(x^2 + 1)' = 2x$. Hangi çarpan bununla aynı oranda büyür?", "$(3\\sqrt{x} + 2)' = \\dfrac{3}{2\\sqrt{x}}$. Çubuklar $x$ büyüdükçe kısalıyor."],
        sample: { g: 2, d: 3 },
      },
      story: [
        { say: 'İç $x^2 + 1$, türevi $2x$. Dışarıdaki çarpan $x$. Oran her $x$ için $\\dfrac{1}{2}$.', set: { g: 0, d: 1 } },
        { say: '$u = x^2 + 1$ de. $du = 2x\\,dx$, yani $x\\,dx = \\dfrac{1}{2}\\,du$. Çarpan $x$ ile $dx$ **birlikte** gitti.', set: {} },
        { say: 'Geriye yalnız $u$ kaldı: $\\dfrac{1}{2}\\int u^3\\,du = \\dfrac{u^4}{8} + c = \\dfrac{(x^2 + 1)^4}{8} + c$.', set: {} },
        { say: 'Dışarıda $x$ yoksa oran değişiyor; $x$ kalır. $\\int (x^2 + 1)^3\\,dx$ böyle bitmez, parantezi açarsın.', set: { d: 0 } },
        { say: '$3\\sqrt{x} + 2$ türevi $\\dfrac{3}{2\\sqrt{x}}$. Dışarıda $\\dfrac{1}{\\sqrt{x}}$ görünce oran $\\dfrac{2}{3}$: bu iç de hazır.', set: { g: 2, d: 3 } },
      ],
      rule: "$\\int f(g(x)) \\cdot g'(x)\\,dx = \\int f(u)\\,du$, $u = g(x)$.\n\n1. Parantezin, kökün ya da üssün **içine** $u$ de.\n2. $du = g'(x)\\,dx$ yaz. Dışarıdaki çarpan $g'(x)$’in sabit katıysa $dx$ ile birlikte gider.\n3. Yalnız $u$ kalınca integrali al, sonra $u$ yerine $g(x)$ koy.\n\nÇarpan uymuyorsa parantezi açmayı ya da terim terim bölmeyi dene.",
      hook: { icon: '💱', cue: 'İçteki ifadeye $u$ dedin. İlk neye bakarsın?', line: 'İçin türevi dışarıda mı?', means: "Zincir kuralı dışarıya $g'(x)$ çarpanı bırakır. Dışarıda bunun sabit katı varsa $dx$ ile birleşip $du$ olur ve $x$ kalmaz." },
      check: (rng) => {
        const kind = pick(rng, ['kuvvet', 'kuvvet', 'kok', 'karekok']); const N = int(rng, 3, 6);
        if (kind === 'karekok') {
          const [b, k] = [nz(rng, -6, 9), pick(rng, [1, 1, 2, 3, 6])]; const [body, root] = [`(x^2 ${signed(b)})`, `\\sqrt{x^2 ${signed(b)}}`]; const F = (p, q) => plus(over(p, q, `${body}${root}`));
          return quiz(rng, {
            stem: `$\\int ${over(k, 1, 'x')}${root}\\,dx$ aşağıdakilerden hangisine eşittir?`, right: F(k, 3), format: String,
            wrong: [[F(2 * k, 3), '$x\\,dx = \\dfrac{1}{2}\\,du$; bu $\\dfrac{1}{2}$ unutulmuş.'], [F(k, 1), 'Yeni üsse, $\\dfrac{3}{2}$’ye bölünmemiş.'], [F(3 * k, 4), '$\\dfrac{3}{2}$ ile çarpılmış; bölünmeliydi.'], [plus(over(k, 3, root)), 'Üs $\\dfrac{1}{2}$ kalmış; 1 artmalıydı.']],
            first: `Kökün içine $u$ de: $u = x^2 ${signed(b)}$.`, solution: [`$u = x^2 ${signed(b)}$, $du = 2x\\,dx$, $x\\,dx = \\dfrac{1}{2}\\,du$.`, `$${lead(k, 2)}\\int u^{1/2}\\,du = ${lead(k, 2)}${k === 2 ? '' : ' \\cdot '}\\dfrac{2}{3}u^{3/2} + c = ${over(k, 3, 'u\\sqrt{u}')} + c$.`, `$u$ yerine $x^2 ${signed(b)}$ yaz.`], data: { src: `${k}x${root}` },
          });
        }
        if (kind === 'kok') {
          const [a, b] = [pick(rng, [3, 4, 5, 6]), nz(rng, -5, 7)]; const body = `(${a}\\sqrt{x} ${signed(b)})`; const F = (p, q) => plus(over(p, q, `${body}^${N}`));
          return quiz(rng, {
            stem: `$\\int \\dfrac{${body}^${N - 1}}{\\sqrt{x}}\\,dx$ aşağıdakilerden hangisine eşittir?`, right: F(2, a * N), format: String,
            wrong: [[F(1, N), "$dx$ olduğu gibi $du$ yapılmış; içteki ifadenin türevi hesaba katılmamış."], [F(a, 2 * N), 'Oran ters çevrilmiş.'], [F(2 * a, N), `İçteki $${a}$ bölen olmalıydı, çarpan olmuş.`], [F(2, a), `Yeni üsse, ${say(N)} sayısına bölünmemiş.`], [F(1, a * N), "$(\\sqrt{x})' = \\dfrac{1}{2\\sqrt{x}}$; paydadaki 2 unutulmuş."]],
            first: 'Dışarıda $\\dfrac{1}{\\sqrt{x}}$ var. Hangi içerinin türevinde o çıkar?', solution: [`$u = ${a}\\sqrt{x} ${signed(b)}$, $du = \\dfrac{${a}}{2\\sqrt{x}}\\,dx$, $\\dfrac{dx}{\\sqrt{x}} = ${du(2, a)}$.`, `$${lead(2, a)}\\int u^${N - 1}\\,du = ${over(2, a * N, `u^${N}`)} + c$; $u$ yerine içteki ifadeyi yaz.`], data: { src: `\\dfrac{${body}^${N - 1}}{\\sqrt{x}}` },
          });
        }
        const [p, b, k] = [pick(rng, [2, 2, 3]), nz(rng, -5, 7), pick(rng, [1, 1, 2, 3, 6])]; const inner = `x^${p} ${signed(b)}`; const body = `(${inner})`; const out = over(k, 1, p === 2 ? 'x' : 'x^2'); const F = (m, q) => plus(over(m, q, `${body}^${N}`));
        return quiz(rng, {
          stem: `$\\int ${out}${body}^${N - 1}\\,dx$ aşağıdakilerden hangisine eşittir?`, right: F(k, p * N), format: String,
          wrong: [[F(k, N), `$(${inner})' = ${p === 2 ? '2x' : '3x^2'}$; buradaki ${p} hesaba katılmamış.`], [F(k * p, N), `${p} ile çarpılmış; bölünmeliydi.`], [F(k, p), `Yeni üsse, ${say(N)} sayısına bölünmemiş.`], [plus(over(k, p * N, `x^${p}${body}^${N}`)), `Çarpan $${out}$, $dx$ ile birlikte $du$ içinde gitti; ayrıca integrali alınmaz.`], [F(k, p * (N - 1)), null]],
          first: 'Parantezin içine $u$ de. Türevi dışarıda var mı?', solution: [`$u = ${inner}$, $du = ${p === 2 ? '2x' : '3x^2'}\\,dx$, $${out}\\,dx = ${du(k, p)}$.`, `$${lead(k, p)}\\int u^${N - 1}\\,du = ${over(k, p * N, `u^${N}`)} + c$; $u$ yerine $${inner}$ yaz.`], data: { src: `${out}${body}^${N - 1}` },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'sonucu-verilmis', title: 'İntegralin sonucu verilmiş', exam: 'AYT',
      see: 'İçinde $f(x)$ geçen bir integralin **eşiti yazılmış**; senden $f$ isteniyor.',
      move: 'İki yanın türevini al. Solda integral kalkar, içi kalır.',
      trap: 'Verilen eşite doğrudan $x$ değerini koymak: o ifade $f(x)$ değil, integralin sonucudur.',
      make: (rng) => {
        const kind = pick(rng, ['duz', 'xli', 'bolu']); const t = pick(rng, kind === 'duz' ? [-2, -1, 1, 2, 3] : [-2, 2, 3, -3]);
        const F = until(rng, () => (kind === 'xli' ? [0, 0, nz(rng, -5, 6), nz(rng, -3, 4)] : [0, int(rng, -6, 6), nz(rng, -5, 5), pick(rng, [1, 1, 2, -1])]), (P) => { const v = polyAt(slopeOf(P), t); return v && v !== polyAt(P, t) && (kind === 'duz' || good(v, v / t, v * t, polyAt(P, t))); });
        const f = slopeOf(F); const v = polyAt(f, t); const right = kind === 'duz' ? v : kind === 'xli' ? v / t : v * t; const left = { duz: 'f(x)', xli: 'x \\cdot f(x)', bolu: '\\dfrac{f(x)}{x}' }[kind]; const own = kind === 'duz' ? f : kind === 'xli' ? f.slice(1) : [0, ...f];
        return quiz(rng, {
          stem: `$\\int ${left}\\,dx = ${poly(F)} + c$ olduğuna göre, $f(${t})$ kaçtır?`, right,
          wrong: [[polyAt(F, t), `Verilen eşite $x = ${t}$ konmuş; bu, $f(${t})$ değil.`], ...(kind === 'duz' ? [] : [[v, `Bu, $${left}$ ifadesinin değeri; $f(${t})$ için ${kind === 'xli' ? `$${t}$ sayısına böl` : `$${t}$ ile çarp`}.`]]), [polyAt(slopeOf(f), t), 'Türev iki kez alınmış.'], [-right, null], [right + t, null]],
          first: 'İki yanın türevini al.', solution: [`$${left} = ${poly(f)}$.`, ...(kind === 'duz' ? [] : [kind === 'xli' ? `$x$’e böl: $f(x) = ${poly(own)}$.` : `$x$ ile çarp: $f(x) = ${poly(own)}$.`]), `$f(${t}) = ${plug(own, t)}$.`], data: { kind, src: poly(F), t },
        });
      },
    },
    {
      id: 'ac-bol', title: 'Çarpım ya da bölüm: önce aç', exam: 'AYT',
      see: 'İçeride çarpım ya da kesir var ama **içteki ifadenin türevi dışarıda yok**.',
      move: 'Parantezleri çarp ya da her terimi paydaya böl. Sonra terim terim integral al.',
      trap: 'Çarpanların integralini ayrı ayrı alıp çarpmak. İntegralde böyle bir kural yok.',
      make: (rng) => {
        const kind = pick(rng, ['carp', 'bol', 'kare']);
        if (kind === 'carp') {
          const [p, q] = until(rng, () => [nz(rng, -5, 5), nz(rng, -5, 5)], ([x, y]) => x < y && x + y !== 0); const f = polyMul([p, 1], [q, 1]).map((v) => 6 * v); const F = [0, f[0], f[1] / 2, f[2] / 3];
          return quiz(rng, {
            stem: `$\\int 6(${lin(1, p)})(${lin(1, q)})\\,dx$ aşağıdakilerden hangisine eşittir?`, right: plus(poly(F)), format: String,
            wrong: [[plus(poly([0, 6 * p * q, 3 * (p + q), 2].map((v, i) => (i === 2 ? -v : v)))), 'Ortadaki terimin işareti kaçmış.'], [plus(poly([0, f[0], f[1], f[2]])), 'Üsler artmış ama yeni üsse bölünmemiş.'], [plus(poly([0, 0, f[1] / 2, f[2] / 3])), `Sabit terim $${f[0]}$ unutulmuş; onun integrali $${lin(f[0], 0)}$.`], [plus(poly(slopeOf(f))), 'Bu, türev.'], [plus(poly([0, 0, 0, 2])), 'Yalnız $x^2$’li terimin integrali alınmış.']],
            first: 'Önce parantezleri çarp.', solution: [`$6(${lin(1, p)})(${lin(1, q)}) = ${poly(f)}$.`, `Terim terim: $${poly(F)} + c$.`], data: { src: `6(${lin(1, p)})(${lin(1, q)})` },
          });
        }
        if (kind === 'bol') {
          const [a, b, d] = until(rng, () => [pick(rng, [1, 2, 3, -1, -2]), nz(rng, -5, 5), nz(rng, -6, 6)], ([x, y]) => x !== y); const f = [d, 2 * b, 3 * a]; const F = [0, d, b, a]; const top = poly([0, ...f]);
          return quiz(rng, {
            stem: `$\\int \\dfrac{${top}}{x}\\,dx$ aşağıdakilerden hangisine eşittir?`, right: plus(poly(F)), format: String,
            wrong: [[plus(fracs([0, 0, rat(d, 2), rat(2 * b, 3), rat(3 * a, 4)])), 'Yalnız payın integrali alınmış; paydadaki $x$’e bölünmemiş.'], [plus(poly([0, d, 2 * b, 3 * a])), 'Üsler artmış ama yeni üsse bölünmemiş.'], [plus(poly(slopeOf(f))), 'Bu, türev.'], [plus(poly([d, 0, b, a])), `$${d}$ sayısının integrali $${lin(d, 0)}$ olur.`]],
            first: 'Paydaki her terimi paydadaki $x$’e böl.', solution: [`$\\dfrac{${top}}{x} = ${poly(f)}$.`, `Terim terim: $${poly(F)} + c$.`], data: { src: `\\dfrac{${top}}{x}` },
          });
        }
        const a = pick(rng, [2, 3, 4, 5, 6, 7, 8, -2, -3, -4, -5, -6]); const F = (t) => plus(t);
        return quiz(rng, {
          stem: `$\\int \\dfrac{x^2 - ${a * a}}{${lin(1, -a)}}\\,dx$ aşağıdakilerden hangisine eşittir?`, right: F(`\\dfrac{x^2}{2} ${signed(a)}x`), format: String,
          wrong: [[F(`\\dfrac{x^2}{2} ${signed(-a)}x`), `$x^2 - ${a * a}$ ifadesinin sadeleşmeyen çarpanı $${lin(1, a)}$.`], [F(`x^2 ${signed(a)}x`), '$x$’in integrali $\\dfrac{x^2}{2}$ olur.'], [F(`\\dfrac{x^2}{2} ${signed(a)}`), `$${a}$ sayısının integrali $${lin(a, 0)}$ olur.`], [F(`\\dfrac{x^3}{3} - ${a * a}x`), 'Yalnız payın integrali alınmış; payda bir yere gitmedi.']],
          first: 'Payı çarpanlarına ayır, sadeleştir.', solution: [`$\\dfrac{(${lin(1, -a)})(${lin(1, a)})}{${lin(1, -a)}} = ${lin(1, a)}$.`, `$\\int (${lin(1, a)})\\,dx = \\dfrac{x^2}{2} ${signed(a)}x + c$.`], data: { src: `\\dfrac{x^2 - ${a * a}}{${lin(1, -a)}}` },
        });
      },
    },
    {
      id: 'ikinci-turevden', title: 'f″ verilmiş: iki kez geri sar', exam: 'AYT',
      see: "$f''$ ile birlikte **iki** bilgi verilmiş.",
      move: "Bir integral, bir bilgi: önce $f'$ ve sabiti, sonra $f$ ve sabiti.",
      trap: "İki sabiti aynı harfle yazıp aynı sayı sanmak ya da ilk sabitin integralini unutmak: $\\int c_1\\,dx = c_1x$.",
      make: (rng) => {
        if (rng() < 0.4) {
          const [k, r, m] = until(rng, () => [pick(rng, [2, 4, 6, 8]), nz(rng, -4, 4), int(rng, -9, 9)], ([x, y, z]) => good((x * y * y) / 2 + z, z, (-x * y * y) / 2 + z, x * y * y + z, (x * y * y) / 2)); const h = (k * r * r) / 2;
          return quiz(rng, {
            stem: `Gerçel sayılarda tanımlı bir $f$ fonksiyonu her $x$ için $f''(x) = ${k}$ eşitliğini sağlıyor. $f$ fonksiyonunun yerel minimum noktası $(${r}, ${m})$ olduğuna göre, $f(0)$ kaçtır?`, right: h + m,
            wrong: [[m, `Bu, $f(${r})$.`], [m - h, 'İkinci sabitin işareti kaçmış.'], [h, 'Yerel minimum değeri hesaba katılmamış.'], [k * r * r + m, `$${k}x$ ifadesinin integrali $${poly([0, 0, k / 2])}$ olur; 2’ye bölünmemiş.`]],
            first: `Yerel minimumda $f'(${r}) = 0$; ikinci bilgi $f(${r}) = ${m}$.`, solution: [`$f'(x) = ${lin(k, 0)} + c_1$ ve $f'(${r}) = 0$: $c_1 = ${-k * r}$.`, `$f(x) = ${poly([0, -k * r, k / 2])} + c_2$ ve $f(${r}) = ${-h} + c_2 = ${m}$: $c_2 = ${h + m}$.`, `$f(0) = c_2 = ${h + m}$.`], data: { src: `${k}`, p: r, P: 0, s: r, S: m, t: 0 },
          });
        }
        const [a, b, d, e, p, t] = until(rng, () => [pick(rng, [1, 1, 2, -1]), int(rng, -4, 4), nz(rng, -6, 6), nz(rng, -8, 8), pick(rng, [-1, 1, 2]), pick(rng, [-1, 1, 2, 3, -2])], ([x, y, z, w, q, u]) => { const G = [w, z, y, x]; const g = slopeOf(G); return u !== q && polyAt(g, q) !== z && good(polyAt(G, u), polyAt(G, u) - w, polyAt(G, u) - z * u, polyAt(g, u), polyAt(G, u) - z * u + polyAt(g, q) * u); });
        const F = [e, d, b, a]; const f = slopeOf(F); const g = slopeOf(f); const part = polyAt([0, 0, b, a], t); const P = polyAt(f, p);
        return quiz(rng, {
          stem: `Gerçel sayılarda iki kez türevli bir $f$ fonksiyonu için $f''(x) = ${poly(g)}$, $f'(${p}) = ${P}$ ve $f(0) = ${e}$ olduğuna göre, $f(${t})$ kaçtır?`, right: polyAt(F, t),
          wrong: [[part + e, 'İlk sabitin integrali unutulmuş: $\\int c_1\\,dx = c_1x$.'], [part + P * t + e, `İlk sabit $f'(${p})$ sanılmış; $x = ${p}$ konup bulunmalı.`], [polyAt(f, t), `Bu, $f'(${t})$.`], [polyAt(F, t) - e, '$f(0)$ değeri eklenmemiş.']],
          first: "Önce $f'$: integral al, sabiti ikinci bilgiden bul.", solution: [`$f'(x) = ${poly([0, 2 * b, 3 * a])} + c_1$; $f'(${p}) = ${P - d} + c_1 = ${P}$, $c_1 = ${d}$.`, `$f(x) = ${poly([0, d, b, a])} + c_2$; $f(0) = c_2 = ${e}$.`, `$f(${t}) = ${polyAt(F, t) - e} ${signed(e)} = ${polyAt(F, t)}$.`], data: { src: poly(g), p, P, s: 0, S: e, t },
        });
      },
    },
    {
      id: 'dogrusal-turev', title: 'Türevin grafiği bir doğru', exam: 'AYT',
      see: "Şekilde **$f'$** bir doğru; $f$’nin bir değeri ayrıca verilmiş.",
      move: "Doğrunun denklemini iki noktadan yaz, integralini al, $c$’yi verilen değerden bul.",
      trap: "$f'$ grafiğinde okuduğun yüksekliği $f$’nin değeri sanmak.",
      make: (rng) => {
        const [r, m, q] = until(rng, () => [nz(rng, -5, 5), nz(rng, -4, 4), nz(rng, -8, 9)], ([x, k, y]) => (k * x * x) % 2 === 0 && Math.abs(k * x) <= 12 && good((-k * x * x) / 2 + y, y, (k * x * x) / 2 + y, -k * x, (-k * x * x) / 2, -k * x * x + y)); const b = -m * r; const h = (-m * r * r) / 2; const up = m > 0; const ask = rng() < 0.5; const X = Math.max(3, Math.abs(r) + 2);
        const figure = { x: [-X, X], y: [-1.8 * Math.abs(b), 1.8 * Math.abs(b)], xTickStep: 100, yTickStep: 1000, xLabel: 'x', yLabel: 'f′', height: 320, grid: false, items: [{ type: 'line', a: m, b: -1, c: -b, color: 'blue', width: 3.4 }, { type: 'point', x: r, y: 0, color: 'navy', r: 6, label: say(r), dx: r * b > 0 ? 10 : -10, dy: -12, anchor: r * b > 0 ? 'start' : 'end' }, { type: 'point', x: 0, y: b, color: 'navy', r: 6, label: say(b), dx: r * b > 0 ? 12 : -12, dy: -6, anchor: r * b > 0 ? 'start' : 'end' }], ariaLabel: `f türevinin grafiği, (${say(r)}; 0) ve (0; ${say(b)}) noktalarından geçen bir doğru` };
        return quiz(rng, {
          stem: `Şekilde $f$ fonksiyonunun **türevinin** grafiği olan doğru verilmiştir. $f(0) = ${q}$ olduğuna göre, ${ask ? `$f(${r})$ kaçtır?` : `$f$ fonksiyonunun yerel ${up ? 'minimum' : 'maksimum'} değeri kaçtır?`}`, right: h + q,
          wrong: [[b, "Bu, $f'$ doğrusunun $y$ eksenini kestiği yer."], [q, 'Bu, $f(0)$.'], [q - h, 'Değişim ters yönde eklenmiş.'], [h, '$f(0)$ değeri eklenmemiş.'], [2 * h + q, `$${lin(m, 0)}$ ifadesinin integrali $${over(m, 2, 'x^2')}$ olur; 2’ye bölünmemiş.`]],
          first: `Doğru $(0, ${b})$ ve $(${r}, 0)$ noktalarından geçiyor.`, solution: [`$f'(x) = ${lin(m, b)}$.`, `$f(x) = ${over(m, 2, 'x^2')} ${b < 0 ? '-' : '+'} ${coef(Math.abs(b), 'x')} + c$; $f(0) = c = ${q}$.`, ...(ask ? [] : [`$f'$ işareti $x = ${r}$ noktasında değişiyor: yerel ${up ? 'minimum' : 'maksimum'} orada.`]), `$f(${r}) = ${(m * r * r) / 2} ${signed(b * r)} ${signed(q)} = ${h + q}$.`], figure, data: { q, r },
        });
      },
    },
    {
      id: 'donusum-yaz', title: 'Dönüşüm hazır, yeni integral soruluyor', exam: 'AYT',
      see: 'Soru $u = \\ldots$ dönüşümünü vermiş; şıklarda **$u$’lu integraller** var.',
      move: '$du$’yu yaz. Artan $x$’leri de $u$ cinsinden yaz: $u = x^2 + 3$ ise $x^2 = u - 3$.',
      trap: '$dx$’i olduğu gibi $du$ yapmak. $du$, içteki ifadenin türeviyle birlikte gelir.',
      make: (rng) => {
        const kind = pick(rng, ['kare', 'kok', 'dogru']); const [b, n] = [nz(rng, -5, 6), int(rng, 3, 7)];
        const conv = (p, q, s, body, v = b) => `$${lead(p, q)}\\int (u ${signed(s * v)})${body}\\,du$`; const P = `u^${n}`;
        if (kind === 'kok') return quiz(rng, {
          stem: `$\\int x\\sqrt{${lin(1, b)}}\\,dx$ integralinde $u = ${lin(1, b)}$ dönüşümü yapılırsa aşağıdakilerden hangisi elde edilir?`, right: conv(1, 1, -1, '\\sqrt{u}'), format: String,
          wrong: [[conv(1, 1, 1, '\\sqrt{u}'), `$u = ${lin(1, b)}$ ise $x = ${lin(1, -b, 'u')}$.`], [conv(1, 2, -1, '\\sqrt{u}'), '$du = dx$; dışarıya $\\dfrac{1}{2}$ gelmez.'], ['$\\int u\\sqrt{u}\\,du$', '$x$ ile $u$ aynı sayı değil; $x$ yerine $u$ konmuş.'], [conv(1, 1, -1, 'u'), 'Kök kaybolmuş.']],
          first: '$x$’i $u$ cinsinden yaz.', solution: [`$u = ${lin(1, b)}$: $du = dx$ ve $x = ${lin(1, -b, 'u')}$.`, `$\\int (${lin(1, -b, 'u')})\\sqrt{u}\\,du$.`], data: { src: `x\\sqrt{${lin(1, b)}}`, inner: lin(1, b) },
        });
        if (kind === 'dogru') {
          const a = until(rng, () => pick(rng, [2, 3, 4, 5]), (x) => gcd(x, b) === 1); return quiz(rng, {
            stem: `$\\int x(${lin(a, b)})^${n}\\,dx$ integralinde $u = ${lin(a, b)}$ dönüşümü yapılırsa aşağıdakilerden hangisi elde edilir?`, right: conv(1, a * a, -1, P), format: String,
            wrong: [[conv(1, a, -1, P), `$${a}$ iki kez bölen olur: biri $x$’ten, biri $dx$’ten.`], [conv(1, a * a, 1, P), `$u = ${lin(a, b)}$ ise $x = \\dfrac{${lin(1, -b, 'u')}}{${a}}$; işaret kaçmış.`], [conv(1, 1, -1, P), `$x = \\dfrac{${lin(1, -b, 'u')}}{${a}}$ ve $dx = \\dfrac{1}{${a}}\\,du$; bölenler yazılmamış.`], [`$${lead(1, a)}\\int ${P}\\,du$`, 'Dışarıdaki $x$ kaybolmuş; onu da $u$ cinsinden yaz.']],
            first: '$x$ ve $dx$, ikisini de $u$ cinsinden yaz.', solution: [`$x = \\dfrac{${lin(1, -b, 'u')}}{${a}}$ ve $dx = \\dfrac{1}{${a}}\\,du$.`, `$\\int \\dfrac{${lin(1, -b, 'u')}}{${a}} \\cdot u^${n} \\cdot \\dfrac{1}{${a}}\\,du = \\dfrac{1}{${a * a}}\\int (${lin(1, -b, 'u')})u^${n}\\,du$.`], data: { src: `x(${lin(a, b)})^${n}`, inner: lin(a, b) },
          });
        }
        return quiz(rng, {
          stem: `$\\int x^3(x^2 ${signed(b)})^${n}\\,dx$ integralinde $u = x^2 ${signed(b)}$ dönüşümü yapılırsa aşağıdakilerden hangisi elde edilir?`, right: conv(1, 2, -1, P), format: String,
          wrong: [[conv(1, 1, -1, P), '$x\\,dx = \\dfrac{1}{2}\\,du$; bu $\\dfrac{1}{2}$ unutulmuş.'], [conv(1, 2, 1, P), `$u = x^2 ${signed(b)}$ ise $x^2 = ${lin(1, -b, 'u')}$.`], [`$\\dfrac{1}{2}\\int ${P}\\,du$`, '$x^3 = x^2 \\cdot x$; kalan $x^2$ kaybolmuş.'], [conv(2, 1, -1, P), '2 ile çarpılmış; bölünmeliydi.']],
          first: '$x^3$’ü $x^2 \\cdot x$ diye ayır: $x\\,dx$, $du$ için gerekli.', solution: [`$du = 2x\\,dx$, $x\\,dx = \\dfrac{1}{2}\\,du$; kalan $x^2 = ${lin(1, -b, 'u')}$.`, `$\\dfrac{1}{2}\\int (${lin(1, -b, 'u')})u^${n}\\,du$.`], data: { src: `x^3(x^2 ${signed(b)})^${n}`, inner: `x^2 ${signed(b)}` },
        });
      },
    },
    {
      id: 'd-ile-integral', title: 'd ile ∫ yan yana', exam: 'AYT',
      see: 'Aynı satırda hem $\\int$ hem de $\\dfrac{d}{dx}$, $d(\\ldots)$ ya da $dy$ var.',
      move: 'İçten dışa oku. Önce $\\int$, sonra türev: içerideki **aynen** kalır. Önce türev, sonra $\\int$: sonuna $c$ gelir.',
      trap: '“Birbirini götürür” deyip geçmek. Türev **sonda** ise $c$ silinir; türev **başta** ise sabit silinmiştir, yerine $c$ yazılır.',
      make: (rng) => {
        const kind = pick(rng, ['deger', 'sabit', 'sabit', 'dif', 'harf']);
        if (kind === 'sabit') {
          const [G, p, t, P] = until(rng, () => [[nz(rng, -7, 8), nz(rng, -6, 6), pick(rng, [1, 1, 2, -1])], int(rng, -2, 2), int(rng, -3, 4), nz(rng, -9, 9)], ([g, x, y, z]) => { const v = polyAt(g, y); return x !== y && polyAt(g, x) - g[0] !== z && good(v - polyAt(g, x) + z, v, v - g[0] + z, polyAt(slopeOf(g), y), v - polyAt(g, x)); });
          const [m, b, a] = G; const K = polyAt([0, b, a], p); const right = polyAt(G, t) - polyAt(G, p) + P;
          return quiz(rng, {
            stem: `$f(x) = \\int d(${poly(G)})$ ve $f(${p}) = ${P}$ olduğuna göre, $f(${t})$ kaçtır?`, right,
            wrong: [[polyAt(G, t), `İçteki ${say(m)} aynen bırakılmış; türevde silinir, yerine $c$ gelir.`], [polyAt(slopeOf(G), t), "Bu, $f'(" + t + ')$.'], [polyAt([0, b, a], t) + P, `$c = ${P}$ sanılmış; $f(${p})$ içinde $x$’li terimler de var.`], [polyAt([0, b, a], t), '$c$ yazılmamış.']],
            first: `Önce türev, sonra integral: $f(x) = ${poly([0, b, a])} + c$.`, solution: [`İçteki ${say(m)} türevde silinir: $f(x) = ${poly([0, b, a])} + c$.`, seal(p, K, P), `$f(${t}) = ${polyAt([0, b, a], t) ? `${polyAt([0, b, a], t)} ${signed(P - K)}` : 'c'} = ${right}$.`], data: { kind, src: poly(G), p, P, t },
          });
        }
        if (kind === 'harf') {
          const [a, n] = [pick(rng, [1, 2, 3, 4, 5, 6]), pick(rng, [2, 3, 4])]; const [x, down] = [coef(a, `x^${n}`), `${n - 1 > 1 ? `x^${n - 1}` : 'x'}`];
          return quiz(rng, {
            stem: `$\\dfrac{d}{dx}\\left(\\int ${x}\\,dk\\right)$ ifadesinin eşiti aşağıdakilerden hangisidir?`, right: `$${a * n}k${down}$`, format: String,
            wrong: [[`$${x}$`, 'Harflere bakılmamış: integral $dk$, türev $dx$. Farklı harfler birbirini götürmez.'], [`$${coef(a, `kx^${n}`)} + c$`, 'Bu yalnız integral; dıştaki türev alınmamış.'], [`$${a * n}${down}$`, `$k$ kaybolmuş: $\\int ${x}\\,dk = ${coef(a, `kx^${n}`)} + c$.`], [`$${a * n}k${down} + c$`, 'Türev en son alındı; $c$ silinir.'], [`$${coef(a, `k^${n}`)}$`, null]],
            first: '$dk$: burada değişen harf $k$, $x$ ise sabit.', solution: [`$\\int ${x}\\,dk = ${coef(a, `kx^${n}`)} + c$; $x$ burada sayı gibi durur.`, `Şimdi $x$’e göre türev: $${a * n}k${down}$.`], data: { kind, src: x },
          });
        }
        const [F, t] = until(rng, () => [[0, nz(rng, -7, 8), nz(rng, -4, 5), pick(rng, [1, 1, 2, -1])], nz(rng, -3, 3)], ([G, x]) => { const g = slopeOf(G); return good(polyAt(g, x), polyAt(G, x), polyAt(slopeOf(g), x), polyAt(g, x) - g[0]); }); const f = slopeOf(F);
        if (kind === 'dif') {
          const plain = rng() < 0.4; const [src, d] = plain ? [poly(F), f] : [`\\int (${poly(f)})\\,dx`, f]; const back = slopeOf(f);
          return quiz(rng, {
            stem: `$y = ${src}$ olduğuna göre, $dy$ aşağıdakilerden hangisidir?`, right: `$(${poly(d)})\\,dx$`, format: String,
            wrong: [[`$${poly(d)}$`, '$dx$ yazılmamış: $dy = y\' \\cdot dx$.'], [`$(${poly(back)})\\,dx$`, plain ? 'Türev iki kez alınmış.' : 'Önce integral, sonra türev: içerideki aynen kalmalıydı; bir türev daha alınmış.'], [plain ? `$(${poly(F)})\\,dx$` : `$(${poly(F)} + c)\\,dx$`, 'Bu, $y \\cdot dx$; $y$’nin türevi yazılmalıydı.'], [plain ? `$(${poly(d)})\\,dx + c$` : `$${poly(F)} + c$`, plain ? '$c$ integralden gelir; burada integral yok.' : 'Bu, $y$’nin kendisi.']],
            first: "$dy = y' \\cdot dx$. $y'$ nedir?", solution: [plain ? `$y' = ${poly(d)}$.` : `$y$ bir integral; türevi, integralin içi: $y' = ${poly(d)}$.`, `$dy = (${poly(d)})\\,dx$.`], data: { kind, src: poly(plain ? F : f), plain },
          });
        }
        const right = polyAt(f, t);
        return quiz(rng, {
          stem: `$f(x) = \\dfrac{d}{dx}\\left(\\int (${poly(f)})\\,dx\\right)$ olduğuna göre, $f(${t})$ kaçtır?`, right,
          wrong: [[polyAt(slopeOf(f), t), 'Bir türev fazla alınmış.'], [polyAt(F, t), 'İntegral alınmış, dıştaki türev unutulmuş.'], [right - f[0], `Sabit terim ${say(f[0])} silinmiş. Silinen, integralden gelen $c$’dir.`]],
          first: 'İçten dışa: önce integral, sonra türev. Geriye ne kalır?', solution: [`İntegral $c$’yi ekler, türev siler: $f(x) = ${poly(f)}$.`, `$f(${t}) = ${plug(f, t)}$.`], data: { kind, src: poly(f), t },
        });
      },
    },
    {
      id: 'd-ac', title: 'dx yerine d(…): d’yi aç', exam: 'AYT',
      see: 'İntegralin sonunda $dx$ yerine $d(x^2 + 7)$ gibi **bir ifadenin $d$’si** var.',
      move: "$d(h)$ yerine $h'(x)\\,dx$ yaz, çarp, terim terim integral al. İçerisi $h$’nin kendisiyse hiç açma: $\\int h^n\\,d(h) = \\dfrac{h^{n+1}}{n+1} + c$.",
      trap: '$d(x^2)$’yi $dx$ gibi okumak. $x^2$ cetvelindeki adım, $x$ cetvelindekinin $2x$ katıdır.',
      make: (rng) => {
        const kind = pick(rng, ['kare', 'kare', 'kup', 'ayni']); const k = nz(rng, -6, 9);
        if (kind === 'ayni') {
          const n = int(rng, 2, 6); const [h, e] = [`x^2 ${signed(k)}`, n + 1]; const H = `(${h})^${e}`;
          return quiz(rng, {
            stem: `$\\int (${h})^${n}\\,d(${h})$ integralinin eşiti aşağıdakilerden hangisidir?`, right: plus(over(1, e, H)), format: String,
            wrong: [[plus(over(1, 2 * e, H)), '2’ye bölünmüş. $dx$ yazsaydı dışarıda $2x$ aranırdı; burada $d$’nin içi zaten hazır.'], [plus(H), `Yeni üsse, ${ek(e, 'e')} bölünmemiş.`], [plus(`${n}(${h})^${n - 1}`.replace('^1', '')), 'Bu, türev.'], [plus(over(1, e, `x${H}`)), 'Fazladan bir $x$ gelmiş; integral $x$’e göre değil, parantezin tamamına göre.']],
            first: 'Üssün içi ile $d$’nin içi aynı. Parantezin tamamına $u$ de.', solution: [`$u = ${h}$ dersek soru $\\int u^${n}\\,du$ olur.`, `$${over(1, e, `u^${e}`)} + c = ${over(1, e, H)} + c$.`], data: { src: `(${h})^${n}`, inner: h },
          });
        }
        if (kind === 'kup') {
          const m = pick(rng, [4, 8, 12]); const h = poly([0, k, 0, 1]); const F = [0, 0, (m * k) / 2, 0, (3 * m) / 4]; const f = [0, m * k, 0, 3 * m];
          return quiz(rng, {
            stem: `$\\int ${lin(m, 0)}\\,d(${h})$ integralinin eşiti aşağıdakilerden hangisidir?`, right: plus(poly(F)), format: String,
            wrong: [[plus(poly([0, 0, m / 2])), `$d(${h})$, $dx$ gibi okunmuş; $${poly([k, 0, 3])}$ çarpanı kaybolmuş.`], [plus(poly(f)), 'Çarpım açılmış ama integrali alınmamış.'], [plus(poly([0, 0, m * k, 0, 3 * m])), 'Üsler artmış ama yeni üsse bölünmemiş.'], [plus(poly([0, 0, m * k, 0, m])), `$${lin(m, 0)}$ ile $${h}$ çarpılmış; ne türev ne integral var.`], [plus(poly([0, 0, (-m * k) / 2, 0, (3 * m) / 4])), null]],
            first: `$d(${h}) = (${poly([k, 0, 3])})\\,dx$.`, solution: [`$${lin(m, 0)} \\cdot (${poly([k, 0, 3])}) = ${poly(f)}$.`, `$\\int (${poly(f)})\\,dx = ${poly(F)} + c$.`], data: { src: lin(m, 0), inner: h },
          });
        }
        const [a, b, r] = until(rng, () => [pick(rng, [1, 2, 3, -1]), nz(rng, -3, 3), nz(rng, -6, 6)], ([x, y, z]) => good(x, y, z)); const g = [r, 3 * b, 2 * a]; const f = [0, 2 * r, 6 * b, 4 * a]; const h = `x^2 ${signed(k)}`;
        return quiz(rng, {
          stem: `$\\int (${poly(g)})\\,d(${h})$ integralinin eşiti aşağıdakilerden hangisidir?`, right: plus(poly([0, 0, r, 2 * b, a])), format: String,
          wrong: [[plus(fracs([0, rat(r), rat(3 * b, 2), rat(2 * a, 3)])), `$d(${h})$, $dx$ gibi okunmuş; $2x$ çarpanı kaybolmuş.`], [plus(fracs([0, 0, rat(r, 2), rat(b), rat(a, 2)])), `$d(${h}) = 2x\\,dx$; baştaki 2 unutulmuş.`], [plus(poly(f)), 'Çarpım açılmış ama integrali alınmamış.'], [plus(poly([0, 0, 2 * r, 6 * b, 4 * a])), 'Üsler artmış ama yeni üsse bölünmemiş.']],
          first: `$d(${h}) = 2x\\,dx$.`, solution: [`$(${poly(g)}) \\cdot 2x = ${poly(f)}$.`, `$\\int (${poly(f)})\\,dx = ${poly([0, 0, r, 2 * b, a])} + c$.`], data: { src: poly(g), inner: h },
        });
      },
    },
    {
      id: 'turevi-hazir', title: 'f = ∫… : türevi hazır', exam: 'AYT',
      see: "$f(x) = \\int (\\ldots)\\,dx$ verilmiş ama soru **eğim, ekstremum, artan–azalan** ya da $f'$, $f''$ hakkında.",
      move: "İntegrali **alma**. İntegralin içi zaten $f'(x)$; soruyu onunla bitir.",
      trap: 'Önce integral alıp sonra yeniden türev almak. Yol uzar, $c$ bulunamadığı için de takılırsın.',
      make: (rng) => {
        const kind = pick(rng, ['egim', 'uc', 'uc', 'toplam', 'ikinci', 'azalan']);
        if (kind === 'uc' || kind === 'azalan') {
          const [r, s, m] = until(rng, () => [int(rng, -6, 5), int(rng, -5, 7), pick(rng, [1, 1, -1, 3, 2])], ([x, y]) => x + y && x * y && y - x > 1); const P = polyMul([m], [-r, 1], [-s, 1]); const I = `$f(x) = \\int (${poly(P)})\\,dx$`; const sg = (v) => (v > 0 ? 'artı' : 'eksi');
          if (kind === 'azalan') {
            const inside = m > 0; const T = (x) => `$${x}$`; const mid = tex((r + s) / 2); const right = inside ? T(`[${r}, ${s}]`) : T(`(-\\infty, ${r}]`); const half = "Bu, $f'$’nün kendi yönünü anlatır. $f$’nin yönünü $f'$’nün **işareti** söyler.";
            return quiz(rng, {
              stem: `${I} fonksiyonu aşağıdaki aralıkların hangisinde **azalandır**?`, right, format: String,
              wrong: [[inside ? T(`(-\\infty, ${r}]`) : T(`[${r}, ${s}]`), 'Bu aralıkta integralin içi artı: $f$ artan.'], inside ? [T(`[${-s}, ${-r}]`), 'Köklerin işareti ters alınmış.'] : [T(`[${r}, \\infty)`), `${say(r)} ile ${say(s)} arasında $f$ artıyor.`], [T(`(-\\infty, ${mid}]`), half], [T(`[${mid}, \\infty)`), half]],
              first: "$f'(x)$ integralin içi. Nerede eksi?", solution: [`$f'(x) = ${m === 1 ? '' : m === -1 ? '-' : m}(${lin(1, -r)})(${lin(1, -s)})$; kökler ${say(r)} ve ${say(s)}.`, `$f'$ ${inside ? 'köklerin **arasında**' : 'köklerin **dışında**'} eksi: $f$ orada azalır. Şıklarda bu ${right}.`], data: { kind, src: poly(P) },
            });
          }
          const max = rng() < 0.5; const right = max === m > 0 ? r : s;
          return quiz(rng, {
            stem: `${I} fonksiyonunun yerel ${max ? 'maksimum' : 'minimum'} noktasının apsisi kaçtır?`, right,
            wrong: [[right === r ? s : r, `Orada $f'$ ${max ? 'eksiden artıya' : 'artıdan eksiye'} geçer: yerel ${max ? 'minimum' : 'maksimum'}.`], [val(rat(r + s, 2)), "Bu, $f'$ parabolünün tepe noktası; $f$’nin değil."], [-right, 'Kökün işareti ters.'], [P[0], "Bu, $f'(0)$."], [r + s, 'Bu, iki apsisin toplamı.']],
            first: "İntegral alma: $f'(x)$ integralin içi. Sıfır yap.", solution: [`$f'(x) = ${m === 1 ? '' : m === -1 ? '-' : m}(${lin(1, -r)})(${lin(1, -s)}) = 0$: $x = ${r}$ ya da $x = ${s}$.`, `$f'$ işareti soldan sağa: ${[m, -m, m].map(sg).join(', ')}.`, `${max ? 'Artıdan eksiye' : 'Eksiden artıya'} geçtiği yer $x = ${right}$.`], data: { kind, src: poly(P), max },
          });
        }
        if (kind === 'toplam') {
          const [a, b, c] = until(rng, () => [pick(rng, [1, 1, 2, 3, -1]), nz(rng, -12, 12), nz(rng, -9, 9)], ([x, y, z]) => { const D = y * y - 4 * x * z; return D > 0 && !Number.isInteger(Math.sqrt(D)) && good(-y / x, z / x, y / x, -y / (2 * x), -z / x); }); const P = [c, b, a];
          return quiz(rng, {
            stem: `$f(x) = \\int (${poly(P)})\\,dx$ fonksiyonunun yerel ekstremum noktalarının apsisleri toplamı kaçtır?`, right: val(rat(-b, a)),
            wrong: [[val(rat(c, a)), 'Bu, apsislerin çarpımı.'], [val(rat(b, a)), 'Toplam $-\\dfrac{b}{a}$; eksi unutulmuş.'], [val(rat(-b, 2 * a)), "Bu, $f'$ parabolünün tepe noktası; toplamın yarısı."], [val(rat(-c, a)), null], [val(rat(-2 * b, a)), null]],
            first: "Ekstremum apsisleri $f'(x) = 0$ denkleminin kökleri. $f'$ hazır.", solution: [`$f'(x) = ${poly(P)}$; $\\Delta = ${b * b - 4 * a * c} > 0$, iki farklı kök var ve ikisinde de işaret değişir.`, `Kökler toplamı $-\\dfrac{b}{a} = ${tex(rat(-b, a))}$.`], data: { kind, src: poly(P) },
          });
        }
        const second = kind === 'ikinci'; const [F, t] = until(rng, () => [[0, nz(rng, -7, 9), nz(rng, -5, 5), pick(rng, [1, 1, 2, -1])], nz(rng, -3, 3)], ([G, x]) => good(polyAt(slopeOf(G), x), polyAt(G, x), polyAt(slopeOf(slopeOf(G)), x), polyAt(slopeOf(G), x) - G[1])); const f = slopeOf(F); const g = slopeOf(f);
        return quiz(rng, {
          stem: second ? `$f(x) = \\int (${poly(f)})\\,dx$ olduğuna göre, $f''(${t})$ kaçtır?` : `$f(x) = \\int (${poly(f)})\\,dx$ fonksiyonunun grafiğine $x = ${t}$ apsisli noktasında çizilen teğetin eğimi kaçtır?`, right: polyAt(second ? g : f, t),
          wrong: [[polyAt(second ? f : g, t), second ? `Bu, $f'(${t})$; bir türev daha alınmalı.` : `Bu, $f''(${t})$; bir türev fazla alınmış.`], [polyAt(F, t), 'İntegral alınmış. Eğim için integrale gerek yoktu.'], ...(second ? [[6 * (F[3] < 0 ? -1 : 1), null]] : [[polyAt(f, t) - f[0], `Sabit terim ${say(f[0])} unutulmuş.`]])],
          first: "İntegralin içi $f'(x)$ demek.", solution: [`$f'(x) = ${poly(f)}$.`, ...(second ? [`$f''(x) = ${poly(g)}$.`] : []), `$${second ? "f''" : "f'"}(${t}) = ${plug(second ? g : f, t)}$.`], data: { kind, src: poly(f), t },
        });
      },
    },
    {
      id: 'turev-iki-yanda', title: 'f hem içeride hem dışarıda', exam: 'AYT',
      see: '$f$ hem $\\int$ işaretinin **içinde** hem de eşitliğin öbür yanında var: $\\int (f(x) + \\ldots)\\,dx = x \\cdot f(x)$.',
      move: 'İki yanın türevini al. Solda integral kalkar; sağda çarpım ya da zincir kuralı çalışır. Aynı terimler sadeleşir.',
      trap: "$x \\cdot f(x)$’in türevini $f'(x)$ sanmak. Çarpım kuralı **iki** terim verir: $f(x) + x \\cdot f'(x)$.",
      make: (rng) => {
        const kind = pick(rng, ['carpim', 'carpim', 'kaydir', 'kare', 'polinom']);
        if (kind === 'kare') {
          const [m, k, n, t] = until(rng, () => [int(rng, 1, 12), pick(rng, [1, 2, 3]), pick(rng, [1, 1, 2, 3]), int(rng, 2, 4)], ([a, e, b, x]) => { const v = (a * x ** e) / (2 * b); return Number.isInteger(v) && v < 90 && !(a === 1 && b === 1) && good(v, 2 * v, (v * e) / x) && (b === 1 || good(v, 2 * v, 2 * b * v, (v * e) / x)); }); const up1 = `${k > 1 ? `x^${k}` : 'x'}`; const right = (m * t ** k) / (2 * n); const own = over(m, 2 * n, up1);
          return quiz(rng, {
            stem: `Pozitif gerçel sayılarda tanımlı ve türevi hiç 0 olmayan bir $f$ fonksiyonu için $\\int ${coef(m, up1)} \\cdot f'(x)\\,dx = ${n === 1 ? '' : n}f^2(x) + c$ olduğuna göre, $f(${t})$ kaçtır?`, right,
            wrong: [[2 * right, "$f^2(x)$’in türevi $2f(x) \\cdot f'(x)$; 2 unutulmuş."], ...(n > 1 ? [[2 * n * right, `Bu, $${coef(m, up1)}$ ifadesinin değeri; $f(x)$’i yalnız bırak.`]] : []), [val(rat(m * k * t ** (k - 1), 2 * n)), `Bu, $f'(${t})$.`], [-right, null]],
            first: "$f^2(x)$’in türevi: $2f(x) \\cdot f'(x)$.", solution: [`İki yanın türevi: $${coef(m, up1)} \\cdot f'(x) = ${2 * n}f(x) \\cdot f'(x)$.`, `$f'(x)$ hiç 0 olmadığından sadeleşir: $f(x) = ${own}$.`, `$f(${t}) = ${right}$.`], data: { kind, src: coef(m, up1), n, t },
          });
        }
        if (kind === 'polinom') {
          const [a, b, d, t] = until(rng, () => [nz(rng, -4, 4), nz(rng, -7, 8), nz(rng, -9, 9), nz(rng, -4, 5)], ([x, y, z, u]) => good(2 * x * u + y, x * u * u + y * u + z, 2 * x, y)); const G = [d, b, a]; const right = 2 * a * t + b;
          return quiz(rng, {
            stem: `$f$ bir polinom fonksiyondur. $f'(x) + \\int f(x)\\,dx = ${poly(G)}$ olduğuna göre, $f(${t})$ kaçtır?`, right,
            wrong: [[polyAt(G, t), `Sağ tarafa $x = ${t}$ konmuş; türev alınmamış.`], [2 * a, "Bu, $f'(x)$."], [right - 2 * a, null], [right + 2 * a, null], [b, 'Bu, $f(0)$.']],
            first: 'İki yanın türevini al: integral kalkar.', solution: [`$f''(x) + f(x) = ${lin(2 * a, b)}$.`, "$f$’nin derecesi 2 ya da daha büyük olsaydı sol yanın derecesi de öyle olurdu. Demek $f$ birinci derece ve $f''(x) = 0$.", `$f(x) = ${lin(2 * a, b)}$, $f(${t}) = ${right}$.`], data: { kind, src: poly(G), t },
          });
        }
        const [a, b, s] = until(rng, () => [pick(rng, [2, 4, 6, -2]), nz(rng, -6, 7), kind === 'kaydir' ? pick(rng, [1, 2, 3, -1, -2]) : 0], ([x, y, z]) => x * z + y !== 0 && z * y !== 1); const Q = polyMul([s, 1], [b, a]); const ask = kind === 'carpim' && rng() < 0.5; const left = s ? `(${lin(1, s)})` : 'x';
        const [t, p, P] = until(rng, () => [nz(rng, -3, 5), nz(rng, -2, 3), nz(rng, -8, 9)], ([x, y, z]) => { const f = [0, b, a / 2]; const v = polyAt(f, x) - polyAt(f, y) + z; return x !== y && x !== -s && polyAt(f, y) !== z && (ask ? good(v, polyAt(f, x), a * x + b, polyAt(f, x) + z) : good(a * x + b, polyAt(Q, x), polyAt(slopeOf(Q), x), a * x)); });
        const same = `$\\int \\left(f(x) ${tail(Q)}\\right)dx = ${left} \\cdot f(x)$`; const f = [0, b, a / 2]; const K = polyAt(f, p); const right = ask ? polyAt(f, t) - K + P : a * t + b;
        return quiz(rng, {
          stem: `Gerçel sayılarda türevlenebilir bir $f$ fonksiyonu için ${same}${ask ? ` ve $f(${p}) = ${P}$` : ''} olduğuna göre, ${ask ? `$f(${t})$` : `$f'(${t})$`} kaçtır?`, right,
          wrong: ask ? [[polyAt(f, t), '$c$ bulunmamış.'], [a * t + b, `Bu, $f'(${t})$.`], [polyAt(f, t) + P, `$c = ${P}$ sanılmış.`]] : [[polyAt(Q, t), `Bu, $${left} \\cdot f'(x)$ ifadesinin değeri; $${left}$ çarpanına bölünmemiş.`], [polyAt(slopeOf(Q), t), 'İntegralin içinin türevi alınmış. Türev alınınca integral kalkar, içerisi **aynen** kalır.'], [a * t, `$${b}$ unutulmuş.`]],
          first: `Sağın türevi: $f(x) + ${left} \\cdot f'(x)$.`, solution: [`İki yanın türevi: $f(x) ${tail(Q)} = f(x) + ${left} \\cdot f'(x)$.`, `$f(x)$ sadeleşir, $${left}$ çarpanına böl: $f'(x) = ${lin(a, b)}$.`, ...(ask ? [`$f(x) = ${poly(f)} + c$. ${seal(p, K, P)}`, `$f(${t}) = ${polyAt(f, t)} ${signed(P - K)} = ${right}$.`] : [`$f'(${t}) = ${plug([b, a], t)}$.`])], data: { kind, src: poly(Q), left, ask, p, P, t },
        });
      },
    },
    {
      id: 'egim-sozle', title: 'Eğim sözle anlatılmış', exam: 'AYT',
      see: '“Her noktasındaki **teğetinin eğimi**, o noktanın apsisinin…” diye uzun bir cümle; yanında eğrinin geçtiği **bir nokta**.',
      move: "Cümleyi $f'(x) = \\ldots$ diye yaz: apsis $x$, ordinat $y$, teğetin eğimi $f'(x)$. İntegral al, noktayı koyup $c$’yi bul.",
      trap: "Cümledeki ifadeyi $f(x)$ sanmak. “Teğetin eğimi” her zaman $f'(x)$’tir; $f$’ye ulaşmak için geri sarman gerekir.",
      make: (rng) => {
        const kind = pick(rng, ['kat', 'kat', 'kare', 'kaymis']); const F0 = (c, k) => (x) => polyAt(c, kind === 'kaymis' ? x - k : x);
        const [m, k, p, P, q] = until(rng, () => [kind === 'kat' ? pick(rng, [2, 4, 6]) : pick(rng, [3, 3, 6]), nz(rng, -7, 7), nz(rng, -2, 3), nz(rng, -9, 9), int(rng, -2, 4)], ([a, b, x, y, z]) => { const G = kind === 'kat' ? [0, b, a / 2] : kind === 'kare' ? [0, b, 0, a / 3] : [0, 0, 0, a / 3]; const h = F0(G, b); const g = F0(slopeOf(G), b); const v = h(z) - h(x) + y; return x !== z && Math.abs(v) < 200 && (kind !== 'kaymis' || Math.abs(b) < 5) && good(v, h(z), g(z), h(z) + y) && h(x) !== 0 && h(x) !== y; });
        const G = kind === 'kat' ? [0, k, m / 2] : kind === 'kare' ? [0, k, 0, m / 3] : [0, 0, 0, m / 3]; const h = F0(G, k); const g = F0(slopeOf(G), k); const more = k > 0 ? 'fazlasına' : 'eksiğine'; const n = Math.abs(k);
        const says = { kat: `apsisinin ${m} katının ${n} ${more}`, kare: `apsisinin karesinin ${m} katının ${n} ${more}`, kaymis: `apsisinin ${n} ${k > 0 ? 'eksiğinin' : 'fazlasının'} karesinin ${m} katına` }[kind];
        const u = `(${lin(1, -k)})`; const slopeTex = kind === 'kaymis' ? `${m}${u}^2` : poly(slopeOf(G)); const F = kind === 'kaymis' ? coef(m / 3, `${u}^3`) : poly(G); const right = h(q) - h(p) + P; const c = P - h(p);
        return quiz(rng, {
          stem: `Bir $y = f(x)$ eğrisinin her noktasındaki teğetinin eğimi, o noktanın ${says} eşittir. Eğri $(${p}, ${P})$ noktasından geçtiğine göre, ${q ? `$f(${q})$ kaçtır?` : '$y$ eksenini kestiği noktanın ordinatı kaçtır?'}`, right,
          wrong: [[h(q), 'Sabit bulunmamış: verilen nokta kullanılmamış.'], [g(q), `Bu, $x = ${q}$ noktasındaki **eğim**; soru yüksekliği istiyor.`], [h(q) + P, `$c = ${P}$ sanılmış; $x = ${p}$ konunca $x$’li terimler de değer alır.`], [h(q) - P, null]],
          first: `Cümle: $f'(x) = ${slopeTex}$.`, solution: [`$f'(x) = ${slopeTex}$, $f(x) = ${F} + c$.`, `$f(${p}) = ${h(p)} + c = ${P}$, $c = ${c}$.`, `$f(${q}) = ${h(q) ? `${h(q)} ${signed(c)}` : 'c'} = ${right}$.`], data: { p, P, q },
        });
      },
    },
    {
      id: 'teget-bilgi', title: 'Bilinmeyen harf ve ekstremum noktası', exam: 'AYT',
      see: "İntegralin içinde bir **harf** ($k$, $a$) var; ekstremum noktası ya da bir teğetin eğimi verilmiş.",
      move: "Önce eğim bilgisi: $f'(p)$ yaz, harfi bul. Sonra nokta bilgisi: $f(p)$ yaz, $c$’yi bul.",
      trap: "“$(p, r)$ yerel ekstremum noktası” sözünden yalnız $f(p) = r$ yazmak. Türevlenebilir fonksiyonda $f'(p) = 0$ da oradadır.",
      make: (rng) => {
        const kind = pick(rng, ['kare', 'kup', 'egim']);
        if (kind === 'egim') {
          const [k, d, s, p, P, q] = until(rng, () => [nz(rng, -4, 4) * 2, nz(rng, -6, 6), pick(rng, [-2, -1, 1, 2]), int(rng, -1, 2), nz(rng, -9, 9), int(rng, -2, 3)], ([a, b, x, y, z, w]) => { const G = [0, b, a / 2, 1]; const v = polyAt(G, w) - polyAt(G, y) + z; const E = polyAt(slopeOf(G), x); return w !== y && x !== y && E && good(v, polyAt(G, w), polyAt([0, b, 0, 1], w) - polyAt([0, b, 0, 1], y) + z, polyAt(slopeOf(G), w), a) && polyAt(G, y) && polyAt(G, y) !== z; });
          const G = [0, d, k / 2, 1]; const E = polyAt(slopeOf(G), s); const right = polyAt(G, q) - polyAt(G, p) + P; const K = polyAt(G, p); const known = 3 * s * s + d;
          return quiz(rng, {
            stem: `$f(x) = \\int (3x^2 + kx ${signed(d)})\\,dx$ fonksiyonunun grafiği $(${p}, ${P})$ noktasından geçiyor ve $x = ${s}$ apsisli noktasındaki teğetinin eğimi ${say(E)}. Buna göre $f(${q})$ kaçtır?`, right,
            wrong: [[polyAt(G, q), 'Harf bulunmuş ama $c$ bulunmamış.'], [polyAt([0, d, 0, 1], q) - polyAt([0, d, 0, 1], p) + P, '$k$ bulunmadan 0 alınmış.'], [polyAt(slopeOf(G), q), `Bu, $f'(${q})$.`], [k, 'Bu, $k$.']],
            first: `Teğetin eğimi integralin içi: $f'(${s}) = ${E}$.`, solution: [`$f'(${s}) = ${known} ${s < 0 ? '-' : '+'} ${coef(Math.abs(s), 'k')} = ${E}$, $k = ${k}$.`, `$f(x) = ${poly(G)} + c$. ${seal(p, K, P)}`, `$f(${q}) = ${polyAt(G, q) ? `${polyAt(G, q)} ${signed(P - K)}` : 'c'} = ${right}$.`], data: { src: `3x^2 + kx ${signed(d)}`, s, E, p, P, q },
          });
        }
        const cube = kind === 'kup'; const [a, p, P, q] = until(rng, () => [cube ? 1 : pick(rng, [1, 2, 3, -1, -2]), pick(rng, [-3, -2, -1, 1, 2, 3]), nz(rng, -9, 9), int(rng, -2, 4)], ([x, y, z, w]) => { const G = cube ? [0, -3 * y * y, 0, 1] : [0, -2 * x * y, x]; const v = polyAt(G, w) - polyAt(G, y) + z; return w !== y && polyAt(G, y) !== z && good(v, z, polyAt(G, w), polyAt(slopeOf(G), w), polyAt(G, w) + z, G[1]); });
        const G = cube ? [0, -3 * p * p, 0, 1] : [0, -2 * a * p, a]; const k = G[1]; const K = polyAt(G, p); const right = polyAt(G, q) - K + P; const inside = cube ? '3x^2 + k' : `${lin(2 * a, 0)} + k`; const word = pick(rng, ['yerel ekstremum', cube ? (p > 0 ? 'yerel minimum' : 'yerel maksimum') : a > 0 ? 'yerel minimum' : 'yerel maksimum']);
        return quiz(rng, {
          stem: `$f(x) = \\int (${inside})\\,dx$ fonksiyonunun bir ${word} noktası $(${p}, ${P})$ olduğuna göre, $f(${q})$ kaçtır?`, right,
          wrong: [[polyAt(G, q), '$k$ bulunmuş ama $c$ bulunmamış.'], [polyAt(slopeOf(G), q), `Bu, $f'(${q})$.`], [polyAt(G, q) + P, `$c = ${P}$ sanılmış; $f(${p})$ içinde $x$’li terimler de var.`], [k, 'Bu, $k$.'], [P, `Bu, $f(${p})$.`]],
          first: `Ekstremumda teğet yatay: $f'(${p}) = 0$.`, solution: [`$f'(${p}) = ${cube ? 3 * p * p : 2 * a * p} + k = 0$, $k = ${k}$.`, `$f(x) = ${poly(G)} + c$. ${seal(p, K, P)}`, `$f(${q}) = ${polyAt(G, q) ? `${polyAt(G, q)} ${signed(P - K)}` : 'c'} = ${right}$.`], data: { src: inside, s: p, E: 0, p, P, q },
        });
      },
    },
    {
      id: 'parcali-turev', title: 'Parçalı türev, sürekli f', exam: 'AYT',
      see: "$f'$ **iki satırla** verilmiş, $f$ için “sürekli” denmiş ve yalnız **bir** değer biliniyor.",
      move: 'Bilinen noktadan sınıra kadar bir satırla, sınırdan sonra öbür satırla git. Sınırdaki yükseklik iki parça için de aynı.',
      trap: 'İki parçaya aynı $c$’yi yazmak. Aynı olan $c$ değil, **sınırdaki değerdir**.',
      make: (rng) => {
        const [L, R, b, p, q, P, diff] = until(rng, () => [[0, nz(rng, -5, 6), int(rng, -2, 3)], pick(rng, [[0, 0, 0, 1], [0, nz(rng, -5, 6)], [0, nz(rng, -5, 5), pick(rng, [1, 2, -1])], [0, 0, pick(rng, [1, 2, 3, -2])]]), int(rng, -1, 2), int(rng, -4, 1), int(rng, 1, 5), nz(rng, -9, 9), rng() < 0.3], ([l, r, x, y, z, w, t]) => { if (y >= x || z <= x) return false; const [A, B] = [polyAt(l, x) - polyAt(l, y), polyAt(r, z) - polyAt(r, x)]; const s = t ? 0 : w; return A && B && Math.abs(A + B) < 90 && good(A + B + s, polyAt(r, z) - polyAt(l, y) + s, polyAt(l, z) - polyAt(l, y) + s, polyAt(r, z) - polyAt(r, y) + s, t ? B : A + s); });
        const [A, B] = [polyAt(L, b) - polyAt(L, p), polyAt(R, q) - polyAt(R, b)]; const s = diff ? 0 : P; const right = A + B + s; const swap = !diff && rng() < 0.35; const side = (c) => poly(slopeOf(c)); const F = `f'(x) = ${cases([[side(L), `x < ${b}`], [side(R), `x > ${b}`]])}`;
        if (swap) {
          const Q = P; const back = Q - B - A; const G = [Q - A - B, Q + A + B, Q - B, Q - (polyAt(R, q) - polyAt(R, p)), Q - (polyAt(L, q) - polyAt(L, p))];
          return quiz(rng, {
            stem: `Gerçel sayılarda **sürekli** bir $f$ fonksiyonu için $${F}$ ve $f(${q}) = ${Q}$ olduğuna göre, $f(${p})$ kaçtır?`, right: back,
            wrong: [[G[1], 'Değişim ters yönde eklenmiş: geriye giderken çıkar.'], [G[2], `Bu, sınırdaki değer: $f(${b})$.`], [G[3], 'Yalnız ikinci satır kullanılmış.'], [G[4], 'Yalnız ilk satır kullanılmış.']],
            first: `Önce ${ek(q, 'den')} sınıra, ${ek(b, 'e')} in; orada ikinci satır geçerli.`, solution: [`${say(b)} ile ${say(q)} arasında değişim: $${gap(polyAt(R, q), polyAt(R, b))}$. Demek $f(${b}) = ${Q} ${signed(-B)} = ${Q - B}$.`, `${say(p)} ile ${say(b)} arasında değişim: $${gap(polyAt(L, b), polyAt(L, p))}$.`, `$f(${p}) = ${Q - B} ${signed(-A)} = ${back}$.`], data: { left: side(L), right: side(R), b, from: q, P: Q, to: p },
          });
        }
        return quiz(rng, {
          stem: `Gerçel sayılarda **sürekli** bir $f$ fonksiyonu için $${F}$${diff ? ' olduğuna göre' : ` ve $f(${p}) = ${P}$ olduğuna göre`}, ${diff ? `$f(${q}) - f(${p})$` : `$f(${q})$`} kaçtır?`, right,
          wrong: [[polyAt(R, q) - polyAt(L, p) + s, `İki parçaya aynı $c$ yazılmış; $x = ${b}$ noktasında grafik kopuyor.`], [polyAt(L, q) - polyAt(L, p) + s, 'Yalnız ilk satır kullanılmış.'], [polyAt(R, q) - polyAt(R, p) + s, 'Yalnız ikinci satır kullanılmış.'], diff ? [B, 'Yalnız sınırdan sonraki değişim sayılmış.'] : [A + s, `Bu, sınırdaki değer: $f(${b})$.`]],
          first: `Yolu sınırda böl: önce ${ek(p, 'den')} ${ek(b, 'e')}, sonra ${ek(b, 'den')} ${ek(q, 'e')}.`, solution: [`${say(p)} ile ${say(b)} arasında $f = ${poly(L)} + c$: değişim $${gap(polyAt(L, b), polyAt(L, p))}$.`, `${say(b)} ile ${say(q)} arasında $f = ${poly(R)} + d$: değişim $${gap(polyAt(R, q), polyAt(R, b))}$.`, diff ? `$f(${q}) - f(${p}) = ${A} ${signed(B)} = ${right}$.` : `$f(${q}) = ${P} ${signed(A)} ${signed(B)} = ${right}$.`], data: { left: side(L), right: side(R), b, from: p, P: s, to: q },
        });
      },
    },
    {
      id: 'degisken-ayir', title: 'Eğim y’ye de bağlı: değişkenleri ayır', exam: 'AYT',
      see: "$f'(x)$ eşitliğinin öbür yanında **$f(x)$’in kendisi** var: $f'(x) = f^2(x)$ ya da “eğim, apsisin ordinata oranıdır”.",
      move: "$y$’li her şeyi $y'$ yanına, $x$’li her şeyi öbür yana topla. Sonra iki yanın integralini al; tek $c$ yeter.",
      trap: '$y$’yi sabit sayı sanıp $x$’e göre integral almak. $y$ de $x$ ile birlikte değişir.',
      make: (rng) => {
        const kind = pick(rng, ['oran', 'cember', 'kare', 'kare', 'xkare']);
        if (kind === 'oran' || kind === 'cember') {
          const s = kind === 'oran' ? 1 : -1; const [p, P, q, Q] = pick(rng, s > 0 ? [[1, 4, 7, 8], [0, 4, 3, 5], [2, 5, 10, 11], [4, 5, 0, 3], [1, 5, 5, 7], [2, 7, 6, 9], [3, 7, 9, 11], [2, 6, 7, 9], [1, 7, 4, 8], [4, 8, 11, 13], [-2, 5, 10, 11], [-1, 4, 7, 8], [-1, 7, 4, 8]] : [[3, 4, 0, 5], [3, 4, 4, 3], [1, 7, 5, 5], [6, 8, 0, 10], [-3, 4, 4, 3], [5, 12, 0, 13], [2, 9, 6, 7], [2, 9, 7, 6], [4, 7, 1, 8], [1, 8, 7, 4], [-1, 7, 5, 5], [6, 7, 2, 9]]); const c = P * P - s * p * p; const words = rng() < 0.5;
          const stem = words ? `Ordinatları pozitif olan bir eğrinin her noktasındaki teğetinin eğimi, o noktanın apsisinin ordinatına oranı${s > 0 ? 'na eşittir' : 'nın ters işaretlisidir'}. Eğri $(${p}, ${P})$ noktasından geçiyor. Bu eğri üzerinde apsisi ${say(q)} olan noktanın ordinatı kaçtır?` : `Pozitif değerler alan bir $f$ fonksiyonu tanımlı olduğu aralıkta $f'(x) = ${s < 0 ? '-' : ''}\\dfrac{x}{f(x)}$ eşitliğini sağlıyor. $f(${p}) = ${P}$ olduğuna göre, $f(${q})$ kaçtır?`;
          return quiz(rng, {
            stem, right: Q, valid: (v) => v > 0,
            wrong: [[Q * Q, `Bu, $y^2$; karekökü alınmamış.`], [Math.abs(q) || c, q ? '$c$ unutulmuş.' : 'Bu, $y^2$.'], [P, 'Eğim 0 sanılmış.'], [Math.abs(c), 'Bu, $c$.']],
            first: "İçler dışlar çarpımı: $y$’ler bir yanda, $x$’ler öbür yanda.", solution: [`$y \\cdot y' = ${s < 0 ? '-x' : 'x'}$. İki yanın integrali: $\\dfrac{y^2}{2} = ${s < 0 ? '-' : ''}\\dfrac{x^2}{2} + c$, yani $y^2 ${s > 0 ? '-' : '+'} x^2$ hep aynı.`, `$(${p}, ${P})$: $${P * P} ${s > 0 ? '-' : '+'} ${p * p} = ${c}$. Demek $y^2 = ${s > 0 ? `x^2 + ${c}` : `${c} - x^2`}$.`, `$x = ${q}$: $y^2 = ${Q * Q}$ ve $y > 0$: $y = ${Q}$.`], data: { slope: `${s < 0 ? '-' : ''}\\dfrac{x}{y}`, p, P, q },
          });
        }
        // 1/f = n − k·(q − p) ya da 1/f = n − (q² − p²): payda yol boyunca 0 olmaz.
        const two = kind === 'xkare'; const [k, n, p, q] = until(rng, () => [two ? pick(rng, [2, 4, -2]) : nz(rng, -4, 4), nz(rng, -5, 5), int(rng, -1, 3), int(rng, -1, 5)], ([a, b, x, y]) => { const step = two ? (a / 2) * (y * y - x * x) : a * (y - x); const end = b - step; return x !== y && step && b + step !== 0 && Math.sign(end) === Math.sign(b) && end !== 1 && end !== -1 && good(end, b + step, b, -end, step) && Math.abs(end) < 40 && (!two || (x >= 0 && y >= 0)) && b + (two ? (a / 2) * x * x : a * x) !== 0; });
        const step = two ? (k / 2) * (q * q - p * p) : k * (q - p); const end = n - step; const right = val(rat(1, end)); const [rule, prim] = two ? [`${coef(k, 'x')} \\cdot f^2(x)`, coef(k / 2, 'x^2')] : [coef(k, 'f^2(x)'), lin(k, 0)]; const at = two ? (k / 2) * p * p : k * p; const c = -n - at;
        return quiz(rng, {
          stem: `Tanımlı olduğu aralıkta 0 değerini almayan bir $f$ fonksiyonu için $f'(x) = ${rule}$ ve $f(${p}) = ${tex(rat(1, n))}$ olduğuna göre, $f(${q})$ kaçtır?`, right,
          wrong: [[val(rat(1, n + step)), '$\\dfrac{1}{y^2}$ ifadesinin integrali $-\\dfrac{1}{y}$; eksi unutulmuş.'], [end, `Bu, $\\dfrac{1}{f(${q})}$; ters çevrilmemiş.`], [val(rat(-1, end)), 'Son adımda işaret kaçmış.'], [val(rat(1, n)), 'Fonksiyon sabit sanılmış.'], [val(rat(-1, step)), '$c$ hesaba katılmamış.'], [val(rat(1, end + 1)), null]],
          first: "$f^2(x)$’e böl: $\\dfrac{f'(x)}{f^2(x)}$ tek yanda kalsın.", solution: [`$\\dfrac{f'(x)}{f^2(x)} = ${two ? lin(k, 0) : k}$. İki yanın integrali: $-\\dfrac{1}{f(x)} = ${prim} + c$.`, `$x = ${p}$: $${-n} = ${at ? `${at} + ` : ''}c$${at ? `, $c = ${c}$` : ''}.`, `$x = ${q}$: $-\\dfrac{1}{f(${q})} = ${at + step ? `${at + step} ${signed(c)}` : 'c'} = ${-end}$, $f(${q}) = ${tex(rat(1, end))}$.`], data: { slope: two ? `${coef(k, 'x')}y^2` : coef(k, 'y^2'), p, P: 1 / n, q },
        });
      },
    },
    {
      id: 'fonksiyonlu', title: 'Kural yok, yalnız f var', exam: 'AYT',
      see: "$f$’nin kuralı verilmemiş; içeride $f'(x^2)$, $f(x) \\cdot f'(x)$ gibi **harfle duran** fonksiyon ve yanında bir çarpan var.",
      move: "İçteki ifadeye $u$ de. Çarpan $u$’nun türevinin katıysa $\\int f'(u)\\,du = f(u) + c$; kat sayısını öne yaz.",
      trap: "Çarpanı görmezden gelip $\\int x \\cdot f'(x^2)\\,dx = f(x^2) + c$ yazmak. Sağlaması $2x \\cdot f'(x^2)$ verir; iki katı çıktı, öne $\\dfrac{1}{2}$ gelir.",
      make: (rng) => {
        const kind = pick(rng, ['deger', 'deger', 'ic', 'us', 'ters', 'kok', 'kesir']);
        if (kind === 'deger') {
          const cube = rng() < 0.45; const n = cube ? 3 : 2; const [m, b, p, q] = until(rng, () => [int(rng, 1, 4), nz(rng, -5, 6), int(rng, -2, 2), int(rng, -2, 3)], ([, , x, y]) => x ** n !== y ** n); const [u, w] = [p ** n + b, q ** n + b];
          const [H, A, B] = until(rng, () => [nz(rng, -9, 9), nz(rng, -7, 8), nz(rng, -7, 8)], ([x, y, z]) => y !== z && x !== m * y && good(x + m * (z - y), m === 1 ? '' : x + (z - y), x + n * m * (z - y), m * z, x + m * z)); const inner = `x^${n} ${signed(b)}`; const right = H + m * (B - A); const out = `${coef(m * n, n > 2 ? 'x^2' : 'x')}`;
          return quiz(rng, {
            stem: `$h(x) = \\int ${out} \\cdot f'(${inner})\\,dx$ fonksiyonu için $h(${p}) = ${H}$; ayrıca $f(${u}) = ${A}$ ve $f(${w}) = ${B}$ olduğuna göre, $h(${q})$ kaçtır?`, right,
            wrong: [[H + n * m * (B - A), `İçin türevi $${n > 2 ? '3x^2' : '2x'}$ hesaba katılmamış; öne ${say(m * n)} değil ${say(m)} gelir.`], ...(m === 1 ? [] : [[H + (B - A), `Öndeki ${say(m)} unutulmuş.`]]), [m * B, '$c$ bulunmamış.'], [m * B + H, `$c = ${H}$ sanılmış; önce $x = ${p}$ koy.`], [H - m * (B - A), 'Fark ters alınmış.']],
            first: `$u = ${inner}$ dersen $du = ${n > 2 ? '3x^2' : '2x'}\\,dx$.`, solution: [`$h(x) = ${coef(m, `f(${inner})`)} + c$.`, `$h(${p}) = ${coef(m, `f(${u})`)} + c = ${m * A} + c = ${H}$, $c = ${H - m * A}$.`, `$h(${q}) = ${coef(m, `f(${w})`)} ${signed(H - m * A)} = ${right}$.`], data: { kind, src: out, inner, p, H, q, at: [u, w], val: [A, B] },
          });
        }
        if (kind === 'ic') {
          const [n, b] = [pick(rng, [2, 2, 3, 4]), nz(rng, -7, 9)]; const m = until(rng, () => int(rng, 1, 12), (x) => x !== n); const x1 = n > 2 ? `x^${n - 1}` : 'x'; const inner = `x^${n} ${signed(b)}`; const f = `f(${inner})`; const src = `${coef(m, x1)} \\cdot f'(${inner})`;
          return quiz(rng, {
            stem: `$\\int ${src}\\,dx$ ifadesinin eşiti aşağıdakilerden hangisidir?`, right: plus(over(m, n, f)), format: String,
            wrong: [[plus(coef(m, f)), `Sağlaması $${m * n}${x1} \\cdot f'(${inner})$ verir, yani ${n} katını. Öne $${tex(rat(m, n))}$ gelmeli.`], [plus(over(m, n, `f'(${inner})`)), "$\\int f'(u)\\,du = f(u)$; $f'$ üstündeki işaret kalkmalıydı."], [plus(coef(m * n, f)), 'Bölmek yerine çarpılmış.'], [plus(over(m, n * n, `x^${n} \\cdot ${f}`)), 'Çarpanın integrali ayrıca alınmış; o çarpan $du$’nun içine girer.']],
            first: `İçin türevi $${n}${x1}$. Dışarıda bunun kaç katı var?`, solution: [`$u = ${inner}$, $du = ${n}${x1}\\,dx$; $${coef(m, x1)}\\,dx = ${tex(rat(m, n))}\\,du$.`, `$${lead(m, n)}\\int f'(u)\\,du = ${over(m, n, 'f(u)')} + c$.`], data: { kind, src },
          });
        }
        if (kind === 'us') {
          const n = int(rng, 1, 5); const e = n + 1; const m = int(rng, 1, 9); const fn = n > 1 ? `f^${n}(x)` : 'f(x)'; const src = `${coef(m, fn)} \\cdot f'(x)`;
          return quiz(rng, {
            stem: `$\\int ${src}\\,dx$ ifadesinin eşiti aşağıdakilerden hangisidir?`, right: plus(over(m, e, `f^${e}(x)`)), format: String,
            wrong: [[plus(coef(m, `f^${e}(x)`)), `Yeni üsse, ${ek(e, 'e')} bölünmemiş.`], [plus(coef(m, fn)), "Üs artmamış; yalnız $f'(x)$ silinmiş."], [plus(over(m, e, `f^${e}(x) \\cdot f'(x)`)), "$f'(x)\\,dx$ birlikte $du$ olur; sonuçta $f'$ kalmaz."], [plus(coef(m * e, `f^${e}(x)`)), 'Bölmek yerine çarpılmış.'], [plus(over(m, 2 * e, `f^${2 * e}(x)`)), null]],
            first: '$u = f(x)$ de. $du$ nedir?', solution: [`$u = f(x)$, $du = f'(x)\\,dx$: soru $\\int ${coef(m, n > 1 ? `u^${n}` : 'u')}\\,du$ olur.`, `$${over(m, e, `u^${e}`)} + c = ${over(m, e, `f^${e}(x)`)} + c$.`], data: { kind, src },
          });
        }
        if (kind === 'kesir') {
          const m = pick(rng, [1, 2, 3, 4, 5, 6]); const src = `\\dfrac{${coef(m, "f'(x)")}}{f^2(x)}`;
          return quiz(rng, {
            stem: `$f(x) \\neq 0$ olmak üzere, $\\int ${src}\\,dx$ ifadesinin eşiti aşağıdakilerden hangisidir?`, right: plus(`-\\dfrac{${m}}{f(x)}`), format: String,
            wrong: [[plus(`\\dfrac{${m}}{f(x)}`), '$\\int u^{-2}\\,du = \\dfrac{u^{-1}}{-1}$; işaret eksi.'], [plus(`-\\dfrac{${m}}{f^3(x)}`), 'Üs $-2$ iken 1 artar: $-1$ olur, $-3$ değil.'], [plus(coef(m, 'f(x)')), 'Payda kaybolmuş.'], [plus(`\\dfrac{${m}}{f^3(x)}`), null]],
            first: "$u = f(x)$ de: $f'(x)\\,dx = du$.", solution: [`$\\int \\dfrac{${m}}{u^2}\\,du = \\int ${m === 1 ? '' : m}u^{-2}\\,du$.`, `$-\\dfrac{${m}}{u} + c = -\\dfrac{${m}}{f(x)} + c$.`], data: { kind, src },
          });
        }
        const root = kind === 'kok'; const m = pick(rng, [1, 2, 3, 4, 5, 6]); const [g, down] = root ? ['\\sqrt{x}', '\\sqrt{x}'] : ['\\dfrac{1}{x}', 'x^2']; const f = `f\\left(${g}\\right)`; const src = `\\dfrac{${m}}{${down}} \\cdot f'\\left(${g}\\right)`; const r = root ? 2 * m : -m;
        return quiz(rng, {
          stem: `$\\int ${src}\\,dx$ ifadesinin eşiti aşağıdakilerden hangisidir?`, right: plus(coef(r, f)), format: String,
          wrong: root ? [[plus(coef(m, f)), "$\\sqrt{x}$’in türevi $\\dfrac{1}{2\\sqrt{x}}$; öne 2 gelmeliydi."], [plus(over(m, 2, f)), '2 ile çarpmak yerine 2’ye bölünmüş.'], [plus(coef(-2 * m, f)), 'İşaret fazladan.'], [plus(coef(2 * m, `\\sqrt{x} \\cdot ${f}`)), "Çarpanın integrali ayrıca alınmış; $\\dfrac{dx}{\\sqrt{x}}$ zaten $du$’nun içinde."]] : [[plus(coef(m, f)), '$\\dfrac{1}{x}$’in türevi $-\\dfrac{1}{x^2}$; öne eksi gelmeliydi.'], [plus(`\\dfrac{${m}}{x} \\cdot ${f}`), "Çarpanın integrali ayrıca alınmış; $\\dfrac{dx}{x^2}$ zaten $du$’nun içinde."], [plus(coef(-2 * m, f)), null], [plus(`-\\dfrac{${m}}{x} \\cdot ${f}`), "Çarpan sonuçta kalmaz; $du$’nun içine girer."]],
          first: `$u = ${g}$ de. $du$ nedir?`, solution: root ? [`$du = \\dfrac{1}{2\\sqrt{x}}\\,dx$, yani $\\dfrac{dx}{\\sqrt{x}} = 2\\,du$.`, `$${2 * m}\\int f'(u)\\,du = ${coef(r, f)} + c$.`] : ['$du = -\\dfrac{1}{x^2}\\,dx$, yani $\\dfrac{dx}{x^2} = -du$.', `$${coef(-m, '')}\\int f'(u)\\,du = ${coef(r, f)} + c$.`], data: { kind, src },
        });
      },
    },
    {
      id: 'kural-geri', title: 'Çarpım ya da bölüm kuralı, tersten', exam: 'AYT',
      see: "Yarısı türevli, yarısı türevsiz iki terim yan yana: $x \\cdot f'(x) + f(x)$ ya da $\\dfrac{x \\cdot f'(x) - f(x)}{x^2}$.",
      move: "Toplamsa çarpımın türevi: $(x \\cdot f(x))'$. Farksa ve altında kare varsa bölümün türevi: $\\left(\\dfrac{f(x)}{x}\\right)'$. İki terimi **tek** türev diye topla.",
      trap: 'İki terimin integralini ayrı ayrı aramak. Tek başına ikisi de alınamaz; birlikte bir kuralın iki yarısıdır.',
      make: (rng) => {
        const kind = pick(rng, ['carpim', 'bolum', 'tablo', 'tablobol']);
        if (kind === 'tablo' || kind === 'tablobol') {
          const div = kind === 'tablobol'; const [p, q, gp, gq, hp, hq, A] = until(rng, () => [int(rng, -2, 2), int(rng, 1, 5), nz(rng, -6, 8), nz(rng, -6, 8), nz(rng, -4, 5), nz(rng, -4, 5), nz(rng, -9, 9)], ([x, y, a, b, c, d, z]) => { const [K, L] = div ? [a, b] : [a * c, b * d]; const [u, w] = div ? [a * c, b * d] : [a, b]; return x < y && z !== K && good(z + L - K, z + K - L, L, z + L, z + (w - u) * (d - c)); });
          const [Gp, Gq] = div ? [gp * hp, gq * hq] : [gp, gq]; const [K, L] = div ? [gp, gq] : [gp * hp, gq * hq]; const right = A + L - K; const body = div ? "\\dfrac{g'(x) \\cdot h(x) - g(x) \\cdot h'(x)}{h^2(x)}" : "\\left(g'(x) \\cdot h(x) + g(x) \\cdot h'(x)\\right)"; const form = div ? '\\dfrac{g(x)}{h(x)}' : 'g(x) \\cdot h(x)';
          return quiz(rng, {
            stem: `$f(x) = \\int ${body}\\,dx$ ve $f(${p}) = ${A}$ veriliyor. $g(${p}) = ${Gp}$, $h(${p}) = ${hp}$, $g(${q}) = ${Gq}$ ve $h(${q}) = ${hq}$ olduğuna göre, $f(${q})$ kaçtır?`, right,
            wrong: [[L, '$c$ bulunmamış.'], [A + L, `$c = ${A}$ sanılmış; $f(${p})$ içinde $${div ? `\\dfrac{g(${p})}{h(${p})}` : `g(${p}) \\cdot h(${p})`}$ de var.`], [A + K - L, 'Fark ters alınmış.'], [A + (Gq - Gp) * (hq - hp), '$g$ ve $h$’nin değişimleri çarpılmış; böyle bir kural yok.']],
            first: div ? 'Pay fark, payda kare: hangi türev kuralı?' : 'İki terimde de bir türevli, bir türevsiz çarpan: hangi türev kuralı?', solution: [`İçerisi $\\left(${form}\\right)'$: $f(x) = ${form} + c$.`, `$f(${p}) = ${K} + c = ${A}$, $c = ${A - K}$.`, `$f(${q}) = ${L} ${signed(A - K)} = ${right}$.`], data: { kind, p, q, A, g: [Gp, Gq], h: [hp, hq] },
          });
        }
        const div = kind === 'bolum'; const [F, p, q, c] = until(rng, () => [[0, nz(rng, -5, 6), nz(rng, -3, 4), pick(rng, [0, 0, 1])], int(rng, 1, 3), int(rng, 1, 5), nz(rng, -9, 9)], ([G, x, y, z]) => { if (x === y) return false; const [u, v] = [polyAt(G, x) + z, polyAt(G, y) + z]; return div ? Math.abs(v * y) < 160 && u && good(v * y, v, polyAt(G, y) * y, (polyAt(G, y) + u * x) * y, polyAt(G, y) + u * x) : Number.isInteger(u / x) && Number.isInteger(v / y) && u && good(v / y, v, polyAt(G, y) / y, (polyAt(G, y) + u / x) / y, u / x); });
        const f = slopeOf(F); const [u, v] = [polyAt(F, p) + c, polyAt(F, q) + c]; const [P, right] = div ? [u * p, v * q] : [u / p, v / q]; const K = polyAt(F, p);
        return quiz(rng, {
          stem: `Pozitif gerçel sayılarda türevlenebilir bir $f$ fonksiyonu için $${div ? "\\dfrac{x \\cdot f'(x) - f(x)}{x^2}" : "x \\cdot f'(x) + f(x)"} = ${poly(f)}$ ve $f(${p}) = ${P}$ olduğuna göre, $f(${q})$ kaçtır?`, right,
          wrong: [[v, div ? `Bu, $\\dfrac{f(${q})}{${q}}$; ${say(q)} ile çarpılmamış.` : `Bu, $${q} \\cdot f(${q})$; ${ek(q, 'e')} bölünmemiş.`], div ? [polyAt(F, q) * q, '$c$ bulunmamış.'] : [val(rat(polyAt(F, q), q)), '$c$ bulunmamış.'], div ? [(polyAt(F, q) + P) * q, `$c = ${P}$ sanılmış; önce $x = ${p}$ koy.`] : [val(rat(polyAt(F, q) + P, q)), `$c = ${P}$ sanılmış; önce $x = ${p}$ koy.`], [P, null]],
          first: div ? "Bu, $\\dfrac{f(x)}{x}$ bölümünün türevi." : "Bu, $x \\cdot f(x)$ çarpımının türevi.", solution: [`$\\left(${div ? '\\dfrac{f(x)}{x}' : 'x \\cdot f(x)'}\\right)' = ${poly(f)}$, yani $${div ? '\\dfrac{f(x)}{x}' : 'x \\cdot f(x)'} = ${poly(F)} + c$.`, `$x = ${p}$: $${u} = ${K ? `${K} + ` : ''}c$${K ? `, $c = ${c}$` : ''}.`, div ? `$x = ${q}$: $\\dfrac{f(${q})}{${q}} = ${polyAt(F, q)} ${signed(c)} = ${v}$, $f(${q}) = ${right}$.` : `$x = ${q}$: $${q === 1 ? '' : `${q} \\cdot `}f(${q}) = ${polyAt(F, q)} ${signed(c)} = ${v}$${q === 1 ? '' : `, $f(${q}) = ${right}$`}.`], data: { kind, src: poly(f), p, P, q },
        });
      },
    },
    {
      id: 'zor-yerine', title: 'u dedin, dışarıda x kaldı', exam: 'AYT',
      see: 'Kökün ya da üssün içi birinci derece ama dışarıda **fazladan bir $x$** var: $x\\sqrt{x + 9}$, $x(x + 9)^5$.',
      move: '$u$ içerisi olsun; kalan $x$’i de $u$ cinsinden yaz: $x = u - 9$. Çarpımı dağıt, üsler ayrılır; terim terim integral al.',
      trap: '$x$’i sabit sayı gibi integralin önüne almak ya da çarpanların integrallerini çarpmak.',
      make: (rng) => {
        const kind = pick(rng, ['us', 'kok', 'carpim', 'bolu']); const a = nz(rng, -2, 6); const w = lin(1, a); const W = (n) => (n === 1 ? `(${w})` : `(${w})^${n > 9 ? `{${n}}` : n}`); const two = (r, s, A, B) => `${over(r.n, r.d, A)} ${s.n < 0 ? '-' : '+'} ${over(Math.abs(s.n), s.d, B)}`; const note = { ters: `$u = ${w}$ ise $x = ${lin(1, -a, 'u')}$; işaret kaçmış.`, carp: 'Çarpanların integrali ayrı ayrı alınıp çarpılmış. İntegralde böyle bir kural yok.', disari: '$x$ sabit gibi dışarı alınmış; oysa $x$ de değişiyor.', us: 'Üsler artmış ama yeni üslere bölünmemiş.' };
        if (kind === 'kok') {
          const s = `\\sqrt{${w}}`; const T = (p, q) => plus(`${p}(${w})^2${s} ${signed(q)}(${w})${s}`);
          return quiz(rng, {
            stem: `$\\int 15x${s}\\,dx$ integralinin eşiti aşağıdakilerden hangisidir?`, right: T(6, -10 * a), format: String,
            wrong: [[T(6, 10 * a), note.ters], [T(15, -15 * a), note.us], [plus(`10x(${w})${s}`), note.disari], [plus(`5x^2(${w})${s}`), note.carp], [T(10, -6 * a), null]],
            first: `$u = ${w}$ de; dışarıdaki $x$ de $u$ cinsinden yazılsın.`, solution: [`$x = ${lin(1, -a, 'u')}$: $\\int 15(${lin(1, -a, 'u')})\\sqrt{u}\\,du = \\int \\left(15u\\sqrt{u} ${signed(-15 * a)}\\sqrt{u}\\right)du$.`, `Üsler $\\dfrac{3}{2}$ ve $\\dfrac{1}{2}$; 1 artınca $\\dfrac{5}{2}$ ve $\\dfrac{3}{2}$: $6u^2\\sqrt{u} ${signed(-10 * a)}u\\sqrt{u} + c$.`, `$u = ${w}$ yaz.`], data: { src: `15x${s}` },
          });
        }
        if (kind === 'bolu') {
          const n = pick(rng, [3, 4, 5]); const m = (n - 1) * (n - 2); const T = (p, q) => plus(`${p < 0 ? '-' : ''}\\dfrac{${Math.abs(p)}}{${n === 3 ? w : W(n - 2)}} ${q < 0 ? '-' : '+'} \\dfrac{${Math.abs(q)}}{${W(n - 1)}}`); const [r, s] = [-(n - 1), a * (n - 2)];
          return quiz(rng, {
            stem: `$\\int \\dfrac{${m}x}{${W(n)}}\\,dx$ integralinin eşiti aşağıdakilerden hangisidir?`, right: T(r, s), format: String,
            wrong: [[T(r, -s), note.ters], [T(-r, -s), 'Üsler eksi: bölünce işaretler değişmeliydi.'], [T(-m, m * a), 'Üsler artmış ama yeni üslere bölünmemiş.'], [plus(`-\\dfrac{${coef(n - 2, 'x')}}{${W(n - 1)}}`), note.disari], [T(-r, s), null]],
            first: `$u = ${w}$ de; paydaki $x$ de $u$ cinsinden yazılsın.`, solution: [`$x = ${lin(1, -a, 'u')}$: $\\dfrac{${m}(${lin(1, -a, 'u')})}{u^${n}} = ${m}u^{-${n - 1}} ${signed(-m * a)}u^{-${n}}$.`, `Terim terim: $-\\dfrac{${n - 1}}{u${n > 3 ? `^${n - 2}` : ''}} ${signed(s).replace(/(\d+)$/, `\\dfrac{$1}{u^${n - 1}}`)} + c$. Yerine $u = ${w}$ yaz.`], data: { src: `\\dfrac{${m}x}{${W(n)}}` },
          });
        }
        const b = kind === 'us' ? 0 : until(rng, () => nz(rng, -5, 6), (x) => x !== a); const n = int(rng, 3, 8); const d = b - a; const out = b ? `(${lin(1, b)})` : 'x'; const [r, s] = [rat(1, n + 2), rat(d, n + 1)]; const T = (x, y) => plus(two(x, y, W(n + 2), W(n + 1)));
        return quiz(rng, {
          stem: `$\\int ${out}${W(n)}\\,dx$ integralinin eşiti aşağıdakilerden hangisidir?`, right: T(r, s), format: String,
          wrong: [[T(r, rat(-d, n + 1)), b ? `$u = ${w}$ ise $${lin(1, b)} = ${lin(1, d, 'u')}$; işaret kaçmış.` : note.ters], [T(rat(1), rat(d)), note.us], [plus(over(1, n + 1, `${out}${W(n + 1)}`)), b ? `$${lin(1, b)}$ sabit gibi dışarı alınmış.` : note.disari], [plus(over(1, 2 * (n + 1), `${b ? `${out}^2` : 'x^2'}${W(n + 1)}`)), note.carp]],
          first: `$u = ${w}$ de; $${b ? lin(1, b) : 'x'}$ de $u$ cinsinden yazılsın.`, solution: [`$${b ? lin(1, b) : 'x'} = ${lin(1, d, 'u')}$: $\\int (${lin(1, d, 'u')})u^${n}\\,du = \\int \\left(u^{${n + 1}} ${d < 0 ? '-' : '+'} ${coef(Math.abs(d), `u^{${n}}`)}\\right)du$.`, `Terim terim: $${two(r, s, `u^{${n + 2}}`, `u^{${n + 1}}`)} + c$. Yerine $u = ${w}$ yaz.`], data: { src: `${out}${W(n)}` },
        });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0265', stop: 'dogrusal', first: "$\\int f'(3x)\\,dx$ sonucunda 3’e böl; ikinci eşitlikte iki yanın türevini al.", steps: ["$\\int_1^2$, ters türevin 2 ve 1 değerlerinin farkıdır (sonraki konu): $\\dfrac{f(6) - f(3)}{3} = 4$. $f(3) = 5$ olduğundan $f(6) = 17$.", "$\\int f(2x)\\,dx = g(x) + C$ eşitliğinin türevi: $f(2x) = g'(x)$.", "$g'(3) = f(6) = 17$."] },
    { code: 'AYT_Sayisal-0254', stop: 'yerine', first: 'Dışarıda $\\dfrac{1}{\\sqrt{x}}$ var. Hangi içerinin türevinde o çıkar?', steps: ['$u = 3\\sqrt{x} + 2$, $du = \\dfrac{3}{2\\sqrt{x}}\\,dx$, yani $\\dfrac{dx}{\\sqrt{x}} = \\dfrac{2}{3}\\,du$.', '$\\dfrac{2}{3}\\int u^5\\,du = \\dfrac{2}{3} \\cdot \\dfrac{u^6}{6} + c = \\dfrac{u^6}{9} + c$.', '$\\dfrac{1}{9}\\left(3\\sqrt{x} + 2\\right)^6 + c$.'] },
    { code: '2018-AYT-MAT-24', first: "Kısmi integrasyon ve $\\ln x$ istiyor; ikisi de bu laboratuvarın duraklarında yok. Kural: $\\int f\\,g'\\,dx = f\\,g - \\int f'\\,g\\,dx$.", steps: ["Verilen eşitlikle karşılaştır: $f(x) \\cdot g(x) = \\dfrac{f(x)}{x}$, yani $g(x) = \\dfrac{1}{x}$.", "$f'(x) \\cdot g(x) = \\dfrac{2}{x^2}$ olduğundan $f'(x) = \\dfrac{2}{x}$ ve $f(x) = 2\\ln x + c$.", '$f(1) = c = 2$; $f(e) = 2 + 2 = 4$.'] },
  ],
};
