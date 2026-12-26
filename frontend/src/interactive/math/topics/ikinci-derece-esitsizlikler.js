import { coef, ek, int, pick, poly, quiz, range, say, signed, tex, until } from '../make.js';

// ---------- İşaret tablosu: çözüm parçaları ve yazımı ----------
const REL = ['<', '>', '\\le', '\\ge'];
export const FLIP = { '<': '>', '>': '<', '\\le': '\\ge', '\\ge': '\\le' };
export const EDGE = { '<': '\\le', '\\le': '<', '>': '\\ge', '\\ge': '>' };
export const less = (rel) => rel === '<' || rel === '\\le';
/** roots: [kök, kat, paydada mı]; a: baş katsayı. runs: [alt, üst, alt kapalı, üst kapalı]; signs: soldan sağa bölgelerin işareti. */
export function solve({ roots, a = 1, rel }) {
  const R = [...roots].sort((u, v) => u[0] - v[0]); const want = less(rel) ? -1 : 1; const eq = rel.startsWith('\\');
  const signs = Array(R.length + 1).fill(Math.sign(a)); for (let i = R.length - 1; i >= 0; i -= 1) signs[i] = signs[i + 1] * (R[i][1] % 2 ? -1 : 1);
  const cells = signs.flatMap((s, i) => [[i ? R[i - 1][0] : -Infinity, i < R.length ? R[i][0] : Infinity, s === want, 0], ...(i < R.length ? [[R[i][0], R[i][0], eq && !R[i][2], 1]] : [])]);
  const runs = []; let open = null;
  for (const [lo, hi, on, dot] of cells) { if (!on) open = null; else if (open) { open[1] = hi; open[3] = dot; } else { open = [lo, hi, dot, dot]; runs.push(open); } }
  return { runs, signs, R };
}
const end = (v) => (v === Infinity ? '\\infty' : v === -Infinity ? '-\\infty' : tex(v));
/** Çözüm kümesinin KaTeX yazımı. */
export const setTex = (runs) => {
  if (!runs.length) return '\\varnothing';
  const all = runs[0][0] === -Infinity && runs.at(-1)[1] === Infinity; const holes = runs.slice(1).map(([lo], i) => (lo === runs[i][1] ? lo : null));
  if (all && runs.length === 1) return '\\mathbb{R}'; if (all && holes.every((h) => h !== null)) return `\\mathbb{R} - \\{${holes.map((h) => tex(h)).join(', ')}\\}`;
  return runs.map(([lo, hi, l, h]) => (lo === hi ? `\\{${tex(lo)}\\}` : `${l ? '[' : '('}${end(lo)}, ${end(hi)}${h ? ']' : ')'}`)).join(' \\cup ');
};
export const inside = (runs, x) => runs.some(([lo, hi, l, h]) => (x > lo || (l && x === lo)) && (x < hi || (h && x === hi)));
export const ints = (runs) => range(-60, 60).filter((x) => inside(runs, x));

// ---------- Yazım ----------
export const fac = (v) => (v === 0 ? 'x' : `(x ${signed(-v)})`);
const lin = (v) => (v === 0 ? 'x' : `x ${signed(-v)}`);
const pow = (v, k) => (k === 1 ? fac(v) : `${fac(v)}^${k}`);
/** Çarpanları yazar; x çarpanı başa gelir. */
const product = (roots) => [...roots].sort((u, v) => (v[0] === 0) - (u[0] === 0)).map(([v, k]) => pow(v, k)).join(roots.length > 1 ? ' \\cdot ' : '');
const wrap = (t) => `$${t}$`;
const valueOf = ({ roots, a = 1 }, x) => roots.reduce((p, [v, k, den]) => (den ? p / (x - v) ** k : p * (x - v) ** k), a);
const middle = ([lo, hi]) => (lo === -Infinity ? (hi === Infinity ? 0 : hi - 1) : hi === Infinity ? lo + 1 : (lo + hi) / 2);

/** Çözüm kümesi sorusu: doğru küme ile yön, uç ve kat hataları. */
function setQuiz(rng, { roots, a = 1, rel, lhs, extra = [], solution = [], first }) {
  const right = setTex(solve({ roots, a, rel }).runs); const opp = solve({ roots, a, rel: FLIP[rel] }).runs; const sorted = roots.map(([v]) => v).sort((x, y) => x - y); const t = opp.length && opp[0][0] !== opp[0][1] ? middle(opp[0]) : null; const v = t === null ? 0 : valueOf({ roots, a }, t);
  const wrong = [
    ...extra, [setTex(opp), t === null ? 'Ters işaretli bölge.' : `Dene: $x = ${tex(t)}$ için ifade ${v > 0 ? 'pozitif' : 'negatif'}.`],
    [setTex(solve({ roots, a, rel: EDGE[rel] }).runs), rel.startsWith('\\') ? 'Eşitlik var; ifadeyi 0 yapan kökler de çözümdür.' : 'Eşitlik yok; ifadeyi 0 yapan kökler çözüm değildir.'],
    [setTex(solve({ roots, a, rel: EDGE[FLIP[rel]] }).runs), 'Yön de uçlar da ters.'],
    [setTex([[-Infinity, sorted[0], 0, 0]]), null], [setTex([[sorted.at(-1), Infinity, 0, 0]]), null], [setTex([[sorted[0], sorted.at(-1), 1, 0]]), null], [setTex([[-Infinity, sorted.at(-1), 0, 0]]), null], ['\\varnothing', null],
  ].filter(([x]) => x !== right);
  return quiz(rng, { stem: `$${lhs} ${rel} 0$ eşitsizliğinin gerçel sayılardaki çözüm kümesi aşağıdakilerden hangisidir?`, right: wrap(right), wrong: wrong.map(([x, note]) => [wrap(x), note]), first, solution: [...solution, `Çözüm: $${right}$.`], data: { t: `${lhs} ${rel} 0` } });
}
const SIGN = (rel) => (less(rel) ? 'negatif' : 'pozitif');

// ---------- Sahne yardımcıları ----------
export const lift = (c, a = 1) => (x) => a * (x * x - 4 * x + c);
/** Kaldırma sahnesinin çözüm kümesi: x² − 4x + c, kökler 2 ± √(4 − c). */
export const lifted = ({ a, c, rel }) => { const d = 4 - c; const r = Math.sqrt(Math.max(d, 0)); return solve({ roots: d < 0 ? [] : d === 0 ? [[2, 2]] : [[2 - r, 1], [2 + r, 1]], a, rel }).runs; };
export const HALF = 3.5;

