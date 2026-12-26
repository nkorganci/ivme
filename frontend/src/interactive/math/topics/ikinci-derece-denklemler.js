import { coef, ek, int, pick, poly, quiz, rat, say, signed, tex, until } from '../make.js';

/** Havuz 6 × 4 m; çevresindeki yolun eni x: kenar şeritleri 20x, köşeler 4x². */
export const POOL = [6, 4];
export const path = (x) => ({ sides: 2 * (POOL[0] + POOL[1]) * x, corners: 4 * x * x });
export const half = ({ b }) => b / 2;
/** y = x² − 4x + c */
export const lifted = (c) => (x) => x * x - 4 * x + c;

const val = (n, d) => { const r = rat(n, d); return r.d === 1 ? r.n : r; };
const par = (v) => (v < 0 ? `(${v})` : `${v}`);
const eq = (a, b, c) => `${poly([c, b, a])} = 0`;
/** √n = m√k biçimi. */
const surd = (n) => { let [m, k] = [1, n]; for (let i = 2; i * i <= k; i += 1) while (k % (i * i) === 0) { m *= i; k /= i * i; } return `${m === 1 ? '' : m}\\sqrt{${k}}`; };
const square = (n) => n >= 0 && Number.isInteger(Math.sqrt(n));
/** u, v yerine kökler: x₁, x₂. */
const roots = (t) => t.replace(/u/g, 'x_1').replace(/v/g, 'x_2');
const linP = (p, m = 'm') => (p ? `(${m} ${signed(p)})` : m);

