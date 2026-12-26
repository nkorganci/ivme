import { coef, int, pick, plug, poly, polyAt, quiz, range, rat, say, shuffle, signed, tex, until } from '../make.js';
import { lead, over } from './belirsiz-integral.js';
import { cases } from './limit.js';
import { slopeOf } from './turev.js';

const sum = (l) => l.reduce((a, b) => a + b, 0);
/** Şerit sahnesi: hız t² m/sn; [0, 3] aralığı n eş parçaya bölünür. */
export const SPEED = (t) => t * t;
export const strips = ({ n, uc }) => range(0, n - 1).map((i) => ({ x: (3 * i) / n, w: 3 / n, h: SPEED((3 * (uc === 'sol' ? i : i + 1)) / n) }));
export const total = (s) => sum(strips(s).map(({ w, h }) => w * h));
/** Sayaç sahnesi: f(x) = 3 − x ve onun biriktirdiği alan. */
export const RAMP = { f: (x) => 3 - x, F: (x) => 3 * x - (x * x) / 2 };
/** İşaret sahnesi: 3x² − 6x; 0 ile 2 arasında eksenin altında. */
export const DIP = { f: (x) => 3 * x * x - 6 * x, F: (x) => x ** 3 - 3 * x * x };
export const sides = ({ a, b }) => { const K = [a, ...[0, 2].filter((k) => k > a && k < b), b]; const D = K.slice(1).map((k, i) => DIP.F(k) - DIP.F(K[i])); return { up: sum(D.filter((v) => v > 0)), down: -sum(D.filter((v) => v < 0)) }; };
/** Basamak sahnesi: üç parçanın yüksekliği 4, −1, 2; integralleri 8, −3, 6. */
export const MARKS = [0, 2, 5, 8];
export const STEPS = [4, -1, 2];
export const PART = STEPS.map((h, i) => h * (MARKS[i + 1] - MARKS[i]));
export const ride = ({ a, b }) => sum(PART.slice(0, MARKS.indexOf(b))) - sum(PART.slice(0, MARKS.indexOf(a)));
/** Esnetme sahnesi: üstte f(2x), altta f(u). */
export const SHAPE = (u) => 1 + (3 * u * (8 - u)) / 16;
const PILE = (u) => u + (3 * u * u) / 4 - u ** 3 / 16;
export const areas = ({ lo, hi, p, q }) => ({ top: (PILE(2 * hi) - PILE(2 * lo)) / 2, low: PILE(q) - PILE(p) });
export const matched = ({ lo, hi, p, q }) => Math.abs(p - 2 * lo) < 0.02 && Math.abs(q - 2 * hi) < 0.02;

const val = (r) => (r.d === 1 ? r.n : r);
const lin = (k, n, v = 'x') => poly([n, k], v);
/** (p/q)·(Bᴺ − Aᴺ) yazısı; parantez yalnız önünde katsayı varsa konur. */
const gap = (p, q, B, A, N) => { const body = `${B}^${N} - ${A}^${N}`; return over(p, q, rat(p, q).n === 1 ? body : `\\left(${body}\\right)`); };
const good = (...list) => new Set(list).size === list.length;
const nz = (rng, lo, hi) => until(rng, () => int(rng, lo, hi), Boolean);
/** Belirli integral yazısı: I(0, 2, 'f(x)') → \int_{0}^{2} f(x)\,dx. */
export const I = (a, b, body, v = 'x') => `\\int_{${a}}^{${b}} ${body}\\,d${v}`;
/** Birden çok terimli ya da eksiyle başlayan ifadeyi parantez içinde yazar. */
const par = (t) => (/ [+-] /.test(t) || t.startsWith('-') ? `(${t})` : t);
const ends = (F, p, q) => `$F(${q}) = ${plug(F, q)}$ ve $F(${p}) = ${plug(F, p)}$.`;
/** Alanları tam ölçekli üç tepe: kökler 1, 3, 5, 7; alanlar A, ilk işaret s. */
const lobes = (A, s) => {
  const X = [1, 3, 5, 7]; const H = A.map((v) => (Math.PI * v) / 4); const top = Math.max(...H); const sg = [s, -s, s];
  return {
    x: [-0.7, 7.9], y: [-1.3 * top, 1.3 * top], xTickStep: 100, yTickStep: 1000, grid: false, xLabel: 'x', yLabel: 'f', height: 290,
    items: [...A.map((_, i) => ({ type: 'area', f: (x) => sg[i] * H[i] * Math.sin((Math.PI * (x - X[i])) / 2), from: X[i], to: X[i + 1], color: sg[i] > 0 ? 'green' : 'red', opacity: 0.2 })), ...A.map((_, i) => ({ type: 'fn', f: (x) => sg[i] * H[i] * Math.sin((Math.PI * (x - X[i])) / 2), domain: [X[i], X[i + 1]], color: 'blue', width: 3.4 })),
      ...A.map((v, i) => ({ type: 'text', x: X[i] + 1, y: sg[i] * H[i] * 0.42, text: String(v), anchor: 'middle', dy: 5 })),
      ...['a', 'b', 'c', 'd'].map((t, i) => ({ type: 'text', x: X[i], y: 0, text: t, anchor: i % 3 ? 'start' : 'middle', dx: i % 3 ? 7 : 0, dy: (i === 3 ? sg[2] : sg[i]) > 0 ? 18 : -8 }))],
    ariaLabel: `f grafiği x eksenini a, b, c, d noktalarında kesiyor. Bölgelerin alanları soldan sağa ${A.map((v, i) => `${v} (${sg[i] > 0 ? 'üstte' : 'altta'})`).join(', ')}`,
  };
};

