import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { Bars, PlayBar, clamp, fmt, q, rad, sample, useClock, waveColor } from '../labkit.jsx';

const MODES = [{ value: 'doppler', label: 'Doppler (ses)' }, { value: 'kayma', label: 'Işıkta kayma' }, { value: 'polar', label: 'Kutuplanma' }, { value: 'spektrum', label: 'EM spektrum' }];
const V = 3; // dalga hızı (birim/s)
const H_LINES = [410, 434, 486, 656];
const REGIONS = [
  ['Gama', -14, -11, 'var(--chart-purple)', 'Çekirdek tepkimeleri, radyoaktif bozunma', 'Kanser tedavisi, tıbbi araç sterilizasyonu'],
  ['X ışını', -11, -8, 'var(--chart-slate)', 'Hızlı elektronların frenlenmesi', 'Röntgen, bagaj tarama, kristal yapı'],
  ['Morötesi', -8, Math.log10(3.8e-7), 'var(--chart-magenta)', 'Güneş, ark lambası (atomik geçişler)', 'Sterilizasyon, D vitamini; fazlası cilde zararlı'],
  ['Görünür', Math.log10(3.8e-7), Math.log10(7.8e-7), 'var(--ok)', 'Atomlarda elektron geçişleri, sıcak cisimler', 'Görme, fotoğraf, fotosentez'],
  ['Kızılötesi', Math.log10(7.8e-7), -3, 'var(--bad)', 'Sıcak cisimler (ısıl ışıma)', 'Termal kamera, uzaktan kumanda, ısıtma'],
  ['Mikrodalga', -3, Math.log10(0.3), 'var(--chart-olive)', 'Magnetron, klistron', 'Radar, mikrodalga fırın, Wi-Fi, uydu'],
  ['Radyo', Math.log10(0.3), 4, 'var(--chart-cyan)', 'Antendeki ivmeli elektronlar', 'Radyo, TV yayını, telsiz'],
];
const regionOf = (lg) => REGIONS.find(([, a, b]) => lg >= a && lg < b) ?? REGIONS[lg < -11 ? 0 : 6];
const sup = (n) => String(n).replace(/-/g, '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const sci = (x, digits = 2) => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); const m = x / 10 ** e; return e === 0 ? fmt(x, digits) : `${fmt(m, digits)}·10${sup(e)}`; };

function Doppler({ s, t }) {
  const vs = s.ratio * V; const T = 1 / s.f;
  const x0 = -5; const xs = (tt) => x0 + vs * tt;
  const items = [];
  for (let k = 0; k * T <= t; k += 1) {
    const r = V * (t - k * T);
    if (r > 22) continue;
    items.push({ type: 'circle', cx: xs(k * T), cy: 0, r, color: 'blue', width: 1.6 });
  }
  items.push({ type: 'point', x: xs(t), y: 0, color: 'warn', r: 8, label: 'kaynak' }, { type: 'arrow', from: [xs(t), -0.9], to: [xs(t) + 0.6 + s.ratio * 2, -0.9], color: 'warn', width: 2 });
  items.push({ type: 'point', x: 9, y: 0, color: 'green', r: 7, label: 'A', dy: -12 }, { type: 'point', x: -9, y: 0, color: 'red', r: 7, label: 'B', dy: -12 });
  const lamA = (V - vs) / s.f; const lamB = (V + vs) / s.f;
  return { items, fA: (s.f * V) / (V - vs), fB: (s.f * V) / (V + vs), lamA, lamB };
}

function Shift({ s }) {
  const z = s.z; // + uzaklaşma, − yaklaşma (v/c)
  const strip = (y, shift, label) => {
    const out = [];
    for (let nm = 380; nm < 750; nm += 3) out.push({ type: 'rect', x: nm, y, w: 3.2, h: 0.8, color: waveColor(nm), opacity: 1 });
    H_LINES.forEach((l) => { const x = l * (1 + shift); if (x > 380 && x < 750) out.push({ type: 'rect', x: x - 1.5, y, w: 3, h: 0.8, color: 'black', opacity: 1 }); });
    out.push({ type: 'text', x: 378, y: y + 0.4, text: label, anchor: 'end', color: 'ink' });
    return out;
  };
  const items = [...strip(1.2, 0, 'Laboratuvar'), ...strip(0, z, 'Galaksi')];
  H_LINES.forEach((l) => { const x = l * (1 + z); if (x > 380 && x < 750) items.push({ type: 'arrow', from: [l, 1.15], to: [x, 0.85], color: z > 0 ? 'bad' : 'navy', width: 1.4, head: 6 }); });
  return items;
}

function Polar({ s }) {
  const items = [];
  const disc = (cx, title) => { items.push({ type: 'circle', cx, cy: 0, r: 1.3, color: 'line', width: 1.5 }, { type: 'text', x: cx, y: -1.75, text: title, anchor: 'middle', color: 'ink' }); };
  const dbl = (cx, ang, len, color) => { const c = Math.cos(rad(ang)); const sn = Math.sin(rad(ang)); items.push({ type: 'arrow', from: [cx, 0], to: [cx + c * len, sn * len], color, width: 2.4, head: 8 }, { type: 'arrow', from: [cx, 0], to: [cx - c * len, -sn * len], color, width: 2.4, head: 8 }); };
  const axis = (cx, ang) => { const c = Math.cos(rad(ang)); const sn = Math.sin(rad(ang)); items.push({ type: 'segment', from: [cx - 1.25 * c, -1.25 * sn], to: [cx + 1.25 * c, 1.25 * sn], color: 'black', width: 4 }); };
  const I1 = 0.5; const steps = [];
  disc(0, 'gelen ışık'); [0, 30, 60, 90, 120, 150].forEach((a) => dbl(0, a, 1.1, 'warn'));
  disc(3.2, `P₁ (${s.p1}°)`); axis(3.2, s.p1);
  let I = I1; let dir = s.p1; steps.push(['P₁ sonrası', I * 100, 'navy']);
  let x = 6.4;
  dbl(x, dir, 1.1 * Math.sqrt(I / 0.5), 'warn'); items.push({ type: 'text', x, y: -1.75, text: `I₀/2`, anchor: 'middle', color: 'ink' }); disc(x, '');
  const filters = s.third ? [['P₂', s.pm], ['P₃', s.p2]] : [['P₂', s.p2]];
  filters.forEach(([name, ang]) => {
    x += 3.2; disc(x, `${name} (${ang}°)`); axis(x, ang);
    I *= Math.cos(rad(ang - dir)) ** 2; dir = ang;
    x += 3.2; disc(x, ''); if (I > 1e-4) dbl(x, dir, 1.1 * Math.sqrt(I / 0.5), 'warn');
    items.push({ type: 'text', x, y: -1.75, text: `%${fmt(I * 100, 1)}`, anchor: 'middle', color: 'ink' });
    steps.push([`${name} sonrası`, I * 100, I > 1e-4 ? 'ok' : 'bad']);
  });
  return { items, I, steps, xmax: x + 1.6 };
}

function Spectrum({ s, set }) {
  const items = REGIONS.map(([name, a, b, color]) => [{ type: 'rect', x: a, y: 0, w: b - a, h: 1, color, opacity: 0.22 }, { type: 'text', x: (Math.max(a, -13) + Math.min(b, 3)) / 2, y: 1, text: name, anchor: 'middle', dy: -6, color: 'ink' }]).flat();
  for (let lg = Math.log10(3.8e-7); lg < Math.log10(7.8e-7); lg += 0.01) items.push({ type: 'rect', x: lg, y: 0, w: 0.012, h: 1, color: waveColor(10 ** lg * 1e9), opacity: 1 });
  items.push({ type: 'point', x: s.lg, y: 0.5, color: 'black', r: 8, onDrag: (x) => set({ lg: clamp(Math.round(x * 10) / 10, -13, 3) }), aria: 'Dalga boyu seçici' });
  return items;
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const T = s.mode === 'doppler' ? Math.min(8, 14 / Math.max(0.3, s.ratio * V)) : 1;
  const clock = useClock(T, [s.mode, s.ratio, s.f], 1, false);
  const [t] = clock;
  let visual; let side; let top = null;
  if (s.mode === 'doppler') {
    const d = Doppler({ s, t });
    top = <PlayBar clock={clock} T={T} label="▶ Kaynağı hareket ettir" />;
    visual = <Plot x={[-10, 10]} y={[-6, 6]} equal axes={false} items={d.items} ariaLabel="Hareketli kaynaktan çıkan dalga tepeleri" />;
    side = <>
      <Panel title="Kaynak">
        <Slider label="Kaynak frekansı f" value={s.f} min={0.5} max={2} step={0.25} unit="Hz" onChange={(f) => set({ f })} />
        <Slider label="Kaynak hızı / dalga hızı" value={s.ratio} min={0} max={0.9} step={0.05} onChange={(ratio) => set({ ratio })} />
      </Panel>
      <Readouts title="Gözlemciler" items={[
        ['A (kaynak yaklaşıyor)', `λ = ${fmt(d.lamA, 2)} · f' = f·v/(v − v_k) = ${fmt(d.fA, 2)} Hz`, 'ok'],
        ['B (kaynak uzaklaşıyor)', `λ = ${fmt(d.lamB, 2)} · f' = f·v/(v + v_k) = ${fmt(d.fB, 2)} Hz`],
        ['Dalga hızı', `${fmt(V)} birim/s — kaynağın hızından bağımsız`],
      ]} />
      <Steps title="Kural" lines={['Kaynak yaklaşırken dalga tepeleri sıklaşır: algılanan frekans büyür (ses incelir), dalga boyu küçülür.', 'Uzaklaşırken tepeler seyrelir: frekans küçülür (ses kalınlaşır).', 'Dalganın ortamdaki hızı değişmez; değişen λ ve algılanan f\'dir. Kaynağın kendi frekansı da değişmez.', 'Ambulans sireni, radar hız ölçümü, Doppler ultrason bu ilkeyle çalışır.']} />
    </>;
  } else if (s.mode === 'kayma') {
    visual = <Plot x={[330, 760]} y={[-0.4, 2.4]} height={220} yTickStep={10} items={Shift({ s })} xLabel="λ (nm)" ariaLabel="Hidrojen tayf çizgilerinin kayması" />;
    side = <>
      <Panel title="Galaksi"><Slider label="Hız / ışık hızı (+ uzaklaşıyor)" value={s.z} min={-0.1} max={0.1} step={0.01} onChange={(z) => set({ z })} /></Panel>
      <Readouts title="Gözlem" items={[['656 nm çizgisi', `${fmt(656 * (1 + s.z), 1)} nm`], ['Yorum', s.z > 0 ? 'Kırmızıya kayma: kaynak uzaklaşıyor' : s.z < 0 ? 'Maviye kayma: kaynak yaklaşıyor' : 'Kayma yok: göreli hareket yok', 'ok']]} />
      <Steps title="Kural" lines={['Işıkta da Doppler olayı vardır: uzaklaşan kaynağın tayf çizgileri uzun dalga boyuna (kırmızıya), yaklaşanınki maviye kayar.', 'Uzak galaksilerin çoğu kırmızıya kayar: evren genişlemektedir (Hubble).', 'Işığın boşluktaki hızı c her gözlemci için aynıdır; değişen dalga boyu ve frekanstır.']} />
    </>;
  } else if (s.mode === 'polar') {
    const p = Polar({ s });
    visual = <div className="kit-stack">
      <Plot x={[-1.6, p.xmax]} y={[-2.2, 1.6]} equal axes={false} items={p.items} ariaLabel="Polarizörlerden geçen ışık (önden görünüm)" />
      <Plot x={[0, 180]} y={[0, 0.55]} height={180} xTickStep={30} items={[{ type: 'poly', points: sample((a) => (s.third ? 0.5 * Math.cos(rad(s.pm - s.p1)) ** 2 * Math.cos(rad(a - s.pm)) ** 2 : 0.5 * Math.cos(rad(a - s.p1)) ** 2), 0, 180, 180), color: 'warn', width: 2.4 }, { type: 'vline', x: s.p2, color: 'navy', dashed: false }]} xLabel="son polarizör açısı (°)" yLabel="I/I₀" ariaLabel="Çıkan şiddetin son polarizör açısına bağlılığı" />
    </div>;
    side = <>
      <Panel title="Polarizörler">
        <Slider label="P₁ ekseni" value={s.p1} min={0} max={180} step={15} unit="°" onChange={(p1) => set({ p1 })} />
        <Slider label="Son polarizörün ekseni" value={s.p2} min={0} max={180} step={15} unit="°" onChange={(p2) => set({ p2 })} />
        <Choice options={[{ value: false, label: 'İki polarizör' }, { value: true, label: 'Araya üçüncüyü koy' }]} value={s.third} onChange={(third) => set({ third })} />
        {s.third && <Slider label="Aradaki polarizör" value={s.pm} min={0} max={180} step={15} unit="°" onChange={(pm) => set({ pm })} />}
      </Panel>
      <Bars title="Şiddet (I₀ = %100)" items={p.steps} unit="%" max={100} digits={1} />
      <Steps title="Kural" lines={['Kutuplanma yalnız enine dalgalarda olur: ışığın kutuplanabilmesi onun enine dalga olduğunu gösterir.', 'Kutuplanmamış ışık ilk polarizörden geçince şiddeti yarıya iner (I₀/2).', 'Sonraki polarizörde I = I_önce·cos²θ (θ: eksenler arası açı). Dik eksenlerde (90°) ışık geçmez.', 'Dik iki polarizör arasına 45°\'lik bir üçüncüsü konursa ışık yeniden geçer: I₀/8.']} />
    </>;
  } else {
    const lam = 10 ** s.lg; const f = 3e8 / lam; const E = 1.24e-6 / lam;
    const [name, , , , source, use] = regionOf(s.lg);
    visual = <div className="kit-stack">
      <Plot x={[-13, 3]} y={[-0.2, 1.5]} height={170} xTickStep={2} yTickStep={10} items={Spectrum({ s, set })} xLabel="log₁₀ λ (m)" ariaLabel="Elektromanyetik spektrum" />
      <Plot x={[0, 4]} y={[-1.4, 1.4]} height={190} axes={false} items={[
        { type: 'poly', points: sample((x) => Math.sin(2 * Math.PI * x), 0, 4, 300), color: 'blue', width: 2.4 },
        { type: 'poly', points: sample((x) => 0.55 * Math.sin(2 * Math.PI * x), 0, 4, 300).map(([x, y]) => [x + y * 0.35, y * 0.35 - 0.0]), color: 'red', width: 2, dashed: true },
        { type: 'arrow', from: [0, 0], to: [4, 0], color: 'ink', width: 1.4 }, { type: 'text', x: 3.9, y: 0, text: 'yayılma (c)', anchor: 'end', dy: 16, color: 'ink' },
        { type: 'text', x: 0.25, y: 1.15, text: 'E (elektrik alan)', color: 'blue' }, { type: 'text', x: 1.6, y: -0.9, text: 'B (manyetik alan, düzleme dik)', color: 'red' }]} ariaLabel="Elektrik ve manyetik alanın titreşimi" />
    </div>;
    side = <>
      <Panel title="Dalga boyunu seç"><Slider label="log₁₀ λ" value={s.lg} min={-13} max={3} step={0.1} onChange={(lg) => set({ lg })} /></Panel>
      <Readouts title={name} items={[['Dalga boyu', `λ = ${sci(lam)} m`], ['Frekans', `f = c/λ = ${sci(f)} Hz`], ['Foton enerjisi', `E = hf = ${sci(E)} eV`, 'ok'], ['Kaynak', source], ['Kullanım', use]]} />
      <Steps title="Kural" lines={['EM dalgalar ivmeli yüklerin oluşturduğu, birbirine dik E ve B alanlarının titreşimidir; enine dalgadır.', 'Boşlukta hepsi c = 3·10⁸ m/s hızla gider; ortam gerekmez.', 'Frekansı artan sıra: radyo < mikrodalga < kızılötesi < görünür < morötesi < X < gama. Dalga boyu sırası tersidir.', 'Foton enerjisi E = hf: frekans büyüdükçe enerji ve iyonlaştırma gücü artar.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'doppler', f: 1, ratio: 0.5, z: 0.05, p1: 0, p2: 60, pm: 45, third: false, lg: -6.3 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'doppler' }, { mode: 'spektrum' }],
  intro: 'Hareketli bir kaynağın dalga tepelerini izle ve iki gözlemcinin algıladığı frekansı karşılaştır; galaksi tayfındaki çizgilerin kaymasını gör. Polarizörlerle ışığın enine dalga olduğunu sına. EM spektrumda dalga boyunu sürükleyip frekansı, foton enerjisini ve kullanım alanını oku.',
  lesson: [
    { id: 'doppler', t: 0, title: 'Hareketli kaynak', context: 'Yaklaşan ambulansın sireni ince, uzaklaşanınki kalın duyulur.',
      say: 'Kaynak hareket ederken her dalga tepesini farklı bir noktadan yayar. Önünde tepeler sıklaşır (λ küçük), arkasında seyrekleşir. Dalga hızı aynı kaldığından öndeki gözlemci daha büyük frekans algılar: f\' = f·v/(v − v_k).',
      setup: { mode: 'doppler', f: 1, ratio: 0.5 }, look: '▶ ile oynat: A önündeki tepeler sık, B tarafı seyrek.',
      ask: { q: 'Kaynak gözlemciye yaklaşırken hangisi değişmez?', choices: ['Algılanan frekans', 'Dalga boyu', 'Dalganın ortamdaki hızı'], answer: 2, why: 'Dalga hızı ortama bağlıdır; kaynağın hareketi değiştirmez.' },
      rule: 'Yaklaşma → f ↑, λ ↓; uzaklaşma → f ↓, λ ↑; v sabit.' },
    { id: 'kayma', t: 0, title: 'Işıkta kırmızıya kayma', say: 'Işık da bir dalgadır; uzaklaşan bir yıldızın ya da galaksinin tayf çizgileri uzun dalga boyuna (kırmızıya) kayar. Gökbilimciler bu kaymadan galaksilerin uzaklaştığını ve evrenin genişlediğini çıkardı.',
      setup: { mode: 'kayma', z: 0.05 }, look: 'Siyah çizgiler sağa (kırmızıya) kaydı.',
      ask: { q: 'Bir yıldızın tayf çizgileri maviye kaymışsa yıldız için ne söylenir?', choices: ['Uzaklaşıyor', 'Yaklaşıyor', 'Sıcaklığı artıyor'], answer: 1, why: 'Kısa dalga boyuna kayma yaklaşmayı gösterir.' },
      rule: 'Kırmızıya kayma: uzaklaşma; maviye kayma: yaklaşma.' },
    { id: 'polar', t: 0, title: 'Kutuplanma: ışık enine dalgadır', say: 'Girişim ve kırınım ışığın dalga olduğunu, kutuplanma ise enine dalga olduğunu gösterir. Polarizör yalnız ekseni doğrultusundaki titreşimi geçirir.\nKutuplanmamış ışık ilk polarizörde yarıya iner; ikincide I = I₁·cos²θ.',
      setup: { mode: 'polar', p1: 0, p2: 60, third: false }, look: '60°: I = ½·cos²60 = I₀/8 = %12,5. P₂\'yi 90° yap: ışık geçmez.',
      ask: { q: 'Dik iki polarizör arasına 45°\'lik üçüncüsü konursa çıkan şiddet ne olur?', choices: ['0', 'I₀/8', 'I₀/4'], answer: 1, why: '½ · cos²45 · cos²45 = ½·½·½ = 1/8.' },
      rule: 'İlk polarizör I₀/2; sonrakiler cos²θ.' },
    { id: 'em-olusum', t: 1, title: 'EM dalga nasıl oluşur?', say: 'İvmeli hareket eden yük çevresinde değişen elektrik alan, o da değişen manyetik alan oluşturur. Birbirine ve yayılma doğrultusuna dik bu alanlar boşlukta ışık hızıyla ilerler. Ortam gerekmez.',
      setup: { mode: 'spektrum', lg: -6.3 }, look: 'Alttaki çizimde E ve B birbirine dik ve aynı fazda.',
      ask: { q: 'Sabit hızla giden bir elektron EM dalga yayar mı?', choices: ['Evet', 'Hayır', 'Yalnız boşlukta'], answer: 1, why: 'EM dalga için ivme gerekir.' },
      rule: 'EM dalga: ivmeli yük, enine, boşlukta c.' },
    { id: 'spektrum', t: 1, title: 'Spektrumda sıralama', say: 'Bütün EM dalgalar aynı hızla gider; yalnız frekans ve dalga boyu farklıdır. Frekans arttıkça foton enerjisi artar: gama ve X ışınları iyonlaştırıcıdır, radyo dalgaları değildir.',
      setup: { mode: 'spektrum', lg: -10 }, look: 'Siyah noktayı sürükle: λ küçüldükçe f ve E büyüyor.',
      ask: { q: 'Hangisinin frekansı en büyüktür?', choices: ['Mikrodalga', 'Morötesi', 'Kızılötesi'], answer: 1, why: 'Sıra: mikrodalga < kızılötesi < görünür < morötesi.' },
      rule: 'Radyo → gama: f ve E artar, λ azalır.' },
  ],
  questions: [
    q({ id: 'doppler', t: 0, exam: 'AYT', title: 'Yaklaşan kaynak', topic: 'Işığın Dalga Doğası ve Doppler Olayı',
      stem: 'Durgun havada sabit frekanslı ses yayan bir kaynak, duran bir gözlemciye sabit hızla yaklaşıyor.\nGözlemcinin algıladığı sesle ilgili;\nI. Frekansı kaynağın frekansından büyüktür.\nII. Dalga boyu kaynak dururkenkinden küçüktür.\nIII. Sesin havadaki hızı artar.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'I ve III', E: 'I, II ve III' }, answer: 'C',
      setup: { mode: 'doppler', f: 1, ratio: 0.5 }, build: 'Doppler: kaynak hızı 0,5v.', look: 'A gözlemcisi.',
      explanation: 'Yaklaşırken tepeler sıklaşır: λ küçülür (II), f\' büyür (I). Sesin hızı ortama bağlıdır (III yanlış).', rule: 'Doppler hızı değiştirmez.' }),
    q({ id: 'galaksi', t: 0, exam: 'AYT', title: 'Kırmızıya kayma', topic: 'Işığın Dalga Doğası ve Doppler Olayı',
      stem: 'Bir galaksiden gelen ışığın tayfındaki hidrojen çizgileri, laboratuvardaki hidrojen tayfına göre daha uzun dalga boylarında gözleniyor.\nBuna göre galaksi ile ilgili hangisi söylenebilir?',
      choices: { A: 'Dünya\'ya yaklaşmaktadır.', B: 'Dünya\'dan uzaklaşmaktadır.', C: 'Hareketsizdir.', D: 'Sıcaklığı Güneş\'ten düşüktür.', E: 'Işığının hızı c\'den küçüktür.' }, answer: 'B',
      setup: { mode: 'kayma', z: 0.05 }, build: 'Işıkta kayma: hız +0,05c.', look: 'Çizgiler kırmızıya kaydı.',
      explanation: 'Dalga boyunun büyümesi kırmızıya kaymadır; kaynak uzaklaşmaktadır. Işığın boşluktaki hızı her zaman c\'dir.', rule: 'Kırmızıya kayma = uzaklaşma.' }),
    q({ id: 'polar', t: 0, exam: 'AYT', title: 'İki polarizör', topic: 'Işığın Dalga Doğası ve Doppler Olayı',
      stem: 'Şiddeti I₀ olan kutuplanmamış ışık, eksenleri arasında 60° açı bulunan iki polarizörden geçiyor.\nİkinci polarizörden çıkan ışığın şiddeti kaç I₀\'dır?',
      choices: { A: '1/2', B: '1/4', C: '3/8', D: '1/8', E: '1/16' }, answer: 'D',
      setup: { mode: 'polar', p1: 0, p2: 60, third: false }, build: 'Kutuplanma: P₁ 0°, P₂ 60°.', look: 'P₂ sonrası %12,5.',
      explanation: 'İlk polarizör: I₀/2. İkinci: (I₀/2)·cos²60 = (I₀/2)·(1/4) = I₀/8.', rule: 'I₀/2 · cos²θ.' }),
    q({ id: 'siralama', t: 1, exam: 'AYT', title: 'Spektrum sıralaması', topic: 'Elektromanyetik Dalgalar',
      stem: 'X ışınları, mikrodalgalar, görünür ışık ve radyo dalgalarının boşluktaki frekansları büyükten küçüğe nasıl sıralanır?',
      choices: { A: 'X > görünür > mikrodalga > radyo', B: 'Radyo > mikrodalga > görünür > X', C: 'Görünür > X > radyo > mikrodalga', D: 'X > mikrodalga > görünür > radyo', E: 'Hepsi eşittir' }, answer: 'A',
      setup: { mode: 'spektrum', lg: -10 }, build: 'EM spektrum: X ışınından radyoya sürükle.', look: 'Frekans okuması.',
      explanation: 'λ büyüdükçe f küçülür: X (≈10⁻¹⁰ m) > görünür (≈5·10⁻⁷ m) > mikrodalga (≈10⁻² m) > radyo (≈1 m ve üstü).', rule: 'f = c/λ.' }),
    q({ id: 'em-ozellik', t: 1, exam: 'AYT', title: 'EM dalgaların özellikleri', topic: 'Elektromanyetik Dalgalar',
      stem: 'Elektromanyetik dalgalarla ilgili;\nI. İvmeli hareket eden yüklü parçacıklar tarafından oluşturulur.\nII. Boşlukta yayılabilir.\nIII. Elektrik ve manyetik alan bileşenleri birbirine diktir.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'II ve III', E: 'I, II ve III' }, answer: 'E',
      setup: { mode: 'spektrum', lg: -6.3 }, build: 'EM spektrum: alt çizimde E ve B.', look: 'E ⟂ B ⟂ yayılma.',
      explanation: 'Üçü de EM dalganın tanımındadır.', rule: 'İvmeli yük → enine EM dalga, boşlukta c.' }),
  ],
  tips: [
    { title: 'Doppler', see: '"yaklaşan kaynak", "siren"', look: 'Doppler modu.', rule: 'Yaklaşma f ↑ λ ↓; hız sabit.' },
    { title: 'Kayma', see: '"kırmızıya kayma", "tayf çizgileri"', look: 'Işıkta kayma modu.', rule: 'Kırmızı = uzaklaşma.' },
    { title: 'Kutuplanma', see: '"polarizör", "eksenler arası açı"', look: 'Kutuplanma modu.', rule: 'I₀/2 sonra cos²θ.', trap: 'İlk polarizörde cos² kullanılmaz.' },
    { title: 'Spektrum', see: '"frekansı en büyük", "foton enerjisi"', look: 'EM spektrum modu.', rule: 'Radyo → gama: f, E ↑.' },
  ],
};
