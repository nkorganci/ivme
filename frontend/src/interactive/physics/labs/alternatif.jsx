import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { Bars, PlayBar, clamp, fmt, q, useClock } from '../labkit.jsx';

const MODES = [{ value: 'uretec', label: 'AC üreteci' }, { value: 'etkin', label: 'Etkin değer' }, { value: 'devre', label: 'R, L, C ve rezonans' }, { value: 'trafo', label: 'Transformatör ve iletim' }];
const wire = (from, to) => ({ type: 'segment', from, to, color: 'ink', width: 1.6 });

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const Tg = 2 / s.fg;
  const clock = useClock(s.mode === 'uretec' ? Tg : 1, [s.mode, s.fg], 0.5, true);
  const [t] = clock;
  let visual; let side; let top = null;
  if (s.mode === 'uretec') {
    top = <PlayBar clock={clock} T={Tg} label="▶ Çevir (yavaşlatılmış)" />;
    const w = 2 * Math.PI * s.fg; const th = w * t;
    const emax = s.N * s.B * s.A * 2 * Math.PI * 50; // gerçek 50 Hz şebeke için
    // Çerçeve karşıdan görünürken düzlemi B'ye paraleldir: akı 0, emk en büyük.
    const phi = Math.sin(th); const e = -Math.cos(th);
    const half = 1.6 * Math.abs(Math.cos(th));
    const items = [{ type: 'rect', x: -4.4, y: -1.6, w: 1, h: 3.2, color: 'red', opacity: 0.7 }, { type: 'text', x: -3.9, y: 0, text: 'N', color: 'ink', anchor: 'middle', dy: 5 },
      { type: 'rect', x: 3.4, y: -1.6, w: 1, h: 3.2, color: 'blue', opacity: 0.7 }, { type: 'text', x: 3.9, y: 0, text: 'S', color: 'ink', anchor: 'middle', dy: 5 }];
    for (let y = -1.2; y <= 1.21; y += 0.6) items.push({ type: 'arrow', from: [-3.3, y], to: [3.3, y], color: 'var(--chart-slate)', width: 1, head: 6 });
    items.push({ type: 'poly', points: [[-half, -1.1], [half, -1.1], [half, 1.1], [-half, 1.1]], closed: true, color: 'warn', fill: 'warn', fillOpacity: 0.1 + 0.25 * Math.abs(Math.cos(th)), width: 3.5 },
      { type: 'segment', from: [0, -1.1], to: [0, -2.2], color: 'ink', width: 1.6 }, { type: 'circle', cx: -0.25, cy: -2.3, r: 0.18, color: 'ink', width: 1.4 }, { type: 'circle', cx: 0.25, cy: -2.3, r: 0.18, color: 'ink', width: 1.4 },
      { type: 'circle', cx: 2.3, cy: -2.3, r: 0.25 + 0.35 * Math.abs(e), color: 'warn', fill: 'warn', fillOpacity: 0.15 + 0.6 * Math.abs(e), width: 0.5 }, { type: 'circle', cx: 2.3, cy: -2.3, r: 0.22, color: 'ink', fill: 'var(--surface)', fillOpacity: 1, width: 1.4 },
      wire([0.25, -2.5], [0.25, -2.8]), wire([0.25, -2.8], [2.3, -2.8]), wire([2.3, -2.8], [2.3, -2.52]), wire([-0.25, -2.5], [-0.25, -3.0]), wire([-0.25, -3.0], [2.6, -3.0]), wire([2.6, -3.0], [2.6, -2.3]), wire([2.6, -2.3], [2.52, -2.3]));
    const g = [{ type: 'hline', y: 0, color: 'line', dashed: false, width: 1 }, { type: 'fn', f: (tt) => -Math.cos(w * tt), domain: [0, Tg], color: 'red' }, { type: 'fn', f: (tt) => Math.sin(w * tt), domain: [0, Tg], color: 'navy', dashed: true },
      { type: 'vline', x: t, color: 'ink' }, { type: 'point', x: t, y: e, color: 'red', label: 'ε' }, { type: 'point', x: t, y: phi, color: 'navy', label: 'Φ' }];
    visual = <div className="kit-stack">
      <div><Plot x={[-4.6, 4.6]} y={[-3.3, 1.8]} equal axes={false} items={items} ariaLabel="Mıknatıs kutupları arasında dönen çerçeve" /></div>
      <div><Plot x={[0, Tg]} y={[-1.25, 1.25]} height={160} xLabel="t (s, yavaşlatılmış)" yLabel="ε / ε_max, Φ / Φ_max" items={g} ariaLabel="emk ve akı–zaman" /></div>
    </div>;
    side = <>
      <Panel title="Üreteç (gerçek şebeke: 50 Hz)">
        <Slider label="Gösterim hızı" value={s.fg} min={0.25} max={1} step={0.25} unit="tur/s" onChange={(fg) => set({ fg })} />
        <Slider label="Sarım sayısı N" value={s.N} min={10} max={200} step={10} onChange={(N) => set({ N })} />
        <Slider label="B" value={s.B} min={0.1} max={1} step={0.1} unit="T" onChange={(B) => set({ B })} />
        <Slider label="Çerçeve alanı A" value={s.A} min={0.01} max={0.1} step={0.01} unit="m²" onChange={(A) => set({ A })} />
      </Panel>
      <Readouts title="50 Hz'de" items={[['ε_max = NBAω', `${fmt(emax, 0)} V`, 'ok'], ['Etkin değer ε_max/√2', `${fmt(emax / Math.SQRT2, 0)} V`], ['Anlık durum', Math.abs(e) > 0.95 ? 'Çerçeve alana paralel: akı 0, emk en büyük' : Math.abs(e) < 0.05 ? 'Çerçeve alana dik: akı en büyük, emk 0' : 'Ara konum']]} />
      <Steps title="Kural" lines={['Dönen çerçevede akı Φ = BA cos ωt değişir; emk ε = NBAω sin ωt olur: alternatif gerilim.', 'Akı en büyükken değişim hızı sıfırdır: emk 0. Akı sıfırken (çerçeve alana paralel) emk en büyüktür. Grafikte iki eğri 90° kaymıştır.', 'Dönme hızı (ω) iki katına çıkarsa hem frekans hem tepe emk iki katına çıkar.']} />
    </>;
  } else if (s.mode === 'etkin') {
    const Vm = s.Vm; const R = s.Re; const Pavg = (Vm * Vm) / (2 * R); const Vrms = Vm / Math.SQRT2;
    const T = 1 / 50;
    const g1 = [{ type: 'hline', y: 0, color: 'line', dashed: false, width: 1 }, { type: 'fn', f: (tt) => Vm * Math.sin(2 * Math.PI * 50 * tt), domain: [0, 2 * T], color: 'navy' }, { type: 'hline', y: Vrms, color: 'green' }, { type: 'text', x: 2 * T, y: Vrms, text: `V_etkin = ${fmt(Vrms, 0)} V`, color: 'green', anchor: 'end', dy: -6 }];
    const g2 = [{ type: 'area', f: (tt) => (Vm * Math.sin(2 * Math.PI * 50 * tt)) ** 2 / R, from: 0, to: 2 * T, color: 'warn' }, { type: 'fn', f: (tt) => (Vm * Math.sin(2 * Math.PI * 50 * tt)) ** 2 / R, domain: [0, 2 * T], color: 'warn' }, { type: 'hline', y: Pavg, color: 'red' }, { type: 'text', x: 2 * T, y: Pavg, text: `ortalama ${fmt(Pavg, 0)} W`, color: 'red', anchor: 'end', dy: -6 }];
    visual = <div className="kit-stack">
      <div><Plot x={[0, 2 * T]} y={[-Vm * 1.15, Vm * 1.15]} height={180} xLabel="t (s)" yLabel="V (volt)" items={g1} ariaLabel="Alternatif gerilim" /></div>
      <div><Plot x={[0, 2 * T]} y={[0, ((Vm * Vm) / R) * 1.15]} height={180} xLabel="t (s)" yLabel="P (W)" items={g2} ariaLabel="Anlık güç" /></div>
    </div>;
    side = <>
      <Panel title="Isıtıcıda AC (50 Hz)">
        <Slider label="Tepe gerilimi V_max" value={s.Vm} min={50} max={400} step={10} unit="V" onChange={(Vm2) => set({ Vm: Vm2 })} />
        <Slider label="Direnç" value={s.Re} min={10} max={200} step={10} unit="Ω" onChange={(Re) => set({ Re })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['V_etkin = V_max/√2', `${fmt(Vrms, 1)} V`, 'ok'], ['I_etkin', `${fmt(Vrms / R, 2)} A`], ['Ortalama güç V_etkin²/R', `${fmt(Pavg, 1)} W`]]} />
      <Bars title="Aynı ısıyı veren DC" items={[['AC ortalama', Pavg, 'warn'], [`DC ${fmt(Vrms, 0)} V`, (Vrms * Vrms) / R, 'navy'], [`DC ${fmt(Vm, 0)} V (yanlış)`, (Vm * Vm) / R, 'line']]} unit="W" digits={0} />
      <Steps title="Kural" lines={['Etkin (efektif) değer, aynı dirençte aynı ısıyı üreten doğru akım değeridir: V_etkin = V_max/√2.', 'Ölçü aletleri etkin değeri gösterir. Şebekemiz 220 V etkin, yaklaşık 311 V tepe, 50 Hz.', 'Anlık güç her yarım periyotta 0 ile V_max²/R arasında salınır; ortalaması tepe gücün yarısıdır.']} />
    </>;
  } else if (s.mode === 'devre') {
    const f = s.fr; const w = 2 * Math.PI * f; const L = s.Lc; const C = s.Cc * 1e-6; const R = s.Rc;
    const XL = w * L; const XC = 1 / (w * C);
    const el = s.el;
    const Zf = (ff) => { const ww = 2 * Math.PI * ff; const xl = ww * L; const xc = 1 / (ww * C); return el === 'R' ? R : el === 'L' ? xl : el === 'C' ? xc : Math.hypot(R, xl - xc); };
    const phase = el === 'R' ? 0 : el === 'L' ? Math.PI / 2 : el === 'C' ? -Math.PI / 2 : Math.atan2(XL - XC, R);
    const Z = Zf(f); const Im = 10 / Z;
    const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
    const span = 2 / f;
    const g1 = [{ type: 'hline', y: 0, color: 'line', dashed: false, width: 1 }, { type: 'fn', f: (tt) => Math.sin(w * tt), domain: [0, span], color: 'navy' }, { type: 'fn', f: (tt) => Math.sin(w * tt - phase), domain: [0, span], color: 'red' },
      { type: 'text', x: span * 0.02, y: 1.1, text: 'v (lacivert)', color: 'navy' }, { type: 'text', x: span * 0.5, y: 1.1, text: 'i (kırmızı)', color: 'red' }];
    const Zmax = Math.min(2000, Math.max(...[10, 50, 100, 200, 400, 500].map(Zf)) * 1.1);
    const g2 = [{ type: 'fn', f: (ff) => Math.min(Zmax, Zf(ff)), domain: [10, 500], color: 'warn' }, { type: 'point', x: f, y: Math.min(Zmax, Z), color: 'warn', label: `Z = ${fmt(Z, 0)} Ω` }];
    if (el === 'RLC' && f0 >= 10 && f0 <= 500) g2.push({ type: 'vline', x: f0, color: 'green' }, { type: 'text', x: f0, y: Zmax * 0.9, text: `f₀ = ${fmt(f0, 0)} Hz`, color: 'green', dx: 4 });
    visual = <div className="kit-pair">
      <div><Plot x={[0, span]} y={[-1.3, 1.3]} xLabel="t (s)" yLabel="normalize" items={g1} ariaLabel="Gerilim ve akımın faz farkı" /></div>
      <div><Plot x={[10, 500]} y={[0, Zmax]} xLabel="f (Hz)" yLabel="Z (Ω)" items={g2} ariaLabel="Empedans–frekans" /></div>
    </div>;
    side = <>
      <Panel title="Devre (V_max = 10 V)">
        <Choice options={[{ value: 'R', label: 'Yalnız direnç' }, { value: 'L', label: 'Yalnız bobin' }, { value: 'C', label: 'Yalnız sığaç' }, { value: 'RLC', label: 'Seri RLC' }]} value={s.el} onChange={(el2) => set({ el: el2 })} />
        <Slider label="Frekans" value={s.fr} min={10} max={500} step={10} unit="Hz" onChange={(fr) => set({ fr })} />
        {(el === 'R' || el === 'RLC') && <Slider label="R" value={s.Rc} min={10} max={100} step={10} unit="Ω" onChange={(Rc) => set({ Rc })} />}
        {(el === 'L' || el === 'RLC') && <Slider label="L" value={s.Lc} min={0.01} max={0.5} step={0.01} unit="H" onChange={(Lc) => set({ Lc })} />}
        {(el === 'C' || el === 'RLC') && <Slider label="C" value={s.Cc} min={1} max={100} step={1} unit="μF" onChange={(Cc) => set({ Cc })} />}
      </Panel>
      <Readouts title="Ölçüm" items={[['X_L = 2πfL', `${fmt(XL, 1)} Ω`], ['X_C = 1/(2πfC)', `${fmt(XC, 1)} Ω`], ['Empedans Z', `${fmt(Z, 1)} Ω`, 'ok'], ['I_max = V_max/Z', `${fmt(Im * 1000, 1)} mA`], ['Faz', el === 'R' ? 'v ve i aynı fazda' : phase > 0.01 ? `akım ${fmt((phase * 180) / Math.PI, 0)}° geride` : phase < -0.01 ? `akım ${fmt((-phase * 180) / Math.PI, 0)}° önde` : 'aynı fazda (rezonans)']]} />
      <Steps title="Kural" lines={['Dirençte akım ile gerilim aynı fazdadır. Bobinde akım gerilimden 90° geride, sığaçta 90° öndedir.', 'Bobinin direnci (X_L = 2πfL) frekansla artar; sığacınki (X_C = 1/2πfC) frekansla azalır.', 'Seri RLC\'de Z = √(R² + (X_L − X_C)²). X_L = X_C olduğunda (rezonans, f₀ = 1/2π√LC) Z = R en küçük, akım en büyük: radyo ayarı.']} />
    </>;
  } else {
    const Vs = (s.Vp * s.Ns) / s.Np; const Is = Vs / s.Rl; const Ps = Vs * Is; const Pp = Ps / (s.eta / 100); const Ip = Pp / s.Vp;
    const items = [{ type: 'poly', points: [[-2.2, -1.8], [2.2, -1.8], [2.2, 1.8], [-2.2, 1.8]], closed: true, color: 'var(--chart-slate)', width: 14 }];
    const np = clamp(Math.round(s.Np / 50), 2, 16); const ns = clamp(Math.round(s.Ns / 50), 2, 16);
    for (let k = 0; k < np; k += 1) { const y = -1.4 + (2.8 * (k + 0.5)) / np; items.push({ type: 'segment', from: [-2.6, y - 0.06], to: [-1.8, y + 0.06], color: 'warn', width: 2.4 }); }
    for (let k = 0; k < ns; k += 1) { const y = -1.4 + (2.8 * (k + 0.5)) / ns; items.push({ type: 'segment', from: [1.8, y - 0.06], to: [2.6, y + 0.06], color: 'green', width: 2.4 }); }
    items.push({ type: 'text', x: -2.9, y: 1.4, text: `N₁ = ${s.Np}`, color: 'warn', anchor: 'end' }, { type: 'text', x: -2.9, y: 0, text: `${fmt(s.Vp, 0)} V`, color: 'warn', anchor: 'end' }, { type: 'text', x: -2.9, y: -1.4, text: `${fmt(Ip, 2)} A`, color: 'warn', anchor: 'end' },
      { type: 'text', x: 2.9, y: 1.4, text: `N₂ = ${s.Ns}`, color: 'green' }, { type: 'text', x: 2.9, y: 0, text: `${fmt(Vs, 0)} V`, color: 'green' }, { type: 'text', x: 2.9, y: -1.4, text: `${fmt(Is, 2)} A`, color: 'green' },
      { type: 'text', x: 0, y: 0, text: Vs > s.Vp ? 'yükseltici' : Vs < s.Vp ? 'düşürücü' : '1:1', color: 'ink', anchor: 'middle', dy: 5 });
    const P = 1e6; const Rline = 10;
    const loss = (V) => (P / V) ** 2 * Rline;
    visual = <div className="kit-stack">
      <div><Plot x={[-5, 5]} y={[-2.3, 2.3]} equal axes={false} items={items} ariaLabel="Transformatör" /></div>
      <Bars title={`1 MW\'ı 10 Ω\'luk hatla taşırken kayıp (iletim gerilimi ${fmt(s.Vt, 0)} kV)`} items={[['10 kV ile', loss(10e3) / 1000, 'red'], [`${fmt(s.Vt, 0)} kV ile`, loss(s.Vt * 1e3) / 1000, 'green']]} unit="kW" max={loss(10e3) / 1000} digits={1} />
    </div>;
    side = <>
      <Panel title="Transformatör">
        <Slider label="Birincil sarım N₁" value={s.Np} min={50} max={800} step={50} onChange={(Np) => set({ Np })} />
        <Slider label="İkincil sarım N₂" value={s.Ns} min={50} max={800} step={50} onChange={(Ns) => set({ Ns })} />
        <Slider label="Birincil gerilim (etkin)" value={s.Vp} min={10} max={380} step={10} unit="V" onChange={(Vp) => set({ Vp })} />
        <Slider label="Yük direnci" value={s.Rl} min={10} max={500} step={10} unit="Ω" onChange={(Rl) => set({ Rl })} />
        <Slider label="Verim" value={s.eta} min={50} max={100} step={5} unit="%" onChange={(eta) => set({ eta })} />
        <Slider label="İletim gerilimi" value={s.Vt} min={10} max={400} step={10} unit="kV" onChange={(Vt) => set({ Vt })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['V₂/V₁ = N₂/N₁', `${fmt(Vs, 1)} V`, 'ok'], ['I₂ = V₂/R', `${fmt(Is, 3)} A`], ['Güçler', `P₂ = ${fmt(Ps, 1)} W, P₁ = ${fmt(Pp, 1)} W`], ['I₁', `${fmt(Ip, 3)} A`]]} />
      <Steps title="Kural" lines={['Birincildeki alternatif akım çekirdekte değişen akı oluşturur; bu akı ikincilde emk indükler. Doğru akımda transformatör çalışmaz.', 'Gerilimler sarım sayılarıyla orantılıdır: V₂/V₁ = N₂/N₁. İdeal transformatörde güç korunur: V₁I₁ = V₂I₂, akımlar sarımla ters orantılıdır.', 'Elektrik yüksek gerilimle taşınır: aynı güçte akım küçülür, hattaki ısı kaybı I²R gerilimin karesiyle ters orantılı azalır.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'uretec', fg: 0.5, N: 100, B: 0.2, A: 0.05, Vm: 311, Re: 50, el: 'RLC', fr: 100, Rc: 20, Lc: 0.2, Cc: 20, Np: 200, Ns: 1000, Vp: 220, Rl: 100, eta: 100, Vt: 100 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'uretec' }, { mode: 'trafo' }],
  intro: 'Mıknatıs kutupları arasında çerçeveyi çevir: akı ve emk eğrileri 90° kayık ilerlesin. Isıtıcıda alternatif akımın ortalama gücünü doğru akımla karşılaştır; direnç, bobin ve sığaçta faz farkını ve rezonansı gör. Transformatörde sarım oranını değiştir, yüksek gerilimli iletimin kaybı nasıl azalttığını ölç.',
  lesson: [
    { id: 'uretec', t: 0, title: 'Alternatif akım üreteci', context: 'Barajdaki türbin de bisiklet dinamosu da dönen bir bobinle çalışır.',
      say: 'Mıknatıs kutupları arasında dönen çerçevenin akısı sürekli değişir ve ε = NBAω sin ωt oluşur. Akı en büyükken emk sıfır, akı sıfırken emk en büyüktür.',
      setup: { mode: 'uretec', fg: 0.5, N: 100, B: 0.2, A: 0.05 }, look: '▶ Çevir: çerçeve tam karşıdan göründüğünde (alana paralel) ampul en parlak.',
      ask: { q: 'Çerçevenin dönme hızı 2 katına çıkarsa tepe emk ne olur?', choices: ['Aynı', '2 katı', '4 katı'], answer: 1, why: 'ε_max = NBAω.' },
      rule: 'ε = NBAω sin ωt.' },
    { id: 'etkin', t: 0, title: 'Etkin değer', say: 'AC gerilim sürekli değişir. Aynı dirençte aynı ısıyı veren DC değerine etkin değer denir: V_etkin = V_max/√2. Prizdeki 220 V etkin değerdir; tepe değeri yaklaşık 311 V.',
      setup: { mode: 'etkin', Vm: 311, Re: 50 }, look: 'Ortalama güç çizgisi tepe gücün tam yarısında.',
      ask: { q: 'Tepe değeri 100√2 V olan AC gerilimin etkin değeri kaç V?', choices: ['100', '100√2', '200'], answer: 0, why: 'V_max/√2.' },
      rule: 'V_etkin = V_max/√2.' },
    { id: 'devre', t: 0, title: 'Bobin, sığaç ve rezonans', say: 'Bobin akım değişimine karşı koyar: akım gerilimden 90° geride, X_L = 2πfL. Sığaçta akım 90° önde, X_C = 1/(2πfC). Seri RLC\'de X_L = X_C olduğunda akım en büyüktür.',
      setup: { mode: 'devre', el: 'RLC', fr: 80, Rc: 20, Lc: 0.2, Cc: 20 }, look: 'Frekansı f₀ çevresine getir: Z en küçük, v ve i aynı fazda.',
      ask: { q: 'Frekans artırılırsa bobinin indüktif reaktansı ne olur?', choices: ['Artar', 'Azalır', 'Değişmez'], answer: 0, why: 'X_L = 2πfL.' },
      rule: 'X_L ∝ f; X_C ∝ 1/f.' },
    { id: 'trafo', t: 1, title: 'Transformatör', say: 'Transformatör yalnız alternatif akımda çalışır. Gerilimler sarım sayılarıyla orantılıdır: V₂/V₁ = N₂/N₁. İdealde güç korunur, akımlar sarımlarla ters orantılıdır.',
      setup: { mode: 'trafo', Np: 200, Ns: 1000, Vp: 220, Rl: 100, eta: 100 }, look: 'N₂/N₁ = 5: gerilim 1100 V, akım beşte bir.',
      ask: { q: 'Sarım oranı N₂/N₁ = 1/10 olan transformatörün birincili 220 V\'a bağlanırsa ikincil gerilimi?', choices: ['22 V', '220 V', '2200 V'], answer: 0, why: '220/10.' },
      rule: 'V₂/V₁ = N₂/N₁; V₁I₁ = V₂I₂.' },
    { id: 'iletim', t: 1, title: 'Neden yüksek gerilim hatları?', say: 'Aynı gücü taşırken gerilimi 10 katına çıkarırsan akım 10\'da 1\'e iner; hatta ısıya giden güç I²R 100\'de 1\'e düşer. Kullanıcıya yakın yerde gerilim tekrar düşürülür.',
      setup: { mode: 'trafo', Vt: 100 }, look: '100 kV: kayıp 10 kV\'ın yüzde biri.',
      ask: { q: 'İletim gerilimi 2 katına çıkarılırsa hattaki ısı kaybı ne olur?', choices: ['Yarısı', 'Dörtte biri', 'Değişmez'], answer: 1, why: 'Kayıp ∝ 1/V².' },
      rule: 'P_kayıp = (P/V)²R.' },
  ],
  questions: [
    q({ id: 'emk', t: 0, exam: 'AYT', title: 'Üreteçte tepe emk', topic: 'Alternatif Akım',
      stem: '100 sarımlı, alanı 0,05 m² olan çerçeve 0,2 T\'lık düzgün manyetik alanda 100 rad/s açısal hızla döndürülüyor.\nOluşan emk\'nın en büyük değeri kaç V\'tur?',
      choices: { A: '1', B: '10', C: '50', D: '100', E: '200' }, answer: 'D',
      setup: { mode: 'uretec', N: 100, B: 0.2, A: 0.05, fg: 0.5 }, build: 'AC üreteci: N = 100, B = 0,2, A = 0,05.', look: 'ε_max = NBAω.',
      explanation: 'ε_max = NBAω = 100·0,2·0,05·100 = 100 V.', rule: 'ε_max = NBAω.' }),
    q({ id: 'sebeke', t: 0, exam: 'AYT', title: 'Şebeke gerilimi', topic: 'Alternatif Akım',
      stem: 'Etkin değeri 220 V olan şebeke geriliminin tepe değeri yaklaşık kaç V\'tur? (√2 ≈ 1,41)',
      choices: { A: '110', B: '156', C: '220', D: '311', E: '440' }, answer: 'D',
      setup: { mode: 'etkin', Vm: 310, Re: 50 }, build: 'Etkin değer: tepe 310 V.', look: 'V_etkin çizgisi.',
      explanation: 'V_max = √2·V_etkin ≈ 1,41·220 ≈ 311 V.', rule: 'V_max = √2·V_etkin.' }),
    q({ id: 'frekans', t: 0, exam: 'AYT', title: 'Frekans artarsa', topic: 'Alternatif Akım',
      stem: 'Alternatif akım kaynağının frekansı 2 katına çıkarılıyor.\nBobinin indüktif reaktansı X_L ve sığacın kapasitif reaktansı X_C nasıl değişir?',
      choices: { A: 'İkisi de 2 katına', B: 'X_L 2 katına, X_C yarıya', C: 'X_L yarıya, X_C 2 katına', D: 'İkisi de yarıya', E: 'İkisi de değişmez' }, answer: 'B',
      setup: { mode: 'devre', el: 'RLC', fr: 200, Rc: 20, Lc: 0.2, Cc: 20 }, build: 'R, L, C: f = 200 Hz.', look: 'X_L ve X_C satırları.',
      explanation: 'X_L = 2πfL frekansla doğru, X_C = 1/(2πfC) ters orantılı.', rule: 'Bobin yüksek frekansı, sığaç düşük frekansı zorlar.' }),
    q({ id: 'trafo', t: 1, exam: 'AYT', title: 'İdeal transformatör', topic: 'Transformatörler',
      stem: 'İdeal bir transformatörün birincil sarım sayısı 200, ikincil sarım sayısı 1000\'dir. Birincil 220 V\'luk alternatif gerilime bağlanıyor ve ikincilden 0,2 A akım çekiliyor.\nİkincil gerilim kaç V ve birincil akım kaç A\'dir?',
      choices: { A: '44 ve 1', B: '1100 ve 0,04', C: '1100 ve 1', D: '1100 ve 0,2', E: '44 ve 0,04' }, answer: 'C',
      setup: { mode: 'trafo', Np: 200, Ns: 1000, Vp: 220, Rl: 5500, eta: 100 }, build: 'Transformatör: 200/1000, yük 5500 Ω.', look: 'I₂ = 0,2 A, I₁.',
      explanation: 'V₂ = 220·1000/200 = 1100 V. Güç korunur: 220·I₁ = 1100·0,2 → I₁ = 1 A.', rule: 'V oranı N oranı; akım ters oran.' }),
    q({ id: 'iletim', t: 1, exam: 'AYT', title: 'İletim kaybı', topic: 'Transformatörler',
      stem: 'Bir santralden belirli bir güç, direnci sabit olan hatla taşınıyor. İletim gerilimi 10 katına çıkarılırsa hatta ısıya dönüşen güç kaç katına iner?',
      choices: { A: '1/10', B: '1/20', C: '1/100', D: '10', E: '100' }, answer: 'C',
      setup: { mode: 'trafo', Vt: 100 }, build: 'Transformatör: iletim gerilimi 100 kV.', look: 'Kayıp çubukları.',
      explanation: 'P sabit: I = P/V 10\'da 1\'e iner. Kayıp I²R 100\'de 1\'e iner.', rule: 'Kayıp ∝ 1/V².' }),
  ],
  tips: [
    { title: 'Etkin–tepe', see: '"etkin değer", "maksimum değer", "voltmetre"', look: 'Etkin değer.', rule: 'V_max = √2·V_etkin; ölçü aleti etkin gösterir.' },
    { title: 'Emk en büyük ne zaman?', see: '"çerçeve düzlemi alana paralel"', look: 'AC üreteci.', rule: 'Akı 0 iken emk en büyük; akı en büyükken emk 0.', trap: 'Akı en büyükken emk\'nın da en büyük olduğunu sanmak.' },
    { title: 'Transformatör', see: '"sarım sayıları", "birincil", "ikincil"', look: 'Transformatör.', rule: 'V₂/V₁ = N₂/N₁; ideal: V₁I₁ = V₂I₂; DC\'de çalışmaz.' },
  ],
};
