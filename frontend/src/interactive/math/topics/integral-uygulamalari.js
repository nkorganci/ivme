import { coef, int, pick, poly, polyAt, quiz, range, rat, say, signed, tex, until } from '../make.js';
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

export default {
  id: 'integral-uygulamalari',
  scenes: {
    ara: { title: 'İki eğriyi birlikte kaydır', initial: { x: 1, k: 0 }, smooth: ['x', 'k'] },
    kesis: { title: 'Bölgeyi tam kapla', initial: { m: 2, a: 0, b: 1 }, smooth: ['a', 'b'] },
    tavan: { title: 'Tavan nerede değişiyor?', initial: { q: 0, k: 4 }, smooth: ['k'] },
    kutu: { title: 'Eğri kutuyu kaça kaç böler?', initial: { n: '1', b: 3 }, smooth: ['b'] },
    kosu: { title: 'Aradaki alan, aradaki mesafe', initial: { t: 1 }, smooth: ['t'] },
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
        const kind = pick(rng, ['m', 'us', 'dogru']);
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
