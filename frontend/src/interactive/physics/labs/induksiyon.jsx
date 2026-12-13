import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { Bars, PlayBar, clamp, fmt, force, q, useClock } from '../labkit.jsx';

const MODES = [{ value: 'aki', label: 'Manyetik akı' }, { value: 'gecis', label: 'Alandan geçen çerçeve' }, { value: 'miknatis', label: 'Mıknatıs ve bobin' }, { value: 'cubuk', label: 'Kayan çubuk' }, { value: 'oz', label: 'Öz indüksiyon' }];
const LF = 4;

const overlap = (xl, a) => clamp(Math.min(xl + a, LF) - Math.max(xl, 0), 0, a);
const fluxAt = (x, N) => N / (1 + x * x) ** 1.5;

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const Tg = (LF + s.a + 1) / s.v;
  const Tm = 6 / s.sp;
  const tau = s.Lh / s.Rr;
  const T = { aki: 8, gecis: Tg, miknatis: Tm, cubuk: 3.5 / s.vr, oz: 5 * tau }[s.mode];
  const clock = useClock(T, [s.mode, s.a, s.v, s.sp, s.vr, s.Lh, s.Rr, s.sw, s.pole], s.mode === 'oz' ? Math.max(0.3, tau) : 1, s.mode === 'miknatis' || s.mode === 'aki');
  const [t] = clock;
  let visual; let side; let top = <PlayBar clock={clock} T={T} />;
  if (s.mode === 'aki') {
    const al = s.spin ? (t / 8) * 360 : s.th;
    const r = (al * Math.PI) / 180;
    const half = 1.5; const h = half * Math.abs(Math.cos(r));
    const items = [];
    for (let y = -2.25; y <= 2.26; y += 0.375) items.push({ type: 'arrow', from: [-4, y], to: [4, y], color: Math.abs(y) < h - 1e-9 ? 'navy' : 'var(--chart-slate)', width: Math.abs(y) < h - 1e-9 ? 2 : 1, head: 7 });
    const p = [half * Math.sin(r), half * Math.cos(r)];
    items.push({ type: 'segment', from: [-p[0], -p[1]], to: p, color: 'warn', width: 6 }, ...force([0, 0], [1.2 * Math.cos(r), -1.2 * Math.sin(r)], 1, 'red', 'n'));
    const phi = s.B * s.A * Math.cos(r);
    top = <PlayBar clock={clock} T={8} label="▶ Döndür" />;
    const graph = [{ type: 'fn', f: (x) => s.B * s.A * Math.cos((x * Math.PI) / 180), domain: [0, 360], color: 'navy' }, { type: 'point', x: al % 360, y: phi, color: 'navy' }, { type: 'hline', y: 0, color: 'line', dashed: false, width: 1 }];
    visual = <div className="kit-stack">
      <div><Plot x={[-4.3, 4.3]} y={[-2.5, 2.5]} equal axes={false} items={items} ariaLabel="Düzgün alanda çerçeve (yandan görünüş)" /></div>
      <div><Plot x={[0, 360]} y={[-s.B * s.A * 1.15 - 0.01, s.B * s.A * 1.15 + 0.01]} height={150} xTickStep={90} xLabel="θ (°)" yLabel="Φ (Wb)" items={graph} ariaLabel="Akı–açı grafiği" /></div>
    </div>;
    side = <>
      <Panel title="Çerçeve (yandan; turuncu çizgi çerçeve düzlemi, n normal)">
        <Slider label="Normal ile B arasındaki açı θ" value={s.th} min={0} max={180} step={15} unit="°" onChange={(th) => set({ th, spin: false })} />
        <Slider label="B" value={s.B} min={0.1} max={1} step={0.1} unit="T" onChange={(B) => set({ B })} />
        <Slider label="Çerçeve alanı A" value={s.A} min={0.1} max={1} step={0.1} unit="m²" onChange={(A) => set({ A })} />
        <div className="kit-row"><button type="button" className="btn btn-sm" onClick={() => set({ spin: !s.spin })}>{s.spin ? 'Açıyı elle seç' : 'Sürekli döndür'}</button></div>
      </Panel>
      <Readouts title="Akı" items={[['Φ = BA cos θ', `${fmt(phi, 3)} Wb`, 'ok'], ['Çerçeveden geçen çizgi', `${Math.round((2 * h) / 0.375)} (koyu oklar)`]]} />
      <Steps title="Kural" lines={['Manyetik akı, bir yüzeyden geçen alan çizgisi miktarıdır: Φ = BA cos θ (θ: yüzey normali ile B arasındaki açı).', 'Yüzey alana dikken (θ = 0) akı en büyük; alana paralelken (θ = 90°) sıfırdır.', 'Akının birimi weber (Wb = T·m²). Dönen çerçevede akı sinüs gibi değişir: üreteçlerin temeli.']} />
    </>;
  } else if (s.mode === 'gecis') {
    const xl = -s.a - 0.5 + s.v * t;
    const ov = overlap(xl, s.a);
    const phi = s.B * ov * s.a;
    const dov = (overlap(xl + 1e-4, s.a) - overlap(xl - 1e-4, s.a)) / 2e-4;
    const emf = -s.B * s.a * s.v * dov;
    const I = emf / s.R;
    const items = [{ type: 'rect', x: 0, y: -0.5, w: LF, h: 4, color: 'var(--chart-slate)', opacity: 0.08 }];
    for (let x = 0.25; x < LF; x += 0.5) for (let y = -0.25; y < 3.5; y += 0.5) items.push({ type: 'text', x, y, text: '⊗', color: 'var(--chart-slate)', anchor: 'middle', dy: 5 });
    const y0 = 1.5 - s.a / 2;
    items.push({ type: 'poly', points: [[xl, y0], [xl + s.a, y0], [xl + s.a, y0 + s.a], [xl, y0 + s.a]], closed: true, color: 'warn', width: 3.5 },
      { type: 'rect', x: Math.max(xl, 0), y: y0, w: ov, h: s.a, color: 'navy', opacity: 0.18 });
    if (Math.abs(emf) > 1e-6) {
      // Pozitif akı sayfaya doğru: ε < 0 ise akım saat yönünün tersidir (sağ kenarda yukarı).
      const ccw = emf < 0; const a0 = y0 + s.a * 0.3; const a1 = y0 + s.a * 0.7;
      items.push({ type: 'arrow', from: [xl + s.a, ccw ? a0 : a1], to: [xl + s.a, ccw ? a1 : a0], color: 'red', head: 10 },
        { type: 'text', x: xl + s.a / 2, y: y0 + s.a, text: ccw ? 'akım: saat yönünün tersi' : 'akım: saat yönü', color: 'red', anchor: 'middle', dy: -8 });
    }
    const sample = (f) => (tt) => f(-s.a - 0.5 + s.v * tt);
    const gPhi = [{ type: 'fn', f: sample((x) => s.B * overlap(x, s.a) * s.a), domain: [0, Tg], color: 'navy' }, { type: 'vline', x: t, color: 'ink' }];
    const emfAt = (x) => -s.B * s.a * s.v * ((overlap(x + 1e-4, s.a) - overlap(x - 1e-4, s.a)) / 2e-4);
    const gE = [{ type: 'hline', y: 0, color: 'line', dashed: false, width: 1 }, { type: 'fn', f: sample(emfAt), domain: [0, Tg], color: 'red' }, { type: 'vline', x: t, color: 'ink' }];
    const Em = s.B * s.a * s.v * 1.2 + 0.01;
    visual = <div className="kit-stack">
      <div><Plot x={[-4, 8]} y={[-0.6, 3.6]} equal axes={false} items={items} ariaLabel="Manyetik alan bölgesinden geçen çerçeve" /></div>
      <div className="kit-pair">
        <div><Plot x={[0, Tg]} y={[0, s.B * s.a * s.a * 1.15 + 0.01]} height={150} yTickStep={s.B * s.a * s.a} xLabel="t (s)" yLabel="Φ (Wb)" items={gPhi} ariaLabel="Akı–zaman" /></div>
        <div><Plot x={[0, Tg]} y={[-Em, Em]} height={150} yTickStep={s.B * s.a * s.v} xLabel="t (s)" yLabel="ε (V)" items={gE} ariaLabel="emk–zaman" /></div>
      </div>
    </div>;
    side = <>
      <Panel title="Çerçeve (alan bölgesi 4 m, sayfadan içeri)">
        <Slider label="Kenar uzunluğu" value={s.a} min={1} max={6} step={0.5} unit="m" onChange={(a) => set({ a })} />
        <Slider label="Hız" value={s.v} min={0.5} max={3} step={0.5} unit="m/s" onChange={(v) => set({ v })} />
        <Slider label="B" value={s.B} min={0.1} max={1} step={0.1} unit="T" onChange={(B) => set({ B })} />
        <Slider label="Çerçeve direnci" value={s.R} min={1} max={10} step={1} unit="Ω" onChange={(R) => set({ R })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['Akı Φ', `${fmt(phi, 3)} Wb`], ['ε = −ΔΦ/Δt', `${fmt(Math.abs(emf), 3)} V`, 'ok'], ['Akım', `${fmt(Math.abs(I), 3)} A`], ['Tam içerideyken', s.a <= LF ? 'akı sabit → akım yok' : 'alan tümüyle çerçevenin içinde → akım yok']]} />
      <Steps title="Kural" lines={['İndüksiyon akımı yalnız akı DEĞİŞİRKEN oluşur: çerçeve alana girerken ve çıkarken. Tamamen içerideyken akı sabittir, akım yoktur.', 'emk = −ΔΦ/Δt = BLv (L: alana giren kenarın boyu). Grafikte ε, Φ–t eğrisinin eğimidir.', 'Lenz: indüksiyon akımı akıdaki değişime karşı koyar. Girerken içeri akı artar → akım dışarı alan üretir (saat yönünün tersi); çıkarken tersi.']} />
    </>;
  } else if (s.mode === 'miknatis') {
    top = <PlayBar clock={clock} T={Tm} label="▶ Mıknatısı oynat" />;
    const xm = (tt) => 0.9 + 2.6 * (1 + Math.cos((2 * Math.PI * tt) / Tm)) / 2;
    const vel = (tt) => (-2.6 * Math.PI * Math.sin((2 * Math.PI * tt) / Tm)) / Tm;
    const emfAt = (tt) => { const x = xm(tt); const dphi = (fluxAt(x + 1e-4, s.Nm) - fluxAt(x - 1e-4, s.Nm)) / 2e-4; return -dphi * vel(tt) * (s.pole === 'N' ? 1 : -1); };
    const x = xm(t); const e = emfAt(t);
    const approaching = vel(t) < -1e-6;
    const items = [];
    for (let k = 0; k < 8; k += 1) items.push({ type: 'segment', from: [-1.2 + k * 0.17 - 0.08, -0.9], to: [-1.2 + k * 0.17 + 0.08, 0.9], color: 'warn', width: 2.4 });
    const face = Math.abs(e) < 1e-3 ? '' : (approaching ? s.pole : s.pole === 'N' ? 'S' : 'N');
    if (face) items.push({ type: 'text', x: 0.15, y: 1.1, text: `${face}`, color: face === 'N' ? 'red' : 'blue', anchor: 'middle', dy: -4 }, { type: 'text', x: 0.15, y: -1.1, text: approaching ? 'iter' : 'çeker', color: 'ink', anchor: 'middle', dy: 14 });
    const near = s.pole; const far = s.pole === 'N' ? 'S' : 'N';
    items.push({ type: 'rect', x, y: -0.35, w: 1.2, h: 0.7, color: near === 'N' ? 'red' : 'blue', opacity: 0.75 }, { type: 'rect', x: x + 1.2, y: -0.35, w: 1.2, h: 0.7, color: far === 'N' ? 'red' : 'blue', opacity: 0.75 },
      { type: 'text', x: x + 0.6, y: 0, text: near, color: 'ink', anchor: 'middle', dy: 5 }, { type: 'text', x: x + 1.8, y: 0, text: far, color: 'ink', anchor: 'middle', dy: 5 });
    // galvanometre
    const gA = clamp(e * 0.25, -1.2, 1.2);
    items.push({ type: 'segment', from: [-1.2, -0.9], to: [-1.2, -2.2], color: 'ink', width: 1.4 }, { type: 'segment', from: [0, -0.9], to: [0, -2.2], color: 'ink', width: 1.4 },
      { type: 'segment', from: [-1.2, -2.2], to: [-0.95, -2.2], color: 'ink', width: 1.4 }, { type: 'segment', from: [-0.25, -2.2], to: [0, -2.2], color: 'ink', width: 1.4 },
      { type: 'circle', cx: -0.6, cy: -2.2, r: 0.35, color: 'navy', fill: 'var(--surface)', fillOpacity: 1, width: 1.6 }, { type: 'segment', from: [-0.6, -2.4], to: [-0.6 + 0.3 * Math.sin(gA), -2.4 + 0.3 * Math.cos(gA)], color: 'red', width: 2 }, { type: 'text', x: -0.6, y: -2.6, text: 'G', color: 'navy', anchor: 'middle', dy: 10 });
    const Emax = Math.max(...Array.from({ length: 80 }, (_, k) => Math.abs(emfAt((k * Tm) / 80)))) * 1.15 + 0.01;
    const gE = [{ type: 'hline', y: 0, color: 'line', dashed: false, width: 1 }, { type: 'fn', f: emfAt, domain: [0, Tm], color: 'red' }, { type: 'vline', x: t, color: 'ink' }];
    visual = <div className="kit-stack">
      <div><Plot x={[-2, 5.4]} y={[-3, 1.6]} equal axes={false} items={items} ariaLabel="Bobine yaklaşan ve uzaklaşan mıknatıs" /></div>
      <div><Plot x={[0, Tm]} y={[-Emax, Emax]} height={150} xLabel="t (s)" yLabel="ε (birim)" items={gE} ariaLabel="İndüksiyon emk'sı–zaman" /></div>
    </div>;
    side = <>
      <Panel title="Mıknatıs ve bobin">
        <Choice label="Bobine bakan kutup" options={[{ value: 'N', label: 'N' }, { value: 'S', label: 'S' }]} value={s.pole} onChange={(pole) => set({ pole })} />
        <Slider label="Hareket hızı" value={s.sp} min={0.5} max={3} step={0.5} unit="×" onChange={(sp) => set({ sp })} />
        <Slider label="Sarım sayısı" value={s.Nm} min={1} max={10} step={1} unit="× 10" onChange={(Nm) => set({ Nm })} />
      </Panel>
      <Readouts title="Gözlem" items={[['Mıknatıs', Math.abs(vel(t)) < 1e-3 ? 'duruyor' : approaching ? 'yaklaşıyor' : 'uzaklaşıyor'], ['Bobinin mıknatısa bakan yüzü', face || '— (akım yok)', 'ok'], ['emk', fmt(e, 2)]]} />
      <Steps title="Kural" lines={['Mıknatıs hareket ettikçe bobinden geçen akı değişir ve galvanometre sapar. Mıknatıs durunca akım biter.', 'Lenz: yaklaşan kutba bobin aynı kutupla karşı koyar (iter); uzaklaşan kutbu zıt kutupla tutmaya çalışır (çeker).', 'Hızlı hareket ve çok sarım daha büyük emk verir: ε = −NΔΦ/Δt. Yön değişince galvanometre ters sapar.']} />
    </>;
  } else if (s.mode === 'cubuk') {
    top = <PlayBar clock={clock} T={3.5 / s.vr} label="▶ Çubuğu çek" />;
    const L = s.Lr; const xr = 0.5 + s.vr * t;
    const emf = s.Br * L * s.vr; const I = emf / s.Rr; const Fm = s.Br * I * L;
    const items = [{ type: 'rect', x: 0, y: -0.15, w: 4.3, h: L + 0.3, color: 'var(--chart-slate)', opacity: 0.06 }];
    for (let x = 0.35; x < 4.3; x += 0.4) for (let y = 0.1; y < L; y += 0.3) items.push({ type: 'text', x, y, text: '⊗', color: 'var(--chart-slate)', anchor: 'middle', dy: 5 });
    items.push({ type: 'segment', from: [0, 0], to: [4.3, 0], color: 'ink', width: 2.4 }, { type: 'segment', from: [0, L], to: [4.3, L], color: 'ink', width: 2.4 },
      { type: 'segment', from: [0, 0], to: [0, L * 0.25], color: 'ink', width: 2 }, { type: 'segment', from: [0, L * 0.75], to: [0, L], color: 'ink', width: 2 }, { type: 'rect', x: -0.08, y: L * 0.25, w: 0.16, h: L * 0.5, color: 'ink', opacity: 0.3, stroke: 'ink' }, { type: 'text', x: -0.12, y: L / 2, text: `R = ${fmt(s.Rr, 0)} Ω`, color: 'ink', anchor: 'end' },
      { type: 'segment', from: [xr, -0.06], to: [xr, L + 0.06], color: 'warn', width: 6 }, { type: 'text', x: xr, y: L + 0.06, text: '+', color: 'red', anchor: 'middle', dy: -6 }, { type: 'text', x: xr, y: -0.06, text: '−', color: 'blue', anchor: 'middle', dy: 16 },
      { type: 'arrow', from: [xr + 0.15, L * 0.3], to: [xr + 0.15, L * 0.7], color: 'red', head: 9 }, { type: 'text', x: xr + 0.2, y: L * 0.5, text: 'I', color: 'red' },
      ...force([xr, L / 2], [0.6, 0], 1, 'green', 'v'), ...force([xr, L * 0.15], [-0.5, 0], 1, 'navy', 'F_m'));
    visual = <Plot x={[-0.9, 4.5]} y={[-0.4, Math.max(1.2, L + 0.4)]} equal axes={false} items={items} ariaLabel="Raylarda kayan iletken çubuk" />;
    side = <>
      <Panel title="Çubuk sabit hızla çekiliyor">
        <Slider label="Çubuk boyu L" value={s.Lr} min={0.2} max={1} step={0.1} unit="m" onChange={(Lr) => set({ Lr })} />
        <Slider label="Hız v" value={s.vr} min={1} max={10} step={1} unit="m/s" onChange={(vr) => set({ vr })} />
        <Slider label="B" value={s.Br} min={0.1} max={1} step={0.1} unit="T" onChange={(Br) => set({ Br })} />
        <Slider label="Direnç R" value={s.Rr} min={1} max={10} step={1} unit="Ω" onChange={(Rr) => set({ Rr })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['ε = BLv', `${fmt(emf, 2)} V`, 'ok'], ['I = ε/R', `${fmt(I, 3)} A`], ['Manyetik kuvvet F = BIL (harekete zıt)', `${fmt(Fm, 4)} N`], ['Çekme gücü Fv = I²R', `${fmt(Fm * s.vr, 3)} W`]]} />
      <Bars title="Enerji akışı (1 s)" items={[['Yapılan iş', Fm * s.vr, 'green'], ['Dirençte ısı', I * I * s.Rr, 'red']]} unit="J" digits={3} />
      <Steps title="Kural" lines={['Çubuktaki serbest yükler alanla birlikte hareket eder ve Lorentz kuvveti (qvB) onları uçlara iter: çubuk bir pil gibi davranır, ε = BLv.', 'Devreden geçen akımın çubuğa etkiyen manyetik kuvveti hareketi yavaşlatır (Lenz). Sabit hız için dışarıdan eşit kuvvet gerekir.', 'Enerji korunur: dış kuvvetin gücü Fv, dirençte ısıya dönüşen I²R\'ye eşittir.']} />
    </>;
  } else {
    top = <PlayBar clock={clock} T={5 * tau} label={s.sw === 'kapat' ? '▶ Anahtarı kapat' : '▶ Anahtarı aç'} />;
    const I0 = 12 / s.Rr;
    const f = (tt) => (s.sw === 'kapat' ? I0 * (1 - Math.exp(-tt / tau)) : I0 * Math.exp(-tt / tau));
    const I = f(t);
    const plain = s.sw === 'kapat' ? I0 : 0;
    const g = [{ type: 'fn', f, domain: [0, 5 * tau], color: 'navy' }, { type: 'fn', f: () => plain, domain: [0, 5 * tau], color: 'warn', dashed: true }, { type: 'vline', x: tau, color: 'line' }, { type: 'text', x: tau, y: I0 * 0.05, text: 'τ = L/R', color: 'ink', dx: 4 }, { type: 'point', x: t, y: I, color: 'navy' }];
    visual = <div className="kit-stack">
      <div><Plot x={[0, 5 * tau]} y={[0, I0 * 1.15]} height={240} xLabel="t (s)" yLabel="I (A)" items={g} ariaLabel="Bobinli devrede akım–zaman" /></div>
      <Bars title="Ampul parlaklığı (güç)" items={[['Bobinle seri ampul', I * I * s.Rr, 'navy'], ['Bobinsiz ampul', plain * plain * s.Rr, 'warn']]} max={I0 * I0 * s.Rr} unit="W" digits={1} />
    </div>;
    side = <>
      <Panel title="Bobin–direnç devresi (12 V)">
        <Choice options={[{ value: 'kapat', label: 'Anahtar kapatılıyor' }, { value: 'ac', label: 'Anahtar açılıyor' }]} value={s.sw} onChange={(sw) => set({ sw })} />
        <Slider label="Öz indüksiyon katsayısı L" value={s.Lh} min={0.5} max={5} step={0.5} unit="H" onChange={(Lh) => set({ Lh })} />
        <Slider label="Direnç R" value={s.Rr} min={2} max={12} step={1} unit="Ω" onChange={(Rr) => set({ Rr })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['Zaman sabiti τ = L/R', `${fmt(tau, 2)} s`], ['Akım', `${fmt(I, 2)} A / ${fmt(I0, 2)} A`, 'ok'], ['Bobinde ters emk', `${fmt(12 * Math.exp(-t / tau), 2)} V`], ['Bobinde depolanan enerji ½LI²', `${fmt(0.5 * s.Lh * I * I, 2)} J`]]} />
      <Steps title="Kural" lines={['Bobinden geçen akım değişince kendi akısı da değişir ve akımdaki değişime karşı koyan bir emk oluşur (öz indüksiyon): ε = −L·ΔI/Δt.', 'Anahtar kapatılınca akım hemen değil, yavaş yavaş artar; bobinle seri ampul geç yanar.', 'Anahtar açılınca bobin akımı sürdürmeye çalışır; büyük ters emk kıvılcım oluşturabilir.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'gecis', th: 0, spin: false, B: 0.5, A: 0.5, a: 2, v: 1, R: 2, pole: 'N', sp: 1, Nm: 5, Lr: 0.5, vr: 4, Br: 0.5, Rr: 4, Lh: 2, sw: 'kapat' };

export default {
  Lab,
  initial,
  focus: [{ mode: 'gecis' }, { mode: 'cubuk' }],
  intro: 'Çerçeveyi döndür ve akının BA cos θ ile değiştiğini gör. Çerçeveyi alan bölgesinden geçir: akı–zaman grafiğinin eğimi emk\'yı verir. Mıknatısı bobine yaklaştırıp uzaklaştır, Lenz kuralıyla yönü bul; raylarda kayan çubukta ε = BLv\'yi ve bobinin akımı geciktirmesini ölç.',
  lesson: [
    { id: 'aki', t: 0, title: 'Manyetik akı', context: 'Jeneratörler, indüksiyonlu ocaklar ve kablosuz şarj akı değişimiyle çalışır.',
      say: 'Akı, bir yüzeyden geçen alan çizgisi miktarıdır: Φ = BA cos θ. Çerçeve alana dikken en çok çizgi geçer; alana paralelken hiç geçmez.',
      setup: { mode: 'aki', th: 60, B: 0.5, A: 0.5, spin: false }, look: 'θ = 60°: koyu okların sayısı yarıya indi; Φ = BA/2.',
      ask: { q: 'Çerçeve düzlemi alan çizgilerine paralelse akı nedir?', choices: ['BA', 'BA/2', 'Sıfır'], answer: 2, why: 'Normal ile B dik: cos 90° = 0.' },
      rule: 'Φ = BA cos θ.' },
    { id: 'gecis', t: 0, title: 'Akım yalnız akı değişirken', say: 'Çerçeve alana girerken akı artar, çıkarken azalır; ikisinde de emk oluşur ama yönleri zıttır. Tamamen içerideyken akı sabittir: akım yoktur.',
      setup: { mode: 'gecis', a: 2, v: 1, B: 0.5, R: 2 }, look: '▶ Başlat: ε–t grafiğinde iki dikdörtgen, zıt işaretli; arada sıfır.',
      ask: { q: 'Alanın içinde sabit hızla ilerleyen (tamamen içerideki) çerçevede akım?', choices: ['En büyük', 'Sıfır', 'Yön değiştirir'], answer: 1, why: 'Akı değişmiyor.' },
      rule: 'ε = −ΔΦ/Δt.' },
    { id: 'lenz', t: 0, title: 'Lenz kuralı', say: 'İndüksiyon akımı, kendisini oluşturan değişime karşı koyar. Yaklaşan N kutbuna bobin N yüzüyle karşılık verip iter; uzaklaşan N kutbunu S yüzüyle çeker.',
      setup: { mode: 'miknatis', pole: 'N', sp: 1, Nm: 5 }, look: '▶ Oynat: yaklaşırken "N, iter", uzaklaşırken "S, çeker"; galvanometre iki yöne sapar.',
      ask: { q: 'Mıknatısın S kutbu bobine yaklaştırılırsa bobinin mıknatısa bakan yüzü ne olur?', choices: ['N', 'S', 'Kutup oluşmaz'], answer: 1, why: 'Yaklaşmaya karşı koymak için aynı kutup.' },
      rule: 'Değişime karşı koy.' },
    { id: 'cubuk', t: 1, title: 'Kayan çubuk: ε = BLv', say: 'Raylarda kayan çubuktaki yüklere qvB Lorentz kuvveti etkir ve çubuğun uçları yüklenir: ε = BLv. Devreden geçen akım çubuğa harekete zıt bir kuvvet uygular.',
      setup: { mode: 'cubuk', Lr: 0.5, vr: 4, Br: 0.5, Rr: 4 }, look: 'Hızı 2 katına çıkar: ε 2 kat, frenleyici kuvvet 2 kat, ısı gücü 4 kat.',
      ask: { q: 'B = 0,4 T alanda 0,5 m\'lik çubuk 10 m/s ile kayarsa emk kaç V olur?', choices: ['0,2', '2', '20'], answer: 1, why: '0,4·0,5·10 = 2 V.' },
      rule: 'ε = BLv.' },
    { id: 'oz', t: 1, title: 'Öz indüksiyon', say: 'Bobinden geçen akım değişirken bobin bu değişime karşı koyan emk üretir. Anahtar kapanınca akım yavaş yavaş artar; açılınca bobin akımı sürdürmeye çalışır.',
      setup: { mode: 'oz', sw: 'kapat', Lh: 2, Rr: 4 }, look: '▶ Kapat: bobinsiz ampul anında, bobinli ampul geç yanıyor.',
      ask: { q: 'Bobinin öz indüksiyon katsayısı artarsa akımın son değerine ulaşma süresi?', choices: ['Kısalır', 'Uzar', 'Değişmez'], answer: 1, why: 'τ = L/R büyür.' },
      rule: 'τ = L/R.' },
  ],
  questions: [
    q({ id: 'faraday', t: 0, exam: 'AYT', title: 'Faraday yasası', topic: 'Manyetik Akı ve İndüksiyon Akımı',
      stem: '100 sarımlı, alanı 0,5 m² olan bobinin düzlemine dik 0,4 T\'lık manyetik alan 0,2 s içinde düzgün olarak sıfıra iniyor.\nBobinde oluşan ortalama emk kaç V\'tur?',
      choices: { A: '1', B: '10', C: '20', D: '100', E: '200' }, answer: 'D',
      setup: { mode: 'aki', th: 0, B: 0.4, A: 0.5, spin: false }, build: 'Manyetik akı: B = 0,4, A = 0,5.', look: 'Φ = 0,2 Wb.',
      explanation: 'ΔΦ = 0,4·0,5 = 0,2 Wb. ε = NΔΦ/Δt = 100·0,2/0,2 = 100 V.', rule: 'ε = NΔΦ/Δt.' }),
    q({ id: 'gecis', t: 0, exam: 'AYT', title: 'Alandan geçen çerçeve', topic: 'Manyetik Akı ve İndüksiyon Akımı',
      stem: 'Kenarı 2 m olan kare çerçeve, genişliği 4 m olan düzgün manyetik alan bölgesinden sabit hızla geçiyor.\nI. Çerçeve alana girerken ve çıkarken indüksiyon akımı oluşur.\nII. Çerçeve tamamen alan içindeyken indüksiyon akımı oluşmaz.\nIII. Girişteki ve çıkıştaki akımlar aynı yönlüdür.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'I ve III', E: 'I, II ve III' }, answer: 'C',
      setup: { mode: 'gecis', a: 2, v: 1, B: 0.5, R: 2 }, build: 'Alandan geçen çerçeve: kenar 2.', look: 'ε–t grafiği.',
      explanation: 'Akı girerken artar, çıkarken azalır: iki durumda emk zıt işaretli (III yanlış). İçerideyken akı sabit, akım yok.', rule: 'Akı değişmezse akım yok.' }),
    q({ id: 'lenz', t: 0, exam: 'AYT', title: 'Halkaya yaklaşan mıknatıs', topic: 'Manyetik Akı ve İndüksiyon Akımı',
      stem: 'Bir çubuk mıknatısın N kutbu iletken bir halkaya doğru yaklaştırılıyor.\nHalkada oluşan indüksiyon akımı ile ilgili hangisi doğrudur?',
      choices: { A: 'Halkanın mıknatısa bakan yüzü S olur, mıknatısı çeker', B: 'Halkanın mıknatısa bakan yüzü N olur, mıknatısı iter', C: 'Halkada akım oluşmaz', D: 'Halka mıknatısı yalnız uzaklaşırken iter', E: 'Akımın yönü mıknatısın hızına bağlı değildir ama büyüklüğü sıfırdır' }, answer: 'B',
      setup: { mode: 'miknatis', pole: 'N', sp: 1, Nm: 5 }, build: 'Mıknatıs ve bobin: N.', look: 'Yaklaşırken bobin yüzü.',
      explanation: 'Lenz: akıdaki artışa karşı koymak için halka yaklaşan N\'ye N yüzüyle bakar ve iter.', rule: 'Yaklaşan kutba aynı kutup.' }),
    q({ id: 'cubuk', t: 1, exam: 'AYT', title: 'Kayan çubuk', topic: 'Öz İndüksiyon Akımı, Lorentz Kuvveti ve Elektromotor Kuvveti',
      stem: '0,5 T\'lık düzgün manyetik alanda, boyu 0,4 m olan iletken çubuk raylar üzerinde 10 m/s sabit hızla çekiliyor. Rayların ucundaki direnç 4 Ω\'dur.\nDevreden geçen akım kaç A ve çubuğu sabit hızla çekmek için gereken kuvvet kaç N\'dur?',
      choices: { A: '0,5 ve 0,1', B: '0,5 ve 0,2', C: '2 ve 0,4', D: '1 ve 0,2', E: '0,25 ve 0,05' }, answer: 'A',
      setup: { mode: 'cubuk', Lr: 0.4, vr: 10, Br: 0.5, Rr: 4 }, build: 'Kayan çubuk: L = 0,4, v = 10, B = 0,5, R = 4.', look: 'ε, I, F.',
      explanation: 'ε = BLv = 0,5·0,4·10 = 2 V. I = 2/4 = 0,5 A. F = BIL = 0,5·0,5·0,4 = 0,1 N.', rule: 'ε = BLv; F = BIL.' }),
    q({ id: 'oz', t: 1, exam: 'AYT', title: 'Bobinli devre', topic: 'Öz İndüksiyon Akımı, Lorentz Kuvveti ve Elektromotor Kuvveti',
      stem: 'Özdeş K ve L ampullerinden K bir bobinle, L ise bobinle aynı dirençte bir dirençle seri bağlanıp aynı üretece paralel bağlanıyor.\nAnahtar kapatıldığı anda gözlenen nedir?',
      choices: { A: 'İkisi aynı anda tam parlaklıkla yanar', B: 'K hemen, L yavaş yavaş yanar', C: 'L hemen, K yavaş yavaş yanar', D: 'K hiç yanmaz', E: 'İkisi de yanmaz' }, answer: 'C',
      setup: { mode: 'oz', sw: 'kapat', Lh: 3, Rr: 4 }, build: 'Öz indüksiyon: kapat.', look: 'Parlaklık çubukları.',
      explanation: 'Bobin akımdaki artışa karşı koyar (öz indüksiyon); bobinli koldaki K geç yanar, dirençli koldaki L hemen yanar. Sonunda ikisi eşit parlar.', rule: 'Bobin akım değişimini geciktirir.' }),
  ],
  tips: [
    { title: 'Akı değişimi', see: '"indüksiyon akımı oluşur mu?"', look: 'Alandan geçen çerçeve.', rule: 'B, A ya da θ değişiyorsa evet; hiçbiri değişmiyorsa hayır.', trap: 'Alan içinde hareket etmeyi akım için yeterli sanmak.' },
    { title: 'Lenz', see: '"akımın yönü", "iter mi çeker mi"', look: 'Mıknatıs ve bobin.', rule: 'Değişime karşı koy: yaklaşana aynı kutup, uzaklaşana zıt kutup.' },
    { title: 'Kayan çubuk', see: '"raylar üzerinde v hızıyla"', look: 'Kayan çubuk.', rule: 'ε = BLv; I = ε/R; frenleyici F = BIL.' },
  ],
};
