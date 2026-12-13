import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { block, clamp, fmt, q } from '../labkit.jsx';

const SUBSTANCES = {
  su: ['Su', 1, 'blue'], buz: ['Buz', 0.9, 'var(--chart-cyan)'], alkol: ['Alkol', 0.8, 'var(--chart-purple)'], zeytinyagi: ['Zeytinyağı', 0.9, 'warn'],
  aluminyum: ['Alüminyum', 2.7, 'var(--chart-slate)'], demir: ['Demir', 7.8, 'red'], bakir: ['Bakır', 8.9, 'var(--chart-magenta)'], civa: ['Cıva', 13.6, 'black'], kursun: ['Kurşun', 11.3, 'var(--chart-olive)'], tahta: ['Tahta', 0.6, 'green'],
};
const QUANTITIES = [
  ['Uzunluk', 'temel', 'skaler', 'metre (m)', 'cetvel, metre, kumpas'], ['Kütle', 'temel', 'skaler', 'kilogram (kg)', 'eşit kollu terazi'],
  ['Zaman', 'temel', 'skaler', 'saniye (s)', 'kronometre'], ['Sıcaklık', 'temel', 'skaler', 'kelvin (K)', 'termometre'],
  ['Elektrik akımı', 'temel', 'skaler', 'amper (A)', 'ampermetre'], ['Madde miktarı', 'temel', 'skaler', 'mol', '—'], ['Işık şiddeti', 'temel', 'skaler', 'kandela (cd)', 'fotometre'],
  ['Hız', 'türetilmiş', 'vektörel', 'm/s', 'hız göstergesi'], ['İvme', 'türetilmiş', 'vektörel', 'm/s²', '—'], ['Kuvvet', 'türetilmiş', 'vektörel', 'newton (N = kg·m/s²)', 'dinamometre'],
  ['Ağırlık', 'türetilmiş', 'vektörel', 'newton (N)', 'dinamometre'], ['Enerji / iş', 'türetilmiş', 'skaler', 'joule (J = kg·m²/s²)', '—'], ['Basınç', 'türetilmiş', 'skaler', 'pascal (Pa = N/m²)', 'barometre, manometre'],
  ['Özkütle', 'türetilmiş', 'skaler', 'kg/m³', 'terazi + dereceli kap'], ['Hacim', 'türetilmiş', 'skaler', 'm³', 'dereceli kap'], ['Yer değiştirme', 'türetilmiş', 'vektörel', 'metre (m)', '—'],
];
const MODES = [{ value: 'buyukluk', label: 'Büyüklükler' }, { value: 'mv', label: 'Kütle–hacim' }, { value: 'tasirma', label: 'Dereceli kap' }, { value: 'karisim', label: 'Karışım' }];