export default {
  id: 'ikinci-derece-denklemler',
  scenes: {
    sifir: { title: 'Çarpım sıfır', initial: { x: 3 }, smooth: ['x'] },
    kare: { title: 'Kareyi tamamla', initial: { b: 6, cut: 0, add: 0 }, smooth: ['cut'] },
    delta: { title: 'Parabolü kaldır', initial: { c: 0 }, smooth: ['c'] },
    kokler: { title: 'İki kök, bir denklem', initial: { r: [1, 3], a: 1 } },
    yol: { title: 'Havuz ve yol', initial: { x: 0.5 }, smooth: ['x'] },
  },
  stops: [
    {
      id: 'carpan', short: 'Sıfır çarpımı', title: 'Çarpım 0 ise çarpanlardan biri 0',
      scene: 'sifir', setup: { x: 3 },
      wonder: {
        say: '$(x - 2)(x - 5) = 0$.',
        ask: 'Bu eşitliği hangi $x$’ler sağlar?',
        options: ['Yalnız 2', '2 ya da 5', 'Hiçbiri; ikisi birden 0 olamaz'], answer: 1,
        why: 'Çarpanlardan birinin 0 olması yeter. $x = 2$ iken $0 \\cdot (-3) = 0$, $x = 5$ iken $3 \\cdot 0 = 0$.',
      },
      mission: {
        say: '$x$’i kaydır. Oklar iki çarpanın değeri.',
        goals: [{ text: 'Çarpımı **0** yap.', done: (s) => s.x === 2 || s.x === 5 }, { text: 'Çarpımı **4** yap. Çarpanlar kaç?', done: (s) => s.x === 1 || s.x === 6 }],
        hints: ['Oklardan biri kaybolsun, yeter.', '$1 \\cdot 4$ ya da $(-1) \\cdot (-4)$.'],
        sample: { x: 6 },
      },
      story: [
        { say: '$x = 3$: çarpanlar 1 ve $-2$, çarpım $-2$.', set: { x: 3 } },
        { say: '$x = 2$: birinci çarpan 0, çarpım 0. İkincinin değeri önemli değil.', set: { x: 2 } },
        { say: '$x = 5$: bu kez ikinci çarpan 0. Denklemin iki **kökü** var: 2 ve 5.', set: { x: 5 } },
        { say: '$x = 6$: çarpım 4. Ama 4, $1 \\cdot 4$ ya da $2 \\cdot 2$ olabilir; çarpanlar belli olmaz. O yüzden önce sağ tarafı 0 yaparız.', set: { x: 6 } },
        { say: '$x^2 = 5x$ denklemini $x$’e bölme: $x(x - 5) = 0$, kökler 0 ve 5. Bölersen 0 kaybolur.', set: { x: 5 } },
      ],
      rule: '$A \\cdot B = 0 \\Leftrightarrow A = 0$ ya da $B = 0$\n\n- Önce sağ tarafı 0 yap, sonra çarpanlara ayır.\n- $x$’li bir ifadeye bölme; o ifadeyi 0 yapan kök kaybolur.\n- Kökü yerine yaz: iki taraf eşit çıkmalı.',
      hook: { icon: '🔦', cue: 'Denklemde sağ taraf neden 0 yapılır?', line: 'Yalnız 0, çarpanı ele verir.', means: 'Çarpım 0 ise çarpanlardan biri kesin 0’dır. Çarpım 4 ise $1 \\cdot 4$, $2 \\cdot 2$, $8 \\cdot \\frac{1}{2}$ … hangisi olduğu bilinmez.' },
      check: (rng) => {
        const kind = pick(rng, ['kok', 'sag', 'bolme']);
        if (kind === 'kok') {
          const [u, v] = until(rng, () => [int(rng, -9, 6), int(rng, -5, 9)], ([p, q]) => p < q && p && q && p + q); const [b, c] = [-(u + v), u * v];
          return quiz(rng, {
            stem: `$${eq(1, b, c)}$ denkleminin **büyük** kökü kaçtır?`, right: v,
            wrong: [[-u, `Çarpan $x ${signed(-u)}$ ise kök ${say(u)}; işaret döner.`], [u, 'Bu, küçük kök.'], [-v, 'Çarpanı 0 yapan sayıyı al.'], [v + 1, null], [v - 1, null]],
            first: `Çarpımı ${say(c)}, toplamı ${say(b)} olan iki sayı ara.`, solution: [`$(x ${signed(-u)})(x ${signed(-v)}) = 0$.`, `Kökler ${say(u)} ve ${say(v)}; büyük olan ${say(v)}.`], data: { kind, b, c },
          });
        }
        if (kind === 'sag') {
          const [u, v, d] = until(rng, () => [int(rng, -5, 1), int(rng, 3, 9), int(rng, 1, 4)], ([p, q, e]) => q - p - e > 0 && p + e && q - e && p + e !== q - e); const [p, q, k] = [u + d, v - d, d * (v - u - d)];
          return quiz(rng, {
            stem: `$(x ${signed(-p)})(x ${signed(-q)}) = ${k}$ denkleminin **büyük** kökü kaçtır?`, right: v,
            wrong: [[p + k, `$x ${signed(-p)} = ${k}$ yazılamaz; sağ taraf 0 değil.`], [Math.max(p, q), 'Bu, sağ taraf 0 olsaydı doğruydu.'], [q + k, `$x ${signed(-q)} = ${k}$ yazılamaz; sağ taraf 0 değil.`], [u, 'Bu, küçük kök.'], [v + 1, null], [v - 1, null]],
            first: 'Aç, her şeyi sola topla: sağ taraf 0 olsun.', solution: [`$${poly([p * q, -(p + q), 1])} = ${k}$, yani $${eq(1, -(p + q), p * q - k)}$.`, `$(x ${signed(-u)})(x ${signed(-v)}) = 0$: büyük kök ${say(v)}.`], data: { kind, p, q, k },
          });
        }
        const [p, q, k] = until(rng, () => [int(rng, -5, 7), int(rng, -5, 6), int(rng, 2, 9)], ([x, y, z]) => x && y && z - y && z - y !== x && x + z - y !== 0); const other = k - q;
        return quiz(rng, {
          stem: `$(x ${signed(-p)})(x ${signed(q)}) = ${k}(x ${signed(-p)})$ denkleminin kökler toplamı kaçtır?`, right: p + other,
          wrong: [[other, `$x ${signed(-p)}$ ile bölünce ${say(p)} kökü kaybolur.`], [p, 'Bu yalnız bir kök.'], [p + k + q, `$x ${signed(q)} = ${k}$ ise $x = ${other}$.`], [p + other + 1, null], [p + other - 1, null]],
          first: 'Bölme; sola topla ve ortak paranteze al.', solution: [`$(x ${signed(-p)})(x ${signed(q)} - ${k}) = 0$, yani $(x ${signed(-p)})(x ${signed(q - k)}) = 0$.`, `Kökler ${say(p)} ve ${say(other)}; toplam ${say(p + other)}.`], data: { kind, p, q, k },
        });
      },
    },
    {
      id: 'kare', short: 'Tam kareye tamamlama', title: 'Yarısının karesi köşeyi doldurur',
      scene: 'kare', setup: { b: 6, cut: 0, add: 0 },
      wonder: {
        say: '$x^2 + 6x$: kenarı $x$ olan bir kare ve eni 6 olan bir şerit.',
        ask: 'Tam kare yapmak için kaç birim kare eklenmeli?',
        options: ['6', '9', '36'], answer: 1,
        why: 'Şeridi ikiye böl: yana 3, alta 3. Köşede $3 \\cdot 3 = 9$ birim kare eksik kalır: $x^2 + 6x + 9 = (x + 3)^2$.',
      },
      mission: {
        say: 'Şeridi böl, sonra eksik köşeyi birim karelerle doldur.',
        goals: [{ text: 'Şeridi **ikiye böl**.', done: (s) => s.cut === 1 }, { text: 'Köşeyi **tam** doldur. Kaç kare gitti?', done: (s) => s.cut === 1 && s.add === half(s) ** 2 }],
        hints: ['Böl düğmesi yarısını alta taşır.', 'Köşenin kenarı, şeridin yarısı.'],
        sample: { b: 6, cut: 1, add: 9 },
      },
      story: [
        { say: '$x^2 + 6x$: kare ve şerit. Bu hâliyle bir dikdörtgen.', set: { b: 6, cut: 0, add: 0 } },
        { say: 'Şeridi ikiye böl, yarısını alta taşı. Kare gibi oldu; köşesi eksik.', set: { cut: 1 } },
        { say: 'Eksik köşe $3 \\cdot 3 = 9$. Ekleyince kenarı $x + 3$ olan kare: $x^2 + 6x + 9 = (x + 3)^2$.', set: { add: 9 } },
        { say: '$x^2 + 6x = 16$ çözülecekse iki yana 9 ekle: $(x + 3)^2 = 25$. $x + 3 = 5$ ya da $x + 3 = -5$; $x = 2$ ya da $x = -8$.', set: {} },
        { say: 'Aynı iş harflerle yapılınca kök formülü çıkar: $x = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$.', set: {} },
      ],
      rule: '$x^2 + bx + \\left(\\dfrac{b}{2}\\right)^2 = \\left(x + \\dfrac{b}{2}\\right)^2$\n\n- $x^2 + bx + c = 0$: $c$’yi sağa at, iki yana $\\left(\\dfrac{b}{2}\\right)^2$ ekle, karekök al ($\\pm$).\n- Çarpan bulunamıyorsa: $x = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$.',
      hook: { icon: '🧩', cue: '$x^2 + bx$ tam kare olsun diye ne eklenir?', line: 'Yarısını al, karesini ekle.', means: 'Şerit ikiye bölünüp iki kenara konur. Köşede kenarı $\\frac{b}{2}$ olan bir kare eksik kalır; alanı $\\left(\\frac{b}{2}\\right)^2$.' },
      check: (rng) => {
        const kind = pick(rng, ['ekle', 'pq', 'formul']);
        if (kind === 'ekle') {
          const b = pick(rng, [-14, -12, -10, -8, -5, -3, 3, 5, 7, 4, 8, 10, 12, 14]); const right = val(b * b, 4);
          return quiz(rng, {
            stem: `$${poly([0, b, 1])} + k$ ifadesi bir tam kare olduğuna göre $k$ kaçtır?`, right, valid: (v) => v > 0,
            wrong: [[b * b, `${say(b)} sayısının **yarısının** karesi.`], [val(Math.abs(b), 2), 'Yarısını aldın, karesini de al.'], [2 * Math.abs(b), 'Kare alırken 2 ile çarpılmaz.'], [Math.abs(b), null], [val(b * b, 2), 'Karesini aldın ama 2’ye böldün; önce yarısını al.']],
            first: `${say(b)} sayısının yarısını al.`, solution: [`Yarısı $${tex(rat(b, 2))}$, karesi $${tex(rat(b * b, 4))}$.`, `$${poly([0, b, 1])} + ${tex(rat(b * b, 4))} = \\left(x ${signed(rat(b, 2))}\\right)^2$.`], data: { kind, b },
          });
        }
        const [p, c] = until(rng, () => [int(rng, -7, 7), int(rng, -8, 30)], ([x, y]) => Math.abs(x) >= 2 && y && x * x - y > 1 && !square(x * x - y)); const q = p * p - c;
        if (kind === 'pq') return quiz(rng, {
          stem: `$${eq(1, 2 * p, c)}$ denklemi $(x + p)^2 = q$ biçiminde yazılırsa $p + q$ kaç olur?`, right: p + q,
          wrong: [[p + p * p, `${say(c)} sağa geçmedi.`], [p + p * p + c, `${say(c)} sağa geçerken işaret değiştirir.`], [2 * p + q, `$p$, ${say(2 * p)} sayısının yarısı.`], [p + q + 1, null], [p + q - 1, null]],
          first: `${say(c)} sağa, iki yana ${p * p}.`, solution: [`$${poly([p * p, 2 * p, 1])} = ${p * p} ${signed(-c)}$.`, `$(x ${signed(p)})^2 = ${q}$: $p + q = ${p + q}$.`], data: { kind, b: 2 * p, c },
        });
        const text = (lead, tail) => `$${lead} ${tail}$`; const s = surd(q);
        return quiz(rng, {
          stem: `$${eq(1, 2 * p, c)}$ denkleminin **büyük** kökü hangisidir?`, right: text(-p, `+ ${s}`),
          wrong: [[text(p, `+ ${s}`), 'Formül $-b$ ile başlar; işareti çevir.'], [text(-p, `- ${s}`), 'Bu, küçük kök.'], [text(-p, `+ ${surd(4 * q)}`), 'Karekökü de 2’ye böl.'], [text(-2 * p, `+ ${s}`), '$-b$ de 2’ye bölünür.']],
          first: 'Çarpan görünmüyor: tam kareye tamamla.', solution: [`$(x ${signed(p)})^2 = ${q}$.`, `$x ${signed(p)} = \\pm ${s}$; büyük kök $${-p} + ${s}$.`], data: { kind, b: 2 * p, c },
        });
      },
    },
    {
      id: 'delta', short: 'Diskriminant (Δ)', title: 'Δ, köklerin ortaya uzaklığını söyler',
      scene: 'delta', setup: { c: 0 },
      wonder: {
        say: '$x^2 - 4x + c = 0$. $c$ büyüdükçe $y = x^2 - 4x + c$ parabolü yukarı kalkıyor.',
        ask: 'Köklere ne olur?',
        options: ['İkisi de sağa kayar', 'Birbirine yaklaşır, birleşir, sonra kaybolur', 'Birbirinden uzaklaşır'], answer: 1,
        why: 'Kökler parabolün ekseni kestiği yerler. Parabol kalkınca iki nokta ortada, $x = 2$’de buluşur; sonra kesişim kalmaz.',
      },
      mission: {
        say: '$c$’yi değiştir, parabolü indir kaldır.',
        goals: [{ text: 'Parabol eksene **tek noktada** değsin.', done: (s) => s.c === 4 }, { text: 'Gerçek kök **kalmasın**.', done: (s) => Number.isInteger(s.c) && s.c > 4 }],
        hints: ['Kökler birleşene kadar kaldır.', 'Bir tık daha.'],
        sample: { c: 6 },
      },
      story: [
        { say: '$c = 0$: kökler 0 ve 4. Tam ortaları 2, ortaya uzaklıkları 2.', set: { c: 0 } },
        { say: '$c = 3$: kökler 1 ve 3. Orta yine 2, uzaklık 1’e indi.', set: { c: 3 } },
        { say: '$c = 4$: kökler $x = 2$’de birleşti. $\\Delta = 16 - 16 = 0$.', set: { c: 4 } },
        { say: '$c = 6$: $\\Delta = 16 - 24 = -8$. Karekökü alınamaz; eksene değen nokta yok.', set: { c: 6 } },
        { say: 'Harfle: orta $-\\dfrac{b}{2a}$, uzaklık $\\dfrac{\\sqrt{\\Delta}}{2a}$, $\\Delta = b^2 - 4ac$ ($a > 0$).', set: { c: 3 } },
      ],
      rule: '$\\Delta = b^2 - 4ac$\n\n- $\\Delta > 0$: farklı iki gerçek kök\n- $\\Delta = 0$: çakışık (çift katlı) kök, $x = -\\dfrac{b}{2a}$\n- $\\Delta < 0$: gerçek kök yok\n\n$a$ ile $c$ zıt işaretliyse $\\Delta$ pozitiftir; hesap gerekmez.',
      hook: { icon: '🧲', cue: '$\\Delta$ kökler için ne söyler?', line: 'Δ artı: iki kök. Δ sıfır: buluştular. Δ eksi: yoklar.', means: 'Kökler ortadan $\\frac{\\sqrt{\\Delta}}{2a}$ uzaktadır. Uzaklık 0 ise aynı yerdedirler; $\\Delta$ eksi ise böyle bir uzaklık yoktur.' },
      check: (rng) => {
        const kind = pick(rng, ['yok', 'cakisik', 'sinir', 'sinir']);
        if (kind === 'yok') {
          const make = (ok) => until(rng, () => [int(rng, 1, 3), int(rng, -7, 7), int(rng, -5, 9)], ([a, b, c]) => b && c && ok(b * b - 4 * a * c)); const good = make((d) => d < 0 && d > -30); const bad = [make((d) => d === 0), make((d) => d > 0 && d < 40), make((d) => d > 0 && d < 40), make((d) => d > 0 && d < 60)];
          const text = ([a, b, c]) => `$${eq(a, b, c)}$`; const D = ([a, b, c]) => b * b - 4 * a * c;
          return quiz(rng, {
            stem: 'Hangi denklemin gerçek kökü **yoktur**?', right: text(good), wrong: bad.map((t) => [text(t), D(t) ? `$\\Delta = ${D(t)} > 0$: iki kökü var.` : '$\\Delta = 0$: çakışık kökü var.']),
            first: '$a$ ile $c$’si zıt işaretli olanları ele.', solution: [`$${eq(...good)}$: $\\Delta = ${par(good[1])}^2 - 4 \\cdot ${good[0]} \\cdot ${par(good[2])} = ${D(good)}$.`, '$\\Delta$ eksi: gerçek kök yok.'], data: { kind },
          });
        }
        if (kind === 'cakisik') {
          const n = int(rng, 2, 9); const mid = rng() < 0.5; const right = mid ? 2 * n : n * n;
          return quiz(rng, {
            stem: mid ? `$m > 0$ ve $x^2 - mx + ${n * n} = 0$ denkleminin çakışık iki kökü olduğuna göre $m$ kaçtır?` : `$x^2 + ${2 * n}x + m = 0$ denkleminin çakışık iki kökü olduğuna göre $m$ kaçtır?`, right, valid: (v) => v > 0,
            wrong: mid ? [[n, `Bu, kökün kendisi; $m = 2 \\cdot ${n}$.`], [4 * n, `$m^2 = 4 \\cdot ${n * n}$, $m = ${2 * n}$.`], [n * n, 'Bu, sabit terim.'], [2 * n + 1, null], [2 * n - 1, null]] : [[n, `Yarısının **karesi**: ${ek(n, 'in')} karesi.`], [4 * n * n, `$4m = ${4 * n * n}$; 4’e böl.`], [2 * n, null], [n * n + 1, null], [n * n - 1, null]],
            first: 'Çakışık kök: $\\Delta = 0$.', solution: mid ? [`$m^2 - 4 \\cdot ${n * n} = 0$, $m^2 = ${4 * n * n}$.`, `$m > 0$: $m = ${2 * n}$.`] : [`$${2 * n}^2 - 4m = 0$.`, `$m = ${n * n}$.`], data: { kind, mid, k: mid ? n * n : 2 * n },
          });
        }
        const b = pick(rng, [-10, -9, -8, -7, -6, -5, 3, 4, 5, 6, 7, 8, 9]); const none = rng() < 0.5; const edge = (b * b) / 4; const right = none ? Math.floor(edge) + 1 : Math.ceil(edge) - 1;
        return quiz(rng, {
          stem: none ? `$${poly([0, b, 1])} + m = 0$ denkleminin gerçek kökü yoktur. $m$’nin alabileceği **en küçük** tam sayı değeri kaçtır?` : `$${poly([0, b, 1])} + m = 0$ denkleminin farklı iki gerçek kökü vardır. $m$’nin alabileceği **en büyük** tam sayı değeri kaçtır?`, right,
          wrong: [[Number.isInteger(edge) ? edge : null, '$\\Delta = 0$ olur: kökler çakışır.'], [none ? right - 2 : right + 2, null], [Math.abs(b) - 1, null], [none ? right + 1 : right - 1, none ? 'Olur ama en küçüğü değil.' : 'Olur ama en büyüğü değil.'], [none ? Math.ceil(edge) - 1 : Math.floor(edge) + 1, none ? 'Bu değerde $\\Delta$ hâlâ pozitif.' : 'Bu değerde $\\Delta$ negatif.']],
          first: `$\\Delta ${none ? '<' : '>'} 0$ yaz.`, solution: [`$${b * b} - 4m ${none ? '<' : '>'} 0$, $m ${none ? '>' : '<'} ${tex(rat(b * b, 4))}$.`, `${none ? 'En küçük' : 'En büyük'} tam sayı ${say(right)}.`], data: { kind, b, none },
        });
      },
    },
    {
      id: 'vieta', short: 'Kökler toplamı, çarpımı', title: 'Kökleri bulmadan toplamı ve çarpımı oku',
      scene: 'kokler', setup: { r: [1, 3], a: 1 },
      wonder: {
        say: '$x^2 - 4x + 3 = 0$ denkleminin kökleri 1 ve 3.',
        ask: 'Denklemdeki 4 ile 3, köklerle nasıl ilişkili?',
        options: ['4 toplam, 3 çarpım', '4 çarpım, 3 toplam', 'Rastlantı'], answer: 0,
        why: '$(x - 1)(x - 3)$ açılınca ortada $-(1 + 3)x$, sonda $1 \\cdot 3$ kalır.',
      },
      mission: {
        say: 'İki kökü sayı doğrusunda sürükle, denklemi izle.',
        goals: [{ text: 'Toplam **4**, çarpım **$-12$** olsun.', done: (s) => s.r[0] + s.r[1] === 4 && s.r[0] * s.r[1] === -12 }, { text: 'Toplam **4** kalsın, çarpım **en büyük** olsun.', done: (s) => s.r[0] === 2 && s.r[1] === 2 }],
        hints: ['Biri negatif, biri pozitif.', 'Kökleri birbirine yaklaştır.'],
        sample: { r: [2, 2], a: 1 },
      },
      story: [
        { say: 'Kökler 1 ve 3: $(x - 1)(x - 3) = x^2 - 4x + 3$. Ortadaki 4 toplam, sondaki 3 çarpım.', set: { r: [1, 3], a: 1 } },
        { say: 'Kökler $-2$ ve 6: $x^2 - 4x - 12$. Toplam yine 4, çarpım $-12$.', set: { r: [-2, 6] } },
        { say: 'Denklemin her terimini 2 ile çarp: $2x^2 - 8x - 24 = 0$. Kökler aynı. O yüzden önce $a$’ya bölünür.', set: { a: 2 } },
        { say: 'Harfle: $x_1 + x_2 = -\\dfrac{b}{a}$, $x_1 \\cdot x_2 = \\dfrac{c}{a}$.', set: {} },
        { say: 'Kareler toplamı da kök bulmadan çıkar: $x_1^2 + x_2^2 = 4^2 - 2 \\cdot (-12) = 40$. Kontrol: $4 + 36 = 40$.', set: { a: 1 } },
      ],
      rule: '$ax^2 + bx + c = 0$ için $x_1 + x_2 = -\\dfrac{b}{a}$, $x_1 x_2 = \\dfrac{c}{a}$\n\n- $x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2$\n- $\\dfrac{1}{x_1} + \\dfrac{1}{x_2} = \\dfrac{x_1 + x_2}{x_1x_2}$\n- Kökleri bilinen denklem: $x^2 - (\\text{toplam})x + \\text{çarpım} = 0$',
      hook: { icon: '🧾', cue: 'Kökler toplamı ve çarpımı nereden okunur?', line: 'Toplam ortada, işareti ters; çarpım sonda, olduğu gibi.', means: '$(x - x_1)(x - x_2)$ açılınca ortada $-(x_1 + x_2)$, sonda $x_1x_2$ kalır. Baş katsayı 1 değilse ikisi de $a$’ya bölünür.' },
      check: (rng) => {
        const kind = pick(rng, ['oku', 'param', 'kat']);
        if (kind === 'oku') {
          const [a, b, c] = until(rng, () => [int(rng, 2, 5), int(rng, -12, 12), int(rng, -12, 12)], ([x, y, z]) => y && z && y * y - 4 * x * z > 0 && (y % x || z % x) && Math.abs(y) !== Math.abs(z)); const sum = rng() < 0.5; const [right, other] = [sum ? val(-b, a) : val(c, a), sum ? val(c, a) : val(-b, a)];
          return quiz(rng, {
            stem: `$${eq(a, b, c)}$ denkleminin kökler ${sum ? 'toplamı' : 'çarpımı'} kaçtır?`, right,
            wrong: [[sum ? val(b, a) : val(-c, a), sum ? 'Toplamda işaret döner: $-\\frac{b}{a}$.' : 'Çarpımda işaret dönmez: $\\frac{c}{a}$.'], [other, sum ? 'Bu, çarpım.' : 'Bu, toplam.'], [sum ? -b : c, `Baş katsayı ${a}; ona da böl.`], [sum ? val(-b, 2 * a) : val(c, 2 * a), sum ? 'Bu, köklerin ortası.' : null], [sum ? b : -c, `Baş katsayı ${a}; ona da böl.`]],
            first: '$a$, $b$, $c$’yi işaretleriyle oku.', solution: [`$a = ${a}$, $b = ${b}$, $c = ${c}$.`, sum ? `$x_1 + x_2 = -\\dfrac{b}{a} = ${tex(rat(-b, a))}$.` : `$x_1 \\cdot x_2 = \\dfrac{c}{a} = ${tex(rat(c, a))}$.`], data: { kind, a, b, c, sum },
          });
        }
        if (kind === 'param') {
          const [u, v, m, k] = until(rng, () => [int(rng, -3, 6), int(rng, 1, 7), int(rng, -4, 6), int(rng, 2, 3)], ([p, q, r, t]) => p && r && p !== q && p + q - r && p * q - t * r && p + q > 0); const [p, q] = [u + v - m, u * v - k * m];
          return quiz(rng, {
            stem: `$x^2 - ${linP(p)}x + ${k}m ${signed(q)} = 0$ denkleminin kökler toplamı ${u + v} olduğuna göre kökler çarpımı kaçtır?`, right: u * v,
            wrong: [[m, 'Bu, $m$. Şimdi çarpıma yaz.'], [k * (-(u + v) - p) + q, `Toplam $m ${signed(p)}$; işaretler zaten uyuşuyor.`], [k * m, `${say(q)} unutuldu.`], [u * v + 1, null], [u * v - 1, null], [u * v + 2, null]],
            first: `Toplam: $m ${signed(p)} = ${u + v}$.`, solution: [`$m = ${m}$.`, `Çarpım $${k} \\cdot ${par(m)} ${signed(q)} = ${u * v}$.`], data: { kind, p, q, k, sum: u + v },
          });
        }
        const [k, r] = [int(rng, 2, 4), pick(rng, [-4, -3, -2, 2, 3, 4, 5])]; const S = (k + 1) * r; const right = k * r * r;
        return quiz(rng, {
          stem: `$${poly([0, -S, 1])} + m = 0$ denkleminin köklerinden biri diğerinin ${k} katı olduğuna göre $m$ kaçtır?`, right,
          wrong: [[k * r, 'Bu, büyük olan kök; $m$ iki kökün çarpımı.'], [r * r, `Kökler $t$ ve $${k}t$; ikincisi farklı.`], [val(S * S, 4), 'Bu, kökler eşit olsaydı doğruydu.'], [right + k, null], [right - k, null]].filter(([v]) => typeof v === 'number'),
          first: `Kökler $t$ ve $${k}t$ olsun; toplamları ${say(S)}.`, solution: [`$${k + 1}t = ${S}$, $t = ${r}$. Kökler ${say(r)} ve ${say(k * r)}.`, `$m = ${par(r)} \\cdot ${par(k * r)} = ${right}$.`], data: { kind, S, k },
        });
      },
    },
    {
      id: 'yol', short: 'Problem kurma', title: 'x² köşelerde saklı',
      scene: 'yol', setup: { x: 0.5 },
      wonder: {
        say: '6 m’ye 4 m bir havuzun çevresine, eni her yerde aynı olan bir yol yapılıyor.',
        ask: 'Yolun eni 1 m’den 2 m’ye çıkarsa alanı kaç katına çıkar?',
        options: ['Tam 2 katına', '2 kattan azına', '2 kattan fazlasına'], answer: 2,
        why: '1 m iken 24 m², 2 m iken 56 m². Kenar şeritleri 2 katına, dört köşe 4 katına çıkar.',
      },
      mission: {
        say: 'Yolun enini değiştir. Yeşiller kenar, turuncular köşe.',
        goals: [{ text: 'Yol **24 m²** olsun.', done: (s) => s.x === 1 }, { text: 'Yol **56 m²** olsun.', done: (s) => s.x === 2 }],
        hints: ['Kenarlar $20x$, köşeler $4x^2$.', '$4x^2 + 20x = 56$; her terimi 4’e böl.'],
        sample: { x: 2 },
      },
      story: [
        { say: 'Yolun eni $x$. Kenar şeritleri: $2 \\cdot 6x + 2 \\cdot 4x = 20x$.', set: { x: 1 } },
        { say: 'Dört köşede kenarı $x$ olan birer kare var: $4x^2$. İkinci derece buradan geliyor.', set: { x: 1.5 } },
        { say: 'Yol 56 m² ise $4x^2 + 20x = 56$. Her terimi 4’e böl, sola topla: $x^2 + 5x - 14 = 0$.', set: { x: 2 } },
        { say: '$(x - 2)(x + 7) = 0$: kökler 2 ve $-7$. Yolun eni eksi olamaz: 2 m.', set: {} },
        { say: 'Sıra hep aynı: harf ver, eşitliği kur, bir tarafı 0 yap, kökleri bul, **soruya uyanı seç**.', set: {} },
      ],
      rule: '1. Bilinmeyene harf ver, şekle yaz.\n2. Alanı iki yoldan yaz, eşitle.\n3. Bir tarafı 0 yap, çöz.\n4. Kökleri soruya geri götür: uzunluk eksi olamaz.\n5. Sorulana bak: en mi, çevre mi?',
      hook: { icon: '🏊', cue: 'Çerçeve ve yol sorularında ne unutulur?', line: 'Dört köşe, dört tane $x^2$.', means: 'Kenar şeritleri havuzun kenarı kadar uzundur. Köşeler iki şeridin arasında kalır; her biri kenarı $x$ olan bir karedir.' },
      check: (rng) => {
        const kind = pick(rng, ['yol', 'kutu', 'alan']);
        if (kind === 'yol') {
          const [p, q, x] = until(rng, () => [int(rng, 5, 14), int(rng, 3, 10), int(rng, 1, 4)], ([a, b]) => a > b && (a + b) % 2 === 0); const A = 2 * (p + q) * x + 4 * x * x; const flat = A / (2 * (p + q));
          return quiz(rng, {
            stem: `Kenarları ${p} m ve ${q} m olan dikdörtgen bir havuzun çevresine, eni her yerde aynı olan bir yol yapılıyor. Yolun alanı ${A} m² olduğuna göre eni kaç metredir?`, right: x, valid: (v) => v > 0,
            wrong: [[2 * x, 'Yol iki yanda da var; bu ikisinin toplamı.'], [(p + q) / 2 + x, 'Eksi kökün işaretini attın; o kök geçersiz.'], [Number.isInteger(flat) ? flat : null, 'Dört köşeyi unuttun.'], [x + 1, null], [x + 3, null]],
            first: `Kenarlar $${2 * (p + q)}x$, köşeler $4x^2$.`, solution: [`$4x^2 + ${2 * (p + q)}x = ${A}$, yani $${eq(1, (p + q) / 2, -A / 4)}$.`, `$(x - ${x})(x + ${(p + q) / 2 + x}) = 0$. En eksi olamaz: ${x} m.`], data: { kind, p, q, A },
          });
        }
        if (kind === 'kutu') {
          const [h, base] = [int(rng, 2, 5), int(rng, 4, 12)]; const a = base + 2 * h; const V = h * base * base;
          return quiz(rng, {
            stem: `Kare biçimindeki bir kartonun köşelerinden kenarı ${h} cm olan kareler kesiliyor, kenarlar kıvrılıp üstü açık bir kutu yapılıyor. Kutunun hacmi ${V} cm³ olduğuna göre kartonun bir kenarı kaç santimetredir?`, right: a, valid: (v) => v > 0,
            wrong: [[base, 'Bu, kutunun tabanı. Kesilen parçaları ekle.'], [base + h, 'Kenarın iki ucundan da kesildi.'], [Math.abs(2 * h - base) || null, 'Eksi kökü aldın; taban uzunluğu eksi olamaz.'], [a + 1, null], [a - 1, null]],
            first: `Taban kenarı $x - ${2 * h}$, yükseklik ${h}.`, solution: [`$${h}(x - ${2 * h})^2 = ${V}$, $(x - ${2 * h})^2 = ${base * base}$.`, `$x - ${2 * h} = ${base}$: $x = ${a}$ cm.`], data: { kind, h, V },
          });
        }
        const [w, d] = [int(rng, 3, 12), int(rng, 2, 9)]; const A = w * (w + d); const right = 2 * (2 * w + d);
        return quiz(rng, {
          stem: `Uzun kenarı kısa kenarından ${d} cm fazla olan dikdörtgenin alanı ${A} cm²’dir. Çevresi kaç santimetredir?`, right, valid: (v) => v > 0,
          wrong: [[2 * w + d, 'Bu, yarı çevre.'], [w, 'Bu, kısa kenar. Soru çevreyi istiyor.'], [2 * d, 'Eksi kök kullanılmaz; kenar uzunluğu pozitif.'], [4 * w, 'Kenarlar eşit değil.'], [right + 2, null], [right - 2, null]],
          first: `Kısa kenar $x$, uzun kenar $x + ${d}$.`, solution: [`$x(x + ${d}) = ${A}$, $${eq(1, d, -A)}$.`, `$(x - ${w})(x + ${w + d}) = 0$: $x = ${w}$. Kenarlar ${w} ve ${w + d}.`, `Çevre $2(${w} + ${w + d}) = ${right}$.`], data: { kind, d, A },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'oteki-kok', title: 'Bir kökü verilmiş denklem', exam: 'TYT',
      see: '“$x^2 + mx - 12 = 0$ denkleminin bir kökü 3 ise öteki kök…”',
      move: 'Bilinen katsayıya bak: çarpım $-12$, öteki kök $-12 : 3 = -4$. $m$ gerekmez.',
      trap: 'Sabit terim bilinmiyorsa çarpımı değil **toplamı** kullan.',
      make: (rng) => {
        const [u, v] = until(rng, () => [int(rng, -7, 7), int(rng, -8, 9)], ([p, q]) => p && q && p !== q && p !== -q && Math.abs(p) > 1); const product = rng() < 0.6; const askM = rng() < 0.4; const [b, c] = [-(u + v), u * v]; const right = askM ? (product ? b : c) : v;
        return quiz(rng, {
          stem: `${product ? `$x^2 + mx ${signed(c)} = 0$` : `$${poly([0, b, 1])} + m = 0$`} denkleminin bir kökü ${say(u)} olduğuna göre ${askM ? '$m$' : 'öteki kök'} kaçtır?`, right,
          wrong: askM ? [[-right, product ? 'Toplam $-m$’dir; işaret döner.' : 'Çarpım $m$’nin kendisidir.'], [v, 'Bu, öteki kök.'], [product ? c : b, null], [right + 1, null], [right - 1, null]] : [[-v, product ? `Çarpım ${say(c)}: işaretlere bak.` : `Toplam ${say(-b)}: işaretlere bak.`], [product ? c - u : b - u, product ? 'Çarpımda bölünür, çıkarılmaz.' : 'Toplam $-\\frac{b}{a}$; işaret döner.'], [product ? -u - v : c, null], [v + 1, null], [v - 1, null]],
          solution: [product ? `Çarpım ${say(c)}: öteki kök $${c} : ${par(u)} = ${v}$.` : `Toplam ${say(-b)}: öteki kök $${-b} ${signed(-u)} = ${v}$.`, ...(askM ? [product ? `$-m = ${u} ${signed(v)}$, $m = ${b}$.` : `$m = ${par(u)} \\cdot ${par(v)} = ${c}$.`] : [])], data: { product, askM, b, c, u },
        });
      },
    },
    {
      id: 'simetrik', title: 'Kök bulmadan kök ifadesi', exam: 'AYT',
      see: '“$x^2 - 6x + 2 = 0$ denkleminin kökleri $x_1$ ve $x_2$ ise $x_1^2 + x_2^2$…”',
      move: 'Kökleri arama; toplam 6, çarpım 2. İsteneni bunlarla yaz: $6^2 - 2 \\cdot 2 = 32$.',
      trap: '$x_1^2 + x_2^2$, $(x_1 + x_2)^2$ değildir; $2x_1x_2$ fazlalığı çıkar.',
      make: (rng) => {
        const [S, P] = until(rng, () => [int(rng, -8, 9), int(rng, -6, 8)], ([s, p]) => Math.abs(s) > 1 && p && Math.abs(p) > 1 && s * s - 4 * p > 0 && !square(s * s - 4 * p));
        const [expr, right, wrong, how] = pick(rng, [
          ['u^2 + v^2', S * S - 2 * P, [[S * S, '$2x_1x_2$ fazlalığını çıkarmadın.'], [S * S + 2 * P, 'Fazlalık çıkarılır.'], [S * S - P, 'İki tane $x_1x_2$ var.']], `$${par(S)}^2 - 2 \\cdot ${par(P)} = ${S * S - 2 * P}$`],
          ['\\dfrac{1}{u} + \\dfrac{1}{v}', val(S, P), [[val(P, S), 'Ters çevirdin: toplam üstte, çarpım altta.'], [val(1, S), 'Payda eşitlemeden toplanmaz.'], [val(-S, P), 'İşarete bak.'], [val(1, P), 'Payda çarpım, pay toplam.']], `$\\dfrac{x_1 + x_2}{x_1x_2} = ${tex(rat(S, P))}$`],
          ['(u - v)^2', S * S - 4 * P, [[S * S - 2 * P, 'Bu $x_1^2 + x_2^2$; bir kez daha $2x_1x_2$ çıkar.'], [S * S, null], [S * S + 4 * P, 'İşarete bak.']], `$${par(S)}^2 - 4 \\cdot ${par(P)} = ${S * S - 4 * P}$`],
          ['u^2 \\cdot v + u \\cdot v^2', S * P, [[S + P, 'Ortak paranteze al: $x_1x_2(x_1 + x_2)$.'], [S * S * P, null], [-S * P, 'İşarete bak.']], `$x_1x_2(x_1 + x_2) = ${par(P)} \\cdot ${par(S)} = ${S * P}$`],
          ['(u + 1)(v + 1)', P + S + 1, [[P + 1, 'Açılımda $x_1 + x_2$ de var.'], [P + S, 'Açılımda $+1$ de var.'], [P - S + 1, 'Toplam artı işaretli gelir.']], `$x_1x_2 + (x_1 + x_2) + 1 = ${P} ${signed(S)} + 1 = ${P + S + 1}$`],
        ]);
        return quiz(rng, {
          stem: `$${eq(1, -S, P)}$ denkleminin kökleri $x_1$ ve $x_2$ olduğuna göre $${roots(expr)}$ kaçtır?`, right, wrong: typeof right === 'number' ? [...wrong, [right + 1, null], [right - 1, null]] : [...wrong, [1, null], [-1, null]],
          solution: [`Toplam ${say(S)}, çarpım ${say(P)}.`, `${how}.`], data: { S, P, expr },
        });
      },
    },
    {
      id: 'yeni-denklem', title: 'Kökleri değiştirilmiş yeni denklem', exam: 'AYT',
      see: '“Kökleri, $x^2 - 5x + 3 = 0$ denkleminin köklerinden 2 fazla olan denklem…”',
      move: 'Yeni toplam ve yeni çarpımı bul: toplam $5 + 4 = 9$, çarpım $3 + 2 \\cdot 5 + 4 = 17$. Denklem $x^2 - 9x + 17 = 0$.',
      trap: 'İki kök de 2 artar: toplam 2 değil 4 artar.',
      make: (rng) => {
        const [S, P, k] = until(rng, () => [int(rng, -7, 8), int(rng, -6, 9), int(rng, 2, 3)], ([s, p]) => s && p && s * s - 4 * p > 0 && Math.abs(p) > 1); const kind = pick(rng, ['fazla', 'kat', 'zit']);
        const E = (s, p) => `$${eq(1, -s, p)}$`; const [s, p] = kind === 'fazla' ? [S + 2 * k, P + k * S + k * k] : kind === 'kat' ? [k * S, k * k * P] : [-S, P];
        const text = kind === 'fazla' ? `köklerinin ${k} fazlası` : kind === 'kat' ? `köklerinin ${k} katı` : 'köklerinin ters işaretlisi';
        return quiz(rng, {
          stem: `Kökleri, $${eq(1, -S, P)}$ denkleminin ${text} olan ikinci dereceden denklem hangisidir?`, right: E(s, p),
          wrong: kind === 'fazla' ? [[E(S + k, P + k), `İki kök de ${k} artar; toplam ${2 * k} artar.`], [E(s, P + k * k), `Çarpımda $${k}(x_1 + x_2)$ de var.`], [E(-s, p), 'Toplamın işareti denklemde döner.'], [E(s, P + k * S), `Çarpımda $${k} \\cdot ${k}$ de var.`]] : kind === 'kat' ? [[E(k * S, k * P), `Çarpım $${k} \\cdot ${k} = ${k * k}$ katına çıkar.`], [E(S, k * k * P), `Toplam da ${k} katına çıkar.`], [E(-s, p), 'Toplamın işareti denklemde döner.'], [E(k * k * S, k * k * P), `Toplam yalnız ${k} katına çıkar.`]] : [[E(S, -P), 'İki eksinin çarpımı artı: çarpım değişmez.'], [E(-S, -P), 'İki eksinin çarpımı artı: çarpım değişmez.'], [E(S, P), 'Bu, eski denklem.'], [E(-2 * S, P), null]],
          solution: [`Eski toplam ${say(S)}, eski çarpım ${say(P)}.`, kind === 'fazla' ? `Yeni toplam $${S} + ${2 * k} = ${s}$, yeni çarpım $(x_1 + ${k})(x_2 + ${k}) = ${P} ${signed(k * S)} + ${k * k} = ${p}$.` : kind === 'kat' ? `Yeni toplam $${k} \\cdot ${par(S)} = ${s}$, yeni çarpım $${k * k} \\cdot ${par(P)} = ${p}$.` : `Yeni toplam ${say(s)}, çarpım aynı: ${say(p)}.`, `$${eq(1, -s, p)}$.`], data: { kind, S, P, k },
        });
      },
    },
    {
      id: 'tek-eleman', title: 'Çözüm kümesi tek elemanlı', exam: 'AYT',
      see: '“$x^2 + (m - 1)x + 9 = 0$ denkleminin çözüm kümesi bir elemanlı ise $m$…”',
      move: '$\\Delta = 0$: $(m - 1)^2 = 36$, $m - 1 = 6$ ya da $m - 1 = -6$.',
      trap: 'Eksi kolu da al: iki değer vardır.',
      make: (rng) => {
        const [p, n] = [pick(rng, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), int(rng, 2, 6)]; const [hi, lo] = [2 * n - p, -2 * n - p]; const [ask, right] = pick(rng, [['toplamı', hi + lo], ['çarpımı', hi * lo]]);
        return quiz(rng, {
          stem: `$x^2 + ${linP(p)}x + ${n * n} = 0$ denkleminin çözüm kümesi bir elemanlı olduğuna göre $m$’nin alabileceği değerlerin ${ask} kaçtır?`, right,
          wrong: [[hi, `$m ${signed(p)} = -${2 * n}$ de olur.`], [lo, `$m ${signed(p)} = ${2 * n}$ de olur.`], [ask === 'toplamı' ? hi * lo : hi + lo, ask === 'toplamı' ? 'Bu, çarpımları.' : 'Bu, toplamları.'], [-right, null], [right + 2, null], [right - 2, null]],
          solution: [`$\\Delta = (m ${signed(p)})^2 - 4 \\cdot ${n * n} = 0$: $m ${signed(p)} = \\pm ${2 * n}$.`, `$m = ${hi}$ ya da $m = ${lo}$; ${ask} ${say(right)}.`], data: { p, n, ask },
        });
      },
    },
    {
      id: 'gizli-ikinci', title: 'Gizli ikinci derece: t koy', exam: 'AYT',
      see: '“$x^4 - 10x^2 + 9 = 0$” ya da “$x - 5\\sqrt{x} + 6 = 0$”',
      move: 'Tekrar eden parçaya $t$ de: $t = x^2$ ile $t^2 - 10t + 9 = 0$. Sonra $t$’den $x$’e dön.',
      trap: '$t$’yi bulup bırakma. $t = x^2$ negatif çıkarsa gerçek $x$ yok.',
      make: (rng) => {
        const kind = pick(rng, ['dort', 'karekok', 'parantez']);
        if (kind === 'dort') {
          const [A, B] = until(rng, () => [int(rng, -9, 9), int(rng, -9, 12)], ([x, y]) => x && y && x < y && x + y); const count = [A, B].filter((t) => t > 0).length * 2;
          return quiz(rng, {
            stem: `$${poly([A * B, 0, -(A + B), 0, 1])} = 0$ denkleminin kaç farklı gerçek kökü vardır?`, right: count, valid: (v) => v >= 0 && v <= 4,
            wrong: [[2, count === 4 ? 'Her pozitif $t$ iki $x$ verir.' : '$t = x^2$ negatif olamaz.'], [4, '$t = x^2$ negatif olamaz; o koldan kök gelmez.'], [0, 'Pozitif bir $t$ var.'], [1, 'Pozitif $t$ iki $x$ verir: artı ve eksi.'], [3, 'Kökler çiftler hâlinde gelir.']],
            solution: [`$t = x^2$: $${eq(1, -(A + B), A * B).replace(/x/g, 't')}$, $t = ${A}$ ya da $t = ${B}$.`, count === 4 ? 'İkisi de pozitif; her biri iki $x$ verir: 4 kök.' : count === 2 ? `$x^2 = ${A}$ olamaz. $x^2 = ${B}$ iki kök verir.` : 'İkisi de negatif: gerçek kök yok.'], data: { kind, A, B },
          });
        }
        if (kind === 'karekok') {
          const [a, b] = until(rng, () => [int(rng, 1, 6), int(rng, 2, 8)], ([x, y]) => x < y); const right = a * a + b * b;
          return quiz(rng, {
            stem: `$x - ${a + b}\\sqrt{x} + ${a * b} = 0$ denkleminin kökler toplamı kaçtır?`, right, valid: (v) => v > 0,
            wrong: [[a + b, 'Bunlar $\\sqrt{x}$ değerleri; karelerini al.'], [(a + b) ** 2, 'Önce ayrı ayrı kare al, sonra topla.'], [b * b, 'Öteki kök de var.'], [right + 1, null], [right - 1, null]],
            solution: [`$t = \\sqrt{x}$: $${eq(1, -(a + b), a * b).replace(/x/g, 't')}$, $t = ${a}$ ya da $t = ${b}$.`, `$x = ${a * a}$ ya da $x = ${b * b}$; toplam ${right}.`], data: { kind, a, b },
          });
        }
        const [S, u, v] = until(rng, () => [pick(rng, [-5, -4, -3, -2, 2, 3, 4, 5]), int(rng, -3, 7), int(rng, -3, 7)], ([s, x, y]) => 2 * x !== s && 2 * y !== s && x !== y && x + y !== s && x * (s - x) && y * (s - y) && x * (s - x) + y * (s - y)); const [t1, t2] = [-u * (S - u), -v * (S - v)]; const inner = poly([0, -S, 1]);
        return quiz(rng, {
          stem: `$(${inner})^2 ${t1 + t2 > 0 ? '-' : '+'} ${coef(Math.abs(t1 + t2), `(${inner})`)} ${signed(t1 * t2)} = 0$ denkleminin gerçek köklerinin toplamı kaçtır?`, right: 2 * S,
          wrong: [[t1 + t2, 'Bu, $t$ değerlerinin toplamı.'], [S, `İki denklem çıkar; her birinin toplamı ${say(S)}.`], [-2 * S, 'Toplam $-\\frac{b}{a}$: işarete bak.'], [2 * S + 1, null], [2 * S - 1, null]],
          solution: [`$t = ${inner}$: $${eq(1, -(t1 + t2), t1 * t2).replace(/x/g, 't')}$, $t = ${t1}$ ya da $t = ${t2}$.`, `$${eq(1, -S, -t1)}$ ve $${eq(1, -S, -t2)}$: kökler ${say(u)}, ${say(S - u)}, ${say(v)}, ${say(S - v)}.`, `Toplam ${say(2 * S)}.`], data: { kind, S, t1, t2 },
        });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0097', stop: 'carpan', first: 'Kök denklemi sağlar: $x$ yerine $m - n$ yaz.' },
    { code: 'AYT_Sayisal-0102', stop: 'delta', first: '$\\Delta = 4 - 4c$. Bunu $x$ yerine yaz.' },
    { code: 'AYT_Sayisal-0113', stop: 'delta', first: 'Diskriminantı ve kökler toplamını $a$ ile yaz.', steps: ['$\\Delta = a^2 + 4a$. Kökler toplamı $-\\dfrac{-a}{a} = 1$.', '$a^2 + 4a = 12 \\cdot 1$: $(a + 6)(a - 2) = 0$.', '$a$ negatif: $a = -6$.', 'Kökler çarpımı $\\dfrac{-1}{a} = \\dfrac{1}{6}$.'] },
    { code: 'AYT_Sayisal-0099', stop: 'vieta', first: 'Kökler çarpımını yaz: $ab = \\dfrac{8b}{2a}$.' },
    { code: 'AYT_Sayisal-0104', stop: 'vieta', first: 'Birinci denklemin kökler toplamı 2; bunu ikinci denklemde $x$ yerine yaz.', steps: ['Birincinin kökler toplamı 2. İkincinin kökü: $4 - 2 + b = 0$, $b = -2$.', 'İkincinin kökler çarpımı $b = -2$. Birincinin kökü: $4 + 4 + a = 0$, $a = -8$.', '$a + b = -10$.'] },
    { code: 'AYT_Sayisal-0095', stop: 'yol', first: 'Kalan alan = tarla − kare. Bir tarafı 0 yap.' },
    { code: 'AYT_Sayisal-0111', first: 'Tek elemanlı çözüm kümesi: iki denklemde de $\\Delta = 0$.', steps: ['Birinci: $a^2 = 4b$.', 'İkinci: $(b + 3)^2 = 4a^2$. Sayılar pozitif: $b + 3 = 2a$.', '$a^2 = 4(2a - 3)$: $a^2 - 8a + 12 = 0$, $a = 2$ ya da $a = 6$.', '$a = 2$ ise $b = 1$, toplam 3. $a = 6$ ise $b = 9$, toplam 15. Çarpımları 45.'] },
    { code: 'AYT_Sayisal-0110', first: 'İki denklemde de toplam = çarpım + 1 yaz.', steps: ['Birinci: $\\dfrac{2}{a} = \\dfrac{b}{a} + 1$, yani $a + b = 2$.', 'İkinci: $3 = \\dfrac{a}{b} + 1$, yani $a = 2b$.', '$b = \\dfrac{2}{3}$, $a = \\dfrac{4}{3}$: toplam 2, çarpım $\\dfrac{8}{9}$.', '$x^2 - 2x + \\dfrac{8}{9} = 0$, 9 ile çarp: $9x^2 - 18x + 8 = 0$.'] },
  ],
};
