import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { Bars, PlayBar, clamp, fmt, q, sample, useClock } from '../labkit.jsx';

const MODES = [{ value: 'osilo', label: 'Yükseklik · şiddet · tını' }, { value: 'ortam', label: 'Ortam ve hız' }, { value: 'yanki', label: 'Yankı' }, { value: 'rezonans', label: 'Rezonans' }, { value: 'deprem', label: 'Deprem dalgaları' }];
const TIMBRE = { saf: ['Diyapazon (saf)', [1]], flut: ['Flüt', [1, 0, 0.25]], keman: ['Keman', [1, 0.5, 0.33, 0.25, 0.2]] };
const MEDIA = { hava: ['Hava', null], su: ['Su', 1500], demir: ['Demir', 5100], bosluk: ['Boşluk', 0] };
const airSpeed = (T) => 331 + 0.6 * T;
const speedOf = (m, T) => (m === 'hava' ? airSpeed(T) : MEDIA[m][1]);
const wave = (timbre, x) => TIMBRE[timbre][1].reduce((sum, a, k) => sum + a * Math.sin((k + 1) * x), 0) / TIMBRE[timbre][1].reduce((a, b) => a + b, 0) * (timbre === 'saf' ? 1 : 1.6);

/** Tarayıcıda kısa bir ton çalar (kullanıcı tıklamasıyla). */
function play(f, A, timbre) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  const osc = ctx.createOscillator();
  const amps = TIMBRE[timbre][1];
  osc.setPeriodicWave(ctx.createPeriodicWave(new Float32Array([0, ...amps.map(() => 0)]), new Float32Array([0, ...amps])));
  osc.frequency.value = f;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.04 * A * A, ctx.currentTime + 0.05);
  gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.9);
  osc.connect(gain).connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + 1);
  osc.onended = () => ctx.close();
}

function Scope({ s, set }) {
  const trace = (f, A, timbre, color) => ({ type: 'poly', points: sample((tm) => A * wave(timbre, (2 * Math.PI * f * tm) / 1000), 0, 10, 900), color, width: 2.2 });
  // Periyot: iki ardışık tepe arası (sığmazsa sıfırdan başlayarak alta çizilir)
  const period = (f, A) => {
    const T = 1000 / f; const crest = 250 / f;
    const [x0, y] = crest + T <= 10 ? [crest, A + 0.35] : [0, -2.3];
    return [{ type: 'segment', from: [x0, y], to: [x0 + T, y], color: 'warn', width: 2.4 }, { type: 'text', x: x0 + T / 2, y, text: `T = ${fmt(T, 2)} ms`, anchor: 'middle', dy: y > 0 ? -6 : 16, color: 'warn' }];
  };
  const screen = (key, color) => {
    const { f, A, timbre } = s[key];
    return <Plot x={[0, 10]} y={[-2.6, 2.6]} height={170} xTickStep={1} items={[{ type: 'hline', y: 0, color: 'line' }, trace(f, A, timbre, color),
      { type: 'segment', from: [0.2, 0], to: [0.2, A], color: 'green', width: 2 }, { type: 'text', x: 0.35, y: A / 2, text: 'genlik', color: 'green' },
      ...period(f, A)]}
      xLabel="t (ms)" yLabel={key} ariaLabel={`${key} sesinin osiloskop görüntüsü`} />;
  };
  const panel = (key, color) => {
    const v = s[key];
    const patch = (p) => set({ [key]: { ...v, ...p } });
    return <Panel title={`${key} sesi`}>
      <Slider label="Frekans f" value={v.f} min={100} max={1000} step={50} unit="Hz" onChange={(f) => patch({ f })} />
      <Slider label="Genlik" value={v.A} min={0.5} max={2} step={0.25} onChange={(A) => patch({ A })} />
      <Choice options={Object.entries(TIMBRE).map(([value, [label]]) => ({ value, label }))} value={v.timbre} onChange={(timbre) => patch({ timbre })} />
      <button type="button" className="btn btn-sm" onClick={() => play(v.f, v.A, v.timbre)} style={{ borderColor: `var(--pen-${color})` }}>🔊 {key} sesini dinle</button>
    </Panel>;
  };
  const { K, L } = s;
  const db = 20 * Math.log10(K.A / L.A);
  const cmp = (a, b, hi, lo, eq) => (a > b ? hi : a < b ? lo : eq);
  return { visual: <div className="kit-stack">{screen('K', 'blue')}{screen('L', 'red')}</div>, side: <>
    {panel('K', 'blue')}{panel('L', 'red')}
    <Readouts title="Karşılaştır (aynı ortam, v = 340 m/s)" items={[
      ['Yükseklik (frekans)', cmp(K.f, L.f, 'K daha tiz (ince)', 'L daha tiz (ince)', 'Eşit yükseklik'), 'ok'],
      ['Şiddet (genlik²)', `${cmp(K.A, L.A, 'K daha şiddetli', 'L daha şiddetli', 'Eşit şiddet')} · I_K/I_L = ${fmt((K.A / L.A) ** 2, 2)} (${fmt(db, 1)} dB fark)`],
      ['Tını (dalga biçimi)', K.timbre === L.timbre ? 'Aynı kaynak türü' : 'Farklı: aynı notayı farklı çalgılar ayrı duyulur'],
      ['Dalga boyu', `λ_K = ${fmt(340 / K.f, 3)} m · λ_L = ${fmt(340 / L.f, 3)} m`],
    ]} />
    <Steps title="Kural" lines={['Yükseklik frekansa bağlıdır: f büyükse ses incedir (tiz), küçükse kalındır (pes).', 'Şiddet genliğin karesiyle orantılıdır; kaynaktan uzaklaştıkça azalır. +10 dB şiddeti 10 katına çıkarır.', 'Tını dalganın biçimidir (harmonikler); kaynağı tanımamızı sağlar.', 'Aynı ortamda bütün sesler aynı hızla yayılır: f büyürse λ küçülür.']} />
  </> };
}