export default {
  id: 'belirli-integral',
  scenes: {
    serit: { title: 'Yolu şeritlerle topla', initial: { n: 3, uc: 'sol' } },
    sayac: { title: 'Alanı sayan sayaç', initial: { a: 0, b: 1 }, smooth: ['a', 'b'] },
    ayna: { title: 'Üstteki artı, alttaki eksi', initial: { a: 2, b: 3, ayna: false }, smooth: ['a', 'b'] },
    basamak: { title: 'İki sınır arasını yürü', initial: { a: 0, b: 2 } },
    esnet: { title: 'Alttaki karşılığı boya', initial: { lo: 1, hi: 3, p: 1, q: 3 }, smooth: ['lo', 'hi', 'p', 'q'] },
  },
  stops: [
    {
      id: 'serit', short: 'Şeritlerle toplama', title: 'Böl, yükseklik × taban yaz, topla',
      scene: 'serit', setup: { n: 3, uc: 'sol' },
      wonder: {
        say: 'Bir araç hızlanıyor: $t$. saniyedeki hızı $t^2$ m/sn. 3. saniyede hızı 9 m/sn oluyor.',
        ask: 'Bu 3 saniyede $9 \\cdot 3 = 27$ metre mi gider?',
        options: ['Evet, tam 27', 'Hayır, 27’den az', 'Hayır, 27’den çok'], answer: 1,
        why: 'Hız 9’a en sonda ulaşıyor; öncesinde hep daha yavaş. Süreyi kısa parçalara böl, her parçada **hız × süre** yaz, topla.',
      },
      mission: {
        say: 'Her dikdörtgenin alanı hız × süre: o parçada gidilen yol. Boyunu parçanın sol ya da sağ ucundan al.',
        goals: [{ text: 'Sol uçlarla toplamı **8’in üstüne** çıkar.', done: (s) => s.uc === 'sol' && total(s) > 8 }, { text: 'Sağ uçlarla toplamı **10’un altına** indir.', done: (s) => s.uc === 'sag' && total(s) < 10 }],
        hints: ['Parça sayısını artır: eğrinin altındaki boşluklar küçülür.', 'Sağ uca geç. Dikdörtgenler bu kez eğriyi aşıyor; parça sayısını yine artır.'],
        sample: { n: 20, uc: 'sag' },
      },
      story: [
        { say: '3 eş parça, sol uçlar: hızlar 0, 1, 4. Toplam $0 + 1 + 4 = 5$. Boşluk kaldı: gerçek yoldan **az**.', set: { n: 3, uc: 'sol' } },
        { say: 'Sağ uçlar: hızlar 1, 4, 9. Toplam 14. Dikdörtgenler taştı: gerçek yoldan **çok**.', set: { uc: 'sag' } },
        { say: '10 parça: sol uçlarla 7,7, sağ uçlarla 10,4. Gerçek yol hep ikisinin arasında; aralık daraldı.', set: { n: 10 } },
        { say: '30 parça: 8,56 ile 9,46. Parçalar inceldikçe iki toplam da **9**’a yaklaşıyor.', set: { n: 30 } },
        { say: 'Yaklaşılan bu sayı **belirli integral**: $\\int_0^3 t^2\\,dt = 9$. $\\int$ uzun bir S (toplam), $t^2$ boy, $dt$ incecik taban.', set: {} },
      ],
      rule: '$\\int_a^b f(x)\\,dx$: $[a, b]$ aralığını ince şeritlere böl, boy × taban alanlarını topla, şeritleri incelt.\n\n- $f \\ge 0$ ise bu sayı eğrinin altındaki **alandır**.\n- $f$ artan ise sol uçlarla toplam alandan küçük, sağ uçlarla toplam alandan büyüktür. $f$ azalan ise tersi.\n- Hız–zaman grafiğinin altındaki alan, gidilen yoldur.',
      hook: { icon: '🍞', cue: '$\\int_a^b f(x)\\,dx$ neyi hesaplar?', line: 'Dilimle, boy × taban yaz, topla.', means: 'Boy sürekli değiştiği için tek çarpma yetmez. İnce bir dilimde boy neredeyse sabittir; dilimler inceldikçe toplam gerçek alana yaklaşır.' },
      check: (rng) => {
        if (rng() < 0.55) {
          const [x0, w, V] = until(rng, () => { const l = [int(rng, 1, 5)]; range(1, pick(rng, [2, 2, 3])).forEach(() => l.push(l.at(-1) + int(rng, 1, 5))); return [pick(rng, [0, 0, 1, 2]), pick(rng, [1, 1, 2]), l]; }, ([, b, l]) => b * (l.at(-1) - l[0]) >= 4 && b * (l.at(-1) - l[0]) <= 24);
          const X = V.map((_, i) => x0 + i * w); const [L, U] = [w * sum(V.slice(0, -1)), w * sum(V.slice(1))]; const right = int(rng, L + 1, U - 1); const list = X.map((x, i) => `$f(${x}) = ${V[i]}$`); const times = (l) => `${w > 1 ? `${w} \\cdot (` : ''}${l.join(' + ')}${w > 1 ? ')' : ''}`;
          return quiz(rng, {
            stem: `Gerçel sayılarda sürekli ve artan bir $f$ fonksiyonu için ${list.slice(0, -1).join(', ')} ve ${list.at(-1)} veriliyor. $${I(X[0], X.at(-1), 'f(x)')}$ integralinin değeri aşağıdakilerden hangisi **olabilir**?`, right,
            wrong: [[L, 'Bu, sol uçlarla toplam. $f$ artan olduğundan integral bundan **büyük**.'], [U, 'Bu, sağ uçlarla toplam. $f$ artan olduğundan integral bundan **küçük**.'], [L - pick(rng, [1, 2]), `En alçak boylarla bile toplam ${L} ediyor.`], [U + pick(rng, [1, 2, 3]), `En yüksek boylarla bile toplam ${U} ediyor.`]],
            first: 'Her parçada en alçak boy solda, en yüksek boy sağda.', solution: [`Sol uçlarla: $${times(V.slice(0, -1))} = ${L}$.`, `Sağ uçlarla: $${times(V.slice(1))} = ${U}$.`, `İntegral ${L} ile ${U} arasında: ${right}.`], data: { kind: 'aralik', w, V },
          });
        }
        const [a, w, n, k, sag] = [pick(rng, [0, 0, 1, 2]), pick(rng, [1, 2, 2, 3]), pick(rng, [2, 3, 3, 4]), int(rng, 1, 6), rng() < 0.6]; const X = range(0, n).map((i) => a + i * w); const f = (x) => x * x + k; const pickEnd = (r) => (r ? X.slice(1) : X.slice(0, -1)); const S = (r) => w * sum(pickEnd(r).map(f)); const exact = rat((X[n] ** 3 - a ** 3) + 3 * k * (X[n] - a), 3);
        return quiz(rng, {
          stem: `$[${a}, ${X[n]}]$ aralığı ${n} eş parçaya bölünüyor. Her parçanın **${sag ? 'sağ' : 'sol'}** ucunda $f(x) = x^2 + ${k}$ değeri hesaplanıp bu yükseklikte bir dikdörtgen çiziliyor. Dikdörtgenlerin alanları toplamı kaç birimkaredir?`, right: S(sag),
          wrong: [[S(!sag), `${sag ? 'Sol' : 'Sağ'} uçlar alınmış.`], ...(w > 1 ? [[S(sag) / w, `Yükseklikler toplanmış; taban uzunluğu ${w} ile çarpılmamış.`]] : []), [val(exact), 'Bu, eğrinin altındaki gerçek alan; dikdörtgenlerin toplamı değil.'], [w * sum(X.map(f)), `${n + 1} yükseklik alınmış; ${n} dikdörtgen var.`]],
          first: `Taban uzunluğu $\\dfrac{${X[n]} - ${a}}{${n}} = ${w}$.`, solution: [`${sag ? 'Sağ' : 'Sol'} uçlar: ${pickEnd(sag).join(', ')}. Yükseklikler: ${pickEnd(sag).map(f).join(', ')}.`, `$${w} \\cdot (${pickEnd(sag).map(f).join(' + ')}) = ${S(sag)}$.`], data: { kind: 'toplam', a, w, n, k, sag },
        });
      },
    },
    {
      id: 'birikim', short: 'Üst eksi alt', title: 'Ters türev bir sayaçtır: son eksi ilk',
      scene: 'sayac', setup: { a: 0, b: 1 },
      wonder: {
        say: 'Evin su sayacı sabah 120, akşam 128 metreküp gösteriyor. Musluklar gün boyu açılıp kapandı.',
        ask: 'Bugün kaç metreküp su kullanıldı?',
        options: ['Her an ne kadar aktığı bilinmeden bulunamaz', '128', '8'], answer: 2,
        why: 'Sayaç akan suyu biriktiriyor: **son okuma eksi ilk okuma** yeter. İntegralde sayaç, ters türevdir.',
      },
      mission: {
        say: 'Üstte $f(x) = 3 - x$ ile eksen arasındaki alan $a$’dan $b$’ye birikiyor; eksenin altı eksi sayılıyor. Altta sayaç: $F(x) = 3x - \\dfrac{x^2}{2}$.',
        goals: [{ text: '$a = 0$ iken birikimi **en büyük** yap.', done: (s) => Math.abs(s.a) < 0.05 && Math.abs(s.b - 3) < 0.05 }, { text: '$a = 1$ iken birikimi **0** yap.', done: (s) => Math.abs(s.a - 1) < 0.05 && Math.abs(s.b - 5) < 0.05 }],
        hints: ['Sayaç nerede artmayı bırakıyor? $f$ nerede eksiye geçiyor?', 'Yeşil üçgen ile kırmızı üçgen aynı büyüklükte olmalı.'],
        sample: { a: 1, b: 5 },
      },
      story: [
        { say: '$b$ 0’dan 2’ye gitti. Yeşil yamuk: $\\dfrac{3 + 1}{2} \\cdot 2 = 4$. Sayaç da 4 gösteriyor.', set: { a: 0, b: 2 } },
        { say: "$b$ birazcık ilerlerse eklenen şeridin boyu $f(b)$. Sayacın hızı demek ki $f(b)$: $F'(b) = f(b)$.", set: { b: 2.5 } },
        { say: 'Yani sayaç, $f$’nin bir **ters türevi**: $F(x) = 3x - \\dfrac{x^2}{2}$. $f = 0$ olunca ($b = 3$) durur, sonra geri sayar.', set: { b: 3 } },
        { say: '$b = 6$: yeşil 4,5, kırmızı 4,5. Sayaç yeniden 0.', set: { b: 6 } },
        { say: '$a = 1$’den başlarsan ilk okumayı çıkar: $\\int_1^4 (3 - x)\\,dx = F(4) - F(1) = 4 - 2{,}5 = 1{,}5$.', set: { a: 1, b: 4 } },
      ],
      rule: "$F'(x) = f(x)$ ise $\\int_a^b f(x)\\,dx = F(b) - F(a)$.\n\n- Üst sınır önce yazılır: **üst eksi alt**.\n- $+ c$ yazmaya gerek yok: iki okumada da bulunur, çıkarınca gider.\n- $\\int_a^b f'(x)\\,dx = f(b) - f(a)$: değişim hızının integrali toplam değişimdir. $f(b) = f(a) + \\int_a^b f'(x)\\,dx$.",
      hook: { icon: '🔢', cue: 'Belirli integral ters türevle nasıl bulunur?', line: 'Sayaç: son okuma eksi ilk okuma.', means: 'Ters türev $F$, biriken alanı sayan bir sayaçtır. $a$’dan $b$’ye birikim, iki okumanın farkıdır: $F(b) - F(a)$.' },
      check: (rng) => {
        if (rng() < 0.55) {
          const [F, p, q] = until(rng, () => [[0, int(rng, -5, 5), int(rng, -4, 4), pick(rng, [1, 1, 2, -1, 0])], int(rng, -2, 2), int(rng, 1, 4)], ([G, x, y]) => { const [P, Q] = [polyAt(G, x), polyAt(G, y)]; const g = slopeOf(G); return y > x && (G[3] || G[2]) && G[1] && P && good(Q - P, P - Q, Q + P, Q, polyAt(g, y) - polyAt(g, x)); }); const f = slopeOf(F); const [P, Q] = [polyAt(F, p), polyAt(F, q)];
          return quiz(rng, {
            stem: `$${I(p, q, `(${poly(f)})`)}$ integralinin değeri kaçtır?`, right: Q - P,
            wrong: [[P - Q, 'Alt eksi üst yapılmış; önce üst sınır yazılır.'], [Q + P, 'Alt sınırın değeri eklenmiş; çıkarılmalı.'], [Q, `Alt sınırın değeri $F(${p})$ çıkarılmamış.`], [polyAt(f, q) - polyAt(f, p), 'İntegral alınmadan sınırlar yerine konmuş.']],
            first: 'Önce ters türev $F$, sonra üst eksi alt.', solution: [`$F(x) = ${poly(F)}$.`, ends(F, p, q), `$F(${q}) - F(${p}) = ${Q} ${signed(-P)} = ${Q - P}$.`], data: { kind: 'hesap', src: poly(f), p, q },
          });
        }
        const [x0, b, h, s, A] = until(rng, () => [pick(rng, [0, 0, 1]), [int(rng, 2, 4), int(rng, 2, 4)], [int(rng, 1, 4), int(rng, 1, 4)], pick(rng, [1, 1, -1]), nz(rng, -6, 9)], ([, w, t, g, a]) => { const [S, T] = [(w[0] * t[0]) / 2, (w[1] * t[1]) / 2]; return Number.isInteger(S) && Number.isInteger(T) && S !== T && good(a + g * (S - T), a + g * (S + T), g * (S - T), a - g * (S - T), a + 2 * g * (S - T)); });
        const [S, T] = [(b[0] * h[0]) / 2, (b[1] * h[1]) / 2]; const [x1, x2] = [x0 + b[0], x0 + b[0] + b[1]]; const nodes = [[x0, 0], [x0 + int(rng, 1, b[0] - 1), s * h[0]], [x1, 0], [x1 + int(rng, 1, b[1] - 1), -s * h[1]], [x2, 0]]; const net = s * (S - T);
        return quiz(rng, {
          stem: `Şekilde $f$ fonksiyonunun **türevinin** $[${x0}, ${x2}]$ aralığındaki grafiği verilmiştir. $f(${x0}) = ${A}$ olduğuna göre, $f(${x2})$ kaçtır?`, right: A + net,
          wrong: [[A + s * (S + T), 'İki bölge aynı işaretle alınmış; eksenin altındaki eksi sayılır.'], [net, `$f(${x0})$ değeri eklenmemiş.`], [A - net, 'Üstteki bölge ile alttaki bölge yer değiştirmiş.'], [A + 2 * net, 'Üçgen alanında 2’ye bölünmemiş.']],
          first: `$f(${x2}) = f(${x0}) + ${I(x0, x2, "f'(x)")}$. Üçgen alanlarını işaretiyle topla.`, solution: [`${s > 0 ? 'Üstteki' : 'Alttaki'} üçgen: $\\dfrac{${b[0]} \\cdot ${h[0]}}{2} = ${S}$. ${s > 0 ? 'Alttaki' : 'Üstteki'} üçgen: $\\dfrac{${b[1]} \\cdot ${h[1]}}{2} = ${T}$.`, `Değişim $${s * S} ${signed(-s * T)} = ${net}$.`, `$f(${x2}) = ${A} ${signed(net)} = ${A + net}$.`],
          figure: { x: [-0.6, x2 + 0.8], y: [-4.7, 4.7], xTickStep: 1, yTickStep: 1, xLabel: 'x', yLabel: 'f′', height: 300, items: [{ type: 'poly', points: nodes, color: 'blue', width: 3.6 }, { type: 'point', x: x0, y: 0, color: 'blue', r: 5 }, { type: 'point', x: x2, y: 0, color: 'blue', r: 5 }], ariaLabel: `f türevinin grafiği kırık çizgi: ${nodes.map(([x, y]) => `x = ${say(x)} için ${say(y)}`).join('; ')}` }, data: { kind: 'grafik', A },
        });
      },
    },
    {
      id: 'isaret', short: 'İntegral ve alan', title: 'İntegral farktır, alan toplamdır',
      scene: 'ayna', setup: { a: 2, b: 3, ayna: false },
      wonder: {
        say: 'Asansörle 8 kat çıktın, sonra 8 kat indin.',
        ask: 'Kaç kat **yer değiştirdin**, asansör kaç kat **yol aldı**?',
        options: ['0 ve 16', '16 ve 16', '0 ve 0'], answer: 0,
        why: 'Yer değiştirme $8 - 8 = 0$, yol $8 + 8 = 16$. İntegral yer değiştirme gibi, alan yol gibi sayar.',
      },
      mission: {
        say: '$f(x) = 3x^2 - 6x$. Eksenin üstündeki alan yeşil, altındaki kırmızı. $a$ ve $b$ sınırlarını oynat.',
        goals: [{ text: 'İntegrali **eksi** yap.', done: (s) => sides(s).up - sides(s).down < -0.05 }, { text: 'İntegral **0**, alan **8** olsun.', done: (s) => Math.abs(sides(s).up - sides(s).down) < 0.05 && Math.abs(sides(s).up + sides(s).down - 8) < 0.05 }],
        hints: ['Eğri 0 ile 2 arasında eksenin altında.', 'Yeşil ile kırmızı eşit, her biri 4 olmalı.'],
        sample: { a: 0, b: 3 },
      },
      story: [
        { say: '2 ile 3 arasında eğri üstte. İntegral 4, alan 4: ikisi aynı.', set: { a: 2, b: 3, ayna: false } },
        { say: '0 ile 2 arasında eğri altta. Şeritlerin boyu eksi: integral $-4$. Alan eksi olmaz: 4.', set: { a: 0, b: 2 } },
        { say: '0’dan 3’e: integral $4 - 4 = 0$. Alan $4 + 4 = 8$.', set: { b: 3 } },
        { say: 'Alan istiyorsan alttaki parçayı yukarı katla: $|f(x)|$. $\\int_0^3 |f(x)|\\,dx = 8$.', set: { ayna: true } },
        { say: 'Sıra: kökleri bul, aralığı köklerde böl, her parçayı ayrı hesapla, eksi çıkanı artıya çevir, topla.', set: { a: -1 } },
      ],
      rule: 'Üstteki bölgelerin alanı $P$, alttakilerin alanı $N$ ise:\n\n- $\\int_a^b f(x)\\,dx = P - N$\n- $\\int_a^b |f(x)|\\,dx = P + N$; eğri ile $x$ ekseni arasındaki **alan** budur.\n\nİkisini toplarsan $2P$, farkını alırsan $2N$ kalır. “Alan” sorulduysa önce $f(x) = 0$ köklerini bul, aralığı orada böl.',
      hook: { icon: '🛗', cue: 'İntegral ile alan ne zaman farklı çıkar?', line: 'Asansör: integral kat farkı, alan gidilen yol.', means: 'Eğri eksenin altına inince integral o parçayı çıkarır, alan ise ekler. Alan, $|f(x)|$ ifadesinin integralidir.' },
      check: (rng) => {
        if (rng() < 0.3) {
          const [P, N, low] = until(rng, () => [int(rng, 2, 18), int(rng, 2, 18), rng() < 0.5], ([x, y]) => x !== y && good(x, y, x + y, Math.abs(x - y))); const [S, D] = [P + N, P - N];
          return quiz(rng, {
            stem: `$[a, b]$ aralığında sürekli bir $f$ fonksiyonu için $${I('a', 'b', '|f(x)|')} = ${S}$ ve $${I('a', 'b', 'f(x)')} = ${D}$ olduğuna göre, bu aralıkta $f$ grafiği ile $x$ ekseni arasında kalan bölgelerin eksenin **${low ? 'altındaki' : 'üstündeki'}** kısmının alanı kaç birimkaredir?`, right: low ? N : P, valid: (v) => v > 0,
            wrong: [[low ? P : N, `Bu, eksenin ${low ? 'üstündeki' : 'altındaki'} kısım.`], [S - Math.abs(D), 'Fark alınmış ama 2’ye bölünmemiş.'], [S, 'Bu, bütün alan.'], [Math.abs(D), 'Bu, iki alanın farkı.']],
            first: 'Üstteki alana $P$, alttakine $N$ de.', solution: [`$P + N = ${S}$, $P - N = ${D}$.`, low ? `Taraf tarafa çıkar: $2N = ${2 * N}$, $N = ${N}$.` : `Taraf tarafa topla: $2P = ${2 * P}$, $P = ${P}$.`], data: { kind: 'bul', S, D, low },
          });
        }
        const [A, s, ask] = until(rng, () => [[int(rng, 3, 9), int(rng, 3, 9), int(rng, 3, 9)], pick(rng, [1, 1, -1]), pick(rng, ['net', 'net', 'mutlak', 'iki', 'son'])], ([l]) => good(...l) && l[0] + l[2] !== l[1] && l[0] + l[1] !== l[2] && l[1] + l[2] !== l[0]); const [p, q, r] = A; const net = s * (p - q + r); const all = p + q + r; const body = { net: I('a', 'd', 'f(x)'), mutlak: I('a', 'd', '|f(x)|'), iki: I('a', 'd', '(|f(x)| + f(x))'), son: I('b', 'd', 'f(x)') }[ask];
        const right = { net, mutlak: all, iki: all + net, son: s * (r - q) }[ask]; const say3 = `Üstte ${s > 0 ? `${p} ve ${r}` : q}, altta ${s > 0 ? q : `${p} ve ${r}`}.`;
        return quiz(rng, {
          stem: `Şekilde $f$ fonksiyonunun grafiği ile $x$ ekseni arasında kalan üç bölgenin alanları yazılmıştır. $${body}$ kaçtır?`, right,
          wrong: { net: [[all, 'Bu, alanların toplamı. Eksenin altındaki parça integralde eksi sayılır.'], [-net, 'Üstteki artı, alttaki eksi yazılır; işaretler ters alınmış.'], [s * (p - q), 'Son bölge unutulmuş.'], [s * (r - q), 'İlk bölge unutulmuş.']], mutlak: [[net, 'Bu, $f(x)$ integrali. $|f(x)|$ bütün parçaları artı sayar.'], [p + r, 'Ortadaki bölge unutulmuş.'], [Math.abs(s * (p - q)) + r, null], [all + 2, null]], iki: [[all, 'Bu yalnız $|f(x)|$ integrali.'], [net, 'Bu yalnız $f(x)$ integrali.'], [2 * all, 'Eksenin altında $|f(x)| + f(x) = 0$; o parça katkı vermez.'], [(all + net) / 2, 'Üstteki parçalar iki kez sayılır: $|f(x)| + f(x) = 2f(x)$.']], son: [[net, '$a$ ile $b$ arası da katılmış; alt sınır $b$.'], [q + r, 'Eksenin altındaki parça da artı sayılmış.'], [s * (q - r), 'İşaretler ters alınmış.'], [s * (p - q), '$c$ ile $d$ arası yerine $a$ ile $b$ arası alınmış.']] }[ask],
          first: 'Her bölgeyi işaretiyle yaz: üstteki artı, alttaki eksi.', solution: [say3, { net: `$${s * p} ${signed(-s * q)} ${signed(s * r)} = ${net}$.`, mutlak: `Hepsi artı: $${p} + ${q} + ${r} = ${all}$.`, iki: `Altta $|f(x)| + f(x) = 0$, üstte $2f(x)$: $2 \\cdot ${s > 0 ? `(${p} + ${r})` : q} = ${all + net}$.`, son: `$b$ ile $d$ arası: $${-s * q} ${signed(s * r)} = ${s * (r - q)}$.` }[ask]], figure: lobes(A, s), data: { kind: 'alanlar', ask },
        });
      },
    },
    {
      id: 'bolme', short: 'Sınırlarla işlem', title: 'Aralığı böl, ekle, ters yürü',
      scene: 'basamak', setup: { a: 0, b: 2 },
      wonder: {
        say: '2. kattan 5. kata çıkınca 9 metre yükseliyorsun. İntegralde bu “2’den 5’e” diye yazılır.',
        ask: '**5’ten 2’ye** yükseklik değişimi kaç metre?',
        options: ['9', '−9', '0'], answer: 1,
        why: 'Aynı yol, ters yön. Sınırların yeri değişince integralin işareti değişir.',
      },
      mission: {
        say: 'Her kutu 1 birimkare: eksenin üstünde $+1$, altında $-1$. Alt ve üst sınırı seç, aradaki kutular toplanıyor.',
        goals: [{ text: 'Değeri **11** olan integrali kur.', done: (s) => ride(s) === 11 }, { text: 'Değeri **−5** olan integrali kur.', done: (s) => ride(s) === -5 }],
        hints: ['Üç parça: 8, $-3$ ve 6. Hepsini topla.', '0’dan 5’e 5 ediyor. Bunu ters yönde yürü.'],
        sample: { a: 5, b: 0 },
      },
      story: [
        { say: '0’dan 2’ye 8 kutu: $\\int_0^2 f(x)\\,dx = 8$.', set: { a: 0, b: 2 } },
        { say: 'Yürümeye devam et: 2’den 5’e 3 kutu eksenin altında, $-3$. Toplam $\\int_0^5 f(x)\\,dx = 8 - 3 = 5$.', set: { b: 5 } },
        { say: 'Sona kadar: $8 - 3 + 6 = 11$. Uç uca gelen aralıkların integralleri **toplanır**.', set: { b: 8 } },
        { say: 'Ters yürü: $\\int_5^0 f(x)\\,dx = -5$. Çünkü $F(0) - F(5)$, $F(5) - F(0)$ farkının ters işaretlisidir.', set: { a: 5, b: 0 } },
        { say: 'Eksik parça böyle bulunur: $\\int_2^8 = \\int_0^8 - \\int_0^2 = 11 - 8 = 3$.', set: { a: 2, b: 8 } },
      ],
      rule: '- $\\int_a^b f(x)\\,dx + \\int_b^c f(x)\\,dx = \\int_a^c f(x)\\,dx$\n- $\\int_b^a f(x)\\,dx = -\\int_a^b f(x)\\,dx$\n- $\\int_a^a f(x)\\,dx = 0$\n- $\\int_a^b (kf(x) + mg(x))\\,dx = k\\int_a^b f(x)\\,dx + m\\int_a^b g(x)\\,dx$\n\nFonksiyonun kuralı bir noktada değişiyorsa (parçalı fonksiyon, mutlak değer) aralığı **orada böl**.',
      hook: { icon: '🪜', cue: 'Alt ve üst sınır yer değiştirirse ne olur?', line: 'Çıktığın merdiveni inersen eksi yazılır.', means: '$\\int_a^b f(x)\\,dx = F(b) - F(a)$. Sınırlar yer değiştirince fark ters döner. Uç uca aralıklarda aradaki $F(b)$ sadeleşir, integraller toplanır.' },
      check: (rng) => {
        const kind = pick(rng, ['zincir', 'zincir', 'ardisik', 'lineer']);
        if (kind === 'ardisik') {
          const [m, n, k] = until(rng, () => [int(rng, -3, 2), int(rng, 1, 5), int(rng, 0, 4)], ([x, y]) => y - x >= 3 && y - x <= 5); const V = range(m, n - 1).map((a) => a * a + k); const right = sum(V);
          return quiz(rng, {
            stem: `Gerçel sayılarda tanımlı bir $f$ fonksiyonu her $a$ tam sayısı için $${I('a', 'a+1', 'f(x)')} = a^2${k ? ` + ${k}` : ''}$ eşitliğini sağlıyor. $${I(m, n, 'f(x)')}$ kaçtır?`, right,
            wrong: [[right + n * n + k, `$a = ${n}$ de katılmış; o parça ${n} ile ${n + 1} arasıdır, aralığın dışında.`], [right - V[0], 'İlk parça unutulmuş.'], [m * m + k, `Bu yalnız ${say(m)} ile ${say(m + 1)} arası.`], [V.length, null]],
            first: `Aralığı birer birimlik ${n - m} parçaya böl.`, solution: [`Parçaların alt sınırları: ${range(m, n - 1).map((v) => say(v)).join(', ')}.`, `$${V.map((v) => tex(v)).join(' + ')} = ${right}$.`], data: { kind, m, n, k },
          });
        }
        if (kind === 'lineer') {
          const [p, q, F, G, u, v] = until(rng, () => [int(rng, -2, 3), int(rng, 4, 8), nz(rng, -6, 12), nz(rng, -6, 12), pick(rng, [2, 3, 4]), pick(rng, [-1, -2, -3, 2, 3])], ([, , x, y, m, n]) => good(m * x + n * y, m * x - n * y, x + y, n * x + m * y, x - y)); const g = `${v < 0 ? '-' : '+'} ${coef(Math.abs(v), 'g(x)')}`;
          return quiz(rng, {
            stem: `$${I(p, q, 'f(x)')} = ${F}$ ve $${I(q, p, 'g(x)')} = ${-G}$ olduğuna göre, $${I(p, q, `(${coef(u, 'f(x)')} ${g})`)}$ kaçtır?`, right: u * F + v * G,
            wrong: [[u * F - v * G, `$g$’nin sınırları ters verilmiş: $${I(p, q, 'g(x)')} = ${G}$.`], [F + G, 'Katsayılarla çarpılmamış.'], [v * F + u * G, 'Katsayılar yer değiştirmiş.'], [F - G, null]],
            first: '$g$’nin sınırlarını düzelt: yer değiştirince işaret değişir.', solution: [`$${I(p, q, 'g(x)')} = ${G}$.`, `$${u} \\cdot ${F < 0 ? `(${F})` : F} ${v < 0 ? '-' : '+'} ${Math.abs(v) === 1 ? '' : `${Math.abs(v)} \\cdot `}${G < 0 ? `(${G})` : G} = ${u * F + v * G}$.`], data: { kind, p, q, F, R: -G, u, v },
          });
        }
        const [a, b, c, A, B, flip, ask] = until(rng, () => [int(rng, -3, 2), int(rng, 0, 5), int(rng, 3, 9), nz(rng, -9, 12), nz(rng, -9, 12), [rng() < 0.4, rng() < 0.5, rng() < 0.3], int(rng, 0, 2)], ([x, y, z, m, n, fl]) => y > x + 1 && z > y + 1 && fl.some(Boolean) && good(m, n, m + n, m - n, -m, -n)); const seg = [[a, b, A], [b, c, B], [a, c, A + B]]; const show = (i) => { const [x, y, v] = seg[i]; return flip[i] ? { t: I(y, x, 'f(x)'), v: -v } : { t: I(x, y, 'f(x)'), v }; }; const [g1, g2] = [0, 1, 2].filter((i) => i !== ask).map(show); const need = show(ask); const other = ask === 2 ? A - B : ask === 1 ? 2 * A + B : A + 2 * B;
        return quiz(rng, {
          stem: `$${g1.t} = ${g1.v}$ ve $${g2.t} = ${g2.v}$ olduğuna göre, $${need.t}$ kaçtır?`, right: need.v,
          wrong: [[-need.v, 'Sınırların sırası kaçmış; işaret ters.'], [other, 'Ters verilen integralin işareti düzeltilmeden toplanmış.'], [-other, null], [g1.v + g2.v, 'İki değer doğrudan toplanmış; aralıklara bak.'], [g1.v - g2.v, null], [need.v + 1, null]],
          first: 'Hepsini küçükten büyüğe sınırlarla yeniden yaz.', solution: [`Verilenler: ${[0, 1, 2].filter((i) => i !== ask).map((i) => `$${I(seg[i][0], seg[i][1], 'f(x)')} = ${seg[i][2]}$`).join(' ve ')}.`, `$${I(a, b, 'f(x)')} + ${I(b, c, 'f(x)')} = ${I(a, c, 'f(x)')}$.`, `$${I(seg[ask][0], seg[ask][1], 'f(x)')} = ${ask === 2 ? `${A} ${signed(B)}` : ask === 1 ? `${A + B} ${signed(-A)}` : `${A + B} ${signed(-B)}`} = ${seg[ask][2]}$${flip[ask] ? `; sorulan ters yönde: $${need.v}$` : ''}.`], data: { kind, a, b, c, given: [0, 1, 2].filter((i) => i !== ask).map((i) => { const s = show(i); return flip[i] ? [seg[i][1], seg[i][0], s.v] : [seg[i][0], seg[i][1], s.v]; }), ask: flip[ask] ? [seg[ask][1], seg[ask][0]] : [seg[ask][0], seg[ask][1]] },
        });
      },
    },
    {
      id: 'degisken', short: 'Yeni sınırlar', title: 'Değişken değişirse sınır da değişir',
      scene: 'esnet', setup: { lo: 1, hi: 3, p: 1, q: 3 },
      wonder: {
        say: 'Bir ipin 1. metresinden 3. metresine kadarı boyalı. Aynı yeri **desimetre** ile söyleyeceksin; 1 metre 10 desimetre.',
        ask: 'Boyalı kısım kaçtan kaça?',
        options: ['1’den 3’e', '1’den 30’a', '10’dan 30’a'], answer: 2,
        why: 'Birim değişince **iki uç da** çevrilir. $u = 10x$ dersen $x = 1$ yerine $u = 10$, $x = 3$ yerine $u = 30$ gelir.',
      },
      mission: {
        say: 'Mavi eğri $f(2x)$, turuncu eğri $f(u)$; $u = 2x$. Mavi bölge 4 şeride ayrıldı. Turuncu cetvelde **aynı boydaki** 4 şeridi bul.',
        goals: [{ text: 'Mavi 1’den 3’e boyalı. Turuncu **karşılığını** boya.', done: (s) => Math.abs(s.lo - 1) < 0.02 && matched(s) }, { text: 'Maviyi 2’den 4’e getir, turuncuyu yeniden eşleştir.', done: (s) => Math.abs(s.lo - 2) < 0.02 && matched(s) }],
        hints: ['$x = 1$ için $u = 2x$ kaç? $x = 3$ için kaç?', 'Önce $x$’i 2’den 4’e getir. $u$ başı $2 \\cdot 2$, $u$ sonu $2 \\cdot 4$.'],
        sample: { lo: 2, hi: 4, p: 4, q: 8 },
      },
      story: [
        { say: 'Mavi 1’den 3’e boyalı. Turuncuyu da 1’den 3’e boyarsan şeritlerin boyları tutmuyor: **başka** bir bölge.', set: { lo: 1, hi: 3, p: 1, q: 3 } },
        { say: '$u = 2x$: $x = 1$ için $u = 2$, $x = 3$ için $u = 6$. Şimdi şeritlerin boyları bire bir aynı.', set: { p: 2, q: 6 } },
        { say: 'Ama her turuncu taban 2 kat geniş: $du = 2\\,dx$. Alan da 2 kat: 15 ve 7,5.', set: {} },
        { say: 'Öyleyse $\\int_1^3 f(2x)\\,dx = \\dfrac{1}{2}\\int_2^6 f(u)\\,du$.', set: {} },
        { say: 'İçte $x^2 - 2$ olsa da aynı yol: $\\int_0^2 x \\cdot f(x^2 - 2)\\,dx = \\dfrac{1}{2}\\int_{-2}^{2} f(u)\\,du$.', set: {} },
      ],
      rule: "$u = g(x)$ deyince üç şey birlikte değişir:\n\n1. İç: $g(x)$ yerine $u$.\n2. Taban: $dx$ yerine $du$, $du = g'(x)\\,dx$.\n3. Sınırlar: $a$ yerine $g(a)$, $b$ yerine $g(b)$.\n\nSınırları çevirdiysen sonunda $x$’e dönmezsin. Kısa hâli: $\\int_a^b f(kx)\\,dx = \\dfrac{1}{k}\\int_{ka}^{kb} f(u)\\,du$.",
      hook: { icon: '📏', cue: '$\\int_1^3 f(2x)\\,dx$ içinde $u = 2x$ dedin. Sınırlar?', line: 'Cetvel değişti: uçları da çevir.', means: '1 ile 3, $x$ cetvelinin sayıları. $u$ cetvelinde karşılıkları 2 ile 6. Tabanlar 2 kat genişlediği için başa $\\dfrac{1}{2}$ gelir.' },
      check: (rng) => {
        const kind = pick(rng, ['olcek', 'olcek', 'kare', 'sinir']);
        if (kind === 'sinir') {
          const [p, q, m, n] = until(rng, () => [int(rng, 0, 2), int(rng, 1, 4), nz(rng, -4, 6), int(rng, 2, 6)], ([x, y, z, t]) => { const D = (y * y + z) ** (t + 1) - (x * x + z) ** (t + 1); const E = y ** (t + 1) - x ** (t + 1); return y > x && good(x * x + z, x) && good(y * y + z, y) && D && good(D / 2, D, 2 * D, E / 2, E); }); const [P, Q] = [p * p + m, q * q + m]; const T = (k, a, b) => `$${k}${I(a, b, `u^${n}`, 'u')}$`; const h = lead(1, 2);
          return quiz(rng, {
            stem: `$${I(p, q, `x(x^2 ${signed(m)})^${n}`)}$ integralinde $u = x^2 ${signed(m)}$ dönüşümü yapılırsa aşağıdakilerden hangisi elde edilir?`, right: T(h, P, Q), format: String,
            wrong: [[T(h, p, q), `Sınırlar $x$’in sınırları olarak kalmış. $x = ${q}$ için $u = ${Q}$.`], [T('', P, Q), '$x\\,dx = \\dfrac{1}{2}\\,du$; bu $\\dfrac{1}{2}$ unutulmuş.'], [T('', p, q), 'Ne sınırlar çevrilmiş ne de $\\dfrac{1}{2}$ yazılmış.'], [T('2', P, Q), '2 ile çarpılmış; bölünmeliydi.']],
            first: 'Üç şeyi çevir: iç, taban, sınırlar.', solution: [`$du = 2x\\,dx$, $x\\,dx = \\dfrac{1}{2}\\,du$.`, `$x = ${p}$ için $u = ${P}$; $x = ${q}$ için $u = ${Q}$.`, `${T(h, P, Q)}.`], data: { kind, src: `x(x^2 ${signed(m)})^${n}`, p, q },
          });
        }
        if (kind === 'kare') {
          const [p, q, m, H, back] = until(rng, () => [int(rng, 0, 2), int(rng, 1, 4), int(rng, -5, 5), nz(rng, -9, 12), rng() < 0.35], ([x, y, , h]) => y > x && good(h, 2 * h, 4 * h, h / 2)); const [P, Q] = [p * p + m, q * q + m]; const inner = m ? `x^2 ${signed(m)}` : 'x^2'; const L = I(p, q, `x \\cdot f(${inner})`); const R = I(P, Q, 'f(x)');
          return quiz(rng, {
            stem: back ? `$${L} = ${H}$ olduğuna göre, $${R}$ kaçtır?` : `$${R} = ${2 * H}$ olduğuna göre, $${L}$ kaçtır?`, right: back ? 2 * H : H,
            wrong: back ? [[H, '$x\\,dx = \\dfrac{1}{2}\\,du$; bu $\\dfrac{1}{2}$ hesaba katılmamış.'], [val(rat(H, 2)), '2’ye bölünmüş; çarpılmalıydı.'], [4 * H, null], [-2 * H, null]] : [[2 * H, '$x\\,dx = \\dfrac{1}{2}\\,du$; bu $\\dfrac{1}{2}$ hesaba katılmamış.'], [4 * H, '2 ile çarpılmış; bölünmeliydi.'], [val(rat(H, 2)), '2’ye iki kez bölünmüş.'], [-H, null]],
            first: `$u = ${inner}$ de; sınırlar ne olur?`, solution: [`$x = ${p}$ için $u = ${P}$, $x = ${q}$ için $u = ${Q}$; $x\\,dx = \\dfrac{1}{2}\\,du$.`, `$${L} = \\dfrac{1}{2}${I(P, Q, 'f(u)', 'u')}$.`, back ? `$${I(P, Q, 'f(u)', 'u')} = 2 \\cdot ${H < 0 ? `(${H})` : H} = ${2 * H}$.` : `$\\dfrac{1}{2} \\cdot ${H < 0 ? `(${2 * H})` : 2 * H} = ${H}$.`], data: { kind, p, q, m, back, V: back ? H : 2 * H },
          });
        }
        const [k, m, p, q, H, back] = until(rng, () => [pick(rng, [2, 2, 3, 4, 5]), pick(rng, [0, 0, 1, -1, 2, 3]), int(rng, -1, 3), int(rng, 1, 5), nz(rng, -8, 12), rng() < 0.35], ([x, , y, z, h]) => z > y && good(h, x * h, x * x * h, h + x)); const [P, Q] = [k * p + m, k * q + m]; const inner = lin(k, m); const L = I(p, q, `f(${inner})`); const R = I(P, Q, 'f(x)');
        return quiz(rng, {
          stem: back ? `$${L} = ${H}$ olduğuna göre, $${R}$ kaçtır?` : `$${R} = ${k * H}$ olduğuna göre, $${L}$ kaçtır?`, right: back ? k * H : H,
          wrong: back ? [[H, `Tabanlar ${k} kat genişledi; alan da ${k} kat olur.`], [val(rat(H, k)), `${k} sayısına bölünmüş; çarpılmalıydı.`], [k * k * H, null], [H + k, null]] : [[k * H, `Tabanların ${k} kat genişlediği hesaba katılmamış.`], [k * k * H, `${k} ile çarpılmış; bölünmeliydi.`], [H + k, null], [-H, null]],
          first: `$u = ${inner}$ de; sınırlar ${say(P)} ve ${say(Q)} olur.`, solution: [`$du = ${k}\\,dx$; $x = ${p}$ için $u = ${P}$, $x = ${q}$ için $u = ${Q}$.`, `$${L} = \\dfrac{1}{${k}}${I(P, Q, 'f(u)', 'u')}$.`, back ? `$${I(P, Q, 'f(u)', 'u')} = ${k} \\cdot ${H < 0 ? `(${H})` : H} = ${k * H}$.` : `$\\dfrac{${k * H}}{${k}} = ${H}$.`], data: { kind, k, m, p, q, back, V: back ? H : k * H },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'harfli', title: 'Sonucu verilmiş, içinde harf var', exam: 'AYT',
      see: 'Belirli integralin değeri yazılmış; içinde ya da sınırında $a$ gibi bir harf duruyor.',
      move: 'Harfi sayı gibi tut, integrali al, üst eksi alt yap. Geriye yalnız $a$’lı bir denklem kalır.',
      trap: 'Harfin tabanını unutmak: $\\int_1^3 a\\,dx = 2a$, $a$ değil.',
      make: (rng) => {
        const kind = pick(rng, ['poli', 'poli', 'carpim', 'sinir']);
        if (kind === 'sinir') {
          const [k, a] = until(rng, () => [nz(rng, -5, 7), int(rng, 2, 9)], ([x, y]) => y + x > 0); const V = a * a + k * a;
          return quiz(rng, {
            stem: `$a$ pozitif bir gerçel sayı olmak üzere $${I(0, 'a', `(${lin(2, k)})`)} = ${V}$ olduğuna göre, $a$ kaçtır?`, right: a, valid: (v) => v > 0,
            wrong: [[a + k, `Denklemin öbür kökü $${-(a + k)}$; işareti atılmış.`], [2 * a + k, 'Bu, integralin içinin $x = a$ için değeri.'], [a + 1, null], [a - 1, null], [a + 2, null]],
            first: 'Üst sınırı $a$ olarak yerine koy.', solution: [`$F(x) = ${poly([0, k, 1])}$: $F(a) - F(0) = a^2 ${k < 0 ? '-' : '+'} ${coef(Math.abs(k), 'a')} = ${V}$.`, `$(a - ${a})(a ${signed(a + k)}) = 0$ ve $a > 0$: $a = ${a}$.`], data: { kind, k, V },
          });
        }
        if (kind === 'carpim') {
          const [k, a] = until(rng, () => [pick(rng, [3, 6, 9, 12]), nz(rng, -9, 15)], ([x, y]) => (x / 3 + y) % 2 === 0); const V = (k / 3 + a) / 2;
          return quiz(rng, {
            stem: `$${I(0, 1, `(${k}x + a)(1 - x)`)} = ${V}$ olduğuna göre, $a$ kaçtır?`, right: a,
            wrong: [[val(rat(6 * V - k, 6)), '$a$’nın önündeki $\\dfrac{1}{2}$ hesaba katılmamış.'], [2 * V, `$x$’li terimlerden gelen ${say(rat(k, 6))} unutulmuş.`], [-a, 'İşaret hatası.'], [a + 2, null], [a - 2, null]],
            first: 'Parantezleri çarp; $a$’yı sayı gibi tut.', solution: [`$(${k}x + a)(1 - x) = -${k}x^2 + (${k} - a)x + a$.`, `$-${k / 3} + \\dfrac{${k} - a}{2} + a = \\dfrac{${k / 3} + a}{2}$.`, `$\\dfrac{${k / 3} + a}{2} = ${V}$, $a = ${a}$.`], data: { kind, k, V },
          });
        }
        const [p, q, a, two, b] = until(rng, () => [int(rng, -1, 2), int(rng, 1, 4), nz(rng, -6, 8), rng() < 0.6, int(rng, -5, 5)], ([x, y, , t]) => y > x && y * y - x * x + (t ? y - x : 0) !== 0); const [C, S, W] = [q ** 3 - p ** 3, q * q - p * p, q - p]; const mult = S + (two ? W : 0); const rest = two ? 0 : b * W; const V = C + a * mult + rest; const body = `3x^2 + 2ax ${two ? '+ a' : b ? signed(b) : ''}`.trim();
        return quiz(rng, {
          stem: `$${I(p, q, `(${body})`)} = ${V}$ olduğuna göre, $a$ kaçtır?`, right: a,
          wrong: [[-a, 'İşaret hatası.'], ...(two && S ? [[val(rat(V - C, S)), '$\\int a\\,dx = ax$ terimi unutulmuş.']] : []), [val(rat(V, mult)), '$3x^2$ teriminden gelen sayı çıkarılmamış.'], [a + 1, null], [a - 1, null], [a + 2, null]],
          first: '$a$’yı sayı gibi tut, integrali al.', solution: [`$F(x) = x^3 + ax^2${two ? ' + ax' : b ? ` ${b < 0 ? '-' : '+'} ${coef(Math.abs(b), 'x')}` : ''}$.`, `$F(${q}) - F(${p}) = ${C + rest} ${mult < 0 ? '-' : '+'} ${coef(Math.abs(mult), 'a')}$.`, `$${C + rest} ${mult < 0 ? '-' : '+'} ${coef(Math.abs(mult), 'a')} = ${V}$, $a = ${a}$.`], data: { kind, p, q, body, V },
        });
      },
    },
    {
      id: 'parcali', title: 'Mutlak değer ve parçalı fonksiyon', exam: 'AYT',
      see: 'İçeride $|x - 2|$ ya da kuralı bir noktada değişen fonksiyon var; o nokta **sınırların arasında**.',
      move: 'Aralığı kuralın değiştiği yerde ikiye böl. Her parçada kendi kuralını kullan, topla.',
      trap: 'Tek kuralla bütün aralığı hesaplamak. $|x - 2|$, 2’nin solunda $2 - x$ olur.',
      make: (rng) => {
        if (rng() < 0.5) {
          const [c, l, r] = until(rng, () => [nz(rng, -3, 5), int(rng, 1, 5), int(rng, 1, 5)], ([, x, y]) => x !== y); const [p, q] = [c - l, c + r]; const half = (n) => val(rat(n, 2));
          return quiz(rng, {
            stem: `$${I(p, q, `|${lin(1, -c)}|`)}$ kaçtır?`, right: half(l * l + r * r), valid: (v) => v > 0,
            wrong: [[half(Math.abs(r * r - l * l)), `$${lin(1, -c)}$ tek parça gibi integrallenmiş; ${say(c)} sayısının solunda ifade eksi.`], [l * l + r * r, 'Üçgen alanlarında 2’ye bölünmemiş.'], [half(r * r), `${say(p)} ile ${say(c)} arası unutulmuş.`], [half(l * l), `${say(c)} ile ${say(q)} arası unutulmuş.`], [half((l + r) ** 2), 'İki üçgen yerine tek büyük üçgen alınmış.']],
            first: `$${lin(1, -c)}$ nerede işaret değiştiriyor?`, solution: [`${say(c)} sayısının solunda $${lin(-1, c)}$, sağında $${lin(1, -c)}$.`, `Grafik iki dik üçgen: $\\dfrac{${l} \\cdot ${l}}{2} + \\dfrac{${r} \\cdot ${r}}{2} = ${tex(half(l * l + r * r))}$.`], data: { kind: 'mutlak', c, p, q },
          });
        }
        const [c, p, q, a, d, b, e] = until(rng, () => [int(rng, 0, 3), int(rng, -2, 1), int(rng, 2, 5), pick(rng, [1, 1, 2]), int(rng, -4, 5), int(rng, -3, 4), nz(rng, -6, 6)], ([x, y, z]) => y < x && z > x); const [F1, F2] = [[0, d, 0, a], [0, e, b]]; const D = (F, x, y) => polyAt(F, y) - polyAt(F, x); const [L, R] = [D(F1, p, c), D(F2, c, q)]; const [f1, f2] = [slopeOf(F1), slopeOf(F2)];
        return quiz(rng, {
          stem: `$f(x) = ${cases([[poly(f1), `x < ${c}`], [poly(f2), `x \\ge ${c}`]])}$ olduğuna göre, $${I(p, q, 'f(x)')}$ kaçtır?`, right: L + R,
          wrong: [[D(F1, p, q), `Yalnız üstteki kural kullanılmış; $x \\ge ${c}$ için kural değişiyor.`], [D(F2, p, q), `Yalnız alttaki kural kullanılmış; $x < ${c}$ için kural başka.`], [L - R, 'Parçalar çıkarılmış; toplanmalı.'], [L, 'İkinci parça unutulmuş.'], [R, 'İlk parça unutulmuş.']],
          first: `Aralığı $x = ${c}$ noktasında böl.`, solution: [`$${I(p, c, par(poly(f1)))} = ${polyAt(F1, c)} ${signed(-polyAt(F1, p))} = ${L}$.`, `$${I(c, q, par(poly(f2)))} = ${polyAt(F2, q)} ${signed(-polyAt(F2, c))} = ${R}$.`, `Toplam $${L} ${signed(R)} = ${L + R}$.`], data: { kind: 'parca', c, p, q, L: poly(f1), R: poly(f2) },
        });
      },
    },
    {
      id: 'x-li-ic', title: 'İçeride x² + k, dışarıda x', exam: 'AYT',
      see: 'Üslü ya da köklü ifadenin içi $x^2 + k$; dışarıda $x$ çarpanı hazır. Sınırlar sayı.',
      move: 'İçine $u$ de, sınırları da $u$’ya çevir. Sonunda $x$’e dönme.',
      trap: '$u$’ya geçip eski sınırları yerine koymak.',
      make: (rng) => {
        if (rng() < 0.45) {
          const [p, q, c, P, Q] = pick(rng, [[0, 4, 9, 3, 5], [0, 3, 16, 4, 5], [3, 5, -9, 0, 4], [4, 5, -16, 0, 3], [0, 8, 36, 6, 10], [0, 6, 64, 8, 10], [6, 10, -36, 0, 8], [1, 5, 11 - 11, 1, 5]].filter((r) => r[2])); const k = pick(rng, [1, 2, 3, 6]); const D = Q ** 3 - P ** 3; const R = (n, d = 1) => val(rat(n, d));
          return quiz(rng, {
            stem: `$${I(p, q, `${coef(k, 'x')}\\sqrt{x^2 ${signed(c)}}`)}$ kaçtır?`, right: R(k * D, 3), valid: (v) => v > 0,
            wrong: [[R(2 * k * D, 3), '$x\\,dx = \\dfrac{1}{2}\\,du$; bu $\\dfrac{1}{2}$ unutulmuş.'], [k * D, 'Yeni üsse, $\\dfrac{3}{2}$’ye bölünmemiş.'], [R(k * Q ** 3, 3), P ? 'Alt sınırın değeri çıkarılmamış.' : null], [R(k * (q ** 3 - p ** 3), 3), 'Sınırlar $u$’ya çevrilmemiş.'], [R(k * D, 6), null], [R(3 * k * D, 4), null]],
            first: `Kökün içine $u$ de: sınırlar ${P * P} ve ${Q * Q}.`, solution: [`$u = x^2 ${signed(c)}$, $x\\,dx = \\dfrac{1}{2}\\,du$; $x = ${p}$ için $u = ${P * P}$, $x = ${q}$ için $u = ${Q * Q}$.`, `$${lead(k, 2)}${I(P * P, Q * Q, 'u^{1/2}', 'u')} = ${gap(k, 3, Q, P, 3)} = ${tex(R(k * D, 3))}$.`], data: { src: `${k}x\\sqrt{x^2 ${signed(c)}}`, p, q },
          });
        }
        const [p, q, c, n, k] = until(rng, () => [int(rng, 0, 1), int(rng, 1, 3), nz(rng, -3, 3), int(rng, 1, 3), pick(rng, [1, 2, 2, 4])], ([x, y, z, m]) => y > x && Math.abs(y * y + z) ** (m + 1) <= 700 && Math.abs((y * y + z) ** (m + 1) - (x * x + z) ** (m + 1)) > 0); const N = n + 1; const [P, Q] = [p * p + c, q * q + c]; const D = Q ** N - P ** N; const R = (a, b = 1) => val(rat(a, b)); const pow = n === 1 ? '' : `^${n}`; const neg = (v) => (v < 0 ? `(${v})` : v);
        return quiz(rng, {
          stem: `$${I(p, q, `${coef(k, 'x')}(x^2 ${signed(c)})${pow}`)}$ kaçtır?`, right: R(k * D, 2 * N),
          wrong: [[R(k * (q ** N - p ** N), 2 * N), 'Sınırlar $u$’ya çevrilmemiş.'], [R(k * D, N), '$x\\,dx = \\dfrac{1}{2}\\,du$; bu $\\dfrac{1}{2}$ unutulmuş.'], [R(k * D, 2), `Yeni üsse, ${N} sayısına bölünmemiş.`], [R(k * (Q ** N + P ** N), 2 * N), 'Alt sınırın değeri çıkarılmalı.'], [R(-k * D, 2 * N), null], [R(k * D, 4 * N), null], [R(k * D + 2 * N, 2 * N), null]],
          first: 'Parantezin içine $u$ de; sınırları da çevir.', solution: [`$u = x^2 ${signed(c)}$, $x\\,dx = \\dfrac{1}{2}\\,du$; sınırlar ${say(P)} ve ${say(Q)}.`, `$${lead(k, 2)}${I(P, Q, n === 1 ? 'u' : `u^${n}`, 'u')} = ${gap(k, 2 * N, neg(Q), neg(P), N)} = ${tex(R(k * D, 2 * N))}$.`], data: { src: `${k}x(x^2 ${signed(c)})^${n}`, p, q },
        });
      },
    },
    {
      id: 'tek-cift', title: 'Simetrik aralık: tek mi, çift mi?', exam: 'AYT',
      see: 'Sınırlar $-a$ ile $a$; fonksiyonun **tek** ya da **çift** olduğu söylenmiş veya görülüyor.',
      move: 'Tek fonksiyonun integrali 0. Çift fonksiyonunki, 0’dan $a$’ya olanın 2 katı.',
      trap: 'Simetrik aralığı görünce hep 0 yazmak. Çift fonksiyonda iki yan birbirini götürmez.',
      make: (rng) => {
        const kind = pick(rng, ['ikisi', 'poli', 'kay']);
        if (kind === 'kay') {
          const [a, b, V, odd] = until(rng, () => [int(rng, 1, 4), int(rng, 3, 9), nz(rng, -9, 12), rng() < 0.6], ([x, y]) => y > x + 1); const W = until(rng, () => nz(rng, -6, 9), (x) => x !== V && x !== -V && 2 * x !== -V && V + 2 * x !== 0);
          return quiz(rng, odd ? {
            stem: `$f$, gerçel sayılarda sürekli bir **tek** fonksiyondur. $${I(a, b, 'f(x)')} = ${V}$ olduğuna göre, $${I(-a, b, 'f(x)')}$ kaçtır?`, right: V,
            wrong: [[2 * V, 'İki kat alınmış; o kural çift fonksiyon içindir.'], [0, `Yalnız $-${a}$ ile $${a}$ arası 0 eder; ${a} ile ${b} arası kalır.`], [-V, 'İşaret ters alınmış.'], [V + a, null], [V - a, null]],
            first: `Aralığı $x = ${a}$ noktasında böl.`, solution: [`$${I(-a, a, 'f(x)')} = 0$: tek fonksiyonda iki yan birbirini götürür.`, `$${I(-a, b, 'f(x)')} = 0 ${signed(V)} = ${V}$.`], data: { kind, odd, a, b, V },
          } : {
            stem: `$f$, gerçel sayılarda sürekli bir **çift** fonksiyondur. $${I(0, a, 'f(x)')} = ${W}$ ve $${I(a, b, 'f(x)')} = ${V}$ olduğuna göre, $${I(-a, b, 'f(x)')}$ kaçtır?`, right: 2 * W + V,
            wrong: [[V, `$-${a}$ ile $${a}$ arası 0 sayılmış; o kural tek fonksiyon içindir.`], [W + V, `$-${a}$ ile 0 arası unutulmuş.`], [2 * (W + V), `${a} ile ${b} arası da iki katına çıkarılmış.`], [2 * W, `${a} ile ${b} arası eklenmemiş.`]],
            first: `$-${a}$ ile 0 arası, 0 ile $${a}$ arasının aynası.`, solution: [`$${I(-a, a, 'f(x)')} = 2 \\cdot ${W < 0 ? `(${W})` : W} = ${2 * W}$.`, `$${2 * W} ${signed(V)} = ${2 * W + V}$.`], data: { kind, odd, a, b, V, W },
          });
        }
        if (kind === 'poli') {
          const [a, c3, q, c1, s] = until(rng, () => [int(rng, 1, 3), nz(rng, -5, 5), nz(rng, -3, 4), nz(rng, -7, 7), nz(rng, -6, 6)], ([x, , y, , z]) => good(2 * y * x ** 3 + 2 * z * x, 0, y * x ** 3 + z * x, 2 * y * x ** 3)); const right = 2 * q * a ** 3 + 2 * s * a; const full = [s, c1, 3 * q, c3];
          return quiz(rng, {
            stem: `$${I(-a, a, `(${poly(full)})`)}$ kaçtır?`, right,
            wrong: [[0, 'Yalnız $x^3$ ve $x$’li terimler 0 verir; $x^2$’li terim ve sabit kalır.'], [right / 2, `Yalnız 0 ile ${a} arası alınmış.`], [2 * q * a ** 3, `Sabit terim ${say(s)} unutulmuş.`], [2 * s * a, '$x^2$’li terim unutulmuş.']],
            first: 'Tek üslü terimleri sil; simetrik aralıkta 0 verirler.', solution: [`$${poly([0, c1, 0, c3])}$ tek: integrali 0.`, `$2 \\cdot ${I(0, a, `(${poly([s, 0, 3 * q])})`)} = 2 \\cdot (${q * a ** 3} ${signed(s * a)}) = ${right}$.`], data: { kind, a, src: poly(full) },
          });
        }
        const [a, G, m, n, k] = until(rng, () => [int(rng, 1, 5), nz(rng, -6, 9), pick(rng, [1, 2, 3, 5]), pick(rng, [1, 2, 3]), nz(rng, -4, 5)], ([x, g, , t, c]) => good(2 * t * g + 2 * c * x, t * g + c * x, 2 * t * g + c, 2 * t * g, 2 * c * x)); const right = 2 * n * G + 2 * k * a;
        return quiz(rng, {
          stem: `Gerçel sayılarda sürekli $f$ **tek**, $g$ **çift** fonksiyondur. $${I(0, a, 'g(x)')} = ${G}$ olduğuna göre, $${I(-a, a, `(${coef(m, 'f(x)')} + ${coef(n, 'g(x)')} ${signed(k)})`)}$ kaçtır?`, right,
          wrong: [[n * G + k * a, 'Yalnız aralığın sağ yarısı alınmış.'], [2 * n * G + k, `Sabit sayı ${say(k)} tabanla, ${2 * a} ile çarpılmamış.`], [2 * n * G, `Sabit sayı ${say(k)} unutulmuş.`], [2 * k * a, 'Çift fonksiyonun integrali 0 sayılmış; o kural tek fonksiyon içindir.']],
          first: 'Üç terimi ayır: tek, çift, sabit.', solution: [`$f$ tek: $${I(-a, a, 'f(x)')} = 0$.`, `$g$ çift: $${I(-a, a, 'g(x)')} = 2 \\cdot ${G < 0 ? `(${G})` : G} = ${2 * G}$. Sabit: $${k} \\cdot ${2 * a} = ${2 * a * k}$.`, `$0 ${signed(2 * n * G)} ${signed(2 * a * k)} = ${right}$.`], data: { kind, a, G, m, n, k },
        });
      },
    },
    {
      id: 'sabit-ekle', title: 'f’nin integrali verilmiş, 2f(x) + 3 soruluyor', exam: 'AYT',
      see: '$\\int_a^b f(x)\\,dx$ biliniyor; aynı aralıkta $2f(x) + 3$ gibi bir ifade soruluyor ya da tersi.',
      move: 'Terim terim ayır. Sabit sayının integrali: sayı × aralığın uzunluğu.',
      trap: 'Sona yalnız 3 eklemek. 3, boyu 3 olan bir dikdörtgendir; tabanla çarpılır.',
      make: (rng) => {
        const kind = pick(rng, ['ileri', 'geri', 'xli']);
        const [p, q, m, k, F] = until(rng, () => [int(rng, -3, 3), int(rng, 2, 7), pick(rng, [2, 3, 4, 5]), nz(rng, -5, 6), nz(rng, -7, 12)], ([x, y, t, c, f]) => y - x >= 2 && good(t * f + c * (y - x), t * f + c, f + c * (y - x), t * f, t * (f + c)) && (kind !== 'xli' || y * y - x * x !== 0)); const w = q - p; const G = m * F + k * w;
        if (kind === 'geri') return quiz(rng, {
          stem: `$${I(p, q, `(${m}f(x) ${signed(k)})`)} = ${G}$ olduğuna göre, $${I(p, q, 'f(x)')}$ kaçtır?`, right: F,
          wrong: [[val(rat(G - k, m)), `Sabit sayı ${say(k)} tabanla, ${w} ile çarpılmamış.`], [m * F, `${m} sayısına bölünmemiş.`], [val(rat(G, m)), `Sabit terimin integrali (${say(k * w)}) çıkarılmamış.`], [-F, null], [F + 1, null]],
          first: `Önce sabit terimin integralini çıkar: $${k} \\cdot ${w}$.`, solution: [`$${m}${I(p, q, 'f(x)')} ${signed(k * w)} = ${G}$.`, `$${m}${I(p, q, 'f(x)')} = ${m * F}$, integral ${say(F)}.`], data: { kind, p, q, m, k, G },
        });
        if (kind === 'xli') { const S = q * q - p * p; const right = F + S; return quiz(rng, {
          stem: `$${I(p, q, 'f(x)')} = ${F}$ olduğuna göre, $${I(p, q, '(f(x) + 2x)')}$ kaçtır?`, right,
          wrong: [[F + 2 * w, '$2x$ sabit sayı gibi tabanla çarpılmış; onun integrali $x^2$.'], [F + 2 * q, '$2x$ yerine yalnız üst sınır konmuş.'], [F + q * q + p * p, '$x^2$ için alt sınırın değeri çıkarılmalı.'], [F - S, null], [F + 2 * S, null]],
          first: 'İki terimi ayır.', solution: [`$${I(p, q, '2x')} = ${q}^2 - ${p < 0 ? `(${p})` : p}^2 = ${S}$.`, `$${F} ${signed(S)} = ${right}$.`], data: { kind, p, q, F },
        }); }
        return quiz(rng, {
          stem: `$${I(p, q, 'f(x)')} = ${F}$ olduğuna göre, $${I(p, q, `(${m}f(x) ${signed(k)})`)}$ kaçtır?`, right: G,
          wrong: [[m * F + k, `Sabit sayı ${say(k)} tabanla, ${w} ile çarpılmamış.`], [F + k * w, `${m} ile çarpılmamış.`], [m * F, 'Sabit terim unutulmuş.'], [m * (F + k), null]],
          first: 'İki terimi ayır.', solution: [`$${m} \\cdot ${F < 0 ? `(${F})` : F} = ${m * F}$.`, `Sabit: boy ${say(k)}, taban $${q} ${signed(-p)} = ${w}$; $${k} \\cdot ${w} = ${k * w}$.`, `$${m * F} ${signed(k * w)} = ${G}$.`], data: { kind, p, q, m, k, F },
        });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0247', stop: 'serit', first: '$f$ artan: her parçada en alçak boy solda, en yüksek boy sağda.', steps: ['Sol uçlarla $1 \\cdot 2 + 1 \\cdot 3 = 5$, sağ uçlarla $1 \\cdot 3 + 1 \\cdot 4 = 7$.', 'İntegral 5 ile 7 arasında.', 'Şıklarda bu aralıkta yalnız 6 var.'] },
    { code: 'AYT_Sayisal-0261', stop: 'serit', first: 'Her ifade bir dikdörtgen toplamı. Boylar sol uçtan mı, sağ uçtan mı alınmış?', steps: ['I: tek dikdörtgen, sağ uç. II: tabanı 3 olan iki dikdörtgen, sağ uçlar. $f$ artan olduğundan ikisi de taşar; alan bunlardan küçük.', 'III: tabanı 2 olan üç dikdörtgen, sol uçlar. Eğrinin altında kalır; alan bundan büyük.', 'I ve II.'] },
    { code: 'AYT_Sayisal-0253', stop: 'birikim', first: "$f(6) = f(0) + \\int_0^6 f'(x)\\,dx$. Alanları işaretiyle topla.", steps: ['0–3: $2 \\cdot 3 = 6$. 3–4: $-3 \\cdot 1 = -3$. 4–6: $c \\cdot 2 = 2c$.', '$f(6) = 5 + 6 - 3 + 2c = 8 + 2c$.', '$0 < c < 2$ olduğundan $8 < f(6) < 12$. Şıklarda yalnız 10,1 uyuyor.'] },
    { code: 'AYT_Sayisal-0255', stop: 'birikim', first: '$f(0) = -\\dfrac{1}{2}$’den başla. Her bölgede $f$, alan kadar artar ya da azalır.', steps: ['Bölgelerin sonunda $f$ değerleri: $\\dfrac{5}{2}$, $\\dfrac{1}{2}$, $\\dfrac{5}{2}$, $-\\dfrac{3}{2}$, $\\dfrac{7}{2}$.', '$f$ her bölgede yalnız artıyor ya da yalnız azalıyor. İşaret 1., 4. ve 5. bölgede değişiyor.', '3 kök.'] },
    { code: 'AYT_Sayisal-0263', stop: 'isaret', first: 'Üstteki alana $P$, alttakine $N$ de: $P + N = 20$, $P - N = 8$.', steps: ['$P = 14$, $N = 6$. Alttaki parça $a$ ile $b$ arasında: $\\int_a^b f(x)\\,dx = -6$.', '$u = 2x$: sınırlar $\\dfrac{a}{2}$ ve $\\dfrac{b}{2}$ yerine $a$ ve $b$ olur.', '$\\dfrac{1}{2}\\int_a^b f(u)\\,du = \\dfrac{1}{2} \\cdot (-6) = -3$.'] },
    { code: 'AYT_Sayisal-0268', stop: 'isaret', first: 'Üç integrali de $A$, $B$, $C$, $D$ alanlarıyla yaz.', steps: ['$A + B + C + D = (A - B - C + D) + 2(D - C)$.', 'Düzenle: $2B + 4C = 2D$, yani $D = B + 2C$.', '$\\int_{-m}^{m} f(x)\\,dx = A - B - C + D = A + C$.'] },
    { code: 'AYT_Sayisal-0256', stop: 'bolme', first: 'Süreklilikten $x = 2$ için iki kural eşit. Sonra iki yandan ortak $[2, 4]$ parçasını sil.', steps: ['$6 - 6 = 2a - b$, $b = 2a$.', 'Ortak parça silinince $\\int_0^2 f(x)\\,dx = \\int_4^6 f(x)\\,dx$.', 'Sol yan $12 - 4 = 8$. Sağ yan $\\int_4^6 (ax - 2a)\\,dx = 10a - 4a = 6a$.', '$a = \\dfrac{4}{3}$, $b = \\dfrac{8}{3}$, $a + b = 4$.'] },
    { code: 'AYT_Sayisal-0267', stop: 'bolme', first: '$\\int_0^2 f(x)\\,dx = \\int_0^4 f(x)\\,dx - \\int_2^4 f(x)\\,dx$. İkisini ayrı ayrı bul.', steps: ['$u = 2x + 2$: $\\int_{-1}^{1} f(2x + 2)\\,dx = \\dfrac{1}{2}\\int_0^4 f(u)\\,du = 18$; $\\int_0^4 f(x)\\,dx = 36$.', '$\\int_2^4 (2f(x) + 2)\\,dx = 2\\int_2^4 f(x)\\,dx + 4 = 18$; $\\int_2^4 f(x)\\,dx = 7$.', '$36 - 7 = 29$.'] },
    { code: 'AYT_Sayisal-0251', stop: 'degisken', first: '$u = 2x$: sınırlar 1 ve 4 yerine 2 ve 8 olur.', steps: ['$\\int_1^4 f(2x)\\,dx = \\dfrac{1}{2}\\int_2^8 f(u)\\,du = 28$; $\\int_2^8 f(x)\\,dx = 56$.', 'Mavi alan eksi sarı alan: $\\int_2^8 (f(x) - c)\\,dx = 56 - 6c = 2$.', '$c = 9$.'] },
    { code: 'AYT_Sayisal-0260', stop: 'degisken', first: '$u = x^2 - 2$: $x = 0$ için $u = -2$, $x = 2$ için $u = 2$.', steps: ['$x\\,dx = \\dfrac{1}{2}\\,du$: $\\dfrac{1}{2}\\int_{-2}^{2} f(u)\\,du = 9$; $\\int_{-2}^{2} f(x)\\,dx = 18$.', 'Bölgelere ayır: $5 + \\int_{-1}^{0} f(x)\\,dx + 6 - 1 = 18$.', '$\\int_{-1}^{0} f(x)\\,dx = 8$.'] },
    { code: 'AYT_Sayisal-0270', first: '$u = 2x$ de; sonra yeni aralığı birer birimlik parçalara böl.', steps: ['$\\int_{-1}^{1} f(2x)\\,dx = \\dfrac{1}{2}\\int_{-2}^{2} f(u)\\,du$.', 'Parçalar $a = -2, -1, 0, 1$ için: $4 + 1 + 0 + 1 = 6$.', '$\\dfrac{1}{2} \\cdot 6 = 3$.'] },
    { code: 'AYT_Sayisal-0262', first: 'Kökün içine $u$ de. $(x + 2)$, içinin türevinin yarısı.', steps: ['$u = x^2 + 4x - 4$, $du = 2(x + 2)\\,dx$; sınırlar 1 ve 8.', '$\\dfrac{1}{2}\\int_1^8 u^{1/3}\\,du = \\dfrac{1}{2} \\cdot \\dfrac{3}{4}\\left(8^{4/3} - 1\\right)$.', '$8^{4/3} = 16$: $\\dfrac{3}{8} \\cdot 15 = \\dfrac{45}{8}$.'] },
    { code: 'AYT_Sayisal-0258', first: '$a$’yı sayı gibi tut, integrali al.', steps: ['$F(x) = x^3 + ax^2 + ax$.', '$F(3) - F(1) = (27 + 12a) - (1 + 2a) = 26 + 10a$.', '$26 + 10a = 56$, $a = 3$.'] },
    { code: 'AYT_Sayisal-0266', first: '$a$ ve $\\sqrt{a}$ sabit sayı; integralin dışına çıkar.', steps: ['$a\\int_1^4 \\sqrt{x}\\,dx = a \\cdot \\dfrac{2}{3}(8 - 1) = \\dfrac{14a}{3}$ ve $\\sqrt{a}\\int_1^4 x\\,dx = \\dfrac{15\\sqrt{a}}{2}$.', '$\\dfrac{14a}{3} + \\dfrac{15\\sqrt{a}}{2} = \\dfrac{59a}{3}$, buradan $\\dfrac{15\\sqrt{a}}{2} = 15a$.', '$\\sqrt{a} = 2a$ ve $a > 0$: $a = \\dfrac{1}{4}$.'] },
    { code: 'AYT_Sayisal-0269', first: 'Parantezleri çarp; $a$’yı sayı gibi tut.', steps: ['$(3x + a)(1 - x) = -3x^2 + (3 - a)x + a$.', '$-1 + \\dfrac{3 - a}{2} + a = \\dfrac{1 + a}{2}$.', '$\\dfrac{1 + a}{2} = 17$, $a = 33$.'] },
  ],
};
