import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { block, clamp, fmt, force, q, useClock, PlayBar } from '../labkit.jsx';

const g = 10;
const LIQUIDS = { su: ['Su', 1], zeytinyagi: ['Zeytinyağı', 0.9], alkol: ['Alkol', 0.8], tuzlu: ['Tuzlu su', 1.2], civa: ['Cıva', 13.6] };
const MODES = [{ value: 'kati', label: 'Katı' }, { value: 'sivi', label: 'Sıvı' }, { value: 'pascal', label: 'Pascal' }, { value: 'gaz', label: 'Gaz' }, { value: 'bernoulli', label: 'Bernoulli' }, { value: 'kaldirma', label: 'Kaldırma' }];

/* ---------- Katı basıncı ---------- */
function Solid({ s, set }) {
  const faces = [['ab', s.a, s.b, s.c], ['ac', s.a, s.c, s.b], ['bc', s.b, s.c, s.a]];
  const W = s.G * (s.stack ? 2 : 1);
  const items = [];
  let x = 0.4;
  const Ps = faces.map(([, w, d]) => W / (w * d));
  const Pmax = Math.max(...Ps);
  faces.forEach(([id, w, d, h], i) => {
    const sel = id === s.face;
    const color = sel ? 'red' : 'blue';
    items.push(...block({ x, y: 0, w, h, color, fillOpacity: 0.12 + 0.5 * (Ps[i] / Pmax), label: `${fmt(w)}×${fmt(d)} taban` }));
    if (s.stack) items.push(...block({ x, y: h, w, h, color: 'line', fillOpacity: 0.15 }));
    items.push({ type: 'text', x: x + w / 2, y: -0.45, text: `P = ${fmt(Ps[i], 1)} Pa`, anchor: 'middle', color });
    items.push({ type: 'point', x: x + w / 2, y: 0, color, r: sel ? 6 : 3 });
    x += w + 0.8;
  });
  items.push({ type: 'segment', from: [0, 0], to: [x, 0], color: 'black', width: 2.4 });
  const sel = faces.find(([id]) => id === s.face);
  const A = sel[1] * sel[2];
  const P = W / A;
  return <LabGrid visual={<>
    <Plot x={[0, Math.max(9, x)]} y={[-0.9, Math.max(3.5, (s.stack ? 2 : 1) * Math.max(s.a, s.b, s.c) + 0.5)]} equal axes={false} items={items} ariaLabel="Aynı blok üç farklı yüzeyi üzerinde" />
    <div className="kit-legend"><span>Aynı blok üç yüzeyi üzerinde: renk koyulaştıkça basınç büyük. Kırmızı: seçili yüz.</span></div>
  </>} side={<>
    <Panel title="Blok (dikdörtgenler prizması)">
      <Slider label="Ağırlık G" value={s.G} min={6} max={120} step={6} unit="N" onChange={(G) => set({ G })} />
      <Slider label="Kenar a" value={s.a} min={0.5} max={3} step={0.5} unit="m" onChange={(a) => set({ a })} />
      <Slider label="Kenar b" value={s.b} min={0.5} max={3} step={0.5} unit="m" onChange={(b) => set({ b })} />
      <Slider label="Kenar c" value={s.c} min={0.5} max={3} step={0.5} unit="m" onChange={(c) => set({ c })} />
      <Choice label="Yere değen yüz" options={faces.map(([id, w, d]) => ({ value: id, label: `${fmt(w)}×${fmt(d)}` }))} value={s.face} onChange={(face) => set({ face })} />
      <Toggle label="Üstüne özdeş blok koy" checked={s.stack} onChange={(stack) => set({ stack })} />
    </Panel>
    <Readouts title="Seçili yüz" items={[
      ['Basınç kuvveti', `F = toplam ağırlık = ${fmt(W)} N (yüz değişse de aynı)`],
      ['Temas alanı', `A = ${fmt(sel[1])}·${fmt(sel[2])} = ${fmt(A)} m²`],
      ['Basınç', `P = F / A = ${fmt(W)} / ${fmt(A)} = ${fmt(P, 2)} Pa`, 'ok'],
      ['En büyük / en küçük', `${fmt(Math.max(...Ps) / Math.min(...Ps), 3)} (= en büyük alan / en küçük alan)`],
    ]} />
    <Steps title="Kural" lines={['Katılar kuvveti aynen iletir: zemine etki eden basınç kuvveti ağırlığa eşittir.', 'P = F / A: aynı ağırlıkta küçük yüzey büyük basınç yapar.', 'Blok devrilse ya da çevrilse F değişmez, yalnız A ve P değişir.', 'Özdeş blok üst üste konunca F ve P iki katına çıkar.']} />
  </>} />;
}

