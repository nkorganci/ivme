import { coef, int, numeric, pick, plug, poly, polyAt, quiz, range, rat, say, shuffle, signed, tex, until } from '../make.js';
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
/** Çıkarılan sayı: 3 → “- 3”, −3 → “+ 3”, 0 → “- 0”. */
const minus = (v) => (v < 0 ? `+ ${-v}` : `- ${v}`);
const good = (...list) => new Set(list).size === list.length;
const nz = (rng, lo, hi) => until(rng, () => int(rng, lo, hi), Boolean);
/** Belirli integral yazısı: I(0, 2, 'f(x)') → \int_{0}^{2} f(x)\,dx. */
export const I = (a, b, body, v = 'x') => `\\int_{${a}}^{${b}} ${body}\\,d${v}`;
/** Birden çok terimli ya da eksiyle başlayan ifadeyi parantez içinde yazar. */
const par = (t) => (/ [+-] /.test(t) || t.startsWith('-') ? `(${t})` : t);
const ends = (F, p, q) => `$F(${q}) = ${plug(F, q)}$ ve $F(${p}) = ${plug(F, p)}$.`;
/** Alanları tam ölçekli üç tepe: kökler 1, 3, 5, 7; alanlar A, ilk işaret s. */
const lobes = (A, s, name = 'f') => {
  const X = [1, 3, 5, 7]; const H = A.map((v) => (Math.PI * v) / 4); const top = Math.max(...H); const sg = [s, -s, s];
  return {
    x: [-0.7, 7.9], y: [-1.3 * top, 1.3 * top], xTickStep: 100, yTickStep: 1000, grid: false, xLabel: 'x', yLabel: name, height: 290,
    items: [...A.map((_, i) => ({ type: 'area', f: (x) => sg[i] * H[i] * Math.sin((Math.PI * (x - X[i])) / 2), from: X[i], to: X[i + 1], color: sg[i] > 0 ? 'green' : 'red', opacity: 0.2 })), ...A.map((_, i) => ({ type: 'fn', f: (x) => sg[i] * H[i] * Math.sin((Math.PI * (x - X[i])) / 2), domain: [X[i], X[i + 1]], color: 'blue', width: 3.4 })),
      ...A.map((v, i) => ({ type: 'text', x: X[i] + 1, y: sg[i] * H[i] * 0.42, text: String(v), anchor: 'middle', dy: 5 })),
      ...['a', 'b', 'c', 'd'].map((t, i) => ({ type: 'text', x: X[i], y: 0, text: t, anchor: i % 3 ? 'start' : 'middle', dx: i % 3 ? 7 : 0, dy: (i === 3 ? sg[2] : sg[i]) > 0 ? 18 : -8 }))],
    ariaLabel: `${name} grafiği x eksenini a, b, c, d noktalarında kesiyor. Bölgelerin alanları soldan sağa ${A.map((v, i) => `${v} (${sg[i] > 0 ? 'üstte' : 'altta'})`).join(', ')}`,
  };
};

