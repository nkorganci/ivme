import { gcd, int, pick, quiz, rat, say, shuffle, signed, tex, until } from '../make.js';
import { REGION, piOpt, piTex, region, rest } from './trigonometri-acilar.js';

const wrap = (t) => `$${t}$`;
const RAD = Math.PI / 180;
/** Açının değeri: tam (√3/2 gibi) yazılabiliyorsa [sayı, KaTeX, düz metin]; yoksa null. */
const BASE = { 0: ['0', '0'], 0.5: ['\\dfrac{1}{2}', '1/2'], 0.707: ['\\dfrac{\\sqrt{2}}{2}', '√2/2'], 0.866: ['\\dfrac{\\sqrt{3}}{2}', '√3/2'], 1: ['1', '1'], 0.577: ['\\dfrac{\\sqrt{3}}{3}', '√3/3'], 1.732: ['\\sqrt{3}', '√3'], 1.414: ['\\sqrt{2}', '√2'], 1.155: ['\\dfrac{2\\sqrt{3}}{3}', '2√3/3'], 2: ['2', '2'] };
export const ratio = (fn, deg) => { const [s, c] = [Math.sin(deg * RAD), Math.cos(deg * RAD)]; const div = (a, b) => (Math.abs(b) < 1e-9 ? NaN : a / b); return { sin: s, cos: c, tan: div(s, c), cot: div(c, s), sec: div(1, c), csc: div(1, s) }[fn]; };
const lookup = (v) => (Number.isNaN(v) ? ['\\text{tanımsız}', 'tanımsız'] : BASE[String(Number(Math.abs(v).toFixed(3)))]);
export const exactTex = (fn, deg) => { const v = ratio(fn, deg); const t = lookup(v); return t ? `${v < -1e-9 ? '-' : ''}${t[0]}` : null; };
export const exactSay = (fn, deg) => { const v = ratio(fn, deg); const t = lookup(v); return t ? `${v < -1e-9 ? '−' : ''}${t[1]}` : `≈ ${say(Number(v.toFixed(2)))}`; };

/** Indirgeme sahnesi: dar açının öteki bölgelerdeki eşi. */
export const TWIN = { a: ['θ', (a) => a, 1, 1], '180-a': ['180° − θ', (a) => 180 - a, 1, -1], '180+a': ['180° + θ', (a) => 180 + a, -1, -1], '-a': ['−θ', (a) => -a, -1, 1] };
/** f(θ) biçimindeki şıklar: ad → KaTeX. */
const FN = { 'sin x': '\\sin x', 'cos x': '\\cos x', 'tan x': '\\tan x', 'cot x': '\\cot x', '-sin x': '-\\sin x', '-cos x': '-\\cos x', '-tan x': '-\\tan x', '-cot x': '-\\cot x' };
const TRIPLES = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]];
const order = (vals, name) => wrap([0, 1, 2].sort((i, j) => vals[i] - vals[j]).map((i) => name[i]).join(' < '));
const orders = (rng, name, note) => shuffle(rng, [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]).map((l) => [wrap(l.map((i) => name[i]).join(' < ')), note]);
const spread = (v, gap) => { const l = [...v].sort((a, b) => a - b); return l.every((x, i) => !i || x - l[i - 1] > gap); };