/* ---------- Durgun sıvı basıncı ---------- */
const SHAPES = { duz: [1, 1], genis: [1, 1.7], dar: [1, 0.45] };
function Liquid({ s, set }) {
  const [w0, wTop] = SHAPES[s.shape];
  const H = 2.2;
  const wAt = (y) => w0 + (wTop - w0) * (y / H);
  const d1 = LIQUIDS[s.liq][1] * 1000;
  const d2 = LIQUIDS[s.liq2][1] * 1000;
  const h2 = s.two ? s.h2 : 0;
  const top = s.h + h2;
  const P = (depth) => {
    const inTop = Math.min(depth, h2);
    const inBottom = Math.max(0, depth - h2);
    return (inTop * d2 + inBottom * d1) * g + (s.p0 ? 100000 : 0);
  };
  const Pbottom = P(top);
  // Kare kesitli kesik piramit: kesit alanı A·(w(y)/w0)²
  const volume = (a, b) => { let v = 0; const n = 200; for (let i = 0; i < n; i += 1) { const y = a + ((b - a) * (i + 0.5)) / n; v += s.A * (wAt(y) / w0) ** 2 * ((b - a) / n); } return v; };
  const Gliq = (volume(0, s.h) * d1 + volume(s.h, top) * d2) * g;
  const Fbottom = (Pbottom - (s.p0 ? 100000 : 0)) * s.A;
  const probeDepth = clamp(top - s.py, 0, top);
  const wall = (y) => wAt(y);
  const items = [
    { type: 'poly', points: [[-wall(H), H], [-w0, 0], [w0, 0], [wall(H), H]], color: 'black', width: 3 },
    { type: 'poly', points: [[-w0, 0], [w0, 0], [wall(s.h), s.h], [-wall(s.h), s.h]], closed: true, color: 'blue', fill: 'blue', fillOpacity: 0.28, stroke: false },
  ];
  if (s.two) items.push({ type: 'poly', points: [[-wall(s.h), s.h], [wall(s.h), s.h], [wall(top), top], [-wall(top), top]], closed: true, color: 'warn', fill: 'warn', fillOpacity: 0.3, stroke: false });
  items.push({ type: 'segment', from: [-w0 - 0.15, 0], to: [-w0 - 0.15, top], color: 'ink', width: 1.4 }, { type: 'text', x: -w0 - 0.2, y: top / 2, text: `h = ${fmt(top, 2)} m`, anchor: 'end', color: 'ink' });
  items.push({ type: 'segment', from: [s.px, s.py], to: [s.px, top], color: 'red', dashed: true });
  items.push({ type: 'point', x: s.px, y: s.py, color: 'red', r: 7, label: `P = ${fmt(P(probeDepth) / 1000, 2)} kPa`, onDrag: (px, py) => set({ px: clamp(px, -wall(py) + 0.1, wall(py) - 0.1), py: clamp(py, 0.02, top) }), aria: 'Basınç ölçer' });
  for (let k = 0; k < 5; k += 1) { const x = -w0 + (2 * w0 * (k + 0.5)) / 5; items.push(...force([x, -0.05], [0, -1], 0.28, 'warn')); }
  const graph = [{ type: 'poly', points: Array.from({ length: 41 }, (_, i) => { const dpt = (top * i) / 40; return [dpt, P(dpt) / 1000]; }), color: 'blue', width: 2.6 },
    { type: 'point', x: probeDepth, y: P(probeDepth) / 1000, color: 'red', r: 6 }];
  return <LabGrid visual={<>
    <Plot x={[-2, 2]} y={[-0.4, 2.4]} equal axes={false} items={items} ariaLabel="Kap, sıvı ve basınç ölçer" />
    <Plot x={[0, Math.max(0.5, top)]} y={[s.p0 ? 95 : 0, Math.max(1, P(top) / 1000) * 1.1]} height={190} items={graph} xLabel="derinlik (m)" yLabel="P (kPa)" ariaLabel="Basınç–derinlik grafiği" />
    <div className="kit-legend"><span>Kırmızı ölçeri sıvının içinde sürükle: basınç yalnız derinliğe bağlı; yatayda değişmez.</span></div>
  </>} side={<>
    <Panel title="Kap ve sıvı">
      <Choice label="Kap şekli" options={[{ value: 'duz', label: 'Düz' }, { value: 'genis', label: 'Yukarı genişleyen' }, { value: 'dar', label: 'Yukarı daralan' }]} value={s.shape} onChange={(shape) => set({ shape })} />
      <Choice label="Sıvı" options={Object.entries(LIQUIDS).map(([value, [label]]) => ({ value, label }))} value={s.liq} onChange={(liq) => set({ liq })} />
      <Slider label="Sıvı yüksekliği" value={s.h} min={0.1} max={s.two ? 1.4 : 2} step={0.05} unit="m" onChange={(h) => set({ h })} />
      <Slider label="Taban alanı A" value={s.A} min={0.1} max={1} step={0.05} unit="m²" onChange={(A) => set({ A })} />
      <Toggle label="Üstüne karışmayan ikinci sıvı" checked={s.two} onChange={(two) => set({ two, h: Math.min(s.h, 1.4) })} />
      {s.two && <><Choice options={Object.entries(LIQUIDS).filter(([k]) => k !== 'civa').map(([value, [label]]) => ({ value, label }))} value={s.liq2} onChange={(liq2) => set({ liq2 })} />
        <Slider label="İkinci sıvı kalınlığı" value={s.h2} min={0.1} max={0.8} step={0.05} unit="m" onChange={(h2) => set({ h2 })} /></>}
      <Toggle label="Açık hava basıncını ekle (100 kPa)" checked={s.p0} onChange={(p0) => set({ p0 })} />
    </Panel>
    <Readouts title="Tabanda" items={[
      ['Sıvı basıncı', s.two ? `P = (h₂·d₂ + h₁·d₁)·g = (${fmt(h2)}·${fmt(d2)} + ${fmt(s.h)}·${fmt(d1)})·10 = ${fmt(Pbottom - (s.p0 ? 100000 : 0), 0)} Pa` : `P = h·d·g = ${fmt(s.h)}·${fmt(d1)}·10 = ${fmt(Pbottom - (s.p0 ? 100000 : 0), 0)} Pa`, 'ok'],
      s.p0 && ['Toplam basınç', `${fmt(Pbottom / 1000, 2)} kPa (açık hava dahil)`],
      ['Tabana basınç kuvveti', `F = P·A = ${fmt(Fbottom, 0)} N`],
      ['Sıvının ağırlığı', `G = ${fmt(Gliq, 0)} N`],
      ['Karşılaştırma', Math.abs(Fbottom - Gliq) < 0.5 ? 'F = G (düz kap)' : Fbottom > Gliq ? 'F > G (yukarı daralan kap)' : 'F < G (yukarı genişleyen kap)', 'warn'],
      ['Ölçer', `derinlik ${fmt(probeDepth, 2)} m → ${fmt(P(probeDepth) / 1000, 2)} kPa`],
    ]} />
    <Steps title="Kural" lines={['P = h·d·g: yalnız derinlik ve sıvının özkütlesi belirler; kabın şekli ve sıvı miktarı belirlemez.', 'Tabana basınç kuvveti F = P·A. Düz kapta F = G; yukarı genişleyende F < G; yukarı daralanda F > G.', 'Aynı derinlikteki bütün noktalarda basınç eşittir (bileşik kaplar).', 'Karışmayan sıvılarda basınçlar katman katman toplanır.']} />
  </>} />;
}

/* ---------- Pascal ---------- */
function Press({ s, set }) {
  const F2 = (s.F1 * s.A2) / s.A1;
  const x2 = (s.x1 * s.A1) / s.A2;
  const w1 = 0.25 * Math.sqrt(s.A1); const w2 = 0.25 * Math.sqrt(s.A2);
  const L1 = 2.2 - s.x1 * 0.1; const L2 = 2.2 + x2 * 0.1;
  const xl = 0; const xr = 3.6;
  const items = [
    { type: 'poly', points: [[xl - w1 / 2, 3.2], [xl - w1 / 2, 0], [xr + w2 / 2, 0], [xr + w2 / 2, 3.2]], color: 'black', width: 3 },
    { type: 'poly', points: [[xl + w1 / 2, 3.2], [xl + w1 / 2, 0.6], [xr - w2 / 2, 0.6], [xr - w2 / 2, 3.2]], color: 'black', width: 3 },
    { type: 'poly', points: [[xl - w1 / 2, L1], [xl - w1 / 2, 0], [xr + w2 / 2, 0], [xr + w2 / 2, L2], [xr - w2 / 2, L2], [xr - w2 / 2, 0.6], [xl + w1 / 2, 0.6], [xl + w1 / 2, L1]], closed: true, color: 'blue', fill: 'blue', fillOpacity: 0.28, stroke: false },
    ...block({ x: xl - w1 / 2, y: L1, w: w1, h: 0.18, color: 'ink' }),
    ...block({ x: xr - w2 / 2, y: L2, w: w2, h: 0.18, color: 'ink' }),
    ...force([xl, L1 + 1.1], [0, -1], 0.9, 'red', `F₁ = ${fmt(s.F1)} N`),
    ...block({ x: xr - 0.4, y: L2 + 0.18, w: 0.8, h: 0.5, color: 'green', label: `${fmt(F2, 0)} N` }),
    { type: 'text', x: xl, y: 0.2, text: `A₁ = ${fmt(s.A1)} cm²`, anchor: 'middle', dy: 26, color: 'ink' },
    { type: 'text', x: xr, y: 0.2, text: `A₂ = ${fmt(s.A2)} cm²`, anchor: 'middle', dy: 26, color: 'ink' },
  ];
  if (s.x1 > 0) items.push({ type: 'text', x: xl + w1, y: L1, text: `↓ ${fmt(s.x1)} cm`, color: 'red' }, { type: 'text', x: xr + w2 / 2 + 0.1, y: L2, text: `↑ ${fmt(x2, 2)} cm`, color: 'green' });
  return <LabGrid visual={<Plot x={[-1.5, 5.5]} y={[-0.6, 3.9]} equal axes={false} items={items} ariaLabel="Su cenderesi" />} side={<>
    <Panel title="Su cenderesi (hidrolik pres)">
      <Slider label="Küçük piston kuvveti F₁" value={s.F1} min={5} max={200} step={5} unit="N" onChange={(F1) => set({ F1 })} />
      <Slider label="Küçük piston alanı A₁" value={s.A1} min={5} max={50} step={5} unit="cm²" onChange={(A1) => set({ A1 })} />
      <Slider label="Büyük piston alanı A₂" value={s.A2} min={50} max={500} step={10} unit="cm²" onChange={(A2) => set({ A2 })} />
      <Slider label="Küçük pistonu it" value={s.x1} min={0} max={10} step={1} unit="cm" onChange={(x1) => set({ x1 })} />
    </Panel>
    <Readouts title="Basınç aynen iletilir" items={[
      ['Basınç', `P = F₁/A₁ = ${fmt(s.F1)}/${fmt(s.A1)} = ${fmt(s.F1 / s.A1, 3)} N/cm²`],
      ['Büyük piston', `F₂ = P·A₂ = ${fmt(F2, 1)} N`, 'ok'],
      ['Kuvvet kazancı', `F₂/F₁ = A₂/A₁ = ${fmt(s.A2 / s.A1, 2)}`],
      ['Yol', `x₂ = x₁·A₁/A₂ = ${fmt(x2, 3)} cm`],
      ['İş', `F₁·x₁ = ${fmt(s.F1 * s.x1 / 100, 3)} J = F₂·x₂ = ${fmt(F2 * x2 / 100, 3)} J`],
    ]} />
    <Steps title="Pascal ilkesi" lines={['Kapalı kaptaki sıvıya uygulanan basınç, sıvının her noktasına ve her yöne aynen iletilir.', 'F₁/A₁ = F₂/A₂: alan kaç katsa kuvvet o kadar kat büyür.', 'Kuvvetten kazanılan, yoldan kaybedilir: iş değişmez (enerji korunur).']} />
  </>} />;
}