function Medium({ s, set, t }) {
  const v = speedOf(s.medium, s.T);
  const lam = v ? v / s.f : 0;
  const W = 3; // ekranda 3 dalga boyu
  const items = [];
  const amp = s.medium === 'bosluk' ? 0 : 0.12; // < 1/(2π): tanecikler birbirini geçmez
  const p = (t * 0.6) % 1;
  for (let row = 0; row < 6; row += 1) {
    for (let i = 0; i <= 60; i += 1) {
      const x0 = (i / 60) * W;
      const dx = amp * Math.sin(2 * Math.PI * (x0 - p));
      const mark = row === 2 && i === 30;
      if (s.medium !== 'bosluk') items.push({ type: 'point', x: x0 + dx, y: row * 0.22, r: mark ? 5 : 3, color: mark ? 'red' : 'blue' });
    }
  }
  if (s.medium !== 'bosluk') {
    for (let n = 0; n < 3; n += 1) {
      const c = (p + 0.5 + n) % 3; // sıkışma merkezi: yer değiştirmenin eğimi en negatif
      items.push({ type: 'text', x: c, y: 1.35, text: 'sıkışma', anchor: 'middle', color: 'navy' });
      const r = (p + n) % 3;
      items.push({ type: 'text', x: r, y: -0.3, text: 'seyrelme', anchor: 'middle', color: 'warn' });
    }
    items.push({ type: 'segment', from: [0, 1.6], to: [1, 1.6], color: 'green', width: 2 }, { type: 'text', x: 0.5, y: 1.6, text: `λ = ${fmt(lam, 3)} m`, anchor: 'middle', dy: -8, color: 'green' });
  } else items.push({ type: 'text', x: 1.5, y: 0.55, text: 'Boşlukta titreşecek tanecik yok: ses yayılmaz', anchor: 'middle', color: 'bad' });
  const race = Object.entries(MEDIA).map(([key, [label]], k) => {
    const vv = speedOf(key, s.T);
    const x = vv ? Math.min(1000, vv * t) : 0;
    return [{ type: 'segment', from: [0, 3 - k], to: [1000, 3 - k], color: 'line', width: 1 }, { type: 'text', x: 5, y: 3 - k, text: `${label}${vv ? ` · ${fmt(1000 / vv, 3)} s` : ' · ulaşmaz'}`, dy: -8, color: 'ink' },
      ...(vv ? [{ type: 'point', x, y: 3 - k, color: key === s.medium ? 'red' : 'navy', r: 6 }] : [])];
  }).flat();
  return { visual: <div className="kit-stack">
    <Plot x={[0, W]} y={[-0.6, 1.9]} height={220} axes={false} items={items} ariaLabel="Ortamdaki taneciklerin boyuna titreşimi (yavaşlatılmış)" />
    <Plot x={[0, 1000]} y={[-0.5, 3.5]} height={170} items={race} xLabel="x (m)" yTickStep={10} ariaLabel="Sesin 1 km yol alma yarışı" />
  </div>, side: <>
    <Panel title="Ortam">
      <Choice options={Object.entries(MEDIA).map(([value, [label]]) => ({ value, label }))} value={s.medium} onChange={(medium) => set({ medium })} />
      {s.medium === 'hava' && <Slider label="Hava sıcaklığı" value={s.T} min={-20} max={40} step={5} unit="°C" onChange={(T) => set({ T })} />}
      <Slider label="Frekans f" value={s.f} min={100} max={1000} step={50} unit="Hz" onChange={(f) => set({ f })} />
    </Panel>
    <Readouts title="Ölçüm" items={[['Ses hızı', v ? `${fmt(v)} m/s` : 'yayılmaz', 'ok'], ['Dalga boyu', v ? `λ = v/f = ${fmt(lam, 3)} m` : '—'], ['1 km için süre', v ? `${fmt(1000 / v, 3)} s` : '—']]} />
    <Steps title="Kural" lines={['Ses boyuna (mekanik) dalgadır: tanecikler yayılma doğrultusunda ileri–geri titreşir; sıkışma ve seyrelmeler ilerler.', 'Maddesel ortam gerekir; boşlukta yayılmaz.', 'Genellikle katıda > sıvıda > gazda hızlıdır. Havada sıcaklık artınca hız artar (≈ 331 + 0,6·T).', 'Ortam değişince frekans aynı kalır; hız ve dalga boyu değişir.']} />
  </> };
}