function Quantities({ s, set }) {
  const [name, kind, vec, unit, tool] = QUANTITIES[s.qi];
  const items = [];
  QUANTITIES.forEach(([n, k, v], i) => {
    const col = k === 'temel' ? 0 : 1; const row = v === 'skaler' ? 0 : 1;
    const list = QUANTITIES.filter(([, kk, vv]) => kk === k && vv === v);
    const j = list.findIndex(([nn]) => nn === n);
    const x = col * 5 + 0.3 + (j % 2) * 2.4; const y = (row ? 1.6 : 6.4) - Math.floor(j / 2) * 0.75;
    items.push({ type: 'rect', x, y: y - 0.28, w: 2.2, h: 0.56, color: i === s.qi ? 'warn' : 'tint', opacity: i === s.qi ? 0.5 : 1, stroke: 'line', rx: 6 });
    items.push({ type: 'text', x: x + 1.1, y, text: n, anchor: 'middle', dy: 4, color: 'ink' });
  });
  items.push({ type: 'text', x: 2.5, y: 7.6, text: 'TEMEL', anchor: 'middle', color: 'navy' }, { type: 'text', x: 7.5, y: 7.6, text: 'TÜRETİLMİŞ', anchor: 'middle', color: 'navy' });
  items.push({ type: 'text', x: 0.1, y: 7.1, text: 'skaler', color: 'green' }, { type: 'text', x: 0.1, y: 2.3, text: 'vektörel', color: 'red' });
  items.push({ type: 'segment', from: [5, 0], to: [5, 7.8], color: 'line' }, { type: 'segment', from: [0, 2.8], to: [10, 2.8], color: 'line' });
  return <LabGrid visual={<Plot x={[0, 10]} y={[0, 8]} equal axes={false} grid={false} items={items} ariaLabel="Büyüklük sınıflandırma tablosu" />} side={<>
    <Panel title="Bir büyüklük seç">
      <select value={s.qi} onChange={(e) => set({ qi: Number(e.target.value) })} aria-label="Büyüklük">{QUANTITIES.map(([n], i) => <option key={n} value={i}>{n}</option>)}</select>
    </Panel>
    <Readouts title={name} items={[['Tür', kind === 'temel' ? 'Temel büyüklük (başka büyüklüklerle tanımlanmaz)' : 'Türetilmiş büyüklük (temel büyüklüklerden elde edilir)'], ['Yön', vec === 'vektörel' ? 'Vektörel: büyüklük + yön' : 'Skaler: yalnız büyüklük (sayı + birim)'], ['SI birimi', unit], ['Ölçüm aracı', tool]]} />
    <Steps title="Kural" lines={['7 temel büyüklük: uzunluk, kütle, zaman, sıcaklık, akım, madde miktarı, ışık şiddeti.', 'Vektörel büyüklükler yön ister: yer değiştirme, hız, ivme, kuvvet, ağırlık, momentum…', 'Kütle skaler ve temel; ağırlık vektörel ve türetilmiştir (kuvvettir).', 'Fiziğin alt dalları: mekanik, elektromanyetizma, termodinamik, optik, katıhal, atom, nükleer, yüksek enerji ve plazma fiziği.']} />
  </>} />;
}

function MassVolume({ s, set }) {
  const keys = s.picks;
  const Vmax = 50;
  const items = keys.map((k) => { const [n, d, c] = SUBSTANCES[k]; return { type: 'fn', f: (V) => d * V, color: c, width: 2.6, domain: [0, Vmax] }; });
  keys.forEach((k) => { const [n, d, c] = SUBSTANCES[k]; const V = Math.min(Vmax * 0.92, 120 / d); items.push({ type: 'text', x: V, y: d * V, text: `${n} ${fmt(d)}`, color: c, dx: 4, dy: -4 }); });
  const [n0, d0] = SUBSTANCES[keys[0]];
  items.push({ type: 'point', x: s.V, y: d0 * s.V, color: 'red', r: 7, onDrag: (px) => set({ V: clamp(Math.round(px), 1, Vmax) }), aria: 'Örnek hacmi' });
  items.push({ type: 'segment', from: [s.V, 0], to: [s.V, d0 * s.V], color: 'red', dashed: true }, { type: 'segment', from: [0, d0 * s.V], to: [s.V, d0 * s.V], color: 'red', dashed: true });
  // Aynı kütlede hacim karşılaştırması
  const cubes = [];
  let x = 0.2;
  keys.forEach((k) => { const [n, d, c] = SUBSTANCES[k]; const side = Math.cbrt(s.m / d) * 0.6; cubes.push(...block({ x, y: 0, w: side, h: side, color: c, fillOpacity: 0.35 }), { type: 'text', x: x + side / 2, y: side, text: n, anchor: 'middle', dy: -6, color: 'ink' }, { type: 'text', x: x + side / 2, y: 0, text: `${fmt(s.m / d, 1)} cm³`, anchor: 'middle', dy: 16, color: 'ink' }); x += side + 0.6; });
  return <LabGrid visual={<>
    <Plot x={[0, Vmax]} y={[0, 130]} height={300} items={items} xLabel="V (cm³)" yLabel="m (g)" ariaLabel="Kütle–hacim grafiği" />
    <Plot x={[0, Math.max(8, x)]} y={[-0.6, 3.6]} equal axes={false} grid={false} items={cubes} ariaLabel="Eşit kütleli maddelerin hacimleri" />
    <div className="kit-legend"><span>Üst: m–V grafiği, eğim = özkütle. Alt: hepsi {fmt(s.m)} g iken kaplanan hacimler.</span></div>
  </>} side={<>
    <Panel title="Maddeler (en fazla 3)">
      {[0, 1, 2].map((i) => <select key={i} value={keys[i] ?? ''} aria-label={`${i + 1}. madde`} onChange={(e) => set({ picks: Object.assign([...keys], { [i]: e.target.value }).filter(Boolean) })}>
        {i > 0 && <option value="">—</option>}{Object.entries(SUBSTANCES).map(([k, [n, d]]) => <option key={k} value={k}>{n} ({fmt(d)} g/cm³)</option>)}</select>)}
      <Slider label={`${n0} örneğinin hacmi`} value={s.V} min={1} max={Vmax} step={1} unit="cm³" onChange={(V) => set({ V })} />
      <Slider label="Karşılaştırma kütlesi" value={s.m} min={10} max={200} step={10} unit="g" onChange={(m) => set({ m })} />
    </Panel>
    <Readouts title={`${n0} örneği`} items={[['Kütle', `m = d·V = ${fmt(d0)}·${fmt(s.V)} = ${fmt(d0 * s.V, 1)} g`, 'ok'], ['Özkütle', `d = m / V = ${fmt(d0 * s.V, 1)} / ${fmt(s.V)} = ${fmt(d0)} g/cm³`], ['SI\'de', `${fmt(d0 * 1000)} kg/m³`]]} />
    <Steps title="Kural" lines={['Özkütle d = m / V: maddenin ayırt edici özelliğidir (aynı sıcaklık ve basınçta).', 'm–V grafiği orijinden geçen doğrudur; eğimi özkütledir. Dik doğru → büyük özkütle.', 'Aynı kütlede özkütlesi küçük olan madde daha büyük hacim kaplar.', 'Kütle ve hacim ayırt edici değildir; madde miktarına bağlıdır.']} />
  </>} />;
}