/* ---------- Gaz ve açık hava basıncı ---------- */
function Gas({ s, set }) {
  const P0 = 76 - s.alt / 105; // cmHg, yaklaşık
  const dl = LIQUIDS[s.bliq][1];
  const hcm = (P0 * 13.6) / dl;
  if (s.gtype === 'barometre') {
    const scale = s.bliq === 'civa' ? 100 : 1200;
    const tube = scale * 1.15;
    const ang = s.tilt;
    const len = hcm / Math.cos((ang * Math.PI) / 180);
    const sx = Math.sin((ang * Math.PI) / 180); const cy = Math.cos((ang * Math.PI) / 180);
    const base = [0, 0.12 * scale];
    const tip = [base[0] + sx * tube, base[1] + cy * tube];
    const lev = [base[0] + sx * Math.min(len, tube), base[1] + cy * Math.min(len, tube)];
    const items = [
      { type: 'rect', x: -0.45 * scale, y: 0, w: 0.9 * scale, h: 0.16 * scale, color: s.bliq === 'civa' ? 'var(--chart-slate)' : 'blue', opacity: 0.45 },
      { type: 'segment', from: base, to: tip, color: 'black', width: 9 },
      { type: 'segment', from: base, to: lev, color: s.bliq === 'civa' ? 'var(--chart-slate)' : 'blue', width: 6 },
      { type: 'segment', from: [0.4 * scale, base[1]], to: [0.4 * scale, base[1] + Math.min(hcm, tube)], color: 'red', width: 2 },
      { type: 'text', x: 0.42 * scale, y: base[1] + Math.min(hcm, tube) / 2, text: `h = ${fmt(hcm, 1)} cm`, color: 'red' },
      { type: 'segment', from: lev, to: [0.4 * scale, lev[1]], color: 'red', dashed: true },
    ];
    if (len < tube) items.push({ type: 'text', x: (lev[0] + tip[0]) / 2, y: (lev[1] + tip[1]) / 2, text: 'boşluk', dx: 10, color: 'ink' });
    return <LabGrid visual={<Plot x={[-0.6 * scale, 1 * scale]} y={[-0.05 * scale, 1.4 * scale]} equal axes={false} items={items} ariaLabel="Torricelli deneyi" />} side={<>
      <Panel title="Torricelli deneyi"><GasMode s={s} set={set} />
        <Slider label="Yükseklik (rakım)" value={s.alt} min={0} max={3000} step={100} unit="m" onChange={(alt) => set({ alt })} />
        <Choice label="Borudaki sıvı" options={[{ value: 'civa', label: 'Cıva' }, { value: 'su', label: 'Su' }]} value={s.bliq} onChange={(bliq) => set({ bliq })} />
        <Slider label="Boruyu eğ" value={s.tilt} min={0} max={60} step={5} unit="°" onChange={(tilt) => set({ tilt })} />
      </Panel>
      <Readouts title="Ölçüm" items={[
        ['Açık hava basıncı', `P₀ ≈ ${fmt(P0, 1)} cmHg (deniz seviyesinde 76)`],
        ['Sütunun düşey yüksekliği', `h = P₀·13,6 / d = ${fmt(hcm, 1)} cm`, 'ok'],
        ['Borudaki sütun uzunluğu', `${fmt(len, 1)} cm (eğilince uzar, h aynı)`],
      ]} />
      <Steps title="Kural" lines={['Açık hava basıncı, sıvı sütununun düşey yüksekliğini dengeler: P₀ = h·d·g.', 'Borunun kesiti ve eğikliği h\'yi değiştirmez; eğik boruda sütun uzar.', 'Yukarı çıkıldıkça hava inceldiği için P₀ ve h azalır.', 'Su cıvadan 13,6 kat hafif: aynı basınç için sütun 13,6 kat uzun (yaklaşık 10 m).']} />
    </>} />;
  }
  const dh = s.pgas - P0;
  const items = [
    { type: 'circle', cx: -2, cy: 1.5, r: 1, color: 'ink', fill: 'warn', fillOpacity: 0.2 },
    { type: 'text', x: -2, y: 1.5, text: `gaz ${fmt(s.pgas)} cmHg`, anchor: 'middle', color: 'ink' },
    { type: 'segment', from: [-1, 1.5], to: [0, 1.5], color: 'black', width: 6 },
    { type: 'segment', from: [0, 1.5], to: [0, -0.5], color: 'black', width: 6 },
    { type: 'segment', from: [0, -0.5], to: [1.5, -0.5], color: 'black', width: 6 },
    { type: 'segment', from: [1.5, -0.5], to: [1.5, 3.2], color: 'black', width: 6 },
    { type: 'segment', from: [0, -0.5], to: [0, 0.6 - dh / 40], color: 'var(--chart-slate)', width: 5 },
    { type: 'segment', from: [1.5, -0.5], to: [1.5, 0.6 + dh / 40], color: 'var(--chart-slate)', width: 5 },
    { type: 'segment', from: [0.1, 0.6 - dh / 40], to: [1.4, 0.6 - dh / 40], color: 'red', dashed: true },
    { type: 'text', x: 1.7, y: 0.6, text: `h = ${fmt(Math.abs(dh), 1)} cm`, color: 'red' },
    { type: 'text', x: 1.5, y: 3.2, text: 'açık uç (P₀)', anchor: 'middle', dy: -8, color: 'ink' },
  ];
  return <LabGrid visual={<Plot x={[-3.4, 3.4]} y={[-1, 3.6]} equal axes={false} items={items} ariaLabel="Açık uçlu manometre" />} side={<>
    <Panel title="Açık uçlu manometre (cıvalı)"><GasMode s={s} set={set} />
      <Slider label="Gaz basıncı" value={s.pgas} min={40} max={110} step={1} unit="cmHg" onChange={(pgas) => set({ pgas })} />
      <Slider label="Rakım" value={s.alt} min={0} max={3000} step={100} unit="m" onChange={(alt) => set({ alt })} />
    </Panel>
    <Readouts title="Ölçüm" items={[
      ['Açık hava', `P₀ ≈ ${fmt(P0, 1)} cmHg`],
      ['Düzey farkı', `h = P_gaz − P₀ = ${fmt(dh, 1)} cmHg`, 'ok'],
      ['Yorum', dh > 0 ? 'Gaz tarafı alçakta: gaz basıncı P₀\'dan büyük.' : dh < 0 ? 'Gaz tarafı yüksekte: gaz basıncı P₀\'dan küçük.' : 'Düzeyler eşit: P_gaz = P₀.'],
    ]} />
    <Steps title="Kural" lines={['Aynı sıvının aynı yatay düzeyindeki noktalarda basınç eşittir.', 'P_gaz = P₀ + h (cıva hangi kolda yüksekse o koldaki basınç küçüktür).', 'Kapalı kaptaki gaz her yöne aynı basıncı uygular.']} />
  </>} />;
}
const GasMode = ({ s, set }) => <Choice options={[{ value: 'barometre', label: 'Barometre' }, { value: 'manometre', label: 'Manometre' }]} value={s.gtype} onChange={(gtype) => set({ gtype })} />;

