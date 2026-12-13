import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { Bars, PlayBar, clamp, fmt, q, useClock } from '../labkit.jsx';

// Öz ısılar cal/(g·°C); su için erime ısısı 80 cal/g, buharlaşma ısısı 540 cal/g
const MAT = { su: ['Su', 1, 'blue'], alkol: ['Alkol', 0.6, 'var(--chart-purple)'], zeytinyagi: ['Zeytinyağı', 0.47, 'warn'], aluminyum: ['Alüminyum', 0.22, 'var(--chart-slate)'], demir: ['Demir', 0.11, 'red'], bakir: ['Bakır', 0.09, 'var(--chart-magenta)'] };
const MODES = [{ value: 'termometre', label: 'Termometreler' }, { value: 'karsilastir', label: 'Isı sığası' }, { value: 'isitma', label: 'Hal değişimi' }, { value: 'karisim', label: 'Isıl denge' }];

function Thermometers({ s, set }) {
  const C = s.T; const F = 1.8 * C + 32; const K = C + 273; const X = s.xf + ((s.xb - s.xf) * C) / 100;
  const scales = [['°C', C, 0, 100, 'blue'], ['°F', F, 32, 212, 'red'], ['K', K, 273, 373, 'green'], ['°X', X, s.xf, s.xb, 'warn']];
  const items = [];
  const frac = (C + 50) / 200; // −50…150 °C
  scales.forEach(([u, v, lo, hi, col], i) => {
    const x = i * 2.2;
    items.push({ type: 'rect', x: x - 0.25, y: 0.6, w: 0.5, h: 8.4, color: 'tint', opacity: 1, stroke: 'line', rx: 8 });
    items.push({ type: 'circle', cx: x, cy: 0.4, r: 0.45, color: col, fill: col, fillOpacity: 0.8 });
    items.push({ type: 'rect', x: x - 0.12, y: 0.6, w: 0.24, h: 8.4 * frac, color: col, opacity: 0.8 });
    // donma ve kaynama işaretleri (−50 °C = 0,6; 150 °C = 9)
    [[lo, 0], [hi, 100]].forEach(([val, c]) => { const y = 0.6 + (8.4 * (c + 50)) / 200; items.push({ type: 'segment', from: [x + 0.25, y], to: [x + 0.55, y], color: 'ink', width: 1.4 }, { type: 'text', x: x + 0.6, y, text: fmt(val, 1), dy: 4, color: 'ink', small: true }); });
    items.push({ type: 'text', x, y: 9.6, text: `${fmt(v, 1)} ${u}`, anchor: 'middle', color: col });
  });
  const graph = [{ type: 'fn', f: (c) => s.xf + ((s.xb - s.xf) * c) / 100, color: 'warn', domain: [-50, 150] }, { type: 'fn', f: (c) => 1.8 * c + 32, color: 'red', domain: [-50, 150] }, { type: 'point', x: C, y: X, color: 'warn' }, { type: 'vline', x: C, color: 'navy' }];
  return <LabGrid visual={<>
    <Plot x={[-0.8, 7.6]} y={[-0.2, 10]} equal axes={false} grid={false} items={items} ariaLabel="Dört termometre aynı sıcaklıkta" />
    <Plot x={[-50, 150]} y={[Math.min(-60, s.xf - 20, -58), Math.max(310, s.xb + 60)]} height={200} items={graph} xLabel="°C" yLabel="°X, °F" ariaLabel="Termometre doğrusu" />
  </>} side={<>
    <Panel title="Sıcaklık">
      <Slider label="Ortam sıcaklığı" value={s.T} min={-50} max={150} step={1} unit="°C" onChange={(T) => set({ T })} />
      <Slider label="X termometresinde suyun donma noktası" value={s.xf} min={-60} max={60} step={5} unit="°X" onChange={(xf) => set({ xf })} />
      <Slider label="X termometresinde suyun kaynama noktası" value={s.xb} min={80} max={300} step={5} unit="°X" onChange={(xb) => set({ xb })} />
    </Panel>
    <Readouts title="Dönüşüm" items={[
      ['Fahrenheit', `F = 1,8·C + 32 = ${fmt(F, 1)} °F`],
      ['Kelvin', `K = C + 273 = ${fmt(K, 1)} K`],
      ['X termometresi', `(X − ${fmt(s.xf)}) / (${fmt(s.xb)} − ${fmt(s.xf)}) = C / 100 → X = ${fmt(X, 2)}`, 'ok'],
    ]} />
    <Steps title="Kural" lines={['Bütün termometreler aynı oranı gösterir: (X − X_donma)/(X_kaynama − X_donma) aynıdır.', 'Celsius 0–100, Fahrenheit 32–212, Kelvin 273–373 aralığını 100, 180, 100 eşit parçaya böler.', 'Sıcaklık, taneciklerin ortalama kinetik enerjisinin göstergesidir; ısı ise sıcaklık farkı nedeniyle aktarılan enerjidir.', 'Termometreler maddenin genleşmesi gibi sıcaklıkla değişen bir özelliği kullanır.']} />
  </>} />;
}

