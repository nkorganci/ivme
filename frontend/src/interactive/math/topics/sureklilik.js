import { coef, ek, int, pick, poly, polyAt, polyMul, quiz, range, rat, say, shuffle, signed, statements, tex, until } from '../make.js';
import { LIM, cases, frame } from './limit.js';

/** Tıpa sahnesi: x = 2’de delikli üç kesir; f, 2 dışındaki değerler; L, deliğin yüksekliği. */
export const PLUGS = [
  { name: '\\dfrac{x^2 + x - 6}{x - 2}', f: (x) => x + 3, L: 5 },
  { name: '\\dfrac{x^2 - 4x + 4}{x - 2}', f: (x) => x - 2, L: 0 },
  { name: '\\dfrac{x^3 - 2x^2}{x - 2}', f: (x) => x * x, L: 4 },
];
/** Makas sahnesi: x ≤ a için üst, x > a için alt satır. */
export const RAILS = [(x) => x * x - 2, (x) => 2 * x + 1];
/** Nehir sahnesi: A(−1, 0) ile B(3, v) arasındaki sürekli eğri; w dalganın boyu. */
export const bank = ({ v, w }) => (x) => (v * (x + 1)) / 4 + w * Math.sin((3 * Math.PI * (x + 1)) / 4);
/** Eğrinin y = x doğrusunu kestiği yerler. */
export const wades = (s) => { const g = (x) => bank(s)(x) - x; const X = range(0, 800).map((i) => -1 + i / 200); return X.slice(1).flatMap((x, i) => (g(X[i]) * g(x) < 0 ? [(X[i] + x) / 2] : Math.abs(g(x)) < 1e-9 ? [x] : [])); };

const val = (r) => (r.d === 1 ? r.n : r);
const lin = (k, n, v = 'x') => poly([n, k], v);
const root = (a) => (a ? `(${lin(1, -a)})` : 'x');
const par = (v) => (v < 0 ? `(${tex(v)})` : tex(v));
const sum = (L) => L.reduce((s, x) => s + x, 0);
/** Ardışık köşe yükseklikleri V olan kırık çizginin y düzeyini kesme sayısı (köşe düzeyde değil). */
const cuts = (V, y) => V.slice(1).filter((v, i) => (v - y) * (V[i] - y) < 0).length;