/* ---------- Bernoulli ---------- */
function Flow({ s, set }) {
  const clock = useClock(4, [], 1, true);
  const [t] = clock;
  const R1 = 1; const R2 = Math.sqrt(1 / s.ratio);
  const v2 = s.v1 * s.ratio;
  const dP = (0.5 * 1000 * (v2 * v2 - s.v1 * s.v1)) / 1000; // kPa
  const P2 = s.P1 - dP;
  const radius = (x) => (x < 3 ? R1 : x < 4 ? R1 + (R2 - R1) * (x - 3) : x < 6 ? R2 : x < 7 ? R2 + (R1 - R2) * (x - 6) : R1);
  const top = (x) => 0.5 + radius(x) / 2; const bot = (x) => -0.5 - radius(x) / 2 + 1;
  const xs = Array.from({ length: 101 }, (_, i) => i / 10);
  const items = [
    { type: 'poly', points: xs.map((x) => [x, top(x)]), color: 'black', width: 3 },
    { type: 'poly', points: xs.map((x) => [x, bot(x)]), color: 'black', width: 3 },
    { type: 'poly', points: [...xs.map((x) => [x, top(x)]), ...xs.slice().reverse().map((x) => [x, bot(x)])], closed: true, color: 'blue', fill: 'blue', fillOpacity: 0.15, stroke: false },
  ];
  for (let lane = 0; lane < 3; lane += 1) for (let k = 0; k < 10; k += 1) {
    // Parçacık: yerel hız ∝ 1 / kesit; konumu zamanla ilerlet
    const phase = (k / 10 + (t / 4) * (s.v1 / 2)) % 1;
    let x = 0; let tau = 0; const goal = phase * 10;
    while (x < 10 && tau < goal) { const step = 0.02; tau += step * (radius(x) ** 2) / (R1 ** 2) * (10 / 10); x += step; }
    const f = (lane + 1) / 4;
    items.push({ type: 'point', x, y: bot(x) + (top(x) - bot(x)) * f, color: 'navy', r: 2.5 });
  }
  const tubes = [[1.5, s.P1], [5, P2], [8.5, s.P1]];
  tubes.forEach(([x, P]) => {
    const yb = top(x);
    const h = Math.max(0, P / 10);
    items.push({ type: 'segment', from: [x - 0.2, yb], to: [x - 0.2, 4.6], color: 'ink', width: 1.5 }, { type: 'segment', from: [x + 0.2, yb], to: [x + 0.2, 4.6], color: 'ink', width: 1.5 });
    items.push({ type: 'rect', x: x - 0.19, y: yb, w: 0.38, h: Math.min(h, 4.6 - yb), color: 'blue', opacity: 0.45 });
    items.push({ type: 'text', x, y: Math.min(4.6, yb + h), text: `${fmt(P, 1)} kPa`, anchor: 'middle', dy: -6, color: 'ink' });
  });
  items.push({ type: 'text', x: 1.5, y: 0, text: `v₁ = ${fmt(s.v1, 1)} m/s`, anchor: 'middle', color: 'navy' }, { type: 'text', x: 5, y: 0.5, text: `v₂ = ${fmt(v2, 1)} m/s`, anchor: 'middle', color: 'red', dy: 4 });
  return <LabGrid top={<PlayBar clock={clock} T={4} label="▶ Akıt" />} visual={<>
    <Plot x={[-0.2, 10.2]} y={[-0.8, 5]} equal axes={false} items={items} ariaLabel="Daralan boruda akış ve basınç tüpleri" />
    <div className="kit-legend"><span>Dik tüplerdeki su yüksekliği o kesitteki (gösterge) basıncı gösterir: dar kesitte hız artar, basınç düşer.</span></div>
  </>} side={<>
    <Panel title="Boru">
      <Slider label="Geniş kesitte hız v₁" value={s.v1} min={0.5} max={4} step={0.5} unit="m/s" onChange={(v1) => set({ v1 })} />
      <Slider label="Kesit oranı A₁/A₂" value={s.ratio} min={1} max={4} step={0.5} onChange={(ratio) => set({ ratio })} />
      <Slider label="Geniş kesitte basınç P₁" value={s.P1} min={5} max={40} step={1} unit="kPa" onChange={(P1) => set({ P1 })} />
    </Panel>
    <Readouts title="Hesap (su, yatay boru)" items={[
      ['Süreklilik', `A₁·v₁ = A₂·v₂ → v₂ = ${fmt(s.ratio)}·${fmt(s.v1)} = ${fmt(v2, 2)} m/s`],
      ['Basınç düşüşü', `ΔP = ½·ρ·(v₂² − v₁²) = ${fmt(dP, 2)} kPa`],
      ['Dar kesitte', `P₂ = ${fmt(P2, 2)} kPa`, P2 < 0 ? 'bad' : 'ok'],
    ]} />
    <Steps title="Bernoulli ilkesi" lines={['Aynı akışkan için A·v sabittir: kesit daralınca hız artar.', 'Akışkanın hızının büyük olduğu yerde basıncı küçüktür.', 'Örnekler: uçak kanadı (üstte hızlı hava → alçak basınç), fırtınada çatının kalkması, yan yana giden gemilerin birbirine yaklaşması, püskürtme şişesi.']} />
  </>} />;
}

