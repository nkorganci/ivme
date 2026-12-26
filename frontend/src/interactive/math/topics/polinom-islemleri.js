import { ek, int, pick, poly, polyAt, polyMul, quiz, range, say, signed, tex, until } from '../make.js';

// Sahnelerin sabit polinomları (katsayılar sabit terimden başlar).
export const TERMS = [4, 1, -3, 2];
export const LEFT = [1, 2]; // x + 2, büyükten küçüğe
export const RIGHT = [1, -3, 1]; // x² − 3x + 1, büyükten küçüğe
/** Izgara hücresi i: [katsayı, derece]. */
export const cell = (i) => { const [r, c] = [Math.floor(i / 3), i % 3]; return [LEFT[r] * RIGHT[c], 1 - r + 2 - c]; };
export const picked = (sel) => sel.flatMap((v, i) => (v ? [i] : []));
const exactly = (list) => (s) => picked(s.sel).join() === list.join();
/** Döşeme: x² + 5x + c, bir kenar x + 2, öbür kenar x + q. */
export const tiles = ({ q, c }) => ({ strips: 5 - (q + 2), units: c - 2 * q });
/** Kalan sahnesi: x² + 2x + 2 = (x − a)·(x + a + 2) + K. */
export const REST = (a) => a * a + 2 * a + 2;
export const cubic = ({ a, r }) => polyMul([a], ...r.map((k) => [-k, 1]));

const fact = (r) => (r ? `(x ${signed(-r)})` : 'x');
const par = (v) => (v < 0 ? `(${v})` : `${v}`);
const P = (c) => `$${poly(c)}$`;

