import { coef, curveNames, gcd, int, pick, poly, quiz, range, say, shuffle, signed, tex, until } from '../make.js';
import { FLIP, fac, ints, setTex, solve } from './ikinci-derece-esitsizlikler.js';

/** İki çözüm kümesinin ortak parçaları. */
export const common = (A, B) => A.flatMap(([a, b, l, h]) => B.map(([c, d, m, k]) => {
  const lo = Math.max(a, c); const hi = Math.min(b, d); return [lo, hi, a > c ? l : c > a ? m : l && m ? 1 : 0, b < d ? h : d < b ? k : h && k ? 1 : 0];
})).filter(([lo, hi, l, h]) => lo < hi || (lo === hi && l && h)).sort((u, v) => u[0] - v[0]);

// ---------- Sahnelerin ortak sayıları ----------
/** y = x² ile y = mx + n: Δ ve ortak noktaların apsisleri. */
export const meet = ({ m, n }) => { const D = m * m + 4 * n; const r = Math.sqrt(Math.max(D, 0)); return { D, xs: D > 1e-9 ? [(m - r) / 2, (m + r) / 2] : D > -1e-9 ? [m / 2] : [] }; };
export const PAIRS = [{ S: 7, P: 12 }, { S: 10, P: 21 }, { S: 8, P: 17 }];
/** Uzun denklem alan, kısa denklem kenar (known); aranan öteki kenar (ask). Sonuncuda iki şerit birleşip kare olur. */
export const AREAS = [{ long: 'x^2 - y^2 = 21', known: 'x + y', ask: 'x − y', P: 21 }, { long: 'x^2 + xy + 2x + 2y = 42', known: 'x + y', ask: 'x + 2', P: 42 }, { long: 'x^2 + xy = 28,\\ y^2 + xy = 21', ask: 'x + y', P: 49, top: 28 }];
/** Satırlar: [x² katsayısı, y² katsayısı, sayı]. */
export const ROWS = [[1, 2, 17], [3, 1, 31]];
export const mix = ({ k1, k2 }) => ROWS[0].map((v, i) => k1 * v + k2 * ROWS[1][i]);
export const FIRST = [-3, 5];
export const bands = ({ r, t, yon }) => { const A = solve({ roots: FIRST.map((v) => [v, 1]), rel: '\\le' }).runs; const B = solve({ roots: r === t ? [[r, 2]] : [[r, 1], [t, 1]], rel: yon }).runs; return [A, B, common(A, B)]; };
export const above = (x, y) => y >= x * x - 4;
export const below = (x, y) => y <= x + 2;

const wrap = (t) => `$${t}$`;
const line = (m, n) => (m === 0 ? tex(n) : `${coef(m, 'x')}${n ? ` ${signed(n)}` : ''}`);
const term = (k, v, lead) => (k === 0 ? '' : lead ? coef(k, v) : `${k < 0 ? '- ' : '+ '}${coef(Math.abs(k), v)}`);
/** a·u + b·v = c yazımı. */
const row = (a, u, b, v, c) => `${term(a, u, true)} ${term(b, v)} = ${c}`;
const quad = (p, q, a = 1) => poly([a * p * q, -a * (p + q), a]);
/** Bir harfi yok eden katlar (k1·p + k2·q = 0, k1 > 0) ve sözle tarifi. */
const kill = (p, q) => { const g = gcd(Math.abs(p), Math.abs(q)); return [Math.abs(q) / g, (-Math.sign(q) * p) / g]; };
const recipe = ([k1, k2]) => (k1 === 1 && k2 === 1 ? 'Satırları topla' : k1 === 1 && k2 === -1 ? 'İkinci satırı ilkinden çıkar' : k1 === 1 ? `İkinci satırı $${k2}$ ile çarpıp ilkine ekle` : k2 === 1 ? `İlk satırı $${k1}$ ile çarpıp ikinciye ekle` : `İlk satırı $${k1}$, ikinciyi $${k2}$ ile çarpıp topla`);

