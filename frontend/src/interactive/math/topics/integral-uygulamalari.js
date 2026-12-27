import { coef, ek, int, pick, poly, polyAt, polyMul, quiz, range, rat, say, show, signed, tex, until } from '../make.js';
import { I } from './belirli-integral.js';

const sum = (l) => l.reduce((a, b) => a + b, 0);
/** Kaydırma sahnesi: üstte 4x − x², altta x; ikisi birlikte k kadar kayar, aradaki alan 4,5 kalır. */
export const PAIR = { top: (x) => 4 * x - x * x, low: (x) => x };
export const under = ({ k }) => ({ top: 9 + 3 * k, low: 4.5 + 3 * k });
/** Kesişim sahnesi: y = x² ile y = mx; bölge 0 ile m arasında. */
const PILE = (m, x) => (m * x * x) / 2 - x ** 3 / 3;
export const cover = ({ m, a, b }) => { const [lo, hi] = [Math.max(0, a), Math.min(m, b)]; const inside = hi > lo ? PILE(m, hi) - PILE(m, lo) : 0; return { inside, whole: m ** 3 / 6, spill: inside - PILE(m, b) + PILE(m, a) }; };
export const covered = (s) => { const c = cover(s); return s.b > s.a && Math.abs(c.inside - c.whole) < 0.01 && c.spill < 0.01; };
/** Tavan sahnesi: solda eğri, sağda 6 − x; tavan meet noktasında değişir. */
export const ROOF = [{ tex: 'x^2', f: (x) => x * x, F: (x) => x ** 3 / 3, meet: 2 }, { tex: '\\sqrt{x}', f: (x) => Math.sqrt(x), F: (x) => (2 * x ** 1.5) / 3, meet: 4 }];
export const split = ({ q, k }) => { const { F, meet } = ROOF[q]; const [left, right] = [F(k), (6 - k) ** 2 / 2]; return { left, right, spill: left + right - F(meet) - (6 - meet) ** 2 / 2 }; };
/** Kutu sahnesi: y = xⁿ eğrisi [0, b] × [0, bⁿ] dikdörtgenini böler. */
export const EXPS = { '1/2': 0.5, 1: 1, 2: 2, 3: 3, 4: 4 };
export const box = ({ n, b }) => { const e = EXPS[n]; const all = b ** (e + 1); return { e, all, low: all / (e + 1), up: (all * e) / (e + 1) }; };
/** Koşu sahnesi: A hep 4 m/sn, B t m/sn. */
export const race = ({ t }) => ({ A: 4 * t, B: (t * t) / 2, gap: 4 * t - (t * t) / 2 });

const val = (r) => (r.d === 1 ? r.n : r);
const num = (v) => (typeof v === 'number' ? v : v.n / v.d);
const good = (...list) => new Set(list.map((v) => num(v).toFixed(6))).size === list.length;
const nz = (rng, lo, hi) => until(rng, () => int(rng, lo, hi), Boolean);
const lin = (k, n, v = 'x') => poly([n, k], v);
/** Katsayı dizisi verilen polinomun p’den q’ya integrali (tam kesir). */
const grow = (c, p, q) => val(rat(Math.round(sum(c.map((k, i) => (k * (q ** (i + 1) - p ** (i + 1)) * 60) / (i + 1)))), 60));
const flip = (v) => (typeof v === 'number' ? Math.abs(v) : rat(Math.abs(v.n), v.d));
const add = (...l) => val(l.reduce((a, b) => { const [x, y] = [a, b].map((v) => (typeof v === 'number' ? { n: v, d: 1 } : v)); return rat(x.n * y.d + y.n * x.d, x.d * y.d); }, 0));
const times = (k, v) => (typeof v === 'number' ? k * v : val(rat(k * v.n, v.d)));
const minus = (a, b) => add(a, times(-1, b));
const par = (t) => (/ [+-] /.test(t) || t.startsWith('-') ? `(${t})` : t);
/** "son − ilk = fark" yazısı; ilk 0 ise yalnız son. */
const step = (Q, P) => (P ? `${Q} ${signed(-P)} = ${Q - P}` : `${Q}`);
const POW = { '1/2': '\\sqrt{x}', 1: 'x', 2: 'x^2', 3: 'x^3' };
const curve = (k, n) => coef(k, POW[n]);
/** Kesirli cevaplarda boş kalan şıklar için yakın değerler. */
const spare = (A) => [[times(2, A), null], [add(A, 1), null], [minus(A, 1), null], [add(A, 2), null], [times(3, A), null]];