function Capacity({ s, set }) {
  const T = 60;
  const clock = useClock(T, [s.ma, s.ca, s.mb, s.cb, s.P], 6);
  const [t] = clock;
  const [na, ca, cola] = MAT[s.ca]; const [nb, cb, colb] = MAT[s.cb];
  const Ca = s.ma * ca; const Cb = s.mb * cb;
  const Ta = (tt) => 20 + (s.P * tt) / Ca; const Tb = (tt) => 20 + (s.P * tt) / Cb;
  const top = Math.max(Ta(T), Tb(T), 40);
  const items = [{ type: 'fn', f: Ta, color: cola, domain: [0, T] }, { type: 'fn', f: Tb, color: colb, domain: [0, T] }, { type: 'vline', x: t, color: 'navy' },
    { type: 'point', x: t, y: Ta(t), color: cola, label: 'X' }, { type: 'point', x: t, y: Tb(t), color: colb, label: 'Y' }];
  return <LabGrid top={<PlayBar clock={clock} T={T} label="▶ Isıt" />} visual={<>
    <Plot x={[0, T]} y={[0, top * 1.08]} height={320} items={items} xLabel="t (s)" yLabel="T (°C)" ariaLabel="Özdeş ısıtıcılarla ısıtılan iki madde" />
    <Bars title={`t = ${fmt(t, 1)} s: alınan ısı ve sıcaklık artışı`} items={[['X ısı (cal)', s.P * t, 'warn'], ['Y ısı (cal)', s.P * t, 'warn'], ['X ΔT (°C)', (s.P * t) / Ca, 'navy'], ['Y ΔT (°C)', (s.P * t) / Cb, 'navy']]} />
  </>} side={<>
    <Panel title="Özdeş ısıtıcılar">
      <Slider label="Isıtıcı gücü" value={s.P} min={20} max={200} step={10} unit="cal/s" onChange={(P) => set({ P })} />
      <Choice label="X maddesi" options={Object.entries(MAT).map(([value, [label]]) => ({ value, label }))} value={s.ca} onChange={(caKey) => set({ ca: caKey })} />
      <Slider label="X kütlesi" value={s.ma} min={50} max={500} step={50} unit="g" onChange={(ma) => set({ ma })} />
      <Choice label="Y maddesi" options={Object.entries(MAT).map(([value, [label]]) => ({ value, label }))} value={s.cb} onChange={(cbKey) => set({ cb: cbKey })} />
      <Slider label="Y kütlesi" value={s.mb} min={50} max={500} step={50} unit="g" onChange={(mb) => set({ mb })} />
    </Panel>
    <Readouts title="Hesap" items={[
      ['X ısı sığası', `m·c = ${fmt(s.ma)}·${fmt(ca)} = ${fmt(Ca, 1)} cal/°C`],
      ['Y ısı sığası', `m·c = ${fmt(s.mb)}·${fmt(cb)} = ${fmt(Cb, 1)} cal/°C`],
      ['Eğimler', `ΔT/Δt = P/(m·c): X ${fmt(s.P / Ca, 3)}, Y ${fmt(s.P / Cb, 3)} °C/s`, 'ok'],
      ['Yorum', Math.abs(Ca - Cb) < 1e-9 ? 'Isı sığaları eşit: eğriler üst üste.' : `${Ca > Cb ? 'X' : 'Y'} daha geç ısınır (ısı sığası büyük).`],
    ]} />
    <Steps title="Kural" lines={['Q = m·c·ΔT. Öz ısı c ayırt edicidir; ısı sığası m·c kütleye bağlıdır.', 'Özdeş ısıtıcı → eşit sürede eşit ısı. T–t eğimi 1/(m·c) ile orantılıdır.', 'Isı sığası büyük olan geç ısınır, geç soğur (deniz kenarında ılıman iklim).']} />
  </>} />;
}