function Cylinder({ s, set }) {
  const [n, d, c] = SUBSTANCES[s.obj];
  const Vobj = s.mobj / d;
  const level = s.V0 + (d >= 1 || !s.float ? Vobj : s.mobj / 1); // yüzen cisim su içinde kendi kütlesi kadar su yerinden oynatır
  const cap = 100;
  const spill = Math.max(0, level - cap);
  const shown = Math.min(level, cap);
  const k = 0.06;
  const items = [
    { type: 'poly', points: [[-1.2, cap * k + 0.4], [-1.2, 0], [1.2, 0], [1.2, cap * k + 0.4]], color: 'black', width: 3 },
    { type: 'rect', x: -1.2, y: 0, w: 2.4, h: shown * k, color: 'blue', opacity: 0.25 },
  ];
  for (let v = 0; v <= cap; v += 10) items.push({ type: 'segment', from: [1.2, v * k], to: [v % 50 ? 1.0 : 0.9, v * k], color: 'ink', width: 1.2 }, ...(v % 20 ? [] : [{ type: 'text', x: 1.3, y: v * k, text: `${v}`, dy: 4, color: 'ink', small: true }]));
  const side = Math.cbrt(Vobj) * 0.16;
  const floats = d < 1 && s.float;
  const yb = floats ? shown * k - side * d : 0;
  items.push(...block({ x: -side / 2, y: Math.max(0, yb), w: side, h: side, color: c, fillOpacity: 0.55 }));
  items.push({ type: 'hline', y: s.V0 * k, color: 'blue', dashed: true, width: 1 });
  items.push({ type: 'text', x: -1.3, y: shown * k, text: `${fmt(level, 1)} mL`, anchor: 'end', color: 'blue', dy: 4 });
  if (spill > 0) items.push({ type: 'text', x: 1.4, y: cap * k + 0.3, text: `taşan ${fmt(spill, 1)} mL`, color: 'red' });
  return <LabGrid visual={<Plot x={[-3, 3]} y={[-0.3, 7]} equal axes={false} items={items} ariaLabel="Dereceli silindir" />} side={<>
    <Panel title="Dereceli kap (100 mL)">
      <Slider label="Başlangıçtaki su" value={s.V0} min={10} max={95} step={5} unit="mL" onChange={(V0) => set({ V0 })} />
      <Choice label="Cisim" options={['aluminyum', 'demir', 'bakir', 'kursun', 'tahta'].map((k2) => ({ value: k2, label: SUBSTANCES[k2][0] }))} value={s.obj} onChange={(obj) => set({ obj })} />
      <Slider label="Cismin kütlesi" value={s.mobj} min={5} max={200} step={5} unit="g" onChange={(mobj) => set({ mobj })} />
      {d < 1 && <Toggle label="Yüzmesine izin ver" checked={s.float} onChange={(float) => set({ float })} />}
    </Panel>
    <Readouts title="Ölçüm" items={[
      ['Cismin hacmi', `V = m / d = ${fmt(s.mobj)} / ${fmt(d)} = ${fmt(Vobj, 2)} cm³`],
      ['Su seviyesi', `${fmt(s.V0)} → ${fmt(level, 1)} mL`, 'ok'],
      ['Seviye artışı', floats ? `${fmt(s.mobj, 1)} mL (yüzen cisim kütlesi kadar su iter)` : `ΔV = ${fmt(Vobj, 2)} mL = cismin hacmi`],
      spill > 0 && ['Taşan su', `${fmt(spill, 1)} mL (taşırma kabında toplanır)`, 'warn'],
    ]} />
    <Steps title="Kural" lines={['Batan cismin hacmi = sıvı seviyesindeki artış (1 mL = 1 cm³).', 'Taşırma kabı ağzına kadar doluysa taşan sıvının hacmi batan cismin hacmidir.', 'Yüzen cisim kendi kütlesi kadar sıvıyı yerinden oynatır (kaldırma konusunda: F_k = G).', 'Özkütle = terazide ölçülen kütle / dereceli kapta ölçülen hacim.']} />
  </>} />;
}

