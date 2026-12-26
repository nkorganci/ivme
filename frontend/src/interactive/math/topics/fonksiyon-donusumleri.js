import { int, pick, poly, quiz, range, say, shuffle, signed, tex, until } from '../make.js';
import { valueAt } from './fonksiyon-grafikleri.js';

/** Sahnelerin grafiği: soldan sağa köşeler; tanım [−3, 2], görüntü [−1, 2]. */
export const V = [[-3, 0], [-1, 2], [1, -1], [2, 1]];
export const f = (x) => valueAt(V, x);
/** y = k·f(c(x − a)) + b grafiğinin köşeleri. */
export const moved = ({ a = 0, b = 0, k = 1, c = 1 }, P = V) => P.map(([x, y]) => [x / c + a, k * y + b]);
export const TARGETS = [{ a: 2, k: 1, b: 3 }, { a: -1, k: -1, b: 2 }];
const match = (s, i) => s.hedef === i && s.a === TARGETS[i].a && s.k === TARGETS[i].k && s.b === TARGETS[i].b;

// ---------- Yazım ----------
const plus = (n) => (n ? ` ${signed(n)}` : '');
/** x − a yazımı: a = 2 → x - 2, a = −3 → x + 3. */
const arg = (a) => `x${plus(-a)}`;
export const formula = ({ a = 0, b = 0, k = 1 }) => `${k === 1 ? '' : k === -1 ? '-' : tex(k)}f(${arg(a)})${plus(b)}`;
const pt = ([x, y]) => `$(${tex(x)}, ${tex(y)})$`;
const seg = ([a, b]) => `$[${tex(a)}, ${tex(b)}]$`;
const wrap = (t) => `$${t}$`;
/** f’nin bir noktası verilir, dönüşen grafiğin noktası sorulur. */
function pointQuiz(rng, { p, q, t, right, wrong, first, solution }) {
  return quiz(rng, { stem: `$y = f(x)$ fonksiyonunun grafiği ${pt([p, q])} noktasından geçiyor. $y = ${t}$ fonksiyonunun grafiği aşağıdaki noktaların hangisinden **kesinlikle** geçer?`, right: pt(right), wrong: wrong.map(([v, note]) => [pt(v), note]), first, solution, data: { kind: 'nokta', p, q, t } });
}

// ---------- Kalıp yardımcıları ----------
const SHAPES = [[[-2, 0], [0, 2], [1, -1]], [[-1, -1], [0, 2], [2, 1]], [[-2, 1], [-1, -1], [1, 2]], [[0, 0], [1, 2], [3, -1]], [[-2, -1], [-1, 2], [2, 0]]];
const span = (l, pad = 1) => [Math.min(0, ...l) - pad, Math.max(0, ...l) + pad];
const words = (P) => P.map(([x, y]) => `(${say(x)}, ${say(y)})`).join(', ');

