import { coef, curveNames, ek, int, pick, quiz, range, say, shuffle, signed, tex, until } from '../make.js';

// ---------- Kırık çizgi grafiği: P = köşeler, soldan sağa ----------
export const valueAt = (P, x) => { const i = range(1, P.length - 1).find((k) => x <= P[k][0] + 1e-9) ?? P.length - 1; const [[a, b], [c, d]] = [P[i - 1], P[i]]; return b + ((d - b) * (x - a)) / (c - a); };
/** Grafiğin y = k doğrusunu kestiği x değerleri. */
export const cuts = (P, k) => [...new Set(range(1, P.length - 1).flatMap((i) => { const [[a, b], [c, d]] = [P[i - 1], P[i]]; const t = (k - b) / (d - b); return t >= -1e-9 && t <= 1 + 1e-9 ? [Number((a + t * (c - a)).toFixed(4))] : []; }))];
export const ZIG = [[-4, 0], [-2, 4], [2, -4], [5, 2]];

// ---------- Cetvel sahnesinin eğrileri ----------
const run = (a, b, f, n = 160) => range(0, n).map((i) => f(a + ((b - a) * i) / n));
export const CURVES = {
  parabol: { fn: true, one: false, pts: run(-4, 4, (t) => [t, t * t / 2 - 2]) },
  yan: { fn: false, one: false, pts: run(-4, 4, (t) => [t * t / 2 - 2, t]) },
  cember: { fn: false, one: false, pts: run(0, 2 * Math.PI, (t) => [3 * Math.cos(t), 3 * Math.sin(t)]) },
  kubik: { fn: true, one: true, pts: run(-4, 4, (t) => [t, t ** 3 / 8]) },
  dalga: { fn: true, one: false, pts: run(-4, 4, (t) => [t, t ** 3 / 4 - 2 * t]) },
};
/** Cetvelin eğriye değdiği noktalar. */
export function touch({ egri, yon, p }) {
  const i = yon === 'dikey' ? 0 : 1; const { pts } = CURVES[egri]; const out = [];
  for (let k = 1; k < pts.length; k += 1) {
    const [a, b] = [pts[k - 1], pts[k]]; const [u, v] = [a[i] - p, b[i] - p]; if (u * v > 0 || u === v) continue;
    const t = u / (u - v); const q = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
    if (!out.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) < 0.12)) out.push(q);
  }
  return out;
}

// ---------- İşaret, merdiven ve yarış sahneleri ----------
export const SF = (x) => x - 1;
export const SG = (x) => -((x + 2) * (x - 3)) / 2;
export const SIGNS = { f: [-1, -1, 1, 1], g: [-1, 1, 1, -1] };
export const LINES = { f: [0.5, 2.5], g: [1.5, 0], h: [-1, 5] };
export const height = ([m, n], x) => m * x + n;
export const place = ([m, n], k) => (k - n) / m;

const lin = (a, b, v = 'x') => (a ? `${coef(a, v)}${b ? ` ${signed(b)}` : ''}` : tex(b));
const span = (list) => [Math.min(0, ...list) - 1, Math.max(0, ...list) + 1];
const points = (P) => P.map(([x, y]) => `(${say(x)}, ${say(y)})`).join(', ');
/** Köşeleri tam sayı olan rastgele kırık çizgi. */
function zigzag(rng, n = 3) {
  return until(rng, () => { let [x, y] = [int(rng, -5, -2), int(rng, -3, 3)]; let dir = pick(rng, [1, -1]); const P = [[x, y]]; for (let i = 0; i < n; i += 1) { const w = int(rng, 1, 3); x += w; y += dir * w * pick(rng, [1, 1, 2]); dir = -dir; P.push([x, y]); } return P; }, (P) => P.every(([, y]) => Math.abs(y) <= 5) && P.at(-1)[0] >= 2);
}
/** Yükseklik, dar telefonda da her birime yaklaşık 22 px düşecek kadar; yoksa iki eksenin -1 yazıları birbirine değer. */
const sketch = (P, y = span(P.map((p) => p[1]))) => ({
  x: span(P.map(([x]) => x)), y, height: Math.max(320, Math.round((22 * (y[1] - y[0]) + 40) / 0.62)), xTickStep: 1, yTickStep: 1, xLabel: 'x', yLabel: 'y',
  items: [{ type: 'poly', points: P, color: 'blue', width: 3.4 }, ...P.map(([x, y], i) => ({ type: 'point', x, y, color: 'blue', r: i && i < P.length - 1 ? 3.5 : 5.5 }))],
  ariaLabel: `f grafiği ${points(P)} noktalarını soldan sağa doğru parçalarıyla birleştirir`,
});
const whole = (P) => range(P[0][0], P.at(-1)[0]);
const order = (names) => `$${names.join(' < ')}$`;
const perms = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r])));

