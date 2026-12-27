import { gcd, int, pick, quiz, range, rat, say, show, shuffle, tex, until } from '../make.js';
import { exactTex } from './trigonometrik-fonksiyonlar.js';

const wrap = (t) => `$${t}$`;
const RAD = Math.PI / 180;
/** √n sadeleşmiş: 40 → 2\sqrt{10}. */
export const rootTex = (n) => { const k = range(1, Math.floor(Math.sqrt(n) + 1e-9)).filter((i) => n % (i * i) === 0).at(-1) ?? 1; const m = n / (k * k); return m === 1 ? String(k) : `${k === 1 ? '' : k}\\sqrt{${m}}`; };
/** Değeri uzunluğun karesi olan şık; ekranda kökü görünür. */
export const rootOpt = (n) => (Number.isInteger(Math.sqrt(n)) ? say(Math.sqrt(n)) : wrap(rootTex(n)));
/** v·√k (v tam sayı ya da kesir). */
export const surd = (v, k) => { const { n, d } = typeof v === 'number' ? rat(v) : v; if (k === 1) return tex(rat(n, d)); const top = `${n === 1 ? '' : n}\\sqrt{${k}}`; return d === 1 ? top : `\\dfrac{${top}}{${d}}`; };
/** İki kenar ve aradaki açıdan karşı kenarın karesi. */
export const third = (a, b, g) => a * a + b * b - 2 * a * b * Math.cos(g * RAD);
/** Salınan kenar: A = 30°, b = 6 iken tabana değen noktaların C'nin izdüşümüne uzaklığı. */
export const swing = (a) => { const d = a * a - 9; const foot = 6 * Math.cos(30 * RAD); if (d < -1e-9) return []; const w = Math.sqrt(Math.max(d, 0)); return (w < 1e-6 ? [foot] : [foot - w, foot + w]).filter((x) => x > 1e-6); };
/** Üç kenardan üçgen olur mu? */
export const closes = (a, b, c) => c < a + b && c > Math.abs(a - b);

const hat = (L) => `m(\\widehat{${L}})`;
const SQ = { 30: 0.25, 45: 0.5, 60: 0.75, 90: 1, 120: 0.75, 135: 0.5, 150: 0.25 };
const FAM = { 30: 1, 150: 1, 45: 2, 135: 2, 60: 3, 120: 3 };
const whole = (v) => (Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : null);
/** Kenarları tam sayı olan 60° ve 120°'lik üçgenler. */
const triples = (s) => range(2, 16).flatMap((a) => range(a + 1, 21).map((b) => [a, b, Math.sqrt(a * a + b * b + s * a * b)])).filter(([, , c]) => Number.isInteger(c));
const T = { 60: triples(-1), 120: triples(1) };
const TYPE = ['', 'Dar açılı', 'Dik açılı', 'Geniş açılı', 'Böyle bir üçgen yoktur'];
const deg = (v) => `${say(v)}°`;
const degrees = (right, notes = []) => [...notes, ...[30, 45, 60, 90, 120, 135, 150].filter((x) => x !== right).map((x) => [x, null])];
const sum = (a, b, g) => `${a}^2 + ${b}^2 - 2 \\cdot ${a} \\cdot ${b} \\cdot \\cos ${g}^\\circ`;