/* ---------- Kaldırma kuvveti ---------- */
function Buoyancy({ s, set }) {
  const side = Math.cbrt(s.V); // dm
  const ds = LIQUIDS[s.kliq][1];
  const m = s.V * s.dc; const G = m * g;
  const Acont = 24; const h0 = 3; const W = 6;
  let yb; let hs;
  if (s.free) {
    if (s.dc < ds) { hs = side * (s.dc / ds); } else { hs = side; }
    // seviye: h0 + (side² hs)/A
    const level = h0 + (side * side * hs) / Acont;
    yb = s.dc < ds ? level - hs : s.dc === ds ? Math.max(0, level - side - 0.6) : 0;
  } else {
    yb = s.y;
    hs = clamp((h0 - yb) / (1 - (side * side) / Acont), 0, side);
    if (yb <= 0) hs = Math.min(side, clamp(h0 / (1 - (side * side) / Acont), 0, side));
  }
  const level = h0 + (side * side * hs) / Acont;
  const Vb = side * side * hs;
  const Fk = Vb * ds * g;
  const onBottom = yb <= 1e-6;
  const T = s.free ? 0 : Math.max(0, G - Fk);
  const N = s.free ? (s.dc > ds ? G - Fk : 0) : onBottom ? Math.max(0, G - Fk - T) : 0;
  const cx = 0;
  const items = [
    { type: 'poly', points: [[-W / 2, 6.5], [-W / 2, 0], [W / 2, 0], [W / 2, 6.5]], color: 'black', width: 3 },
    { type: 'rect', x: -W / 2, y: 0, w: W, h: level, color: 'blue', opacity: 0.22 },
    { type: 'hline', y: h0, color: 'blue', dashed: true, width: 1 },
    ...block({ x: cx - side / 2, y: yb, w: side, h: side, color: s.dc > ds ? 'red' : s.dc < ds ? 'green' : 'warn', fillOpacity: 0.45, label: `${fmt(s.dc)} g/cm³` }),
  ];
  if (!s.free) {
    items.push({ type: 'segment', from: [cx, yb + side], to: [cx, 7.4], color: 'ink', width: 1.6 });
    items.push(...block({ x: cx - 0.35, y: 7.4, w: 0.7, h: 1.1, color: 'ink', fillOpacity: 0.1, label: `${fmt(T, 1)} N` }));
    items.push({ type: 'point', x: cx, y: yb + side, color: 'red', r: 7, onDrag: (_, py) => set({ y: clamp(py - side, 0, 6.8 - side) }), aria: 'Cismi indir/kaldır' });
  }
  const mid = [cx + side / 2 + 0.15, yb + side / 2];
  items.push(...force([mid[0], yb + side / 2], [0, -G], 0.04, 'red', `G = ${fmt(G, 1)} N`, 0.4));
  if (Fk > 0.01) items.push(...force([cx - side / 2 - 0.15, yb + hs / 2], [0, Fk], 0.04, 'green', `F_k = ${fmt(Fk, 1)} N`, 0.4));
  // Grafik: batma miktarına göre Fk ve T
  const gp = [{ type: 'fn', f: (x) => Math.min(x, side) * side * side * ds * g, color: 'green', domain: [0, side * 1.3] },
    { type: 'fn', f: (x) => Math.max(0, G - Math.min(x, side) * side * side * ds * g), color: 'red', domain: [0, side * 1.3] },
    { type: 'vline', x: hs, color: 'navy' }];
  return <LabGrid top={<Toggle label="İpi kes: cismi serbest bırak" checked={s.free} onChange={(free) => set({ free })} />} visual={<>
    <Plot x={[-4.2, 4.2]} y={[-0.3, 8.8]} equal axes={false} items={items} ariaLabel="Dinamometreye asılı cisim ve sıvı" />
    <Plot x={[0, side * 1.3]} y={[0, Math.max(G, side ** 3 * ds * g) * 1.15]} height={180} items={gp} xLabel="batan yükseklik (dm)" yLabel="kuvvet (N)" ariaLabel="Kaldırma kuvveti ve dinamometre değeri" />
    <div className="kit-legend"><span><i style={{ background: 'var(--pen-green)' }} />kaldırma kuvveti</span><span><i style={{ background: 'var(--pen-red)' }} />dinamometre (G − F_k)</span><span>Kırmızı noktayı sürükleyerek cismi indir.</span></div>
  </>} side={<>
    <Panel title="Cisim ve sıvı">
      <Slider label="Cismin hacmi V" value={s.V} min={1} max={8} step={1} unit="dm³" onChange={(V) => set({ V })} />
      <Slider label="Cismin özkütlesi" value={s.dc} min={0.2} max={8} step={0.1} unit="g/cm³" onChange={(dc) => set({ dc })} />
      <Choice label="Sıvı" options={Object.entries(LIQUIDS).map(([value, [label, d]]) => ({ value, label: `${label} ${fmt(d)}` }))} value={s.kliq} onChange={(kliq) => set({ kliq })} />
    </Panel>
    <Readouts title="Kuvvetler" items={[
      ['Ağırlık', `G = V·d_c·g = ${fmt(s.V)}·${fmt(s.dc)}·10 = ${fmt(G, 1)} N`],
      ['Batan hacim', `V_b = ${fmt(Vb, 2)} dm³ (${fmt((Vb / s.V) * 100, 0)}%)`],
      ['Kaldırma kuvveti', `F_k = V_b·d_s·g = ${fmt(Vb, 2)}·${fmt(ds)}·10 = ${fmt(Fk, 1)} N`, 'ok'],
      !s.free && ['Dinamometre', `T = G − F_k = ${fmt(T, 1)} N`],
      N > 0.01 && ['Zeminin tepkisi', `N = ${fmt(N, 1)} N`],
      ['Su seviyesi', `${fmt(h0)} → ${fmt(level, 2)} dm (yükselme = V_b / A_kap)`],
      ['Durum', s.dc < ds ? `Yüzer: V_b/V = d_c/d_s = ${fmt(s.dc / ds, 3)}` : Math.abs(s.dc - ds) < 1e-9 ? 'Askıda kalır: d_c = d_s' : 'Batar: d_c > d_s', 'warn'],
    ]} />
    <Steps title="Arşimet ilkesi" lines={['F_k = V_batan·d_sıvı·g: sıvının yerini değiştirdiği kısmın ağırlığı.', 'Tamamen battıktan sonra derinlik artsa da F_k değişmez.', 'Yüzen cisimde F_k = G ve V_b/V = d_c/d_s; askıda d_c = d_s; batanda F_k < G.', 'Dinamometredeki azalma = kaldırma kuvveti.']} />
  </>} />;
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const View = { kati: Solid, sivi: Liquid, pascal: Press, gaz: Gas, bernoulli: Flow, kaldirma: Buoyancy }[s.mode];
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><View s={s} set={set} /></div>;
}

const initial = {
  mode: 'kati', G: 60, a: 1, b: 2, c: 3, face: 'ab', stack: false,
  shape: 'duz', liq: 'su', liq2: 'zeytinyagi', h: 1, h2: 0.3, two: false, A: 0.5, p0: false, px: 0.3, py: 0.5,
  F1: 30, A1: 10, A2: 200, x1: 0,
  gtype: 'barometre', alt: 0, bliq: 'civa', tilt: 0, pgas: 90,
  v1: 1, ratio: 2, P1: 20,
  V: 2, dc: 3, kliq: 'su', y: 5, free: false,
};

