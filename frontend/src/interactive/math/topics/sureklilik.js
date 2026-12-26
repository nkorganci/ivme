import { coef, ek, int, pick, poly, polyAt, polyMul, quiz, range, rat, say, shuffle, signed, statements, tex, until } from '../make.js';
import { LIM, cases } from './limit.js';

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

export default {
  id: 'sureklilik',
  scenes: {
    kalem: { title: 'Kalemi kaldırmadan çiz', initial: { sol: 4, sag: 2, nok: 1, dolu: false, t: 0 }, smooth: ['t'] },
    tipa: { title: 'Deliği tıpayla kapat', initial: { e: 0, k: 1 }, smooth: ['k'] },
    ekle: { title: 'Üç parçayı birbirine ekle', initial: { a: 1, b: 2 }, smooth: ['a', 'b'] },
    makas: { title: 'Bir raydan ötekine geç', initial: { a: 1 } },
    nehir: { title: 'Eğriyi karşı kıyıya götür', initial: { v: 5, w: 0 }, smooth: ['v', 'w'] },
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
        const [p, q, m, n] = until(rng, () => [int(rng, -5, 4), int(rng, -4, 7), pick(rng, [-3, -2, -1, 1, 2, 3, 4, 5]), int(rng, -8, 8)], ([x, y, c, d]) => x < y && x && y && x !== -y && d && d + x * y !== 0 && (kind !== 'kosul' || x * y < 0) && (kind !== 'uclu' || y - x > 1)); const quad = [p * q + n, m - (p + q), 1]; const A = poly(quad); const B = lin(m, n); const join = `${poly(quad, 'a')} = ${lin(m, n, 'a')}`;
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