export default {
  id: 'polinom-islemleri',
  scenes: {
    terim: { title: 'Terim çubukları', initial: { x: 2 }, smooth: ['x'] },
    izgara: { title: 'Çarpım ızgarası', initial: { sel: [0, 0, 0, 0, 0, 0] } },
    doseme: { title: 'Duvarı ör', initial: { q: 1, c: 8 } },
    kalan: { title: 'Böleni sıfırla', initial: { a: 1, x: 3 }, smooth: ['x'] },
    kok: { title: 'Kökten polinom', initial: { a: 1, r: [-2, 1, 3] } },
  },
  stops: [
    {
      id: 'deger', short: 'P(1), P(0)', title: '1 yazınca katsayılar, 0 yazınca sabit kalır',
      scene: 'terim', setup: { x: 2 },
      wonder: {
        say: '$P(x) = 2x^3 - 3x^2 + x + 4$. Katsayıları 2, $-3$, 1 ve 4.',
        ask: 'Katsayılar toplamını hangi $x$ verir?',
        options: ['$x = 0$', '$x = 1$', '$x = 4$'], answer: 1,
        why: '1’in her kuvveti 1’dir. $x = 1$ yazınca $x$’ler ortadan kalkar, katsayılar toplanır: $P(1) = 4$.',
      },
      mission: {
        say: '$x$’i kaydır; her çubuk bir terimin değeri.',
        goals: [{ text: 'Çubuklar **katsayıların kendisi** olsun.', done: (s) => s.x === 1 }, { text: 'Yalnız **sabit terim** kalsın.', done: (s) => s.x === 0 }],
        hints: ['$x$’in bütün kuvvetleri 1 olmalı.', '$x$’li terimleri 0 yapan sayı.'],
        sample: { x: 0 },
      },
      story: [
        { say: '$x = 2$: terimler 16, $-12$, 2, 4. $P(2) = 10$.', set: { x: 2 } },
        { say: '$x = 1$: terimler 2, $-3$, 1, 4. Bunlar katsayılar: toplamları $P(1) = 4$.', set: { x: 1 } },
        { say: '$x = 0$: $x$’li terimler söndü. Sabit terim $P(0) = 4$.', set: { x: 0 } },
        { say: '$x = -1$: yalnız tek dereceli terimlerin işareti döndü. $P(-1) = -2$. Çift derecelilerin katsayı toplamı $\\dfrac{P(1) + P(-1)}{2} = 1$.', set: { x: -1 } },
        { say: '$P(x + 2)$ verilmişse parantezin **içini** 1 yap: $x + 2 = 1$, $x = -1$ yaz.', set: { x: 1 } },
      ],
      rule: '- Katsayılar toplamı: $P(1)$\n- Sabit terim: $P(0)$\n- Çift dereceli terimlerin katsayı toplamı: $\\dfrac{P(1) + P(-1)}{2}$, teklerinki $\\dfrac{P(1) - P(-1)}{2}$\n- $P(x + 2)$ verilmişse önce parantezin içini 1 ya da 0 yap.',
      hook: { icon: '💡', cue: 'Katsayılar toplamı ve sabit terim nasıl bulunur?', line: '1 yaz, katsayılar kalsın. 0 yaz, sabit kalsın.', means: '1’in kuvvetleri hep 1 olduğu için $x$’ler çarpımda görünmez olur. 0’ın kuvvetleri 0 olduğu için $x$’li her terim söner.' },
      check: (rng) => {
        const kind = pick(rng, ['toplam', 'sabit', 'kayma', 'kayma']);
        if (kind !== 'kayma') {
          const [a, b, n, c] = until(rng, () => [int(rng, 2, 4), int(rng, -5, 4), pick(rng, [2, 3]), int(rng, -3, 5)], ([p, q, , r]) => q && r && r !== -1 && Math.abs(p + q) <= 3 && Math.abs(q) <= 4 && p + q !== 0); const one = kind === 'toplam'; const [u, v] = [(a + b) ** n * (1 + c), b ** n * c]; const right = one ? u : v;
          return quiz(rng, {
            stem: `$P(x) = (${poly([b, a])})^${n} \\cdot (x^2 ${signed(c)})$ polinomunun ${one ? 'katsayılar toplamı' : 'sabit terimi'} kaçtır?`, right,
            wrong: [[one ? v : u, one ? '0 yazdın; bu sabit terim.' : '1 yazdın; bu katsayılar toplamı.'], [one ? (a + b) * (1 + c) : b * c, `${n}. kuvveti unuttun.`], [one ? a ** n + b ** n + 1 + c : c, one ? 'Parantezler toplanmaz, çarpılır.' : 'İlk parantezin sabiti de çarpıma girer.'], [-right, null], [right + 2, null]],
            first: `$x = ${one ? 1 : 0}$ yaz.`, solution: [`$P(${one ? 1 : 0}) = ${par(one ? a + b : b)}^${n} \\cdot ${par(one ? 1 + c : c)}$.`, `Sonuç ${say(right)}.`], data: { kind, a, b, n, c },
          });
        }
        const [s, q, r, one] = until(rng, () => [pick(rng, [-3, -2, -1, 1, 2, 3]), int(rng, -6, 6), int(rng, -6, 9), rng() < 0.5], ([s0, q0, r0, o]) => q0 && r0 && (o ? 1 : 0) - s0 !== (o ? 1 : 0) && polyAt([r0, q0, 1], (o ? 1 : 0) - s0) !== polyAt([r0, q0, 1], o ? 1 : 0)); const Q = [r, q, 1]; const t = one ? 1 : 0; const x = t - s; const right = polyAt(Q, x);
        return quiz(rng, {
          stem: `$P(x ${signed(s)}) = ${poly(Q)}$ olduğuna göre $P(x)$ polinomunun ${one ? 'katsayılar toplamı' : 'sabit terimi'} kaçtır?`, right,
          wrong: [[polyAt(Q, t), `$x = ${t}$ yazınca $P(${t + s})$ çıkar; parantezin içi ${t} olmalı.`], [polyAt(Q, t + s), `$x ${signed(s)} = ${t}$ ise $x = ${x}$.`], [polyAt(Q, 1 - t - s), one ? 'Sabit terimi buldun; istenen katsayılar toplamı.' : 'Katsayılar toplamını buldun; istenen sabit terim.'], [right + 1, null], [right - 2, null]],
          first: `$${one ? 'P(1)' : 'P(0)'}$ aranıyor: $x ${signed(s)} = ${t}$.`, solution: [`$x ${signed(s)} = ${t}$, $x = ${x}$.`, `$P(${t}) = ${par(x)}^2 ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : `${Math.abs(q)} \\cdot `}${par(x)} ${signed(r)} = ${right}$.`], data: { kind, s, Q, one },
        });
      },
    },
    {
      id: 'carp', short: 'Çarpma, derece', title: 'Her terim, her terimle bir kez',
      scene: 'izgara', setup: { sel: [0, 0, 0, 0, 0, 0] },
      wonder: {
        say: '$(x + 2) \\cdot (x^2 - 3x + 1)$ çarpılacak. Senden yalnız $x^2$’li terim isteniyor.',
        ask: 'Kaç küçük çarpım yapman yeter?',
        options: ['2', '3', '6'], answer: 0,
        why: '$x^2$ iki yerden gelir: $x \\cdot (-3x)$ ve $2 \\cdot x^2$. Diğer dört çarpıma gerek yok.',
      },
      mission: {
        say: 'Izgarada hücrelere dokun, dereceleri aynı olanları topla.',
        goals: [{ text: '**$x^2$** veren hücreleri seç.', done: exactly([1, 3]) }, { text: '**$x$** veren hücreleri seç.', done: exactly([2, 4]) }],
        hints: ['Üst sıradan bir, alt sıradan bir hücre.', '$x \\cdot 1$ ve $2 \\cdot (-3x)$.'],
        sample: { sel: [0, 0, 1, 0, 1, 0] },
      },
      story: [
        { say: 'İki terim, üç terimle buluşuyor: $2 \\cdot 3 = 6$ hücre.', set: { sel: [0, 0, 0, 0, 0, 0] } },
        { say: 'En büyük dereceler çarpışınca $x \\cdot x^2 = x^3$: çarpımda dereceler **toplanır**.', set: { sel: [1, 0, 0, 0, 0, 0] } },
        { say: '$x^2$’ler çaprazda: $-3x^2 + 2x^2 = -x^2$.', set: { sel: [0, 1, 0, 1, 0, 0] } },
        { say: '$x$’ler bir sonraki çaprazda: $x - 6x = -5x$. Sabit: $2 \\cdot 1 = 2$.', set: { sel: [0, 0, 1, 0, 1, 0] } },
        { say: 'Sonuç: $x^3 - x^2 - 5x + 2$. Harfle: $\\text{der}(P \\cdot Q) = \\text{der}(P) + \\text{der}(Q)$.', set: { sel: [1, 1, 1, 1, 1, 1] } },
      ],
      rule: '- $\\text{der}(P \\cdot Q) = \\text{der}\\,P + \\text{der}\\,Q$\n- $\\text{der}(P^n) = n \\cdot \\text{der}\\,P$, $\\text{der}\\,P(x^n) = n \\cdot \\text{der}\\,P$\n- Dereceler farklıysa $\\text{der}(P + Q)$ büyük olanınki.\n\nTek bir terim isteniyorsa yalnız onu veren çarpımları yap.',
      hook: { icon: '🤝', cue: 'İki parantez çarpılırken ne olur?', line: 'Herkes karşıdakiyle bir kez tokalaşır.', means: 'Birinci parantezin her terimi, ikincinin her terimiyle bir kez çarpılır. $x^2$ aranıyorsa dereceleri toplamı 2 olan tokalaşmalar yeter.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const [a, b, c, d] = until(rng, () => [int(rng, -5, 5), int(rng, -5, 6), int(rng, -5, 5), int(rng, -5, 6)], ([p, q, r, s]) => p && q && r && s && q + s + p * r !== q + s); const k = pick(rng, [2, 2, 1, 3]); const full = polyMul([b, a, 1], [d, c, 1]); const right = full[k]; const name = { 1: 'x', 2: 'x^2', 3: 'x^3' }[k];
          return quiz(rng, {
            stem: `$(${poly([b, a, 1])}) \\cdot (${poly([d, c, 1])})$ çarpımında $${name}$’${k === 3 ? 'lü' : 'li'} terimin katsayısı kaçtır?`, right,
            wrong: k === 2 ? [[a * c, '$x^2$’yi sabitle çarpan iki hücre daha var.'], [b + d, '$x \\cdot x$ de $x^2$ verir.'], [a + c, 'Bu, $x^3$’ün katsayısı.'], [right + 1, null], [right - 1, null]] : k === 1 ? [[a + c, 'Bu, $x^3$’ün katsayısı.'], [a * d, `$${tex(c)}x$ ile ${say(b)} de çarpılır.`], [a * d - b * c, 'İki çarpımı topla.'], [right + 1, null], [right - 2, null]] : [[a * c, 'Bu, $x^2$’den gelen bir parça.'], [full[2], 'Bu, $x^2$’nin katsayısı.'], [a - c, 'İki çarpımı topla.'], [right + 1, null], [right - 1, null]],
            first: `Dereceleri toplamı ${k} olan çarpımları seç.`, solution: k === 2 ? [`$x^2 \\cdot ${par(d)}$, $${tex(a)}x \\cdot ${par(c)}x$, $${tex(b)} \\cdot x^2$.`, `$${d} ${signed(a * c)} ${signed(b)} = ${right}$.`] : k === 1 ? [`$${tex(a)}x \\cdot ${par(d)}$ ve $${tex(b)} \\cdot ${par(c)}x$.`, `$${a * d} ${signed(b * c)} = ${right}$.`] : [`$x^2 \\cdot ${par(c)}x$ ve $${tex(a)}x \\cdot x^2$.`, `$${c} ${signed(a)} = ${right}$.`], data: { kind: 'katsayi', A: [b, a, 1], B: [d, c, 1], k },
          });
        }
        const [m, n] = until(rng, () => [int(rng, 2, 6), int(rng, 2, 6)], ([x, y]) => x !== y); const type = pick(rng, [['P(x) \\cdot Q(x)', 1, 1, 1, 1], ['P(x^2) \\cdot Q(x)', 2, 1, 1, 1], ['P^2(x) \\cdot Q(x^3)', 1, 3, 2, 1], ['P(x^3) \\cdot Q^2(x)', 3, 1, 1, 2]]); const [text, p, q, r, t] = type; const right = m * p * r + n * q * t;
        return quiz(rng, {
          stem: `$\\text{der}\\,P(x) = ${m}$ ve $\\text{der}\\,Q(x) = ${n}$ olduğuna göre $${text}$ polinomunun derecesi kaçtır?`, right, valid: (v) => v > 0,
          wrong: [[m * p * r * n * q * t, 'Çarpımda dereceler toplanır.'], [p * r * q * t > 1 ? m + n : m * n, p * r * q * t > 1 ? '$x^k$ ve kuvvet, dereceyi katlar.' : 'Çarpımda dereceler toplanır.'], [Math.max(m * p * r, n * q * t), 'Bu, toplamın derecesi olurdu.'], [right + 1, null], [right - 1, null]],
          first: 'Her çarpanın derecesini ayrı bul.', solution: [`$${m * p * r} + ${n * q * t} = ${right}$.`], data: { kind: 'derece', m, n, p, q, r, t },
        });
      },
    },
    {
      id: 'bolme', short: 'Bölme', title: 'Bölünen = bölen · bölüm + kalan',
      scene: 'doseme', setup: { q: 1, c: 8 },
      wonder: {
        say: 'Elinde bir $x^2$ kare, 5 tane $x$ şerit ve 8 birim kare var. Bir kenarı $x + 2$ olan dikdörtgen örüyorsun.',
        ask: 'En büyük dikdörtgende kaç birim kare açıkta kalır?',
        options: ['0', '2', '8'], answer: 1,
        why: 'Öbür kenar $x + 3$ olur; $2 \\cdot 3 = 6$ birim kullanılır, 2 birim artar. Yani $x^2 + 5x + 8 = (x + 2)(x + 3) + 2$.',
      },
      mission: {
        say: 'Üst kenarı uzat; şerit ve birim kare harcanır. $c$, eldeki birim kare sayısı.',
        goals: [{ text: '5 şeridin **hepsini** kullan.', done: (s) => tiles(s).strips === 0 && tiles(s).units >= 0 }, { text: '$c$’yi değiştir: hiç birim kare **artmasın**.', done: (s) => tiles(s).strips === 0 && tiles(s).units === 0 }],
        hints: ['2 şerit alt kenarda; üst kenara 3 tane kalıyor.', '$2 \\cdot 3$ birim gerekiyor.'],
        sample: { q: 3, c: 6 },
      },
      story: [
        { say: 'Bir kenar $x + 2$: altına 2 şerit kondu. Geriye 3 şerit kaldı.', set: { q: 0, c: 8 } },
        { say: 'Üst kenarı 1 uzatınca bir şerit ve 2 birim kare gider.', set: { q: 1 } },
        { say: '3 kez uzattık: şeritler bitti. Üst kenar $x + 3$: **bölüm**.', set: { q: 3 } },
        { say: '6 birim kullanıldı, 2 birim arttı: **kalan**. Bununla yeni bir sütun kurulamaz.', set: {} },
        { say: 'Harfle: $P(x) = B(x) \\cdot Q(x) + K(x)$. Kalanın derecesi bölenin derecesinden küçüktür.', set: { c: 6 } },
      ],
      rule: '$P(x) = B(x) \\cdot Q(x) + K(x)$, $\\text{der}\\,K < \\text{der}\\,B$\n\n- $\\text{der}\\,Q = \\text{der}\\,P - \\text{der}\\,B$\n- Bölen birinci dereceden ise kalan bir **sayıdır**.\n- Kalan 0 ise $B(x)$, $P(x)$’in çarpanıdır.',
      hook: { icon: '🧱', cue: 'Polinom bölmesinde bölüm ve kalan nedir?', line: 'Duvarın öbür kenarı bölüm, artan tuğla kalan.', means: 'Alanı ve bir kenarı bilinen dikdörtgenin öbür kenarını arıyorsun. Artan parçalarla yeni bir sütun kurulamadığında durursun; o yüzden kalanın derecesi küçüktür.' },
      check: (rng) => {
        const kind = pick(rng, ['kur', 'kalan', 'bolum', 'derece']);
        if (kind === 'kur') {
          const [b, q, m, n, k] = until(rng, () => [int(rng, 1, 4), int(rng, -4, 4), int(rng, -4, 4), int(rng, -5, 6), int(rng, 1, 3)], ([, y, z, w, v]) => y && z && w && v + y !== 0); const right = (k * k + b) * (k + q) + m * k + n;
          return quiz(rng, {
            stem: `Bir $P(x)$ polinomu $x^2 + ${b}$ ile bölününce bölüm $x ${signed(q)}$, kalan $${poly([n, m])}$ oluyor. $P(${k})$ kaçtır?`, right,
            wrong: [[(k * k + b) * (k + q), 'Kalanı eklemedin.'], [(k * k + b) * (m * k + n) + k + q, 'Bölenle **bölüm** çarpılır, kalan eklenir.'], [k * k + b + k + q + m * k + n, 'Bölen ile bölüm toplanmaz, çarpılır.'], [right + 1, null], [right - 2, null]],
            first: '$P(x) = \\text{bölen} \\cdot \\text{bölüm} + \\text{kalan}$ yaz.', solution: [`$P(${k}) = ${k * k + b} \\cdot ${par(k + q)} ${signed(m * k + n)}$.`, `Sonuç ${say(right)}.`], data: { kind, B: [b, 0, 1], Q: [q, 1], K: [n, m], k },
          });
        }
        if (kind === 'derece') {
          const [n, d] = [int(rng, 5, 12), int(rng, 2, 4)]; const q = rng() < 0.5; const right = q ? n - d : d - 1;
          return quiz(rng, {
            stem: `Derecesi ${n} olan $P(x)$, derecesi ${d} olan $B(x)$’e bölünüyor. ${q ? 'Bölümün derecesi kaçtır?' : 'Kalanın derecesi **en çok** kaç olabilir?'}`, right, valid: (v) => v >= 0,
            wrong: [[q ? d - 1 : n - d, q ? 'Bu, kalanın en büyük derecesi.' : 'Bu, bölümün derecesi.'], [d, 'Kalanın derecesi bölenden **küçük** olmalı.'], [n - d - 1, null], [right + 1, null], [right + 2, null]],
            first: 'Sayılardaki gibi: kalan bölenden küçük.', solution: [q ? `$\\text{der}\\,Q = ${n} - ${d} = ${right}$.` : `$\\text{der}\\,K < ${d}$; en çok ${right}.`], data: { kind, n, d, q },
          });
        }
        const [d, q, r] = until(rng, () => [int(rng, -5, 5), int(rng, -6, 6), int(rng, -6, 8)], ([x, y, z]) => x && y && z && x !== y); const c = [d * q + r, d + q, 1];
        if (kind === 'kalan') return quiz(rng, {
          stem: `$${poly(c)}$ polinomunun $x ${signed(d)}$ ile bölümünden kalan kaçtır?`, right: r,
          wrong: [[c[0], 'Bu, sabit terim. Bir kısmı dikdörtgende kullanılır.'], [polyAt(c, d), `Böleni 0 yapan sayı ${say(-d)}.`], [-r, null], [q, 'Bu, bölümün sabiti.'], [r + 1, null], [r - 1, null]],
          first: `$(x ${signed(d)})(x + ?)$ ile $x$’li terimi tuttur.`, solution: [`$(x ${signed(d)})(x ${signed(q)}) = ${poly([d * q, d + q, 1])}$.`, `$${c[0]} ${signed(-d * q)} = ${r}$ artıyor.`], data: { kind, c, d },
        });
        const o = (v) => `$x ${signed(v)}$`;
        return quiz(rng, {
          stem: `$${poly(c)}$ polinomunun $x ${signed(d)}$ ile bölümünden elde edilen **bölüm** hangisidir?`, right: o(q),
          wrong: [[o(d + q), '$x$’li terimlerin bir kısmı bölenden gelir.'], [o(-q), 'İşarete bak.'], [o(2 * d + q), `${say(d)} eklenmez, çıkarılır: $${d + q} ${signed(-d)}$.`], [o(q + 1), null], [o(q - 1), null], [o(q + 2), null]].filter(([t]) => t !== '$x + 0$'),
          first: `$(x ${signed(d)})(x + ?)$: $x$’li terim $${tex(d + q)}x$ olmalı.`, solution: [`$${d} + ? = ${d + q}$, $? = ${q}$.`, `Bölüm $x ${signed(q)}$, kalan ${say(r)}.`], data: { kind, c, d },
        });
      },
    },
    {
      id: 'kalan', short: 'Kalan = P(a)', title: 'Böleni 0 yapan sayıyı yaz',
      scene: 'kalan', setup: { a: 1, x: 3 },
      wonder: {
        say: '$P(x) = x^2 + 2x + 2$, $x - 1$’e bölünecek. Bölme yapmadan kalanı istiyorsun.',
        ask: '$x$ yerine ne yazmalı?',
        options: ['0', '1', '$-1$'], answer: 1,
        why: '$P(x) = (x - 1) \\cdot Q(x) + K$. $x = 1$ yazınca $(1 - 1) \\cdot Q(1) = 0$, geriye yalnız $K$ kalır: $P(1) = 5$.',
      },
      mission: {
        say: 'Mavi parça $(x - a) \\cdot Q(x)$, turuncu parça kalan. $x$’i kaydır.',
        goals: [{ text: 'Mavi parçayı **sıfırla**.', done: (s) => s.a === 1 && s.x === 1 }, { text: 'Böleni $x - 2$ yap, onu da sıfırla. Kalan kaç?', done: (s) => s.a === 2 && s.x === 2 }],
        hints: ['$x - 1 = 0$ olsun.', '$x - 2 = 0$ olsun.'],
        sample: { a: 2, x: 2 },
      },
      story: [
        { say: '$x = 3$: $P(3) = 17$. Bunun 12’si $(x - 1)(x + 3)$’ten, 5’i kalandan.', set: { a: 1, x: 3 } },
        { say: '$x$ küçüldükçe mavi parça küçülüyor, turuncu hiç değişmiyor: kalan bir sayı.', set: { x: 2 } },
        { say: '$x = 1$: mavi 0. $P(1) = 5$, yani kalan 5.', set: { x: 1 } },
        { say: 'Bölen $x - 2$ ise $x = 2$: kalan $P(2) = 10$.', set: { a: 2, x: 2 } },
        { say: 'Harfle: $P(x)$’in $x - a$ ile bölümünden kalan $P(a)$. Bölen $x + 1$ ise $-1$ yazılır: $P(-1) = 1$.', set: { a: -1, x: -1 } },
      ],
      rule: '$P(x)$’in $x - a$ ile bölümünden kalan $P(a)$’dır.\n\n- $x + a$ için $-a$, $ax - b$ için $\\dfrac{b}{a}$ yaz.\n- $P(a) = 0$ ise $x - a$ tam böler; $a$ köktür.',
      hook: { icon: '🎯', cue: 'Bölme yapmadan kalan nasıl bulunur?', line: 'Böleni sıfırla, geriye kalan kalır.', means: '$P(x) = \\text{bölen} \\cdot \\text{bölüm} + \\text{kalan}$. Böleni 0 yapan sayıyı yazınca çarpım yok olur; ekranda yalnız kalan durur.' },
      check: (rng) => {
        const [a, b, c, r] = until(rng, () => [int(rng, -4, 5), int(rng, -6, 6), int(rng, -7, 9), pick(rng, [-3, -2, -1, 1, 2, 3])], ([p, q, s, t]) => p && q && s && Math.abs(polyAt([s, q, p, 1], t)) < 60 && polyAt([s, q, p, 1], t) !== polyAt([s, q, p, 1], -t)); const C = [c, b, a, 1]; const v = polyAt(C, r); const kind = pick(rng, ['kalan', 'param', 'kesir']);
        if (kind === 'kalan') return quiz(rng, {
          stem: `$P(x) = ${poly(C)}$ polinomunun $x ${signed(-r)}$ ile bölümünden kalan kaçtır?`, right: v,
          wrong: [[polyAt(C, -r), `$x ${signed(-r)} = 0$ ise $x = ${r}$.`], [c, 'Bu $P(0)$, yani sabit terim.'], [polyAt(C, 1), 'Bu $P(1)$, katsayılar toplamı.'], [v + 1, null], [v - 2, null]],
          first: `$x ${signed(-r)} = 0$ yapan sayıyı yaz.`, solution: [`$x = ${r}$.`, `$P(${r}) = ${r ** 3} ${signed(a * r * r)} ${signed(b * r)} ${signed(c)} = ${v}$.`], data: { kind, C, r },
        });
        if (kind === 'param') return quiz(rng, {
          stem: `$P(x) = ${poly([0, 0, a, 1])} + mx ${signed(c)}$ polinomu $x ${signed(-r)}$ ile bölününce kalan ${say(v)} olduğuna göre $m$ kaçtır?`, right: b,
          wrong: [[-b, 'İşarete dikkat.'], [Number.isInteger((v - c - a * r * r + r ** 3) / -r) ? (v - c - a * r * r + r ** 3) / -r : null, `$x ${signed(-r)} = 0$ ise $x = ${r}$.`], [b * r, `$${tex(r)}m = ${b * r}$; ${say(r)} ile böl.`], [b + 1, null], [b - 1, null]],
          first: `$P(${r}) = ${v}$ yaz.`, solution: [`$P(${r}) = ${r ** 3} ${signed(a * r * r)} ${r < 0 ? '-' : '+'} ${Math.abs(r) === 1 ? '' : Math.abs(r)}m ${signed(c)} = ${v}$.`, r === 1 ? `$m = ${b}$.` : `$${r === -1 ? '-' : r}m = ${b * r}$, $m = ${b}$.`], data: { kind, a, c, r, v },
        });
        const [p, q, s, w] = until(rng, () => [pick(rng, [4, 8, 12]), pick(rng, [-6, -4, -2, 2, 4, 6, 10]), int(rng, -5, 8), pick(rng, [1, -1])], ([, , z]) => z); const right = p / 4 + (q * w) / 2 + s;
        return quiz(rng, {
          stem: `$P(x) = ${poly([s, q, p])}$ polinomunun $2x ${signed(-w)}$ ile bölümünden kalan kaçtır?`, right,
          wrong: [[p + q * w + s, `$2x ${signed(-w)} = 0$ ise $x = ${w < 0 ? '-' : ''}\\dfrac{1}{2}$.`], [p / 4 - (q * w) / 2 + s, 'Yazdığın sayının işaretine bak.'], [s, 'Bu $P(0)$.'], [right + 1, null], [right - 1, null]],
          first: '$2x$’li bölende de aynı: böleni 0 yapan $x$’i yaz.', solution: [`$x = ${w < 0 ? '-' : ''}\\dfrac{1}{2}$.`, `$${p} \\cdot \\dfrac{1}{4} ${signed(q)} \\cdot ${w < 0 ? '\\left(-\\dfrac{1}{2}\\right)' : '\\dfrac{1}{2}'} ${signed(s)} = ${right}$.`], data: { kind, C: [s, q, p], w },
        });
      },
    },
    {
      id: 'carpan', short: 'Kök ve çarpan', title: 'Kökler ve baş katsayı, polinomu kurar',
      scene: 'kok', setup: { a: 1, r: [-2, 1, 3] },
      wonder: {
        say: '$P(2) = 0$ biliniyor.',
        ask: '$P(x)$’in çarpanı hangisi?',
        options: ['$x + 2$', '$x - 2$'], answer: 1,
        why: '$x = 2$ yazınca 0 olması gereken çarpan: $2 - 2 = 0$. Kök 2 ise çarpan $x - 2$.',
      },
      mission: {
        say: 'Üç kökü ve baş katsayıyı seç, grafiği izle.',
        goals: [{ text: 'Kökler $-1$, 2, 3; grafik $y$ eksenini **6**’da kessin.', done: (s) => s.a === 1 && [...s.r].sort((x, y) => x - y).join() === '-1,2,3' }, { text: 'Grafik $x = 2$’de eksene **dokunup geri dönsün**.', done: (s) => s.r.filter((k) => k === 2).length === 2 }],
        hints: ['$P(0) = a \\cdot 1 \\cdot (-2) \\cdot (-3)$.', 'İki kökü birden 2 yap.'],
        sample: { a: 1, r: [-1, 2, 2] },
      },
      story: [
        { say: 'Her kök bir çarpan: $-1 \\to x + 1$, $2 \\to x - 2$, $3 \\to x - 3$.', set: { a: 1, r: [-1, 2, 3] } },
        { say: 'Baş katsayı 1 ise polinom belli: $P(x) = (x + 1)(x - 2)(x - 3)$. $P(0) = 6$, $P(1) = 4$.', set: {} },
        { say: '$a$ değişince kökler yerinde kalır; grafik dikleşir ya da ters döner.', set: { a: -1 } },
        { say: 'İki kök üst üste gelince çarpan $(x - 2)^2$: grafik eksene dokunup döner. Buna **çift katlı kök** denir.', set: { a: 1, r: [-1, 2, 2] } },
        { say: 'Harfle: $P(x) = a(x - r_1)(x - r_2)(x - r_3)$. $a$’yı bulmak için bir nokta daha gerekir.', set: { r: [-1, 2, 3] } },
      ],
      rule: '- $P(r) = 0 \\Leftrightarrow x - r$ çarpandır.\n- Kökler $r_1, r_2, r_3$ ise $P(x) = a(x - r_1)(x - r_2)(x - r_3)$.\n- Tek katlı kökte grafik ekseni **keser**, çift katlı kökte **dokunup döner**.\n- $P(x) = P(-x)$ ise $r$ kökken $-r$ de köktür.',
      hook: { icon: '🌱', cue: 'Kök 2 ise çarpan nedir?', line: 'Kök 2, çarpan x − 2: işaret döner.', means: 'Çarpım 0 ise çarpanlardan biri 0’dır. $x = 2$ yazınca 0 olan parantez $x - 2$’dir; $x + 2$ ise 4 olur.' },
      check: (rng) => {
        const kind = pick(rng, ['kur', 'cift', 'bas']);
        if (kind === 'cift') {
          const [p, q, k] = until(rng, () => [int(rng, 1, 4), int(rng, 2, 5), int(rng, 0, 4)], ([x, y, z]) => x < y && z !== x && z !== y); const right = (k * k - p * p) * (k * k - q * q);
          return quiz(rng, {
            stem: `Baş katsayısı 1 olan dördüncü dereceden $P(x)$ polinomu her $x$ için $P(x) = P(-x)$ eşitliğini sağlıyor. $P(${p}) = P(${q}) = 0$ olduğuna göre $P(${k})$ kaçtır?`, right,
            wrong: [[(k - p) * (k - q), `İki kök daha var: $-${p}$ ve $-${q}$.`], [(k - p) ** 2 * (k - q) ** 2, `${p} ve ${q} çift katlı değil; simetriden $-${p}$ ve $-${q}$ gelir.`], [-right, null], [right + 6, null], [right - 6, null]],
            first: '$P(x) = P(-x)$: bir kökün zıddı da kök.', solution: [`$P(x) = (x^2 - ${p * p})(x^2 - ${q * q})$.`, `$P(${k}) = ${par(k * k - p * p)} \\cdot ${par(k * k - q * q)} = ${right}$.`], data: { kind, p, q, k },
          });
        }
        const [r, k] = until(rng, () => [range(1, 3).map(() => int(rng, -4, 5)).sort((x, y) => x - y), int(rng, -2, 4)], ([l, z]) => new Set(l).size === 3 && !l.includes(z) && !l.includes(0) && z !== 0); const at = (x) => r.reduce((p, v) => p * (x - v), 1); const minus = (x) => r.reduce((p, v) => p * (x + v), 1);
        if (kind === 'kur') return quiz(rng, {
          stem: `Baş katsayısı 1 olan üçüncü dereceden $P(x)$ polinomunun kökleri ${r.map((v) => say(v)).join(', ')} olduğuna göre $P(${k})$ kaçtır?`, right: at(k),
          wrong: [[minus(k), `Kök ${say(r[0])} ise çarpan $x ${signed(-r[0])}$.`], [-at(k), 'Negatif çarpanların sayısına bak.'], [r.reduce((p, v) => p + (k - v), 0), 'Çarpanlar toplanmaz, çarpılır.'], [at(k) + 2, null], [at(k) - 2, null]],
          first: 'Her kökü bir çarpana çevir.', solution: [`$P(x) = ${r.map(fact).join('')}$.`, `$P(${k}) = ${r.map((v) => par(k - v)).join(' \\cdot ')} = ${at(k)}$.`], data: { kind, r, k },
        });
        const a = pick(rng, [-3, -2, 2, 3]); const right = a * at(k);
        return quiz(rng, {
          stem: `Üçüncü dereceden $P(x)$ polinomunun kökleri ${r.map((v) => say(v)).join(', ')} ve $P(0) = ${a * at(0)}$ olduğuna göre $P(${k})$ kaçtır?`, right,
          wrong: [[at(k), 'Baş katsayıyı 1 aldın; $P(0)$’dan $a$’yı bul.'], [-right, null], [a * minus(k), `Kök ${say(r[0])} ise çarpan $x ${signed(-r[0])}$.`], [right + a, null], [right - a, null]],
          first: '$P(x) = a(x - r_1)(x - r_2)(x - r_3)$ yaz, $x = 0$ koy.', solution: [`$P(0) = a \\cdot ${r.map((v) => par(-v)).join(' \\cdot ')}$: $${coefA(at(0))} = ${a * at(0)}$, $a = ${a}$.`, `$P(${k}) = ${a} \\cdot ${r.map((v) => par(k - v)).join(' \\cdot ')} = ${right}$.`], data: { kind, r, k, zero: a * at(0) },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'polinom-olma', title: 'Polinom olma koşulu', exam: 'TYT',
      see: '“$P(x) = x^{n - 3} + 2x^{\\frac{12}{n}} + 1$ polinom ise $n$’nin alabileceği değerler…”',
      move: 'Bütün üsler 0 ya da pozitif tam sayı olmalı: $n$, 12’yi bölsün ve $n - 3$ negatif olmasın.',
      trap: 'Üs 0 olabilir; $n - 3 = 0$ atılmaz.',
      make: (rng) => {
        const [K, c] = until(rng, () => [pick(rng, [12, 18, 20, 24, 30]), int(rng, 2, 6)], ([k, d]) => k % d === 0 || rng() < 0.4); const all = range(1, K).filter((n) => K % n === 0); const ok = all.filter((n) => n >= c); const add = (l) => l.reduce((x, y) => x + y, 0); const right = add(ok);
        return quiz(rng, {
          stem: `$P(x) = x^{n - ${c}} + 2x^{\\frac{${K}}{n}} + 5$ bir polinom olduğuna göre $n$’nin alabileceği değerlerin toplamı kaçtır?`, right, valid: (v) => v > 0,
          wrong: [[add(all), `$n - ${c}$ negatif olamaz.`], [ok.length, 'Bu, değerlerin sayısı.'], [ok.includes(c) ? right - c : null, 'Üs 0 olabilir; $x^0 = 1$.'], [right - K, `$n = ${K}$ de olur: $\\frac{${K}}{${K}} = 1$.`], [right + 1, null]],
          solution: [`$n$, ${ek(K, 'i')} böler: ${all.join(', ')}.`, `$n \\ge ${c}$: ${ok.join(', ')}. Toplam ${right}.`], data: { K, c },
        });
      },
    },
    {
      id: 'ic-kalan', title: '$P(2x - 1)$ polinomunun kalanı', exam: 'TYT',
      see: '“$P(x) = x^2 - 4x + 7$ ise $P(2x - 1)$’in $x - 3$ ile bölümünden kalan…”',
      move: 'Böleni sıfırlayan $x$’i içeri yaz: $x = 3$ için $P(5)$.',
      trap: '$P(3)$ değil; $P$’ye giren sayı parantezin içidir.',
      make: (rng) => {
        const [a, b, r, C] = until(rng, () => [int(rng, 2, 3), int(rng, -5, 4), pick(rng, [-2, -1, 1, 2, 3]), [int(rng, -6, 9), int(rng, -5, 5), 1]], ([x, y, z, c]) => y && c[0] && c[1] && Math.abs(x * z + y) < 9 && x * z + y !== z && polyAt(c, x * z + y) !== polyAt(c, z)); const t = a * r + b; const right = polyAt(C, t);
        return quiz(rng, {
          stem: `$P(x) = ${poly(C)}$ olduğuna göre $P(${poly([b, a])})$ polinomunun $x ${signed(-r)}$ ile bölümünden kalan kaçtır?`, right,
          wrong: [[polyAt(C, r), `Bu $P(${r})$. Önce parantezin içini hesapla.`], [polyAt(C, -a * r + b), `$x ${signed(-r)} = 0$ ise $x = ${r}$.`], [a * polyAt(C, r) + b, 'Sayıyı $P$’nin içine koy, sonucun üstüne değil.'], [right + 1, null], [right - 2, null]],
          solution: [`$x = ${r}$: içeri $${a} \\cdot ${par(r)} ${signed(b)} = ${t}$ girer.`, `Kalan $P(${t}) = ${right}$.`], data: { C, a, b, r },
        });
      },
    },
    {
      id: 'ikili-bolen', title: '$(x - a)(x - b)$ ile bölünce kalan', exam: 'AYT',
      see: '“$x - 1$ ile kalan 3, $x - 2$ ile kalan 5. $(x - 1)(x - 2)$ ile bölümünden kalan…”',
      move: 'Kalanı $mx + n$ yaz; iki kökü yerine koy: $m + n = 3$, $2m + n = 5$.',
      trap: 'Kalan sayı olmak zorunda değil; bölen ikinci dereceden, kalan en çok birinci dereceden.',
      make: (rng) => {
        const [a, b, m, n] = until(rng, () => [int(rng, -3, 3), int(rng, -3, 5), pick(rng, [-3, -2, -1, 1, 2, 3, 4]), int(rng, -6, 7)], ([p, q, r, s]) => p < q && p && q && s && r * p + s !== 0 && r * q + s !== 0); const [u, v] = [m * a + n, m * b + n];
        return quiz(rng, {
          stem: `Bir $P(x)$ polinomunun $x ${signed(-a)}$ ile bölümünden kalan ${say(u)}, $x ${signed(-b)}$ ile bölümünden kalan ${say(v)} olduğuna göre $${fact(a)}${fact(b)}$ ile bölümünden kalan hangisidir?`, right: P([n, m]),
          wrong: [[`$${tex(u * v)}$`, 'Kalanlar çarpılmaz; kalan $mx + n$ biçimindedir.'], [P([n, -m]), `$x = ${a}$ yazınca ${say(u)} çıkmalı.`], [P([-n, m]), `$x = ${a}$ yazınca ${say(u)} çıkmalı.`], [P([m, n]), '$m$ ile $n$ yer değiştirmiş.'], [P([n + 1, m]), null], [P([n, m + 1]), null]].filter(([t]) => t !== P([n, m])),
          solution: [`Kalan $mx + n$: $${tex(a) === '1' ? '' : tex(a) === '-1' ? '-' : tex(a)}m + n = ${u}$, $${b === 1 ? '' : b === -1 ? '-' : b}m + n = ${v}$.`, b - a === 1 ? `Fark: $m = ${m}$. Yerine koy: $n = ${n}$.` : `Fark: $${b - a}m = ${v - u}$, $m = ${m}$, $n = ${n}$.`], data: { a, b, u, v },
        });
      },
    },
    {
      id: 'ayristir', title: 'Kesri ikiye ayırma: A ve B', exam: 'TYT',
      see: '“$\\dfrac{5x + 1}{(x - 1)(x + 2)} = \\dfrac{A}{x - 1} + \\dfrac{B}{x + 2}$ ise $A$…”',
      move: 'Paydaları kaldır, sonra $B$’yi yok eden $x$’i yaz: $x = 1$ yalnız $A$’yı bırakır.',
      trap: 'Her harfi ötekini sıfırlayan sayıyla bul.',
      make: (rng) => {
        const [a, b, A, B] = until(rng, () => [int(rng, -4, 4), int(rng, -4, 5), int(rng, -5, 6), int(rng, -5, 6)], ([p, q, r, s]) => p && q && p !== q && r && s && r !== s && r + s && r * -q + s * -p); const c = [-A * b - B * a, A + B]; const [t, v] = pick(rng, [['A', A], ['A \\cdot B', A * B], ['A - B', A - B]]);
        return quiz(rng, {
          stem: `$\\dfrac{${poly(c)}}{${fact(a)}${fact(b)}} = \\dfrac{A}{x ${signed(-a)}} + \\dfrac{B}{x ${signed(-b)}}$ olduğuna göre $${t}$ kaçtır?`, right: v,
          wrong: [[t === 'A' ? B : t === 'A - B' ? B - A : A + B, t === 'A' ? 'Bu $B$.' : t === 'A - B' ? 'Farkın yönüne bak.' : 'Bu $A + B$.'], [t === 'A' ? A * (a - b) : null, `$x = ${a}$ yazınca $A \\cdot ${par(a - b)}$ kalır; ona böl.`], [-v, null], [v + 1, null], [v - 1, null]],
          solution: [`$${poly(c)} = A(x ${signed(-b)}) + B(x ${signed(-a)})$.`, `$x = ${a}$: $${polyAt(c, a)} = ${par(a - b)}A$, $A = ${A}$. $x = ${b}$: $${polyAt(c, b)} = ${par(b - a)}B$, $B = ${B}$.`, `$${t} = ${v}$.`], data: { a, b, c, t },
        });
      },
    },
    {
      id: 'fark-polinomu', title: 'Fark polinomu', exam: 'AYT',
      see: '“Baş katsayısı 1 olan üçüncü dereceden $P$ için $P(1) = 1$, $P(2) = 2$, $P(3) = 3$ ise $P(4)$…”',
      move: '$P(x) - x$ polinomuna bak: 1, 2, 3 onun kökleri. $P(x) - x = (x - 1)(x - 2)(x - 3)$.',
      trap: 'Üç bilinmeyenli denklem kurma; ortak kuralı çıkar, kökler kalsın.',
      make: (rng) => {
        const [m, n, s, a] = until(rng, () => [pick(rng, [1, 2, 3, -1, 0]), int(rng, -4, 6), int(rng, -1, 2), pick(rng, [1, 1, 2])], ([p, q]) => (p || q) && (p !== 0 || q !== 0)); const xs = [s, s + 1, s + 2]; const k = s + 3; const L = (x) => m * x + n; const right = L(k) + a * 6; const line = poly([n, m]);
        return quiz(rng, {
          stem: `Baş katsayısı ${a} olan üçüncü dereceden $P(x)$ polinomu için $P(${xs[0]}) = ${L(xs[0])}$, $P(${xs[1]}) = ${L(xs[1])}$ ve $P(${xs[2]}) = ${L(xs[2])}$ olduğuna göre $P(${k})$ kaçtır?`, right,
          wrong: [[L(k), 'Örüntü yalnız verilen üç noktada geçerli; $P$ üçüncü dereceden.'], [a * 6, `$${line}$ değerini geri ekle.`], [L(k) - a * 6, 'Çarpanların hepsi pozitif.'], [a === 2 ? L(k) + 6 : null, 'Baş katsayı 2.'], [right + 1, null], [right - 1, null]],
          solution: [`${m ? `Verilen değerler $${line}$ kuralına uyuyor: $P(x) - (${line})` : `Üç değer de ${say(n)}: $P(x) ${signed(-n)}`} = ${a === 1 ? '' : a}${xs.map(fact).join('')}$.`, `$P(${k}) = ${L(k)} + ${a === 1 ? '' : `${a} \\cdot `}3 \\cdot 2 \\cdot 1 = ${right}$.`], data: { a, xs, ys: xs.map(L), k },
        });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0088', stop: 'deger', first: '$P(x) = x^2 + bx + c$ yaz: $P(0) = c$ ve $P(-1) = 1 - b + c$ kökler.', steps: ['$P(x) = x^2 + bx + c$: $P(0) = c$, $P(-1) = 1 - b + c$. Kökler bunlar.', 'Kökler toplamı $-b$: $c + 1 - b + c = -b$, $c = -\\dfrac{1}{2}$.', 'Kökler çarpımı $c$: $c \\cdot (1 - b + c) = c$, $1 - b + c = 1$, $b = -\\dfrac{1}{2}$.', '$P(2) = 4 - 1 - \\dfrac{1}{2} = \\dfrac{5}{2}$.'] },
    { code: 'AYT_Sayisal-0089', stop: 'carp', first: '$x = 0$ yaz: $P(0)$ ile $R(0)$ nasıl ilişkili?', steps: ['**I.** $P(0) = Q(0) \\cdot R(0)$. $Q(0) = 1$ olmak zorunda değil: yanlış.', '**II.** $P$ ikinci, $R$ birinci dereceden ise $Q$ birinci dereceden, grafiği doğru: doğru.', '**III.** $Q(c) = 0$ ise $P(c) = 0 \\cdot R(c) = 0$: doğru.', 'II ve III.'] },
    { code: 'AYT_Sayisal-0090', stop: 'kalan', first: 'Fark polinomuna bak: $P - R$’nin kökleri 2 ve 6, $x - 1$ ile kalanı $(P - R)(1) = 10$.' },
    { code: 'AYT_Sayisal-0086', stop: 'carpan', first: '$P(x) = P(-x)$: 2 ve 3 kökse zıtları da kök.', steps: ['$P(x) = P(-x)$ olduğu için $-2$ ve $-3$ de kök.', 'Baş katsayı 1: $P(x) = (x^2 - 4)(x^2 - 9)$.', '$P(1) = (-3) \\cdot (-8) = 24$.'] },
    { code: 'AYT_Sayisal-0087', stop: 'carpan', first: 'Bilinen kökler $-3$ ve 4. Kalan ikisinin çarpımını $P(0) = 72$’den bul.' },
    { code: 'AYT_Sayisal-0093', first: 'Derece 3, farklı kök 2 tane: köklerden biri çift katlı.', steps: ['İki seçenek var: $3(x - 1)^2(x - 2)$ ya da $3(x - 1)(x - 2)^2$.', 'Birincide $P(3) = 3 \\cdot 4 \\cdot 1 = 12$, ikincide $P(3) = 3 \\cdot 2 \\cdot 1 = 6$.', '6 ve 12 olabilir, 18 olamaz: I ve II.'] },
    { code: 'AYT_Sayisal-0091', first: '$P(x) - x$ polinomunu kur; hiç negatif olmuyor ve 1 ile 3’te 0.' },
    { code: 'AYT_Sayisal-0094', first: '$P(1) = 0$’dan $x - 1$’i ayır; kalan ikinci dereceden çarpanın gerçel kökü olmamalı.', steps: ['$P(1) = 1 + a + b - 2 = 0$: $b = 1 - a$.', '$P(x) = (x - 1)(x^2 + (a + 1)x + 2)$.', 'İkinci çarpanın kökü olmamalı: $(a + 1)^2 < 8$.', '$a$ tam sayı: $-2 \\le a + 1 \\le 2$. En küçük $a = -3$.'] },
    { code: 'AYT_Sayisal-0092', first: 'Tek kök: $P(x) - a = (x - r)^2$.', steps: ['$P(x) - a = (x - r)^2$ ve $P(x) - a - 4 = (x - r)^2 - 4$: kökleri $r - 2$ ve $r + 2$.', 'Bunlar $-b$ ve $b$: $r = 0$, $b = 2$.', '$P(b) = b^2 + a = 4 + a = 9$, $a = 5$.', '$a + b = 7$.'] },
    { code: 'AYT_Sayisal-0096', first: 'Çarpımın derecesi 6, toplamınki 2: $P$ ile $Q$ üçüncü dereceden ve baş katsayıları zıt.', steps: ['Baş katsayılar zıt, çarpımları $-4$: 2 ve $-2$.', '$(x - 1)$’den 4, $(x - 2)$’den 2 çarpan paylaşılıyor. Toplam ikinci dereceden çıksın diye biri $(x - 1)^3$, öbürü $(x - 1)(x - 2)^2$.', '$P(3) = -16 = -2 \\cdot 2^3$: $P(x) = -2(x - 1)^3$, $Q(x) = 2(x - 1)(x - 2)^2$.', '$Q(4) = 2 \\cdot 3 \\cdot 4 = 24$.'] },
  ],
};
/** a’lı terim: 6 → 6a, −1 → −a. */
function coefA(v) { return `${v === 1 ? '' : v === -1 ? '-' : v}a`; }
