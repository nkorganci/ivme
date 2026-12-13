import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { clamp, fmt, q, rgbCss, sample, waveColor, waveRGB } from '../labkit.jsx';

const MODES = [{ value: 'cift', label: 'Çift yarık (Young)' }, { value: 'tek', label: 'Tek yarık' }];
const MEDIA = [{ value: 1, label: 'Hava (n = 1)' }, { value: 1.33, label: 'Su (n ≈ 1,33)' }, { value: 1.5, label: 'Cam yağı (n = 1,5)' }];
const Y = 20; // ekranda ±20 mm
const ELL = 0.2; // kaynak–yarık uzaklığı (m)
const WHITE = Array.from({ length: 16 }, (_, i) => 400 + i * 20);
const sinc2 = (u) => (Math.abs(u) < 1e-9 ? 1 : (Math.sin(u) / u) ** 2);

/** y (mm) noktasında bağıl şiddet. λ nm, d ve a mm, L m. */
function intensity(s, y, nm) {
  const lam = (nm / s.n) * 1e-6; // mm
  const Lmm = s.L * 1000;
  if (s.mode === 'tek') return sinc2((Math.PI * s.a * y) / (lam * Lmm));
  const y0 = -(s.L / ELL) * s.shift; // merkez aydınlığın yeri (mm)
  const two = Math.cos((Math.PI * s.d * (y - y0)) / (lam * Lmm)) ** 2;
  return s.envelope ? two * sinc2((Math.PI * (s.d / 4) * (y - y0)) / (lam * Lmm)) : two;
}