export default {
  id: 'ikinci-derece-esitsizlikler',
  scenes: {
    cizelge: { title: 'İki çarpan, tek işaret', initial: { x: 6, tablo: 0 }, smooth: ['x'] },
    parabol: { title: 'Parabolün altı ve üstü', initial: { a: 1, p: -1, q: 3, rel: '>' } },
    kaldir: { title: 'Parabolü kaldır', initial: { a: 1, c: 3, rel: '<' }, smooth: ['c'] },
    katli: { title: 'Geç ya da sek', initial: { m: 1, n: 1, k: 1, rel: '<' } },
    payda: { title: 'Paydanın kökü yasak', initial: { p: 1, q: 4, rel: '<', hata: 0 } },
    say: { title: 'Kökü kaydır, tam sayıları say', initial: { a: 2, eq: 0 } },
  },
  stops: [
    {
      id: 'isaret', short: 'İşaret tablosu', title: 'İşaret yalnız kökte değişir',
      scene: 'cizelge', setup: { x: 6, tablo: 0 },
      wonder: {
        say: '$(x - 1)(x - 4)$ çarpımının **negatif** olmasını istiyoruz.',
        ask: 'Hangi $x$ değerleri uygundur?',
        options: ['$x < 1$ ve $x < 4$ olanlar', '1 ile 4 arasındakiler', '$x > 4$ olanlar'], answer: 1,
        why: 'Çarpımın negatif olması için çarpanların işareti **zıt** olmalı. 1 ile 4 arasında $x - 1$ pozitif, $x - 4$ negatiftir.',
      },
      mission: {
        say: '$x$’i gezdir; iki çarpanın ve çarpımın işaretini izle.',
        goals: [{ text: 'Çarpımı **negatif** yap.', done: (s) => (s.x - 1) * (s.x - 4) < 0 }, { text: 'İki çarpan da **negatif** olsun. Çarpım ne oldu?', done: (s) => s.x < 1 }],
        hints: ['Biri artı, biri eksi olmalı: iki kökün arasına gir.', '$x - 1$ de negatif olmalı: 1’in soluna geç.'],
        sample: { x: -1 },
      },
      story: [
        { say: '$x = 6$: $x - 1 = 5$ ve $x - 4 = 2$. İkisi de artı, çarpım artı.', set: { x: 6, tablo: 0 } },
        { say: '4’ü geçerken $x - 4$ sıfır olup eksiye döner. Artı ile eksi: çarpım **eksi**.', set: { x: 2.5 } },
        { say: '1’i de geçince iki çarpan eksi. Eksi ile eksi: çarpım yine **artı**.', set: { x: -1 } },
        { say: 'İşaret yalnız **köklerde** değişti. Köklere ayır, her bölgeden bir sayı denemek yeter.', set: { tablo: 1 } },
        { say: '$(x - 1)(x - 4) < 0$ için eksi bölgeyi al: $(1, 4)$. “$x < 1$ ve $x < 4$” yazmak, iki eksinin artı olduğu bölgeyi verir.', set: { x: 2.5 } },
      ],
      rule: '**İşaret tablosu**\n\n1. Bir yanı 0 yap, çarpanlarına ayır, kökleri sırala.\n2. En sağdaki bölgenin işareti baş katsayının işaretidir.\n3. Sola giderken her kökte işaret değişir.\n4. İstenen işaretli bölgeleri al.',
      hook: { icon: '🚪', cue: 'Bir ifadenin işareti nerede değişebilir?', line: 'Artıdan eksiye geçmek için sıfır kapısından geçmek gerekir.', means: 'Kökler kapıdır. İki kapı arasında işaret hep aynı kalır; bu yüzden her odadan tek bir sayı denemek yeter.' },
      check: (rng) => {
        const n = pick(rng, [2, 2, 3]); const list = until(rng, () => Array.from({ length: n }, () => int(rng, -6, 7)), (l) => l.every((v, i) => !i || v > l[i - 1])); const roots = list.map((v) => [v, 1]); const rel = pick(rng, REL); const all = list.map((v) => tex(v)).join(', ');
        return setQuiz(rng, {
          roots, rel, lhs: product(roots), first: `Kökleri sırala: $${all}$.`,
          extra: less(rel) ? [[setTex([[-Infinity, list[0], 0, rel === '<' ? 0 : 1]]), n === 2 ? 'Burada iki çarpan da negatif; çarpımları pozitif.' : null]] : [],
          solution: [`Kökler $${all}$. En sağda (büyük $x$ için) bütün çarpanlar pozitif.`, `Sola giderken her kökte işaret değişir; ${SIGN(rel)} bölgeler alınır${rel.startsWith('\\') ? ', kökler dahil' : ''}.`],
        });
      },
    },
    {
      id: 'parabol', short: 'Parabolden oku', title: 'Eksenin altı negatif, üstü pozitif',
      scene: 'parabol', setup: { a: 1, p: -1, q: 3, rel: '>' },
      wonder: {
        say: '$y = x^2 - 2x - 3$ parabolü yukarı açılıyor ve $x$ eksenini $-1$ ile 3’te kesiyor.',
        ask: '$x^2 - 2x - 3 < 0$ hangi $x$ değerleri için doğrudur?',
        options: ['Köklerin dışındakiler', 'Köklerin arasındakiler', 'Bütün negatif $x$’ler'], answer: 1,
        why: '$y < 0$, grafiğin eksenin **altında** kaldığı yer demektir: köklerin arası.',
      },
      mission: {
        say: 'Kökleri, parabolün yönünü ve eşitsizliği değiştir. Eksendeki turuncu çizgi çözüm kümesi.',
        goals: [{ text: '$a = 1$ iken çözüm $(-2, 4)$ olsun.', done: (s) => s.a === 1 && s.rel === '<' && s.p === -2 && s.q === 4 }, { text: '$a = -1$ iken çözüm $[-2, 4]$ olsun.', done: (s) => s.a === -1 && s.rel === '\\ge' && s.p === -2 && s.q === 4 }],
        hints: ['Kökler −2 ve 4; kollar yukarıyken köklerin arası eksenin altındadır.', 'Kollar aşağıyken köklerin arası **üstte** kalır; uçlar dahil.'],
        sample: { a: -1, p: -2, q: 4, rel: '\\ge' },
      },
      story: [
        { say: 'Kökler $-1$ ve 3: işaretin değişebileceği tek yerler.', set: { a: 1, p: -1, q: 3, rel: '>' } },
        { say: '$> 0$: eksenin **üstü**. Kollar yukarı olduğu için köklerin dışı.', set: {} },
        { say: '$< 0$: eksenin **altı**. Köklerin arası.', set: { rel: '<' } },
        { say: '$\\le 0$: kökler de alınır, uçlar dolar.', set: { rel: '\\le' } },
        { say: 'Baş katsayı eksi olursa parabol ters döner: aynı köklerle $\\le 0$ artık **dışarısı**.', set: { a: -1 } },
      ],
      rule: '$a(x - p)(x - q)$ ve $p < q$ için:\n\n- Köklerin **dışında** işaret, $a$ ile aynıdır.\n- Köklerin **arasında** işaret, $a$ ile terstir.\n- $\\le$ ve $\\ge$ varsa kökler dahil.\n\n$a < 0$ ise iki yanı $-1$ ile çarpıp yönü değiştirmek de olur.',
      hook: { icon: '🥣', cue: 'Kökler belli; eşitsizliğin çözümü içeri mi, dışarı mı?', line: 'Dışarıda a’nın sözü geçer, içeride tersi.', means: 'Çok büyük $x$ için $ax^2$ baskındır; işaret $a$’nın işaretidir. Köke gelene kadar değişmez, kökü geçince tersine döner.' },
      check: (rng) => {
        const [p, q, a] = until(rng, () => [int(rng, -7, 5), int(rng, -5, 8), pick(rng, [1, 1, -1, -1, 2])], ([x, y]) => x < y && x + y !== 0); const rel = pick(rng, REL); const c = poly([a * p * q, -a * (p + q), a]);
        return setQuiz(rng, {
          roots: [[p, 1], [q, 1]], a, rel, lhs: c, first: 'Kökleri bul; kolların yönüne bak.',
          solution: [`$${c} = ${coef(a, `${fac(p)}${fac(q)}`)}$; kökler $${p}$ ve $${q}$.`, `Kollar ${a > 0 ? 'yukarı' : 'aşağı'}: köklerin arası ${a > 0 ? 'negatif' : 'pozitif'}, dışı ${a > 0 ? 'pozitif' : 'negatif'}.`],
        });
      },
    },
    {
      id: 'delta', short: 'Δ ≤ 0', title: 'Eksene hiç değmeyen parabol',
      scene: 'kaldir', setup: { a: 1, c: 3, rel: '<' },
      wonder: {
        say: '$x^2 - 4x + 7$ ifadesinde $\\Delta = 16 - 28 < 0$: kök yok.',
        ask: '$x^2 - 4x + 7 > 0$ eşitsizliğinin çözümü nedir?',
        options: ['Kök yoksa çözüm de yoktur', 'Bütün gerçel sayılar', 'Yalnız $x > 2$'], answer: 1,
        why: 'Kök yoksa işaret hiç değişmez. $x^2 - 4x + 7 = (x - 2)^2 + 3$; hep pozitif.',
      },
      mission: {
        say: '$c$ büyüdükçe parabol yukarı çıkar.',
        goals: [{ text: '$x^2 - 4x + c \\le 0$ eşitsizliğinin **tek** çözümü olsun.', done: (s) => s.a === 1 && s.rel === '\\le' && s.c === 4 }, { text: '$x^2 - 4x + c > 0$ her $x$ için doğru olsun.', done: (s) => s.a === 1 && s.rel === '>' && s.c > 4 }],
        hints: ['Parabol eksene tam değmeli: $\\Delta = 16 - 4c = 0$.', 'Parabolün tamamı eksenin üstünde olmalı: $\\Delta < 0$.'],
        sample: { a: 1, c: 6, rel: '>' },
      },
      story: [
        { say: '$c = 3$: $\\Delta > 0$, kökler 1 ve 3. $< 0$ çözümü köklerin arası.', set: { a: 1, c: 3, rel: '<' } },
        { say: '$c = 4$: $\\Delta = 0$, parabol eksene değip dönüyor. $(x - 2)^2 < 0$ hiçbir yerde olmaz: $\\varnothing$.', set: { c: 4 } },
        { say: 'Aynı parabolde $\\le 0$: yalnız değdiği nokta, $\\{2\\}$.', set: { rel: '\\le' } },
        { say: '$c = 7$: $\\Delta < 0$. Eksene hiç değmiyor; $> 0$ **her** $x$ için doğru.', set: { c: 7, rel: '>' } },
        { say: '$a < 0$ ve $\\Delta < 0$ ise hep **negatif**. Kural: $\\Delta < 0$ iken ifade her yerde $a$’nın işaretini taşır.', set: { a: -1, rel: '<' } },
      ],
      rule: '$\\Delta < 0$ ise $ax^2 + bx + c$ her yerde $a$ ile aynı işaretlidir.\n\n- Her $x$ için pozitif: $a > 0$ **ve** $\\Delta < 0$\n- Her $x$ için negatif: $a < 0$ **ve** $\\Delta < 0$\n- $\\Delta = 0$ ise ifade tek noktada 0 olur, başka yerde işareti $a$ gibidir.',
      hook: { icon: '🎈', cue: 'İkinci dereceden ifade ne zaman **hep** pozitiftir?', line: 'Kollar yukarı, yere değmiyor.', means: 'Kolların yukarı olması $a > 0$, eksene değmemesi $\\Delta < 0$ demektir. İkisi birlikteyse parabol tümüyle eksenin üstündedir.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const r = int(rng, -5, 6); const [a, k] = [pick(rng, [1, 1, -1]), pick(rng, [0, 0, 1, 2, 3, 4, 5])]; const rel = pick(rng, REL); const lhs = poly([a * (r * r + k), -2 * a * r, a]); const right = setTex(solve({ roots: k ? [] : [[r, 2]], a, rel }).runs);
          const word = a > 0 ? 'pozitif' : 'negatif'; const note = k ? `İfade her $x$ için ${word}.` : `İfade $x = ${r}$ için 0, başka her yerde ${word}.`;
          return quiz(rng, {
            stem: `$${lhs} ${rel} 0$ eşitsizliğinin gerçel sayılardaki çözüm kümesi aşağıdakilerden hangisidir?`, right: wrap(right), wrong: ['\\mathbb{R}', '\\varnothing', `\\{${r}\\}`, `\\mathbb{R} - \\{${r}\\}`, `(-\\infty, ${r})`].filter((x) => x !== right).map((x) => [wrap(x), note]),
            first: '$\\Delta$’yı hesapla ya da tam kareye tamamla.', solution: [`$${lhs} = ${a < 0 ? `-${pow(r, 2)}` : pow(r, 2)}${k ? ` ${signed(a * k)}` : ''}$.`, note, `Çözüm: $${right}$.`], data: { t: `${lhs} ${rel} 0` },
          });
        }
        const b = pick(rng, [-9, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7, 8, 9]); const eq = rng() < 0.4; const edge = (b * b) / 4; const right = eq ? Math.ceil(edge) : Math.floor(edge) + 1; const lhs = `x^2 ${b < 0 ? '-' : '+'} ${coef(Math.abs(b), 'x')} + c`;
        return quiz(rng, {
          stem: `$c$ bir tam sayı olmak üzere, $${lhs} ${eq ? '\\ge' : '>'} 0$ eşitsizliği **her** $x$ gerçel sayısı için sağlandığına göre, $c$ en az kaçtır?`, right,
          wrong: [[eq ? Math.floor(edge) + 1 : Math.ceil(edge), eq ? '$\\Delta = 0$ olması da uygun.' : 'Bu değerde ifade bir noktada 0 olur.'], [b * b, '$\\Delta = b^2 - 4c$; 4’e bölmeyi unuttun.'], [Math.abs(b), null], [right + 1, 'Uygun ama en küçüğü değil.'], [right - 1, null]],
          first: `$\\Delta ${eq ? '\\le' : '<'} 0$ olmalı.`, solution: [`$\\Delta = ${b * b} - 4c ${eq ? '\\le' : '<'} 0$.`, `$c ${eq ? '\\ge' : '>'} ${tex(edge)}$; en küçük tam sayı ${right}.`], data: { lhs, eq },
        });
      },
    },
    {
      id: 'kat', short: 'Çift katlı kök', title: 'Tek kat geçer, çift kat seker',
      scene: 'katli', setup: { m: 1, n: 1, k: 1, rel: '<' },
      wonder: {
        say: '$(x - 1)^2 \\cdot (x - 4)$ ifadesinde $x$, 1’den geçiyor.',
        ask: 'İfadenin işareti 1’de değişir mi?',
        options: ['Evet, 1 bir kök', 'Hayır, kare iki yanda da pozitif'], answer: 1,
        why: '$(x - 1)^2$, 1’in solunda da sağında da pozitif. İşareti yalnız $x - 4$ belirler.',
      },
      mission: {
        say: 'Üsleri değiştir: $(x + 2)^m (x - 1)^n (x - 4)^k$. Eğri eksenin altındaysa ifade negatif.',
        goals: [{ text: 'İfade yalnız **1 ile 4 arasında** negatif olsun.', done: (s) => s.k % 2 === 1 && s.n % 2 === 1 && s.m % 2 === 0 }, { text: 'İfade **hiçbir yerde** negatif olmasın.', done: (s) => [s.m, s.n, s.k].every((v) => v % 2 === 0) }],
        hints: ['Sağdan gel: 4’te ve 1’de geçsin, −2’de seksin.', 'Hiçbir kökte işaret değişmemeli.'],
        sample: { m: 2, n: 2, k: 2 },
      },
      story: [
        { say: 'Hepsi birinci kuvvet: eğri üç kökte de ekseni **geçiyor**.', set: { m: 1, n: 1, k: 1, rel: '<' } },
        { say: '$(x - 1)^2$: eğri 1’e değiyor ama geçmiyor, **sekiyor**.', set: { n: 2 } },
        { say: '$(x - 1)^3$: üs tek; yine geçiyor. Üssün büyüklüğü değil, **tek mi çift mi** olduğu önemli.', set: { n: 3 } },
        { say: 'Eşitliğe dikkat: $(x - 1)^2$ varken $\\ge 0$ çözümüne 1 de katılır; orada ifade 0.', set: { n: 2, rel: '\\ge' } },
        { say: '$> 0$ istenseydi 1 çıkardı: 0, pozitif değildir.', set: { rel: '>' } },
      ],
      rule: '- **Tek** katlı kökte işaret değişir.\n- **Çift** katlı kökte işaret değişmez.\n- $\\le$ ve $\\ge$ varsa çift katlı kök de çözümdür; tek başına bir nokta olsa bile.\n- $<$ ve $>$ varsa çift katlı kök çözümden çıkarılır.',
      hook: { icon: '🏀', cue: 'Çift katlı kökte ne olur?', line: 'Tek kat geçer, çift kat seker.', means: 'Top yere değip geri seker: eksene dokunur ama öbür yana geçmez. Kare iki yanda da pozitif olduğu için işaret aynı kalır.' },
      check: (rng) => {
        const n = pick(rng, [2, 3]); const roots = until(rng, () => { const l = Array.from({ length: n }, () => int(rng, -5, 7)); const twin = int(rng, 0, n - 1); return l.map((v, i) => [v, i === twin ? pick(rng, [2, 2, 4]) : pick(rng, [1, 1, 3])]); }, (l) => l.every(([v], i) => !i || v > l[i - 1][0])); const rel = pick(rng, REL); const twin = roots.find(([, k]) => k % 2 === 0)[0];
        return setQuiz(rng, {
          roots, rel, lhs: product(roots), first: 'Kökleri ve üslerin tek mi çift mi olduğunu yaz.', extra: [[setTex(solve({ roots: roots.map(([v]) => [v, 1]), rel }).runs), `$x = ${twin}$ çift katlı: orada işaret değişmez.`], [setTex(solve({ roots: roots.filter(([, k]) => k % 2), rel }).runs), `$x = ${twin}$ değerinde ifade 0; ayrıca bak.`]],
          solution: [`En sağda ifade pozitif. ${roots.filter(([, k]) => k % 2).map(([v]) => `$${v}$`).join(' ve ')} ${n > 2 ? 'köklerinde' : 'kökünde'} işaret değişir, $${twin}$ kökünde değişmez.`, `$x = ${twin}$ için ifade 0: ${rel.startsWith('\\') ? 'eşitlik olduğu için çözümdedir' : 'eşitlik olmadığı için çözümde değildir'}.`],
        });
      },
    },
    {
      id: 'kesir', short: 'Kesirli', title: 'Paydayla çarpma, işaretine bak',
      scene: 'payda', setup: { p: 1, q: 4, rel: '<', hata: 0 },
      wonder: {
        say: '$\\dfrac{x - 1}{x - 4} \\le 0$ çözülecek. Biri iki yanı $x - 4$ ile çarpıp $x \\le 1$ buldu.',
        ask: '$x = 2$ bu eşitsizliği sağlar mı?',
        options: ['Hayır, $2 \\le 1$ yanlış', 'Evet: $\\dfrac{1}{-2}$ negatif'], answer: 1,
        why: '$x = 2$ sağlıyor ama bulunan kümede yok. $x - 4$ negatifken çarpma yönü değiştirir; işaretini bilmediğin ifadeyle çarpma.',
      },
      mission: {
        say: 'Payın kökü $p$, paydanın kökü $q$. Dolu uç dahil, boş uç hariç.',
        goals: [{ text: 'Çözüm $[-2, 3)$ olsun.', done: (s) => s.rel === '\\le' && s.p === -2 && s.q === 3 }, { text: 'Çözüm $(-2, 3]$ olsun.', done: (s) => s.rel === '\\le' && s.p === 3 && s.q === -2 }],
        hints: ['Dahil olan uç payın kökü olmalı.', 'Bu kez dahil olan uç 3; payın kökünü oraya taşı.'],
        sample: { p: 3, q: -2, rel: '\\le' },
      },
      story: [
        { say: 'Bölmenin işareti, çarpmanınkiyle aynı kuralla bulunur: iki kök, üç bölge.', set: { p: 1, q: 4, rel: '<', hata: 0 } },
        { say: '$\\le 0$: 1’de pay 0, kesir 0. Bu uç **dahil**.', set: { rel: '\\le' } },
        { say: '4’te payda 0; kesir tanımsız. Eşitlik olsa bile bu uç **hariç**: $[1, 4)$.', set: {} },
        { say: 'Paydayla çarpıp $x - 1 \\le 0$ çözersen alttaki yanlış şerit çıkar.', set: { hata: 1 } },
        { say: 'Doğru yol: her şeyi bir yana topla, tek kesir yap, işaret tablosu kur. $\\dfrac{x}{x - 2} \\ge 3$ için önce $\\dfrac{x}{x - 2} - 3 \\ge 0$ yaz.', set: { hata: 0 } },
      ],
      rule: '$\\dfrac{P(x)}{Q(x)}$ ile $P(x) \\cdot Q(x)$ aynı işarettedir.\n\n- Payın kökleri $\\le$, $\\ge$ varsa dahil.\n- Paydanın kökleri **asla** dahil değil.\n- İşareti bilinmeyen paydayla çarpma; bir yanı 0 yap.',
      hook: { icon: '🚫', cue: 'Kesirli eşitsizlikte hangi uç hep açıktır?', line: 'Payda kökü yasak bölge; kapısı hep açık parantez.', means: 'Paydayı 0 yapan sayıda kesir yoktur. Orada ne eşit ne küçük konuşulabilir; bu yüzden o uç hiçbir zaman dahil olmaz.' },
      check: (rng) => {
        const n = pick(rng, [2, 2, 3]); const list = until(rng, () => Array.from({ length: n }, () => int(rng, -6, 7)), (l) => new Set(l).size === n && l.every((v, i) => i < 1 || i === l.length - 1 || v > l[i - 1])); const den = list.at(-1); const top = list.slice(0, -1); const roots = [...top.map((v) => [v, 1]), [den, 1, true]]; const rel = pick(rng, ['\\le', '\\ge', '\\le', '\\ge', '<', '>']);
        const lhs = `\\dfrac{${top.length === 1 ? lin(top[0]) : [...top].sort((u, v) => (v === 0) - (u === 0)).map(fac).join('')}}{${lin(den)}}`;
        return setQuiz(rng, {
          roots, rel, lhs, first: `Payın ${n > 2 ? 'kökleri' : 'kökü'}: $${top.map((v) => tex(v)).join(', ')}$; paydanınki: $${den}$.`,
          extra: [[setTex(solve({ roots: roots.map(([v]) => [v, 1]), rel }).runs), `Payda 0 olamaz: $x = ${den}$ dışarıda kalmalı.`], [setTex(solve({ roots: top.map((v) => [v, 1]), rel }).runs), 'Paydayla çarpılmış; paydanın işareti hesaba katılmamış.']],
          solution: [`Kökler sırayla $${[...list].sort((a, b) => a - b).join(', ')}$; en sağda kesir pozitif, her kökte işaret değişir.`, `$x = ${den}$ hiçbir zaman dahil değil${rel.startsWith('\\') ? `; payın ${n > 2 ? 'kökleri' : 'kökü'} dahil` : ''}.`],
        });
      },
    },
    {
      id: 'say', short: 'Tam sayıları say', title: 'Kökü kaydır, kaç tane kaldı?',
      scene: 'say', setup: { a: 2, eq: 0 },
      wonder: {
        say: '$(x - a)(2x - 7) < 0$ eşitsizliğinin bir kökü 3,5’te sabit, öbürü $a$’da.',
        ask: 'Tam **3** tam sayı çözümü olması için $a$ kaç farklı tam sayı olabilir?',
        options: ['1', '2', '3'], answer: 1,
        why: '$a$, 3,5’in solunda da sağında da olabilir. Her yanda bir değer çıkar.',
      },
      mission: {
        say: 'Kırmızı kökü sürükle. Yeşil noktalar çözümdeki tam sayılar.',
        goals: [{ text: '$a < 3{,}5$ iken tam 3 çözüm olsun.', done: (s) => s.eq === 0 && s.a === 0 }, { text: '$a > 3{,}5$ iken tam 3 çözüm olsun.', done: (s) => s.eq === 0 && s.a === 7 }],
        hints: ['Sola doğru say: 3, 2, 1. $a$’nın kendisi dahil değil.', 'Sağa doğru say: 4, 5, 6.'],
        sample: { a: 7, eq: 0 },
      },
      story: [
        { say: 'Baş katsayı $1 \\cdot 2 > 0$. $< 0$ istendiği için çözüm köklerin **arası**.', set: { a: 2, eq: 0 } },
        { say: '$a = 2$: 2 ile 3,5 arasında yalnız 3 var. 2 dahil değil.', set: {} },
        { say: 'Üç tane için sola say: 3, 2, 1. Kök bir adım ötede: $a = 0$.', set: { a: 0 } },
        { say: 'Sağda da olur: 4, 5, 6. Kök $a = 7$.', set: { a: 7 } },
        { say: 'Eşitsizlik $\\le$ olsaydı $a$ da çözüme girer, sayı bir artardı.', set: { eq: 1 } },
      ],
      rule: '“Yalnızca $n$ tane tam sayı” sorusunda:\n\n1. Çözümün köklerin arası olduğunu gör.\n2. Sabit kökten başlayıp $n$ tam sayıyı **tek tek yaz**.\n3. Bilinmeyen kökün sınırını uçlara bakarak belirle.\n4. Öbür yanı da dene.',
      hook: { icon: '🧮', cue: '“Yalnızca 3 tam sayı sağlıyor” sorusunda hangi yanlış çok yapılır?', line: 'Bir sağa bir sola say; ucu ayrıca sor.', means: 'Bilinmeyen kök sabit kökün iki yanında da olabilir. Uçtaki sayı $<$ varsa dışarıda, $\\le$ varsa içeridedir.' },
      check: (rng) => {
        const ask = pick(rng, ['çarpım', 'çarpım', 'büyük', 'küçük']); const eq = rng() < 0.4; const ends = (n, lo, on) => (on ? [lo - n + 1, lo + n] : [lo - n, lo + n + 1]); const [lo, n] = until(rng, () => [int(rng, 0, 7), int(rng, 2, 5)], ([l, k]) => ends(k, l, eq)[0] !== 0); const h = 2 * lo + 1; const hi = lo + 1; const [left, rightEnd] = ends(n, lo, eq);
        const calc = ([u, v]) => ({ 'çarpım': u * v, büyük: v, 'küçük': u })[ask]; const t = `(x - a)(2x - ${h}) ${eq ? '\\le' : '<'} 0`;
        return quiz(rng, {
          stem: `$a$ bir tam sayı olmak üzere, $${t}$ eşitsizliğini sağlayan yalnızca ${n} tane $x$ tam sayısı vardır. Buna göre $a$’nın alabileceği ${ask === 'çarpım' ? 'değerlerin çarpımı' : `en ${ask} değer`} kaçtır?`, right: calc([left, rightEnd]),
          wrong: [[calc(ends(n, lo, !eq)), eq ? '$\\le$ olduğu için $a$ da çözümdür; sayıma kat.' : '$<$ olduğu için $a$ çözüm değildir.'], [left, ask === 'çarpım' ? 'Yalnız soldaki değer.' : 'Bu, en küçük değer.'], [rightEnd, ask === 'çarpım' ? 'Yalnız sağdaki değer.' : 'Bu, en büyük değer.'], [calc([left - 1, rightEnd + 1]), null], [calc([left, rightEnd]) + 2, null]],
          first: `Sabit kök ${say(h / 2)}; iki yana da ${n} tam sayı say.`, solution: [`$a < ${tex(h / 2)}$ ise: ${range(lo - n + 1, lo).reverse().map((v) => say(v)).join('; ')} ve $a = ${left}$.`, `$a > ${tex(h / 2)}$ ise: ${range(hi, hi + n - 1).map((v) => say(v)).join('; ')} ve $a = ${rightEnd}$.`], data: { t, n, ask },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'tam-sayi', title: 'Bir yana topla, tam sayıları say', exam: 'AYT',
      see: '“$x^2 \\le 5x + 14$ eşitsizliğini sağlayan kaç farklı $x$ tam sayısı vardır?”',
      move: 'Her şeyi bir yana al, çarpanlara ayır, köklerin arasındaki tam sayıları say.',
      trap: '$x^2 < 7x$ eşitsizliğini $x$’e bölmek ya da $x^2 < 16$’dan yalnız $x < 4$ yazmak.',
      make: (rng) => {
        const [p, q] = until(rng, () => [int(rng, -7, 2), int(rng, 1, 9)], ([a, b]) => b - a > 3 && b - a < 13); const rel = pick(rng, ['<', '\\le']); const sum = rng() < 0.45; const { runs } = solve({ roots: [[p, 1], [q, 1]], rel }); const list = ints(runs); const total = (l) => (sum ? l.reduce((a, b) => a + b, 0) : l.length); const t = `x^2 ${rel} ${poly([-p * q, p + q])}`;
        return quiz(rng, {
          stem: `$${t}$ eşitsizliğini sağlayan ${sum ? '$x$ tam sayılarının toplamı kaçtır?' : 'kaç farklı $x$ tam sayısı vardır?'}`, right: total(list),
          wrong: [[total(ints(solve({ roots: [[p, 1], [q, 1]], rel: EDGE[rel] }).runs)), rel === '<' ? 'Kökler eşitliği sağlar; $<$ için çözüm değildir.' : '$\\le$ olduğu için kökler de sayılır.'], [total(list.filter((v) => v > 0)), 'Yalnız pozitif olanlar alınmış.'], [sum ? p + q : q - p, null], [total(list) + (sum ? q : 2), null], [total(list) - 2, null]],
          first: 'Sağ tarafı sola geçir.', solution: [`$${poly([p * q, -(p + q), 1])} ${rel} 0$, yani $${fac(p)}${fac(q)} ${rel} 0$.`, `Uygun tam sayılar ${list.length < 5 ? list.map((v) => say(v)).join(', ') : `${say(list[0])}, ${say(list[0] + 1)}, …, ${say(list.at(-1))}`}: ${list.length} tane.${sum ? ` Toplam ${say(total(list))}.` : ''}`], data: { t, sum },
        });
      },
    },
    {
      id: 'her-x', title: '“Her x için” sağlansın', exam: 'AYT',
      see: '“$x^2 + mx + 9 > 0$ eşitsizliği her $x$ gerçel sayısı için sağlandığına göre $m$ kaç tam sayı değeri alır?”',
      move: '$a > 0$ ve $\\Delta < 0$ yaz. Çoğu zaman $m$ için **yeni bir** ikinci dereceden eşitsizlik çıkar.',
      trap: 'Baş katsayıda da $m$ varken $a$’nın işaretini unutmak.',
      make: (rng) => {
        const kind = pick(rng, ['kare', 'kare', 'dogru', 'bas']);
        if (kind === 'bas') {
          const k = int(rng, 1, 6); const pos = rng() < 0.6; const right = pos ? k + 1 : -k - 1; const t = `mx^2 + ${coef(2 * k, 'x')} + m ${pos ? '>' : '<'} 0`;
          return quiz(rng, { stem: `$m$ bir tam sayı olmak üzere, $${t}$ eşitsizliği her $x$ gerçel sayısı için sağlandığına göre, $m$ en ${pos ? 'az' : 'çok'} kaçtır?`, right, wrong: [[-right, `Baş katsayı $m$’nin ${pos ? 'pozitif' : 'negatif'} olması gerekir.`], [pos ? k : -k, 'Bu değerde $\\Delta = 0$; ifade bir noktada 0 olur.'], [pos ? 1 : -1, 'Yalnız baş katsayıya bakılmış; $\\Delta$ da negatif olmalı.'], [pos ? 2 * k : -2 * k, null], [pos ? 2 * k + 1 : -2 * k - 1, null]], first: `$m ${pos ? '>' : '<'} 0$ ve $\\Delta < 0$.`, solution: [`$\\Delta = ${4 * k * k} - 4m^2 < 0$: $m^2 > ${k * k}$, yani $m < ${-k}$ ya da $m > ${k}$.`, `$m ${pos ? '>' : '<'} 0$ koşuluyla $m ${pos ? '>' : '<'} ${pos ? k : -k}$; aranan tam sayı $${right}$.`], data: { t, kind, pos } });
        }
        const eq = rng() < 0.35; let [lo, hi, t, D] = [0, 0, '', ''];
        if (kind === 'kare') { const k = int(rng, 1, 6); [lo, hi] = [-2 * k, 2 * k]; t = `x^2 + mx + ${k * k}`; D = `m^2 - ${4 * k * k}`; } else { const c = pick(rng, [0, 3, 8, 15]); const r = Math.sqrt(4 + 4 * c); [lo, hi] = [2 - r, 2 + r]; const s = pick(rng, ['+', '-']); t = `x^2 ${s} mx + m${c ? ` + ${c}` : ''}`; D = `m^2 - 4m${c ? ` - ${4 * c}` : ''}`; }
        const right = hi - lo + (eq ? 1 : -1);
        return quiz(rng, {
          stem: `$${t} ${eq ? '\\ge' : '>'} 0$ eşitsizliği her $x$ gerçel sayısı için sağlandığına göre, $m$ kaç farklı tam sayı değeri alabilir?`, right, valid: (v) => v > 0,
          wrong: [[hi - lo + (eq ? -1 : 1), eq ? '$\\Delta = 0$ da uygun; uçlar dahil.' : '$\\Delta = 0$ olunca ifade bir noktada 0 olur; uçlar dahil değil.'], [hi - lo, null], [kind === 'kare' ? hi : hi - 1, 'Negatif $m$ değerleri de var.'], [right + 3, null], [right - 3, null], [right + 2, null]],
          first: `Baş katsayı pozitif; $\\Delta ${eq ? '\\le' : '<'} 0$ yeter.`, solution: [`$\\Delta = ${D} ${eq ? '\\le' : '<'} 0$.`, `$${lo} ${eq ? '\\le' : '<'} m ${eq ? '\\le' : '<'} ${hi}$: ${right} tam sayı.`], data: { t: `${t} ${eq ? '\\ge' : '>'} 0`, kind },
        });
      },
    },
    {
      id: 'kume-verilir', title: 'Çözüm kümesi verilmiş', exam: 'AYT',
      see: '“$ax^2 + bx + 12 \\ge 0$ eşitsizliğinin çözüm kümesi $[-2, 6]$ olduğuna göre $a + b$ kaçtır?”',
      move: 'Uçlar köklerdir: $a(x - p)(x - q)$ yaz; sabit terimden $a$’yı bul.',
      trap: 'Baş katsayının işaretini atlamak: köklerin arası $\\ge 0$ ise $a$ negatiftir.',
      make: (rng) => {
        const [p, q, k] = until(rng, () => [int(rng, -6, -1), int(rng, 1, 7), pick(rng, [1, 1, 2, 3])], ([a, b]) => a + b !== 0); const known = rng() < 0.55; const eq = rng() < 0.5;
        if (known) {
          const s = pick(rng, [1, -1, -1]); const between = rng() < 0.7; const positive = between ? s < 0 : s > 0; const a = s * k; const c = a * p * q; const b = -a * (p + q); const rel = positive ? (eq ? '\\ge' : '>') : eq ? '\\le' : '<'; const { runs } = solve({ roots: [[p, 1], [q, 1]], a, rel }); const right = a + b;
          return quiz(rng, { stem: `$a$ ve $b$ gerçel sayılar olmak üzere, $ax^2 + bx ${signed(c)} ${rel} 0$ eşitsizliğinin çözüm kümesi $${setTex(runs)}$ olduğuna göre, $a + b$ kaçtır?`, right, wrong: [[-right, 'Baş katsayının işaretini kontrol et.'], [a - b, 'Kökler toplamı $-\\dfrac{b}{a}$’dır.'], [b, 'Bu yalnız $b$.'], [a + b + c, 'Sabit terim de eklenmiş.'], [1 - (p + q), k > 1 || a < 0 ? 'Baş katsayı 1 sanılmış.' : null]], first: `Kökler $${p}$ ve $${q}$; çarpımları $\\dfrac{${c}}{a}$.`, solution: [`$${p} \\cdot ${q} = ${p * q} = \\dfrac{${c}}{a}$: $a = ${a}$.`, `Toplam $${p + q} = -\\dfrac{b}{a}$: $b = ${b}$. $a + b = ${right}$.`], data: { c, rel, set: setTex(runs) } });
        }
        const rel = eq ? '\\le' : '<'; const [b, c] = [-(p + q), p * q]; const { runs } = solve({ roots: [[p, 1], [q, 1]], rel });
        return quiz(rng, { stem: `$b$ ve $c$ gerçel sayılar olmak üzere, $x^2 + bx + c ${rel} 0$ eşitsizliğinin çözüm kümesi $${setTex(runs)}$ olduğuna göre, $b + c$ kaçtır?`, right: b + c, wrong: [[c - b, 'Kökler toplamı $-b$’dir.'], [-c + b, 'Kökler çarpımı $c$’dir; işareti değişmez.'], [c, 'Bu yalnız $c$.'], [b, 'Bu yalnız $b$.']], first: `Kökler $${p}$ ve $${q}$.`, solution: [`$${fac(p)}${fac(q)} = ${poly([c, b, 1])}$.`, `$b = ${b}$, $c = ${c}$; toplam $${b + c}$.`], data: { rel, set: setTex(runs) } });
      },
    },
    {
      id: 'grafik-carpim', title: 'Grafikten f · g’nin işareti', exam: 'AYT',
      see: 'Bir parabol ile bir doğru aynı düzlemde; “$f(x) \\cdot g(x) < 0$ eşitsizliğinin çözüm kümesi”.',
      move: 'İki grafiğin eksenle kesişimlerini sırala; her aralıkta kim üstte, kim altta bak.',
      trap: 'Grafiklerin **birbirini** kestiği noktaları sınır almak. Sınır, $x$ eksenidir.',
      make: (rng) => {
        const [p, q, r, a, m] = until(rng, () => [int(rng, -5, 1), int(rng, 0, 5), int(rng, -5, 5), pick(rng, [1, -1]), pick(rng, [1, -1])], ([x, y, z]) => y - x >= 2 && y - x <= 6 && (z < x || z > y || (z > x && z < y))); const rel = pick(rng, ['<', '>', '<', '>', '\\le']); const h = (q - p) / 2; const A = (a * 3.4) / (h * h); const M = m * 0.8; const roots = [[p, 1], [q, 1], [r, 1]]; const right = setTex(solve({ roots, a: a * m, rel }).runs); const L = [Math.min(p, r) - 1.5, Math.max(q, r) + 1.5]; const f = (x) => A * (x - p) * (x - q); const g = (x) => M * (x - r); const xg = [r + 4.4, r - 4.4, r + 3, r - 3, r + 2.2, r - 2.2].find((x) => x > L[0] + 0.5 && x < L[1] - 0.4 && Math.abs(x) > 1.1 && Math.abs(x - (p + q) / 2) > 0.9) ?? L[1] - 0.4;
        const wrong = [[solve({ roots, a: -a * m, rel }).runs, 'İşaretler ters: bir $x$ seçip iki grafiğin yerine bak.'], [solve({ roots: [[p, 1], [q, 1]], a, rel }).runs, 'Yalnız $f$’nin işareti.'], [solve({ roots: [[r, 1]], a: m, rel }).runs, 'Yalnız $g$’nin işareti.'], [solve({ roots, a: a * m, rel: EDGE[rel] }).runs, rel === '\\le' ? 'Eşitlik var; kökler dahil.' : 'Eşitlik yok; kökler hariç.'], [solve({ roots: [[p, 1], [r, 1]].filter(([v], i, l) => i === 0 || v !== l[0][0]), a: a * m, rel }).runs, null], [solve({ roots: [[q, 1], [r, 1]].filter(([v], i, l) => i === 0 || v !== l[0][0]), a: a * m, rel }).runs, null]];
        return quiz(rng, {
          stem: `Şekilde $f$ parabolü ile $g$ doğrusu verilmiştir. Buna göre $f(x) \\cdot g(x) ${rel} 0$ eşitsizliğinin çözüm kümesi aşağıdakilerden hangisidir?`, right: wrap(right), wrong: wrong.map(([x, note]) => [wrap(setTex(x)), note]),
          figure: { x: L, y: [-4.5, 4.5], xTickStep: 1, yTickStep: 2, xLabel: 'x', yLabel: 'y', height: 260, items: [{ type: 'fn', f, color: 'blue', width: 3 }, { type: 'fn', f: g, color: 'red', width: 3 }, { type: 'text', x: (p + q) / 2, y: f((p + q) / 2), text: 'f', color: 'blue', dy: a > 0 ? 18 : -10, anchor: 'middle' }, { type: 'text', x: xg, y: g(xg), text: 'g', color: 'red', dx: -14, dy: m > 0 ? -10 : 18 }], ariaLabel: `f parabolü x eksenini ${say(p)} ve ${say(q)} noktalarında keser, kolları ${a > 0 ? 'yukarı' : 'aşağı'}; g ${m > 0 ? 'artan' : 'azalan'} doğrusu ${say(r)} noktasında keser` },
          first: `Sınırlar: $f$ için $${p}$ ve $${q}$, $g$ için $${r}$.`, solution: [`En sağda $f$ ${a > 0 ? 'üstte' : 'altta'}, $g$ ${m > 0 ? 'üstte' : 'altta'}: çarpım ${a * m > 0 ? 'pozitif' : 'negatif'}.`, `Sola giderken her kökte işaret değişir. Çözüm: $${right}$.`], data: { a, p, q, m, r, rel },
        });
      },
    },
    {
      id: 'problem', title: 'Problemden eşitsizliğe', exam: 'AYT',
      see: '“Yüksekliği $h(t) = -5t^2 + 30t$ olan top kaç saniye boyunca 40 metreden yüksektedir?”',
      move: 'Koşulu eşitsizlik yap, bir yana topla, kökleri bul; sonra soruya dön: süre mi, sayı mı, değer mi?',
      trap: 'Kök bulup durmak: istenen, iki kökün **arasındaki** uzunluk ya da sayı olabilir.',
      make: (rng) => {
        const kind = pick(rng, ['top', 'alan', 'fiyat']);
        if (kind === 'top') { const [u, v] = until(rng, () => [int(rng, 1, 5), int(rng, 2, 9)], ([a, b]) => a < b); const [V, H] = [5 * (u + v), 5 * u * v]; return quiz(rng, { stem: `Yukarı atılan bir topun $t$. saniyedeki yüksekliği $h(t) = -5t^2 + ${V}t$ metredir. Topun yüksekliği kaç saniye boyunca ${H} metreden **fazladır**?`, right: v - u, valid: (x) => x > 0, wrong: [[u + v, 'Bu, topun havada kaldığı toplam süre.'], [v, 'Bu, ikinci kez aynı yüksekliğe geldiği an.'], [u, 'Bu, ilk kez bu yüksekliğe geldiği an.'], [v - u + 1, 'Süre sayma değil, uzunluk: $t_2 - t_1$.']], first: `$-5t^2 + ${V}t > ${H}$.`, solution: [`Bir yana topla, $-5$’e böl: $t^2 - ${u + v}t + ${u * v} < 0$.`, `$(t - ${u})(t - ${v}) < 0$: ${u} ile ${v} arası, ${v - u} saniye.`], data: { kind, V, H } }); }
        if (kind === 'alan') { const [n, k] = [int(rng, 5, 12), int(rng, 1, 6)]; const A = n * (n + k); return quiz(rng, { stem: `Bir dikdörtgenin uzun kenarı kısa kenarından ${k} cm fazladır ve kenar uzunlukları santimetre cinsinden tam sayıdır. Alanı ${A} cm²’den **küçük** olduğuna göre, kısa kenarı kaç farklı değer alabilir?`, right: n - 1, wrong: [[n, `Kısa kenar ${n} olursa alan tam ${A} olur.`], [2 * n + k - 1, 'Negatif değerler de sayılmış; uzunluk pozitiftir.'], [n + k, null], [n + k - 1, 'Bu sınır uzun kenar için.']], first: 'Kısa kenara $x$ de.', solution: [`$x(x + ${k}) < ${A}$: $${poly([-A, k, 1])} < 0$, yani $(x - ${n})(x + ${n + k}) < 0$.`, `$x > 0$ olduğundan $0 < x < ${n}$: ${n - 1} değer.`], data: { kind, k, A } }); }
        const [p, q] = until(rng, () => [int(rng, 8, 30), int(rng, 20, 60)], ([a, b]) => b - a > 5 && b - a < 26); const eq = rng() < 0.4;
        return quiz(rng, { stem: `Bir ürün $x$ liradan satıldığında günlük kâr $(x - ${p})(${q} - x)$ liradır. Satış fiyatı tam sayı olduğuna göre, ${eq ? '**zarar edilmeyen**' : 'kârın **pozitif** olduğu'} kaç farklı fiyat vardır?`, right: q - p + (eq ? 1 : -1), wrong: [[q - p + (eq ? -1 : 1), eq ? 'Kârın 0 olduğu iki fiyatta da zarar yok.' : 'Kökler olan fiyatlarda kâr 0; pozitif değil.'], [q - p, 'Uçları ayrıca düşün.'], [q - p + 2, null], [q + p, null]], first: `Kökler ${p} ve ${q}; baş katsayı negatif.`, solution: ['Baş katsayı negatif olduğu için köklerin **arası** pozitiftir.', `${eq ? `${ek(p, 'den')} ${ek(q, 'e')} kadar, uçlar dahil` : `${p} ile ${q} arası, uçlar hariç`}: ${q - p + (eq ? 1 : -1)} fiyat.`], data: { kind, p, q, eq } });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0077', stop: 'isaret', first: 'Çarpım pozitifse işaretler aynı; toplam hangisi olduğunu söyler.', steps: ['$b$ için $f$ ve $g$ pozitif: çarpım da toplam da pozitif. Grafikte sağ uç.', '$c$ için ikisi de negatif: çarpım pozitif, toplam negatif. Sol uç.', '$a$ için işaretler zıt: çarpım negatif. Orta bölge.', '$c < a < b$.'] },
    { code: 'AYT_Sayisal-0105', stop: 'isaret', first: 'İki eşitsizliği ayır; her birini bir yana toplayıp ortak çarpana al.', steps: ['$x^2y^2 < xy$: $xy(xy - 1) < 0$, buradan $0 < xy < 1$.', '$xy < x^2y$: $xy(x - 1) > 0$. $xy > 0$ olduğu için $x > 1$.', '$x > 1$ ve $xy < 1$ ise $y < 1$.', 'I yanlış; II ve III doğru.'] },
    { code: 'AYT_Sayisal-0076', stop: 'delta', first: '$f$, 0’da işaret değiştiriyor; polinom olduğu için $f(0) = 0$.', steps: ['$b = 0$ ve $f(x) = x(x^2 + 9x + a)$.', 'İşaretin yalnız $x$’ten gelmesi için ayraç hep pozitif olmalı: $\\Delta = 81 - 4a < 0$.', '$a > 20{,}25$; en küçük tam sayı 21.'] },
    { code: 'AYT_Sayisal-0109', stop: 'delta', first: 'Mutlak değerin içi için $\\Delta$’ya bak.', steps: ['$x^2 - 2x + 2$ için $\\Delta = 4 - 8 < 0$: hep pozitif, mutlak değer aynen açılır.', '$0 < 2 - 3x < a$ kalır.', '$x = 0, -1, -2, -3, -4$ için $2 - 3x$: 2, 5, 8, 11, 14. Yalnız ilk dördü $a$’dan küçük olmalı: $11 < a \\le 14$.', '$12 + 13 + 14 = 39$.'] },
    { code: 'AYT_Sayisal-0103', stop: 'say', first: 'Kökler $a$ ve 4,5; çözüm köklerin arası.', steps: ['$a < 4{,}5$ ise çözümdeki tam sayılar 4 ve 3: $a = 2$.', '$a > 4{,}5$ ise 5 ve 6: $a = 7$.', '$2 \\cdot 7 = 14$.'] },
  ],
};
