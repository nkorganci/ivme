import { coef, gcd, int, pick, quiz, range, rat, say, signed, tex, until } from '../make.js';
import { INPUT, back } from './ters-trigonometrik-fonksiyonlar.js';
import { piOpt, piTex, rest } from './trigonometri-acilar.js';

const TAN = [[-Math.sqrt(3), '-\\sqrt{3}', '−√3'], [-1, '-1', '−1'], [-Math.sqrt(3) / 3, '-\\dfrac{\\sqrt{3}}{3}', '−√3/3'], [0, '0', '0'], [Math.sqrt(3) / 3, '\\dfrac{\\sqrt{3}}{3}', '√3/3'], [1, '1', '1'], [Math.sqrt(3), '\\sqrt{3}', '√3']];
/** Seviye çizgisinin durabileceği yerler: [değer, KaTeX, düz metin]. */
export const LEVELS = (f) => (f === 'tan' ? TAN : INPUT);
/** f(n·x) = v denkleminin [0, last) (closed: [0, last]) aralığındaki kökleri, derece. */
export const roots = (f, v, { n = 1, last = 360, closed = false } = {}) => {
  const a = back(f, v); if (a === null) return []; const twin = { sin: 180 - a, cos: -a, tan: a + 180 }[f];
  return [...new Set([a, twin].flatMap((x) => range(0, Math.ceil((n * last) / 360)).map((k) => Number(((rest(x) + 360 * k) / n).toFixed(4)))))].filter((x) => x < last - 1e-6 || (closed && x <= last + 1e-6)).sort((p, q) => p - q);
};
/** Kutu sahnesindeki kökler. */
export const BOX = [-2, -1, -0.5, 0, 0.5, 1, 2];
/** (t - p)(t - q), tam sayı katsayılı: [sabit, t'li, t²'li]. */
export const quad = (p, q) => { const k = range(1, 4).find((m) => Number.isInteger(m * (p + q)) && Number.isInteger(m * p * q)); return [k * p * q || 0, -k * (p + q) || 0, k]; };
/** Bölünce kök kaybeden denklemler. */
export const LOSS = [
  { l: '\\sin 2x', r: '\\cos x', f: (s, c) => 2 * s * c, g: (s, c) => c, by: '\\cos x', plain: 'cos x', left: '2\\sin x = 1', fact: '\\cos x(2\\sin x - 1) = 0', keep: [30, 150], lost: [90, 270] },
  { l: '\\sin 2x', r: '\\sin x', f: (s, c) => 2 * s * c, g: (s) => s, by: '\\sin x', plain: 'sin x', left: '2\\cos x = 1', fact: '\\sin x(2\\cos x - 1) = 0', keep: [60, 300], lost: [0, 180] },
  { l: '\\sin x\\cos x', r: '\\cos^2 x', f: (s, c) => s * c, g: (s, c) => c * c, by: '\\cos x', plain: 'cos x', left: '\\sin x = \\cos x', fact: '\\cos x(\\sin x - \\cos x) = 0', keep: [45, 225], lost: [90, 270] },
];
/** sin x + cos x = c seviyeleri. */
export const SUMS = [[-Math.SQRT2, '-\\sqrt{2}', '−√2'], [-1, '-1', '−1'], [0, '0', '0'], [1, '1', '1'], [Math.SQRT2, '\\sqrt{2}', '√2']];
export const sumRoots = (c) => roots('sin', c / Math.SQRT2).map((x) => rest(x - 45)).sort((p, q) => p - q);

const total = (X) => X.reduce((s, x) => s + x, 0);
const list = (X) => X.map((x) => piTex(x, 180)).join(', ');
/** Kök sayısı ya da kök toplamı soran ortak soru. X: kökler (derece), traps: [[yanlış kök listesi, neden], …]. */
function rootQuiz(rng, { eq, X, traps, first, solution, data, span = '0 \\le x < 2\\pi', ask = X.length ? pick(rng, ['say', 'toplam']) : 'say' }) {
  const sum = ask === 'toplam'; const of = (L) => (sum ? rat(total(L), 180) : L.length); const right = of(X);
  return quiz(rng, { stem: `$${span}$ olmak üzere, $${eq}$ denkleminin ${sum ? 'köklerinin toplamı kaçtır' : 'kaç farklı kökü vardır'}?`, right, valid: (v) => (sum ? v > 0 : v >= 0), ...(sum ? { format: piOpt } : {}), wrong: [...traps.map(([L, note]) => [of(L), note]), ...(sum ? [180, -180, 90, -90, 360, 60].map((x) => [rat(total(X) + x, 180), null]) : [])], first, solution: [...solution, ...(sum ? [`Toplam $${piTex(total(X), 180)}$.`] : [X.length ? `${X.length} kök.` : 'Kök yok.'])], data: { ...data, ask } });
}
/** v'yi denklem kılığına sokar: sin x = 1/2 ya da 2sin x - 1 = 0. */
const ROOTS = { 0.5: ['2', '1'], 0.7071: ['2', '\\sqrt{2}'], 0.866: ['2', '\\sqrt{3}'], 1: ['', '1'], 1.7321: ['', '\\sqrt{3}'], 0.5774: ['3', '\\sqrt{3}'] };
const linear = (rng, f, v, vTex, arg = ' x') => { const r = ROOTS[Number(Math.abs(v).toFixed(4))]; return rng() < 0.5 || !r ? `\\${f}${arg} = ${vTex}` : `${r[0]}\\${f}${arg} ${v < 0 ? '+' : '-'} ${r[1]} = 0`; };
const GENERAL = { sin: 'Eş açı $180^\\circ - \\alpha$: aynı yükseklik.', cos: 'Eş açı $-\\alpha$, yani $360^\\circ - \\alpha$: aynı yatay uzaklık.', tan: 'Eş açı $\\alpha + 180^\\circ$: aynı doğru.' };
/** c2·f² + c1·f + c0, isteğe bağlı kılık değiştirmiş. */
const inTrig = (rng, f, [c0, c1, c2]) => {
  const other = f === 'sin' ? 'cos' : 'sin'; const terms = (L) => L.filter(([k]) => k).map(([k, t], i) => (i ? `${k < 0 ? '-' : '+'} ${t ? coef(Math.abs(k), t) : Math.abs(k)}` : t ? coef(k, t) : tex(k))).join(' '); const kind = pick(rng, ['duz', 'duz', 'kare', c2 % 2 ? 'kare' : 'iki']);
  if (kind === 'duz') return [`${terms([[c2, `\\${f}^2 x`], [c1, `\\${f} x`], [c0, '']])} = 0`, null];
  if (kind === 'kare') return [`${terms([[c2, `\\${other}^2 x`], [-c1, `\\${f} x`], [-(c0 + c2), '']])} = 0`, `$\\${other}^2 x = 1 - \\${f}^2 x$ yaz.`];
  const h = c2 / 2; const s = f === 'sin' ? -1 : 1; const m = s * h < 0 ? -1 : 1; return [`${terms([[m * s * h, '\\cos 2x'], [m * c1, `\\${f} x`], [m * (c0 + h), '']])} = 0`, `$\\cos 2x = ${f === 'sin' ? '1 - 2\\sin^2 x' : '2\\cos^2 x - 1'}$ yaz.`];
};