function screenStrip(s) {
  const n = 320; const out = [];
  for (let i = 0; i < n; i += 1) {
    const y = -Y + ((i + 0.5) * 2 * Y) / n;
    let rgb;
    if (s.white) {
      const sum = [0, 0, 0];
      WHITE.forEach((nm) => { const I = intensity(s, y, nm); const c = waveRGB(nm); for (let k = 0; k < 3; k += 1) sum[k] += (I * c[k]) / (WHITE.length / 3.2); });
      rgb = sum;
    } else { const I = intensity(s, y, s.nm); rgb = waveRGB(s.nm).map((v) => v * I); }
    out.push({ type: 'rect', x: y - Y / n, y: 0, w: (2 * Y) / n + 0.02, h: 1, color: rgbCss(rgb), opacity: 1 });
  }
  return out;
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const lamMM = (s.nm / s.n) * 1e-6; const Lmm = s.L * 1000;
  const dx = s.mode === 'cift' ? (lamMM * Lmm) / s.d : (lamMM * Lmm) / s.a; // aralık (mm)
  const y0 = s.mode === 'cift' ? -(s.L / ELL) * s.shift : 0;
  const color = s.white ? 'var(--ink)' : waveColor(s.nm);
  // Düzenek (şematik): kaynak x = −3, yarıklar x = 0, ekran x = 10; ekranda y_mm/4
  const sy = (mm) => mm / 4;
  const S1 = [0, s.mode === 'cift' ? 0.7 : 0.35]; const S2 = [0, s.mode === 'cift' ? -0.7 : -0.35];
  const P = [10, sy(s.py)];
  const items = [
    { type: 'segment', from: [0, 5], to: [0, S1[1] + 0.12], color: 'black', width: 5 }, { type: 'segment', from: [0, -5], to: [0, S2[1] - 0.12], color: 'black', width: 5 },
    ...(s.mode === 'cift' ? [{ type: 'segment', from: [0, S1[1] - 0.12], to: [0, S2[1] + 0.12], color: 'black', width: 5 }] : []),
    { type: 'segment', from: [10, -5], to: [10, 5], color: 'black', width: 3 }, { type: 'text', x: 10, y: 5, text: 'perde', anchor: 'middle', dy: -4, color: 'ink' },
    { type: 'point', x: -3, y: s.mode === 'cift' ? s.shift * 4 : 0, color: 'warn', r: 7, label: 'kaynak' },
    { type: 'poly', points: sample((yy) => yy, -5, 5, 500).map(([yy]) => [10 + 1.5 * intensity(s, yy * 4, s.white ? 560 : s.nm), yy]), color, width: 1.4 },
    { type: 'hline', y: sy(y0), color: 'line' },
    { type: 'segment', from: [5, 4.6], to: [10, 4.6], color: 'line', width: 1 }, { type: 'text', x: 5, y: 4.6, text: `L = ${fmt(s.L)} m`, dy: -4, color: 'ink' },
  ];
  if (s.mode === 'cift') {
    items.push({ type: 'segment', from: S1, to: P, color: 'blue', width: 1.6 }, { type: 'segment', from: S2, to: P, color: 'red', width: 1.6 },
      { type: 'text', x: -0.2, y: 0, text: `d = ${fmt(s.d)} mm`, anchor: 'end', color: 'ink' });
  } else {
    items.push({ type: 'segment', from: S1, to: P, color: 'blue', width: 1.4 }, { type: 'segment', from: S2, to: P, color: 'blue', width: 1.4 }, { type: 'text', x: -0.2, y: 0, text: `a = ${fmt(s.a)} mm`, anchor: 'end', color: 'ink' });
  }
  items.push({ type: 'point', x: P[0], y: P[1], color: 'black', r: 7, label: 'P', onDrag: (_, yy) => set({ py: clamp(Math.round(yy * 40) / 10, -Y, Y) }), aria: 'Perde üzerindeki P noktası' });
  // Perde şeridi ve sıra etiketleri
  const strip = screenStrip(s);
  const marks = [];
  const label = (x, text, dark) => { if (Math.abs(x) < Y) marks.push({ type: 'text', x, y: dark ? -0.55 : 1, text, anchor: 'middle', dy: dark ? 5 : -4, color: 'ink' }); };
  if (s.mode === 'cift') label(y0, 'M', false);
  for (let m = 1; m <= 12; m += 1) {
    for (const sg of [1, -1]) {
      if (s.mode === 'cift') { label(y0 + sg * m * dx, `${m}A`, false); label(y0 + sg * (m - 0.5) * dx, `${m}K`, true); } else label(sg * m * dx, `${m}K`, true);
    }
  }
  marks.push({ type: 'vline', x: s.py, color: 'warn', dashed: false, width: 2 });
  // P noktası için yol farkı
  const sep = s.mode === 'cift' ? s.d : s.a;
  const delta = (sep * (s.py - y0)) / Lmm; // mm
  const k = delta / lamMM;
  const ak = Math.abs(k);
  let kind;
  if (s.mode === 'cift') {
    const nearest = Math.round(ak * 2) / 2;
    kind = Math.abs(ak - nearest) > 0.12 ? 'ara bölge' : Number.isInteger(nearest) ? (nearest === 0 ? 'merkez aydınlık' : `${nearest}. aydınlık`) : `${nearest + 0.5}. karanlık`;
  } else {
    const nearest = Math.round(ak);
    kind = Math.abs(ak - nearest) < 0.12 && nearest > 0 ? `${nearest}. karanlık` : ak < 1 ? 'merkez aydınlık bölgesi' : `${Math.floor(ak)}. yan aydınlık bölgesi`;
  }
  const visual = <div className="kit-stack">
    <Plot x={[-3.6, 12]} y={[-5.3, 5.5]} height={330} axes={false} items={items} ariaLabel="Yarık düzeneği ve perdedeki şiddet" />
    <Plot x={[-Y, Y]} y={[-1.4, 1.5]} height={140} yTickStep={10} items={[...strip, ...marks]} xLabel="perdede y (mm)" ariaLabel="Perdedeki desen" />
  </div>;
  const side = <>
    <Panel title="Işık ve ortam">
      <Toggle label="Beyaz ışık" checked={s.white} onChange={(white) => set({ white })} />
      {!s.white && <Slider label="Dalga boyu λ (havada)" value={s.nm} min={400} max={700} step={10} unit="nm" onChange={(nm) => set({ nm })} />}
      <Choice options={MEDIA} value={s.n} onChange={(n) => set({ n })} />
    </Panel>
    <Panel title="Düzenek">
      {s.mode === 'cift' ? <Slider label="Yarıklar arası d" value={s.d} min={0.1} max={1} step={0.05} unit="mm" onChange={(d) => set({ d })} />
        : <Slider label="Yarık genişliği a" value={s.a} min={0.05} max={0.5} step={0.01} unit="mm" onChange={(a) => set({ a })} />}
      <Slider label="Perde uzaklığı L" value={s.L} min={0.5} max={3} step={0.1} unit="m" onChange={(L) => set({ L })} />
      {s.mode === 'cift' && <Slider label="Kaynağı kaydır" value={s.shift} min={-0.4} max={0.4} step={0.05} unit="mm" onChange={(shift) => set({ shift })} />}
      {s.mode === 'cift' && <Toggle label="Gerçek yarık genişliği (kırınım zarfı)" checked={s.envelope} onChange={(envelope) => set({ envelope })} />}
    </Panel>
    <Readouts title="Ölçüm" items={s.mode === 'cift' ? [
      ['Saçak aralığı', `Δx = λL/(n·d) = ${fmt(dx, 3)} mm`, 'ok'],
      ['Merkez aydınlık', y0 === 0 ? 'y = 0' : `y = ${fmt(y0, 2)} mm (kaynağın ters yönünde)`],
      ['P noktası', `yol farkı = d·y/L = ${fmt(k, 2)}·λ → ${kind}`],
    ] : [
      ['Merkez aydınlık genişliği', `2λL/a = ${fmt(2 * dx, 3)} mm`, 'ok'],
      ['Yan aydınlıklar', `λL/a = ${fmt(dx, 3)} mm (merkezinkinin yarısı)`],
      ['P noktası', `a·y/L = ${fmt(k, 2)}·λ → ${kind}`],
    ]} />
    <Steps title="Kural" lines={s.mode === 'cift' ? ['Yol farkı nλ → n. aydınlık; (n − ½)λ → n. karanlık. Merkez aydınlıkta yol farkı 0.', 'Δx = λL/d: λ veya L artarsa saçaklar genişler, d artarsa daralır.', 'Ortama (n) daldırılırsa λ\' = λ/n → Δx küçülür; frekans değişmez.', 'Kaynak bir yöne kayarsa merkez aydınlık ters yöne kayar; Δx değişmez.', 'Beyaz ışıkta merkez beyaz, yanlarda içte mor, dışta kırmızı.'] :
      ['Tek yarıkta karanlıklar: a·y/L = nλ (n = 1, 2, …).', 'Merkez aydınlık 2λL/a genişliğinde, diğerlerinin iki katı ve en parlak.', 'Yarık daralırsa (a ↓) ya da λ büyürse desen genişler: kırınım artar.', 'Yarık genişliği λ\'ya göre çok büyükse kırınım fark edilmez.']} />
    {s.mode === 'cift' && s.white && <Note>Beyaz ışıkta yalnız merkez saçak beyazdır: her renk kendi Δx\'i ile dizildiği için yanlardaki saçaklar renklenir.</Note>}
  </>;
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode, py: 0 })} /><LabGrid visual={visual} side={side} /></div>;
}