/** Uçları ve dönüş noktaları verilen yumuşak eğri: her parça yarım kosinüs dalgası. */
const arcs = (P) => {
  const [X, Y] = [P.map((p) => p[0]), P.map((p) => p[1])];
  return {
    x: [Math.min(0, X[0]) - 0.7, Math.max(0, X.at(-1)) + 0.8], y: [Math.min(0, ...Y) - 1, Math.max(0, ...Y) + 1.2], xTickStep: 1, yTickStep: 1, xLabel: 'x', yLabel: 'f', height: 320,
    items: [...P.slice(1).map(([x, y], i) => { const [u, v] = P[i]; return { type: 'fn', f: (t) => (v + y) / 2 - ((y - v) / 2) * Math.cos((Math.PI * (t - u)) / (x - u)), domain: [u, x], color: 'blue', width: 3.6 }; }), ...P.map(([x, y]) => ({ type: 'point', x, y, color: 'navy', r: 5 }))],
    ariaLabel: `f grafiği; işaretli noktalar: ${P.map(([x, y]) => `x = ${say(x)} için ${say(y)}`).join('; ')}`,
  };
};
/** y = c doğrusunun üstünde ve altında, alanları tam ölçekli üç tepe; ilk tepenin yönü s. */
const around = (A, s, c, x0, w, labels, name) => {
  const t = w / 3; const H = A.map((v) => (Math.PI * v) / (2 * t)); const X = range(0, 3).map((i) => x0 + i * t); const q = x0 + w; const sg = [s, -s, s]; const f = (i) => (x) => c + sg[i] * H[i] * Math.sin((Math.PI * (x - X[i])) / t); const top = c + Math.max(...H.filter((_, i) => sg[i] > 0)); const crowded = X.slice(0, 3).some((x, i) => sg[i] > 0 && Math.abs(x + t / 2 - 0.6) < 1.3);
  return {
    x: [Math.min(0, x0) - 0.9, Math.max(0, q) + 1.6], y: [-1.5, top + (crowded ? 3.2 : 1.4)], xTickStep: 100, yTickStep: 1000, grid: false, xLabel: 'x', yLabel: 'f', height: 320,
    items: [...A.map((_, i) => ({ type: 'area', f: f(i), base: () => c, from: X[i], to: X[i + 1], color: sg[i] > 0 ? 'green' : 'red', opacity: 0.22 })), ...[x0, q].map((x) => ({ type: 'segment', from: [x, 0], to: [x, c], color: 'line', width: 1.6, dashed: true })), { type: 'hline', y: c, color: 'navy', width: 2.2 }, ...A.map((_, i) => ({ type: 'fn', f: f(i), domain: [X[i], X[i + 1]], color: 'blue', width: 3.4 })),
      ...labels.map((v, i) => ({ type: 'text', x: X[i] + t / 2, y: c + sg[i] * H[i], text: v, anchor: 'middle', dy: sg[i] > 0 ? -7 : 18 })), ...[x0, q].map((x) => ({ type: 'text', x, y: 0, text: say(x), anchor: 'middle', dy: 18 })), { type: 'text', x: q, y: c, text: `y = ${name}`, anchor: 'start', dx: 7, dy: -7 }],
    ariaLabel: `f grafiği, x = ${say(x0)} ile x = ${say(q)} arasında y = ${name} doğrusunu üç kez kesiyor. Bölgelerin alanları soldan sağa ${labels.map((v, i) => `${v === '?' ? 'bilinmiyor' : v} (doğrunun ${sg[i] > 0 ? 'üstünde' : 'altında'})`).join(', ')}`,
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
    altust: { title: 'Alt, orta ve üst toplam', initial: { n: 4, m: 'alt' } },
    arada: { title: 'Eğriyi bük: alan nereye kadar gider?', initial: { b: 0 }, smooth: ['b'] },
    hedef: { title: 'Harfin eklediği dikdörtgen', initial: { a: 0 }, smooth: ['a'] },
    yuruyus: { title: 'Grafikte yürü: fark mı, yol mu?', initial: { x: 2, m: 0 }, smooth: ['x'] },
    selale: { title: 'Alan gelir, yükseklik değişir', initial: { x: 3, b: 2 }, smooth: ['x', 'b'] },
    egimfark: { title: 'İki teğetin eğim farkı', initial: { a: 0, b: 2 }, smooth: ['a', 'b'] },
    trapez: { title: 'x gider, f’nin uçları kalır', initial: { k: 0, p: 1, q: 3 }, smooth: ['p', 'q'] },
    cerceve: { title: 'Büyük dikdörtgen eksi küçük', initial: { m: 0, b: 4 }, smooth: ['b'] },
    ayar: { title: 'Kuralın içindeki sayıyı bul', initial: { A: 1 }, smooth: ['A'] },
    bolge: { title: 'İleri git, geri dön', initial: { p: 9, n: 4 } },
    sekil: { title: 'Grafiği şekillere ayır', initial: { k: 1 } },
    kirik: { title: 'Kural nerede değişiyor?', initial: { a: 0, b: 4, g: 'iki' }, smooth: ['a', 'b'] },
    vsekil: { title: 'Mutlak değerin iki yanı', initial: { k: 0, c: 1 }, smooth: ['c'] },
    cember: { title: 'Kökün altındaki çember', initial: { m: 0 } },
    seviye: { title: 'Doğrunun üstü ve altı', initial: { c: 1 }, smooth: ['c'] },
    istif: { title: 'Katları üst üste koy', initial: { k: 0, n: 1 } },
    katla: { title: 'Ortadan katla', initial: { g: 0, k: 0 } },
    yarim: { title: 'Aynadaki boyla 1’e tamamla', initial: { k: 0, x: 1 }, smooth: ['x'] },
    tasi: { title: 'İçeri hep 2’den 6’ya girer', initial: { t: 1, u: 4 }, smooth: ['u'] },
    ikicetvel: { title: 'Sınırların karşılığı', initial: { k: 0, p: 1, q: 3 } },
    donustur: { title: 'Aynı alan, daha kolay şekil', initial: { x: 1 }, smooth: ['x'] },
    bilet: { title: 'Dört kalemi de çevir', initial: { a: 0, b: 0, c: 0, d: 0 } },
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
        { say: '30 parça: yaklaşık 8,56 ile 9,46. Parçalar inceldikçe iki toplam da **9**’a yaklaşıyor.', set: { n: 30 } },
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
          first: `$u = ${inner}$ de; sınırlar ${say(P)} ve ${say(Q)} olur.`, solution: [`$du = ${k}\\,dx$; $x = ${p}$ için $u = ${P}$, $x = ${q}$ için $u = ${Q}$.`, `$${L} = \\dfrac{1}{${k}}${I(P, Q, 'f(u)', 'u')}$.`, back ? `$${I(P, Q, 'f(u)', 'u')} = ${k} \\cdot ${H < 0 ? `(${H})` : H} = ${k * H}$.` : `$${H < 0 ? '-' : ''}\\dfrac{${Math.abs(k * H)}}{${k}} = ${H}$.`], data: { kind, k, m, p, q, back, V: back ? H : k * H },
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
      id: 'parcali', title: 'Parçalı fonksiyonun integrali', exam: 'AYT',
      see: 'Fonksiyonun kuralı bir noktada **değişiyor** ve o nokta sınırların arasında. Bazen $f(x)$ değil, $f(x + 2)$ soruluyor.',
      move: 'Aralığı kuralın değiştiği yerde ikiye böl. Her parçada kendi kuralını kullan, topla.',
      trap: 'Tek kuralla bütün aralığı hesaplamak. İçeride $x + 2$ varsa önce sınırları kaydır, sonra böl.',
      make: (rng) => {
        const kind = pick(rng, ['parca', 'parca', 'kaydir', 'harf']);
        const [c, p, q, a, d, b, e] = until(rng, () => [int(rng, 0, 3), int(rng, -2, 1), int(rng, 2, 5), pick(rng, [1, 1, 2]), int(rng, -4, 5), int(rng, -3, 4), nz(rng, -6, 6)], ([x, y, z, , t, , w]) => y < x && z > x && t !== w); const [F1, F2] = [[0, d, 0, a], [0, e, b]]; const D = (F, x, y) => polyAt(F, y) - polyAt(F, x); const [L, R] = [D(F1, p, c), D(F2, c, q)]; const [f1, f2] = [slopeOf(F1), slopeOf(F2)]; const rule = (r1, r2) => cases([[r1, `x < ${c}`], [r2, `x \\ge ${c}`]]);
        const halves = [`$${I(p, c, par(poly(f1)))} = ${polyAt(F1, c)} ${signed(-polyAt(F1, p))} = ${L}$.`, `$${I(c, q, par(poly(f2)))} = ${polyAt(F2, q)} ${signed(-polyAt(F2, c))} = ${R}$.`];
        if (kind === 'harf') {
          const V = L + R; const n = q - c; const K = D([0, 0, b], c, q); const second = b ? `${lin(2 * b, 0)} + a` : 'a';
          return quiz(rng, {
            stem: `$f(x) = ${rule(poly(f1), second)}$ ve $${I(p, q, 'f(x)')} = ${V}$ olduğuna göre, $a$ kaçtır?`, right: e,
            wrong: [[val(rat(V - K, n)), L ? 'İlk parçanın integrali hesaba katılmamış.' : null], [V - L - K, n > 1 ? `$a$ sabit bir boy; taban ${n} birim, integrali $${n}a$ olur.` : null], [-e, 'İşaret hatası.'], [val(rat(V - L, n)), b ? `$${lin(2 * b, 0)}$ teriminin integrali unutulmuş.` : null], [e + 1, null], [e - 1, null], [e + 2, null]],
            first: `Aralığı $x = ${c}$ noktasında böl; yalnız ikinci parçada $a$ var.`, solution: [halves[0], `$${I(c, q, par(second))} = ${b ? `${K} + ` : ''}${coef(n, 'a')}$.`, `$${L} ${b ? `${signed(K)} ` : ''}+ ${coef(n, 'a')} = ${V}$, $a = ${e}$.`], data: { kind, c, p, q, L: poly(f1), R: second, V },
          });
        }
        const m = kind === 'kaydir' ? nz(rng, -3, 3) : 0; const inner = lin(1, m); const [x0, x1] = [p - m, q - m]; const raw = c > x0 && c < x1 ? D(F1, x0, c) + D(F2, c, x1) : D(c >= x1 ? F1 : F2, x0, x1);
        return quiz(rng, {
          stem: `$f(x) = ${rule(poly(f1), poly(f2))}$ olduğuna göre, $${I(x0, x1, `f(${inner})`)}$ kaçtır?`, right: L + R,
          wrong: [...(m ? [[raw, `Sınırlar olduğu gibi kullanılmış: $x = ${x0}$ için $f$’nin içine ${say(p)} girer.`]] : []), [D(F1, p, q), `Yalnız üstteki kural kullanılmış; $x \\ge ${c}$ için kural değişiyor.`], [D(F2, p, q), `Yalnız alttaki kural kullanılmış; $x < ${c}$ için kural başka.`], [L - R, 'Parçalar çıkarılmış; toplanmalı.'], [L, 'İkinci parça unutulmuş.'], [R, 'İlk parça unutulmuş.']],
          first: m ? `$u = ${inner}$: sınırlar ${say(p)} ve ${say(q)} olur. Kural nerede değişiyor?` : `Aralığı $x = ${c}$ noktasında böl.`, solution: [...(m ? [`$u = ${inner}$, $du = dx$: soru $${I(p, q, 'f(u)', 'u')}$ oldu.`] : []), ...(m ? halves.map((t) => t.replace(/x/g, 'u')) : halves), `Toplam $${L} ${signed(R)} = ${L + R}$.`], data: { kind, c, p, q, L: poly(f1), R: poly(f2), m },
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
          const [p, q, c, P, Q] = pick(rng, [[0, 4, 9, 3, 5], [0, 3, 16, 4, 5], [3, 5, -9, 0, 4], [4, 5, -16, 0, 3], [1, 4, 48, 7, 8], [1, 5, 24, 5, 7]]); const k = pick(rng, [1, 2, 3, 6]); const D = Q ** 3 - P ** 3; const R = (n, d = 1) => val(rat(n, d));
          return quiz(rng, {
            stem: `$${I(p, q, `${coef(k, 'x')}\\sqrt{x^2 ${signed(c)}}`)}$ kaçtır?`, right: R(k * D, 3), valid: (v) => v > 0,
            wrong: [[R(2 * k * D, 3), '$x\\,dx = \\dfrac{1}{2}\\,du$; bu $\\dfrac{1}{2}$ unutulmuş.'], [k * D, 'Yeni üsse, $\\dfrac{3}{2}$’ye bölünmemiş.'], [R(k * Q ** 3, 3), P ? 'Alt sınırın değeri çıkarılmamış.' : null], [R(k * (q ** 3 - p ** 3), 3), 'Sınırlar $u$’ya çevrilmemiş.'], [R(k * D, 6), null], [R(3 * k * D, 4), null]],
            first: `Kökün içine $u$ de: sınırlar ${P * P} ve ${Q * Q}.`, solution: [`$u = x^2 ${signed(c)}$, $x\\,dx = \\dfrac{1}{2}\\,du$; $x = ${p}$ için $u = ${P * P}$, $x = ${q}$ için $u = ${Q * Q}$.`, `$${lead(k, 2)}${I(P * P, Q * Q, 'u^{1/2}', 'u')} = ${gap(k, 3, Q, P, 3)} = ${tex(R(k * D, 3))}$.`], data: { src: `${k}x\\sqrt{x^2 ${signed(c)}}`, p, q },
          });
        }
        const [p, q, c, n, k] = until(rng, () => [int(rng, 0, 1), int(rng, 1, 3), nz(rng, -3, 3), int(rng, 1, 3), pick(rng, [1, 2, 2, 4])], ([x, y, z, m]) => y > x && Math.abs(y * y + z) ** (m + 1) <= 700 && Math.abs((y * y + z) ** (m + 1) - (x * x + z) ** (m + 1)) > 0); const N = n + 1; const [P, Q] = [p * p + c, q * q + c]; const D = Q ** N - P ** N; const R = (a, b = 1) => val(rat(a, b)); const pow = n === 1 ? '' : `^${n}`; const neg = (v) => (v < 0 ? `(${v})` : v);
        return quiz(rng, {
          stem: `$${I(p, q, `${coef(k, 'x')}(x^2 ${signed(c)})${pow}`)}$ kaçtır?`, right: R(k * D, 2 * N),
          wrong: [[R(k * (q ** N - p ** N), 2 * N), 'Sınırlar $u$’ya çevrilmemiş.'], [R(k * D, N), '$x\\,dx = \\dfrac{1}{2}\\,du$; bu $\\dfrac{1}{2}$ unutulmuş.'], [R(k * D, 2), `Yeni üsse, ${N} sayısına bölünmemiş.`], [R(k * (Q ** N + P ** N), 2 * N), 'Alt sınırın değeri çıkarılmalı.'], [R(-k * D, 2 * N), null], [R(k * D, 4 * N), null], [R(k * D + 2 * N, 2 * N), null], [R(k * D - 2 * N, 2 * N), null], [R(k * D + 4 * N, 2 * N), null]],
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
    {
      id: 'kaydir-ic', title: 'İçeride x + 3 ya da 2x − 1', exam: 'AYT',
      see: 'Bilinen integral $f(x)$’in. Soruda $f$’nin **içi** değişmiş: $f(x + 3)$, $f(2x - 1)$; bazen yanında bir sayı da var.',
      move: 'Sınırları içeriye koy: verilen integralin sınırları çıkmalı. Alanı $x$’in katsayısına böl; yandaki sayıyı ayrı hesapla.',
      trap: 'Kaydırmayı da bölme sanmak. $x + 3$ alanı değiştirmez; yalnız $x$’in **katsayısı** böler.',
      make: (rng) => {
        const kind = pick(rng, ['kay', 'esnet', 'esnet', 'ekli', 'ekli', 'geri']); const k = kind === 'kay' ? 1 : pick(rng, [2, 2, 3, 4, 5]); const c = kind === 'esnet' ? 0 : nz(rng, -4, 6);
        const [m, p, w, H] = until(rng, () => [nz(rng, -5, 6), int(rng, -2, 3), int(rng, 2, 4), nz(rng, -9, 14)], ([, , y, z]) => z + c * y !== 0 && good(...{ geri: [k * z + c * k * y, k * z + c * y, k * z + c, z + c * k * y, k * z], kay: [z + c * y, z, z + c, -z + c * y], esnet: [z, k * z, k * k * z], ekli: [z + c * y, k * z + c * y, k * k * z + c * y, z + c, z] }[kind])); const q = p + w; const [P, Q] = [k * p + m, k * q + m]; const inner = lin(k, m); const plus = c ? ` ${signed(c)}` : ''; const wrap = (t) => (c ? `(${t}${plus})` : t);
        const ends2 = `$u = ${inner}$: $x = ${p}$ için ${say(P)}, $x = ${q}$ için ${say(Q)}${kind === 'kay' ? '; $du = dx$' : `; $du = ${k}\\,dx$`}.`;
        if (kind === 'geri') return quiz(rng, {
          stem: `$${I(p, q, `f(${inner})`)} = ${H}$ olduğuna göre, $${I(P, Q, wrap('f(x)'))}$ kaçtır?`, right: k * H + c * k * w,
          wrong: [[k * H + c * w, `${say(c)} sayısının tabanı yeni aralık: ${say(P)} ile ${say(Q)} arası ${k * w} birim.`], [k * H + c, `Sabit ${say(c)}, aralığın uzunluğu ile çarpılmamış.`], [H + c * k * w, `Tabanlar ${k} kat genişledi; $f$’nin alanı da ${k} kat olur.`], [val(rat(H + c * k * k * w, k)), `${k} sayısına bölünmüş; çarpılmalıydı.`], [k * H, `Yandaki ${say(c)} unutulmuş.`]],
          first: `$x$’in sınırlarını içeriye koy: ${say(P)} ve ${say(Q)}. Sorulan integralin sınırları tam bunlar.`, solution: [ends2, `$\\dfrac{1}{${k}}${I(P, Q, 'f(u)', 'u')} = ${H}$, $${I(P, Q, 'f(x)')} = ${k * H}$.`, `Sabit: $${c} \\cdot ${k * w} = ${c * k * w}$. Toplam $${k * H} ${signed(c * k * w)} = ${k * H + c * k * w}$.`], data: { kind, k, m, p, q, c, V: H },
        });
        const right = H + c * w;
        return quiz(rng, {
          stem: `$${I(P, Q, 'f(x)')} = ${k * H}$ olduğuna göre, $${I(p, q, wrap(`f(${inner})`))}$ kaçtır?`, right,
          wrong: kind === 'kay' ? [[H, `Yandaki ${say(c)} unutulmuş.`], [H + c, `Sabit ${say(c)}, aralığın uzunluğu ${w} ile çarpılmamış.`], [H + m * w + c * w, `İçerideki ${say(m)} dışarıya eklenmiş; o yalnız eğriyi kaydırır.`], [H + m + c * w, `Kaydırma alanı değiştirmez; ${say(m)} eklenmez.`], [-H + c * w, null], [right + 1, null]]
            : [[k * H + c * w, `Tabanlar ${k} kat daraldı; $f$’nin alanı ${k} sayısına bölünür.`], [k * k * H + c * w, `${k} ile çarpılmış; bölünmeliydi.`], ...(c ? [[H + c, `Sabit ${say(c)}, aralığın uzunluğu ${w} ile çarpılmamış.`], [H, `Yandaki ${say(c)} unutulmuş.`]] : [[H + m, `Kaydırma alanı değiştirmez; ${say(m)} eklenmez.`], [-H, 'İşaret hatası.']]), [right + 1, null], [right - 1, null], [right + 2, null]],
          first: `Sınırları içeriye koy: $x = ${p}$ için ${say(P)}, $x = ${q}$ için ${say(Q)}.`, solution: [ends2, kind === 'kay' ? `Yalnız kaydı: $${I(p, q, `f(${inner})`)} = ${I(P, Q, 'f(u)', 'u')} = ${H}$.` : `$${I(p, q, `f(${inner})`)} = \\dfrac{1}{${k}}${I(P, Q, 'f(u)', 'u')} = ${H < 0 ? '-' : ''}\\dfrac{${Math.abs(k * H)}}{${k}} = ${H}$.`, ...(c ? [`Sabit: $${c} \\cdot ${w} = ${c * w}$. Toplam $${H} ${signed(c * w)} = ${right}$.`] : [])], data: { kind, k, m, p, q, c, V: k * H },
        });
      },
    },
    {
      id: 'riemann', title: 'Alt toplam, üst toplam, orta nokta', exam: 'AYT',
      see: '“Eşit alt aralığa bölünüyor”, “Riemann alt toplamı”, “dikdörtgenlerin alanları toplamı” sözlerinden biri var.',
      move: 'Önce taban: aralığın uzunluğu bölü parça sayısı. Sonra her parçanın boyunu **tek tek** seç, topla, tabanla çarp.',
      trap: 'Alt toplamda hep sol ucu almak. Eğri iniyorsa en alçak boy **sağ** uçtadır.',
      make: (rng) => {
        const kind = pick(rng, ['uc', 'uc', 'orta', 'olcum']); const up = rng() < 0.5; const ad = up ? 'üst' : 'alt';
        if (kind === 'olcum') {
          const [w, V] = until(rng, () => [int(rng, 2, 5), range(0, pick(rng, [3, 4])).map(() => int(rng, 3, 14))], ([, v]) => v.slice(1).every((x, i) => x !== v[i]) && new Set(v).size >= v.length - 1); const pair = V.slice(1).map((v, i) => [V[i], v]); const S = (g) => w * sum(pair.map(g)); const best = up ? Math.max : Math.min; const right = S(([x, y]) => best(x, y));
          return quiz(rng, {
            stem: `Bir göletin genişliği, birbirine paralel ve ${w} metre aralıklı ${V.length} yerden ölçülüyor: sırayla ${V.join(', ')} metre. Göletin yüzeyi Riemann **${ad} toplamı** ile yaklaşık hesaplanırsa kaç metrekare bulunur?`, right, valid: (v) => v > 0,
            wrong: [[S(([x, y]) => (up ? Math.min : Math.max)(x, y)), `Her şeritte ${up ? 'kısa' : 'uzun'} kenar alınmış; bu ${up ? 'alt' : 'üst'} toplam.`], [S(([x]) => x), 'Her şeritte ilk ölçü alınmış; iki kenarı karşılaştır.'], [S(([, y]) => y), 'Her şeritte ikinci ölçü alınmış; iki kenarı karşılaştır.'], [right / w, `Boylar toplanmış, taban olan ${w} ile çarpılmamış.`], [w * sum(V), `${V.length} ölçü var ama arada ${V.length - 1} şerit var.`]],
            first: `${V.length} ölçü, ${V.length - 1} şerit. Her şeridin iki kenarına bak.`, solution: [`${up ? 'Uzun' : 'Kısa'} kenarlar: ${pair.map(([x, y]) => best(x, y)).join(', ')}.`, `$${w} \\cdot (${pair.map(([x, y]) => best(x, y)).join(' + ')}) = ${right}$.`], data: { kind, w, V, up },
          });
        }
        const mid = kind === 'orta'; const [p, m, a, w, n] = until(rng, () => [pick(rng, [1, 1, 2]), int(rng, 0, 6), int(rng, -3, 2), mid ? 2 : pick(rng, [1, 1, 2]), mid ? int(rng, 2, 3) : int(rng, 3, 4)], ([, , x, t, k]) => (mid || x >= 0 || (x % t === 0 && x + t * k > 0)) && x + t * k <= 7);
        const f = (x) => p * x * x + m; const P = range(0, n - 1).map((i) => [a + i * w, a + (i + 1) * w]); const b = a + n * w; const src = poly([m, 0, p]); const S = (g) => w * sum(P.map((t) => f(g(t)))); const low = ([l, r]) => (l >= 0 ? l : r); const high = ([l, r]) => (l >= 0 ? r : l); const mean = ([l, r]) => (l + r) / 2; const own = mid ? mean : up ? high : low; const right = S(own); const exact = val(rat(p * (b ** 3 - a ** 3) + 3 * m * (b - a), 3));
        return quiz(rng, {
          stem: `$[${a}, ${b}]$ aralığı ${n} eş parçaya bölünüyor. $f(x) = ${src}$ fonksiyonunun bu bölmeye göre ${mid ? '**orta noktalarla** hesaplanan Riemann toplamı' : `Riemann **${ad} toplamı**`} kaç birimkaredir?`, right, valid: (v) => v > 0,
          wrong: [...(mid ? [[(S(([l]) => l) + S(([, r]) => r)) / 2, 'İki uçtaki boyların ortalaması alınmış; ortadaki **noktanın** boyu gerekir.']] : [[S(up ? low : high), `Bu, ${up ? 'alt' : 'üst'} toplam.`]]), [S(([l]) => l), 'Her parçada sol uç alınmış.'], [S(([, r]) => r), 'Her parçada sağ uç alınmış.'], [exact, 'Bu, eğrinin altındaki gerçek alan; dikdörtgenlerin toplamı değil.'], ...(w > 1 ? [[right / w, `Taban uzunluğu ${w} ile çarpılmamış.`]] : [])],
          first: `Taban $\\dfrac{${b} ${minus(a)}}{${n}} = ${w}$. Parçalar: ${P.map(([l, r]) => `[${say(l)}, ${say(r)}]`).join(', ')}.`, solution: [`${mid ? 'Orta noktalar' : `${up ? 'En yüksek' : 'En alçak'} boyun olduğu uçlar`}: ${P.map((t) => say(own(t))).join(', ')}${!mid && a < 0 ? '. Eğri 0’a kadar iniyor, sonra çıkıyor' : ''}.`, `Boylar: ${P.map((t) => f(own(t))).join(', ')}.`, `$${w > 1 ? `${w} \\cdot (` : ''}${P.map((t) => f(own(t))).join(' + ')}${w > 1 ? ')' : ''} = ${right}$.`], data: { kind, src, a, w, n, up },
        });
      },
    },
    {
      id: 'sinir-tahmin', title: 'İntegral hangi sayı olabilir?', exam: 'AYT',
      see: 'Kural yok; yalnız birkaç nokta, artan ya da azalan bilgisi var. Soru “olabilir” ya da “olamaz” diye bitiyor.',
      move: 'Her aralıkta en alçak boyla bir toplam, en yüksek boyla bir toplam yap. İntegral ikisinin **arasındadır**.',
      trap: 'Aralıkların boyunu eşit sanmak. Her taban ayrı hesaplanır.',
      make: (rng) => {
        const no = rng() < 0.5; const ask = no ? 'aşağıdakilerden hangisi **olamaz**?' : 'aşağıdakilerden hangisi **olabilir**?'; const close = (L, U) => (no ? { right: pick(rng, [U + int(rng, 1, 3), L - int(rng, 1, 3)]), wrong: shuffle(rng, range(L + 1, U - 1)).slice(0, 4).map((v) => [v, `${say(v)} sayısı ${say(L)} ile ${say(U)} arasında; bu değeri veren bir eğri çizilebilir.`]) } : { right: int(rng, L + 1, U - 1), wrong: [[L - int(rng, 1, 2), `En alçak boylarla bile toplam ${say(L)} ediyor.`], [U + int(rng, 1, 2), `En yüksek boylarla bile toplam ${say(U)} ediyor.`], [L - int(rng, 3, 5), 'Alt sınırın altında kalıyor.'], [U + int(rng, 3, 5), 'Üst sınırı aşıyor.']] });
        if (rng() < 0.35) {
          const [p, w, m, M] = until(rng, () => [int(rng, -3, 4), int(rng, 2, 6), int(rng, -3, 5), int(rng, 2, 9)], ([, t, x, y]) => y > x && t * (y - x) >= 6 && t * (y - x) <= 32); const [L, U] = [w * m, w * M]; const { right, wrong } = close(L, U);
          return quiz(rng, {
            stem: `Gerçel sayılarda sürekli bir $f$ fonksiyonu $[${p}, ${p + w}]$ aralığındaki her $x$ için $${m} \\le f(x) \\le ${M}$ eşitsizliğini sağlıyor. $${I(p, p + w, 'f(x)')}$ integralinin değeri ${ask}`, right, wrong,
            first: `Aralığın uzunluğu ${w}. En alçak ve en yüksek dikdörtgeni kur.`, solution: [`En alçak dikdörtgen: $${m} \\cdot ${w} = ${L}$. En yüksek dikdörtgen: $${M} \\cdot ${w} = ${U}$.`, `İntegral ${say(L)} ile ${say(U)} arasında${no ? ` olmak zorunda; ${say(right)} bu aralığın dışında` : `: ${say(right)}`}.`], data: { kind: 'bant', p, w, m, M, no },
          });
        }
        const [X, V, up] = until(rng, () => { const x = [int(rng, -2, 3)]; const v = [int(rng, 1, 5)]; range(1, pick(rng, [2, 3])).forEach(() => { x.push(x.at(-1) + int(rng, 1, 4)); v.push(v.at(-1) + int(rng, 1, 4)); }); return [x, v, rng() < 0.6]; }, ([x, v]) => new Set(x.slice(1).map((t, i) => t - x[i])).size > 1 && sum(x.slice(1).map((t, i) => (t - x[i]) * (v[i + 1] - v[i]))) >= 6); if (!up) V.reverse();
        const W = X.slice(1).map((v, i) => v - X[i]); const both = [sum(W.map((w, i) => w * V[i])), sum(W.map((w, i) => w * V[i + 1]))]; const [L, U] = [Math.min(...both), Math.max(...both)]; const { right, wrong } = close(L, U); const line = (e) => W.map((w, i) => `${w} \\cdot ${V[i + e]}`).join(' + '); const low = up ? 0 : 1;
        return quiz(rng, {
          stem: `Gerçel sayılarda sürekli ve **${up ? 'artan' : 'azalan'}** bir $f$ fonksiyonu için ${X.map((x, i) => `$f(${x}) = ${V[i]}$`).join(', ')} veriliyor. $${I(X[0], X.at(-1), 'f(x)')}$ integralinin değeri ${ask}`, right, wrong,
          first: `Tabanlar eşit değil: ${W.join(', ')}. En alçak boy ${up ? 'solda' : 'sağda'}.`, solution: [`En alçak boylarla: $${line(low)} = ${L}$.`, `En yüksek boylarla: $${line(1 - low)} = ${U}$.`, `İntegral ${say(L)} ile ${say(U)} arasında${no ? `; ${say(right)} dışarıda kalıyor` : `: ${say(right)}`}.`], data: { kind: 'tablo', X, V, no },
        });
      },
    },
    {
      id: 'deger-bul', title: 'Köklü, kesirli, sadeleşen integral', exam: 'AYT',
      see: 'Sınırlar sayı, içeride $\\sqrt{x}$, $\\dfrac{k}{x^2}$ ya da sadeleşen bir kesir var. Harf yok, $f$ yok.',
      move: 'Önce içeriyi $x^n$ biçimine getir. Ters türevi al, üst sınırı koy, alt sınırı koyup **çıkar**.',
      trap: 'Alt sınırın değeri eksiyse çıkarırken artı olur: $5 - (-3) = 8$.',
      make: (rng) => {
        const kind = pick(rng, ['kok', 'kokalt', 'ters', 'sade', 'eksi']); const F2 = (n, d = 1) => val(rat(n, d));
        if (kind === 'kok' || kind === 'kokalt') {
          const root = kind === 'kok'; const [s, t, j, m] = until(rng, () => [int(rng, root ? 0 : 1, 3), int(rng, 1, 4), int(rng, 1, 3), int(rng, -3, 5)], ([x, y, z, c]) => y > x && (root ? 2 * z * (y ** 3 - x ** 3) : 2 * z * (y - x)) + c * (y * y - x * x) !== 0); const [p, q] = [s * s, t * t]; const k = root ? 3 * j : j; const main = root ? 2 * j * (t ** 3 - s ** 3) : 2 * j * (t - s); const rest = m * (q - p); const right = main + rest; const [T, S] = root ? [2 * j * t ** 3 + m * q, 2 * j * s ** 3 + m * p] : [2 * j * t + m * q, 2 * j * s + m * p]; const body = `${root ? `${k}\\sqrt{x}` : `\\dfrac{${k}}{\\sqrt{x}}`}${m ? ` ${signed(m)}` : ''}`;
          return quiz(rng, {
            stem: `$${I(p, q, m ? `\\left(${body}\\right)` : body)}$ kaçtır?`, right,
            wrong: [[-right, 'Alt eksi üst yapılmış.'], [root ? F2(3 * j * (t ** 3 - s ** 3)) + rest : j * (t - s) + rest, root ? 'Yeni üsse, $\\dfrac{3}{2}$’ye bölünmemiş.' : '$\\int x^{-1/2}\\,dx = 2\\sqrt{x}$; baştaki 2 unutulmuş.'], [T, S ? 'Alt sınırın değeri çıkarılmamış.' : null], [T + S, S ? 'Alt sınırın değeri eklenmiş.' : null], [main, m ? `Sabit terim ${say(m)} unutulmuş.` : null], [k * (t - s) + rest, null]],
            first: root ? '$\\sqrt{x} = x^{1/2}$. Üssü 1 artır, yeni üsse böl.' : '$\\dfrac{1}{\\sqrt{x}} = x^{-1/2}$. Üssü 1 artır.', solution: [`$F(x) = ${root ? `${2 * j}x\\sqrt{x}` : coef(2 * j, '\\sqrt{x}')}${m ? ` ${m < 0 ? '-' : '+'} ${coef(Math.abs(m), 'x')}` : ''}$.`, `$F(${q}) = ${T}$, $F(${p}) = ${S}$.`, `$${T} ${minus(S)} = ${right}$.`], data: { src: body, p, q },
          });
        }
        if (kind === 'ters') {
          const [p, q, j, m] = until(rng, () => [int(rng, 1, 4), int(rng, 2, 6), pick(rng, [1, 1, 2, -1]), int(rng, -3, 4)], ([x, y]) => y > x); const k = p * q * j; const [T, S] = [F2(-k, q), F2(-k, p)]; const main = j * (q - p); const right = main + m * (q - p); const piece = `${k < 0 ? '-' : ''}\\dfrac{${Math.abs(k)}}{x^2}`; const body = m || k < 0 ? `\\left(${piece}${m ? ` ${signed(m)}` : ''}\\right)` : piece;
          return quiz(rng, {
            stem: `$${I(p, q, body)}$ kaçtır?`, right,
            wrong: [[-main + m * (q - p), '$\\int x^{-2}\\,dx = -\\dfrac{1}{x}$; eksi unutulmuş.'], [-(j * (p + q)) + m * (q + p), 'Alt sınırın değeri eklenmiş; çıkarılmalı.'], [main, m ? `Sabit terim ${say(m)} unutulmuş.` : null], [main + m, m && q - p > 1 ? `Sabit terim ${say(m)}, aralığın uzunluğu ${q - p} ile çarpılmamış.` : null], [-right, null], [right + j, null]],
            first: '$\\dfrac{1}{x^2} = x^{-2}$. Üssü 1 artır, yeni üs $-1$’e böl.', solution: [`$F(x) = ${k > 0 ? '-' : ''}\\dfrac{${Math.abs(k)}}{x}${m ? ` ${m < 0 ? '-' : '+'} ${coef(Math.abs(m), 'x')}` : ''}$.`, `$F(${q}) = ${tex(T)}${m ? ` ${signed(m * q)}` : ''}$, $F(${p}) = ${tex(S)}${m ? ` ${signed(m * p)}` : ''}$.`, `Fark: ${say(right)}.`], data: { src: body, p, q },
          });
        }
        if (kind === 'sade') {
          const [a, p, w, two] = until(rng, () => [nz(rng, -5, 5), int(rng, 1, 3), int(rng, 1, 4), rng() < 0.5], ([x, y, z]) => (x < y || x > y + z) && z % 2 === 0 && x !== -y && 2 * y + z + 2 * x !== 0); const q = p + w; const S = (q * q - p * p) / 2; const [body, name, c] = two ? [`\\dfrac{x^2 - ${a * a}}{x ${minus(a)}}`, poly([a, 1]), a] : [`\\dfrac{x^3 ${a < 0 ? '-' : '+'} ${coef(Math.abs(a), 'x^2')}}{x^2}`, poly([a, 1]), a]; const right = S + c * w;
          return quiz(rng, {
            stem: `$${I(p, q, body)}$ kaçtır?`, right,
            wrong: [[S - c * w, two ? `$x^2 - ${a * a} = (x ${minus(a)})(x ${signed(a)})$; kalan çarpan $${name}$.` : 'Sabit terimin işareti ters alınmış.'], [S, `Sadeleşince kalan ${say(a)} unutulmuş.`], [S + c, w > 1 ? `Sabit terim ${say(a)}, aralığın uzunluğu ${w} ile çarpılmamış.` : null], [2 * S + c * w, '$\\int x\\,dx = \\dfrac{x^2}{2}$; 2’ye bölünmemiş.'], [right + 1, null], [right - 1, null]],
            first: 'İntegrali almadan önce kesri sadeleştir.', solution: [`Sadeleşince içerisi $${name}$ kalır.`, `$${I(p, q, `(${name})`)} = \\dfrac{${q}^2 - ${p}^2}{2} ${signed(a)} \\cdot ${w} = ${right}$.`], data: { src: body, p, q },
          });
        }
        const [F, p, q] = until(rng, () => [[0, nz(rng, -6, 6), int(rng, -4, 4), pick(rng, [1, 1, -1, 2])], int(rng, -3, -1), int(rng, 0, 3)], ([G, x, y]) => { const [P, Q] = [polyAt(G, x), polyAt(G, y)]; return P < 0 && good(Q - P, Q + P, Q, P - Q); }); const [P, Q] = [polyAt(F, p), polyAt(F, q)]; const f = slopeOf(F);
        return quiz(rng, {
          stem: `$${I(p, q, `(${poly(f)})`)}$ kaçtır?`, right: Q - P,
          wrong: [[Q + P, `$F(${p}) = ${P}$. Eksi sayıyı **çıkarınca** artı olur.`], [P - Q, 'Alt eksi üst yapılmış.'], [Q, 'Alt sınırın değeri hiç yazılmamış.'], [-Q - P, null], [Q - P + 2, null]],
          first: `$F(${p})$ eksi çıkacak; çıkarırken paranteze al.`, solution: [`$F(x) = ${poly(F)}$.`, `$F(${q}) = ${plug(F, q)}$, $F(${p}) = ${plug(F, p)}$.`, `$${Q} - (${P}) = ${Q - P}$.`], data: { src: `(${poly(f)})`, p, q },
        });
      },
    },
    {
      id: 'turevin-integrali', title: 'İçeride f′ var', exam: 'AYT',
      see: "İntegralin içinde $f'(x)$ ya da $f'(2x)$ var; $f$’nin birkaç değeri veriliyor ya da soruluyor.",
      move: "İntegral ile türev birbirini siler: $\\int_a^b f'(x)\\,dx = f(b) - f(a)$. İçeride $kx + m$ varsa uçları içeriye koy, $k$’ye böl.",
      trap: "$f'(2x)$’te uçları olduğu gibi bırakmak. $f$’ye $2a$ ile $2b$ girer.",
      make: (rng) => {
        const kind = pick(rng, ['oran', 'ic', 'ic', 'ekli']);
        if (kind === 'oran') {
          const [p, q, A, B, ask] = until(rng, () => [int(rng, -3, 3), int(rng, 1, 7), nz(rng, -6, 9), nz(rng, -6, 9), pick(rng, ['q', 'p', 'c'])], ([x, y, u, v]) => y > x && good(u, v, u + v, v - u) && u + v !== 0); const [D, S] = [B - A, A + B]; const body = { q: `f(${q})`, p: `f(${p})`, c: `f(${p}) \\cdot f(${q})` }[ask]; const right = { q: B, p: A, c: A * B }[ask];
          return quiz(rng, {
            stem: `$${I(p, q, "f'(x)")} = ${D}$ ve $f(${p}) + f(${q}) = ${S}$ olduğuna göre, $${body}$ kaçtır?`, right,
            wrong: ask === 'c' ? [[D * S, 'Verilen iki sayı çarpılmış.'], [-A * B, 'İşaret hatası.'], [D + S, null], [A * B + 2, null], [A * B - 2, null]] : [[ask === 'q' ? A : B, `Bu, $f(${ask === 'q' ? p : q})$.`], [ask === 'q' ? S + D : S - D, 'Taraf tarafa işlemden sonra 2’ye bölünmemiş.'], [D, 'Bu, iki değerin farkı.'], [ask === 'q' ? S - D : S + D, null], [-right, null]],
            first: `$${I(p, q, "f'(x)")} = f(${q}) - f(${p})$.`, solution: [`$f(${q}) - f(${p}) = ${D}$ ve $f(${q}) + f(${p}) = ${S}$.`, `Taraf tarafa topla: $2f(${q}) = ${D + S}$, $f(${q}) = ${B}$; $f(${p}) = ${A}$.`, ...(ask === 'c' ? [`Çarpım $${A < 0 ? `(${A})` : A} \\cdot ${B < 0 ? `(${B})` : B} = ${A * B}$.`] : [])], data: { kind, p, q, D, S, ask },
          });
        }
        if (kind === 'ic') {
          const [k, m, p, q, A, B] = until(rng, () => [pick(rng, [2, 2, 3, -1, -1, 4]), int(rng, -3, 5), int(rng, -2, 2), int(rng, 1, 4), int(rng, -5, 9), int(rng, -5, 9)], ([x, , y, z, u, v]) => z > y && u !== v && (v - u) % x === 0 && good((v - u) / x, v - u, x * (v - u), (u - v) / x)); const [P, Q] = [k * p + m, k * q + m]; const inner = k < 0 ? (m ? `${m} - x` : '-x') : lin(k, m); const right = (B - A) / k; const list = shuffle(rng, [`$f(${P}) = ${A}$`, `$f(${Q}) = ${B}$`]).join(' ve ');
          return quiz(rng, {
            stem: `Türevlenebilir bir $f$ fonksiyonu için ${list} olduğuna göre, $${I(p, q, `f'(${inner})`)}$ kaçtır?`, right,
            wrong: [[B - A, k < 0 ? `İçteki $x$’in katsayısı $-1$: sonuç $-1$’e bölünür, işaret döner.` : `İçteki katsayı ${k} hesaba katılmamış.`], [k * (B - A), k < 0 ? null : `${k} ile çarpılmış; bölünmeliydi.`], [-right, 'Alt eksi üst yapılmış.'], [A + B, 'Değerler toplanmış; çıkarılmalı.'], [right + 1, null], [right + k, null]],
            first: `$u = ${inner}$: $x = ${p}$ için ${say(P)}, $x = ${q}$ için ${say(Q)}.`, solution: [`$${I(p, q, `f'(${inner})`)} = ${k === -1 ? '-' : `\\dfrac{1}{${k}}`}\\left(f(${Q}) - f(${P})\\right)$.`, `$${k === -1 ? '-' : `\\dfrac{1}{${k}}`}(${B} ${minus(A)}) = ${right}$.`], data: { kind, k, m, p, q, A, B },
          });
        }
        const [p, q, c, A, B] = until(rng, () => [int(rng, -2, 2), int(rng, 1, 4), pick(rng, [2, 4, 6, -2]), int(rng, -6, 9), int(rng, -6, 12)], ([x, y, , u, v]) => y > x && y * y !== x * x && u !== v); const E = (c / 2) * (q * q - p * p); const V = B - A + E; const geri = rng() < 0.6; const body = `(f'(x) ${c < 0 ? '-' : '+'} ${Math.abs(c)}x)`;
        return quiz(rng, geri ? {
          stem: `$${I(p, q, body)} = ${V}$ ve $f(${p}) = ${A}$ olduğuna göre, $f(${q})$ kaçtır?`, right: B,
          wrong: [[V + A, `$${c}x$ teriminin integrali (${say(E)}) hesaba katılmamış.`], [V - E, `$f(${p})$ eklenmemiş; bu yalnız fark.`], [V - E - A, `$f(${p})$ çıkarılmış; eklenmeliydi.`], [V + E + A, `${say(E)} eklenmiş; çıkarılmalıydı.`], [B + 2, null]],
          first: 'İki terimi ayır.', solution: [`$${I(p, q, `${c}x`)} = ${E}$.`, `$f(${q}) - f(${p}) = ${V} ${minus(E)} = ${B - A}$.`, `$f(${q}) = ${A} ${signed(B - A)} = ${B}$.`], data: { kind, p, q, c, A, V, geri },
        } : {
          stem: `$f(${p}) = ${A}$ ve $f(${q}) = ${B}$ olduğuna göre, $${I(p, q, body)}$ kaçtır?`, right: V,
          wrong: [[B - A, `$${c}x$ teriminin integrali eklenmemiş.`], [B - A + c * (q - p), `$${c}x$ sabit sayı gibi tabanla çarpılmış.`], [A - B + E, 'Alt eksi üst yapılmış.'], [B + A + E, 'Değerler toplanmış; çıkarılmalı.'], [V + 2, null]],
          first: 'İki terimi ayır.', solution: [`$${I(p, q, "f'(x)")} = ${B} ${minus(A)} = ${B - A}$.`, `$${I(p, q, `${c}x`)} = ${E}$.`, `$${B - A} ${signed(E)} = ${V}$.`], data: { kind, p, q, c, A, B, geri },
        });
      },
    },
    {
      id: 'turev-mutlak', title: 'f grafiğinde |f′| integrali', exam: 'AYT',
      see: "$f$’nin grafiği (türevin değil) verilmiş; $\\int |f'(x)|\\,dx$ soruluyor.",
      move: 'Grafiği tepe ve çukurlarda böl. Her parçada **yükseklik farkını** artı yaz, topla.',
      trap: 'Yalnız iki ucun farkını almak. O, mutlak değersiz integraldir.',
      make: (rng) => {
        const P = until(rng, () => { const n = pick(rng, [3, 3, 4]); const l = [[int(rng, -3, 1), int(rng, -2, 6)]]; let s = pick(rng, [1, -1]); range(1, n - 1).forEach(() => { const [x, y] = l.at(-1); l.push([x + int(rng, 1, 3), y + s * int(rng, 2, 6)]); s = -s; }); return l; }, (l) => l.every(([, y]) => y >= -3 && y <= 7) && l.at(-1)[1] !== l[0][1]);
        const [p, q] = [P[0][0], P.at(-1)[0]]; const D = P.slice(1).map(([, y], i) => y - P[i][1]); const net = sum(D); const all = sum(D.map(Math.abs)); const fall = -sum(D.filter((v) => v < 0)); const kind = pick(rng, ['mutlak', 'mutlak', 'fark']); const right = kind === 'fark' ? 2 * fall : all; const body = kind === 'fark' ? "(|f'(x)| - f'(x))" : "|f'(x)|";
        return quiz(rng, {
          stem: `Şekilde $f$ fonksiyonunun grafiği verilmiştir; uçlar ve yerel ekstremum noktaları işaretlidir. $${I(p, q, body)}$ kaçtır?`, right,
          wrong: kind === 'fark' ? [[all, "Bu, $|f'(x)|$ integrali."], [fall, "İnişte $|f'| - f' = -2f'$: iniş 2 kez sayılır."], [all + net, "Toplama yapılmış; $f'$ çıkarılıyor."], [Math.abs(net), 'Bu, uçların yükseklik farkı.'], [right + 1, null]] : [[Math.abs(net), "Bu, uçların farkı: $\\int f'(x)\\,dx$. Mutlak değer inişi de artı sayar."], [sum(D.filter((v) => v > 0)), 'Yalnız çıkışlar sayılmış.'], [fall, 'Yalnız inişler sayılmış.'], [all + 1, null], [all - 1, null]],
          first: "$f' > 0$ iken çıkılan, $f' < 0$ iken inilen yüksekliğe bak.", solution: [`Yükseklikler: ${P.map(([, y]) => say(y)).join(' → ')}.`, ...(kind === 'fark' ? [`Çıkarken $|f'| - f' = 0$. İnerken $|f'| - f' = -2f'$: inişin 2 katı.`, `$2 \\cdot ${fall} = ${right}$.`] : [`$${D.map((v) => Math.abs(v)).join(' + ')} = ${all}$.`])], figure: arcs(P), data: { kind },
        });
      },
    },
    {
      id: 'turev-grafigi-alan', title: 'f′ grafiğindeki alanlardan f’yi bul', exam: 'AYT',
      see: "Grafik **türevin**; $x$ ekseniyle arasındaki alanlar yazılmış. $f$’nin bir değeri biliniyor, başka bir değeri soruluyor.",
      move: '$f$ bir hesap defteri: bildiğin değerden başla, sağa giderken üstteki alanı ekle, alttakini çıkar.',
      trap: 'Sola giderken işaretleri çevirmemek. Son değerden başa dönüyorsan ekleneni çıkarırsın.',
      make: (rng) => {
        const [A, s, v0, kind] = until(rng, () => [[int(rng, 2, 9), int(rng, 2, 9), int(rng, 2, 9)], pick(rng, [1, -1]), nz(rng, -6, 9), pick(rng, ['son', 'geri', 'enb', 'enk'])], ([l]) => good(...l) && l[0] + l[2] !== l[1] && l[0] !== l[1] && l[1] !== l[2]);
        const step = [s * A[0], -s * A[1], s * A[2]]; const H = [v0]; step.forEach((d) => H.push(H.at(-1) + d)); const net = sum(step); const right = { son: H[3], geri: v0, enb: Math.max(...H), enk: Math.min(...H) }[kind]; const names = ['a', 'b', 'c', 'd']; const line = `$f(a) = ${v0}$; $f(b) = ${H[1]}$; $f(c) = ${H[2]}$; $f(d) = ${H[3]}$.`;
        return quiz(rng, {
          stem: `Şekilde $f$ fonksiyonunun **türevinin** grafiği ve $x$ ekseniyle arasında kalan bölgelerin alanları verilmiştir. $f(${kind === 'geri' ? 'd' : 'a'}) = ${kind === 'geri' ? H[3] : v0}$ olduğuna göre, ${{ son: '$f(d)$ kaçtır?', geri: '$f(a)$ kaçtır?', enb: '$f$’nin $[a, d]$ aralığındaki **en büyük** değeri kaçtır?', enk: '$f$’nin $[a, d]$ aralığındaki **en küçük** değeri kaçtır?' }[kind]}`, right,
          wrong: { son: [[v0 + sum(A), 'Bütün alanlar eklenmiş; alttakiler çıkarılır.'], [net, `$f(a) = ${v0}$ eklenmemiş.`], [v0 - net, 'Üstteki ile alttaki yer değiştirmiş.'], [H[2], 'Son bölge unutulmuş.']], geri: [[H[3] + net, 'Sola gidiyorsun: değişim **çıkarılır**.'], [H[3] - sum(A), 'Bütün alanlar çıkarılmış.'], [-net, `$f(d) = ${H[3]}$ hesaba katılmamış.`], [H[3] + sum(A), null]], enb: [...H.filter((v) => v !== right).map((v) => [v, `$f(${names[H.indexOf(v)]}) = ${v}$; daha büyüğü var.`]), [v0 + sum(A), 'Bütün alanlar eklenmiş.']], enk: [...H.filter((v) => v !== right).map((v) => [v, `$f(${names[H.indexOf(v)]}) = ${v}$; daha küçüğü var.`]), [v0 - sum(A), 'Bütün alanlar çıkarılmış.']] }[kind],
          first: kind === 'geri' ? `$f(d) - f(a) = ${I('a', 'd', "f'(x)")}$.` : 'Soldan sağa yürü: üstteki alan ekler, alttaki eksiltir.', solution: [`Değişimler sırayla ${step.map((d) => `$${d > 0 ? '+' : ''}${d}$`).join(', ')}.`, kind === 'geri' ? `Toplam değişim $${net}$: $f(a) = ${H[3]} ${minus(net)} = ${v0}$.` : line, ...(kind === 'enb' || kind === 'enk' ? [`Dört değerin en ${kind === 'enb' ? 'büyüğü' : 'küçüğü'} ${say(right)}.`] : [])], figure: lobes(A, s, 'f′'), data: { kind, known: kind === 'geri' ? H[3] : v0 },
        });
      },
    },
    {
      id: 'ikinci-turev', title: 'İçeride f″ var: teğetlere bak', exam: 'AYT',
      see: "İntegralin içinde $f''(x)$ var; teğetler, açılar ya da yerel ekstremum noktaları verilmiş.",
      move: "$\\int_a^b f''(x)\\,dx = f'(b) - f'(a)$: **sondaki eğim eksi baştaki eğim**. Yatay teğetin eğimi 0.",
      trap: "$f$’nin yüksekliklerini kullanmak. $f''$ sorusu yalnız eğim ister; yükseklik $f'$ sorusunda gerekir.",
      make: (rng) => {
        const kind = pick(rng, ['teget', 'aci', 'nokta', 'iki']); const [p, w] = [int(rng, -3, 3), int(rng, 2, 6)]; const q = p + w;
        if (kind === 'aci') {
          const T = { 45: 1, 135: -1 }; const [al, be, zero] = until(rng, () => [pick(rng, [45, 135]), pick(rng, [45, 135]), pick(rng, ['p', 'q', 'yok'])], ([x, y, z]) => z !== 'yok' || x !== y); const [m1, m2] = [zero === 'p' ? 0 : T[al], zero === 'q' ? 0 : T[be]]; const tell = (x, m, a) => (m === 0 ? `$x = ${x}$ noktasında yerel ekstremumu var` : `$x = ${x}$ noktasındaki teğeti $x$ ekseniyle pozitif yönde ${a}° açı yapıyor`);
          return quiz(rng, {
            stem: `Her yerde türevlenebilir bir $f$ fonksiyonunun ${tell(p, m1, al)}; ${tell(q, m2, be)}. $${I(p, q, "f''(x)")}$ kaçtır?`, right: m2 - m1,
            wrong: [[m1 - m2, 'Baştaki eksi sondaki yapılmış; üst sınırınki önce yazılır.'], [m2 + m1, 'Eğimler toplanmış; çıkarılmalı.'], [m2 - m1 + 1, null], [m2 - m1 - 1, null], [m2 - m1 + 2, null], [m2 - m1 - 2, null]],
            first: `$${I(p, q, "f''(x)")} = f'(${q}) - f'(${p})$. Açının tanjantı eğimdir.`, solution: [`$f'(${p}) = ${m1}$${m1 ? ` ($\\tan ${al}^\\circ$)` : ' (ekstremum: teğet yatay)'}, $f'(${q}) = ${m2}$${m2 ? ` ($\\tan ${be}^\\circ$)` : ' (ekstremum: teğet yatay)'}.`, `$${m2} ${minus(m1)} = ${m2 - m1}$.`], data: { p, q, al: zero === 'p' ? null : al, be: zero === 'q' ? null : be },
          });
        }
        const [m1, m2] = until(rng, () => [int(rng, -4, 5), int(rng, -4, 5)], ([x, y]) => x !== y && x + y !== 0 && x && y); const [c1, c2] = [int(rng, -6, 6), int(rng, -6, 6)]; const [y1, y2] = [m1 * p + c1, m2 * q + c2]; const L = (m, c) => `y = ${poly([c, m])}`; const D = m2 - m1;
        if (kind === 'nokta') {
          const e = pick(rng, [1, 2, -1]); const [N1, N2] = [[p + e, y1 + e * m1], [q + e, y2 + e * m2]];
          return quiz(rng, {
            stem: `$f$ fonksiyonunun grafiğine $A(${p}, ${y1})$ noktasında çizilen teğet $(${N1.join(', ')})$ noktasından, $B(${q}, ${y2})$ noktasında çizilen teğet $(${N2.join(', ')})$ noktasından geçiyor. $${I(p, q, "f''(x)")}$ kaçtır?`, right: D,
            wrong: [[-D, 'Baştaki eğim eksi sondaki eğim yapılmış.'], [y2 - y1, "Yüksekliklerin farkı alınmış; o, $f'$ integralidir."], [m1 + m2, 'Eğimler toplanmış; çıkarılmalı.'], [D + 1, null], [D - 1, null], [D + 2, null]],
            first: 'Her teğetin eğimini iki noktasından bul.', solution: [`$f'(${p}) = \\dfrac{${N1[1]} ${minus(y1)}}{${N1[0]} ${minus(p)}} = ${m1}$, $f'(${q}) = \\dfrac{${N2[1]} ${minus(y2)}}{${N2[0]} ${minus(q)}} = ${m2}$.`, `$${m2} ${minus(m1)} = ${D}$.`], data: { p, q, y1, y2, A: N1, B: N2 },
          });
        }
        const both = kind === 'iki'; const right = both ? D + y2 - y1 : D;
        return quiz(rng, {
          stem: `$f$ fonksiyonunun grafiğine $x = ${p}$ noktasında çizilen teğet $${L(m1, c1)}$, $x = ${q}$ noktasında çizilen teğet $${L(m2, c2)}$ doğrusudur. $${I(p, q, both ? "(f''(x) + f'(x))" : "f''(x)")}$ kaçtır?`, right,
          wrong: both ? [[D, "Yalnız $f''$ hesaplanmış; $f'$ integrali yüksekliklerin farkıdır."], [y2 - y1, "Yalnız $f'$ hesaplanmış."], [y2 - y1 - D, 'Eğimlerin farkı ters alınmış.'], [y1 - y2 - D, 'Alt eksi üst yapılmış.'], [right + 1, null]] : [[-D, 'Baştaki eğim eksi sondaki eğim yapılmış.'], [m1 + m2, 'Eğimler toplanmış; çıkarılmalı.'], [y2 - y1, 'Bu, yüksekliklerin farkı.'], [c2 - c1, 'Doğruların sabit terimleri çıkarılmış; eğimler gerekli.'], [D + 1, null], [D - 1, null]],
          first: both ? "İkiye ayır: $f''$ eğim farkı, $f'$ yükseklik farkı." : `$f'(${p})$ ve $f'(${q})$, teğetlerin eğimleridir.`, solution: [`Eğimler: $f'(${p}) = ${m1}$, $f'(${q}) = ${m2}$. Fark $${D}$.`, ...(both ? [`Değme noktaları teğet üzerinde: $f(${p}) = ${y1}$, $f(${q}) = ${y2}$. Fark $${y2 - y1}$.`, `$${D} ${signed(y2 - y1)} = ${right}$.`] : [])], data: { p, q, m1, m2, both, y1, y2, tek: L(m1, c1), cift: L(m2, c2) },
        });
      },
    },
    {
      id: 'f-carpi-fturev', title: 'f(x)·f′(x): u = f(x)', exam: 'AYT',
      see: "Bir ifade ile **kendi türevi** çarpım hâlinde: $f(x) \\cdot f'(x)$, $f^2(x) \\cdot f'(x)$ ya da $f'(x) \\cdot f''(x)$.",
      move: "$u = f(x)$, $du = f'(x)\\,dx$. Sınırlar $f(a)$ ile $f(b)$ olur; gerisi $\\int u\\,du$.",
      trap: "Değerleri değiştirmeden $x$’in sınırlarını kullanmak. Karesi alınan $b$ değil, $f(b)$’dir.",
      make: (rng) => {
        const kind = pick(rng, ['bir', 'kare', 'ekli', 'turev']); const [p, w] = [int(rng, -2, 4), int(rng, 1, 5)]; const q = p + w;
        if (kind === 'turev') {
          const [m1, m2, ext] = until(rng, () => [int(rng, -5, 5), int(rng, -5, 5), rng() < 0.5], ([x, y, e]) => Math.abs(x) !== Math.abs(y) && y && (e ? x === 0 : x)); const right = val(rat(m2 * m2 - m1 * m1, 2));
          return quiz(rng, {
            stem: `${ext ? `$f$ fonksiyonunun $x = ${p}$ noktasında yerel ekstremumu vardır.` : `$f$ fonksiyonunun $x = ${p}$ noktasındaki teğetinin eğimi $${m1}$ sayısıdır.`} $x = ${q}$ noktasındaki teğetinin eğimi $${m2}$ olduğuna göre, $${I(p, q, "f'(x) \\cdot f''(x)")}$ kaçtır?`, right,
            wrong: [[m2 * m2 - m1 * m1, '2’ye bölünmemiş: $\\int u\\,du = \\dfrac{u^2}{2}$.'], [val(rat(m1 * m1 - m2 * m2, 2)), 'Alt eksi üst yapılmış.'], [m2 - m1, "Bu, $\\int f''(x)\\,dx$."], [val(rat((m2 - m1) ** 2, 2)), 'Farkın karesi alınmış; karelerin farkı gerekir.'], [val(rat(q * q - p * p, 2)), 'Eğimler yerine $x$’in sınırları konmuş.'], [val(rat(m2 * m2 + m1 * m1 + 2, 2)), null], [val(rat(m2 * m2 - m1 * m1 + 4, 2)), null], [val(rat(m2 * m2 - m1 * m1 + 6, 2)), null]],
            first: "$u = f'(x)$ dersen $du = f''(x)\\,dx$.", solution: [`Sınırlar eğimler olur: $${I(m1, m2, 'u', 'u')}$.`, `$\\dfrac{${m2 < 0 ? `(${m2})` : m2}^2 - ${m1 < 0 ? `(${m1})` : m1}^2}{2} = ${tex(right)}$.`], data: { kind, p, q, A: m1, B: m2 },
          });
        }
        const n = kind === 'kare' ? 3 : 2; const [A, B, k] = until(rng, () => [int(rng, -4, 6), int(rng, -4, 6), nz(rng, -4, 6)], ([x, y, z]) => x !== y && (kind === 'ekli' ? y * y - x * x + z * (y - x) !== 0 && Math.abs(x) !== Math.abs(y) : y ** n !== x ** n)); const right = kind === 'ekli' ? B * B - A * A + k * (B - A) : val(rat(B ** n - A ** n, n)); const body = { bir: "f(x) \\cdot f'(x)", kare: "f^2(x) \\cdot f'(x)", ekli: `(2f(x) ${signed(k)}) \\cdot f'(x)` }[kind]; const br = (v) => (v < 0 ? `(${v})` : v);
        return quiz(rng, {
          stem: `Türevlenebilir bir $f$ fonksiyonu için $f(${p}) = ${A}$ ve $f(${q}) = ${B}$ olduğuna göre, $${I(p, q, body)}$ kaçtır?`, right,
          wrong: kind === 'ekli' ? [[B * B - A * A, `Sabit ${say(k)} ile çarpılan $f'$ unutulmuş.`], [B * B - A * A + k * w, `${say(k)} sayısı $f(${q}) - f(${p})$ ile çarpılır, aralığın uzunluğuyla değil.`], [q * q - p * p + k * (q - p), 'Değerler yerine $x$’in sınırları konmuş.'], [-right, 'Alt eksi üst yapılmış.'], [right + 2, null]]
            : [[B ** n - A ** n, `${n} sayısına bölünmemiş.`], [val(rat(A ** n - B ** n, n)), 'Alt eksi üst yapılmış.'], [val(rat(q ** n - p ** n, n)), 'Değerler yerine $x$’in sınırları konmuş.'], [val(rat((B - A) ** n, n)), `Farkın ${n === 2 ? 'karesi' : 'küpü'} alınmış; ${n === 2 ? 'karelerin' : 'küplerin'} farkı gerekir.`], [B - A, "Bu, yalnız $\\int f'(x)\\,dx$."], [val(rat(B ** n - A ** n + 2 * n, n)), null], [val(rat(B ** n - A ** n + n, n)), null], [val(rat(B ** n - A ** n - n, n)), null]],
          first: `$u = f(x)$: sınırlar ${say(A)} ve ${say(B)} olur.`, solution: kind === 'ekli' ? [`$${I(A, B, `(2u ${signed(k)})`, 'u')} = \\left[u^2 ${k < 0 ? '-' : '+'} ${coef(Math.abs(k), 'u')}\\right]_{${A}}^{${B}}$.`, `$${B * B + k * B} ${signed(-(A * A + k * A))} = ${right}$.`] : [`$${I(A, B, n === 2 ? 'u' : 'u^2', 'u')} = \\dfrac{${br(B)}^${n} - ${br(A)}^${n}}{${n}}$.`, `$\\dfrac{${B ** n} ${signed(-(A ** n))}}{${n}} = ${tex(right)}$.`], data: { kind, p, q, A, B, k },
        });
      },
    },
    {
      id: 'carpim-turevi', title: 'f(x) ile x·f′(x) yan yana', exam: 'AYT',
      see: "Aynı aralıkta $f(x)$ ile $x \\cdot f'(x)$ toplanıyor ya da ikisinden biri verilip öbürü soruluyor. Paydada $x^2$ varsa bölüm türevi gizlidir.",
      move: "$f(x) + x \\cdot f'(x) = (x \\cdot f(x))'$. İntegral: $b \\cdot f(b) - a \\cdot f(a)$.",
      trap: '$f(b) - f(a)$ yazıp $x$ çarpanını unutmak.',
      make: (rng) => {
        const kind = pick(rng, ['toplam', 'eksik', 'geri', 'bolum', 'ikinci']); const br = (v) => (v < 0 ? `(${v})` : `${v}`);
        if (kind === 'bolum') {
          const bol = (t, n) => (n === 1 ? t : `\\dfrac{${t}}{${n}}`); const oran = (t, n) => `${t < 0 ? '-' : ''}${bol(String(Math.abs(t)), n)}`;
          const [p, q, a, b] = until(rng, () => [pick(rng, [1, 1, 2, 3]), int(rng, 2, 5), nz(rng, -5, 6), nz(rng, -5, 6)], ([x, y, u, v]) => y > x && u !== v && good(v - u, u - v, y * v - x * u)); const [A, B] = [p * a, q * b];
          return quiz(rng, {
            stem: `Türevlenebilir bir $f$ fonksiyonu için $f(${p}) = ${A}$ ve $f(${q}) = ${B}$ olduğuna göre, $${I(p, q, "\\dfrac{x \\cdot f'(x) - f(x)}{x^2}")}$ kaçtır?`, right: b - a,
            wrong: [[a - b, 'Alt eksi üst yapılmış.'], [B - A, `$x$’e bölünmemiş: $\\left(\\dfrac{f(x)}{x}\\right)'$ integrali $\\dfrac{f(b)}{b} - \\dfrac{f(a)}{a}$.`], [q * B - p * A, 'Çarpım türevi sanılmış; paydada $x^2$ var, bu bölüm türevi.'], [a + b, 'Değerler toplanmış; çıkarılmalı.'], [b - a + 1, null], [b - a - 1, null]],
            first: "Pay ile payda hangi kuralı andırıyor? $\\left(\\dfrac{f(x)}{x}\\right)' = \\dfrac{x \\cdot f'(x) - f(x)}{x^2}$.", solution: [`İntegral $${bol(`f(${q})`, q)} - ${bol(`f(${p})`, p)}$.`, `$${oran(B, q)} - ${A < 0 ? `\\left(${oran(A, p)}\\right)` : oran(A, p)} = ${b} ${minus(a)} = ${b - a}$.`], data: { kind, p, q, A, B },
          });
        }
        if (kind === 'ikinci') {
          const [q, A, B, m] = until(rng, () => [int(rng, 1, 5), int(rng, -5, 8), int(rng, -5, 8), nz(rng, -4, 5)], ([y, u, v, t]) => u !== v && good(y * t - v + u, y * t, v - u, y * t - v - u) && y * t - v + u !== 0); const right = q * m - B + A;
          return quiz(rng, {
            stem: `$f$ fonksiyonu için $f(0) = ${A}$, $f(${q}) = ${B}$ ve $x = ${q}$ noktasındaki teğetin eğimi $${m}$ olduğuna göre, $${I(0, q, "x \\cdot f''(x)")}$ kaçtır?`, right,
            wrong: [[q * m, "$\\left(x \\cdot f'(x)\\right)' = f'(x) + x \\cdot f''(x)$; $f'$ integrali çıkarılmamış."], [q * m + B - A, "$f'$ integrali eklenmiş; çıkarılmalı."], [q * m - B - A, '$f(0)$ yanlış işaretle alınmış.'], [m, null], [right + 1, null], [right - 1, null]],
            first: "$x \\cdot f''(x) = \\left(x \\cdot f'(x)\\right)' - f'(x)$.", solution: [`$\\left[x \\cdot f'(x)\\right]_0^{${q}} = ${q} \\cdot ${br(m)} = ${q * m}$.`, `$${I(0, q, "f'(x)")} = ${B} ${minus(A)} = ${B - A}$.`, `$${q * m} ${signed(A - B)} = ${right}$.`], data: { kind, q, A, B, m },
          });
        }
        const [p, q, A, B, V] = until(rng, () => [int(rng, -2, 3), int(rng, 1, 6), int(rng, -4, 7), int(rng, -4, 7), nz(rng, -9, 15)], ([x, y, u, v, t]) => y > x && x && good(y * v - x * u, v - u, y * v + x * u) && y * v - x * u - t !== 0 && y * v - x * u !== 0); const N = q * B - p * A; const box = `$\\left[x \\cdot f(x)\\right]_{${p}}^{${q}} = ${q} \\cdot ${br(B)} - ${br(p)} \\cdot ${br(A)} = ${N}$.`;
        if (kind === 'geri') {
          const S = N - V;
          return quiz(rng, {
            stem: `$${I(p, q, 'f(x)')} = ${V}$, $${I(p, q, "x \\cdot f'(x)")} = ${S}$ ve $f(${p}) = ${A}$ olduğuna göre, $f(${q})$ kaçtır?`, right: B,
            wrong: [[val(rat(N, q)), p * A ? `$${p} \\cdot f(${p})$ hesaba katılmamış.` : null], [q * B, `Bu, $${q} \\cdot f(${q})$; ${q} sayısına bölünmemiş.`], [N, null], [B + 1, null], [B - 1, null], [B + 2, null]],
            first: "İki integrali topla: içeride $(x \\cdot f(x))'$ oluşur.", solution: [`Toplam $${V} ${signed(S)} = ${N}$.`, `$${q} \\cdot f(${q}) - ${br(p)} \\cdot f(${p}) = ${N}$.`, `$${q} \\cdot f(${q}) = ${N} ${signed(p * A)} = ${q * B}$, $f(${q}) = ${B}$.`], data: { kind, p, q, A, V, S },
          });
        }
        const part = kind === 'eksik'; const right = part ? N - V : N;
        return quiz(rng, {
          stem: `Türevlenebilir bir $f$ fonksiyonu için $f(${p}) = ${A}$${part ? ',' : ' ve'} $f(${q}) = ${B}$${part ? ` ve $${I(p, q, 'f(x)')} = ${V}$` : ''} olduğuna göre, $${I(p, q, part ? "x \\cdot f'(x)" : "\\left(f(x) + x \\cdot f'(x)\\right)")}$ kaçtır?`, right,
          wrong: part ? [[N, `$${I(p, q, 'f(x)')} = ${V}$ çıkarılmamış.`], [N + V, `${say(V)} eklenmiş; çıkarılmalı.`], [B - A - V, '$x$ çarpanı unutulmuş.'], [-right, null], [right + 1, null]] : [[B - A, `$x$ çarpanı unutulmuş: $${q} \\cdot f(${q}) - ${br(p)} \\cdot f(${p})$.`], [q * B + p * A, 'Alt sınırdaki çarpım eklenmiş; çıkarılmalı.'], [q * B, 'Alt sınırdaki çarpım yazılmamış.'], [-N, 'Alt eksi üst yapılmış.'], [N + 1, null]],
          first: "$f(x) + x \\cdot f'(x)$ hangi çarpımın türevi?", solution: [`$\\left(x \\cdot f(x)\\right)' = f(x) + x \\cdot f'(x)$.`, box, ...(part ? [`$${I(p, q, "x \\cdot f'(x)")} = ${N} ${minus(V)} = ${right}$.`] : [])], data: { kind, p, q, A, B, V },
        });
      },
    },
    {
      id: 'belirli-sabit', title: 'Kuralın içinde belirli integral', exam: 'AYT',
      see: '$f$’nin kuralında $f$’nin **kendi integrali** duruyor ya da belirli integralin türevi soruluyor.',
      move: 'Sınırları sayı olan integral bir **sayıdır**: adına $A$ de, kuralı yaz, integralini alıp yine $A$’ya eşitle.',
      trap: '$\\dfrac{d}{dx}\\int_1^3 f(x)\\,dx$ ifadesini $f(x)$ sanmak. Sayının türevi 0’dır.',
      make: (rng) => {
        const kind = pick(rng, ['sabit', 'sabit', 'carpan', 'turev']);
        if (kind === 'turev') {
          const [p, q, k, m] = until(rng, () => [int(rng, 0, 2), int(rng, 1, 4), int(rng, 1, 3), nz(rng, -5, 5)], ([x, y]) => y > x); const g = `x^2 ${signed(m)}`; const right = k * (q * q - p * p); const body = `${k === 1 ? '' : k}(${g})`;
          return quiz(rng, {
            stem: `$A = \\dfrac{d}{dx}\\left(${I(p, q, k === 1 ? `(${g})` : body)}\\right)$ ve $B = ${I(p, q, `\\dfrac{d}{dx}\\left(${k === 1 ? g : body}\\right)`)}$ olduğuna göre, $A + B$ kaçtır?`, right,
            wrong: [[2 * right, '$A$ da aynı sayı sanılmış; sınırları sayı olan integralin türevi 0’dır.'], [0, 'Yalnız $A = 0$; $B$’de önce türev, sonra integral alınıyor.'], [k * (q * q + p * p), p ? 'Alt sınırın değeri eklenmiş.' : null], [right + k * m, null], [k * 2 * (q - p), null], [right + 1, null]],
            first: '$A$’da parantezin içi bir **sayı**.', solution: ['$A = 0$: sabit sayının türevi.', `$B$: türev ile integral birbirini siler. $\\left[${k === 1 ? '' : k}(${g})\\right]_{${p}}^{${q}} = ${k * (q * q + m)} ${signed(-k * (p * p + m))} = ${right}$.`], data: { kind, p, q, src: `${k}(${g})` },
          });
        }
        const [p, q, a, b, c] = until(rng, () => [int(rng, 0, 1), int(rng, 1, 4), pick(rng, [2, 2, 4, 6, -2]), int(rng, -5, 6), int(rng, 1, 5)], ([x, y, u, v]) => { const w = y - x; if (w < 1) return false; const T = y * y - x * x; if (kind === 'carpan') return v && T !== 2 && (2 * v * w) % (2 - T) === 0; const S = (u * T) / 2 + v * w; return w !== 1 && S && S % (1 - w) === 0; }); const w = q - p; const T = q * q - p * p;
        const car = kind === 'carpan'; const S = car ? b * w : (a * T) / 2 + b * w; const A = car ? (2 * b * w) / (2 - T) : S / (1 - w); const rule = car ? `${b} + x \\cdot ${I(p, q, 'f(t)', 't')}` : `${lin(a, b)} + ${I(p, q, 'f(t)', 't')}`; const at = car ? b + c * A : a * c + b + A; const right = at; const half = val(rat(T, 2)); const line = car ? `$A = ${S} + ${half === 1 ? '' : tex(half)}A$` : `$A = ${S} + ${w}A$`;
        return quiz(rng, {
          stem: `$f(x) = ${rule}$ olduğuna göre, $f(${c})$ kaçtır?`, right,
          wrong: [[at - (car ? c * A : A), 'İntegralin yerine 0 konmuş.'], [A, 'Bu, integralin değeri; $f$ değeri değil.'], [car ? b + c * S : a * c + b + S, 'İntegral alınırken içerideki $A$ unutulmuş.'], [car ? b - c * A : a * c + b - A, 'İşaret hatası.'], [right + 1, null], [right - 2, null]],
          first: `$${I(p, q, 'f(t)', 't')} = A$ de: $f(x) = ${car ? `${b} + Ax` : `${lin(a, b)} + A`}$.`, solution: [`İki yanın ${say(p)} ile ${say(q)} arası integrali: ${line}.`, `$A = ${A}$, $f(x) = ${car ? poly([b, A]) : poly([b + A, a])}$.`, `$f(${c}) = ${right}$.`], data: { kind, p, q, a, b, c },
        });
      },
    },
    {
      id: 'ust-sinir-x', title: 'Üst sınırda x var', exam: 'AYT',
      see: 'İntegralin üst sınırında $x$, $x^2$ gibi bir ifade; sonuç bir sayı değil, $x$’e bağlı bir **fonksiyon**.',
      move: "Türev alınca integral kalkar: içeriye üst sınırı koy, **üst sınırın türeviyle** çarp. $\\int_a^x f(t)\\,dt$ için $F'(x) = f(x)$.",
      trap: 'Üst sınır $x^2$ iken $2x$ çarpanını unutmak.',
      make: (rng) => {
        const kind = pick(rng, ['duz', 'ic', 'ic', 'esit', 'uc']); const a = int(rng, -1, 3);
        if (kind === 'esit') {
          const [k, c, r] = until(rng, () => [int(rng, -6, 6), int(rng, -2, 6), int(rng, 1, 5)], ([x, y, z]) => x + z !== 0 && 2 * y + x !== 0 && y !== z); const C = -(r * r + k * r); const F = poly([C, k, 1]); const other = -(k + r); if (rng() < 0.5 && other < 0) return quiz(rng, {
            stem: `$a$ pozitif bir gerçel sayı olmak üzere, her $x$ gerçel sayısı için $${I('a', 'x', 'f(t)', 't')} = ${F}$ olduğuna göre, $a$ kaçtır?`, right: r, valid: (v) => v > 0,
            wrong: [[-other, `Öbür kök ${say(other)}; işareti atılmış.`], [Math.abs(C), 'Bu, sabit terimin büyüklüğü.'], [Math.abs(k) || null, null], [r + 1, null], [r + 2, null], [r + 3, null]],
            first: '$x = a$ koy: sınırlar aynı olur, integral 0.', solution: [`$x = a$: $0 = a^2 ${k < 0 ? '-' : '+'} ${coef(Math.abs(k), 'a')} ${signed(C)}$.`.replace('+ 0a ', '').replace('- 0a ', ''), `$(a ${minus(r)})(a ${minus(other)}) = 0$ ve $a > 0$: $a = ${r}$.`], data: { kind: 'kok', F },
          });
          return quiz(rng, {
            stem: `Her $x$ gerçel sayısı için $${I(r, 'x', 'f(t)', 't')} = ${F}$ olduğuna göre, $f(${c})$ kaçtır?`, right: 2 * c + k,
            wrong: [[c * c + k * c + C, 'Türev alınmadan yerine konmuş.'], [2 * c + k + C, 'Sabit terimin türevi 0’dır.'], [2 * c, k ? `$${coef(k, 'x')}$ teriminin türevi (${say(k)}) unutulmuş.` : null], [2 * c + k - (2 * r + k), 'Alt sınırın değeri çıkarılmış; türevde alt sınırın etkisi yok.'], [2 * c + k + 1, null], [2 * c + k - 1, null]],
            first: 'İki yanın türevini al: solda integral kalkar.', solution: [`$f(x) = ${poly([k, 2])}$.`, `$f(${c}) = ${2 * c + k}$.`], data: { kind, F, c },
          });
        }
        if (kind === 'uc') {
          const [r1, r2, min] = until(rng, () => [int(rng, -5, 4), int(rng, -2, 7), rng() < 0.5], ([x, y]) => y > x && x + y !== 0 && x * y !== 0); const body = poly([r1 * r2, -(r1 + r2), 1], 't'); const right = min ? r2 : r1;
          return quiz(rng, {
            stem: `$F(x) = ${I(a, 'x', `(${body})`, 't')}$ fonksiyonunun yerel **${min ? 'minimum' : 'maksimum'}** noktasının apsisi kaçtır?`, right,
            wrong: [[min ? r1 : r2, `Bu, yerel ${min ? 'maksimum' : 'minimum'}: $F'$ orada ${min ? 'artıdan eksiye' : 'eksiden artıya'} geçiyor.`], [a, 'Alt sınır yalnız başlangıç noktasıdır; $F$ orada 0 olur.'], [val(rat(r1 + r2, 2)), "Bu, $F'$ parabolünün tepe noktası."], [-right, 'Kökün işareti ters.'], [right + 1, null], [right - 1, null]],
            first: "$F'(x)$, integralin içidir. Nerede 0 oluyor?", solution: [`$F'(x) = ${poly([r1 * r2, -(r1 + r2), 1])} = (x ${minus(r1)})(x ${minus(r2)})$.`, `$F'$: ${say(r1)} sayısından önce artı, iki kök arasında eksi, ${say(r2)} sayısından sonra artı.`, `Eksiden artıya geçilen yer minimum, artıdan eksiye geçilen yer maksimum: ${say(right)}.`], data: { kind, body, a, min },
          });
        }
        const ic = kind === 'ic'; const [H, h, dh] = ic ? pick(rng, [['x^2', (x) => x * x, (x) => 2 * x], ['x^2', (x) => x * x, (x) => 2 * x], ['x^3', (x) => x ** 3, (x) => 3 * x * x], ['2x', (x) => 2 * x, () => 2], ['3x', (x) => 3 * x, () => 3]]) : ['x', (x) => x, () => 1]; const [g, c] = until(rng, () => [[int(rng, -5, 6), int(rng, -4, 4), H === 'x^3' ? 0 : pick(rng, [1, 1, 2, 3])], nz(rng, ic ? -2 : -3, ic ? 2 : 5)], ([l, x]) => { const v = polyAt(l, h(x)); return l[1] && v && Math.abs(v * dh(x)) <= 400 && (!ic || good(v * dh(x), v, polyAt(l, x) * dh(x))); }); const G = (t) => polyAt(g, t); const src = poly(g, 't'); const right = G(h(c)) * dh(c);
        return quiz(rng, {
          stem: `$F(x) = ${I(a, H, `(${src})`, 't')}$ olduğuna göre, $F'(${c})$ kaçtır?`, right,
          wrong: [[G(h(c)), ic ? `Üst sınırın türevi $${{ 'x^2': '2x', 'x^3': '3x^2', '2x': '2', '3x': '3' }[H]}$ ile çarpılmamış.` : null], [ic ? G(c) * dh(c) : G(c) - G(a), ic ? `İçeriye $${H}$ yerine $x$ konmuş.` : 'Alt sınırın değeri çıkarılmış; türevde alt sınırın etkisi yok.'], [right - G(a), 'Alt sınır sabit: türevde katkısı 0.'], [polyAt(slopeOf(g), c), 'İçerideki ifadenin de türevi alınmış.'], [right + 1, null], [right - 2, null]],
          first: ic ? `İçeriye $t = ${H}$ koy, $${H}$’in türeviyle çarp.` : 'Türev integrali siler: içeride $t$ yerine $x$.', solution: ic ? [`$F'(x) = \\left(${src.replace(/t/g, `(${H})`)}\\right) \\cdot ${{ 'x^2': '2x', 'x^3': '3x^2', '2x': '2', '3x': '3' }[H]}$.`, `$x = ${c}$: $t = ${h(c)}$ için içerisi ${say(G(h(c)))}, çarpan ${say(dh(c))}.`, `$${G(h(c))} \\cdot ${dh(c) < 0 ? `(${dh(c)})` : dh(c)} = ${right}$.`] : [`$F'(x) = ${poly(g)}$.`, `$F'(${c}) = ${plug(g, c)}$.`], data: { kind, src, a, H, c },
        });
      },
    },
    {
      id: 'uc-integral', title: 'Sınırlar serbest: en büyük, en küçük', exam: 'AYT',
      see: '$a < b$ dışında sınırlar serbest; integralin alabileceği **en büyük** ya da **en küçük** değer soruluyor.',
      move: 'Kökleri bul. En küçük için yalnız eksenin **altındaki** parçayı, en büyük için yalnız üstündeki parçayı al: sınırlar köklerdir.',
      trap: 'Tepe noktasını sınır almak. Kökten önce durursan toplanacak alan geride kalır.',
      make: (rng) => {
        const [r1, w, s, ask] = until(rng, () => [int(rng, -5, 4), int(rng, 1, 7), pick(rng, [1, -1]), pick(rng, ['toplam', 'fark', 'deger'])], ([x, y, , k]) => (k === 'deger' ? y % 6 === 0 || y === 3 : true) && 2 * x + y !== 0 && x * (x + y) !== 0); const r2 = r1 + w; const src = poly([s * r1 * r2, -s * (r1 + r2), s]); const word = s > 0 ? 'en küçük' : 'en büyük'; const extreme = val(rat(-s * w ** 3, 6)); const right = { toplam: r1 + r2, fark: w, deger: extreme }[ask];
        return quiz(rng, {
          stem: ask === 'deger' ? `$a < b$ olmak üzere, $${I('a', 'b', `(${src})`)}$ integralinin alabileceği **${word}** değer kaçtır?` : `$a < b$ olmak üzere, $${I('a', 'b', `(${src})`)}$ integrali **${word}** değerini aldığında $${ask === 'toplam' ? 'a + b' : 'b - a'}$ kaçtır?`, right,
          wrong: ask === 'deger' ? [[val(rat(s * w ** 3, 6)), `İşaret ters: ${s > 0 ? 'eksenin altındaki parça eksi' : 'eksenin üstündeki parça artı'} sayılır.`], [val(rat(-s * w * w, 4)), 'Bu, parabolün tepe noktasının ordinatı.'], [val(rat(-s * w ** 3, 4)), 'Alan, dikdörtgen gibi hesaplanmış.'], [val(rat(-s * w ** 3, 12)), 'Yalnız yarısı alınmış.'], [val(rat(-s * (w ** 3 + 6), 6)), null]] : [[ask === 'toplam' ? w : r1 + r2, ask === 'toplam' ? 'Bu, $b - a$.' : 'Bu, $a + b$.'], [ask === 'toplam' ? -(r1 + r2) : r1 * r2, ask === 'toplam' ? 'Kökler toplamının işareti ters alınmış.' : 'Bu, köklerin çarpımı.'], [val(rat(r1 + r2, 2)), 'Bu, tepe noktasının apsisi.'], [right + 1, null], [right - 1, null], [right + 2, null]],
          first: `Parabol ${s > 0 ? 'yukarı' : 'aşağı'} açılıyor: ${s > 0 ? 'eksenin altında' : 'eksenin üstünde'} kalan parça hangi iki sayı arasında?`, solution: [`Kökler ${say(r1)} ve ${say(r2)}. Aradaki parça eksenin ${s > 0 ? 'altında' : 'üstünde'}.`, `${s > 0 ? 'En küçük' : 'En büyük'} değer için tam bu parça alınır: $a = ${r1}$, $b = ${r2}$.`, ask === 'deger' ? `$${I(r1, r2, `(${src})`)} = ${tex(extreme)}$.` : `$${ask === 'toplam' ? `a + b = ${r1} ${signed(r2)}` : `b - a = ${r2} ${minus(r1)}`} = ${right}$.`], data: { src, s, ask },
        });
      },
    },
    {
      id: 'grafikten-alan', title: 'Kırık çizgiden integral', exam: 'AYT',
      see: 'Kural yok; $f$’nin grafiği doğru parçalarından oluşuyor, noktaların koordinatları okunuyor.',
      move: 'Kırılma noktalarından eksene dik in. Dikdörtgen, üçgen, yamuk alanlarını bul; eksenin altındakini eksi yaz.',
      trap: 'Eksenin altındaki parçayı artı toplamak ya da üçgende 2’ye bölmeyi unutmak.',
      make: (rng) => {
        const P = until(rng, () => { const h = [pick(rng, [0, 2, 3, 4]), int(rng, 1, 4) * 1, 0, -int(rng, 1, 4), pick(rng, [0, 0, -2])]; if (rng() < 0.4) h.splice(1, 0, h[0] || 2); const l = [[int(rng, -4, 0), h[0]]]; h.slice(1).forEach((y) => l.push([l.at(-1)[0] + int(rng, 1, 3), y])); const s = pick(rng, [1, 1, -1]); return l.map(([x, y]) => [x, s * y]); }, (l) => l.at(-1)[0] <= 9 && l.slice(1).every(([x, y], i) => ((x - l[i][0]) * (y + l[i][1])) % 2 === 0)); const parts = P.slice(1).map(([x, y], i) => ((x - P[i][0]) * (y + P[i][1])) / 2).filter(Boolean); const [up, down] = [sum(parts.filter((v) => v > 0)), -sum(parts.filter((v) => v < 0))]; const [p, q] = [P[0][0], P.at(-1)[0]]; const k = pick(rng, [0, 0, 1]) ? nz(rng, -2, 3) : 0; const abs = !k && rng() < 0.3; const right = abs ? up + down : up - down + k * (q - p); const body = abs ? '|f(x)|' : k ? `(f(x) ${signed(k)})` : 'f(x)';
        return quiz(rng, {
          stem: `Şekilde $f$ fonksiyonunun $[${p}, ${q}]$ aralığındaki grafiği verilmiştir. $${I(p, q, body)}$ kaçtır?`, right,
          wrong: [[abs ? up - down : up + down + k * (q - p), abs ? 'Eksenin altındaki parça eksi sayılmış; $|f(x)|$ integralinde artıdır.' : 'Eksenin altındaki parça da artı sayılmış.'], [k ? up - down + k : -right, k ? `Sabit ${say(k)}, aralığın uzunluğu ${q - p} ile çarpılmamış.` : 'İşaretler ters alınmış.'], [2 * right, 'Üçgen ve yamuk alanında 2’ye bölünmemiş.'], [up, 'Yalnız eksenin üstündeki parça alınmış.'], [right + 1, null], [right - 1, null]],
          first: 'Grafiğin eksene değdiği ve kırıldığı yerlerden böl.', solution: [`İşaretli alanlar sırayla: ${parts.map((v) => say(v)).join(', ')}.`, abs ? `Hepsi artı: $${parts.map((v) => tex(Math.abs(v))).join(' + ')} = ${right}$.` : `$${parts.map((v, i) => (i ? signed(v) : tex(v))).join(' ')} = ${up - down}$.`, ...(k ? [`Sabit terim: $${k} \\cdot ${q - p} = ${k * (q - p)}$. Toplam ${say(right)}.`] : [])], figure: { x: [Math.min(p, 0) - 0.7, q + 0.8], y: [Math.min(...P.map(([, y]) => y)) - 0.8, Math.max(...P.map(([, y]) => y)) + 0.8], xTickStep: 1, yTickStep: 1, xLabel: 'x', yLabel: 'f', height: 420, items: [{ type: 'poly', points: P, color: 'blue', width: 3.8 }, ...P.map(([x, y]) => ({ type: 'point', x, y, color: 'navy', r: 5 }))], ariaLabel: `f grafiği kırık çizgi: ${P.map(([x, y]) => `x = ${say(x)} için ${say(y)}`).join('; ')}` }, data: { k, abs },
        });
      },
    },
    {
      id: 'mutlak', title: 'İçeride mutlak değer', exam: 'AYT',
      see: 'İçeride $|x - 3|$, $|x^2 - 4|$ ya da $\\dfrac{|x - 3|}{x - 3}$ var ve içeriyi 0 yapan sayı **sınırların arasında**.',
      move: 'İçeriyi 0 yapan sayıda aralığı böl. Eksi olan parçanın işaretini çevir, topla. Doğrusal ise iki üçgen çiz, bitir.',
      trap: 'Mutlak değeri atıp tek integral almak: artı ile eksi birbirini götürür, sonuç küçük çıkar.',
      make: (rng) => {
        const kind = pick(rng, ['dogru', 'dogru', 'isaret', 'kare', 'kare']); const half = (n) => val(rat(n, 2));
        if (kind === 'dogru') {
          const [k, c, l, r] = until(rng, () => [pick(rng, [1, 1, 2, 3]), int(rng, -3, 5), int(rng, 1, 5), int(rng, 1, 5)], ([, , x, y]) => x !== y); const [p, q] = [c - l, c + r]; const right = half(k * (l * l + r * r));
          return quiz(rng, {
            stem: `$${I(p, q, `|${lin(k, -k * c)}|`)}$ kaçtır?`, right, valid: (v) => v > 0,
            wrong: [[half(k * Math.abs(r * r - l * l)), `Mutlak değer atılmış; ${say(c)} sayısının solunda ifade eksi.`], [k * (l * l + r * r), 'Üçgen alanlarında 2’ye bölünmemiş.'], [half(k * r * r), `${say(p)} ile ${say(c)} arası unutulmuş.`], [half(k * l * l), `${say(c)} ile ${say(q)} arası unutulmuş.`], [half(k * (l + r) ** 2), 'İki üçgen yerine tek büyük üçgen alınmış.']],
            first: `$${lin(k, -k * c)} = 0$: $x = ${c}$. Grafik bir **V**.`, solution: [`Solda taban ${l}, boy ${k * l}; sağda taban ${r}, boy ${k * r}.`, `$\\dfrac{${l} \\cdot ${k * l}}{2} + \\dfrac{${r} \\cdot ${k * r}}{2} = ${tex(right)}$.`], data: { kind, src: lin(k, -k * c), p, q },
          });
        }
        if (kind === 'isaret') {
          const [c, l, r, k, back] = until(rng, () => [int(rng, -3, 5), int(rng, 1, 6), int(rng, 1, 6), pick(rng, [1, 1, 2, 3]), rng() < 0.4], ([, x, y]) => x !== y); const [p, q] = [c - l, c + r]; const D = back ? (c ? `${c} - x` : '-x') : lin(1, -c); const right = (back ? -1 : 1) * k * (r - l); const body = `\\dfrac{${k > 1 ? k : ''}|${D}|}{${D}}`;
          return quiz(rng, {
            stem: `$${I(p, q, body)}$ kaçtır?`, right,
            wrong: [[k * (l + r), `Oran her yerde ${k} sayılmış; ${say(c)} sayısının bir yanında $-${k}$.`], [-right, `İşaretler ters: $${D}$, ${say(c)} sayısının **${back ? 'sağında' : 'solunda'}** eksi.`], [0, 'Taraflar eşit uzunlukta değil; birbirini götürmez.'], [k * r, null], [-k * l, null]],
            first: 'Pay ile paydanın büyüklüğü aynı: oran ya artı ya eksi.', solution: [`${say(p)} ile ${say(c)} arası (${l} birim): $${back ? k : -k}$. ${say(c)} ile ${say(q)} arası (${r} birim): $${back ? -k : k}$.`, `$${(back ? k : -k) * l} ${signed((back ? -k : k) * r)} = ${right}$.`], data: { kind, src: D, k, p, q },
          });
        }
        const [r1, r2, p, q] = until(rng, () => { const sym = rng() < 0.5; const a = sym ? -int(rng, 1, 3) : int(rng, -1, 3); const b = sym ? -a : a + int(rng, 1, 4); return [a, b, int(rng, -4, 3), int(rng, 1, 6)]; }, ([a, b, x, y]) => y > x && y - x <= 6 && ((x < b && b < y) || (x < a && a < y))); const g = [r1 * r2, -(r1 + r2), 1]; const F = (x) => 2 * x ** 3 - 3 * (r1 + r2) * x * x + 6 * r1 * r2 * x; const K = [p, ...[r1, r2].filter((r) => r > p && r < q), q]; const D = K.slice(1).map((x, i) => F(x) - F(K[i])); const six = (n) => val(rat(n, 6)); const all = sum(D.map(Math.abs)); const net = sum(D);
        return quiz(rng, {
          stem: `$${I(p, q, `|${poly(g)}|`)}$ kaçtır?`, right: six(all), valid: (v) => v > 0,
          wrong: [[six(Math.abs(net)), 'Mutlak değer atılmış; artı ile eksi birbirini götürmüş.'], [six(Math.max(...D.map(Math.abs))), 'Yalnız bir parça alınmış.'], [six(all + 6), null], [six(2 * all), null], [six(all + 12), null], [six(Math.abs(all - 6)), null], [six(all + 18), null]],
          first: `$${poly(g)} = 0$: hangi kökler ${say(p)} ile ${say(q)} arasında?`, solution: [`Kökler ${say(r1)} ve ${say(r2)}. Bölünme yerleri: ${K.slice(1, -1).map((x) => say(x)).join(', ')}.`, `Parçaların integralleri: ${K.slice(1).map((x, i) => `${say(K[i])} ile ${say(x)} arası $${tex(six(D[i]))}$`).join('; ')}.`, `Eksileri artıya çevir, topla: $${tex(six(all))}$.`], data: { kind, src: poly(g), p, q },
        });
      },
    },
    {
      id: 'cember', title: 'Kök içinde r² − x²', exam: 'AYT',
      see: 'İçeride $\\sqrt{r^2 - x^2}$ var; ters türevi elle bulunmuyor. Sınırlar $-r$, 0, $r$ gibi sayılar.',
      move: '$y = \\sqrt{r^2 - x^2}$ bir **yarım çember**. Şekli çiz, integrali daire alanından oku.',
      trap: '$\\sqrt{r^2 - x^2}$ yerine $r - x$ yazmak ya da çeyrek ile yarımı karıştırmak.',
      make: (rng) => {
        const kind = pick(rng, ['yarim', 'ceyrek', 'eksik', 'kaymis', 'dilim']); const pay = (n, d) => { const v = rat(n, d); const top = v.n === 1 ? '\\pi' : `${v.n}\\pi`; return v.d === 1 ? top : `\\dfrac{${top}}{${v.d}}`; }; const D = (t) => `$${t}$`;
        if (kind === 'dilim') {
          const s = int(rng, 1, 5); const R = 2 * s * s;
          return quiz(rng, {
            stem: `$${I(0, s, `\\left(\\sqrt{${R} - x^2} - x\\right)`)}$ kaçtır?`, right: D(pay(R, 8)), format: String,
            wrong: [[D(pay(R, 4)), 'Çeyrek daire alınmış; $y = x$ doğrusu onu ikiye böler.'], [D(pay(R, 2)), 'Yarım daire alınmış.'], [D(`${pay(R, 8)} - ${tex(rat(s * s, 2))}`), 'Üçgen iki kez çıkarılmış.'], [D(pay(R, 6)), 'Açı 60° sanılmış; $y = x$ doğrusu eksenle 45° yapar.'], [D(pay(R, 1)), null]],
            first: `Yarıçap $\\sqrt{${R}}$. $y = \\sqrt{${R} - x^2}$ ile $y = x$ nerede kesişiyor?`, solution: [`Kesişme $x = ${s}$: sınır tam orası.`, 'Çember ile $y = x$ doğrusu arasında, $y$ eksenine yaslanan 45°’lik dilim kalır.', `$\\dfrac{45}{360} \\cdot \\pi \\cdot ${R} = ${pay(R, 8)}$.`], data: { src: `\\sqrt{${R} - x^2} - x`, p: 0, q: s },
          });
        }
        const r = int(rng, 1, 9); const R = r * r; const h = r + int(rng, 0, 3);
        const [body, p, q, right, wrong, first, solution] = {
          yarim: () => [`\\sqrt{${R} - x^2}`, -r, r, pay(R, 2), [[pay(R, 1), 'Tam daire alınmış; kök hiç eksi çıkmaz, yalnız üst yarı var.'], [pay(R, 4), 'Çeyrek daire alınmış.'], [pay(r, 2), 'Yarıçapın karesi alınmamış.'], [String(2 * R), 'Dikdörtgen gibi hesaplanmış.'], [pay(R, 3), null]], `$y^2 = ${R} - x^2$ hangi şekil?`, [`$x^2 + y^2 = ${R}$: yarıçapı ${r} olan çemberin üst yarısı.`, `Sınırlar çemberin iki ucu: $\\dfrac{\\pi \\cdot ${r}^2}{2} = ${pay(R, 2)}$.`]],
          ceyrek: () => { const left = rng() < 0.5; return [`\\sqrt{${R} - x^2}`, left ? -r : 0, left ? 0 : r, pay(R, 4), [[pay(R, 2), 'Yarım daire alınmış; sınırlardan biri merkez.'], [pay(R, 1), 'Tam daire alınmış.'], [pay(r, 4), 'Yarıçapın karesi alınmamış.'], [String(R), 'Kare gibi hesaplanmış.'], [pay(R, 8), null]], 'Sınırlardan biri çemberin merkezi.', [`$x^2 + y^2 = ${R}$: yarıçap ${r}.`, `Merkezden kenara: çeyrek daire, $\\dfrac{\\pi \\cdot ${r}^2}{4} = ${pay(R, 4)}$.`]]; },
          eksik: () => [`\\left(${h} - \\sqrt{${R} - x^2}\\right)`, -r, r, `${2 * r * h} - ${pay(R, 2)}`, [[`${2 * r * h} - ${pay(R, 1)}`, 'Tam daire çıkarılmış; yalnız üst yarı var.'], [`${r * h} - ${pay(R, 2)}`, `Dikdörtgenin tabanı ${2 * r}, ${r} değil.`], [`${2 * r * h} - ${pay(R, 4)}`, 'Çeyrek daire çıkarılmış.'], [`${r * h} - ${pay(R, 4)}`, 'Yalnız sağ yarı hesaplanmış.'], [`${2 * r * h} + ${pay(R, 2)}`, null]], 'İkiye ayır: dikdörtgen eksi yarım daire.', [`Dikdörtgen: taban ${2 * r}, boy ${h}: ${2 * r * h}.`, `Yarım daire: $\\dfrac{\\pi \\cdot ${r}^2}{2} = ${pay(R, 2)}$.`, `Fark $${2 * r * h} - ${pay(R, 2)}$.`]],
          kaymis: () => { const full = rng() < 0.6; return [`\\sqrt{${2 * r}x - x^2}`, 0, full ? 2 * r : r, full ? pay(R, 2) : pay(R, 4), [[full ? pay(R, 1) : pay(R, 2), full ? 'Tam daire alınmış; kök yalnız üst yarıyı verir.' : `Yarım daire alınmış; ${r} çemberin **merkezi**.`], [full ? pay(R, 4) : pay(R, 1), full ? 'Çeyrek daire alınmış.' : 'Tam daire alınmış.'], [pay(4 * R, 2), `Yarıçap ${2 * r} sanılmış; o çap.`], [pay(r, full ? 2 : 4), 'Yarıçapın karesi alınmamış.'], [pay(R, 8), null], [pay(R, 6), null]], `$${2 * r}x - x^2$ ifadesini tam kareye tamamla.`, [`$${2 * r}x - x^2 = ${R} - (x - ${r})^2$: merkezi $(${r}, 0)$, yarıçapı ${r} olan çember.`, full ? `0 ile ${2 * r} arası yarım daire: $${pay(R, 2)}$.` : `0 ile ${r} arası çeyrek daire: $${pay(R, 4)}$.`]]; },
        }[kind]();
        return quiz(rng, { stem: `$${I(p, q, body)}$ kaçtır?`, right: D(right), format: String, wrong: wrong.map(([t, n]) => [D(t), n]), first, solution, data: { src: body, p, q } });
      },
    },
    {
      id: 'c-dogrusu', title: 'Alanlar y = c doğrusuna göre', exam: 'AYT',
      see: '$f$’nin grafiği ile $y = 3$ gibi **yatay bir doğru** arasındaki alanlar verilmiş; eksenle arasındaki alan yok.',
      move: 'Dikdörtgenle başla: $c \\cdot (b - a)$. Doğrunun üstündeki alanı ekle, altındakini çıkar: $\\int_a^b f(x)\\,dx$ çıkar.',
      trap: 'Doğrunun altındaki alanı da eklemek. O parça dikdörtgenin **eksiği**dir.',
      make: (rng) => {
        const [A, s, c, x0, w] = until(rng, () => [[int(rng, 1, 6), int(rng, 1, 6), int(rng, 1, 6)], pick(rng, [1, -1]), int(rng, 5, 8), int(rng, -4, 2), int(rng, 4, 9)], ([l, sg, k, , t]) => good(...l) && l[0] + l[2] !== l[1] && k * t > 12 && (Math.PI * 3 * Math.max(...l)) / (2 * t) < k - 0.4 && sg); const net = s * (A[0] - A[1] + A[2]); const V = c * w + net; const q = x0 + w; const ask = pick(rng, ['integral', 'integral', 'dogru', 'bolge']); const up = s > 0 ? `${A[0]} ve ${A[2]}` : `${A[1]}`; const down = s > 0 ? `${A[1]}` : `${A[0]} ve ${A[2]}`; const known = ask === 'bolge' ? [String(A[0]), '?', String(A[2])] : A.map(String); const right = { integral: V, dogru: c, bolge: A[1] }[ask];
        return quiz(rng, {
          stem: { integral: `Şekilde $f$ fonksiyonunun grafiği ile $y = ${c}$ doğrusu arasında kalan bölgelerin alanları verilmiştir. $${I(x0, q, 'f(x)')}$ kaçtır?`, dogru: `Şekilde $f$ fonksiyonunun grafiği ile $y = k$ doğrusu arasında kalan bölgelerin alanları verilmiştir. $${I(x0, q, 'f(x)')} = ${V}$ olduğuna göre, $k$ kaçtır?`, bolge: `Şekilde $f$ fonksiyonunun grafiği ile $y = ${c}$ doğrusu arasında kalan üç bölgeden ikisinin alanı verilmiştir. $${I(x0, q, 'f(x)')} = ${V}$ olduğuna göre, ortadaki bölgenin alanı kaç birimkaredir?` }[ask], right, valid: (v) => v > 0,
          wrong: { integral: [[c * w + sum(A), 'Bütün bölgeler eklenmiş; doğrunun altındakiler çıkarılır.'], [Math.abs(net), `Dikdörtgen ($${c} \\cdot ${w}$) eklenmemiş.`], [c * w - net, 'Üstteki ile alttaki yer değiştirmiş.'], [c * w, 'Doğru ile eğri arasındaki bölgeler hesaba katılmamış.']], dogru: [[val(rat(V, w)), 'Üstteki ve alttaki bölgeler hesaba katılmamış.'], [val(rat(V + net, w)), 'Bölgelerin işareti ters alınmış.'], [V - net, `Bu, dikdörtgenin alanı; taban ${w}.`], [c + 1, null], [c - 1, null]], bolge: [[A[0] + A[2], 'Yalnız iki kenardaki bölge toplanmış.'], [Math.abs(V - c * w), 'Bu, üç bölgenin işaretli toplamı.'], [Math.abs(V - c * w) + 1, null], [A[1] + 2, null], [A[1] + 1, null]] }[ask],
          first: `Taban $${q} ${minus(x0)} = ${w}$. Önce yüksekliği ${ask === 'dogru' ? '$k$' : c} olan dikdörtgeni düşün.`, solution: { integral: [`Dikdörtgen: $${c} \\cdot ${w} = ${c * w}$. Doğrunun üstünde ${up}, altında ${down}.`, `$${c * w} ${signed(s * A[0])} ${signed(-s * A[1])} ${signed(s * A[2])} = ${V}$.`], dogru: [`$${w}k ${signed(s * A[0])} ${signed(-s * A[1])} ${signed(s * A[2])} = ${V}$.`, `$${w}k = ${V - net}$, $k = ${c}$.`], bolge: [`Dikdörtgen: $${c} \\cdot ${w} = ${c * w}$. Ortadaki alana $S$ de; doğrunun ${s > 0 ? 'altında' : 'üstünde'}.`, `$${c * w} ${signed(s * A[0])} ${s > 0 ? '-' : '+'} S ${signed(s * A[2])} = ${V}$, $S = ${A[1]}$.`] }[ask], figure: around(A, s, c, x0, w, known, ask === 'dogru' ? 'k' : String(c)), data: { ask, V, c, x0, q, s, A: ask === 'bolge' ? [A[0], 0, A[2]] : A },
        });
      },
    },
    {
      id: 'toplam-ic', title: 'Aynı sınırlar, çok integral', exam: 'AYT',
      see: 'Sınırları **aynı** olan birçok integral toplanıyor ya da çıkarılıyor; her biri ayrı ayrı uzun sürer.',
      move: 'Tek integralde birleştir, önce **içerideki** toplamı yap: sadeleşir, ortak çarpana ya da $(1 + x)^n$ açılımına döner.',
      trap: 'Sınırlar farklıyken içleri toplamak. Bu yol yalnız sınırlar aynıysa geçerli.',
      make: (rng) => {
        const kind = pick(rng, ['kat', 'fark', 'fark', 'binom']); const F2 = (n, d) => val(rat(n, d));
        if (kind === 'binom') {
          const n = int(rng, 3, 6); const C = (k) => range(1, k).reduce((v, i) => (v * (n - i + 1)) / i, 1); const right = F2(2 ** (n + 1) - n - 3, n + 1); const term = (k) => `\\dbinom{${n}}{${k}}${I(0, 1, k === 1 ? 'x' : `x^${k}`)}`;
          return quiz(rng, {
            stem: `$${range(1, n - 1).map(term).join(' + ')}$ toplamı kaçtır?`, right,
            wrong: [[F2(2 ** (n + 1) - 1, n + 1), `Açılımın başındaki 1 ile sonundaki $x^${n}$ toplamda yok; onlar çıkarılmalı.`], [2 ** n - 2, 'İntegral alınmadan $x = 1$ konmuş.'], [F2(2 ** (n + 1) - 2, n + 1), 'Yalnız son terim çıkarılmış; baştaki 1 de toplamda yok.'], [F2(2 ** (n + 1), n + 1), null], [F2(2 ** (n + 1) - n - 3 + 2 * (n + 1), n + 1), null], [F2(2 ** (n + 1) - n - 3 + n + 1, n + 1), null], [F2(2 ** (n + 1) - n - 2, n + 1), null]],
            first: `$(1 + x)^${n}$ açılımını hatırla. Hangi terimler eksik?`, solution: [`İçerisi $(1 + x)^${n} - 1 - x^${n}$.`, `$${I(0, 1, `(1 + x)^${n}`)} = \\dfrac{2^${n + 1} - 1}{${n + 1}}$, $${I(0, 1, `(1 + x^${n})`)} = 1 + \\dfrac{1}{${n + 1}}$.`, `$${tex(rat(2 ** (n + 1) - 1, n + 1))} - ${tex(rat(n + 2, n + 1))} = ${tex(right)}$.`], data: { kind, n, C: range(1, n - 1).map(C) },
          });
        }
        if (kind === 'kat') {
          const [n, p, q, m] = until(rng, () => [int(rng, 4, 9), int(rng, 0, 2), int(rng, 1, 4), pick(rng, [1, 1, 2])], ([k, x, y, t]) => { const v = (k * (k + 1) * (y ** (t + 1) - x ** (t + 1))) / (2 * (t + 1)); return y > x && Number.isInteger(v) && v <= 500; }); const T = (n * (n + 1)) / 2; const N = m + 1; const G = q ** N - p ** N; const right = (T * G) / N; const X = m === 1 ? 'x' : 'x^2'; const term = (k) => I(p, q, k === 1 ? X : `${k}${X}`);
          return quiz(rng, {
            stem: `$${term(1)} + ${term(2)} + ${term(3)} + \\cdots + ${term(n)}$ toplamı kaçtır?`, right, valid: (v) => v > 0,
            wrong: [[T * G, `$\\int ${X}\\,dx$ alınırken ${N} sayısına bölünmemiş.`], [F2(n * G, N), 'Katsayılar toplanmamış, yalnız terimler sayılmış.'], [F2(n * n * G, N), null], [T, 'Bu, yalnız katsayıların toplamı.'], [right + T, null], [right + n, null]],
            first: `Hepsinin sınırı aynı: ortak çarpan $${term(1)}$.`, solution: [`Katsayılar: $1 + 2 + \\cdots + ${n} = ${T}$.`, `$${term(1)} = ${tex(rat(G, N))}$.`, `$${T} \\cdot ${tex(rat(G, N))} = ${right}$.`], data: { kind, n, p, q, m },
          });
        }
        const [n, k, p, q] = until(rng, () => [pick(rng, [1, 2, 2, 3]), int(rng, 1, 4), int(rng, 0, 2), int(rng, 1, 3)], ([t, c, x, y]) => y > x && (4 * c * (y ** (t + 1) - x ** (t + 1))) % (t + 1) === 0); const X = n === 1 ? 'x' : `x^${n}`; const N = n + 1; const right = (4 * k * (q ** N - p ** N)) / N;
        return quiz(rng, {
          stem: `$${I(p, q, `(${X} + ${k})^2`)} - ${I(p, q, `(${X} - ${k})^2`)}$ farkı kaçtır?`, right,
          wrong: [[2 * k * k * (q - p), `$2 \\cdot ${k}^2$ kalmış; kare terimler birbirini götürür, **ortadaki** terim kalır.`], [val(rat(2 * k * (q ** N - p ** N), N)), 'Ortadaki terim iki parantezden de gelir: $2ab - (-2ab) = 4ab$.'], [0, 'İki kare eşit sanılmış.'], [4 * k * (q ** N - p ** N), `Yeni üsse, ${N} sayısına bölünmemiş.`], [right + k, null], [right + 2 * k, null]],
          first: 'Sınırlar aynı: önce içeriyi çıkar.', solution: [`$(a + b)^2 - (a - b)^2 = 4ab$: içeride $${4 * k}${X}$ kalır.`, `$${I(p, q, `${4 * k}${X}`)} = \\left[${tex(rat(4 * k, N)) === '1' ? '' : tex(rat(4 * k, N))}x^{${N}}\\right]_{${p}}^{${q}} = ${right}$.`], data: { kind, n, k, p, q },
        });
      },
    },
    {
      id: 'simetri-hile', title: 'Aynasıyla topla', exam: 'AYT',
      see: 'İçeride $f(x)$ ile $f(a + b - x)$ birlikte duruyor ya da çarpımın kökleri aralığın **ortasına göre simetrik**. Doğrudan integral alınamıyor.',
      move: '$x$ yerine (alt sınır + üst sınır $- x$) koy: integral aynı kalır. İkisini topla, 2’ye böl.',
      trap: '$f$ verilmedi diye soruyu bırakmak. Sonuç $f$’ye bağlı değildir.',
      make: (rng) => {
        const kind = pick(rng, ['yarim', 'yarim', 'orta', 'esit']); const half = (n) => val(rat(n, 2));
        if (kind === 'yarim') {
          const [p, w, k, i] = [pick(rng, [0, 0, 1, 2, 3]), int(rng, 1, 9), pick(rng, [1, 1, 2, 4]), int(rng, 0, 2)]; const q = p + w; const s = p + q; const [u, v] = [['f(x)', `f(${s} - x)`], ['\\sqrt{x}', `\\sqrt{${s} - x}`], [`${s} - x`, 'x'].map((t, j) => (j ? '\\sqrt[3]{x}' : `\\sqrt[3]{${s} - x}`))][i]; const right = half(k * w);
          return quiz(rng, {
            stem: `${i ? '' : 'Pozitif değerli, sürekli bir $f$ fonksiyonu için '}$${I(p, q, `\\dfrac{${k > 1 ? `${k}${i ? '' : ' \\cdot '}` : ''}${u}}{${u} + ${v}}`)}$ kaçtır?`, right, valid: (x) => x > 0,
            wrong: [[k * w, 'İkisinin toplamı bu; tek integral bunun **yarısı**.'], ...(k > 1 ? [[half(w), `Paydaki ${k} çarpanı unutulmuş.`]] : []), [half(k * s), p ? 'Sınırlar toplanmış; aralığın uzunluğu gerekir.' : null], [half(k * w + 1), null], [half(k * w + 2), null], [half(k * w + 3), null], [half(Math.abs(k * w - 1)) || null, null], [half(k * w + 4), null], [half(k * w + 5), null]],
            first: `$x$ yerine $${s} - x$ yazınca pay ile paydanın öbür terimi yer değiştirir.`, solution: [`İntegrale $A$ de. $x \\to ${s} - x$: $A$ aynı kalır, payda aynı, pay $${k > 1 ? `${k}${i ? '' : ' \\cdot '}` : ''}${v}$ olur.`, `İkisini topla: $2A = ${I(p, q, String(k))} = ${k * w}$.`, `$A = ${tex(right)}$.`], data: { kind, p, q, k },
          });
        }
        if (kind === 'orta') {
          const [m, n, c] = [int(rng, 1, 4), pick(rng, [3, 5]), nz(rng, -5, 6)]; const e = (n - 1) / 2; const [p, q] = [m - e, m + e]; const roots = range(p, q); const prod = roots.map((r) => (r ? `(x ${minus(r)})` : 'x')).join(''); const right = c * 2 * e;
          return quiz(rng, {
            stem: `$${I(p, q, `\\left(${prod} ${signed(c)}\\right)`)}$ kaçtır?`, right,
            wrong: [[0, `Çarpım 0 verir, ama sabit terim ${say(c)} kalır.`], [c, `Sabit terim aralığın uzunluğu ${2 * e} ile çarpılmamış.`], [-right, null], [c * q, p ? null : 'Alt sınır hesaba katılmamış.'], [right + 1, null], [right - 1, null]],
            first: `Kökler ${roots.map((r) => say(r)).join(', ')}: ortaları ${m}. Aralığın ortası da ${m}.`, solution: [`${n} çarpan $x = ${m}$ noktasına göre simetrik ve sayısı tek: sağdaki alan soldakini götürür, 0.`, `Sabit: $${c} \\cdot ${2 * e} = ${right}$.`], data: { kind, p, q, src: `${prod} ${signed(c)}` },
          });
        }
        const [p, w, c, V] = until(rng, () => [int(rng, -2, 3), int(rng, 2, 6), nz(rng, -4, 9), nz(rng, -9, 14)], ([, y, z, t]) => (y * z) % 2 === 0 && y * z !== t && y * z !== 2 * t); const q = p + w; const s = p + q; const give = rng() < 0.5; const back = s ? `${s} - x` : '-x';
        return quiz(rng, give ? {
          stem: `Gerçel sayılarda sürekli bir $f$ fonksiyonu her $x$ için $f(x) + f(${back}) = ${c}$ eşitliğini sağlıyor. $${I(p, q, 'f(x)')}$ kaçtır?`, right: (c * w) / 2,
          wrong: [[c * w, 'İki integralin toplamı bu; 2’ye bölünmemiş.'], [val(rat(c, 2)), `Aralığın uzunluğu ${w} ile çarpılmamış.`], [c, 'Eşitliğin sağ yanı olduğu gibi yazılmış.'], [-(c * w) / 2, null], [(c * w) / 2 + 1, null]],
          first: `$${I(p, q, `f(${back})`)}$ ile $${I(p, q, 'f(x)')}$ eşit mi?`, solution: [`$x \\to ${back}$ dönüşümü sınırları birbirine çevirir: iki integral **eşit**.`, `$2${I(p, q, 'f(x)')} = ${I(p, q, String(c))} = ${c * w}$. Sonuç ${say((c * w) / 2)}.`], data: { kind, give, p, q, s, c },
        } : {
          stem: `$${I(p, q, 'f(x)')} = ${V}$ olduğuna göre, $${I(p, q, `\\left(f(${back}) ${signed(c)}\\right)`)}$ kaçtır?`, right: V + c * w,
          wrong: [[-V + c * w, `$f(${back})$ integrali eksi sayılmış; ayna alanı değiştirmez.`], [V + c, `Sabit ${say(c)}, aralığın uzunluğu ${w} ile çarpılmamış.`], [V, `Sabit ${say(c)} unutulmuş.`], [V - c * w, null], [V + c * w + 1, null]],
          first: `$${back}$: ${say(p)} yerine ${say(q)}, ${say(q)} yerine ${say(p)} gelir. Aralık aynı.`, solution: [`Ayna alanı değiştirmez: $${I(p, q, `f(${back})`)} = ${V}$.`, `Sabit: $${c} \\cdot ${w} = ${c * w}$. Toplam ${say(V + c * w)}.`], data: { kind, give, p, q, s, c, V },
        });
      },
    },
    {
      id: 'ters-fonksiyon', title: 'f ile f⁻¹ yan yana', exam: 'AYT',
      see: '$\\int f$ ile $\\int f^{-1}$ birlikte; ikincinin sınırları $f(a)$ ile $f(b)$. $x^2$ ile $\\sqrt{x}$ çifti de aynı soru.',
      move: 'Şekli çiz: $f$’nin altı ile solu birlikte bir köşe parçasıdır. Artan $f$ için toplam $b \\cdot f(b) - a \\cdot f(a)$.',
      trap: 'Küçük dikdörtgeni ($a \\cdot f(a)$) çıkarmayı unutmak.',
      make: (rng) => {
        const kind = pick(rng, ['toplam', 'toplam', 'biri', 'kural', 'azalan']);
        if (kind === 'kural') {
          const [p, q, k] = until(rng, () => [int(rng, 0, 2), int(rng, 1, 4), int(rng, -3, 5)], ([x, y, z]) => y > x && (z >= 0 || x * x + z >= 0)); const [u, v] = [p * p + k, q * q + k]; const right = q * v - p * u; const root = k ? `\\sqrt{x ${minus(k)}}` : '\\sqrt{x}'; const body = k ? `(x^2 ${signed(k)})` : 'x^2';
          return quiz(rng, {
            stem: `$${I(p, q, body)} + ${I(u, v, root)}$ toplamı kaçtır?`, right, valid: (x) => x > 0,
            wrong: [[q * v, p * u ? `Küçük dikdörtgen $${p} \\cdot ${u}$ çıkarılmamış.` : null], [q * v + p * u, p * u ? 'Küçük dikdörtgen eklenmiş; çıkarılmalı.' : null], [v - u, null], [(q - p) * (v - u), 'Kenarların farkı çarpılmış; $a$ ile $f(a)$’nın eksene uzaklığı unutulmuş.'], [right + 1, null], [right - 1, null], [right + 2, null]],
            first: `$y = x^2${k ? ` ${signed(k)}` : ''}$ ($x \\ge 0$) ile $y = ${root}$ birbirinin tersi.`, solution: [`$f(${p}) = ${u}$, $f(${q}) = ${v}$: ikinci integralin sınırları tam bunlar.`, `Toplam $${q} \\cdot ${v} - ${p} \\cdot ${u} = ${right}$.`], data: { kind, a: body, b: root, p, q, u, v },
          });
        }
        const [p, q, u, v, A] = until(rng, () => [int(rng, 0, 4), int(rng, 2, 9), int(rng, 0, 5), int(rng, 2, 10), int(rng, 3, 50)], ([x, y, a, b, t]) => y > x + 1 && b > a + 1 && t > (y - x) * a && t < (y - x) * b && t !== y * b - x * a - t && good(y * b - x * a, y * b, y * b + x * a, t)); const down = kind === 'azalan'; const [fp, fq] = down ? [v, u] : [u, v]; const right = kind === 'toplam' ? q * v - p * u : down ? A + p * v - q * u : q * v - p * u - A;
        return quiz(rng, kind === 'toplam' ? {
          stem: `Artan ve sürekli bir $f$ fonksiyonu için $f(${p}) = ${u}$ ve $f(${q}) = ${v}$ olduğuna göre, $${I(p, q, 'f(x)')} + ${I(u, v, 'f^{-1}(x)')}$ kaçtır?`, right, valid: (x) => x > 0,
          wrong: [[q * v, p * u ? `Küçük dikdörtgen $${p} \\cdot ${u} = ${p * u}$ çıkarılmamış.` : null], [q * v + p * u, p * u ? 'Küçük dikdörtgen eklenmiş; çıkarılmalı.' : null], [(q - p) * (v - u), 'Kenarların farkı çarpılmış.'], [q * u + p * v, null], [right + 1, null], [right - 1, null], [right + 2, null]],
          first: `Büyük dikdörtgen: $${q} \\cdot ${v}$. İçinden ne çıkacak?`, solution: ['İlk integral eğrinin **altı**, ikincisi eğrinin **solu**.', `$${q} \\cdot ${v} - ${p} \\cdot ${u} = ${right}$.`], data: { kind, p, q, u, v },
        } : {
          stem: `${down ? 'Azalan' : 'Artan'} ve sürekli bir $f$ fonksiyonu için $f(${p}) = ${fp}$, $f(${q}) = ${fq}$ ve $${I(p, q, 'f(x)')} = ${A}$ olduğuna göre, $${I(u, v, 'f^{-1}(x)')}$ kaçtır?`, right, valid: (x) => x > 0,
          wrong: down ? [[q * v - p * u - A, 'Artan fonksiyonun şekli kullanılmış; burada eğri iniyor.'], [A, 'Ters fonksiyonun alanı aynı sanılmış.'], [A + p * v, q * u ? `Alttaki $${q} \\cdot ${u}$ dikdörtgeni çıkarılmamış.` : null], [A - q * u, p * v ? `Soldaki $${p} \\cdot ${v}$ dikdörtgeni eklenmemiş.` : null], [right + 1, null], [right + 2, null], [right + 3, null]] : [[q * v - A, p * u ? `Küçük dikdörtgen $${p} \\cdot ${u} = ${p * u}$ çıkarılmamış.` : null], [A, 'Ters fonksiyonun alanı aynı sanılmış.'], [q * v - p * u, `$f$ integrali (${A}) çıkarılmamış.`], [right + p * u + p * u, p * u ? 'Küçük dikdörtgen eklenmiş.' : null], [right + 1, null], [right + 2, null], [right + 3, null]],
          first: 'Şekli çiz. Aranan alan eğri ile $y$ ekseni arasında.', solution: down ? [`Eğrinin solundaki alan: altındaki alana soldaki $${p} \\cdot ${v}$ dikdörtgeni eklenir, alttaki $${q} \\cdot ${u}$ dikdörtgeni çıkar.`, `$${A} + ${p * v} - ${q * u} = ${right}$.`] : [`İkisi birlikte $${q} \\cdot ${v} - ${p} \\cdot ${u} = ${q * v - p * u}$.`, `$${q * v - p * u} - ${A} = ${right}$.`], data: { kind, p, q, fp, fq, u, v, A },
        });
      },
    },
    {
      id: 'x-kare-ic', title: 'İçeride f(x²), f′(x³) ya da f(√x)', exam: 'AYT',
      see: "$f$’nin içinde $x^2$, $x^3$, $\\sqrt{x}$ ya da $\\dfrac{1}{x}$ var; **türevi dışarıda** çarpan olarak duruyor. $f$ bilinmiyor.",
      move: 'İçeriye $u$ de. Sınırları $u$’ya çevir, dışarıdaki çarpanı $du$’ya çevir, kalan sayıyı öne yaz.',
      trap: 'Sınırları $x$’in sınırları olarak bırakmak: $f$’nin bilinen integrali hangi sayılar arasındaysa $u$ oraya gitmeli.',
      make: (rng) => {
        const kind = pick(rng, ['kup', 'turev', 'turev', 'kok', 'ters']);
        const make = { kup: () => { const [p, q] = until(rng, () => [int(rng, -1, 2), int(rng, 1, 3)], ([x, y]) => y > x); return { P: p ** 3, Q: q ** 3, p, q, body: 'x^2 \\cdot f(x^3)', u: 'x^3', k: [1, 3], du: 'x^2\\,dx = \\dfrac{1}{3}\\,du', w: 3 }; }, turev: () => { const [p, q, m] = until(rng, () => [int(rng, 0, 2), int(rng, 1, 4), int(rng, -4, 4)], ([x, y]) => y > x); return { P: p * p + m, Q: q * q + m, p, q, body: `x \\cdot f'(x^2${m ? ` ${signed(m)}` : ''})`, u: `x^2${m ? ` ${signed(m)}` : ''}`, k: [1, 2], du: 'x\\,dx = \\dfrac{1}{2}\\,du', w: 2 }; }, kok: () => { const [p, q] = until(rng, () => [int(rng, 1, 3), int(rng, 2, 5)], ([x, y]) => y > x); return { P: p, Q: q, p: p * p, q: q * q, body: '\\dfrac{f(\\sqrt{x})}{\\sqrt{x}}', u: '\\sqrt{x}', k: [2, 1], du: '\\dfrac{dx}{\\sqrt{x}} = 2\\,du', w: 2 }; }, ters: () => { const [a, b] = until(rng, () => [int(rng, 1, 3), int(rng, 2, 6)], ([x, y]) => y > x); return { P: b, Q: a, p: rat(1, b), q: rat(1, a), body: '\\dfrac{1}{x^2} \\cdot f\\left(\\dfrac{1}{x}\\right)', u: '\\dfrac{1}{x}', k: [-1, 1], du: '\\dfrac{dx}{x^2} = -du', w: 1 }; } }[kind]();
        const { P, Q, p, q, body, u, k, du, w } = make; const lim = (v) => (v.d > 1 ? `${v.n}/${v.d}` : v.n ?? v); const L = I(lim(p), lim(q), body);
        if (kind === 'turev') {
          const [A, B] = until(rng, () => [int(rng, -8, 9), int(rng, -8, 12)], ([x, y]) => x !== y && (y - x) % 2 === 0 && x + y !== 0); const V = (B - A) / 2; const ask = rng() < 0.5;
          return quiz(rng, ask ? {
            stem: `$${L} = ${V}$ ve $f(${P}) = ${A}$ olduğuna göre, $f(${Q})$ kaçtır?`, right: B,
            wrong: [[A + V, '$x\\,dx = \\dfrac{1}{2}\\,du$; bu $\\dfrac{1}{2}$ hesaba katılmamış.'], [2 * V, `$f(${P})$ eklenmemiş; bu yalnız fark.`], [A - 2 * V, 'Fark ters yönde alınmış.'], [val(rat(2 * A + V, 2)), null], [B + 1, null], [B - 1, null]],
            first: `$u = ${u}$: sınırlar ${say(P)} ve ${say(Q)}.`, solution: [`$${L} = \\dfrac{1}{2}\\left(f(${Q}) - f(${P})\\right) = ${V}$.`, `$f(${Q}) - f(${P}) = ${2 * V}$, $f(${Q}) = ${A} ${signed(2 * V)} = ${B}$.`], data: { kind, V, A, P, Q, p, q, m: P - p * p, ask },
          } : {
            stem: `$f(${P}) = ${A}$ ve $f(${Q}) = ${B}$ olduğuna göre, $${L}$ kaçtır?`, right: V,
            wrong: [[B - A, '$x\\,dx = \\dfrac{1}{2}\\,du$; bu $\\dfrac{1}{2}$ unutulmuş.'], [2 * (B - A), '2 ile çarpılmış; bölünmeliydi.'], [-V, 'Alt eksi üst yapılmış.'], [val(rat(A + B, 2)), 'Değerler toplanmış; çıkarılmalı.'], [V + 1, null], [V - 1, null]],
            first: `$u = ${u}$: sınırlar ${say(P)} ve ${say(Q)}.`, solution: [`$${du}$: $${L} = \\dfrac{1}{2}${I(P, Q, "f'(u)", 'u')}$.`, `$\\dfrac{1}{2}(${B} ${minus(A)}) = ${V}$.`], data: { kind, A, B, P, Q, p, q, m: P - p * p, ask },
          });
        }
        const [lo, hi] = kind === 'ters' ? [Q, P] : [P, Q]; const T = until(rng, () => nz(rng, -8, 9), (t) => t * w); const V = T * w; const [given, right] = kind === 'kok' ? [T, 2 * T] : kind === 'ters' ? [T, T] : [V, T]; const other = { kup: [[given, '$x^2\\,dx = \\dfrac{1}{3}\\,du$; bu $\\dfrac{1}{3}$ unutulmuş.'], [3 * given, '3 ile çarpılmış; bölünmeliydi.']], kok: [[given, '$\\dfrac{dx}{\\sqrt{x}} = 2\\,du$; bu 2 unutulmuş.'], [val(rat(given, 2)), '2’ye bölünmüş; çarpılmalıydı.']], ters: [[-given, 'Sınırlar yer değiştirir ve $dx$’ten bir eksi gelir: iki eksi birbirini götürür.'], [2 * given, null], [val(rat(given, 2)), null]] }[kind];
        return quiz(rng, {
          stem: `Sürekli bir $f$ fonksiyonu için $${I(lo, hi, 'f(x)')} = ${given}$ olduğuna göre, $${L}$ kaçtır?`, right,
          wrong: [...other, [-right, 'İşaret hatası.'], [right + 1, null], [right - 1, null], [right + 2, null]],
          first: `$u = ${u}$: $x = ${lim(p)}$ için ${say(P)}, $x = ${lim(q)}$ için ${say(Q)}.`, solution: [`$${du}$.`, kind === 'ters' ? `$${L} = -${I(P, Q, 'f(u)', 'u')} = ${I(Q, P, 'f(u)', 'u')} = ${right}$.` : `$${L} = ${k[1] === 1 ? k[0] : `\\dfrac{${k[0]}}{${k[1]}}`}${I(P, Q, 'f(u)', 'u')} = ${right}$.`], data: { kind, P, Q, p: numeric(p), q: numeric(q), lo, hi, given },
        });
      },
    },
    {
      id: 'kaydir-ac', title: 'İçini tek harf yap, sonra aç', exam: 'AYT',
      see: 'Parantezin ya da kökün içi $x - 2$ gibi doğrusal; dışarıda **ayrıca** bir $x$ var. Çarpım açılamıyor ya da çok uzuyor.',
      move: '$u = x - 2$, $x = u + 2$, $dx = du$. Sınırları da kaydır: artık $(u + 2)u^3$ açılır.',
      trap: 'Dışarıdaki $x$’i $u$ yapmak. $x = u + 2$’dir.',
      make: (rng) => {
        const kok = rng() < 0.45; const F2 = (n, d) => val(rat(n, d));
        if (kok) {
          const [s, t, m] = until(rng, () => [int(rng, 0, 2), int(rng, 1, 3), nz(rng, -5, 6)], ([x, y]) => y > x); const [P, Q] = [s * s, t * t]; const [p, q] = [P - m, Q - m]; const f5 = t ** 5 - s ** 5; const f3 = t ** 3 - s ** 3; const right = F2(6 * f5 - 10 * m * f3, 15);
          return quiz(rng, {
            stem: `$${I(p, q, `x\\sqrt{x ${signed(m)}}`)}$ kaçtır?`, right,
            wrong: [[F2(2 * f5, 5), `Dışarıdaki $x$, $u$ yapılmış; $x = u ${minus(m)}$.`], [F2(6 * f5 + 10 * m * f3, 15), `$x = u ${minus(m)}$ yerine $x = u ${signed(m)}$ yazılmış.`], [F2(2 * f3, 3), 'Dışarıdaki $x$ hiç hesaba katılmamış.'], [F2(-(6 * f5 - 10 * m * f3), 15), null], [F2(6 * f5 - 10 * m * f3 + 15, 15), null], [F2(6 * f5 - 10 * m * f3 - 15, 15), null]],
            first: `$u = x ${signed(m)}$: sınırlar ${P} ve ${Q}, $x = u ${minus(m)}$.`, solution: [`$${I(P, Q, `(u ${minus(m)})\\sqrt{u}`, 'u')} = ${I(P, Q, `\\left(u^{3/2} ${m > 0 ? '-' : '+'} ${coef(Math.abs(m), 'u^{1/2}')}\\right)`, 'u')}$.`, `$\\dfrac{2}{5}\\left(${t}^5 - ${s}^5\\right) ${m > 0 ? '-' : '+'} \\dfrac{${2 * Math.abs(m)}}{3}\\left(${t}^3 - ${s}^3\\right) = ${tex(right)}$.`], data: { src: `x\\sqrt{x ${signed(m)}}`, p, q },
          });
        }
        const [m, n, P, w] = until(rng, () => [nz(rng, -4, 5), int(rng, 3, 5), int(rng, -1, 0), int(rng, 1, 2)], ([, , x, y]) => x + y > 0); const Q = P + w; const [p, q] = [P + m, Q + m]; const D = (e) => Q ** e - P ** e; const num = (n + 1) * D(n + 2) + m * (n + 2) * D(n + 1); const den = (n + 1) * (n + 2); const right = F2(num, den);
        return quiz(rng, {
          stem: `$${I(p, q, `x(x ${minus(m)})^${n}`)}$ kaçtır?`, right,
          wrong: [[F2(D(n + 2), n + 2), `Dışarıdaki $x$, $u$ yapılmış; $x = u ${signed(m)}$.`], [F2((n + 1) * D(n + 2) - m * (n + 2) * D(n + 1), den), `$x = u ${signed(m)}$ yerine $x = u ${minus(m)}$ yazılmış.`], [F2(D(n + 1), n + 1), 'Dışarıdaki $x$ hiç hesaba katılmamış.'], [F2(-num, den), null], [F2(num + den, den), null], [F2(num - den, den), null], [F2(num + 2 * den, den), null]],
          first: `$u = x ${minus(m)}$: sınırlar ${say(P)} ve ${say(Q)}, $x = u ${signed(m)}$.`, solution: [`$${I(P, Q, `(u ${signed(m)})u^${n}`, 'u')} = ${I(P, Q, `\\left(u^{${n + 1}} ${m < 0 ? '-' : '+'} ${coef(Math.abs(m), `u^{${n}}`)}\\right)`, 'u')}$.`, `$\\left[\\dfrac{u^{${n + 2}}}{${n + 2}} ${m < 0 ? '-' : '+'} \\dfrac{${coef(Math.abs(m), `u^{${n + 1}}`)}}{${n + 1}}\\right]_{${P}}^{${Q}} = ${tex(right)}$.`], data: { src: `x(x ${minus(m)})^${n}`, p, q },
        });
      },
    },
    {
      id: 'donusum-sinir', title: '“Hangi integral elde edilir?”', exam: 'AYT',
      see: '$u = \\sqrt{x} + 1$ gibi bir dönüşüm **soruda verilmiş**; şıklarda yeni integraller duruyor, sonuç istenmiyor.',
      move: 'Dört kalemi sırayla çevir: alt sınır, üst sınır, içerisi, $dx$. Her adımda uymayan şıkları ele.',
      trap: 'Yalnız içeriyi çevirip eski sınırları bırakmak. Şıkların çoğu bu yanlıştır.',
      make: (rng) => {
        const kind = pick(rng, ['kok', 'kok', 'kaydir', 'kare', 'dogru']); const T = (k, a, b, body) => `$${k}${I(a, b, body, 'u')}$`; const P0 = (a, b, n) => (b ** (n + 1) - a ** (n + 1)) / (n + 1); const P1 = (a, b, c, n) => P0(a, b, n + 1) + c * P0(a, b, n); const alone = (v, others) => others.every((t) => Math.abs(t - v) > 1e-6); const pack = (stem, right, wrong, first, solution, data) => quiz(rng, { stem: `$${stem[0]}$ integralinde $${stem[1]}$ dönüşümü yapılırsa aşağıdakilerden hangisi elde edilir?`, right, format: String, wrong, first, solution, data });
        if (kind === 'kok') {
          const [s, t, m, c] = until(rng, () => [int(rng, 1, 3), int(rng, 2, 5), nz(rng, -3, 5), int(rng, 1, 5)], ([x, y, z, e]) => y > x && z + e !== 0 && x + z + e > 0 && x + z !== x * x && y + z !== y * y); const [p, q] = [s * s, t * t]; const [P, Q] = [s + m, t + m]; const inner = `\\sqrt{x} ${signed(m + c)}`; const top = `2(u ${minus(m)})`; const low = `u ${signed(c)}`;
          return pack([I(p, q, `\\dfrac{1}{${inner}}`), `u = \\sqrt{x} ${signed(m)}`], T('', P, Q, `\\dfrac{${top}}{${low}}`), [[T('', p, q, `\\dfrac{${top}}{${low}}`), `Sınırlar $x$’in sınırları kalmış. $x = ${q}$ için $u = ${Q}$.`], [T('', P, Q, `\\dfrac{1}{${low}}`), `$dx$ yerine $du$ yazılmış; $dx = 2(u ${minus(m)})\\,du$.`], [T('', P, Q, `\\dfrac{2u}{${low}}`), `$\\sqrt{x} = u ${minus(m)}$; $dx = 2\\sqrt{x}\\,du$.`], [T('', p, q, `\\dfrac{1}{${low}}`), 'Ne sınırlar ne de $dx$ çevrilmiş.'], [T('', s, t, `\\dfrac{${top}}{${low}}`), `Sınırlarda ${say(m)} unutulmuş: $u = \\sqrt{x} ${signed(m)}$.`]], `$\\sqrt{x} = u ${minus(m)}$, yani $x = (u ${minus(m)})^2$.`, [`Sınırlar: $x = ${p}$ için $u = ${P}$, $x = ${q}$ için $u = ${Q}$.`, `$dx = 2(u ${minus(m)})\\,du$, içerisi $\\dfrac{1}{${low}}$.`, `${T('', P, Q, `\\dfrac{${top}}{${low}}`)}.`], { src: `\\dfrac{1}{${inner}}`, p, q });
        }
        if (kind === 'kaydir') {
          const [m, p, w, n] = until(rng, () => [nz(rng, -4, 5), int(rng, -2, 4), int(rng, 1, 3), int(rng, 2, 6)], ([x, y, z, e]) => { const [a, b] = [y - x, y + z - x]; return y >= x && alone(P1(a, b, x, e), [P1(y, y + z, x, e), P1(a, b, -x, e), P0(a, b, e + 1), P1(y + x, y + z + x, x, e), P0(a, b, e)]); }); const q = p + w; const [P, Q] = [p - m, q - m]; const pow = `u^${n}`;
          return pack([I(p, q, `x(x ${minus(m)})^${n}`), `u = x ${minus(m)}`], T('', P, Q, `(u ${signed(m)})${pow}`), [[T('', p, q, `(u ${signed(m)})${pow}`), `Sınırlar çevrilmemiş: $x = ${p}$ için $u = ${P}$.`], [T('', P, Q, `(u ${minus(m)})${pow}`), `$x = u ${signed(m)}$; işaret ters.`], [T('', P, Q, `u^${n + 1}`), `Dışarıdaki $x$, $u$ yapılmış; $x = u ${signed(m)}$.`], [T('', p + m, q + m, `(u ${signed(m)})${pow}`), 'Sınırlar ters yönde kaydırılmış.'], [T('', P, Q, pow), null]], `$x = u ${signed(m)}$, $dx = du$.`, [`Sınırlar: ${say(p)} yerine ${say(P)}, ${say(q)} yerine ${say(Q)}.`, `Dışarıdaki $x$ yerine $u ${signed(m)}$.`, `${T('', P, Q, `(u ${signed(m)})${pow}`)}.`], { src: `x(x ${minus(m)})^${n}`, p, q });
        }
        if (kind === 'kare') {
          const [p, q, m, n] = until(rng, () => [int(rng, 0, 2), int(rng, 1, 3), nz(rng, -4, 6), int(rng, 2, 5)], ([x, y, z, e]) => { const [a, b] = [x * x + z, y * y + z]; const v = P1(a, b, -z, e); return y > x && a !== x && b !== y && alone(v, [P1(x, y, -z, e), P0(a, b, e), 2 * v, P1(a, b, z, e)]); }); const [P, Q] = [p * p + m, q * q + m]; const h = '\\dfrac{1}{2}'; const pow = `u^${n}`;
          return pack([I(p, q, `x^3(x^2 ${signed(m)})^${n}`), `u = x^2 ${signed(m)}`], T(h, P, Q, `(u ${minus(m)})${pow}`), [[T(h, p, q, `(u ${minus(m)})${pow}`), `Sınırlar çevrilmemiş: $x = ${q}$ için $u = ${Q}$.`], [T(h, P, Q, pow), `$x^3 = x^2 \\cdot x$; $x^2 = u ${minus(m)}$ çarpanı unutulmuş.`], [T('', P, Q, `(u ${minus(m)})${pow}`), '$x\\,dx = \\dfrac{1}{2}\\,du$; $\\dfrac{1}{2}$ unutulmuş.'], [T(h, P, Q, `(u ${signed(m)})${pow}`), `$x^2 = u ${minus(m)}$; işaret ters.`]], '$x^3\\,dx = x^2 \\cdot x\\,dx$ diye ayır.', [`$x\\,dx = \\dfrac{1}{2}\\,du$, $x^2 = u ${minus(m)}$.`, `Sınırlar: $x = ${p}$ için ${say(P)}, $x = ${q}$ için ${say(Q)}.`, `${T(h, P, Q, `(u ${minus(m)})${pow}`)}.`], { src: `x^3(x^2 ${signed(m)})^${n}`, p, q });
        }
        const [k, m, p, w, n] = until(rng, () => [pick(rng, [2, 3, 4, 5]), nz(rng, -5, 5), int(rng, 0, 3), int(rng, 1, 2), int(rng, 3, 7)], ([x, y, z, t]) => x * z + y >= 0 && x * z + y !== z && x * (z + t) + y !== z + t); const q = p + w; const [P, Q] = [k * p + m, k * q + m]; const h = `\\dfrac{1}{${k}}`; const pow = `u^${n}`;
        return pack([I(p, q, `(${lin(k, m)})^${n}`), `u = ${lin(k, m)}`], T(h, P, Q, pow), [[T(h, p, q, pow), `Sınırlar çevrilmemiş: $x = ${q}$ için $u = ${Q}$.`], [T('', P, Q, pow), `$dx = \\dfrac{1}{${k}}\\,du$; $\\dfrac{1}{${k}}$ unutulmuş.`], [T(String(k), P, Q, pow), `${k} ile çarpılmış; bölünmeliydi.`], [T('', p, q, pow), 'Ne sınırlar ne de $dx$ çevrilmiş.']], 'Önce sınırları çevir, sonra $dx$’i.', [`$x = ${p}$ için $u = ${P}$, $x = ${q}$ için $u = ${Q}$.`, `$du = ${k}\\,dx$, $dx = \\dfrac{1}{${k}}\\,du$.`, `${T(h, P, Q, pow)}.`], { src: `(${lin(k, m)})^${n}`, p, q });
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
