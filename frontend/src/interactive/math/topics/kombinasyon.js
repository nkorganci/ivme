import { ek, int, pick, quiz, range, until } from '../make.js';
import { fact, perm } from './sayma-permutasyon.js';

export const C = (n, r) => (r < 0 || r > n ? 0 : Math.round(perm(n, r) / fact(r)));
/** 0 … n−1 arasından r elemanlı bütün seçimler. */
export const choose = (n, r, from = 0) => (r === 0 ? [[]] : range(from, n - r).flatMap((i) => choose(n, r - 1, i + 1).map((rest) => [i, ...rest])));

/** 7 kişiden (0–3 mavi, 4–6 kırmızı) 3 kişilik ekipler, kırmızı sayısına göre dört sütunda. */
export const MIX = range(0, 3).map((k) => choose(7, 3).filter((t) => t.filter((i) => i > 3).length === k));

/** Nokta sahnesi: d nokta aynı doğruda, y nokta dışarıda. */
const OUT = [[150, 70], [330, 40], [450, 110]];
export const spots = (d, y) => [...range(0, d - 1).map((i) => [280 + (i - (d - 1) / 2) * 110, 232]), ...OUT.slice(0, y)];
export const flat = ([a, b, c]) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) < 1e-6;
const triangles = (n, k) => C(n, 3) - C(k, 3);
export const lineCount = (n, k) => C(n, 2) - C(k, 2) + 1;

const over = (n, r) => (r > 1 ? `\\dfrac{${range(0, r - 1).map((i) => n - i).join(' \\cdot ')}}{${range(1, r).reverse().join(' \\cdot ')}} = ` : '');
const line = (n, r) => `$C(${n}, ${r}) = ${over(n, r)}${C(n, r)}$`;
const sketch = (pts, segs, ariaLabel, x = [-0.7, 5.5], y = [-0.7, 3.2]) => ({
  x, y, xTickStep: 99, yTickStep: 99, grid: false, axes: false, ariaLabel,
  items: [...segs.map(([from, to]) => ({ type: 'segment', from, to, color: 'blue', width: 2.4 })), ...pts.map(([px, py]) => ({ type: 'point', x: px, y: py, color: 'navy', r: 7 }))],
});