function Echo({ s, t }) {
  const v = s.echoMedium === 'su' ? 1500 : airSpeed(s.T);
  const d = s.d;
  const tEcho = (2 * d) / v;
  const r = v * t;
  const arc = (cx, sign) => sample((a) => a, -0.35, 0.35, 30).map(([a]) => [cx + sign * r * Math.cos(a), clamp(5 + (r * Math.sin(a) * 20) / d, 0.3, 9.7)]);
  const items = [{ type: 'rect', x: d, y: 0, w: d * 0.04, h: 10, color: 'black', opacity: 0.7 }, { type: 'text', x: d, y: 10, text: s.echoMedium === 'su' ? 'deniz tabanı' : 'duvar', anchor: 'end', dy: 14, dx: -4, color: 'ink' },
    { type: 'point', x: 0, y: 5, color: 'navy', r: 8, label: s.echoMedium === 'su' ? 'sonar' : 'kişi' }];
  if (r < d) items.push({ type: 'poly', points: arc(0, 1), color: 'blue', width: 3 });
  else if (r < 2 * d) items.push({ type: 'poly', points: arc(2 * d, -1), color: 'red', width: 3 }, { type: 'text', x: d / 2, y: 8.5, text: 'yansıyan ses', anchor: 'middle', color: 'red' });
  else items.push({ type: 'text', x: d / 2, y: 8.5, text: `yankı duyuldu: t = ${fmt(tEcho, 3)} s`, anchor: 'middle', color: 'ok' });
  const timeline = [{ type: 'vline', x: 0, color: 'blue', dashed: false }, { type: 'vline', x: tEcho, color: 'red', dashed: false, width: 2.5 }, { type: 'text', x: tEcho, y: 0.8, text: 'yankı', dx: 4, color: 'red' },
    { type: 'text', x: 0, y: 0.8, text: 'ses', dx: 4, color: 'blue' }, { type: 'rect', x: 0, y: 0, w: 0.1, h: 1, color: 'warn', opacity: 0.2 }, { type: 'text', x: 0.05, y: 0.25, text: '0,1 s', anchor: 'middle', color: 'warn' }, { type: 'vline', x: t, color: 'navy' }];
  return { visual: <div className="kit-stack">
    <Plot x={[-d * 0.08, d * 1.08]} y={[0, 10]} height={240} items={items} xLabel="x (m)" yTickStep={20} ariaLabel="Yankı düzeneği" />
    <Plot x={[0, Math.max(0.3, tEcho * 1.2)]} y={[0, 1]} height={110} items={timeline} xLabel="t (s)" yTickStep={2} ariaLabel="Yankı zaman çizelgesi" />
  </div>, tEcho, v };
}

function Resonance({ s, set }) {
  const v = 34000; // cm/s
  const lam = v / s.fork;
  const L = s.Lc;
  const shape = (Lx) => Math.abs(Math.sin((2 * Math.PI * Lx) / lam));
  const loud = shape(L) ** 12;
  const env = (sign) => sample((y) => sign * (0.2 + 0.7 * loud) * Math.sin((2 * Math.PI * (L + y)) / lam), -L, 0, 120).map(([y, x]) => [x, y]);
  const items = [{ type: 'segment', from: [-1, 5], to: [-1, -130], color: 'black', width: 3 }, { type: 'segment', from: [1, 5], to: [1, -130], color: 'black', width: 3 },
    { type: 'rect', x: -1, y: -130, w: 2, h: 130 - L, color: 'var(--chart-cyan)', opacity: 0.35 }, { type: 'segment', from: [-1, -L], to: [1, -L], color: 'blue', width: 1.5 },
    { type: 'poly', points: env(1), color: 'red', width: 2 }, { type: 'poly', points: env(-1), color: 'red', width: 2 },
    { type: 'text', x: 0, y: 12, text: `diyapazon ${s.fork} Hz`, anchor: 'middle', color: 'navy' },
    { type: 'point', x: 1.4, y: -L, color: 'blue', label: `L = ${fmt(L)} cm`, onDrag: (_, y) => set({ Lc: clamp(Math.round(-y), 5, 125) }), aria: 'Hava sütunu uzunluğu' }];
  for (let n = 1; (2 * n - 1) * lam / 4 <= 128; n += 1) items.push({ type: 'segment', from: [-1.6, -((2 * n - 1) * lam) / 4], to: [-1.1, -((2 * n - 1) * lam) / 4], color: 'green', width: 3 });
  const curve = [{ type: 'poly', points: sample((x) => shape(x) ** 12, 5, 125, 600), color: 'warn', width: 2 }, { type: 'vline', x: L, color: 'blue', dashed: false }];
  const res = [];
  for (let n = 1; (2 * n - 1) * lam / 4 <= 125; n += 1) res.push(fmt(((2 * n - 1) * lam) / 4, 1));
  return { visual: <div className="ses-res"><div><Plot x={[-3, 3]} y={[-132, 18]} width={260} height={420} axes={false} grid={false} items={items} ariaLabel="Rezonans tüpü" /></div>
    <div><Plot x={[0, 130]} y={[0, 1.1]} height={260} items={curve} xLabel="L (cm)" yLabel="ses şiddeti" ariaLabel="Şiddet–hava sütunu grafiği" /></div></div>, side: <>
    <Panel title="Düzenek">
      <Choice options={[256, 340, 425, 512, 680].map((value) => ({ value, label: `${value} Hz` }))} value={s.fork} onChange={(fork) => set({ fork })} />
      <Slider label="Hava sütunu uzunluğu L" value={L} min={5} max={125} step={1} unit="cm" onChange={(Lc) => set({ Lc })} />
    </Panel>
    <Bars title="Duyulan ses" items={[['şiddet', loud * 100, loud > 0.8 ? 'ok' : 'navy']]} unit="%" max={100} digits={0} />
    <Readouts title="Hesap" items={[['Dalga boyu', `λ = v/f = 340/${s.fork} = ${fmt(lam / 100, 3)} m`], ['Rezonans uzunlukları', `L = λ/4, 3λ/4, 5λ/4 … = ${res.join('; ')} cm`, 'ok'], ['Ardışık iki rezonans farkı', `λ/2 = ${fmt(lam / 2, 1)} cm`]]} />
    <Steps title="Kural" lines={['Kaynağın frekansı hava sütununun doğal frekansına eşit olunca titreşim büyür: rezonans.', 'Bir ucu kapalı (su) tüpte kapalı uçta düğüm, açık uçta karın olur: L = (2n − 1)·λ/4.', 'Ardışık iki rezonans uzunluğu arasındaki fark λ/2\'dir; buradan ses hızı ölçülür: v = λ·f.']} />
  </> };
}