const L_F = 80; const L_V = 540;
function heatingCurve(m, T0) {
  const seg = [];
  let Q = 0;
  if (T0 < 0) { const q1 = m * 0.5 * (0 - T0); seg.push(['Buz ısınır', Q, Q + q1, T0, 0, `Q = m·c_buz·ΔT = ${fmt(m)}·0,5·${fmt(-T0)} = ${fmt(q1, 0)} cal`]); Q += q1; }
  if (T0 <= 0) { const q2 = m * L_F; seg.push(['Erime (0 °C)', Q, Q + q2, 0, 0, `Q = m·L_e = ${fmt(m)}·80 = ${fmt(q2, 0)} cal`]); Q += q2; }
  const start = Math.max(0, T0);
  const q3 = m * 1 * (100 - start); seg.push(['Su ısınır', Q, Q + q3, start, 100, `Q = m·c_su·ΔT = ${fmt(m)}·1·${fmt(100 - start)} = ${fmt(q3, 0)} cal`]); Q += q3;
  const q4 = m * L_V; seg.push(['Kaynama (100 °C)', Q, Q + q4, 100, 100, `Q = m·L_b = ${fmt(m)}·540 = ${fmt(q4, 0)} cal`]); Q += q4;
  const q5 = m * 0.5 * 20; seg.push(['Buhar ısınır', Q, Q + q5, 100, 120, `Q = m·c_buhar·ΔT = ${fmt(m)}·0,5·20 = ${fmt(q5, 0)} cal`]); Q += q5;
  return { seg, total: Q };
}
function PhaseChange({ s, set }) {
  const { seg, total } = heatingCurve(s.m, s.T0);
  const T = total / s.Pw;
  const clock = useClock(T, [s.m, s.T0, s.Pw], T / 12);
  const [t] = clock;
  const Q = s.Pw * t;
  const cur = seg.find(([, a, b]) => Q >= a - 1e-9 && Q <= b + 1e-9) ?? seg.at(-1);
  const temp = cur[3] + ((cur[4] - cur[3]) * (Q - cur[1])) / Math.max(1e-9, cur[2] - cur[1]);
  const meltFrac = cur[0].startsWith('Erime') ? (Q - cur[1]) / (cur[2] - cur[1]) : null;
  const items = [{ type: 'poly', points: seg.flatMap(([, a, b, ta, tb]) => [[a / 1000, ta], [b / 1000, tb]]), color: 'blue', width: 2.8 },
    ...seg.map(([name, a, b, ta, tb]) => ({ type: 'text', x: (a + b) / 2000, y: (ta + tb) / 2, text: name, anchor: 'middle', dy: ta === tb ? -8 : 0, dx: ta === tb ? 0 : -6, color: 'ink', small: true })),
    { type: 'point', x: Q / 1000, y: temp, color: 'red', r: 7 }, { type: 'vline', x: Q / 1000, color: 'red' }];
  return <LabGrid top={<PlayBar clock={clock} T={T} label="▶ Isıt" />} visual={<>
    <Plot x={[0, (total / 1000) * 1.02]} y={[Math.min(-45, s.T0 - 5), 130]} height={330} items={items} xLabel="Q (kcal)" yLabel="T (°C)" ariaLabel="Isıtma eğrisi" />
    <Bars title="Şu an" items={[['Sıcaklık (°C)', temp, 'red'], ['Verilen ısı (kcal)', Q / 1000, 'warn'], ...(meltFrac !== null ? [['Eriyen buz (%)', meltFrac * 100, 'blue']] : [])]} />
  </>} side={<>
    <Panel title="Buz → su → buhar">
      <Slider label="Kütle" value={s.m} min={10} max={200} step={10} unit="g" onChange={(m) => set({ m })} />
      <Slider label="İlk sıcaklık" value={s.T0} min={-40} max={80} step={5} unit="°C" onChange={(T0) => set({ T0 })} />
      <Slider label="Isıtıcı gücü" value={s.Pw} min={50} max={1000} step={50} unit="cal/s" onChange={(Pw) => set({ Pw })} />
    </Panel>
    <Readouts title={`Şu an: ${cur[0]}`} items={[...seg.map(([name, a, b, , , text]) => [name, text, Q >= a && Q <= b ? 'ok' : undefined]), ['Toplam', `${fmt(total, 0)} cal`]]} />
    <Steps title="Kural" lines={['Hal değişimi sırasında sıcaklık sabit kalır; verilen ısı tanecikler arası bağları zayıflatır (iç enerji artar, ortalama kinetik enerji değişmez).', 'Q = m·L: L erime/buharlaşma ısısı ayırt edicidir. Su için L_e = 80, L_b = 540 cal/g.', 'Grafikte eğimli bölüm ΔT = Q/(m·c), düz bölüm Q = m·L.', 'Erime noktası = donma noktası; kaynama noktası dış basınca bağlıdır.']} />
  </>} />;
}