function Mixture({ s, set }) {
  const [n1, d1, c1] = SUBSTANCES[s.l1];
  const [n2, d2, c2] = SUBSTANCES[s.l2];
  const m1 = d1 * s.V1; const m2 = d2 * s.V2;
  const dm = (m1 + m2) / (s.V1 + s.V2);
  const items = [
    { type: 'fn', f: (f) => d1 * (1 - f) + d2 * f, color: 'blue', domain: [0, 1] },
    { type: 'fn', f: (f) => (d1 * d2) / (d2 * (1 - f) + d1 * f), color: 'red', dashed: true, domain: [0, 1] },
    { type: 'point', x: s.V2 / (s.V1 + s.V2), y: dm, color: 'navy', r: 7, label: `d_k = ${fmt(dm, 3)}` },
    { type: 'hline', y: (d1 + d2) / 2, color: 'line' },
  ];
  const lo = Math.min(d1, d2); const hi = Math.max(d1, d2);
  return <LabGrid visual={<>
    <Plot x={[0, 1]} y={[lo - 0.1 * (hi - lo + 0.1), hi + 0.1 * (hi - lo + 0.1)]} height={280} items={items} xLabel={`${n2} hacim oranı`} yLabel="d (g/cm³)" ariaLabel="Karışım özkütlesi" />
    <div className="kit-legend"><span><i style={{ background: 'var(--pen-blue)' }} />hacim oranına göre (d₁V₁ + d₂V₂)/(V₁ + V₂)</span><span><i style={{ background: 'var(--pen-red)' }} />aynı noktada kütle oranı kullanılsaydı (kesikli)</span><span>Gri: (d₁ + d₂)/2</span></div>
  </>} side={<>
    <Panel title="Karışan sıvılar (hacim korunur kabul)">
      <Choice label="1. sıvı" options={['su', 'alkol', 'zeytinyagi', 'civa'].map((k) => ({ value: k, label: SUBSTANCES[k][0] }))} value={s.l1} onChange={(l1) => set({ l1 })} />
      <Slider label={`${n1} hacmi`} value={s.V1} min={0} max={200} step={10} unit="cm³" onChange={(V1) => set({ V1 })} />
      <Choice label="2. sıvı" options={['su', 'alkol', 'zeytinyagi', 'civa'].map((k) => ({ value: k, label: SUBSTANCES[k][0] }))} value={s.l2} onChange={(l2) => set({ l2 })} />
      <Slider label={`${n2} hacmi`} value={s.V2} min={0} max={200} step={10} unit="cm³" onChange={(V2) => set({ V2 })} />
      <div className="kit-chips"><button type="button" className="ml-event-chip" onClick={() => set({ V1: 100, V2: 100 })}>Eşit hacim</button>
        <button type="button" className="ml-event-chip" onClick={() => set({ V1: Math.round(100 / d1), V2: Math.round(100 / d2) })}>Eşit kütle (≈100 g)</button></div>
    </Panel>
    <Readouts title="Karışım" items={[
      ['Kütleler', `m₁ = ${fmt(m1, 1)} g, m₂ = ${fmt(m2, 1)} g`],
      ['Özkütle', `d_k = (m₁ + m₂)/(V₁ + V₂) = ${fmt(m1 + m2, 1)} / ${fmt(s.V1 + s.V2)} = ${fmt(dm, 3)} g/cm³`, 'ok'],
      ['Eşit hacimde', `(d₁ + d₂)/2 = ${fmt((d1 + d2) / 2, 3)}`],
      ['Eşit kütlede', `2·d₁·d₂/(d₁ + d₂) = ${fmt((2 * d1 * d2) / (d1 + d2), 3)}`],
    ]} />
    <Steps title="Kural" lines={['d_karışım = toplam kütle / toplam hacim.', 'Karışımın özkütlesi iki özkütle arasındadır; hangi sıvıdan daha çok hacim varsa ona yakındır.', 'Eşit hacim → aritmetik ortalama. Eşit kütle → 2d₁d₂/(d₁ + d₂) (daha küçük).']} />
    <Note>Gerçekte su ile alkol karışınca toplam hacim biraz azalır; sınav soruları aksi belirtilmedikçe hacmi toplar.</Note>
  </>} />;
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const View = { buyukluk: Quantities, mv: MassVolume, tasirma: Cylinder, karisim: Mixture }[s.mode];
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><View s={s} set={set} /></div>;
}

