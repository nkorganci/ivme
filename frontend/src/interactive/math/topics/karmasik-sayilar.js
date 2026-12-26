import { coef, ek, int, pick, quiz, until } from '../make.js';

/** a + bi yazımı (KaTeX). */
export const cx = (a, b) => (b === 0 ? `${a}` : a === 0 ? coef(b, 'i') : `${a} ${b < 0 ? '-' : '+'} ${coef(Math.abs(b), 'i')}`);
export const times = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
const plus = ([a, b], [c, d]) => [a + c, b + d];
const scale = (k, [a, b]) => [k * a, k * b];
/** i^n: 1, i, −1, −i. */
export const turn = (n) => [[1, 0], [0, 1], [-1, 0], [0, -1]][((n % 4) + 4) % 4];
/** Çarpma sahnesinin çarpanları. */
export const FACTORS = [[0, 1], [-1, 0], [0, 2], [1, 1]];
/** Bölme sahnesinin soruları: z : w = q. */
export const DIVIDE = [{ z: [0, 5], w: [2, 1] }, { z: [-3, 5], w: [1, 1] }, { z: [5, 5], w: [2, -1] }];
const same = ([a, b], [c, d]) => a === c && b === d;
const solved = (s, i) => s.soru === i && same(times([s.a, s.b], DIVIDE[i].w), DIVIDE[i].z);

const opt = ([a, b]) => `$${cx(a, b)}$`;
/** Negatifse ayraç içinde yazar: 3 · (−1). */
const par = (v) => (v < 0 ? `(${v})` : `${v}`);
/** Karmaşık şıklı soru: doğru ve yanlışlar [a, b] ikilisi; eksik kalırsa işaret ve yer hataları eklenir. */
function cquiz(rng, { right, wrong, ...rest }) {
  const [a, b] = right; const more = [[a, -b], [-a, b], [b, a], [-a, -b], [a + 1, b], [a, b + 1], [a + 2, b - 1]].map((v) => [v, null]);
  return quiz(rng, { ...rest, right: opt(right), wrong: [...wrong, ...more].map(([v, note]) => [v && opt(v), note]) });
}
const zed = (rng, m = 5) => until(rng, () => [int(rng, -m, m), int(rng, -m, m)], ([a, b]) => a && b);