export default {
  id: 'sureklilik',
  scenes: {
    kalem: { title: 'Kalemi kaldırmadan çiz', initial: { sol: 4, sag: 2, nok: 1, dolu: false, t: 0 }, smooth: ['t'] },
    tipa: { title: 'Deliği tıpayla kapat', initial: { e: 0, k: 1 }, smooth: ['k'] },
    ekle: { title: 'Üç parçayı birbirine ekle', initial: { a: 1, b: 2 }, smooth: ['a', 'b'] },
    makas: { title: 'Bir raydan ötekine geç', initial: { a: 1 } },
    nehir: { title: 'Eğriyi karşı kıyıya götür', initial: { v: 5, w: 0 }, smooth: ['v', 'w'] },
    yasak: { title: 'Yasak noktaları çıkar', initial: { k: 0, x: 0 } },
    kesik: { title: 'Yatay çizgiyle kes', initial: { c: 2, abs: false } },
    havada: { title: 'Paydayı eksenden kaldır', initial: { b: 5 }, smooth: ['b'] },
    nobet: { title: 'Kök kendi bölgesinde mi?', initial: { r: 3 } },
    ciftkapi: { title: 'İki eki ayrı ayrı dene', initial: { a: 0 } },
    onar: { title: 'Kopuğu kopukla onar', initial: { gl: 2, gr: 2, op: '+' } },
    dalga: { title: 'İki dalganın buluştuğu açı', initial: { k: 30 } },
  },
  stops: [
    {
      id: 'uc-kosul', short: 'Kalem kalkmasın', title: 'Geldiğin yer, nokta, devam ettiğin yer: aynı sayı',
      scene: 'kalem', setup: { sol: 4, sag: 2, nok: 1, dolu: false, t: 0 },
      wonder: {
        say: 'Bir grafiği soldan sağa, kalemi hiç kaldırmadan çizmek istiyorsun. $x = 2$’de limit var ve $f(2)$ de tanımlı.',
        ask: 'Bu ikisi, kalemin 2’de kalkmaması için yeter mi?',
        options: ['Yeter', 'Yetmez'], answer: 1,
        why: 'Limit 4, $f(2) = 1$ olabilir: eğri 4’e gelir, nokta 1’de durur. İkisinin **eşit** olması da gerekir.',
      },
      mission: {
        say: 'Üç şeyi ayarla: soldan gelinen yer, sağda devam edilen yer, mor nokta $f(2)$. Sonra çizdir.',
        goals: [{ text: '$f(2)$ de limit de **olsun**, ama kalem yine kalksın.', done: (s) => s.dolu && s.sol === s.sag && s.nok !== s.sol }, { text: '$f$’yi $x = 2$’de **sürekli** yap.', done: (s) => s.dolu && s.sol === s.sag && s.nok === s.sol }],
        hints: ['İki yolu buluştur, mor noktayı başka yükseklikte bırak.', 'Üç sayı da aynı olmalı.'],
        sample: { sol: 4, sag: 4, nok: 4, dolu: true, t: 1 },
      },
      story: [
        { say: 'Soldan 4’e gelindi, sağda 2’den devam ediliyor. **Limit yok**; kalem kalkıp 2 birim aşağı indi.', set: { sol: 4, sag: 2, nok: 1, dolu: false, t: 1 } },
        { say: 'Yollar 4’te buluştu, limit var. Ama $f(2)$ **tanımsız**: orada delik var, kalem yine kesintiye uğrar.', set: { sag: 4 } },
        { say: '$f(2) = 1$ tanımlandı. Değer var, limit var, ama **eşit değiller**: nokta yolun dışında.', set: { dolu: true } },
        { say: '$f(2) = 4$ olunca üçü de tamam. Kalem hiç kalkmadan geçti.', set: { nok: 4 } },
        { say: 'Hepsinin tek satırda yazılışı: $\\lim\\limits_{x \\to 2} f(x) = f(2)$. İki taraf da var olacak ve eşit olacak.', set: {} },
      ],
      rule: '$f$, $x = a$ noktasında **sürekli** demek: $\\lim\\limits_{x \\to a} f(x) = f(a)$.\n\n- $f(a)$ tanımlı\n- soldan limit, sağdan limite eşit\n- bu ortak sayı $f(a)$’ya eşit\n\nPolinomlar her yerde süreklidir. Şüpheli yerler: parçalı fonksiyonda **ek yerleri**, kesirde **paydanın 0 olduğu yerler**.',
      hook: { icon: '✏️', cue: '$f$, $x = 2$’de sürekli mi? Neye bakarsın?', line: 'Geldiğin yer, nokta, devam ettiğin yer: üçü aynı sayı.', means: 'Soldan limit geldiğin yer, $f(2)$ noktanın kendisi, sağdan limit devam ettiğin yer. Biri farklıysa kalem kalkar.' },
      check: (rng) => {
        const a = int(rng, -3, 5);
        if (rng() < 0.45) {
          const c = pick(rng, [0, 0, 1, 2, 3, 4, -2]);
          const pool = [
            ['sag', `$${LIM(a, '+')} f(x) = ${c}$`, true, `Süreklilikte iki yandan limit de $f(${a})$ değerine eşittir.`],
            ['komsu', `$f$ fonksiyonu $x = ${a + 1}$ noktasında da süreklidir.`, false, `Bilgi yalnız $x = ${a}$ için; başka bir noktada kopuk olabilir.`],
            ['kare', `$f^2$ fonksiyonu $x = ${a}$ noktasında süreklidir.`, true, `Limiti de değeri de $${par(c)} \\cdot ${par(c)} = ${c * c}$.`],
            ['ters', `$\\dfrac{1}{f}$ fonksiyonu $x = ${a}$ noktasında süreklidir.`, c !== 0, c ? `$f(${a}) \\neq 0$; limiti de değeri de $${tex(rat(1, c))}$.` : `$f(${a}) = 0$ olduğu için $\\dfrac{1}{f}$ orada tanımsız.`],
            ['buyuk', `$x > ${a}$ ise $f(x) > ${c}$.`, false, '$f$ azalan olabilir.'],
            ['yakin', `$x$ sayısı ${ek(a, 'e')} yeterince yakınsa $f(x) > ${c - 1}$.`, true, `Değerler ${ek(c, 'e')} yaklaşır; bir yerden sonra ${ek(c - 1, 'den')} büyük kalır.`],
          ];
          const three = until(rng, () => shuffle(rng, pool).slice(0, 3), (l) => l.some((x) => x[2]) && l.some((x) => !x[2]));
          return statements(rng, { stem: `$f$ fonksiyonu $x = ${a}$ noktasında süreklidir ve $f(${a}) = ${c}$. Buna göre`, items: three.map(([, text, ok, why]) => [text, ok, why]), first: 'Süreklilik bilgisi hangi noktayla ilgili?', data: { kind: 'oncul', a, c, claims: three.map(([id]) => id) } });
        }
        const [m, n, c, p, t, r] = until(rng, () => [int(rng, -5, 8), int(rng, -5, 8), int(rng, -12, 24), pick(rng, [2, 3, 4]), pick(rng, [1, -1, 2]), pick(rng, [2, 3, -1])], ([x, y, z, u, v, w]) => x && y && z && x !== y && u !== v && z - u * x && z - v * x && z - w * y && x !== z);
        const src = { sol: lin(p, c - p * m, 'm'), sag: lin(r, c - r * n, 'n'), nok: lin(t, c - t * m, 'm') }; const both = rng() < 0.6;
        return quiz(rng, {
          stem: `$x = ${a}$ noktasında sürekli olan bir $f$ fonksiyonu için $${LIM(a, '-')} f(x) = ${src.sol}$, $${LIM(a, '+')} f(x) = ${src.sag}$ ve $f(${a}) = ${src.nok}$ olduğuna göre, $${both ? 'm + n' : `f(${a})`}$ kaçtır?`, right: both ? m + n : c,
          wrong: both ? [[c, `Bu, ortak değer $f(${a})$.`], [m, 'Bu, yalnız $m$.'], [n, 'Bu, yalnız $n$.'], [m - n, null], [m + n + 1, null], [m + n - 2, null]] : [[m, 'Bu, $m$; ifadede yerine yazılmamış.'], [n, 'Bu, $n$; ifadede yerine yazılmamış.'], [m + n, null], [-c, 'İşaret hatası.'], [c + p, null], [c - 1, null]],
          first: 'Üç ifade de aynı sayı. Önce yalnız $m$ içeren ikisini eşitle.',
          solution: [`$${src.sol} = ${src.nok}$: $m = ${m}$, ortak değer ${say(c)}.`, `$${src.sag} = ${c}$: $n = ${n}$.`, both ? `$m + n = ${m + n}$.` : `$f(${a}) = ${c}$.`], data: { kind: 'uclu', ...src, both },
        });
      },
    },
    {
      id: 'tipa', short: 'Deliği kapat', title: 'Deliği kapatan değer, limittir',
      scene: 'tipa', setup: { e: 0, k: 1 },
      wonder: {
        say: '$\\dfrac{x^2 - 4}{x - 2}$ eğrisi, $x = 2$’de deliği olan bir doğru. $f(2)$ için bir sayı seçip deliği kapatacaksın.',
        ask: 'Hangi sayıyı seçersin?',
        options: ['0', '2', '4'], answer: 2,
        why: '$x \\neq 2$ iken kesir $x + 2$’ye eşit; 2’ye yaklaşırken 4’e gider. Delik 4 yüksekliğinde, tıpa da oraya.',
      },
      mission: {
        say: 'Mor tıpa $f(2) = k$. Sürükle ya da düğmelerle taşı.',
        goals: [{ text: 'İlk kesirde deliği **kapat**.', done: (s) => s.e === 0 && s.k === 5 }, { text: '$\\dfrac{x^2 - 4x + 4}{x - 2}$ kesrinde deliği kapat.', done: (s) => s.e === 1 && s.k === 0 }],
        hints: ['$x^2 + x - 6 = (x - 2)(x + 3)$. Kalan $x + 3$, 2’de kaç?', 'Kalan $x - 2$; $x = 2$ için 0.'],
        sample: { e: 1, k: 0 },
      },
      story: [
        { say: '$x \\neq 2$ iken $f(x) = \\dfrac{x^2 + x - 6}{x - 2}$, $x = 2$’de $f(2) = k$. Tıpa şimdi 1’de; delik açık.', set: { e: 0, k: 1 } },
        { say: 'Deliğin yüksekliğini yanındakilere sor: $\\dfrac{(x - 2)(x + 3)}{x - 2} = x + 3$. $x \\to 2$ iken 5.', set: {} },
        { say: 'Tıpa 5’e: $k = \\lim\\limits_{x \\to 2} f(x) = 5$. Eğri artık kesintisiz.', set: { k: 5 } },
        { say: 'Başka kesir, başka delik: kalan $x - 2$, limit 0. 5’teki tıpa işe yaramaz.', set: { e: 1 } },
        { say: '$k = 0$. Limit varsa delik kapanır. İki yan farklı yere gidiyorsa hiçbir $k$ kapatamaz.', set: { k: 0 } },
      ],
      rule: '$f(x) = \\begin{cases} \\text{kesir}, & x \\neq a \\\\ k, & x = a \\end{cases}$ sürekliyse $k = \\lim\\limits_{x \\to a} (\\text{kesir})$.\n\n1. Kesri sadeleştir.\n2. $x = a$ yaz.\n3. Alt satırdaki ifadeye eşitle.\n\nSoldan ve sağdan limit farklıysa hiçbir $k$ süreklilik sağlamaz.',
      hook: { icon: '🍾', cue: 'Delikli eğride $f(a) = k$ kaç olmalı?', line: 'Deliğin tıpası limittir.', means: 'Delik, eğrinin yaklaştığı yükseklikte açılır. Onu yalnız o yükseklikteki değer kapatır.' },
      check: (rng) => {
        const kind = pick(rng, ['kare', 'kare', 'kup', 'kok']); const rows = [[1, 0], [1, 0], [2, 1], [2, -1], [3, 1], [1, 4], [3, -2]];
        const [[a, top, under, L, how], [u, w]] = until(rng, () => [(() => {
          if (kind === 'kup') { const x = pick(rng, [1, 2, 3, -1, -2]); return [x, `x^3 ${signed(-(x ** 3))}`, lin(1, -x), 3 * x * x, `${root(x)}(${poly([x * x, x, 1])})`]; }
          if (kind === 'kok') { const [x, c] = [int(rng, -4, 9), int(rng, 1, 5)]; const b = c * c - x; return [x, lin(1, -x), `\\sqrt{${b ? lin(1, b) : 'x'}} - ${c}`, 2 * c, `(\\sqrt{${b ? lin(1, b) : 'x'}} - ${c})(\\sqrt{${b ? lin(1, b) : 'x'}} + ${c})`]; }
          const [x, p, q] = [int(rng, -4, 5), int(rng, 1, 3), int(rng, -7, 7)]; return [x, poly(polyMul([-x, 1], [q, p])), lin(1, -x), p * x + q, `${root(x)}(${lin(p, q)})`, q];
        })(), pick(rng, rows)], ([[x, , , v, , q], [c, d]]) => x && v && q !== 0 && (v - d) % c === 0 && v !== d); const k = (L - w) / u; const low = lin(u, w, 'k'); const src = `\\dfrac{${top}}{${under}}`;
        return quiz(rng, {
          stem: `$f(x) = ${cases([[src, `x \\neq ${a}`], [low, `x = ${a}`]])}$ fonksiyonu $x = ${a}$ noktasında sürekli olduğuna göre, $k$ kaçtır?`, right: k,
          wrong: [[u === 1 && !w ? null : L, `Bu, limit; alt satır $${low}$ ona eşitlenecek.`], [0, '$\\dfrac{0}{0}$, 0 demek değil; önce sadeleştir.'], [w ? val(rat(L + w, u)) : -k, w ? 'Sabit terimin işareti karşıya geçerken değişmemiş.' : 'İşaret hatası.'], [k + 1, null], [k - 1, null], [k + 2, null]],
          first: `Deliğin yüksekliğini bul: $${LIM(a)} ${src}$.`,
          solution: [`$${top} = ${how}$; sadeleşince limit ${say(L)}.`, u === 1 && !w ? `$k = ${L}$.` : `$${low} = ${L}$, $k = ${k}$.`], data: { src, low, a },
        });
      },
    },
    {
      id: 'ek-yeri', short: 'Ek yerleri', title: 'Her ek yeri bir denklem verir',
      scene: 'ekle', setup: { a: 1, b: 2 },
      wonder: {
        say: 'Elektrik faturası 100 birime kadar $2x$ lira. 100 birimden sonra $3x - c$ lira.',
        ask: '100 birimi geçince faturanın aniden sıçramaması için $c$ kaç olmalı?',
        options: ['0', '100', '200'], answer: 1,
        why: '100’de iki satır aynı tutarı vermeli: $200 = 300 - c$, $c = 100$.',
      },
      mission: {
        say: 'Mavi ve kırmızı parça sabit. Ortadaki yeşil parça $ax + b$. Kırmızı açıklıkları kapat.',
        goals: [{ text: '$x = 0$’daki ek **kapansın**.', done: (s) => s.b === 4 }, { text: '**İki ek** de kapansın.', done: (s) => s.a === -1 && s.b === 4 }],
        hints: ['$x = 0$’da yeşil parçanın yüksekliği $b$.', '$b = 4$ kalsın. $x = 3$’te $3a + 4 = 1$ olmalı.'],
        sample: { a: -1, b: 4 },
      },
      story: [
        { say: 'Üç satır, iki ek yeri: $x = 0$ ve $x = 3$. Satırların içi polinom, zaten sürekli. Bakılacak yer yalnız ekler.', set: { a: 1, b: 2 } },
        { say: '$x = 0$: mavi satır $4 - 0^2 = 4$, yeşil satır $a \\cdot 0 + b = b$. Eşitle: $b = 4$.', set: { b: 4 } },
        { say: '$x = 3$: yeşil satır $3a + 4$, kırmızı satır $(3 - 2)^2 = 1$. Şu an 7 ile 1; 6 birim açık.', set: {} },
        { say: '$3a + 4 = 1$, $a = -1$. İkinci ek de kapandı.', set: { a: -1 } },
        { say: 'Her ek yeri **bir denklem**. İki bilinmeyen için iki ek yetti.', set: {} },
      ],
      rule: 'Parçalı fonksiyon bütün gerçel sayılarda sürekliyse:\n\n1. Ek yerini **iki satıra da** yaz.\n2. Çıkan iki değeri eşitle. Her ek yeri bir denklem.\n\n$<$ mi $\\le$ mi olduğu denklemi değiştirmez; iki satır orada zaten aynı sayıyı vermeli.',
      hook: { icon: '🧵', cue: 'Parçalı fonksiyon sürekliyse ilk işin ne?', line: 'Ek yerini iki satıra da yaz, eşitle.', means: 'İki kumaşı dikerken uçları aynı hizaya getirirsin. İki satır ek yerinde farklı sayı verirse dikiş açık kalır.' },
      check: (rng) => {
        const any = () => (rng() < 0.45 ? [int(rng, -5, 6), pick(rng, [-2, 0, 0, 2]), pick(rng, [1, 1, -1])] : [int(rng, -8, 9), pick(rng, [-3, -2, -1, 1, 2, 3])]);
        if (rng() < 0.4) {
          const [p, u, w, v, z] = until(rng, () => [int(rng, -3, 4), pick(rng, [1, 2, 3]), int(rng, -8, 9), pick(rng, [1, -1, 2]), int(rng, -8, 9)], ([x, c, d, e, f]) => x && c * x !== e && d && f && (x * x + f - d) % (c * x - e) === 0 && (x * x + f - d) !== 0 && Math.abs((x * x + f - d) / (c * x - e)) < 15); const k = (p * p + z - w) / (u * p - v); const [A, B] = [`${u === 1 ? '' : u}kx ${signed(w)}`, `x^2 ${v < 0 ? '-' : '+'} ${Math.abs(v) === 1 ? '' : Math.abs(v)}k ${signed(z)}`];
          return quiz(rng, { stem: `Gerçel sayılar kümesinde sürekli olan $f(x) = ${cases([[A, `x \\le ${p}`], [B, `x > ${p}`]])}$ fonksiyonu için $k$ kaçtır?`, right: k, wrong: [[-k, 'İşaret hatası.'], [u * p + v ? val(rat(p * p + z - w, u * p + v)) : null, `$${coef(v, 'k')}$ terimi karşıya geçerken işaret değiştirir.`], [val(rat(p * p + z + w, u * p - v)), 'Sabit terim karşıya geçerken işaret değiştirir.'], [k + 1, null], [k - 1, null], [k + 2, null]], first: `$x = ${p}$ değerini iki satıra da yaz.`, solution: [`Üst satır $${coef(u * p, 'k')} ${signed(w)}$, alt satır $${p * p} ${v < 0 ? '-' : '+'} ${Math.abs(v) === 1 ? '' : Math.abs(v)}k ${signed(z)}$.`, u * p - v === 1 ? `Eşitle: $k = ${k}$.` : `Eşitle: $${coef(u * p - v, 'k')} = ${p * p + z - w}$, $k = ${k}$.`], data: { kind: 'tek', p, A, B } });
        }
        const [p, w, l, r] = until(rng, () => [int(rng, -3, 2), int(rng, 2, 4), any(), any()], ([x, y, c, d]) => { const [e, f] = [polyAt(c, x), polyAt(d, x + y)]; return (f - e) % y === 0 && f !== e && Math.abs(f) < 30 && Math.abs(e) < 30 && e - (x * (f - e)) / y !== 0; }); const q = p + w; const [P, Q] = [polyAt(l, p), polyAt(r, q)]; const a = (Q - P) / w; const b = P - a * p;
        const [ask, f] = pick(rng, [['a + b', (x, y) => x + y], ['a \\cdot b', (x, y) => x * y], ['a - b', (x, y) => x - y]]); const right = f(a, b); const [A, C] = [poly(l), poly(r)];
        return quiz(rng, { stem: `Gerçel sayılar kümesinde sürekli olan $f(x) = ${cases([[A, `x < ${p}`], ['ax + b', `${p} \\le x \\le ${q}`], [C, `x > ${q}`]])}$ fonksiyonu için $${ask}$ kaçtır?`, right, wrong: [[f(-a, b), '$a$’nın işareti ters.'], [f(a, -b), '$b$’nin işareti ters.'], [a, 'Bu, yalnız $a$.'], [b, 'Bu, yalnız $b$.'], [f(a, P), p ? `$x = ${p}$ için $ax + b$ değeri $${coef(p, 'a')} + b$; $b$ sanılmış.` : null], [right + 1, null], [right - 2, null]], first: `$x = ${p}$ ve $x = ${q}$ için iki denklem yaz.`, solution: [`$x = ${p}$: $${p ? `${coef(p, 'a')} + ` : ''}b = ${P}$. $x = ${q}$: $${q ? `${coef(q, 'a')} + ` : ''}b = ${Q}$.`, `Çıkar: $${coef(w, 'a')} = ${Q - P}$, $a = ${a}$, $b = ${b}$.`, `$${ask} = ${right}$.`], data: { kind: 'iki', p, q, A, C, ask } });
      },
    },
    {
      id: 'makas', short: 'Ek yeri nerede?', title: 'Ek yeri bilinmiyorsa: grafiklerin kesiştiği yer',
      scene: 'makas', setup: { a: 1 },
      wonder: {
        say: '$x \\le a$ iken $x^2$, $x > a$ iken $x + 2$. Ek yeri $a$’yı sen seçiyorsun.',
        ask: 'Sıçrama olmadan kaç farklı $a$ seçebilirsin?',
        options: ['1', '2', 'İstediğin kadar'], answer: 1,
        why: '$a^2 = a + 2$ olmalı: $a = -1$ ya da $a = 2$. Bir eğriden ötekine yalnız kesiştikleri yerde geçilir.',
      },
      mission: {
        say: 'Mavi ray $x^2 - 2$, kırmızı ray $2x + 1$. $a$’da mavi raydan kırmızıya geçiliyor.',
        goals: [{ text: 'Sıçramasız geçiş veren **büyük** $a$’yı bul.', done: (s) => s.a === 3 }, { text: 'Sıçramasız geçiş veren **öteki** $a$’yı bul.', done: (s) => s.a === -1 }],
        hints: ['Kırmızı aralık 0 olana kadar sağa git.', '$a^2 - 2 = 2a + 1$ denkleminin öteki kökü.'],
        sample: { a: -1 },
      },
      story: [
        { say: '$a = 1$: mavi ray $1^2 - 2 = -1$’de bitiyor, kırmızı ray $2 \\cdot 1 + 1 = 3$’ten devam ediyor. 4 birim sıçrama.', set: { a: 1 } },
        { say: '$a = 2$: 2’den 5’e, 3 birim. Sıçrama, iki rayın o noktadaki dikey uzaklığı.', set: { a: 2 } },
        { say: '$a = 3$: iki ray da 7. Kesiştiler, sıçrama 0.', set: { a: 3 } },
        { say: 'Denklemi $a^2 - 2 = 2a + 1$, yani $a^2 - 2a - 3 = 0$. Öteki kök $a = -1$ de sıçramasız.', set: { a: -1 } },
        { say: 'İki cevap çıkarsa sorudaki koşula bak: $a < b$ ya da $a > 0$ gibi bir bilgi birini eler.', set: {} },
      ],
      rule: 'Ek yeri $a$ bilinmiyorsa iki satırı $x = a$ için eşitle: $f_1(a) = f_2(a)$.\n\n- Kökler, iki grafiğin kesiştiği yerlerdir.\n- Birden çok kök çıkarsa hepsi olabilir; sorudaki koşul seçer.',
      hook: { icon: '🛤️', cue: 'Ek yeri $a$ bilinmiyor, fonksiyon sürekli. $a$ nasıl bulunur?', line: 'Bir raydan ötekine, kesiştikleri yerde geçilir.', means: 'Sıçrama olmaması için iki satır $x = a$’da aynı değeri vermeli. O denklemin kökleri geçiş yerleridir.' },
      check: (rng) => {
        const kind = pick(rng, ['iki', 'iki', 'kosul', 'uclu']);
        const [p, q, m, n] = until(rng, () => [int(rng, -5, 4), int(rng, -4, 7), pick(rng, [-3, -2, -1, 1, 2, 3, 4, 5]), int(rng, -8, 8)], ([x, y, c, d]) => x < y && x && y && x !== -y && d && d + x * y !== 0 && (kind !== 'kosul' || x * y < 0) && (kind !== 'uclu' || y - x > 2)); const quad = [p * q + n, m - (p + q), 1]; const A = poly(quad); const B = lin(m, n); const join = `${poly(quad, 'a')} = ${lin(m, n, 'a')}`;
        if (kind === 'uclu') {
          const [w, b] = until(rng, () => { const y = int(rng, p + 1, q - 1); return [m * y + n, y]; }, ([v]) => v !== 0); const right = p + b;
          return quiz(rng, { stem: `$a$ ve $b$ gerçel sayılar olmak üzere, gerçel sayılar kümesinde sürekli olan bir $f$ fonksiyonu $f(x) = ${cases([[A, 'x \\le a'], [B, 'a < x \\le b'], [String(w), 'x > b']])}$ biçiminde tanımlanıyor. Buna göre $a + b$ kaçtır?`, right, wrong: [[q + b, `$a = ${q}$ seçilmiş; $a < b$ koşulu bozulur.`], [p + q, '$a$ için bulunan iki kök toplanmış.'], [b, 'Bu, yalnız $b$.'], [p, 'Bu, yalnız $a$.'], [right + 1, null], [right - 1, null]], first: 'Önce $x = b$ ekini yaz; tek bilinmeyen var.', solution: [`$x = b$: $${lin(m, n, 'b')} = ${w}$, $b = ${b}$.`, `$x = a$: $${join}$; $a = ${p}$ ya da $a = ${q}$.`, `$a < ${b}$ olduğundan $a = ${p}$; $a + b = ${right}$.`], data: { kind, A, B, w } });
        }
        const [ask, right] = kind === 'kosul' ? ['değeri', q] : pick(rng, [['toplamı', p + q], ['çarpımı', p * q]]); const stem = `$f(x) = ${cases([[A, 'x \\le a'], [B, 'x > a']])}$ fonksiyonu gerçel sayılar kümesinde süreklidir.`;
        return quiz(rng, { stem: kind === 'kosul' ? `$a > 0$ olmak üzere ${stem} Buna göre $a$ kaçtır?` : `${stem} Buna göre $a$ sayısının alabileceği değerlerin ${ask} kaçtır?`, right, wrong: kind === 'kosul' ? [[p, `$a > 0$ koşulu ${say(p)} değerini eler.`], [p + q, 'İki kök toplanmış.'], [-p, null], [q + 1, null], [q + 2, null], [q - 1, null]] : [[ask === 'toplamı' ? -(p + q) : -p * q, 'İşaret hatası.'], [ask === 'toplamı' ? p * q : p + q, `Sorulan, değerlerin ${ask}.`], [q, 'Yalnız bir değer alınmış.'], [p, 'Yalnız bir değer alınmış.'], [right + 1, null], [right - 1, null]], first: '$x = a$ yazıp iki satırı eşitle.', solution: [`$${join}$: $${poly([p * q, -(p + q), 1], 'a')} = 0$.`, `$a = ${p}$ ya da $a = ${q}$.`, kind === 'kosul' ? `$a > 0$: $a = ${q}$.` : `Değerlerin ${ask} ${say(right)}.`], data: { kind, A, B, ask } });
      },
    },
    {
      id: 'ara-deger', short: 'Atlama yok', title: 'Sürekli eğri, aradaki hiçbir değeri atlayamaz',
      scene: 'nehir', setup: { v: 5, w: 0 },
      wonder: {
        say: 'Sıcaklık sabah 8’de 12 derece, öğlen 20 derece. Arada sürekli değişti, ölçüm yapılmadı.',
        ask: 'Sıcaklığın tam 15,3 derece olduğu bir an var mıdır?',
        options: ['Kesin vardır', 'Olmayabilir'], answer: 0,
        why: '12’den 20’ye sürekli giden bir değer, aradaki her sayıdan geçer. 15,3’ü atlamak için sıçraması gerekirdi.',
      },
      mission: {
        say: 'Mavi nehir $y = x$ doğrusu. Eğri $A(-1, 0)$’dan $B(3, f(3))$’e gidiyor. $B$’nin yüksekliğini ve dalgayı değiştir.',
        goals: [{ text: '$B$’yi nehrin **karşı kıyısına** geçir.', done: (s) => s.v < 3 }, { text: 'Nehre **hiç değmeyen** bir eğride $f(3)$ en küçük tam sayı olsun.', done: (s) => s.v === 4 && wades(s).length === 0 }],
        hints: ['$x = 3$’te nehrin yüksekliği 3. $B$ bunun altına insin.', '$f(3)$, 3’ten büyük kalmalı; dalgayı da sıfıra yakın tut.'],
        sample: { v: 4, w: 0 },
      },
      story: [
        { say: '$A(-1, 0)$: $0 > -1$. Eğri, $y = x$ nehrinin **üst** kıyısında başlıyor.', set: { v: 5, w: 0 } },
        { say: '$B(3, 1)$: $1 < 3$, alt kıyı. Kopmadan giden eğri nehri geçti; o noktada $f(x) = x$.', set: { v: 1 } },
        { say: 'Dalgalandır: geçtiği yer ve geçiş sayısı değişir. 0 geçiş olamaz.', set: { w: 2 } },
        { say: 'Tersinden: eğri nehre **hiç** değmiyorsa hep aynı kıyıdadır. $A$ üstteyse $B$ de üstte: $f(3) > 3$.', set: { v: 5, w: 0 } },
        { say: 'Nehir $x$ ekseni olunca: $f$ sürekli, $f(a)$ ile $f(b)$ zıt işaretliyse $a$ ile $b$ arasında $f(x) = 0$ olan **en az bir** $x$ vardır.', set: {} },
      ],
      rule: '$f$, $[a, b]$ aralığında sürekliyse $f(a)$ ile $f(b)$ arasındaki **her** değeri alır.\n\n- $f(a) \\cdot f(b) < 0$ ise $(a, b)$ aralığında en az bir kök vardır.\n- Sürekli bir ifade hiç 0 olmuyorsa işareti hiç değişmez.',
      hook: { icon: '🌊', cue: '$f$ sürekli, $f(1) < 0$ ve $f(4) > 0$. Ne kesin?', line: 'Nehri geçmeden karşı kıyıya varılmaz.', means: 'Eksi kıyıdan artı kıyıya kopmadan geçen eğri, arada en az bir kez 0 olur. Hiç 0 olmuyorsa hep aynı kıyıda kalmıştır.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const [c, k] = [pick(rng, [0, 0, 1, 2, -1, 3]), int(rng, 4, 6)]; const V = until(rng, () => range(1, k).map(() => int(rng, -6, 9)), (l) => l.every((v) => v !== c) && l.slice(1).every((v, i) => v !== l[i]) && l.some((v) => v > c) && l.some((v) => v < c)); const from = int(rng, -2, 1); const flips = V.slice(1).filter((v, i) => (v - c) * (V[i] - c) < 0).length; const pos = V.filter((v) => v < c).length;
          return quiz(rng, { stem: `Gerçel sayılarda sürekli bir $f$ fonksiyonu için ${V.map((v, i) => `$f(${from + i}) = ${v}$`).join(', ')}. Buna göre $f(x) = ${c}$ denkleminin $[${from}, ${from + k - 1}]$ aralığında **en az** kaç kökü vardır?`, right: flips, valid: (x) => x >= 0, wrong: [[k - 1, 'Her aralıkta geçiş yok; iki ucu aynı yanda olan aralık kök vermek zorunda değil.'], [pos, `${say(c)} değerinden küçük olanlar sayılmış; yan **değişimi** sayılacak.`], [flips + 1, null], [flips - 1, null], [flips + 2, null], [flips + 3, null]], first: `Her değerin yanına yaz: ${ek(c, 'den')} büyük mü, küçük mü?`, solution: [`Sırayla: ${V.map((v) => (v > c ? 'üst' : 'alt')).join(', ')}.`, `${flips} yerde yan değişiyor; her değişimde en az bir kök.`], data: { kind: 'kok', c, V } });
        }
        const [k, a, w, d, up] = until(rng, () => [pick(rng, [1, -1, 2]), int(rng, -3, 1), int(rng, 2, 4), int(rng, 1, 4), rng() < 0.5], () => true); const b = a + w; const line = coef(k, 'x'); const s = up ? 1 : -1; const fa = k * a + s * d; const at = k * b; const right = at + s * int(rng, 1, 4); const bad = [at, at - s, at - s * 2, at - s * 4].map((v, i) => [v, i ? `$x = ${b}$ için $${line}$ değeri ${say(at)}; ${say(v)} öteki yanda kalır, arada bir yerde eşitlik olurdu.` : `$f(${b}) = ${at}$ olsa $f(x) = ${line}$ olurdu.`]);
        return quiz(rng, { stem: `Gerçel sayılarda sürekli bir $f$ fonksiyonu **her** $x$ için $f(x) \\neq ${line}$ koşulunu sağlıyor. $f(${a}) = ${fa}$ olduğuna göre, $f(${b})$ aşağıdakilerden hangisi olabilir?`, right, wrong: bad, count: 5, first: `$x = ${a}$ için $f(x)$ ile $${line}$ değerini karşılaştır.`, solution: [`$x = ${a}$: $${line}$ değeri ${say(k * a)}; $f(${a}) = ${fa}$ ${up ? 'daha büyük' : 'daha küçük'}.`, `$f(x) - ${k < 0 ? `(${line})` : line}$ hiç 0 olmuyor; işareti hep aynı: her $x$ için $f(x) ${up ? '>' : '<'} ${line}$.`, `$f(${b}) ${up ? '>' : '<'} ${at}$: ${say(right)}.`], data: { kind: 'yan', k, a, b, fa } });
      },
    },
  ],
  patterns: [
    {
      id: 'grafik-sureklilik', title: 'Grafikte kopuk yerler', exam: 'AYT',
      see: 'Boş ve dolu noktalı bir grafik; “$f$’nin sürekli olmadığı noktaların apsisleri toplamı kaçtır?”',
      move: 'Her şüpheli $x$ için kalemi gezdir: iki yan buluşuyor mu, dolu nokta orada mı?',
      trap: 'Kırık köşeyi süreksiz saymak. Köşede kalem kalkmaz.',
      make: (rng) => {
        const X = until(rng, () => shuffle(rng, range(-4, 6)).slice(0, 3).sort((p, q) => p - q), (l) => l[1] - l[0] > 1 && l[2] - l[1] > 1 && sum(l)); const ask = pick(rng, ['surekli', 'surekli', 'limitli']);
        const types = until(rng, () => X.map(() => pick(rng, ['sicrama', 'kayik', 'kirik'])), (l) => new Set(l).size > 1 && l.some((t) => t !== 'kirik') && (ask !== 'limitli' || l.filter((t) => t === 'kayik').length)); const h = () => int(rng, -2, 5);
        const E = types.map((t) => { const l = until(rng, h, (v) => v !== 0); const r = t === 'sicrama' ? until(rng, h, (v) => Math.abs(v - l) > 1) : l; const at = t === 'kirik' ? l : t === 'kayik' ? until(rng, h, (v) => Math.abs(v - l) > 1) : pick(rng, [l, r]); return { t, l, r, at }; });
        const seg = [[[X[0] - 1.8, until(rng, h, (v) => v !== E[0].l)], [X[0], E[0].l]], [[X[0], E[0].r], [X[1], E[1].l]], [[X[1], E[1].r], [X[2], E[2].l]], [[X[2], E[2].r], [X[2] + 1.8, until(rng, h, (v) => v !== E[2].r)]]];
        const dots = X.flatMap((x, i) => { const e = E[i]; return e.t === 'kirik' ? [] : [...new Set([e.l, e.r])].filter((y) => y !== e.at).map((y) => ({ type: 'point', x, y, color: 'blue', r: 6, hollow: true })).concat({ type: 'point', x, y: e.at, color: 'blue', r: 6 }); });
        const of = (ok) => sum(X.filter((_, i) => ok(E[i].t))); const right = of((t) => (ask === 'surekli' ? t !== 'kirik' : t === 'kayik')); const word = { sicrama: 'sıçrama var, limit yok', kayik: 'limit var, nokta başka yerde', kirik: 'kırık ama kalem kalkmıyor' };
        return quiz(rng, {
          stem: `Şekilde $f$ fonksiyonunun grafiği verilmiştir. $f$ fonksiyonunun ${ask === 'surekli' ? '**sürekli olmadığı**' : '**limiti olduğu hâlde sürekli olmadığı**'} noktaların apsisleri toplamı kaçtır?`, right,
          wrong: [[sum(X), 'Kırık köşeler de sayılmış; orada kalem kalkmaz.'], [ask === 'surekli' ? of((t) => t === 'sicrama') : of((t) => t !== 'kirik'), ask === 'surekli' ? 'Limit var ama nokta başka yerde olan yerler atlanmış.' : 'Sıçrama olan yerde limit yok.'], [ask === 'surekli' ? of((t) => t === 'kayik') : of((t) => t === 'sicrama'), ask === 'surekli' ? 'Sıçrama olan yerler atlanmış.' : 'Sıçrama olan yerde limit yok.'], [right + 1, null], [right - 1, null], [right + 2, null]],
          figure: { x: [X[0] - 2.2, X[2] + 2.2], y: [-3, 6], xTickStep: 1, yTickStep: 2, xLabel: 'x', yLabel: 'y', height: 290, items: [...seg.map((points) => ({ type: 'poly', points, color: 'blue', width: 3 })), ...dots], ariaLabel: `f grafiği. ${X.map((x, i) => `x = ${say(x)}: soldan ${say(E[i].l)}, sağdan ${say(E[i].r)}, değer ${say(E[i].at)}`).join('; ')}` },
          first: 'Soldan sağa kalemi gezdir; nerede kalkıyor?', solution: X.map((x, i) => `$x = ${x}$: ${word[E[i].t]}.`).concat(`Toplam ${say(right)}.`), data: { X, ask },
        });
      },
    },
    {
      id: 'yalniz-bir', title: 'Yalnız bir noktada süreksiz', exam: 'AYT',
      see: '“İki ek yeri olan $f$ fonksiyonunun sürekli olmadığı **yalnızca bir** nokta vardır. $a$ kaçtır?”',
      move: 'Her ek için $a$’yı ayrı bul. İkisini birden kapatan değeri at.',
      trap: 'Bulduğun ilk $a$’yı yazmak; o değer iki eki birden kapatıyorsa süreksiz nokta kalmaz.',
      make: (rng) => {
        const [p, w, m, r, side] = until(rng, () => [int(rng, -2, 2), int(rng, 2, 4), pick(rng, [2, 3, 4, 5, -2]), int(rng, 1, 5), pick(rng, [1, -1])], ([x, y]) => x + y !== 0); const q = p + w; const both = q - side * r; const only = q + side * r; const left = pick(rng, [1, -1]);
        // Sol satır a − x ya da x + a; x = p’de orta satıra eşitlenince a = both çıkar.
        const Mp = both + left * p; const n = Mp - m * p; const Mq = m * q + n; const c = Mq - r * r; const [A, B, C] = [left > 0 ? 'x + a' : 'a - x', lin(m, n), `(x - a)^2${c ? ` ${signed(c)}` : ''}`];
        return quiz(rng, {
          stem: `$a$ bir gerçel sayı olmak üzere $f(x) = ${cases([[A, `x < ${p}`], [B, `${p} \\le x \\le ${q}`], [C, `x > ${q}`]])}$ fonksiyonunun sürekli olmadığı **yalnızca bir** nokta olduğuna göre, $a$ kaçtır?`, right: only,
          wrong: [[both, `$a = ${both}$ iki eki birden kapatır; süreksiz nokta kalmaz.`], [both + only, 'İki kök toplanmış.'], [q, null], [only + 1, null], [only - 1, null], [only + 2, null]],
          first: `$x = ${p}$ ve $x = ${q}$ eklerini ayrı ayrı eşitle: hangi $a$ hangisini kapatır?`, solution: [`$x = ${p}$: $${left > 0 ? `${p ? `${p} + ` : ''}a` : `a${p ? ` ${signed(-p)}` : ''}`} = ${Mp}$, $a = ${both}$.`, `$x = ${q}$: $(${q} - a)^2${c ? ` ${signed(c)}` : ''} = ${Mq}$, $a = ${Math.min(both, only)}$ ya da $a = ${Math.max(both, only)}$.`, `$a = ${both}$ iki eki birden kapatır; yalnız biri açık kalacaksa $a = ${only}$.`], data: { p, q, A, B, C },
        });
      },
    },
    {
      id: 'carpim', title: 'Kopuk fonksiyonun çarpımı sürekli', exam: 'AYT',
      see: '“$f$ grafikte $x = 3$’te kopuk; $\\lim\\limits_{x \\to 3} g(x) = 14$ ve $f \\cdot g$ sürekli. $g(3)$ kaçtır?”',
      move: 'Limitlerin çarpımı = değerlerin çarpımı. İki tarafı ayrı ayrı yaz.',
      trap: 'Limit için dolu noktayı kullanmak.',
      make: (rng) => {
        const plus = rng() < 0.35; const [a, v, u, w] = until(rng, () => [int(rng, -3, 5), int(rng, -6, 9), int(rng, -6, 9), int(rng, -9, 15)], ([, x, y, z]) => x && y && z && x !== y && (plus || ((x * z) % y === 0 && Math.abs((x * z) / y) < 40)) && (!plus || x + z - y !== 0)); const right = plus ? v + w - u : (v * w) / u; const op = plus ? '+' : '\\cdot';
        return quiz(rng, {
          stem: `$${LIM(a)} f(x) = ${v}$, $f(${a}) = ${u}$ ve $${LIM(a)} g(x) = ${w}$ veriliyor. $f ${op} g$ fonksiyonu $x = ${a}$ noktasında sürekli olduğuna göre, $g(${a})$ kaçtır?`, right,
          wrong: [[w, `$g$’nin de sürekli olduğu sanılmış; sürekli olan $f ${op} g$.`], [plus ? u + w - v : (u * w) % v === 0 ? (u * w) / v : null, 'Limit ile değer yer değiştirmiş.'], [plus ? v + w : v * w, `$f(${a})$ hesaba katılmamış.`], [right + 1, null], [right - 1, null], [right + 2, null]],
          first: `Limiti ayrı, $x = ${a}$ noktasındaki değeri ayrı yaz.`, solution: [`Limit: $${v} ${op} ${par(w)} = ${plus ? v + w : v * w}$.`, `Değer: $${u} ${op} g(${a})$.`, `Eşit: $g(${a}) = ${right}$.`], data: { a, v, u, w, plus },
        });
      },
    },
    {
      id: 'koksuz-payda', title: 'Bütün gerçel sayılarda sürekli kesir', exam: 'AYT',
      see: '“$f(x) = \\dfrac{x + 1}{x^2 + mx + 9}$ bütün gerçel sayılarda sürekli; $m$ kaç tam sayı olabilir?”',
      move: 'Payda hiç 0 olmamalı: ikinci derece paydada $\\Delta < 0$.',
      trap: '$\\Delta = 0$ değerini de almak; o zaman payda bir yerde 0 olur.',
      make: (rng) => {
        const t = until(rng, () => int(rng, -7, 8), (x) => x);
        if (rng() < 0.55) { const c = pick(rng, [2, 3, 4, 5, 6, 7, 9, 10, 12, 16]); const M = Math.ceil(2 * Math.sqrt(c)) - 1; const square = Number.isInteger(Math.sqrt(c)); const right = 2 * M + 1; return quiz(rng, { stem: `$f(x) = \\dfrac{${lin(1, t)}}{x^2 + mx + ${c}}$ fonksiyonu bütün gerçel sayılarda sürekli olduğuna göre, $m$ kaç farklı **tam sayı** değeri alabilir?`, right, valid: (x) => x > 0, wrong: [[square ? right + 2 : 2 * M, square ? `$m = \\pm ${M + 1}$ için $\\Delta = 0$; payda bir yerde 0 olur.` : '$m = 0$ sayılmamış.'], [M, 'Negatif değerler ve 0 sayılmamış.'], [M + 1, 'Negatif değerler sayılmamış.'], [right - 2, null], [right + 4, null], [right + 1, null]], first: 'Paydanın kökü olmamalı: $\\Delta < 0$.', solution: [`$m^2 - 4 \\cdot ${c} < 0$, $m^2 < ${4 * c}$.`, `$m$: ${say(-M)}, …, ${M}; ${right} tam sayı.`], data: { kind: 'say', b: null, c } }); }
        const b = pick(rng, [-10, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7, 8, 10]); const edge = (b * b) / 4; const right = Math.floor(edge) + 1;
        return quiz(rng, { stem: `$f(x) = \\dfrac{${lin(1, t)}}{x^2 ${signed(b)}x + m}$ fonksiyonu bütün gerçel sayılarda sürekli olduğuna göre, $m$ **tam sayısı** en az kaçtır?`, right, valid: (x) => x > 0, wrong: [[Number.isInteger(edge) ? edge : right - 1, Number.isInteger(edge) ? `$m = ${edge}$ için $\\Delta = 0$; payda bir yerde 0 olur.` : `$4 \\cdot ${right - 1} = ${4 * (right - 1)}$; ${ek(b * b, 'den')} büyük değil.`], [right + 1, null], [b * b, '4 ile bölünmemiş.'], [right + 2, null], [right - 2, null], [right + 3, null]], first: 'Paydanın kökü olmamalı: $\\Delta < 0$.', solution: [`$${b * b} - 4m < 0$, $m > ${tex(rat(b * b, 4))}$.`, `En küçük tam sayı ${right}.`], data: { kind: 'en-az', b, c: null } });
      },
    },
    {
      id: 'koklu-delik', title: 'Kök içeren deliği kapat', exam: 'AYT',
      see: '“$x \\neq 5$ iken $\\dfrac{\\sqrt{x + 4} - 3}{x - 5}$, $x = 5$ iken $k$; $f$ sürekli.”',
      move: '$k$ limittir. Kök varsa eşleniğiyle genişlet, sadeleştir, yerine yaz.',
      trap: 'Eşlenik çarpanını sonda unutmak.',
      make: (rng) => {
        const [a, m, c] = until(rng, () => [int(rng, -5, 10), pick(rng, [1, 1, 2, 3, 4]), int(rng, 1, 6)], ([x, y, z]) => x && Math.abs(z * z - x * y) < 30); const b = c * c - m * a; const u = `\\sqrt{${b ? lin(m, b) : `${m === 1 ? '' : m}x`}}`; const flip = rng() < 0.35; const src = flip ? `\\dfrac{${lin(1, -a)}}{${u} - ${c}}` : `\\dfrac{${u} - ${c}}{${lin(1, -a)}}`; const R = flip ? rat(2 * c, m) : rat(m, 2 * c);
        return quiz(rng, {
          stem: `$f(x) = ${cases([[src, `x \\neq ${a}`], ['k', `x = ${a}`]])}$ fonksiyonu $x = ${a}$ noktasında sürekli olduğuna göre, $k$ kaçtır?`, right: val(R),
          wrong: [[0, '$\\dfrac{0}{0}$, 0 demek değil.'], [val(flip ? rat(c, m) : rat(m, c)), `Eşlenik $x = ${a}$ için $${c} + ${c} = ${2 * c}$ olur; ${c} alınmış.`], [val(rat(R.d, R.n)), 'Kesir ters çevrilmiş.'], [m > 1 ? val(flip ? rat(2 * c) : rat(1, 2 * c)) : val(rat(R.n, 2 * R.d)), m > 1 ? `$${m}x$ teriminin katsayısı unutulmuş.` : null], [val(rat(-R.n, R.d)), 'İşaret hatası.'], [val(rat(R.n + R.d, R.d)), null]],
          first: `Eşleniği $${u} + ${c}$ ile genişlet.`, solution: [`$(${u} - ${c})(${u} + ${c}) = ${m > 1 ? m : ''}${m > 1 ? root(a) : lin(1, -a)}$.`, `Sadeleşince $${flip ? (m > 1 ? `\\dfrac{${u} + ${c}}{${m}}` : `${u} + ${c}`) : `\\dfrac{${m}}{${u} + ${c}}`}$; $x = ${a}$ için $k = ${tex(R)}$.`], data: { src, a },
        });
      },
    },
    {
      id: 'en-genis', title: 'Nerede sürekli, nerede değil?', exam: 'AYT',
      see: '“$f(x) = \\dfrac{x + 1}{x^2 + ax + b}$ fonksiyonunun sürekli olduğu en geniş küme $\\mathbb{R} - \\{-1, 4\\}$. $a + b$ kaçtır?”',
      move: 'Tek satırlık bir kural, **tanımlı olduğu her yerde** süreklidir. Yasak yerleri bul: payda 0, kökün içi eksi.',
      trap: 'Pay ile paydada ortak çarpan var diye o sayıyı serbest bırakmak. Sadeleşse de ilk kesirde payda 0’dır.',
      make: (rng) => {
        const way = pick(rng, ['payda', 'toplam', 'kok']);
        if (way === 'payda') {
          const [r, z, t] = until(rng, () => [int(rng, -6, 6), int(rng, -5, 8), int(rng, -7, 9)], ([x, y, w]) => x < y && x && y && x + y && w && w !== -x && w !== -y); const [a, b] = [-(r + z), r * z]; const [ask, f] = pick(rng, [['a + b', (x, y) => x + y], ['a - b', (x, y) => x - y], ['b - a', (x, y) => y - x]]); const right = f(a, b);
          return quiz(rng, { stem: `$f(x) = \\dfrac{${lin(1, t)}}{x^2 + ax + b}$ fonksiyonunun sürekli olduğu en geniş küme $\\mathbb{R} - \\{${r}, ${z}\\}$ olduğuna göre, $${ask}$ kaçtır?`, right, wrong: [[f(-a, b), '$a$’nın işareti ters: köklerin toplamı $-a$.'], [f(a, -b), '$b$’nin işareti ters: köklerin çarpımı $b$.'], [a, 'Bu, yalnız $a$.'], [b, 'Bu, yalnız $b$.'], [right + 1, null], [right - 1, null], [right + 2, null]], first: 'Çıkarılan sayılar, paydanın hangi sayıları?', solution: [`Paydanın kökleri ${say(r)} ve ${say(z)}.`, `Toplam $${r + z} = -a$, çarpım $${b} = b$: $a = ${a}$, $b = ${b}$.`, `$${ask} = ${right}$.`], data: { way, r, z, ask } });
        }
        if (way === 'toplam') {
          const [r, z, k] = until(rng, () => [int(rng, -6, 7), int(rng, -6, 7), int(rng, 2, 3)], ([x, y]) => x !== y && x + y && x && y); const src = `\\dfrac{${lin(k, -k * r)}}{${poly(polyMul([-r, 1], [-z, 1]))}}`; const right = r + z;
          return quiz(rng, { stem: `$f(x) = ${src}$ fonksiyonunun sürekli **olmadığı** noktaların apsisleri toplamı kaçtır?`, right, wrong: [[z, `$${lin(1, -r)}$ sadeleşir ama $f(${r})$ yine tanımsızdır; orada delik var.`], [-right, 'İşaret hatası.'], [r * z, 'Kökler çarpılmış.'], [r, 'Yalnız delik sayılmış; öteki kök unutulmuş.'], [right + 1, null], [right - 1, null], [right + 2, null]], first: 'Paydayı 0 yapan sayılar hangileri? Sadeleştirmeden bak.', solution: [`Payda $${root(r)}${root(z)}$: kökler ${say(r)} ve ${say(z)}.`, `$x = ${r}$ için kesir sadeleşir, delik kalır; $x = ${z}$ için eğri sınırsız uzaklaşır. İkisinde de $f$ tanımsız.`, `$${r} ${signed(z)} = ${right}$.`], data: { way, src } });
        }
        const [a, w, b, k] = until(rng, () => [int(rng, -6, 3), int(rng, 5, 9), int(rng, -8, 11), int(rng, 0, 1)], ([x, y, z]) => x && z > x && z < x + y && z); const end = a + w; const src = k ? `\\dfrac{\\sqrt{${lin(1, -a)}}}{${lin(1, -b)}}` : `\\sqrt{${lin(1, -a)}} + \\dfrac{1}{${lin(1, -b)}}`; const right = w;
        return quiz(rng, { stem: `$f(x) = ${src}$ fonksiyonu, $x \\le ${end}$ koşulunu sağlayan kaç farklı **tam sayı** değeri için tanımlıdır?`, right, valid: (x) => x > 0, wrong: [[w + 1, `$x = ${b}$ için payda 0; o değer çıkarılmamış.`], [w - 1, `$x = ${a}$ elenmiş; $\\sqrt{0} = 0$ tanımlıdır.`], [w + 2, null], [w - 2, null], [w + 3, null]], first: 'Kökün içi eksi olamaz, payda 0 olamaz: hangi tam sayılar kalıyor?', solution: [`Kök: $x \\ge ${a}$. Kalan tam sayılar ${say(a)}, …, ${say(end)}: ${w + 1} tane.`, `Payda: $x \\neq ${b}$; biri eksilir.`, `$${w + 1} - 1 = ${w}$.`], data: { way, src, end } });
      },
    },
    {
      id: 'payda-grafik', title: 'Grafikten paydanın sıfırları', exam: 'AYT',
      see: '$f$’nin grafiği; “$g(x) = \\dfrac{1}{|f(x)| - 2}$ kaç noktada süreksizdir?”',
      move: '$|f(x)| = 2$ demek $f(x) = 2$ ya da $f(x) = -2$. Grafiği bu iki yatay çizgiyle kes, kesişimleri say.',
      trap: 'Yalnız $y = 2$ çizgisini saymak; mutlak değer varken $y = -2$ de paydayı 0 yapar.',
      make: (rng) => {
        const abs = rng() < 0.65; const c = int(rng, 1, 3); const from = int(rng, -5, -2);
        const V = until(rng, () => range(0, 5).map(() => int(rng, -5, 5)), (L) => L.every((v, i) => ![c, -c].includes(v) && (!i || Math.abs(v - L[i - 1]) > 2)) && cuts(L, c) && (!abs || cuts(L, -c)) && cuts(L, c) + (abs ? cuts(L, -c) : 0) <= 7); const hits = (y) => cuts(V, y); const [up, down] = [hits(c), hits(-c)]; const right = abs ? up + down : up; const pts = V.map((y, i) => [from + 2 * i, y]);
        return quiz(rng, {
          stem: `Şekilde $[${from}, ${from + 10}]$ aralığında sürekli $f$ fonksiyonunun grafiği verilmiştir. $g(x) = \\dfrac{${pick(rng, ['x + 1', '1', 'x^2 + 3', '5'])}}{${abs ? '|f(x)|' : 'f(x)'} - ${c}}$ fonksiyonu bu aralıkta kaç noktada tanımsızdır?`, right, valid: (x) => x >= 0,
          wrong: [[abs ? up : up + down, abs ? `Yalnız $f(x) = ${c}$ sayılmış; $f(x) = ${-c}$ de paydayı 0 yapar.` : `$f(x) = ${-c}$ de sayılmış; burada mutlak değer yok.`], [hits(0), '$f(x) = 0$ olan yerler sayılmış; paydayı 0 yapan o değil.'], [down, null], [right + 1, null], [right - 1, null], [right + 2, null]],
          first: 'Payda hangi yüksekliklerde 0 olur? Oraya yatay çizgi çek.', figure: { ...frame([from - 0.8, from + 10.8], [{ type: 'poly', points: pts, color: 'blue', width: 3 }, ...pts.filter((_, i) => i === 0 || i === 5).map(([x, y]) => ({ type: 'point', x, y, color: 'blue', r: 5 }))], `Kırık çizgi. Köşeler: ${pts.map(([x, y]) => `(${say(x)}; ${say(y)})`).join(', ')}`), y: [-6, 6] },
          solution: [abs ? `Payda 0: $f(x) = ${c}$ ya da $f(x) = ${-c}$.` : `Payda 0: $f(x) = ${c}$.`, abs ? `$y = ${c}$ grafiği ${up} kez, $y = ${-c}$ grafiği ${down} kez keser.` : `$y = ${c}$ doğrusu grafiği ${up} kez keser.`, `${say(right)} noktada tanımsız.`], data: { c, abs },
        });
      },
    },
    {
      id: 'parcali-kopuk', title: 'Parçalı fonksiyonda bütün kopuk yerler', exam: 'AYT',
      see: 'Üç satır, satırlarda kesir var; “$f$’nin süreksiz olduğu noktaların apsisleri toplamı kaçtır?”',
      move: 'İki liste yap. Bir: ek yerlerinde iki satır eşit mi? İki: paydanın kökü, **o satırın kendi bölgesinde** mi?',
      trap: 'Paydanın her kökünü saymak. Kök başka bölgedeyse o satır oraya hiç uğramaz.',
      make: (rng) => {
        const [p, w, inn, out, join1, join2] = until(rng, () => [int(rng, -3, 1), int(rng, 3, 5), rng() < 0.6, rng() < 0.6, rng() < 0.5, rng() < 0.5], ([, , i, o, x, y]) => [i, o, !x, !y].filter(Boolean).length >= 2); const q = p + w;
        // Orta satır k/(x − r): kök içerideyse kopuk. Son satır doğrusal, ilk satır k/(x − z): kök dışarıdaysa zararsız.
        const r = inn ? int(rng, p + 1, q - 1) : pick(rng, [p - 2, q + 2]); const z = out ? int(rng, p - 4, p - 1) : int(rng, p + 1, p + 3); const K = until(rng, () => int(rng, 1, 14), (k) => k % (p - r) === 0 && k % (q - r) === 0); const M = [K / (p - r), K / (q - r)]; const J = join1 ? M[0] * (p - z) : until(rng, () => pick(rng, [1, 2, -1, 3, -2]) * (p - z), (j) => j / (p - z) !== M[0]); const [u, v] = until(rng, () => { const x = pick(rng, [1, 2, -1, -2, 3]); return [x, join2 ? M[1] - x * q : int(rng, -9, 9)]; }, ([x, y]) => y && join2 === (x * q + y === M[1]));
        const rows = [`${J < 0 ? '-' : ''}\\dfrac{${Math.abs(J)}}{${lin(1, -z)}}`, `\\dfrac{${K}}{${lin(1, -r)}}`, lin(u, v)]; const bad = [...(out ? [z] : []), ...(join1 ? [] : [p]), ...(inn ? [r] : []), ...(join2 ? [] : [q])]; const right = sum(bad); const roots = [z, r]; const every = sum([...new Set([...bad, ...roots])]);
        return quiz(rng, {
          stem: `$f(x) = ${cases([[rows[0], `x < ${p}`], [rows[1], `${p} \\le x < ${q}`], [rows[2], `x \\ge ${q}`]])}$ fonksiyonunun sürekli **olmadığı** noktaların apsisleri toplamı kaçtır?`, right,
          wrong: [[every, 'Bölgesi dışında kalan payda kökü de sayılmış; o satır oraya uğramaz.'], [sum([...(out ? [z] : []), ...(inn ? [r] : [])]), 'Ek yerleri hiç denetlenmemiş.'], [sum(join1 && join2 ? [p, q] : [p, q].filter((_, i) => ![join1, join2][i])), 'Yalnız ek yerlerine bakılmış; satırların içindeki payda kökleri atlanmış.'], [sum([...new Set([...bad, p, q])]), 'Kapalı ek yeri de sayılmış; iki satır orada aynı değeri veriyor.'], [right + 1, null], [right - 1, null], [right + 2, null]],
          first: 'Dört şüpheli var: iki ek yeri, iki payda kökü. Tek tek dene.',
          solution: [`Paydalar: $x = ${z}$, ilk satırın bölgesi $x < ${p}$ ${out ? 'içinde: **kopuk**' : 'dışında: zararsız'}. $x = ${r}$, orta satırın bölgesi ${inn ? 'içinde: **kopuk**' : 'dışında: zararsız'}.`, `$x = ${p}$: soldan $${tex(rat(J, p - z))}$, sağdan ${say(M[0])}; ${join1 ? 'eşit' : '**kopuk**'}. $x = ${q}$: soldan ${say(M[1])}, sağdan ${say(u * q + v)}; ${join2 ? 'eşit' : '**kopuk**'}.`, `Toplam ${say(right)}.`], data: { P: [[rows[0], -1e9, p], [rows[1], p, q], [rows[2], q, 1e9]], roots, joints: [p, q] },
        });
      },
    },
    {
      id: 'uc-satir', title: 'Tek noktada üç satır', exam: 'AYT',
      see: '“$x < 1$, $x = 1$, $x > 1$” diye üç satır; fonksiyon $x = 1$’de sürekli, $a - b$ soruluyor.',
      move: 'Üç satıra da $x = 1$ yaz. Üç sonuç aynı sayı olmalı: iki eşitlik, iki bilinmeyen.',
      trap: 'Yalnız alt ile üst satırı eşitlemek. Ortadaki satır $f(1)$’in kendisi; o da aynı olmalı.',
      make: (rng) => {
        // Sağ satır vx + b, orta satır ua + w, sol satır mx² + ax + p; üçü de x = c için V verir.
        const [c, a, b, u, v, m, V, wmid, p] = until(rng, () => { const [x, y, z, k, l, n] = [pick(rng, [-2, -1, 1, 2, 3]), int(rng, -6, 7), int(rng, -6, 7), pick(rng, [1, -1, 2]), pick(rng, [-3, -2, 2, 3, 4]), pick(rng, [1, 2, 3])]; const T = l * x + z; return [x, y, z, k, l, n, T, T - k * y, T - n * x * x - y * x]; }, ([x, y, z, k, , , , s, t]) => x !== k && y && z && Math.abs(y) !== Math.abs(z) && s && t && Math.abs(s) < 20 && Math.abs(t) < 25);
        const rows = [`${m === 1 ? '' : m}x^2 + ax ${signed(p)}`, `${coef(u, 'a')} ${signed(wmid)}`, `${coef(v, 'x')} + b`]; const [ask, f] = pick(rng, [['a + b', (x, y) => x + y], ['a - b', (x, y) => x - y], ['a \\cdot b', (x, y) => x * y]]); const right = f(a, b);
        return quiz(rng, {
          stem: `$f(x) = ${cases([[rows[0], `x < ${c}`], [rows[1], `x = ${c}`], [rows[2], `x > ${c}`]])}$ fonksiyonu $x = ${c}$ noktasında sürekli olduğuna göre, $${ask}$ kaçtır?`, right,
          wrong: [[f(a, -b), '$b$’nin işareti ters.'], [f(-a, b), '$a$’nın işareti ters.'], [a, 'Bu, yalnız $a$.'], [b, 'Bu, yalnız $b$.'], [f(a, V), 'Ortak değer $b$ sanılmış.'], [right + 1, null], [right - 1, null], [right + 2, null]],
          first: `Üç satıra da $x = ${c}$ yaz. Hangi ikisinde tek harf var?`, solution: [`Üst satır $${m * c * c} ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}a ${signed(p)}$, orta satır $${rows[1]}$.`, `Eşitle: $a = ${a}$, ortak değer ${say(V)}.`, `Alt satır $${v * c} + b = ${V}$: $b = ${b}$. $${ask} = ${right}$.`], data: { c, rows, ask },
        });
      },
    },
    {
      id: 'trigli-ek', title: 'Ek yerinde sinüs ile kosinüs', exam: 'AYT',
      see: 'Satırlardan biri $\\sin x$, öteki $\\cos x$; ek yeri $k$ ya da bir katsayı soruluyor.',
      move: 'Yine ek yerini iki satıra yaz. Ek yeri bilinmiyorsa $\\tan k$ çıkar; biliniyorsa $\\sin$ ile $\\cos$’un oradaki değerini koy.',
      trap: '$\\sin \\dfrac{\\pi}{2}$ ile $\\cos \\dfrac{\\pi}{2}$’yi karıştırmak: biri 1, öteki 0.',
      make: (rng) => {
        if (rng() < 0.5) {
          const PI = [[6, '\\sqrt{3}\\sin x', '\\cos x', '\\dfrac{1}{\\sqrt{3}}'], [4, '\\sin x', '\\cos x', '1'], [3, '\\sin x', '\\sqrt{3}\\cos x', '\\sqrt{3}'], [6, '3\\sin x', '\\sqrt{3}\\cos x', '\\dfrac{1}{\\sqrt{3}}'], [3, '\\sqrt{3}\\sin x', '3\\cos x', '\\sqrt{3}'], [4, '2\\sin x', '2\\cos x', '1']]; const [d, A, B, t] = pick(rng, PI); const [L, R] = rng() < 0.5 ? [A, B] : [B, A]; const name = (n) => `$\\dfrac{\\pi}{${n}}$`;
          return quiz(rng, { stem: `$0 < k < \\dfrac{\\pi}{2}$ olmak üzere, $f(x) = ${cases([[L, '0 < x < k'], [R, 'k \\le x < \\dfrac{\\pi}{2}']])}$ fonksiyonu tanımlı olduğu aralıkta sürekli olduğuna göre, $k$ kaçtır?`, right: name(d), keep: false, wrong: [12, 8, 6, 4, 3, 5].filter((n) => n !== d).map((n) => [name(n), n === 6 && d === 3 ? '$\\tan \\dfrac{\\pi}{6} = \\dfrac{1}{\\sqrt{3}}$; ters alınmış.' : n === 3 && d === 6 ? '$\\tan \\dfrac{\\pi}{3} = \\sqrt{3}$; ters alınmış.' : null]).sort((x, y) => (y[1] ? 1 : 0) - (x[1] ? 1 : 0)), first: '$x = k$ yaz, iki satırı eşitle; $\\cos k$’ya böl.', solution: [`$${A.replace('x', 'k')} = ${B.replace('x', 'k')}$.`, `$\\cos k$’ya böl: $\\tan k = ${t}$.`, `$k = \\dfrac{\\pi}{${d}}$.`], data: { kind: 'aci', L, R } });
        }
        const [half, a, m, n] = until(rng, () => [rng() < 0.5, int(rng, -6, 8), int(rng, 2, 5), int(rng, -7, 8)], ([h, x, , z]) => x && z && (h ? x + z : z - x)); const at = half ? '\\dfrac{\\pi}{2}' : '\\pi'; const [up, off] = half ? ['\\sin', '\\cos'] : ['\\cos', '\\sin']; // up: ek yerinde 1 ya da −1 olan, off: 0 olan
        const left = `a${up} x ${signed(n)}`; const q = half ? a + n : n - a; const right = `${m}${off} x ${signed(q)}`;
        return quiz(rng, { stem: `Gerçel sayılar kümesinde sürekli olan $f(x) = ${cases([[left, `x < ${at}`], [right, `x \\ge ${at}`]])}$ fonksiyonu için $a$ kaçtır?`, right: a, wrong: [[-a, half ? 'İşaret hatası.' : '$\\cos \\pi = -1$; eksi unutulmuş.'], [half ? q + m - n : n - q - m, `$${off} ${at} = 0$; o terim 1 alınmış.`], [q, null], [a + 1, null], [a - 1, null], [a + 2, null]], first: `$x = ${at}$ için $\\sin x$ ve $\\cos x$ kaç?`, solution: [`$\\sin ${at} = ${half ? 1 : 0}$, $\\cos ${at} = ${half ? 0 : -1}$.`, `Sol satır $${half ? 'a' : '-a'} ${signed(n)}$, sağ satır $${q}$.`, `Eşitle: $a = ${a}$.`], data: { kind: 'katsayi', left, right, at: half ? 0.5 : 1 } });
      },
    },
    {
      id: 'toplam-surekli', title: 'Bozuk iki parça, sağlam toplam', exam: 'AYT',
      see: '$f$, $x = 2$’de sıçrıyor; $g$’nin satırlarında $a$ var ve “$f + g$ sürekli” deniyor.',
      move: 'Ek yerinde iki **toplamı** yaz: soldaki $f$ + soldaki $g$, sağdaki $f$ + sağdaki $g$. Eşitle.',
      trap: '$g$’nin tek başına sürekli olmasını istemek. $g$ tam tersi yönde sıçramalı ki $f$’yi onarsın.',
      make: (rng) => {
        const times = rng() < 0.3; const [c, m, n, u, v, k, w] = until(rng, () => [int(rng, -2, 3), pick(rng, [-2, -1, 1, 2, 3]), int(rng, -6, 7), pick(rng, [-2, -1, 1, 2, 3]), int(rng, -6, 7), pick(rng, [1, 2, 3, -1]), int(rng, -6, 7)], ([x, p, q, r, s, t, z]) => { const [F, G] = [p * x + q, r * x + s]; const R = t * x + z; const L = times ? (G * R) / F : G + R - F; return q && s && z && F && G && F !== G && Number.isInteger(L) && R && L !== R && L !== x && Math.abs(L - x) < 16; });
        const [F, G, R] = [m * c + n, u * c + v, k * c + w]; const L = times ? (G * R) / F : G + R - F; const a = L - c; const T = times ? F * L : F + L; const op = times ? '\\cdot' : '+';
        return quiz(rng, {
          stem: `$f(x) = ${cases([[lin(m, n), `x < ${c}`], [lin(u, v), `x \\ge ${c}`]])}$ ve $g(x) = ${cases([['x + a', `x < ${c}`], [lin(k, w), `x \\ge ${c}`]])}$ olmak üzere, $f ${op} g$ fonksiyonu gerçel sayılar kümesinde sürekli olduğuna göre, $a$ kaçtır?`, right: a,
          wrong: [[R - c, `$g$ tek başına sürekli yapılmış; sürekli olması istenen $f ${op} g$.`], [L, `Bu, $g$’nin soldan limiti; $${c} + a$ ona eşit.`], [times ? null : F + R - G - c, 'Sıçramanın yönü ters alınmış.'], [-a, 'İşaret hatası.'], [a + 1, null], [a - 1, null], [a + 2, null]],
          first: `$x = ${c}$ için sol ${times ? 'çarpımı' : 'toplamı'} ve sağ ${times ? 'çarpımı' : 'toplamı'} ayrı yaz.`, solution: [`Sağ: $${G} ${op} ${par(R)} = ${T}$.`, `Sol: $${F} ${op} g$, soldan $g \\to ${L}$ olmalı.`, c ? `$${c} + a = ${L}$, $a = ${a}$.` : `$x = 0$ için $x + a = a$: $a = ${a}$.`], data: { c, F: [lin(m, n), lin(u, v)], G: ['x + a', lin(k, w)], times },
        });
      },
    },
    {
      id: 'surekli-oncul', title: 'Süreklilik üzerine yargılar', exam: 'AYT',
      see: '“$f$ sürekli, $g$ kopuk” gibi iki bilgi ve altında $f + g$, $f \\cdot g$, $|f|$ hakkında üç cümle.',
      move: 'Her cümle için onu **bozacak** en basit örneği ara: sıçrayan $-1$ ile $1$, ya da hep $0$ olan fonksiyon.',
      trap: '“Bozuk bir şey girdiyse sonuç da bozuktur” demek. $0$ ile çarpım ve mutlak değer kopukluğu gizleyebilir.',
      make: (rng) => {
        const a = int(rng, -3, 5); const given = pick(rng, ['biri', 'ikisi', 'fark']);
        const pool = given === 'biri' ? [
          ['toplamKopuk', '$f + g$ sürekli değildir.', true, 'Sürekli olsaydı $(f + g) - f = g$ de sürekli olurdu.'], ['carpimKopuk', '$f \\cdot g$ sürekli değildir.', false, '$f(x) = 0$ al: çarpım hep 0, sürekli.'], ['mutlakF', '$|f|$ süreklidir.', true, 'Değerler $f(a)$’ya yaklaşırken mutlak değerleri de $|f(a)|$’ya yaklaşır.'], ['kareG', '$g^2$ sürekli değildir.', false, '$g$ soldan $-1$, noktada ve sağdan $1$ ise $g^2$ hep 1.'], ['ucKat', '$5g$ sürekli değildir.', true, 'Farklı sayıları 5 ile çarpmak eşitlemez.'],
        ] : given === 'ikisi' ? [
          ['toplamKopuk', '$f + g$ sürekli değildir.', false, '$g = -f$ al: toplam hep 0, sürekli.'], ['ikisiSurekli', '$f + g$ ile $f - g$’nin ikisi birden sürekli olamaz.', true, 'Olsaydı toplamları $2f$, yani $f$ sürekli olurdu.'], ['carpimKopuk', '$f \\cdot g$ sürekli değildir.', false, '$f$ de $g$ de soldan $-1$, noktada ve sağdan $1$ ise çarpım hep 1.'], ['ucKat', '$5g$ sürekli değildir.', true, 'Farklı sayıları 5 ile çarpmak eşitlemez.'], ['mutlakSurekli', '$|f|$ sürekli değildir.', false, '$f$ soldan $-1$, noktada ve sağdan $1$ ise $|f|$ hep 1.'],
        ] : [
          ['esit', `$f(${a}) = g(${a})$`, false, 'Fark sürekli olabilir ve 0’dan farklı bir sayı olabilir: $f = g + 3$.'], ['farkLimit', `$f - g$ fonksiyonunun $x = ${a}$ noktasında limiti vardır.`, true, 'Süreklilik, limitin var olmasını da söyler.'], ['fSurekli', `$f$ fonksiyonu $x = ${a}$ noktasında süreklidir.`, false, 'İkisi de kopuk olup birbirini onarabilir.'], ['tersFark', `$g - f$ fonksiyonu $x = ${a}$ noktasında süreklidir.`, true, '$g - f = -(f - g)$; $-1$ ile çarpmak sürekliliği bozmaz.'], ['kareFark', `$(f - g)^2$ fonksiyonu $x = ${a}$ noktasında süreklidir.`, true, 'Sürekli bir fonksiyonun karesi de süreklidir.'],
        ];
        const three = until(rng, () => shuffle(rng, pool).slice(0, 3), (L) => L.some((c) => c[2]) && L.some((c) => !c[2])); const at = `$x = ${a}$ noktasında`;
        return statements(rng, { stem: given === 'biri' ? `Gerçel sayılarda tanımlı $f$ fonksiyonu ${at} sürekli, $g$ fonksiyonu ise aynı noktada sürekli **değildir**. Buna göre bu noktada` : given === 'ikisi' ? `Gerçel sayılarda tanımlı $f$ ve $g$ fonksiyonlarının ikisi de ${at} sürekli **değildir**. Buna göre bu noktada` : `Gerçel sayılarda tanımlı $f$ ve $g$ fonksiyonları için $f - g$ fonksiyonu ${at} süreklidir. Buna göre`, items: three.map(([, text, ok, why]) => [text, ok, why]), first: 'Her cümleyi bozacak basit bir örnek ara: $-1$ ile $1$ arasında sıçrayan, ya da hep $0$ olan.', data: { given, claims: three.map(([id]) => id) } });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0219', stop: 'uc-kosul', first: '$f \\cdot g$, 3’te sürekli: limitlerin çarpımı, değerlerin çarpımına eşit.', steps: ['Grafikten: $\\lim\\limits_{x \\to 3} f(x) = 4$ (boş nokta), $f(3) = 7$ (dolu nokta).', '$4 \\cdot 14 = 7 \\cdot g(3)$.', '$g(3) = 8$.'] },
    { code: 'AYT_Sayisal-0211', stop: 'ek-yeri', first: 'Ek yerleri $x = 0$ ve $x = 3$: her birinde iki satırı eşitle.', steps: ['$x = 0$: $10 - 0 = b$, $b = 10$.', '$x = 3$: $3a + 10 = (1 - 3)^2 = 4$, $a = -2$.', '$a + b = 8$.'] },
    { code: 'AYT_Sayisal-0217', stop: 'ek-yeri', first: 'Önce $f$: ek yeri $a$, iki satırı orada eşitle.', steps: ['$2a + 2 = a - 1$, $a = -3$.', '$g$’de $x = 1$: $a + 1 = 3 + b$, $b = -5$.', '$a \\cdot b = 15$.'] },
    { code: 'AYT_Sayisal-0215', stop: 'makas', first: 'Önce $x = b$: tek bilinmeyen var.', steps: ['$5b - 8 = 7$, $b = 3$.', '$x = a$: $a^2 - 4 = 5a - 8$, $a^2 - 5a + 4 = 0$; $a = 1$ ya da $a = 4$.', '$a < b$ olduğundan $a = 1$. Toplam 4.'] },
    { code: 'AYT_Sayisal-0221', stop: 'makas', first: '$x = a$ yaz: üst satır $a^2 - a \\cdot a + 6 = 6$.', steps: ['$6 = 2a + a$, $a = 2$.', '$x = b$: $2b + 2 = 11 - 2b + b$, $3b = 9$, $b = 3$.', '$a \\cdot b = 6$.'] },
    { code: 'AYT_Sayisal-0223', stop: 'ara-deger', first: '$f(x) - x$ sürekli ve hiç 0 olmuyor: işareti hiç değişmez.', steps: ['$f(-1) - (-1) = 1 > 0$: her $x$ için $f(x) > x$. $f(1) > 1$.', '$g(x) + x$ de hiç 0 olmuyor; $g(-1) + (-1) = -1 < 0$: her $x$ için $g(x) < -x$. $g(1) < -1$.', '$g(1) < 0 < f(1)$.'] },
    { code: 'AYT_Sayisal-0213', first: 'İki ek yeri var: 1 ve 5. Hangisinin kapalı olduğunu ayrı ayrı dene.', steps: ['$x = 1$ kapalıysa $a - 1 = 1$, $a = 2$. $x = 5$ kapalıysa $(5 - a)^2 + 12 = 21$, $a = 2$ ya da $a = 8$.', '$a = 2$ iki eki birden kapatır; süreksiz nokta kalmaz. Yalnız biri açık olacaksa $a = 8$.', '$f(7) - f(0) = (7 - 8)^2 + 12 - (8 - 0) = 5$.'] },
  ],
};