export default {
  id: 'integral-uygulamalari',
  scenes: {
    ara: { title: 'İki eğriyi birlikte kaydır', initial: { x: 1, k: 0 }, smooth: ['x', 'k'] },
    kesis: { title: 'Bölgeyi tam kapla', initial: { m: 2, a: 0, b: 1 }, smooth: ['a', 'b'] },
    tavan: { title: 'Tavan nerede değişiyor?', initial: { q: 0, k: 4 }, smooth: ['k'] },
    kutu: { title: 'Eğri kutuyu kaça kaç böler?', initial: { n: '1', b: 3 }, smooth: ['b'] },
    kosu: { title: 'Aradaki alan, aradaki mesafe', initial: { t: 1 }, smooth: ['t'] },
    kemer: { title: 'Kemer, kutunun üçte ikisi', initial: { g: 4, h: 3, alt: false }, smooth: ['g', 'h'] },
    ikiyan: { title: 'Ekseni kesen eğride topla', initial: { b: 2, bol: false }, smooth: ['b'] },
    indir: { title: 'Aradaki boyları eksene indir', initial: { p: 0, q: 2 }, smooth: ['p', 'q'] },
    capraz: { title: 'Üst ile alt yer değiştirir', initial: { x: 0, don: false }, smooth: ['x'] },
    yatir: { title: 'Köklü eğriyi yana yatır', initial: { c: 2, y: 0 }, smooth: ['c'] },
    cikar: { title: 'Büyük kutudan çıkar', initial: { k: 0, e: 1 } },
    ikiyol: { title: 'Aynı bölge, iki yol', initial: { yol: 0, k: 1 } },
    teget: { title: 'Değme noktasında boy sıfır', initial: { t: 1 }, smooth: ['t'] },
    kup: { title: 'Alan, genişliğin küpüyle büyür', initial: { m: 1, i: 0 }, smooth: ['m'] },
    bolen: { title: 'Bölgeyi ikiye ayıran doğru', initial: { k: 2 }, smooth: ['k'] },
    denk: { title: 'Ortak parçayı iki yana ekle', initial: { a: 1, ekle: false }, smooth: ['a'] },
    dalgalar: { title: 'Sıraya göre artı ya da eksi', initial: { j: 1, m: 0 } },
    eksilt: { title: 'Biçim değişir, alan değişmez', initial: { k: 0, e: 0 } },
    gezgin: { title: 'Yazdığın integral nereyi ölçer?', initial: { x: -2, y: 0 }, smooth: ['x'] },
    gidis: { title: 'Git, dur, geri dön', initial: { t: 2 }, smooth: ['t'] },
    kanal: { title: 'Kesit çarpı hız', initial: { w: 2, v: 1 }, smooth: ['w', 'v'] },
  },
  stops: [
    {
      id: 'fark', short: 'Üst eksi alt', title: 'Şeridin boyu: üst eğri eksi alt eğri',
      scene: 'ara', setup: { x: 1, k: 0 },
      wonder: {
        say: 'İki eğrinin arasında alanı 4,5 birimkare olan bir bölge var. İki eğriyi **birlikte** 5 birim aşağı kaydırıyorum; bölge eksenin altına iniyor.',
        ask: 'Bölgenin alanı kaç birimkare oldu?',
        options: ['−4,5', '4,5', '−0,5'], answer: 1,
        why: 'Bölge yalnız yer değiştirdi. Alanı, iki eğri arasındaki **boylar** belirler; onlar değişmedi.',
      },
      mission: {
        say: 'Mor şeridin boyu: üst eğri eksi alt eğri. $x$ şeridi gezdirir, $k$ iki eğriyi birlikte kaydırır.',
        goals: [{ text: 'Şeridi **en uzun** hâline getir.', done: (s) => Math.abs(s.x - 1.5) < 0.05 }, { text: 'Üst eğrinin integralini **0** yap. Alan kaç?', done: (s) => Math.abs(s.k + 3) < 0.05 }],
        hints: ['Şerit iki uçta yok oluyor; en uzun yeri ortada.', 'Taban 3: eğriyi 1 birim indirmek integrali 3 azaltır. Üst eğrinin integrali 9’dan başlıyor.'],
        sample: { x: 1.5, k: -3 },
      },
      story: [
        { say: '$x = 1$: üst uç 3, alt uç 1. Şeridin boyu $3 - 1 = 2$.', set: { x: 1, k: 0 } },
        { say: '$x = 2$: üst uç 4, alt uç 2. Boy her yerde üst eksi alt: $(4x - x^2) - x = 3x - x^2$.', set: { x: 2 } },
        { say: 'Şeritleri topla: $\\int_0^3 (3x - x^2)\\,dx = \\dfrac{27}{2} - 9 = \\dfrac{9}{2}$. Alan 4,5.', set: {} },
        { say: '3 birim aşağı kaydır. İki uç da 3 indi; boy yine 2. Üst integral 0, alt integral $-4{,}5$: fark $0 - (-4{,}5) = 4{,}5$.', set: { k: -3 } },
        { say: 'Eksenin nerede olduğu önemsiz. Eksenin altı için ayrı hesap da gerekmez: **üst eksi alt** yeter.', set: { k: -5 } },
      ],
      rule: '$[a, b]$ aralığında $f$ üstte, $g$ altta ise aradaki alan\n\n$$\\int_a^b (f(x) - g(x))\\,dx$$\n\n- Şeridin boyu üst eksi alt: hep artı.\n- $x$ ekseni de bir eğridir: $y = 0$. Eksenin altındaki bölgede üst 0, alt $f(x)$.\n- İkisine aynı sayıyı eklersen alan değişmez.',
      hook: { icon: '🥪', cue: 'İki eğri arasındaki alan nasıl yazılır?', line: 'Sandviç: üst ekmek eksi alt ekmek.', means: 'Sandviçin kalınlığı, üst ekmeğin yüksekliği eksi alt ekmeğin yüksekliğidir. Masa alçalsa da kalınlık değişmez.' },
      check: (rng) => {
        if (rng() < 0.62) {
          const [h, m, n, p, q, up] = until(rng, () => [[int(rng, -3, 9), 2 * int(rng, -3, 3), 3 * pick(rng, [1, 1, -1])], nz(rng, -3, 4), int(rng, -5, 5), int(rng, -2, 1), int(rng, 1, 3), rng() < 0.5], ([H, , , x, y]) => y > x && range(x, y, 0.25).every((t) => polyAt(H, t) > 0)); const G = [n, m]; const F = up ? [h[0] + n, h[1] + m, h[2]] : [n - h[0], m - h[1], -h[2]]; const S = [0, h[0], h[1] / 2, h[2] / 3]; const A = grow(h, p, q); const [T, L] = up ? [F, G] : [G, F]; const [iT, iL] = [grow(T, p, q), grow(L, p, q)];
          return quiz(rng, {
            stem: `$y = ${poly(F)}$ eğrisi, $y = ${poly(G)}$ doğrusu, $x = ${p}$ ve $x = ${q}$ doğruları arasında kalan bölgenin alanı kaç birimkaredir?`, right: A, valid: (v) => v > 0,
            wrong: [[iT, 'Yalnız üst eğri ile $x$ ekseni hesaplanmış; alt eğri çıkarılmamış.'], [flip(add(iT, iL)), 'İki integral toplanmış; üst eksi alt alınmalı.'], [flip(iL), 'Yalnız alt eğri hesaplanmış.'], [polyAt(h, q) - polyAt(h, p), 'İntegral alınmadan sınırlar konmuş.'], [polyAt(h, q), null]],
            first: `Aralıktan bir $x$ dene: hangisi üstte?`, solution: [`$x = ${q}$ için eğri ${say(polyAt(F, q))}, doğru ${say(polyAt(G, q))}: üstte **${up ? 'eğri' : 'doğru'}**.`, `Üst eksi alt: $${par(poly(T))} - ${par(poly(L))} = ${poly(h)}$.`, `$${I(p, q, par(poly(h)))} = ${step(polyAt(S, q), polyAt(S, p))}$.`], data: { kind: 'egri', F: poly(F), G: poly(G), p, q },
          });
        }
        const [A, B, p, q, ask] = until(rng, () => [nz(rng, -6, 14), nz(rng, -12, 9), int(rng, -2, 2), int(rng, 3, 7), pick(rng, ['alan', 'alan', 'alt'])], ([a, b]) => a > b && a + b && good(a - b, a + b, -b, b)); const S = A - B; const head = `$[${p}, ${q}]$ aralığında sürekli $f$ ve $g$ fonksiyonları için bu aralıkta $f(x) > g(x)$.`;
        return ask === 'alan' ? quiz(rng, {
          stem: `${head} $${I(p, q, 'f(x)')} = ${A}$ ve $${I(p, q, 'g(x)')} = ${B}$ olduğuna göre, iki grafik ile $x = ${p}$, $x = ${q}$ doğruları arasında kalan bölgenin alanı kaç birimkaredir?`, right: S, valid: (v) => v > 0,
          wrong: [[A + B, 'İki integral toplanmış; üst eksi alt alınmalı.'], [Math.abs(Math.abs(A) - Math.abs(B)), 'İntegralin eksi işareti atılmış; işaretiyle çıkar.'], [Math.abs(A), 'Yalnız üst eğri alınmış.'], [Math.abs(B), 'Yalnız alt eğri alınmış.']],
          first: 'Üst eğri $f$, alt eğri $g$.', solution: [`Alan $= ${I(p, q, 'f(x)')} - ${I(p, q, 'g(x)')}$.`, `$${A} - ${B < 0 ? `(${B})` : B} = ${S}$.`], data: { kind: 'verilen', A, B, p, q },
        }) : quiz(rng, {
          stem: `${head} İki grafik ile $x = ${p}$, $x = ${q}$ doğruları arasında kalan bölgenin alanı ${S} birimkaredir. $${I(p, q, 'f(x)')} = ${A}$ olduğuna göre, $${I(p, q, 'g(x)')}$ kaçtır?`, right: B,
          wrong: [[A + S, 'Alt eğrinin integrali, üsttekinden alan kadar **küçüktür**.'], [-B, 'İşaret ters: üst eksi alt, alanı verir.'], [S, 'Bu, alanın kendisi.'], [A, null]],
          first: 'Üst eksi alt = alan.', solution: [`$${A} - ${I(p, q, 'g(x)')} = ${S}$.`, `$${I(p, q, 'g(x)')} = ${A} - ${S} = ${B}$.`], data: { kind: 'alt', A, S, p, q },
        });
      },
    },
    {
      id: 'kesisim', short: 'Sınırı bulma', title: 'Bölge, eğrilerin buluştuğu yerde başlar ve biter',
      scene: 'kesis', setup: { m: 2, a: 0, b: 1 },
      wonder: {
        say: '$y = x^2$ eğrisi ile $y = 2x$ doğrusu arasında kapalı bir bölge var. Soruda **hiç sınır yazmıyor**.',
        ask: 'Alanı bulmak için ilk ne yaparsın?',
        options: ['$x^2 = 2x$ denklemini çözerim', 'Türevlerini eşitlerim', 'Sınır yoksa alan bulunamaz'], answer: 0,
        why: 'Bölgenin köşeleri, eğri ile doğrunun buluştuğu noktalar. Buluşunca $y$ değerleri eşittir: denklemi çöz, kökler **sınırdır**.',
      },
      mission: {
        say: 'Eğri $y = x^2$, doğru $y = mx$. $a$ ile $b$ arasını boyuyorsun: içeride kalan yeşil, taşan kırmızı.',
        goals: [{ text: '$m = 2$: bölgeyi **tam** kapla, hiç taşma.', done: (s) => s.m === 2 && covered(s) }, { text: '$m = 4$ yap, bölgeyi yeniden tam kapla.', done: (s) => s.m === 4 && covered(s) }],
        hints: ['Eğri ile doğru iki noktada buluşuyor. Mor çizgileri oraya getir.', '$x^2 = 4x$ denkleminin kökleri 0 ve 4.'],
        sample: { m: 4, a: 0, b: 4 },
      },
      story: [
        { say: '1’de durdun: bölgenin yarısı boyandı.', set: { m: 2, a: 0, b: 1 } },
        { say: '3’e gittin: 2’den sonra eğri, doğrunun **üstüne** geçti. Kırmızı parça bölgenin dışında.', set: { b: 3 } },
        { say: 'Bölge, buluşma noktalarında başlar ve biter: $x^2 = 2x$, $x = 0$ ve $x = 2$.', set: { b: 2 } },
        { say: 'Arada doğru üstte: $\\int_0^2 (2x - x^2)\\,dx = 4 - \\dfrac{8}{3} = \\dfrac{4}{3}$.', set: {} },
        { say: '$m = 4$: sınırlar 0 ve 4, alan $\\int_0^4 (4x - x^2)\\,dx = \\dfrac{32}{3}$. Taban 2 kat, alan **8 kat** oldu: genişlik de boy da büyüdü.', set: { m: 4, b: 4 } },
      ],
      rule: '1. $f(x) = g(x)$ denklemini çöz. Kökler sınırlar.\n2. Arada bir $x$ dene: hangisi üstte?\n3. $\\int$ (üst − alt) $dx$ hesapla.\n\nKısa yol: $y = ax^2 + bx + c$ ile bir doğru $x = p$ ve $x = q$ noktalarında kesişiyorsa alan $\\dfrac{|a|(q - p)^3}{6}$. İki parabolde $a$ yerine $x^2$ katsayılarının **farkını** yaz.',
      hook: { icon: '🤝', cue: 'İki eğri var, sınır verilmemiş. İlk iş?', line: 'Buluştukları yer sınırdır: eşitle, çöz.', means: 'Bölge iki eğrinin buluştuğu noktada açılır, yeniden buluştuğu noktada kapanır. Buluşma noktasında $f(x) = g(x)$ olur.' },
      check: (rng) => {
        const kind = pick(rng, ['dogru', 'dogru', 'iki', 'm', 'kat']);
        if (kind === 'm') {
          const [m, low] = [int(rng, 2, 7), rng() < 0.5]; const V = val(rat(m ** 3, 6));
          return quiz(rng, {
            stem: `$m$ pozitif bir gerçel sayı olmak üzere, $y = ${low ? 'x^2' : '-x^2'}$ eğrisi ile $y = ${low ? 'mx' : '-mx'}$ doğrusu arasında kalan bölgenin alanı ${tex(V) === String(V) ? V : `$${tex(V)}$`} birimkare olduğuna göre, $m$ kaçtır?`, right: m, valid: (v) => v > 0,
            wrong: [[m ** 3, 'Bu, $m^3$; küp kökü alınmamış.'], [m + 1, null], [m - 1, null], [m + 2, null], [m + 3, null]],
            first: 'Kesişimi $m$ cinsinden bul.', solution: [`$x^2 = mx$: $x = 0$ ve $x = m$.`, `$${I(0, 'm', '(mx - x^2)')} = \\dfrac{m^3}{2} - \\dfrac{m^3}{3} = \\dfrac{m^3}{6}$.`, `$\\dfrac{m^3}{6} = ${tex(V)}$, $m^3 = ${m ** 3}$, $m = ${m}$.`], data: { kind, V: num(V) },
          });
        }
        if (kind === 'kat') {
          const [k, r] = [int(rng, 1, 5), int(rng, 2, 4)];
          return quiz(rng, {
            stem: `$y = x^2$ eğrisi ile $y = ${coef(k, 'x')}$ doğrusu arasında kalan bölgenin alanı $A$’dır. $y = x^2$ eğrisi ile $y = ${k * r}x$ doğrusu arasında kalan bölgenin alanı kaç $A$’dır?`, right: r ** 3,
            wrong: [[r, `Bölgenin genişliği ${r} katına çıktı; ama boylar da büyüyor.`], [r * r, `Boylar ${r * r} katına çıktı; genişlik de ${r} katına çıktığı için bir kez daha çarpılır.`], [2 * r ** 3, null], [r ** 3 - 1, null], [3 * r, null]],
            first: 'İki bölgenin sınırlarını ayrı ayrı bul.', solution: [`Kesişimler: ilkinde 0 ve ${k}, ikincide 0 ve ${k * r}.`, `Alanlar $\\dfrac{${k}^3}{6}$ ve $\\dfrac{${k * r}^3}{6}$; oran $${r}^3 = ${r ** 3}$.`], data: { kind, k, r },
          });
        }
        const [p, d, a, b, c] = until(rng, () => [int(rng, -3, 2), int(rng, 2, 6), pick(rng, [1, 1, -1]), int(rng, -4, 4), int(rng, -5, 5)], ([, , , x, y]) => (kind === 'iki' ? true : x || y)); const q = p + d; const base = [p * q, -(p + q), 1];
        const [F, G] = kind === 'iki' ? [[c, b, 1], [c - 2 * base[0], b - 2 * base[1], -1]] : [[c + a * base[0], b + a * base[1], a], [c, b]]; const w = kind === 'iki' ? 2 : 1; const A = val(rat(w * d ** 3, 6)); const D = base.map((v) => -w * v); const top = kind === 'iki' ? 'ikinci eğri' : a > 0 ? 'doğru' : 'eğri'; const E = F.map((v, i) => v - (G[i] ?? 0));
        return quiz(rng, {
          stem: kind === 'iki' ? `$y = ${poly(F)}$ ve $y = ${poly(G)}$ eğrileri arasında kalan bölgenin alanı kaç birimkaredir?` : `$y = ${poly(F)}$ eğrisi ile $y = ${poly(G)}$ doğrusu arasında kalan bölgenin alanı kaç birimkaredir?`, right: A, valid: (v) => v > 0,
          wrong: [...(p ? [[flip(grow(D, 0, q)), `Alt sınır 0 alınmış; eğriler $x = ${p}$ noktasında kesişiyor.`]] : []), [flip(grow(F, p, q)), 'Yalnız ilk eğri ile $x$ ekseni hesaplanmış.'], [val(rat(d ** 3, kind === 'iki' ? 6 : 3)), kind === 'iki' ? '$x^2$ katsayılarının farkı 2; alan da 2 kat.' : null], [val(rat(w * d ** 3, 2)), null], [flip(grow(G, p, q)), null], [val(rat(d * d, 2)), null]],
          first: 'Önce eşitle: kökler sınır.', solution: [`$${poly(F)} = ${poly(G)}$, buradan $${poly(E)} = 0$: $x = ${p}$ ve $x = ${q}$.`, `Arada üstte ${top}: $${I(p, q, par(poly(D)))}$.`, `$${w > 1 ? `${w} \\cdot ` : ''}\\dfrac{${p ? `(${q} ${signed(-p)})` : q}^3}{6} = ${tex(A)}$.`], data: { kind, F: poly(F), G: poly(G) },
        });
      },
    },
    {
      id: 'parcala', short: 'Bölgeyi parçalama', title: 'Üst kenar değişiyorsa orada böl',
      scene: 'tavan', setup: { q: 0, k: 4 },
      wonder: {
        say: 'Bir çadırın yan yüzü: üst kenarı soldan 2 metre boyunca eğri yükseliyor, sonra dümdüz yere iniyor.',
        ask: 'Alanını **tek bir kuralla** bulabilir misin?',
        options: ['Evet, eğrinin kuralıyla', 'Evet, doğrunun kuralıyla', 'Hayır, kenarın değiştiği yerde bölerim'], answer: 2,
        why: 'Şeridin üst ucu önce eğride, sonra doğruda. Boyun kuralı değiştiği yerde aralığı böl; parçaları topla.',
      },
      mission: {
        say: 'Aranan bölge yeşil. Mor çizginin solunda eğrinin altını, sağında $y = 6 - x$ doğrusunun altını alıyorsun. Fazlası kırmızı.',
        goals: [{ text: '$x^2$ eğrisinde taşmayı **0** yap.', done: (s) => s.q === 0 && split(s).spill < 0.01 }, { text: '$\\sqrt{x}$ eğrisine geç, taşmayı yeniden **0** yap.', done: (s) => s.q === 1 && split(s).spill < 0.01 }],
        hints: ['Eğri ile doğrunun buluştuğu yere bak.', '$\\sqrt{x} = 6 - x$: $x = 4$ dene.'],
        sample: { q: 1, k: 4 },
      },
      story: [
        { say: 'Eğriyi 4’e kadar kullandın: 2’den sonra doğru daha alçak, eğri taştı.', set: { q: 0, k: 4 } },
        { say: '1’de kestin: 1 ile 2 arasında eğri daha alçak, bu kez doğru taştı.', set: { k: 1 } },
        { say: 'Doğru yer, tavanın değiştiği nokta: $x^2 = 6 - x$, $x = 2$.', set: { k: 2 } },
        { say: 'Sol parça $\\int_0^2 x^2\\,dx = \\dfrac{8}{3}$. Sağ parça üçgen: $\\dfrac{4 \\cdot 4}{2} = 8$. Toplam $\\dfrac{32}{3}$.', set: {} },
        { say: '$\\sqrt{x}$ ile tavan 4’te değişir: $\\int_0^4 \\sqrt{x}\\,dx = \\dfrac{16}{3}$, üçgen 2. Toplam $\\dfrac{22}{3}$.', set: { q: 1, k: 4 } },
      ],
      rule: 'Bölgeyi soldan sağa bir şeritle tara. Üst ucun ya da alt ucun **bindiği eğri** değiştiği anda böl.\n\n- Her parçada üst eksi alt yaz, parçaları topla.\n- Doğru ile sınırlı parça üçgen ya da yamuktur; integral almadan bulursun.\n- Bazen kısası: büyük bölgeyi bul, fazlayı çıkar.',
      hook: { icon: '⛺', cue: 'Bölgenin üst kenarı iki farklı eğriden oluşuyor. Ne yaparsın?', line: 'Tavan değişti: çadırı orada böl.', means: 'Şeridin boyunu veren kural değişince tek integral yetmez. Kesim yeri, iki eğrinin buluştuğu noktadır.' },
      check: (rng) => {
        if (rng() < 0.55) {
          const [n, t, c] = pick(rng, [['2', 1, 2], ['2', 2, 3], ['2', 2, 4], ['2', 2, 6], ['2', 3, 4], ['2', 3, 6], ['2', 3, 12], ['1/2', 1, 2], ['1/2', 4, 5], ['1/2', 4, 6], ['1/2', 9, 10], ['1/2', 9, 12]]); const y = n === '2' ? t * t : Math.sqrt(t); const w = y / (c - t); const [L, R] = [val(n === '2' ? rat(t ** 3, 3) : rat(2 * t * y, 3)), val(rat((c - t) * y, 2))]; const A = add(L, R); const line = lin(-w, w * c);
          return quiz(rng, {
            stem: `$y = ${POW[n]}$ eğrisi, $y = ${line}$ doğrusu ve $x$ ekseni arasında, birinci bölgede kalan alan kaç birimkaredir?`, right: A, valid: (v) => v > 0,
            wrong: [[val(rat(w * c * c, 2)), 'Doğru baştan sona kullanılmış; solda eğri daha alçak.'], [L, 'Yalnız sol parça alınmış.'], [R, 'Yalnız sağdaki üçgen alınmış.'], [n === '2' ? val(rat(c ** 3, 3)) : null, 'Eğri baştan sona kullanılmış; kesişimden sonra doğru daha alçak.'], [add(L, times(2, R)), 'Üçgen alanında 2’ye bölünmemiş.'], [times(2, A), null]],
            first: 'Üst kenar hangi $x$ değerinde eğriden doğruya geçiyor?', solution: [`$${POW[n]} = ${line}$: $x = ${t}$. Doğru $x$ eksenini $x = ${c}$ noktasında kesiyor.`, `Sol parça $${I(0, t, POW[n])} = ${tex(L)}$; sağ parça üçgen: $\\dfrac{${c - t} \\cdot ${y}}{2} = ${tex(R)}$.`, `Toplam $${tex(A)}$.`], data: { kind: 'tavan', F: POW[n], G: line },
          });
        }
        const [p, r, q, b, c] = until(rng, () => [int(rng, -2, 2), int(rng, 1, 5), int(rng, 2, 6), int(rng, -3, 3), int(rng, -4, 4)], ([x, y, z, m, n]) => y > x && z > y && z - x <= 5 && (m || n)); const F = [c + p * r, b - (p + r), 1]; const G = [c, b]; const E = [p * r, -(p + r), 1]; const [A, B] = [flip(grow(E, p, r)), grow(E, r, q)];
        return quiz(rng, {
          stem: `$y = ${poly(F)}$ eğrisi ile $y = ${poly(G)}$ doğrusu arasında kalan ve $x = ${p}$, $x = ${q}$ doğrularıyla sınırlanan bölgelerin alanları **toplamı** kaç birimkaredir?`, right: add(A, B), valid: (v) => v > 0,
          wrong: [[flip(minus(B, A)), `Bölmeden integral alınmış; $x = ${r}$ noktasında üst ile alt yer değiştiriyor, parçalar birbirini götürmüş.`], [A, 'İkinci parça unutulmuş.'], [B, 'İlk parça unutulmuş.'], [times(2, A), null], [add(A, times(2, B)), null]],
          first: 'Aralığın içinde kesişme var mı?', solution: [`$${poly(E)} = 0$: $x = ${p}$ ve $x = ${r}$. $x = ${r}$ noktasında üst ile alt yer değiştirir.`, `${say(p)} ile ${say(r)} arasında doğru üstte: $${tex(A)}$. ${say(r)} ile ${say(q)} arasında eğri üstte: $${tex(B)}$.`, `Toplam $${tex(A)} + ${tex(B)} = ${tex(add(A, B))}$.`], data: { kind: 'kesisen', F: poly(F), G: poly(G), p, q },
        });
      },
    },
    {
      id: 'kutu', short: 'Kutu kuralı', title: 'Eğri kutuyu 1’e n böler',
      scene: 'kutu', setup: { n: '1', b: 3 },
      wonder: {
        say: '$y = x^2$ eğrisi, karşılıklı köşeleri $(0, 0)$ ve $(3, 9)$ olan dikdörtgeni ikiye ayırıyor.',
        ask: 'Eğrinin **altında** kalan parça, dikdörtgenin kaçta kaçı?',
        options: ['Yarısı', 'Üçte biri', 'Dörtte biri'], answer: 1,
        why: 'Köşegen olsaydı yarısı olurdu; eğri köşegenin altında kalıyor. $\\int_0^3 x^2\\,dx = 9$, dikdörtgen $3 \\cdot 9 = 27$: tam **üçte biri**.',
      },
      mission: {
        say: 'Eğri, kutunun bir köşesinden karşı köşesine gidiyor. Üssü ve kutunun genişliğini değiştir, orana bak.',
        goals: [{ text: 'Alt parça, kutunun **beşte biri** olsun.', done: (s) => s.n === '4' }, { text: 'Alt parça, üst parçanın **2 katı** olsun.', done: (s) => s.n === '1/2' }],
        hints: ['$x^2$ kutuyu 3 eş paya, $x^3$ ise 4 eş paya bölüyor.', 'Eğri bu kez köşegenin **üstünden** gitmeli. Hangi üs?'],
        sample: { n: '1/2', b: 4 },
      },
      story: [
        { say: '$y = x$: köşegen. Kutu iki eş üçgen; altta 1 pay, üstte 1 pay.', set: { n: '1', b: 3 } },
        { say: '$y = x^2$: kutu $3 \\cdot 9 = 27$, alt parça $\\int_0^3 x^2\\,dx = 9$, üst parça 18. Altta 1, üstte 2.', set: { n: '2' } },
        { say: 'Kutuyu küçült: kutu 8, alt parça $\\dfrac{8}{3}$. Oran yine 1’e 2; genişlik önemsiz.', set: { b: 2 } },
        { say: '$y = x^3$: kutu 16, alt parça 4. Altta 1, üstte 3: üstteki pay **üs kadar**.', set: { n: '3' } },
        { say: '$\\sqrt{x} = x^{1/2}$ de uyar: altta 1, üstte yarım, yani 2’ye 1. Alt parça kutunun $\\dfrac{2}{3}$’ü.', set: { n: '1/2', b: 4 } },
      ],
      rule: '$y = kx^n$ ($k > 0$, $n > 0$) eğrisi, köşeleri $(0, 0)$ ve $(b, kb^n)$ olan dikdörtgeni **altta 1, üstte $n$** oranında böler.\n\n- Alt parça $= \\dfrac{\\text{dikdörtgen}}{n + 1}$. $x^2$ için $\\dfrac{1}{3}$, $x^3$ için $\\dfrac{1}{4}$, $\\sqrt{x}$ için $\\dfrac{2}{3}$.\n- Neden: $\\int_0^b kx^n\\,dx = \\dfrac{kb^{n+1}}{n + 1}$, dikdörtgen ise $b \\cdot kb^n = kb^{n+1}$.\n- Eğri yukarı kaymışsa ($y = kx^2 + c$) önce alttaki $c$ boylu dikdörtgeni ayır.',
      hook: { icon: '📦', cue: '$y = x^n$ kutuyu nasıl böler?', line: 'Kutu kuralı: altta 1, üstte üs kadar.', means: 'Üs büyüdükçe eğri köşeye yapışır, alt parça küçülür: $x^2$ için 1’e 2, $x^3$ için 1’e 3, $\\sqrt{x}$ için 1’e yarım.' },
      check: (rng) => {
        const kind = pick(rng, ['alt', 'ust', 'ust', 'kaymis', 'orta']);
        if (kind === 'kaymis') {
          const [a, c, b] = until(rng, () => [int(rng, 1, 6), int(rng, 1, 7), int(rng, 1, 4)], ([x, , z]) => x * z ** 3 <= 200 && (x % 3 === 0 || z === 3)); const [R, P] = [c * b, (a * b ** 3) / 3]; const H = a * b * b + c;
          return quiz(rng, {
            stem: `$y = ${poly([c, 0, a])}$ eğrisi, $x = 0$, $x = ${b}$ doğruları ve $x$ ekseni arasında kalan bölgenin alanı kaç birimkaredir?`, right: R + P, valid: (v) => v > 0,
            wrong: [[val(rat(H * b, 3)), `Kutu kuralı bütün boya uygulanmış; önce alttaki ${c} boylu dikdörtgeni ayır.`], [P, `Alttaki ${c} boylu dikdörtgen unutulmuş.`], [R, 'Yalnız alttaki dikdörtgen alınmış.'], [H * b, 'Bu, dikdörtgenin tamamı.'], [R + 2 * P, 'Eğrinin üstünde kalan parça alınmış.']],
            first: `Eğri ${c} birim yukarı kaymış: alttaki dikdörtgeni ayır.`, solution: [`Alttaki dikdörtgen: $${b} \\cdot ${c} = ${R}$.`, `Üstünde $${coef(a, 'x^2')}$: kutu $${b} \\cdot ${a * b * b} = ${3 * P}$, üçte biri ${P}.`, `$${R} + ${P} = ${R + P}$.`], data: { kind, F: poly([c, 0, a]), b },
          });
        }
        if (kind === 'orta') {
          const [n, m, b] = until(rng, () => [pick(rng, [2, 3, 3]), int(rng, 1, 2), int(rng, 2, 4)], ([x, y, z]) => x > y && z ** (x + 1) <= 300); const K = b ** (n - m); const all = b ** (n + 1); const A = val(rat(all * (n - m), (m + 1) * (n + 1)));
          return quiz(rng, {
            stem: `Birinci bölgede $y = x^${n}$ eğrisi ile $y = ${coef(K, POW[m])}$ ${m === 1 ? 'doğrusu' : 'eğrisi'} arasında kalan alan kaç birimkaredir?`, right: A, valid: (v) => v > 0,
            wrong: [[val(rat(all, n + 1)), `Bu, $y = x^${n}$ eğrisinin altında kalan parça.`], [val(rat(all, m + 1)), `Bu, $y = ${coef(K, POW[m])}$ altında kalan parça; alttaki çıkarılmamış.`], [all, 'Bu, kutunun tamamı.'], [val(rat(all * n, n + 1)), null], [times(2, A), null]],
            first: 'İkisi de aynı kutunun köşesinden köşesine gidiyor. Kutuyu bul.', solution: [`$x^${n} = ${coef(K, POW[m])}$: $x = ${b}$. Kutu $${b} \\cdot ${b ** n} = ${all}$.`, `Altta kalan parçalar kutunun $\\dfrac{1}{${m + 1}}$ ve $\\dfrac{1}{${n + 1}}$ kadarı.`, `Aradaki alan $\\dfrac{${all}}{${m + 1}} - \\dfrac{${all}}{${n + 1}} = ${tex(A)}$.`], data: { kind, F: `x^${n}`, G: coef(K, POW[m]) },
          });
        }
        const [n, k, b] = until(rng, () => { const e = pick(rng, ['2', '2', '3', '1/2']); return [e, int(rng, 1, 3), e === '1/2' ? pick(rng, [4, 9, 16]) : int(rng, 1, e === '3' ? 3 : 4)]; }, ([e, x, y]) => x * y ** (num(EXPS[e]) + 1) <= 260); const e = EXPS[n]; const h = Math.round(k * b ** e); const all = b * h; const L = val(e === 0.5 ? rat(2 * all, 3) : rat(all, e + 1)); const U = minus(all, L); const low = kind === 'alt';
        return quiz(rng, {
          stem: low ? `$y = ${curve(k, n)}$ eğrisi, $x = ${b}$ doğrusu ve $x$ ekseni arasında kalan bölgenin alanı kaç birimkaredir?` : `Birinci bölgede $y = ${curve(k, n)}$ eğrisi, $y = ${h}$ doğrusu ve $y$ ekseni arasında kalan alan kaç birimkaredir?`, right: low ? L : U, valid: (v) => v > 0,
          wrong: [[low ? U : L, `Bu, eğrinin ${low ? 'üstünde' : 'altında'} kalan parça.`], [val(rat(all, 2)), 'Kutu yarıya bölünmüş; bunu yalnız doğru yapar.'], [all, 'Bu, kutunun tamamı.'], [h, `Bu, eğrinin $x = ${b}$ için yüksekliği.`], [times(2, low ? L : U), null], [val(rat(all, 6)), null]],
          first: 'Eğrinin köşeden karşı köşeye gittiği kutuyu çiz.', solution: [`Kutu: genişlik ${b}, yükseklik ${h}; alanı ${all}.`, `Üs $${n === '1/2' ? '\\dfrac{1}{2}' : n}$: altta 1, üstte $${n === '1/2' ? '\\dfrac{1}{2}' : n}$ pay. Alt parça $${tex(L)}$, üst parça $${tex(U)}$.`, `Sorulan ${low ? 'alt' : 'üst'} parça: $${tex(low ? L : U)}$.`], data: { kind, F: curve(k, n), b, h },
        });
      },
    },
    {
      id: 'nicelik', short: 'Alan neyi sayar?', title: 'Hız grafiklerinin arası, aradaki mesafedir',
      scene: 'kosu', setup: { t: 1 },
      wonder: {
        say: 'A ile B aynı yerden, aynı anda koşmaya başladı. A’nın hızı hep aynı; B yavaş başlayıp hızlanıyor. 4. saniyede **hızları eşit** oldu.',
        ask: 'O anda yan yanalar mı?',
        options: ['Evet, hızları eşit', 'Hayır, B öne geçti', 'Hayır, ara o anda en açık'], answer: 2,
        why: '4. saniyeye kadar A hep daha hızlıydı: ara hep açıldı. Ara, hızların eşitlendiği anda **en büyük**; ancak ondan sonra kapanmaya başlar.',
      },
      mission: {
        say: 'Altta hız grafikleri: A hep 4 m/sn, B’nin hızı $t$ m/sn. Yeşil alan arayı açar, kırmızı alan kapatır.',
        goals: [{ text: 'Arayı **en açık** hâline getir.', done: (s) => Math.abs(s.t - 4) < 0.05 }, { text: 'Koşucuları yeniden **yan yana** getir.', done: (s) => Math.abs(s.t - 8) < 0.05 }],
        hints: ['Hızlar eşit olunca yeşil alan büyümeyi bırakır.', 'Kırmızı üçgen, yeşil üçgen kadar büyümeli.'],
        sample: { t: 8 },
      },
      story: [
        { say: '2 saniye: A 8 m, B 2 m gitti. Ara 6 m; hız grafiklerinin arasındaki yeşil alan da 6.', set: { t: 2 } },
        { say: '4 saniye: hızlar eşit. Yeşil üçgen tamamlandı: $\\dfrac{4 \\cdot 4}{2} = 8$ m. Ara en açık.', set: { t: 4 } },
        { say: '6 saniye: artık B hızlı. Kırmızı alan 2, aradan düşülür: $8 - 2 = 6$ m.', set: { t: 6 } },
        { say: '8 saniye: kırmızı da 8. Ara $8 - 8 = 0$: **şimdi** yan yanalar.', set: { t: 8 } },
        { say: 'Alanın birimi iki eksenin çarpımı: $\\dfrac{\\text{m}}{\\text{sn}} \\cdot \\text{sn} = \\text{m}$. Bu yüzden hız grafiğinin alanı **metre** sayar.', set: {} },
      ],
      rule: 'Alan neyi sayar? Dikey eksenin birimi × yatay eksenin birimi.\n\n- Hız × süre → **yol**. İki hız grafiğinin arası → yol farkı.\n- Dakikada akan litre × dakika → **litre**. Giren ile çıkanın arası → depodaki değişim; baştaki miktarı ayrıca ekle.\n- Grafikler kesiştiğinde fark bitmez, o ana kadarki **en büyük** değerine ulaşır. Fark, iki yandaki alanlar eşitlenince biter.',
      hook: { icon: '🏃', cue: 'İki hız grafiği kesişti. Koşucular yan yana mı?', line: 'Hızlar eşit: ara en açık. Alanlar eşit: yan yana.', means: 'Ara, hız farkının birikimidir. Fark 0 olunca birikim durur ama silinmez; silinmesi için ters yönde aynı kadar alan gerekir.' },
      check: (rng) => {
        const kind = pick(rng, ['ara', 'yan', 'en', 'depo', 'depo']);
        if (kind === 'depo') {
          const [S, T, a, b, c, d] = until(rng, () => [10 * int(rng, 1, 8), int(rng, 2, 6), int(rng, 0, 4), int(rng, 2, 9), int(rng, 0, 4), int(rng, 1, 9)], ([s, t, k, l, m, n]) => { const net = (k - m) * t * t + (l - n) * t; return k !== m && range(0, t, 0.25).every((u) => s + (k - m) * u * u + (l - n) * u > 0) && good(s + net, net, s - net, s + k * t * t + l * t, s) && net !== 0; }); const [inn, out] = [a * T * T + b * T, c * T * T + d * T]; const net = inn - out;
          return quiz(rng, {
            stem: `İçinde ${S} litre su bulunan bir depoya $t$ anında dakikada $${lin(2 * a, b, 't')}$ litre su giriyor, depodan dakikada $${lin(2 * c, d, 't')}$ litre su çıkıyor. ${T} dakika sonra depoda kaç litre su olur?`, right: S + net, valid: (v) => v > 0,
            wrong: [[net, `Bu yalnız değişim; baştaki ${S} litre eklenmemiş.`], [S - net, 'Girenle çıkan yer değiştirmiş.'], [S + inn, 'Çıkan su düşülmemiş.'], [S + 2 * (a - c) * T + b - d, `Yalnız ${T}. dakikadaki hız farkı eklenmiş; süre boyunca birikir.`], [S, null]],
            first: 'Değişim: giren eksi çıkanın integrali.', solution: [`Giren eksi çıkan: $${lin(2 * (a - c), b - d, 't')}$.`, `$${I(0, T, par(lin(2 * (a - c), b - d, 't')), 't')} = ${(a - c) * T * T}${b - d ? ` ${signed((b - d) * T)} = ${net}` : ''}$.`, `$${S} ${signed(net)} = ${S + net}$ litre.`], data: { kind, S, T, inn: lin(2 * a, b, 't'), out: lin(2 * c, d, 't') },
          });
        }
        const [c, k, T] = until(rng, () => [int(rng, 4, 20), int(rng, 1, 5), int(rng, 2, 9)], ([x, y, z]) => x % y === 0 && x / y >= 2 && x / y <= 9 && (x * x) % (2 * y) === 0 && z < (2 * x) / y && (y * z * z) % 2 === 0 && z !== x / y); const eq = c / k; const gap = c * T - (k * T * T) / 2; const max = (c * c) / (2 * k); const head = `İki araç aynı noktadan, aynı anda, aynı yönde harekete başlıyor. Birinci aracın hızı hep ${c} m/sn, ikinci aracın $t$ anındaki hızı $${coef(k, 't')}$ m/sn’dir ($t$ saniye).`;
        if (kind === 'yan') return quiz(rng, {
          stem: `${head} İkinci araç, birinciyi hareketten kaç saniye sonra yakalar?`, right: 2 * eq, valid: (v) => v > 0,
          wrong: [[eq, 'Bu anda yalnız **hızlar** eşit; ara en açık hâlinde.'], [4 * eq, null], [2 * eq + 1, null], [3 * eq, null], [2 * eq - 1, null]],
          first: 'Yakalama: iki yol eşit, hızlar değil.', solution: [`Yollar: $${c}t$ ve $${I(0, 't', coef(k, 's'), 's')} = ${k === 2 ? 't^2' : k % 2 ? (k === 1 ? '\\dfrac{t^2}{2}' : `\\dfrac{${k}t^2}{2}`) : `${k / 2}t^2`}$.`, `Eşitle: $t = ${2 * eq}$.`, `Hızların eşitlendiği an ${eq} sn; yakalama bunun 2 katı.`], data: { kind, c, k },
        });
        if (kind === 'en') return quiz(rng, {
          stem: `${head} İkinci araç birinciyi yakalayıncaya kadar aralarındaki uzaklık **en çok** kaç metre olur?`, right: max, valid: (v) => v > 0,
          wrong: [[2 * max, `Üçgen alanında 2’ye bölünmemiş.`], [c * eq, null], [eq, 'Bu, hızların eşitlendiği an (saniye).'], [max / 2, null], [max + c, null], [max + eq, null]],
          first: 'Ara, hızlar eşitlenene kadar açılır.', solution: [`Hızlar eşit: $${coef(k, 't')} = ${c}$, $t = ${eq}$.`, `Hız grafiklerinin arasındaki üçgen: taban ${eq}, boy ${c}.`, `$\\dfrac{${eq} \\cdot ${c}}{2} = ${max}$ m.`], data: { kind, c, k },
        });
        return quiz(rng, {
          stem: `${head} Hareketten ${T} saniye sonra aralarında kaç metre vardır?`, right: gap, valid: (v) => v >= 0,
          wrong: [[c * T, 'Bu, birinci aracın yolu.'], [(k * T * T) / 2, 'Bu, ikinci aracın yolu.'], [c * T - k * T * T, 'İkinci aracın yolu üçgen alanı; 2’ye bölünmemiş.'], [Math.abs(c - k * T), 'Bu, hızların farkı; yol farkı değil.'], [gap + T, null]],
          first: 'Hız grafiklerinin arasındaki alan, aradaki mesafe.', solution: [`$${I(0, T, `(${c} - ${coef(k, 't')})`, 't')}$.`, `$${c * T} - ${(k * T * T) / 2} = ${gap}$ m.`], data: { kind, c, k, T },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'kurulum', title: 'Boyalı alanı veren integral hangisi?', exam: 'AYT',
      see: 'Şekilde boyalı bölge var. Şıklar sayı değil, **integral yazısı**.',
      move: 'Bir dikey şerit çiz. Üst ucu hangi eğride, alt ucu hangisinde? Şeridin gezdiği ilk ve son $x$ sınırlardır.',
      trap: 'Alt eksi üst yazmak ya da sınırı alışkanlıkla 0’dan başlatmak.',
      make: (rng) => {
        if (rng() < 0.5) {
          const [t, c, w] = pick(rng, [[1, 2, 1], [1, 3, null], [2, 4, 2], [2, 6, 1], [2, 3, 4], [3, 6, 3], [3, 4, 9]].filter((r) => r[2])); const line = lin(-w, w * c); const g = (x) => w * (c - x); const h = t * t; const f = (x) => x * x; const S = (...l) => `$${l.join(' ')}$`; const [A, B] = [I(0, t, 'x^2'), I(t, c, par(line))];
          return quiz(rng, {
            stem: `Şekilde $y = x^2$ eğrisi ve $y = ${line}$ doğrusu verilmiştir. Boyalı bölgenin alanı aşağıdakilerden hangisidir?`, right: S(A, '+', B), format: String,
            wrong: [[S(I(0, c, `\\left(x^2 - ${par(line)}\\right)`)), 'Üst kenar iki parçadan oluşuyor; tek integral yetmez.'], [S(I(0, t, `(${line} - x^2)`)), 'Bu, $y$ ekseni ile eğri ve doğru arasındaki üst bölge.'], [S(A, '-', B), 'İki parça da eksenin üstünde; toplanır.'], [S(I(0, t, par(line)), '+', I(t, c, 'x^2')), 'Kurallar yer değiştirmiş: solda eğri, sağda doğru alçak.']],
            first: `Üst kenar $x = ${t}$ noktasında değişiyor.`, solution: [`0 ile ${t} arasında şeridin üst ucu eğride, ${t} ile ${c} arasında doğruda. Alt uç hep eksende.`, `$${A} + ${B}$.`],
            figure: { x: [-0.4 * (c / 4), c * 1.15], y: [-0.12 * h, h * 1.55], xTickStep: 1, yTickStep: h > 5 ? 3 : 1, xLabel: 'x', yLabel: 'y', height: 290, items: [{ type: 'area', f, from: 0, to: t, color: 'green', opacity: 0.35 }, { type: 'area', f: g, from: t, to: c, color: 'green', opacity: 0.35 }, { type: 'fn', f, domain: [0, t * 1.24], color: 'navy', width: 3.6 }, { type: 'fn', f: g, domain: [Math.max(0, c - (h * 1.5) / w), c * 1.1], color: 'blue', width: 3.6 }], ariaLabel: `y = x² eğrisi ile azalan bir doğru x = ${t} noktasında kesişiyor; x ekseninin üstünde, ikisinin de altında kalan bölge boyalı` }, data: { kind: 'tavan' },
          });
        }
        const [p, q, a, m, n] = until(rng, () => [int(rng, -3, 1), int(rng, 1, 4), pick(rng, [1, -1]), int(rng, -2, 2), int(rng, -3, 4)], ([x, y, s, k, l]) => { const Q = [l, k]; const P = [l + s * x * y, k - s * (x + y), s]; return y - x >= 2 && y - x <= 5 && x && (k || l) && good(grow(s > 0 ? P : Q, x, y), 0); }); const F = [n + a * p * q, m - a * (p + q), a]; const G = [n, m]; const [T, L] = a > 0 ? [G, F] : [F, G]; const ys = range(p - 0.5, q + 0.5, 0.1).flatMap((x) => [polyAt(F, x), polyAt(G, x)]); const [lo, hi] = [Math.min(...ys), Math.max(...ys)]; const D = (x, y, u, v) => `$${I(x, y, `\\left(${par(poly(u))} - ${par(poly(v))}\\right)`)}$`;
        return quiz(rng, {
          stem: `Şekilde $y = ${poly(F)}$ eğrisi ve $y = ${poly(G)}$ doğrusu verilmiştir. Boyalı bölgenin alanı aşağıdakilerden hangisidir?`, right: D(p, q, T, L), format: String,
          wrong: [[D(p, q, L, T), 'Alt eksi üst yazılmış; sonuç eksi çıkar.'], [D(0, q, T, L), `Bölge $x = ${p}$ noktasında başlıyor, 0’da değil.`], [`$${I(p, q, par(poly(T)))}$`, 'Yalnız üst eğri ile eksen arası yazılmış.'], [`$${I(p, q, `\\left(${par(poly(T))} + ${par(poly(L))}\\right)`)}$`, 'İki eğri toplanmış; üst eksi alt olmalı.']],
          first: 'Şeridin üst ucu hangisinde?', solution: [`Sınırlar kesişim noktaları: $x = ${p}$ ve $x = ${q}$.`, `Arada ${a > 0 ? 'doğru' : 'eğri'} üstte: ${D(p, q, T, L)}.`],
          figure: { x: [p - 1, q + 1], y: [Math.min(-1, lo - 1), Math.max(1, hi + 1)], xTickStep: 1, xLabel: 'x', yLabel: 'y', height: 300, items: [{ type: 'area', f: (x) => polyAt(T, x), base: (x) => polyAt(L, x), from: p, to: q, color: 'green', opacity: 0.35 }, { type: 'fn', f: (x) => polyAt(F, x), domain: [p - 0.6, q + 0.6], color: 'navy', width: 3.6 }, { type: 'fn', f: (x) => polyAt(G, x), domain: [p - 0.6, q + 0.6], color: 'blue', width: 3.6 }], ariaLabel: `Bir parabol ile bir doğru x = ${say(p)} ve x = ${say(q)} noktalarında kesişiyor; aralarındaki bölge boyalı` }, data: { kind: 'arasi' },
        });
      },
    },
    {
      id: 'alan-verilmis', title: 'Bölgelerin alanı yazılmış, integral soruluyor', exam: 'AYT',
      see: 'Şekilde iki grafik arasındaki bölgelerin alanları sayı olarak verilmiş; $\\int (f(x) - g(x))\\,dx$ soruluyor.',
      move: 'Her bölgeye bak: farkta **ilk yazılan** üstteyse alanı artı, alttaysa eksi yaz.',
      trap: 'Alanların hepsini toplamak. $f(x) - g(x)$, $g$’nin üstte olduğu yerde eksidir.',
      make: (rng) => {
        const X = [1, 3, 5, 7]; const N = ['a', 'b', 'c', 'd'];
        const [A, s, i, j, back] = until(rng, () => [[int(rng, 2, 9), int(rng, 2, 9), int(rng, 2, 9)], pick(rng, [1, -1]), ...pick(rng, [[0, 3], [0, 3], [0, 2], [1, 3]]), rng() < 0.5], ([l, , x, y]) => good(...l) && sum(l.map((v, k) => (k >= x && k < y ? (k % 2 ? -v : v) : 0))) !== 0); const sg = [s, -s, s]; const H = A.map((v) => (Math.PI * v) / 4); const g = (x) => 0.9 * Math.sin((x - 1) / 1.7) + 0.35 * (x - 4); const f = (x) => { const k = x < 3 ? 0 : x < 5 ? 1 : 2; return g(x) + sg[k] * H[k] * Math.sin((Math.PI * (x - X[k])) / 2); };
        const used = [0, 1, 2].filter((k) => k >= i && k < j); const dir = back ? -1 : 1; const terms = used.map((k) => dir * sg[k] * A[k]); const right = sum(terms); const all = sum(used.map((k) => A[k])); const body = back ? '(g(x) - f(x))' : '(f(x) - g(x))'; const top = Math.max(...range(1, 7, 0.1).map((x) => Math.abs(f(x)))) + 1.2;
        return quiz(rng, {
          stem: `Şekilde $f$ (lacivert) ve $g$ (kırmızı) fonksiyonlarının grafikleri arasında kalan bölgelerin alanları yazılmıştır. $${I(N[i], N[j], body)}$ kaçtır?`, right,
          wrong: [[all, 'Alanların hepsi toplanmış; farkın eksi olduğu bölge eksi yazılır.'], [-right, `Sıra ters: ${back ? '$g$' : '$f$'} üstteyken artı.`], [sum(A.map((v, k) => dir * sg[k] * v)), 'Sınırların dışındaki bölge de katılmış.'], [-all, null], [terms[0], 'Yalnız ilk bölge alınmış.']],
          first: `Farkta ilk yazılan ${back ? '$g$' : '$f$'}: nerede üstte?`, solution: [used.map((k) => `$${N[k]}$–$${N[k + 1]}$: üstte $${sg[k] > 0 ? 'f' : 'g'}$, ${say(dir * sg[k] * A[k])}`).join('. ').concat('.'), `$${terms.map((v, k) => (k ? signed(v) : v)).join(' ')} = ${right}$.`],
          figure: { x: [-0.3, 8.1], y: [-top, top], xTickStep: 100, yTickStep: 1000, grid: false, xLabel: 'x', yLabel: 'y', height: 310, items: [...[0, 1, 2].map((k) => ({ type: 'area', f, base: g, from: X[k], to: X[k + 1], color: 'tint', opacity: 1 })), { type: 'fn', f: g, domain: [0.4, 7.6], color: 'red', width: 3.4 }, { type: 'fn', f, domain: [1, 7], color: 'navy', width: 3.4 }, ...X.map((x) => ({ type: 'segment', from: [x, g(x)], to: [x, 0], color: 'line', width: 1.8, dashed: true })), ...X.map((x, k) => ({ type: 'text', x, y: 0, text: N[k], anchor: 'middle', dy: g(x) > 0 ? 19 : -8 })), ...A.map((v, k) => ({ type: 'text', x: X[k] + 1, y: g(X[k] + 1) + sg[k] * H[k] * 0.5, text: String(v), anchor: 'middle', dy: 5 }))], ariaLabel: `f ve g grafikleri a, b, c, d noktalarında kesişiyor. Aradaki bölgeler soldan sağa: ${A.map((v, k) => `alan ${v}, üstte ${sg[k] > 0 ? 'f' : 'g'}`).join('; ')}` }, data: { i, j, back },
        });
      },
    },
    {
      id: 'integral-verilmis', title: 'f’nin integrali verilmiş, doğruyla arası soruluyor', exam: 'AYT',
      see: '$f$ kuralı yok; yalnız $\\int f(x)\\,dx$ değerleri ve bir doğru var. Boyalı bölgeler $f$ ile doğru arasında.',
      move: 'Doğrunun altındaki alanı üçgen ya da yamuktan bul. Her parçada üstteki eksi alttaki, sonra topla.',
      trap: 'İkinci parçada da $f$ eksi doğru yazmak. Kesişmeden sonra doğru üstte.',
      make: (rng) => {
        const LINES = [{ t: '\\dfrac{x}{2}', f: (x) => x / 2 }, { t: 'x', f: (x) => x }, { t: 'x + 1', f: (x) => x + 1 }, { t: '\\dfrac{x}{2} + 1', f: (x) => x / 2 + 1 }, { t: '3', f: () => 3 }];
        const [line, p, r, q, a, b] = until(rng, () => [pick(rng, LINES), pick(rng, [0, 0, 2]), pick(rng, [2, 4, 6]), pick(rng, [4, 6, 8]), int(rng, 1, 7), int(rng, 1, 6)], ([l, x, y, z, m, n]) => { const L = (u, v) => ((l.f(u) + l.f(v)) * (v - u)) / 2; return y > x && z > y && z <= 8 && Number.isInteger(L(x, y)) && Number.isInteger(L(y, z)) && L(y, z) - n > 0 && m !== n && (Math.PI * n) / (2 * (z - y)) < l.f((y + z) / 2) - 0.2; });
        const L = (u, v) => ((line.f(u) + line.f(v)) * (v - u)) / 2; const [L1, L2] = [L(p, r), L(r, q)]; const [U, V] = [L1 + a, L2 - b]; const f = (x) => line.f(x) + (x < r ? ((Math.PI * a) / (2 * (r - p))) * Math.sin((Math.PI * (x - p)) / (r - p)) : -((Math.PI * b) / (2 * (q - r))) * Math.sin((Math.PI * (x - r)) / (q - r))); const top = Math.max(...range(p, q, 0.1).map((x) => Math.max(f(x), line.f(x)))) + 0.9;
        const shape = (u, v) => (line.f(u) === line.f(v) ? `$${v - u} \\cdot ${line.f(u)} = ${L(u, v)}$` : line.f(u) ? `$\\dfrac{${line.f(u)} + ${line.f(v)}}{2} \\cdot ${v - u} = ${L(u, v)}$` : `$\\dfrac{${v - u} \\cdot ${line.f(v)}}{2} = ${L(u, v)}$`);
        return quiz(rng, {
          stem: `Şekilde $f$ fonksiyonunun grafiği ile $y = ${line.t}$ doğrusu verilmiştir. $${I(p, r, 'f(x)')} = ${U}$ ve $${I(r, q, 'f(x)')} = ${V}$ olduğuna göre, boyalı bölgelerin alanları toplamı kaç birimkaredir?`, right: a + b, valid: (v) => v > 0,
          wrong: [[Math.abs(a - b), 'İki parça birbirini götürmüş; ikinci parçada doğru üstte.'], [U + V, 'Doğrunun altındaki alan çıkarılmamış.'], [a, 'İkinci bölge unutulmuş.'], [b, 'İlk bölge unutulmuş.'], [L1 + L2, 'Bu, doğrunun altındaki alan.']],
          first: `Doğrunun altındaki alanı iki parçada ayrı bul.`, solution: [`Doğrunun altı: ${say(p)}–${r} için ${shape(p, r)}, ${r}–${q} için ${shape(r, q)}.`, `İlk parçada $f$ üstte: $${U} - ${L1} = ${a}$. İkincide doğru üstte: $${L2} - ${V} = ${b}$.`, `$${a} + ${b} = ${a + b}$.`],
          figure: { x: [-0.5, q + 0.9], y: [-0.6, top], xTickStep: 2, yTickStep: 2, xLabel: 'x', yLabel: 'y', height: 300, items: [{ type: 'area', f, base: line.f, from: p, to: r, color: 'green', opacity: 0.32 }, { type: 'area', f, base: line.f, from: r, to: q, color: 'green', opacity: 0.32 }, { type: 'fn', f: line.f, domain: [0, q + 0.5], color: 'blue', width: 3.4 }, { type: 'fn', f, domain: [p, q], color: 'navy', width: 3.8 }, ...[r, q].map((x) => ({ type: 'segment', from: [x, 0], to: [x, Math.max(f(x), line.f(x))], color: 'line', width: 1.8, dashed: true }))], ariaLabel: `f grafiği ${say(p)} ile ${r} arasında doğrunun üstünde, ${r} ile ${q} arasında altında; aradaki iki bölge boyalı` }, data: { p, r, q, U, V },
        });
      },
    },
    {
      id: 'oranla-bol', title: 'Bölge ikiye ayrılıyor, oran verilmiş', exam: 'AYT',
      see: 'Bir bölge, bir doğru ya da eğriyle ikiye ayrılmış; parçaların alanları **oranı** verilmiş, harf soruluyor.',
      move: 'Kolay parçayı ve **bütünü** bul. Oran 7 ise bütün, küçük parçanın 8 katıdır.',
      trap: 'Zor parçayı doğrudan hesaplamaya kalkmak ya da “7 katı” yazıp bütünü 7 saymak.',
      make: (rng) => {
        const kind = pick(rng, ['m', 'us', 'dogru', 'oran']);
        if (kind === 'oran') {
          const [m, n] = until(rng, () => [int(rng, 1, 3), int(rng, 2, 11)], ([x, y]) => y > x && (2 * (y - x)) % (x + 1) === 0); const r = val(rat(n - m, m + 1)); const one = val(rat(n + 1, m + 1));
          return quiz(rng, {
            stem: `$n > ${m}$ olmak üzere, birinci bölgede $y = ${POW[m]}$ ${m === 1 ? 'doğrusu' : 'eğrisi'} ile $y = x^n$ eğrisi arasında kalan bölgenin alanı $S_1$; $y = x^n$ eğrisi, $x$ ekseni ve $x = 1$ doğrusu arasında kalan bölgenin alanı $S_2$’dir. $S_1 = ${coef(r, 'S_2')}$ olduğuna göre, $n$ kaçtır?`, right: n, valid: (v) => v > m,
            wrong: [[n + 1, 'Bu, paydadaki $n + 1$; 1 çıkarılmamış.'], [n - m, null], [n + 2, null], [2 * n, null], [n - 1, null], [n + 3, null]],
            first: 'İki eğri $(1, 1)$ noktasında buluşur; kutunun alanı 1.', solution: [`$S_1$ ile $S_2$ birlikte $y = ${POW[m]}$ altındaki alan: $\\dfrac{1}{${m + 1}}$. Yalnız $S_2$: $\\dfrac{1}{n + 1}$.`, `$S_1 + S_2 = ${coef(one, 'S_2')}$, yani $\\dfrac{1}{${m + 1}} = ${tex(one)} \\cdot \\dfrac{1}{n + 1}$.`, `$n + 1 = ${n + 1}$, $n = ${n}$.`], data: { kind, m, r: num(r) },
          });
        }
        if (kind === 'us') {
          const a = int(rng, 2, 9); const r = rat(a + 3, 3 * a + 1);
          return quiz(rng, {
            stem: `$a$ pozitif bir tam sayı olmak üzere, $x + y = 2$ doğrusu ile eksenler arasında kalan üçgen, $y = x^a$ eğrisi ile ikiye ayrılıyor. Eğrinin altındaki parçanın alanı, üstündeki parçanın alanının $${tex(r)}$ katı olduğuna göre, $a$ kaçtır?`, right: a, valid: (v) => v > 0,
            wrong: [[a + 1, '$\\int_0^1 x^a\\,dx = \\dfrac{1}{a + 1}$; paydadaki 1 unutulmuş.'], [a - 1, null], [a + 2, null], [2 * a, null], [a + 3, null]],
            first: 'Eğri ile doğru $(1, 1)$ noktasında kesişir. Bütün üçgenin alanı 2.', solution: [`Alttaki parça, bütünün $\\dfrac{${r.n}}{${r.n + r.d}}$ kadarı: $2 \\cdot \\dfrac{${r.n}}{${r.n + r.d}} = ${tex(rat(2 * r.n, r.n + r.d))}$.`, `Alttaki parça: $\\dfrac{1}{a + 1} + \\dfrac{1}{2}$ (eğrinin altı ve üçgen).`, `$\\dfrac{1}{a + 1} = ${tex(rat(1, a + 1))}$, $a = ${a}$.`], data: { kind, r: r.n / r.d },
          });
        }
        if (kind === 'dogru') {
          const [w, r] = [int(rng, 1, 3), int(rng, 2, 7)]; const R = val(rat(3 * (r - 1), 2 * w * w));
          return quiz(rng, {
            stem: `$a$ ve $b$ pozitif gerçel sayılar olmak üzere, $y = ax^2 + b$ eğrisi ile $x = 0$, $x = ${w}$ ve $y = 0$ doğruları arasında kalan bölge, $(${w}, 0)$ ve $(0, b)$ noktalarından geçen doğru ile ikiye ayrılıyor. Doğrunun üstündeki parçanın alanı, altındaki parçanın alanının ${r} katı olduğuna göre, $\\dfrac{a}{b}$ kaçtır?`, right: R, valid: (v) => v > 0,
            wrong: [[val(rat(3 * r, 2 * w * w)), 'Doğrunun üstünde $b$ boylu dikdörtgenin öbür yarısı da var; düşülmemiş.'], [val(rat(3 * (r + 1), 2 * w * w)), null], [val(rat(2 * w * w, 3 * (r - 1))), 'Oran ters çevrilmiş.'], [val(rat(r - 1, 2 * w * w)), 'Eğrinin altı kutunun tamamı sayılmış; yalnız üçte biri.'], [val(rat(3 * (r - 1), 4 * w * w)), null]],
            first: 'Doğrunun altı bir dik üçgen. Bütünü kutu kuralıyla bul.', solution: [`Üçgen: $\\dfrac{${coef(w, 'b')}}{2}${w === 2 ? ' = b' : ''}$. Bütün: $${coef(w, 'b')} + ${w ** 3 % 3 ? `\\dfrac{${coef(w ** 3, 'a')}}{3}` : coef(w ** 3 / 3, 'a')}$.`, `Bütün, üçgenin ${r + 1} katı: $${coef(w, 'b')} + ${w ** 3 % 3 ? `\\dfrac{${coef(w ** 3, 'a')}}{3}` : coef(w ** 3 / 3, 'a')} = ${tex(val(rat((r + 1) * w, 2)))}b$.`, `$\\dfrac{a}{b} = ${tex(R)}$.`], data: { kind, w, r },
          });
        }
        const [k, u, d] = pick(rng, [[1, 2, 1], [2, 2, 1], [3, 2, 1], [4, 2, 1], [5, 2, 1], [1, 3, 1], [2, 3, 1], [3, 3, 1], [2, 3, 2], [4, 3, 2], [6, 3, 2]]); const m = (k * u) / d; const r = val(rat(u ** 3 - d ** 3, d ** 3));
        return quiz(rng, {
          stem: `$m > ${k}$ olmak üzere, $y = x^2$ eğrisi ile $y = mx$ doğrusu arasında kalan bölge, $y = ${coef(k, 'x')}$ doğrusu ile ikiye ayrılıyor. Bu doğrunun üstünde kalan parçanın alanı, altında kalan parçanın alanının ${typeof r === 'number' ? r : `$${tex(r)}$`} katı olduğuna göre, $m$ kaçtır?`, right: m, valid: (v) => v > k,
          wrong: [[k + (typeof r === 'number' ? r : 5), null], [m + 1, null], [m + 2, null], [m - 1, null], [2 * m, 'Bütün, küçük parçanın katı; küp kökü alınmalı.'], [m + 3, null], [m + 4, null]],
          first: 'Küçük parça ile bütünü yaz: ikisi de “parabol ile doğru arası”.', solution: [`Altta kalan parça: $\\dfrac{${k}^3}{6}$. Bütün: $\\dfrac{m^3}{6}$.`, `Bütün, küçük parçanın ${typeof r === 'number' ? r + 1 : `$${tex(rat(u ** 3, d ** 3))}$`} katı: $m^3 = ${typeof r === 'number' ? r + 1 : tex(rat(u ** 3, d ** 3))} \\cdot ${k}^3$.`, `$m = ${m}$.`], data: { kind, k, r: num(r) },
        });
      },
    },
    {
      id: 'koklu', title: 'Köklü eğriler, tam kare sınırlar', exam: 'AYT',
      see: '$\\sqrt{x}$, $a\\sqrt{x}$ gibi eğriler ve 4, 9, 16 gibi tam kare sınırlar.',
      move: '$\\sqrt{x}$ altı, kutunun $\\dfrac{2}{3}$’ü. $a\\sqrt{x}$ ile $\\sqrt{x}$ arasında boy hep $(a - 1)\\sqrt{x}$.',
      trap: '$\\sqrt{x}$ ile $y = 2$ arasını 0’dan başlatmak. Buluşma $x = 4$ noktasında.',
      make: (rng) => {
        const kind = pick(rng, ['arasi', 'a', 'yatay']); const C = pick(rng, [2, 3, 4]); const c = C * C; const S = rat(2 * C ** 3, 3);
        if (kind === 'yatay') {
          const [R, k] = until(rng, () => [int(rng, 2, 6), int(rng, 1, 4)], ([x, y]) => x > y); const A = val(rat(2 * (R ** 3 - k ** 3) - 3 * k * (R * R - k * k), 3));
          return quiz(rng, {
            stem: `$y = \\sqrt{x}$ eğrisi, $y = ${k}$ doğrusu ve $x = ${R * R}$ doğrusu arasında kalan bölgenin alanı kaç birimkaredir?`, right: A, valid: (v) => v > 0,
            wrong: [[flip(val(rat(2 * R ** 3 - 3 * k * R * R, 3))), `Alt sınır 0 alınmış; eğri $y = ${k}$ doğrusuna $x = ${k * k}$ noktasında ulaşır.`], [val(rat(2 * (R ** 3 - k ** 3), 3)), `$y = ${k}$ doğrusunun altı çıkarılmamış.`], [val(rat(2 * R ** 3, 3)), 'Bu, eğrinin altının tamamı.'], [k * (R * R - k * k), 'Bu, doğrunun altındaki dikdörtgen.'], [times(2, A), null]],
            first: `$\\sqrt{x} = ${k}$ hangi $x$ için?`, solution: [`$\\sqrt{x} = ${k}$: $x = ${k * k}$. Sınırlar ${k * k} ve ${R * R}.`, `$${I(k * k, R * R, '\\sqrt{x}')} = \\dfrac{2}{3}(${R ** 3} - ${k ** 3}) = ${tex(val(rat(2 * (R ** 3 - k ** 3), 3)))}$; doğrunun altı $${k} \\cdot ${R * R - k * k} = ${k * (R * R - k * k)}$.`, `Fark $${tex(A)}$.`], data: { kind, k, c: R * R },
          });
        }
        const [a, b] = until(rng, () => [int(rng, 2, 7), int(rng, 1, 4)], ([x, y]) => x > y); const A = times(a - b, val(S));
        if (kind === 'a') return quiz(rng, {
          stem: `$a > ${b}$ olmak üzere, $y = a\\sqrt{x}$ ve $y = ${coef(b, '\\sqrt{x}')}$ eğrileri ile $x = ${c}$ doğrusu arasında kalan bölgenin alanı ${typeof A === 'number' ? A : `$${tex(A)}$`} birimkare olduğuna göre, $a$ kaçtır?`, right: a, valid: (v) => v > 0,
          wrong: [[a - b, `Bu, $a - ${b}$ farkı.`], [a + b, 'Alt eğri çıkarılmak yerine eklenmiş.'], [a + 1, null], [a - 1, null], [a + 2, null]],
          first: `Boy her yerde $(a - ${b})\\sqrt{x}$.`, solution: [`$${I(0, c, '\\sqrt{x}')} = \\dfrac{2}{3} \\cdot ${c} \\cdot ${C} = ${tex(val(S))}$.`, `$(a - ${b}) \\cdot ${tex(val(S))} = ${tex(A)}$, $a - ${b} = ${a - b}$.`, `$a = ${a}$.`], data: { kind, b, c, A: num(A) },
        });
        return quiz(rng, {
          stem: `$y = ${coef(a, '\\sqrt{x}')}$ ve $y = ${coef(b, '\\sqrt{x}')}$ eğrileri ile $x = ${c}$ doğrusu arasında kalan bölgenin alanı kaç birimkaredir?`, right: A, valid: (v) => v > 0,
          wrong: [[times(a + b, val(S)), 'İki eğri toplanmış; üst eksi alt olmalı.'], [times(a, val(S)), 'Alt eğri çıkarılmamış.'], [(a - b) * c * C, 'Kutunun tamamı alınmış; eğrinin altı kutunun $\\dfrac{2}{3}$’ü.'], [val(rat((a - b) * C ** 3, 3)), 'Kutunun üçte biri alınmış; bu $x^2$ içindir.'], [times(2, A), null]],
          first: `Boy her yerde $${coef(a - b, '\\sqrt{x}')}$.`, solution: [`Üst eksi alt: $${coef(a, '\\sqrt{x}')} - ${coef(b, '\\sqrt{x}')} = ${coef(a - b, '\\sqrt{x}')}$.`, `$${I(0, c, '\\sqrt{x}')} = \\dfrac{2}{3} \\cdot ${c} \\cdot ${C} = ${tex(val(S))}$.`, ...(a - b > 1 ? [`$${a - b} \\cdot ${tex(val(S))} = ${tex(A)}$.`] : [])], data: { kind, a, b, c },
        });
      },
    },
    {
      id: 'eksen-alan', title: 'Eğri ile x ekseni arası', exam: 'AYT',
      see: 'Bir eğri ve $x$ ekseni var. Sınır ya hiç yazmıyor ya da iki $x$ değeri veriliyor.',
      move: 'Önce $f(x) = 0$ yaz: kökler nerede? Parabolün iki kökü arası kemerdir, kutunun $\\dfrac{2}{3}$’ü. Kök aralığın dışındaysa tek integral yeter.',
      trap: 'Eksenin altındaki alanı eksi bırakmak ya da sınırı alışkanlıkla 0’dan başlatmak.',
      make: (rng) => {
        const kind = pick(rng, ['kemer', 'kemer', 'sinir', 'alt', 'grafik']);
        if (kind === 'kemer') {
          const [p, d, a] = until(rng, () => [int(rng, -4, 2), int(rng, 2, 6), pick(rng, [-1, -1, -2, -3, 1, 2, 3])], ([, y, z]) => Math.abs(z) * y ** 3 <= 432); const q = p + d; const k = Math.abs(a); const F = [a * p * q, -a * (p + q), a]; const [h, A] = [val(rat(k * d * d, 4)), val(rat(k * d ** 3, 6))];
          return quiz(rng, {
            stem: `$y = ${poly(F)}$ parabolü ile $x$ ekseni arasında kalan bölgenin alanı kaç birimkaredir?`, right: A, valid: (v) => v > 0,
            wrong: [[times(d, h), 'Bu, kemeri içine alan kutunun tamamı; kemer kutunun $\\dfrac{2}{3}$’ü.'], ...(p * q ? [[flip(grow(F, 0, q)), `Alt sınır 0 alınmış; parabol ekseni $x = ${p}$ noktasında kesiyor.`]] : []), [val(rat(k * d ** 3, 12)), 'Kutunun üçte biri alınmış; o pay kemerin **dışındaki** boşluk.'], [h, 'Bu, tepenin yüksekliği.'], ...spare(A)],
            first: 'Sınır yazmıyor: önce kökler.', solution: [`$${poly(F)} = 0$: $x = ${p}$ ve $x = ${q}$. Taban ${d}.`, `Tepe tam ortada; eksene uzaklığı $${tex(h)}$.`, `Kemer, kutunun $\\dfrac{2}{3}$’ü: $\\dfrac{2}{3} \\cdot ${d} \\cdot ${tex(h)} = ${tex(A)}$.`, ...(a > 0 ? ['Kollar yukarı: bölge eksenin altında. İntegral eksi çıkar, alan artı.'] : [])], data: { kind, F: poly(F) },
          });
        }
        if (kind === 'grafik') {
          const [r, a] = until(rng, () => [nz(rng, -5, 5), pick(rng, [1, 1, 2, 3, -1, -2])], ([x, y]) => Math.abs(x) > 1 && Math.abs(y) * x * x <= 50); const [c, w] = [a * r * r, Math.abs(r)]; const all = Math.abs(c) * w; const A = val(rat(all, 3)); const f = (x) => a * (x - r) ** 2; const far = 1.3 * w; const [x0, x1] = r > 0 ? [-0.3 * w, far + 0.3 * w] : [-far - 0.3 * w, 0.3 * w];
          return quiz(rng, {
            stem: `Şekildeki parabol $x$ eksenine $(${r}, 0)$ noktasında **teğet**; $y$ eksenini $(0, ${c})$ noktasında kesiyor. Boyalı bölgenin alanı kaç birimkaredir?`, right: A, valid: (v) => v > 0,
            wrong: [[val(rat(2 * all, 3)), 'Kutunun $\\dfrac{2}{3}$’ü, iki kök arasındaki kemer içindir. Burada parabol eksene **değiyor**: pay üçte bir.'], [val(rat(all, 2)), 'Üçgen sayılmış; eğri köşegenin eksen tarafında kalıyor.'], [all, 'Bu, kutunun tamamı.'], [val(rat(all, 4)), 'Dörtte bir pay $x^3$ eğrisinindir; parabolde üçte bir.'], ...spare(A)],
            first: 'Eksene değiyor: kural tam kare.', solution: [`Teğet olduğu için $y = a(x ${signed(-r)})^2$. $(0, ${c})$ noktasından $a = ${a}$.`, `Kutu: $${w} \\cdot ${Math.abs(c)} = ${all}$. Parabol kutuyu 1’e 2 böler, eksen tarafı 1 pay.`, `Alan $\\dfrac{${all}}{3}${A === all / 3 ? ` = ${A}` : ''}$.`],
            figure: { x: [x0, x1], y: c > 0 ? [-0.16 * c, 1.36 * c] : [1.2 * c, -0.3 * c], xTickStep: w, yTickStep: Math.abs(c) * 9, xLabel: 'x', yLabel: 'y', height: 280, items: [{ type: 'area', f, from: Math.min(0, r), to: Math.max(0, r), color: 'green', opacity: 0.35 }, { type: 'fn', f, domain: r > 0 ? [-0.03 * w, 1.55 * w] : [-1.55 * w, 0.03 * w], color: 'navy', width: 3.6 }, { type: 'point', x: r, y: 0, color: 'navy', r: 5 }, { type: 'point', x: 0, y: c, color: 'navy', r: 5 }, { type: 'text', x: 0, y: c, text: say(c), anchor: r > 0 ? 'end' : 'start', dx: r > 0 ? -10 : 10, dy: 5 }], ariaLabel: `x eksenine ${say(r)} noktasında değen, y eksenini ${say(c)} noktasında kesen parabol; eğri ile iki eksen arasındaki bölge boyalı` }, data: { kind, r, c },
          });
        }
        const low = kind === 'alt'; const [F, p, q] = until(rng, () => { const [a, r, s, x] = [pick(rng, [1, 1, -1, 2, -2, 3, -3]), int(rng, -5, 4), int(rng, -5, 7), int(rng, -3, 3)]; return [[a * r * s, -a * (r + s), a], x, x + int(rng, 1, 4), r, s]; }, ([G, x, y, r, s]) => [r, s].every((t) => t <= x || t >= y) && !(Math.min(r, s) === x && Math.max(r, s) === y) && (polyAt(G, (x + y) / 2) < 0) === low && Math.abs(num(grow(G, x, y))) <= 120 && Math.abs(G[0]) <= 20);
        const R = grow(F, p, q); const A = flip(R);
        return quiz(rng, {
          stem: `$y = ${poly(F)}$ eğrisi, $x$ ekseni, $x = ${p}$ ve $x = ${q}$ doğruları arasında kalan bölgenin alanı kaç birimkaredir?`, right: A, valid: low ? undefined : (v) => v > 0,
          wrong: [...(low ? [[R, 'Bu, integralin değeri. Bölge eksenin altında; **alan** artı yazılır.']] : []), ...(p && q ? [[flip(grow(F, 0, q)), `Alt sınırın değeri çıkarılmamış.`], [flip(add(grow(F, 0, q), grow(F, 0, p))), 'İki sınırın değeri toplanmış; üst sınırdan alt sınır çıkarılır.']] : []), [Math.abs(polyAt(F, q) - polyAt(F, p)), 'İntegral alınmadan sınırlar yerine konmuş.'], ...spare(A)],
          first: 'Aralığın içinde kök var mı?', solution: [`Kökler aralığın içinde değil; eğri burada hep eksenin **${low ? 'altında' : 'üstünde'}**. Bölmek gerekmez.`, `$${I(p, q, par(poly(F)))} = ${tex(R)}$.`, low ? `Alan, eksisini atarak: $${tex(A)}$.` : `Alan $${tex(A)}$.`], data: { kind, F: poly(F), p, q },
        });
      },
    },
    {
      id: 'iki-yan', title: 'Eğri ekseni aralığın içinde kesiyor', exam: 'AYT',
      see: 'Bir eğri, $x$ ekseni ve iki dik doğru var. Eğrinin kökü iki sınırın **arasına** düşüyor.',
      move: '$f(x) = 0$ denklemini çöz. Aralığın içindeki kökte böl; her parçanın mutlak değerini topla.',
      trap: 'Baştan sona tek integral almak: eksenin altındaki parça üsttekinden düşülür.',
      make: (rng) => {
        const [F, p, r, q] = until(rng, () => {
          const kind = pick(rng, ['iki', 'iki', 'iki', 'kup', 'kayik']); if (kind === 'kup') return [[0, 0, 0, 4 * pick(rng, [1, 1, 2, -1])], int(rng, -3, -1), 0, int(rng, 1, 3), 99];
          if (kind === 'kayik') { const c = pick(rng, [1, 1, 2, -1]); return [[-4 * c ** 3, 0, 0, 4], c - int(rng, 1, 3), c, c + int(rng, 1, 2), 99]; }
          const [a, x, y] = [pick(rng, [1, -1, 3, -3]), int(rng, -3, 4), int(rng, -6, 7)]; return [[a * x * y, -a * (x + y), a], x - int(rng, 1, 4), x, x + int(rng, 1, 4), y];
        }, ([G, x, y, z, w]) => w !== y && (w <= x || w >= z) && Math.abs(num(grow(G, x, y))) + Math.abs(num(grow(G, y, z))) <= 180 && Math.abs(G[0]) <= 32);
        const [L, R] = [grow(F, p, r), grow(F, r, q)]; const [l, k] = [flip(L), flip(R)]; const [all, net] = [add(l, k), flip(add(L, R))]; const ask = num(net) > 0 && rng() < 0.28 ? 'fark' : 'toplam'; const right = ask === 'fark' ? net : all; const head = `$y = ${poly(F)}$ eğrisi, $x$ ekseni, $x = ${p}$ ve $x = ${q}$ doğruları`;
        return quiz(rng, {
          stem: ask === 'fark' ? `${head} ile sınırlanan iki bölge oluşuyor: biri eksenin üstünde, biri altında. Bu iki bölgenin alanları **farkı** kaç birimkaredir?` : `${head} arasında kalan bölgelerin alanları **toplamı** kaç birimkaredir?`, right, valid: (v) => v >= 0,
          wrong: [ask === 'fark' ? [all, 'Alanlar toplanmış; fark soruluyor.'] : [net, `Bölmeden integral alınmış; eğri $x = ${r}$ noktasında ekseni kesiyor, parçalar birbirini götürmüş.`], [l, 'Yalnız soldaki bölge alınmış.'], [k, 'Yalnız sağdaki bölge alınmış.'], ...spare(right)],
          first: 'Aralığın içinde kök var mı?', solution: [`$${poly(F)} = 0$: aralığın içindeki kök $x = ${r}$. Orada böl.`, `$${I(p, r, par(poly(F)))} = ${tex(L)}$ ve $${I(r, q, par(poly(F)))} = ${tex(R)}$.`, ask === 'fark' ? `Alanlar $${tex(l)}$ ve $${tex(k)}$; farkları $${tex(net)}$. Bölmeden alınan integralin mutlak değeri de budur.` : `Alanlar artı yazılır: $${tex(l)} + ${tex(k)} = ${tex(all)}$.`], data: { F: poly(F), p, q, ask },
        });
      },
    },
    {
      id: 'uc-kesisim', title: 'İki eğri üç noktada kesişiyor', exam: 'AYT',
      see: 'İki eğri **üç** noktada buluşuyor; ortadaki buluşmada üst ile alt yer değiştiriyor.',
      move: 'Üç kökü bul, ortadakinde böl. İki bölgenin alanını ayrı ayrı artı yazıp topla.',
      trap: 'Baştan sona “üst eksi alt” yazmak. Şıklardaki 0 çoğu zaman bu tuzağın sonucudur.',
      make: (rng) => {
        const [p, r, t, s, G] = until(rng, () => { const x = int(rng, -3, 1); const y = x + int(rng, 1, 3); const z = y + int(rng, 1, 3); const k = pick(rng, [1, 1, 1, -1, 2, 3]); return [x, y, z, k, rng() < 0.5 ? [k * x * y * z, -k * (x * y + x * z + y * z), k * (x + y + z)] : [int(rng, -4, 4), nz(rng, -6, 6), rng() < 0.5 ? 0 : nz(rng, -3, 3)]]; }, ([x, y, z, k, g]) => z - x <= 4 && (g[1] || g[2]) && polyMul([-x, 1], [-y, 1], [-z, 1]).every((v, i) => Math.abs(k * v + (g[i] ?? 0)) <= 12) && g.every((v) => Math.abs(v) <= 12));
        const D = polyMul([-p, 1], [-r, 1], [-t, 1]).map((v) => s * v); const F = D.map((v, i) => v + (G[i] ?? 0)); const [A, B] = [flip(grow(D, p, r)), flip(grow(D, r, t))]; const all = add(A, B); const twin = num(A) === num(B); const name = G[2] ? 'eğrisi' : 'doğrusu'; const roots = [p, r, t].sort((a, b) => (b === 0) - (a === 0)).map((a) => (a ? `(x ${signed(-a)})` : 'x')).join(''); const top = (up) => (up ? `$y = ${poly(F)}$` : `$y = ${poly(G)}$`);
        return quiz(rng, {
          stem: `$y = ${poly(F)}$ eğrisi ile $y = ${poly(G)}$ ${name} arasında kalan bölgelerin alanları **toplamı** kaç birimkaredir?`, right: all, valid: (v) => v >= 0,
          wrong: [[flip(minus(A, B)), `Bölmeden integral alınmış; $x = ${r}$ noktasında üst ile alt yer değiştiriyor, parçalar birbirini götürmüş.`], [A, twin ? 'İki bölgeden yalnız biri alınmış.' : 'Yalnız soldaki bölge alınmış.'], [B, 'Yalnız sağdaki bölge alınmış.'], ...spare(all)],
          first: 'Eşitle: kaç kök çıkıyor?', solution: [`Fark: $${poly(D)} = ${coef(s, roots)}$. Kökler ${say(p)}, ${say(r)} ve ${say(t)}.`, `${say(p)} ile ${say(r)} arasında üstte ${top(s > 0)}: alan $${tex(A)}$.`, `${say(r)} ile ${say(t)} arasında üstte ${top(s < 0)}: alan $${tex(B)}$.`, `$${tex(A)} + ${tex(B)} = ${tex(all)}$.`], data: { F: poly(F), G: poly(G) },
        });
      },
    },
    {
      id: 'kutu-cikar', title: 'Büyük dikdörtgenden çıkar', exam: 'AYT',
      see: 'Eğrinin kuralı yok, iki noktası var. Boyalı yer eğrinin altında değil, **$y$ ekseni tarafında**.',
      move: 'Köşeleri tamamla: büyük dikdörtgen = küçük dikdörtgen + boyalı bölge + eğrinin altı.',
      trap: 'Köşedeki küçük dikdörtgeni unutmak ya da boyalı alanı doğrudan integral saymak.',
      make: (rng) => {
        const up = rng() < 0.6; const ask = rng() < 0.6 ? 'integral' : 'alan';
        const [a, b, c, d, V, e] = until(rng, () => { const [x, w, y, h] = [int(rng, 1, 3), int(rng, 2, 5), int(rng, 1, 3), int(rng, 2, 6)]; const v = y * w + int(rng, 1, w * h - 1); return [x, x + w, y, y + h, v, (h * w) / (v - y * w) - 1]; }, ([, y, , t, , k]) => k >= 0.45 && k <= 2.4 && Math.abs(k - 1) > 0.15 && y <= 7 && t <= 8);
        const f = (x) => c + (d - c) * Math.max(0, up ? (x - a) / (b - a) : (b - x) / (b - a)) ** e; const [left, base] = [a * (d - c), c * (b - a)]; const S = up ? b * d - a * c - V : V - base + left; const [P, Q] = up ? [c, d] : [d, c]; const right = ask === 'integral' ? V : S;
        const pts = range(0, 60).map((i) => a + ((b - a) * i) / 60).map((x) => [x, f(x)]); const area = up ? [[0, c], ...pts, [0, d]] : [[0, c], [b, c], ...pts.reverse(), [0, d]]; const J = `$${I(a, b, 'f(x)')}$`;
        const notes = up ? { integral: [[b * d - S, `Köşedeki $${a} \\cdot ${c}$ dikdörtgeni çıkarılmamış.`], [b * d - a * c, 'Boyalı alan çıkarılmamış.'], [(b - a) * d - S, `Dikdörtgen yalnız ${a} ile ${b} arasından alınmış; boyalı bölge ise $y$ eksenine kadar uzanıyor.`], [S, 'Bu, boyalı bölge; integral eğrinin **altını** sayar.']], alan: [[b * d - V, `Köşedeki $${a} \\cdot ${c}$ dikdörtgeni çıkarılmamış.`], [(b - a) * d - V, 'Boyalı bölge $y$ eksenine kadar uzanıyor; sol parçası unutulmuş.'], [b * d - a * c, 'Eğrinin altı çıkarılmamış.'], [V, 'Bu, eğrinin altı.']] } : { integral: [[S - left, `Eğrinin altındaki ${c} boylu dikdörtgen eklenmemiş.`], [S + base, `Boyalı bölgenin solundaki $${a} \\cdot ${d - c}$ dikdörtgeni sınırların dışında; çıkarılmalı.`], [S, 'Bu, boyalı bölge; integral eğrinin **altını** sayar.'], [b * d - S, null]], alan: [[V - base, `Soldaki $${a} \\cdot ${d - c}$ dikdörtgeni eklenmemiş.`], [V + left, `Boyalı bölge $y = ${c}$ düzeyinde başlıyor; altındaki dikdörtgen çıkarılmamış.`], [V, 'Bu, eğrinin altı.'], [b * d - V, null]] };
        return quiz(rng, {
          stem: `Şekilde, $[${a}, ${b}]$ aralığında ${up ? 'artan' : 'azalan'} $f$ fonksiyonunun grafiği $(${a}, ${P})$ ve $(${b}, ${Q})$ noktalarından geçiyor. ${ask === 'integral' ? `Boyalı $S$ bölgesinin alanı ${S} birimkare olduğuna göre, ${J} kaçtır?` : `${J.slice(0, -1)} = ${V}$ olduğuna göre, boyalı $S$ bölgesinin alanı kaç birimkaredir?`}`, right, valid: (v) => v > 0, wrong: notes[ask],
          first: 'Dikdörtgenleri tamamla.', solution: up ? [`Büyük dikdörtgen $${b} \\cdot ${d} = ${b * d}$, köşedeki küçük dikdörtgen $${a} \\cdot ${c} = ${a * c}$.`, 'Büyük = küçük + boyalı bölge + eğrinin altı.', `$${b * d} - ${a * c} - ${ask === 'integral' ? S : V} = ${right}$.`] : [`Eğrinin altı: ${c} boylu dikdörtgen ($${b - a} \\cdot ${c} = ${base}$) ile onun üstündeki eğri parça.`, `Boyalı bölge: **aynı** eğri parça ile soldaki $${a} \\cdot ${d - c} = ${left}$ dikdörtgeni.`, ask === 'integral' ? `Eğri parça $${S} - ${left} = ${S - left}$; integral $${S - left} + ${base} = ${V}$.` : `Eğri parça $${V} - ${base} = ${V - base}$; boyalı alan $${V - base} + ${left} = ${S}$.`],
          figure: { x: [-0.7, b + 1], y: [-0.8, d + 1], xTickStep: 1, yTickStep: 1, xLabel: 'x', yLabel: 'y', height: 310, items: [{ type: 'poly', points: area, closed: true, fill: 'green', fillOpacity: 0.32, stroke: false }, ...[[a, P], [b, Q]].flatMap(([x, y]) => [{ type: 'segment', from: [x, 0], to: [x, y], color: 'line', width: 2, dashed: true }, { type: 'segment', from: [0, y], to: [x, y], color: 'line', width: 2, dashed: true }]), { type: 'fn', f, domain: [a, b], color: 'navy', width: 3.8 }, { type: 'point', x: a, y: P, color: 'navy', r: 5 }, { type: 'point', x: b, y: Q, color: 'navy', r: 5 }, { type: 'text', x: a / 2, y: (c + d) / 2, text: 'S', anchor: 'middle', dy: 5 }], ariaLabel: `${up ? 'Artan' : 'Azalan'} eğri (${a}, ${P}) noktasından (${b}, ${Q}) noktasına gidiyor; eğri ile y ekseni arasında, y = ${c} ve y = ${d} düzeyleri arasındaki S bölgesi boyalı` }, data: { ask, given: ask === 'integral' ? S : V },
        });
      },
    },
    {
      id: 'teget-alan', title: 'Teğet ile eğri arası', exam: 'AYT',
      see: 'Bir eğri ve ona **teğet** olan bir doğru var; ikisinin arasındaki bölge soruluyor.',
      move: 'Teğetin denklemini yaz, farkı al. Parabolde fark tam karedir: $a(x - t)^2$. Değme noktası sınırlardan biridir.',
      trap: 'Kesen doğru kuralını ($d^3 \\div 6$) teğete uygulamak ya da teğeti unutup eksenle arasını bulmak.',
      make: (rng) => {
        const kind = pick(rng, ['y', 'y', 'eksen', 'dusey', 'kup']);
        if (kind === 'kup') {
          const [a, t] = pick(rng, [[1, 1], [1, -1], [2, 1], [2, -1], [3, 1], [4, 1], [4, -1], [1, 2], [1, -2]]); const A = val(rat(27 * a * t ** 4, 4)); const T = [-2 * a * t ** 3, 3 * a * t * t]; const E = [2 * a * t ** 3, -3 * a * t * t, 0, a]; const [lo, hi] = [Math.min(t, -2 * t), Math.max(t, -2 * t)];
          return quiz(rng, {
            stem: `$y = ${coef(a, 'x^3')}$ eğrisi ile bu eğrinin $x = ${t}$ noktasındaki teğeti arasında kalan bölgenin alanı kaç birimkaredir?`, right: A, valid: (v) => v > 0,
            wrong: [[val(rat(3 * a * t ** 4, 4)), `Sınır 0 alınmış; teğet eğriyi $x = ${-2 * t}$ noktasında yeniden kesiyor.`], [4 * a * t ** 4, `İkinci ortak nokta $x = ${-t}$ sanılmış; doğrusu $x = ${-2 * t}$.`], [val(rat(9 * a * Math.abs(t) ** 3, 2)), 'Parabol ile kesen doğrunun kuralı kullanılmış; bu eğri üçüncü dereceden.'], ...spare(A)],
            first: 'Teğeti yaz, sonra eğriyle **yeniden** kesiştir.', solution: [`$y' = ${coef(3 * a, 'x^2')}$: $x = ${t}$ için eğim ${3 * a * t * t}. Teğet $y = ${poly(T)}$.`, `Fark: $${poly(E)} = ${coef(a, `(x ${signed(-t)})^2(x ${signed(2 * t)})`)}$. Değme noktası çift kök, öbür kök $x = ${-2 * t}$.`, `$${I(lo, hi, t > 0 ? par(poly(E)) : par(poly(E.map((v) => -v))))} = ${tex(A)}$.`], data: { kind, F: coef(a, 'x^3'), t },
          });
        }
        if (kind === 'eksen') {
          const [a, t] = until(rng, () => [pick(rng, [1, 1, 2, 3, 4]), int(rng, 1, 6)], ([x, y]) => x * y ** 3 <= 256); const n = a * t ** 3; const A = val(rat(n, 12)); const T = [-a * t * t, 2 * a * t];
          return quiz(rng, {
            stem: `$y = ${coef(a, 'x^2')}$ eğrisi, bu eğrinin $x = ${t}$ noktasındaki teğeti ve $x$ ekseni arasında kalan bölgenin alanı kaç birimkaredir?`, right: A, valid: (v) => v > 0,
            wrong: [[val(rat(n, 3)), 'Bu, eğrinin altının tamamı; teğetin altındaki üçgen çıkarılmamış.'], [val(rat(n, 4)), 'Bu, teğetin altındaki üçgen.'], [val(rat(7 * n, 12)), 'Üçgen eklenmiş; bölgenin dışında kaldığı için çıkarılır.'], [val(rat(n, 6)), null], ...spare(A)],
            first: 'Teğet, $x$ eksenini nerede kesiyor?', solution: [`Teğet $y = ${poly(T)}$; $x$ eksenini $x = ${tex(val(rat(t, 2)))}$ noktasında, değme noktasının tam yarısında keser.`, `Eğrinin altı $\\dfrac{${n}}{3}$; teğetin altındaki üçgen $\\dfrac{1}{2} \\cdot ${tex(val(rat(t, 2)))} \\cdot ${a * t * t} = ${tex(val(rat(n, 4)))}$.`, `Fark $${tex(A)}$.`], data: { kind, F: coef(a, 'x^2'), t },
          });
        }
        const [a, b, c, t, s] = until(rng, () => { const x = nz(rng, -4, 4); return [pick(rng, [1, 1, -1, 2, -2, 3]), int(rng, -4, 4), int(rng, -5, 5), x, kind === 'y' ? 0 : x + nz(rng, -4, 4)]; }, ([x, y, z, u, v]) => (kind === 'y' || v) && Math.abs(2 * x * u + y) <= 16 && Math.abs(z - x * u * u) <= 20 && (y || z) && Math.abs(x) * Math.abs(v - u) ** 3 <= 192);
        const F = [c, b, a]; const m = 2 * a * t + b; const T = [c - a * t * t, m]; const E = [a * t * t, -2 * a * t, a]; const w = Math.abs(s - t); const k = Math.abs(a); const A = val(rat(k * w ** 3, 3)); const [lo, hi] = [Math.min(s, t), Math.max(s, t)]; const wall = s ? `$x = ${s}$ doğrusu` : '$y$ ekseni';
        return quiz(rng, {
          stem: `$y = ${poly(F)}$ eğrisi, bu eğrinin $x = ${t}$ noktasındaki teğeti ve ${wall} arasında kalan bölgenin alanı kaç birimkaredir?`, right: A, valid: (v) => v > 0,
          wrong: [[val(rat(k * w ** 3, 6)), '$d^3 \\div 6$ kuralı **kesen** doğru içindir. Teğette fark tam kare, 3’e bölünür.'], [k * w * w, 'Bu, aradaki en uzun boy; alan değil.'], [flip(grow(F, lo, hi)), 'Teğet kullanılmamış; eğri ile $x$ ekseni arası bulunmuş.'], [k * w ** 3, 'Tam karenin integralinde 3’e bölünmemiş.'], ...spare(A)],
          first: `$x = ${t}$ noktasındaki teğeti yaz.`, solution: [`$y' = ${poly([b, 2 * a])}$: $x = ${t}$ için eğim ${say(m)}. Teğet $y = ${poly(T)}$.`, `Fark tam kare: $${poly(E)} = ${coef(a, `(x ${signed(-t)})^2`)}$.`, `$${I(lo, hi, `${k > 1 ? k : ''}(x ${signed(-t)})^2`)} = \\dfrac{${k > 1 ? `${k} \\cdot ` : ''}${w}^3}{3} = ${tex(A)}$.`], data: { kind, F: poly(F), t, s },
        });
      },
    },
    {
      id: 'harf-alan', title: 'Alan verilmiş, harf aranıyor', exam: 'AYT',
      see: 'Alan **sayı** olarak yazılmış; kuralda ya da sınırda bir harf var.',
      move: 'Harfi sayı say, alanı harfli yaz. En son verilen sayıya eşitle.',
      trap: 'Küp kökü almadan bırakmak ya da harfin işaret koşulunu unutmak.',
      make: (rng) => {
        const kind = pick(rng, ['sabit', 'sinir', 'tepe', 'eksi', 'eksi']);
        if (kind === 'sabit') {
          const [k, b, m] = until(rng, () => [int(rng, 1, 3), int(rng, 1, 4), int(rng, 1, 9)], ([x, y, z]) => x * y ** 3 + z * y <= 160); const A = k * b ** 3 + m * b;
          return quiz(rng, {
            stem: `$m$ pozitif bir gerçel sayı olmak üzere, $y = ${3 * k}x^2 + m$ eğrisi, eksenler ve $x = ${b}$ doğrusu arasında kalan bölgenin alanı ${A} birimkaredir. $m$ kaçtır?`, right: m, valid: (v) => v > 0,
            wrong: [[m * b, `Bu, $${coef(b, 'm')}$; ${ek(b, 'e')} bölünmemiş.`], [A - 3 * k * b * b, 'İntegral alınmadan $x$ yerine sınır konmuş.'], [A, null]],
            first: 'Alanı $m$ cinsinden yaz.', solution: [`$${I(0, b, `(${3 * k}x^2 + m)`)} = ${k * b ** 3} + ${coef(b, 'm')}$.`, `$${k * b ** 3} + ${coef(b, 'm')} = ${A}$, $m = ${m}$.`], data: { kind, k, b, A },
          });
        }
        if (kind === 'sinir') {
          const [k, a] = until(rng, () => [pick(rng, [1, 2, 3, 6]), int(rng, 2, 6)], ([x, y]) => x * y ** 3 <= 324); const A = val(rat(k * a ** 3, 3));
          return quiz(rng, {
            stem: `$a > 0$ olmak üzere, $y = ${coef(k, 'x^2')}$ eğrisi, $x$ ekseni ve $x = a$ doğrusu arasında kalan bölgenin alanı ${show(A)} birimkaredir. $a$ kaçtır?`, right: a, valid: (v) => v > 0,
            wrong: [[a ** 3, 'Bu, $a^3$; küp kökü alınmamış.'], [a * a, null], [3 * a, null]],
            first: 'Alanı $a$ cinsinden yaz.', solution: [`$${I(0, 'a', coef(k, 'x^2'))} = ${k % 3 ? `\\dfrac{${coef(k, 'a^3')}}{3}` : coef(k / 3, 'a^3')}$.`, `$${k % 3 ? `\\dfrac{${coef(k, 'a^3')}}{3}` : coef(k / 3, 'a^3')} = ${tex(A)}$, $a^3 = ${a ** 3}$, $a = ${a}$.`], data: { kind, k, A: num(A) },
          });
        }
        if (kind === 'tepe') {
          const r = int(rng, 1, 6); const A = val(rat(4 * r ** 3, 3));
          return quiz(rng, {
            stem: `$k > 0$ olmak üzere, $y = k - x^2$ parabolü ile $x$ ekseni arasında kalan bölgenin alanı ${show(A)} birimkaredir. $k$ kaçtır?`, right: r * r, valid: (v) => v > 0,
            wrong: [[r, 'Bu, parabolün kökü; $k$ onun karesi.'], [2 * r, 'Bu, tabanın uzunluğu.'], [r ** 3, null], [4 * r * r, 'Küpün önündeki 4 atlanmış.']],
            first: 'Kökler $\\pm\\sqrt{k}$. Kısalık için $\\sqrt{k} = r$ de.', solution: ['Taban $2r$, tepe $r^2$. Kemer: $\\dfrac{2}{3} \\cdot 2r \\cdot r^2 = \\dfrac{4r^3}{3}$.', `$\\dfrac{4r^3}{3} = ${tex(A)}$, $r^3 = ${r ** 3}$, $r = ${r}$.`, `$k = r^2 = ${r * r}$.`], data: { kind, A: num(A) },
          });
        }
        const [a, up] = until(rng, () => [nz(rng, -9, 9), rng() < 0.5], ([x]) => Math.abs(x) > 1 && x !== -4); const A = val(rat(Math.abs(a) ** 3, 6)); const F = up ? 'x^2 - ax' : 'ax - x^2';
        return quiz(rng, {
          stem: `$a$ **${a < 0 ? 'negatif' : 'pozitif'}** bir gerçel sayı olmak üzere, $y = ${F}$ parabolü ile $x$ ekseni arasında kalan bölgenin alanı ${show(A)} birimkaredir. $a$ kaçtır?`, right: a,
          wrong: [[-a, `Soruda $a$ ${a < 0 ? 'negatif' : 'pozitif'} deniyor; işaret ters.`], [a ** 3, 'Bu, $a^3$; küp kökü alınmamış.'], [2 * a, null], [a + Math.sign(a), null], [a - Math.sign(a), null]],
          first: 'Kökler 0 ve $a$: genişlik $|a|$.', solution: [`$${F} = 0$: $x = 0$ ve $x = a$.`, `Alan $\\dfrac{|a|^3}{6} = ${tex(A)}$, $|a|^3 = ${Math.abs(a) ** 3}$, $|a| = ${Math.abs(a)}$.`, `$a$ ${a < 0 ? 'negatif' : 'pozitif'}: $a = ${a}$.`], data: { kind, F, A: num(A), sign: Math.sign(a) },
        });
      },
    },
    {
      id: 'esit-alan', title: 'İki bölgenin alanı eşit', exam: 'AYT',
      see: 'Şekilde iki ayrı boyalı bölge var ve **alanları eşit**. Bir çizginin yeri soruluyor.',
      move: 'İki bölgeye de aradaki **ortak parçayı** ekle. Geriye eğrinin altı = dikdörtgen kalır.',
      trap: 'Bölgeleri ayrı ayrı hesaplamaya girişmek ya da çizgiyi tam ortaya koymak.',
      make: (rng) => {
        const kind = pick(rng, ['dikey', 'dikey', 'ust', 'yatay', 'yatay']); const frame = (w, h) => ({ x: [-0.13 * w, 1.24 * w], y: [-0.15 * h, 1.2 * h], xLabel: 'x', yLabel: 'y', height: 310 }); const mark = (x, y, text, dy = 5) => ({ type: 'text', x, y, text, anchor: 'middle', dy });
        if (kind === 'yatay') {
          const [q, u, r] = pick(rng, [[3, 3, 3], [3, 5, 3], [2, 2, 2], [1, 1, 1], [1, 3, 1], [3, 4, 3], [2, 4, 2], [3, 3, 4], [6, 6, 6], [3, 5, 6], [2, 2, 4], [6, 6, 8]]); const F = [q * u, q - u, -1]; const f = (x) => polyAt(F, x); const S = val(rat(q * q * (q + 3 * u), 6)); const k = val(rat(q * q * (q + 3 * u), 6 * r)); const K = num(k); const H = Math.max(...range(0, q, q / 40).map(f)); const cut = (q - u + Math.sqrt((q - u) ** 2 + 4 * (q * u - K))) / 2;
          return quiz(rng, {
            stem: `Şekilde birinci bölgede $y = ${poly(F)}$ eğrisi ile $y = k$ ve $x = ${r}$ doğruları verilmiştir. Boyalı $S_1$ ve $S_2$ bölgelerinin alanları **eşit** olduğuna göre, $k$ kaçtır?`, right: k, valid: (v) => v > 0,
            wrong: [[val(rat(q * u, 2)), 'Çizgi, eğrinin en yüksek yerinin tam ortasına konmuş; eğri düz değil.'], [S, `Bu, eğrinin altındaki alan; dikdörtgenin tabanı ${r} ile bölünmemiş.`], ...(r !== q ? [[val(rat(S.d ? S.n : S, (S.d ?? 1) * q)), `Dikdörtgenin tabanı ${r}; eğrinin kökü ${q} ile bölünmüş.`]] : []), [val(rat(2 * q * u, 3)), null], [val(rat(q * u, 3)), null], ...spare(k)],
            first: 'Çizginin altında, eğrinin altında kalan ortak parçayı iki yana da ekle.', solution: [`$S_1$ + ortak parça = eğrinin altı: $${I(0, q, par(poly(F)))} = ${tex(S)}$.`, `$S_2$ + ortak parça = dikdörtgen: $${r} \\cdot k$.`, `$${coef(r, 'k')} = ${tex(S)}$${r === 1 ? '' : `, $k = ${tex(k)}$`}.`],
            figure: { ...frame(r, H), xTickStep: r, yTickStep: H * 9, items: [{ type: 'area', f, base: () => K, from: 0, to: cut, color: 'blue', opacity: 0.35 }, { type: 'area', f: () => K, base: (x) => Math.max(0, f(x)), from: cut, to: r, color: 'warn', opacity: 0.4 }, { type: 'fn', f, domain: [0, q], color: 'navy', width: 3.8 }, { type: 'segment', from: [0, K], to: [r * 1.08, K], color: 'ink', width: 2.4 }, { type: 'segment', from: [r, 0], to: [r, H * 1.05], color: 'ink', width: 2.4 }, mark(-0.06 * r, K, 'k'), mark(cut * 0.36, K + (f(cut * 0.36) - K) * 0.5, 'S₁'), mark(cut + (r - cut) * 0.66, K * 0.62, 'S₂')], ariaLabel: `Azalan bir eğri, yatay y = k doğrusu ve dikey x = ${r} doğrusu; S₁ eğrinin altında çizginin üstünde, S₂ çizginin altında eğrinin üstünde` }, data: { kind, F: poly(F), q, r },
          });
        }
        const over = kind === 'ust'; const [n, k, c, h] = over ? [2, 1, ...pick(rng, [[3, 3], [9, 3], [6, 3], [4, 2], [1, 1], [3, 1], [2, 2]])] : until(rng, () => { const e = pick(rng, [2, 2, 3, 0.5]); return [e, int(rng, 1, 3), 0, pick(rng, e === 0.5 ? [1, 4, 9] : e === 3 ? [1, 2, 4] : [1, 2, 3, 4, 6])]; }, ([x, y, , z]) => !(x === 3 && z === 2) && y * z ** x <= 130);
        const f = (x) => k * x ** n + c; const H = Math.round(f(h)); const F = over ? `x^2 + ${c}` : curve(k, n === 0.5 ? '1/2' : n); const S = over ? val(rat(h ** 3 + 3 * c * h, 3)) : val(n === 0.5 ? rat(2 * h * H, 3) : rat(h * H, n + 1)); const a = over ? val(rat(h ** 3 + 3 * c * h, 3 * H)) : val(n === 0.5 ? rat(h, 3) : rat(h * n, n + 1)); const A = num(a); const mid = [A * (n === 0.5 ? 0.55 : 0.76), A + (h - A) * 0.36];
        return quiz(rng, {
          stem: `Şekilde $y = ${F}$ eğrisi ile $y = ${H}$, $x = ${h}$ ve $x = a$ doğruları verilmiştir. Boyalı $S_1$ ve $S_2$ bölgelerinin alanları **eşit** olduğuna göre, $a$ kaçtır?`, right: a, valid: (v) => v > 0 && v < h,
          wrong: [[val(rat(h, 2)), 'Çizgi tam ortaya konmuş; eğri düz değil.'], [minus(h, a), `Bu, $x = a$ ile $x = ${h}$ arasındaki genişlik.`], [val(rat(3 * h, 4)), null], [val(rat(h, 4)), null], [val(rat(3 * h, 5)), null], [val(rat(2 * h, 3)), null], [val(rat(h, 3)), null]],
          first: 'İki bölgenin arasında kalan ortak parçayı ikisine de ekle.', solution: over ? [`Ortak parça: $x = a$ solunda, eğrinin altı. $S_2$ + ortak = eğrinin altı: $${I(0, h, `(${F})`)} = ${tex(S)}$.`, `$S_1$ + ortak = dikdörtgen: $${H}a$.`, `$${H}a = ${tex(S)}$, $a = ${tex(a)}$.`] : [`Ortak parça: $x = a$ sağında, eğrinin altı. $S_1$ + ortak = eğrinin altı: $${I(0, h, F)} = ${tex(S)}$.`, `$S_2$ + ortak = dikdörtgen: $${H === 1 ? '' : H}(${h} - a)$.`, `$${h} - a = ${tex(val(rat(typeof S === 'number' ? S : S.n, (typeof S === 'number' ? 1 : S.d) * H)))}$, $a = ${tex(a)}$.`],
          figure: { ...frame(h, H), xTickStep: h, yTickStep: H, items: [...(over ? [{ type: 'area', f: () => H, base: f, from: 0, to: A, color: 'blue', opacity: 0.35 }, { type: 'area', f, from: A, to: h, color: 'warn', opacity: 0.4 }] : [{ type: 'area', f, from: 0, to: A, color: 'blue', opacity: 0.35 }, { type: 'area', f: () => H, base: f, from: A, to: h, color: 'warn', opacity: 0.4 }]), { type: 'segment', from: [0, H], to: [h * 1.1, H], color: 'ink', width: 2.4 }, { type: 'segment', from: [A, 0], to: [A, H], color: 'ink', width: 2.4 }, { type: 'segment', from: [h, 0], to: [h, H], color: 'ink', width: over ? 2.4 : 1.8, dashed: !over }, { type: 'fn', f, domain: [0, h * 1.03], color: 'navy', width: 3.8 }, mark(A, 0, 'a', 17), over ? mark(A / 2, (f(A / 2) + H) / 2, 'S₁') : mark(mid[0], f(mid[0]) * 0.4, 'S₁'), over ? mark((A + h) / 2, f((A + h) / 2) / 2, 'S₂') : mark(mid[1], (f(mid[1]) + H) / 2, 'S₂')], ariaLabel: `Artan eğri, y = ${H} ve x = a doğruları; ${over ? 'S₁ solda eğrinin üstünde, S₂ sağda eğrinin altında' : 'S₁ solda eğrinin altında, S₂ sağda eğrinin üstünde'}` }, data: { kind, F, h, H },
        });
      },
    },
    {
      id: 'hiz-yol', title: 'Hız verilmiş, yol ya da konum soruluyor', exam: 'AYT',
      see: 'Hız, kural ya da grafik olarak verilmiş; alınan **yol**, **konum** ya da uzaklık soruluyor.',
      move: 'Konum değişimi: hızın integrali, işaretiyle. Yol: hız 0 olduğu anda böl, alanları artı topla.',
      trap: 'Hız eksiyken yolu azaltmak ya da başlangıç konumunu eklemeyi unutmak.',
      make: (rng) => {
        const kind = pick(rng, ['yol', 'konum', 'donus', 'donus', 'grafik', 'grafik']);
        if (kind === 'yol' || kind === 'konum') {
          const away = kind === 'konum'; const [v, p, q, x0] = until(rng, () => { const s = away ? 0 : int(rng, 0, 3); return [[int(rng, away ? -6 : 0, 8), 2 * int(rng, away ? -3 : 0, 4), 3 * int(rng, 0, 2)], s, s + int(rng, 1, 4), away ? nz(rng, -12, 12) : 0]; }, ([w, x, y]) => (w[1] || w[2]) && Math.abs(grow(w, x, y)) <= 160 && grow(w, x, y) !== 0 && (away || range(x, y, 0.25).every((t) => polyAt(w, t) >= 0))); const D = grow(v, p, q); const V = poly(v, 't');
          if (away) return quiz(rng, {
            stem: `Sayı doğrusu üzerinde hareket eden bir cisim, $t = 0$ anında ${say(x0)} noktasındadır. Cismin $t$. saniyedeki hızı $v(t) = ${V}$ birim/sn olduğuna göre, cisim $t = ${q}$ anında hangi noktadadır?`, right: x0 + D,
            wrong: [[D, 'Bu yalnız yer değiştirme; başlangıç noktası eklenmemiş.'], [x0 - D, 'Yer değiştirme eklenmeli.'], [polyAt(v, q), `Bu, $t = ${q}$ anındaki **hız**.`], [x0 + polyAt(v, q), 'Hızın son değeri eklenmiş; hızın integrali eklenir.'], [x0, null]],
            first: 'Konum = başlangıç + hızın integrali.', solution: [`Yer değiştirme: $${I(0, q, par(V), 't')} = ${D}$.`, `Konum: $${x0} ${signed(D)} = ${x0 + D}$.`], data: { kind, v: V, q, x0 },
          });
          return quiz(rng, {
            stem: `Doğrusal bir yolda giden bir aracın $t$. saniyedeki hızı $v(t) = ${V}$ m/sn’dir. Araç $t = ${p}$ ile $t = ${q}$ anları arasında kaç metre yol alır?`, right: D, valid: (w) => w > 0,
            wrong: [[polyAt(v, q) - polyAt(v, p), 'Bu, hızdaki değişim; yol, hızın **integralidir**.'], [polyAt(v, q) * (q - p), 'Hız, son değerinde sabit sayılmış.'], ...(p ? [[grow(v, 0, q), `İlk ${p} saniyenin yolu çıkarılmamış.`]] : []), [polyAt(v, p) * (q - p), 'Hız, ilk değerinde sabit sayılmış.'], [polyAt(v, q), null]],
            first: 'Yol, hızın integrali.', solution: ['Hız bu aralıkta hiç eksi olmuyor; bölmek gerekmez.', `Yol $${I(p, q, par(V), 't')} = ${D}$ m.`], data: { kind, v: V, p, q },
          });
        }
        if (kind === 'donus') {
          const [m, r, T, s] = until(rng, () => [int(rng, 1, 3), int(rng, 1, 5), int(rng, 2, 9), pick(rng, [1, 1, -1])], ([x, y, z]) => z > y && z <= 2 * y + 1 && x * (y * y + (z - y) ** 2) <= 120); const v = [2 * m * r * s, -2 * m * s]; const [go, back] = [m * r * r, m * (T - r) ** 2]; const ask = rng() < 0.6 ? 'yol' : 'uzak'; const gap = Math.abs(go - back); const V = poly(v, 't');
          return quiz(rng, {
            stem: `Doğrusal bir yolda hareket eden bir cismin $t$. saniyedeki hızı $v(t) = ${V}$ m/sn’dir. ${ask === 'yol' ? `Cisim ilk ${T} saniyede **toplam** kaç metre yol alır?` : `Cisim ${T}. saniyede, başladığı yerden kaç metre **uzaktadır**?`}`, right: ask === 'yol' ? go + back : gap, valid: (w) => w >= 0,
            wrong: ask === 'yol' ? [[gap, 'Dönüş yolu düşülmüş; yol hiç azalmaz, düşen yalnız uzaklıktır.'], [go, `Cismin $t = ${r}$ anından sonraki hareketi unutulmuş.`], [back, null], [Math.abs(polyAt(v, T)), 'Bu, son andaki hızın büyüklüğü.']] : [[go + back, 'Bu, toplam yol; cisim yön değiştirdiği için uzaklık daha az.'], [go, `Bu, döndüğü andaki ($t = ${r}$) uzaklık.`], [back, 'Bu yalnız dönüşte alınan yol.'], [Math.abs(polyAt(v, T)), 'Bu, son andaki hızın büyüklüğü.']],
            first: 'Hız ne zaman 0? Cisim orada yön değiştirir.', solution: [`$${V} = 0$: $t = ${r}$. Cisim burada geri döner.`, `Dönene kadar ${go} m, döndükten sonra ${back} m.`, ask === 'yol' ? `Yol: $${go} + ${back} = ${go + back}$ m.` : `Uzaklık: $|${go} - ${back}| = ${gap}$ m.`], data: { kind, v: V, T, ask },
          });
        }
        const back = rng() < 0.6; const [a, b, c, d, u, w, s] = until(rng, () => { const x = int(rng, 1, 4); const y = x + int(rng, 1, 3); const z = y + int(rng, 1, 3); return [x, y, z, z + int(rng, 1, 3), int(rng, 2, 8), int(rng, 1, 6), int(rng, 0, 4)]; }, ([x, y, z, t, h, l, i]) => (back ? (h * (x + y)) % 2 === 0 && (l * (t - y)) % 2 === 0 && t <= 9 : ((i + h) * x + h * (z - y)) % 2 === 0 && i < h && z <= 9));
        const P = back ? [[0, u], [a, u], [b, 0], [c, -w], [d, 0]] : [[0, s], [a, u], [b, u], [c, 0]]; const go = back ? (u * (a + b)) / 2 : ((s + u) * a) / 2 + u * (b - a) + (u * (c - b)) / 2; const rev = back ? (w * (d - b)) / 2 : 0; const ask = back && rng() < 0.5 ? 'uzak' : 'yol'; const T = P.at(-1)[0]; const room = 0.2 * (u + (back ? w : 0)) + 0.6; const [top, low] = [u + room, back ? -w - room : -1]; const right = ask === 'yol' ? go + rev : Math.abs(go - rev);
        return quiz(rng, {
          stem: `Şekilde, doğrusal yolda hareket eden bir cismin hız–zaman grafiği verilmiştir. ${ask === 'yol' ? `Cisim ${T} saniyede toplam kaç metre yol alır?` : `Cisim ${T}. saniyede başladığı yerden kaç metre uzaktadır?`}`, right, valid: (v) => v >= 0,
          wrong: back ? [ask === 'yol' ? [Math.abs(go - rev), 'Eksenin altındaki alan düşülmüş; yol için o da **eklenir**.'] : [go + rev, 'Alanlar toplanmış; eksi hızda cisim geri gelir, uzaklık azalır.'], [go, 'Eksenin altındaki parça hiç katılmamış.'], [u * b, 'Yamuk yerine dikdörtgen alınmış.'], [rev, null]] : [[u * c, 'Hız baştan sona en büyük değerinde sayılmış.'], [go - ((s + u) * a) / 2, 'Hızlanma parçası unutulmuş.'], [go - (u * (c - b)) / 2, 'Yavaşlama parçası unutulmuş.'], [u, null]],
          first: 'Grafiğin altını üçgen, yamuk ve dikdörtgene ayır.', solution: back ? [`Eksenin üstü yamuk: $\\dfrac{${a} + ${b}}{2} \\cdot ${u} = ${go}$ m ileri.`, `Eksenin altı üçgen: $\\dfrac{${d - b} \\cdot ${w}}{2} = ${rev}$ m geri.`, ask === 'yol' ? `Yol: $${go} + ${rev} = ${go + rev}$ m.` : `Uzaklık: $|${go} - ${rev}| = ${Math.abs(go - rev)}$ m.`] : [`0–${a}: $\\dfrac{${s} + ${u}}{2} \\cdot ${a} = ${tex(((s + u) * a) / 2)}$. ${a}–${b}: $${b - a} \\cdot ${u} = ${u * (b - a)}$. ${b}–${c}: $\\dfrac{${c - b} \\cdot ${u}}{2} = ${tex((u * (c - b)) / 2)}$.`, `Toplam ${go} m.`],
          figure: { x: [-0.7, T + 1], y: [low, top], xTickStep: 1, yTickStep: u + w > 8 ? 2 : 1, xLabel: 't (sn)', yLabel: 'v (m/sn)', height: 300, items: [...P.filter(([x, y]) => x && y).map(([x, y]) => ({ type: 'segment', from: [x, 0], to: [x, y], color: 'line', width: 1.8, dashed: true })), ...P.filter(([x, y]) => x && y).map(([x, y]) => ({ type: 'segment', from: [0, y], to: [x, y], color: 'line', width: 1.8, dashed: true })), { type: 'poly', points: P, color: 'blue', width: 3.8 }, ...P.map(([x, y]) => ({ type: 'point', x, y, color: 'blue', r: 4.5 }))], ariaLabel: `Hız–zaman grafiği: ${P.map(([x, y]) => `(${x}, ${say(y)})`).join(', ')} noktalarından geçen kırık çizgi` }, data: { kind, ask },
        });
      },
    },
    {
      id: 'hikaye', title: 'Günlük hayatta alan', exam: 'AYT',
      see: 'Uzun metin: kanal, pencere, kuvvet, fidan… İçinde bir eğri ya da bir **değişim hızı** var.',
      move: 'Neyin biriktiğini bul: kesit alanı mı, hızın toplamı mı? Sonra birimleri çarp.',
      trap: 'İntegrali bulup son adımı (akış hızı, fiyat, baştaki boy) unutmak.',
      make: (rng) => {
        const kind = pick(rng, ['kanal', 'pencere', 'is', 'buyume', 'buyume']);
        if (kind === 'kanal') {
          const [r, v] = until(rng, () => [int(rng, 1, 3), int(rng, 2, 9)], ([x, y]) => !(x === 2 && y === 9)); const S = val(rat(4 * r ** 3, 3)); const A = times(v, S);
          return quiz(rng, {
            stem: `Bir sulama kanalının dik kesiti, metre cinsinden $y = x^2$ parabolü biçimindedir. Kanalda suyun derinliği ${r * r} metredir ve su saniyede ${v} metre yol almaktadır. Kanaldan bir saniyede kaç metreküp su geçer?`, right: A, valid: (w) => w > 0,
            wrong: [[S, `Bu yalnız kesit alanı; suyun bir saniyede aldığı ${v} metre ile çarpılmamış.`], [2 * r ** 3 * v, 'Kesit dikdörtgen sayılmış; parabol, kutunun $\\dfrac{2}{3}$’ü.'], [times(v, val(rat(2 * r ** 3, 3))), 'Kesitin yarısı alınmış; parabolün iki yanı da su dolu.'], [r * r * v, null], ...spare(A)],
            first: 'Bir saniyede geçen su: kesit alanı × alınan yol.', solution: [`Su yüzeyi $y = ${r * r}$: $x = \\pm ${r}$. Genişlik ${2 * r}, derinlik ${r * r}.`, `Kesit, kutunun $\\dfrac{2}{3}$’ü: $\\dfrac{2}{3} \\cdot ${2 * r} \\cdot ${r * r} = ${tex(S)}$ m².`, `$${tex(S)} \\cdot ${v} = ${tex(A)}$ m³.`], data: { kind, r, v },
          });
        }
        if (kind === 'pencere') {
          const [w, h, f, name] = until(rng, () => [int(rng, 2, 9), int(rng, 1, 6), 50 * int(rng, 2, 12), pick(rng, ['pencereye cam', 'kapıya ahşap kaplama', 'sahne arkasına kumaş'])], ([x, y]) => (x * y) % 3 === 0 && y <= 1.5 * x && x * y >= 3); const S = (2 * w * h) / 3;
          return quiz(rng, {
            stem: `Yan kenarları parabol biçiminde olan bir ${name} takılacaktır. Açıklığın tabanı ${w} metre, en yüksek yeri ${h} metredir. Malzemenin metrekaresi ${f} TL olduğuna göre toplam kaç TL ödenir?`, right: S * f, valid: (v) => v > 0, step: f,
            wrong: [[w * h * f, 'Açıklık dikdörtgen sayılmış; parabol kutunun $\\dfrac{2}{3}$’ü.'], [(w * h * f) / 2, 'Üçgen sayılmış; kemer üçgenden büyüktür.'], [(w * h * f) / 3, 'Kutunun üçte biri alınmış; bu, kemerin dışındaki boşluk.'], [S, 'Yalnız alan bulunmuş; fiyatla çarpılmamış.']],
            first: 'Parabol kemerin alanı: kutunun $\\dfrac{2}{3}$’ü.', solution: [`Alan $\\dfrac{2}{3} \\cdot ${w} \\cdot ${h} = ${S}$ m².`, `$${S} \\cdot ${f} = ${S * f}$ TL.`], data: { kind, w, h, f },
          });
        }
        if (kind === 'is') {
          const [F, p, q] = until(rng, () => { const x = int(rng, 0, 3); return [[int(rng, 0, 9), 2 * int(rng, 0, 5), 3 * int(rng, 0, 2)], x, x + int(rng, 1, 4)]; }, ([f, x, y]) => (f[1] || f[2]) && grow(f, x, y) <= 160); const W = grow(F, p, q);
          return quiz(rng, {
            stem: `Bir cisme, bulunduğu $x$ noktasında (metre) $F(x) = ${poly(F)}$ newton kuvvet uygulanıyor. Kuvvetin yaptığı iş, kuvvet–konum grafiğinin altındaki alandır. Cisim $x = ${p}$ noktasından $x = ${q}$ noktasına itildiğinde yapılan iş kaç joule olur?`, right: W, valid: (v) => v > 0,
            wrong: [[polyAt(F, q) * (q - p), 'Kuvvet, son değerinde sabit sayılmış.'], [polyAt(F, q) - polyAt(F, p), 'Bu, kuvvetteki değişim.'], ...(p ? [[grow(F, 0, q), `Sınır 0’dan başlatılmış; cisim $x = ${p}$ noktasından yola çıkıyor.`]] : []), [polyAt(F, p) * (q - p), 'Kuvvet, ilk değerinde sabit sayılmış.'], [polyAt(F, q), null]],
            first: 'Grafiğin altındaki alan: kuvvetin integrali.', solution: [`$${I(p, q, par(poly(F)))} = ${W}$.`, `Birim: newton × metre = joule.`], data: { kind, F: poly(F), p, q },
          });
        }
        const root = rng() < 0.4; const [L, T, g, tail] = until(rng, () => { const s = root ? pick(rng, [4, 9, 16]) : int(rng, 2, 6); const k = int(rng, 1, 3); const l = root ? null : [int(rng, 1, 6), 2 * int(rng, 0, 3), 3 * int(rng, 0, 1)]; return [5 * int(rng, 2, 12), s, root ? 2 * k * s ** 1.5 : grow(l, 0, s), root ? [`${3 * k}\\sqrt{t}`, 3 * k * Math.sqrt(s)] : [poly(l, 't'), polyAt(l, s), l]]; }, ([, , x, y]) => x <= 220 && (root || y[2][1] || y[2][2]));
        return quiz(rng, {
          stem: `Dikildiğinde boyu ${L} cm olan bir fidanın, dikildikten $t$ hafta sonraki uzama hızı haftada $${tail[0]}$ cm’dir. Fidanın boyu ${T}. haftanın sonunda kaç cm olur?`, right: L + g, valid: (v) => v > 0,
          wrong: [[g, `Bu yalnız uzama; baştaki ${L} cm eklenmemiş.`], [L + tail[1], 'Uzama hızının son değeri eklenmiş; hızın **integrali** eklenir.'], [L + tail[1] * T, 'Uzama hızı, son değerinde sabit sayılmış.'], [L, null]],
          first: 'Uzama = uzama hızının integrali.', solution: [`$${I(0, T, root ? tail[0] : par(tail[0]), 't')} = ${g}$ cm uzar.`, `$${L} + ${g} = ${L + g}$ cm.`], data: { kind, h: tail[0], L, T },
        });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0250', stop: 'fark', first: '$x = 4$ noktasında üst ile alt yer değiştiriyor. İki parçayı ayrı yaz.', steps: ['0–4: $f$ üstte. Doğrunun altı üçgen: $\\dfrac{4 \\cdot 2}{2} = 4$. Alan $8 - 4 = 4$.', '4–6: doğru üstte. Doğrunun altı yamuk: $\\dfrac{2 + 3}{2} \\cdot 2 = 5$. Alan $5 - 3 = 2$.', '$4 + 2 = 6$.'] },
    { code: 'AYT_Sayisal-0248', stop: 'fark', first: 'İlk integralde $h - g$: $a$ ile $c$ arasında üstte hangisi var?', steps: ['$a$–$c$: $g$ üstte. Aradaki alan $A_1 + A_2 = 4$, integral $-4$.', '$b$–$d$: $f$ üstte. $f$ ile $h$ arası $A_2 + A_3 = 12$, integral $12$.', '$-4 + 12 = 8$.'] },
    { code: 'AYT_Sayisal-0259', stop: 'kesisim', first: 'Küçük parça ile bütünü yaz: ikisi de “parabol ile doğru arası”.', steps: ['$y = 2x$ ile $y = x^2$: sınırlar 0 ve 2, $A_2 = \\dfrac{2^3}{6} = \\dfrac{4}{3}$.', '$y = mx$ ile $y = x^2$: sınırlar 0 ve $m$, bütün $\\dfrac{m^3}{6}$.', 'Bütün $A_1 + A_2 = 8A_2$: $m^3 = 8 \\cdot 8 = 64$, $m = 4$.'] },
    { code: 'AYT_Sayisal-0264', stop: 'kesisim', first: '$A_2$ için sınır yazmıyor: $\\sqrt{x} = 2$ nerede?', steps: ['$A_1 = (a - 1)\\int_0^9 \\sqrt{x}\\,dx = 18(a - 1)$.', '$\\sqrt{x} = 2$: $x = 4$. $A_2 = \\int_4^9 (\\sqrt{x} - 2)\\,dx = \\dfrac{38}{3} - 10 = \\dfrac{8}{3}$.', '$18(a - 1) \\cdot \\dfrac{8}{3} = 48(a - 1) = 96$, $a = 3$.'] },
    { code: 'AYT_Sayisal-0257', stop: 'parcala', first: 'Alt kenar 2’ye kadar $x$ ekseni, sonra $f$. Önce kesişimi bul.', steps: ['$x^2 - 2x = -x^2 + 4x$: $x = 0$ ve $x = 3$.', 'Büyük bölge: $\\int_0^3 (-x^2 + 4x)\\,dx = -9 + 18 = 9$.', 'Fazlası: $\\int_2^3 (x^2 - 2x)\\,dx = \\dfrac{4}{3}$.', '$9 - \\dfrac{4}{3} = \\dfrac{23}{3}$.'] },
    { code: 'AYT_Sayisal-0252', stop: 'parcala', first: '$A_1$’in üst kenarı $x = 1$ noktasında eğriden doğruya geçiyor.', steps: ['$A_1 = \\int_0^1 x^a\\,dx + \\dfrac{1 \\cdot 1}{2} = \\dfrac{1}{a + 1} + \\dfrac{1}{2}$.', 'Üçgenin tamamı 2 ve $A_2 = 2A_1$: $A_1 = \\dfrac{2}{3}$.', '$\\dfrac{1}{a + 1} = \\dfrac{1}{6}$, $a = 5$.'] },
    { code: 'AYT_Sayisal-0249', stop: 'kutu', first: 'Doğrunun altı dik üçgen. Bütün bölge: $b$ boylu dikdörtgen ve onun üstündeki $ax^2$ parçası.', steps: ['Üçgen: $\\dfrac{2 \\cdot b}{2} = b$. Üstteki parça bunun 3 katı; bütün $4b$.', 'Bütün: $2b + \\dfrac{2 \\cdot 4a}{3} = 2b + \\dfrac{8a}{3}$ (kutu kuralı: üçte bir).', '$\\dfrac{8a}{3} = 2b$, $\\dfrac{a}{b} = \\dfrac{3}{4}$.', 'Sorudaki “oran 3” büyük parçanın küçüğe oranı: üstteki parça $b + \\dfrac{8a}{3}$, üçgenden büyük.'] },
    { code: 'AYT_Sayisal-0271', stop: 'kutu', first: 'Kesişimi bul: $x\\sqrt{x} = 4\\sqrt{x}$. İki eğri de aynı kutunun köşegeni gibi.', steps: ['$x = 4$, $y = 8$: kutu 32.', '$x\\sqrt{x} = x^{3/2}$: altta $\\dfrac{32}{5/2} = \\dfrac{64}{5} = 12{,}8$. Bu $S$.', '$4\\sqrt{x}$: üstte kutunun $\\dfrac{1}{3}$’ü, $K = \\dfrac{32}{3} \\approx 10{,}7$.', '$M = 32 - S - K \\approx 8{,}5$. Sıralama $M < K < S$.'] },
  ],
};