export default {
  id: 'fonksiyon-donusumleri',
  scenes: {
    kaydir: { title: 'Boru hattı', initial: { mod: 'dis', a: 0, b: 0, u: -1 }, smooth: ['a', 'b', 'u'] },
    ayna: { title: 'İki ayna', initial: { dx: 1, dy: 1 }, smooth: ['dx', 'dy'] },
    ger: { title: 'Büyüt ya da hızlandır', initial: { k: 1, c: 1 }, smooth: ['k', 'c'] },
    otur: { title: 'Grafiği hedefe oturt', initial: { hedef: 0, a: 0, k: 1, b: 0 }, smooth: ['a', 'k', 'b'] },
    katla: { title: 'Katla ya da döndür', initial: { egri: 0, mod: 'kat', t: 0 }, smooth: ['t'] },
  },
  stops: [
    {
      id: 'dis', short: 'f(x) + b', title: 'Dışarıdaki sayı yüksekliği değiştirir',
      scene: 'kaydir', setup: { mod: 'dis', a: 0, b: 0, u: -1 },
      wonder: {
        say: '$f$’nin grafiğinde $(1, -1)$ noktası var.',
        ask: '$y = f(x) + 3$ grafiğinde $x = 1$’de hangi nokta bulunur?',
        options: ['$(4, -1)$', '$(1, 2)$', '$(1, -4)$'], answer: 1,
        why: '$x$ hâlâ 1; $f(1) = -1$ çıktıktan **sonra** 3 eklenir: $-1 + 3 = 2$. Nokta 3 yukarı çıkar.',
      },
      mission: {
        say: 'Kesikli çizgi $f$, dolu çizgi $f(x) + b$.',
        goals: [{ text: 'Tepe noktası **5** yüksekliğine çıksın.', done: (s) => s.mod === 'dis' && s.b === 3 }, { text: 'Grafiğin tamamı $x$ ekseninin **altında** kalsın.', done: (s) => s.mod === 'dis' && s.b < -2 }],
        hints: ['Tepe şimdi 2 yüksekliğinde; kaç eklenmeli?', 'En yüksek nokta 2; onu bile sıfırın altına indir.'],
        sample: { mod: 'dis', b: -3 },
      },
      story: [
        { say: 'Boruya $x = -1$ girdi, $f(-1) = 2$ çıktı.', set: { mod: 'dis', a: 0, b: 0, u: -1 } },
        { say: '$+3$ boruda $f$’den **sonra**: çıkan 2, 5 oldu. Nokta 3 yukarı.', set: { b: 3 } },
        { say: '$x = 1$ için de aynı: $-1$ idi, 2 oldu. Her nokta aynı kadar çıkar; şekil bozulmaz.', set: { u: 1 } },
        { say: '$f(x) - 2$: bütün grafik 2 aşağı.', set: { b: -2 } },
        { say: '$x$’lere dokunulmadı: tanım kümesi aynı. Görüntü kümesi $[-1, 2]$ iken $[-3, 0]$ oldu.', set: {} },
      ],
      rule: '$y = f(x) + b$: her noktanın yüksekliğine $b$ eklenir.\n\n- $b > 0$ ise $b$ birim **yukarı**, $b < 0$ ise aşağı.\n- $(p, q) \\to (p, q + b)$\n- Tanım kümesi değişmez, görüntü kümesi $b$ kayar.',
      hook: { icon: '🛗', cue: '$f(x) + b$ grafiği nereye gider?', line: 'Dışarıdaki sayı asansördür: yazdığı gibi yukarı, aşağı.', means: 'Sayı $f$’den sonra geldiği için yalnız çıkan değere, yani yüksekliğe eklenir. Tersine çevirmeye gerek yok.' },
      check: (rng) => {
        const kind = pick(rng, ['nokta', 'goruntu', 'eksen']); const b = pick(rng, [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
        if (kind === 'nokta') { const [p, q] = until(rng, () => [int(rng, -6, 6), int(rng, -6, 6)], ([x, y]) => x && y && x !== y); return pointQuiz(rng, { p, q, t: `f(x)${plus(b)}`, right: [p, q + b], wrong: [[[p + b, q], 'Sayı dışarıda; $x$ değişmez.'], [[p - b, q], 'Sayı dışarıda; $x$ değişmez.'], [[p, q - b], 'Dışarıdaki sayı yazdığı gibi eklenir.'], [[p + b, q + b], 'Yalnız yükseklik değişir.']], first: '$x$ aynı kalır; çıkan değere bak.', solution: [`$x = ${p}$ için $f(${p}) = ${q}$.`, `$${q} ${signed(b)} = ${q + b}$: ${pt([p, q + b])}.`] }); }
        const [m, M] = until(rng, () => [int(rng, -7, 2), int(rng, 1, 8)], ([x, y]) => y - x > 2);
        if (kind === 'goruntu') return quiz(rng, { stem: `$f$ fonksiyonunun görüntü kümesi ${seg([m, M])} olduğuna göre, $y = f(x)${plus(b)}$ fonksiyonunun görüntü kümesi aşağıdakilerden hangisidir?`, right: seg([m + b, M + b]), wrong: [[seg([m - b, M - b]), 'İşaret ters: dışarıdaki sayı yazdığı gibi eklenir.'], [seg([m, M]), 'Tanım kümesi değişmez; görüntü kümesi değişir.'], [seg([m, M + b].sort((x, y) => x - y)), 'İki uca da eklenir.'], [seg([m + b, M].sort((x, y) => x - y)), 'İki uca da eklenir.']], first: 'En küçük ve en büyük değere ekle.', solution: [`$${m} ${signed(b)} = ${m + b}$ ve $${M} ${signed(b)} = ${M + b}$.`], data: { kind, m, M, t: `f(x)${plus(b)}` } });
        const [lo, hi] = [int(rng, 2, 9), int(rng, 1, 9)]; const up = rng() < 0.6;
        return quiz(rng, { stem: `Grafiği kesintisiz bir eğri olan $f$ fonksiyonunun en küçük değeri $${-lo}$, en büyük değeri $${hi}$ olarak veriliyor. $y = f(x) ${up ? '+' : '-'} k$ fonksiyonunun grafiği $x$ eksenini **kesmediğine** göre, $k$ pozitif tam sayısı en az kaçtır?`, right: up ? lo + 1 : hi + 1, wrong: [[up ? lo : hi, 'Bu değerde grafik eksene değer.'], [up ? hi + 1 : lo + 1, 'Öbür uca bakılmış; hangi uç eksene doğru iniyor?'], [up ? hi : lo, null], [lo + hi, null], [lo + hi + 1, null]], first: up ? 'En alçak nokta bile eksenin üstüne çıkmalı.' : 'En yüksek nokta bile eksenin altına inmeli.', solution: [up ? `$${-lo} + k > 0$: $k > ${lo}$.` : `$${hi} - k < 0$: $k > ${hi}$.`, `En küçük tam sayı ${up ? lo + 1 : hi + 1}.`], data: { kind, lo, hi, up } });
      },
    },
    {
      id: 'ic', short: 'f(x − a)', title: 'İçerideki eksi, geç kalmaktır',
      scene: 'kaydir', setup: { mod: 'ic', a: 0, b: 0, u: -1 },
      wonder: {
        say: 'Bir film saat 20.00’de başlıyor. İkinci kanal aynı filmi **2 saat gecikmeli** yayımlıyor.',
        ask: 'İkinci kanalın zaman çizelgesi birinciye göre nereye kayar?',
        options: ['2 saat sola (daha erken)', '2 saat sağa (daha geç)', 'Yukarı'], answer: 1,
        why: 'İkinci kanal $t$ anında, birincinin $t - 2$ anındaki sahnesini gösterir: $f(t - 2)$. Her sahne 2 saat **sonra** görünür; çizelge sağa kayar.',
      },
      mission: {
        say: 'Boruda sayı artık $f$’den **önce**. İzlenen noktayı $u$ ile değiştir.',
        goals: [{ text: 'Tepe noktası $x = 2$’ye gelsin.', done: (s) => s.mod === 'ic' && s.a === 3 }, { text: '$y = f(x + 2)$ grafiğini oluştur.', done: (s) => s.mod === 'ic' && s.a === -2 }],
        hints: ['Tepe şimdi $x = -1$’de; kaç birim sağa?', '$x + 2 = x - (-2)$.'],
        sample: { mod: 'ic', a: -2 },
      },
      story: [
        { say: '$y = f(x - 2)$. Boruda $-2$, $f$’den **önce**: çıkana değil, girene dokunuyor.', set: { mod: 'ic', a: 2, b: 0, u: -1 } },
        { say: 'Tepe, $f$’ye $-1$ girince çıkar. $x - 2 = -1$ olması için $x = 1$ gerekir: tepe $-1$’den 1’e, 2 **sağa** gitti.', set: {} },
        { say: 'Dip için $f$’ye 1 girmeli: $x - 2 = 1$, $x = 3$. O da 2 sağa.', set: { u: 1 } },
        { say: '$f(x + 1)$: içeri 1 fazla giriyor; aynı değere 1 **erken** ulaşılır. Grafik 1 sola.', set: { a: -1, u: -1 } },
        { say: 'Yükseklikler değişmedi. Görüntü kümesi aynı; tanım kümesi $[-3, 2]$ iken $[-4, 1]$ oldu.', set: {} },
      ],
      rule: '$y = f(x - a)$: grafik $a$ birim **sağa** kayar ($a < 0$ ise sola).\n\n- $(p, q) \\to (p + a, q)$\n- Neden ters görünür? $f$’ye $p$ girmesi için $x - a = p$, yani $x = p + a$ olmalı.\n- Görüntü kümesi değişmez, tanım kümesi kayar.',
      hook: { icon: '⏰', cue: '$x - 2$ neden **sağa** kaydırır?', line: 'Eksi 2: film 2 saat geç başlar.', means: '$f(x - 2)$, 2 birim önceki sahneyi gösterir. Aynı sahneyi görmek için 2 birim daha beklersin; bütün grafik sağa gider.' },
      check: (rng) => {
        const kind = pick(rng, ['nokta', 'kok', 'tanim']); const a = pick(rng, [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]); const t = `f(${arg(a)})`; const way = `${Math.abs(a)} birim ${a > 0 ? 'sağa' : 'sola'}`;
        if (kind === 'nokta') { const [p, q] = until(rng, () => [int(rng, -6, 6), int(rng, -6, 6)], ([x, y]) => x && y && x !== y); return pointQuiz(rng, { p, q, t, right: [p + a, q], wrong: [[[p - a, q], `Aynı değer için $f$’ye $${p}$ girmeli: $${arg(a)} = ${p}$.`], [[p, q - a], 'Sayı içeride; yükseklik değişmez.'], [[p, q + a], 'Sayı içeride; yükseklik değişmez.'], [[p + a, q - a], null]], first: `$${arg(a)} = ${p}$ denklemini çöz.`, solution: [`$${arg(a)} = ${p}$ için $x = ${p + a}$ ve $y = f(${p}) = ${q}$.`, `Nokta ${way} kaydı: ${pt([p + a, q])}.`] }); }
        if (kind === 'kok') { const n = pick(rng, [2, 3, 3]); const roots = shuffle(rng, range(-5, 7)).slice(0, n).sort((x, y) => x - y); const S = roots.reduce((x, y) => x + y, 0); return quiz(rng, { stem: `$f(x) = 0$ denkleminin kökleri $${roots.join('$, $')}$ olduğuna göre, $${t} = 0$ denkleminin kökleri toplamı kaçtır?`, right: S + n * a, wrong: [[S - n * a, `Grafik ${way} kayar; kökler de öyle.`], [S + a, `Her kök kayar; ${n} kök var.`], [S, 'Kökler yerinde kalmaz.'], [S - a, null], [S + n * a + 1, null]], first: `Kökler ${way} kayar.`, solution: [`Yeni kökler: $${roots.map((r) => r + a).join('$, $')}$.`, `Toplam $${S + n * a}$.`], data: { kind, roots, t } }); }
        const [m, M] = until(rng, () => [int(rng, -7, 3), int(rng, 0, 8)], ([x, y]) => y - x > 2); return quiz(rng, { stem: `$f$ fonksiyonunun tanım kümesi ${seg([m, M])} olduğuna göre, $y = ${t}$ fonksiyonunun **en geniş** tanım kümesi aşağıdakilerden hangisidir?`, right: seg([m + a, M + a]), wrong: [[seg([m - a, M - a]), `$f$’ye $[${m}, ${M}]$ girmeli: $${m} \\le ${arg(a)} \\le ${M}$ çöz.`], [seg([m, M]), 'İçerideki sayı tanım kümesini kaydırır.'], [seg([m + a, M].sort((x, y) => x - y)), 'İki uç da kayar.'], [seg([m, M + a].sort((x, y) => x - y)), 'İki uç da kayar.']], first: `$${m} \\le ${arg(a)} \\le ${M}$.`, solution: [`$${m} \\le ${arg(a)} \\le ${M}$ eşitsizliğinin her yanına $${a}$ ekle.`, `$${m + a} \\le x \\le ${M + a}$.`], data: { kind, m, M, t } });
      },
    },
    {
      id: 'ayna', short: '−f(x), f(−x)', title: 'Eksi nerede, ayna orada',
      scene: 'ayna', setup: { dx: 1, dy: 1 },
      wonder: {
        say: '$f$’nin tepe noktası $(-1, 2)$.',
        ask: '$y = f(-x)$ grafiğinde tepe nerede?',
        options: ['$(-1, -2)$', '$(1, 2)$', '$(1, -2)$'], answer: 1,
        why: 'Eksi içeride; $x$’e dokunur. $f$’ye $-1$ girmesi için $x = 1$ gerekir, yükseklik aynı kalır.',
      },
      mission: {
        say: 'İki eksiyi ayrı ayrı aç kapat; katlanmayı izle.',
        goals: [{ text: 'Tepe $(-1, -2)$ olsun.', done: (s) => s.dx === 1 && s.dy === -1 }, { text: 'Tepe $(1, 2)$ olsun.', done: (s) => s.dx === -1 && s.dy === 1 }],
        hints: ['Yalnız yükseklik işaret değiştiriyor: eksi dışarıda.', 'Yalnız $x$ işaret değiştiriyor: eksi içeride.'],
        sample: { dx: -1, dy: 1 },
      },
      story: [
        { say: '$-f(x)$: eksi **dışarıda**, yükseklikler işaret değiştirir. Tepe $(-1, 2)$, $(-1, -2)$ oldu.', set: { dx: 1, dy: -1 } },
        { say: 'Grafik $x$ eksenine göre katlandı. Kökler yerinde: 0’ın eksilisi yine 0.', set: {} },
        { say: '$f(-x)$: eksi **içeride**, $x$’ler işaret değiştirir. Tepe $(1, 2)$.', set: { dx: -1, dy: 1 } },
        { say: 'Grafik $y$ eksenine göre katlandı. $y$ eksenini kestiği nokta yerinde.', set: {} },
        { say: '$-f(-x)$: ikisi birden, orijine göre simetri. $(-1, 2)$, $(1, -2)$ oldu.', set: { dx: -1, dy: -1 } },
      ],
      rule: '- $y = -f(x)$: $x$ eksenine göre yansıma, $(p, q) \\to (p, -q)$\n- $y = f(-x)$: $y$ eksenine göre yansıma, $(p, q) \\to (-p, q)$\n- $y = -f(-x)$: orijine göre simetri, $(p, q) \\to (-p, -q)$\n\n$f$ çiftse $f(-x)$ grafiği değiştirmez; tekse $-f(-x)$ değiştirmez.',
      hook: { icon: '🪞', cue: '$-f(x)$ ile $f(-x)$ nasıl ayrılır?', line: 'Dıştaki eksi suya yansıtır, içteki eksi filmi geri sarar.', means: 'Suya yansıyan dağ baş aşağı durur (yükseklik ters). Geri sarılan filmde zaman terstir (sağ-sol ters). Eksinin yeri hangisi olduğunu söyler.' },
      check: (rng) => {
        if (rng() < 0.4) {
          const [b, c, a] = until(rng, () => [int(rng, -7, 7), int(rng, -8, 8), pick(rng, [1, 1, 2, -1])], ([x, y]) => x && y); const out = rng() < 0.5; const P = (s, u, v) => poly([s * c * v, s * b * u, s * a * v]); const right = out ? P(-1, 1, 1) : P(1, -1, 1);
          return quiz(rng, { stem: `$f(x) = ${poly([c, b, a])}$ fonksiyonunun grafiğinin **$${out ? 'x' : 'y'}$ eksenine göre** yansıması hangi fonksiyonun grafiğidir?`, right: wrap(right), wrong: [[wrap(out ? P(1, -1, 1) : P(-1, 1, 1)), out ? 'Bu $f(-x)$: $y$ eksenine göre yansıma.' : 'Bu $-f(x)$: $x$ eksenine göre yansıma.'], [wrap(P(-1, -1, 1)), 'Bu $-f(-x)$: orijine göre simetri.'], [wrap(poly([-c, b, a])), 'Yalnız sabit terimin işareti değişmiş.'], [wrap(poly([c, b, -a])), 'Yalnız $x^2$’nin işareti değişmiş.']], first: out ? 'Yükseklikler işaret değiştirir: $-f(x)$.' : '$x$ yerine $-x$ yaz.', solution: [out ? `$-f(x) = -(${poly([c, b, a])}) = ${right}$.` : `$f(-x) = ${right}$; yalnız tek kuvvetin işareti değişir.`], data: { kind: 'kural', src: poly([c, b, a]), t: out ? '-f(x)' : 'f(-x)' } });
        }
        const [p, q] = until(rng, () => [int(rng, -8, 8), int(rng, -8, 8)], ([x, y]) => x && y && Math.abs(x) !== Math.abs(y)); const t = pick(rng, ['-f(x)', 'f(-x)', '-f(-x)']); const all = { '-f(x)': [p, -q], 'f(-x)': [-p, q], '-f(-x)': [-p, -q] }; const note = { '-f(x)': 'Bu $-f(x)$ için.', 'f(-x)': 'Bu $f(-x)$ için.', '-f(-x)': 'Bu $-f(-x)$ için.' };
        return pointQuiz(rng, { p, q, t, right: all[t], wrong: [...Object.keys(all).filter((k) => k !== t).map((k) => [all[k], note[k]]), [[q, p], 'Koordinatlar yer değiştirmez; o, ters fonksiyon.'], [[p, q], 'Bu eski nokta.']], first: 'Eksi içeride mi, dışarıda mı?', solution: [{ '-f(x)': 'Eksi dışarıda: yalnız $y$ işaret değiştirir.', 'f(-x)': 'Eksi içeride: yalnız $x$ işaret değiştirir.', '-f(-x)': 'İki eksi var: $x$ de $y$ de işaret değiştirir.' }[t], `Nokta ${pt(all[t])}.`] });
      },
    },
    {
      id: 'germe', short: 'k·f(x), f(kx)', title: 'Dıştaki kat büyütür, içteki kat hızlandırır',
      scene: 'ger', setup: { k: 1, c: 1 },
      wonder: {
        say: 'Bir video **2 kat hızlı** oynatılıyor: $f(2t)$.',
        ask: 'Videonun süresi ne olur?',
        options: ['İki katına çıkar', 'Yarıya iner', 'Değişmez'], answer: 1,
        why: 'Hızlı oynayan video çabuk biter. $f(2t)$ grafiği yatayda **yarıya** sıkışır; içerideki kat yine tersine çalışır.',
      },
      mission: {
        say: 'Dıştaki kat $k$, içteki kat $c$: $y = k \\cdot f(cx)$.',
        goals: [{ text: 'Yükseklikler 2 katına çıksın, genişlik **aynı** kalsın.', done: (s) => s.k === 2 && s.c === 1 }, { text: 'Genişlik yarıya insin, yükseklikler **aynı** kalsın.', done: (s) => s.k === 1 && s.c === 2 }],
        hints: ['Çıkan değeri çarp: dıştaki kat.', 'Filmi hızlandır: içteki kat.'],
        sample: { k: 1, c: 2 },
      },
      story: [
        { say: '$2f(x)$: her yükseklik 2 katı. Tepe 2 idi, 4; dip $-1$ idi, $-2$.', set: { k: 2, c: 1 } },
        { say: 'Kökler ve tanım kümesi yerinde: 0’ın iki katı 0.', set: {} },
        { say: '$f(2x)$: $x = 1$ girince $f$’ye 2 gider. Grafik 2 kat erken bitiyor: tanım kümesi $[-3, 2]$ iken $[-1{,}5, 1]$.', set: { k: 1, c: 2 } },
        { say: '$f\\left(\\dfrac{x}{2}\\right)$: yavaş çekim. Genişlik 2 katına çıktı.', set: { c: 0.5 } },
        { say: 'Dıştaki kat yazdığı gibi, içteki kat **bölerek** çalışır: $(p, q) \\to \\left(\\dfrac{p}{c}, kq\\right)$.', set: { k: 2, c: 2 } },
      ],
      rule: '- $y = k \\cdot f(x)$: yükseklikler $k$ katı, $(p, q) \\to (p, kq)$. Kökler yerinde.\n- $y = f(cx)$: genişlik $c$’ye **bölünür**, $(p, q) \\to \\left(\\dfrac{p}{c}, q\\right)$. $y$ eksenini kestiği yer yerinde.\n- Kat negatifse ayrıca yansıma vardır.',
      hook: { icon: '⏩', cue: '$f(2x)$ grafiği genişler mi, daralır mı?', line: 'İki kat hızlı film, yarı sürede biter.', means: 'İçerideki 2, $f$’ye giren sayıyı büyütür; aynı sahneye yarı yolda varılır. Yatay ölçü 2’ye bölünür.' },
      check: (rng) => {
        const kind = pick(rng, ['nokta', 'nokta', 'kok', 'goruntu']); const c = pick(rng, [2, 3, 4]); const inner = rng() < 0.5; const slow = rng() < 0.4; const t = inner ? (slow ? `f\\left(\\dfrac{x}{${c}}\\right)` : `f(${c}x)`) : `${c}f(x)`;
        if (kind === 'nokta') { const [p, q] = until(rng, () => [c * int(rng, -3, 3), c * int(rng, -3, 3)], ([x, y]) => x && y && x !== y); const right = inner ? (slow ? [p * c, q] : [p / c, q]) : [p, q * c]; return pointQuiz(rng, { p, q, t, right, wrong: [[inner ? (slow ? [p / c, q] : [p * c, q]) : [p, q / c], inner ? 'İçerideki kat tersine çalışır.' : 'Dışarıdaki kat yazdığı gibi çalışır.'], [inner ? [p, q * c] : [p * c, q], inner ? 'Kat içeride; yükseklik değişmez.' : 'Kat dışarıda; $x$ değişmez.'], [inner ? [p, q / c] : [p / c, q], inner ? 'Kat içeride; yükseklik değişmez.' : 'Kat dışarıda; $x$ değişmez.'], [[p, q], 'Bu eski nokta.']], first: inner ? `$f$’ye $${p}$ girmesi için $x$ kaç olmalı?` : 'Çıkan değeri çarp.', solution: [inner ? `$${slow ? `\\dfrac{x}{${c}}` : `${c}x`} = ${p}$: $x = ${right[0]}$, $y = ${q}$.` : `$x = ${p}$ için $${c} \\cdot f(${p}) = ${c} \\cdot ${q < 0 ? `(${q})` : q} = ${q * c}$.`, `Nokta ${pt(right)}.`] }); }
        if (kind === 'kok') { const n = pick(rng, [2, 3]); const roots = shuffle(rng, range(-4, 6).filter(Boolean)).slice(0, n).map((r) => r * c).sort((x, y) => x - y); const S = roots.reduce((x, y) => x + y, 0); const T = `f(${c}x)`; return quiz(rng, { stem: `$f(x) = 0$ denkleminin kökleri $${roots.join('$, $')}$ olduğuna göre, $${T} = 0$ denkleminin kökleri toplamı kaçtır?`, right: S / c, wrong: [[S * c, 'İçerideki kat kökleri böler, çarpmaz.'], [S, 'Kökler yerinde kalmaz; o, dışarıdaki kat için.'], [S - c, null], [S / c + 2, null], [S / c - 1, null]], first: `$${c}x$ eski köklere eşit olmalı.`, solution: [`Yeni kökler: $${roots.map((r) => r / c).join('$, $')}$.`, `Toplam $${S / c}$.`], data: { kind, roots, t: T } }); }
        const [m, M] = until(rng, () => [int(rng, -5, 1), int(rng, 1, 6)], ([x, y]) => y - x > 1); const k = pick(rng, [2, 3, -2, -3, -1]); const T = `${k === -1 ? '-' : k}f(x)`; const right = [k * m, k * M].sort((x, y) => x - y); return quiz(rng, { stem: `$f$ fonksiyonunun görüntü kümesi ${seg([m, M])} olduğuna göre, $y = ${T}$ fonksiyonunun görüntü kümesi aşağıdakilerden hangisidir?`, right: seg(right), wrong: [[seg([m, M]), 'Dışarıdaki kat yükseklikleri değiştirir.'], [seg([Math.abs(k) * m, Math.abs(k) * M]), k < 0 ? 'Negatif sayıyla çarpınca uçlar yer değiştirir.' : null], [seg([m + k, M + k]), 'Çarpma yerine toplama yapılmış.'], [seg([-right[1], -right[0]]), null], [seg([right[0], Math.abs(M)].sort((x, y) => x - y)), null]], first: 'İki ucu da çarp; sırasına dikkat et.', solution: [`$${k} \\cdot ${m < 0 ? `(${m})` : m} = ${k * m}$ ve $${k} \\cdot ${M} = ${k * M}$.`, `Küçükten büyüğe: ${seg(right)}.`], data: { kind, m, M, t: T } });
      },
    },
    {
      id: 'sira', short: 'k·f(x − a) + b', title: 'Borudaki sırayı izle',
      scene: 'otur', setup: { hedef: 0, a: 0, k: 1, b: 0 },
      wonder: {
        say: '$y = 2f(x) + 3$ ve $f(1) = -1$.',
        ask: '$x = 1$’de yeni yükseklik kaç?',
        options: ['$2 \\cdot (-1 + 3) = 4$', '$2 \\cdot (-1) + 3 = 1$'], answer: 1,
        why: 'İşlem önceliği: önce çarp, sonra ekle. Boruda ×2, +3’ten önce gelir.',
      },
      mission: {
        say: 'Üç düğmeyle dolu grafiği turuncu kesikli hedefe oturt.',
        goals: [{ text: '**1. hedefi** tuttur.', done: (s) => match(s, 0) }, { text: '**2. hedefi** tuttur.', done: (s) => match(s, 1) }],
        hints: ['Şekil aynı; yalnız kaymış. Tepeyi tepeye götür: kaç sağa, kaç yukarı?', 'Hedef baş aşağı: önce $k = -1$. Sonra kaydır.'],
        sample: { hedef: 1, a: -1, k: -1, b: 2 },
      },
      story: [
        { say: '$y = -2f(x - 3) + 1$ karışık görünür; boruda sırası bellidir. Tepe $(-1, 2)$’yi izle.', set: { hedef: 2, a: 0, k: 1, b: 0 } },
        { say: '$f$’den **önce**: $x - 3$. Grafik 3 sağa; tepe $(2, 2)$.', set: { a: 3 } },
        { say: '$f$’den **sonra** ilk iş çarpma: $2 \\cdot (-2) = -4$. Nokta $(2, -4)$.', set: { k: -2 } },
        { say: 'En son ekleme: $-4 + 1 = -3$. Nokta $(2, -3)$.', set: { b: 1 } },
        { say: 'Önce ekleyip sonra çarpsaydın $-2 \\cdot (2 + 1) = -6$ çıkardı; o, $-2(f(x - 3) + 1)$ olurdu.', set: {} },
      ],
      rule: '$y = k \\cdot f(x - a) + b$ için $(p, q) \\to (p + a, \\; kq + b)$.\n\n1. İçerisi: $x$ yönü, **tersine**.\n2. Dıştaki çarpan: yükseklik kat, negatifse ters.\n3. Dıştaki toplam: yukarı, aşağı.\n\nGeri giderken: $f$’nin içine giren sayıyı bul, sonra $f$’yi yalnız bırak.',
      hook: { icon: '🚰', cue: 'Karışık bir dönüşümde önce ne yapılır?', line: 'x girer; içerisi, f, çarp, ekle.', means: 'Boru hattını soldan sağa izle. $f$’den önceki işlem yatayda tersine, sonraki işlemler dikeyde yazdığı sırayla çalışır.' },
      check: (rng) => {
        const [p, q, a, k, b] = until(rng, () => [int(rng, -5, 5), int(rng, -4, 5), pick(rng, [-4, -3, -2, -1, 1, 2, 3, 4]), pick(rng, [2, 3, -1, -2, -3]), pick(rng, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5])], ([x, y]) => x && y && x !== y); const t = formula({ a, k, b }); const next = [p + a, k * q + b];
        if (rng() < 0.55) return pointQuiz(rng, { p, q, t, right: next, wrong: [[[p - a, next[1]], 'İçerideki sayı tersine çalışır.'], [[p + a, k * (q + b)], 'Önce çarp, sonra ekle.'], [[p + a, q + b], 'Çarpan unutulmuş.'], [[p, next[1]], '$x$ de değişir.']], first: `$${arg(a)} = ${p}$ denklemini çöz.`, solution: [`$x = ${p + a}$ girince $f(${p}) = ${q}$ kullanılır.`, `$y = ${k} \\cdot ${q < 0 ? `(${q})` : q} ${signed(b)} = ${next[1]}$. Nokta ${pt(next)}.`] });
        return quiz(rng, { stem: `$y = ${t}$ fonksiyonunun grafiği ${pt(next)} noktasından geçtiğine göre, $y = f(x)$ fonksiyonunun grafiği aşağıdaki noktaların hangisinden **kesinlikle** geçer?`, right: pt([p, q]), wrong: [[pt([next[0] + a, q]), 'Verilen $x$’i $f$’nin içine koy.'], [pt([p, next[1]]), '$f$’yi yalnız bırakmadın.'], [pt([p, next[1] - b]), 'Çarpana bölmeyi unuttun.'], [pt([next[0], q]), '$f$’nin içine giren sayı bu değil.']], first: `$x = ${next[0]}$ yaz; $f$’nin içine kaç giriyor?`, solution: [`$${next[0]} ${signed(-a)} = ${p}$: $${next[1]} = ${k === -1 ? '-' : k}f(${p}) ${signed(b)}$.`, `$${k === -1 ? '-' : k}f(${p}) = ${next[1] - b}$, $f(${p}) = ${q}$. Nokta ${pt([p, q])}.`], data: { kind: 'geri', X: next[0], Y: next[1], t } });
      },
    },
  ],
  patterns: [
    {
      id: 'hangi-donusum', title: 'İki grafikten dönüşümü tanı', exam: 'AYT',
      see: '$f$ ile $g$ aynı şeklin iki hâli; “$g(x)$ aşağıdakilerden hangisidir?”',
      move: 'Şekildeki **bir köşeyi** izle: nereden nereye gitti? Yatay değişim içeri (ters işaretle), dikey değişim dışarı yazılır.',
      trap: 'Sağa kaymayı $f(x + a)$ diye yazmak.',
      make: (rng) => {
        const P = pick(rng, SHAPES); const kind = pick(rng, ['otele', 'otele', 'yansit', 'ger']); let [Q, right, wrong, sol] = [P, '', [], ''];
        if (kind === 'otele') { const [a, b] = until(rng, () => [int(rng, -3, 3), int(rng, -3, 3)], ([x, y]) => x && y && Math.abs(x) !== Math.abs(y)); Q = moved({ a, b }, P); right = formula({ a, b }); wrong = [[formula({ a: -a, b }), 'Yatay kayma içeride **ters** işaretle yazılır.'], [formula({ a, b: -b }), 'Dikey kayma dışarıda aynı işaretle yazılır.'], [formula({ a: -a, b: -b }), null], [formula({ a: b, b: a }), 'Yatay ve dikey kayma karışmış.']]; sol = `İlk köşe ${pt(P[0])} iken ${pt(Q[0])}: ${Math.abs(a)} ${a > 0 ? 'sağa' : 'sola'}, ${Math.abs(b)} ${b > 0 ? 'yukarı' : 'aşağı'}.`; }
        else if (kind === 'yansit') { const t = pick(rng, ['-f(x)', 'f(-x)', '-f(-x)']); const [u, v] = [t.includes('(-x)') ? -1 : 1, t[0] === '-' ? -1 : 1]; Q = P.map(([x, y]) => [u * x, v * y]).sort((x, y) => x[0] - y[0]); right = t; wrong = [...['-f(x)', 'f(-x)', '-f(-x)'].filter((x) => x !== t).map((x) => [x, 'Bir köşenin hangi koordinatının işaret değiştirdiğine bak.']), ['f(x) - 2', null], ['f(x - 2)', null]]; sol = `${pt(P[0])} köşesi ${pt([u * P[0][0], v * P[0][1]])} oldu: ${u < 0 && v < 0 ? 'iki koordinat da' : u < 0 ? 'yalnız $x$' : 'yalnız $y$'} işaret değiştirdi.`; }
        else { const t = pick(rng, ['2f(x)', '\\dfrac{1}{2}f(x)', 'f(2x)', 'f\\left(\\dfrac{x}{2}\\right)']); const [k, c] = { '2f(x)': [2, 1], '\\dfrac{1}{2}f(x)': [0.5, 1], 'f(2x)': [1, 2], 'f\\left(\\dfrac{x}{2}\\right)': [1, 0.5] }[t]; Q = moved({ k, c }, P); right = t; wrong = ['2f(x)', '\\dfrac{1}{2}f(x)', 'f(2x)', 'f\\left(\\dfrac{x}{2}\\right)', 'f(x) + 2'].filter((x) => x !== t).map((x) => [x, x.startsWith('f(x)') ? 'Şekil kaymadı; ölçüsü değişti.' : 'Genişlik mi değişti, yükseklik mi?']); sol = k !== 1 ? `Yatay ölçü aynı, yükseklikler ${k === 2 ? '2 katı' : 'yarısı'}.` : `Yükseklikler aynı, genişlik ${c === 2 ? 'yarısı: içeride 2 kat' : '2 katı: içeride yarım'}.`; }
        const all = [...P, ...Q]; return quiz(rng, {
          stem: 'Şekilde $f$ (mavi) ve $g$ (kırmızı) fonksiyonlarının grafikleri verilmiştir. Buna göre $g(x)$ aşağıdakilerden hangisidir?', right: wrap(right), wrong: wrong.map(([v, note]) => [wrap(v), note]),
          figure: { x: span(all.map(([x]) => x)), y: span(all.map(([, y]) => y)), xTickStep: 1, yTickStep: 1, xLabel: 'x', yLabel: 'y', height: 280, items: [{ type: 'poly', points: P, color: 'blue', width: 3.4 }, { type: 'poly', points: Q, color: 'red', width: 3.4 }, ...P.map(([x, y]) => ({ type: 'point', x, y, color: 'blue', r: 4 })), ...Q.map(([x, y]) => ({ type: 'point', x, y, color: 'red', r: 4 }))], ariaLabel: `f köşeleri ${words(P)}; g köşeleri ${words(Q)}` },
          first: 'Bir köşe seç; yeni yerine bak.', solution: [sol, `$g(x) = ${right}$.`], data: { P, Q },
        });
      },
    },
    {
      id: 'kok-toplami', title: 'f(ax + b) = 0 köklerinin toplamı', exam: 'AYT',
      see: '“$f(x) = 0$’ın 3 kökünün toplamı 9 ise $f(2x - 3) = 0$’ın kökler toplamı kaçtır?”',
      move: 'Her eski kök $r$ için $2x - 3 = r$ çöz; sonra **topla**. Tek tek kökleri bilmek gerekmez.',
      trap: 'Kaydırmayı bir kez yapmak; kök sayısı kadar yapılır.',
      make: (rng) => {
        const [n, a, b, roots] = until(rng, () => { const k = int(rng, 2, 4); return [k, pick(rng, [1, 2, -1, 3]), pick(rng, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), shuffle(rng, range(-5, 8)).slice(0, k)]; }, ([k, u, v, l]) => (l.reduce((x, y) => x + y, 0) - k * v) % u === 0 && l.reduce((x, y) => x + y, 0) !== 0); const S = roots.reduce((x, y) => x + y, 0); const right = (S - n * b) / a; const inner = a === -1 ? `${b} - x` : `${a === 1 ? '' : a}x ${signed(b)}`; const t = `f(${inner})`;
        return quiz(rng, {
          stem: `$y = f(x)$ fonksiyonunun grafiği $x$ eksenini ${n} farklı noktada kesiyor ve bu noktaların apsisleri toplamı $${S}$ oluyor. Buna göre $${t} = 0$ denkleminin kökleri toplamı kaçtır?`, right,
          wrong: [[(S - b) % a === 0 ? (S - b) / a : null, `Kaydırma ${n} kökün her birine uygulanır.`], [(S + n * b) % a === 0 ? (S + n * b) / a : null, 'İçerideki sayının işareti ters alınmış.'], [S, null], [a !== 1 ? S - n * b : null, 'İçerideki katsayıya bölmeyi unuttun.'], [right + n, null], [right - 1, null]],
          first: `$${inner} = r$ denkleminden $x$’i çek.`, solution: [`$x = ${a === -1 ? `${b} - r` : a === 1 ? `r ${signed(-b)}` : `\\dfrac{r ${signed(-b)}}{${a}}`}$; ${n} kök için topla.`, `$${a === -1 ? `${n} \\cdot ${b < 0 ? `(${b})` : b} - ${S < 0 ? `(${S})` : S}` : a === 1 ? `${S} ${signed(-n * b)}` : `\\dfrac{${S} ${signed(-n * b)}}{${a}}`} = ${right}$.`], data: { roots, t },
        });
      },
    },
    {
      id: 'nokta-geri', title: 'Yeni grafikten eskiye dön', exam: 'AYT',
      see: '“$y = 3 - f(x + 2)$ grafiği $A(1, 5)$’ten geçiyorsa $f$ hangi noktadan geçer?”',
      move: '$x$’i yerine koy, $f$’nin içini hesapla; sonra $f$’yi yalnız bırak.',
      trap: 'Dönüşümü ezberden tersine çevirmeye çalışmak; işaretler karışır.',
      make: (rng) => {
        const [p, q, r, s, m] = until(rng, () => [int(rng, -6, 6), int(rng, -7, 7), pick(rng, [-4, -3, -2, -1, 1, 2, 3, 4]), int(rng, -6, 8), pick(rng, ['eksi', 'ters', 'iki'])], ([x, y, , c]) => x && y && c && x !== y); const inner = m === 'ters' ? `${tex(r)} - x` : `x ${signed(r)}`; const X = m === 'ters' ? r - p : p - r; const k = m === 'iki' ? 2 : -1; const Y = m === 'ters' ? q + s : k * q + s; const t = m === 'eksi' ? `${s} - f(${inner})` : m === 'ters' ? `f(${inner}) ${signed(s)}` : `2f(${inner}) ${signed(s)}`;
        return quiz(rng, {
          stem: `$y = ${t}$ fonksiyonunun grafiği $A(${X}, ${Y})$ noktasından geçtiğine göre, $y = f(x)$ fonksiyonunun grafiği aşağıdaki noktaların hangisinden **kesinlikle** geçer?`, right: pt([p, q]),
          wrong: [[pt([p, -q]), '$f$’nin önündeki işarete dikkat et.'], [pt([X, q]), '$f$’nin içine giren sayı $x$’in kendisi değil.'], [pt([p, Y]), '$f$’yi yalnız bırakmadın.'], [pt([2 * X - p, q]), 'İçeriyi tersine çevirmişsin; yalnız yerine koy.'], [pt([p, Y - s]), null], [pt([p + 1, q]), null]],
          first: `$x = ${X}$ yaz.`, solution: [`İçerisi: $${inner.replace('x', X < 0 ? `(${X})` : X)} = ${p}$.`, `$${Y} = ${m === 'eksi' ? `${s} - f(${p})` : m === 'ters' ? `f(${p}) ${signed(s)}` : `2f(${p}) ${signed(s)}`}$: $f(${p}) = ${q}$.`], data: { kind: 'geri', X, Y, t },
        });
      },
    },
    {
      id: 'alan', title: 'Dönüşümde alan nasıl değişir?', exam: 'AYT',
      see: '“$f$ ile $x$ ekseni arasındaki alan 12 birimkare; $y = 3f(2x)$ ile $x$ ekseni arasındaki alan kaçtır?”',
      move: 'Kaydırma ve yansıma alanı **değiştirmez**. Dıştaki kat alanı çarpar, içteki kat böler.',
      trap: 'İçteki katı da çarpmak.',
      make: (rng) => {
        const [k, c, r] = until(rng, () => [pick(rng, [1, 2, 3, 4, -1, -2, -3]), pick(rng, [1, 1, 2, 3]), int(rng, -5, 5)], ([x, y, z]) => Math.abs(x) * y > 1 || z !== 0); const A = 6 * int(rng, 1, 7); const right = (Math.abs(k) * A) / c; const t = `${k === 1 ? '' : k === -1 ? '-' : k}f(${c === 1 ? '' : c}x${r ? ` ${signed(r)}` : ''})`;
        return quiz(rng, {
          stem: `Her $x$ için $f(x) \\ge 0$ olmak üzere, $y = f(x)$ fonksiyonunun grafiği ile $x$ ekseni arasında kalan bölgenin alanı ${A} birimkaredir. Buna göre $y = ${t}$ fonksiyonunun grafiği ile $x$ ekseni arasında kalan bölgenin alanı kaç birimkaredir?`, right, valid: (v) => v > 0,
          wrong: [[Math.abs(k) * A * c, c > 1 ? 'İçerideki kat genişliği böler, çarpmaz.' : null], [A, Math.abs(k) * c > 1 ? 'Kat, alanı değiştirir.' : null], [Math.abs(k) > 1 && c > 1 ? A / c : null, 'Dıştaki kat unutulmuş.'], [Math.abs(k) > 1 && c > 1 ? Math.abs(k) * A : null, 'İçerideki kat unutulmuş.'], [r ? right + Math.abs(r) : null, 'Kaydırma alanı değiştirmez.'], [right + 6, null], [right * 2, null], [right + 3, null]],
          first: 'Yükseklik kaç katı, genişlik kaçta biri oldu?', solution: [`Yükseklikler ${Math.abs(k) === 1 ? 'aynı' : `${Math.abs(k)} katı`}, genişlik ${c === 1 ? 'aynı' : `${c}’${c === 3 ? 'te' : 'de'} biri`}${r ? '; kaydırma etkisiz' : ''}.`, Math.abs(k) * c === 1 ? `Alan değişmez: ${right}.` : `$${A}${Math.abs(k) > 1 ? ` \\cdot ${Math.abs(k)}` : ''}${c > 1 ? ` : ${c}` : ''} = ${right}$.`], data: { t, A },
        });
      },
    },
    {
      id: 'tepe', title: 'Parabolün tepesini kaydır', exam: 'AYT',
      see: '“$p(x) = (x - a)^2 - b$; $p(x + a) + b$, $p(x + a) - b$ parabollerinin tepe noktaları…”',
      move: 'Bütün parabolü değil, yalnız **tepeyi** taşı: içerideki sayı ters, dışarıdaki aynı.',
      trap: 'Her parabolü açıp yeniden tam kareye tamamlamak.',
      make: (rng) => {
        const [m, n, r, s] = until(rng, () => [int(rng, -5, 5), int(rng, -5, 6), int(rng, -6, 6), int(rng, -6, 6)], ([x, y, u, v]) => x && y && u && v && u !== v); const src = `(x ${signed(-m)})^2 ${signed(n)}`;
        if (rng() < 0.55) { const t = `f(x ${signed(r)}) ${signed(s)}`; const right = [m - r, n + s]; return quiz(rng, { stem: `$f(x) = ${src}$ olduğuna göre, $y = ${t}$ parabolünün tepe noktası aşağıdakilerden hangisidir?`, right: pt(right), wrong: [[pt([m + r, n + s]), 'İçerideki sayı ters yönde kaydırır.'], [pt([m - r, n - s]), 'Dışarıdaki sayı yazdığı gibi eklenir.'], [pt([-m - r, n + s]), `$f$’nin tepesi $(${m}, ${n})$; işarete dikkat.`], [pt([m + r, n - s]), null], [pt([m, n]), 'Bu $f$’nin tepesi.']], first: `$f$’nin tepesi $(${m}, ${n})$.`, solution: [`${Math.abs(r)} birim ${r > 0 ? 'sola' : 'sağa'}, ${Math.abs(s)} birim ${s > 0 ? 'yukarı' : 'aşağı'}.`, `Tepe ${pt(right)}.`], data: { src, t } }); }
        const [u, v] = [Math.abs(r), Math.abs(s)]; return quiz(rng, { stem: `$f(x) = ${src}$ olmak üzere, $y = f(x)$, $y = f(x ${signed(r)})$ ve $y = f(x) ${signed(s)}$ parabollerinin tepe noktaları bir üçgenin köşeleridir. Bu üçgenin alanı kaç birimkaredir?`, right: (u * v) / 2, wrong: [[u * v, 'Üçgenin alanı: taban çarpı yüksekliğin yarısı.'], [u + v, null], [(u * v) / 2 + 1, null], [(Math.abs(m) * Math.abs(n)) / 2, 'Tepenin yeri değil, kayma miktarları önemli.'], [2 * u * v, null], [(u * v) / 2 + 2, null]], first: 'Tepeler: biri yerinde, biri yatayda, biri dikeyde kaymış.', solution: [`Yatayda ${u}, dikeyde ${v} birim kayma: dik üçgenin dik kenarları.`, `$\\dfrac{${u} \\cdot ${v}}{2} = ${tex((u * v) / 2)}$.`], data: { src, trio: ['f(x)', `f(x ${signed(r)})`, `f(x) ${signed(s)}`] } });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0075', stop: 'ic', first: '$g$, $f$’nin 5 birim sağa kaymışı; $h$, $f$’nin baş aşağısı.', steps: ['$f$ ile $g$ paralel olmalı; $g$ sağda. Kırmızı doğru $f$, açık mavi doğru $g$.', '$h = -f$, $f$ ile aynı kökten geçer ve azalır: koyu mavi doğru.', '$x = 0$’daki yükseklikler: açık mavi en altta, koyu mavi eksenin az altında, kırmızı üstte.', '$g(0) < h(0) < f(0)$.'] },
    { code: 'AYT_Sayisal-0071', stop: 'ayna', first: '$b \\cdot f(x)$’in kökü, $f$’nin de köküdür; başlangıç noktasını izle.', steps: ['$b \\cdot f(x)$ soldaki noktada 0; öyleyse $f$ de orada 0. $f(x) + a$ aynı yerde pozitif: $a > 0$.', '$f(x) + a$ artıyor, $b \\cdot f(x)$ azalıyor: yükseklikler ters dönmüş, $b < 0$.', '$f(cx)$ soldan sağa azalıyor ve kökü sağa geçmiş: $y$ eksenine göre yansıma var, $c < 0$.', 'İşaretler $+, -, -$.'] },
    { code: 'AYT_Sayisal-0079', stop: 'sira', first: 'Yalnız tepe noktalarını taşı. $p$ orijinden geçtiği için $b = a^2$.', steps: ['$p$’nin tepesi $(a, -b)$. $p(x + a) + b$: $(0, 0)$. $p(x + a) - b$: $(0, -2b)$. $p(x - a) - b$: $(2a, -2b)$.', 'Dik üçgenin dik kenarları $2b$ ve $2a$: alan $2ab = 16$, $ab = 8$.', '$b = a^2$: $a^3 = 8$, $a = 2$, $b = 4$.', '$a + b = 6$.'] },
  ],
};