export default {
  id: 'fonksiyon-grafikleri',
  scenes: {
    oku: { title: 'Yürü ve tırman', initial: { mod: 'deger', x: -1, k: 1 }, smooth: ['x', 'k'] },
    cetvel: { title: 'Cetveli gezdir', initial: { egri: 'parabol', yon: 'dikey', p: 1 }, smooth: ['p'] },
    isaret: { title: 'Kara ve deniz', initial: { x: -4, row: [0, 0, 0, 0] }, smooth: ['x'] },
    merdiven: { title: 'Doğrunun merdiveni', initial: { m: 1, n: 1, hedef: 'nokta' }, smooth: ['m', 'n'] },
    yaris: { title: 'Üç koşucu', initial: { mod: 'dikey', a: 1, k: 2 }, smooth: ['a', 'k'] },
    kiris: { title: 'İki nokta, bir kiriş', initial: { a: 0, b: 3 }, smooth: ['a', 'b'] },
  },
  stops: [
    {
      id: 'oku', short: 'Nokta oku', title: '(a, b) noktası: f(a) = b',
      scene: 'oku', setup: { mod: 'deger', x: -1, k: 1 },
      wonder: {
        say: 'Bir fonksiyonun grafiği $(3, -2)$ noktasından geçiyor.',
        ask: 'Hangisi doğru?',
        options: ['$f(3) = -2$', '$f(-2) = 3$'], answer: 0,
        why: 'İlk sayı yatayda gidilen yer, yani girdi. İkinci sayı orada bulduğun yükseklik, yani çıktı.',
      },
      mission: {
        say: 'Önce $x$’i kaydır. Sonra “$f(x) = k$” sorusuna geçip yatay çizgiyi kaydır.',
        goals: [{ text: '$f(x) = -4$ olan $x$’e git.', done: (s) => s.mod === 'deger' && s.x === 2 }, { text: '$f(x) = k$ denkleminin **üç** çözümü olsun.', done: (s) => s.mod === 'kok' && Number.isInteger(s.k) && cuts(ZIG, s.k).length === 3 }],
        hints: ['Grafiğin en alçak noktası.', 'Yatay çizgi grafiği üç yerde kessin: $k = 0$, 1 ya da 2.'],
        sample: { mod: 'kok', k: 2 },
      },
      story: [
        { say: '$x = 3$: yatayda 3’e yürü, oradan grafiğe in. Yükseklik $-2$: $f(3) = -2$.', set: { mod: 'deger', x: 3 } },
        { say: 'Soru ters gelirse yatay bak. $f(x) = 2$ için $y = 2$ çizgisini çek: üç kesişim, $x = -3$, $-1$, 5.', set: { mod: 'kok', k: 2 } },
        { say: '$f(x) = 4$’ün tek çözümü var. $k > 4$ olursa çizgi grafiğe değmez, çözüm yok.', set: { k: 4 } },
        { say: 'Grafiği yatay eksene bastır: kapladığı yer **tanım kümesi**, $[-4, 5]$. Dikey eksene bastır: **görüntü kümesi**, $[-4, 4]$.', set: { mod: 'golge' } },
        { say: 'Harfle: grafikteki $(a, b)$ noktası $f(a) = b$ demektir. $f(x) = k$’nin çözüm sayısı, $y = k$ çizgisinin kesişim sayısıdır.', set: { mod: 'kok', k: 1 } },
      ],
      rule: '- $(a, b)$ grafiğin üstünde: $f(a) = b$.\n- $f(x) = k$: $y = k$ yatay doğrusunu çek, kesişimlerin $x$’lerini oku.\n- Tanım kümesi $x$ eksenindeki, görüntü kümesi $y$ eksenindeki gölge.',
      hook: { icon: '🧗', cue: 'Grafikte $(3, -2)$ noktası ne söyler?', line: 'Önce yürü, sonra tırman.', means: 'Yatayda 3 adım yürürsün, orada dikey yüksekliği okursun: $f(3) = -2$. Yükseklik verilmişse soru terstir: “bu yükseklikte nerelerdeyim?”' },
      check: (rng) => {
        const kind = pick(rng, ['deger', 'deger', 'kok', 'goruntu']); const add = (l) => l.reduce((x, y) => x + y, 0);
        // Grafik ile sorulan değerler birlikte seçilir: her grafikte uygun x çifti ya da uygun k bulunmaz.
        const [P, p, q, k] = until(rng, () => { const z = zigzag(rng); const list = whole(z); return [z, pick(rng, list), pick(rng, list), int(rng, -4, 4)]; }, ([z, a, b, v]) => { const [u, w, n] = [valueAt(z, a), valueAt(z, b), cuts(z, v).length]; return kind === 'deger' ? a < b && u && w && u + w !== a + b : kind !== 'kok' || (n > 1 && n !== v); });
        const xs = whole(P); const f = (x) => valueAt(P, x);
        if (kind === 'deger') {
          const [u, v] = [f(p), f(q)]; const right = u + v;
          return quiz(rng, {
            stem: `Grafiği verilen $f$ fonksiyonu için $f(${p}) + f(${q})$ kaçtır?`, figure: sketch(P), right,
            wrong: [[p + q, '$x$’leri topladın; istenen o $x$’lerdeki yükseklikler.'], [Math.abs(u) + Math.abs(v), 'Eksenin altındaki yükseklik negatiftir.'], [u - v, 'İki yükseklik toplanacak.'], [right + 1, null], [right - 1, null]],
            first: `$x = ${p}$ ve $x = ${q}$ için grafiğin yüksekliğini oku.`, solution: [`$f(${p}) = ${u}$, $f(${q}) = ${v}$.`, `Toplam ${say(right)}.`], data: { kind, P, p, q },
          });
        }
        if (kind === 'kok') {
          const hit = cuts(P, k); const right = hit.length;
          return quiz(rng, {
            stem: `Grafiği verilen $f$ fonksiyonu için $f(x) = ${k}$ denkleminin kaç farklı kökü vardır?`, figure: sketch(P), right, valid: (v) => v >= 0,
            wrong: [[k, 'Bu, yükseklik. Sorulan kesişim sayısı.'], [right - 1, 'Grafiğin uçlarına kadar bak.'], [right + 1, null]],
            first: `$y = ${k}$ yatay çizgisini çek.`, solution: [`$y = ${k}$ grafiği ${right} yerde keser: $x = ${hit.map((x) => tex(x)).join('$, $')}$.`], data: { kind, P, k },
          });
        }
        const ys = P.map(([, y]) => y); const [lo, hi] = [Math.min(...ys), Math.max(...ys)]; const right = hi - lo + 1;
        return quiz(rng, {
          stem: 'Grafiği verilen $f$ fonksiyonunun **görüntü kümesinde** kaç tam sayı vardır?', figure: sketch(P), right, valid: (v) => v > 0,
          wrong: [[hi - lo, 'Uçtaki tam sayıların ikisi de sayılır.'], [xs.length, 'Bu, tanım kümesindeki tam sayı sayısı.'], [add(ys) > 0 ? add(ys) : null, null], [right + 1, null], [right - 2, null]],
          first: 'Grafiğin en alçak ve en yüksek noktasını bul.', solution: [`En alçak ${say(lo)}, en yüksek ${say(hi)}: görüntü kümesi $[${lo}, ${hi}]$.`, `$${hi} - ${lo < 0 ? `(${lo})` : lo} + 1 = ${right}$ tam sayı.`], data: { kind, P },
        });
      },
    },
    {
      id: 'cetvel', short: 'İki cetvel', title: 'Dikey cetvel, yatay cetvel',
      scene: 'cetvel', setup: { egri: 'parabol', yon: 'dikey', p: 1 },
      wonder: {
        say: 'Bir çember çiz ve $x = 1$’den yukarı doğru dik bir çizgi çek.',
        ask: 'Çember, $y$’yi $x$’in fonksiyonu yapar mı?',
        options: ['Evet, düzgün bir grafik', 'Hayır, $x = 1$’in iki cevabı var'], answer: 1,
        why: 'Dik çizgi çemberi iki yerde kesiyor: $x = 1$ girince iki çıktı var. Fonksiyonda tek çıktı olur.',
      },
      mission: {
        say: 'Eğriyi ve cetvelin yönünü seç, cetveli gezdir.',
        goals: [{ text: 'Dikey cetvelin **iki** yere değdiği bir eğri bul.', done: (s) => s.yon === 'dikey' && touch(s).length >= 2 }, { text: 'Bir **fonksiyonu** yatay cetvelle en az iki yerde kes.', done: (s) => s.yon === 'yatay' && CURVES[s.egri].fn && touch(s).length >= 2 }],
        hints: ['Çemberi ya da yan yatmış eğriyi dene.', 'Parabolde yatay cetveli yukarı kaydır.'],
        sample: { egri: 'parabol', yon: 'yatay', p: 1 },
      },
      story: [
        { say: 'Dikey cetvelde tek bir $x$ var. İki nokta, bu $x$’in iki cevabı demek: **fonksiyon değil**.', set: { egri: 'cember', yon: 'dikey', p: 1 } },
        { say: 'Parabolde dikey cetveli nereye koyarsan koy tek nokta: **fonksiyon**.', set: { egri: 'parabol', p: 2 } },
        { say: 'Cetveli yatır. Şimdi tek bir $y$ var; iki $x$ aynı cevabı veriyor: **bire bir değil**.', set: { yon: 'yatay', p: 1 } },
        { say: 'Bu eğride yatay cetvel de hep tek noktaya değiyor: **bire bir**.', set: { egri: 'kubik', p: 2 } },
        { say: 'Parabolün yalnız sağ yarısını alsan yatay cetvel tek noktaya değerdi. Tanım kümesini kısmak fonksiyonu bire bir yapabilir.', set: { egri: 'parabol', p: 1 } },
      ],
      rule: '- **Dikey** doğru en çok 1 noktada kesiyorsa grafik bir fonksiyondur.\n- Fonksiyonda **yatay** doğru en çok 1 noktada kesiyorsa bire birdir; değer kümesindeki her yükseklikte en az 1 noktada kesiyorsa örtendir.',
      hook: { icon: '📏', cue: 'Dikey ve yatay doğru testi neyi sayar?', line: 'Dikey çizgi cevapları, yatay çizgi soranları sayar.', means: 'Dikey çizgide tek bir $x$ vardır; iki nokta, bir soruya iki cevap demektir. Yatay çizgide tek bir $y$ vardır; iki nokta, aynı cevabı alan iki $x$ demektir.' },
      check: (rng) => {
        const kind = pick(rng, ['fonksiyon', 'birebir', 'kisit']); const a = int(rng, 1, 6);
        if (kind === 'fonksiyon') {
          const yes = pick(rng, [`y = x^2 - ${a}`, `y = |x| + ${a}`, `x^2 + y = ${a}`, `y = ${a}`, `x^3 + y = ${a}`]);
          const no = shuffle(rng, [[`x^2 + y^2 = ${a * a}`, `$x = 0$ için $y$ hem ${a} hem ${say(-a)}.`], ['x = y^2', '$x = 4$ için $y$ hem 2 hem −2.'], ['|y| = x', '$x = 3$ için $y$ hem 3 hem −3.'], [`x = ${a}`, 'Dikey bir doğru: tek $x$’in sonsuz cevabı var.'], [`x + y^2 = ${a}`, `$x = ${a - 4}$ için $y$ hem 2 hem −2.`], [`|x| + |y| = ${a}`, `$x = 0$ için $y$ hem ${a} hem ${say(-a)}.`]]).slice(0, 4);
          return quiz(rng, {
            stem: 'Aşağıdaki bağıntılardan hangisinde $y$, $x$’in bir **fonksiyonudur**?', right: `$${yes}$`, wrong: no.map(([t, w]) => [`$${t}$`, w]),
            first: 'Bir $x$ yaz: kaç $y$ çıkıyor?', solution: [`$${yes}$ bağıntısında her $x$ için tek bir $y$ var.`, 'Diğerlerinde bir $x$’in birden çok cevabı var.'], data: { kind },
          });
        }
        if (kind === 'birebir') {
          const m = int(rng, 2, 5); const h = int(rng, 1, 4); const yes = pick(rng, [`${m}x + ${a}`, `x^3 - ${a}`, `${a} - x`, 'x^3 + x', `-${m}x - ${a}`]);
          const no = shuffle(rng, [[`x^2 + ${a}`, '$f(1) = f(-1)$.'], [`|x| - ${a}`, '$f(1) = f(-1)$.'], [`${a}`, 'Sabit fonksiyon: bütün $x$’lerin cevabı aynı.'], [`x^2 - ${2 * h}x`, `$f(0) = f(${2 * h}) = 0$.`], [`|x - ${h}|`, `$f(${h - 1}) = f(${h + 1}) = 1$.`], ['x^4', '$f(1) = f(-1)$.']]).slice(0, 4);
          return quiz(rng, {
            stem: '$f: \\mathbb{R} \\to \\mathbb{R}$ olmak üzere aşağıdakilerden hangisi **bire birdir**?', right: `$f(x) = ${yes}$`, wrong: no.map(([t, w]) => [`$f(x) = ${t}$`, w]),
            first: 'Aynı sonucu veren iki $x$ bulabiliyor musun?', solution: [`$f(x) = ${yes}$ hep aynı yönde gider; yatay çizgi en çok bir kez keser.`, 'Diğerlerinde iki farklı $x$ aynı sonucu veriyor.'], data: { kind },
          });
        }
        const [h, k] = until(rng, () => [int(rng, -6, 6), int(rng, -5, 7)], ([x, y]) => x && y && x !== y); const body = `(${lin(1, -h)})^2 ${signed(k)}`;
        return quiz(rng, {
          stem: `$f: [a, \\infty) \\to \\mathbb{R}$, $f(x) = ${body}$ fonksiyonu **bire bir** olduğuna göre $a$ en az kaçtır?`, right: h,
          wrong: [[-h, `Parantezi 0 yapan $x$ değeri ${say(h)}.`], [k, 'Bu, fonksiyonun en küçük değeri; $x$ değil.'], [0, `Simetri çizgisi $x = 0$ değil, $x = ${h}$.`], [h + 1, `${say(h)} de olur; en az isteniyor.`], [h - 1, null]],
          first: 'Parantezi 0 yapan $x$, simetri çizgisidir.', solution: [`$${lin(1, -h)} = 0$, $x = ${h}$: grafik burada döner.`, `Dönüşün sağında kalmak için $a \\ge ${h}$; en az ${say(h)}.`], data: { kind, body },
        });
      },
    },
    {
      id: 'isaret', short: 'f > 0, f < 0', title: 'Eksenin üstü +, altı −',
      scene: 'isaret', setup: { x: -4, row: [0, 0, 0, 0] },
      wonder: {
        say: '$x = -1$’de grafik $x$ ekseninin **üstünde**.',
        ask: '$f(-1)$ pozitif mi, negatif mi?',
        options: ['Negatif, çünkü $x$ negatif', 'Pozitif, çünkü grafik eksenin üstünde'], answer: 1,
        why: '$f(-1)$ yüksekliktir. $x$’in işareti nerede durduğunu söyler, yüksekliğini değil.',
      },
      mission: {
        say: '$x$’i gezdir, iki grafiğin işaretini oku. Alttaki $f \\cdot g$ kutularına dokunup işaretlerini doldur.',
        goals: [{ text: '$f$ ile $g$’nin **ters işaretli** olduğu bir $x$ bul.', done: (s) => SF(s.x) * SG(s.x) < 0 }, { text: '$f \\cdot g$ satırını doğru doldur.', done: (s) => s.row.every((v, i) => v === SIGNS.f[i] * SIGNS.g[i]) }],
        hints: ['Biri eksenin üstünde, biri altında olsun: $x = 0$’a bak.', 'Aynı işaretler +, ters işaretler −.'],
        sample: { row: [1, -1, 1, -1] },
      },
      story: [
        { say: '$x = -4$: ikisi de eksenin altında. $(-) \\cdot (-) = +$.', set: { x: -4, row: [1, 0, 0, 0] } },
        { say: '$g$ eksenini $x = -2$’de kesiyor ve üste çıkıyor. $x = 0$’da $f < 0$, $g > 0$: çarpım $-$.', set: { x: 0, row: [1, -1, 0, 0] } },
        { say: '$f$, $x = 1$’de üste çıkıyor. $x = 2$’de ikisi de üstte: $+$.', set: { x: 2, row: [1, -1, 1, 0] } },
        { say: '$x = 4$: $f$ üstte, $g$ yine altta: $-$.', set: { x: 4, row: [1, -1, 1, -1] } },
        { say: 'Çarpımın işareti yalnız köklerde değişti: $-2$, 1, 3. $f \\cdot g < 0$ olan yerler: $(-2, 1)$ ile $(3, \\infty)$.', set: { x: 0 } },
      ],
      rule: '1. Kökleri işaretle: grafiğin $x$ eksenini kestiği yerler.\n2. Her aralıkta üstte mi altta mı bak: üst $+$, alt $-$.\n3. Çarpım ve bölüm: aynı işaret $+$, ters işaret $-$.\n\nBölümde paydanın kökü alınmaz.',
      hook: { icon: '🌊', cue: '$f(x) > 0$ grafikte neresidir?', line: 'Eksenin üstü kara, altı deniz.', means: '$x$ ekseni deniz seviyesidir. $f(x)$’in işareti $x$’in işaretine değil, grafiğin seviyenin üstünde ya da altında olmasına bağlıdır.' },
      check: (rng) => {
        const [r, m, u, v, c, want, strict] = until(rng, () => [int(rng, -4, 4), pick(rng, [1, -1]), int(rng, -4, 1), int(rng, -1, 4), pick(rng, [0.5, -0.5]), pick(rng, [-1, 1]), rng() < 0.6], ([r0, , u0, v0]) => v0 - u0 >= 3 && r0 !== u0 && r0 !== v0);
        const f = (x) => m * (x - r); const g = (x) => c * (x - u) * (x - v); const xs = range(-5, 5); const count = (ok) => xs.filter(ok).length; const ok = (x) => f(x) * g(x) * want > 0; const zero = (x) => f(x) * g(x) === 0; const right = count((x) => ok(x) || (!strict && zero(x)));
        const box = { x: [-5.6, 5.6], y: [-6, 6] }; const sign = `${want < 0 ? '<' : '>'}`; const rel = strict ? sign : want < 0 ? '\\le' : '\\ge';
        return quiz(rng, {
          stem: `$f$ ve $g$ grafikleri verilmiştir. $[-5, 5]$ aralığında $f(x) \\cdot g(x) ${rel} 0$ koşulunu sağlayan kaç $x$ tam sayısı vardır?`, right, valid: (n) => n >= 0,
          figure: { ...box, xTickStep: 1, yTickStep: 2, xLabel: 'x', yLabel: 'y', items: [{ type: 'fn', f, color: 'blue', width: 3 }, { type: 'fn', f: g, color: 'red', width: 3 }, ...[r, u, v].map((x, i) => ({ type: 'point', x, y: 0, color: i ? 'red' : 'blue', r: 4.5 })), ...curveNames([{ h: f, text: 'f', color: 'blue' }, { h: g, text: 'g', color: 'red' }], box)], ariaLabel: `f doğrusu x eksenini ${say(r)} noktasında kesip ${m > 0 ? 'yükseliyor' : 'alçalıyor'}; g eğrisi ekseni ${say(u)} ve ${say(v)} noktalarında kesiyor, arada eksenin ${c < 0 ? 'üstünde' : 'altında'}` },
          wrong: [[count((x) => ok(x) || (strict && zero(x))), strict ? 'Köklerde çarpım 0; onlar alınmaz.' : 'Köklerde çarpım 0; onlar da alınır.'], [count((x) => f(x) * g(x) * want < 0), 'İşaretin yönüne bak.'], [count((x) => f(x) * want > 0), 'Yalnız $f$’nin işaretine baktın.'], [right + 1, null], [right - 1, null]],
          first: 'Kökleri işaretle, her aralıkta iki grafiğin işaretini yaz.', solution: [`Kökler: ${[...new Set([r, u, v])].sort((x, y) => x - y).map((x) => say(x)).join(', ')}.`, `Koşulu sağlayan tam sayılar: ${xs.filter((x) => ok(x) || (!strict && zero(x))).map((x) => say(x)).join(', ')}.`], data: { r, m, u, v, c, rel },
        });
      },
    },
    {
      id: 'egim', short: 'Eğim', title: 'n: başlangıç, m: her adımda eklenen',
      scene: 'merdiven', setup: { m: 1, n: 1, hedef: 'nokta' },
      wonder: {
        say: 'Taksi ücreti $y = 20x + 30$: $x$ kilometre, $y$ lira.',
        ask: '20 neyi anlatır?',
        options: ['Açılış ücretini', 'Her kilometrede eklenen parayı'], answer: 1,
        why: '$x = 0$ iken 30 ödenir: açılış. $x$ her 1 arttığında $y$ 20 artar: kilometre ücreti.',
      },
      mission: {
        say: '$n$ doğruyu yukarı aşağı taşır, $m$ basamağın yüksekliğini değiştirir.',
        goals: [{ text: '**Noktalar**: doğruyu $(1, 5)$ ve $(3, 9)$’dan geçir.', done: (s) => s.m === 2 && s.n === 3 }, { text: '**Mum**: 8 cm’den başlasın, saatte 2 cm kısalsın.', done: (s) => s.m === -2 && s.n === 8 }],
        hints: ['2 adımda 4 yükseliyor: bir adımda kaç?', 'Başlangıç $n$, saatlik değişim $m$; kısalma eksidir.'],
        sample: { m: -2, n: 8, hedef: 'mum' },
      },
      story: [
        { say: '1’den 3’e 2 adım, 5’ten 9’a 4 birim. Bir adımda $4 \\div 2 = 2$: $m = 2$.', set: { m: 2, n: 3, hedef: 'nokta' } },
        { say: 'Bir adım geri: $f(1) = 5$ ise $f(0) = 5 - 2 = 3$. Doğru $y$ eksenini 3’te kesiyor: $n = 3$.', set: {} },
        { say: '$m = 0$: basamak yok, her $x$’te aynı yükseklik. Sabit fonksiyon.', set: { m: 0 } },
        { say: '$m$ eksiyse basamaklar iner. 8 cm’lik mum saatte 2 cm kısalırsa 4 saatte biter.', set: { m: -2, n: 8, hedef: 'mum' } },
        { say: 'Harfle: $f(x) = mx + n$, $m = \\dfrac{y_2 - y_1}{x_2 - x_1}$, $n = f(0)$.', set: { m: 2, n: 3, hedef: 'nokta' } },
      ],
      rule: '$f(x) = mx + n$\n\n- $m = \\dfrac{y_2 - y_1}{x_2 - x_1}$: $x$ 1 artınca $y$’nin değişimi.\n- $n = f(0)$: başlangıç, $y$ eksenini kestiği yer.\n- $m > 0$ artar, $m < 0$ azalır, $m = 0$ sabit.',
      hook: { icon: '🚕', cue: '$f(x) = mx + n$’de $m$ ile $n$ ne söyler?', line: 'n açılış, m kilometre başı.', means: 'Taksiye binince $n$ ödersin; her kilometrede $m$ eklenir. İki yolculuğun ücret farkını kilometre farkına bölersen $m$’yi, geri gidersen $n$’yi bulursun.' },
      check: (rng) => {
        const kind = pick(rng, ['nokta', 'taksi', 'mum']);
        if (kind === 'nokta') {
          const [m, n, a, c, e] = until(rng, () => [pick(rng, [-3, -2, 2, 3, 4]), int(rng, -6, 8), int(rng, -2, 2), int(rng, 1, 5), int(rng, 6, 12)], ([, n0, a0, c0, e0]) => n0 && c0 - a0 >= 2 && e0 - c0 !== c0 - a0); const f = (x) => m * x + n; const right = f(e);
          return quiz(rng, {
            stem: `$f$ doğrusal bir fonksiyondur. $f(${a}) = ${f(a)}$ ve $f(${c}) = ${f(c)}$ olduğuna göre $f(${e})$ kaçtır?`, right,
            wrong: [[f(c) + (f(c) - f(a)), `Verilen artış ${c - a} adımda oldu; ${ek(c, 'den')} ${ek(e, 'e')} ${e - c} adım var.`], [m * e, 'Sabit terimi ekle.'], [f(c) + (e - c), 'Her adımda 1 değil, eğim kadar eklenir.'], [right + m, null], [right - m, null]],
            first: 'Bir adımda ne kadar değişiyor?', solution: [`$m = \\dfrac{${f(c)} ${signed(-f(a))}}{${c} ${signed(-a)}} = ${m}$.`, `$f(${e}) = ${f(c)} + ${e - c} \\cdot ${m < 0 ? `(${m})` : m} = ${right}$.`], data: { kind, a, c, e, fa: f(a), fc: f(c) },
          });
        }
        if (kind === 'taksi') {
          const [m, n, a, c] = until(rng, () => [5 * int(rng, 3, 8), 5 * int(rng, 4, 12), int(rng, 2, 7), int(rng, 5, 14)], ([, , x, y]) => y - x >= 2); const f = (x) => m * x + n; const start = rng() < 0.5; const e = c + int(rng, 2, 6); const right = start ? n : f(e);
          return quiz(rng, {
            stem: `Bir takside açılış ücretine her kilometre için sabit bir ücret eklenir. ${a} km için ${f(a)} lira, ${c} km için ${f(c)} lira ödeniyor. ${start ? 'Açılış ücreti kaç liradır?' : `${e} km için kaç lira ödenir?`}`, right, valid: (v) => v > 0, step: 5,
            wrong: start ? [[m, 'Bu, kilometre başına ücret.'], [f(c) - f(a), `Bu, ${c - a} kilometrenin ücreti.`], [f(a) - m, `${a} kilometrenin hepsini düşmelisin.`], [right + 5, null]] : [[m * e, 'Açılış ücretini ekle.'], [f(c) + f(a), 'İki yolculukta açılış ücreti iki kez sayılır.'], [f(c) + m, `${ek(c, 'den')} ${ek(e, 'e')} ${e - c} km var.`], [right + 5, null]],
            first: 'Fark yalnız kilometrelerden gelir.', solution: [`${c - a} km farkı $${f(c)} - ${f(a)} = ${f(c) - f(a)}$ lira: km başı ${m} lira.`, `Açılış: $${f(a)} - ${a} \\cdot ${m} = ${n}$ lira.`, ...(start ? [] : [`$${n} + ${e} \\cdot ${m} = ${right}$ lira.`])], data: { kind, a, c, e, fa: f(a), fc: f(c), start },
          });
        }
        const [m, T, a, c] = until(rng, () => [int(rng, 2, 4), int(rng, 6, 12), int(rng, 1, 4), int(rng, 3, 9)], ([, T0, x, y]) => y - x >= 2 && y < T0); const L = m * T; const h = (t) => L - m * t; const start = rng() < 0.5; const right = start ? L : T;
        return quiz(rng, {
          stem: `Sabit hızla kısalan bir mumun boyu yakıldıktan ${a} saat sonra ${h(a)} cm, ${c} saat sonra ${h(c)} cm’dir. ${start ? 'Mumun yakılmadan önceki boyu kaç cm’dir?' : 'Mum yakıldıktan kaç saat sonra biter?'}`, right, valid: (v) => v > 0,
          wrong: start ? [[h(a) + m, a > 1 ? `${a} saatin hepsini geri ekle.` : null], [h(a) + h(a) - h(c), `Aradaki fark ${c - a} saatin.`], [h(a) + h(c), 'Boylar toplanmaz; saatlik kısalmayı bul.'], [right + m, null]] : [[h(c) / m, `Bu, ${c}. saatten sonra kalan süre.`], [L, 'Bu, mumun ilk boyu.'], [c - a, null], [T + 1, null], [T - 1, null]],
          first: 'Saatte kaç cm kısalıyor?', solution: [`${c - a} saatte ${h(a) - h(c)} cm: saatte ${m} cm.`, `İlk boy: $${h(a)} + ${a} \\cdot ${m} = ${L}$ cm.`, ...(start ? [] : [`$${L} \\div ${m} = ${T}$ saat.`])], data: { kind, a, c, fa: h(a), fc: h(c), start },
        });
      },
    },
    {
      id: 'karsilastir', short: 'Üç grafik', title: 'Dikey çizgi değerleri, yatay çizgi yerleri sıralar',
      scene: 'yaris', setup: { mod: 'dikey', a: 1, k: 2 },
      wonder: {
        say: '$f(a) = g(b)$ veriliyor: iki grafik **aynı yükseklikte**, ama farklı yerlerde.',
        ask: '$a$ ile $b$’yi karşılaştırmak için hangi çizgiyi çekersin?',
        options: ['Yatay çizgi', 'Dikey çizgi'], answer: 0,
        why: 'Yatay çizgi boyunca yükseklik aynıdır. Çizgi hangi grafiğe daha solda değerse onun $x$’i küçüktür.',
      },
      mission: {
        say: 'Grafikleri koşu gibi oku: yatayda süre, dikeyde alınan yol.',
        goals: [{ text: '**Dikey** çizgiyi $g$ ile $h$’nin eşit olduğu yere getir.', done: (s) => s.mod === 'dikey' && s.a === 2 }, { text: '**Yatay** çizgiyi o yüksekliğe getir. $f$ oraya nerede varmış?', done: (s) => s.mod === 'yatay' && s.k === 3 }],
        hints: ['Kırmızı ile yeşilin kesiştiği yer.', '$g(2) = h(2) = 3$.'],
        sample: { mod: 'yatay', k: 3 },
      },
      story: [
        { say: 'Dikey çizgi, $a = 1$: aynı anda kim nerede? $g(1) < f(1) < h(1)$.', set: { mod: 'dikey', a: 1 } },
        { say: '$a = 2$: $g(2) = h(2) = 3$, $f(2)$ daha yüksek.', set: { a: 2 } },
        { say: 'Yatay çizgi, yükseklik 3: $f$ buraya $x = 1$’de, $g$ ile $h$ $x = 2$’de varıyor.', set: { mod: 'yatay', k: 3 } },
        { say: 'Yani $f(a) = g(b) = h(b)$ ise $a = 1$, $b = 2$: $a < b$.', set: {} },
        { say: 'Sınavda eksende sayı olmayabilir; çizgiyi yine çek. **Aynı $x$** varsa dikey, **eşit değer** varsa yatay.', set: { mod: 'dikey', a: 1 } },
      ],
      rule: '- $f(a)$, $g(a)$, $h(a)$: aynı $x$. **Dikey** çizgi çek, yüksek olan büyüktür.\n- $f(a) = g(b)$: aynı yükseklik. **Yatay** çizgi çek, solda kalan $x$ küçüktür.',
      hook: { icon: '🏁', cue: '$f(a) = g(b)$ görünce ne çizersin?', line: 'Dikey: şu an kim önde? Yatay: bu çizgiye kim önce vardı?', means: 'Dikey çizgi aynı andaki koşucuları, yatay çizgi aynı yere varış sıralarını gösterir. Değerler eşitse varış sırasını, yani $x$’leri karşılaştırırsın.' },
      check: (rng) => {
        const kind = pick(rng, ['dikey', 'yatay']); const names = ['f', 'g', 'h'];
        const [L, p] = until(rng, () => [names.map(() => [pick(rng, [-1.5, -1, -0.5, 0.5, 1, 1.5, 2]), int(rng, 0, 7)]), int(rng, 1, 5)], ([l, q]) => { const w = l.map((x) => (kind === 'dikey' ? height(x, q) : place(x, q))); const gap = kind === 'dikey' ? 0.75 : 0.6; return new Set(l.map(([m]) => m)).size > 1 && w.every((x, i) => x > 0.4 && x < (kind === 'dikey' ? 6.8 : 5.7) && w.every((y, j) => i === j || Math.abs(x - y) >= gap)) && l.every((x) => [0, 6].some((e) => height(x, e) >= 0.4 && height(x, e) <= 7.2)); });
        const w = L.map((l) => (kind === 'dikey' ? height(l, p) : place(l, p))); const label = kind === 'dikey' ? names.map((n) => `${n}(${p})`) : ['a', 'b', 'c']; const rank = [0, 1, 2].sort((i, j) => w[i] - w[j]); const text = (o) => order(o.map((i) => label[i]));
        const why = (o) => { const [i, j] = [[0, 1], [1, 2], [0, 2]].map(([x, y]) => [o[x], o[y]]).find(([x, y]) => w[x] > w[y]); return `Grafikte $${label[j]} < ${label[i]}$.`; }; const back = [...rank].reverse(); const rest = shuffle(rng, perms([0, 1, 2]).filter((o) => text(o) !== text(rank) && text(o) !== text(back))).slice(0, 3);
        // Etiket yeri: telefonda bir birim yatayda ~38, düşeyde ~21 piksel; iki harf orada da çakışmasın.
        const tag = (l, x) => ({ x, y: height(l, x), dx: x > 3 ? 6 : 8, dy: l[0] > 0 === x > 3 ? -8 : 16 }); const apart = (a, b) => Math.abs((a.x - b.x) * 38 + a.dx - b.dx) > 18 || Math.abs((b.y - a.y) * 21 + a.dy - b.dy) > 20;
        const spots = L.reduce((done, l) => { const free = [5.9, 0.15, 4.9, 3, 2, 4, 1, 5.4, 0.6, 4.5, 1.5, 3.5, 2.5].map((x) => tag(l, x)).filter((t) => t.y > (t.dy < 0 ? 0.3 : 1.3) && t.y < 6.8); return [...done, free.find((t) => done.every((d) => apart(d, t))) ?? free[0] ?? tag(l, 3)]; }, []); const color = ['blue', 'red', 'green'];
        return quiz(rng, {
          stem: kind === 'dikey' ? `$f$, $g$ ve $h$ doğrusal fonksiyonlarının grafikleri verilmiştir. $f(${p})$, $g(${p})$ ve $h(${p})$ değerlerinin doğru sıralanışı hangisidir?` : `$f$, $g$ ve $h$ doğrusal fonksiyonlarının grafikleri verilmiştir. $f(a) = g(b) = h(c) = ${p}$ olduğuna göre $a$, $b$ ve $c$’nin doğru sıralanışı hangisidir?`, right: text(rank),
          figure: { x: [0, 6.4], y: [0, 7.5], xTickStep: 1, yTickStep: 1, xLabel: 'x', yLabel: 'y', items: [...L.map((l, i) => ({ type: 'fn', f: (x) => height(l, x), color: color[i], width: 3 })), ...spots.map((t, i) => ({ type: 'text', text: names[i], color: color[i], ...t }))], ariaLabel: L.map(([m, n], i) => `${names[i]} doğrusu (0, ${say(n)}) ile (2, ${say(2 * m + n)}) noktalarından geçiyor`).join('; ') },
          wrong: [[text(back), kind === 'dikey' ? 'Tersten sıraladın; en alttaki en küçüktür.' : 'Tersten sıraladın; en soldaki en küçüktür.'], ...rest.map((o) => [text(o), why(o)])],
          first: kind === 'dikey' ? `Dikey çizgi çek: $x = ${p}$.` : `Yatay çizgi çek: $y = ${p}$.`, solution: kind === 'dikey' ? [`Dikey çizgide aşağıdan yukarı: ${rank.map((i) => `$${label[i]} = ${tex(w[i])}$`).join(', ')}.`, text(rank)] : [`Yatay çizgide soldan sağa: ${rank.map((i) => `$${label[i]}$ (${names[i]} grafiği)`).join(', ')}.`, text(rank)], data: { kind, L, p },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'ic-ice', title: 'Grafikten iç içe değer', exam: 'TYT',
      see: '“Grafiği verilen $f$ için $f(f(2)) + f(-1)$ kaçtır?”',
      move: 'İçteki değeri grafikten oku; çıkan sayıyı yeni $x$ olarak kullan.',
      trap: 'İçten çıkan sayı bir yüksekliktir; ikinci okumada onu $x$ ekseninde ara.',
      make: (rng) => {
        const [P, p, q] = until(rng, () => { const P0 = zigzag(rng, 4); return [P0, pick(rng, whole(P0)), pick(rng, whole(P0))]; }, ([l, a, b]) => { const t = valueAt(l, a); return a !== b && t !== a && t >= l[0][0] && t <= l.at(-1)[0] && valueAt(l, t) !== t; }); const f = (x) => valueAt(P, x); const t = f(p); const right = f(t) + f(q);
        return quiz(rng, {
          stem: `Grafiği verilen $f$ fonksiyonu için $f(f(${p})) + f(${q})$ kaçtır?`, figure: sketch(P), right,
          wrong: [[t + f(q), `$f(${p}) = ${t}$ bulup durdun; bir kez daha $f$ uygula.`], [f(t), `İkinci terimi, $f(${q})$ değerini eklemedin.`], [f(t) + q, `İkinci terim ${say(q)} değil, $f(${q})$.`], [right + 1, null], [right - 1, null]],
          solution: [`$f(${p}) = ${t}$, $f(${t}) = ${f(t)}$.`, `$f(${q}) = ${f(q)}$; toplam ${say(right)}.`], data: { P, p, q },
        });
      },
    },
    {
      id: 'kok-toplami', title: '$f(x + a) = k$ kökleri', exam: 'TYT',
      see: '“$f(x - 1) = 2$ denkleminin köklerinin toplamı…”',
      move: 'Yatay çizgiyi çek: parantezin içi hangi sayılar olabilir? Sonra her birinden $x$’i bul.',
      trap: 'Kesişimler parantezin içidir; $x$’in kendisi değil.',
      make: (rng) => {
        const [P, k, b] = until(rng, () => [zigzag(rng, 4), int(rng, -4, 4), pick(rng, [-3, -2, -1, 1, 2, 3])], ([l, k0]) => { const h = cuts(l, k0); return h.length >= 2 && h.length <= 4 && h.every(Number.isInteger); }); const hit = cuts(P, k); const sum = hit.reduce((x, y) => x + y, 0); const right = sum - b * hit.length;
        return quiz(rng, {
          stem: `Grafiği verilen $f$ fonksiyonu için $f(${lin(1, b)}) = ${k}$ denkleminin kökleri toplamı kaçtır?`, figure: sketch(P), right,
          wrong: [[sum, `Bunlar $${lin(1, b)}$ değerleri; her birinden $x$’i bul.`], [sum + b * hit.length, `$${lin(1, b)} = ${hit[0]}$ ise $x = ${hit[0] - b}$.`], [sum - b, 'Her kök ayrı ayrı kayar.'], [hit.length, 'Bu, kök sayısı.'], [right + 1, null]],
          solution: [`$y = ${k}$ kesişimleri: $${lin(1, b)} = ${hit.join('$, $')}$.`, `$x = ${hit.map((h) => h - b).join('$, $')}$; toplam ${say(right)}.`], data: { P, k, b },
        });
      },
    },
    {
      id: 'x-f', title: '$x \\cdot f(x) < 0$', exam: 'TYT',
      see: '“Grafiğe göre $x \\cdot f(x) < 0$ eşitsizliğini sağlayan kaç tam sayı vardır?”',
      move: '$y$ ekseninin solunda ve sağında ayrı bak: çarpım negatifse $x$ ile $f(x)$ ters işaretli.',
      trap: '$x = 0$’da ve grafiğin ekseni kestiği yerde çarpım 0.',
      make: (rng) => {
        const [P, want] = until(rng, () => [zigzag(rng, 4), pick(rng, [-1, 1])], ([l, w]) => { const n = whole(l).filter((x) => x * valueAt(l, x) * w > 0).length; return n >= 2 && n <= 7; }); const f = (x) => valueAt(P, x); const xs = whole(P); const good = xs.filter((x) => x * f(x) * want > 0); const right = good.length;
        return quiz(rng, {
          stem: `Grafiği verilen $f$ fonksiyonu için $x \\cdot f(x) ${want < 0 ? '<' : '>'} 0$ eşitsizliğini sağlayan kaç $x$ tam sayısı vardır?`, figure: sketch(P), right, valid: (v) => v >= 0,
          wrong: [[xs.filter((x) => f(x) * want > 0).length, 'Yalnız $f(x)$’in işaretine baktın; $x$’in işareti de var.'], [xs.filter((x) => x * f(x) * want >= 0).length, 'Çarpımın 0 olduğu yerler alınmaz.'], [xs.filter((x) => x * f(x) * want < 0).length, 'Eşitsizliğin yönüne bak.'], [right + 1, null], [right - 1, null]],
          solution: [want < 0 ? 'Solda ($x < 0$) grafik üstte, sağda ($x > 0$) grafik altta olmalı.' : 'Solda ($x < 0$) grafik altta, sağda ($x > 0$) grafik üstte olmalı.', `Tam sayılar: ${good.map((x) => say(x)).join(', ')}.`], data: { P, want },
        });
      },
    },
    {
      id: 'dogrusal-fark', title: 'Doğrusal fonksiyonda fark', exam: 'TYT',
      see: '“$f$ doğrusal, $f(5) - f(2) = 12$ ise $f(9) - f(4)$…”',
      move: 'Farkı adım sayısına böl: bir adımın değeri $m$. Yeni adım sayısıyla çarp.',
      trap: '$n$’yi arama; fark alınınca başlangıç değeri kaybolur.',
      make: (rng) => {
        const [m, b, d, a, c] = until(rng, () => [pick(rng, [-4, -3, -2, 2, 3, 4, 5]), int(rng, -3, 4), int(rng, 2, 5), int(rng, -3, 5), int(rng, 2, 9)], ([, b0, d0, a0, c0]) => c0 !== d0 && a0 !== b0); const D = m * d; const right = m * c; const shift = rng() < 0.4;
        return quiz(rng, {
          stem: `$f$ doğrusal bir fonksiyon ve ${shift ? `her $x$ için $f(x + ${d}) - f(x) = ${D}$` : `$f(${b + d}) - f(${b}) = ${D}$`} olduğuna göre $f(${a + c}) - f(${a})$ kaçtır?`, right,
          wrong: [[D, `Adım sayısı değişti: ${d} değil ${c}.`], [m, 'Bu, bir adımdaki değişim.'], [D * c, `Önce ${ek(d, 'e')} böl; ${say(D)}, ${d} adımın toplamı.`], [right + m, null], [right - m, null]],
          solution: [`${d} adımda ${say(D)}: bir adımda $m = ${m}$.`, `${c} adımda $${c} \\cdot ${m < 0 ? `(${m})` : m} = ${right}$.`], data: { d, D, a, c },
        });
      },
    },
    {
      id: 'mum-yarisi', title: 'İki doğrunun buluşması', exam: 'TYT',
      see: '“Aynı anda yakılan iki mumun boy–zaman grafiği… Kaç saat sonra boyları eşit olur?”',
      move: 'Her doğru için başlangıcı ve saatlik değişimi oku, iki ifadeyi eşitle.',
      trap: 'Eğimi eksendeki iki uçtan bul: ilk boy ÷ bitiş süresi.',
      make: (rng) => {
        const [L1, T1, L2, T2] = until(rng, () => { const [m1, t1, m2, t2] = [int(rng, 2, 6), int(rng, 3, 12), int(rng, 1, 4), int(rng, 5, 16)]; return [m1 * t1, t1, m2 * t2, t2]; }, ([a, t, b, u]) => { const x = (a - b) / (a / t - b / u); return a - b >= 0.12 * a && u - t >= 0.08 * u && Number.isInteger(x) && x >= 2 && a <= 40; }); const [m1, m2] = [L1 / T1, L2 / T2]; const right = (L1 - L2) / (m1 - m2); const H = L1 - m1 * right; const near = (right + T2) / 2;
        return quiz(rng, {
          stem: 'Aynı anda yakılan $A$ ve $B$ mumlarının boylarının (cm) zamana (saat) göre değişimi verilmiştir. Yakıldıktan kaç saat sonra boyları eşit olur?', right, valid: (v) => v > 0,
          figure: { x: [0, T2 * 1.25], y: [0, L1 * 1.35], xTickStep: 1000, yTickStep: 1000, grid: false, xLabel: 'saat', yLabel: 'cm', items: [{ type: 'segment', from: [0, L1], to: [T1, 0], color: 'blue', width: 3.2 }, { type: 'segment', from: [0, L2], to: [T2, 0], color: 'red', width: 3.2 }, { type: 'point', x: 0, y: L1, color: 'blue', label: String(L1), dx: -9, dy: 5, anchor: 'end' }, { type: 'point', x: 0, y: L2, color: 'red', label: String(L2), dx: -9, dy: 5, anchor: 'end' }, { type: 'point', x: T1, y: 0, color: 'blue', label: String(T1), dx: 0, dy: 20, anchor: 'middle' }, { type: 'point', x: T2, y: 0, color: 'red', label: String(T2), dx: 0, dy: 20, anchor: 'middle' }, { type: 'text', x: 0, y: L1, text: 'A', color: 'blue', dx: 13, dy: -4 }, { type: 'text', x: near, y: L2 - m2 * near, text: 'B', color: 'red', dx: 7, dy: -8 }], ariaLabel: `A mumu ${L1} santimetreden başlayıp ${T1} saatte, B mumu ${L2} santimetreden başlayıp ${T2} saatte bitiyor` },
          wrong: [[H, 'Bu, eşit olduklarındaki boy.'], [T2 - T1, 'Bu, bitiş saatleri arasındaki fark.'], [L1 - L2, 'Bu, başlangıçtaki boy farkı.'], [right + 1, null], [right - 1, null]],
          solution: [`Saatte kısalma: $A$ $${L1} \\div ${T1} = ${m1}$, $B$ $${L2} \\div ${T2} = ${m2}$ cm.`, `$${L1} - ${m1}t = ${L2} - ${coef(m2, 't')}$, ${m1 - m2 > 1 ? `$${m1 - m2}t = ${L1 - L2}$, ` : ''}$t = ${right}$.`], data: { L1, T1, L2, T2 },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0787', stop: 'oku', first: '$f(a) = f(b) = f(c)$: $f$’yi üç yerde kesen yatay bir çizgi çek. Soldan sağa kesişimler $a$, $b$, $c$.' },
    { code: 'TYT-0790', stop: 'karsilastir', first: 'Önce renkleri eşle: $x = 1$’de buluşan ikisi $f$ ile $g$, üçüncüsü $h$.' },
    { code: 'TYT-0789', stop: 'karsilastir', first: 'Çarpım negatifse iki fark ters işaretli: $x = 1$’de $f$ ötekilerin **arasında**.' },
    { code: 'AYT_Sayisal-0074', first: 'Her eşitsizlik bir bölgedir: dikey çizgide üç grafiğin sırasına bak.', steps: ['$a$: en üstte $g$, ortada $f$, altta $y = x$. En soldaki bölge.', '$c$: en üstte $f$, sonra $g$, altta $y = x$. $f$ ile $g$’nin kesişiminden hemen sonraki bölge.', '$b$: üstte $f$, ortada $y = x$, altta $g$. $g$’nin $y = x$ doğrusunun altına indiği bölge.', '$a < c < b$.'] },
    { code: 'AYT_Sayisal-0078', first: 'Önce azalanı bul: $f(a) < f(b)$ ve $h(a) < h(b)$ olduğundan $f$ ile $h$ artıyor, azalan siyah doğru $g$.', steps: ['$g(a) < h(a)$ ve $f(b) < g(b)$: $a$’da siyah $h$’nin altında, $b$’de $f$’nin üstünde.', '$h$ kırmızı, $f$ mavi ise: siyah kırmızının altına 2’den sonra iner, mavinin üstünde 3’e kadar kalır. $2 < a < b < 3$.', 'Tersi olsaydı $a > 3$ ve $b < 2$ gerekirdi; $a < b$ ile çelişir.', '$a + b$, 4 ile 6 arasında: 5.'] },
  ],
};
