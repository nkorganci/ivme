import { coef, ek, gcd, int, lcm, pick, quiz, rat, tex, until } from '../make.js';

/** Paylaşım parçaları: doğru orantıda sayılar, ters orantıda EKOK / sayı. */
const partsOf = (list, ters) => { const L = list.reduce(lcm); const raw = list.map((w) => (ters ? L / w : w)); const g = raw.reduce(gcd); return raw.map((v) => v / g); };
const shares = (s) => { const p = partsOf([s.p, s.q, s.r], s.ters); const sum = p.reduce((x, y) => x + y, 0); return p.map((v) => (v * 66) / sum); };
const near = (a, b) => Math.abs(a - b) < 1e-9;

export default {
  id: 'oran-oranti',
  scenes: {
    karisim: { title: 'Aynı tat, daha çok bardak', initial: { a: 2, b: 3, k: 1 } },
    dogru: { title: 'x iki katına çıkınca y?', initial: { m: 2, n: 4, x: 2 } },
    cark: { title: 'İki çark', initial: { p: 12, q: 8, turn: 0 }, smooth: ['turn'] },
    paylas: { title: '66 lirayı paylaştır', initial: { p: 1, q: 2, r: 3, ters: false } },
    is: { title: 'İşçi · saat · gün', initial: { w: 4, h: 6, d: 5 } },
  },
  stops: [
    {
      id: 'sabit-k', short: 'Oran ve k', title: 'Oran, aynı paketten kaç tane aldığındır',
      scene: 'karisim', setup: { a: 2, b: 3, k: 1 },
      wonder: {
        say: 'Limonata: 2 bardak limon suyu, 3 bardak su. Arkadaşın ikisine de 2 bardak ekledi: 4 limon, 5 su.',
        ask: 'Tadı aynı mı?',
        options: ['Aynı, ikisine de eşit ekledi', 'Daha ekşi oldu'], answer: 1,
        why: 'Aynı tat için paketi çoğaltmak gerekir: 2’ye 3, 4’e 6, 6’ya 9. 4’e 5’te su eksik kaldı.',
      },
      mission: {
        say: 'Her kutu bir paket: $a$ limon, $b$ su. Paket sayısı $k$’yi değiştir; tat hiç bozulmaz.',
        goals: [{ text: '2’ye 3 tadıyla toplam **20** bardak yap.', done: (s) => s.a === 2 && s.b === 3 && s.k === 4 }, { text: 'Su, limondan **6** bardak fazla olsun.', done: (s) => s.k * (s.b - s.a) === 6 }],
        hints: ['Bir pakette 5 bardak var.', 'Her pakette su 1 fazla; 6 paket gerekir.'],
        sample: { k: 6 },
      },
      story: [
        { say: 'Bir paket: 2 limon, 3 su. Oran $2 : 3$.', set: { a: 2, b: 3, k: 1 } },
        { say: '4 paket: 8 limon, 12 su. $\\dfrac{8}{12} = \\dfrac{2}{3}$, tat aynı.', set: { k: 4 } },
        { say: 'Paket sayısı $k$ ise limon $2k$, su $3k$, toplam $5k$.', set: {} },
        { say: 'Toplam 20 verilirse $5k = 20$, $k = 4$. Fark 6 verilirse $3k - 2k = 6$, $k = 6$.', set: { k: 6 } },
        { say: 'Yani önce $k$’yi bul, sonra her şeyi yaz.', set: {} },
      ],
      rule: '$\\dfrac{a}{2} = \\dfrac{b}{3} = \\dfrac{c}{5} = k$ ise $a = 2k$, $b = 3k$, $c = 5k$.\n\n1. Hepsini $k$ ile yaz.\n2. Verilen toplamı ya da farkı kullan, $k$’yi bul.\n3. İsteneni hesapla.',
      hook: { icon: '📦', cue: 'Oran verilince ilk ne yazılır?', line: 'Paketi yaz, k tane al.', means: 'Oran gerçek sayıları değil bir paketin içini söyler. Kaç paket olduğu k’dir; toplam da fark da k ile büyür.' },
      check: (rng) => {
        const [w, k] = until(rng, () => [[int(rng, 1, 7), int(rng, 2, 8), int(rng, 3, 9)], int(rng, 2, 9)], ([l]) => new Set(l).size === 3 && l.reduce(gcd) === 1); const kind = pick(rng, ['toplam', 'fark', 'karma']); const names = ['a', 'b', 'c']; const i = int(rng, 0, 2);
        const given = kind === 'toplam' ? ['a + b + c', w[0] + w[1] + w[2]] : kind === 'fark' ? (w[2] > w[0] ? ['c - a', w[2] - w[0]] : ['a - c', w[0] - w[2]]) : ['2a + b', 2 * w[0] + w[1]]; const right = w[i] * k;
        return quiz(rng, {
          stem: `$\\dfrac{a}{${w[0]}} = \\dfrac{b}{${w[1]}} = \\dfrac{c}{${w[2]}}$ ve $${given[0]} = ${given[1] * k}$ olduğuna göre $${names[i]}$ kaçtır?`, right, valid: (v) => v > 0,
          wrong: [[k, 'Bu $k$; istenen harf $k$’nin katı.'], [w[(i + 1) % 3] * k, `Bu $${names[(i + 1) % 3]}$.`], [w[(i + 2) % 3] * k, `Bu $${names[(i + 2) % 3]}$.`], [given[1] * k - right, null]],
          first: 'Hepsini $k$ cinsinden yaz.',
          solution: [`$a = ${coef(w[0], 'k')}$, $b = ${coef(w[1], 'k')}$, $c = ${coef(w[2], 'k')}$.`, `$${given[0]} = ${coef(given[1], 'k')} = ${given[1] * k}$, $k = ${k}$.`, `$${names[i]} = ${right}$.`], data: { w, kind, total: given[1] * k, i },
        });
      },
    },
    {
      id: 'dogru', short: 'Doğru orantı', title: 'Orantı sıfırdan başlar',
      scene: 'dogru', setup: { m: 2, n: 4, x: 2 },
      wonder: {
        say: 'Taksi: açılış 4 lira, her kilometre 2 lira. 2 km için 8 lira ödedin.',
        ask: '4 km için ne ödersin?',
        options: ['16 lira, yol iki katı', '12 lira'], answer: 1,
        why: 'Açılış ücreti iki kez alınmaz: $4 + 4 \\cdot 2 = 12$. Yol iki katına çıktı ama ücret çıkmadı; bu ilişki orantı değil.',
      },
      mission: {
        say: 'Mavi çubuk $x$’teki, turuncu çubuk $2x$’teki ücret. Açılış ücretini ve kilometre ücretini değiştir.',
        goals: [{ text: 'Yol iki katına çıkınca ücret de **tam iki katına** çıksın.', done: (s) => s.n === 0 }, { text: 'Orantı bozulmadan kilometre ücreti **3** lira olsun.', done: (s) => s.n === 0 && s.m === 3 }],
        hints: ['Çizgi sıfırdan başlamalı.', 'Açılış 0 kalsın.'],
        sample: { n: 0, m: 3 },
      },
      story: [
        { say: 'Açılış 4: $x = 2$ için 8, $x = 4$ için 12. $\\dfrac{12}{8} = 1{,}5$ kat.', set: { m: 2, n: 4, x: 2 } },
        { say: 'Açılışı kaldır: 4 ve 8. Tam 2 kat.', set: { n: 0 } },
        { say: 'Şimdi $\\dfrac{y}{x}$ her yerde aynı: 2. Doğru orantı budur.', set: { x: 3 } },
        { say: 'Harfle: $y = kx$. Grafiği sıfırdan geçen doğru.', set: {} },
        { say: 'Artıyor diye orantı deme: $y = 2x + 4$ de artar ama $\\dfrac{y}{x}$ değişir.', set: { n: 4, x: 2 } },
      ],
      rule: '- Doğru orantı: $\\dfrac{y}{x} = k$ sabit, $y = kx$.\n- “$x^2$ ile doğru orantılı” ise $\\dfrac{y}{x^2} = k$.\n- Sabit bir ek varsa ($y = kx + n$) orantı kurulmaz; iki noktadan $k$ ve $n$ bulunur.\n\nSınama: $x = 0$ iken $y = 0$ mı?',
      hook: { icon: '🚕', cue: 'İki büyüklük doğru orantılı mı, nasıl anlarsın?', line: 'Taksimetre sıfırdan başlıyorsa orantı var.', means: 'Orantıda biri iki katına çıkınca öbürü de iki katına çıkar. Baştan gelen sabit bir ücret bunu bozar.' },
      check: (rng) => {
        const kind = pick(rng, ['dogru', 'kare', 'dogrusal']);
        if (kind === 'dogrusal') {
          const [m, n, a, b, c] = until(rng, () => [int(rng, 2, 6), int(rng, 3, 20), int(rng, 1, 6), int(rng, 3, 10), int(rng, 5, 18)], ([, , p, q, r]) => p < q && q < r); const f = (x) => m * x + n; const right = f(c);
          return quiz(rng, {
            stem: `Bir kargo firması sabit bir ücrete ek olarak kilogram başına aynı tutarı alıyor. ${a} kg için ${f(a)}, ${b} kg için ${f(b)} lira ödendiğine göre ${c} kg için kaç lira ödenir?`, right, valid: (v) => v > 0,
            wrong: [[Number.isInteger((f(a) * c) / a) ? (f(a) * c) / a : Math.round((f(b) * c) / b), 'Sabit ücret var; orantı kurulmaz.'], [m * c, 'Sabit ücreti eklemedin.'], [f(b) + (f(b) - f(a)), 'Artışın kilogram başına düşenini bul.'], [right + m, null]],
            first: 'Kilogram başına artışı bul.', solution: [`$${b - a}$ kg için ${f(b) - f(a)} lira fark: kilogramı ${m} lira.`, `Sabit ücret: $${f(a)} - ${m * a} = ${n}$.`, `$${n} + ${m} \\cdot ${c} = ${right}$.`], data: { kind, a, b, c, ya: f(a), yb: f(b) },
          });
        }
        const e = kind === 'kare' ? 2 : 1; const [k, a, b] = until(rng, () => [int(rng, 2, 9), int(rng, 2, 6), int(rng, 3, 10)], ([, p, q]) => p !== q); const [ya, yb] = [k * a ** e, k * b ** e];
        return quiz(rng, {
          stem: `$y$ sayısı ${e === 2 ? '$x$’in karesi' : '$x$'} ile doğru orantılıdır. $x = ${a}$ iken $y = ${ya}$ olduğuna göre $x = ${b}$ iken $y$ kaçtır?`, right: yb, valid: (v) => v > 0,
          wrong: [[ya + b - a, 'Fark değil oran sabittir.'], [e === 2 ? (Number.isInteger((ya * b) / a) ? (ya * b) / a : k * b) : k * b * b, e === 2 ? 'Orantı $x$ ile değil $x^2$ ile.' : null], [Number.isInteger((ya * a) / b) ? (ya * a) / b : ya * 2, 'Bu ters orantı olurdu.'], [yb + k, null]],
          first: `$k$’yi bul: $y = kx${e === 2 ? '^2' : ''}$.`, solution: [`$k = \\dfrac{${ya}}{${a ** e}} = ${k}$.`, `$y = ${k} \\cdot ${b ** e} = ${yb}$.`], data: { kind, a, b, ya, e },
        });
      },
    },
    {
      id: 'ters', short: 'Ters orantı', title: 'Ters orantıda çarpım sabittir',
      scene: 'cark', setup: { p: 12, q: 8, turn: 0 },
      wonder: {
        say: '12 dişli büyük çark, 8 dişli küçük çarkı döndürüyor. Büyük çark 2 tur attı.',
        ask: 'Küçük çark kaç tur attı?',
        options: ['2 tur, birlikte dönüyorlar', '3 tur', '1 turdan biraz fazla'], answer: 1,
        why: 'Değme yerinden aynı sayıda diş geçer: $12 \\cdot 2 = 24$ diş. Küçük çarkta $24 \\div 8 = 3$ tur eder.',
      },
      mission: {
        say: 'Turuncu noktalar tur saymak için. Büyük çarkı döndür, diş sayılarını değiştir.',
        goals: [{ text: 'Küçük çark tam **3** tur atsın.', done: (s) => near((s.p * s.turn) / s.q, 3) }, { text: 'Büyük çark **1** tur atınca küçük tam **2** tur atsın.', done: (s) => s.p === 2 * s.q && near(s.turn, 1) }],
        hints: ['Büyük çarka 2 tur attır.', 'Küçüğün dişi büyüğün yarısı olsun: 12 ve 6.'],
        sample: { p: 12, q: 6, turn: 1 },
      },
      story: [
        { say: 'Büyük çark 1 tur: 12 diş geçti.', set: { p: 12, q: 8, turn: 1 } },
        { say: 'Küçük çark da 12 diş ilerledi: $12 \\div 8 = 1{,}5$ tur.', set: {} },
        { say: '2 tur: 24 diş. Küçük çark 3 tur.', set: { turn: 2 } },
        { say: 'Diş · tur ikisinde de aynı: $12 \\cdot 2 = 8 \\cdot 3$.', set: {} },
        { say: 'Harfle: $x \\cdot y = k$. Biri 2 katına çıkarsa öbürü yarıya iner: işçi–gün, hız–süre.', set: { q: 6, turn: 2 } },
      ],
      rule: '- Ters orantı: $x \\cdot y = k$ sabit.\n- Biri 3 katına çıkınca öbürü üçte bire iner.\n- Eşitlik: $x_1 \\cdot y_1 = x_2 \\cdot y_2$.\n\nÖrnekler: diş–tur, işçi–gün, hız–süre, kişi–pay.',
      hook: { icon: '⚙️', cue: 'Ters orantıda ne sabit kalır?', line: 'Küçük çark çok döner, diş hesabı tutar.', means: 'İki çarktan aynı anda aynı sayıda diş geçer. Diş azsa tur artar; ikisinin çarpımı hep eşit kalır.' },
      check: (rng) => {
        const kind = pick(rng, ['cark', 'isci', 'hiz']); const [a, b, y] = until(rng, () => [int(rng, 3, 24), int(rng, 3, 24), int(rng, 2, 20)], ([p, q, r]) => p !== q && (p * r) % q === 0 && (kind !== 'cark' || (p > 7 && q > 7))); const right = (a * y) / b; const S = kind === 'hiz' ? 10 : 1;
        return quiz(rng, {
          stem: kind === 'cark' ? `Birbirine geçmiş iki çarktan biri ${a}, diğeri ${b} dişlidir. ${a} dişli olan ${y} tur attığında diğeri kaç tur atar?` : kind === 'isci' ? `Eşit güçteki ${a} işçinin ${y} günde bitirdiği işi ${b} işçi kaç günde bitirir?` : `Bir araç saatte ${a * S} km hızla ${y} saatte gittiği yolu saatte ${b * S} km hızla kaç saatte gider?`, right, valid: (v) => v > 0,
          wrong: [[Number.isInteger((b * y) / a) ? (b * y) / a : Math.max(1, Math.round((b * y) / a)), 'Doğru orantı kurdun; burada biri artınca öbürü azalır.'], [Math.abs(y + a - b) || y, 'Fark değil çarpım sabit.'], [right + 1, null], [y, null]],
          first: 'Çarpımı sabit yaz.', solution: [`$${a * S} \\cdot ${y} = ${a * S * y}$ sabit.`, `$${a * S * y} \\div ${b * S} = ${right}$.`], lab: kind === 'cark' && a % 2 === 0 && b % 2 === 0 && a <= 16 && b <= 16 && a >= 8 ? { scene: 'cark', state: { p: a, q: b, turn: 1 } } : undefined, data: { a, b, y },
        });
      },
    },
    {
      id: 'paylastirma', short: 'Paylaştırma', title: 'Kaç eş parça var, bir parça kaç lira?',
      scene: 'paylas', setup: { p: 1, q: 2, r: 3, ters: false },
      wonder: {
        say: '66 lira, 1, 2 ve 3 sayılarıyla **ters** orantılı paylaşılacak.',
        ask: 'En çok parayı kim alır?',
        options: ['3’lük olan', '1’lik olan'], answer: 1,
        why: 'Ters orantıda sayı büyüdükçe pay küçülür. Paylar $1$, $\\frac{1}{2}$, $\\frac{1}{3}$ ile yani $6 : 3 : 2$ ile orantılı.',
      },
      mission: {
        say: 'Her blok eşit para. Sayıları değiştir, doğru ile ters arasında geç.',
        goals: [{ text: '**Doğru** orantıda en büyük pay **36** lira olsun.', done: (s) => !s.ters && near(Math.max(...shares(s)), 36) }, { text: '**Ters** orantıda en büyük pay **33** lira olsun.', done: (s) => s.ters && near(Math.max(...shares(s)), 33) }],
        hints: ['2, 3 ve 6’yı dene: toplam 11 blok.', 'Aynı sayılarla ters orantıya geç: $3 : 2 : 1$.'],
        sample: { p: 2, q: 3, r: 6, ters: true },
      },
      story: [
        { say: 'Doğru orantı 1, 2, 3: toplam 6 blok. $66 \\div 6 = 11$ lira.', set: { p: 1, q: 2, r: 3, ters: false } },
        { say: 'Paylar $11, 22, 33$.', set: {} },
        { say: 'Ters orantı: $1, \\dfrac{1}{2}, \\dfrac{1}{3}$. Blok olsun diye EKOK’la, 6 ile çarp: $6, 3, 2$.', set: { ters: true } },
        { say: 'Toplam 11 blok: $66 \\div 11 = 6$ lira. Paylar $36, 18, 12$.', set: {} },
        { say: 'Sağlama: ters orantıda sayı · pay hep aynı: $1 \\cdot 36 = 2 \\cdot 18 = 3 \\cdot 12$.', set: {} },
      ],
      rule: 'Doğru orantı $a, b, c$: paylar $ak, bk, ck$.\n\nTers orantı $a, b, c$: paylar $\\dfrac{k}{a}, \\dfrac{k}{b}, \\dfrac{k}{c}$. EKOK’la çarpıp tam bloklara çevir.\n\nBir blok = toplam ÷ blok sayısı.',
      hook: { icon: '🧮', cue: 'Ters orantılı paylaşım nasıl kurulur?', line: 'Ters çevir, EKOK’la düzle, blok say.', means: 'Ters orantı sayıların çarpma tersleriyle doğru orantıdır. EKOK ile çarpınca kesirler tam bloklara döner.' },
      check: (rng) => {
        const [w, ters, k] = until(rng, () => [[int(rng, 1, 8), int(rng, 2, 9), int(rng, 2, 12)], rng() < 0.6, int(rng, 3, 15)], ([l, t]) => new Set(l).size === 3 && l.reduce(gcd) === 1 && Math.max(...partsOf(l, t)) <= 15 && partsOf(l, t).join() !== l.join()|| (!t && new Set(l).size === 3 && l.reduce(gcd) === 1)); const parts = partsOf(w, ters); const sum = parts.reduce((x, y) => x + y, 0); const T = sum * k; const kind = pick(rng, ['cok', 'az', 'fark']); const [hi, lo] = [Math.max(...parts) * k, Math.min(...parts) * k]; const right = kind === 'cok' ? hi : kind === 'az' ? lo : hi - lo; const other = partsOf(w, !ters); const os = other.reduce((x, y) => x + y, 0); const wrongHi = (Math.max(...other) * T) / os;
        return quiz(rng, {
          stem: `${T} lira; ${w[0]}, ${w[1]} ve ${w[2]} sayılarıyla **${ters ? 'ters' : 'doğru'}** orantılı olarak üç kişiye paylaştırılıyor. ${kind === 'cok' ? 'En çok alan' : kind === 'az' ? 'En az alan' : 'En çok alan ile en az alan arasındaki fark'} kaç liradır?`, right, valid: (v) => v > 0,
          wrong: [[Number.isInteger(wrongHi) ? wrongHi : k, ters ? 'Doğru orantı kurdun.' : 'Ters orantı kurdun.'], [kind === 'fark' ? hi : kind === 'cok' ? lo : hi, kind === 'fark' ? 'Bu en büyük pay; fark isteniyor.' : 'Öbür uçtaki payı buldun.'], [T / sum === right ? T : k, 'Bu bir bloğun değeri.'], [Math.round(T / 3), 'Eşit paylaşım değil.']],
          first: ters ? 'Sayıların terslerini al, EKOK ile çarp.' : 'Payları $k$ ile yaz.',
          solution: [`Bloklar: $${parts.join(' : ')}$, toplam ${sum}.`, `Bir blok: $${T} \\div ${sum} = ${k}$.`, `Cevap ${right}.`], data: { w, ters, T, kind },
        });
      },
    },
    {
      id: 'bilesik', short: 'Bileşik orantı', title: 'İşi küçük karelere böl: işçi · saat · gün',
      scene: 'is', setup: { w: 4, h: 6, d: 5 },
      wonder: {
        say: '4 işçi günde 6 saat çalışıp bir duvarı 5 günde örüyor.',
        ask: '5 işçi günde 8 saat çalışırsa kaç günde örer?',
        options: ['3 gün', '4 gün', '6 gün'], answer: 0,
        why: 'Duvar $4 \\cdot 6 \\cdot 5 = 120$ işçi-saat. Yeni ekip günde $5 \\cdot 8 = 40$ işçi-saat çalışır: $120 \\div 40 = 3$.',
      },
      mission: {
        say: 'Duvar 120 kare. Her kare 1 işçinin 1 saatlik işi. Her panel bir gün.',
        goals: [{ text: '**6** işçiyle işi tam bitir (artan da eksik de olmasın).', done: (s) => s.w === 6 && s.w * s.h * s.d === 120 }, { text: 'Günde **8** saat çalışarak **3** günde tam bitir.', done: (s) => s.h === 8 && s.d === 3 && s.w * s.h * s.d === 120 }],
        hints: ['$6 \\cdot \\text{saat} \\cdot \\text{gün} = 120$.', '$8 \\cdot 3 = 24$; $120 \\div 24$ işçi.'],
        sample: { w: 5, h: 8, d: 3 },
      },
      story: [
        { say: 'Bir gün: 4 işçi × 6 saat = 24 kare.', set: { w: 4, h: 6, d: 1 } },
        { say: '5 gün: $4 \\cdot 6 \\cdot 5 = 120$ kare. Duvar bitti.', set: { d: 5 } },
        { say: 'Duvar aynı kaldıkça bu çarpım hep 120.', set: {} },
        { say: '5 işçi, 8 saat: günde 40 kare. 3 günde 120.', set: { w: 5, h: 8, d: 3 } },
        { say: 'İki katı duvar 240 kare ister. Harfle: $\\dfrac{\\text{işçi} \\cdot \\text{saat} \\cdot \\text{gün}}{\\text{iş}}$ sabit.', set: {} },
      ],
      rule: '$\\dfrac{\\text{işçi}_1 \\cdot \\text{saat}_1 \\cdot \\text{gün}_1}{\\text{iş}_1} = \\dfrac{\\text{işçi}_2 \\cdot \\text{saat}_2 \\cdot \\text{gün}_2}{\\text{iş}_2}$\n\nÇalışanların hepsi pay, yapılan iş payda. Zorluk ya da kapasite verilirse ait olduğu yanın çarpanıdır.',
      hook: { icon: '🧱', cue: 'Bileşik orantı nasıl kurulur?', line: 'Emeği üstte çarp, işi alta yaz.', means: 'Bir kare iş, bir işçinin bir saatidir. Toplam kare sayısı emeklerin çarpımıdır ve yapılan işle doğru orantılıdır.' },
      check: (rng) => {
        const [w1, h1, d1, j1, w2, h2, j2] = until(rng, () => [int(rng, 2, 10), int(rng, 4, 10), int(rng, 2, 12), int(rng, 1, 4), int(rng, 2, 12), int(rng, 4, 10), int(rng, 1, 4)], ([a, b, c, x, d, e, y]) => (a * b * c * y) % (d * e * x) === 0 && (a * b * c * y) / (d * e * x) <= 30 && (a !== d || b !== e) && (a * b * c * y) / (d * e * x) >= 2); const u = pick(rng, [50, 60, 100]); const right = (w1 * h1 * d1 * j2) / (w2 * h2 * j1);
        return quiz(rng, {
          stem: `${w1} makine günde ${h1} saat çalışarak ${d1} günde ${j1 * u} parça üretiyor. Aynı özellikte ${w2} makine günde ${h2} saat çalışarak ${j2 * u} parçayı kaç günde üretir?`, right, valid: (v) => v > 0,
          wrong: [[Number.isInteger((w1 * h1 * d1) / (w2 * h2)) && j1 !== j2 ? (w1 * h1 * d1) / (w2 * h2) : right + 2, j1 !== j2 ? 'Üretilen parça sayısı değişti; onu da hesaba kat.' : null], [Number.isInteger((d1 * w2) / w1) ? (d1 * w2) / w1 : right + 3, 'Makine artınca gün azalır.'], [d1, null], [right + 1, null]],
          first: 'Makine · saat · gün çarpımını parça sayısına böl.',
          solution: [`Birinci: $${w1} \\cdot ${h1} \\cdot ${d1} = ${w1 * h1 * d1}$ makine-saat, ${j1 * u} parça.`, `${j2 * u} parça için ${(w1 * h1 * d1 * j2) / j1} makine-saat.`, `Günde $${w2} \\cdot ${h2} = ${w2 * h2}$: ${right} gün.`], data: { w1, h1, d1, p1: j1 * u, w2, h2, p2: j2 * u },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'zincir-oran', title: 'İki oranı tek zincire bağla', exam: 'TYT',
      see: '$\\dfrac{a}{b} = \\dfrac{2}{3}$ ve $\\dfrac{b}{c} = \\dfrac{4}{5}$: $b$ iki oranda da var.',
      move: 'Ortak harfi EKOK’ta eşitle: $b = 12$ için $a = 8$, $c = 15$.',
      trap: '$a : b : c$’yi $2 : 3 : 5$ gibi yan yana yazma; $b$ iki yerde farklı sayı.',
      make: (rng) => {
        const [p, q, r, s] = until(rng, () => [int(rng, 1, 7), int(rng, 2, 7), int(rng, 1, 7), int(rng, 2, 7)], ([u, v, x, y]) => u !== v && x !== y && gcd(u, v) === 1 && gcd(x, y) === 1 && v !== x); const L = lcm(q, r); const parts = [(p * L) / q, L, (s * L) / r]; const g = parts.reduce(gcd); const [a, b, c] = parts.map((v) => v / g); const k = int(rng, 2, 9); const ask = pick(rng, [0, 1, 2]); const right = [a, b, c][ask] * k; const T = (a + b + c) * k;
        return quiz(rng, {
          stem: `$\\dfrac{a}{b} = \\dfrac{${p}}{${q}}$, $\\dfrac{b}{c} = \\dfrac{${r}}{${s}}$ ve $a + b + c = ${T}$ olduğuna göre $${'abc'[ask]}$ kaçtır?`, right, valid: (v) => v > 0,
          wrong: [[[a, b, c][(ask + 1) % 3] * k, `Bu $${'abc'[(ask + 1) % 3]}$.`], [[a, b, c][(ask + 2) % 3] * k, `Bu $${'abc'[(ask + 2) % 3]}$.`], [k, 'Bu ortak çarpan.'], [right + k, null]],
          solution: [`$b$’yi ${L}’${ek(L, 'de').split('’')[1]} eşitle: $a : b : c = ${a} : ${b} : ${c}$.`, `$${a + b + c}k = ${T}$, $k = ${k}$.`, `$${'abc'[ask]} = ${right}$.`], data: { p, q, r, s, T, ask },
        });
      },
    },
    {
      id: 'gruptan-gruba', title: 'Biri gruptan öbürüne geçti', exam: 'TYT',
      see: 'Önce bir oran, sonra “birkaçı yer değiştirince” yeni bir oran veriliyor.',
      move: 'Toplam değişmez. İki durumu $k$ ile yaz: $\\dfrac{pk + n}{qk - n}$ = yeni oran.',
      trap: 'Gruptan çıkanı yalnız bir taraftan düşüp öbürüne eklemeyi unutma.',
      make: (rng) => {
        const [p, q, k, n, r, s] = until(rng, () => { const [a, b, c, m] = [int(rng, 1, 5), int(rng, 2, 7), int(rng, 3, 15), int(rng, 2, 12)]; const x = a * c + m; const y = b * c - m; const g = gcd(x, y) || 1; return [a, b, c, m, x / g, y / g]; }, ([a, b, , , x, y]) => a < b && gcd(a, b) === 1 && y > 0 && x <= 9 && y <= 9 && x * b !== y * a); const right = (p + q) * k;
        return quiz(rng, {
          stem: `Bir sınıfta gözlüklü öğrencilerin gözlüksüzlere oranı $\\dfrac{${p}}{${q}}$. ${n} öğrenci daha gözlük takınca bu oran $\\dfrac{${r}}{${s}}$ oluyor. Sınıf mevcudu kaçtır?`, right, valid: (v) => v > 0, step: p + q,
          wrong: [[p * k, 'Bu başlangıçtaki gözlüklü sayısı.'], [q * k, 'Bu başlangıçtaki gözlüksüz sayısı.'], [right + n, 'Toplam değişmedi; yeni öğrenci gelmedi.'], [k, 'Bu ortak çarpan.']],
          solution: [`Önce $${coef(p, 'k')}$ ve $${coef(q, 'k')}$; sonra $${coef(p, 'k')} + ${n}$ ve $${coef(q, 'k')} - ${n}$.`, `$${s}(${coef(p, 'k')} + ${n}) = ${r}(${coef(q, 'k')} - ${n})$, $k = ${k}$.`, `Mevcut $${p + q} \\cdot ${k} = ${right}$.`], data: { p, q, n, r, s },
        });
      },
    },
    {
      id: 'sinirlayan', title: 'Hangi malzeme önce biter?', exam: 'TYT',
      see: 'Tarif oranı ve elde bulunan iki farklı miktar: “en çok kaç tane”, “ne kadar artar”.',
      move: 'Her malzeme kaç tarife yeter, ayrı ayrı bul. Küçük olan sınırı koyar.',
      trap: 'Çok olan malzemeye bakıp hesaplama; az yetişen durdurur.',
      make: (rng) => {
        const [p, q, P, Q] = until(rng, () => [int(rng, 2, 7), int(rng, 2, 7), int(rng, 15, 90), int(rng, 15, 90)], ([a, b, x, y]) => a !== b && Math.floor(x / a) !== Math.floor(y / b) && Math.min(Math.floor(x / a), Math.floor(y / b)) >= 3); const n = Math.min(Math.floor(P / p), Math.floor(Q / q)); const left = P / p > Q / q ? P - n * p : Q - n * q; const more = P / p > Q / q ? 'yumurta' : 'bardak un'; const count = rng() < 0.55; const right = count ? n : left;
        return quiz(rng, {
          stem: `Bir kek için ${p} yumurta ve ${q} bardak un gerekiyor. Elde ${P} yumurta ve ${Q} bardak un var. En çok sayıda kek yapıldığında ${count ? 'kaç kek yapılmış olur?' : `geriye kaç ${more} kalır?`}`, right, valid: (v) => v >= 0,
          wrong: count ? [[Math.max(Math.floor(P / p), Math.floor(Q / q)), 'Diğer malzeme bu kadarına yetmez.'], [Math.floor((P + Q) / (p + q)), 'Malzemeler toplanmaz; her biri ayrı sınırlar.'], [n + 1, null], [n - 1, null]] : [[Math.abs(P - Q), 'Tarifteki oran eşit değil.'], [n, 'Bu kek sayısı.'], [left + (more === 'yumurta' ? p : q), 'Bir kek daha yapılmış sayıldı mı, denetle.'], [left + 1, null]],
          solution: [`Yumurta $${Math.floor(P / p)}$, un $${Math.floor(Q / q)}$ keke yeter: en çok ${n}.`, ...(count ? [] : [`Kullanılan ${more}: $${more === 'yumurta' ? `${n} \\cdot ${p} = ${n * p}` : `${n} \\cdot ${q} = ${n * q}`}$; kalan ${left}.`])], data: { p, q, P, Q, count },
        });
      },
    },
    {
      id: 'degisen-ekip', title: 'Ekip yolda değişiyor', exam: 'TYT',
      see: '“5 gün sonra 2 işçi ayrılıyor”, “sonradan 3 kişi katılıyor”.',
      move: 'Kalan işi işçi-gün olarak yaz, yeni ekibe böl.',
      trap: 'Baştaki bütün işi değil, yalnız **kalanı** paylaştır.',
      make: (rng) => {
        const [W, D, t, m] = until(rng, () => [int(rng, 4, 15), int(rng, 8, 24), int(rng, 2, 10), pick(rng, [-5, -4, -3, -2, 2, 3, 4, 5])], ([a, b, c, d]) => c < b - 2 && a + d >= 2 && (a * (b - c)) % (a + d) === 0); const rest = (W * (D - t)) / (W + m); const total = rng() < 0.4; const right = total ? t + rest : rest;
        return quiz(rng, {
          stem: `Eşit güçteki ${W} işçinin ${D} günde bitireceği bir işte ${t} gün sonra ${Math.abs(m)} işçi ${m > 0 ? 'daha katılıyor' : 'ayrılıyor'}. ${total ? 'İşin tamamı kaç günde biter?' : 'Kalan iş kaç günde biter?'}`, right, valid: (v) => v > 0,
          wrong: [[D - t, 'Ekip değişmeseydi böyle olurdu.'], [Number.isInteger((W * D) / (W + m)) ? (W * D) / (W + m) : right + 2, 'Bütün işi yeni ekibe verdin; yalnız kalanı böl.'], [total ? rest : t + rest, total ? `İlk ${t} günü eklemedin.` : 'Baştaki günleri de ekledin.'], [right + 1, null]],
          solution: [`Kalan iş: $${W} \\cdot (${D} - ${t}) = ${W * (D - t)}$ işçi-gün.`, `Yeni ekip ${W + m} kişi: $${W * (D - t)} \\div ${W + m} = ${rest}$ gün.`, ...(total ? [`Toplam $${t} + ${rest} = ${right}$.`] : [])], data: { W, D, t, m, total },
        });
      },
    },
    {
      id: 'birim-oran', title: 'Birim fiyatı oranla bul', exam: 'TYT',
      see: '“Adetlerin oranı 3 : 2, tutarların oranı 5 : 8” gibi iki ayrı oran.',
      move: 'Tutar = adet · birim. Birimlerin oranı = tutar oranı ÷ adet oranı.',
      trap: 'Oranın yönüne dikkat: hangisi hangisine?',
      make: (rng) => {
        const [a, b, c, d] = until(rng, () => [int(rng, 2, 7), int(rng, 2, 7), int(rng, 2, 9), int(rng, 2, 9)], ([p, q, r, s]) => p !== q && r !== s && gcd(p, q) === 1 && gcd(r, s) === 1 && r * q !== s * p); const right = rat(c * b, d * a);
        return quiz(rng, {
          stem: `Bir manavda satılan elma ve armut kasalarının sayısı ${a} ile ${b} sayılarıyla, elde edilen gelirler ${c} ile ${d} sayılarıyla orantılıdır. Bir elma kasasının fiyatı bir armut kasasının fiyatının kaç katıdır?`, right,
          wrong: [[rat(d * a, c * b), 'Oranın yönü ters: elma / armut isteniyor.'], [rat(c * a, d * b), 'Adet oranına bölünür, çarpılmaz.'], [rat(c, d), 'Bu gelirlerin oranı; adetleri hesaba kat.'], [rat(a, b), 'Bu adetlerin oranı.']],
          solution: [`Elma: ${a}k kasa, gelir ${c}m. Bir kasa $\\dfrac{${c}m}{${a}k}$.`, `Armut: $\\dfrac{${d}m}{${b}k}$.`, `Oran: $\\dfrac{${c} \\cdot ${b}}{${a} \\cdot ${d}} = ${tex(right)}$.`], data: { a, b, c, d },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0701', stop: 'sabit-k', first: 'Gittiği $k$, gitmediği $2k$. Gezilen 12 müze bir gruptan öbürüne geçer.' },
    { code: 'TYT-0723', stop: 'sabit-k', first: 'Adet oranını $3k$ ve $2k$ yaz; kütle = adet · bir tanesinin kütlesi.' },
    { code: 'TYT-0652', stop: 'dogru', first: 'İki çift ver: birim artış sabit mi, oran sabit mi?', steps: ['A standardı $46 - 34 = 12$ artarken B standardı $13 - 7 = 6$ artıyor: B’deki 1, A’da 2 demek.', '$11{,}5 - 7 = 4{,}5$; A’da $4{,}5 \\cdot 2 = 9$.', '$34 + 9 = 43$.'] },
    { code: 'TYT-0740', stop: 'dogru', first: 'Aidat iki parçanın toplamı: biri alanla, biri katla orantılı.' },
    { code: 'TYT-0715', stop: 'ters', first: 'Toplam ücret aynıysa kişi sayısı ile bilet fiyatı ters orantılıdır.', steps: ['Uçak: $108 : 6 = 18$ kişi.', 'Uçak ücreti trenin $\\dfrac{750}{300} = \\dfrac{5}{2}$ katı. Toplam aynı, tren yolcusu da $\\dfrac{5}{2}$ kat: $18 \\cdot \\dfrac{5}{2} = 45$.', '$45 + 108 + 18 = 171$.'] },
    { code: 'TYT-0680', stop: 'paylastirma', first: 'Kutuları $3k$, $4k$, $6k$ yaz; toplamdan $k$’yi bul.' },
    { code: 'TYT-0707', stop: 'paylastirma', first: 'İlk iki sefer $4k$ ve $5k$; üçüncüyü toplamdan çıkar.', steps: ['İlk iki sefer $4k$ ve $5k$. $4k \\ge 20$ ve $5k \\le 35$: $k$ 5, 6 ya da 7.', 'Üçüncü sefer $91 - 9k$: 46, 37 ya da 28.', 'En fazla 35 yolcu olabilir: $k = 7$, üçüncü sefer 28.'] },
    { code: 'TYT-0702', first: 'İlk imalathanenin tarif oranını bul; ikincide hangi malzeme önce biter?', steps: ['Birincide kullanılan şeker $21 - 9 = 12$ kg, fındık 42 kg. Oran $12 : 42 = 2 : 7$.', 'İkincide şeker bitiyor: 16 kg şekere $16 \\cdot \\dfrac{7}{2} = 56$ kg fındık gerekir.', '$64 - 56 = 8$ kg.'] },
    { code: 'TYT-0726', first: 'Bir sıradaki fayans sayılarını kullan; alan oranından sıra sayılarına geç.', steps: ['Bir sarı sırada 4, bir mavi sırada 6 fayans var. Sarı sıra $s$, mavi sıra $m$ tane olsun.', 'Fayanslar özdeş, alan oranı adet oranıdır: $\\dfrac{4s}{6m} = \\dfrac{3}{4}$, $\\dfrac{s}{m} = \\dfrac{9}{8}$.', 'Sıralar birer birer değişiyor ve sarıyla başlıyor, fark en çok 1: $s = 9$, $m = 8$.', '$9 \\cdot 4 + 8 \\cdot 6 = 36 + 48 = 84$.'] },
  ],
};