export default {
  id: 'denklem-esitsizlik-sistemleri',
  scenes: {
    kesisim: { title: 'Doğru parabole kaç kez dokunur?', initial: { m: 2, n: 3 }, smooth: ['m', 'n'] },
    dikdortgen: { title: 'Toplamı sabit, çarpımı hedef', initial: { soru: 0, x: 1 } },
    kenar: { title: 'Uzun denklem bir alandır', initial: { soru: 0, k: 1 } },
    yoket: { title: 'Satırları birleştir, harfi yok et', initial: { k1: 1, k2: 1 } },
    ortak: { title: 'İki şeridi üst üste koy', initial: { r: 0, t: 2, yon: '\\ge' } },
    bolge: { title: 'İki koşul, tek bölge', initial: { x: 4, y: -2, boya: 0 } },
  },
  stops: [
    {
      id: 'kesisim', short: 'Doğru ve parabol', title: 'İki denklem, tek denkleme iner',
      scene: 'kesisim', setup: { m: 2, n: 3 },
      wonder: {
        say: '$y = x^2$ parabolü ile $y = 2x + n$ doğrusu çiziliyor; $n$ azaldıkça doğru aşağı kayıyor.',
        ask: 'Ortak nokta sayısı nasıl değişir?',
        options: ['Hep 2 kalır', '2, sonra bir an 1, sonra 0', '2, sonra hemen 0'], answer: 1,
        why: 'İki nokta birbirine yaklaşır, bir an **birleşir** (teğet), sonra kaybolur. Bu, $\\Delta$’nın pozitiften sıfıra, sonra negatife geçmesidir.',
      },
      mission: {
        say: 'Doğrunun eğimini ve yüksekliğini değiştir.',
        goals: [{ text: 'Doğru parabole **teğet** olsun.', done: (s) => Math.abs(meet(s).D) < 1e-9 }, { text: 'Kesişimler tam $x = -1$ ve $x = 2$ olsun.', done: (s) => s.m === 1 && s.n === 2 }],
        hints: ['Eğim 2 iken doğruyu yavaş yavaş indir.', '$x^2 - mx - n = 0$ denkleminin kökleri −1 ve 2: toplam $m$, çarpım $-n$.'],
        sample: { m: 1, n: 2 },
      },
      story: [
        { say: 'Kesişim noktası iki grafiğin de üstünde; orada iki $y$ **aynı**: $x^2 = 2x + 3$.', set: { m: 2, n: 3 } },
        { say: 'Bir yana topla: $x^2 - 2x - 3 = 0$. İki bilinmeyenli sistem tek bilinmeyenli denkleme indi; kökler −1 ve 3.', set: {} },
        { say: '$n = 0$: $x^2 - 2x = 0$. Kökler 0 ve 2; noktalar yaklaştı.', set: { n: 0 } },
        { say: '$n = -1$: $(x - 1)^2 = 0$. İki kök birleşti, $\\Delta = 0$: doğru **teğet**.', set: { n: -1 } },
        { say: '$n = -3$: $\\Delta = 4 - 12 < 0$. Ortak nokta yok, sistemin gerçel çözümü yok.', set: { n: -3 } },
      ],
      rule: '$y = ax^2 + bx + c$ ile $y = mx + n$ için $y$’leri eşitle ve bir yana topla. Çıkan denklemin diskriminantı ortak nokta sayısını söyler.\n\n- $\\Delta > 0$: iki nokta\n- $\\Delta = 0$: teğet, tek nokta\n- $\\Delta < 0$: ortak nokta yok',
      hook: { icon: '🛝', cue: 'Doğru ile parabolün ortak noktası nasıl sayılır?', line: 'Eşitle, topla, deltaya sor.', means: 'Ortak noktada iki $y$ eşittir. Eşitlik tek bilinmeyenli denkleme döner; kök sayısı ortak nokta sayısıdır.' },
      check: (rng) => {
        if (rng() < 0.4) {
          const [k, b, c] = until(rng, () => [int(rng, -4, 4), int(rng, -4, 4), int(rng, -5, 9)], ([u, v]) => u && 2 * u + v !== 0); const m = b + 2 * k; const n = c - k * k; const [P, L] = [poly([c, b, 1]), `${coef(m, 'x')} + n`];
          return quiz(rng, { stem: `$y = ${P}$ parabolü ile $y = ${L}$ doğrusunun **yalnız bir** ortak noktası olduğuna göre $n$ kaçtır?`, right: n, wrong: [[c + k * k, 'İşareti kontrol et: $\\Delta = 0$ denklemini yeniden yaz.'], [c, null], [c - 2 * k * k, null], [-n, null], [c - 4 * k * k, '4’e bölmeyi unuttun.']], first: 'İki $y$’yi eşitle, $\\Delta = 0$ yaz.', solution: [`$${poly([0, b - m, 1])} ${c ? signed(c) : ''} - n = 0$.`, `$\\Delta = ${(b - m) ** 2} - 4(${c} - n) = 0$: $n = ${n}$.`], data: { P, L } });
        }
        const [p, q, b, c] = until(rng, () => [int(rng, -4, 4), int(rng, -3, 6), int(rng, -4, 4), int(rng, -6, 8)], ([x, y, u]) => x < y && x + y + u !== 0 && Math.abs(x + y + u) < 7); const [m, n] = [p + q + b, c - p * q]; const [P, L] = [poly([c, b, 1]), line(m, n)]; const ask = pick(rng, ['ordinat', 'apsis']); const ys = [m * p + n, m * q + n]; const right = ask === 'ordinat' ? ys[0] + ys[1] : p * q;
        return quiz(rng, {
          stem: `$y = ${P}$ parabolü ile $y = ${L}$ doğrusu iki noktada kesişiyor. Bu noktaların **${ask === 'ordinat' ? 'ordinatları toplamı' : 'apsisleri çarpımı'}** kaçtır?`, right,
          wrong: [[ask === 'ordinat' ? p + q : ys[0] * ys[1], ask === 'ordinat' ? 'Bu, apsisler toplamı.' : 'Bu, ordinatlar çarpımı.'], [ask === 'ordinat' ? ys[1] : p + q, ask === 'ordinat' ? 'Yalnız bir noktanın ordinatı.' : 'Bu, apsisler toplamı.'], [-right, null], [right + m, null], [right - 2, null]],
          first: 'İki $y$’yi eşitle.', solution: [`$${poly([c - n, b - m, 1])} = 0$; $x = ${p}$ ve $x = ${q}$.`, ask === 'ordinat' ? `Doğruda yerine koy: ordinatlar $${ys[0]}$ ve $${ys[1]}$; toplam $${right}$.` : `Kökler çarpımı $${right}$.`], data: { P, L, ask },
        });
      },
    },
    {
      id: 'toplam-carpim', short: 'Toplam ve çarpım', title: 'İki sayıyı toplamından ve çarpımından tanı',
      scene: 'dikdortgen', setup: { soru: 0, x: 1 },
      wonder: {
        say: '$x + y = 7$ ve $x \\cdot y = 12$ sisteminin gerçel sayılarda çözümleri aranıyor.',
        ask: 'Kaç tane $(x, y)$ sıralı ikilisi vardır?',
        options: ['1', '2', 'Sonsuz çoklukta'], answer: 1,
        why: '$(3, 4)$ ve $(4, 3)$: aynı iki sayı, ama ikili olarak farklı. Dikdörtgeni yan çevirmek gibi.',
      },
      mission: {
        say: 'Kenarlar toplamı sabit. $x$’i değiştir, alanı hedefe getir.',
        goals: [{ text: 'Toplam 7, çarpım **12** olsun.', done: (s) => s.soru === 0 && s.x * (7 - s.x) === 12 }, { text: 'Toplam 10, çarpım **21** olsun.', done: (s) => s.soru === 1 && s.x * (10 - s.x) === 21 }],
        hints: ['Kenarlar yaklaştıkça alan büyür: 1 · 6, 2 · 5, …', '21’in toplamı 10 olan çarpanları.'],
        sample: { soru: 1, x: 3 },
      },
      story: [
        { say: '$x + y = 7$: kenarlardan birini seçince öbürü belli, $y = 7 - x$.', set: { soru: 0, x: 1 } },
        { say: '$x(7 - x) = 12$, yani $x^2 - 7x + 12 = 0$. Kökler 3 ve 4.', set: { x: 3 } },
        { say: '$x = 4$ alınca $y = 3$. İki çözüm birbirinin **yer değiştirmişi**.', set: { x: 4 } },
        { say: 'Sayıları bulmadan da ilerlenir: $x^2 + y^2 = (x + y)^2 - 2xy = 49 - 24 = 25$.', set: {} },
        { say: 'Toplam 8 iken alan en çok 16 olur. Çarpım 17 istenirse $\\Delta = 64 - 68 < 0$: gerçel çözüm yok.', set: { soru: 2, x: 4 } },
      ],
      rule: '$x + y = S$ ve $xy = P$ ise $x$ ile $y$, $t^2 - St + P = 0$ denkleminin kökleridir.\n\n- $x^2 + y^2 = S^2 - 2P$\n- $(x - y)^2 = S^2 - 4P$\n- $x^2y^2 = (xy)^2$: $xy$’yi **tek harf** gibi düşünmek çoğu zaman yeter.',
      hook: { icon: '📐', cue: '$x + y$ ve $xy$ biliniyorsa ne yapılır?', line: 'Çevre ile alan, dikdörtgeni ele verir.', means: 'Toplam çevrenin yarısı, çarpım alandır. İkisi verilince kenarlar bir ikinci dereceden denklemin kökleri olarak bulunur; yan çevirmek ikinci çözümü verir.' },
      check: (rng) => {
        const kind = pick(rng, ['fark', 'kare', 'carp', 'eksi']); const [x, y] = until(rng, () => [int(rng, 2, 11), int(rng, 1, 9)], ([a, b]) => a > b); const [S, P, D, K] = [x + y, x * y, x - y, x * x + y * y];
        const set = { fark: { eqs: [`x + y = ${S}`, `x \\cdot y = ${P}`], ask: 'x - y', right: D, note: 'x > y', wrong: [[S, null], [D * D, 'Bu $(x - y)^2$; kökünü al.'], [S - P > 0 ? S - P : P - S, null]], sol: [`$(x - y)^2 = (x + y)^2 - 4xy = ${S * S} - ${4 * P} = ${D * D}$.`, `$x > y$ olduğundan $x - y = ${D}$.`], first: '$(x - y)^2 = (x + y)^2 - 4xy$.' },
          kare: { eqs: [`x + y = ${S}`, `x \\cdot y = ${P}`], ask: 'x^2 + y^2', right: K, wrong: [[S * S, '$2xy$ çıkarılmadı.'], [S * S - P, '$2xy$ çıkarılmalı.'], [S * S + 2 * P, 'İşaret: $2xy$ çıkarılır.']], sol: [`$x^2 + y^2 = (x + y)^2 - 2xy = ${S * S} - ${2 * P} = ${K}$.`], first: '$(x + y)^2$’yi aç.' },
          carp: { eqs: [`x + y = ${S}`, `x^2 + y^2 = ${K}`], ask: 'x \\cdot y', right: P, wrong: [[2 * P, 'Bu $2xy$.'], [S * S - K + S, null], [K - S, null]], sol: [`$2xy = (x + y)^2 - (x^2 + y^2) = ${S * S} - ${K} = ${2 * P}$.`, `$xy = ${P}$.`], first: '$(x + y)^2 = x^2 + y^2 + 2xy$.' },
          eksi: { eqs: [`x - y = ${D}`, `x \\cdot y = ${P}`], ask: 'x + y', right: S, note: 'pozitif', wrong: [[S * S, 'Bu $(x + y)^2$; kökünü al.'], [D + P, null], [K, 'Bu $x^2 + y^2$.']], sol: [`$(x + y)^2 = (x - y)^2 + 4xy = ${D * D} + ${4 * P} = ${S * S}$.`, `$x$ ve $y$ pozitif: $x + y = ${S}$.`], first: '$(x + y)^2 = (x - y)^2 + 4xy$.' } }[kind];
        return quiz(rng, { stem: set.note === 'pozitif' ? '$x$ ve $y$ pozitif gerçel sayılar olmak üzere,' : set.note ? '$x > y$ olmak üzere,' : '$x$ ve $y$ gerçel sayılar olmak üzere,', lines: set.eqs.map(wrap), ask: `olduğuna göre $${set.ask}$ kaçtır?`, right: set.right, valid: (v) => v > 0, wrong: set.wrong, first: set.first, solution: set.sol, data: { eqs: set.eqs, ask: set.ask, note: set.note } });
      },
    },
    {
      id: 'yok-et', short: 'Yok etme', title: 'x² bir paket, y² bir paket',
      scene: 'yoket', setup: { k1: 1, k2: 1 },
      wonder: {
        say: '$x^2 + 2y^2 = 17$ ve $3x^2 + y^2 = 31$. Dereceler 2.',
        ask: 'Bu sistem hangi yolla en kısa çözülür?',
        options: ['$x$’i $y$ türünden köklü ifadeyle yazmak', '$x^2$ ve $y^2$’yi iki bilinmeyen gibi görüp yok etmek', 'Deneyerek'], answer: 1,
        why: '$x$ ve $y$ hep **kareleriyle** görünüyor. $x^2$ yerine $A$, $y^2$ yerine $B$ koyarsan elinde doğrusal sistem kalır.',
      },
      mission: {
        say: 'Satırları kaçla çarpacağını seç; en alttaki satır ikisinin toplamı.',
        goals: [{ text: '$x^2$’leri yok et.', done: (s) => mix(s)[0] === 0 && mix(s)[1] !== 0 }, { text: '$y^2$’leri yok et.', done: (s) => mix(s)[1] === 0 && mix(s)[0] !== 0 }],
        hints: ['Üst satırda 1, altta 3 tane $x^2$ var: 3 ile −1.', 'Üstte 2, altta 1 tane $y^2$ var: 1 ile −2.'],
        sample: { k1: 1, k2: -2 },
      },
      story: [
        { say: 'İki denklemi olduğu gibi toplamak hiçbir harfi yok etmez: $4x^2 + 3y^2 = 48$.', set: { k1: 1, k2: 1 } },
        { say: 'Üstü 3 ile, altı $-1$ ile çarp: $x^2$’ler götürüldü, $5y^2 = 20$.', set: { k1: 3, k2: -1 } },
        { say: '$y^2 = 4$. Üst denklemde yerine koy: $x^2 = 17 - 8 = 9$.', set: {} },
        { say: 'Başka çift de olur: 1 ile $-2$, $y^2$’leri siler. Sonuç aynı.', set: { k1: 1, k2: -2 } },
        { say: '$x = \\pm 3$ ve $y = \\pm 2$: işaretler serbestse **dört** ikili var. “Pozitif” denirse yalnız $(3, 2)$.', set: {} },
      ],
      rule: 'Bilinmeyenler hep $x^2$ ve $y^2$ olarak görünüyorsa onları tek harf say, doğrusal sistem gibi yok et.\n\n- Oran soruluyorsa ($\\dfrac{y}{x}$ gibi) sayıları değil, **sabitleri** yok et.\n- $x^2 = 9$ iki değer verir: $\\pm 3$. Koşulu oku.',
      hook: { icon: '📦', cue: '$x^2$ ve $y^2$’li sistemde ilk hamle ne?', line: 'Kareyi pakete koy, paketi yok et.', means: 'Paketin içini açmadan (kök almadan) önce satırları birleştir. Tek paket kalınca içine bakarsın.' },
      check: (rng) => {
        const [x, y, a, b, c, d] = until(rng, () => [int(rng, 1, 6), int(rng, 1, 6), int(rng, 1, 4), int(rng, 1, 4), int(rng, 1, 4), pick(rng, [-3, -2, -1, 1, 2, 3])], ([u, v, e, f, g, h]) => u !== v && e * h - f * g !== 0 && gcd(e, f) === 1 && gcd(g, Math.abs(h)) === 1); const [A, B] = [a * x * x + b * y * y, c * x * x + d * y * y]; const ask = pick(rng, ['x + y', 'x \\cdot y', 'x^2 + y^2']); const val = { 'x + y': x + y, 'x \\cdot y': x * y, 'x^2 + y^2': x * x + y * y }[ask]; const eqs = [row(a, 'x^2', b, 'y^2', A), row(c, 'x^2', d, 'y^2', B)]; const [k1, k2] = kill(b, d);
        return quiz(rng, {
          stem: '$x$ ve $y$ pozitif gerçel sayılar olmak üzere,', lines: eqs.map(wrap), ask: `olduğuna göre $${ask}$ kaçtır?`, right: val, valid: (v) => v > 0,
          wrong: [[ask === 'x^2 + y^2' ? x + y : x * x + y * y, ask === 'x^2 + y^2' ? 'Bu $x + y$.' : 'Bu $x^2 + y^2$; kök almayı unuttun.'], [ask === 'x \\cdot y' ? x * x * y * y : x * y, ask === 'x \\cdot y' ? 'Bu $x^2y^2$; kökünü al.' : 'Bu $x \\cdot y$.'], [ask === 'x + y' ? null : x + y, null], [val + 2, null], [val - 1, null], [val + 3, null]],
          first: '$x^2$ ve $y^2$’yi iki bilinmeyen gibi düşün.', solution: [`${recipe([k1, k2])}: $y^2$’ler gider, $${coef(k1 * a + k2 * c, 'x^2')} = ${k1 * A + k2 * B}$.`, `$x^2 = ${x * x}$; yerine koyunca $y^2 = ${y * y}$.`, `$x = ${x}$, $y = ${y}$; $${ask} = ${val}$.`], data: { eqs, ask },
        });
      },
    },
    {
      id: 'ortak', short: 'Eşitsizlik sistemi', title: 'Ortak çözüm, üst üste gelen yer',
      scene: 'ortak', setup: { r: 0, t: 2, yon: '\\ge' },
      wonder: {
        say: 'Birinci eşitsizliğin çözümü $[-3, 5]$, ikincisinin çözümü $(-\\infty, 0] \\cup [2, \\infty)$.',
        ask: 'Sistemin çözümü nedir?',
        options: ['İki kümenin birleşimi', 'İki kümenin kesişimi', 'Uzunluğu büyük olan'], answer: 1,
        why: 'Sistemde iki koşul **birlikte** sağlanır. İkisinde de bulunan sayılar: $[-3, 0] \\cup [2, 5]$.',
      },
      mission: {
        say: 'Mavi şerit sabit. Kırmızı eşitsizliğin köklerini $r$ ve $t$ ile taşı.',
        goals: [{ text: 'Ortak çözüm $[-3, -1] \\cup [4, 5]$ olsun.', done: (s) => s.yon === '\\ge' && s.r === -1 && s.t === 4 }, { text: 'Ortak çözüm yalnız **iki sayı** olsun.', done: (s) => s.yon === '\\ge' && s.r === -3 && s.t === 5 }],
        hints: ['Kırmızı şeridin boşluğu −1 ile 4 arasında olmalı.', 'Kırmızı boşluk mavi şeridin tamamını kaplasın; yalnız uçlar değsin.'],
        sample: { r: -3, t: 5, yon: '\\ge' },
      },
      story: [
        { say: 'Birinci: $(x + 3)(x - 5) \\le 0$. Köklerin arası.', set: { r: 0, t: 2, yon: '\\ge' } },
        { say: 'İkinci: $x(x - 2) \\ge 0$. Köklerin dışı.', set: {} },
        { say: 'Ortak çözüm, iki şeridin **birden** dolu olduğu yer: $[-3, 0] \\cup [2, 5]$.', set: {} },
        { say: 'Uçlara tek tek bak: 0 ikisinde de dahil. Biri dışlarsa ortak çözüm de dışlar.', set: { r: -1, t: 3 } },
        { say: 'İkinci eşitsizlik $\\le$ olsaydı köklerin arası kalırdı: $[-1, 3]$.', set: { yon: '\\le' } },
      ],
      rule: 'Eşitsizlik sisteminde:\n\n1. Her eşitsizliği **ayrı** çöz.\n2. Çözümleri aynı sayı doğrusunda alt alta çiz.\n3. Hepsinin dolu olduğu yeri al (kesişim).\n4. Bir uç, ancak her satırda dahilse dahildir.',
      hook: { icon: '🥪', cue: 'Eşitsizlik sisteminde ortak çözüm nasıl okunur?', line: 'Şeritleri üst üste koy, hepsinin dolu olduğu yeri kes.', means: '“Sistem” sözü “hem o hem bu” demektir. Bir satırda boş kalan yer, bütün sistem için boştur.' },
      check: (rng) => {
        const [p, q, r, t] = until(rng, () => [int(rng, -6, 3), int(rng, -2, 8), int(rng, -7, 6), int(rng, -5, 9)], (l) => l[0] < l[1] && l[2] < l[3] && new Set(l).size === 4); const [e1, e2] = [pick(rng, ['<', '\\le']), pick(rng, ['>', '\\ge', '>', '\\ge', '<', '\\le'])]; const A = solve({ roots: [[p, 1], [q, 1]], rel: e1 }).runs; const B = solve({ roots: [[r, 1], [t, 1]], rel: e2 }).runs; const right = setTex(common(A, B)); const swap = (runs) => runs.map(([lo, hi, l, h]) => [lo, hi, Number.isFinite(lo) ? 1 - l : l, Number.isFinite(hi) ? 1 - h : h]);
        return quiz(rng, {
          stem: 'Gerçel sayılarda,', lines: [`$${quad(p, q)} ${e1} 0$`, `$${quad(r, t)} ${e2} 0$`], ask: 'eşitsizlik sisteminin çözüm kümesi aşağıdakilerden hangisidir?', right: wrap(right),
          wrong: [[setTex(A), 'Yalnız birinci eşitsizliğin çözümü.'], [setTex(B), 'Yalnız ikinci eşitsizliğin çözümü.'], [setTex(swap(common(A, B))), 'Uçların dahil olup olmadığını kontrol et.'], [setTex(common(A, solve({ roots: [[r, 1], [t, 1]], rel: FLIP[e2] }).runs)), 'İkinci eşitsizliğin yönü ters alınmış.'], ['\\varnothing', null], [setTex([[Math.min(p, r), Math.max(q, t), 0, 0]]), null]].map(([v, note]) => [wrap(v), note]),
          first: 'İki eşitsizliği ayrı ayrı çöz.', solution: [`Birinci: $${setTex(A)}$.`, `İkinci: $${setTex(B)}$.`, `Ortak: $${right}$.`], data: { eqs: [`${quad(p, q)} ${e1} 0`, `${quad(r, t)} ${e2} 0`] },
        });
      },
    },
    {
      id: 'bolge', short: 'Düzlemde bölge', title: 'Nokta iki sınavı da geçmeli',
      scene: 'bolge', setup: { x: 4, y: -2, boya: 0 },
      wonder: {
        say: 'Koşullar: $y \\ge x^2 - 4$ ve $y \\le x + 2$.',
        ask: '$(0, 0)$ noktası bu bölgede midir?',
        options: ['Evet', 'Hayır, yalnız birinciyi sağlar', 'Hayır, yalnız ikinciyi sağlar'], answer: 0,
        why: '$0 \\ge -4$ doğru, $0 \\le 2$ doğru. Bir nokta denemek, bölgenin hangi yanda olduğunu da gösterir.',
      },
      mission: {
        say: 'Noktayı sürükle; iki ışığa bak.',
        goals: [{ text: 'Yalnız **birinci** koşulu sağlayan bir nokta bul.', done: (s) => above(s.x, s.y) && !below(s.x, s.y) }, { text: 'İki koşulu da sağlayan ve $x$ ekseninin **altında** olan bir nokta bul.', done: (s) => above(s.x, s.y) && below(s.x, s.y) && s.y < 0 }],
        hints: ['Parabolün içinde ama doğrunun üstünde bir yer.', 'Parabolün dibine doğru in: örneğin $x = 0$.'],
        sample: { x: 0, y: -2, boya: 0 },
      },
      story: [
        { say: '$y = x^2 - 4$ düzlemi ikiye ayırır. $y \\ge$ dendiği için parabolün **üstü** (iç kısmı).', set: { x: 0, y: 4, boya: 1 } },
        { say: '$y \\le x + 2$: doğrunun **altı**.', set: { x: 4, y: -2, boya: 2 } },
        { say: 'İki boyanın üst üste geldiği yer sistemin çözümü.', set: { x: 0, y: 0, boya: 3 } },
        { say: 'Bölgenin köşeleri kesişim noktaları: $x^2 - 4 = x + 2$, $x = -2$ ve $x = 3$.', set: { x: 3, y: 5 } },
        { say: 'Sınır $\\ge$, $\\le$ ile **dahil**. $>$ ya da $<$ olsaydı sınır kesikli çizilir, üstündeki noktalar sayılmazdı.', set: { x: -2, y: 0 } },
      ],
      rule: '- $y > f(x)$: grafiğin **üstü**; $y < f(x)$: grafiğin **altı**.\n- $\\le$, $\\ge$ varsa sınır dahil (düz çizgi); $<$, $>$ varsa hariç (kesikli).\n- Emin değilsen sınırda olmayan bir nokta dene, en kolayı $(0, 0)$.\n- Sistem: bölgelerin ortak parçası.',
      hook: { icon: '🎯', cue: 'Hangi yan boyanacak, nasıl anlarsın?', line: 'Orijini at, tutuyorsa o yanı boya.', means: 'Bir bölgenin içinden tek nokta denemek yeter; aynı yandaki bütün noktalar aynı sonucu verir. $(0, 0)$ hesabı en kolay noktadır.' },
      check: (rng) => {
        const [c, m, n] = until(rng, () => [int(rng, -5, 1), int(rng, -2, 2), int(rng, 0, 6)], ([u, v, w]) => v * v - 4 * (u - w) >= 9); const [s1, s2] = [pick(rng, ['>', '\\ge']), pick(rng, ['<', '\\le'])]; const f = poly([c, 0, 1]); const g = line(m, n); const up = (x, y) => (s1 === '>' ? y > x * x + c : y >= x * x + c); const down = (x, y) => (s2 === '<' ? y < m * x + n : y <= m * x + n); const lines = [`$y ${s1} ${f}$`, `$y ${s2} ${g}$`]; const data = { eqs: [`y ${s1} ${f}`, `y ${s2} ${g}`] };
        if (rng() < 0.35) {
          const cols = range(-8, 8).map((x) => [x, Math.max(0, m * x + n - (s2 === '<' ? 1 : 0) - (x * x + c + (s1 === '>' ? 1 : 0)) + 1)]).filter(([, k]) => k > 0); const total = cols.reduce((a, [, k]) => a + k, 0); const other = range(-8, 8).reduce((a, x) => a + Math.max(0, m * x + n - (s2 === '<' ? 0 : 1) - (x * x + c + (s1 === '>' ? 0 : 1)) + 1), 0);
          return quiz(rng, { stem: '$x$ ve $y$ **tam sayı** olmak üzere,', lines, ask: 'sistemini sağlayan kaç farklı $(x, y)$ ikilisi vardır?', right: total, valid: (v) => v > 0, wrong: [[other, 'Sınırların dahil olup olmadığını kontrol et.'], [cols.length, 'Bu, uygun $x$ değerlerinin sayısı; her biri için $y$’leri de say.'], [total + cols.length, null], [total - 2, null], [total + 3, null]], first: 'Her $x$ tam sayısı için uygun $y$’leri say.', solution: [`Uygun $x$ değerleri: ${cols.map(([x, k]) => `$x = ${x}$ için ${k}`).join('; ')}.`, `Toplam ${total}.`], data: { ...data, count: true } });
        }
        const all = range(-4, 4).flatMap((x) => range(-6, 9).map((y) => [x, y])); const good = pick(rng, all.filter(([x, y]) => up(x, y) && down(x, y))); const only1 = shuffle(rng, all.filter(([x, y]) => up(x, y) && !down(x, y))); const only2 = shuffle(rng, all.filter(([x, y]) => !up(x, y) && down(x, y))); const pt = ([x, y]) => `$(${x}, ${y})$`;
        return quiz(rng, { stem: 'Dik koordinat düzleminde,', lines, ask: 'eşitsizlik sistemini aşağıdaki noktalardan hangisi sağlar?', right: pt(good), wrong: [[only1[0], 1], [only2[0], 2], [only1[1], 1], [only2[1], 2]].map(([v, k]) => [pt(v), k === 1 ? 'İkinci koşulu sağlamıyor.' : 'Birinci koşulu sağlamıyor.']), first: 'Her noktayı iki koşulda da dene.', solution: [`$x = ${good[0]}$, $y = ${good[1]}$: birinci koşulda sağ taraf $${good[0] ** 2 + c}$, ikincide $${m * good[0] + n}$.`, 'İki koşul da doğru.'], data });
      },
    },
  ],
  patterns: [
    {
      id: 'kac-ortak', title: 'Kesişmiyor, teğet, iki noktada kesiyor', exam: 'AYT',
      see: '“$y = x^2 - 4x + n$ parabolü ile $y = 2x - 1$ doğrusunun ortak noktası olmadığına göre $n$ en az kaçtır?”',
      move: 'Eşitle, bir yana topla; “yok”, “bir”, “iki” sözünü $\\Delta < 0$, $= 0$, $> 0$ diye çevir.',
      trap: '$n$’nin işaretini taşırken karıştırmak; eşitsizlikte uç değeri dahil saymak.',
      make: (rng) => {
        const [b, m, d] = until(rng, () => [int(rng, -6, 6), int(rng, -4, 4), int(rng, -6, 6)], ([u, v]) => u - v !== 0 && u && v); const none = rng() < 0.5; const e = (b - m) ** 2 / 4 + d; const right = none ? Math.floor(e) + 1 : Math.ceil(e) - 1; const [P, L] = [`x^2 ${term(b, 'x')} + n`, line(m, d)]; const free = d ? `n ${signed(-d)}` : 'n';
        return quiz(rng, {
          stem: `$n$ bir tam sayı olmak üzere, $y = ${P}$ parabolü ile $y = ${L}$ doğrusu ${none ? '**kesişmediğine**' : '**iki farklı noktada** kesiştiğine'} göre, $n$ en ${none ? 'az' : 'çok'} kaçtır?`, right,
          wrong: [[Number.isInteger(e) ? e : none ? right - 1 : right + 1, Number.isInteger(e) ? 'Bu değerde $\\Delta = 0$: doğru teğet olur.' : 'Bu değerde koşul bozulur; sınırı kontrol et.'], [none ? Math.floor(e - d) + 1 : Math.ceil(e - d) - 1, d ? 'Doğrunun sabit terimi taşınmamış.' : null], [none ? Math.floor(e - 2 * d) + 1 : Math.ceil(e - 2 * d) - 1, d ? 'Sabit terimin işareti ters taşınmış.' : null], [right + 2, null], [right - 2, null], [right + 4, null]],
          first: `Eşitle; $\\Delta ${none ? '<' : '>'} 0$ yaz.`, solution: [`$x^2 ${term(b - m, 'x')} + ${free} = 0$.`, `$\\Delta = ${(b - m) ** 2} - 4${d ? `(${free})` : 'n'} ${none ? '<' : '>'} 0$: $n ${none ? '>' : '<'} ${tex(e)}$.`, `Aranan tam sayı $${right}$.`], data: { P, L, none },
        });
      },
    },
    {
      id: 'oran', title: 'Sayıyı değil, oranı bul', exam: 'AYT',
      see: '“$-2x^2 + y^2 = 2a$ ve $3x^2 - 2y^2 = -6a$ olduğuna göre $\\dfrac{y}{x}$ kaçtır?”',
      move: '$a$’yı yok et: denklemleri $a$’lar götürülecek biçimde birleştir, $y^2$’yi $x^2$ cinsinden yaz.',
      trap: '$x$, $y$ ve $a$’yı ayrı ayrı bulmaya çalışmak; üç bilinmeyen, iki denklem var.',
      make: (rng) => {
        const [r, a, b, c, d] = until(rng, () => [pick(rng, [2, 3, 4, 5, 6, 9]), int(rng, -4, 4), int(rng, -3, 3), int(rng, -4, 4), int(rng, -3, 3)], ([k, e, f, g, h]) => e && f && g && h && e * h - f * g !== 0 && e + f * k !== 0 && g + h * k !== 0 && Math.abs(e + f * k) < 13 && Math.abs(g + h * k) < 13 && gcd(Math.abs(e), Math.abs(f)) === 1 && gcd(Math.abs(g), Math.abs(h)) === 1); const [A, B] = [a + b * r, c + d * r]; const root = (v) => (Number.isInteger(Math.sqrt(v)) ? `$${Math.sqrt(v)}$` : `$\\sqrt{${v}}$`); const eqs = [`${row(a, 'x^2', b, 'y^2', coef(A, 'a'))}`, `${row(c, 'x^2', d, 'y^2', coef(B, 'a'))}`];
        const others = shuffle(rng, [2, 3, 4, 5, 6, 9].filter((v) => v !== r)); const [k1, k2] = kill(A, B);
        return quiz(rng, { stem: '$a$, $x$ ve $y$ pozitif gerçel sayıları için', lines: eqs.map(wrap), ask: 'olduğuna göre $\\dfrac{y}{x}$ oranı kaçtır?', right: root(r), wrong: [[r === 4 || r === 9 ? `$${r}$` : `$\\dfrac{1}{\\sqrt{${r}}}$`, r === 4 || r === 9 ? 'Bu $\\dfrac{y^2}{x^2}$; kökünü al.' : 'Ters oran: $\\dfrac{x}{y}$.'], ...others.map((k) => [root(k), null])], first: '$a$’yı yok et.', solution: [`${recipe([k1, k2])}: $a$’lar gider.`, `$${row(k1 * a + k2 * c, 'x^2', k1 * b + k2 * d, 'y^2', 0)}$: $\\dfrac{y^2}{x^2} = ${r}$.`, `$\\dfrac{y}{x} = ${root(r).slice(1, -1)}$.`], data: { eqs } });
      },
    },
    {
      id: 'ortak-carpan', title: 'x² + xy ve y² + xy', exam: 'AYT',
      see: '“$x^2 + xy = 28$ ve $y^2 + xy = 21$ ise pozitif $x + y$ kaçtır?”',
      move: 'Ortak çarpana al: $x(x + y) = 28$ ve $y(x + y) = 21$. Topla: $(x + y)^2$; böl: $\\dfrac{x}{y}$.',
      trap: 'Bir denklemden $y$’yi çekip öbürüne koymak: dördüncü dereceden denklem çıkar.',
      make: (rng) => {
        const [x, y] = until(rng, () => [int(rng, 1, 8), int(rng, 1, 8)], ([a, b]) => a !== b); const s = rng() < 0.65 ? 1 : -1; const [A, B] = s > 0 ? [x * (x + y), y * (x + y)] : x > y ? [x * (x - y), y * (x - y)] : [x * (x - y), y * (x - y)]; const ask = s > 0 ? pick(rng, ['x + y', 'x', 'y']) : 'x - y';
        if (s > 0) { const val = { 'x + y': x + y, x, y }[ask]; const eqs = [`x^2 + xy = ${A}`, `y^2 + xy = ${B}`]; return quiz(rng, { stem: '$x$ ve $y$ pozitif gerçel sayılar olmak üzere,', lines: eqs.map(wrap), ask: `olduğuna göre $${ask}$ kaçtır?`, right: val, valid: (v) => v > 0, wrong: [[A + B, 'Bu $(x + y)^2$; kökünü al.'], [ask === 'x + y' ? Math.abs(x - y) : x + y, ask === 'x + y' ? 'Bu $x$ ile $y$ arasındaki fark.' : 'Bu $x + y$.'], [ask === 'x' ? y : x, ask === 'x + y' ? 'Bu yalnız $x$.' : `Bu $${ask === 'x' ? 'y' : 'x'}$.`], [val + 2, null], [val + 4, null]], first: 'Denklemleri topla.', solution: [`$(x + y)^2 = ${A} + ${B} = ${A + B}$: $x + y = ${x + y}$.`, ...(ask === 'x + y' ? [] : [`$${ask}(x + y) = ${ask === 'x' ? A : B}$: $${ask} = ${val}$.`])], data: { eqs, ask } }); }
        const eqs = [`x^2 - xy = ${A}`, `xy - y^2 = ${B}`]; const D = Math.abs(x - y); return quiz(rng, { stem: '$x$ ve $y$ pozitif gerçel sayılar olmak üzere,', lines: eqs.map(wrap), ask: 'olduğuna göre $|x - y|$ kaçtır?', right: D, valid: (v) => v > 0, wrong: [[D * D, 'Bu $(x - y)^2$; kökünü al.'], [Math.abs(A + B), 'Denklemler toplanmış; bu $x^2 - y^2$.'], [x + y, 'Bu $x + y$.'], [D + 2, null], [D + 3, null]], first: 'Denklemleri taraf tarafa çıkar.', solution: [`$x^2 - xy - (xy - y^2) = x^2 - 2xy + y^2 = ${A} - ${B < 0 ? `(${B})` : B} = ${D * D}$.`, `$(x - y)^2 = ${D * D}$: $|x - y| = ${D}$.`], data: { eqs, ask: '|x - y|' } });
      },
    },
    {
      id: 'ic-ice', title: 'İç içe iki aralık', exam: 'AYT',
      see: '“$(x - a)(x + 2a) < 0$ ve $(x - b)(x + 2b) > 0$ sisteminde 16 tam sayı var, $a + b = 8$.”',
      move: 'Birinci **arası**, ikinci **dışı**: büyük aralıktan küçüğü çıkar, tam sayıları iki yanda ayrı say.',
      trap: 'Küçük aralığın uçlarını unutmak: $>$ istendiği için uçlar da çözüm değildir.',
      make: (rng) => {
        const k = pick(rng, [1, 2, 3]); const [a, b] = until(rng, () => [int(rng, 3, 9), int(rng, 1, 7)], ([u, v]) => u > v + 1); const eq = rng() < 0.35; const count = ints(common(solve({ roots: [[a, 1], [-k * a, 1]], rel: '<' }).runs, solve({ roots: [[b, 1], [-k * b, 1]], rel: eq ? '\\ge' : '>' }).runs)).length; const F = (v, c) => `(x - ${c})(x + ${v === 1 ? c : `${v}${c}`})`;
        if (rng() < 0.45) {
          const lines = [`$${F(k, 'a')} < 0$`, `$${F(k, 'b')} ${eq ? '\\ge' : '>'} 0$`]; const S = a + b;
          return quiz(rng, { stem: '$a$ ve $b$ pozitif tam sayılar olmak üzere,', lines, ask: `eşitsizlik sistemi veriliyor. $a + b = ${S}$ ve sistemin çözüm kümesinde ${count} tam sayı olduğuna göre, $a \\cdot b$ kaçtır?`, right: a * b, valid: (v) => v > 0, wrong: [[(a - 1) * (b + 1), 'Tam sayı sayısını yeniden say.'], [(a + 1) * (b - 1), null], [a - b, 'Bu $a - b$.'], [a * b + 3, null], [a * b + 5, null]], first: 'Çözüm boş olmadığından $a > b$; iki yanı ayrı say.', solution: [`Sağda $b$ ile $a$ arası, solda $${k === 1 ? '-a' : `-${k}a`}$ ile $${k === 1 ? '-b' : `-${k}b`}$ arası.`, `Tam sayı sayısı $${eq ? `(a - b) + ${k === 1 ? '' : k}(a - b)` : `(a - b - 1) + (${k === 1 ? 'a - b' : `${k}a - ${k}b`} - 1)`} = ${count}$: $a - b = ${a - b}$.`, `$a = ${a}$, $b = ${b}$; çarpım ${a * b}.`], data: { k, S, count, eq } });
        }
        const [r1, r2] = [quad(-k * a, a), quad(-k * b, b)]; const lines = [`$${r1} < 0$`, `$${r2} ${eq ? '\\ge' : '>'} 0$`];
        return quiz(rng, { stem: 'Gerçel sayılarda,', lines, ask: 'eşitsizlik sistemini sağlayan kaç farklı $x$ tam sayısı vardır?', right: count, valid: (v) => v > 0, wrong: [[count + (eq ? -2 : 2), eq ? 'İkinci eşitsizlikte uçlar dahil.' : 'İkinci eşitsizliğin kökleri dahil değil.'], [(k + 1) * a - 1, 'Yalnız birinci eşitsizlik sayılmış.'], [ints(common(solve({ roots: [[a, 1], [-k * a, 1]], rel: '<' }).runs, solve({ roots: [[b, 1]], rel: eq ? '\\ge' : '>' }).runs)).length, 'Yalnız sağ yan sayılmış.'], [count + 1, null], [count - 1, null]], first: 'Birinci arası, ikinci dışı.', solution: [`Birinci: $(${-k * a}, ${a})$. İkinci: $${setTex(solve({ roots: [[b, 1], [-k * b, 1]], rel: eq ? '\\ge' : '>' }).runs)}$.`, `Ortak tam sayılar iki yanda toplam ${count} tane.`], data: { eqs: [`${r1} < 0`, `${r2} ${eq ? '\\ge' : '>'} 0`] } });
      },
    },
    {
      id: 'grafik-sistem', title: 'Grafikten iki koşul', exam: 'AYT',
      see: 'İki parabol çizilmiş; “$f(x) < 0$ ve $g(x) > 0$ sisteminin çözüm kümesi”.',
      move: 'Her fonksiyon için eksenin üstünde/altında olduğu aralığı yaz, sonra kesiştir.',
      trap: '$f(x) < g(x)$ sorusuyla karıştırmak. Burada her grafik **eksene** göre okunur.',
      make: (rng) => {
        const [p, q, r, t, a, b] = until(rng, () => [int(rng, -5, 2), int(rng, -1, 6), int(rng, -5, 2), int(rng, -1, 6), pick(rng, [1, -1]), pick(rng, [1, -1])], (l) => l[1] - l[0] >= 2 && l[3] - l[2] >= 2 && new Set(l.slice(0, 4)).size === 4 && l[4] !== l[5]); const [e1, e2] = [pick(rng, ['<', '>']), pick(rng, ['<', '>'])]; const F = solve({ roots: [[p, 1], [q, 1]], a, rel: e1 }).runs; const G = solve({ roots: [[r, 1], [t, 1]], a: b, rel: e2 }).runs; const right = setTex(common(F, G)); const curve = (u, v, s, h) => (x) => (s * h * (x - u) * (x - v)) / (((v - u) / 2) ** 2); const [f, g] = [curve(p, q, a, 3.4), curve(r, t, b, 2.6)]; const box = { x: [Math.min(p, r) - 1.5, Math.max(q, t) + 1.5], y: [-4.5, 4.5], height: 260 };
        const turn = (e) => (e === '<' ? '>' : '<'); const alt = (x, y) => setTex(common(solve({ roots: [[p, 1], [q, 1]], a, rel: x }).runs, solve({ roots: [[r, 1], [t, 1]], a: b, rel: y }).runs));
        return quiz(rng, {
          stem: `Şekilde $f$ ve $g$ parabolleri verilmiştir. Buna göre $f(x) ${e1} 0$ ve $g(x) ${e2} 0$ eşitsizlik sisteminin çözüm kümesi aşağıdakilerden hangisidir?`, right: wrap(right),
          wrong: [[setTex(F), 'Yalnız $f$’nin koşulu.'], [setTex(G), 'Yalnız $g$’nin koşulu.'], [alt(turn(e1), e2), '$f$ için yanlış yan alınmış.'], [alt(e1, turn(e2)), '$g$ için yanlış yan alınmış.'], [alt(turn(e1), turn(e2)), null], ['\\varnothing', null]].map(([v, note]) => [wrap(v), note]),
          figure: { ...box, xTickStep: 1, yTickStep: 2, xLabel: 'x', yLabel: 'y', items: [{ type: 'fn', f, color: 'blue', width: 3 }, { type: 'fn', f: g, color: 'red', width: 3 }, ...curveNames([{ h: f, text: 'f', color: 'blue' }, { h: g, text: 'g', color: 'red' }], box)], ariaLabel: `f: kökleri ${say(p)} ve ${say(q)}, kolları ${a > 0 ? 'yukarı' : 'aşağı'}; g: kökleri ${say(r)} ve ${say(t)}, kolları ${b > 0 ? 'yukarı' : 'aşağı'}` },
          first: 'Her grafiği ayrı ayrı eksene göre oku.', solution: [`$f(x) ${e1} 0$: $${setTex(F)}$.`, `$g(x) ${e2} 0$: $${setTex(G)}$.`, `Ortak: $${right}$.`], data: { f: [a, p, q], g: [b, r, t], e1, e2 },
        });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0084', stop: 'kesisim', first: 'İki teğetlik, iki tane $\\Delta = 0$ demek.', steps: ['$x$ eksenine teğet: $x^2 + ax + b = 0$ için $a^2 = 4b$.', '$y = x$ doğrusuna teğet: $x^2 + (a - 1)x + b = 0$ için $(a - 1)^2 = 4b$.', '$a^2 = (a - 1)^2$: $a = \\dfrac{1}{2}$, $b = \\dfrac{1}{16}$.', '$a \\cdot b = \\dfrac{1}{32}$.'] },
    { code: 'AYT_Sayisal-0106', stop: 'toplam-carpim', first: '$xy = p$ de; $x^2$ ve $y^2$’yi $p$ ile yaz.', steps: ['$x^2 = 60 - 8p$ ve $y^2 = 3p - 15$.', '$x^2 \\cdot y^2 = p^2$: $(60 - 8p)(3p - 15) = p^2$.', '$25p^2 - 300p + 900 = 0$, yani $p^2 - 12p + 36 = 0$.', '$(p - 6)^2 = 0$: $xy = 6$.'] },
    { code: 'AYT_Sayisal-0100', stop: 'yok-et', first: '$x^2$ ve $y^2$’yi iki bilinmeyen gibi gör.', steps: ['İlk denklemi 2 ile çarp, ikinciyi çıkar: $5y^2 = 10$, $y^2 = 2$.', '$x^2 = 8 - 6 = 2$.', '$x^2y^2 = 4$ ve ikisi de pozitif: $xy = 2$.'] },
    { code: 'AYT_Sayisal-0108', stop: 'yok-et', first: '$a$’yı yok et: ilk denklemi 3 ile çarpıp topla.', steps: ['$-6x^2 + 3y^2 = 6a$ ile $3x^2 - 2y^2 = -6a$ toplanır: $-3x^2 + y^2 = 0$.', '$y^2 = 3x^2$; ikisi de pozitif: $\\dfrac{y}{x} = \\sqrt{3}$.'] },
    { code: 'AYT_Sayisal-0101', stop: 'ortak', first: 'Tablodaki noktalar kökler: bir satırın kökleri −2 ve 6, öbürünün −1 ve 4.', steps: ['Ortak çözüm iki şeridin kesişimi: biri $[-2, 6]$ (arası), öbürü $x \\le -1$ ya da $x \\ge 4$ (dışı).', 'Arası $\\ge 0$ olan: $ax^2 + bx + 12 = -(x + 2)(x - 6) = -x^2 + 4x + 12$.', 'Dışı $\\le 0$ olan: $cx^2 + dx + 24 = -6(x + 1)(x - 4) = -6x^2 + 18x + 24$.', '$-1 + 4 - 6 + 18 = 15$.'] },
    { code: 'AYT_Sayisal-0112', stop: 'ortak', first: 'İki eşitsizliği ayrı çöz, tam sayıları kesiştir.', steps: ['$(x - 4)(x + 3) < 0$: $-3 < x < 4$.', '$-(x - 2)(x - 6) > 0$: $2 < x < 6$.', 'Ortak tek tam sayı $a = 3$.', '$P(3) = -6$ ve $Q(3) = 3$; toplam $-3$.'] },
    { code: 'AYT_Sayisal-0107', first: 'İlki köklerin arası, ikincisi köklerin dışı; $a > b$ olmalı.', steps: ['Çözüm $(-2a, -2b) \\cup (b, a)$.', 'Tam sayılar: $(2a - 2b - 1) + (a - b - 1) = 3(a - b) - 2 = 16$.', '$a - b = 6$ ve $a + b = 8$: $a = 7$, $b = 1$. Çarpım 7.'] },
    { code: 'AYT_Sayisal-0098', first: 'Üç grafiğin işaretlerini −2, −1, 0, 1, 2 aralıklarına yaz.', steps: ['$(-2, 2)$’de $f$ negatif. $f \\cdot g > 0$ için $g$ de negatif: $(-2, -1)$ ya da $(1, 2)$.', '$g \\cdot h < 0$ ve $g$ negatif: $h$ pozitif olmalı, yani $x > 0$.', 'Ortak: $(1, 2)$.'] },
  ],
};
