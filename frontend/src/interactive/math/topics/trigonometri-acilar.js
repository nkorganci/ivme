import { int, pick, quiz, rat, say, shuffle, tex, until } from '../make.js';

const wrap = (t) => `$${t}$`;
/** nπ/d: sadeleşmiş KaTeX yazımı. */
export const piTex = (n, d = 1) => { const { n: a, d: b } = rat(n, d); if (!a) return '0'; const top = `${Math.abs(a) === 1 ? '' : Math.abs(a)}\\pi`; return `${a < 0 ? '-' : ''}${b === 1 ? top : `\\dfrac{${top}}{${b}}`}`; };
/** nπ/d: düz metin yazımı (sahne etiketi). */
export const piSay = (n, d = 1) => { const { n: a, d: b } = rat(n, d); if (!a) return '0'; return `${a < 0 ? '−' : ''}${Math.abs(a) === 1 ? '' : Math.abs(a)}π${b === 1 ? '' : `/${b}`}`; };
/** π'nin kesirli katı olan şık. */
export const piOpt = (v) => wrap(piTex(v.n, v.d));
/** Tam turlar atılınca kalan. */
export const rest = (a, turn = 360) => ((a % turn) + turn) % turn;
export const REGION = ['', 'I. bölge', 'II. bölge', 'III. bölge', 'IV. bölge'];
/** Derecenin bittiği bölge; eksen üstünde 0. */
export const region = (deg) => { const v = rest(deg); return v % 90 === 0 ? 0 : Math.floor(v / 90) + 1; };

const HALVES = [0.5, 1.5, 2, 2.5, 3, 4, 5];
const oran = (a, b) => { const v = rat(a, b); return v.d === 1 ? v.n : v; };