function Equilibrium({ s, set }) {
  const [n1, c1, col1] = MAT[s.k1];
  const C1 = s.m1 * c1;
  let Te; let melted = 0; let note;
  if (s.ice) {
    const avail = C1 * s.T1; const need = s.m2 * L_F;
    if (avail <= need) { Te = 0; melted = avail / L_F; note = avail < need ? `Buzun ${fmt(melted, 1)} g\'ı erir, ${fmt(s.m2 - melted, 1)} g buz kalır.` : 'Buzun tamamı tam erir.'; }
    else { Te = (avail - need) / (C1 + s.m2); melted = s.m2; note = 'Buzun tamamı erir, sonra oluşan su ısınır.'; }
  } else {
    const [, c2] = MAT[s.k2];
    Te = (C1 * s.T1 + s.m2 * c2 * s.T2) / (C1 + s.m2 * c2);
  }
  const [n2, c2, col2] = s.ice ? ['Buz (0 °C)', 0.5, 'var(--chart-cyan)'] : MAT[s.k2];
  const T2 = s.ice ? 0 : s.T2;
  const given = C1 * (s.T1 - Te);
  const k = 0.12;
  const curve1 = (t) => Te + (s.T1 - Te) * Math.exp(-k * t); const curve2 = (t) => Te + (T2 - Te) * Math.exp(-k * t);
  const items = [{ type: 'fn', f: curve1, color: col1, domain: [0, 40] }, { type: 'fn', f: curve2, color: col2, domain: [0, 40] }, { type: 'hline', y: Te, color: 'green' },
    { type: 'text', x: 38, y: Te, text: `T_d = ${fmt(Te, 2)} °C`, anchor: 'end', dy: -6, color: 'green' }];
  return <LabGrid visual={<>
    <Plot x={[0, 40]} y={[Math.min(0, T2, s.T1) - 5, Math.max(s.T1, T2) + 8]} height={300} items={items} xLabel="zaman" yLabel="T (°C)" ariaLabel="Isıl dengeye yaklaşma" />
    <Bars title="Isı alışverişi (yalıtılmış kap)" items={[[`${n1} verdi (cal)`, given, 'red'], [`${n2} aldı (cal)`, given, 'blue']]} />
  </>} side={<>
    <Panel title="1. madde (sıcak)">
      <Choice options={Object.entries(MAT).map(([value, [label]]) => ({ value, label }))} value={s.k1} onChange={(k1) => set({ k1 })} />
      <Slider label="m₁" value={s.m1} min={10} max={500} step={10} unit="g" onChange={(m1) => set({ m1 })} />
      <Slider label="T₁" value={s.T1} min={0} max={100} step={5} unit="°C" onChange={(T1) => set({ T1 })} />
    </Panel>
    <Panel title="2. madde">
      <Toggle label="0 °C buz kullan" checked={s.ice} onChange={(ice) => set({ ice })} />
      {!s.ice && <Choice options={Object.entries(MAT).map(([value, [label]]) => ({ value, label }))} value={s.k2} onChange={(k2) => set({ k2 })} />}
      <Slider label="m₂" value={s.m2} min={10} max={500} step={10} unit="g" onChange={(m2) => set({ m2 })} />
      {!s.ice && <Slider label="T₂" value={s.T2} min={0} max={100} step={5} unit="°C" onChange={(T2v) => set({ T2: T2v })} />}
    </Panel>
    <Readouts title="Denge" items={[
      s.ice ? ['Erimek için gereken', `m·L = ${fmt(s.m2)}·80 = ${fmt(s.m2 * L_F, 0)} cal`] : ['Formül', 'Q_verilen = Q_alınan → m₁c₁(T₁ − T) = m₂c₂(T − T₂)'],
      s.ice && ['Suyun 0 °C\'ye kadar verebileceği', `m₁c₁T₁ = ${fmt(C1 * s.T1, 0)} cal`],
      !s.ice && ['Denge sıcaklığı', `T = (m₁c₁T₁ + m₂c₂T₂)/(m₁c₁ + m₂c₂) = ${fmt(Te, 2)} °C`, 'ok'],
      s.ice && ['Sonuç', `${note} T_d = ${fmt(Te, 2)} °C`, 'ok'],
      ['Aktarılan ısı', `${fmt(given, 0)} cal`],
    ]} />
    <Steps title="Kural" lines={['Yalıtılmış ortamda sıcak cismin verdiği ısı soğuk cismin aldığı ısıya eşittir.', 'Denge sıcaklığı iki ilk sıcaklık arasındadır; ısı sığası büyük olanın sıcaklığına yakındır.', 'Buz varsa önce "buzu eritmeye yeter mi?" diye kontrol et; yetmezse denge 0 °C\'dir.']} />
  </>} />;
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const View = { termometre: Thermometers, karsilastir: Capacity, isitma: PhaseChange, karisim: Equilibrium }[s.mode];
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><View s={s} set={set} /></div>;
}