const initial = { mode: 'mv', qi: 9, picks: ['su', 'aluminyum', 'alkol'], V: 20, m: 100, V0: 50, obj: 'aluminyum', mobj: 54, float: true, l1: 'su', V1: 100, l2: 'alkol', V2: 100 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'buyukluk' }, { mode: 'mv' }, { mode: 'mv' }],
  intro: 'Büyüklükleri sınıflandır (temel–türetilmiş, skaler–vektörel), kütle–hacim grafiğinde eğimi oku, dereceli kapla hacim ölç, iki sıvıyı karıştırıp özkütleyi hesapla.',
  lesson: [
    { id: 'temel', t: 0, title: 'Temel ve türetilmiş büyüklükler', context: 'Hız göstergesi km/h gösterir: bu birim, uzunluk ve zaman birimlerinden türetilmiştir.',
      say: 'Fizikte 7 temel büyüklük vardır; diğer bütün büyüklükler bunlardan türetilir. Örneğin hız = uzunluk / zaman, kuvvet = kütle × ivme.\nSoldaki tabloda her büyüklük iki bilgiyle yerleşir: temel mi türetilmiş mi, skaler mi vektörel mi?',
      setup: { mode: 'buyukluk', qi: 10 }, look: 'Ağırlık: türetilmiş ve vektörel. Kütleyi seç: temel ve skaler.',
      ask: { q: 'Aşağıdakilerden hangisi hem temel hem skaler büyüklüktür?', choices: ['Kuvvet', 'Sıcaklık', 'Hız'], answer: 1, why: 'Sıcaklık 7 temel büyüklükten biridir ve yönü yoktur. Kuvvet ve hız türetilmiş ve vektöreldir.' },
      rule: 'Temel: uzunluk, kütle, zaman, sıcaklık, akım, madde miktarı, ışık şiddeti. Yön gerekiyorsa vektörel.' },
    { id: 'birim', t: 0, title: 'Birimden büyüklüğü tanı', say: 'Bir birimi temel birimlere açınca hangi büyüklük olduğu anlaşılır: N = kg·m/s², J = N·m = kg·m²/s², Pa = N/m².\nSınavda "kg·m²/s² hangi büyüklüğün birimidir?" gibi sorular gelir: enerji (iş).',
      setup: { mode: 'buyukluk', qi: 11 },
      ask: { q: 'kg/(m·s²) hangi büyüklüğün birimidir?', choices: ['Kuvvet', 'Basınç', 'Enerji'], answer: 1, why: 'Pa = N/m² = (kg·m/s²)/m² = kg/(m·s²).' },
      rule: 'Birimi temel birimlere aç: kuvvet kg·m/s², enerji kg·m²/s², basınç kg/(m·s²), güç kg·m²/s³.' },
    { id: 'mv-1', t: 1, title: 'Kütle ve hacim madde miktarına bağlı', context: 'Bir kova su ile bir bardak suyun kütlesi farklıdır ama ikisi de sudur.',
      say: 'Kütle madde miktarının ölçüsüdür (eşit kollu terazi), hacim maddenin kapladığı yerdir (dereceli kap). İkisi de maddenin miktarına bağlıdır, bu yüzden maddeyi tanımaya yetmez.\nDüzensiz bir cismin hacmini dereceli kapta ölçeriz: seviye artışı = cismin hacmi.',
      setup: { mode: 'tasirma', V0: 50, obj: 'aluminyum', mobj: 54 }, look: '54 g alüminyum: seviye 50 → 70 mL. Hacim 20 cm³.',
      ask: { q: 'Kütleyi iki katına çıkarırsan (108 g) seviye kaç mL olur?', choices: ['70 mL', '90 mL', '100 mL'], answer: 1, why: 'Hacim de iki katına çıkar: 40 cm³; 50 + 40 = 90 mL.' },
      rule: 'Batan cismin hacmi = seviye artışı. 1 mL = 1 cm³.' },
    { id: 'mv-2', t: 2, title: 'Özkütle: m–V grafiğinin eğimi', say: 'Aynı maddeden alınan her örnekte m / V oranı aynıdır; bu orana özkütle denir: d = m / V.\nm–V grafiği orijinden geçen bir doğrudur; eğimi özkütledir. Daha dik doğru daha büyük özkütleli maddeye aittir.',
      setup: { mode: 'mv', picks: ['su', 'aluminyum', 'alkol'], V: 20, m: 100 }, look: 'Alüminyum doğrusu en dik (2,7). Alttaki küplerde 100 g alkol en büyük hacmi kaplıyor.',
      ask: { q: 'Eşit kütleli su, alüminyum ve alkolden hangisinin hacmi en büyüktür?', choices: ['Su', 'Alüminyum', 'Alkol'], answer: 2, why: 'V = m / d: kütle aynıyken özkütlesi en küçük (0,8) olan alkolün hacmi en büyük.' },
      rule: 'd = m / V ayırt edicidir. m–V doğrusunun eğimi = d; eşit kütlede küçük d → büyük V.' },
    { id: 'karisim', t: 2, title: 'Karışımın özkütlesi', say: 'İki sıvı karışınca d_k = (m₁ + m₂)/(V₁ + V₂). Sonuç her zaman iki özkütlenin arasındadır.\nEşit hacimde karıştırılırsa aritmetik ortalama: (d₁ + d₂)/2. Eşit kütlede karıştırılırsa 2d₁d₂/(d₁ + d₂); bu değer daha küçüktür çünkü hafif sıvının hacmi daha fazladır.',
      setup: { mode: 'karisim', l1: 'su', V1: 100, l2: 'alkol', V2: 100 }, look: 'Eşit hacim: 0,9. "Eşit kütle" düğmesine bas: yaklaşık 0,889.',
      ask: { q: '1 g/cm³ ve 3 g/cm³ özkütleli sıvılardan eşit kütlede karıştırılırsa d_k?', choices: ['2', '1,5', '1,75'], answer: 1, why: '2·1·3/(1 + 3) = 6/4 = 1,5 g/cm³.' },
      rule: 'Önce toplam kütleyi, sonra toplam hacmi bul; böl.' },
  ],
  questions: [
    q({ id: 'buyukluk', t: 0, exam: 'TYT', title: 'Temel ve vektörel büyüklükler', topic: 'Fizik bilimine giriş',
      stem: 'Kütle, ağırlık, sıcaklık, hız ve basınç büyüklükleri ile ilgili;\nI. Kütle ve sıcaklık temel büyüklüktür.\nII. Ağırlık ve hız vektörel büyüklüktür.\nIII. Basınç vektörel büyüklüktür.',
      ask: 'yargılarından hangileri doğrudur?', choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'II ve III', E: 'I, II ve III' }, answer: 'C',
      setup: { mode: 'buyukluk', qi: 12 }, build: 'Büyüklükler: sırayla kütle, ağırlık, sıcaklık, hız, basınç seç.', look: 'Basınç türetilmiş ve skaler.',
      explanation: 'Kütle ve sıcaklık temel (I doğru). Ağırlık (kuvvet) ve hız vektörel (II doğru). Basınç skalerdir (III yanlış).', rule: 'Basınç yönsüzdür; basınç kuvveti ise vektöreldir.' }),
    q({ id: 'grafik', t: 2, exam: 'TYT', title: 'Kütle–hacim grafiği', topic: 'Özkütle',
      stem: 'Kütle–hacim grafiğinde X maddesinin doğrusu (20 cm³; 54 g), Y maddesinin doğrusu (20 cm³; 20 g) noktasından geçmektedir.\nEşit kütleli X ve Y örneklerinin hacimleri oranı V_X / V_Y kaçtır?',
      choices: { A: '10/27', B: '1/2', C: '1', D: '27/20', E: '27/10' }, answer: 'A',
      setup: { mode: 'mv', picks: ['aluminyum', 'su'], V: 20, m: 100 }, build: 'Kütle–hacim: 1. madde alüminyum, 2. madde su; hacim 20 cm³.',
      look: 'd_X = 2,7, d_Y = 1. Eşit kütlede küpler: alüminyum küçük.',
      explanation: 'd_X = 54/20 = 2,7 g/cm³, d_Y = 20/20 = 1 g/cm³. Eşit kütlede V = m/d: V_X/V_Y = d_Y/d_X = 1/2,7 = 10/27.', rule: 'Eşit kütlede hacimler özkütlelerle ters orantılı.' }),
    q({ id: 'kap', t: 1, exam: 'TYT', title: 'Dereceli kapta hacim', topic: 'Kütle ve hacim',
      stem: 'İçinde 50 mL su bulunan dereceli kaba 156 g kütleli demir parçası (d = 7,8 g/cm³) bırakılıyor.\nSu seviyesi kaç mL\'yi gösterir?',
      choices: { A: '56', B: '62', C: '70', D: '78', E: '106' }, answer: 'C',
      setup: { mode: 'tasirma', V0: 50, obj: 'demir', mobj: 156 }, build: 'Dereceli kap: 50 mL su, demir, 156 g.',
      look: 'Cismin hacmi 20 cm³; seviye 70 mL.', explanation: 'V = m/d = 156/7,8 = 20 cm³. Seviye 50 + 20 = 70 mL.', rule: 'Seviye artışı batan hacme eşit.' }),
    q({ id: 'karisim', t: 2, exam: 'TYT', title: 'Eşit kütle karışımı', topic: 'Özkütle',
      stem: 'Özkütleleri 1 g/cm³ ve 0,8 g/cm³ olan, birbirine karışabilen iki sıvıdan eşit kütlelerde alınıp karıştırılıyor.\nKarışımın özkütlesi kaç g/cm³\'tür? (Hacim değişimi yoktur.)',
      choices: { A: '0,80', B: '0,84', C: '0,88…', D: '0,90', E: '0,92' }, answer: 'C',
      setup: { mode: 'karisim', l1: 'su', V1: 100, l2: 'alkol', V2: 125 }, build: 'Karışım: su 100 cm³ (100 g), alkol 125 cm³ (100 g).',
      look: 'd_k = 200/225 ≈ 0,889 g/cm³.', explanation: 'm = 100 g alırsak V_su = 100, V_alkol = 125 cm³. d = 200/225 = 8/9 ≈ 0,89 g/cm³.\nFormül: 2·1·0,8/1,8 = 0,888…', rule: 'Eşit kütle karışımı aritmetik ortalamadan küçüktür.' }),
  ],
  tips: [
    { title: 'Büyüklük sınıflandırma', see: '"temel", "türetilmiş", "skaler", "vektörel"', look: 'Büyüklükler tablosu.', rule: '7 temel büyüklük; yön gerektiren vektörel.', trap: 'Kütle skaler, ağırlık vektörel; basınç skaler.' },
    { title: 'm–V grafiği', see: 'orijinden geçen doğrular', look: 'Kütle–hacim modunda eğim.', rule: 'Eğim = d; eşit kütlede V ∝ 1/d, eşit hacimde m ∝ d.' },
    { title: 'Taşırma / dereceli kap', see: '"taşan su", "seviye yükselir"', look: 'Dereceli kap modu.', rule: 'Seviye artışı = batan hacim.' },
    { title: 'Karışım', see: '"karıştırılıyor", "eşit kütle", "eşit hacim"', look: 'Karışım modu düğmeleri.', rule: 'd = Σm / ΣV; eşit hacim → ortalama, eşit kütle → 2d₁d₂/(d₁ + d₂).' },
  ],
};