export default {
  id: 'trigonometrik-fonksiyonlar',
  scenes: {
    cember: { title: 'Birim çember', initial: { n: 2 }, smooth: ['n'] },
    dalga: { title: 'Dönen nokta, büyüyen dalga', initial: { f: 'sin', t: 30 }, smooth: ['t'] },
    ayna: { title: 'Aynı üçgen, dört bölge', initial: { a: 35, yer: 'a' }, smooth: ['a'] },
    duvar: { title: 'Duvara vuran ışık', initial: { t: 20 }, smooth: ['t'] },
    ucgen: { title: 'Bir kenarı 1 yap', initial: { t: 35, bol: '1' }, smooth: ['t'] },
    ayar: { title: 'Dalganın üç düğmesi', initial: { a: 1, b: 1, c: 0 }, smooth: ['a', 'c'] },
    boylar: { title: 'Dört oran yan yana', initial: { t: 30 }, smooth: ['t'] },
    es: { title: 'Açının eşi nerede?', initial: { tur: 'tumler', t: 35, k: 4 }, smooth: ['t', 'k'] },
  },
  stops: [
    {
      id: 'cember', short: 'cos yatay, sin dikey', title: 'Çemberdeki noktanın iki uzaklığı',
      scene: 'cember', setup: { n: 2 },
      wonder: {
        say: 'Yarıçapı 1 metre olan bir çemberde bir karınca yürüyor. Merkez, yer hizasında.',
        ask: 'Karınca en baştan 30° yürüdü. Yerden ne kadar yüksekte?',
        options: ['Yarım metre', '30 santim', 'Bir metrenin üçte biri'], answer: 0,
        why: 'Dik üçgende 30° karşısındaki kenar hipotenüsün yarısıdır; hipotenüs 1 metre. Bu yüksekliğin adı $\\sin 30^\\circ$.',
      },
      mission: {
        say: 'Noktayı sürükle. Mavi yatay uzaklık $\\cos\\theta$, kırmızı yükseklik $\\sin\\theta$.',
        goals: [{ text: '$\\sin\\theta$ ile $\\cos\\theta$ **eşit** olsun.', done: (s) => rest(s.n, 12) === 3 }, { text: '$\\sin\\theta = \\dfrac{1}{2}$ ama $\\cos\\theta$ **negatif** olsun.', done: (s) => rest(s.n, 24) === 10 }],
        hints: ['Yatay ve dikey aynı uzunlukta: açının tam ortası.', 'Aynı yükseklik, $y$ ekseninin öbür yanında.'],
        sample: { n: 10 },
      },
      story: [
        { say: 'Yarıçap 1. 30°’de yatay uzaklık $\\cos 30^\\circ$, yükseklik $\\sin 30^\\circ$.', set: { n: 2 } },
        { say: '30-60-90 üçgeninde hipotenüs 1 ise kenarlar $\\dfrac{1}{2}$ ve $\\dfrac{\\sqrt{3}}{2}$. Değerler buradan gelir.', set: {} },
        { say: '60°’de aynı üçgen yan yatar: $\\sin 60^\\circ = \\dfrac{\\sqrt{3}}{2}$, $\\cos 60^\\circ = \\dfrac{1}{2}$.', set: { n: 4 } },
        { say: '150°: yükseklik yine $\\dfrac{1}{2}$, ama nokta solda. $\\cos 150^\\circ = -\\dfrac{\\sqrt{3}}{2}$.', set: { n: 10 } },
        { say: '$\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta}$: merkezden noktaya giden doğrunun **eğimi**. 45°’de 1.', set: { n: 3 } },
      ],
      rule: 'Birim çemberde $\\theta$ açısının noktası $P(\\cos\\theta, \\sin\\theta)$.\n\n- $-1 \\le \\cos\\theta \\le 1$ ve $-1 \\le \\sin\\theta \\le 1$\n- $\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta}$, $\\cot\\theta = \\dfrac{\\cos\\theta}{\\sin\\theta}$\n- $\\sin$ 30°, 45°, 60° için $\\dfrac{1}{2}$, $\\dfrac{\\sqrt{2}}{2}$, $\\dfrac{\\sqrt{3}}{2}$; $\\cos$ için ters sırayla.',
      hook: { icon: '🐜', cue: 'cos hangi eksende, sin hangisinde?', line: 'Cos koşar, sin sıçrar.', means: 'Koşmak yatay, sıçramak dikey. $P$ noktasının yatay uzaklığı $\\cos\\theta$, yüksekliği $\\sin\\theta$; sola ya da aşağı geçince eksi olur.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const deg = pick(rng, [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330]); const P = (d) => wrap(`\\left(${exactTex('cos', d)}, ${exactTex('sin', d)}\\right)`);
          return quiz(rng, { stem: `Birim çember üzerindeki $P$ noktası için $[OP$ ışınının $x$ ekseniyle yaptığı pozitif yönlü açı $${deg}^\\circ$’dir. $P$ noktasının koordinatları aşağıdakilerden hangisidir?`, right: P(deg), wrong: [[P(rest(90 - deg)), 'Sıra ters: önce $\\cos$, sonra $\\sin$.'], [P(180 - deg), `Bu, $${rest(180 - deg)}^\\circ$’nin noktası; yatay yön ters.`], [P(360 - deg), 'Bu, $x$ eksenine göre simetrik nokta; yükseklik ters.'], [P(180 + deg), 'Bu, karşı nokta.'], [P(rest(90 + deg)), null], [P(rest(270 - deg)), null]], first: `${deg}° hangi bölgede? İşaretleri oradan yaz.`, solution: [`$\\cos ${deg}^\\circ = ${exactTex('cos', deg)}$, $\\sin ${deg}^\\circ = ${exactTex('sin', deg)}$.`], data: { kind: 'nokta', deg } });
        }
        const [a, b, h] = pick(rng, TRIPLES); const [u, v] = pick(rng, [[-1, 1], [-1, -1], [1, -1], [1, 1]]); const [x, y] = [u * a, v * b]; const ask = pick(rng, ['tan', 'toplam', 'fark']); const right = { tan: rat(y, x), toplam: rat(x + y, h), fark: rat(y - x, h) }[ask]; const sg = u * v;
        return quiz(rng, { stem: `$P\\left(${tex(rat(x, h))}, ${tex(rat(y, h))}\\right)$ noktası birim çember üzerindedir. $[OP$ ışınının $x$ ekseniyle yaptığı pozitif yönlü açı $\\theta$ olduğuna göre, $${{ tan: '\\tan\\theta', toplam: '\\sin\\theta + \\cos\\theta', fark: '\\sin\\theta - \\cos\\theta' }[ask]}$ kaçtır?`, right, wrong: ask === 'tan' ? [[rat(x, y), 'Bu, $\\cot\\theta$.'], [rat(-sg * b, a), 'İşarete dikkat.'], [rat(y, h), 'Bu, $\\sin\\theta$.'], [rat(x, h), 'Bu, $\\cos\\theta$.'], [rat(-sg * a, b), null]] : [[rat(x - y, h), ask === 'fark' ? 'Sıra ters: önce $\\sin$, yani ordinat.' : 'Toplanacak yerde çıkarılmış.'], [rat(y, h), 'Bu yalnız $\\sin\\theta$.'], [rat(x, h), 'Bu yalnız $\\cos\\theta$.'], [rat(-(ask === 'fark' ? y - x : x + y), h), 'İşaretlere dikkat.'], [rat(ask === 'fark' ? x + y : y - x, h), null], [rat(1, h), null], [rat(a + b, h), null]], first: '$\\cos\\theta$ apsis, $\\sin\\theta$ ordinat.', solution: [`$\\cos\\theta = ${tex(rat(x, h))}$, $\\sin\\theta = ${tex(rat(y, h))}$.`, `Sonuç $${tex(right)}$.`], data: { kind: 'uclu', x, y, h, ask } });
      },
    },
    {
      id: 'dalga', short: 'Çemberden dalgaya', title: 'Yüksekliği açıya karşı çiz: dalga',
      scene: 'dalga', setup: { f: 'sin', t: 30 },
      wonder: {
        say: 'Dönme dolaptaki bir kabinin yüksekliğini saniye saniye kâğıda işaretliyorsun.',
        ask: 'Noktaları birleştirince ne görürsün?',
        options: ['Çember', 'Zikzak', 'Yumuşak bir dalga'], answer: 2,
        why: 'Kabin tepeye yaklaşırken yavaş, ortadan geçerken hızlı yükselir; tepede dönüp iner. Her turda aynı eğri yinelenir.',
      },
      mission: {
        say: 'Kaydırıcı noktayı döndürür. Çemberdeki kalın çubuk, sağdaki dalganın üstüne kopyalanıyor.',
        goals: [{ text: '$\\sin$ dalgasının **ilk tepesine** git.', done: (s) => s.f === 'sin' && s.t === 90 }, { text: '$\\cos$ dalgasına geç, **ilk dibine** git.', done: (s) => s.f === 'cos' && s.t === 180 }],
        hints: ['Yükseklik ne zaman 1 olur?', 'Yatay uzaklık ne zaman $-1$ olur?'],
        sample: { f: 'cos', t: 180 },
      },
      story: [
        { say: '0°’de yükseklik 0: dalga orijinden başlar.', set: { f: 'sin', t: 0 } },
        { say: 'Çeyrek turda yükseklik 1: tepe. Yarım turda 0, üç çeyrekte $-1$.', set: { t: 90 } },
        { say: 'Tur bitti, dalga bir kez indi çıktı.', set: { t: 360 } },
        { say: 'İkinci turda aynı yükseklikler sırayla geri gelir: $\\sin(\\theta + 360^\\circ) = \\sin\\theta$. **Periyot** $2\\pi$.', set: { t: 495 } },
        { say: '$\\cos$ aynı dalga, çeyrek tur önde: 0°’de zaten tepede. $\\cos\\theta = \\sin(\\theta + 90^\\circ)$.', set: { f: 'cos', t: 0 } },
      ],
      rule: '- $y = \\sin x$: 0’dan başlar; tepe $\\dfrac{\\pi}{2}$, dip $\\dfrac{3\\pi}{2}$. Tek fonksiyon: $\\sin(-x) = -\\sin x$.\n- $y = \\cos x$: 1’den başlar; dip $\\pi$. Çift fonksiyon: $\\cos(-x) = \\cos x$.\n- İkisinin de periyodu $2\\pi$, görüntü kümesi $[-1, 1]$.\n- $\\sin$ 0°–90° arasında artar, 90°–180° arasında azalır.',
      hook: { icon: '🌊', cue: 'Sinüs grafiği neden dalga?', line: 'Dönme dolapta kabinin yüksekliğini yaz: dalga çıkar.', means: 'Açı ilerledikçe yükseklik $-1$ ile 1 arasında gidip gelir ve her turda aynısı yinelenir. $\\cos$ yatay uzaklığın dalgasıdır, çeyrek tur öndedir.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const [A, f] = until(rng, () => [[5 * int(rng, 1, 35), 5 * int(rng, 1, 35), 5 * int(rng, 1, 35)], pick(rng, ['sin', 'sin', 'cos'])], ([l, g]) => l.some((x) => x > 90) && l.some((x) => x < 90) && spread(l.map((x) => ratio(g, x)), 0.06)); const v = A.map((x) => ratio(f, x)); const name = ['a', 'b', 'c'];
          return quiz(rng, { stem: `$a = \\${f} ${A[0]}^\\circ$, $b = \\${f} ${A[1]}^\\circ$, $c = \\${f} ${A[2]}^\\circ$ sayılarının doğru sıralanışı aşağıdakilerden hangisidir?`, right: order(v, name), wrong: orders(rng, name, f === 'sin' ? 'Yükseklikleri karşılaştır: 90°’den sonra $\\sin$ azalır, $\\sin x = \\sin(180^\\circ - x)$.' : '0°–180° arasında $\\cos$ hep azalır.'), first: f === 'sin' ? '90°’den büyükleri $180^\\circ - x$ ile dar açıya çevir.' : '0° ile 180° arasında $\\cos$ sürekli azalır.', solution: [f === 'sin' ? `Dar açı karşılıkları: ${A.map((x, i) => `$${name[i]} = \\sin ${x > 90 ? 180 - x : x}^\\circ$`).join(', ')}.` : 'Açı büyüdükçe $\\cos$ küçülür.', `${order(v, name)}.`], data: { kind: 'sirala', A, f } });
        }
        const [n, k, f] = [int(rng, 2, 7), pick(rng, [[1, 1], [-1, 1], [0, 1], [1, 2], [-1, 3], [2, 3], [3, 2]]), pick(rng, ['sin', 'cos'])]; const v = k[0] / k[1]; const a = (f === 'sin' ? Math.asin(v) : Math.acos(v)) / RAD; const roots = Math.abs(v) > 1 ? [] : [...new Set([a, f === 'sin' ? 180 - a : 360 - a].map((x) => Number(rest(x).toFixed(6))))]; const right = roots.reduce((sum, x) => sum + Math.floor((180 * n - x) / 360 + 1e-9) + 1, 0);
        return quiz(rng, { stem: `$0 \\le x \\le ${n}\\pi$ aralığında $\\${f} x = ${tex(rat(...k))}$ denkleminin kaç farklı kökü vardır?`, right, valid: (v) => v >= 0, wrong: [[n, null], [Math.abs(k[0]) > k[1] ? 2 * n : null, `$\\${f} x$ en çok 1 olur; bu değere hiç ulaşmaz.`], [2 * n, null], [right + 1, 'Uçları ve tepeleri dikkatle say.'], [right - 1, 'Uçları ve tepeleri dikkatle say.'], [right + 2, null]], first: `Dalgayı çiz, $y = ${tex(rat(...k))}$ yatay çizgisiyle kesişimleri say.`, solution: [Math.abs(k[0]) > k[1] ? `$-1 \\le \\${f} x \\le 1$ olduğundan kesişim yok.` : `Yatay çizgi her tam turda dalgaya ${roots.length} kez değer; aralıkta ${say(n / 2)} tur var.`, `Uçlara da bakınca ${right} kök.`], data: { kind: 'kac', n, k, f } });
      },
    },
    {
      id: 'isaret', short: 'Bölge ve işaret', title: 'Aynı üçgen dört bölgede: yalnız işaret değişir',
      scene: 'ayna', setup: { a: 35, yer: 'a' },
      wonder: {
        say: '$\\sin 35^\\circ \\approx 0{,}57$ olduğunu biliyorsun.',
        ask: '$\\sin 145^\\circ$ kaçtır?',
        options: ['$0{,}57$', '$-0{,}57$', 'Hesap makinesi olmadan bilinmez'], answer: 0,
        why: '$145 = 180 - 35$. Nokta $y$ eksenine göre yansıdı; yüksekliği değişmedi.',
      },
      mission: {
        say: 'Dar açının üçgenini öteki bölgelere taşı. Hangi çubuk yön değiştirdi?',
        goals: [{ text: '$\\sin$ **aynı** kalsın, $\\cos$ işaret değiştirsin.', done: (s) => s.yer === '180-a' }, { text: '$\\sin$ ile $\\cos$ **ikisi de** işaret değiştirsin. $\\tan$ ne oldu?', done: (s) => s.yer === '180+a' }],
        hints: ['Yükseklik aynı, nokta solda.', 'Tam karşıdaki nokta.'],
        sample: { yer: '180+a' },
      },
      story: [
        { say: 'I. bölge: yatay da dikey de artı. **H**epsi pozitif.', set: { a: 35, yer: 'a' } },
        { say: 'II. bölge, $180^\\circ - \\theta$: yükseklik aynı, yatay eksi. Yalnız **s**in pozitif.', set: { yer: '180-a' } },
        { say: 'III. bölge, $180^\\circ + \\theta$: ikisi de eksi, bölümleri artı. **T**an ve cot pozitif.', set: { yer: '180+a' } },
        { say: 'IV. bölge, $-\\theta$ ya da $360^\\circ - \\theta$: yatay artı, dikey eksi. Yalnız **c**os pozitif.', set: { yer: '-a' } },
        { say: 'Uzunluklar hiç değişmedi. Büyük açıyı dar açıya indir, sonra yalnız işareti koy.', set: { yer: '180-a' } },
      ],
      rule: 'Pozitif olanlar: I hepsi, II $\\sin$, III $\\tan$ ile $\\cot$, IV $\\cos$.\n\n- $\\sin(180^\\circ - \\theta) = \\sin\\theta$, $\\cos(180^\\circ - \\theta) = -\\cos\\theta$\n- $\\sin(180^\\circ + \\theta) = -\\sin\\theta$, $\\tan(180^\\circ + \\theta) = \\tan\\theta$\n- $\\sin(90^\\circ - \\theta) = \\cos\\theta$, $\\tan(90^\\circ - \\theta) = \\cot\\theta$: 90° ve 270°’de ad değişir.',
      hook: { icon: '🌅', cue: 'Hangi bölgede hangisi pozitif?', line: 'Her Sabah Tan Coşar: Hepsi, Sin, Tan, Cos.', means: 'I. bölgede ikisi de artı. II’de yalnız yükseklik, III’te yalnız bölüm, IV’te yalnız yatay artı kalır. Sıra saatin tersine.' },
      check: (rng) => {
        if (rng() < 0.55) {
          const deg = pick(rng, [120, 135, 150, 210, 225, 240, 300, 315, 330]); const f = pick(rng, ['sin', 'cos', 'tan']); const ref = [0, 0, 180 - deg, deg - 180, 360 - deg][region(deg)]; const v = exactTex(f, deg); const other = { sin: 'cos', cos: 'sin', tan: 'cot' }[f]; const flip = (t) => (t.startsWith('-') ? t.slice(1) : `-${t}`);
          return quiz(rng, { stem: `$\\${f} ${deg}^\\circ$ değeri kaçtır?`, right: wrap(v), wrong: [[wrap(flip(v)), `${REGION[region(deg)]}de $\\${f}$ ${ratio(f, deg) > 0 ? 'pozitif' : 'negatif'}.`], [wrap(exactTex(other, deg)), `$\\${f}$ ile $\\${other}$ karışmış.`], [wrap(flip(exactTex(other, deg))), null], ...['\\dfrac{1}{2}', '-\\dfrac{1}{2}', '\\dfrac{\\sqrt{2}}{2}', '-\\dfrac{\\sqrt{3}}{2}', '1', '-1', '0'].map((t) => [wrap(t), null])], first: `Dar açı karşılığı: ${ref}°.`, solution: [`${deg}°, ${REGION[region(deg)]}de; dar açısı ${ref}°.`, `Orada $\\${f}$ ${ratio(f, deg) > 0 ? 'pozitif' : 'negatif'}: $${v}$.`], data: { kind: 'deger', deg, f } });
        }
        const f = pick(rng, ['sin', 'cos', 'tan']); const [k, s] = pick(rng, [[90, -1], [90, 1], [180, -1], [180, 1], [270, -1], [270, 1], [360, -1]]); const g = (x) => ratio(f, k + s * x); const key = Object.keys(FN).find((n) => { const m = n.startsWith('-') ? -1 : 1; return [20, 37, 64].every((x) => Math.abs(m * ratio(n.slice(-5, -2), x) - g(x)) < 1e-9); }); const swap = k % 180 !== 0; const partner = { sin: 'cos', cos: 'sin', tan: 'cot' }[f]; const T = (n, m) => wrap(FN[`${m < 0 ? '-' : ''}${n} x`]); const m = key.startsWith('-') ? -1 : 1;
        return quiz(rng, { stem: `$\\${f}(${k}^\\circ ${s < 0 ? '-' : '+'} x)$ ifadesi aşağıdakilerden hangisine eşittir?`, right: wrap(FN[key]), wrong: [[T(swap ? partner : f, -m), 'İşaret: $x$ dar açıymış gibi bölgeye bak.'], [T(swap ? f : partner, m), swap ? `${k}° dikey eksende: ad değişir.` : `${k}° yatay eksende: ad değişmez.`], [T(swap ? f : partner, -m), null], [T(f === 'tan' ? 'sin' : 'tan', m), null], [T(f === 'tan' ? 'cos' : 'cot', -m), null]], first: `${k}° ${swap ? 'dikey eksende: ad değişir' : 'yatay eksende: ad kalır'}.`, solution: [`$x$ dar açı olsa $${k}^\\circ ${s < 0 ? '-' : '+'} x$, ${REGION[region(k + s * 20)]}de; orada $\\${f}$ ${g(20) > 0 ? 'pozitif' : 'negatif'}.`, `${swap ? 'Ad değişir' : 'Ad kalır'}: $${FN[key]}$.`], data: { kind: 'indirge', f, k, s } });
      },
    },
    {
      id: 'tanjant', short: 'tan, cot, sec, csc', title: 'tan: duvara vuran ışığın yüksekliği',
      scene: 'duvar', setup: { t: 20 },
      wonder: {
        say: 'Duvardan 1 metre uzaktasın. Feneri yavaş yavaş dikleştiriyorsun.',
        ask: 'Fener tam 90° olunca duvardaki ışık ne kadar yüksekte?',
        options: ['En yüksek yerde', 'Duvarın tepesinde', 'Duvarda ışık yok'], answer: 2,
        why: 'Işın duvara paralel; hiç vurmaz. $\\tan 90^\\circ$ **tanımsızdır**.',
      },
      mission: {
        say: '$x = 1$ doğrusu duvar. Yeşil yükseklik $\\tan\\theta$; sağdaki eğriye kopyalanıyor.',
        goals: [{ text: '$\\tan\\theta = 1$ olsun.', done: (s) => rest(s.t, 180) === 45 }, { text: '$\\tan$’ın **olmadığı** açıya git.', done: (s) => rest(s.t, 180) === 90 }],
        hints: ['Yükseklik, duvara uzaklığa (1) eşit.', 'Işın duvara paralel olsun.'],
        sample: { t: 90 },
      },
      story: [
        { say: 'Küçük üçgende $\\dfrac{\\sin\\theta}{\\cos\\theta}$, duvardaki büyük üçgende $\\dfrac{\\tan\\theta}{1}$. Benzer oldukları için eşit.', set: { t: 45 } },
        { say: 'Dikleştikçe yükseklik hızla büyür: $\\tan 70^\\circ \\approx 2{,}75$. Üst sınırı yok.', set: { t: 70 } },
        { say: '90°: $\\cos 90^\\circ = 0$, bölme yapılamaz. Işın duvara değmez.', set: { t: 90 } },
        { say: '135°: ışını geriye uzat, duvara aşağıda değer. $\\tan 135^\\circ = -1$.', set: { t: 135 } },
        { say: '225°, 45° ile aynı doğru üstünde: tanjantın periyodu $\\pi$. Merkezden duvara giden yolun uzunluğu da $|\\sec\\theta| = \\dfrac{1}{|\\cos\\theta|}$.', set: { t: 225 } },
      ],
      rule: '- $\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta}$, $\\cot\\theta = \\dfrac{\\cos\\theta}{\\sin\\theta} = \\dfrac{1}{\\tan\\theta}$\n- $\\sec\\theta = \\dfrac{1}{\\cos\\theta}$, $\\csc\\theta = \\dfrac{1}{\\sin\\theta}$ (cosec diye de yazılır)\n- $\\tan$ ile $\\sec$, $90^\\circ + k \\cdot 180^\\circ$’de; $\\cot$ ile $\\csc$, $k \\cdot 180^\\circ$’de tanımsız.\n- $\\tan$ ile $\\cot$’un periyodu $\\pi$. $\\sec$ ile $\\csc$, $-1$ ile 1 arasında değer almaz.',
      hook: { icon: '🔦', cue: '$\\tan 90^\\circ$ neden yok?', line: 'Fener dimdik: ışık duvara hiç değmez.', means: '$\\tan\\theta$, 1 birim uzaktaki duvarda ışığın yüksekliğidir. 90°’de ışın duvara paraleldir; $\\cos 90^\\circ = 0$ olduğu için bölme de yapılamaz.' },
      check: (rng) => {
        const kind = pick(rng, ['yok', 'sec', 'sec']);
        if (kind === 'yok') { const f = pick(rng, ['tan', 'cot']); const [k, d] = until(rng, () => [pick(rng, [2, 3, 5]), 5 * int(rng, -12, 12)], ([a, b]) => { const x = ((f === 'tan' ? 90 : 180) - b) / a; return b && Number.isInteger(x) && x > 0 && x < 90 && x - 180 / a <= 0 && x + 180 / a >= 90; }); const right = ((f === 'tan' ? 90 : 180) - d) / k; return quiz(rng, { stem: `$0^\\circ < x < 90^\\circ$ olmak üzere, $\\${f}(${k}x ${signed(d)}^\\circ)$ ifadesini **tanımsız** yapan $x$ kaç derecedir?`, right, step: 5, valid: (v) => v > 0 && v < 90, format: (v) => `${say(v)}°`, wrong: [[Number.isInteger(((f === 'tan' ? 90 : 180) + d) / k) ? ((f === 'tan' ? 90 : 180) + d) / k : null, 'Sabit karşıya geçerken işaret değiştirir.'], [Number.isInteger(((f === 'tan' ? 0 : 90) - d) / k) ? ((f === 'tan' ? 0 : 90) - d) / k : null, `Orada $\\${f}$ sıfır olur, tanımsız değil.`], [90 / k, null]], first: f === 'tan' ? '$\\tan$ 90°’de tanımsız: içeriyi 90° yap.' : '$\\cot$ 0° ve 180°’de tanımsız: içeriyi 180° yap.', solution: [`$${k}x ${signed(d)} = ${f === 'tan' ? 90 : 180}$.`, `$x = ${right}$ derece.`], data: { kind, f, k, d } }); }
        const [a, b, h] = pick(rng, TRIPLES); const reg = pick(rng, [1, 2, 3, 4]); const [u, v] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][reg - 1]; const S = { sin: rat(v * b, h), cos: rat(u * a, h), tan: rat(v * b * u, a), cot: rat(u * a * v, b), sec: rat(u * h, a), csc: rat(v * h, b) }; const [given, ask] = until(rng, () => [pick(rng, ['sin', 'cos', 'tan']), pick(rng, ['sec', 'csc', 'cot', 'tan'])], ([p, q]) => p !== q && !(p === 'tan' && q === 'cot') && !(p === 'cos' && q === 'sec') && !(p === 'sin' && q === 'csc')); const bounds = [['0', '\\dfrac{\\pi}{2}'], ['\\dfrac{\\pi}{2}', '\\pi'], ['\\pi', '\\dfrac{3\\pi}{2}'], ['\\dfrac{3\\pi}{2}', '2\\pi']][reg - 1]; const right = S[ask]; const neg = (r) => rat(-r.n, r.d);
        return quiz(rng, { stem: `$${bounds[0]} < x < ${bounds[1]}$ ve $\\${given} x = ${tex(S[given])}$ olduğuna göre, $\\${ask} x$ kaçtır?`, right, wrong: [[neg(right), `${REGION[reg]}: işarete dikkat.`], [rat(right.d, right.n), 'Kesir ters çevrilmiş.'], [S[ask === 'sec' ? 'csc' : ask === 'csc' ? 'sec' : ask === 'tan' ? 'sin' : 'cos'], 'Yanlış kenar kullanılmış.'], [rat(-right.d, right.n), null], [rat(right.n + right.d, right.d), null], [rat(right.n - 2 * right.d, right.d), null]], first: `Kenarları ${[a, b].sort((x, y) => x - y).join('-')}-${h} olan dik üçgeni çiz.`, solution: [`Kenarlar ${[a, b].sort((x, y) => x - y).join(', ')}, ${h}. ${REGION[reg]}: $\\cos$ ${u > 0 ? 'artı' : 'eksi'}, $\\sin$ ${v > 0 ? 'artı' : 'eksi'}.`, `$\\${ask} x = ${tex(right)}$.`], data: { kind, reg, given, g: S[given].n / S[given].d, ask } });
      },
    },
    {
      id: 'ozdeslik', short: 'Özdeşlikler', title: 'Tek üçgen: hangi kenarı 1 yaparsan',
      scene: 'ucgen', setup: { t: 35, bol: '1' },
      wonder: {
        say: 'Birim çemberdeki dik üçgenin kenarları $\\cos\\theta$, $\\sin\\theta$ ve 1.',
        ask: '$\\sin^2\\theta + \\cos^2\\theta$ kaçtır?',
        options: ['Açıya göre değişir', 'Her açı için 1', '2'], answer: 1,
        why: 'Pisagor: dik kenarların kareleri toplamı, hipotenüsün karesine eşit; hipotenüs 1.',
      },
      mission: {
        say: 'Üçgeni büyüt: kenar oranları aynı kalır, adları değişir.',
        goals: [{ text: '**Yatay** kenarı 1 yap. Pisagor ne diyor?', done: (s) => s.bol === 'cos' }, { text: '**Dikey** kenarı 1 yap.', done: (s) => s.bol === 'sin' }],
        hints: ['Yatay kenar $\\cos\\theta$; 1 olması için neye bölmeli?', 'Dikey kenar $\\sin\\theta$; 1 olması için neye bölmeli?'],
        sample: { bol: 'sin' },
      },
      story: [
        { say: 'Hipotenüs 1: $\\sin^2\\theta + \\cos^2\\theta = 1$.', set: { t: 35, bol: '1' } },
        { say: 'Her kenarı $\\cos\\theta$’ya böl. Yatay 1, dikey $\\tan\\theta$, hipotenüs $\\sec\\theta$: $1 + \\tan^2\\theta = \\sec^2\\theta$.', set: { bol: 'cos' } },
        { say: 'Her kenarı $\\sin\\theta$’ya böl. Dikey 1, yatay $\\cot\\theta$, hipotenüs $\\csc\\theta$: $1 + \\cot^2\\theta = \\csc^2\\theta$.', set: { bol: 'sin' } },
        { say: 'Açı değişse de üç eşitlik bozulmaz: hepsi aynı Pisagor.', set: { t: 55 } },
        { say: 'Karışık bir ifade görünce her şeyi $\\sin$ ve $\\cos$ ile yaz; çoğu sadeleşir.', set: { bol: '1', t: 35 } },
      ],
      rule: '- $\\sin^2 x + \\cos^2 x = 1$\n- $1 + \\tan^2 x = \\sec^2 x$\n- $1 + \\cot^2 x = \\csc^2 x$\n- $\\tan x \\cdot \\cot x = 1$\n\n$(\\sin x + \\cos x)^2 = 1 + 2\\sin x\\cos x$ sık çıkar.',
      hook: { icon: '📐', cue: 'Üç Pisagor özdeşliği nasıl hatırlanır?', line: 'Tek üçgen: 1 yaptığın kenar özdeşliği seçer.', means: 'Hipotenüs 1 ise $\\sin$, $\\cos$; yatay 1 ise $\\tan$, $\\sec$; dikey 1 ise $\\cot$, $\\csc$. Kareler toplamı hep hipotenüsün karesi.' },
      check: (rng) => {
        const kind = pick(rng, ['carpim', 'tan', 'fark']);
        if (kind === 'carpim') { const [n, d] = until(rng, () => [int(rng, 5, 16), int(rng, 4, 13)], ([a, b]) => a > b && a * a <= 2 * b * b && gcd(a, b) === 1); const right = rat(n * n - d * d, 2 * d * d); return quiz(rng, { stem: `$\\sin x + \\cos x = ${tex(rat(n, d))}$ olduğuna göre, $\\sin x \\cdot \\cos x$ çarpımı kaçtır?`, right, wrong: [[rat(n * n - d * d, d * d), 'Orta terim $2\\sin x\\cos x$; 2’ye bölünmemiş.'], [rat(n * n, 2 * d * d), '1 çıkarılmamış.'], [rat(n * n + d * d, 2 * d * d), '1 eklenmez, çıkarılır.'], [rat(n, 2 * d), 'Önce kare al.'], [rat(1, 2), null]], first: 'İki tarafın karesini al.', solution: [`$1 + 2\\sin x\\cos x = ${tex(rat(n * n, d * d))}$.`, `$\\sin x\\cos x = ${tex(right)}$.`], data: { kind, n, d } }); }
        if (kind === 'tan') { const [n, d] = until(rng, () => [int(rng, 5, 25), int(rng, 1, 8)], ([a, b]) => a >= 2 * b && gcd(a, b) === 1); const right = rat(d, n); return quiz(rng, { stem: `$\\tan x + \\cot x = ${tex(rat(n, d))}$ olduğuna göre, $\\sin x \\cdot \\cos x$ çarpımı kaçtır?`, right, wrong: [[rat(n, d), '$\\tan x + \\cot x = \\dfrac{1}{\\sin x\\cos x}$; tersini al.'], [rat(d, 2 * n), null], [rat(2 * d, n), null], [rat(n - d, n), null], [rat(d, n + d), null], [rat(d, n - d), null]], first: '$\\sin$ ve $\\cos$ ile yaz, paydaları eşitle.', solution: ['$\\dfrac{\\sin x}{\\cos x} + \\dfrac{\\cos x}{\\sin x} = \\dfrac{\\sin^2 x + \\cos^2 x}{\\sin x\\cos x} = \\dfrac{1}{\\sin x\\cos x}$.', `Çarpım $${tex(right)}$.`], data: { kind, n, d } }); }
        const [n, d, f] = until(rng, () => [int(rng, 1, 11), int(rng, 2, 6), pick(rng, [['sec', 'tan'], ['csc', 'cot']])], ([a, b]) => a !== b && gcd(a, b) === 1); return quiz(rng, { stem: `$\\${f[0]} x - \\${f[1]} x = ${tex(rat(n, d))}$ olduğuna göre, $\\${f[0]} x + \\${f[1]} x$ toplamı kaçtır?`, right: rat(d, n), wrong: [[rat(n, d), 'Toplam ile fark aynı değil; çarpımları 1.'], [rat(d * d, n * n), null], [rat(n + d, n), null], [rat(2 * d, n), null], [rat(d, 2 * n), null], [rat(n * n, d * d), null]], first: `$\\${f[0]}^2 x - \\${f[1]}^2 x = 1$: iki kare farkı.`, solution: [`$(\\${f[0]} x - \\${f[1]} x)(\\${f[0]} x + \\${f[1]} x) = 1$.`, `Toplam $${tex(rat(d, n))}$.`], data: { kind, n, d, f } });
      },
    },
    {
      id: 'periyot', short: 'a · sin(bx) + c', title: 'a boyu, b hızı, c zemini ayarlar',
      scene: 'ayar', setup: { a: 1, b: 1, c: 0 },
      wonder: {
        say: 'Limanda su yüksekliği $h = 3 + 2\\sin(bt)$ metre.',
        ask: 'Su en çok kaç metreye çıkar?',
        options: ['2', '3', '5'], answer: 2,
        why: '$\\sin$ en çok 1 olur: $3 + 2 \\cdot 1 = 5$. En az $3 - 2 = 1$ metre.',
      },
      mission: {
        say: 'Üç düğmeyle dalgayı ayarla. Mor kesikli çizgi dalganın zemini.',
        goals: [{ text: 'En büyük değer **5**, en küçük değer **1** olsun.', done: (s) => Math.abs(s.a) === 2 && s.c === 3 }, { text: 'Periyot **π** olsun.', done: (s) => s.b === 2 }],
        hints: ['Zemin ikisinin ortası; boy, zeminden tepeye.', 'Dalga iki kat hızlı yinelensin.'],
        sample: { b: 2 },
      },
      story: [
        { say: '$y = \\sin x$: zemin 0, boy 1, periyot $2\\pi$.', set: { a: 1, b: 1, c: 0 } },
        { say: '$a = 3$: yükseklikler 3 katı. Dalga $-3$ ile 3 arasında.', set: { a: 3 } },
        { say: '$c = 2$: bütün dalga 2 yukarı. Artık $2 - 3 = -1$ ile $2 + 3 = 5$ arasında.', set: { c: 2 } },
        { say: '$b = 2$: içerideki 2, dalgayı 2 kat hızlandırır; bir tekrar $\\dfrac{2\\pi}{2} = \\pi$ sürer.', set: { b: 2 } },
        { say: '$a$ eksi olsa dalga baş aşağı döner, sınırlar değişmez: $c - |a|$ ile $c + |a|$.', set: { a: -3 } },
      ],
      rule: '$y = a\\sin(bx + d) + c$ ve $y = a\\cos(bx + d) + c$ için:\n\n- En büyük $c + |a|$, en küçük $c - |a|$\n- Periyot $\\dfrac{2\\pi}{|b|}$\n- $\\tan(bx + d)$ ile $\\cot(bx + d)$ için periyot $\\dfrac{\\pi}{|b|}$\n\n$d$ yalnız yana kaydırır; sınırları ve periyodu değiştirmez.',
      hook: { icon: '🎚️', cue: '$a\\sin(bx) + c$’de neyi ne değiştirir?', line: 'a ses, b tempo, c zemin.', means: '$a$ dalganın yüksekliğini (sesi açar), $b$ tekrar hızını, $c$ dalganın etrafında gidip geldiği çizgiyi belirler.' },
      check: (rng) => {
        const kind = pick(rng, ['uc', 'periyot', 'grafik']); const f = pick(rng, ['sin', 'cos']);
        if (kind === 'uc') { const [a, c, b, d] = until(rng, () => [int(rng, -7, 7), int(rng, -8, 9), int(rng, 2, 5), pick(rng, ['', ' + \\dfrac{\\pi}{3}', ' - \\dfrac{\\pi}{4}'])], ([x, y]) => Math.abs(x) > 1 && y && Math.abs(x) !== Math.abs(y)); const top = rng() < 0.6; const right = top ? c + Math.abs(a) : c - Math.abs(a); return quiz(rng, { stem: `$f(x) = ${c} ${a < 0 ? '-' : '+'} ${Math.abs(a)}\\${f}(${b}x${d})$ fonksiyonunun alabileceği en **${top ? 'büyük' : 'küçük'}** değer kaçtır?`, right, wrong: [[top ? c - Math.abs(a) : c + Math.abs(a), `Bu, en ${top ? 'küçük' : 'büyük'} değer.`], [c + a * b, `İçerideki ${b}, sınırları değiştirmez.`], [Math.abs(a), 'Zemin unutulmuş.'], [c, 'Bu, dalganın zemini.'], [right + 1, null], [right - 2, null]], first: `$\\${f}$, $-1$ ile 1 arasında gezer.`, solution: [`En büyük $${c} + ${Math.abs(a)} = ${c + Math.abs(a)}$, en küçük $${c} - ${Math.abs(a)} = ${c - Math.abs(a)}$.`], data: { kind, a, c, b, f, top } }); }
        if (kind === 'periyot') { const g = pick(rng, ['sin', 'cos', 'tan', 'cot']); const [n, d] = until(rng, () => [int(rng, 1, 7), pick(rng, [1, 1, 2, 3, 5])], ([x, y]) => gcd(x, y) === 1 && x !== y); const T = g === 'tan' || g === 'cot' ? 1 : 2; const arg = d === 1 ? `${n}x` : `\\dfrac{${n === 1 ? '' : n}x}{${d}}`; const [a, c] = [int(rng, 2, 6), int(rng, 1, 9)]; return quiz(rng, { stem: `$f(x) = ${a}\\${g}\\left(${arg} + ${pick(rng, ['1', '\\dfrac{\\pi}{4}', '\\dfrac{\\pi}{6}'])}\\right) - ${c}$ fonksiyonunun esas periyodu kaçtır?`, right: rat(T * d, n), format: piOpt, wrong: [[rat((3 - T) * d, n), T === 1 ? '$\\tan$ ve $\\cot$’un periyodu $\\pi$’den başlar.' : '$\\sin$ ve $\\cos$’un periyodu $2\\pi$’den başlar.'], [rat(T * n, d), 'Katsayıya bölünür, çarpılmaz.'], [rat(T * a * d, n), 'Öndeki çarpan periyodu değiştirmez.'], [rat(T, 1), 'İçerideki katsayı hesaba katılmamış.'], [rat(T * d, 2 * n), null], [rat(3 * T * d, n), null]], first: `Temel periyot $${T === 1 ? '' : 2}\\pi$; $x$’in katsayısına böl.`, solution: [`$${T === 1 ? '' : 2}\\pi : ${d === 1 ? n : `\\dfrac{${n}}{${d}}`} = ${piTex(T * d, n)}$.`], data: { kind, g, n, d } }); }
        const [a, b, c] = until(rng, () => [int(rng, 1, 4), int(rng, 1, 3), int(rng, -2, 4)], ([x, , z]) => z + x <= 6 && z - x >= -4); const F = (x) => a * Math.sin(b * x) + c;
        return quiz(rng, { stem: 'Şekilde $a > 0$ ve $b > 0$ olmak üzere, $y = a\\sin(bx) + c$ fonksiyonunun grafiğinin bir kısmı verilmiştir. Buna göre $a + b + c$ toplamı kaçtır?', right: a + b + c, wrong: [[2 * a + b + c, '$a$ dipten tepeye değil, **zeminden** tepeye uzaklık.'], [a + b, 'Zemin 0 değil.'], [a + c, `$b$: $2\\pi$’de kaç dalga var?`], [c + a + 2 * b, null], [a + b + c + 1, null], [a + b + c - 1, null]], figure: { x: [0, 2 * Math.PI + 0.3], y: [Math.min(-1, c - a - 1), Math.max(1, c + a + 1)], piTicks: true, yTickStep: 1, xLabel: 'x', yLabel: 'y', height: 280, items: [{ type: 'fn', f: F, domain: [0, 2 * Math.PI], color: 'blue', width: 3.4 }, { type: 'hline', y: c + a, color: 'line' }, { type: 'hline', y: c - a, color: 'line' }], ariaLabel: `En büyük değeri ${say(c + a)}, en küçük değeri ${say(c - a)} olan ve 0 ile 2π arasında ${b} kez yinelenen dalga` }, first: 'Önce zemin: en büyük ile en küçüğün ortası.', solution: [`$c = \\dfrac{${c + a} ${signed(c - a)}}{2} = ${c}$, $a = ${c + a} ${signed(-c)} = ${a}$.`, `0 ile $2\\pi$ arasında ${b} dalga: $b = ${b}$. Toplam ${a + b + c}.`], data: { kind, P: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => F((i * Math.PI) / 6)) } });
      },
    },
  ],
  patterns: [
    {
      id: 'siralama', title: 'sin, cos, tan, sec sıralaması', exam: 'AYT',
      see: '“$a = \\sin 40^\\circ$, $b = \\sec 40^\\circ$, $c = \\tan 40^\\circ$ … doğru sıralanışı”',
      move: 'Aynı açıysa $\\sin$ ve $\\cos$’a çevir: dar açıda $\\sin < \\tan < \\sec$. 45°’den büyükse $\\cos < \\sin$ ve $\\tan > 1$.',
      trap: 'Değerleri ezberden tahmin etmek; 1 ile karşılaştır.',
      make: (rng) => {
        const [x, l] = until(rng, () => [pick(rng, [10, 15, 20, 25, 35, 40, 50, 55, 65, 70, 75, 80, 100, 110, 130, 160]), shuffle(rng, ['sin', 'cos', 'tan', 'cot', 'sec', 'csc']).slice(0, 3)], ([d, f]) => spread(f.map((g) => ratio(g, d)), 0.03)); const v = l.map((g) => ratio(g, x)); const name = ['a', 'b', 'c'];
        return quiz(rng, { stem: `$a = \\${l[0]} ${x}^\\circ$, $b = \\${l[1]} ${x}^\\circ$ ve $c = \\${l[2]} ${x}^\\circ$ sayılarının doğru sıralanışı aşağıdakilerden hangisidir?`, right: order(v, name), wrong: orders(rng, name, 'Her birini 0 ve 1 ile karşılaştır.'), first: x > 90 ? 'II. bölge: hangileri negatif?' : `${x}° ${x > 45 ? '45°’den büyük: $\\sin > \\cos$, $\\tan > 1$' : '45°’den küçük: $\\sin < \\cos$, $\\tan < 1$'}.`, solution: [x > 90 ? `II. bölgede yalnız $\\sin$ ile $\\csc$ pozitif; $\\sec < -1$.` : '$\\sin$, $\\cos$ 1’den küçük; $\\sec$, $\\csc$ 1’den büyük.', `Yaklaşık değerler: ${l.map((g, i) => `$${name[i]} \\approx ${tex(Number(v[i].toFixed(2)))}$`).join(', ')}.`], data: { x, l } });
      },
    },
    {
      id: 'bolge-isaret', title: 'a bir aralıkta: çarpımların işareti', exam: 'AYT',
      see: '“$a \\in \\left(\\dfrac{\\pi}{4}, \\dfrac{\\pi}{3}\\right)$; $x = \\cos 2a \\cdot \\cot 2a$, $y = \\cos 4a \\cdot \\cot 4a$ … işaretleri”',
      move: 'Aralığın iki ucunu da katla: $2a$, $3a$, $4a$ hangi bölgede? Sonra “Her Sabah Tan Coşar”.',
      trap: '$2a$’nın işaretini $a$’nınki sanmak.',
      make: (rng) => {
        const spots = [[0, 45], [45, 60], [60, 90], [90, 120], [120, 135], [135, 180], [30, 45], [180, 225]]; const F = ['sin', 'cos', 'tan', 'cot'];
        const [[lo, hi], L] = until(rng, () => { const s = pick(rng, spots); return [s, range3(rng, F)]; }, ([[a, b], l]) => l.every(([, k, , m]) => [k, m].every((n) => Math.floor((a * n) / 90) === Math.floor((b * n - 1) / 90))) && new Set(l.map(([f, k, g, m]) => Math.sign(ratio(f, k * ((a + b) / 2 + 0.3)) * ratio(g, m * ((a + b) / 2 + 0.3))))).size === 2);
        const mid = (lo + hi) / 2 + 0.3; const S = L.map(([f, k, g, m]) => Math.sign(ratio(f, k * mid) * ratio(g, m * mid))); const text = (s) => s.map((v) => (v > 0 ? '+' : '−')).join(', '); const flip = (...at) => text(S.map((v, i) => (at.includes(i) ? -v : v))); const A = (k) => (k === 1 ? 'a' : `(${k}a)`); const term = ([f, k, g, m]) => `\\${f} ${A(k)} \\cdot \\${g} ${A(m)}`;
        return quiz(rng, { stem: `$a \\in \\left(${piTex(lo, 180)}, ${piTex(hi, 180)}\\right)$ olmak üzere, $x = ${term(L[0])}$, $y = ${term(L[1])}$ ve $z = ${term(L[2])}$ değerlerinin işaretleri sırasıyla aşağıdakilerden hangisidir?`, right: text(S), wrong: [[flip(0), null], [flip(1), null], [flip(2), null], [flip(0, 1), null], [flip(1, 2), null], [flip(0, 2), null]].map(([v]) => [v, 'Her açının aralığını ayrı yaz; sonra bölgesine bak.']), first: `$a$, ${lo}° ile ${hi}° arasında. Katlarını yaz.`, solution: [...new Set(L.flatMap(([, k, , m]) => [k, m]))].sort().map((k) => `$${k === 1 ? '' : k}a$: ${lo * k}° ile ${hi * k}° arasında, ${REGION[region(k * mid)]}.`).concat(`İşaretler: ${text(S)}.`), data: { lo, hi, L } });
      },
    },
    {
      id: 'homojen', title: 'tan verilmiş; sin ve cos’lu kesir', exam: 'AYT',
      see: '“$\\tan x = 3$ olduğuna göre $\\dfrac{2\\sin x + \\cos x}{\\sin x - \\cos x}$ kaçtır?”',
      move: 'Pay ve paydanın **her** terimini $\\cos x$’e böl; geriye yalnız $\\tan x$ kalır.',
      trap: '$x$’i bulup değerleri yazmaya çalışmak.',
      make: (rng) => {
        const [t, a, b, c, d] = until(rng, () => [int(rng, 2, 6), int(rng, 1, 5), int(rng, -5, 5), int(rng, 1, 4), int(rng, -4, 4)], ([k, p, q, r, s]) => q && s && r * k + s && p * k + q && p * s !== q * r); const right = rat(a * t + b, c * t + d); const lin = (p, q) => `${p === 1 ? '' : p}\\sin x ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}\\cos x`;
        return quiz(rng, { stem: `$\\tan x = ${t}$ olduğuna göre, $\\dfrac{${lin(a, b)}}{${lin(c, d)}}$ ifadesinin değeri kaçtır?`, right, wrong: [[c + d * t ? rat(a + b * t, c + d * t) : null, 'Terimler $\\sin x$’e bölünmüş; $\\tan$ yerine $\\cot$ gelirdi.'], [c * t - d ? rat(a * t - b, c * t - d) : null, 'İşaretlere dikkat.'], [c + d ? rat(a + b, c + d) : null, '$\\tan x$ yerine 1 alınmış.'], [rat(a * t + b, c * t), 'Paydadaki ikinci terim unutulmuş.'], [rat(right.n + right.d, right.d), null], [rat(right.n - 2 * right.d, right.d), null], [rat(right.n + 3 * right.d, right.d), null]], first: 'Her terimi $\\cos x$’e böl.', solution: [`$\\dfrac{${a === 1 ? '' : a}\\tan x ${signed(b)}}{${c === 1 ? '' : c}\\tan x ${signed(d)}} = \\dfrac{${a * t} ${signed(b)}}{${c * t} ${signed(d)}} = ${tex(right)}$.`], data: { t, top: lin(a, b), low: lin(c, d) } });
      },
    },
    {
      id: 'indirgeme', title: 'Büyük açıları dar açıya indir', exam: 'AYT',
      see: '“$\\sin 150^\\circ + \\cos 240^\\circ - \\tan 225^\\circ$ işleminin sonucu”',
      move: 'Her açı için önce bölge (işaret), sonra dar açı karşılığı.',
      trap: 'Dar açıyı doğru bulup işareti unutmak.',
      make: (rng) => {
        const pool = [['sin', 30], ['sin', 150], ['sin', 210], ['sin', 330], ['sin', 90], ['sin', 270], ['cos', 60], ['cos', 120], ['cos', 240], ['cos', 300], ['cos', 180], ['cos', 360], ['tan', 45], ['tan', 135], ['tan', 225], ['tan', 315], ['cot', 135], ['cot', 225], ['sin', 510], ['cos', 480], ['sin', -30], ['cos', -60], ['tan', -45]];
        const [T, op] = until(rng, () => [shuffle(rng, pool).slice(0, 3), [1, pick(rng, [1, -1]), pick(rng, [1, -1])]], ([l]) => l.some(([, d]) => d > 90 || d < 0) && new Set(l.map(([f]) => f)).size >= 2 && l.filter(([f, d]) => ratio(f, d) < 0).length >= 1); const v = T.map(([f, d]) => rat(Math.round(2 * ratio(f, d)), 2)); const val = (l) => rat(l.reduce((s, r) => s + (r.n * 2) / r.d, 0), 2); const sum = (signs) => val(v.map((r, i) => rat(r.n * signs[i], r.d))); const right = sum(op); const show1 = ([f, d]) => `\\${f}${d < 0 ? `(${d}^\\circ)` : ` ${d}^\\circ`}`;
        return quiz(rng, { stem: `$${show1(T[0])} ${op[1] < 0 ? '-' : '+'} ${show1(T[1])} ${op[2] < 0 ? '-' : '+'} ${show1(T[2])}$ işleminin sonucu kaçtır?`, right: flat(right), wrong: [[flat(val(v.map((r, i) => rat(Math.abs(r.n) * op[i], r.d)))), 'Bölgelerin işareti unutulmuş.'], [flat(sum([1, -op[1], op[2]])), null], [flat(sum([1, op[1], -op[2]])), null], [flat(rat(right.n * 2 + right.d, right.d * 2)), null], [flat(rat(right.n + right.d, right.d)), null], [flat(rat(right.n - right.d, right.d)), null], [flat(rat(right.n * 2 - right.d, right.d * 2)), null]], first: 'Her açının bölgesini ve dar açısını yaz.', solution: [`${T.map(([f, d], i) => `$${show1([f, d])} = ${tex(v[i])}$`).join(', ')}.`, `Sonuç $${tex(right)}$.`], data: { T, op } });
      },
    },
    {
      id: 'sadelestir', title: 'İfadeyi sadeleştir', exam: 'AYT',
      see: '“$\\dfrac{1 - \\cos^2 x}{\\sin x \\cdot \\cos x}$ ifadesinin sadeleştirilmiş biçimi”',
      move: 'Hepsini $\\sin$ ve $\\cos$ ile yaz; $1 - \\cos^2 x = \\sin^2 x$ gibi kareleri yakala.',
      trap: 'Toplamı terim terim sadeleştirmek; önce çarpanlara ayır.',
      make: (rng) => {
        const LIST = [
          ['\\dfrac{1 - \\cos^2 x}{\\sin x \\cdot \\cos x}', 'tan', '$1 - \\cos^2 x = \\sin^2 x$.'], ['\\dfrac{1 - \\sin^2 x}{\\sin x \\cdot \\cos x}', 'cot', '$1 - \\sin^2 x = \\cos^2 x$.'], ['\\dfrac{\\tan x}{\\sec x}', 'sin', '$\\dfrac{\\sin x}{\\cos x} \\cdot \\cos x$.'], ['\\dfrac{\\cot x}{\\csc x}', 'cos', '$\\dfrac{\\cos x}{\\sin x} \\cdot \\sin x$.'],
          ['\\sec x - \\sin x \\cdot \\tan x', 'cos', '$\\dfrac{1 - \\sin^2 x}{\\cos x}$.'], ['\\csc x - \\cos x \\cdot \\cot x', 'sin', '$\\dfrac{1 - \\cos^2 x}{\\sin x}$.'], ['\\sin x + \\cos x \\cdot \\cot x', 'csc', '$\\dfrac{\\sin^2 x + \\cos^2 x}{\\sin x}$.'], ['\\cos x + \\sin x \\cdot \\tan x', 'sec', '$\\dfrac{\\cos^2 x + \\sin^2 x}{\\cos x}$.'],
          ['\\dfrac{\\sec x}{\\tan x + \\cot x}', 'sin', '$\\tan x + \\cot x = \\dfrac{1}{\\sin x\\cos x}$.'], ['\\dfrac{\\csc x}{\\tan x + \\cot x}', 'cos', '$\\tan x + \\cot x = \\dfrac{1}{\\sin x\\cos x}$.'], ['\\dfrac{\\sin x}{1 + \\cos x} + \\cot x', 'csc', '$\\dfrac{\\sin^2 x + \\cos x + \\cos^2 x}{(1 + \\cos x)\\sin x} = \\dfrac{1 + \\cos x}{(1 + \\cos x)\\sin x}$.'], ['\\dfrac{\\cos x}{1 + \\sin x} + \\tan x', 'sec', '$\\dfrac{\\cos^2 x + \\sin x + \\sin^2 x}{(1 + \\sin x)\\cos x} = \\dfrac{1 + \\sin x}{(1 + \\sin x)\\cos x}$.'],
          ['\\dfrac{1 + \\tan x}{1 + \\cot x}', 'tan', '$1 + \\cot x = \\dfrac{\\tan x + 1}{\\tan x}$.'], ['\\dfrac{\\sin x + \\sin x \\cdot \\cos x}{1 + \\cos x}', 'sin', 'Pay $\\sin x$ parantezine alınır: $\\sin x(1 + \\cos x)$.'], ['\\dfrac{\\cos x - \\cos^3 x}{\\sin^2 x}', 'cos', '$\\cos x(1 - \\cos^2 x) = \\cos x \\sin^2 x$.'], ['\\dfrac{\\sin x - \\sin^3 x}{\\cos^3 x}', 'tan', '$\\sin x(1 - \\sin^2 x) = \\sin x \\cos^2 x$.'],
        ];
        const [src, key, why] = pick(rng, LIST); const near = { sin: ['cos', 'csc', 'tan'], cos: ['sin', 'sec', 'cot'], tan: ['cot', 'sec', 'sin'], cot: ['tan', 'csc', 'cos'], sec: ['csc', 'cos', 'tan'], csc: ['sec', 'sin', 'cot'] }[key];
        return quiz(rng, { stem: `$${src}$ ifadesinin sadeleştirilmiş biçimi aşağıdakilerden hangisidir?`, right: `$\\${key} x$`, wrong: [...near, ...shuffle(rng, ['sin', 'cos', 'tan', 'cot', 'sec', 'csc'])].filter((k) => k !== key).map((k) => [`$\\${k} x$`, '$x = 30^\\circ$ yazıp iki tarafı karşılaştır.']), first: '$\\sin$ ve $\\cos$ ile yaz.', solution: [why, `Sonuç $\\${key} x$.`], data: { src } });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0140', stop: 'cember', first: '$3a$, $\\dfrac{\\pi}{4}$ ile $\\dfrac{\\pi}{2}$ arasında, yani 45° ile 90° arasında.', steps: ['Nokta çemberde 45°’nin üstünde: yükseklik yataydan büyük, $\\cos 3a < \\sin 3a < 1$.', '$\\tan 3a = \\dfrac{\\sin 3a}{\\cos 3a} > 1$.', '$y < x < z$.'] },
    { code: 'AYT_Sayisal-0143', stop: 'dalga', first: '$x + y = 180^\\circ - z$ ve $\\sin(180^\\circ - z) = \\sin z$.', steps: ['$a = \\sin z$, $b = \\sin y$, $c = \\sin x$.', 'Üç açı da dar ve $z < y < x$; $\\sin$ 0° ile 90° arasında artar.', '$a < b < c$.'] },
    { code: 'AYT_Sayisal-0147', stop: 'isaret', first: '$a$ 45° ile 60° arasında. $2a$, $4a$, $6a$ hangi bölgede?', steps: ['$2a$: 90°–120°, II. bölge. $\\cos$ eksi, $\\cot$ eksi: $x$ artı.', '$4a$: 180°–240°, III. bölge. $\\cos$ eksi, $\\cot$ artı: $y$ eksi.', '$6a$: 270°–360°, IV. bölge. $\\cos$ artı, $\\cot$ eksi: $z$ eksi.', '$+, -, -$.'] },
    { code: 'AYT_Sayisal-0148', stop: 'isaret', first: '$a$ 135° ile 180° arasında; $2a$ 270° ile 360° arasında.', steps: ['$a$ II. bölgede: $\\sin$ artı, $\\tan$ eksi. $2a$ IV. bölgede: $\\cos$ artı, $\\sin$ ve $\\cot$ eksi.', '$x$: eksi · eksi, artı. $y$: artı · eksi, eksi. $z$: artı · eksi, eksi.', '$+, -, -$.'] },
    { code: 'AYT_Sayisal-0139', stop: 'tanjant', first: 'Yarıçap 1: $|CD| = \\sin x$, $|OD| = \\cos x$, $|AB| = \\tan x$, $|OB| = \\sec x$.', steps: ['$|BC| = \\sec x - 1$ ve $|DA| = 1 - \\cos x$.', 'Pay: $\\tan x + \\sec x - 1 = \\dfrac{\\sin x + 1 - \\cos x}{\\cos x}$.', 'Payda: $\\sin x + 1 - \\cos x$. Oran $\\dfrac{1}{\\cos x} = \\sec x$.'] },
    { code: 'AYT_Sayisal-0145', stop: 'tanjant', first: 'Yarıçap 1: $|OB| = |OD| = 1$. $AOB$ açısı kaç?', steps: ['$OCD$ üçgeninde $|OC| = \\sin\\alpha$, $|CD| = \\cos\\alpha$; alan $\\dfrac{\\sin\\alpha\\cos\\alpha}{2}$.', '$[OA]$ ile $[OD]$ dik olduğundan $AOB$ açısı da $\\alpha$: $|AB| = \\tan\\alpha$, alan $\\dfrac{\\tan\\alpha}{2}$.', 'Oran $\\dfrac{\\tan\\alpha}{\\sin\\alpha\\cos\\alpha} = \\dfrac{1}{\\cos^2\\alpha} = \\sec^2\\alpha$.'] },
    { code: 'AYT_Sayisal-0141', stop: 'ozdeslik', first: '$\\sec x \\cdot \\tan x = \\dfrac{\\sin x}{\\cos^2 x}$ ve $\\cos^2 x = 1 - \\sin^2 x$.', steps: ['$\\dfrac{\\sin x(1 - \\sin x)}{(1 - \\sin x)(1 + \\sin x)} = \\dfrac{\\sin x}{1 + \\sin x}$.', '$\\dfrac{\\sin x}{1 + \\sin x} = \\dfrac{1}{4}$: $\\sin x = \\dfrac{1}{3}$.', '$\\csc x = 3$.'] },
    { code: 'AYT_Sayisal-0144', stop: 'ozdeslik', first: 'Hepsini $\\tan x = t$ ile yaz: $\\dfrac{\\sin x - \\cos x}{\\sin x} = 1 - \\dfrac{1}{t}$.', steps: ['$(1 + t) \\cdot t \\cdot \\left(1 - \\dfrac{1}{t}\\right) = (1 + t)(t - 1) = t^2 - 1$.', '$t^2 - 1 = 2$; $x$ dar açı olduğundan $t = \\sqrt{3}$.', '$x = 60^\\circ$, $\\sin x = \\dfrac{\\sqrt{3}}{2}$.'] },
    { code: 'AYT_Sayisal-0149', first: '$\\tan 40^\\circ = \\dfrac{\\sin 40^\\circ}{\\cos 40^\\circ}$, $\\sec 40^\\circ = \\dfrac{1}{\\cos 40^\\circ}$.', steps: ['$\\cos 40^\\circ < 1$; ona bölmek büyütür: $\\sin 40^\\circ < \\tan 40^\\circ$.', '$\\sin 40^\\circ < 1$ olduğundan $\\tan 40^\\circ < \\sec 40^\\circ$.', '$a < c < b$.'] },
    { code: 'AYT_Sayisal-0146', first: '$a$ 30° ile 45° arasında; $2a$ ve $3a$’nın aralığını yaz.', steps: ['$\\tan a$, $\\dfrac{\\sqrt{3}}{3}$ ile 1 arasında.', '$2a$ 60° ile 90° arasında: $\\tan 2a > \\sqrt{3}$.', '$3a$ 90° ile 135° arasında: $\\tan 3a$ negatif.', '$z < x < y$.'] },
    { code: 'AYT_Sayisal-0151', first: 'Açılar 45°, 135°, 225°. Önce en büyük olması gereken $\\sec z$’ye bak.', steps: ['$\\sec$ değerleri sırasıyla $\\sqrt{2}$, $-\\sqrt{2}$, $-\\sqrt{2}$; $\\tan$ değerleri 1, $-1$, 1.', '$\\tan y < \\sec z$ yalnız $\\sec z = \\sqrt{2}$ iken olur: $z = \\dfrac{\\pi}{4}$.', '$\\sin x < \\tan y$ için $\\tan y = 1$: $y = \\dfrac{5\\pi}{4}$, $x = \\dfrac{3\\pi}{4}$.', '$z < x < y$.'] },
    { code: 'AYT_Sayisal-0152', first: 'Kesişim noktasının yüksekliğine $h$ de; $\\tan A$ ile $\\cot B$’yi yaz.', steps: ['$\\tan A = \\dfrac{h}{b}$ ve $\\cot B = \\dfrac{b - a}{h}$.', '$\\tan A \\cdot \\cot B = \\dfrac{b - a}{b} = 1 - \\dfrac{a}{b}$.', '$\\dfrac{a}{b} = 1 - \\tan A \\cdot \\cot B$.'] },
    { code: 'AYT_Sayisal-0142', first: 'Ortak kenar $|BC| = 1$ olsun; iki dik üçgenin alanını $x$ ile yaz.', steps: ['$ABC$: $|AC| = \\cot x$, alan $\\dfrac{\\cot x}{2}$.', '$BCD$ açısı $90^\\circ - x$: $|CD| = \\sin x$, $|BD| = \\cos x$, mavi alan $\\dfrac{\\sin x\\cos x}{2}$.', 'Sarı : mavi $= \\dfrac{\\cot x}{\\sin x\\cos x} - 1 = \\csc^2 x - 1 = \\cot^2 x$.'] },
    { code: 'AYT_Sayisal-0150', first: '$|AD| = 1$, $|AE| = \\dfrac{1}{2}$. $|AB|$’yi $x$ ile yaz.', steps: ['$\\cot x = \\dfrac{|AO|}{1/2}$: $|AO| = \\dfrac{\\cot x}{2}$, $|AB| = \\cot x$.', 'Köşegenin karesi $\\cot^2 x + 1 = \\csc^2 x$.', 'Köşegen $\\csc x$ (cosec $x$).'] },
  ],
};

/** Üç çarpım: [f, k, g, m] → f(ka) · g(ma). */
function range3(rng, F) { return [0, 1, 2].map(() => { const [f, g] = shuffle(rng, F); return [f, pick(rng, [1, 2, 2, 3, 4]), g, pick(rng, [1, 2, 2, 3, 4])]; }); }
function flat(r) { return r.d === 1 ? r.n : r; }