const initial = { mode: 'termometre', T: 30, xf: -20, xb: 180, P: 60, ca: 'su', ma: 200, cb: 'zeytinyagi', mb: 200, m: 100, T0: -20, Pw: 400, k1: 'su', m1: 100, T1: 80, k2: 'su', m2: 300, T2: 20, ice: false };

export default {
  Lab,
  initial,
  focus: [{ mode: 'termometre' }, { mode: 'karsilastir' }, { mode: 'isitma' }, { mode: 'karisim' }],
  intro: 'Termometre ölçeklerini dönüştür, iki maddeyi özdeş ısıtıcılarla ısıt (ısı sığası), buzu buhara kadar ısıt (hal değişimi) ve iki cismi karıştırıp denge sıcaklığını bul. Değerler cal ve °C cinsindendir.',
  lesson: [
    { id: 'isi-sicaklik', t: 0, title: 'Isı ile sıcaklık aynı şey değil', context: 'Bir kova ılık su, bir bardak kaynar sudan daha çok buzu eritebilir; ama bardaktaki suyun sıcaklığı daha yüksektir.',
      say: 'Sıcaklık, maddenin taneciklerinin ortalama kinetik enerjisinin göstergesidir; termometreyle ölçülür ve madde miktarına bağlı değildir.\nIsı ise sıcaklık farkı nedeniyle bir cisimden diğerine aktarılan enerjidir (kalorimetre kabıyla ölçülür, birimi J ya da cal).',
      setup: { mode: 'termometre', T: 30, xf: -20, xb: 180 }, look: 'Dört termometre aynı ortamda: sayılar farklı, sıcaklık aynı.',
      ask: { q: '1 kg ve 10 kg, 50 °C\'deki su için hangisi doğrudur?', choices: ['Sıcaklıkları eşit, iç enerjileri farklı', 'Sıcaklıkları farklı', 'İç enerjileri eşit'], answer: 0, why: 'Sıcaklık ortalama kinetik enerjinin göstergesidir; miktara bağlı değil. Toplam iç enerji tanecik sayısıyla artar.' },
      rule: 'Sıcaklık: ortalama kinetik enerjinin göstergesi. Isı: sıcaklık farkıyla aktarılan enerji.' },
    { id: 'olcek', t: 0, title: 'Termometre ölçeklerini dönüştürme', say: 'Her termometre suyun donma ve kaynama noktaları arasını eşit parçalara böler. Bu yüzden aynı sıcaklıkta hepsinde aynı oran okunur:\n(X − X_donma)/(X_kaynama − X_donma) = C/100.\nÖrnek: X\'te donma −20, kaynama 180 ise 30 °C → X = −20 + 200·0,3 = 40 °X.',
      setup: { mode: 'termometre', T: 30, xf: -20, xb: 180 }, look: 'X termometresi 40 gösteriyor. Grafik: X–C doğrusu.',
      ask: { q: 'X ve Celsius termometrelerinin aynı değeri gösterdiği sıcaklık kaç °C? (X: −20 … 180)', choices: ['−20', '20', '40'], answer: 1, why: 'X = C: −20 + 2C = C → C = 20. Grafikte doğruların kesişimi.' },
      rule: '(X − X_d)/(X_k − X_d) = C/100. Ortak değer: iki doğrunun kesişimi.' },
    { id: 'sigac', t: 1, title: 'Q = m·c·ΔT ve ısı sığası', context: 'Yaz günü kum ayaklarını yakar, deniz suyu serindir: ikisi de aynı güneşten ısı alır.',
      say: 'Bir maddenin sıcaklığını ΔT kadar artırmak için gereken ısı Q = m·c·ΔT\'dir. c (öz ısı) maddenin ayırt edici özelliğidir; m·c ise ısı sığasıdır.\nLaboratuvarda 200 g su ile 200 g zeytinyağı özdeş ısıtıcılarla ısıtılıyor.',
      setup: { mode: 'karsilastir', ca: 'su', ma: 200, cb: 'zeytinyagi', mb: 200, P: 60 }, look: '▶ Isıt: aynı sürede ikisi de aynı ısıyı alıyor, ama zeytinyağı iki kattan hızlı ısınıyor.',
      ask: { q: 'Zeytinyağının kütlesini kaç gram yaparsan iki eğri üst üste biner?', choices: ['200 g', '≈ 425 g', '100 g'], answer: 1, why: 'Isı sığaları eşit olmalı: 200·1 = m·0,47 → m ≈ 425 g.' },
      rule: 'Q = m·c·ΔT. Özdeş ısıtıcıda T–t eğimi ∝ 1/(m·c).' },
    { id: 'egim', t: 1, title: 'Grafikten ısı sığası okumak', say: 'Sınavda T–t ya da T–Q grafiği verilir. Özdeş ısıtıcılarla ısıtılan iki madde için eğim oranları ısı sığalarının ters oranıdır.\nT–Q grafiğinde eğim 1/(m·c) olduğu için yatay eksende Q okunur.',
      setup: { mode: 'karsilastir', ca: 'su', ma: 100, cb: 'su', mb: 300, P: 60 }, look: 'Aynı madde, kütleler 100 ve 300 g: eğimler 3:1.',
      ask: { q: 'X\'in sıcaklığı Y\'ninkinden 3 kat hızlı artıyorsa ısı sığaları oranı C_X/C_Y?', choices: ['3', '1/3', '9'], answer: 1, why: 'Eğim ∝ 1/C: 3 kat hızlı ısınan 3 kat küçük ısı sığasına sahip.' },
      rule: 'Eğim oranı = ısı sığalarının ters oranı.' },
    { id: 'hal', t: 2, title: 'Hal değişiminde sıcaklık neden sabit?', context: 'Kaynayan suya ne kadar ısı verirsen ver, deniz seviyesinde 100 °C\'yi geçmez.',
      say: 'Erime ve kaynama sırasında verilen ısı tanecikler arasındaki bağları zayıflatmaya harcanır; ortalama kinetik enerji (sıcaklık) değişmez.\nGereken ısı Q = m·L. Su için erime ısısı 80 cal/g, buharlaşma ısısı 540 cal/g.',
      setup: { mode: 'isitma', m: 100, T0: -20, Pw: 400 }, look: '▶ Isıt: −20 °C buz önce 0 °C\'ye ısınır (1000 cal), sonra 8000 cal boyunca sıcaklık 0 °C\'de kalır.',
      ask: { q: 'Erime sırasında aşağıdakilerden hangisi artar?', choices: ['Sıcaklık', 'İç enerji', 'Ortalama kinetik enerji'], answer: 1, why: 'Isı alınır ve potansiyel enerji (bağ enerjisi) artar; sıcaklık ve ortalama kinetik enerji sabit.' },
      rule: 'Hal değişiminde T sabit, Q = m·L, iç enerji artar.' },
    { id: 'hal-grafik', t: 2, title: 'Isıtma grafiğini bölümlere ayır', say: 'Isıtma grafiğinde eğik bölümler bir hâlin ısınmasıdır (Q = m·c·ΔT), düz bölümler hal değişimidir (Q = m·L).\nDüz bölümün uzunluğu L ile, eğik bölümün eğimi 1/(m·c) ile ilgilidir. Kaynama bölümü erimeden 6,75 kat uzundur (540/80).',
      setup: { mode: 'isitma', m: 100, T0: -40, Pw: 1000 }, look: 'Buzun ısınma eğimi suyunkinin iki katı (c_buz = 0,5).',
      ask: { q: '−10 °C\'deki 100 g buzu 0 °C su yapmak için kaç cal gerekir?', choices: ['8000', '8500', '9000'], answer: 1, why: 'Isınma 100·0,5·10 = 500 cal + erime 100·80 = 8000 cal = 8500 cal.' },
      rule: 'Her bölümü ayrı hesapla ve topla.' },
    { id: 'denge', t: 3, title: 'Verilen ısı = alınan ısı', context: 'Sıcak çaya soğuk süt ekleyince ikisi aynı sıcaklığa gelir.',
      say: 'Yalıtılmış bir kapta sıcak cisim ısı verir, soğuk cisim alır; sıcaklıklar eşitlenene kadar sürer. m₁c₁(T₁ − T) = m₂c₂(T − T₂).\nLaboratuvarda 100 g 80 °C su ile 300 g 20 °C su karışıyor.',
      setup: { mode: 'karisim', k1: 'su', m1: 100, T1: 80, k2: 'su', m2: 300, T2: 20, ice: false }, look: 'T_d = 35 °C: büyük kütleli suya daha yakın.',
      ask: { q: 'Kütleler eşit olsaydı (100 g ve 100 g) denge sıcaklığı?', choices: ['35 °C', '50 °C', '60 °C'], answer: 1, why: 'Aynı madde ve eşit kütle: aritmetik ortalama (80 + 20)/2 = 50 °C.' },
      rule: 'T_d = Σ(mcT)/Σ(mc); ısı sığası büyük olanın sıcaklığına yakın.' },
    { id: 'buz', t: 3, title: 'Buzlu karışım: önce kontrol et', say: 'Karışımda buz varsa doğrudan formül kullanma. Önce sudan 0 °C\'ye kadar alınabilecek ısıyı (m₁c₁T₁) buzu eritmek için gereken ısıyla (m₂·80) karşılaştır.\nYetmezse denge 0 °C\'dir ve buzun bir kısmı kalır.',
      setup: { mode: 'karisim', k1: 'su', m1: 100, T1: 40, m2: 100, ice: true }, look: 'Su en fazla 4000 cal verebilir; buzu eritmek 8000 cal ister. Buzun 50 g\'ı erir, denge 0 °C.',
      ask: { q: '200 g 40 °C su ile 100 g 0 °C buz karışırsa?', choices: ['Buzun yarısı erir', 'Buzun tamamı erir, T = 0 °C', 'T = 20 °C'], answer: 1, why: 'Su 200·40 = 8000 cal verebilir; erime 100·80 = 8000 cal. Tam yetiyor: hepsi erir, T = 0 °C.' },
      rule: 'Buz varsa önce erime ısısını karşılaştır; yetmezse T_d = 0 °C.' },
  ],
  questions: [
    q({ id: 'termometre', t: 0, exam: 'TYT', title: 'X termometresi', topic: 'Termometreler',
      stem: 'Bir X termometresi suyun donma noktasını −20 °X, kaynama noktasını 180 °X olarak göstermektedir.\nSıcaklığı 30 °C olan bir ortamı bu termometre kaç °X olarak gösterir?',
      choices: { A: '20', B: '30', C: '40', D: '50', E: '60' }, answer: 'C',
      setup: { mode: 'termometre', T: 30, xf: -20, xb: 180 }, build: 'Termometreler: T = 30 °C, X donma −20, kaynama 180.', look: 'X = 40.',
      explanation: '(X + 20)/200 = 30/100 → X + 20 = 60 → X = 40 °X.', rule: 'Oranlar eşit: (X − X_d)/(X_k − X_d) = C/100.' }),
    q({ id: 'q-mcdt', t: 1, exam: 'TYT', title: 'Suyu ısıtmak', topic: 'Isı alışverişi',
      stem: '200 g suyun sıcaklığını 20 °C\'den 50 °C\'ye çıkarmak için kaç kalori ısı gerekir? (c_su = 1 cal/g·°C)',
      choices: { A: '3000', B: '4000', C: '6000', D: '8000', E: '10000' }, answer: 'C',
      setup: { mode: 'karsilastir', ca: 'su', ma: 200, cb: 'su', mb: 200, P: 100 }, build: 'Isı sığası: X = 200 g su, P = 100 cal/s. 60 saniyeyi izle.', look: '60 s\'de 6000 cal: ΔT = 30 °C.',
      explanation: 'Q = m·c·ΔT = 200·1·30 = 6000 cal.', rule: 'Q = mcΔT.' }),
    q({ id: 'grafik', t: 1, exam: 'TYT', title: 'Isıtma grafiği karşılaştırma', topic: 'Isı alışverişi',
      stem: 'Özdeş ısıtıcılarla ısıtılan X ve Y sıvılarının kütleleri eşittir. Aynı sürede X\'in sıcaklığı 20 °C, Y\'ninki 40 °C artıyor.\nÖz ısılar oranı c_X / c_Y kaçtır?',
      choices: { A: '1/4', B: '1/2', C: '1', D: '2', E: '4' }, answer: 'D',
      setup: { mode: 'karsilastir', ca: 'su', ma: 200, cb: 'alkol', mb: 200, P: 60 }, build: 'Isı sığası: X = su, Y = alkol, kütleler 200 g.', look: 'Aynı ısıda düşük öz ısılı madde daha çok ısınır.',
      explanation: 'Q eşit: m·c_X·20 = m·c_Y·40 → c_X/c_Y = 2.', rule: 'Eşit ısıda ΔT ∝ 1/c.' }),
    q({ id: 'buz-erit', t: 2, exam: 'TYT', title: 'Buzu eritmek', topic: 'Hal değişimi',
      stem: '−10 °C sıcaklıktaki 100 g buzun tamamını 0 °C\'de su hâline getirmek için kaç kalori ısı gerekir? (c_buz = 0,5 cal/g·°C, L_e = 80 cal/g)',
      choices: { A: '500', B: '8000', C: '8500', D: '9000', E: '10000' }, answer: 'C',
      setup: { mode: 'isitma', m: 100, T0: -10, Pw: 400 }, build: 'Hal değişimi: m = 100 g, T₀ = −10 °C.', look: 'Buz ısınır 500 cal, erime 8000 cal.',
      explanation: 'Q₁ = 100·0,5·10 = 500 cal; Q₂ = 100·80 = 8000 cal. Toplam 8500 cal.', rule: 'Bölümlere ayır, topla.' }),
    q({ id: 'hal-yargi', t: 2, exam: 'TYT', title: 'Erime sırasında', topic: 'Hal değişimi',
      stem: 'Saf bir katı erime sıcaklığında ısıtılarak tamamen eritiliyor. Erime süresince;\nI. maddenin sıcaklığı sabit kalır,\nII. maddenin iç enerjisi artar,\nIII. taneciklerin ortalama kinetik enerjisi artar.',
      ask: 'yargılarından hangileri doğrudur?', choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'I ve III', E: 'I, II ve III' }, answer: 'C',
      setup: { mode: 'isitma', m: 100, T0: 0, Pw: 400 }, build: 'Hal değişimi: m = 100 g, T₀ = 0 °C.', look: 'Erime bölümünde sıcaklık 0 °C sabit; ısı alınmaya devam ediyor.',
      explanation: 'Sıcaklık sabit (I) → ortalama kinetik enerji sabit (III yanlış). Alınan ısı iç enerjiyi artırır (II).', rule: 'Hal değişiminde T sabit, iç enerji artar.' }),
    q({ id: 'karisim', t: 3, exam: 'TYT', title: 'İki suyun karışımı', topic: 'Isıl denge',
      stem: '80 °C\'deki 100 g su ile 20 °C\'deki 300 g su yalıtılmış bir kapta karıştırılıyor.\nDenge sıcaklığı kaç °C olur?',
      choices: { A: '30', B: '35', C: '40', D: '45', E: '50' }, answer: 'B',
      setup: { mode: 'karisim', k1: 'su', m1: 100, T1: 80, k2: 'su', m2: 300, T2: 20, ice: false }, build: 'Isıl denge: 100 g 80 °C su + 300 g 20 °C su.', look: 'T_d = 35 °C.',
      explanation: '100·(80 − T) = 300·(T − 20) → 8000 − 100T = 300T − 6000 → T = 35 °C.', rule: 'Verilen = alınan.' }),
    q({ id: 'buz-su', t: 3, exam: 'TYT', title: 'Buz ve su', topic: 'Isıl denge',
      stem: '0 °C\'deki 100 g buz, 40 °C\'deki 100 g su ile yalıtılmış bir kapta karıştırılıyor.\nDengeye gelindiğinde kapta kaç g buz bulunur? (L_e = 80 cal/g, c_su = 1 cal/g·°C)',
      choices: { A: '0', B: '25', C: '50', D: '75', E: '100' }, answer: 'C',
      setup: { mode: 'karisim', k1: 'su', m1: 100, T1: 40, m2: 100, ice: true }, build: 'Isıl denge: 1. madde 100 g 40 °C su; "0 °C buz" açık, m₂ = 100 g.', look: '50 g erir, 50 g buz kalır.',
      explanation: 'Su 0 °C\'ye kadar 100·40 = 4000 cal verebilir. Bu ısı 4000/80 = 50 g buzu eritir. Kalan buz 50 g, denge 0 °C.', rule: 'Önce eritme ısısını karşılaştır.' }),
  ],
  tips: [
    { title: 'Termometre dönüşümü', see: '"X termometresi", "°F", "K"', look: 'Termometreler modu.', rule: '(X − X_d)/(X_k − X_d) = C/100; K = C + 273.', trap: 'Sıcaklık farkı: 1 °C = 1 K = 1,8 °F.' },
    { title: 'Isı sığası grafikleri', see: '"özdeş ısıtıcılar", T–t grafiği', look: 'Isı sığası modunda eğimler.', rule: 'Eğim ∝ 1/(m·c); eşit sürede eşit ısı.' },
    { title: 'Hal değişimi', see: 'grafikte yatay bölüm', look: 'Hal değişimi modu.', rule: 'Düz bölüm Q = m·L, eğik bölüm Q = m·c·ΔT.', trap: 'Hal değişiminde sıcaklık ve ortalama kinetik enerji sabit; iç enerji artar.' },
    { title: 'Isıl denge', see: '"karıştırılıyor", "yalıtılmış kap"', look: 'Isıl denge modu.', rule: 'Q_verilen = Q_alınan; T_d iki sıcaklık arasında.', trap: 'Buz varsa önce erime ısısını kontrol et.' },
  ],
};
