import { coef, gcd, int, numeric, pick, plug, poly, polyAt, polyMul, quiz, rat, say, shuffle, signed, statements, tex, until } from '../make.js';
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
/** Kesir katsayılı polinom (en küçük üs 2): [.., rat, rat] → \dfrac{3x^4}{4} - \dfrac{2x^3}{3}. */
const fracs = (c) => c.map((k, i) => [k, i]).reverse().filter(([k]) => numeric(k)).map(([k, i], at) => `${at ? (k.n < 0 ? ' - ' : ' + ') : k.n < 0 ? '-' : ''}${over(Math.abs(k.n), k.d, `x^${i}`)}`).join('');
/** İçteki birinci derece ifade; x’in katsayısı eksiyse sayı öne yazılır: 5 - 2x. */
const line = (a, b) => (a < 0 && b > 0 ? `${b} - ${coef(-a, 'x')}` : poly([b, a]));
const up = (base, n) => (n === 1 ? base : `${base}^${n}`);
const plus = (t) => `$${t} + c$`;
const good = (...list) => new Set(list).size === list.length;
const nz = (rng, lo, hi) => until(rng, () => int(rng, lo, hi), Boolean);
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
        const figure = { x: [-X, X], y: [-1.6 * Math.abs(b), 1.6 * Math.abs(b)], xTickStep: 100, yTickStep: 1000, xLabel: 'x', yLabel: 'f′', height: 280, grid: false, items: [{ type: 'line', a: m, b: -1, c: -b, color: 'blue', width: 3.4 }, { type: 'point', x: r, y: 0, color: 'navy', r: 6, label: say(r), dx: r * b > 0 ? 10 : -10, dy: -12, anchor: r * b > 0 ? 'start' : 'end' }, { type: 'point', x: 0, y: b, color: 'navy', r: 6, label: say(b), dx: r * b > 0 ? 12 : -12, dy: -6, anchor: r * b > 0 ? 'start' : 'end' }], ariaLabel: `f türevinin grafiği, (${say(r)}; 0) ve (0; ${say(b)}) noktalarından geçen bir doğru` };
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
  ],
  real: [
    { code: 'AYT_Sayisal-0265', stop: 'dogrusal', first: "$\\int f'(3x)\\,dx$ sonucunda 3’e böl; ikinci eşitlikte iki yanın türevini al.", steps: ["$\\int_1^2$, ters türevin 2 ve 1 değerlerinin farkıdır (sonraki konu): $\\dfrac{f(6) - f(3)}{3} = 4$. $f(3) = 5$ olduğundan $f(6) = 17$.", "$\\int f(2x)\\,dx = g(x) + C$ eşitliğinin türevi: $f(2x) = g'(x)$.", "$g'(3) = f(6) = 17$."] },
    { code: 'AYT_Sayisal-0254', stop: 'yerine', first: 'Dışarıda $\\dfrac{1}{\\sqrt{x}}$ var. Hangi içerinin türevinde o çıkar?', steps: ['$u = 3\\sqrt{x} + 2$, $du = \\dfrac{3}{2\\sqrt{x}}\\,dx$, yani $\\dfrac{dx}{\\sqrt{x}} = \\dfrac{2}{3}\\,du$.', '$\\dfrac{2}{3}\\int u^5\\,du = \\dfrac{2}{3} \\cdot \\dfrac{u^6}{6} + c = \\dfrac{u^6}{9} + c$.', '$\\dfrac{1}{9}\\left(3\\sqrt{x} + 2\\right)^6 + c$.'] },
    { code: '2018-AYT-MAT-24', first: "Kısmi integrasyon ve $\\ln x$ istiyor; ikisi de bu laboratuvarın duraklarında yok. Kural: $\\int f\\,g'\\,dx = f\\,g - \\int f'\\,g\\,dx$.", steps: ["Verilen eşitlikle karşılaştır: $f(x) \\cdot g(x) = \\dfrac{f(x)}{x}$, yani $g(x) = \\dfrac{1}{x}$.", "$f'(x) \\cdot g(x) = \\dfrac{2}{x^2}$ olduğundan $f'(x) = \\dfrac{2}{x}$ ve $f(x) = 2\\ln x + c$.", '$f(1) = c = 2$; $f(e) = 2 + 2 = 4$.'] },
  ],
};