export default {
  id: 'karmasik-sayilar',
  scenes: {
    teker: { title: 'i ile çarptıkça dön', initial: { n: 0 } },
    duzlem: { title: 'Karmaşık düzlem', initial: { a: 3, b: 2, c: 1, d: 3, is: '+' } },
    carp: { title: 'Çarp ve döndür', initial: { a: 3, b: 1, w: 0, t: 0 }, smooth: ['t'] },
    ayna: { title: 'z ve aynadaki görüntüsü', initial: { a: 3, b: 2 } },
    bolme: { title: 'Hangi sayı z’ye götürür?', initial: { soru: 0, a: 2, b: 0 } },
  },
  stops: [
    {
      id: 'i', short: 'i ve kuvvetleri', title: 'Karesi −1 olan sayı',
      scene: 'teker', setup: { n: 0 },
      wonder: {
        say: 'Bir sayıyı $-1$ ile çarpmak, onu sıfırın öbür yanına geçirir: **180° dönüş**.',
        ask: 'Bu dönüşü iki **eşit** adımda yapan bir çarpan olsa, kaç derece döndürürdü?',
        options: ['45°', '90°', '180°'], answer: 1,
        why: 'Bu çarpanın adı $i$. Bir kez çarpınca 90°, iki kez çarpınca 180° döner: $i \\cdot i = -1$.',
      },
      mission: {
        say: 'Her $i$ çarpımı oku çeyrek tur döndürüyor.',
        goals: [{ text: '$i^n = -1$ yapan, **2’den büyük** bir $n$ bul.', done: (s) => s.n > 2 && s.n % 4 === 2 }, { text: '$n$, 20’den büyükken $i^n = -i$ olsun.', done: (s) => s.n > 20 && s.n % 4 === 3 }],
        hints: ['Dört adımda tam tur: 2’ye 4 ekle.', '4’e bölümünden kalan 3 olmalı.'],
        sample: { n: 23 },
      },
      story: [
        { say: 'Başlangıç 1. Bir kez $i$ ile çarp: 90° döndü, $i^1 = i$.', set: { n: 1 } },
        { say: 'Bir daha: 180°. $i^2 = -1$. Karesi negatif olan sayı işte bu.', set: { n: 2 } },
        { say: 'Üçüncüde $i^3 = -i$, dördüncüde tam tur: $i^4 = 1$.', set: { n: 4 } },
        { say: 'Dört adımda bir aynı yere gelir; yalnız **kalan** önemli. $27 = 4 \\cdot 6 + 3$: $i^{27} = i^3 = -i$.', set: { n: 27 } },
        { say: 'Negatif sayının karekökü de yazılır: $\\sqrt{-9} = \\sqrt{9} \\cdot \\sqrt{-1} = 3i$.', set: { n: 1 } },
      ],
      rule: '$i^2 = -1$, $i^3 = -i$, $i^4 = 1$\n\n- $i^n$ için $n$’yi 4’e böl, **kalana** bak: 0 ise 1, 1 ise $i$, 2 ise $-1$, 3 ise $-i$.\n- $a > 0$ ise $\\sqrt{-a} = \\sqrt{a}\\,i$. Önce $i$’ye çevir, sonra çarp: $\\sqrt{-4} \\cdot \\sqrt{-9} = 2i \\cdot 3i = -6$.',
      hook: { icon: '🎡', cue: '$i^{27}$ gibi büyük bir kuvvet nasıl bulunur?', line: 'Dört adım bir tur; kalan kadar dön.', means: 'Dönme dolapta dört durak var: 1, $i$, $-1$, $-i$. Kaç tur attığının önemi yok, son turda kaç durak ilerlediğine bak.' },
      check: (rng) => {
        const kind = pick(rng, ['kuvvet', 'kuvvet', 'toplam', 'kok']);
        if (kind === 'kok') {
          const [p, q] = until(rng, () => [int(rng, 2, 8), int(rng, 2, 8)], ([a, b]) => a !== b); const t = `\\sqrt{-${p * p}} \\cdot \\sqrt{-${q * q}}`;
          return quiz(rng, { stem: `$${t}$ işleminin sonucu kaçtır?`, right: -p * q, wrong: [[p * q, 'Kökler birleştirilmiş. Önce $i$’ye çevir: $i \\cdot i = -1$.'], [-(p + q), 'Çarpılacak, toplanmış.'], [p + q, null], [-(p * p * q * q), null], [-p * q - 1, null]], first: `$\\sqrt{-${p * p}} = ${p}i$ yaz.`, solution: [`$${p}i \\cdot ${q}i = ${p * q}i^2 = ${-p * q}$.`], data: { t } });
        }
        if (kind === 'toplam') {
          const [m, n, k] = until(rng, () => [int(rng, 9, 60), int(rng, 9, 60), pick(rng, [2, 3, 5])], ([a, b]) => (a - b) % 2 !== 0); const right = plus(turn(m), scale(k, turn(n))); const t = `i^{${m}} + ${k}i^{${n}}`;
          return cquiz(rng, { stem: `$${t}$ işleminin sonucu kaçtır?`, right, wrong: [[plus(turn(m), scale(-k, turn(n))), `$i^{${n}}$ için kalana bir daha bak.`], [plus(scale(-1, turn(m)), scale(k, turn(n))), `$i^{${m}}$ için kalana bir daha bak.`]], first: 'İki üssü de 4’e böl, kalana bak.', solution: [`${m} için kalan ${m % 4}: $i^{${m}} = ${cx(...turn(m))}$. ${n} için kalan ${n % 4}: $i^{${n}} = ${cx(...turn(n))}$.`, `Sonuç $${cx(...right)}$.`], data: { t } });
        }
        const n = pick(rng, [int(rng, 11, 99), int(rng, 100, 999), int(rng, 1990, 2050)]);
        return quiz(rng, { stem: `$i^{${n}}$ sayısı aşağıdakilerden hangisine eşittir?`, right: opt(turn(n)), count: 4, wrong: [1, 2, 3].map((k) => [opt(turn(n + k)), `Bu, 4’e bölümünden kalan ${(n + k) % 4} olan üsler için.`]), first: `${ek(n, 'i')} 4’e böl; son iki basamağa bakmak yeter.`, solution: [`${n} = 4 · ${Math.floor(n / 4)} + ${n % 4}, kalan ${n % 4}.`, `$i^{${n}} = i^{${n % 4}} = ${cx(...turn(n))}$.`], data: { t: `i^{${n}}` } });
      },
    },
    {
      id: 'duzlem', short: 'a + bi', title: 'Bir sayı, iki adres',
      scene: 'duzlem', setup: { a: 3, b: 2, c: 1, d: 3, is: '+' },
      wonder: {
        say: '$3 + 2i$: 3 sağa, 2 yukarı. $i$’nin yönü gerçek sayı doğrusuna **dik**.',
        ask: '$3 + 2i$ ile $2 + 3i$ aynı sayı mıdır?',
        options: ['Evet, ikisi de 5 eder', 'Hayır, farklı noktalardır', 'Evet, sıra önemli değildir'], answer: 1,
        why: 'Gerçek ve sanal kısım toplanıp tek sayı olmaz. İki karmaşık sayı, iki kısmı da **ayrı ayrı** eşitse eşittir.',
      },
      mission: {
        say: 'Mavi $z$, kırmızı $w$. Noktaları sürükle.',
        goals: [{ text: '$z + w$ yalnız **sanal** olsun: gerçek kısmı 0.', done: (s) => s.is === '+' && s.a + s.c === 0 && s.b + s.d !== 0 }, { text: '$z - w$ yalnız **gerçek** olsun: sanal kısmı 0.', done: (s) => s.is === '-' && s.b === s.d && s.a !== s.c }],
        hints: ['Gerçek kısımlar birbirinin ters işaretlisi olmalı.', '“Çıkar”ı seç; iki nokta aynı yükseklikte olmalı.'],
        sample: { a: 3, b: 2, c: -1, d: 2, is: '-' },
      },
      story: [
        { say: '$z = 3 + 2i$: gerçek kısmı 3, sanal kısmı 2.', set: { a: 3, b: 2, c: 1, d: 3, is: '+' } },
        { say: 'Toplarken aynı yöndekiler toplanır: $(3 + 1) + (2 + 3)i = 4 + 5i$.', set: {} },
        { say: 'Resimde: $z$’nin ucundan $w$ kadar yürü. Vardığın yer $z + w$.', set: {} },
        { say: 'Çıkarırken $w$’nin **iki** kısmı da işaret değiştirir: $z - w = 2 - i$.', set: { is: '-' } },
        { say: 'Eşitlik iki denklem demektir: $x + yi = 4 + 5i$ ise $x = 4$ **ve** $y = 5$.', set: { is: '+' } },
      ],
      rule: '$z = a + bi$ için $\\operatorname{Re}(z) = a$, $\\operatorname{Im}(z) = b$. Sanal kısım $b$’dir, $bi$ değil.\n\n- Gerçekler kendi arasında, sanallar kendi arasında toplanır.\n- $a + bi = c + di$ ise $a = c$ ve $b = d$.',
      hook: { icon: '🗺️', cue: 'İki karmaşık sayı ne zaman eşittir?', line: 'Sağa kaç, yukarı kaç: iki adres de tutmalı.', means: 'Karmaşık sayı haritadaki bir noktadır. Aynı yerde olmak için hem doğu-batı hem kuzey-güney adresi aynı olmalıdır.' },
      check: (rng) => {
        const kind = pick(rng, ['esit', 'islem', 'islem', 'saf']);
        if (kind === 'esit') {
          const [x, y, p, r] = until(rng, () => [int(rng, -6, 9), int(rng, -6, 9), int(rng, 1, 7), int(rng, 1, 7)], ([a, b, c, d]) => a && b && b - d !== 0 && a + c !== 0); const eq = [x + p, y - r];
          return quiz(rng, { stem: `$x$ ve $y$ gerçel sayılar olmak üzere, $(x + ${p}) + (y - ${r})i = ${cx(...eq)}$ olduğuna göre $x + y$ kaçtır?`, right: x + y, wrong: [[eq[0] + eq[1], 'Bu, sağ taraftaki iki kısmın toplamı; $x$ ve $y$’yi ayrı bul.'], [x - y, null], [x + y + p, null], [x + y - r, null], [x * y, 'Çarpım değil, toplam soruluyor.']], first: 'Gerçek kısımları ve sanal kısımları ayrı eşitle.', solution: [`$x + ${p} = ${eq[0]}$, $x = ${x}$.`, `$y - ${r} = ${eq[1]}$, $y = ${y}$. Toplam $${x + y}$.`], data: { kind, p, r, eq } });
        }
        if (kind === 'saf') {
          const [p, r] = until(rng, () => [int(rng, 1, 8), int(rng, 1, 8)], ([a, b]) => a !== b); const im = rng() < 0.5; const right = im ? p + r : -r - p;
          return quiz(rng, { stem: `$m$ gerçel sayı olmak üzere, $z = (m - ${p}) + (m + ${r})i$ sayısının ${im ? '**gerçek kısmı** 0 olduğuna göre, sanal kısmı' : '**sanal kısmı** 0 olduğuna göre, $z$'} kaçtır?`, right, wrong: [[im ? p : -r, 'Bu, $m$ değeri.'], [im ? r - p : p - r, 'İşaretleri yeniden kontrol et.'], [-right, null], [im ? r : p, null], [right + 1, null]], first: im ? `$m - ${p} = 0$.` : `$m + ${r} = 0$.`, solution: [`$m = ${im ? p : -r}$.`, im ? `Sanal kısım $${p} + ${r} = ${right}$.` : `$z = ${-r} - ${p} = ${right}$.`], data: { kind, p, r, im } });
        }
        const [z, w, k, m] = [zed(rng), zed(rng), pick(rng, [1, 2, 3]), pick(rng, [-3, -2, -1, 1, 2])]; const right = plus(scale(k, z), scale(m, w)); const t = `${coef(k, 'z')} ${m < 0 ? '-' : '+'} ${coef(Math.abs(m), 'w')}`;
        return cquiz(rng, { stem: `$z = ${cx(...z)}$ ve $w = ${cx(...w)}$ olduğuna göre, $${t}$ kaçtır?`, right, wrong: [[m < 0 ? [k * z[0] + m * w[0], k * z[1] - m * w[1]] : plus(z, w), m < 0 ? 'Eksi, sanal kısma da dağılır.' : null], [k > 1 ? plus([k * z[0], z[1]], scale(m, w)) : null, `${k} ile çarpma sanal kısma da dağılır.`], [plus(scale(k, z), scale(-m, w)), null]], first: 'Gerçekler ayrı, sanallar ayrı.', solution: ['Gerçek', 'Sanal'].map((ad, i) => `${ad} kısım: $${k} \\cdot ${par(z[i])} + ${par(m)} \\cdot ${par(w[i])} = ${right[i]}$.`), data: { kind, z: cx(...z), w: cx(...w), t } });
      },
    },
    {
      id: 'carpma', short: 'Çarpma', title: 'Çarpmak, döndürmektir',
      scene: 'carp', setup: { a: 3, b: 1, w: 0, t: 0 },
      wonder: {
        say: '$z = 3 + i$ noktası $i$ ile çarpılacak.',
        ask: 'Nokta nereye gider?',
        options: ['$1 + 3i$: kısımlar yer değiştirir', '$-1 + 3i$: 90° döner', '$3 + 2i$: bir birim yukarı çıkar'], answer: 1,
        why: '$i(3 + i) = 3i + i^2 = -1 + 3i$. Sağa giden 3 birim yukarı döndü, yukarı giden 1 birim sola döndü.',
      },
      mission: {
        say: 'Önce $z$’yi yerleştir, sonra “Çarp”a bas.',
        goals: [{ text: '$i \\cdot z = -2 + 3i$ olacak $z$’yi bul ve çarp.', done: (s) => s.w === 0 && s.t === 1 && s.a === 3 && s.b === 2 }, { text: '$(1 + i) \\cdot z = 4i$ olacak $z$’yi bul ve çarp.', done: (s) => s.w === 3 && s.t === 1 && s.a === 2 && s.b === 2 }],
        hints: ['Dönmeden önceki yeri düşün: yukarı olan sağdan geldi.', '$z$ ile 90° dönmüşünün toplamı tam yukarı bakmalı.'],
        sample: { a: 2, b: 2, w: 3, t: 1 },
      },
      story: [
        { say: '$z = 3 + i$: 3 sağa, 1 yukarı.', set: { a: 3, b: 1, w: 0, t: 0 } },
        { say: '$i$ ile çarp. 3 sağa giden parça $3i$ oldu: **yukarı**. Yukarı giden $i$ parçası $i^2 = -1$ oldu: **sola**.', set: { t: 1 } },
        { say: '$-1$ ile çarpmak, iki kez $i$ ile çarpmaktır: 180°.', set: { w: 1 } },
        { say: '$1 + i$ ile çarp: $z$’nin kendisi **artı** 90° dönmüş hâli. $(3 + i) + (-1 + 3i) = 2 + 4i$.', set: { w: 3 } },
        { say: 'Cebirle de aynı: $(3 + i)(1 + i) = 3 + 3i + i + i^2 = 2 + 4i$. Dört çarpım, sonra $i^2 = -1$.', set: {} },
      ],
      rule: '$(a + bi)(c + di) = (ac - bd) + (ad + bc)i$\n\nFormül gerekmez: dört çarpımı yap, $i^2$ yerine $-1$ yaz.\n\n- $i$ ile çarpmak 90° döndürür.\n- $(1 + i)^2 = 2i$ ve $(1 - i)^2 = -2i$',
      hook: { icon: '🔄', cue: '$i$ ile çarpmak neden 90° döndürür?', line: 'Sağa giden yukarı, yukarı giden sola.', means: '$i \\cdot a = ai$: sağa olan yukarı döner. $i \\cdot bi = -b$: yukarı olan sola döner. İki parça da çeyrek tur attığı için bütün sayı döner.' },
      check: (rng) => {
        const kind = pick(rng, ['carp', 'carp', 'kare', 'i']);
        if (kind === 'i') {
          const z = zed(rng, 7); const s = rng() < 0.5 ? 1 : -1; const right = times([0, s], z);
          return cquiz(rng, { stem: `$${s < 0 ? '-' : ''}i \\cdot (${cx(...z)})$ işleminin sonucu kaçtır?`, right, wrong: [[[s * z[1], s * z[0]], '$i^2$ yerine 1 yazılmış; $-1$ olmalı.'], [scale(-1, right), null], [z, 'Çarpma yapılmamış.']], first: 'Dağıt, sonra $i^2 = -1$ yaz.', solution: [`$${cx(0, s * z[0])} ${s * z[1] < 0 ? '-' : '+'} ${coef(Math.abs(z[1]), 'i^2')} = ${cx(...right)}$.`], data: { t: `${s < 0 ? '-' : ''}i \\cdot (${cx(...z)})` } });
        }
        const z = zed(rng); const w = kind === 'kare' ? z : until(rng, () => zed(rng), (v) => !same(v, z)); const [a, b] = z; const [c, d] = w; const right = times(z, w); const t = kind === 'kare' ? `(${cx(a, b)})^2` : `(${cx(a, b)}) \\cdot (${cx(c, d)})`;
        return cquiz(rng, {
          stem: `$${t}$ işleminin sonucu kaçtır?`, right, wrong: [[[a * c + b * d, a * d + b * c], '$i^2$ yerine 1 yazılmış; $-1$ olmalı.'], [[a * c, b * d], kind === 'kare' ? 'Kare toplama dağılmaz; ortadaki $2ab$ terimi unutulmuş.' : 'Dört çarpım var; yalnız ikisi yapılmış.'], [[a * c - b * d, a * d - b * c], null]],
          first: 'Dört çarpımı yap, $i^2$ yerine $-1$ yaz.', solution: [`Gerçek kısım: $${a * c} - ${par(b * d)} = ${right[0]}$.`, `Sanal kısım: $${a * d} + ${par(b * c)} = ${right[1]}$.`], data: { t },
        });
      },
    },
    {
      id: 'eslenik', short: 'Eşlenik', title: 'Aynadaki görüntüyle çarp',
      scene: 'ayna', setup: { a: 3, b: 2 },
      wonder: {
        say: '$z = 3 + 2i$ ile aynadaki görüntüsü $\\bar{z} = 3 - 2i$ çarpılıyor.',
        ask: 'Sonuç hangisidir?',
        options: ['$9 - 4 = 5$', '$9 + 4 = 13$', 'İçinde $i$ olan bir sayı'], answer: 1,
        why: '$(3 + 2i)(3 - 2i) = 9 - 4i^2 = 9 + 4 = 13$. $i$’ler götürüldü, kareler **toplandı**.',
      },
      mission: {
        say: 'Mavi noktayı sürükle; ayna, gerçek eksen.',
        goals: [{ text: '$z \\cdot \\bar{z} = 25$ olan, eksenlerin **üstünde olmayan** bir $z$ bul.', done: (s) => s.a * s.b !== 0 && s.a ** 2 + s.b ** 2 === 25 }, { text: '$z + \\bar{z} = -4$ ve $z \\cdot \\bar{z} = 13$ olsun.', done: (s) => s.a === -2 && Math.abs(s.b) === 3 }],
        hints: ['Kareleri toplamı 25 olan iki tam sayı: 3 ve ?', 'Toplam yalnız gerçek kısmı verir: $2a = -4$.'],
        sample: { a: -2, b: 3 },
      },
      story: [
        { say: 'Eşlenik, gerçek eksene göre simetriktir: yalnız **sanal** kısım işaret değiştirir.', set: { a: 3, b: 2 } },
        { say: 'Topla: yukarı ile aşağı birbirini götürür, geriye $2 \\cdot 3 = 6$ kalır.', set: {} },
        { say: 'Çarp: $9 - 6i + 6i - 4i^2 = 9 + 4 = 13$. Sonuç hep gerçek ve pozitif.', set: {} },
        { say: '$z = -1 + 4i$: toplam $-2$, çarpım $1 + 16 = 17$.', set: { a: -1, b: 4 } },
        { say: '$\\Delta < 0$ olan denklemin kökleri de eşlenik çifttir: $x^2 - 6x + 13 = 0$ için $3 \\pm 2i$. Toplam 6, çarpım 13.', set: { a: 3, b: 2 } },
      ],
      rule: '$z = a + bi$ ise $\\bar{z} = a - bi$.\n\n- $z + \\bar{z} = 2a$\n- $z \\cdot \\bar{z} = a^2 + b^2$ (arada **artı** var)\n- Gerçel katsayılı ikinci dereceden denklemin bir kökü $p + qi$ ise öbürü $p - qi$’dir.',
      hook: { icon: '🪞', cue: '$z \\cdot \\bar{z}$ neden hep gerçek ve pozitiftir?', line: 'Aynasıyla çarp: i’ler gider, kareler toplanır.', means: 'Aynadaki görüntüde yalnız yukarı-aşağı değişir. Çarpınca sanal parçalar birbirini götürür; $-(bi)^2 = +b^2$ olduğu için kareler toplanır.' },
      check: (rng) => {
        const kind = pick(rng, ['carpim', 'bul', 'kok']); const [a, b] = zed(rng, 6);
        if (kind === 'carpim') {
          return quiz(rng, { stem: `$z = ${cx(a, b)}$ olduğuna göre $z \\cdot \\bar{z}$ kaçtır?`, right: a * a + b * b, wrong: [[a * a - b * b, '$-(bi)^2 = +b^2$; kareler toplanır.'], [2 * a, 'Bu, $z + \\bar{z}$.'], [(a + b) ** 2, 'Önce toplayıp kare almak olmaz.'], [Math.abs(a) + Math.abs(b), 'Kareler toplanmalı.']], first: '$z \\cdot \\bar{z} = a^2 + b^2$.', solution: [`$${par(a)}^2 + ${par(b)}^2 = ${a * a} + ${b * b} = ${a * a + b * b}$.`], data: { kind, z: cx(a, b) } });
        }
        if (kind === 'bul') {
          const p = Math.abs(b); return cquiz(rng, { stem: `Sanal kısmı **pozitif** olan bir $z$ karmaşık sayısı için $z + \\bar{z} = ${2 * a}$ ve $z \\cdot \\bar{z} = ${a * a + b * b}$ olduğuna göre, $z$ kaçtır?`, right: [a, p], wrong: [[[2 * a, p], '$z + \\bar{z}$, gerçek kısmın 2 katıdır.'], [[a, a * a + b * b], '$a^2 + b^2$ verilmiş; $a^2$’yi çıkarıp kökünü al.'], [[a, b * b], 'Kökünü almayı unuttun.'], [[a, -p], 'Sanal kısım pozitif olmalı.']], first: '$z = x + yi$ yaz: $2x$ ve $x^2 + y^2$ biliniyor.', solution: [`$2x = ${2 * a}$, $x = ${a}$.`, `$y^2 = ${a * a + b * b} - ${a * a} = ${b * b}$, $y = ${p}$.`], data: { kind, S: 2 * a, P: a * a + b * b } });
        }
        const [B, C] = [-2 * a, a * a + b * b];
        return quiz(rng, { stem: `$b$ ve $c$ gerçel sayılar olmak üzere, $x^2 + bx + c = 0$ denkleminin bir kökü $${cx(a, b)}$ olduğuna göre $b + c$ kaçtır?`, right: B + C, wrong: [[C - B, 'Kökler toplamı $-b$’dir.'], [B + a * a - b * b, 'Kökler çarpımı $p^2 + q^2$’dir.'], [C, 'Bu yalnız $c$.'], [B, 'Bu yalnız $b$.']], first: `Öbür kök eşleniği: $${cx(a, -b)}$.`, solution: [`Toplam $${2 * a} = -b$, $b = ${B}$.`, `Çarpım $c = ${a * a} + ${b * b} = ${C}$. $b + c = ${B + C}$.`], data: { kind, z: cx(a, b) } });
      },
    },
    {
      id: 'bolme', short: 'Bölme', title: 'Paydayı aynasıyla temizle',
      scene: 'bolme', setup: { soru: 0, a: 2, b: 0 },
      wonder: {
        say: '$\\dfrac{5i}{2 + i}$ sayısı $a + bi$ biçiminde yazılacak; paydada $i$ kalmamalı.',
        ask: 'Pay ve payda hangi sayıyla çarpılmalı?',
        options: ['$i$', '$2 + i$', '$2 - i$'], answer: 2,
        why: '$(2 + i)(2 - i) = 4 + 1 = 5$: payda gerçek oldu. $2 + i$ ile çarpsaydık paydada $3 + 4i$ kalırdı.',
      },
      mission: {
        say: 'Bölme sorusu şudur: hangi $q$, $w$ ile çarpılınca $z$ halkasına varır? $q$’yu sürükle.',
        goals: [{ text: '$\\dfrac{5i}{2 + i}$ sonucunu bul.', done: (s) => solved(s, 0) }, { text: '$\\dfrac{-3 + 5i}{1 + i}$ sonucunu bul.', done: (s) => solved(s, 1) }],
        hints: ['Paydayı $2 - i$ ile genişlet: $\\dfrac{5i(2 - i)}{5}$.', 'Paydayı $1 - i$ ile genişlet; payda 2 olur.'],
        sample: { soru: 1, a: 1, b: 4 },
      },
      story: [
        { say: 'Soru: hangi $q$ için $q \\cdot (2 + i) = 5i$ olur?', set: { soru: 0, a: 2, b: 0 } },
        { say: 'Aramadan bul: paydanın eşleniğiyle genişlet. $\\dfrac{5i}{2 + i} \\cdot \\dfrac{2 - i}{2 - i}$', set: {} },
        { say: 'Alt taraf $(2 + i)(2 - i) = 5$, üst taraf $5i(2 - i) = 10i - 5i^2 = 5 + 10i$.', set: {} },
        { say: 'İki kısmı da 5’e böl: $q = 1 + 2i$. Yeşil nokta halkaya oturdu.', set: { a: 1, b: 2 } },
        { say: '$i$’ye bölmek de aynı iş: $\\dfrac{1}{i} = \\dfrac{-i}{i \\cdot (-i)} = -i$, yani 90° **geri** dönmek.', set: {} },
      ],
      rule: '$\\dfrac{z}{w} = \\dfrac{z \\cdot \\bar{w}}{w \\cdot \\bar{w}}$\n\n1. Pay ve paydayı **paydanın eşleniğiyle** çarp.\n2. Payda $c^2 + d^2$ olur.\n3. Payı aç, $i^2 = -1$ yaz, iki kısmı da böl.\n\n$\\dfrac{1}{i} = -i$',
      hook: { icon: '🧼', cue: 'Paydadaki $i$ nasıl yok edilir?', line: 'Paydayı aynasıyla yıka.', means: 'Bir sayı aynadaki görüntüsüyle çarpılınca gerçek olur. Paydayı eşleniğiyle çarparsan $i$ temizlenir; değer değişmesin diye payı da çarparsın.' },
      check: (rng) => {
        if (rng() < 0.25) {
          const z = zed(rng, 8); const right = times(z, [0, -1]); const t = `\\dfrac{${cx(...z)}}{i}`;
          return cquiz(rng, { stem: `$${t}$ işleminin sonucu kaçtır?`, right, wrong: [[times(z, [0, 1]), '$\\dfrac{1}{i} = -i$; $i$ ile çarpılmış.'], [z, null], [[z[1], z[0]], 'Bir işaret atlanmış.']], first: 'Pay ve paydayı $-i$ ile çarp.', solution: ['Payda $i \\cdot (-i) = 1$ olur.', `$(${cx(...z)}) \\cdot (-i) = ${cx(...right)}$.`], data: { t } });
        }
        const [q, w] = until(rng, () => [zed(rng, 4), zed(rng, 3)], ([, v]) => Math.abs(v[0]) + Math.abs(v[1]) > 1 && v[0] > 0); const z = times(q, w); const N = w[0] ** 2 + w[1] ** 2; const t = `\\dfrac{${cx(...z)}}{${cx(...w)}}`;
        return cquiz(rng, {
          stem: `$${t}$ işleminin sonucu kaçtır?`, right: q, wrong: [[scale(N, q), `Payda ${N}; bölmeyi unuttun.`], [z[0] % w[0] === 0 && z[1] % w[1] === 0 ? [z[0] / w[0], z[1] / w[1]] : null, 'Kısımlar ayrı ayrı bölünmez.'], [[q[0], -q[1]], 'Eşlenikle çarparken işaret atlanmış.']],
          first: `Paydanın eşleniği $${cx(w[0], -w[1])}$ ile genişlet.`, solution: [`Payda: $${w[0] ** 2} + ${w[1] ** 2} = ${N}$.`, `Pay: $(${cx(...z)})(${cx(w[0], -w[1])}) = ${cx(...scale(N, q))}$. Sonuç $${cx(...q)}$.`], data: { t },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'kuvvet-toplam', title: 'Ardışık kuvvetlerin toplamı', exam: 'AYT',
      see: '“$i + i^2 + i^3 + \\cdots + i^{50}$ toplamı kaçtır?”',
      move: 'Ardışık dört kuvvetin toplamı 0: $i - 1 - i + 1 = 0$. Dörtlüleri sil, artanları topla.',
      trap: 'Artan terimlerin hangileri olduğunu karıştırmak: baştan $n$ : 4’ün kalanı kadar terim kalır.',
      make: (rng) => {
        const [m, n] = until(rng, () => [pick(rng, [1, 1, int(rng, 2, 12)]), int(rng, 21, 99)], ([a, b]) => b - a > 12); const count = n - m + 1; const r = count % 4; let right = [0, 0]; for (let k = 0; k < r; k += 1) right = plus(right, turn(m + k)); const t = `i^{${m}} + i^{${m + 1}} + i^{${m + 2}} + \\cdots + i^{${n}}`.replace('i^{1}', 'i');
        const pool = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [-1, 1], [1, 1], [1, -1], [-1, -1]].filter((v) => !same(v, right));
        return cquiz(rng, { stem: `$${t}$ toplamı kaçtır?`, right, wrong: [[r ? [0, 0] : turn(m), r ? `${count} terim var; dörderli gruplandıktan sonra ${r} terim artar.` : 'Terim sayısı 4’ün katı; artan yok.'], [turn(n), 'Bu yalnız son terim.'], ...pool.map((v) => [v, null])], first: `Terim sayısı: $${n} - ${m} + 1 = ${count}$.`, solution: [`${count} = 4 · ${Math.floor(count / 4)} + ${r}; dörtlüler 0 eder.`, r ? `Artan ${r} terim: $${Array.from({ length: r }, (_, k) => (m + k === 1 ? 'i' : `i^{${m + k}}`)).join(' + ')} = ${cx(...right)}$.` : 'Artan terim yok: 0.'], data: { m, n } });
      },
    },
    {
      id: 'gercel-sanal', title: 'Sonuç gerçel ya da sanal olsun', exam: 'AYT',
      see: '“$a$ gerçel sayı, $\\dfrac{1 - ai}{a - i} = i$ olduğuna göre $a$ kaçtır?”',
      move: 'Çarp, $a + bi$ biçimine getir, istenmeyen kısmı 0’a eşitle.',
      trap: 'Sanal kısmı ararken $i^2$’den gelen işareti unutmak.',
      make: (rng) => {
        const kind = pick(rng, ['gercel', 'sanal', 'bolum']); const [b, c, d] = until(rng, () => [int(rng, -6, 6), int(rng, 1, 5), int(rng, -5, 5)], ([x, y, z]) => x && z && (kind === 'sanal' ? (x * z) % y === 0 : (x * y) % z === 0)); const right = kind === 'gercel' ? (-b * c) / d : kind === 'sanal' ? (b * d) / c : (b * c) / d; const w = cx(c, d); const left = `a ${b < 0 ? '-' : '+'} ${coef(Math.abs(b), 'i')}`; const t = kind === 'bolum' ? `\\dfrac{${left}}{${w}}` : `(${left}) \\cdot (${w})`;
        const im = (v) => (v < 0 ? `- ${-v}` : `+ ${v}`);
        return quiz(rng, {
          stem: `$a$ gerçel sayı olmak üzere, $${t}$ sayısının ${kind === 'sanal' ? '**gerçek kısmı** 0' : '**sanal kısmı** 0'} olduğuna göre $a$ kaçtır?`, right,
          wrong: [[-right, 'İşareti yeniden kontrol et; $i^2 = -1$.'], [kind === 'sanal' ? ((-b * c) % d === 0 ? (-b * c) / d : null) : (b * d) % c === 0 ? (b * d) / c : null, `Bu değer öbür kısmı 0 yapar.`], [b, null], [right + c, null], [right - 1, null]],
          first: kind === 'bolum' ? `Paydanın eşleniği $${cx(c, -d)}$ ile çarp; payda işareti etkilemez.` : 'Dört çarpımı yap.',
          solution: kind === 'sanal' ? [`Gerçek kısım: $${coef(c, 'a')} ${im(-b * d)}$.`, `$${coef(c, 'a')} = ${b * d}$, $a = ${right}$.`] : [`Sanal kısım: $${coef(kind === 'bolum' ? -d : d, 'a')} ${im(b * c)}$${kind === 'bolum' ? ' (payda 0 değil)' : ''}.`, `Bu 0 olmalı: $a = ${right}$.`], data: { kind, t },
        });
      },
    },
    {
      id: 'eslenik-carpim', title: 'Gizli eşlenik çarpımı', exam: 'AYT',
      see: '“$\\dfrac{(4 - 2i) \\cdot (6 + 3i)}{(1 - i) \\cdot (1 + i)}$ işleminin sonucu kaçtır?”',
      move: 'Ortak çarpanları dışarı al; $(2 - i)(2 + i) = 5$ gibi eşlenik çiftleri gör.',
      trap: 'Dört çarpımı tek tek yapıp işlem hatası yapmak.',
      make: (rng) => {
        const [a, b, k, m, c, d] = until(rng, () => [int(rng, 1, 4), int(rng, 1, 4), int(rng, 1, 4), int(rng, 1, 4), int(rng, 1, 2), int(rng, 1, 3)], ([x, y, p, q, r, s]) => x !== y && k0(x, y) && p * q > 1 && (p * q * (x * x + y * y)) % (r * r + s * s) === 0 && p * q * (x * x + y * y) !== r * r + s * s); const [A, C] = [a * a + b * b, c * c + d * d]; const right = (k * m * A) / C; const t = `\\dfrac{(${cx(k * a, -k * b)}) \\cdot (${cx(m * a, m * b)})}{(${cx(c, -d)}) \\cdot (${cx(c, d)})}`;
        return quiz(rng, {
          stem: `$${t}$ işleminin sonucu kaçtır?`, right, valid: (v) => v > 0,
          wrong: [[k * m * A, `Payda ${C}; bölmeyi unuttun.`], [A % C === 0 ? A / C : null, 'Ortak çarpanlar unutulmuş.'], [c * c !== d * d && (k * m * A) % Math.abs(c * c - d * d) === 0 ? (k * m * A) / Math.abs(c * c - d * d) : null, 'Paydada kareler toplanır, çıkarılmaz.'], [right + C, null], [right * 2, null], [right + 1, null]],
          first: k > 1 || m > 1 ? 'Paydaki ortak çarpanları dışarı al.' : 'Eşlenik çiftleri gör.', solution: [`Pay: $${k} \\cdot ${m} \\cdot (${cx(a, -b)})(${cx(a, b)}) = ${k * m} \\cdot ${A} = ${k * m * A}$.`, `Payda: $${c * c} + ${d * d} = ${C}$. Sonuç $${right}$.`], data: { t },
        });
      },
    },
    {
      id: 'z-bul', title: 'z ile eşleniği aynı denklemde', exam: 'AYT',
      see: '“$2z + \\bar{z} = 9 - 4i$ eşitliğini sağlayan $z$ karmaşık sayısı…”',
      move: '$z = x + yi$, $\\bar{z} = x - yi$ yaz; gerçekleri ve sanalları ayrı eşitle.',
      trap: '$z$’yi tek bilinmeyen gibi çözmek: $3z = 9 - 4i$ yanlıştır.',
      make: (rng) => {
        const z = zed(rng); const [p, q] = until(rng, () => [int(rng, 2, 5), pick(rng, [-3, -2, -1, 1, 2, 3])], ([a, b]) => Math.abs(a) !== Math.abs(b)); const R = [(p + q) * z[0], (p - q) * z[1]]; const t = `${p}z ${q < 0 ? '-' : '+'} ${coef(Math.abs(q), '\\bar{z}')}`;
        return cquiz(rng, {
          stem: `$${t} = ${cx(...R)}$ eşitliğini sağlayan $z$ karmaşık sayısı kaçtır?`, right: z, wrong: [[R[1] % (p + q) === 0 ? [z[0], R[1] / (p + q)] : null, `Sanal kısmın katsayısı $${p} ${q < 0 ? '+' : '-'} ${Math.abs(q)}$ olur.`], [[z[0], -z[1]], 'Bu, $\\bar{z}$.'], [R, null]],
          first: '$z = x + yi$ yaz.', solution: [[p + q, 'x', 'Gerçek'], [p - q, 'y', 'Sanal']].map(([k, ad, kisim], i) => `${kisim} kısım: ${k === 1 ? '' : `$${coef(k, ad)} = ${R[i]}$, `}$${ad} = ${z[i]}$.`), data: { p, q, R },
        });
      },
    },
    {
      id: 'kare-kisayol', title: '(1 + i)’nin kuvvetleri', exam: 'AYT',
      see: '“$(1 + i)^{10}$ sayısı kaçtır?”',
      move: 'Önce karesini al: $(1 + i)^2 = 2i$. Üssü ikiye böl: $(2i)^5 = 32i^5 = 32i$.',
      trap: '$(1 + i)^{10} = 1 + i^{10}$ sanmak.',
      make: (rng) => {
        const kind = pick(rng, ['arti', 'eksi', 'arti', 'bolum']);
        if (kind === 'bolum') {
          const n = int(rng, 5, 60); const right = turn(n); const t = `\\left(\\dfrac{1 + i}{1 - i}\\right)^{${n}}`;
          return cquiz(rng, { stem: `$${t}$ sayısı kaçtır?`, right, wrong: [1, 2, 3].map((k) => [turn(n + k), 'Kalana bir daha bak.']), first: 'Önce parantezin içini sadeleştir.', solution: ['$\\dfrac{1 + i}{1 - i} = \\dfrac{(1 + i)^2}{2} = \\dfrac{2i}{2} = i$.', `$i^{${n}}$: kalan ${n % 4}, sonuç $${cx(...right)}$.`], data: { t } });
        }
        const s = kind === 'arti' ? 1 : -1; const k = int(rng, 2, 9); const n = 2 * k; const v = 2 ** k; const unit = s === 1 ? turn(k) : turn(3 * k); const right = scale(v, unit); const t = `(1 ${s === 1 ? '+' : '-'} i)^{${n}}`;
        return cquiz(rng, {
          stem: `$${t}$ sayısı kaçtır?`, right, wrong: [[scale(-1, right), 'İşaret: $i$’nin kuvvetine bak.'], [times(right, [0, 1]), `$i^{${k}}$ için kalana bir daha bak.`], [plus([1, 0], turn(n)), 'Üs toplama dağılmaz.'], [scale(2, unit), `2’nin de ${k}. kuvveti alınır.`], [times(right, [0, -1]), null]],
          first: `$(1 ${s === 1 ? '+' : '-'} i)^2 = ${s === 1 ? '' : '-'}2i$.`, solution: [`$(${s === 1 ? '' : '-'}2i)^{${k}} = ${s === -1 && k % 2 ? '-' : ''}${v} \\cdot i^{${k}}$.`, `$i^{${k}} = ${cx(...turn(k))}$; sonuç $${cx(...right)}$.`], data: { t },
        });
      },
    },
  ],
  real: [
    { code: '2020-AYT-MAT-10', stop: 'carpma', first: 'Payda $(1 - i)(1 + i) = 2$; paydaki üç çarpanı sırayla çarp.', steps: ['$(2 - i)(2 - 4i) = 4 - 8i - 2i + 4i^2 = -10i$.', '$i \\cdot (-10i) = -10i^2 = 10$.', '$10 : 2 = 5$.'] },
    { code: '2019-AYT-MAT-01', stop: 'eslenik', first: 'Ortak çarpanları dışarı al; eşlenik çiftleri çıkar.', steps: ['$(4 - 2i)(6 + 3i) = 2 \\cdot 3 \\cdot (2 - i)(2 + i) = 6 \\cdot 5 = 30$.', '$(1 - i)(1 + i) = 2$.', '$30 : 2 = 15$.'] },
    { code: '2020-AYT-MAT-11', stop: 'eslenik', first: 'İki yanı $z$ ile çarp: $z \\cdot \\bar{z}$ gerçek olur.', steps: ['$6 + 2i = z \\cdot \\bar{z} + iz$. $z = x + yi$ için $z \\cdot \\bar{z} = x^2 + y^2$ ve $iz = -y + xi$.', 'Sanal kısımlar: $x = 2$. Gerçek kısımlar: $4 + y^2 - y = 6$, buradan $y = 2$ ya da $y = -1$.', '$z$ sayıları $2 + 2i$ ve $2 - i$; toplam $4 + i$.'] },
    { code: '2018-AYT-MAT-01', stop: 'bolme', first: 'Paydayı karşıya çarpım olarak geçir.', steps: ['$1 - ai = i(a - i) = ai - i^2 = ai + 1$.', '$1 - ai = 1 + ai$: $2ai = 0$, $a = 0$.'] },
  ],
};

/** Eşlenik çarpımında çarpan ortaklığı kalmasın: 2 + 4i yerine 1 + 2i. */
function k0(x, y) { let [a, b] = [x, y]; while (b) [a, b] = [b, a % b]; return a === 1; }