export default {
  Lab,
  initial,
  focus: [{ mode: 'kati' }, { mode: 'sivi' }, { mode: 'gaz' }, { mode: 'bernoulli' }, { mode: 'kaldirma' }],
  intro: 'Altı düzenek: katı basıncı (yüzeyi değiştir), sıvı basıncı (ölçeri derinliğe sürükle, kap şeklini değiştir), Pascal presi, Torricelli barometresi ve manometre, daralan boruda Bernoulli, dinamometreye asılı cisimle kaldırma kuvveti.',
  lesson: [
    { id: 'kati-1', t: 0, title: 'Basınç = kuvvet / alan', context: 'Kar ayakkabısıyla kara batmazsın; sivri topukla yumuşak zeminde batarsın. Ağırlığın aynı, temas alanı farklı.',
      say: 'Basınç, birim yüzeye dik etki eden kuvvettir: P = F / A. Katı bir cisim zemine ağırlığı kadar kuvvet uygular; hangi yüzü üzerinde durduğu kuvveti değiştirmez, yalnız alanı değiştirir.',
      setup: { mode: 'kati', G: 60, a: 1, b: 2, c: 3, face: 'ab', stack: false }, look: 'Aynı blok üç yüzünde: 1×2 tabanda 30 Pa, 1×3\'te 20 Pa, 2×3\'te 10 Pa. Kuvvet her seferinde 60 N.',
      ask: { q: 'Blok en büyük yüzeyi (2×3) üzerine çevrilirse zemine uyguladığı basınç kuvveti ne olur?', choices: ['Artar', 'Azalır', 'Değişmez'], answer: 2, why: 'Basınç kuvveti ağırlığa eşittir (60 N); çevirince yalnız basınç (F/A) değişir.' },
      rule: 'Katıda F = G sabit; P = G / A. En küçük yüz en büyük basıncı yapar.' },
    { id: 'kati-2', t: 0, title: 'Oran soruları ve üst üste bloklar', say: 'Soru "en büyük basınç / en küçük basınç" diye sorarsa ağırlık sadeleşir: oran = en büyük alan / en küçük alan.\nÖzdeş bir blok üstüne konursa kuvvet iki katına çıkar; alan aynıysa basınç da iki katına çıkar.',
      setup: { mode: 'kati', G: 60, a: 1, b: 2, c: 3, face: 'ab', stack: true }, look: 'Üst üste iki blok: 1×2 yüzde basınç 60 Pa.',
      ask: { q: 'Kenarları 1, 2, 3 birim olan blokta P_en büyük / P_en küçük kaçtır?', choices: ['2', '3', '6'], answer: 1, why: 'Alanlar 2, 3 ve 6. Oran = 6/2 = 3.' },
      rule: 'P oranları alanların ters oranıdır; ağırlık oranda sadeleşir.' },
    { id: 'sivi-1', t: 1, title: 'Sıvı basıncı derinliğe bağlıdır', context: 'Havuzun dibine indikçe kulakların basınç hisseder; havuz ne kadar geniş olursa olsun aynı derinlikte aynı basınç.',
      say: 'Durgun sıvının içinde basınç P = h·d·g ile bulunur: h serbest yüzeyden derinlik, d sıvının özkütlesi.\nKırmızı ölçeri sürükle: aşağı indikçe basınç artar; aynı derinlikte sağa sola gidince değişmez.',
      setup: { mode: 'sivi', shape: 'duz', liq: 'su', h: 1, two: false, A: 0.5, p0: false, px: 0.3, py: 0.5 }, look: '0,5 m derinlikte 5 kPa, tabanda 10 kPa. Grafik doğrusal: eğimi d·g.',
      ask: { q: 'Su yerine aynı yükseklikte tuzlu su (1,2 g/cm³) konursa taban basıncı?', choices: ['Değişmez', '1,2 katına çıkar', 'Azalır'], answer: 1, why: 'P = h·d·g: h aynı, d 1,2 katı → P de 1,2 katı.' },
      rule: 'P = h·d·g. Sıvı miktarı ya da kap genişliği basıncı belirlemez.' },
    { id: 'sivi-2', t: 1, title: 'Kap şekli: tabana basınç kuvveti', say: 'Tabandaki basınç kuvveti F = P·A = h·d·g·A. Bu, sıvının ağırlığına yalnız düz (silindir) kapta eşittir.\nYukarı genişleyen kapta yan duvarlar fazladaki sıvının bir kısmını taşır: F < G. Yukarı daralan kapta duvarlar sıvıyı aşağı iter: F > G.',
      setup: { mode: 'sivi', shape: 'genis', liq: 'su', h: 1, two: false, A: 0.5, p0: false }, look: 'Karşılaştırma satırına bak; kap şeklini değiştir. Taban basıncı hiç değişmiyor.',
      ask: { q: 'Taban alanları ve su yükseklikleri eşit üç kapta (düz, genişleyen, daralan) tabana etki eden basınç kuvvetleri için ne söylenir?', choices: ['Hepsi eşittir', 'Genişleyende en büyüktür', 'Daralanda en küçüktür'], answer: 0, why: 'F = h·d·g·A; h, d ve A aynı olduğundan üçü eşittir. Değişen sıvının ağırlığıdır.' },
      rule: 'F_taban = h·d·g·A (şekilden bağımsız). Düz kapta F = G, genişleyende F < G, daralanda F > G.' },
    { id: 'pascal', t: 1, title: 'Pascal: basınç aynen iletilir', context: 'Araba tamircisi kaldıracında küçük bir kuvvetle koca bir araba kaldırılır.',
      say: 'Kapalı kaptaki sıvıya bir yerden uygulanan basınç her noktaya aynen iletilir. Küçük pistondaki basınç (F₁/A₁) büyük pistona da etki eder: F₂ = F₁·A₂/A₁.',
      setup: { mode: 'pascal', F1: 30, A1: 10, A2: 200, x1: 5 }, look: '30 N kuvvet 600 N\'luk yükü dengeliyor (20 kat). Küçük piston 5 cm inerken büyük piston yalnız 0,25 cm yükseliyor.',
      ask: { q: 'Kuvvet 20 kat büyüdüyse büyük piston küçüğe göre ne kadar yol alır?', choices: ['20 kat fazla', 'Aynı', '20 kat az'], answer: 2, why: 'Yer değiştiren sıvı hacmi aynı: A₁·x₁ = A₂·x₂. İş korunur: kuvvetten kazanç yoldan kayıptır.' },
      rule: 'F₁/A₁ = F₂/A₂ ve A₁·x₁ = A₂·x₂. Kuvvetten kazanılan yoldan kaybedilir.' },
    { id: 'gaz-1', t: 2, title: 'Açık hava basıncını ölçmek', context: 'Pipetle içecek çektiğinde sıvıyı aslında açık hava iter.',
      say: 'Torricelli, ucu kapalı cıva dolu boruyu cıva kabına ters çevirdi. Cıva 76 cm\'de durdu: hava, kaptaki cıvanın yüzeyine 76 cm cıva sütununun basıncı kadar basınç yapar.\nBoruyu eğ: sütun uzar ama düşey yükseklik değişmez.',
      setup: { mode: 'gaz', gtype: 'barometre', alt: 0, bliq: 'civa', tilt: 0 }, look: 'Eğim 30°: sütun uzunluğu yaklaşık 87,8 cm, düşey yükseklik 76 cm.',
      ask: { q: 'Deney bir dağın tepesinde yapılırsa cıva sütunu?', choices: ['Uzar', 'Kısalır', 'Değişmez'], answer: 1, why: 'Yükseldikçe üstteki hava tabakası incelir, açık hava basıncı azalır.' },
      rule: 'P₀ = h·d_cıva·g. h; boru kesitine ve eğimine bağlı değildir, rakımla azalır.' },
    { id: 'gaz-2', t: 2, title: 'Manometre: gazın basıncı', say: 'Açık uçlu U borunun bir kolu gaz kabına bağlıdır. İki koldaki cıva düzeyleri arasındaki fark, gaz basıncı ile açık hava basıncının farkıdır.\nCıva hangi kolda daha yüksekse o koldaki basınç daha küçüktür.',
      setup: { mode: 'gaz', gtype: 'manometre', alt: 0, pgas: 90 }, look: 'Gaz 90 cmHg: açık kolda cıva 14 cm yüksekte.',
      ask: { q: 'Gaz kolundaki cıva, açık koldakinden 10 cm yüksekse gaz basıncı (P₀ = 76 cmHg)?', choices: ['86 cmHg', '76 cmHg', '66 cmHg'], answer: 2, why: 'Cıva gaz tarafında yüksek → gaz basıncı daha küçük: 76 − 10 = 66 cmHg.' },
      rule: 'Aynı sıvının aynı yatay düzeyinde basınç eşit: P_gaz = P₀ ± h.' },
    { id: 'bern-1', t: 3, title: 'Hızlı akışkan, düşük basınç', context: 'Bahçe hortumunun ucunu parmağınla daraltınca su daha hızlı çıkar.',
      say: 'Sıkıştırılamayan akışkanda birim zamanda geçen hacim her kesitte aynıdır: A₁·v₁ = A₂·v₂. Kesit daralınca hız artar.\nAkışkanın hızlandığı yerde basıncı düşer (Bernoulli). Dik tüplerdeki su yükseklikleri bunu gösterir.',
      setup: { mode: 'bernoulli', v1: 1, ratio: 2, P1: 20 }, look: '▶ Akıt ile parçacıkları izle: dar kesitte hızlanıyorlar; ortadaki tüpte su daha alçakta.',
      ask: { q: 'Kesit oranı 2\'den 3\'e çıkarılırsa dar kesitteki basınç?', choices: ['Artar', 'Azalır', 'Değişmez'], answer: 1, why: 'Dar kesitte hız daha da artar (v₂ = 3·v₁), basınç daha çok düşer.' },
      rule: 'A·v sabit; hız arttıkça basınç azalır.' },
    { id: 'bern-2', t: 3, title: 'Günlük hayatta Bernoulli', say: 'Uçak kanadının üst yüzeyinde hava daha hızlı akar → üstte basınç küçük → kanat yukarı itilir.\nFırtınada çatının üstünde hızlı esen rüzgâr basıncı düşürür; içerideki durgun hava çatıyı yukarı iter.\nYan yana hızla giden iki gemi arasındaki su hızlanır; aradaki basınç düşer ve gemiler birbirine yaklaşır.',
      ask: { q: 'Hızla geçen bir trenin yanında duran kişi hangi yöne itilir?', choices: ['Trenden uzağa', 'Trene doğru', 'Hiçbir yöne'], answer: 1, why: 'Tren ile kişi arasındaki hava hızlanır, orada basınç düşer; arkadaki durgun hava kişiyi trene doğru iter.' },
      rule: 'Hız farkı → basınç farkı → kuvvet: akışkan, durgun (yüksek basınçlı) taraftan hızlı (alçak basınçlı) tarafa doğru iter.' },
    { id: 'kal-1', t: 4, title: 'Dinamometre neden azalır?', context: 'Havuzda arkadaşını kucaklayıp kaldırmak karada kaldırmaktan kolaydır.',
      say: 'Sıvıya batan cisme sıvı yukarı doğru kaldırma kuvveti uygular. Büyüklüğü cismin yerini değiştirdiği sıvının ağırlığıdır: F_k = V_batan·d_sıvı·g.\nKırmızı noktayı sürükleyerek cismi yavaşça indir; dinamometre değeri ve grafik birlikte değişir.',
      setup: { mode: 'kaldirma', V: 2, dc: 3, kliq: 'su', y: 2.2, free: false }, look: 'Tamamen batınca F_k = 2·1·10 = 20 N, dinamometre 60 − 20 = 40 N. Daha derine inince değişmiyor.',
      ask: { q: 'Cisim tamamen battıktan sonra daha derine indirilirse kaldırma kuvveti?', choices: ['Artar', 'Değişmez', 'Azalır'], answer: 1, why: 'F_k batan hacme bağlıdır; tamamen battıktan sonra batan hacim değişmez (sıvı basıncı farkı her derinlikte aynı).' },
      rule: 'F_k = V_b·d_s·g; dinamometre = G − F_k.' },
    { id: 'kal-2', t: 4, title: 'Yüzme, askıda kalma, batma', say: 'İpi kesince cisim kendi dengesine gider:\n• d_c < d_s: yüzer; F_k = G olacak kadar batar: V_b/V = d_c/d_s.\n• d_c = d_s: askıda kalır (her derinlikte dengede).\n• d_c > d_s: batar; zemin G − F_k kadar tepki uygular.',
      setup: { mode: 'kaldirma', V: 4, dc: 0.6, kliq: 'su', free: true }, look: 'Özkütle 0,6: hacminin %60\'ı batık. Sıvıyı tuzlu suya çevir: daha az batar.',
      ask: { q: 'Özkütlesi 0,6 g/cm³ olan cisim suda yüzerken hacminin kaçta kaçı sıvının dışındadır?', choices: ['3/5', '2/5', '1/2'], answer: 1, why: 'Batan kısım d_c/d_s = 0,6 = 3/5; dışarıda kalan 2/5.' },
      rule: 'Yüzen cisimde V_b/V = d_c/d_s ve F_k = G.' },
  ],
  questions: [
    q({ id: 'kati-oran', t: 0, exam: 'TYT', title: 'Blok çevrilince basınç', topic: 'Katı basıncı',
      stem: 'Ayrıtları 1 m, 2 m ve 3 m olan 60 N ağırlığındaki türdeş dikdörtgenler prizması, yatay zemine farklı yüzeyleri üzerine konuyor.\nZemine yapılan en büyük basıncın en küçük basınca oranı kaçtır?',
      choices: { A: '2', B: '3', C: '4', D: '6', E: '9' }, answer: 'B',
      setup: { mode: 'kati', G: 60, a: 1, b: 2, c: 3, face: 'ab', stack: false }, build: 'Katı: G = 60 N, a = 1, b = 2, c = 3.',
      look: 'Basınçlar 30, 20 ve 10 Pa; oran satırı 3.', explanation: 'Basınç kuvveti her durumda 60 N. P = G/A; alanlar 2, 3, 6 m². P_max/P_min = A_max/A_min = 6/2 = 3.', rule: 'Ağırlık sabitken basınçlar alanlarla ters orantılı.' }),
    q({ id: 'sivi-p', t: 1, exam: 'TYT', title: 'Tabandaki sıvı basıncı', topic: 'Sıvı basıncı',
      stem: 'Bir kapta 50 cm yüksekliğinde, özkütlesi 1,2 g/cm³ olan sıvı vardır.\nKabın tabanındaki sıvı basıncı kaç Pa\'dır? (g = 10 m/s²)',
      choices: { A: '600', B: '1200', C: '5000', D: '6000', E: '12000' }, answer: 'D',
      setup: { mode: 'sivi', shape: 'duz', liq: 'tuzlu', h: 0.5, two: false, A: 0.5, p0: false, py: 0.05, px: 0 }, build: 'Sıvı: düz kap, tuzlu su (1,2), h = 0,5 m.',
      look: 'Sıvı basıncı satırı 6000 Pa.', explanation: 'P = h·d·g = 0,5 m · 1200 kg/m³ · 10 = 6000 Pa.', rule: 'Birimleri SI\'ye çevir: cm → m, g/cm³ → ×1000 kg/m³.' }),
    q({ id: 'kap-sekli', t: 1, exam: 'TYT', title: 'Kap şekli ve basınç kuvveti', topic: 'Sıvı basıncı',
      stem: 'Taban alanları eşit K (silindir), L (yukarı doğru genişleyen) ve M (yukarı doğru daralan) kaplarında aynı yükseklikte su vardır.\nKaplardaki suyun ağırlıkları G_K, G_L, G_M; tabana etki eden sıvı basınç kuvvetleri F_K, F_L, F_M\'dir. Buna göre aşağıdakilerden hangisi doğrudur?',
      choices: { A: 'F_K = F_L = F_M ve G_L > G_K > G_M', B: 'F_L > F_K > F_M', C: 'F_K = F_L = F_M ve G_K = G_L = G_M', D: 'F_M > F_K > F_L ve G_K = G_L = G_M', E: 'F_K = F_L = F_M ve G_M > G_K > G_L' }, answer: 'A',
      setup: { mode: 'sivi', shape: 'genis', liq: 'su', h: 1, two: false, A: 0.5, p0: false }, build: 'Sıvı: h = 1 m, A = 0,5 m²; kap şeklini sırayla Düz, Yukarı genişleyen, Yukarı daralan yap.',
      look: 'Tabana basınç kuvveti her kapta 5000 N; sıvının ağırlığı genişleyende büyük, daralanda küçük.',
      explanation: 'F = h·d·g·A: h, d, A eşit → kuvvetler eşit.\nAynı yükseklikte yukarı genişleyen kap en çok, daralan kap en az su alır: G_L > G_K > G_M.', rule: 'Tabana etki eden kuvvet şekle bağlı değil; sıvının ağırlığı şekle bağlı.' }),
    q({ id: 'pascal', t: 1, exam: 'TYT', title: 'Su cenderesi', topic: 'Pascal ilkesi',
      stem: 'Bir su cenderesinde küçük pistonun kesit alanı 10 cm², büyük pistonunki 200 cm²\'dir. Küçük pistona 30 N kuvvet uygulanıyor.\nBüyük piston üzerindeki en fazla kaç N\'luk yük dengelenebilir? (Piston ağırlıkları ve sürtünmeler önemsiz)',
      choices: { A: '150', B: '300', C: '600', D: '1200', E: '6000' }, answer: 'C',
      setup: { mode: 'pascal', F1: 30, A1: 10, A2: 200, x1: 0 }, build: 'Pascal: F₁ = 30 N, A₁ = 10 cm², A₂ = 200 cm².', look: 'F₂ = 600 N.',
      explanation: 'Basınç aynen iletilir: F₁/A₁ = F₂/A₂ → F₂ = 30·200/10 = 600 N.', rule: 'Kuvvet oranı = alan oranı.' }),
    q({ id: 'torricelli', t: 2, exam: 'TYT', title: 'Torricelli deneyi', topic: 'Gaz basıncı',
      stem: 'Deniz seviyesinde yapılan Torricelli deneyinde cıva sütununun yüksekliği h\'dir. Deney aynı yerde;\nI. daha geniş kesitli boru kullanma,\nII. boruyu düşeyle 30° açı yapacak biçimde eğme,\nIII. deneyi yüksek bir dağın tepesinde yapma\nişlemlerinden hangileriyle tekrarlanırsa cıva sütununun düşey yüksekliği değişir?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'Yalnız III', D: 'I ve II', E: 'II ve III' }, answer: 'C',
      setup: { mode: 'gaz', gtype: 'barometre', alt: 0, bliq: 'civa', tilt: 30 }, build: 'Gaz › Barometre: cıva, eğim 30°. Sonra rakımı 2000 m yap.',
      look: 'Eğimde sütun uzar, düşey yükseklik 76 cm kalır; rakım artınca yükseklik azalır.',
      explanation: 'h = P₀/(d·g): kesit ve eğim P₀\'ı değiştirmez. Dağda P₀ küçüktür → h azalır. Yalnız III.', rule: 'Düşey yüksekliği yalnız açık hava basıncı ve sıvının özkütlesi belirler.' }),
    q({ id: 'bernoulli', t: 3, exam: 'TYT', title: 'Daralan boru', topic: 'Akışkan basıncı',
      stem: 'Yatay bir boruda su, geniş kesitli X bölgesinden dar kesitli Y bölgesine akmaktadır.\nY bölgesinde X\'e göre suyun hızı ve basıncı için ne söylenebilir?',
      choices: { A: 'Hız artar, basınç artar', B: 'Hız artar, basınç azalır', C: 'Hız azalır, basınç artar', D: 'Hız azalır, basınç azalır', E: 'İkisi de değişmez' }, answer: 'B',
      setup: { mode: 'bernoulli', v1: 1, ratio: 3, P1: 20 }, build: 'Bernoulli: v₁ = 1 m/s, kesit oranı 3.', look: 'v₂ = 3 m/s, ortadaki tüpte su alçalmış.',
      explanation: 'A·v sabit → dar kesitte hız artar. Bernoulli: hız artınca basınç azalır.', rule: 'Hızlı akışkan → alçak basınç.' }),
    q({ id: 'dinamometre', t: 4, exam: 'TYT', title: 'Suya batan cisim', topic: 'Kaldırma kuvveti',
      stem: 'Hacmi 2 dm³, özkütlesi 3 g/cm³ olan cisim dinamometreye asılıp tamamen suya batırılıyor.\nDinamometre kaç N\'u gösterir? (g = 10 m/s², d_su = 1 g/cm³)',
      choices: { A: '20', B: '30', C: '40', D: '50', E: '60' }, answer: 'C',
      setup: { mode: 'kaldirma', V: 2, dc: 3, kliq: 'su', y: 0.5, free: false }, build: 'Kaldırma: V = 2 dm³, d = 3 g/cm³, su; cismi tamamen batır.',
      look: 'G = 60 N, F_k = 20 N, dinamometre 40 N.', explanation: 'G = 2·3·10 = 60 N. F_k = 2·1·10 = 20 N. T = 60 − 20 = 40 N.', rule: 'Dinamometre = G − F_k.' }),
    q({ id: 'yuzen', t: 4, exam: 'TYT', title: 'Yüzen cismin batan kısmı', topic: 'Kaldırma kuvveti',
      stem: 'Özkütlesi 0,6 g/cm³ olan türdeş bir tahta blok suda yüzmektedir.\nBloğun hacminin kaçta kaçı suyun içindedir?',
      choices: { A: '2/5', B: '1/2', C: '3/5', D: '2/3', E: '4/5' }, answer: 'C',
      setup: { mode: 'kaldirma', V: 4, dc: 0.6, kliq: 'su', free: true }, build: 'Kaldırma: d = 0,6 g/cm³, su, ipi kes.', look: 'Batan hacim %60.',
      explanation: 'Yüzen cisimde F_k = G: V_b·d_s·g = V·d_c·g → V_b/V = 0,6/1 = 3/5.', rule: 'Yüzen cisimde batan oran = d_c/d_s.' }),
  ],
  tips: [
    { title: 'Katı basıncı', see: '"yüzeyi üzerine konuyor", "ters çevriliyor"', look: 'Katı modu: üç yüzün basınçları.', rule: 'F = G sabit, P = G/A. Oran sorularında G sadeleşir.', trap: 'Basınç kuvveti ile basıncı karıştırma: çevirince kuvvet değişmez.' },
    { title: 'Sıvı basıncı', see: '"kabın tabanındaki basınç", "aynı yükseklikte"', look: 'Sıvı modu: ölçer ve P–derinlik grafiği.', rule: 'P = h·d·g; şekil ve miktar önemsiz. F_taban = P·A.', trap: 'Yukarı genişleyen kapta F < G; daralanda F > G.' },
    { title: 'Pascal', see: '"su cenderesi", "hidrolik", "piston"', look: 'Pascal modu.', rule: 'F₁/A₁ = F₂/A₂; A₁x₁ = A₂x₂.' },
    { title: 'Açık hava basıncı', see: '"Torricelli", "barometre", "rakım"', look: 'Gaz › barometre.', rule: 'h yalnız P₀ ve d\'ye bağlı; eğim/kesit önemsiz.', trap: 'Eğik boruda sütun uzunluğu artar, düşey yükseklik aynı.' },
    { title: 'Bernoulli', see: '"daralan boru", "kanat", "rüzgâr", "yan yana gemi"', look: 'Bernoulli modunda tüp yükseklikleri.', rule: 'A·v sabit; hızlı akışkanda basınç düşük.' },
    { title: 'Kaldırma kuvveti', see: '"dinamometre", "yüzer", "askıda", "batar"', look: 'Kaldırma modu; kuvvet grafiği.', rule: 'F_k = V_b·d_s·g. Yüzen: F_k = G, V_b/V = d_c/d_s.', trap: 'Tamamen batmış cisimde derinlik F_k\'yi değiştirmez.' },
  ],
};