export default {
  id: 'kombinasyon',
  scenes: {
    masa: { title: 'Tokalaşma masası', initial: { n: 4, k: 0, uc: 0 } },
    fazla: { title: 'Sıralı mı, sırasız mı?', initial: { n: 4, r: 2, sira: 1 } },
    giden: { title: 'Gidenler ve kalanlar', initial: { sec: [0], top: 0 } },
    karma: { title: '35 ekibin hepsi', initial: { on: [] } },
    nokta: { title: 'Üç nokta seç', initial: { d: 3, y: 2, mod: 'ucgen', sec: [] } },
  },
  stops: [
    {
      id: 'tokalasma', short: 'İkili sayısı', title: 'Bir tokalaşma, iki el',
      scene: 'masa', setup: { n: 4, k: 0, uc: 0 },
      wonder: {
        say: '5 kişilik bir masada herkes öbür herkesle bir kez tokalaşacak.',
        ask: 'Toplam kaç tokalaşma olur?',
        options: ['10', '20', '25'], answer: 0,
        why: 'Beş kişinin her biri 4 el sıkar: 20 el. Her tokalaşmada 2 el var: $20 : 2 = 10$.',
      },
      mission: {
        say: 'Kişiler sırayla kalkıp herkesle tokalaşıyor. Her çizgi bir tokalaşma.',
        goals: [{ text: 'Toplam **10** tokalaşma olsun.', done: (s) => s.n === 5 && s.k === 4 }, { text: 'Bir kişi daha gelsin: toplam **15**.', done: (s) => s.n === 6 && s.k === 5 }],
        hints: ['Kişi sayısını 5 yap, sonra herkesi sırayla kaldır.', 'Yeni gelen 5 kişiyle tokalaşır: $10 + 5$.'],
        sample: { n: 6, k: 5 },
      },
      story: [
        { say: 'A, öbür 4 kişiyle tokalaşır: 4 çizgi.', set: { n: 5, k: 1, uc: 0 } },
        { say: 'B’nin yeni tokalaşması 3: A ile zaten tokalaştı. $4 + 3 = 7$.', set: { k: 2 } },
        { say: 'C için 2, D için 1 yeni çizgi kalır: $4 + 3 + 2 + 1 = 10$. E’ye yeni kimse kalmaz.', set: { k: 4 } },
        { say: 'Kısa yol: elleri say. 5 kişi, dörder el: $5 \\cdot 4 = 20$ nokta. Her çizginin iki ucu var: $20 : 2 = 10$.', set: { uc: 1 } },
        { say: '$n$ kişide $\\dfrac{n(n - 1)}{2}$ ikili var. Adı $C(n, 2)$: $n$ kişiden **sırasız** 2 kişi seçmek.', set: {} },
      ],
      rule: '- Sırasız ikili sayısı: $C(n, 2) = \\dfrac{n(n - 1)}{2}$\n- Tokalaşma, tek devreli maç, iki noktadan geçen doğru: hep bu sayı.\n- İkili içinde yön varsa (iç saha–deplasman, hediyeleşme) bölme: $n(n - 1)$.',
      hook: { icon: '🤝', cue: 'Herkes herkesle bir kez: kaç ikili?', line: 'Elleri say, ikiye böl.', means: 'Her tokalaşma iki kişinin de listesindedir. Kişi kişi sayınca her ikili iki kez sayılır; 2’ye bölünce bir kez kalır.' },
      check: (rng) => {
        const kind = pick(rng, ['tokalas', 'tersi', 'mac', 'grup', 'cift']);
        if (kind === 'tersi') {
          const n = int(rng, 6, 14); const t = C(n, 2);
          return quiz(rng, {
            stem: `Bir toplantıda herkes öbür herkesle bir kez tokalaşmış, toplam ${t} tokalaşma olmuştur. Toplantıda kaç kişi vardır?`, right: n, valid: (v) => v > 1,
            wrong: [[n - 1, `$${n} \\cdot ${n - 1} = ${2 * t}$; kişi sayısı büyük çarpan.`], [n + 1, `$\\dfrac{${n + 1} \\cdot ${n}}{2} = ${C(n + 1, 2)}$.`], [n + 2, null], [n - 2, null]],
            first: `$\\dfrac{n(n - 1)}{2} = ${t}$.`, solution: [`$n(n - 1) = ${2 * t} = ${n} \\cdot ${n - 1}$.`, `$n = ${n}$.`], data: { kind, t },
          });
        }
        if (kind === 'grup') {
          const [a, b] = until(rng, () => [int(rng, 4, 11), int(rng, 4, 11)], ([x, y]) => x !== y);
          return quiz(rng, {
            stem: `${a} kişilik bir ekip ile ${b} kişilik başka bir ekip karşılaşıyor. Herkes **yalnız öbür ekiptekilerle** birer kez tokalaşırsa kaç tokalaşma olur?`, right: a * b, valid: (v) => v > 0,
            wrong: [[C(a + b, 2), 'Aynı ekiptekiler birbiriyle tokalaşmıyor.'], [2 * a * b, `${a} kişinin her biri ${b} el sıkar; her tokalaşma zaten bir kez sayıldı.`], [C(a, 2) + C(b, 2), 'Bu, ekiplerin kendi içindeki ikililer.'], [a + b, 'Her kişinin birden çok tokalaşması var.']],
            first: `Birinci ekipten bir kişi kaç el sıkar?`, solution: [`Her kişi öbür ekipten ${b} el sıkar: $${a} \\cdot ${b} = ${a * b}$.`], data: { kind, a, b },
          });
        }
        if (kind === 'cift') {
          const k = int(rng, 3, 7); const n = 2 * k; const all = C(n, 2);
          return quiz(rng, {
            stem: `Bir yemekte ${k} evli çift var. Herkes **eşi dışındaki** herkesle bir kez tokalaşırsa kaç tokalaşma olur?`, right: all - k, valid: (v) => v > 0,
            wrong: [[all, `Eşler tokalaşmıyor: ${k} ikiliyi çıkar.`], [all - n, `Her çift 1 tokalaşma eksiltir; ${n} değil ${k} çıkar.`], [n * (n - 2), 'Her tokalaşmayı iki kez saydın.'], [C(k, 2), 'Bu, çiftleri birer kişi saymak olur.']],
            first: `Önce ${n} kişinin bütün ikilileri.`, solution: [`${line(n, 2)}.`, `Eşlerin ${k} ikilisi çıkar: $${all} - ${k} = ${all - k}$.`], data: { kind, k },
          });
        }
        const n = int(rng, 5, 12); const half = C(n, 2);
        if (kind === 'mac') {
          return quiz(rng, {
            stem: `${n} takımlı bir ligde her takım öbür takımların her biriyle **biri iç sahada, biri deplasmanda** iki maç yapıyor. Ligde toplam kaç maç oynanır?`, right: 2 * half, valid: (v) => v > 0,
            wrong: [[half, 'Her ikili bir değil, iki maç yapıyor.'], [4 * half, `$${n} \\cdot ${n - 1}$ sayarken her ikiliyi iki kez saydın; bu zaten iki maç.`], [n * n, 'Takım kendisiyle maç yapmaz.'], [half + n, null]],
            first: 'Ev sahibi ve konuk: sıra önemli.', solution: [`Ev sahibi için ${n}, konuk için ${n - 1} seçenek: $${n} \\cdot ${n - 1} = ${2 * half}$.`], data: { kind, n },
          });
        }
        const [who, ask] = pick(rng, [[`${n} kişilik bir grupta herkes öbür herkesle bir kez tokalaşıyor.`, 'Kaç tokalaşma olur?'], [`${n} oyunculu bir satranç turnuvasında her iki oyuncu birbiriyle bir kez oynuyor.`, 'Kaç maç oynanır?'], [`Bir düzlemde, hiçbir üçü aynı doğruda olmayan ${n} nokta var.`, 'Bu noktaların ikisinden geçen kaç farklı doğru çizilir?']]);
        return quiz(rng, {
          stem: `${who} ${ask}`, right: half, valid: (v) => v > 0, wrong: [[2 * half, 'Her ikili iki kez sayıldı: 2’ye böl.'], [C(n + 1, 2), 'Kimse kendisiyle eşleşmez.'], [n * n, null], [2 * n, 'Her kişinin 2 değil, öbür herkes kadar eşi var.']],
          first: 'Sırasız ikili sayısı.', solution: [`${line(n, 2)}.`], data: { kind, n },
        });
      },
    },
    {
      id: 'fazla', short: 'C(n, r)', title: 'Sırayı unut, r!’e böl',
      scene: 'fazla', setup: { n: 4, r: 2, sira: 1 },
      wonder: {
        say: '5 kişiden 3 kişilik bir ekip seçilecek; ekipte görev ayrımı yok. Biri $5 \\cdot 4 \\cdot 3 = 60$ diyor.',
        ask: 'Bu sayım doğru mu?',
        options: ['Doğru, 60 ekip var', 'Fazla: her ekip 6 kez sayıldı', 'Eksik: bazı ekipler sayılmadı'], answer: 1,
        why: 'ABC, ACB, BAC, … aynı ekip. 3 kişinin $3! = 6$ sırası var, her ekip 6 kez sayılmış: $60 : 6 = 10$.',
      },
      mission: {
        say: 'Her kutu bir ekip; içinde aynı ekibin bütün sıraları.',
        goals: [{ text: 'Sıra önemliyken **24** seçim olsun.', done: (s) => s.sira === 1 && perm(s.n, s.r) === 24 }, { text: 'Sırayı unut; **10** ekip kalsın.', done: (s) => s.sira === 0 && C(s.n, s.r) === 10 }],
        hints: ['$4 \\cdot 3 \\cdot 2$.', '5 kişiden 2 ya da 3 kişi; sonra “Sırayı unut”.'],
        sample: { n: 5, r: 3, sira: 0 },
      },
      story: [
        { say: '4 kişiden 2 kişi, sırayla: $4 \\cdot 3 = 12$ seçim. Her kutuda aynı ikili, iki sırayla.', set: { n: 4, r: 2, sira: 1 } },
        { say: 'Ekipte sıra yok: AB ile BA tek ekip. $12 : 2 = 6$.', set: { sira: 0 } },
        { say: '5 kişiden 3 kişi, sırayla: $5 \\cdot 4 \\cdot 3 = 60$. Her kutuda aynı üçlünün $3! = 6$ sırası var.', set: { n: 5, r: 3, sira: 1 } },
        { say: 'Sırayı unut: $60 : 6 = 10$ ekip.', set: { sira: 0 } },
        { say: 'Adı $C(5, 3) = \\dfrac{5 \\cdot 4 \\cdot 3}{3 \\cdot 2 \\cdot 1}$: üstte 3 çarpan, altta 3 çarpan. Genel yazımı $\\dfrac{n!}{r! \\cdot (n - r)!}$.', set: {} },
      ],
      rule: '- Sıra **önemliyse** (görev, derece, dizmek): $P(n, r)$\n- Sıra **önemsizse** (ekip, seçmek): $C(n, r) = \\dfrac{P(n, r)}{r!}$\n- Hızlı yazım: üstte $n$’den başlayan $r$ çarpan, altta $r!$. $C(7, 3) = \\dfrac{7 \\cdot 6 \\cdot 5}{3 \\cdot 2 \\cdot 1} = 35$',
      hook: { icon: '🧺', cue: 'Sıralı sayımdan sırasıza nasıl geçilir?', line: 'Sepette sıra yok: r!’e böl.', means: 'Üç meyveyi hangi sırayla atarsan at, sepet aynıdır. Sıralı sayım her sepeti $r!$ kez sayar; bölünce her sepet bir kez kalır.' },
      check: (rng) => {
        const kind = pick(rng, ['duz', 'duz', 'iki', 'kat', 'denklem']);
        if (kind === 'iki') {
          const [a, b, p, q] = until(rng, () => [int(rng, 4, 7), int(rng, 3, 6), int(rng, 1, 3), int(rng, 1, 2)], ([x, y, u, v]) => x !== y && u < x && v < y && u + v > 2); const [A, B] = pick(rng, [['matematik kitabı', 'fizik kitabı'], ['roman', 'şiir kitabı'], ['tür çiçek', 'tür yaprak']]); const right = C(a, p) * C(b, q);
          return quiz(rng, {
            stem: `Hepsi birbirinden farklı ${a} ${A} ve ${b} ${B} arasından **${p} ${A}** ve **${q} ${B}** kaç farklı şekilde seçilebilir?`, right, valid: (v) => v > 0,
            wrong: [[C(a, p) + C(b, q), 'İki seçim birlikte yapılıyor (**ve**): çarp.'], [C(a + b, p + q), 'Bu, tür ayırmadan seçmek.'], [perm(a, p) * perm(b, q), 'Seçimde sıra yok.'], [right * 2, null]],
            first: 'İki ayrı seçim: **ve**, çarp.', solution: [`${line(a, p)}, ${line(b, q)}.`, `$${C(a, p)} \\cdot ${C(b, q)} = ${right}$.`], data: { kind, a, b, p, q },
          });
        }
        if (kind === 'kat') {
          const [n, r] = until(rng, () => [int(rng, 5, 9), int(rng, 2, 5)], ([x, y]) => y < x - 1);
          return quiz(rng, {
            stem: `${n} kişiden ${ek(r, 'i')} **sırayla** seçmenin sayısı, ${r} kişilik ekip (sırasız) seçmenin sayısının kaç katıdır?`, right: fact(r), valid: (v) => v > 0,
            wrong: [[r === 2 ? null : r, `${r} kişinin ${r} değil, $${r}! = ${fact(r)}$ sırası var.`], [fact(r - 1), null], [n, 'Kat, toplam kişi sayısına bağlı değil.'], [n - r, null], [r * r, null]],
            first: 'Bir ekip kaç farklı sırada yazılır?', solution: [`${r} kişinin $${r}! = ${fact(r)}$ sırası var; sıralı sayımda her ekip ${fact(r)} kez geçer.`], data: { kind, n, r },
          });
        }
        if (kind === 'denklem') {
          const k = int(rng, 2, 5); const n = 3 * k + 2;
          return quiz(rng, {
            stem: `$C(n, 3) = ${k} \\cdot C(n, 2)$ olduğuna göre $n$ kaçtır?`, right: n, valid: (v) => v > 2, wrong: [[3 * k, 'Sadeleşince $n - 2$ kalır; 2’yi ekle.'], [k + 2, '$C(n, 3)$’ün paydasında 3 çarpanı daha var.'], [3 * k - 2, `$n - 2 = ${3 * k}$; 2 çıkarılmaz, eklenir.`], [n + 1, null]],
            first: 'İki tarafı da çarpanlarla yaz, sadeleştir.', solution: [`$\\dfrac{n(n - 1)(n - 2)}{6} = ${k} \\cdot \\dfrac{n(n - 1)}{2}$.`, `$\\dfrac{n - 2}{3} = ${k}$, $n = ${n}$.`], data: { kind, k },
          });
        }
        const [n, r] = until(rng, () => [int(rng, 5, 10), int(rng, 2, 4)], ([x, y]) => y < x - 1 && C(x, y) < 220); const right = C(n, r);
        const stem = pick(rng, [`${n} kişilik bir gruptan ${r} kişilik bir ekip kaç farklı şekilde seçilebilir?`, `${n} farklı seçmeli dersten ${r} tanesi kaç farklı şekilde seçilebilir?`, `${n} çeşit meyveden ${r} çeşidi karıştırılarak kaç farklı meyve suyu yapılabilir?`]);
        return quiz(rng, {
          stem, right, valid: (v) => v > 0, wrong: [[perm(n, r), `Seçilenlerin sırası yok: $${r}! = ${fact(r)}$ ile böl.`], [r > 2 ? perm(n, r) / r : null, `${ek(r, 'e')} değil, $${r}! = ${fact(r)}$ ile böl.`], [C(n, r - 1), `Bu, ${r - 1} tane seçmek.`], [n * r, null], [C(n - 1, r), null]],
          first: 'Sıra önemli mi? Hayır: $C(n, r)$.', solution: [`${line(n, r)}.`], data: { kind, n, r },
        });
      },
    },
    {
      id: 'simetri', short: 'C(n, r) = C(n, n − r)', title: 'Gideni seçmek, kalanı seçmektir',
      scene: 'giden', setup: { sec: [0], top: 0 },
      wonder: {
        say: '10 kişiden 8’i geziye gidecek.',
        ask: 'Gidenleri saymanın kolay yolu hangisi?',
        options: ['Kalacak 2 kişiyi saymak', '8 kişiyi tek tek yazmak', '10 ile 8’i çarpmak'], answer: 0,
        why: 'Gidecek 8 kişi belli olunca kalacak 2 kişi de belli olur: $C(10, 8) = C(10, 2) = 45$.',
      },
      mission: {
        say: 'Kişilere dokun: gider ya da kalır. Çubuklar, o kadar kişinin kaç yoldan seçildiğini gösteriyor.',
        goals: [{ text: '2 giden ile **aynı boydaki** öbür çubuğu bul.', done: (s) => s.sec.length === 4 }, { text: '**En uzun** çubuğu bul.', done: (s) => s.sec.length === 3 }],
        hints: ['2 kişi giderse kaç kişi kalır?', 'Tam ortası.'],
        sample: { sec: [0, 1, 2] },
      },
      story: [
        { say: '6 kişiden 2’si gidiyor: $C(6, 2) = 15$ farklı liste.', set: { sec: [0, 1], top: 0 } },
        { say: '4 kişi giderse 2 kişi kalır. Her giden listesine bir kalan listesi düşer: $C(6, 4) = C(6, 2) = 15$.', set: { sec: [0, 1, 2, 3] } },
        { say: 'Kimse gitmezse 1 yol var: $C(6, 0) = 1$. Herkes giderse de 1: $C(6, 6) = 1$.', set: { sec: [] } },
        { say: 'Ortası en büyük: $C(6, 3) = 20$.', set: { sec: [0, 1, 2] } },
        { say: 'Çubukların toplamı 64. Neden $2^6$? Her kişi için 2 seçenek var: gider ya da kalır.', set: { top: 1 } },
      ],
      rule: '- $C(n, r) = C(n, n - r)$; küçük olanı hesapla: $C(20, 18) = C(20, 2)$\n- $C(n, a) = C(n, b)$ ise $a = b$ **ya da** $a + b = n$\n- $C(n, 0) = C(n, n) = 1$, $C(n, 1) = n$\n- $C(n, 0) + C(n, 1) + \\cdots + C(n, n) = 2^n$',
      hook: { icon: '🚌', cue: '$C(10, 8)$ kolayca nasıl bulunur?', line: 'Bineni değil, kalanı say.', means: 'Otobüse binenleri seçmek, durakta kalanları da belirler. İki listenin sayısı aynıdır; kısa olanı hesapla.' },
      check: (rng) => {
        const kind = pick(rng, ['kolay', 'altkume', 'enaz2', 'yari']);
        if (kind === 'kolay') {
          const stay = pick(rng, [2, 2, 3]); const n = stay === 2 ? int(rng, 8, 20) : int(rng, 7, 11); const right = C(n, stay);
          return quiz(rng, {
            stem: `${n} kişilik bir sınıftan ${n - stay} kişi bir geziye gidecek. Gidecekler kaç farklı şekilde seçilebilir?`, right, valid: (v) => v > 0,
            wrong: [[perm(n, stay), `Kalan ${stay} kişinin kendi sırası yok.`], [n * (n - stay), 'Çarpım değil, seçim sayısı soruluyor.'], [C(n - 1, stay), null], [C(n, stay - 1), `${stay - 1} değil, ${stay} kişi kalıyor.`]],
            first: `Kalacak ${stay} kişiyi seç.`, solution: [`$C(${n}, ${n - stay}) = C(${n}, ${stay})$.`, `${line(n, stay)}.`], data: { kind, n, r: n - stay },
          });
        }
        if (kind === 'yari') {
          const n = pick(rng, [5, 7, 9]); const h = (n - 1) / 2; const right = 2 ** (n - 1);
          return quiz(rng, {
            stem: `$${range(0, h).map((i) => `C(${n}, ${i})`).join(' + ')}$ toplamı kaçtır?`, right, valid: (v) => v > 0,
            wrong: [[2 ** n, `Bu, $C(${n}, ${n})$’e kadar bütün toplam; verilen, yarısı.`], [2 ** n - 1, null], [right - 1, '$C(n, 0) = 1$ de toplamda.'], [2 ** h, 'Üs, terim sayısı değil.']],
            first: `Simetri: $C(${n}, 0) = C(${n}, ${n})$, $C(${n}, 1) = C(${n}, ${n - 1})$, …`, solution: [`Bütün toplam $2^{${n}} = ${2 ** n}$.`, `Simetriden verilen terimler yarısı: ${right}.`], data: { kind, n, h },
          });
        }
        const n = int(rng, 4, 8); const all = 2 ** n;
        if (kind === 'altkume') {
          return quiz(rng, {
            stem: `Bir pizzacıda ${n} çeşit malzeme var. Müşteri istediği kadar malzemeyi, **en az bir** tane olmak üzere seçebiliyor. Kaç farklı pizza yapılabilir?`, right: all - 1, valid: (v) => v > 0,
            wrong: [[all, 'Hiç malzeme koymamak da sayıldı.'], [2 * n, 'Her malzeme için 2 seçenek var; bunlar çarpılır.'], [n * n, null], [2 ** (n - 1), null], [C(n, 2), null]],
            first: 'Her malzeme için 2 seçenek: var ya da yok.', solution: [`$2^{${n}} = ${all}$; malzemesiz olan çıkar: ${all - 1}.`], data: { kind, n },
          });
        }
        return quiz(rng, {
          stem: `${n} arkadaştan **en az ikisi** birlikte sinemaya gidecek. Gidecek grup kaç farklı şekilde oluşabilir?`, right: all - n - 1, valid: (v) => v > 0,
          wrong: [[all - 1, `Tek kişilik ${n} grubu da çıkar.`], [all - n, 'Kimsenin gitmediği durumu da çıkar.'], [C(n, 2), 'Bu, tam 2 kişilik gruplar.'], [all, 'Koşulsuz bütün seçimler.']],
          first: 'Hepsinden 0 ve 1 kişilik grupları çıkar.', solution: [`$2^{${n}} = ${all}$ seçim var.`, `0 kişi: 1, 1 kişi: ${n}. $${all} - 1 - ${n} = ${all - n - 1}$.`], data: { kind, n },
        });
      },
    },
    {
      id: 'karma', short: 'Tam, en az, en çok', title: 'Önce durumlara ayır',
      scene: 'karma', setup: { on: [] },
      wonder: {
        say: '4 mavi, 3 kırmızı tişörtlü kişiden 3 kişilik ekip kurulacak. Ekipte **en az bir** kırmızı olacak.',
        ask: 'Hangi yol doğru sayar?',
        options: ['1 kırmızı seç, kalan 2’yi 6 kişiden seç', 'Bütün ekiplerden, hiç kırmızı olmayanları çıkar', 'Yalnız 1 kırmızı olan ekipleri say'], answer: 1,
        why: '$C(7, 3) - C(4, 3) = 35 - 4 = 31$. Birinci yol $3 \\cdot 15 = 45$ verir: 2 kırmızılı ekipler iki kez sayılır.',
      },
      mission: {
        say: 'Sütuna dokun; o sütundaki ekipler seçime girer.',
        goals: [{ text: '**Tam 1** kırmızı olan ekipler yansın.', done: (s) => s.on.join() === '1' }, { text: '**En az 1** kırmızı olan ekipler yansın.', done: (s) => [...s.on].sort().join() === '1,2,3' }],
        hints: ['Tek sütun.', '1, 2 ve 3 kırmızı; yalnız “hiç” dışarıda.'],
        sample: { on: [1, 2, 3] },
      },
      story: [
        { say: 'Bütün ekipler: $C(7, 3) = 35$. Kırmızı sayısına göre dört sütunda.', set: { on: [0, 1, 2, 3] } },
        { say: 'Tam 1 kırmızı: 3 kırmızıdan biri **ve** 4 maviden ikisi. $C(3, 1) \\cdot C(4, 2) = 3 \\cdot 6 = 18$.', set: { on: [1] } },
        { say: 'Tam 2 kırmızı: $C(3, 2) \\cdot C(4, 1) = 3 \\cdot 4 = 12$.', set: { on: [2] } },
        { say: 'En az 1 kırmızı: $18 + 12 + 1 = 31$. Kısa yol: yalnız “hiç kırmızı yok” dışarıda, $35 - 4 = 31$.', set: { on: [1, 2, 3] } },
        { say: 'En çok 1 kırmızı: hiç yok **ya da** bir tane, $4 + 18 = 22$.', set: { on: [0, 1] } },
      ],
      rule: '- **Tam**: her gruptan gerekeni seç, çarp.\n- **En az, en çok**: uygun durumları topla ya da tümünden çıkar; hangisi kısaysa.\n- **En az bir**: tümü − hiç',
      hook: { icon: '🚫', cue: '“En az bir” görünce ilk hamle?', line: 'Tümünden “hiç”i çıkar.', means: '“En az bir”in dışında kalan tek durum “hiç”tir. Tek durumu çıkarmak, bütün durumları toplamaktan kısadır; hiçbir ekip iki kez sayılmaz.' },
      check: (rng) => {
        const kind = pick(rng, ['tam', 'enaz', 'encok', 'ikisi']); const [a, b, r] = until(rng, () => [int(rng, 4, 6), int(rng, 3, 5), int(rng, 3, 4)], ([x, y]) => x !== y); const [A, B] = pick(rng, [['erkek', 'kız'], ['doktor', 'hemşire'], ['mühendis', 'mimar'], ['yazar', 'çizer']]);
        const all = C(a + b, r); const none = C(a, r); const one = b * C(a, r - 1); const head = `${a} ${A} ve ${b} ${B} arasından ${r} kişilik bir ekip seçilecek. Ekipte`;
        if (kind === 'tam') {
          const k = int(rng, 1, r - 1); const right = C(b, k) * C(a, r - k);
          return quiz(rng, {
            stem: `${head} **tam ${k} ${B}** olacak biçimde kaç farklı seçim yapılabilir?`, right, valid: (v) => v > 0,
            wrong: [[C(b, k) + C(a, r - k), 'İki seçim birlikte yapılıyor: çarp.'], [all, 'Bu, koşulsuz ekiplerin sayısı.'], [C(b, k) * C(a + b - k, r - k), `Kalan ${r - k} kişi yalnız ${a} ${A} içinden seçilmeli.`], [C(b, k), `Kalan ${r - k} kişiyi de seç.`]],
            first: `${k} ${B} ve ${r - k} ${A}: iki ayrı seçim.`, solution: [`$C(${b}, ${k}) \\cdot C(${a}, ${r - k}) = ${C(b, k)} \\cdot ${C(a, r - k)} = ${right}$.`], data: { kind, a, b, r, k },
          });
        }
        if (kind === 'enaz') {
          return quiz(rng, {
            stem: `${head} **en az bir ${B}** olacak biçimde kaç farklı seçim yapılabilir?`, right: all - none, valid: (v) => v > 0,
            wrong: [[b * C(a + b - 1, r - 1), `Birini ayırıp kalanı serbest seçince, birden çok ${B} olan ekipler tekrar tekrar sayılır.`], [one, `Bu, tam 1 ${B} olan ekipler.`], [none, `Bu, hiç ${B} olmayan ekipler; tümünden çıkar.`], [all, 'Bu, koşulsuz ekiplerin sayısı.']],
            first: `Tümünden, hiç ${B} olmayanları çıkar.`, solution: [`Tümü ${line(a + b, r)}.`, `Hiç ${B} yok: $C(${a}, ${r}) = ${none}$. $${all} - ${none} = ${all - none}$.`], data: { kind, a, b, r },
          });
        }
        if (kind === 'encok') {
          return quiz(rng, {
            stem: `${head} **en çok bir ${B}** olacak biçimde kaç farklı seçim yapılabilir?`, right: none + one, valid: (v) => v > 0,
            wrong: [[one, `Hiç ${B} olmayan ekipler de uygun.`], [none, `1 ${B} olan ekipler de uygun.`], [all - none - one, `Bu, en az 2 ${B} olan ekipler.`], [all - none, `Bu, en az bir ${B} olan ekipler.`]],
            first: 'İki durum: 0 ya da 1.', solution: [`Hiç ${B} yok: $C(${a}, ${r}) = ${none}$.`, `Bir ${B}: $${b} \\cdot C(${a}, ${r - 1}) = ${b} \\cdot ${C(a, r - 1)} = ${one}$.`, `Toplam ${none + one}.`], data: { kind, a, b, r },
          });
        }
        const right = all - none - C(b, r);
        return quiz(rng, {
          stem: `${head} **en az bir ${A} ve en az bir ${B}** olacak biçimde kaç farklı seçim yapılabilir?`, right, valid: (v) => v > 0,
          wrong: [[all - none, `Hepsi ${B} olan ekipleri de çıkar.`], [a * b * C(a + b - 2, r - 2), 'Birer kişi ayırıp kalanı serbest seçmek aynı ekibi birden çok sayar.'], [all, 'Bu, koşulsuz ekiplerin sayısı.'], [none + C(b, r), 'Bu, tek türden oluşan ekipler; tümünden çıkar.']],
          first: 'Tümünden, tek türden oluşan ekipleri çıkar.', solution: [`Tümü ${line(a + b, r)}.`, `Hepsi ${A}: ${none}. Hepsi ${B}: ${C(b, r)}.`, `$${all} - ${none} - ${C(b, r)} = ${right}$.`], data: { kind, a, b, r },
        });
      },
    },
    {
      id: 'nokta', short: 'Doğru ve üçgen', title: 'Üçü bir doğrudaysa üçgen olmaz',
      scene: 'nokta', setup: { d: 3, y: 2, mod: 'ucgen', sec: [] },
      wonder: {
        say: 'Bir doğru üzerinde 4, doğrunun dışında 2 nokta var.',
        ask: 'Köşeleri bu 6 noktadan olan kaç üçgen çizilir?',
        options: ['20', '16', '4'], answer: 1,
        why: '6 noktadan 3 nokta: $C(6, 3) = 20$. Doğru üzerindeki 4 noktadan seçilen üçlüler ($C(4, 3) = 4$) üçgen vermez: $20 - 4 = 16$.',
      },
      mission: {
        say: 'Üç noktaya dokun. Sonra doğruları say.',
        goals: [{ text: 'Üçgen **olmayan** bir üçlü seç.', done: (s) => s.mod === 'ucgen' && s.sec.length === 3 && flat(s.sec.map((i) => spots(s.d, s.y)[i])) }, { text: '**Doğru** sayısı tam **10** olsun.', done: (s) => s.mod === 'dogru' && lineCount(s.d + s.y, s.d) === 10 }],
        hints: ['Üçü de aynı doğruda olsun.', 'Doğru üzerinde 4, dışında 2 nokta.'],
        sample: { d: 4, y: 2, mod: 'dogru', sec: [] },
      },
      story: [
        { say: '6 noktadan 3’ünü seç: çoğu zaman üçgen olur. $C(6, 3) = 20$ üçlü var.', set: { d: 4, y: 2, mod: 'ucgen', sec: [0, 3, 5] } },
        { say: 'Üçü de aynı doğruda: ezildi, üçgen olmadı. Böyle $C(4, 3) = 4$ üçlü var.', set: { sec: [0, 1, 3] } },
        { say: 'Üçgen sayısı: $20 - 4 = 16$.', set: { sec: [1, 4, 5] } },
        { say: 'Doğrular: 6 noktanın $C(6, 2) = 15$ ikilisi var. Kırmızı doğrudaki 4 noktanın 6 ikilisi hep **aynı** doğruyu verir.', set: { mod: 'dogru', sec: [] } },
        { say: 'O 6’yı çıkar, doğruyu bir kez geri ekle: $15 - 6 + 1 = 10$.', set: {} },
      ],
      rule: '$n$ nokta, $k$ tanesi aynı doğruda:\n\n- Üçgen: $C(n, 3) - C(k, 3)$\n- Doğru: $C(n, 2) - C(k, 2) + 1$\n\n$n$ kenarlı dışbükey çokgenin köşegeni: $C(n, 2) - n$\n\nDikdörtgen: 2 yatay **ve** 2 dikey doğru seç.',
      hook: { icon: '📏', cue: 'Noktalardan üçgen sayarken ne çıkarılır?', line: 'Aynı doğrudaki üçlü ezilir.', means: 'Üçgenin köşeleri bir doğru üzerinde olamaz. Doğrudaki $k$ noktadan seçilen her üçlü düz bir parça verir; hepsi çıkarılır.' },
      check: (rng) => {
        const kind = pick(rng, ['ucgen', 'paralel', 'dogru', 'kosegen', 'dortgen']);
        if (kind === 'kosegen') {
          const n = int(rng, 5, 12);
          return quiz(rng, {
            stem: `${n} kenarlı dışbükey bir çokgenin kaç köşegeni vardır?`, right: C(n, 2) - n, valid: (v) => v > 0, wrong: [[C(n, 2), `Bu ikililerin ${n} tanesi kenar.`], [n * (n - 3), 'Her köşegenin iki ucu var: 2’ye böl.'], [n, 'Bu, kenar sayısı.'], [C(n, 2) - n + 3, null]],
            first: 'Köşe ikililerinden kenarları çıkar.', solution: [`${line(n, 2)} ikili.`, `${n} tanesi kenar: $${C(n, 2)} - ${n} = ${C(n, 2) - n}$.`], data: { kind, n },
          });
        }
        if (kind === 'dortgen') {
          const [a, b] = until(rng, () => [int(rng, 3, 5), int(rng, 3, 6)], ([x, y]) => x !== y); const right = C(a, 2) * C(b, 2);
          return quiz(rng, {
            stem: `Şekilde birbirine paralel ${a} yatay ve bunlara dik ${b} dikey doğru var. Kenarları bu doğrular üzerinde olan kaç dikdörtgen vardır?`, right, valid: (v) => v > 0,
            figure: sketch([], [...range(0, a - 1).map((i) => [[-0.5, i], [b - 0.5, i]]), ...range(0, b - 1).map((i) => [[i, -0.5], [i, a - 0.5]])], `${a} yatay, ${b} dikey doğru`, [-0.8, b - 0.2], [-0.8, a - 0.2]),
            wrong: [[(a - 1) * (b - 1), 'Bu, yalnız en küçük dikdörtgenler.'], [C(a, 2) + C(b, 2), 'Yatay **ve** dikey birlikte seçiliyor: çarp.'], [a * b, 'Bu, kesişme noktalarının sayısı.'], [C(a + b, 4), '4 doğrunun ikisi yatay, ikisi dikey olmalı.']],
            first: 'Bir dikdörtgen: 2 yatay ve 2 dikey doğru.', solution: [`$C(${a}, 2) \\cdot C(${b}, 2) = ${C(a, 2)} \\cdot ${C(b, 2)} = ${right}$.`], data: { kind, a, b },
          });
        }
        if (kind === 'paralel') {
          const [a, b] = until(rng, () => [int(rng, 3, 5), int(rng, 2, 5)], ([x, y]) => x !== y); const pts = [...range(0, a - 1).map((i) => [0.4 + i * 1.05, 2.4]), ...range(0, b - 1).map((i) => [0.2 + i * 1.15, 0.2])]; const right = C(a + b, 3) - C(a, 3) - C(b, 3);
          return quiz(rng, {
            stem: `Birbirine paralel iki doğrudan birinin üzerinde ${a}, öbürünün üzerinde ${b} nokta işaretlenmiştir. Köşeleri bu noktalardan olan kaç üçgen çizilebilir?`, right, valid: (v) => v > 0,
            figure: sketch(pts, [[[-0.4, 2.4], [5.2, 2.4]], [[-0.4, 0.2], [5.2, 0.2]]], `İki paralel doğru; üsttekinde ${a}, alttakinde ${b} nokta`),
            wrong: [[C(a + b, 3), 'Aynı doğrudan seçilen üçlüler üçgen vermez.'], [C(a + b, 3) - C(a, 3), b > 2 ? 'Öbür doğrudaki üçlüleri de çıkar.' : null], [a * C(b, 2), 'İki köşe öbür doğrudan da olabilir.'], [a * b, 'Üçüncü köşeyi de seç.']],
            first: 'Tümünden, aynı doğrudaki üçlüleri çıkar.', solution: [`${line(a + b, 3)}.`, `Aynı doğruda: ${C(a, 3)}${b > 2 ? ` ve ${C(b, 3)}` : ''}. Sonuç ${right}.`], data: { kind, pts },
          });
        }
        const [k, m] = [int(rng, 3, 5), int(rng, 2, 4)]; const pts = [...range(0, k - 1).map((i) => [0.35 + i * 1.1, 0.2]), ...[[0.1, 1.7], [1.7, 2.6], [3.1, 2.3], [4.7, 1.5]].slice(0, m)]; const n = k + m; const right = kind === 'ucgen' ? triangles(n, k) : lineCount(n, k);
        return quiz(rng, {
          stem: `Şekildeki ${n} noktanın ${ek(k, 'i')} aynı doğru üzerindedir; bu doğrunun dışındaki noktalarla başka doğrusal üçlü yoktur. ${kind === 'ucgen' ? 'Köşeleri bu noktalardan olan kaç **üçgen** çizilebilir?' : 'Bu noktaların en az ikisinden geçen kaç farklı **doğru** çizilebilir?'}`, right, valid: (v) => v > 0,
          figure: sketch(pts, [[[-0.4, 0.2], [5.3, 0.2]]], `Bir doğru üzerinde ${k}, dışında ${m} nokta`),
          wrong: kind === 'ucgen' ? [[C(n, 3), `Doğru üzerindeki ${C(k, 3)} üçlü üçgen vermez.`], [C(n, 3) - k, k === 4 ? null : `${k} değil, $C(${k}, 3) = ${C(k, 3)}$ üçlü çıkar.`], [C(m, 3) + m * C(k, 2) === right ? null : C(m, 3) + m * C(k, 2), 'İki köşesi dışarıda, biri doğruda olanları da say.'], [C(k, 3), 'Bunlar çıkarılacak üçlüler.']] : [[C(n, 2), `Doğrudaki ${C(k, 2)} ikili aynı doğruyu verir.`], [C(n, 2) - C(k, 2), 'Doğrunun kendisini de say: 1 ekle.'], [C(m, 2) + k * m, null], [C(n, 2) - k, null]],
          first: kind === 'ucgen' ? 'Tümünden, doğrudaki üçlüleri çıkar.' : 'Doğrudaki ikililer tek doğru.', solution: kind === 'ucgen' ? [`${line(n, 3)}, $C(${k}, 3) = ${C(k, 3)}$.`, `$${C(n, 3)} - ${C(k, 3)} = ${right}$.`] : [`${line(n, 2)}, $C(${k}, 2) = ${C(k, 2)}$.`, `$${C(n, 2)} - ${C(k, 2)} + 1 = ${right}$.`], data: { kind, pts },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'sec-gorevlendir', title: 'Önce seç, sonra görev ver', exam: 'TYT',
      see: '“10 kişiden 3 kişilik bir kurul, kurulun içinden de bir başkan seçilecek…”',
      move: 'İki adım, çarp: ekibi sırasız seç, sonra içinden görevliyi seç. $C(10, 3) \\cdot 3$',
      trap: 'Dizmek de görev vermektir: seçtikten sonra $r!$ ile çarp.',
      make: (rng) => {
        const kind = pick(rng, ['baskan', 'karma', 'imza']);
        if (kind === 'baskan') {
          const [n, r] = [int(rng, 5, 9), int(rng, 3, 4)]; const right = C(n, r) * r;
          return quiz(rng, {
            stem: `${n} kişi arasından ${r} kişilik bir kurul ve **kurulun içinden** bir başkan seçilecektir. Bu seçim kaç farklı şekilde yapılabilir?`, right, valid: (v) => v > 0,
            wrong: [[C(n, r), 'Başkanı da seç.'], [C(n, r) * n, `Başkan kurulun ${r} kişisinden biri olmalı.`], [perm(n, r), 'Başkan dışındakilerin sırası yok.'], [C(n, r) + r, 'İki seçim art arda: çarp.']],
            first: 'Önce kurul, sonra başkan.', solution: [`Kurul: ${line(n, r)}.`, `Başkan: ${r} seçenek. $${C(n, r)} \\cdot ${r} = ${right}$.`], data: { kind, n, r },
          });
        }
        if (kind === 'karma') {
          const [a, b, p, q] = until(rng, () => [int(rng, 3, 5), int(rng, 3, 5), int(rng, 1, 2), int(rng, 1, 2)], ([x, y, u, v]) => x !== y && u + v === 3); const right = C(a, p) * C(b, q) * 6;
          return quiz(rng, {
            stem: `${a} farklı matematik ve ${b} farklı fizik kitabından ${p} matematik ve ${q} fizik kitabı seçilip bir rafa yan yana dizilecektir. Kaç farklı görünüm elde edilir?`, right, valid: (v) => v > 0,
            wrong: [[C(a, p) * C(b, q), 'Seçilen 3 kitabı rafa da diz.'], [perm(a, p) * perm(b, q), 'Türler rafta karışık durabilir; seçilen 3 kitabı birlikte diz.'], [C(a + b, 3) * 6, 'Kaç matematik, kaç fizik kitabı olduğu belli.'], [(C(a, p) + C(b, q)) * 6, 'İki türün seçimi birlikte: çarp.']],
            first: 'Önce seç, sonra diz.', solution: [`Seç: $${C(a, p)} \\cdot ${C(b, q)} = ${C(a, p) * C(b, q)}$.`, `Diz: $3! = 6$. $${C(a, p) * C(b, q)} \\cdot 6 = ${right}$.`], data: { kind, a, b, p, q },
          });
        }
        const [n, r] = [int(rng, 6, 9), int(rng, 3, 4)]; const right = C(n, r) * r * (r - 1);
        return quiz(rng, {
          stem: `${n} kişiden ${r} kişilik bir ekip kurulacak; ekipten bir **kaptan** ve bir **kaptan yardımcısı** belirlenecektir. Kaç farklı sonuç olabilir?`, right, valid: (v) => v > 0,
          wrong: [[C(n, r) * C(r, 2), 'Kaptan ile yardımcısı farklı görevler: sıra önemli.'], [C(n, r) * 2, `İki görevli, ekipteki ${r} kişiden seçilecek.`], [C(n, r) * r * r, 'Aynı kişi iki görevi alamaz.'], [C(n, r), 'Görevleri de dağıt.']],
          first: 'Önce ekip, sonra iki görev.', solution: [`Ekip: ${line(n, r)}.`, `Kaptan ${r}, yardımcısı ${r - 1}: $${C(n, r)} \\cdot ${r} \\cdot ${r - 1} = ${right}$.`], data: { kind, n, r },
        });
      },
    },
    {
      id: 'belirli-kisi', title: 'Belirli kişi var, belirli kişi yok', exam: 'TYT',
      see: '“Ece ekipte olacak, Can olmayacak…” ya da “gruplardan 45’inde Duru var…”',
      move: 'Ece’yi yerleştir, Can’ı listeden sil; kalan yerleri kalan kişilerden seç.',
      trap: '“İkisi birlikte” iki durumdur: ikisi de var, ikisi de yok. Topla.',
      make: (rng) => {
        const kind = pick(rng, ['var', 'varyok', 'birlikte', 'ayri']); const [n, r] = until(rng, () => [int(rng, 6, 10), int(rng, 3, 5)], ([x, y]) => y < x - 2); const [p, pOf, q, qOf] = pick(rng, [['Ece', 'Ece’nin de', 'Can', 'Can’ın da'], ['Ali', 'Ali’nin de', 'Veli', 'Veli’nin de'], ['Deniz', 'Deniz’in de', 'Mert', 'Mert’in de']]); const head = `Aralarında ${kind === 'var' ? pOf : `${p} ile ${qOf}`} bulunduğu`;
        const both = C(n - 2, r - 2); const neither = C(n - 2, r);
        const Q = {
          var: { need: `${p} ekipte olacak`, right: C(n - 1, r - 1), wrong: [[C(n, r), 'Bu, koşulsuz ekipler.'], [C(n - 1, r), `Bu, ${p} olmayan ekipler.`], [C(n, r - 1), 'Yerleşen kişi listeden de çıkar.']], solution: [`${p} yerleşti: kalan ${r - 1} kişi, ${n - 1} kişiden.`, `${line(n - 1, r - 1)}.`] },
          varyok: { need: `${p} ekipte olacak, ${q} olmayacak`, right: C(n - 2, r - 1), wrong: [[C(n - 1, r - 1), `${q} hâlâ seçilebiliyor; listeden sil.`], [both, `Bu, ikisinin de ekipte olduğu durum.`], [C(n - 2, r), `${p} yerleşti; ${r} değil ${r - 1} kişi seçilecek.`], [C(n, r), 'Bu, koşulsuz ekipler.']], solution: [`${p} yerleşti, ${q} silindi: ${r - 1} kişi, ${n - 2} kişiden.`, `${line(n - 2, r - 1)}.`] },
          birlikte: { need: `${p} ile ${q} ya **birlikte** seçilecek ya da ikisi de seçilmeyecek`, right: both + neither, wrong: [[both, 'İkisinin de olmadığı ekipler de uygun.'], [neither, 'İkisinin de olduğu ekipler de uygun.'], [C(n - 1, r - 1), null], [C(n, r), 'Bu, koşulsuz ekipler.']], solution: [`İkisi de var: $C(${n - 2}, ${r - 2}) = ${both}$. İkisi de yok: $C(${n - 2}, ${r}) = ${neither}$.`, `Toplam ${both + neither}.`] },
          ayri: { need: `${p} ile ${q} **birlikte bulunmayacak**`, right: C(n, r) - both, wrong: [[neither, 'Yalnız birinin olduğu ekipler de uygun.'], [2 * C(n - 2, r - 1), 'İkisinin de olmadığı ekipler de uygun.'], [C(n, r), 'İkisinin birlikte olduğu ekipleri çıkar.'], [both, 'Bu, çıkarılacak ekipler.']], solution: [`Tümü $C(${n}, ${r}) = ${C(n, r)}$; ikisi birlikte $C(${n - 2}, ${r - 2}) = ${both}$.`, `$${C(n, r)} - ${both} = ${C(n, r) - both}$.`] },
        }[kind];
        return quiz(rng, { stem: `${head} ${n} kişiden ${r} kişilik bir ekip seçilecek. ${Q.need} biçimde kaç farklı ekip kurulabilir?`, right: Q.right, wrong: Q.wrong, solution: Q.solution, valid: (v) => v > 0, data: { kind, n, r } });
      },
    },
    {
      id: 'esit-secim', title: 'C(n, a) = C(n, b)', exam: 'TYT',
      see: '“5 öğrenciyi seçme sayısı, 11 öğrenciyi seçme sayısına eşittir…”',
      move: 'Alt sayılar eşit değilse toplamları $n$: $n = 5 + 11 = 16$.',
      trap: 'Bilinmeyen alttaysa iki olasılık var: alt sayılar **eşit** ya da **toplamları $n$**.',
      make: (rng) => {
        const kind = pick(rng, ['n', 'deger', 'x']); const [a, b] = until(rng, () => [int(rng, 2, 9), int(rng, 3, 12)], ([x, y]) => x < y && x + y <= 18);
        if (kind === 'n') return quiz(rng, { stem: `$C(n, ${a}) = C(n, ${b})$ olduğuna göre $n$ kaçtır?`, right: a + b, valid: (v) => v >= b, wrong: [[a * b, 'Çarpım değil, toplam.'], [b, `$C(${b}, ${b}) = 1$, $C(${b}, ${a}) \\ne 1$.`], [a + b + 1, null], [a + b - 1, null]], first: `${ek(a, 'i')} seçmek, ${ek(b, 'i')} bırakmaktır.`, solution: [`${a} ile ${b} farklı: toplamları $n$.`, `$n = ${a} + ${b} = ${a + b}$.`], data: { kind, a, b } });
        if (kind === 'deger') {
          const n = a + b;
          return quiz(rng, {
            stem: `Bir gruptan ${a} kişi seçmenin sayısı, aynı gruptan ${b} kişi seçmenin sayısına eşittir. Bu gruptan **2 kişi** kaç farklı şekilde seçilebilir?`, right: C(n, 2), valid: (v) => v > 0, wrong: [[n * (n - 1), 'Sırasız seçim: 2’ye böl.'], [n, 'Bu, gruptaki kişi sayısı.'], [C(b, 2), `Grup ${b} değil, ${n} kişi.`], [C(n - 1, 2), null], [a * b, null]],
            first: 'Önce kişi sayısını bul.', solution: [`$n = ${a} + ${b} = ${n}$.`, `${line(n, 2)}.`], data: { kind, a, b },
          });
        }
        const [n, k, x] = until(rng, () => { const [u, v] = [int(rng, 6, 16), int(rng, 1, 5)]; return [u, v, (u + v) / 3]; }, ([u, v, w]) => Number.isInteger(w) && w !== v && 2 * w - v >= 0 && 2 * w - v <= u);
        return quiz(rng, {
          stem: `$C(${n}, x) = C(${n}, 2x - ${k})$ eşitliğini sağlayan $x$ değerlerinin toplamı kaçtır?`, right: k + x, valid: (v) => v > 0, wrong: [[k, `Alt sayıların toplamı ${n} de olabilir.`], [x, 'Alt sayılar eşit de olabilir.'], [k * x === k + x ? null : k * x, null], [n, null], [k + x + 1, null]],
          first: 'İki olasılık: eşit ya da toplamları $n$.', solution: [`$x = 2x - ${k}$: $x = ${k}$.`, `$x + 2x - ${k} = ${n}$: $x = ${x}$.`, `Toplam ${k + x}.`], data: { kind, n, k },
        });
      },
    },
    {
      id: 'toplam-cift', title: 'Seçilenlerin toplamı çift olsun', exam: 'TYT',
      see: '“1’den 9’a kadar sayılardan üçü seçiliyor; toplamları çift olan kaç seçim…”',
      move: 'Sayıları tek ve çift diye iki gruba ayır; toplamı çift yapan durumları yaz: üç çift **ya da** iki tek, bir çift.',
      trap: 'Çarpımın çift olması için **bir** çift yeter: tümünden “hepsi tek”i çıkar.',
      make: (rng) => {
        const kind = pick(rng, ['cift', 'tek', 'carpim']); const [N, r] = [int(rng, 6, 11), int(rng, 2, 3)]; const o = Math.ceil(N / 2); const e = N - o; const all = C(N, r);
        const even = r === 2 ? C(o, 2) + C(e, 2) : C(e, 3) + C(o, 2) * e; const right = kind === 'cift' ? even : kind === 'tek' ? all - even : all - C(o, r);
        const head = `1’den ${ek(N, 'e')} kadar (ikisi de dahil) tam sayılardan ${r} farklı sayı seçilecek.`;
        return quiz(rng, {
          stem: `${head} Seçilenlerin **${kind === 'carpim' ? 'çarpımı çift' : `toplamı ${kind === 'cift' ? 'çift' : 'tek'}`}** olan kaç farklı seçim vardır?`, right, valid: (v) => v > 0,
          wrong: kind === 'carpim' ? [[C(e, r), 'Çarpımın çift olması için bir çift sayı yeter.'], [C(o, r), 'Bu, çarpımı tek olan seçimler; tümünden çıkar.'], [even, 'Bu, toplamı çift olan seçimler.'], [all, 'Bu, bütün seçimler.']] : [[kind === 'cift' ? C(e, r) : C(o, r), r === 2 ? (kind === 'cift' ? 'İki tekin toplamı da çift.' : 'İki tekin toplamı çift olur.') : 'Karışık durumlar da var.'], [all - right, `Bu, toplamı ${kind === 'cift' ? 'tek' : 'çift'} olan seçimler.`], [all, 'Bu, bütün seçimler.'], [Number.isInteger(all / 2) && all / 2 !== right ? all / 2 : null, 'Tek ve çift toplamlar yarı yarıya olmak zorunda değil.']],
          first: `${o} tek, ${e} çift sayı var.`,
          solution: kind === 'carpim' ? [`Tümü ${all}; hepsi tek $C(${o}, ${r}) = ${C(o, r)}$.`, `$${all} - ${C(o, r)} = ${right}$.`] : r === 2 ? (kind === 'cift' ? [`İkisi tek ${C(o, 2)}, ikisi çift ${C(e, 2)}.`, `Toplam ${right}.`] : [`Biri tek, biri çift: $${o} \\cdot ${e} = ${right}$.`]) : kind === 'cift' ? [`Üç çift: ${C(e, 3)}. İki tek, bir çift: $${C(o, 2)} \\cdot ${e} = ${C(o, 2) * e}$.`, `Toplam ${right}.`] : [`Üç tek: ${C(o, 3)}. Bir tek, iki çift: $${o} \\cdot ${C(e, 2)} = ${o * C(e, 2)}$.`, `Toplam ${right}.`], data: { kind, N, r },
        });
      },
    },
    {
      id: 'gruplara-ayir', title: 'Gruplara ayırma: adı var mı?', exam: 'AYT',
      see: '“6 kişi ikişer kişilik 3 gruba ayrılacak…”',
      move: 'Sırayla seç: $C(6, 2) \\cdot C(4, 2) \\cdot C(2, 2) = 90$. Grupların adı yoksa grup sayısının faktöriyeline böl: $90 : 3! = 15$.',
      trap: 'Gruplar farklıysa (sabah–akşam ya da farklı büyüklük) **bölme**.',
      make: (rng) => {
        const kind = pick(rng, ['adsiz', 'adli', 'farkli']);
        if (kind === 'farkli') {
          const [x, y] = until(rng, () => [int(rng, 2, 6), int(rng, 1, 4)], ([u, v]) => u > v && u + v >= 5 && u + v <= 9); const n = x + y; const right = C(n, y);
          return quiz(rng, {
            stem: `${n} kişi, biri ${x} kişilik öbürü ${y} kişilik iki gruba kaç farklı şekilde ayrılabilir?`, right, valid: (v) => v > 0,
            wrong: [[right % 2 ? null : right / 2, 'Grupların büyüklüğü farklı; yer değiştiremezler, bölme yok.'], [right * 2, 'Hangi grubun büyük olduğu zaten belli.'], [C(n, x) * C(n, y), 'İkinci grup kalan kişilerden oluşur.'], [x * y, null], [C(n - 1, y), null]],
            first: 'Bir grubu seç, öbürü kalanlar.', solution: [`${line(n, y)}. Kalan ${x} kişi öbür grup.`], data: { kind, sizes: [x, y] },
          });
        }
        const [g, k] = pick(rng, [[2, 2], [2, 3], [3, 2], [4, 2]]); const n = g * k; const named = range(0, k - 1).reduce((p, i) => p * C(n - i * g, g), 1); const right = kind === 'adli' ? named : named / fact(k); const steps = range(0, k - 1).map((i) => `C(${n - i * g}, ${g})`).join(' \\cdot ');
        return quiz(rng, {
          stem: kind === 'adli' ? `${n} kişi, ${k === 2 ? 'sabah ve akşam' : 'sabah, öğle ve akşam'} nöbetlerine ${ek(g, 'er')} kişi olacak biçimde kaç farklı şekilde dağıtılabilir?` : `${n} kişi, ${ek(g, 'er')} kişilik ${k} gruba kaç farklı şekilde ayrılabilir?`, right, valid: (v) => v > 0,
          wrong: kind === 'adli' ? [[named / fact(k), 'Nöbetler farklı: gruplar yer değişince dağılım değişir.'], [k > 2 ? C(n, g) : null, 'Öbür nöbetleri de seç.'], [named * fact(k), 'Nöbetlerin sırası zaten sayıldı.'], [n, null], [fact(n), null]] : [[named, `Grupların adı yok; $${k}!$ yer değiştirme aynı ayırmayı verir.`], [k > 2 ? named / k : null, `${ek(k, 'e')} değil, $${k}! = ${fact(k)}$ ile böl.`], [n, null], [g * k * 2, null], [C(n, 2) === right ? null : C(n, 2), null]],
          first: kind === 'adli' ? 'Nöbetleri sırayla doldur.' : 'Adları varmış gibi say, sonra böl.', solution: [`$${steps} = ${named}$.`, ...(kind === 'adsiz' ? [`Grupların adı yok: $${named} : ${k}! = ${right}$.`] : ['Nöbetler farklı, bölme yok.'])], data: { kind, sizes: Array(k).fill(g) },
        });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0118', stop: 'tokalasma', first: 'Bütün ikililerden, toplamı 4 GB etmeyenleri çıkar.', steps: ['12 uygulamadan 2’si: $C(12, 2) = 66$.', '4 GB etmeyenler: $1 + 1$ GB için $C(5, 2) = 10$, $1 + 2$ GB için $5 \\cdot 4 = 20$.', '$66 - 10 - 20 = 36$.'] },
    { code: 'TYT-0768', stop: 'fazla', first: '17’yi dört dersin süresiyle nasıl yazarsın?', steps: ['Süreler: dört tane 5, iki tane 4, bir tane 3.', 'Dört dersle 17 saat yalnız $5 + 5 + 4 + 3$ olur.', '$C(4, 2) \\cdot C(2, 1) \\cdot 1 = 6 \\cdot 2 = 12$.'] },
    { code: 'AYT_Sayisal-0117', stop: 'fazla', first: 'Her kişiye farklı bir proje listesi düşmeli.', steps: ['$n$ projeden 3’lü liste sayısı 100’e yetmiyor, 4’lü liste sayısı yetiyor: $C(n, 3) < 100 \\le C(n, 4)$.', '$n = 9$: $C(9, 3) = 84$, $C(9, 4) = 126$. Uygun.', '$n = 8$ için $C(8, 4) = 70$ yetmez; $n = 10$ için $C(10, 3) = 120$ zaten yeter. Yanıt 9.'] },
    { code: 'TYT-0766', stop: 'simetri', first: 'İki seçim sayısı eşit, alt sayılar farklı.', steps: ['$C(n, 5) = C(n, 11)$: $n = 5 + 11 = 16$.', '$C(16, 3) = \\dfrac{16 \\cdot 15 \\cdot 14}{3 \\cdot 2 \\cdot 1} = 560$.'] },
    { code: 'AYT_Sayisal-0116', stop: 'karma', first: '“En az biri hafta içi”: ikisi de hafta sonu olanları çıkar.', steps: ['14 günden 2 gün: $C(14, 2) = 91$.', 'İki haftada 4 hafta sonu günü var: $C(4, 2) = 6$.', '$91 - 6 = 85$.'] },
    { code: 'TYT-0764', stop: 'karma', first: 'Tümünden, en tecrübeli üçünün birlikte olduğu dağılımları çıkar.', steps: ['Sabah ekibini seç; kalanlar akşam ekibi: $C(8, 4) = 70$.', 'Üçü birlikte: hangi uçuşta oldukları 2, yanlarındaki dördüncü kişi 5 seçenek; $2 \\cdot 5 = 10$.', '$70 - 10 = 60$.'] },
    { code: 'TYT-0769', first: 'Duru’nun olduğu gruplarda 2 kişi daha seçiliyor.', steps: ['Duru dışında $m$ kişi olsun: $C(m, 2) = 45$, $m = 10$.', 'Duru’nun olmadığı gruplar: $C(10, 3) = 120$.'] },
    { code: 'TYT-0771', first: 'Çeşit sayısına göre üç durum: 1’er, 2’şer, 3’er.', steps: ['1’er: $4 \\cdot 3 = 12$; mısır–çilek çıkar, 11.', '2’şer: $C(4, 2) \\cdot C(3, 2) = 18$; ikisi birlikte $3 \\cdot 2 = 6$, kalan 12.', '3’er: $C(4, 3) = 4$; çilek hep var, mısırlı 3 seçim çıkar, kalan 1.', '$11 + 12 + 1 = 24$.'] },
  ],
};