const initial = { mode: 'cift', nm: 600, n: 1, d: 0.2, a: 0.1, L: 1, shift: 0, envelope: false, white: false, py: 0 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'cift' }, { mode: 'tek' }],
  intro: 'Young deneyini kur: yarıklar arası uzaklığı, perde uzaklığını, dalga boyunu ve ortamı değiştir, perdedeki saçakları ölç. P noktasını perdede sürükleyerek yol farkını oku. Tek yarık modunda merkez aydınlığın genişliğinin neye bağlı olduğunu gör.',
  lesson: [
    { id: 'yol-farki', t: 0, title: 'Yol farkı deseni belirler', context: 'Işığın dalga olduğunu kanıtlayan deney: iki dar yarıktan geçen ışık perdede aydınlık–karanlık çizgiler oluşturur.',
      say: 'İki yarık aynı kaynaktan beslendiği için eş fazlıdır. Perdedeki bir P noktasına iki yarıktan gelen ışınların yol farkı δ = d·y/L.\nδ = nλ ise dalgalar güçlenir (n. aydınlık), δ = (n − ½)λ ise söner (n. karanlık).',
      setup: { mode: 'cift', nm: 600, n: 1, d: 0.2, L: 1, shift: 0, white: false, py: 6 }, look: 'P noktası y = 6 mm\'de: yol farkı 2λ → 2. aydınlık. P\'yi 7,5 mm\'ye sürükle.',
      ask: { q: 'Yol farkı 2,5λ olan nokta için hangisi doğrudur?', choices: ['2. aydınlık', '3. karanlık', '2. karanlık'], answer: 1, why: '(n − ½)λ = 2,5λ → n = 3: 3. karanlık.' },
      rule: 'δ = nλ → n. aydınlık; δ = (n − ½)λ → n. karanlık.' },
    { id: 'aralik', t: 0, title: 'Saçak aralığı Δx = λL/d', say: 'Ardışık iki aydınlık (ya da iki karanlık) arası Δx = λL/d. n. aydınlık merkezden nΔx, n. karanlık (n − ½)Δx uzaktadır.\nKaydırıcılarla dene: λ ve L saçakları açar, d sıklaştırır.',
      setup: { mode: 'cift', nm: 600, n: 1, d: 0.2, L: 1, shift: 0, white: false, py: 0 }, look: 'Δx = 600 nm · 1 m / 0,2 mm = 3 mm. d\'yi 0,4 mm yap: Δx yarıya iner.',
      ask: { q: 'Kırmızı ışık yerine mor ışık kullanılırsa saçaklar ne olur?', choices: ['Genişler', 'Daralır', 'Değişmez'], answer: 1, why: 'λ_mor < λ_kırmızı → Δx küçülür.' },
      rule: 'Δx ∝ λ·L/d.' },
    { id: 'ortam', t: 0, title: 'Düzeneği suya daldırmak', say: 'Işık kırıcılık indisi n olan ortamda yavaşlar, frekansı değişmez, dalga boyu λ/n olur. Düzenek suya daldırılırsa saçak aralığı n kat küçülür.',
      setup: { mode: 'cift', nm: 600, n: 1.33, d: 0.2, L: 1, white: false }, look: 'Su: Δx = 3/1,33 ≈ 2,26 mm.',
      ask: { q: 'Düzenek n = 1,5 olan sıvıya daldırılırsa Δx kaç katına çıkar?', choices: ['1,5', '2/3', 'Değişmez'], answer: 1, why: 'Δx\' = Δx/n = Δx·2/3.' },
      rule: 'Ortamda Δx = λL/(n·d).' },
    { id: 'kaynak', t: 0, title: 'Kaynak kayarsa', say: 'Kaynak yarıkların ortasından kayarsa ışık yarıklara farklı yollardan ulaşır; ek yol farkı merkezi aydınlığı kaynağın ters yönüne kaydırır. Saçak aralığı değişmez.',
      setup: { mode: 'cift', nm: 600, n: 1, d: 0.2, L: 1, shift: 0.2, white: false }, look: 'Kaynak yukarıda: merkez aydınlık (M) aşağı kaydı.',
      ask: { q: 'Kaynak aşağı kaydırılırsa merkez aydınlık nereye kayar?', choices: ['Aşağı', 'Yukarı', 'Kaymaz'], answer: 1, why: 'Merkez aydınlık kaynağın ters yönüne kayar.' },
      rule: 'Kaynak ↑ → merkez ↓; Δx sabit.' },
    { id: 'beyaz', t: 0, title: 'Beyaz ışıkla girişim', say: 'Beyaz ışık bütün renkleri içerir. Merkezde her rengin yol farkı 0 olduğundan merkez beyazdır. Yanlarda her renk kendi Δx\'iyle dizilir; mor (kısa λ) içte, kırmızı dışta kalır.',
      setup: { mode: 'cift', white: true, n: 1, d: 0.2, L: 1, shift: 0 }, look: 'Merkez beyaz, yan saçaklar içte mavi-mor, dışta kırmızı.',
      ask: { q: 'Beyaz ışıkla yapılan deneyde merkeze en yakın renk hangisidir?', choices: ['Kırmızı', 'Mor', 'Yeşil'], answer: 1, why: 'En küçük λ → en küçük Δx: mor.' },
      rule: 'Merkez beyaz; renkler içten dışa mor → kırmızı.' },
    { id: 'tek', t: 1, title: 'Tek yarıkta kırınım', context: 'Kapı aralığından giren ışık da biraz yayılır; dar bir yarıkta bu belirginleşir.',
      say: 'Tek yarıkta, yarığın farklı noktalarından çıkan dalgacıklar girişim yapar. Karanlıklar a·y/L = nλ koşulunda oluşur. Merkez aydınlık iki karanlık arasında, 2λL/a genişliğindedir; yan aydınlıklar onun yarısı kadar geniş ve çok daha sönüktür.',
      setup: { mode: 'tek', nm: 600, n: 1, a: 0.1, L: 1, white: false, py: 6 }, look: 'Merkez 12 mm geniş; P = 6 mm 1. karanlıkta.',
      ask: { q: 'Yarık genişliği yarıya indirilirse merkez aydınlığın genişliği ne olur?', choices: ['Yarıya iner', 'İki katına çıkar', 'Değişmez'], answer: 1, why: 'Genişlik 2λL/a; a yarıya → genişlik 2 katı.' },
      rule: 'Merkez genişliği 2λL/a; a ↓ veya λ ↑ → desen genişler.' },
    { id: 'karsilastir', t: 1, title: 'Çift yarık ile tek yarık farkı', say: 'Çift yarıkta aydınlıklar eşit genişliktedir (Δx = λL/d), karanlıklar (n − ½)Δx\'te. Tek yarıkta merkez aydınlık diğerlerinin iki katıdır ve karanlıklar nΔx\'te (Δx = λL/a).',
      setup: { mode: 'tek', nm: 500, n: 1, a: 0.1, L: 2, white: false, py: 0 }, look: 'Tek yarık: 1K, 2K etiketleri merkezden λL/a = 10 mm aralıkla.',
      ask: { q: 'Tek yarıkta 2. karanlığın merkeze uzaklığı hangisidir?', choices: ['λL/a', '1,5λL/a', '2λL/a'], answer: 2, why: 'Tek yarıkta n. karanlık: y = nλL/a.' },
      rule: 'Tek yarık: y_karanlık = nλL/a. Çift yarık: y_karanlık = (n − ½)λL/d.' },
  ],
  questions: [
    q({ id: 'saçak', t: 0, title: 'Saçak aralığı', topic: 'Işığın Çift Yarıkta Girişimi',
      stem: 'Young deneyinde dalga boyu 500 nm olan ışık kullanılıyor. Yarıklar arası uzaklık 0,5 mm, yarıklar ile perde arası 2 m\'dir.\nMerkez aydınlık saçak ile 3. aydınlık saçak arasındaki uzaklık kaç mm\'dir?',
      choices: { A: '2', B: '3', C: '4', D: '6', E: '8' }, answer: 'D',
      setup: { mode: 'cift', nm: 500, n: 1, d: 0.5, L: 2, shift: 0, white: false, py: 6 }, build: 'Çift yarık: λ = 500 nm, d = 0,5 mm, L = 2 m.', look: 'Δx = 2 mm; 3A etiketi 6 mm\'de.',
      explanation: 'Δx = λL/d = 5·10⁻⁷·2/5·10⁻⁴ = 2·10⁻³ m = 2 mm. 3. aydınlık 3Δx = 6 mm.', rule: 'n. aydınlık nΔx.' }),
    q({ id: 'artirma', t: 0, title: 'Saçak genişliğini artırma', topic: 'Işığın Çift Yarıkta Girişimi',
      stem: 'Çift yarık deneyinde perdedeki saçak aralığını artırmak için;\nI. daha büyük dalga boylu ışık kullanmak,\nII. yarıklar arası uzaklığı artırmak,\nIII. düzeneği sudan çıkarıp havaya almak\nişlemlerinden hangileri tek başına yapılabilir?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve III', D: 'II ve III', E: 'I, II ve III' }, answer: 'C',
      setup: { mode: 'cift', nm: 500, n: 1.33, d: 0.2, L: 1, white: false }, build: 'Çift yarık: önce su, sonra hava; λ ve d\'yi değiştir.', look: 'Δx = λL/(n·d).',
      explanation: 'λ ↑ → Δx ↑ (I). d ↑ → Δx ↓ (II yanlış). Sudan havaya: n küçülür, λ büyür → Δx ↑ (III).', rule: 'Δx = λL/(nd).' }),
    q({ id: 'p-noktasi', t: 0, title: 'Yol farkı', topic: 'Işığın Çift Yarıkta Girişimi',
      stem: 'Çift yarık deneyinde perdedeki P noktasına yarıklardan gelen ışınların yol farkı 900 nm\'dir. Kullanılan ışığın dalga boyu 600 nm\'dir.\nP noktası için hangisi doğrudur?',
      choices: { A: '1. aydınlık', B: '1. karanlık', C: '2. karanlık', D: '2. aydınlık', E: '3. karanlık' }, answer: 'C',
      setup: { mode: 'cift', nm: 600, n: 1, d: 0.2, L: 1, shift: 0, white: false, py: 4.5 }, build: 'Çift yarık: P\'yi yol farkı 1,5λ olacak yere (4,5 mm) götür.', look: 'yol farkı 1,5λ → 2. karanlık.',
      explanation: '900/600 = 1,5 = (2 − ½) → 2. karanlık.', rule: 'Buçuklu kat → karanlık, n = δ/λ + ½.' }),
    q({ id: 'kaynak-kayma', t: 0, title: 'Kaynağın kayması', topic: 'Işığın Çift Yarıkta Girişimi',
      stem: 'Çift yarık düzeneğinde ışık kaynağı yarıkların simetri ekseninden yukarı doğru biraz kaydırılıyor.\nBuna göre;\nI. Merkez aydınlık aşağı kayar.\nII. Saçak aralığı artar.\nIII. Saçak sayısı değişmez.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'I ve III', E: 'II ve III' }, answer: 'D',
      setup: { mode: 'cift', nm: 600, n: 1, d: 0.2, L: 1, shift: 0.2, white: false }, build: 'Çift yarık: kaynağı 0,2 mm yukarı kaydır.', look: 'M aşağı kaydı; Δx aynı.',
      explanation: 'Kaynak tarafında ek yol farkı oluşur; merkez aydınlık ters yöne (aşağı) kayar. Δx = λL/d değişmez; desen yalnız kayar.', rule: 'Kayma deseni öteler, aralığı değiştirmez.' }),
    q({ id: 'tek-yarik', t: 1, title: 'Merkez aydınlık genişliği', topic: 'Işığın Tek Yarıkta Kırınımı',
      stem: 'Genişliği 0,1 mm olan tek yarık, dalga boyu 500 nm olan ışıkla aydınlatılıyor. Perde yarıktan 2 m uzaktadır.\nPerdedeki merkez aydınlık saçağın genişliği kaç mm\'dir?',
      choices: { A: '5', B: '10', C: '15', D: '20', E: '40' }, answer: 'D',
      setup: { mode: 'tek', nm: 500, n: 1, a: 0.1, L: 2, white: false, py: 10 }, build: 'Tek yarık: a = 0,1 mm, λ = 500 nm, L = 2 m.', look: '1K ±10 mm\'de.',
      explanation: '1. karanlık y = λL/a = 5·10⁻⁷·2/10⁻⁴ = 10 mm. Merkez aydınlık iki 1. karanlık arasında: 20 mm.', rule: 'Merkez genişliği 2λL/a.' }),
  ],
  tips: [
    { title: 'Aydınlık / karanlık', see: '"yol farkı", "P noktası"', look: 'Çift yarıkta P\'yi sürükle.', rule: 'nλ → n. aydınlık; (n − ½)λ → n. karanlık.' },
    { title: 'Saçak aralığı', see: '"saçak genişliği artar mı"', look: 'Kaydırıcılar.', rule: 'Δx = λL/(nd).', trap: 'Suya daldırmak λ\'yı küçültür, frekansı değil.' },
    { title: 'Tek yarık', see: '"tek yarık", "merkez aydınlık genişliği"', look: 'Tek yarık modu.', rule: 'Karanlık: ay/L = nλ; merkez 2λL/a.' },
    { title: 'Kaynak kayması', see: '"kaynak yukarı kaydırılırsa"', look: 'Kaynağı kaydır.', rule: 'Merkez ters yöne; Δx sabit.' },
  ],
};