const quakeSpan = (s) => (s.D / s.vS) * 1.25 + 10;

function Quake({ s, set, t: tt }) {
  const tP = s.D / s.vP; const tS = s.D / s.vS; const dt = tS - tP;
  const Tm = quakeSpan(s);
  const trace = (x) => {
    if (x < tP) return 0.03 * Math.sin(x * 9);
    const p = 0.35 * Math.sin((x - tP) * 6) * Math.exp(-(x - tP) / (dt + 8)) * 1.4;
    if (x < tS) return p;
    return p + 1.1 * Math.sin((x - tS) * 2.2) * Math.exp(-(x - tS) / 25);
  };
  const seis = [{ type: 'poly', points: sample(trace, 0, Math.max(0.01, tt), 900), color: 'ink', width: 1.4 },
    ...(tt >= tP ? [{ type: 'vline', x: tP, color: 'red', dashed: false }, { type: 'text', x: tP, y: 1.6, text: 'P', dx: 4, color: 'red' }] : []),
    ...(tt >= tS ? [{ type: 'vline', x: tS, color: 'blue', dashed: false }, { type: 'text', x: tS, y: 1.6, text: 'S', dx: 4, color: 'blue' }, { type: 'segment', from: [tP, -1.6], to: [tS, -1.6], color: 'green', width: 2.4 }, { type: 'text', x: (tP + tS) / 2, y: -1.6, text: `Δt = ${fmt(dt, 1)} s`, anchor: 'middle', dy: -8, color: 'green' }] : [])];
  const map = [{ type: 'point', x: 0, y: 0, color: 'warn', r: 8, label: 'merkez üssü' }, { type: 'point', x: s.D, y: 0, color: 'navy', r: 7, label: 'istasyon', onDrag: (x) => set({ D: clamp(Math.round(x / 10) * 10, 50, 1000) }), aria: 'İstasyon uzaklığı' }];
  const rP = s.vP * tt; const rS = s.vS * tt;
  if (rP > 0) map.push({ type: 'circle', cx: 0, cy: 0, r: rP, color: 'red', width: 2 });
  if (rS > 0) map.push({ type: 'circle', cx: 0, cy: 0, r: rS, color: 'blue', width: 2 });
  const ampRatio = 10 ** (s.M1 - s.M2); const eRatio = 31.6 ** (s.M1 - s.M2);
  return { visual: <div className="kit-stack">
    <Plot x={[-60, 1060]} y={[-260, 260]} height={230} equal items={map} xLabel="km" ariaLabel="Merkez üssünden yayılan P ve S dalgaları" />
    <Plot x={[0, Tm]} y={[-2, 2]} height={190} items={seis} xLabel="t (s)" ariaLabel="İstasyondaki sismogram" />
  </div>, side: <>
    <Panel title="Deprem">
      <Slider label="İstasyon uzaklığı D" value={s.D} min={50} max={1000} step={10} unit="km" onChange={(D) => set({ D })} />
      <Slider label="P dalgası hızı" value={s.vP} min={5} max={8} step={0.5} unit="km/s" onChange={(vP) => set({ vP })} />
      <Slider label="S dalgası hızı" value={s.vS} min={3} max={4.5} step={0.5} unit="km/s" onChange={(vS) => set({ vS })} />
    </Panel>
    <Readouts title="Sismogramdan uzaklık" items={[['Varış', `t_P = ${fmt(tP, 1)} s · t_S = ${fmt(tS, 1)} s`], ['Fark', `Δt = D/v_S − D/v_P = ${fmt(dt, 1)} s`], ['Uzaklık', `D = Δt / (1/v_S − 1/v_P) = ${fmt(s.D)} km`, 'ok']]} />
    <Panel title="Büyüklük (Richter)">
      <Slider label="Deprem 1" value={s.M1} min={3} max={8} step={0.5} onChange={(M1) => set({ M1 })} />
      <Slider label="Deprem 2" value={s.M2} min={3} max={8} step={0.5} onChange={(M2) => set({ M2 })} />
      <Readouts items={[['Genlik oranı', `10^${fmt(s.M1 - s.M2, 1)} = ${fmt(ampRatio, 3)}`], ['Enerji oranı', `≈ 32^${fmt(s.M1 - s.M2, 1)} = ${fmt(eRatio, 3)}`]]} />
    </Panel>
    <Steps title="Kural" lines={['P (birincil) dalgası boyunadır, en hızlıdır ve katı, sıvı, gaz her ortamda yayılır.', 'S (ikincil) dalgası enine ve daha yavaştır; sıvıda (dış çekirdek) yayılmaz.', 'Yüzey dalgaları en son gelir, en çok hasarı verir.', 'P–S varış farkı arttıkça istasyon merkez üssünden uzaktır; üç istasyonla merkez üssü bulunur.', 'Richter büyüklüğü 1 artınca genlik 10, enerji yaklaşık 32 kat artar.']} />
  </> };
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const T = s.mode === 'ortam' ? 3.2 : s.mode === 'yanki' ? Math.max(0.3, ((2 * s.d) / (s.echoMedium === 'su' ? 1500 : airSpeed(s.T))) * 1.2) : quakeSpan(s);
  // deprem: gerçek saniyeler ≈ 8 s'de oynatılır
  const clock = useClock(T, [s.mode, s.d, s.echoMedium, s.D, s.vP, s.vS], s.mode === 'deprem' ? T / 8 : 1, s.mode === 'ortam');
  const [t] = clock;
  const choice = <Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} />;
  let view; let top = null;
  if (s.mode === 'osilo') view = Scope({ s, set });
  else if (s.mode === 'ortam') { view = Medium({ s, set, t }); top = <PlayBar clock={clock} T={T} label="▶ Sesi gönder" />; }
  else if (s.mode === 'yanki') {
    const e = Echo({ s, t });
    top = <PlayBar clock={clock} T={T} label="▶ Alkışla" />;
    view = { visual: e.visual, side: <>
      <Panel title="Düzenek">
        <Choice options={[{ value: 'hava', label: 'Havada yankı' }, { value: 'su', label: 'Suda sonar' }]} value={s.echoMedium} onChange={(echoMedium) => set({ echoMedium })} />
        <Slider label={s.echoMedium === 'su' ? 'Derinlik d' : 'Duvara uzaklık d'} value={s.d} min={s.echoMedium === 'su' ? 100 : 5} max={s.echoMedium === 'su' ? 3000 : 200} step={s.echoMedium === 'su' ? 50 : 5} unit="m" onChange={(d) => set({ d })} />
        {s.echoMedium === 'hava' && <Slider label="Hava sıcaklığı" value={s.T} min={-20} max={40} step={5} unit="°C" onChange={(TT) => set({ T: TT })} />}
      </Panel>
      <Readouts title="Hesap" items={[['Ses hızı', `${fmt(e.v)} m/s`], ['Yankı süresi', `t = 2d/v = 2·${fmt(s.d)}/${fmt(e.v)} = ${fmt(e.tEcho, 3)} s`, 'ok'], ['Ayırt edilir mi?', s.echoMedium === 'su' ? 'Sonar cihazı süreyi ölçer: d = v·t/2' : e.tEcho >= 0.1 ? 'Evet (≥ 0,1 s): ayrı bir ses olarak duyulur' : 'Hayır (< 0,1 s): sese karışır, uğultu (yansışım) olur']]} />
      <Steps title="Kural" lines={['Yankı: sesin engelden yansıyıp geri gelmesi. Ses gidiş-dönüş yapar: t = 2d/v.', 'Kulak 0,1 s\'den kısa aralıklı sesleri ayıramaz; havada yankı için en az ≈ 17 m gerekir.', 'Sonar ve ultrason aynı ilkeyle uzaklık ölçer: d = v·t/2.']} />
    </> };
  } else if (s.mode === 'rezonans') view = Resonance({ s, set });
  else { view = Quake({ s, set, t }); top = <PlayBar clock={clock} T={T} label="▶ Depremi başlat" />; }
  return <div className="kit-lab">{choice}<LabGrid top={top} visual={view.visual} side={view.side} /></div>;
}