export default {
  id: 'sinus-kosinus-teoremleri',
  scenes: {
    mentese: { title: 'Menteşeli iki çubuk', initial: { a: 3, b: 5, g: 60 }, smooth: ['a', 'b', 'g'] },
    pergel: { title: 'Üç çubuktan üçgen', initial: { a: 4, b: 3, c: 4 }, smooth: ['a', 'b', 'c'] },
    cevrel: { title: 'Üçgenin çemberi', initial: { a: 50, p: 110 }, smooth: ['a', 'p'] },
    cadir: { title: 'Yatan çadır', initial: { g: 40, iki: false }, smooth: ['g'] },
    salincak: { title: 'Salınan kenar', initial: { a: 7 }, smooth: ['a'] },
    ortak: { title: 'Aynı köşeden iki üçgen', initial: { m: 3, n: 4, g: 50 }, smooth: ['m', 'n', 'g'] },
    kaydir: { title: 'Yamuktan üçgen çıkar', initial: { u: 0 }, smooth: ['u'] },
  },
  stops: [
    {
      id: 'kosinus', short: 'Kosinüs teoremi', title: 'Dik açı bozulunca Pisagor’a ne olur?',
      scene: 'mentese', setup: { a: 3, b: 5, g: 60 },
      wonder: {
        say: 'Uzunlukları 3 ve 4 olan iki çubuk uçlarından menteşeli. Aradaki açı 90° iken öteki uçların uzaklığı 5.',
        ask: 'Açıyı 90°’den **büyük** yaparsan uçların uzaklığı ne olur?',
        options: ['5 kalır', '5’ten büyük olur', '5’ten küçük olur'], answer: 1,
        why: 'Menteşe açıldıkça uçlar uzaklaşır. $3^2 + 4^2 = 25$ artık yetmez; üstüne bir düzeltme eklenir.',
      },
      mission: {
        say: 'Menteşeyi aç, kapa. Üst çubuk $a^2 + b^2$, alt çubuk $c^2$: hangisi uzun?',
        goals: [{ text: '$c^2$ ile $a^2 + b^2$ **eşit** olsun.', done: (s) => s.g === 90 }, { text: '$c$ tam **7** olsun.', done: (s) => Math.abs(third(s.a, s.b, s.g) - 49) < 1e-6 }],
        hints: ['Pisagor hangi açıda geçerli?', 'Üst çubuk 34, 49 ondan büyük: menteşe 90°’den fazla açılacak.'],
        sample: { a: 3, b: 5, g: 120 },
      },
      story: [
        { say: '90°: Pisagor. $c^2 = 3^2 + 5^2 = 34$.', set: { a: 3, b: 5, g: 90 } },
        { say: '120°: kırmızı çubuğun ucundan mavi doğruya dikme in. Dikme $b\\sin C$, ayağın $C$’ye uzaklığı $b\\cos C$.', set: { g: 120 } },
        { say: '$\\cos 120^\\circ$ eksi olduğu için ayak öbür yana düştü. Yeni dik üçgenin tabanı $a - b\\cos C = 3 + 2{,}5$.', set: {} },
        { say: 'Pisagor: $c^2 = (a - b\\cos C)^2 + (b\\sin C)^2$. Açıp $\\sin^2 + \\cos^2 = 1$ yaz: $c^2 = a^2 + b^2 - 2ab\\cos C$.', set: {} },
        { say: '60°’de $\\cos$ artı, düzeltme çıkarılır: $c^2 = 34 - 15 = 19$. Dar açıda kısa, geniş açıda uzun.', set: { g: 60 } },
      ],
      rule: '$c^2 = a^2 + b^2 - 2ab\\cos C$. Burada $C$, $a$ ile $b$ kenarlarının **arasındaki** açı, $c$ onun karşısındaki kenar.\n\n- $C = 90^\\circ$: düzeltme 0, Pisagor kalır.\n- $C$ dar: $c^2 < a^2 + b^2$\n- $C$ geniş: $c^2 > a^2 + b^2$, çünkü $\\cos C$ eksi.',
      hook: { icon: '🚪', cue: 'Kosinüs teoremi Pisagor’a ne ekler?', line: 'Pisagor, artı kapı payı: $-2ab\\cos C$.', means: 'Kapı tam 90° açıkken pay sıfır. Daha çok açılırsa $\\cos C$ eksi olur ve uzaklık büyür; kapanırsa küçülür.' },
      check: (rng) => {
        if (rng() < 0.6) {
          const [a, b, g] = until(rng, () => [int(rng, 2, 12), int(rng, 2, 12), pick(rng, [60, 120])], ([x, y]) => x !== y && x * y > 11); const s = g === 60 ? -1 : 1; const c2 = a * a + b * b + s * a * b;
          return quiz(rng, { stem: `Bir $ABC$ üçgeninde $|BC| = ${a}$ birim, $|AC| = ${b}$ birim ve $${hat('C')} = ${g}^\\circ$’dir. Buna göre, $|AB|$ kaç birimdir?`, right: c2, format: rootOpt, valid: (v) => v > 0, wrong: [[a * a + b * b, 'Pisagor yalnız 90°’de geçerli.'], [a * a + b * b - s * a * b, g === 120 ? '$\\cos 120^\\circ$ eksi: düzeltme eklenir.' : '$\\cos 60^\\circ$ artı: düzeltme çıkarılır.'], [a * a + b * b + 2 * s * a * b, `$\\cos ${g}^\\circ$ çarpanı unutulmuş.`], [(a * b) % 2 ? null : a * a + b * b + (s * a * b) / 2, 'Düzeltmedeki 2 unutulmuş.']], first: 'İki kenar ve **aralarındaki** açı verilmiş: kosinüs teoremi.', solution: [`$|AB|^2 = ${sum(a, b, g)}$.`, `$${a * a} + ${b * b} ${s < 0 ? '-' : '+'} ${a * b} = ${c2}$, $|AB| = ${rootTex(c2)}$ birim.`], data: { kind: 'aci', a, b, g } });
        }
        const [a, b, [n, d]] = until(rng, () => [int(rng, 2, 10), int(rng, 2, 10), pick(rng, [[1, 4], [-1, 4], [1, 3], [-1, 3], [2, 3], [-2, 3], [3, 4], [1, 5], [-1, 5], [3, 5], [1, 8], [-1, 8], [1, 6]])], ([x, y, [p, q]]) => x !== y && Number.isInteger((2 * x * y * p) / q)); const k = (2 * a * b * n) / d; const c2 = a * a + b * b - k;
        return quiz(rng, { stem: `Bir $ABC$ üçgeninde $|BC| = ${a}$ birim, $|AC| = ${b}$ birim ve $\\cos C = ${tex(rat(n, d))}$ olduğuna göre, $|AB|$ kaç birimdir?`, right: c2, format: rootOpt, valid: (v) => v > 0, wrong: [[a * a + b * b + k, `Düzeltme $-2ab\\cos C$; $\\cos C$ ${n < 0 ? 'eksi olduğundan eklenir' : 'artı olduğundan çıkarılır'}.`], [a * a + b * b, 'Düzeltme yapılmamış; Pisagor yalnız 90°’de geçerli.'], [k % 2 ? null : a * a + b * b - k / 2, 'Düzeltmedeki 2 unutulmuş.'], [c2 + 3, null], [c2 + 5, null]], first: 'Kosinüs teoreminde $\\cos C$ yerine verileni yaz.', solution: [`$|AB|^2 = ${a * a} + ${b * b} - 2 \\cdot ${a} \\cdot ${b} \\cdot ${n < 0 ? `\\left(${tex(rat(n, d))}\\right)` : tex(rat(n, d))} = ${c2}$.`, `$|AB| = ${rootTex(c2)}$ birim.`], data: { kind: 'cos', a, b, n, d } });
      },
    },
    {
      id: 'aci', short: 'Üç kenardan açı', title: 'Kareler tepe açısını ele verir',
      scene: 'pergel', setup: { a: 4, b: 3, c: 4 },
      wonder: {
        say: 'Elinde 3, 4 ve 8 cm’lik üç çubuk var.',
        ask: 'Bunlarla bir üçgen kurabilir misin?',
        options: ['Evet, geniş açılı olur', 'Evet, dar açılı olur', 'Hayır, uçlar kavuşmaz'], answer: 2,
        why: '$3 + 4 = 7 < 8$. İki kısa çubuk uç uca dizilse bile 8 cm’yi kapatamaz.',
      },
      mission: {
        say: 'Yeşil tabanı uzat. İki yay, öteki çubukların ucunun gezebileceği yer.',
        goals: [{ text: 'Tepe açısı **dik** olsun.', done: (s) => closes(s.a, s.b, s.c) && s.a ** 2 + s.b ** 2 === s.c ** 2 }, { text: 'Üçgen **kurulamasın**.', done: (s) => !closes(s.a, s.b, s.c) }],
        hints: ['Üst ve alt kare çubukları eşitle.', 'Tabanı iki çubuğun toplamından uzun yap.'],
        sample: { a: 4, b: 3, c: 8 },
      },
      story: [
        { say: 'Taban 5: $4^2 + 3^2 = 5^2$. Tepe açısı dik.', set: { a: 4, b: 3, c: 5 } },
        { say: 'Taban 6’ya uzadı: $36 > 25$. Tepe açıldı, **geniş** açı.', set: { c: 6 } },
        { say: 'Taban 4’e indi: $16 < 25$. Tepe kapandı, **dar** açı.', set: { c: 4 } },
        { say: 'Açının kendisi için kosinüs teoreminde $\\cos C$’yi yalnız bırak: $\\cos C = \\dfrac{a^2 + b^2 - c^2}{2ab}$. Taban 6 iken $\\dfrac{25 - 36}{24} = -\\dfrac{11}{24}$.', set: { c: 6 } },
        { say: 'Taban 7: çubuklar uç uca, üçgen ezildi. Sınır $a + b$; daha uzununda yaylar kesişmez.', set: { c: 7 } },
      ],
      rule: '$\\cos C = \\dfrac{a^2 + b^2 - c^2}{2ab}$. Eksi olan kare, aradığın açının **karşısındaki** kenarın karesi.\n\n- Artı çıkarsa dar, 0 ise dik, eksi ise geniş açı.\n- Üçgen için $|a - b| < c < a + b$ olmalı.\n- Türü öğrenmek için en uzun kenarın karesine bak.',
      hook: { icon: '⚖️', cue: 'Üç kenardan açının türü nasıl anlaşılır?', line: 'Uzun kenarın karesi ağır basarsa açı geniş.', means: 'Taban uzadıkça tepe açılır. $c^2$ tam $a^2 + b^2$ iken dik; daha büyükse fark eksiye geçer, $\\cos C$ eksi olur.' },
      check: (rng) => {
        const kind = pick(rng, ['cos', 'tur', 'kac']);
        if (kind === 'cos') { const [a, b, c] = until(rng, () => [int(rng, 2, 9), int(rng, 2, 9), int(rng, 2, 14)], ([x, y, z]) => closes(x, y, z) && new Set([x, y, z]).size === 3 && x * x + y * y !== z * z); const right = rat(a * a + b * b - c * c, 2 * a * b); return quiz(rng, { stem: `Bir $ABC$ üçgeninde $|BC| = ${a}$, $|AC| = ${b}$ ve $|AB| = ${c}$ birimdir. Buna göre, $\\cos C$ kaçtır?`, right, valid: (v) => Math.abs(v) < 1.6, wrong: [[rat(-right.n, right.d), '$|AB|^2$ çıkarılır; öteki iki kare toplanır.'], [rat(b * b + c * c - a * a, 2 * b * c), 'Bu, $\\cos A$.'], [rat(a * a + c * c - b * b, 2 * a * c), 'Bu, $\\cos B$.'], [rat(a * a + b * b - c * c, a * b), 'Payda $2ab$.'], [rat(1, 2), null], [rat(1, 4), null], [rat(-1, 3), null]], first: '$C$’nin karşısındaki kenar $|AB|$: eksi olan kare onunki.', solution: [`$\\cos C = \\dfrac{${a * a} + ${b * b} - ${c * c}}{2 \\cdot ${a} \\cdot ${b}} = ${tex(right)}$.`], data: { kind, a, b, c } }); }
        if (kind === 'tur') { const want = int(rng, 1, 4); const code = ([x, y, z]) => (z >= x + y ? 4 : z * z > x * x + y * y ? 3 : z * z === x * x + y * y ? 2 : 1); const S = until(rng, () => [int(rng, 3, 12), int(rng, 3, 15), int(rng, 4, 20)].sort((x, y) => x - y), (l) => new Set(l).size === 3 && code(l) === want); const [x, y, z] = S; const pair = `En uzun kenarın karesi ${z * z}, ötekilerin kareleri toplamı ${x * x + y * y}`; const why = ['', `${pair}: küçük, açı dar.`, `${pair}: eşit, açı dik.`, `${pair}: büyük, açı geniş.`, `$${x} + ${y} = ${x + y}$, uzun kenar ${z}: üçgen kapanmaz.`][want]; return quiz(rng, { stem: `Kenar uzunlukları ${shuffle(rng, S).join(', ')} birim olarak verilen üçgen için aşağıdakilerden hangisi doğrudur?`, right: want, count: 4, valid: (v) => v >= 1 && v <= 4, format: (v) => TYPE[v], wrong: [1, 2, 3, 4].filter((v) => v !== want).map((v) => [v, want === 4 ? `Önce kapanıyor mu bak: $${x} + ${y} = ${x + y}$, uzun kenar ${z}.` : why]), first: 'Önce iki kısa kenarın toplamı, sonra kareler.', solution: [why], data: { kind, S } }); }
        const [a, b, big] = until(rng, () => [int(rng, 3, 12), int(rng, 3, 13), rng() < 0.6], ([x, y]) => x !== y); const all = range(1, a + b - 1).filter((c) => closes(a, b, c)); const ok = (c) => (big ? c * c > a * a + b * b : c * c < a * a + b * b); const L = all.filter(ok); const right = L.length;
        return quiz(rng, { stem: `Bir $ABC$ üçgeninde $|BC| = ${a}$ ve $|AC| = ${b}$ birimdir. $C$ açısı **${big ? 'geniş' : 'dar'}** açı olduğuna göre, $|AB|$ kaç farklı **tam sayı** değeri alabilir?`, right, valid: (v) => v > 0, wrong: [[all.length, `$C$’nin ${big ? 'geniş' : 'dar'} olması kullanılmamış.`], [all.filter((c) => !ok(c)).length, `Bu, $C$ ${big ? 'dar ya da dik' : 'geniş ya da dik'} iken.`], [right + 1, 'Sınırları kontrol et.'], [right - 1, 'Sınırları kontrol et.'], [right + 2, null]], first: `Önce $a^2 + b^2 = ${a * a + b * b}$; sonra üçgen eşitsizliği.`, solution: [`${big ? 'Geniş' : 'Dar'} açı: $|AB|^2 ${big ? '>' : '<'} ${a * a} + ${b * b} = ${a * a + b * b}$.`, `Üçgen eşitsizliği: $${Math.abs(a - b)} < |AB| < ${a + b}$.`, right > 1 ? `En küçük ${L[0]}, en büyük ${L.at(-1)}: ${right} değer.` : `Yalnız ${L[0]}: 1 değer.`], data: { kind, a, b, big } });
      },
    },
    {
      id: 'sinus', short: 'Sinüs teoremi', title: 'Kenarı karşısındaki açının sinüsüne böl: hep çap',
      scene: 'cevrel', setup: { a: 50, p: 110 },
      wonder: {
        say: 'Üç köşesi bir çemberin üstünde olan bir üçgen. $B$ ile $C$ yerinde dururken $A$ çemberin üst yayında yürüyor.',
        ask: '$A$ açısı nasıl değişir?',
        options: ['Ortaya gelince büyür', 'Kenara gelince büyür', 'Hiç değişmez'], answer: 2,
        why: 'Hep aynı yayı görüyor. Çevre açı, gördüğü yayın yarısıdır; $A$’nın yeri fark etmez.',
      },
      mission: {
        say: '$A$’yı yürüt, sonra açısını değiştir. Kesikli çizgi $B$’den geçen çap.',
        goals: [{ text: '$A$’yı çapın öteki ucuna getir: $[AB]$ çap olsun.', done: (s) => Math.abs(s.p - (90 - s.a)) < 1e-6 }, { text: '$|BC|$ **yarıçapa** eşit olsun.', done: (s) => s.a === 30 }],
        hints: ['Kesikli çizginin üst ucuna yürü.', '$|BC| : \\sin A$ hep 10. Yarıçap 5 olduğuna göre $\\sin A$ kaç olmalı?'],
        sample: { a: 30, p: 110 },
      },
      story: [
        { say: '$A$ yürüse de $BC$’yi aynı açıyla görür: $50^\\circ$.', set: { a: 50, p: 150 } },
        { say: '$A$ çapın ucunda. $C$ açısı yarım çemberi gördüğü için **90°**.', set: { p: 40 } },
        { say: 'Bu dik üçgende hipotenüs çap: $\\sin A = \\dfrac{|BC|}{2R}$.', set: {} },
        { say: 'Düzenle: $\\dfrac{a}{\\sin A} = 2R$. Öteki kenarlar da aynı çemberde olduğundan üç oran da aynı sayı.', set: { p: 110 } },
        { say: 'Açı büyüdü, karşısındaki kenar da uzadı; bölüm yine çap.', set: { a: 75, p: 90 } },
      ],
      rule: '$\\dfrac{a}{\\sin A} = \\dfrac{b}{\\sin B} = \\dfrac{c}{\\sin C} = 2R$. $R$, üçgenin çevrel çemberinin yarıçapı.\n\n- İki açı ve bir kenar biliniyorsa bunu kullan.\n- $a : b : c = \\sin A : \\sin B : \\sin C$. Kenarlar açılarla değil, açıların **sinüsleriyle** orantılı.',
      hook: { icon: '⭕', cue: 'Sinüs teoreminde her oran neye eşit?', line: 'Kenar bölü karşı açının sinüsü: üçgeni saran çemberin çapı.', means: 'Köşeyi çapın ucuna yürütünce dik üçgen çıkar ve $\\sin A = \\dfrac{a}{2R}$ olur. Üç kenar da aynı çemberde olduğundan üç oran eşittir.' },
      check: (rng) => {
        const kind = pick(rng, ['kenar', 'kenar', 'yaricap', 'sin']);
        if (kind === 'kenar') { const [a, A, B] = until(rng, () => [int(rng, 2, 12), pick(rng, [30, 45, 60, 120, 135]), pick(rng, [30, 45, 60, 90, 120, 135])], ([x, p, q]) => SQ[p] !== SQ[q] && p + q < 180 && whole((x * x * SQ[q]) / SQ[p])); const b2 = whole((a * a * SQ[B]) / SQ[A]); return quiz(rng, { stem: `Bir $ABC$ üçgeninde $${hat('A')} = ${A}^\\circ$, $${hat('B')} = ${B}^\\circ$ ve $|BC| = ${a}$ birimdir. Buna göre, $|AC|$ kaç birimdir?`, right: b2, format: rootOpt, valid: (v) => v > 0, wrong: [[whole((a * a * SQ[A]) / SQ[B]), 'Oran ters kurulmuş: her kenar **karşısındaki** açının sinüsüyle.'], [whole(((a * B) / A) ** 2), 'Kenarlar açılarla değil, sinüsleriyle orantılı.'], [a * a, 'Kenarlar ancak açılar eşitse eşit olur.'], [2 * b2, null], [3 * b2, null], [b2 + a * a, null]], first: '$\\dfrac{|BC|}{\\sin A} = \\dfrac{|AC|}{\\sin B}$.', solution: [`$\\dfrac{${a}}{${exactTex('sin', A)}} = \\dfrac{|AC|}{${exactTex('sin', B)}}$.`, `$|AC| = ${rootTex(b2)}$ birim.`], data: { kind, a, A, B } }); }
        if (kind === 'yaricap') { const [a, A] = until(rng, () => [int(rng, 2, 18), pick(rng, [30, 45, 60, 90, 120, 135, 150])], ([x, p]) => whole((x * x) / (4 * SQ[p]))); const r2 = whole((a * a) / (4 * SQ[A])); return quiz(rng, { stem: `Bir $ABC$ üçgeninde $${hat('A')} = ${A}^\\circ$ ve $|BC| = ${a}$ birimdir. Bu üçgenin **çevrel çemberinin yarıçapı** kaç birimdir?`, right: r2, format: rootOpt, valid: (v) => v > 0, wrong: [[4 * r2, 'Bu, çap: oran $2R$’ye eşit.'], [a * a, 'Kenar, yarıçapa ancak $\\sin A = \\dfrac{1}{2}$ iken eşit.'], [whole((a * a) / 4), 'Açının sinüsü hesaba katılmamış.'], [2 * r2, null], [3 * r2, null], [r2 + 2, null]], first: '$\\dfrac{|BC|}{\\sin A} = 2R$.', solution: [`$2R = \\dfrac{${a}}{${exactTex('sin', A)}} = ${rootTex(4 * r2)}$.`, `$R = ${rootTex(r2)}$ birim.`], data: { kind, a, A } }); }
        const [a, b, [n, d]] = until(rng, () => [int(rng, 3, 12), int(rng, 2, 11), pick(rng, [[1, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 6]])], ([x, y]) => y < x); const right = rat(b * n, a * d); return quiz(rng, { stem: `Bir $ABC$ üçgeninde $|BC| = ${a}$ birim, $|AC| = ${b}$ birim ve $\\sin A = ${tex(rat(n, d))}$ olduğuna göre, $\\sin B$ kaçtır?`, right, valid: (v) => v > 0 && v < 1.4, wrong: [[rat(a * n, b * d), 'Oran ters: küçük kenarın karşısındaki açının sinüsü daha küçük.'], [rat(n, d), 'Kenarlar farklı; sinüsler de farklı.'], [rat(b, a), '$\\sin A$ hesaba katılmamış.'], [rat(d - n, d), null], [rat(b * n, a * d + a), null], [rat(b * n + 1, a * d), null], [rat(b * n, 2 * a * d), null]], first: '$\\dfrac{|BC|}{\\sin A} = \\dfrac{|AC|}{\\sin B}$.', solution: [`$\\sin B = \\dfrac{|AC| \\cdot \\sin A}{|BC|} = \\dfrac{${b}}{${a}} \\cdot ${tex(rat(n, d))} = ${tex(right)}$.`], data: { kind, a, b, n, d } });
      },
    },
    {
      id: 'alan', short: 'Sinüslü alan', title: 'Yüksekliği bilmeden alan',
      scene: 'cadir', setup: { g: 40, iki: false },
      wonder: {
        say: 'Bir üçgenin iki kenarı 6 ve 4. Aralarındaki açıyı sen seçiyorsun.',
        ask: 'Alan hangi açıda en büyük olur?',
        options: ['60°', '90°', 'Açı büyüdükçe hep artar'], answer: 1,
        why: 'Yükseklik $4\\sin C$; en çok 4 olur, o da 90°’de. Alan 12.',
      },
      mission: {
        say: 'Kırmızı kenarı yatır, kaldır. Alttaki çubuk alanı gösteriyor.',
        goals: [{ text: 'Alan **en büyük** olsun.', done: (s) => s.g === 90 }, { text: '40°’deki alanın aynısını veren **öteki** açıyı bul.', done: (s) => s.g === 140 }],
        hints: ['Yükseklik ne zaman kenarın kendisi olur?', 'Aynı yükseklik, öbür yana yatınca.'],
        sample: { g: 140 },
      },
      story: [
        { say: 'Taban 6. Yükseklik, kırmızı kenardan çıkar: $h = 4\\sin C$.', set: { g: 40, iki: false } },
        { say: 'Alan $= \\dfrac{1}{2} \\cdot 6 \\cdot 4\\sin 40^\\circ$. Harfle $\\dfrac{1}{2}ab\\sin C$.', set: {} },
        { say: '90°: $h = 4$, alan en büyük: 12.', set: { g: 90 } },
        { say: '140°: öbür yana yattı, yükseklik 40°’dekiyle aynı. $\\sin 140^\\circ = \\sin 40^\\circ$.', set: { g: 140 } },
        { say: 'İki eş üçgen bir **paralelkenar** eder: alanı $ab\\sin C$.', set: { g: 60, iki: true } },
      ],
      rule: '- Üçgenin alanı: $\\dfrac{1}{2}ab\\sin C$; $C$, iki kenarın **arasındaki** açı.\n- Paralelkenarın alanı: $ab\\sin C$\n- $C$ ile $180^\\circ - C$ aynı alanı verir. Alandan açı bulurken dar mı geniş mi olduğuna bak.',
      hook: { icon: '⛺', cue: 'Yükseklik verilmemişse alan nasıl bulunur?', line: 'Çadırın yüksekliği: yan kenar çarpı sinüs.', means: '$\\dfrac{1}{2} \\cdot$ taban $\\cdot$ yükseklik değişmedi; yalnız yükseklik yerine $b\\sin C$ yazıldı.' },
      check: (rng) => {
        const kind = pick(rng, ['alan', 'aci', 'paralel']); const g = pick(rng, [30, 45, 60, 120, 135, 150]); const k = FAM[g];
        if (kind === 'aci') { const [a, b] = until(rng, () => [int(rng, 3, 14), int(rng, 3, 14)], ([x, y]) => x !== y && (x * y) % 2 === 0); const big = g > 90; return quiz(rng, { stem: `Bir $ABC$ üçgeninde $|BC| = ${a}$ birim, $|AC| = ${b}$ birimdir ve üçgenin alanı $${surd(rat(a * b, 4), k)}$ birimkaredir. $C$ açısı **${big ? 'geniş' : 'dar'}** açı olduğuna göre, $C$ kaç derecedir?`, right: g, format: deg, wrong: degrees(g, [[180 - g, `Alan aynı çıkar, ama $C$ ${big ? 'geniş' : 'dar'} açı.`]]), first: `$\\dfrac{1}{2} \\cdot ${a} \\cdot ${b} \\cdot \\sin C$’yi alana eşitle.`, solution: [`$\\sin C = ${exactTex('sin', g)}$.`, `Bu değer ${Math.min(g, 180 - g)}° ve ${Math.max(g, 180 - g)}° için çıkar; ${big ? 'geniş' : 'dar'} olan ${g}°.`], data: { kind, a, b, S: (a * b) / 4, k, big } }); }
        const [a, b] = until(rng, () => [int(rng, 2, 14), int(rng, 2, 14)], ([x, y]) => x !== y && x * y > 7); const par = kind === 'paralel'; const right = rat(a * b, par ? 2 : 4);
        return quiz(rng, { stem: `${par ? `Kenar uzunlukları ${a} ve ${b} birim, bir açısı ${g}° olan **paralelkenarın**` : `$|BC| = ${a}$ birim, $|AC| = ${b}$ birim ve $${hat('C')} = ${g}^\\circ$ olan $ABC$ **üçgeninin**`} alanı kaç birimkaredir?`, right, format: (v) => (k === 1 ? show(v) : wrap(surd(v, k))), wrong: [[rat(a * b, par ? 4 : 2), par ? 'Bu, paralelkenarın yarısı olan üçgen.' : 'Yarısı alınmamış: bu, paralelkenarın alanı.'], [rat(a * b, 1), 'Yükseklik için sinüsle çarpılmamış.'], [rat(a * b, 8), null], [rat(a + b, 2), 'Kenarlar toplanmaz, çarpılır.'], [rat(3 * a * b, 4), null]], first: `$\\sin ${g}^\\circ = ${exactTex('sin', g)}$.`, solution: [`$${par ? '' : '\\dfrac{1}{2} \\cdot '}${a} \\cdot ${b} \\cdot ${exactTex('sin', g)} = ${surd(right, k)}$ birimkare.`], data: { kind, a, b, g, k } });
      },
    },
    {
      id: 'secim', short: 'Hangi teorem?', title: 'Karşılıklı çift varsa sinüs, yoksa kosinüs',
      scene: 'salincak', setup: { a: 7 },
      wonder: {
        say: '$A = 30^\\circ$ ve $b = 6$ belli. $C$’den sarkan yeşil kenar $a$, tabana değince üçgen kapanıyor.',
        ask: '$a = 4$ iken kaç farklı üçgen kurulabilir?',
        options: ['Hiç', '1', '2'], answer: 2,
        why: 'Yeşil kenar tabana iki yerde değer: biri dar, öteki geniş açıyla. $\\sin B$ aynı, $B$ farklı.',
      },
      mission: {
        say: 'Yeşil kenarın boyunu değiştir; tabana kaç yerde değiyor?',
        goals: [{ text: '**İki** üçgen birden kurulsun.', done: (s) => swing(s.a).length === 2 }, { text: '**Hiç** üçgen kurulamasın.', done: (s) => swing(s.a).length === 0 }],
        hints: ['Dikme 3 birim. Yeşil kenar ondan uzun, 6’dan kısa olsun.', 'Tabana yetişemeyecek kadar kısalt.'],
        sample: { a: 2 },
      },
      story: [
        { say: '$a$ ile $A$ karşılıklı çift; ikisi de belli. Sinüs teoremi: $\\sin B = \\dfrac{6\\sin 30^\\circ}{a}$.', set: { a: 4 } },
        { say: '$a = 4$: $\\sin B = \\dfrac{3}{4}$. Sinüsü bu olan iki açı var; toplamları 180°. İki üçgen.', set: {} },
        { say: '$a = 3$: tam dikme. $\\sin B = 1$, $B = 90^\\circ$, tek üçgen.', set: { a: 3 } },
        { say: '$a = 2$: $\\sin B = 1{,}5$ çıkar. Olamaz; kenar tabana yetişmiyor.', set: { a: 2 } },
        { say: '$a = 7$, $b$’den uzun: ikinci değme noktası $A$’nın gerisinde kaldı. Tek üçgen.', set: { a: 7 } },
      ],
      rule: 'Verilenlere bak:\n\n- İki kenar ve **aralarındaki** açı → kosinüs\n- Üç kenar → kosinüs\n- İki açı ve bir kenar → sinüs\n- İki kenar ve birinin **karşısındaki** açı → sinüs; $\\sin B = \\sin(180^\\circ - B)$ olduğundan iki üçgen çıkabilir.',
      hook: { icon: '🧦', cue: 'Sinüs mü, kosinüs mü?', line: 'Çorap çiftse sinüs, tek kaldıysa kosinüs.', means: 'Çift: bir kenar ve karşısındaki açı. İkisi de biliniyorsa $\\dfrac{a}{\\sin A}$ hesaplanır. Çift yoksa kosinüs teoremiyle başlanır.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const L = ['a', 'b', 'c']; const card = (l) => l.map((x) => (x === x.toUpperCase() ? `$${hat(x)}$` : `$${x}$`)).join(', '); const SAS = L.map((x) => [...L.filter((y) => y !== x), x.toUpperCase()]); const cos = [...SAS, L]; const sin = shuffle(rng, [...L.flatMap((x) => [['A', 'B', x], ['A', 'C', x], ['B', 'C', x]]), ...L.flatMap((x) => L.filter((y) => y !== x).map((y) => [...[x, y].sort(), x.toUpperCase()]))]); const want = rng() < 0.5; const right = want ? pick(rng, cos) : sin[0]; const other = want ? sin.slice(0, 4) : cos;
          return quiz(rng, { stem: `Bir $ABC$ üçgeninde $A$, $B$, $C$ köşelerinin karşısındaki kenarlar sırasıyla $a$, $b$, $c$’dir. Aşağıdakilerden hangisi verildiğinde ilk adımda **${want ? 'kosinüs' : 'sinüs'}** teoremi gerekir?`, right: card(right), wrong: other.map((l) => [card(l), want ? 'Burada bir kenarla karşısındaki açı bulunabiliyor: sinüs teoremi yeter.' : 'Karşılıklı kenar–açı çifti yok: kosinüs teoremiyle başlanır.']), first: 'Bir kenar ile **karşısındaki** açı birlikte bulunabiliyor mu?', solution: [want ? (right.length === 3 && right.every((x) => L.includes(x)) ? 'Üç kenar verilmiş, hiçbir açı yok: açı ancak kosinüs teoreminden çıkar.' : 'İki kenar ve aralarındaki açı: karşılıklı çift yok, kosinüs teoremi.') : 'Verilenlerden bir kenar ve karşısındaki açı elde ediliyor: sinüs teoremi.'], data: { kind: 'hangi', want } });
        }
        const [A, b, a] = until(rng, () => [pick(rng, [30, 30, 30, 150]), 2 * int(rng, 2, 9), int(rng, 1, 20)], ([, y, x]) => Math.abs(x - y / 2) < 6 && x !== y); const h = b / 2; const right = A === 150 ? (a > b ? 1 : 0) : a < h ? 0 : a === h || a > b ? 1 : 2;
        return quiz(rng, { stem: `$${hat('A')} = ${A}^\\circ$, $|AC| = ${b}$ birim ve $|BC| = ${a}$ birim olan kaç farklı $ABC$ üçgeni çizilebilir?`, right, count: 3, valid: (v) => v >= 0 && v <= 2, wrong: [0, 1, 2].filter((v) => v !== right).map((v) => [v, A === 150 ? 'Geniş açının karşısındaki kenar en uzun kenar olmalı.' : `$C$’den tabana dikme $${b}\\sin 30^\\circ = ${h}$ birim; $|BC|$ ile karşılaştır.`]), first: A === 150 ? '150° geniş açı: karşısındaki kenar en uzun olmalı.' : `$C$’den tabana inen dikme kaç birim?`, solution: A === 150 ? [`$|BC| = ${a}$, $|AC| = ${b}$: ${a > b ? 'karşı kenar uzun, tek üçgen.' : 'karşı kenar kısa kalıyor, üçgen kapanmaz.'}`] : [`Dikme $${b} \\cdot \\dfrac{1}{2} = ${h}$ birim.`, [`$${a} < ${h}$: kenar tabana yetişmez, üçgen yok.`, a === h ? 'Kenar tam dikme: tek (dik) üçgen.' : `$${a} > ${b}$: ikinci değme noktası $A$’nın gerisinde, tek üçgen.`, `$${h} < ${a} < ${b}$: kenar tabana iki yerde değer, 2 üçgen.`][right]], data: { kind: 'kac', A, b, a } });
      },
    },
  ],
  patterns: [
    {
      id: 'kollar', title: 'Pergel, saat: iki kol ve uçların arası', exam: 'AYT',
      see: '“Kolları 7,5 cm ve 12 cm olan pergelle yarıçapı 10,5 cm olan çember çiziliyor; kollar arasındaki açı kaç derece?”',
      move: 'Üç uzunluğu üçgene yerleştir: kollar $a$ ile $b$, uçların arası $c$. Kosinüs teoremi.',
      trap: 'Çapı kenar sanmak; pergelin uçları arasındaki uzaklık **yarıçaptır**.',
      make: (rng) => {
        const g = pick(rng, [60, 120]); const [a, b, c] = pick(rng, T[g]);
        if (rng() < 0.5) return quiz(rng, { stem: `Kollarının uzunluğu ${a} cm ve ${b} cm olan bir pergelle, **çapı** ${2 * c} cm olan bir çember çiziliyor. Pergelin kolları arasındaki açı kaç derecedir?`, right: g, format: deg, wrong: degrees(g, [[180 - g, '$\\cos$’un işareti ters alınmış.']]), first: `Uçların arası yarıçap: ${c} cm.`, solution: [`$${c * c} = ${a * a} + ${b * b} - 2 \\cdot ${a} \\cdot ${b}\\cos C$.`, `$\\cos C = \\dfrac{${a * a + b * b - c * c}}{${2 * a * b}} = ${tex(rat(a * a + b * b - c * c, 2 * a * b))}$, açı ${g}°.`], data: { kind: 'aci', a, b, c } });
        const h = pick(rng, g === 60 ? ['02.00', '10.00'] : ['04.00', '08.00']); const s = g === 60 ? -1 : 1;
        return quiz(rng, { stem: `Akrebinin uzunluğu ${a} cm, yelkovanının uzunluğu ${b} cm olan bir duvar saatinde saat tam ${h} iken iki kolun uçları arasındaki uzaklık kaç cm’dir?`, right: c * c, format: rootOpt, valid: (v) => v > 0, wrong: [[a * a + b * b, 'Kollar dik değil; Pisagor geçmez.'], [a * a + b * b - s * a * b, `Kolların arası ${g}°; $\\cos$’un işaretine dikkat.`], [(a + b) ** 2, 'Kollar aynı doğru üstünde değil.'], [(c + 1) ** 2, null], [(c - 1) ** 2, null]], first: 'Kadranda ardışık iki sayının arası 30°.', solution: [`Kolların arası ${g}°.`, `$${a * a} + ${b * b} ${s < 0 ? '-' : '+'} ${a * b} = ${c * c}$, uzaklık ${c} cm.`], data: { kind: 'saat', a, b, h } });
      },
    },
    {
      id: 'cebirsel', title: 'Kenarlar arasında bir eşitlik verilmiş', exam: 'AYT',
      see: '“$2a^2 = 2b^2 + 2c^2 + 3bc$ eşitliği sağlanıyor; $\\tan A$ kaçtır?”',
      move: 'Eşitliği $a^2 = b^2 + c^2 - 2bc\\cos A$ ile yan yana koy; $bc$’nin katsayıları eşit.',
      trap: 'Katsayının işaretini kaçırmak: $+bc$ varsa $\\cos A$ **eksi**.',
      make: (rng) => {
        const [x, y, z] = pick(rng, [['a', 'b', 'c'], ['b', 'a', 'c'], ['c', 'a', 'b']]); const A = x.toUpperCase();
        if (rng() < 0.6) { const [k, g] = pick(rng, [['- ', 60], ['+ ', 120], ['- \\sqrt{2}', 45], ['+ \\sqrt{2}', 135], ['- \\sqrt{3}', 30], ['+ \\sqrt{3}', 150]]); const rhs = `${y}^2 + ${z}^2 ${k}${y}${z}`; return quiz(rng, { stem: `Kenar uzunlukları $a$, $b$ ve $c$ olan $ABC$ üçgeninde $${x}^2 = ${rhs}$ olduğuna göre, $${hat(A)}$ kaç derecedir?`, right: g, format: deg, wrong: degrees(g, [[180 - g, `$${y}${z}$’nin işareti ${k.startsWith('+') ? 'artıysa $\\cos$ eksi' : 'eksiyse $\\cos$ artı'}.`]]), first: `$${x}^2 = ${y}^2 + ${z}^2 - 2${y}${z}\\cos ${A}$ ile karşılaştır.`, solution: [`$-2\\cos ${A} = ${k.includes('sqrt') ? k.replace('+ ', '').replace('- ', '-') : k.startsWith('+') ? '1' : '-1'}$, $\\cos ${A} = ${exactTex('cos', g)}$.`, `$${hat(A)} = ${g}^\\circ$.`], data: { lhs: `${x}^2`, rhs, x, y, z } }); }
        const [m, g] = pick(rng, [[1, 120], [2, 90], [3, 60]]); const lhs = `(${y} + ${z} + ${x})(${y} + ${z} - ${x})`; const rhs = `${m === 1 ? '' : m}${y}${z}`;
        return quiz(rng, { stem: `Kenar uzunlukları $a$, $b$ ve $c$ olan $ABC$ üçgeninde $${lhs} = ${rhs}$ olduğuna göre, $${hat(A)}$ kaç derecedir?`, right: g, format: deg, wrong: degrees(g, [[180 - g, `İşarete dikkat: önce açıp $${x}^2$’yi yalnız bırak.`]]), first: `İki kare farkı: $(${y} + ${z})^2 - ${x}^2$.`, solution: [`$(${y} + ${z})^2 - ${x}^2 = ${rhs}$, yani $${x}^2 = ${y}^2 + ${z}^2${m === 2 ? '' : ` ${m === 1 ? '+' : '-'} ${y}${z}`}$.`, `$\\cos ${A} = ${exactTex('cos', g)}$, açı ${g}°.`], data: { lhs, rhs, x, y, z } });
      },
    },
    {
      id: 'donus', title: 'Yön değiştiren yol', exam: 'AYT',
      see: '“Gemi 5 km gidiyor, yönünü 60° çevirip 3 km daha gidiyor; başlangıca uzaklığı?”',
      move: 'Üçgenin iç açısı, dönüş açısının 180°’ye tamamlayanı. Sonra kosinüs teoremi.',
      trap: 'Dönüş açısını üçgenin iç açısı sanmak.',
      make: (rng) => {
        const t = pick(rng, [60, 120]); const g = 180 - t; const [p, q] = until(rng, () => [int(rng, 2, 12), int(rng, 2, 12)], ([x, y]) => x !== y && x * y > 11); const s = g === 60 ? -1 : 1; const d2 = p * p + q * q + s * p * q; const E = [p + q * Math.cos(t * RAD), q * Math.sin(t * RAD)]; const X = [Math.min(0, E[0]) - 1.6, Math.max(p * 1.35 + 0.8, E[0]) + 1.4];
        return quiz(rng, {
          stem: `Limandan ayrılan bir gemi doğuya ${p} km gidiyor; sonra yönünü ${t}° **sola** çevirip ${q} km daha gidiyor. Gemi şimdi limandan kaç km uzaktadır?`, right: d2, format: rootOpt, valid: (v) => v > 0,
          wrong: [[p * p + q * q - s * p * q, `Üçgenin iç açısı ${t}° değil, ${g}°.`], [p * p + q * q, 'Dönüş 90° değil; Pisagor geçmez.'], [(p + q) ** 2, 'Yol düz değil.'], [d2 + 4, null], [d2 + 7, null]],
          figure: { x: X, y: [-1.6, E[1] + 1.4], equal: true, axes: false, grid: false, items: [{ type: 'segment', from: [p, 0], to: [p * 1.35 + 0.8, 0], color: 'line', dashed: true, width: 2.4 }, { type: 'angle', at: [p, 0], from: [p + 1, 0], to: E, r: 24, color: 'warn', label: `${t}°` }, { type: 'arrow', from: [0, 0], to: [p, 0], color: 'blue', width: 3 }, { type: 'arrow', from: [p, 0], to: E, color: 'blue', width: 3 }, { type: 'segment', from: [0, 0], to: E, color: 'red', dashed: true, width: 2.4 }, { type: 'text', x: p / 2, y: 0, dy: 20, anchor: 'middle', text: `${p} km`, color: 'blue' }, { type: 'point', x: 0, y: 0, color: 'ink', label: 'Liman', dx: -6, dy: 20, anchor: 'middle' }], ariaLabel: `Doğuya ${p} km, sonra ${t} derece sola dönüp ${q} km; başlangıçla son nokta kesikli çizgiyle birleşik` },
          first: `İç açı: $180^\\circ - ${t}^\\circ$.`, solution: [`İç açı ${g}°.`, `$${p * p} + ${q * q} ${s < 0 ? '-' : '+'} ${p * q} = ${d2}$, uzaklık $${rootTex(d2)}$ km.`], data: { p, q, t },
        });
      },
    },
    {
      id: 'ortak-aci', title: 'Kenar üstünde nokta: açıyı iki kez kullan', exam: 'AYT',
      see: 'Tabanda bir $D$ noktası; dört uzunluk verilmiş, beşincisi isteniyor.',
      move: 'Ortak açının kosinüsünü bilinen üçgenden bul; büyük üçgende kullan.',
      trap: '$D$’deki açıyı dik sanmak.',
      make: (rng) => {
        const at = ([c, m, d]) => { const x = (c * c + m * m - d * d) / (2 * m); return [x, Math.sqrt(Math.max(0, c * c - x * x))]; };
        const [c, m, d, n] = until(rng, () => [int(rng, 3, 14), int(rng, 2, 9), int(rng, 3, 13), int(rng, 2, 9)], ([p, q, r, u]) => { if (!closes(p, q, r) || p * p + q * q === r * r) return false; const [x, y] = at([p, q, r]); const v = p * p + (q + u) ** 2 - ((q + u) * (p * p + q * q - r * r)) / q; return Number.isInteger(Math.sqrt(v)) && y > 0.3 * (q + u) && x > -2 && x < q + u + 2 && Math.abs(x - q) > 0.4; });
        const A = at([c, m, d]); const L = m + n; const right = Math.sqrt(c * c + L * L - (L * (c * c + m * m - d * d)) / m); const cos = rat(c * c + m * m - d * d, 2 * c * m); const pad = L * 0.12; const mid = (p, q, text, dx, dy, color = 'ink') => ({ type: 'text', x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, text, dx, dy, anchor: 'middle', color });
        return quiz(rng, {
          stem: `Şekildeki $ABC$ üçgeninde $D$ noktası $[BC]$ üzerindedir. $|AB| = ${c}$, $|BD| = ${m}$, $|DC| = ${n}$ ve $|AD| = ${d}$ birim olduğuna göre, $|AC|$ kaç birimdir?`, right, valid: (v) => v > 0,
          wrong: [[whole(Math.sqrt(d * d + n * n)), '$D$’deki açı dik değil.'], [c, 'Üçgen ikizkenar olmak zorunda değil.'], [d, null], [right + 1, null], [right - 1, null], [right + 2, null]],
          figure: { x: [Math.min(0, A[0]) - pad, Math.max(L, A[0]) + pad], y: [-pad * 1.4, A[1] + pad], equal: true, axes: false, grid: false, items: [{ type: 'poly', points: [[0, 0], [L, 0], A], closed: true, color: 'navy', fill: 'navy', fillOpacity: 0.06 }, { type: 'segment', from: A, to: [m, 0], color: 'red', width: 2.6 }, mid([0, 0], A, `${c}`, -12, 0), mid([0, 0], [m, 0], `${m}`, 0, 18), mid([m, 0], [L, 0], `${n}`, 0, 18), mid(A, [m, 0], `${d}`, 12, 4, 'red'), { type: 'point', x: A[0], y: A[1], label: 'A', dx: 0, dy: -9, anchor: 'middle', color: 'ink', r: 4 }, { type: 'point', x: 0, y: 0, label: 'B', dx: -10, dy: 14, anchor: 'middle', color: 'ink', r: 4 }, { type: 'point', x: L, y: 0, label: 'C', dx: 10, dy: 14, anchor: 'middle', color: 'ink', r: 4 }, { type: 'point', x: m, y: 0, label: 'D', dx: 0, dy: 20, anchor: 'middle', color: 'red', r: 4 }], ariaLabel: `ABC üçgeni; D noktası BC üzerinde, AB ${c}, BD ${m}, DC ${n}, AD ${d}` },
          first: '$ABD$ üçgeninin üç kenarı belli: $\\cos B$’yi bul.', solution: [`$ABD$’de $\\cos B = \\dfrac{${c * c} + ${m * m} - ${d * d}}{2 \\cdot ${c} \\cdot ${m}} = ${tex(cos)}$.`, `$ABC$’de $|AC|^2 = ${c * c} + ${L * L} - 2 \\cdot ${c} \\cdot ${L} \\cdot ${cos.n < 0 ? `\\left(${tex(cos)}\\right)` : tex(cos)} = ${right * right}$.`, `$|AC| = ${right}$ birim.`], data: { c, m, d, n },
        });
      },
    },
    {
      id: 'alan-orani', title: 'Aynı açı, iki üçgen: alanların oranı', exam: 'AYT',
      see: '“$D \\in [AB]$, $E \\in [AC]$; $ADE$ ile $ABC$’nin alanları oranı”',
      move: 'İki alanı da $\\dfrac{1}{2} \\cdot$ kenar $\\cdot$ kenar $\\cdot \\sin A$ ile yaz; $\\sin A$ sadeleşir.',
      trap: 'Kenarın tamamı yerine kalan parçayı kullanmak.',
      make: (rng) => {
        const [p, q, u, v] = until(rng, () => [int(rng, 1, 7), int(rng, 1, 7), int(rng, 1, 7), int(rng, 1, 7)], ([a, b, c, d]) => a * d !== b * c && !(a === b && c === d)); const right = rat(p * u, (p + q) * (u + v)); const A = [3, 5]; const [B, C] = [[0, 0], [8, 0]]; const on = (P, t) => [A[0] + (P[0] - A[0]) * t, A[1] + (P[1] - A[1]) * t]; const [D, E] = [on(B, p / (p + q)), on(C, u / (u + v))]; const lab = (P, Q, text, dx) => ({ type: 'text', x: (P[0] + Q[0]) / 2, y: (P[1] + Q[1]) / 2, text: String(text), dx, dy: 2, anchor: 'middle', color: 'ink' }); const dot = (P, label, dx, dy) => ({ type: 'point', x: P[0], y: P[1], label, dx, dy, anchor: 'middle', color: 'ink', r: 4 });
        return quiz(rng, {
          stem: `Şekildeki $ABC$ üçgeninde $D \\in [AB]$ ve $E \\in [AC]$’dir. $|AD| = ${p}$, $|DB| = ${q}$, $|AE| = ${u}$ ve $|EC| = ${v}$ birim olduğuna göre, $ADE$ üçgeninin alanının $ABC$ üçgeninin alanına oranı kaçtır?`, right, valid: (x) => x > 0,
          wrong: [[rat(p * u, q * v), 'Kenarların tamamı alınmalı: $|AB|$ ve $|AC|$.'], [rat(p, p + q), 'İki kenarın oranı da çarpılır.'], [rat(u, u + v), 'İki kenarın oranı da çarpılır.'], [rat(p * u, (p + q) * (u + v) - p * u), 'Bu, $ADE$’nin dörtgene oranı.'], [rat(p + u, p + q + u + v), 'Kenarlar toplanmaz, çarpılır.'], [rat(p * u, 2 * (p + q) * (u + v)), null]],
          figure: { x: [-1.2, 9.2], y: [-0.9, 5.9], equal: true, axes: false, grid: false, items: [{ type: 'poly', points: [A, B, C], closed: true, color: 'navy', fill: 'navy', fillOpacity: 0.05 }, { type: 'poly', points: [A, D, E], closed: true, color: 'green', fill: 'green', fillOpacity: 0.28 }, lab(A, D, p, -13), lab(D, B, q, -13), lab(A, E, u, 13), lab(E, C, v, 13), dot(A, 'A', 0, -9), dot(B, 'B', -10, 14), dot(C, 'C', 10, 14), dot(D, 'D', -15, p < q ? 9 : -8), dot(E, 'E', u < v ? 18 : 14, u < v ? 7 : -7)], ariaLabel: `ABC üçgeni; AB üzerinde D, AC üzerinde E; AD ${p}, DB ${q}, AE ${u}, EC ${v}` },
          first: 'İki üçgenin $A$ açısı ortak.', solution: [`$\\dfrac{\\frac{1}{2} \\cdot ${p} \\cdot ${u} \\cdot \\sin A}{\\frac{1}{2} \\cdot ${p + q} \\cdot ${u + v} \\cdot \\sin A} = \\dfrac{${p * u}}{${(p + q) * (u + v)}}${gcd(p * u, (p + q) * (u + v)) > 1 ? ` = ${tex(right)}` : ''}$.`], data: { p, q, u, v },
        });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0155', stop: 'kosinus', first: 'Eşkenar üçgenden $a = b + 3$. Dik üçgende $C$ açısı hâlâ 60°.', steps: ['Dik üçgende 60°’nin yanında 30° var; hipotenüs, kısa dik kenarın 2 katı: $a + 2 = 2b$.', '$b + 5 = 2b$: $b = 5$, $a = 8$.', '$c^2 = 8^2 + 5^2 - 2 \\cdot 8 \\cdot 5 \\cdot \\dfrac{1}{2} = 49$.', '$c = 7$.'] },
    { code: 'AYT_Sayisal-0153', stop: 'aci', first: 'Çap 21 cm; pergelin uçları arasındaki uzaklık yarıçap: 10,5 cm.', steps: ['$10{,}5^2 = 7{,}5^2 + 12^2 - 2 \\cdot 7{,}5 \\cdot 12 \\cdot \\cos\\theta$.', '$110{,}25 = 200{,}25 - 180\\cos\\theta$.', '$\\cos\\theta = \\dfrac{90}{180} = \\dfrac{1}{2}$, $\\theta = 60^\\circ$.'] },
    { code: 'AYT_Sayisal-0154', stop: 'aci', first: 'İki yanı 2’ye böl; $a^2 = b^2 + c^2 - 2bc\\cos x$ ile karşılaştır.', steps: ['$a^2 = b^2 + c^2 + \\dfrac{3}{2}bc$: $-2\\cos x = \\dfrac{3}{2}$, $\\cos x = -\\dfrac{3}{4}$.', '$x$ geniş açı; $\\sin x = \\dfrac{\\sqrt{7}}{4}$.', '$\\tan x = -\\dfrac{\\sqrt{7}}{3}$.'] },
  ],
};