export default {
  id: 'trigonometri-acilar',
  scenes: {
    ip: { title: 'Yarıçap kadar ip', initial: { t: 0.4, r: 2 }, smooth: ['t', 'r'] },
    cevir: { title: 'Aynı açı, iki ad', initial: { n: 4 }, smooth: ['n'] },
    tur: { title: 'Dönme dolap', initial: { a: 0 }, smooth: ['a'] },
    satir: { title: 'Tam turları at', initial: { n: 14, d: 6 } },
    dilim: { title: 'Dilimi iplere ayır', initial: { r: 3, t: 1, u: 0 }, smooth: ['r', 't', 'u'] },
    bozdur: { title: 'Dakika ve saniye bozdur', initial: { is: 'topla', adim: 0 } },
    saat: { title: 'Akrep ile yelkovan', initial: { h: 3, m: 0 }, smooth: ['m'] },
    disli: { title: 'Birbirini döndüren çarklar', initial: { bag: 'dis', p: 6, q: 3, n: 0 }, smooth: ['p', 'q', 'n'] },
  },
  stops: [
    {
      id: 'radyan', short: '1 radyan', title: 'Radyan: çemberin üstüne kaç yarıçap sığdı?',
      scene: 'ip', setup: { t: 0.4, r: 2 },
      wonder: {
        say: 'Bir ipi çemberin **yarıçapı** kadar kesiyorsun ve çemberin üstüne sarıyorsun.',
        ask: 'Çemberi bir kez dolaşmak için bu iplerden kaç tane gerekir?',
        options: ['Tam 6', '6’dan biraz fazla', 'Tam 8'], answer: 1,
        why: 'Çevre $2\\pi r$, yani yarıçapın $2\\pi \\approx 6{,}28$ katı. 6 ip yetmez, küçük bir boşluk kalır.',
      },
      mission: {
        say: 'Her renk değişimi yeni bir ip. Yarıçapı ve sarılan uzunluğu değiştir.',
        goals: [{ text: 'Tam **bir** ip sar: 1 radyan.', done: (s) => Math.abs(s.t - 1) < 1e-9 }, { text: 'Yarıçap **2** iken sarılan yay **6** birim olsun.', done: (s) => s.r === 2 && Math.abs(s.t - 3) < 1e-9 }],
        hints: ['Yayın boyu yarıçapa eşit olsun.', '6 birimde 2 birimlik kaç ip var?'],
        sample: { r: 2, t: 3 },
      },
      story: [
        { say: 'İpin boyu yarıçap kadar. Çemberin üstünde kapladığı açıya **1 radyan** denir.', set: { r: 2, t: 1 } },
        { say: 'İki ip: 2 radyan. Radyan, yayın içinde kaç yarıçap olduğunu sayar: $\\theta = \\dfrac{\\text{yay}}{\\text{yarıçap}}$.', set: { t: 2 } },
        { say: 'Çember büyüdü, ip de aynı oranda uzadı. Açı yine 2 radyan: çemberin boyu fark etmez.', set: { r: 3 } },
        { say: 'Yarım çembere 3 ip ve biraz daha sığar: $3{,}14\\ldots$ Bu sayının adı $\\pi$.', set: { t: Math.PI } },
        { say: 'Tam turda $2\\pi \\approx 6{,}28$ ip var. Çevrenin $2\\pi r$ olması da budur.', set: { t: 2 * Math.PI } },
      ],
      rule: '$\\theta = \\dfrac{s}{r}$ (radyan), yani $s = r\\theta$.\n\n- 1 radyan: boyu yarıçapa eşit yayı gören merkez açı, yaklaşık $57{,}3^\\circ$\n- Yarım tur $\\pi$ radyan, tam tur $2\\pi$ radyan\n- Radyan bir orandır; birimi yoktur.',
      hook: { icon: '🧵', cue: '1 radyan ne kadar?', line: 'Yarıçapı bük, çembere yatır: gördüğü açı 1 radyan.', means: 'Yarım çembere $\\pi \\approx 3{,}14$ yarıçap sığar. Bu yüzden $180^\\circ = \\pi$ radyan ve 1 radyan 60 dereceden biraz küçüktür.' },
      check: (rng) => {
        const kind = pick(rng, ['aci', 'yay', 'yaricap', 'sirala']);
        if (kind === 'sirala') {
          const [x, deg, k] = until(rng, () => [pick(rng, [1, 2, 3]), 10 * int(rng, 3, 17), pick(rng, [[1, 4], [1, 3], [2, 3], [3, 4], [5, 6], [1, 6]])], ([a, b, [n, d]]) => { const v = [(a * 180) / Math.PI, b, (180 * n) / d].sort((p, q) => p - q); return v[1] - v[0] > 5 && v[2] - v[1] > 5; });
          const vals = [(x * 180) / Math.PI, deg, (180 * k[0]) / k[1]]; const name = ['a', 'b', 'c']; const chain = (l) => wrap(l.map((i) => name[i]).join(' < ')); const right = [0, 1, 2].sort((p, q) => vals[p] - vals[q]);
          return quiz(rng, { stem: `$a = ${x}$ radyan, $b = ${deg}^\\circ$ ve $c = ${piTex(...k)}$ radyan olduğuna göre, aşağıdaki sıralamalardan hangisi doğrudur?`, right: chain(right), wrong: shuffle(rng, [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]).map((l) => [chain(l), '1 radyan yaklaşık $57^\\circ$, $\\pi$ radyan $180^\\circ$. Üçünü de dereceye çevir.']), first: 'Üçünü de dereceye çevir.', solution: [`$${x}$ radyan $\\approx ${Math.round(vals[0])}^\\circ$, $${piTex(...k)}$ radyan $= ${vals[2]}^\\circ$.`, `Sıra: ${chain(right)}.`], data: { kind, x, deg, k } });
        }
        const [r, t] = until(rng, () => [int(rng, 2, 14), pick(rng, HALVES)], ([a, b]) => Number.isInteger(a * b) && a !== b); const s = r * t;
        if (kind === 'aci') return quiz(rng, { stem: `Yarıçapı ${r} cm olan bir çemberde ${s} cm uzunluğundaki yayı gören merkez açı kaç **radyandır**?`, right: t, valid: (v) => v > 0, wrong: [[oran(r, s), 'Oran ters: yay ÷ yarıçap.'], [oran(s, 2 * r), 'Çapa değil, yarıçapa bölünür.'], [s - r, null], [t + 1, null], [2 * t, null], [t + 0.5, null]], first: 'Yay, yarıçapın kaç katı?', solution: [`$\\theta = \\dfrac{s}{r} = \\dfrac{${s}}{${r}} = ${tex(t)}$ radyan.`], data: { kind, r, s } });
        if (kind === 'yay') return quiz(rng, { stem: `Yarıçapı ${r} cm olan bir çemberde $${tex(t)}$ radyanlık merkez açının gördüğü yayın uzunluğu kaç cm’dir?`, right: s, valid: (v) => v > 0, wrong: [[2 * s, 'Çapla değil, yarıçapla çarp.'], [oran(r * 2, 2 * t), 'Bölme değil çarpma: her radyan bir yarıçap.'], [r + t, null], [s + r, null], [s + 2, null], [s - 1, null]], first: 'Her radyan bir yarıçap uzunluğunda yay demek.', solution: [`$s = r\\theta = ${r} \\cdot ${tex(t)} = ${s}$ cm.`], data: { kind, r, t } });
        return quiz(rng, { stem: `Bir çemberde $${tex(t)}$ radyanlık merkez açı ${s} cm uzunluğunda bir yay görüyor. Bu çemberin yarıçapı kaç cm’dir?`, right: r, valid: (v) => v > 0, wrong: [[2 * r, 'Bu, çap.'], [s * t, 'Çarpma değil bölme.'], [s, 'Yay yarıçapa ancak 1 radyanda eşit olur.'], [r + 1, null], [r - 1, null], [r + 2, null]], first: `$${s} = r \\cdot ${tex(t)}$.`, solution: [`$r = \\dfrac{${s}}{${tex(t)}} = ${r}$ cm.`], data: { kind, s, t } });
      },
    },
    {
      id: 'cevir', short: 'Derece ⇄ radyan', title: 'π radyan ile 180° aynı yarım tur',
      scene: 'cevir', setup: { n: 4 },
      wonder: {
        say: 'Yarım tur 180°. Aynı yarım tur $\\pi$ radyan.',
        ask: '$\\dfrac{\\pi}{6}$ radyan kaç derecedir?',
        options: ['60°', '30°', '36°'], answer: 1,
        why: 'Yarım turu 6 eş parçaya böldün: $180^\\circ : 6 = 30^\\circ$.',
      },
      mission: {
        say: 'Kolu döndür. Üst cetvel derece, alt cetvel radyan; ikisi aynı kolu gösteriyor.',
        goals: [{ text: 'Kolu $\\dfrac{3\\pi}{4}$ radyana getir.', done: (s) => s.n === 9 }, { text: 'Kolu **210°**’ye getir ve radyanını oku.', done: (s) => s.n === 14 }],
        hints: ['Yarım turu 4’e böl, 3 parça al: kaç derece?', '$210 = 180 + 30$.'],
        sample: { n: 14 },
      },
      story: [
        { say: 'Yarım tur: $180^\\circ = \\pi$ radyan. Ezberlenecek tek eşitlik bu.', set: { n: 12 } },
        { say: 'Yarısı: $90^\\circ = \\dfrac{\\pi}{2}$.', set: { n: 6 } },
        { say: 'Altıda biri: $30^\\circ = \\dfrac{\\pi}{6}$.', set: { n: 2 } },
        { say: '$\\dfrac{5\\pi}{6}$, beş tane $\\dfrac{\\pi}{6}$ demek: $5 \\cdot 30^\\circ = 150^\\circ$. Kısaca $\\pi$ yerine 180 yaz.', set: { n: 10 } },
        { say: 'Tersi: $210^\\circ$, yarım turun $\\dfrac{210}{180} = \\dfrac{7}{6}$ katı: $\\dfrac{7\\pi}{6}$.', set: { n: 14 } },
      ],
      rule: '$180^\\circ = \\pi$ radyan.\n\n- Radyan → derece: $\\pi$ yerine 180 yaz.\n- Derece → radyan: $\\dfrac{\\pi}{180}$ ile çarp, sadeleştir.\n- Sık kullanılan: $30^\\circ = \\dfrac{\\pi}{6}$, $45^\\circ = \\dfrac{\\pi}{4}$, $60^\\circ = \\dfrac{\\pi}{3}$, $90^\\circ = \\dfrac{\\pi}{2}$.',
      hook: { icon: '🔁', cue: 'Radyan dereceye nasıl çevrilir?', line: 'π gördüğün yere 180 yaz.', means: 'Yarım turun iki adı var: 180° ve $\\pi$ radyan. Aynı şeyi öteki adıyla yazıyorsun; açı değişmiyor.' },
      check: (rng) => {
        const kind = pick(rng, ['der', 'rad', 'ucgen']);
        if (kind === 'der') { const [n, d] = until(rng, () => [int(rng, 1, 19), pick(rng, [3, 4, 5, 6, 9, 10, 12])], ([a, b]) => rat(a, b).d === b && a < 2 * b && a !== b && a > 1); const v = (180 * n) / d; return quiz(rng, { stem: `$${piTex(n, d)}$ radyan kaç derecedir?`, right: v, step: 15, valid: (x) => x > 0, format: (x) => `${say(x)}°`, wrong: [[2 * v, '$\\pi$ radyan 180°’dir, 360° değil.'], [v / 2, '$\\pi$ radyan 180°’dir, 90° değil.'], [180 / d, 'Pay unutulmuş.'], [v + 180 / d, null], [v + 30, null], [v - 10, null]], first: '$\\pi$ yerine 180 yaz.', solution: [`$\\dfrac{${n} \\cdot 180}{${d}} = ${n} \\cdot ${180 / d} = ${v}$ derece.`], data: { kind, n, d } }); }
        if (kind === 'rad') { const g = until(rng, () => pick(rng, [15, 18, 20, 12]) * int(rng, 2, 22), (x) => x < 360 && x % 90 && x > 30); return quiz(rng, { stem: `${g}° kaç radyandır?`, right: rat(g, 180), format: piOpt, wrong: [[rat(g, 360), 'Oran 180’e göre kurulur: yarım tur $\\pi$.'], [rat(g, 90), 'Oran 180’e göre kurulur.'], [rat(180, g), 'Kesir ters çevrilmiş.'], [rat(g + 30, 180), null], [rat(g - 15, 180), null], [rat(g + 12, 180), null]], first: `$\\dfrac{${g}}{180}$ kesrini sadeleştir.`, solution: [`$${g} \\cdot \\dfrac{\\pi}{180} = ${piTex(g, 180)}$.`], data: { kind, g } }); }
        const [n, d, g] = until(rng, () => [int(rng, 1, 5), pick(rng, [3, 4, 5, 6, 9, 10, 12]), int(rng, 21, 99)], ([a, b, c]) => rat(a, b).d === b && (180 * a) / b + c < 160 && (180 * a) / b > 10); const x = (180 * n) / d; const right = 180 - x - g;
        return quiz(rng, { stem: `Bir üçgenin iç açılarından ikisi $${piTex(n, d)}$ radyan ve ${g}°’dir. Üçüncü iç açı kaç derecedir?`, right, valid: (v) => v > 0, format: (v) => `${say(v)}°`, wrong: [[180 - g, 'Radyanlı açı çıkarılmamış.'], [180 - x, 'Dereceli açı çıkarılmamış.'], [x + g, 'Bu, verilen iki açının toplamı.'], [right + 10, null], [right - 5, null], [right + 6, null]], first: `$${piTex(n, d)}$ radyan kaç derece?`, solution: [`$${piTex(n, d)} = ${x}^\\circ$.`, `$180 - ${x} - ${g} = ${right}$ derece.`], data: { kind, n, d, g } });
      },
    },
    {
      id: 'yon', short: 'Yön ve esas ölçü', title: 'Kaç tur attığın değil, nerede durduğun',
      scene: 'tur', setup: { a: 0 },
      wonder: {
        say: 'Bir dönme dolap 480° dönüp duruyor.',
        ask: 'Kabin, en baştan kaç derece dönmüş gibi görünür?',
        options: ['480°', '120°', '240°'], answer: 1,
        why: '360°’si tam tur; kabini başladığı yere getirir. Geriye $480 - 360 = 120$ derece kalır.',
      },
      mission: {
        say: 'Saatin tersi artı, saat yönü eksi. Düğmeler kolu 15° ya da tam tur döndürür.',
        goals: [{ text: 'Kolu **405°** döndür. Nerede durdu?', done: (s) => s.a === 405 }, { text: '**−60°** ile aynı yerde duran **pozitif** bir açı bul.', done: (s) => s.a > 0 && rest(s.a) === 300 }],
        hints: ['Bir tam tur, sonra 45° daha.', '−60°’ye bir tam tur ekle.'],
        sample: { a: 300 },
      },
      story: [
        { say: '$+120^\\circ$: saatin **tersine** dönüş artı.', set: { a: 120 } },
        { say: '$-120^\\circ$: saat **yönünde** dönüş eksi. Kol başka yerde durdu.', set: { a: -120 } },
        { say: '$480^\\circ = 360^\\circ + 120^\\circ$: bir tur attı, 120°’nin durduğu yere geldi.', set: { a: 480 } },
        { say: '$-240^\\circ$ de orada durur: $-240 + 360 = 120$.', set: { a: -240 } },
        { say: 'Aynı yerde duran açılar 360°’nin katı kadar farklıdır: $120^\\circ + k \\cdot 360^\\circ$. 0° ile 360° arasındaki tek üyeye **esas ölçü** denir.', set: { a: 120 } },
      ],
      rule: '- Artı yön: saatin tersi. Eksi yön: saat yönü.\n- $\\alpha$ ile $\\alpha + k \\cdot 360^\\circ$ ($k$ tam sayı) aynı yerde biter.\n- **Esas ölçü**: $[0^\\circ, 360^\\circ)$ ya da $[0, 2\\pi)$ aralığındaki temsilci. Eksi çıkarsa artıya geçene kadar tur ekle.',
      hook: { icon: '🎡', cue: 'Esas ölçü nedir?', line: 'Dolap kaç tur atarsa atsın, sorulan: hangi kabinde indin?', means: 'Tam turlar kolu başladığı yere getirir, atılabilir. Kalan, 0° ile 360° arasında durduğun yeri söyler.' },
      check: (rng) => {
        const a = until(rng, () => 10 * int(rng, -160, 210) + pick(rng, [0, 5]), (x) => Math.abs(x) > 370 && x % 90); const v = rest(a); const k = Math.floor(a / 360);
        if (rng() < 0.6) return quiz(rng, { stem: `Ölçüsü $${a}^\\circ$ olan açının **esas ölçüsü** kaç derecedir?`, right: v, valid: (x) => x >= 0 && x < 360, format: (x) => `${say(x)}°`, wrong: [[360 - v, 'Bu, aynı yerin ters yönden ölçüsü.'], [rest(a, 180), 'Yarım tur değil, tam tur atılır.'], [rest(v + 180), null], [rest(v + 90), null], [rest(v - 40), null], [rest(v + 20), null]], first: a > 0 ? '360’ın katlarını çıkar.' : 'Artıya geçene kadar 360 ekle.', solution: [a > 0 ? `$${a} - ${k} \\cdot 360 = ${v}$.` : `$${a} + ${-k} \\cdot 360 = ${v}$.`], data: { kind: 'esas', a } });
        const b = region(a); return quiz(rng, { stem: `Standart konumda, ölçüsü $${a}^\\circ$ olan açının bitim kolu hangi bölgededir?`, right: b, count: 4, valid: (x) => x >= 1 && x <= 4, format: (x) => REGION[x], wrong: [1, 2, 3, 4].filter((x) => x !== b).map((x) => [x, 'Önce tam turları at; sonra 90, 180 ve 270 sınırlarına bak.']), first: 'Önce esas ölçüyü bul.', solution: [a > 0 ? `$${a} - ${k} \\cdot 360 = ${v}$.` : `$${a} + ${-k} \\cdot 360 = ${v}$.`, `${v}°, ${90 * (b - 1)}° ile ${90 * b}° arasında: ${REGION[b]}.`], data: { kind: 'bolge', a } });
      },
    },
    {
      id: 'esas', short: 'Radyanda esas ölçü', title: 'Payı, paydanın iki katına böl',
      scene: 'satir', setup: { n: 14, d: 6 },
      wonder: {
        say: 'Her kare $\\dfrac{\\pi}{6}$ radyan.',
        ask: 'Bir tam tur kaç kare eder?',
        options: ['6', '12', '24'], answer: 1,
        why: '$2\\pi = \\dfrac{12\\pi}{6}$: tam turda 12 tane $\\dfrac{\\pi}{6}$ var. 6 kare yalnız yarım tur.',
      },
      mission: {
        say: 'Bir satır bir tam tur. Dolan satırları at; yeşil kalan esas ölçü.',
        goals: [{ text: '$\\dfrac{25\\pi}{6}$ açısının esas ölçüsünü bul.', done: (s) => s.n === 25 && s.d === 6 }, { text: 'Esas ölçüsü $\\dfrac{3\\pi}{4}$ olan **negatif** bir açı bul.', done: (s) => s.d === 4 && s.n < 0 && rest(s.n, 8) === 3 }],
        hints: ['Pay 25, payda 6: kaç satır doldu?', 'Payda 4 iken bir tur 8 kare: $3 - 8$ kaç eder?'],
        sample: { d: 4, n: -5 },
      },
      story: [
        { say: 'Her kare $\\dfrac{\\pi}{6}$. 12 kare bir satır, yani bir tam tur.', set: { n: 12, d: 6 } },
        { say: '$\\dfrac{25\\pi}{6}$: iki satır doldu, 1 kare arttı. Esas ölçü $\\dfrac{\\pi}{6}$.', set: { n: 25 } },
        { say: 'Payda 4 ise satır 8 kare. $\\dfrac{19\\pi}{4}$: $19 = 2 \\cdot 8 + 3$, esas ölçü $\\dfrac{3\\pi}{4}$.', set: { n: 19, d: 4 } },
        { say: 'Eksi açı borç gibi: $-\\dfrac{5\\pi}{4}$ için bir satır ekle, 5’ini öde. 3 kare kalır: $\\dfrac{3\\pi}{4}$.', set: { n: -5, d: 4 } },
        { say: '$-\\dfrac{17\\pi}{6}$: bir satır yetmez, iki satır ekle. $24 - 17 = 7$: $\\dfrac{7\\pi}{6}$.', set: { n: -17, d: 6 } },
      ],
      rule: '$\\dfrac{a\\pi}{b}$ açısında bir tam tur $\\dfrac{2b \\cdot \\pi}{b}$ eder.\n\n1. $a$’yı **$2b$**’ye böl.\n2. Kalan $k$ ise esas ölçü $\\dfrac{k\\pi}{b}$.\n3. $a < 0$ ise artıya geçene kadar $2b$ ekle.',
      hook: { icon: '🧱', cue: '$\\dfrac{37\\pi}{6}$ için neyi neye bölersin?', line: 'Satır, paydanın iki katı kadar tuğla; artan tuğla cevap.', means: 'Payda, yarım turdaki parça sayısıdır. Tam turda iki katı kadar parça vardır; dolan satırlar tam turdur ve atılır.' },
      check: (rng) => {
        const [n, d] = until(rng, () => { const b = pick(rng, [3, 4, 5, 6, 8, 9, 12]); return [int(rng, -7 * b, 11 * b), b]; }, ([a, b]) => rat(a, b).d === b && Math.abs(a) > 2 * b); const p = 2 * d; const m = rest(n, p); const k = Math.floor(n / p);
        return quiz(rng, { stem: `$${piTex(n, d)}$ radyanlık açının **esas ölçüsü** kaç radyandır?`, right: rat(m, d), format: piOpt, valid: (v) => v >= 0 && v < 2, wrong: [[rat(rest(n, d), d), `Pay ${d} sayısına değil, ${p} sayısına bölünür: tam tur $2\\pi$.`], [rat(p - m, d), 'Bu, ters yönden ölçüsü.'], [rat(rest(m + d, p), d), 'Yarım tur fark var.'], [rat(rest(m + 1, p), d), null], [rat(rest(m - 1, p), d), null], [rat(rest(m + 2, p), d), null], [rat(rest(m - 2, p), d), null]], first: `Bir tam tur $\\dfrac{${p}\\pi}{${d}}$: payı ${p} sayısına böl.`, solution: [n > 0 ? `$${n} = ${k} \\cdot ${p} + ${m}$.` : `$${n} + ${-k} \\cdot ${p} = ${m}$.`, `Esas ölçü $${piTex(m, d)}$.`], data: { n, d } });
      },
    },
    {
      id: 'dilim', short: 'Yay ve dilim', title: 'Dilimi iplere ayır, düzelt: üçgen',
      scene: 'dilim', setup: { r: 3, t: 1, u: 0 },
      wonder: {
        say: 'Pizza dilimini kabuğundan uca doğru iç içe iplere ayırdın. Sonra her ipi düzelttin.',
        ask: 'Alt alta duran düz ipler hangi şekli oluşturur?',
        options: ['Dikdörtgen', 'Üçgen', 'Yine daire dilimi'], answer: 1,
        why: 'Uca yaklaştıkça ipler düzenli kısalır, uçta sıfıra iner. Tabanı yay, yüksekliği yarıçap olan bir üçgen çıkar.',
      },
      mission: {
        say: 'Yarıçapı ve açıyı ($\\theta$ radyan) değiştir; “ipleri düzelt” ile şekli aç.',
        goals: [{ text: 'Yay **8** birim olsun.', done: (s) => s.r * s.t === 8 }, { text: 'Alan **9** birimkare olsun.', done: (s) => (s.r * s.r * s.t) / 2 === 9 }],
        hints: ['Yay $= r \\cdot \\theta$.', '$\\dfrac{1}{2} \\cdot 3 \\cdot 3 \\cdot \\theta = 9$ için $\\theta$?'],
        sample: { r: 3, t: 2 },
      },
      story: [
        { say: 'Yay $s = r\\theta = 4 \\cdot 1{,}5 = 6$. Radyanın tanımı bu zaten: yayda 1,5 tane yarıçap var.', set: { r: 4, t: 1.5, u: 0 } },
        { say: 'Dilimi iç içe iplerden oluşmuş düşün; uca doğru kısalıyorlar.', set: {} },
        { say: 'Bütün ipleri düzelt: tabanı 6, yüksekliği 4 olan bir üçgen.', set: { u: 1 } },
        { say: 'Alan $\\dfrac{1}{2} \\cdot 6 \\cdot 4 = 12$. Harfle: $\\dfrac{1}{2} \\cdot r\\theta \\cdot r = \\dfrac{1}{2} r^2 \\theta$.', set: {} },
        { say: 'Tam turda $\\theta = 2\\pi$: yay $2\\pi r$, alan $\\pi r^2$. Bildiğin iki formül bunun özel hâli.', set: { t: 3, u: 0 } },
      ],
      rule: '$\\theta$ **radyan** olmak üzere:\n\n- Yay: $s = r\\theta$\n- Dilimin alanı: $A = \\dfrac{1}{2} r^2 \\theta = \\dfrac{1}{2} \\cdot s \\cdot r$\n- Dilimin çevresi: $2r + s$\n\nAçı derece verilmişse önce radyana çevir.',
      hook: { icon: '🍕', cue: 'Dilimin alanı neden $\\frac{1}{2} \\cdot$ yay $\\cdot$ yarıçap?', line: 'Dilimi ipe dök, düzelt: üçgen.', means: 'Taban kabuk (yay), yükseklik yarıçap. Üçgenin alanı taban çarpı yüksekliğin yarısı olduğundan formül hazır.' },
      check: (rng) => {
        const kind = pick(rng, ['alan', 'sr', 'derece']);
        if (kind === 'alan') { const [r, t] = until(rng, () => [int(rng, 2, 10), pick(rng, [0.5, 1.5, 2, 2.5, 3])], ([a, b]) => Number.isInteger((a * a * b) / 2)); const right = (r * r * t) / 2; return quiz(rng, { stem: `Yarıçapı ${r} cm, merkez açısı $${tex(t)}$ radyan olan daire diliminin alanı kaç cm²’dir?`, right, valid: (v) => v > 0, wrong: [[2 * right, 'Yarısı alınmamış.'], [r * t, 'Bu, yayın uzunluğu.'], [(r * t) / 2, 'Yarıçapın karesi alınmamış.'], [right + r, null], [right + 3, null], [right - 1, null]], first: `Önce yay: $${r} \\cdot ${tex(t)}$.`, solution: [`$s = ${tex(r * t)}$ cm.`, `$A = \\dfrac{1}{2} \\cdot ${tex(r * t)} \\cdot ${r} = ${right}$ cm².`], data: { kind, r, t } }); }
        if (kind === 'sr') { const [r, s] = until(rng, () => [int(rng, 3, 14), int(rng, 3, 20)], ([a, b]) => (a * b) % 2 === 0 && b < 6 * a && a !== b); const right = (r * s) / 2; return quiz(rng, { stem: `Bir daire diliminin yarıçapı ${r} cm, yayının uzunluğu ${s} cm’dir. Bu dilimin alanı kaç cm²’dir?`, right, valid: (v) => v > 0, wrong: [[r * s, 'Yarısı alınmamış.'], [2 * r + s, 'Bu, dilimin çevresi.'], [right + r, null], [right + s, null], [right + 2, null], [right - 3, null]], first: 'Dilimi üçgen gibi düşün: taban yay, yükseklik yarıçap.', solution: [`$A = \\dfrac{1}{2} \\cdot ${s} \\cdot ${r} = ${right}$ cm².`], data: { kind, r, s } }); }
        const [r, g] = until(rng, () => [int(rng, 2, 12), pick(rng, [30, 40, 45, 60, 72, 120, 135, 150])], ([a, b]) => rat(a * a * b, 360).d <= 2); const A = rat(r * r * g, 360); return quiz(rng, { stem: `Yarıçapı ${r} cm, merkez açısı ${g}° olan daire diliminin alanı kaç cm²’dir?`, right: A, format: piOpt, wrong: [[rat(r * r * g, 180), 'Yarısı alınmamış.'], [rat(r * g, 180), 'Bu, yayın uzunluğu.'], [rat(r * r * g, 720), 'Yarı iki kez alınmış.'], [rat(r * r, 1), 'Bu, dairenin tamamı.'], [rat(r * r * g + 360, 360), null], [rat(r * r * g + 720, 360), null]], first: `${g}° kaç radyan?`, solution: [`$${g}^\\circ = ${piTex(g, 180)}$.`, `$A = \\dfrac{1}{2} \\cdot ${r * r} \\cdot ${piTex(g, 180)} = ${piTex(A.n, A.d)}$ cm².`], data: { kind, r, g } });
      },
    },
  ],
  patterns: [
    {
      id: 'saat', title: 'Saatin kolu kaç radyan döner?', exam: 'AYT',
      see: '“Yelkovan 25 dakikada kaç radyan döner? (Saat yönü negatif)”',
      move: 'Bir tam dönüş $2\\pi$: yelkovanda 60 dakika, akrepte 12 saat. Oranı kur, işareti eksi yap.',
      trap: 'Yönü unutmak ve akrep için 24 saat almak.',
      make: (rng) => {
        const big = rng() < 0.6; const v = big ? 5 * pick(rng, [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 13, 14, 15, 16]) : pick(rng, [1, 2, 3, 4, 5, 7, 8, 9, 10, 11]); const [n, d] = big ? [v, 30] : [v, 6];
        return quiz(rng, {
          stem: `Bir duvar saatinin ${big ? `**yelkovanı** ${v} dakikada` : `**akrebi** ${v} saatte`} kaç radyan döner? (Saat yönü negatif yön alınacaktır.)`, right: rat(-n, d), format: piOpt,
          wrong: [[rat(n, d), 'Saat yönü negatif.'], [rat(-n, 2 * d), big ? 'Tam dönüş $2\\pi$, $\\pi$ değil.' : 'Akrep 12 saatte bir tur atar, 24 saatte değil.'], [rat(-2 * n, d), null], [rat(n, 2 * d), null], [rat(-(n + 5), d), null], [rat(-(n + 1), d), null]],
          first: big ? '60 dakika $2\\pi$ ise 5 dakika $\\dfrac{\\pi}{6}$.' : '12 saat $2\\pi$ ise 1 saat $\\dfrac{\\pi}{6}$.', solution: [`$\\dfrac{${v}}{${big ? 60 : 12}} \\cdot 2\\pi = ${piTex(n, d)}$.`, `Saat yönünde: $${piTex(-n, d)}$.`], data: { big, v },
        });
      },
    },
    {
      id: 'disli', title: 'Birbirini döndüren çarklar', exam: 'AYT',
      see: '“Yarıçapları 6 cm ve 9 cm olan iki çark temas ederek dönüyor; küçüğü 3 tur attığında büyüğü kaç radyan döner?”',
      move: 'Eşit olan **yol**: $r_1\\theta_1 = r_2\\theta_2$. Tur verildiyse $2\\pi$ ile çarp.',
      trap: 'Açıları eşit sanmak. Büyük çark aynı yolu daha az dönerek alır.',
      make: (rng) => {
        const [a, b, k] = until(rng, () => [int(rng, 2, 12), int(rng, 3, 20), int(rng, 1, 6)], ([x, y]) => x < y && rat(x, y).d <= 5); const right = rat(2 * k * a, b);
        return quiz(rng, {
          stem: `Birbirine temas ederek kaymadan dönen iki çarkın yarıçapları ${a} cm ve ${b} cm’dir. Küçük çark ${k} tam tur attığında büyük çark kaç **radyan** döner?`, right, format: piOpt,
          wrong: [[rat(2 * k * b, a), 'Oran ters: büyük çark **daha az** döner.'], [rat(2 * k, 1), 'Açıları değil, aldıkları yol eşit.'], [rat(k * a, b), 'Bir tur $2\\pi$ radyan.'], [rat(4 * k * a, b), null], [rat(2 * k * a + b, b), null], [rat(2 * k * a + 2 * b, b), null]],
          first: 'İki çarkın kenarı aynı yolu alır.', solution: [`Küçük çark $${piTex(2 * k)}$ radyan döner; yol $${a} \\cdot ${piTex(2 * k)} = ${piTex(2 * k * a)}$ cm.`, `Büyük çark $${right.d === b ? '' : `\\dfrac{${piTex(2 * k * a)}}{${b}} = `}${piTex(right.n, right.d)}$ radyan.`], data: { a, b, k },
        });
      },
    },
    {
      id: 'halka', title: 'İki yay arasında kalan bölge', exam: 'AYT',
      see: 'Aynı merkezli iki dilim; “taralı bölgenin alanı kaç birimkaredir?”',
      move: 'Büyük dilimden küçüğü çıkar: $\\dfrac{1}{2}\\theta(R^2 - r^2)$.',
      trap: '$(R - r)^2$ yazmak. Karelerin farkı, farkın karesi değildir.',
      make: (rng) => {
        const [r, R, t] = until(rng, () => [int(rng, 1, 7), int(rng, 3, 10), pick(rng, [0.5, 1, 1.5, 2])], ([a, b, c]) => b - a >= 2 && Number.isInteger((c * (b * b - a * a)) / 2)); const right = (t * (R * R - r * r)) / 2; const g = (t * 180) / Math.PI; const lo = 90 - g / 2; const hi = 90 + g / 2; const edge = (v, w) => [v * Math.cos((w * Math.PI) / 180), v * Math.sin((w * Math.PI) / 180)]; const X = Math.max(R * Math.sin(t / 2) + 1, 3);
        return quiz(rng, {
          stem: `Şekildeki $O$ merkezli iki daire diliminin yarıçapları ${r} ve ${R} birim, merkez açıları $${tex(t)}$ radyandır. Buna göre, boyalı bölgenin alanı kaç birimkaredir?`, right, valid: (v) => v > 0,
          wrong: [[(t * (R - r) ** 2) / 2, 'Farkın karesi değil, karelerin farkı.'], [2 * right, 'Yarısı alınmamış.'], [(t * R * R) / 2, 'Küçük dilim çıkarılmamış.'], [t * (R - r), 'Bu, iki yayın uzunluk farkı.'], [right + 2, null], [right - 1, null]],
          figure: { x: [-X, X], y: [-R * 0.12, R * 1.12], equal: true, axes: false, grid: false, items: [{ type: 'sector', cx: 0, cy: 0, r: R, from: lo, to: hi, color: 'green', opacity: 0.3 }, { type: 'sector', cx: 0, cy: 0, r, from: lo, to: hi, color: 'var(--surface)', opacity: 1 }, { type: 'segment', from: [0, 0], to: edge(R, lo), color: 'ink', width: 2.4 }, { type: 'segment', from: [0, 0], to: edge(R, hi), color: 'ink', width: 2.4 }, { type: 'point', x: 0, y: 0, color: 'ink', r: 4, label: 'O', dx: 12, dy: 4 }], ariaLabel: `O merkezli, yarıçapları ${r} ve ${R} olan iki dilim; aralarındaki bölge boyalı` },
          first: 'Büyük dilimin alanından küçüğününkini çıkar.', solution: [`$\\dfrac{1}{2} \\cdot ${tex(t)} \\cdot (${R}^2 - ${r}^2) = \\dfrac{1}{2} \\cdot ${tex(t)} \\cdot ${R * R - r * r} = ${right}$.`], data: { r, R, t },
        });
      },
    },
    {
      id: 'dilim-cevre', title: 'Dilimin çevresi verilmiş', exam: 'AYT',
      see: '“Çevresi 20 cm, yarıçapı 6 cm olan daire diliminin merkez açısı kaç radyandır?”',
      move: 'Çevre $= 2r + r\\theta$. İki yarıçapı çıkar, kalan yayı $r$’ye böl.',
      trap: 'Çevreyi yalnız yay sanmak; iki yarıçap da kenardır.',
      make: (rng) => {
        const [r, t] = until(rng, () => [int(rng, 2, 14), pick(rng, [0.5, 1, 1.5, 2, 2.5, 3])], ([a, b]) => Number.isInteger(a * b)); const P = 2 * r + r * t;
        if (rng() < 0.5) return quiz(rng, { stem: `Çevresi ${P} cm, yarıçapı ${r} cm olan daire diliminin merkez açısı kaç radyandır?`, right: t, valid: (v) => v > 0, wrong: [[oran(P, r), 'İki yarıçap da çevrenin parçası; önce onları çıkar.'], [oran(P - r, r), 'Çevrede iki yarıçap var, bir değil.'], [r * t, 'Bu, yayın uzunluğu.'], [t + 0.5, null], [t + 1.5, null], [t + 4, null]], first: `Yay: $${P} - 2 \\cdot ${r}$.`, solution: [`Yay $${P} - ${2 * r} = ${r * t}$ cm.`, `$\\theta = \\dfrac{${r * t}}{${r}} = ${tex(t)}$ radyan.`], data: { kind: 'aci', P, r } });
        return quiz(rng, { stem: `Merkez açısı $${tex(t)}$ radyan olan bir daire diliminin çevresi ${P} cm’dir. Bu dilimin alanı kaç cm²’dir?`, right: (r * r * t) / 2, valid: (v) => v > 0, wrong: [[r * r * t, 'Yarısı alınmamış.'], [r * t, 'Bu, yayın uzunluğu.'], [r, 'Bu, yarıçap.'], [(P * r) / 2, 'Yay yerine çevre kullanılmış.'], [(r * r * t) / 2 + 2, null], [(r * r * t) / 2 + 5, null]], first: `$2r + ${tex(t)}r = ${P}$.`, solution: [`$${tex(2 + t)}r = ${P}$, $r = ${r}$ cm.`, `$A = \\dfrac{1}{2} \\cdot ${r * r} \\cdot ${tex(t)} = ${tex((r * r * t) / 2)}$ cm².`], data: { kind: 'alan', P, t } });
      },
    },
    {
      id: 'ayni-yer', title: 'Birim çemberde aynı nokta', exam: 'AYT',
      see: '“Aşağıdakilerden hangisi $\\dfrac{2\\pi}{3}$ ile birim çemberde **aynı noktaya** karşılık gelir?”',
      move: 'Farkı al: $2\\pi$’nin katı mı? Paydaları eşitse payların farkı $2b$’nin katı olmalı.',
      trap: 'Fark $\\pi$ ise aynı nokta değil, **karşı** noktadır.',
      make: (rng) => {
        const [n, d] = until(rng, () => { const b = pick(rng, [3, 4, 5, 6]); return [int(rng, 1, 2 * b - 1), b]; }, ([a, b]) => rat(a, b).d === b); const p = 2 * d; const k = pick(rng, [-3, -2, -1, 2, 3]);
        const wrong = [[n + d, 'Fark $\\pi$: karşı nokta.'], [-n, 'Bu, $x$ eksenine göre simetrik nokta.'], [n + 3 * d, 'Fark $3\\pi$: yine karşı nokta.'], [n + p + 1, null], [n - p - 1, null], [-n - p, null], [n - d, 'Fark $\\pi$: karşı nokta.']];
        return quiz(rng, {
          stem: `Aşağıdaki açılardan hangisinin birim çemberdeki noktası $${piTex(n, d)}$ radyanlık açınınkiyle **aynıdır**?`, right: rat(n + k * p, d), format: piOpt, wrong: shuffle(rng, wrong).filter(([v]) => rest(v - n, p) !== 0).map(([v, note]) => [rat(v, d), note]),
          first: `Farkları $2\\pi$’nin, yani $\\dfrac{${p}\\pi}{${d}}$ kesrinin katı olmalı.`, solution: [`$${piTex(n + k * p, d)} - ${piTex(n, d)} = ${piTex(2 * k)}$: ${Math.abs(k)} tam tur${k < 0 ? ', ters yönde' : ''}.`], data: { n, d },
        });
      },
    },
  ],
  real: [],
};