const initial = { mode: 'osilo', K: { f: 400, A: 1, timbre: 'saf' }, L: { f: 200, A: 2, timbre: 'saf' }, medium: 'hava', T: 15, f: 340, d: 85, echoMedium: 'hava', fork: 340, Lc: 30, D: 400, vP: 8, vS: 4, M1: 6, M2: 4 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'osilo' }, { mode: 'deprem' }],
  intro: 'İki sesi osiloskopta karşılaştır ve dinle; taneciklerin boyuna titreşimini, ortama göre ses hızını, yankı süresini ve rezonans tüpünü dene. Deprem bölümünde P ve S dalgalarının istasyona varışını izleyip sismogramdan uzaklığı hesapla.',
  lesson: [
    { id: 'yukseklik', t: 0, title: 'Yükseklik ve şiddet', context: 'Kadın sesi genellikle erkek sesinden incedir; bağırınca ses yükselmez, şiddetlenir.',
      say: 'Osiloskop sesin basınç değişimini zamana göre çizer. Ardışık iki tepe arası periyottur (T), f = 1/T.\nSesin yüksekliği (ince/kalın) frekansa, şiddeti (yüksek/alçak ses, günlük dilde "sesi aç") genliğe bağlıdır.',
      setup: { mode: 'osilo', K: { f: 400, A: 1, timbre: 'saf' }, L: { f: 200, A: 2, timbre: 'saf' } }, look: 'K\'nın tepeleri daha sık (daha tiz), L\'nin genliği daha büyük (daha şiddetli). İkisini de dinle.',
      ask: { q: 'L sesinin genliği K\'nınkinin 2 katı. Şiddetleri oranı I_L/I_K kaçtır?', choices: ['2', '4', '√2'], answer: 1, why: 'Şiddet genliğin karesiyle orantılıdır: 2² = 4.' },
      rule: 'Yükseklik ↔ frekans; şiddet ↔ genlik².' },
    { id: 'tini', t: 0, title: 'Tını', say: 'Aynı frekansta (aynı nota) ve aynı şiddette çalınan flüt ile keman yine de farklı duyulur. Fark dalganın biçimindedir: temel frekansın yanında farklı oranlarda harmonikler vardır. Buna tını denir.',
      setup: { mode: 'osilo', K: { f: 300, A: 1.5, timbre: 'flut' }, L: { f: 300, A: 1.5, timbre: 'keman' } }, look: 'Periyotlar aynı, biçimler farklı.',
      ask: { q: 'Tanıdık birinin sesini telefonda tanımamızı sağlayan özellik hangisidir?', choices: ['Frekans', 'Şiddet', 'Tını'], answer: 2, why: 'Her kaynağın harmonik yapısı (tınısı) kendine özgüdür.' },
      rule: 'Tını = dalga biçimi = kaynağın kimliği.' },
    { id: 'ortam', t: 0, title: 'Ses maddesel ortamda yayılır', context: 'Uzayda patlama sesi duyulmaz; demir raya kulak dayayan trenin gelişini erken duyar.',
      say: 'Ses boyuna dalgadır: tanecikler yayılma doğrultusunda ileri-geri titreşir, sıkışma ve seyrelmeler ilerler. Titreşecek tanecik yoksa (boşluk) ses yayılmaz.\nSes katıda en hızlı, gazda en yavaştır. Havada sıcaklık artınca hız artar.',
      setup: { mode: 'ortam', medium: 'hava', T: 15, f: 340 }, look: '▶ ile gönder: demirdeki ses 1 km\'yi 0,2 s\'de, havadaki ≈ 2,9 s\'de alıyor. Kırmızı tanecik yerinde titreşiyor.',
      ask: { q: 'Ses havadan suya geçerken hangisi değişmez?', choices: ['Hız', 'Dalga boyu', 'Frekans'], answer: 2, why: 'Frekans kaynağa bağlı; hız ve λ = v/f artar.' },
      rule: 'v_katı > v_sıvı > v_gaz; boşlukta ses yok; ortam değişince f sabit.' },
    { id: 'yanki', t: 0, title: 'Yankı ve sonar', say: 'Ses bir engele çarpıp geri döner. Kişiye geri gelmesi için gidiş + dönüş = 2d yol alır: t = 2d/v.\nKulak 0,1 s\'den kısa aralıklı iki sesi ayıramaz; havada ayrı bir yankı duymak için engel en az ≈ 17 m uzakta olmalı.',
      setup: { mode: 'yanki', echoMedium: 'hava', d: 85, T: 15 }, look: '▶ Alkışla: yankı 0,5 s sonra geliyor.',
      ask: { q: 'Sonar suya gönderdiği sesin yankısını 2 s sonra alıyor (v = 1500 m/s). Derinlik kaç m?', choices: ['750', '1500', '3000'], answer: 1, why: 'd = v·t/2 = 1500·2/2 = 1500 m.' },
      rule: 't = 2d/v ↔ d = v·t/2.' },
    { id: 'rezonans', t: 0, title: 'Rezonans', context: 'Doğru frekansta titreşen bir ses bardağı titretebilir.',
      say: 'Bir sistem kendi doğal frekansında uyarılırsa titreşim büyür: rezonans. Ucu su ile kapalı tüpte titreşen diyapazonun sesi, hava sütunu L = λ/4, 3λ/4 … olduğunda belirgin şekilde yükselir.',
      setup: { mode: 'rezonans', fork: 340, Lc: 20 }, look: 'Mavi noktayı sürükle: L = 25 cm ve 75 cm\'de ses en şiddetli (yeşil çizgiler).',
      ask: { q: 'Ardışık iki rezonans arasındaki hava sütunu farkı 50 cm ise dalga boyu kaç cm\'dir?', choices: ['25', '50', '100'], answer: 2, why: 'Ardışık rezonans farkı λ/2 = 50 → λ = 100 cm.' },
      rule: 'Kapalı tüp: L = (2n − 1)λ/4; ardışık fark λ/2.' },
    { id: 'pS', t: 1, title: 'P ve S dalgaları', context: 'Depremde önce hafif bir sarsıntı, ardından güçlü sallantı hissedilir.',
      say: 'Deprem odağından çıkan P dalgaları boyuna ve hızlıdır; önce onlar ulaşır. S dalgaları enine ve daha yavaştır, sıvılarda yayılmaz. Sismografta ilk küçük salınım P, sonra gelen büyük salınım S\'dir.',
      setup: { mode: 'deprem', D: 400, vP: 8, vS: 4 }, look: '▶ Depremi başlat: kırmızı (P) halka önce istasyona varıyor.',
      ask: { q: 'Dünyanın sıvı dış çekirdeğinden geçemeyen dalga hangisidir?', choices: ['P', 'S', 'İkisi de geçer'], answer: 1, why: 'S enine dalgadır; sıvılar kayma gerilmesine direnmediği için enine dalga taşımaz.' },
      rule: 'P: boyuna, hızlı, her ortam. S: enine, yavaş, sıvıda yok.' },
    { id: 'uzaklik', t: 1, title: 'Varış farkından uzaklık', say: 'İki dalga aynı anda çıkar ama farklı hızla gider. Varış farkı Δt = D/v_S − D/v_P. v_P = 8, v_S = 4 km/s için 1/4 − 1/8 = 1/8 → D = 8·Δt.',
      setup: { mode: 'deprem', D: 240, vP: 8, vS: 4 }, look: 'Δt = 30 s → D = 240 km. İstasyonu sürükle, Δt\'nin D ile doğru orantılı arttığını gör.',
      ask: { q: 'v_P = 8 km/s, v_S = 4 km/s. P ile S arası 50 s ise istasyon kaç km uzaktadır?', choices: ['200', '400', '600'], answer: 1, why: 'D = 8·Δt = 8·50 = 400 km.' },
      rule: 'D = Δt / (1/v_S − 1/v_P).' },
    { id: 'richter', t: 1, title: 'Büyüklük', say: 'Richter ölçeği logaritmiktir: büyüklük 1 artınca sismogramdaki genlik 10 kat, açığa çıkan enerji yaklaşık 32 kat artar.',
      setup: { mode: 'deprem', M1: 6, M2: 4 }, look: '6 ile 4: genlik 100 kat, enerji ≈ 1000 kat.',
      ask: { q: '7 büyüklüğündeki deprem 5 büyüklüğündekinden genlikçe kaç kat büyüktür?', choices: ['2', '20', '100'], answer: 2, why: '10^(7−5) = 100.' },
      rule: 'ΔM = 1 → genlik ×10, enerji ×≈32.' },
  ],
  questions: [
    q({ id: 'osilo', t: 0, exam: 'TYT', title: 'Osiloskop görüntüsü', topic: 'Ses Dalgaları',
      stem: 'Aynı ortamda yayılan K ve L seslerinin osiloskop görüntüleri incelendiğinde K\'nın frekansının L\'ninkinin 2 katı, genliğinin ise yarısı olduğu görülüyor.\nBuna göre;\nI. K, L\'den daha incedir.\nII. L\'nin şiddeti K\'nınkinden büyüktür.\nIII. K\'nın yayılma hızı L\'ninkinin 2 katıdır.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'I ve III', E: 'I, II ve III' }, answer: 'C',
      setup: { mode: 'osilo', K: { f: 400, A: 1, timbre: 'saf' }, L: { f: 200, A: 2, timbre: 'saf' } }, build: 'Osiloskop: K 400 Hz genlik 1; L 200 Hz genlik 2.', look: 'Karşılaştırma tablosu.',
      explanation: 'f_K büyük → K daha ince (I). Genlik L\'de büyük → L daha şiddetli (II). Aynı ortamda hızlar eşittir (III yanlış); farklı olan dalga boyudur.', rule: 'Aynı ortam → aynı hız.' }),
    q({ id: 'yanki', t: 0, exam: 'TYT', title: 'Yankı süresi', topic: 'Ses Dalgaları',
      stem: 'Bir öğrenci bir duvardan 170 m uzakta el çırpıyor. Ses hızı 340 m/s\'dir.\nÖğrenci yankıyı el çırptıktan kaç s sonra duyar?',
      choices: { A: '0,25', B: '0,5', C: '1', D: '1,5', E: '2' }, answer: 'C',
      setup: { mode: 'yanki', echoMedium: 'hava', d: 170, T: 15 }, build: 'Yankı: d = 170 m.', look: 'Gidiş + dönüş 340 m.',
      explanation: 't = 2d/v = 340/340 = 1 s.', rule: 'Yankıda yol 2d.' }),
    q({ id: 'ortam', t: 0, exam: 'TYT', title: 'Sesin yayılması', topic: 'Ses Dalgaları',
      stem: 'Ses dalgalarıyla ilgili;\nI. Boşlukta yayılamaz.\nII. Havadan suya geçerken frekansı artar.\nIII. Aynı sıcaklıkta katılarda havadakinden hızlı yayılır.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve III', D: 'II ve III', E: 'I, II ve III' }, answer: 'C',
      setup: { mode: 'ortam', medium: 'demir', T: 15, f: 340 }, build: 'Ortam: boşluk, hava, su, demir.', look: 'Yarış: demir en hızlı; boşlukta ulaşmaz.',
      explanation: 'Ses mekanik dalgadır (I). Ortam değişince f değişmez, v ve λ değişir (II yanlış). Katıda hız büyüktür (III).', rule: 'f kaynağa bağlı.' }),
    q({ id: 'rezonans', t: 0, exam: 'TYT', title: 'Rezonans tüpü', topic: 'Ses Dalgaları',
      stem: 'Bir ucu su ile kapalı cam tüpün ağzında 340 Hz\'lik diyapazon titreştiriliyor. Su seviyesi düşürüldükçe sesin ilk iki kez şiddetlendiği hava sütunu uzunlukları arasındaki fark 50 cm ölçülüyor.\nSesin havadaki hızı kaç m/s\'dir?',
      choices: { A: '170', B: '255', C: '340', D: '510', E: '680' }, answer: 'C',
      setup: { mode: 'rezonans', fork: 340, Lc: 25 }, build: 'Rezonans: 340 Hz, L = 25 cm ve 75 cm.', look: 'Ardışık rezonanslar arası 50 cm.',
      explanation: 'Ardışık rezonans farkı λ/2 = 0,5 m → λ = 1 m. v = λf = 340 m/s.', rule: 'ΔL = λ/2.' }),
    q({ id: 'deprem-uzaklik', t: 1, exam: 'TYT', title: 'Deprem istasyonu', topic: 'Deprem Dalgaları',
      stem: 'Bir deprem istasyonunda P dalgası ile S dalgasının varış zamanları arasındaki fark 30 s ölçülüyor. P dalgasının hızı 8 km/s, S dalgasının hızı 4 km/s\'dir.\nİstasyonun merkez üssüne uzaklığı kaç km\'dir?',
      choices: { A: '120', B: '180', C: '240', D: '320', E: '360' }, answer: 'C',
      setup: { mode: 'deprem', D: 240, vP: 8, vS: 4 }, build: 'Deprem: D = 240 km, v_P = 8, v_S = 4.', look: 'Sismogramda Δt = 30 s.',
      explanation: 'D/4 − D/8 = D/8 = 30 → D = 240 km.', rule: 'Δt = D(1/v_S − 1/v_P).' }),
    q({ id: 'deprem-tur', t: 1, exam: 'TYT', title: 'P ve S dalgaları', topic: 'Deprem Dalgaları',
      stem: 'Deprem dalgalarıyla ilgili;\nI. P dalgaları boyuna dalgadır.\nII. S dalgaları sıvı ortamda yayılamaz.\nIII. Bir istasyona önce S dalgaları ulaşır.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız III', C: 'I ve II', D: 'II ve III', E: 'I, II ve III' }, answer: 'C',
      setup: { mode: 'deprem', D: 400, vP: 8, vS: 4 }, build: 'Deprem: başlat ve varış sırasını izle.', look: 'P önce geliyor.',
      explanation: 'P boyuna ve hızlı (I doğru, III yanlış). S enine, sıvıda yayılmaz (II).', rule: 'Önce P, sonra S.' }),
  ],
  tips: [
    { title: 'Ses özellikleri', see: '"ince/kalın", "şiddetli", "osiloskop"', look: 'Osiloskop modu.', rule: 'İnce/kalın → f; şiddet → genlik²; tını → biçim.', trap: '"Yüksek ses" günlük dilde şiddet, fizikte ince ses demektir.' },
    { title: 'Ortam', see: '"boşlukta", "katıda", "sıcaklık"', look: 'Ortam modu.', rule: 'Katı > sıvı > gaz; boşlukta yayılmaz; f sabit.' },
    { title: 'Yankı', see: '"yankı", "sonar", "kaç s sonra"', look: 'Yankı modu.', rule: 't = 2d/v.', trap: 'Yolu iki kez almayı unutmak.' },
    { title: 'Deprem', see: '"P ve S dalgası", "varış farkı"', look: 'Deprem modu.', rule: 'Δt = D/v_S − D/v_P.' },
  ],
};
