import { coef, gcd, int, lcm, pick, quiz, range, signed, until } from '../make.js';

const balanced = (s) => s.a * s.v + s.b === s.c * s.v + s.d;

export default {
  id: 'birinci-derece-denklemler',
  scenes: {
    terazi: { title: 'Denklem terazisi', initial: { a: 3, b: 2, c: 1, d: 8, v: 3 } },
    parca: { title: 'Bilinmeyen şerit', initial: { p: 2, q: 3, k: 2, grid: 0 } },
    fis: { title: 'İki sipariş', initial: { a: 2, b: 1, c: 1, d: 1, cut: 0 } },
    cizgiler: { title: 'İki taraf, iki çizgi', initial: { a: 1, b: 2, c: -1, d: 4 } },
  },
  stops: [
    {
      id: 'terazi', short: 'Terazi', title: 'Karşıya geçmek, iki taraftan aynı şeyi yapmaktır',
      scene: 'terazi', setup: { a: 3, b: 2, c: 1, d: 8, v: 3 },
      wonder: {
        say: 'Terazide solda 3 kutu ve 2 bilye, sağda 1 kutu ve 8 bilye var. Kutuların içinde eşit sayıda bilye saklı ve terazi dengede.',
        ask: 'Soldaki 2 bilyeyi kaldırırsan dengeyi korumak için ne yapmalısın?',
        options: ['Sağa 2 bilye eklemeliyim', 'Sağdan da 2 bilye almalıyım', 'Hiçbir şey'], answer: 1,
        why: 'Denge, iki tarafa **aynı** işlem yapılınca bozulmaz. Soldan alınan $+2$, sağda $-2$ olarak görünür. “Karşıya geçince işaret değişir” bunun kısa yazılışıdır.',
      },
      mission: {
        say: 'Mor kutularda $x$ bilye saklı. Düğmelerle iki taraftan ya da tek taraftan al.',
        goals: [{ text: 'Yalnız **bir** taraftan al: terazi ne yapıyor?', done: (s) => !balanced(s) }, { text: 'İki taraftan eşit alarak solda tek kutu, sağda yalnız bilye bırak.', done: (s) => s.a === 1 && s.b === 0 && s.c === 0 && s.d === s.v }],
        hints: ['“Soldan 1 al” düğmesine bas, sonra “Sağdan 1 al” ile düzelt.', 'Önce iki taraftan bir kutu, sonra 2 bilye al. $2x = 6$ kalınca eşit paylaştır.'],
        sample: { a: 1, b: 0, c: 0, d: 3 },
      },
      story: [
        { say: '$3x + 2 = x + 8$. İki kefe aynı ağırlıkta.', set: { a: 3, b: 2, c: 1, d: 8 } },
        { say: 'İki taraftan birer kutu al: $2x + 2 = 8$. Sağdaki $x$ soldan çıktı.', set: { a: 2, b: 2, c: 0, d: 8 } },
        { say: 'İki taraftan 2 bilye al: $2x = 6$. Soldaki $+2$, sağda $-2$ oldu: $8 - 2$.', set: { a: 2, b: 0, d: 6 } },
        { say: 'İki kutu 6 bilye ise bir kutu 3 bilye: iki tarafı 2’ye böldük.', set: { a: 1, b: 0, d: 3 } },
        { say: 'Denetle: $3 \\cdot 3 + 2 = 11$ ve $3 + 8 = 11$. Denge doğru.', set: { a: 3, b: 2, c: 1, d: 8 } },
      ],
      rule: 'Eşitliğin iki tarafına aynı sayı eklenir, çıkarılır; iki tarafı sıfırdan farklı aynı sayıyla çarpılır ya da bölünür.\n\n- $+$ karşıya $-$ olarak, $\\cdot$ karşıya $:$ olarak geçer.\n- Bulduğunu ilk denkleme koyup denetle.',
      hook: { icon: '⚖️', cue: 'Terim karşıya geçince işaret neden değişir?', line: 'Geçmiyor; iki taraftan birden siliniyor.', means: 'Soldaki $+2$’yi yok etmek için iki taraftan 2 çıkarırsın. Solda kaybolur, sağda $-2$ görünür.' },
      check: (rng) => {
        const [a, b, c, x, par] = until(rng, () => [int(rng, 2, 8), int(rng, -9, 9), int(rng, -5, 6), int(rng, -7, 9), rng() < 0.45], ([p, q, r, v]) => p !== r && q && r && v && Math.abs(p - r) > 1);
        const d = par ? a * (x + b) - c * x : a * x + b - c * x; const inner = `x ${signed(b)}`;
        return quiz(rng, {
          stem: `$${par ? `${a}(${inner})` : `${coef(a, 'x')} ${signed(b)}`} = ${coef(c, 'x')} ${d ? signed(d) : ''}$ denkleminde $x$ kaçtır?`, right: x,
          wrong: [[par ? (Number.isInteger((d - b) / (a - c)) ? (d - b) / (a - c) : -x) : (Number.isInteger((d + b) / (a - c)) ? (d + b) / (a - c) : -x), par ? `Parantezi açarken ${a} ile ${String(b).replace('-', '−')} çarpılmadı.` : 'Sabit terim karşıya geçerken işareti değişmedi.'], [Number.isInteger((d - (par ? a * b : b)) / (a + c)) ? (d - (par ? a * b : b)) / (a + c) : x + 2, '$x$’li terim karşıya geçerken işareti değişmedi.'], [-x, 'Son bölmede işareti kaybettin.'], [x * (a - c), 'Bölmeyi unuttun.']],
          first: par ? 'Önce parantezi aç: dıştaki sayı içerideki her terimle çarpılır.' : '$x$’li terimleri bir tarafa, sayıları öbür tarafa topla.',
          solution: [...(par ? [`Parantez açılınca $${coef(a, 'x')} ${signed(a * b)} = ${coef(c, 'x')} ${d ? signed(d) : ''}$.`] : []), `İki taraftan $${coef(c, 'x')}$ çıkar: $${coef(a - c, 'x')} ${signed(par ? a * b : b)} = ${d}$.`, `$${coef(a - c, 'x')} = ${d - (par ? a * b : b)}$, $x = ${x}$.`],
          data: { a, b, c, d, par },
        });
      },
    },
    {
      id: 'kesirli', short: 'Kesirli denklem', title: 'Bilinmeyeni herkesin sığacağı parçalara böl',
      scene: 'parca', setup: { p: 2, q: 3, k: 2, grid: 0 },
      wonder: {
        say: 'Bir yolun yarısı ile üçte birinin toplamı 10 km: $\\dfrac{x}{2} + \\dfrac{x}{3} = 10$.',
        ask: 'Yolu kaç eş parçaya bölersen hem yarısı hem üçte biri tam parça olur?',
        options: ['5 parça', '6 parça', '10 parça'], answer: 1,
        why: '6, hem 2’nin hem 3’ün katı. Yarısı 3 parça, üçte biri 2 parça: 5 parça 10 km ise bir parça 2 km, yol 12 km.',
      },
      mission: {
        say: 'Üst şerit bilinmeyen $x$. Alttaki mavi ve kırmızı parça onun kesirleri. **Parçalara böl** düğmesini kullan.',
        goals: [{ text: '$x$’i ortak parçalara böl ve mavi ile kırmızının kaçar parça olduğunu say.', done: (s) => s.grid === 1 }, { text: '$x = 24$ olan bir denklem kur.', done: (s) => s.grid === 1 && s.k * lcm(s.p, s.q) === 24 }],
        hints: ['Düğme sahnenin altında.', '$x$ = parça sayısı · bir parça. 2 ve 3 için 6 parça var; bir parça kaç olmalı?'],
        sample: { p: 2, q: 3, k: 4, grid: 1 },
      },
      story: [
        { say: '$\\dfrac{x}{2} + \\dfrac{x}{3} = 10$. Parçaların boyu farklı, toplanamıyor.', set: { p: 2, q: 3, k: 2, grid: 0 } },
        { say: '$x$’i EKOK kadar, 6 eş parçaya böl. Yarısı 3 parça, üçte biri 2 parça.', set: { grid: 1 } },
        { say: '5 parça 10 ise bir parça 2.', set: {} },
        { say: '$x$ 6 parça: $6 \\cdot 2 = 12$.', set: {} },
        { say: 'Denklemde bu, iki tarafı 6 ile çarpmaktır: $3x + 2x = 60$, $x = 12$.', set: {} },
      ],
      rule: 'Paydaların EKOK’u ile **bütün** terimleri çarp; paydalar yok olur.\n\n$$\\frac{x}{2} + \\frac{x}{3} = 10 \\;\\Rightarrow\\; 3x + 2x = 60$$',
      hook: { icon: '🍫', cue: 'Kesirli denklemde ilk hamle ne?', line: 'Çikolatayı herkesin payı tam çıkacak kadar kareye böl.', means: 'EKOK, her kesrin tam kareye denk geldiği en küçük kare sayısıdır. Çarpmak bunu eşitliğin iki tarafına da uygular.' },
      check: (rng) => {
        const [p, q, k, sg] = until(rng, () => [int(rng, 2, 8), int(rng, 2, 9), int(rng, 1, 6), pick(rng, [1, 1, -1])], ([a, b, , s]) => a < b && (s > 0 || lcm(a, b) / a - lcm(a, b) / b > 0)); const L = lcm(p, q); const x = k * L; const m = L / p + (sg * L) / q; const T = k * m;
        return quiz(rng, {
          stem: `$\\dfrac{x}{${p}} ${sg > 0 ? '+' : '-'} \\dfrac{x}{${q}} = ${T}$ denkleminde $x$ kaçtır?`, right: x, step: k, valid: (v) => v > 0,
          wrong: [[sg > 0 && Number.isInteger((T * (p + q)) / 2) ? (T * (p + q)) / 2 : null, 'Paydaları topladın; ortak payda bul.'], [T * L, `$x$’in önündeki $${m}$ katsayısına bölmeyi unuttun.`], [T * p, `$\\dfrac{x}{${q}}$ terimini yok saydın.`], [x + L, 'Bir parça fazla saydın.'], [Math.abs(x - L) || null, 'Bir parça eksik saydın.']],
          first: `Paydaların EKOK’u ${L}: bütün terimleri ${L} ile çarp.`,
          solution: [`İki tarafı ${L} ile çarp: $${coef(L / p, 'x')} ${sg > 0 ? '+' : '-'} ${coef(L / q, 'x')} = ${T * L}$.`, `$${coef(m, 'x')} = ${T * L}$, $x = ${x}$.`], data: { p, q, sg, T },
          lab: sg > 0 && p < 7 && q < 7 ? { scene: 'parca', state: { p, q, k, grid: 1 } } : undefined,
        });
      },
    },
    {
      id: 'iki-bilinmeyen', short: 'İki bilinmeyen', title: 'Ortakları sil, tek bilinmeyen kalsın',
      scene: 'fis', setup: { a: 2, b: 1, c: 1, d: 1, cut: 0 },
      wonder: {
        say: 'Birinci masa 2 çay ve 1 simide 40 lira, ikinci masa 1 çay ve 1 simide 25 lira ödedi.',
        ask: 'Bir çayın fiyatını en kısa yoldan nasıl bulursun?',
        options: ['Fiyatları tek tek denerim', 'İki fişin farkına bakarım', 'İki fişi toplarım'], answer: 1,
        why: 'İki fişte de 1 çay ve 1 simit ortak. Silince geriye 1 çay ve $40 - 25 = 15$ lira kalır.',
      },
      mission: {
        say: 'Siparişleri değiştir, sonra **ortakları sil**. Tek tür kalırsa fiyat hemen bulunur.',
        goals: [{ text: 'Ortakları sil: geriye yalnız **çay** kalsın.', done: (s) => s.cut === 1 && s.b === s.d && s.a !== s.c }, { text: 'Siparişleri öyle değiştir ki silince geriye yalnız **simit** kalsın.', done: (s) => s.cut === 1 && s.a === s.c && s.b !== s.d }],
        hints: ['Bu iki fişte simit sayısı eşit: doğrudan sil.', 'İki masanın çay sayısını eşitle, simit sayılarını farklı yap.'],
        sample: { a: 2, b: 3, c: 2, d: 1, cut: 1 },
      },
      story: [
        { say: 'Birinci fiş: $2x + y = 40$. İkinci fiş: $x + y = 25$.', set: { a: 2, b: 1, c: 1, d: 1, cut: 0 } },
        { say: 'Taraf tarafa çıkar: ortaklar silinir, $x = 15$.', set: { cut: 1 } },
        { say: 'Yerine koy: $15 + y = 25$, $y = 10$.', set: {} },
        { say: 'Hiçbiri eşit değilse? $3x + 2y$ ile $x + y$: silince iki tür birden kalır.', set: { a: 3, b: 2, c: 1, d: 1, cut: 1 } },
        { say: 'İkinci siparişi 2 kez ver: $2x + 2y = 50$. Simitler eşitlendi, şimdi sil.', set: { a: 3, b: 2, c: 2, d: 2, cut: 1 } },
      ],
      rule: '1. Yok etmek istediğin bilinmeyenin katsayılarını eşitle (denklemi bir sayıyla çarp).\n2. İşaretler aynıysa çıkar, zıtsa topla.\n3. Bulduğunu bir denklemde yerine koy.\n\nBazen $x + y$ sorulur: tek tek bulmadan iki denklemi toplamak yeter.',
      hook: { icon: '🧾', cue: 'İki bilinmeyenli iki denklem nasıl çözülür?', line: 'İki fişi üst üste koy, ortakları karala.', means: 'Eşit miktarlar birbirini götürür. Geriye tek bilinmeyen kalması için önce bir ürünün adedi eşitlenir.' },
      check: (rng) => {
        const [a, b, c, d, x, y] = until(rng, () => [int(rng, 1, 5), int(rng, 1, 5), int(rng, 1, 5), int(rng, 1, 5), int(rng, 3, 20), int(rng, 3, 20)], (v) => v[0] * v[3] !== v[1] * v[2] && v[4] !== v[5] && !(v[0] === v[2] && v[1] === v[3])); const [T1, T2] = [a * x + b * y, c * x + d * y];
        const [m, n] = pick(rng, [['defter', 'kalem'], ['bardak', 'tabak'], ['elma suyu', 'poğaça'], ['küçük bilet', 'büyük bilet']]); const ask = pick(rng, ['x', 'y', 'sum']); const right = ask === 'x' ? x : ask === 'y' ? y : x + y;
        return quiz(rng, {
          stem: `${a} ${m} ile ${b} ${n} ${T1} lira, ${c} ${m} ile ${d} ${n} ${T2} liradır. ${ask === 'sum' ? `1 ${m} ile 1 ${n} birlikte` : `1 ${ask === 'x' ? m : n}`} kaç liradır?`, right, valid: (v) => v > 0,
          wrong: [[ask === 'x' ? y : x, ask === 'sum' ? 'Yalnız birinin fiyatı.' : 'Bu, öbür ürünün fiyatı.'], [ask === 'sum' ? y : x + y, ask === 'sum' ? 'Yalnız birinin fiyatı.' : 'İkisinin toplamını yazdın.'], [Math.abs(T1 - T2), 'Yalnız toplamları çıkardın; kalan ürün sayısına da bak.'], [Math.abs(x - y), 'Farklarını aldın.']],
          first: `${m[0].toLocaleUpperCase('tr')}${m.slice(1)} için $x$, ${n} için $y$ yaz; iki eşitlik kur.`,
          solution: [`$${coef(a, 'x')} + ${coef(b, 'y')} = ${T1}$ ve $${coef(c, 'x')} + ${coef(d, 'y')} = ${T2}$.`, `Bir bilinmeyeni yok et: $x = ${x}$.`, `Yerine koy: $y = ${y}$.`, ...(ask === 'sum' ? [`$x + y = ${x + y}$.`] : [])], data: { a, b, c, d, T1, T2, ask },
        });
      },
    },
    {
      id: 'cozum-sayisi', short: 'Kaç çözüm?', title: 'Kesişirse bir, çakışırsa sonsuz, paralelse hiç',
      scene: 'cizgiler', setup: { a: 1, b: 2, c: -1, d: 4 },
      wonder: {
        say: 'Bir öğrenci $2x + 3 = 2x + 5$ denklemini çözerken $3 = 5$ buldu.',
        ask: 'Bu ne demek?',
        options: ['İşlem hatası yaptı', 'Denklemin çözümü yok', '$x = 0$'], answer: 1,
        why: 'İki taraf da $x$’in 2 katı kadar büyüyor, ama biri hep 2 fazla. Aradaki fark hiç kapanmaz: çözüm kümesi boş.',
      },
      mission: {
        say: 'Denklemin sol tarafı mavi, sağ tarafı kırmızı çizgi. Kesiştikleri yer çözümdür.',
        goals: [{ text: 'Çözümü **olmayan** bir denklem yap.', done: (s) => s.a === s.c && s.b !== s.d }, { text: '**Her** $x$ için doğru olan bir denklem yap.', done: (s) => s.a === s.c && s.b === s.d }],
        hints: ['İki çizgi hiç kesişmesin: eğimleri ($x$ katsayıları) eşitle, sabitler farklı kalsın.', 'Çizgiler üst üste gelsin: sabitleri de eşitle.'],
        sample: { a: 1, b: 2, c: 1, d: 2 },
      },
      story: [
        { say: '$x + 2 = -x + 4$: çizgiler $x = 1$’de kesişiyor. Tek çözüm.', set: { a: 1, b: 2, c: -1, d: 4 } },
        { say: 'Kırmızının eğimini maviye yaklaştır: kesişme noktası uzaklaşır.', set: { c: 0 } },
        { say: 'Eğimler eşit, sabitler farklı: paralel. $x + 2 = x + 4$ hiç doğru olmaz.', set: { c: 1 } },
        { say: 'Sabitler de eşit: tek çizgi. $x + 2 = x + 2$ her $x$ için doğru.', set: { d: 2 } },
        { say: '$ax + b = cx + d$ için: $a \\ne c$ tek çözüm; $a = c$, $b \\ne d$ çözüm yok; $a = c$, $b = d$ sonsuz çözüm.', set: {} },
      ],
      rule: '$$ax + b = cx + d$$\n- $a \\ne c$: bir çözüm\n- $a = c$ ve $b \\ne d$: çözüm yok ($\\varnothing$)\n- $a = c$ ve $b = d$: bütün gerçek sayılar',
      hook: { icon: '🛤️', cue: 'Denklem ne zaman çözümsüz, ne zaman sonsuz çözümlü olur?', line: 'Raylar buluşmaz; aynı ray ise her yer buluşmadır.', means: '$x$ katsayıları eşitse çizgiler paraleldir. Sabitler farklıysa hiç, aynıysa her yerde buluşurlar.' },
      check: (rng) => {
        const m = int(rng, 2, 7); const n = int(rng, 1, 9) * pick(rng, [1, -1]); const e = until(rng, () => int(rng, -6, 6), (v) => v !== 0 && Math.abs(v) !== Math.abs(n)); const kind = pick(rng, ['sonsuz', 'bos']);
        if (kind === 'sonsuz') {
          const right = m - e + n; return quiz(rng, {
            stem: `$(a ${signed(e)})x ${signed(n)} = ${m}x + b$ eşitliği her $x$ gerçek sayısı için doğrudur. $a + b$ kaçtır?`, right,
            wrong: [[m + e + n, `$a ${signed(e)} = ${m}$ denkleminde işareti ters aldın.`], [m + n, '$x$’in katsayısı yalnız $a$ değil.'], [m - e, 'Bu yalnız $a$.'], [m - e - n, '$b$’nin işaretini ters aldın.']],
            first: 'Her $x$ için doğruysa $x$ katsayıları da sabitler de eşittir.', solution: [`$a ${signed(e)} = ${m}$: $a = ${m - e}$.`, `$b = ${n}$.`, `$a + b = ${right}$.`], data: { m, n, e, kind },
          });
        }
        return quiz(rng, {
          stem: `$(a ${signed(e)})x ${signed(n)} = ${m}x ${signed(n + e)}$ denkleminin çözüm kümesi boş küme olduğuna göre $a$ kaçtır?`, right: m - e,
          wrong: [[m + e, `$a ${signed(e)} = ${m}$ denkleminde işareti ters aldın.`], [m, '$x$’in katsayısı yalnız $a$ değil.'], [-e, 'Bu değer katsayıyı 0 yapar; öbür tarafta $x$ kalır, tek çözüm olur.'], [e, null]],
          first: 'Çözüm yoksa çizgiler paraleldir: $x$ katsayıları eşit olmalı.', solution: [`Katsayılar eşit: $a ${signed(e)} = ${m}$.`, `$a = ${m - e}$. Sabitler $${n}$ ve $${n + e}$ farklı, çözüm yok.`], data: { m, n, e, kind },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'uclu-toplam', title: 'İkişerli toplamlar verilmiş', exam: 'TYT',
      see: '$a + b$, $b + c$ ve $a + c$ verilmiş; toplamları ya da biri soruluyor.',
      move: 'Üçünü **topla**: her harf iki kez girer. İkiye böl, $a + b + c$ çıkar.',
      trap: 'Bölmeden bırakma: toplam $2(a + b + c)$’dir.',
      make: (rng) => {
        const [a, b, c] = until(rng, () => [int(rng, 2, 20), int(rng, 2, 20), int(rng, 2, 20)], (l) => new Set(l).size === 3); const s = a + b + c; const one = rng() < 0.5;
        return quiz(rng, {
          stem: `$a + b = ${a + b}$, $b + c = ${b + c}$ ve $a + c = ${a + c}$ olduğuna göre ${one ? '$c$' : '$a + b + c$'} kaçtır?`, right: one ? c : s, valid: (v) => v > 0,
          wrong: [[2 * s, 'İkiye bölmeyi unuttun.'], [one ? s : s - Math.min(a, b, c), one ? 'Bu üçünün toplamı.' : 'Yeniden topla.'], [one ? a : c, one ? 'Bu $a$.' : 'Bu yalnız $c$.'], [one ? b : a + b, one ? 'Bu $b$.' : 'Bu verilen toplamlardan biri.']],
          solution: [`Üç eşitliği topla: $2(a + b + c) = ${2 * s}$.`, `$a + b + c = ${s}$.`, ...(one ? [`$c = ${s} - ${a + b} = ${c}$.`] : [])], data: { ab: a + b, bc: b + c, ac: a + c, one },
        });
      },
    },
    {
      id: 'dogal-cozum', title: 'Tek denklem, doğal sayılar', exam: 'TYT',
      see: '$3x + 5y = 47$ gibi tek denklem var, ama $x$ ve $y$ **pozitif tam sayı**.',
      move: 'Büyük katsayılı harfe değer ver, öbürünün tam çıkıp çıkmadığına bak. Bir çözüm bulunca $x$ 5 artar, $y$ 3 azalır.',
      trap: '“En çok” derken katsayısı **küçük** olanı büyüt.',
      make: (rng) => {
        const [p, q, T, all] = until(rng, () => { const a = int(rng, 2, 6); const b = int(rng, 3, 9); const t = int(rng, 30, 80); return [a, b, t, range(1, 60).filter((y) => t - b * y > 0 && (t - b * y) % a === 0).map((y) => [(t - b * y) / a, y])]; }, ([a, b, , l]) => a < b && gcd(a, b) === 1 && l.length >= 2 && l.length <= 7);
        const big = rng() < 0.5; const sums = all.map(([x, y]) => x + y); const right = Math[big ? 'max' : 'min'](...sums);
        return quiz(rng, {
          stem: `$x$ ve $y$ pozitif tam sayılardır. $${p}x + ${q}y = ${T}$ olduğuna göre $x + y$ en **${big ? 'çok' : 'az'}** kaçtır?`, right, valid: (v) => v > 0,
          wrong: [[big ? Math.min(...sums) : Math.max(...sums), 'Bu öbür uç.'], [sums.find((v) => v !== right), 'Koşula uyuyor ama uç değer değil.'], [Math.floor(T / (big ? p : q)), 'Harflerden birini sıfır saydın; ikisi de pozitif.'], [all[0][0], 'Bu yalnız $x$.']],
          solution: [`Pozitif çözümler: ${all.map(([x, y]) => `$(${x}, ${y})$`).join(', ')}.`, `En ${big ? 'büyük' : 'küçük'} toplam ${right}.`], data: { p, q, T, big },
        });
      },
    },
    {
      id: 'harf-yalniz', title: 'Bir harfi yalnız bırak', exam: 'TYT · AYT',
      see: '“$y$’nin $x$ türünden eşiti hangisidir?”',
      move: 'İstenen harfin olduğu terimleri bir tarafa topla, ortak paranteze al, böl.',
      trap: 'Harf iki yerde geçiyorsa ikisini de topla; biri karşıda kalmasın.',
      make: (rng) => {
        const [a, b, c] = until(rng, () => [int(rng, 2, 7), int(rng, 2, 9), int(rng, 1, 9)], ([p, q, r]) => p !== q && q !== r && p !== r); const right = `$\\dfrac{${c} + ${b}y}{y - ${a}}$`;
        return quiz(rng, {
          stem: `$y = \\dfrac{${a}x + ${c}}{x - ${b}}$ eşitliğinde $x$’in $y$ türünden eşiti hangisidir?`, right,
          wrong: [[`$\\dfrac{${c} - ${b}y}{y - ${a}}$`, `$-${b}y$ karşıya geçerken işareti değişir.`], [`$\\dfrac{${c} + ${b}y}{y + ${a}}$`, `$${a}x$ sola geçerken işareti değişir.`], [`$\\dfrac{${a}y + ${c}}{y - ${b}}$`, 'Yalnız harflerin yerini değiştirdin.'], [`$\\dfrac{y - ${a}}{${c} + ${b}y}$`, 'Son bölmeyi ters yaptın.']],
          solution: [`$y(x - ${b}) = ${a}x + ${c}$.`, `$xy - ${a}x = ${c} + ${b}y$.`, `$x(y - ${a}) = ${c} + ${b}y$, $x = ${right.slice(1, -1)}$.`], data: { a, b, c },
        });
      },
    },
    {
      id: 'cumle', title: 'Cümleyi denkleme çevir', exam: 'TYT',
      see: '“… katının … eksiği, … katından … fazladır.”',
      move: 'Cümleyi parça parça sembole çevir: “katı” çarpı, “eksiği” eksi, “fazladır” ise **öbür tarafa** ekle.',
      trap: '“$A$, $B$’den 5 fazladır” $A = B + 5$ demektir; 5’i $A$’ya ekleme.',
      make: (rng) => {
        const [a, b, c, x] = until(rng, () => [int(rng, 3, 9), int(rng, 1, 12), int(rng, 1, 7), int(rng, 3, 25)], ([p, q, r, v]) => p > r + 1 && p * v - q - r * v !== 0); const d = a * x - b - c * x;
        return quiz(rng, {
          stem: `Bir sayının ${a} katının ${b} eksiği, aynı sayının ${c === 1 ? 'kendisinden' : `${c} katından`} ${Math.abs(d)} ${d > 0 ? 'fazladır' : 'eksiktir'}. Bu sayı kaçtır?`, right: x, valid: (v) => v > 0,
          wrong: [[Number.isInteger((d - b) / (a - c)) ? (d - b) / (a - c) : x + 2, '“Eksiği” karşıya geçerken artı olur.'], [Number.isInteger((b + d) / (a + c)) ? (b + d) / (a + c) : x - 1, '$x$’li terimler taraf değiştirince çıkarılır.'], [(b + d), 'Katsayıya bölmeyi unuttun.'], [x + b, 'Eksiği sayıya ekledin.']],
          solution: [`$${a}x - ${b} = ${coef(c, 'x')} ${signed(d)}$.`, `$${coef(a - c, 'x')} = ${b + d}$.`, `$x = ${x}$.`], data: { a, b, c, d },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0604', stop: 'terazi', first: 'Ağırlık yer değiştirince iki kefe arasındaki fark kaç değişir?' },
    { code: 'TYT-0607', stop: 'terazi', first: 'İki şişe eşit: $3b + f = 2b + 3f$. Ortak olanları iki taraftan at.' },
    { code: 'TYT-0617', stop: 'iki-bilinmeyen', first: 'Her içecek için bir eşitlik yaz; ortak bileşenleri çıkararak yok et.', steps: ['Kahve $k$, su $s$, süt $m$: $3s + k = 9$, $s + 3k = 15$, $3m + k = 12$.', 'İkinciyi 3 ile çarp, birinciyi çıkar: $8k = 36$, $k = 4{,}5$. Sonra $s = 1{,}5$, $m = 2{,}5$.', 'Kahvesel: $s + m + 2k = 1{,}5 + 2{,}5 + 9 = 13$ TL.'] },
    { code: 'TYT-0626', stop: 'iki-bilinmeyen', first: 'Doğru ve yanlış hesap iki denklemdir; topla ve çıkar.', steps: ['Doğru tutar $100 + 4 = 104$: $r + 30 + 3t = 104$, yani $r + 3t = 74$.', 'Yanlış hesap: $t + 30 + 3r = 100$, yani $3r + t = 70$.', 'Topla: $4(r + t) = 144$, $r + t = 36$. Çıkar: $2(t - r) = 4$, $t - r = 2$.', '$2t = 36 + 2 = 38$, $t = 19$.'] },
    { code: 'TYT-0611', first: 'Hangisinin uzun olduğu söylenmiyor: iki durumu ayrı yaz.' },
    { code: 'TYT-0603', first: 'İki cetvelin uzunluğunu birim · adet + boşluk olarak yaz ve eşitle.', steps: ['Üstteki cetvelin boyu $10 + 2 \\cdot 0{,}8 = 11{,}6$ cm.', 'Alttaki bir cetvel $6 + 2 \\cdot 0{,}2 = 6{,}4$ cm; ikincinin 0’ı $6{,}4 + 0{,}2 = 6{,}6$ cm’de.', '$11{,}6 - 6{,}6 = 5$.'] },
    { code: 'TYT-0609', first: 'Eş aralık $\\theta$, son boşluk $g$ olsun: iki eşitlik kur.', steps: ['1’den saat yönünde 8’e 7 eş aralık, 8’den 1’e son boşluk: $7\\theta + g = 360$.', '7’den 1’e saat yönünde: $\\theta + g = 150$.', 'Taraf tarafa çıkar: $6\\theta = 210$, $\\theta = 35$.', '$140 = 4 \\cdot 35$: 1’den 4 çizgi sonra 5.'] },
    { code: 'TYT-0624', first: 'Üç şeridin aynı hizadaki sayılarını eşitle, sonra sırala.', steps: ['Son sayılar: $a - 5 + 4 = a - 1$; $b + 5 + 3 - 4 - 1 = b + 3$; $c + 1 - 3 = c - 2$.', '$a - 1 = b + 3 = c - 2$.', 'Ortak değere $k$ de: $a = k + 1$, $b = k - 3$, $c = k + 2$. $b < a < c$.'] },
    { code: 'TYT-0629', first: 'Satır denklemlerini taraf tarafa çıkar; kenar boşlukları sadeleşir.', steps: ['Tablo kenarı $s$, ara $d$. Üst sırada genişlik $108 + s$.', 'Orta sıra: $66 + 2s + d = 108 + s$, $s + d = 42$.', 'Alt sırada aranan uzunluk $x$: $10 + 3s + 2d + x = 108 + s$, $x = 98 - 2(s + d)$.', '$98 - 84 = 14$ cm.'] },
  ],
};