export default {
  id: 'trigonometrik-denklemler',
  scenes: {
    seviye: { title: 'Seviye çizgisi çemberi nerede keser?', initial: { f: 'sin', i: 6 } },
    hizli: { title: 'İç açı kaç tur atıyor?', initial: { n: 1, i: 6, x: 60 }, smooth: ['x'] },
    kutu: { title: 'Kutudaki t', initial: { p: 4, q: 3 } },
    kayip: { title: 'Bölünce kaybolan kökler', initial: { e: 0, bol: false } },
    misafir: { title: 'Kare alınca gelen misafirler', initial: { c: 3, kare: false } },
    golge: { title: 'İki dalganın toplamı tek dalga', initial: { i: 0, x: 20, c: 4 }, smooth: ['x'] },
  },
  stops: [
    {
      id: 'iki-kol', short: 'İki kol', title: 'Aynı yükseklikten iki kez geçilir',
      scene: 'seviye', setup: { f: 'sin', i: 6 },
      wonder: {
        say: 'Yarıçapı 1 birim olan bir dönme dolap. Kabinin yüksekliği, merkeze göre $\\sin x$.',
        ask: 'Kabin **bir turda** kaç kez merkezden tam yarım birim yukarıda olur?',
        options: ['1', '2', '4'], answer: 1,
        why: 'Bir kez çıkarken (30°), bir kez inerken (150°). $\\sin x = \\dfrac{1}{2}$’nin iki kolu bunlar.',
      },
      mission: {
        say: 'Kesikli seviye çizgisini kaydır. Çembere değdiği yerler denklemin kökleri.',
        goals: [{ text: 'Bir turda **tek** kök olsun.', done: (s) => roots(s.f, LEVELS(s.f)[s.i][0]).length === 1 }, { text: 'Kökler **120° ve 240°** olsun.', done: (s) => roots(s.f, LEVELS(s.f)[s.i][0]).join() === '120,240' }],
        hints: ['Çizgi çembere yalnız bir noktada değsin.', 'Bu iki noktanın yatay uzaklığı aynı: $\\cos$.'],
        sample: { f: 'cos', i: 4 },
      },
      story: [
        { say: '$\\sin x = \\dfrac{1}{2}$: yatay çizgi çemberi iki yerde keser. Biri 30°, öteki 180° − 30° = 150°.', set: { f: 'sin', i: 6 } },
        { say: 'Bir tur sonra aynı noktalara yine gelinir: 390°, 510°, … Her kola $360^\\circ k$ eklenir.', set: {} },
        { say: '$\\cos x = \\dfrac{1}{2}$: dikey çizgi. Kökler 60° ve $-60^\\circ$, yani 300°.', set: { f: 'cos', i: 6 } },
        { say: '$\\tan x = 1$: çizgi merkezden geçer, karşılıklı iki nokta. Aralarında yarım tur var: $45^\\circ + 180^\\circ k$.', set: { f: 'tan', i: 5 } },
        { say: '$\\sin x = 1{,}25$: çizgi çemberin üstünde kalır, kök yok.', set: { f: 'sin', i: 10 } },
      ],
      rule: '- $\\sin x = \\sin\\alpha$: $x = \\alpha + 2\\pi k$ **ya da** $x = \\pi - \\alpha + 2\\pi k$\n- $\\cos x = \\cos\\alpha$: $x = \\pm\\alpha + 2\\pi k$\n- $\\tan x = \\tan\\alpha$: $x = \\alpha + \\pi k$\n\nBurada $k$ tam sayı. Aralık verilmişse yalnız aralıktakileri al.',
      hook: { icon: '🌅', cue: '$\\sin x = a$ denkleminin iki kolu neden var?', line: 'Güneş aynı yükseklikten iki kez geçer: çıkarken ve inerken.', means: 'Sinüste eş açı $180^\\circ - \\alpha$. Kosinüste çizgi dikeydir, eş açı $-\\alpha$. Tanjantta doğru uzar, eşi yarım tur ötededir.' },
      check: (rng) => {
        const f = pick(rng, ['sin', 'cos', 'tan']); const [v, vTex] = pick(rng, LEVELS(f).filter(([x]) => f === 'tan' ? x : x && Math.abs(x) < 1)); const X = roots(f, v); const eq = linear(rng, f, v, vTex); const a = rest(back(f, v)); const wrongTwin = f === 'sin' ? [a, rest(-a)] : f === 'cos' ? [a, rest(180 - a)] : [a, rest(180 - a)]; const data = { src: `\\${f} x`, rhs: vTex };
        if (rng() < 0.35) { const k = int(rng, 3, 6); const L = roots(f, v, { last: 180 * k, closed: true }); return rootQuiz(rng, { eq, X: L, span: `0 \\le x \\le ${k}\\pi`, ask: 'say', traps: [[X, 'Yalnız ilk turun kökleri sayılmış.'], [range(1, k), 'Her yarım turda bir kök varsayılmış.'], [range(1, 2 * k), null]], first: 'Bir turda kaç kök var? Aralık kaç tur?', solution: [`Bir turda: $${list(X)}$.`, `$${k}\\pi$, ${k % 2 ? `${(k - 1) / 2} tam tur ve bir yarım tur` : `${k / 2} tam tur`}.`], data: { ...data, last: 180 * k, closed: true } }); }
        return rootQuiz(rng, { eq, X, ask: 'toplam', traps: [[[a], 'Bir kol unutulmuş.'], [wrongTwin, GENERAL[f]], [[X[1]], 'Bir kol unutulmuş.']], first: GENERAL[f], solution: [`Kökler $${list(X)}$.`], data });
      },
    },
    {
      id: 'kat-aci', short: 'sin 3x = a', title: 'İç açı hızlı döner, kökler çoğalır',
      scene: 'hizli', setup: { n: 1, i: 6, x: 60 },
      wonder: {
        say: '$\\sin x = \\dfrac{1}{2}$ denkleminin bir turda 2 kökü var.',
        ask: '$x$ bir tur dönerken $\\sin 3x = \\dfrac{1}{2}$’nin kaç kökü olur?',
        options: ['2', '3', '6'], answer: 2,
        why: '$x$ bir tur dönerken $3x$ üç tur atar. Her turda 2 kök: 6.',
      },
      mission: {
        say: 'Soldaki kol iç açıyı ($nx$) gösteriyor. $x$’i 360°’ye kadar döndür, kökleri say.',
        goals: [{ text: '$x = 360^\\circ$ olduğunda **4** kök sayılsın.', done: (s) => s.x === 360 && roots('sin', INPUT[s.i][0], { n: s.n }).length === 4 }, { text: '$x = 360^\\circ$ olduğunda **3** kök sayılsın.', done: (s) => s.x === 360 && roots('sin', INPUT[s.i][0], { n: s.n }).length === 3 }],
        hints: ['Her turda 2 kök; iç açı kaç tur atmalı?', 'Her turda 1 kök için seviye çembere teğet olmalı.'],
        sample: { n: 3, i: 9, x: 360 },
      },
      story: [
        { say: 'Önce $n = 1$: iç açı ile $x$ aynı. Bir turda iki kök.', set: { n: 1, i: 6, x: 360 } },
        { say: '$n = 3$: $x$ 120° olduğunda iç açı bir turunu bitirdi bile. Şimdilik 2 kök.', set: { n: 3, x: 120 } },
        { say: '$x$ turu tamamlarken iç açı 3 tur attı: 6 kök.', set: { x: 360 } },
        { say: 'Hesap: önce iç açıyı çöz, $3x = 30^\\circ, 150^\\circ, 390^\\circ, 510^\\circ, 750^\\circ, 870^\\circ$.', set: {} },
        { say: 'En son 3’e böl: $x = 10^\\circ, 50^\\circ, 130^\\circ, 170^\\circ, 250^\\circ, 290^\\circ$. İki kök bulup 3’e bölseydin dördü kaçardı.', set: {} },
      ],
      rule: '$f(nx) = a$ için sıra:\n\n1. Aralığı $n$ ile çarp: $0 \\le x < 2\\pi$ ise $0 \\le nx < 2n\\pi$.\n2. İç açının **bütün** köklerini yaz.\n3. Hepsini $n$’ye böl.',
      hook: { icon: '🎡', cue: '$\\sin 3x = a$’da kök kaçırmamak için?', line: 'Önce turları say, en son böl.', means: 'İç açı $n$ kat hızlı döner; aralık da $n$ kat uzar. Erken bölersen sonraki turların kökleri kaybolur.' },
      check: (rng) => {
        const f = pick(rng, ['sin', 'cos']); const n = pick(rng, [2, 2, 3, 4]); const [v, vTex] = pick(rng, INPUT.filter(([x]) => Math.abs(x) <= 1 && (x || n < 4))); const half = n > 2 && rng() < 0.4; const last = half ? 180 : 360; const X = roots(f, v, { n, last }); const few = roots(f, v).map((x) => x / n); const eq = linear(rng, f, v, vTex, ` ${n}x`);
        return rootQuiz(rng, { eq, X, span: half ? '0 \\le x < \\pi' : '0 \\le x < 2\\pi', traps: [[few, `Yalnız ilk turun kökleri: $${n}x$ daha çok döner.`], [roots(f, v), 'Kat açı hesaba katılmamış.'], [X.slice(0, -1), null], [range(0, n - 1).map((k) => (roots(f, v)[0] + 360 * k) / n).filter((x) => x < last), 'Her turda tek kök sayılmış.']], first: `$${n}x$ hangi aralıkta gezer?`, solution: [`$0 \\le ${n}x < ${piTex(n * last, 180)}$: $${n}x = ${list(X.map((x) => x * n))}$.`, `${n} ile böl: $x = ${list(X)}$.`], data: { src: `\\${f} ${n}x`, rhs: vTex, last, step: 1.25 } });
      },
    },
    {
      id: 'kutu', short: 'sin x = t', title: 'Gizli ikinci derece: kutuya t de',
      scene: 'kutu', setup: { p: 4, q: 3 },
      wonder: {
        say: '$t^2 - t - 2 = 0$ denkleminin kökleri 2 ve $-1$. Şimdi $t$ yerine $\\sin x$ koyduk.',
        ask: '$\\sin^2 x - \\sin x - 2 = 0$’ın bir turda kaç kökü var?',
        options: ['4', '2', '1'], answer: 2,
        why: '$\\sin x = 2$ olamaz. $\\sin x = -1$ ise bir turda tek kök verir: 270°.',
      },
      mission: {
        say: 'Solda $t$’nin kökleri, sağda her $t$’nin çemberdeki yeri. Kökleri kaydır.',
        goals: [{ text: 'Bir turda toplam **3** kök olsun.', done: (s) => new Set([s.p, s.q].flatMap((i) => roots('sin', BOX[i]))).size === 3 }, { text: '$t$ var ama $x$ için **hiç** kök yok.', done: (s) => Math.abs(BOX[s.p]) > 1 && Math.abs(BOX[s.q]) > 1 }],
        hints: ['Bir $t$ tek kök, öteki iki kök versin.', 'Çizgi çembere değmesin: $t$, $-1$ ile 1’in dışında.'],
        sample: { p: 0, q: 6 },
      },
      story: [
        { say: '$2\\sin^2 x - \\sin x - 1 = 0$. $\\sin x$ yerine $t$ yaz: $2t^2 - t - 1 = 0$.', set: { p: 2, q: 5 } },
        { say: 'Çarpanlar: $(2t + 1)(t - 1) = 0$. $t = -\\dfrac{1}{2}$ ya da $t = 1$.', set: {} },
        { say: 'Her $t$ çemberde bir çizgi: $-\\dfrac{1}{2}$ iki kök (210°, 330°), 1 tek kök (90°).', set: {} },
        { say: '$t = 2$ gelirse çizgi çembere değmez. $t$ bulundu diye $x$ bulunmuş sayılmaz.', set: { q: 6 } },
        { say: 'Hem $\\sin$ hem $\\cos$ varsa önce tek türe indir: $\\cos^2 x = 1 - \\sin^2 x$ ya da $\\cos 2x = 1 - 2\\sin^2 x$.', set: { q: 5 } },
      ],
      rule: '1. Tek türe indir: ya hep $\\sin x$ ya hep $\\cos x$.\n2. $t$ yaz, ikinci dereceyi çöz.\n3. $-1 \\le t \\le 1$ olmayanı at.\n4. Kalan her $t$ için **bütün** kökleri yaz.',
      hook: { icon: '🎟️', cue: '$t = \\sin x$ dedikten sonra neyi unutma?', line: 'Kapıda bilet kontrolü: yalnız −1 ile 1 arası geçer.', means: '$t$ bir sinüs (ya da kosinüs) değeridir. Aralık dışındaki $t$ hiçbir açıya karşılık gelmez; içerideki her $t$ bir turda 1 ya da 2 kök verir.' },
      check: (rng) => {
        const f = pick(rng, ['sin', 'cos']); const [p, q] = until(rng, () => [pick(rng, [-1, -0.5, 0.5, 1, 0]), pick(rng, [-3, -2, -1, -0.5, 0.5, 1, 2, 3])], ([a, b]) => a !== b && a + b !== 0 && roots('sin', a).length + (Math.abs(b) <= 1 ? 1 : 0) > 1); const C = quad(p, q); const [eq, tip] = inTrig(rng, f, C); const X = [...new Set([p, q].flatMap((t) => roots(f, t)))].sort((a, b) => a - b); const [vp, vq] = [p, q].map((t) => tex(rat(2 * t, 2)));
        return rootQuiz(rng, { eq, X, traps: [[roots(f, p), `$\\${f} x = ${vq}$ unutulmuş.`], [Math.abs(q) > 1 ? [...X, 90, 270] : roots(f, q), Math.abs(q) > 1 ? `$\\${f} x = ${vq}$ olamaz.` : `$\\${f} x = ${vp}$ unutulmuş.`], [[...new Set([p, q].flatMap((t) => roots(f, -t)))], 'Köklerin işareti ters alınmış.'], [X.slice(0, -1), null]], first: tip ?? `$\\${f} x = t$ de.`, solution: [`${tip ? `${tip} ` : ''}$t = ${vp}$ ya da $t = ${vq}$${Math.abs(q) > 1 ? ' (olamaz)' : ''}.`, `Kökler $${list(X)}$.`], data: { src: eq.replace(' = 0', ''), rhs: '0' } });
      },
    },
    {
      id: 'carpan', short: 'Bölme, çarpanla', title: 'Böldüğün şey sıfırsa kök kaybolur',
      scene: 'kayip', setup: { e: 0, bol: false },
      wonder: {
        say: '$\\sin 2x = \\cos x$, yani $2\\sin x\\cos x = \\cos x$. Arkadaşın iki yanı $\\cos x$’e böldü: $\\sin x = \\dfrac{1}{2}$.',
        ask: 'Bütün kökleri bulmuş oldu mu?',
        options: ['Evet, 30° ve 150°', 'Hayır, $\\cos x = 0$ olanlar kayboldu'], answer: 1,
        why: '90°’de iki yan da 0: kök. Ama $\\cos 90^\\circ = 0$; sıfıra bölünce bu kök silindi.',
      },
      mission: {
        say: 'İki eğrinin kesiştiği yerler kök. Bölme düğmesini aç, hangileri gidiyor bak.',
        goals: [{ text: 'Böl ve **kaybolan** kökleri gör.', done: (s) => s.bol }, { text: 'Kaybolanlar **0° ve 180°** olsun.', done: (s) => s.bol && LOSS[s.e].lost.join() === '0,180' }],
        hints: ['Düğmeyi aç.', '0° ve 180°’de hangi fonksiyon sıfır? Onunla bölünen denklemi seç.'],
        sample: { e: 1, bol: true },
      },
      story: [
        { say: '$\\sin 2x = \\cos x$: eğriler bir turda dört yerde kesişir.', set: { e: 0, bol: false } },
        { say: '$\\cos x$’e bölünce $2\\sin x = 1$ kalır; yalnız 30° ve 150°. 90° ile 270° silindi.', set: { bol: true } },
        { say: 'Doğrusu: hepsini bir yana al, ortak çarpanı dışarı çıkar. $\\cos x(2\\sin x - 1) = 0$.', set: { bol: false } },
        { say: 'Çarpım 0 ise çarpanlardan biri 0: $\\cos x = 0$ **ya da** $\\sin x = \\dfrac{1}{2}$. Dört kök de geldi.', set: {} },
        { say: '$\\sin 2x = \\sin x$’te silinenler $\\sin x = 0$’ın kökleri olurdu: 0° ve 180°.', set: { e: 1, bol: true } },
      ],
      rule: 'Ortak çarpanı **bölme, dışarı al**:\n\n$\\sin 2x = \\cos x \\Rightarrow \\cos x(2\\sin x - 1) = 0$\n\nBölmek yalnız böldüğün ifade 0 **olamıyorsa** güvenli. Aralık bunu söyler: dar açıda $\\sin x \\neq 0$.',
      hook: { icon: '🕳️', cue: 'İki yanı $\\cos x$’e bölebilir misin?', line: 'Bölersen kuyuya kök düşer; önce sıfıra eşitle.', means: '$\\cos x = 0$ olduğunda da eşitlik sağlanıyor olabilir. Bölünce bu ihtimal silinir; çarpanlara ayırınca kalır.' },
      check: (rng) => {
        const [m, f] = [pick(rng, [[1, '', '\\dfrac{1}{2}'], [-1, '-', '-\\dfrac{1}{2}'], [Math.SQRT2, '\\sqrt{2}', '\\dfrac{\\sqrt{2}}{2}'], [-Math.SQRT2, '-\\sqrt{2}', '-\\dfrac{\\sqrt{2}}{2}'], [Math.sqrt(3), '\\sqrt{3}', '\\dfrac{\\sqrt{3}}{2}'], [-Math.sqrt(3), '-\\sqrt{3}', '-\\dfrac{\\sqrt{3}}{2}']]), pick(rng, ['cos', 'sin'])]; const o = f === 'cos' ? 'sin' : 'cos';
        const E = pick(rng, [
          { l: '\\sin 2x', r: `${m[1]}\\${f} x`, zero: f, keep: roots(o, m[0] / 2), fact: `\\${f} x(2\\${o} x ${m[0] < 0 ? '+' : '-'} ${m[1].replace('-', '') || '1'}) = 0`, other: `\\${o} x = ${m[2]}` },
          { l: '\\sin 2x', r: `${m[1]}\\${f} x`, zero: f, keep: roots(o, m[0] / 2), fact: `\\${f} x(2\\${o} x ${m[0] < 0 ? '+' : '-'} ${m[1].replace('-', '') || '1'}) = 0`, other: `\\${o} x = ${m[2]}` },
          { l: '\\sin x\\cos x', r: '\\cos^2 x', zero: 'cos', keep: [45, 225], fact: '\\cos x(\\sin x - \\cos x) = 0', other: '\\tan x = 1' },
          { l: '\\sin^2 x', r: '\\sqrt{3}\\sin x\\cos x', zero: 'sin', keep: [60, 240], fact: '\\sin x(\\sin x - \\sqrt{3}\\cos x) = 0', other: '\\tan x = \\sqrt{3}' },
          { l: '\\tan x\\sin x', r: '\\sin x', zero: 'sin', keep: [45, 225], fact: '\\sin x(\\tan x - 1) = 0', other: '\\tan x = 1' },
        ]); const Z = E.zero === 'cos' ? [90, 270] : [0, 180]; const X = [...new Set([...Z, ...E.keep])].sort((a, b) => a - b);
        return rootQuiz(rng, { eq: `${E.l} = ${E.r}`, X, traps: [[E.keep, `$\\${E.zero} x$ ile bölünmüş; $\\${E.zero} x = 0$ kökleri kaybolmuş.`], [Z, `Yalnız $\\${E.zero} x = 0$ alınmış.`], [X.slice(0, 3), null], [[...X, 180], null]], first: `Hepsini bir yana al; $\\${E.zero} x$ ortak çarpan.`, solution: [`${E.l === '\\sin 2x' ? '$\\sin 2x = 2\\sin x\\cos x$: ' : ''}$${E.fact}$.`, `$\\${E.zero} x = 0$: $${list(Z)}$. $${E.other}$: $${list(E.keep)}$.`], data: { src: E.l, rhs: E.r } });
      },
    },
    {
      id: 'kontrol', short: 'Fazladan kök', title: 'Kare aldıysan çıkışta kimlik sor',
      scene: 'misafir', setup: { c: 3, kare: false },
      wonder: {
        say: '$\\sin x + \\cos x = 1$. İki yanın karesini alınca $1 + \\sin 2x = 1$, yani $\\sin 2x = 0$ çıkıyor: 0°, 90°, 180°, 270°.',
        ask: 'Dördü de ilk denklemin kökü mü?',
        options: ['Evet, dördü de', 'Hayır, yalnız ikisi'], answer: 1,
        why: '180°’de toplam $-1$. Karesi 1 olduğu için sızmış. Gerçek kökler 0° ve 90°.',
      },
      mission: {
        say: 'Eğri $y = \\sin x + \\cos x$. Kare almak, $c$ ile birlikte $-c$ seviyesini de içeri alır.',
        goals: [{ text: 'Kare al; **sahte** kökleri gör.', done: (s) => s.kare && s.c !== 2 }, { text: 'Kare al ama **hiç** sahte kök gelmesin.', done: (s) => s.kare && s.c === 2 }],
        hints: ['Düğmeyi aç.', '$c$ ile $-c$ aynı olsun.'],
        sample: { c: 2, kare: true },
      },
      story: [
        { say: 'Yeşil çizgi 1 seviyesi. Eğri onu iki yerde keser: 0° ve 90°.', set: { c: 3, kare: false } },
        { say: 'Kare alınca $-1$ seviyesi de aynı kareyi verir: 180° ve 270° de listeye girdi.', set: { kare: true } },
        { say: 'Bu ikisi **sahte**: ilk denklemde yerine koyunca $-1 = 1$ çıkar. At.', set: {} },
        { say: 'Paydalı denklemde de olur: paydayı silip çözersen, paydayı 0 yapan kök sızabilir.', set: {} },
        { say: '$c = 0$ iken iki seviye üst üste; sahte kök yok. Yine de kontrol bir satır sürer.', set: { c: 2 } },
      ],
      rule: 'Şu adımlardan biri varsa bulduğun kökleri **ilk denklemde** dene:\n\n- İki yanın karesini aldın.\n- Paydayı sildin: paydayı 0 yapanı at.\n- $\\tan x$ varsa $\\cos x \\neq 0$, $\\cot x$ varsa $\\sin x \\neq 0$.',
      hook: { icon: '🪪', cue: 'Trigonometrik denklemde hangi adım sahte kök getirir?', line: 'Kare aldın mı, payda sildin mi: çıkışta kimlik sor.', means: '$a = -b$ olduğunda da $a^2 = b^2$ olur. Paydayı silmek de paydayı 0 yapan köke kapı açar. İkisi de yerine koyunca yakalanır.' },
      check: (rng) => {
        const E = pick(rng, [
          { l: '\\sin x + \\cos x', r: '1', keep: [0, 90], fake: [180, 270] }, { l: '\\sin x + \\cos x', r: '-1', keep: [180, 270], fake: [0, 90] }, { l: '\\sin x - \\cos x', r: '1', keep: [90, 180], fake: [0, 270] }, { l: '\\sin x - \\cos x', r: '-1', keep: [0, 270], fake: [90, 180] },
          { l: '\\dfrac{\\sin 2x}{1 + \\cos x}', r: '0', den: '1 + \\cos x', keep: [0, 90, 270], fake: [180], top: '\\sin 2x = 0' }, { l: '\\dfrac{\\sin 2x}{1 - \\cos x}', r: '0', den: '1 - \\cos x', keep: [90, 180, 270], fake: [0], top: '\\sin 2x = 0' }, { l: '\\dfrac{\\sin 2x}{1 + \\sin x}', r: '0', den: '1 + \\sin x', keep: [0, 90, 180], fake: [270], top: '\\sin 2x = 0' }, { l: '\\dfrac{\\sin 2x}{1 - \\sin x}', r: '0', den: '1 - \\sin x', keep: [0, 180, 270], fake: [90], top: '\\sin 2x = 0' },
          { l: '\\dfrac{\\cos 2x}{\\sin x - \\cos x}', r: '0', den: '\\sin x - \\cos x', keep: [135, 315], fake: [45, 225], top: '\\cos 2x = 0' }, { l: '\\dfrac{\\cos 2x}{\\sin x + \\cos x}', r: '0', den: '\\sin x + \\cos x', keep: [45, 225], fake: [135, 315], top: '\\cos 2x = 0' },
          { l: '\\dfrac{\\sin 2x}{\\sin x}', r: '1', den: '\\sin x', keep: [60, 300], fake: [0, 180], top: '\\sin 2x = \\sin x' }, { l: '\\dfrac{\\sin 2x}{\\cos x}', r: '\\sqrt{3}', den: '\\cos x', keep: [60, 120], fake: [90, 270], top: '\\sin 2x = \\sqrt{3}\\cos x' }, { l: '\\dfrac{1 - \\sin x}{\\cos x}', r: '0', den: '\\cos x', keep: [], fake: [90], top: '\\sin x = 1' },
        ]); const all = [...E.keep, ...E.fake].sort((a, b) => a - b);
        return rootQuiz(rng, { eq: `${E.l} = ${E.r}`, X: E.keep, traps: [[all, E.den ? `Paydayı 0 yapan kök de sayılmış: $${list(E.fake)}$.` : `Kare alınca gelen sahte kökler de sayılmış: $${list(E.fake)}$.`], [E.fake, 'Bunlar sahte kökler.'], [all.slice(1), null], [[...all, 90], null]], first: E.den ? `Önce şart: $${E.den} \\neq 0$.` : 'Kare al, sonra her kökü ilk denklemde dene.', solution: [E.den ? `$${E.top}$: $${list(all)}$.` : `Karesi: $1 ${E.l.includes('+') ? '+' : '-'} \\sin 2x = 1$, $\\sin 2x = 0$: $${list(all)}$.`, `${E.den ? `Paydayı 0 yapan $${list(E.fake)}$ atılır` : `Yerine koyunca $${list(E.fake)}$ tutmaz`}${E.keep.length ? `; kalan $${list(E.keep)}$` : '; kök kalmaz'}.`], data: { src: E.l, rhs: E.r, den: E.den } });
      },
    },
  ],
  patterns: [
    {
      id: 'mutlak', title: 'Mutlak değer: iki seviye birden', exam: 'AYT',
      see: '“$0 \\le x \\le \\dfrac{3\\pi}{2}$, $|\\sin x| = \\cos 50^\\circ$; köklerin toplamı”',
      move: 'Sağ yanı aynı türe çevir ($\\cos 50^\\circ = \\sin 40^\\circ$); sonra $+$ ve $-$ seviyelerinin köklerini yaz.',
      trap: 'Eksi seviyeyi unutmak ya da aralığın dışına taşanı saymak.',
      make: (rng) => {
        const f = pick(rng, ['sin', 'cos', 'tan']); const b = until(rng, () => 5 * int(rng, 2, 16), (x) => x % 15 !== 0); const a = 90 - b; const last = pick(rng, [270, 270, 450, 360]); const four = (x) => [x, 180 - x, 180 + x, 360 - x, 360 + x, 540 - x]; const all = four(a); const X = all.filter((x) => x <= last); const g = { sin: 'cos', cos: 'sin', tan: 'cot' }[f]; const plus = { sin: [a, 180 - a, 360 + a], cos: [a, 360 - a, 360 + a], tan: [a, 180 + a, 360 + a] }[f].filter((x) => x <= last);
        return rootQuiz(rng, { eq: `|\\${f} x| = \\${g} ${b}^\\circ`, X, ask: 'toplam', span: `0 \\le x \\le ${piTex(last, 180)}`, traps: [[plus, 'Eksi seviyenin kökleri unutulmuş.'], [all.slice(0, X.length + 1), 'Aralığın dışındaki kök de sayılmış.'], [four(b).filter((x) => x <= last), `$\\${g} ${b}^\\circ = \\${f} ${a}^\\circ$; açı ${b}° değil.`], [X.slice(0, -1), null]], first: `$\\${g} ${b}^\\circ = \\${f} ${a}^\\circ$.`, solution: [`$\\${f} x = \\pm\\${f} ${a}^\\circ$.`, `Aralıktakiler: ${X.map((x) => `${x}°`).join(', ')}; toplam ${total(X)}°.`], data: { src: `\\${f} x`, rhs: `\\${g} ${b}^\\circ`, last, closed: true, step: 5, abs: true } });
      },
    },
    {
      id: 'esitlik', title: 'Bir yanda sin, öbür yanda cos', exam: 'AYT',
      see: '“$\\sin(3x + 10^\\circ) = \\cos(2x + 30^\\circ)$; dar açı $x$ kaç derece?”',
      move: 'Dar açılarda $\\sin A = \\cos B$ ise $A + B = 90^\\circ$. $\\tan$–$\\cot$ için de aynı.',
      trap: 'Açıları birbirine eşitlemek.',
      make: (rng) => {
        const [f, g] = pick(rng, [['sin', 'cos'], ['tan', 'cot']]); const [m, n, p, q, x] = until(rng, () => { const [a, b, c, y] = [int(rng, 1, 5), int(rng, 1, 5), 5 * int(rng, -4, 8), int(rng, 4, 30)]; return [a, b, c, 90 - c - (a + b) * y, y]; }, ([a, b, c, d, y]) => c && d && a !== b && a * y + c > 3 && b * y + d > 3 && a * y + c < 87 && Math.abs(d) < 60 && a * y + c !== 45); const L = (k, c) => `(${coef(k, 'x')} ${c < 0 ? '-' : '+'} ${Math.abs(c)}^\\circ)`;
        const eq = (q - p) / (m - n);
        return quiz(rng, { stem: `$\\${f}${L(m, p)} = \\${g}${L(n, q)}$ eşitliğinde parantez içindeki açılar **dar açıdır**. Buna göre, $x$ kaç derecedir?`, right: x, format: (v) => `${say(v)}°`, valid: (v) => v > 0 && v < 90, wrong: [[Number.isInteger(eq) ? eq : null, 'Açılar eşitlenmiş; oysa toplamları 90°.'], [(180 - p - q) / (m + n) % 1 ? null : (180 - p - q) / (m + n), 'Toplam 180° değil, 90°.'], [2 * x, null], [x + 5, null], [x - 3, null], [x + 10, null]], first: `Tümler açılar: $\\${g} B = \\${f}(90^\\circ - B)$.`, solution: [`$(${coef(m, 'x')} ${signed(p)}) + (${coef(n, 'x')} ${signed(q)}) = 90$.`, `$${m + n}x = ${90 - p - q}$, $x = ${x}$.`], data: { f, g, m, n, p, q } });
      },
    },
    {
      id: 'homojen', title: 'sin², sin·cos, cos² karışık', exam: 'AYT',
      see: '“$0 < x < \\dfrac{\\pi}{2}$, $3\\sin^2 x + \\sin x\\cos x = 2$; $\\tan x$ kaçtır?”',
      move: 'Sağdaki sayıyı $\\sin^2 x + \\cos^2 x$ ile çarp, hepsini bir yana al, $\\cos^2 x$’e böl: $\\tan$’lı ikinci derece.',
      trap: 'Sağdaki sayıyı $\\tan$’lı denklemde olduğu gibi bırakmak.',
      make: (rng) => {
        const [u, w, k] = until(rng, () => [rat(int(rng, 1, 5), int(rng, 1, 4)), rat(-int(rng, 1, 5), int(rng, 1, 3)), int(rng, 0, 4)], ([a, b]) => a.n !== -b.n || a.d !== b.d); const A = u.d * w.d; const B = -(u.n * w.d + w.n * u.d); const C = u.n * w.n; const T = [[A + k, '\\sin^2 x'], [B, '\\sin x\\cos x'], [C + k, '\\cos^2 x']].filter(([v]) => v); const src = T.map(([v, t], i) => (i ? `${v < 0 ? '-' : '+'} ${coef(Math.abs(v), t)}` : coef(v, t))).join(' '); const show = [[A, '\\tan^2 x'], [B, '\\tan x'], [C, '']].filter(([v]) => v).map(([v, t], i) => { const body = t ? coef(i ? Math.abs(v) : v, t) : Math.abs(v); return i ? `${v < 0 ? '-' : '+'} ${body}` : body; }).join(' ');
        return quiz(rng, { stem: `$0 < x < \\dfrac{\\pi}{2}$ olmak üzere, $${src} = ${k}$ olduğuna göre, $\\tan x$ kaçtır?`, right: u, valid: (v) => v > -9, wrong: [[w, 'Bu kök negatif; dar açıda tanjant pozitif.'], [rat(-w.n, w.d), 'İşareti ters alınmış.'], [rat(u.d, u.n), 'Bu, $\\cot x$.'], [rat(u.n + u.d, u.d), null], [rat(2 * u.n, u.d), null], [rat(u.n, 2 * u.d), null]], first: k ? `${k} yerine $${k === 1 ? '' : k}\\sin^2 x + ${k === 1 ? '' : k}\\cos^2 x$ yaz.` : 'Dar açıda $\\cos x \\neq 0$: her terimi $\\cos^2 x$’e böl.', solution: [`${k ? `${k} yerine $${k === 1 ? '' : k}\\sin^2 x + ${k === 1 ? '' : k}\\cos^2 x$ yaz, sola al, ` : ''}$\\cos^2 x$’e böl: $${show} = 0$.`, `Kökler $${tex(u)}$ ve $${tex(w)}$; dar açı olduğundan $\\tan x = ${tex(u)}$.`], data: { src, k } });
      },
    },
    {
      id: 'parametre', title: 'Çözümü olsun diye m ne olmalı?', exam: 'AYT',
      see: '“$\\sin x = \\dfrac{2m - 1}{5}$ denkleminin kökü varsa $m$ kaç farklı tam sayı olabilir?”',
      move: 'Fonksiyonu yalnız bırak, karşısındakini $-1$ ile 1 arasına al.',
      trap: 'Uçları ($-1$ ve 1) dışarıda bırakmak.',
      make: (rng) => {
        const f = pick(rng, ['sin', 'cos']); const direct = rng() < 0.5; const [a, b, c] = until(rng, () => [int(rng, 1, 4), int(rng, -9, 9), int(rng, 2, 9)], ([x, y, z]) => y && (direct || z > x)); const ok = (m) => (direct ? Math.abs(m - b) <= c : Math.abs(a * m + b) <= c); const M = range(-40, 40).filter(ok); const ask = pick(rng, ['say', 'buyuk']); const right = ask === 'say' ? M.length : M.at(-1); const open = M.filter((m) => (direct ? Math.abs(m - b) < c : Math.abs(a * m + b) < c)); const inner = `${coef(a, 'm')} ${signed(b)}`;
        return quiz(rng, { stem: `$${direct ? `${c}\\${f} x ${signed(b)} = m` : `\\${f} x = \\dfrac{${inner}}{${c}}`}$ denkleminin en az bir gerçek kökü olduğuna göre, ${ask === 'say' ? '$m$ kaç farklı **tam sayı** değeri alabilir' : '$m$’nin alabileceği **en büyük tam sayı** değeri kaçtır'}?`, right, valid: ask === 'say' ? (v) => v > 0 : undefined, wrong: [[ask === 'say' ? open.length : open.at(-1), 'Uçlar da olur: $\\sin$ ve $\\cos$, 1 ve $-1$ değerini alır.'], [ask === 'say' ? 2 * c - 1 : c, null], [ask === 'say' ? M.filter((m) => m > 0).length : -M[0], null], [right + 1, null], [right + 2, null]], first: `$-1 \\le \\${f} x \\le 1$.`, solution: [direct ? `$${-c} \\le ${c}\\${f} x \\le ${c}$; $${Math.abs(b)}$ ${b > 0 ? 'ekle' : 'çıkar'}: $${b - c} \\le m \\le ${b + c}$.` : `$${-c} \\le ${inner} \\le ${c}$, yani $${tex(rat(-c - b, a))} \\le m \\le ${tex(rat(c - b, a))}$.`, ask === 'say' ? `En küçük ${say(M[0])}, en büyük ${say(M.at(-1))}: ${M.length} tam sayı.` : `En büyük tam sayı ${say(right)}.`], data: { direct, a, b, c, ask } });
      },
    },
    {
      id: 'simetri', title: 'Kökü bulmadan toplamı bul', exam: 'AYT',
      see: '“$0 \\le x \\le 2\\pi$, $3\\sin x = 1$; köklerin toplamı”',
      move: 'Kökler simetrik: sinüste $\\alpha + (\\pi - \\alpha) = \\pi$, kosinüste $\\alpha + (2\\pi - \\alpha) = 2\\pi$.',
      trap: 'Özel açı çıkmayınca “çözülmez” deyip bırakmak.',
      make: (rng) => {
        const f = pick(rng, ['sin', 'cos']); const frac = () => until(rng, () => [pick(rng, [1, -1]) * int(rng, 1, 5), int(rng, 3, 7)], ([x, y]) => Math.abs(x) < y && gcd(x, y) === 1); const two = rng() < 0.55; const U = until(rng, () => (two ? [frac(), frac()] : [frac()]), (l) => l.length === 1 || (l[0].join() !== l[1].join() && l[0][0] * l[1][1] + l[1][0] * l[0][1] !== 0 && l[0][1] * l[1][1] < 26)); const one = ([n]) => (f === 'cos' ? 2 : n > 0 ? 1 : 3); const right = U.reduce((s, u) => s + one(u), 0);
        const eq = two ? (() => { const [[a, b], [c, d]] = U; const t = [[b * d, `\\${f}^2 x`], [-(a * d + b * c), `\\${f} x`], [a * c, '']]; return `${t.map(([k, v], i) => (i ? `${k < 0 ? '-' : '+'} ${v ? coef(Math.abs(k), v) : Math.abs(k)}` : coef(k, v))).join(' ')} = 0`; })() : `${U[0][1]}\\${f} x = ${U[0][0]}`; const P = (k) => rat(k, 1);
        return quiz(rng, { stem: `$0 \\le x \\le 2\\pi$ olmak üzere, $${eq}$ denkleminin köklerinin toplamı kaçtır?`, right: P(right), format: piOpt, valid: (v) => v > 0, wrong: [[P(U.length * (f === 'cos' ? 1 : 2)), f === 'cos' ? 'Kosinüste iki kökün toplamı $2\\pi$.' : 'Sinüsün işaretine bak: eksiyse kökler alt yarıda.'], [P(right + 1), null], [P(right - 1), null], [P(right + 2), null], [rat(2 * right - 1, 2), null], [rat(right, 2), null]], first: two ? `Önce $\\${f} x = t$: $t = ${tex(rat(...U[0]))}$ ya da $t = ${tex(rat(...U[1]))}$.` : 'Açıyı bulmaya çalışma; eş açıyı düşün.', solution: [...U.map((u) => `$\\${f} x = ${tex(rat(...u))}$: ${f === 'cos' ? 'kökler $\\alpha$ ve $2\\pi - \\alpha$, toplam $2\\pi$' : u[0] > 0 ? 'kökler $\\alpha$ ve $\\pi - \\alpha$, toplam $\\pi$' : 'kökler $\\pi + \\alpha$ ve $2\\pi - \\alpha$, toplam $3\\pi$'}.`), ...(two ? [`Hepsi $${piTex(right)}$.`] : [])], data: { src: eq.split(' = ')[0], rhs: eq.split(' = ')[1] } });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0173', stop: 'iki-kol', first: '$\\cos 50^\\circ = \\sin 40^\\circ$; mutlak değer iki seviye demek: $\\sin x = \\pm\\sin 40^\\circ$.', steps: ['$\\sin x = \\sin 40^\\circ$: 40° ve 140°.', '$\\sin x = -\\sin 40^\\circ$: 220° ve 320°. Aralık 270°’de bitiyor; 320° dışarıda.', 'Toplam $40 + 140 + 220 = 400$ derece, yani $\\dfrac{20\\pi}{9}$.'] },
    { code: 'AYT_Sayisal-0176', stop: 'kat-aci', first: '$\\cos 8x = 1 - 2\\sin^2 4x$ yaz, $\\sin 4x = t$ de.', steps: ['$2t^2 + \\sqrt{2}\\,t - 2 = 0$: $t = \\dfrac{\\sqrt{2}}{2}$ ya da $t = -\\sqrt{2}$ (olamaz).', '$0 < 4x < 4\\pi$, yani iki tur: $4x = \\dfrac{\\pi}{4}, \\dfrac{3\\pi}{4}, \\dfrac{9\\pi}{4}, \\dfrac{11\\pi}{4}$.', '$4x$’lerin toplamı $6\\pi$; $x$’lerin toplamı $\\dfrac{3\\pi}{2}$.'] },
    { code: 'AYT_Sayisal-0174', stop: 'kutu', first: 'İki yanı $\\sin 2x$ ile çarp: $\\tan x \\cdot 2\\sin x\\cos x = 2\\sin^2 x$.', steps: ['$2\\cos^2 x + 2\\sin x = 2\\sin^2 x$. $\\cos^2 x = 1 - \\sin^2 x$ yaz: $2\\sin^2 x - \\sin x - 1 = 0$.', '$\\sin x = 1$ ya da $\\sin x = -\\dfrac{1}{2}$. $\\sin x = 1$ aralıkta yok; paydayı da 0 yapar.', '$\\pi < x < 2\\pi$ içinde $\\dfrac{7\\pi}{6} + \\dfrac{11\\pi}{6} = 3\\pi$.'] },
    { code: 'AYT_Sayisal-0177', stop: 'carpan', first: '1 yerine $\\sin^2 x + \\cos^2 x$ yaz.', steps: ['$2\\sin x\\cos^2 x = \\cos^2 x$. Bölme; ortak çarpanı al: $\\cos^2 x(2\\sin x - 1) = 0$.', '$\\cos x = 0$: $\\dfrac{\\pi}{2}, \\dfrac{3\\pi}{2}$. $\\sin x = \\dfrac{1}{2}$: $\\dfrac{\\pi}{6}, \\dfrac{5\\pi}{6}$.', 'Toplam $2\\pi + \\pi = 3\\pi$.'] },
    { code: 'AYT_Sayisal-0175', stop: 'carpan', first: '$\\cos 2a = \\cos^2 a - \\sin^2 a$ yaz; sol yanda $\\sin^2 a$ kalır.', steps: ['$\\sin^2 a = 2\\sin a\\cos a$.', 'Dar açıda $\\sin a \\neq 0$; burada bölmek güvenli: $\\tan a = 2$.', 'Karşı 2, komşu 1, hipotenüs $\\sqrt{5}$: $\\cos a = \\dfrac{1}{\\sqrt{5}}$.'] },
    { code: 'AYT_Sayisal-0172', stop: 'kontrol', first: 'İçler dışlar: $2\\sin x\\cos x = (\\sin x - \\cos x)(\\sin x + \\cos x)$.', steps: ['$\\sin 2x = \\sin^2 x - \\cos^2 x = -\\cos 2x$, yani $\\tan 2x = -1$.', '$0 < 2x < 2\\pi$: $2x = \\dfrac{3\\pi}{4}, \\dfrac{7\\pi}{4}$, $x = \\dfrac{3\\pi}{8}, \\dfrac{7\\pi}{8}$.', 'Payda $\\sin x + \\cos x$ yalnız $\\dfrac{3\\pi}{4}$’te 0; iki kök de geçerli. Toplam $\\dfrac{5\\pi}{4}$.'] },
  ],
};
