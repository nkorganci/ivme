import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { PlayBar, clamp, fmt, q, rad, rgbCss, sample, sci, useClock, waveColor, waveRGB } from '../labkit.jsx';

const MODES = [{ value: 'siyah', label: 'Siyah cisim' }, { value: 'fotoelektrik', label: 'Fotoelektrik' }, { value: 'kesme', label: 'Kesme gerilimi' }, { value: 'compton', label: 'Compton' }, { value: 'debroglie', label: 'de Broglie' }];
const METALS = { Cs: ['Sezyum', 2.1], Na: ['Sodyum', 2.3], Ca: ['Kalsiyum', 2.9], Zn: ['Çinko', 4.3], Cu: ['Bakır', 4.7] };
const HC = 1240; // eV·nm
const planck = (nm, T) => { const l = nm * 1e-9; return (1 / l ** 5) / (Math.exp(0.014388 / (l * T)) - 1); };
const rj = (nm, T) => { const l = nm * 1e-9; return (T / 0.014388) / l ** 4; };
const KE = Array.from({ length: 24 }, (_, i) => ((i * 7) % 24) / 23); // elektronların enerji payları (0–1)

function Blackbody({ s }) {
  const norm = planck(2898000 / 8000, 8000);
  const curve = (T, color, dashed) => ({ type: 'poly', points: sample((nm) => planck(nm, T) / norm, 100, 2500, 300), color, width: 2.4, dashed });
  const items = [];
  for (let nm = 380; nm < 750; nm += 5) items.push({ type: 'rect', x: nm, y: 0, w: 5.2, h: 1.08, color: waveColor(nm), opacity: 0.18 });
  items.push(curve(s.T1, 'red'), curve(s.T2, 'blue', true));
  [s.T1, s.T2].forEach((T, i) => { const lm = 2898000 / T; items.push({ type: 'vline', x: lm, color: i ? 'blue' : 'red' }, { type: 'text', x: lm, y: planck(lm, T) / norm, text: `λmax = ${fmt(lm, 0)} nm`, dx: 6, dy: -4, color: i ? 'blue' : 'red' }); });
  if (s.rj) items.push({ type: 'poly', points: sample((nm) => Math.min(1.1, rj(nm, s.T1) / norm), 100, 2500, 300), color: 'black', width: 1.6, dashed: true }, { type: 'text', x: 260, y: 1.0, text: 'klasik kuram (morötesi felaketi)', color: 'black' });
  const glow = (T) => { const sum = [0, 0, 0]; for (let nm = 380; nm <= 750; nm += 10) { const p = planck(nm, T); const c = waveRGB(nm); for (let k = 0; k < 3; k += 1) sum[k] += p * c[k]; } const m = Math.max(...sum); return rgbCss(sum.map((v) => v / m)); };
  return { items, glow };
}

function Tube({ s, t, V }) {
  const W = METALS[s.metal][1]; const E = HC / s.nm; const Ek = Math.max(0, E - W);
  const items = [{ type: 'rect', x: -0.3, y: -2, w: 0.3, h: 4, color: 'navy', opacity: 0.8 }, { type: 'rect', x: 6, y: -2, w: 0.3, h: 4, color: 'black', opacity: 0.6 },
    { type: 'text', x: -0.15, y: -2, text: `katot (${METALS[s.metal][0]})`, anchor: 'middle', dy: 14, color: 'ink' }, { type: 'text', x: 6.15, y: -2, text: 'anot', anchor: 'middle', dy: 14, color: 'ink' },
    { type: 'text', x: 3, y: 2.6, text: V === 0 ? '' : `anot gerilimi ${fmt(V, 2)} V`, anchor: 'middle', color: 'ink' }];
  const col = s.nm >= 380 && s.nm <= 750 ? waveColor(s.nm) : 'var(--chart-purple)';
  const nPh = Math.round(2 + s.I * 6);
  for (let k = 0; k < nPh; k += 1) { const ph = ((t * 1.2 + k / nPh) % 1); const y = -1.6 + (3.2 * k) / Math.max(1, nPh - 1); items.push({ type: 'arrow', from: [-3.2 + 2.6 * ph, y + 1.4 * (1 - ph)], to: [-2.6 + 2.6 * ph, y + 1.4 * (1 - ph) - 0.3], color: col, width: 2, head: 6 }); }
  if (Ek > 0) {
    const nEl = Math.round(4 + s.I * 20);
    for (let k = 0; k < nEl; k += 1) {
      const frac = KE[k % KE.length];
      // Düzgün alan: durma yolu = 6·e0/|V|. v0 = K·√e0, a = K²·V/12 (gösterim birimi).
      const e0 = Ek * (0.15 + 0.85 * frac); const K = 4; const v0 = K * Math.sqrt(e0); const a = (K * K * V) / 12;
      let Tc;
      if (Math.abs(a) < 1e-9) Tc = 6 / v0;
      else if (v0 * v0 + 12 * a < 0) Tc = (2 * v0) / -a; // geri döner
      else Tc = (-v0 + Math.sqrt(v0 * v0 + 12 * a)) / a;
      const tt = ((t / 3 + k / nEl) % 1) * Tc;
      const x = v0 * tt + 0.5 * a * tt * tt;
      const y = -1.7 + (3.4 * ((k * 5) % nEl)) / nEl;
      if (x >= 0 && x <= 6) items.push({ type: 'point', x: Math.max(0.1, x), y, color: 'blue', r: 3.5 });
    }
  }
  return { items, E, W, Ek };
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const loop = s.mode === 'fotoelektrik' || s.mode === 'kesme';
  const clock = useClock(3, [s.mode], 1, loop);
  const [t] = clock;
  let visual; let side; let top = null;
  if (s.mode === 'siyah') {
    const b = Blackbody({ s });
    visual = <div className="kit-stack">
      <Plot x={[100, 2500]} y={[0, 1.15]} height={320} xTickStep={300} items={b.items} xLabel="λ (nm)" yLabel="ışıma şiddeti (bağıl)" ariaLabel="Siyah cisim ışıma eğrileri" />
      <div className="kit-row">{[s.T1, s.T2].map((T, i) => <span key={i} className="ph-swatch" style={{ background: b.glow(T) }}>{fmt(T)} K</span>)}</div>
    </div>;
    side = <>
      <Panel title="Sıcaklıklar">
        <Slider label="Kırmızı eğri T₁" value={s.T1} min={2500} max={8000} step={250} unit="K" onChange={(T1) => set({ T1 })} />
        <Slider label="Mavi eğri T₂" value={s.T2} min={2500} max={8000} step={250} unit="K" onChange={(T2) => set({ T2 })} />
        <Toggle label="Klasik fizik öngörüsü" checked={s.rj} onChange={(rj) => set({ rj })} />
      </Panel>
      <Readouts title="Karşılaştır" items={[['Wien', `λmax·T = 2,9·10⁶ nm·K → ${fmt(2898000 / s.T1, 0)} nm ve ${fmt(2898000 / s.T2, 0)} nm`, 'ok'], ['Toplam güç oranı', `P₁/P₂ = (T₁/T₂)⁴ = ${fmt((s.T1 / s.T2) ** 4, 2)}`]]} />
      <Steps title="Kural" lines={['Sıcak cisim her dalga boyunda ışır; sıcaklık artınca hem toplam ışıma (∝ T⁴) artar hem tepe noktası kısa dalga boyuna kayar (Wien).', 'Klasik fizik kısa dalga boylarında sonsuz enerji öngördü (morötesi felaketi).', 'Planck: enerji kesikli paketler hâlinde yayılır: E = hf. Kuantum fiziği burada başlar.', 'Yıldız rengi sıcaklığı gösterir: kırmızı yıldız soğuk, mavi yıldız sıcak.']} />
    </>;
  } else if (s.mode === 'fotoelektrik' || s.mode === 'kesme') {
    const V = s.mode === 'kesme' ? s.V : 0;
    const tube = Tube({ s, t, V });
    const Vs = tube.Ek;
    top = <PlayBar clock={clock} T={3} label="▶ Işığı aç" />;
    const graph = s.mode === 'fotoelektrik'
      ? <Plot x={[0, 1.6]} y={[-5, 4]} height={230} items={[...Object.entries(METALS).map(([k, [, W]]) => ({ type: 'poly', points: [[W / 4.1357, 0], [1.6, 1.6 * 4.1357 - W]], color: k === s.metal ? 'red' : 'line', width: k === s.metal ? 2.6 : 1.4 })),
        { type: 'segment', from: [0, -METALS[s.metal][1]], to: [METALS[s.metal][1] / 4.1357, 0], color: 'red', dashed: true, width: 1.4 }, { type: 'hline', y: 0, color: 'ink', dashed: false },
        { type: 'point', x: HC / s.nm / 4.1357, y: tube.E - tube.W, color: tube.Ek > 0 ? 'blue' : 'bad', r: 6 }, { type: 'text', x: METALS[s.metal][1] / 4.1357, y: 0, text: 'f₀', dy: 14, color: 'red' }, { type: 'text', x: 0.02, y: -METALS[s.metal][1], text: '−W', dy: -4, color: 'red' }]}
        xLabel="f (10¹⁵ Hz)" yLabel="E_k,max (eV)" ariaLabel="Maksimum kinetik enerji–frekans grafiği" />
      : <Plot x={[-5, 3]} y={[0, 1.15]} height={230} items={[
        { type: 'poly', points: sample((v) => (Vs <= 0 ? 0 : v >= 0 ? s.I : Math.max(0, s.I * (1 + v / Vs))), -5, 3, 300), color: 'red', width: 2.6 },
        { type: 'poly', points: sample((v) => (Vs <= 0 ? 0 : v >= 0 ? s.I / 2 : Math.max(0, (s.I / 2) * (1 + v / Vs))), -5, 3, 300), color: 'blue', width: 1.6, dashed: true },
        { type: 'vline', x: -Vs, color: 'red' }, { type: 'vline', x: s.V, color: 'navy', dashed: false }, { type: 'text', x: -Vs, y: 1.05, text: `−V_k = −${fmt(Vs, 2)} V`, anchor: 'middle', color: 'red' }]}
        xLabel="anot gerilimi V (V)" yLabel="akım (bağıl)" ariaLabel="Akım–gerilim grafiği" />;
    visual = <div className="kit-stack">
      <Plot x={[-3.6, 7]} y={[-2.7, 2.9]} equal axes={false} items={tube.items} ariaLabel="Fotoelektrik tüpü" />
      {graph}
    </div>;
    side = <>
      <Panel title="Işık ve metal">
        <Slider label="Dalga boyu λ" value={s.nm} min={150} max={700} step={10} unit="nm" onChange={(nm) => set({ nm })} />
        <Slider label="Işık şiddeti" value={s.I} min={0.2} max={1} step={0.1} onChange={(I) => set({ I })} />
        <Choice options={Object.entries(METALS).map(([value, [label, W]]) => ({ value, label: `${label} (${W} eV)` }))} value={s.metal} onChange={(metal) => set({ metal })} />
        {s.mode === 'kesme' && <Slider label="Anot gerilimi V" value={s.V} min={-5} max={3} step={0.1} unit="V" onChange={(V2) => set({ V: V2 })} />}
      </Panel>
      <Readouts title="Enerji dengesi" items={[
        ['Foton enerjisi', `E = hc/λ = 1240/${s.nm} = ${fmt(tube.E, 2)} eV`],
        ['Bağlanma (eşik) enerjisi', `W = ${fmt(tube.W, 2)} eV · λ₀ = ${fmt(HC / tube.W, 0)} nm`],
        ['Sonuç', tube.Ek > 0 ? `E_k,max = E − W = ${fmt(tube.Ek, 2)} eV` : 'E < W: şiddet ne olursa olsun elektron sökülmez', tube.Ek > 0 ? 'ok' : undefined],
        ...(s.mode === 'kesme' ? [['Kesme gerilimi', `e·V_k = E_k,max → V_k = ${fmt(Vs, 2)} V`], ['Akım', Vs <= 0 ? '0' : s.V >= 0 ? 'doyma akımı (şiddetle orantılı)' : s.V <= -Vs ? '0 (en hızlı elektron da geri döner)' : `doyma akımının %${fmt(100 * (1 + s.V / Vs), 0)}'i`]] : []),
      ]} />
      <Steps title="Kural" lines={s.mode === 'fotoelektrik' ? ['Bir foton enerjisini tek bir elektrona verir: E_k,max = hf − W.', 'f < f₀ ise ışık ne kadar şiddetli olursa olsun elektron sökülmez; sökülme gecikmesizdir.', 'Şiddet foton sayısını artırır → sökülen elektron sayısı (akım) artar; E_k,max değişmez.', 'E_k–f grafiğinde eğim h (bütün metaller için aynı), eksen kesimi f₀, uzantısı −W.'] :
        ['Anot eksi yapılınca elektronlar yavaşlar; en hızlıları da durduran gerilim kesme gerilimidir: eV_k = E_k,max.', 'Kesme gerilimi yalnız ışığın frekansına ve metale bağlıdır; şiddete bağlı değildir.', 'Şiddet artınca doyma akımı artar (kesikli mavi eğri yarı şiddet).', 'Uygulamalar: fotosel (otomatik kapı, sokak lambası), güneş pili, ışıkmetre, gece görüş, dijital kamera sensörü.']} />
    </>;
  } else if (s.mode === 'compton') {
    const dl = 2.43 * (1 - Math.cos(rad(s.phi)));
    const l2 = s.lpm + dl; const E1 = HC / s.lpm; const E2 = HC / l2; // keV (λ pm)
    const p1 = 1 / s.lpm; const p2 = 1 / l2;
    const pe = [p1 - p2 * Math.cos(rad(s.phi)), -p2 * Math.sin(rad(s.phi))];
    const pm = Math.hypot(...pe); const sc = 3.2 / p1;
    const items = [{ type: 'arrow', from: [-5, 0], to: [-0.3, 0], color: 'warn', width: 3 }, { type: 'text', x: -2.6, y: 0, text: `λ = ${fmt(s.lpm, 1)} pm`, anchor: 'middle', dy: -8, color: 'warn' },
      { type: 'point', x: 0, y: 0, color: 'blue', r: 7, label: 'e⁻' },
      { type: 'arrow', from: [0, 0], to: [Math.cos(rad(s.phi)) * p2 * sc * 1.3, Math.sin(rad(s.phi)) * p2 * sc * 1.3], color: 'red', width: 3 },
      { type: 'text', x: Math.cos(rad(s.phi)) * p2 * sc * 1.35, y: Math.sin(rad(s.phi)) * p2 * sc * 1.35, text: `λ' = ${fmt(l2, 2)} pm`, dx: 4, color: 'red' },
      { type: 'arrow', from: [0, 0], to: [pe[0] * sc * 1.3, pe[1] * sc * 1.3], color: 'blue', width: 2.6 }, { type: 'text', x: pe[0] * sc * 1.35, y: pe[1] * sc * 1.35, text: 'geri tepen elektron', dx: 4, color: 'blue' },
      { type: 'segment', from: [0, 0], to: [4.5, 0], color: 'line', dashed: true }];
    if (s.phi > 3) items.push({ type: 'angle', at: [0, 0], from: [3, 0], to: [Math.cos(rad(s.phi)) * 3, Math.sin(rad(s.phi)) * 3], label: `${fmt(s.phi)}°`, color: 'red', r: 40 });
    visual = <Plot x={[-5.5, 5.5]} y={[-4.5, 4.5]} equal axes={false} items={items} ariaLabel="Compton saçılması" />;
    side = <>
      <Panel title="Çarpışma">
        <Slider label="Gelen fotonun dalga boyu" value={s.lpm} min={1} max={50} step={0.5} unit="pm" onChange={(lpm) => set({ lpm })} />
        <Slider label="Saçılma açısı φ" value={s.phi} min={0} max={180} step={5} unit="°" onChange={(phi) => set({ phi })} />
      </Panel>
      <Readouts title="Korunum" items={[['Dalga boyu artışı', `Δλ = 2,43·(1 − cos φ) = ${fmt(dl, 2)} pm`, 'ok'], ['Foton enerjisi', `${fmt(E1, 1)} keV → ${fmt(E2, 1)} keV`], ['Elektronun kinetik enerjisi', `${fmt(E1 - E2, 2)} keV`], ['Elektronun momentumu', `foton momentumunun ${fmt(pm / p1, 2)} katı`]]} />
      <Steps title="Kural" lines={['Foton elektronla bilardo topu gibi çarpışır: enerji ve momentum korunur. Foton momentumu p = h/λ.', 'Saçılan foton enerji kaybeder: λ\' > λ, frekans küçülür; hızı yine c.', 'Δλ yalnız saçılma açısına bağlıdır; en büyük değeri φ = 180° (4,86 pm).', 'Compton olayı ışığın tanecik (foton) modelinin kanıtıdır.']} />
    </>;
  } else {
    const P = { e: ['Elektron', 9.11e-31], p: ['Proton', 1.67e-27], top: ['Top (50 g)', 0.05] };
    const [name, m] = P[s.part];
    const v = s.part === 'top' ? s.vball : Math.sqrt((2 * s.U * 1.6e-19) / m);
    const lam = 6.63e-34 / (m * v);
    const ratio = lam / 0.2e-9; // atomlar arası ≈ 0,2 nm
    const shown = ratio * 2; // gösterimde atomlar arası 2 birim
    const items = [shown < 0.1 ? { type: 'hline', y: 0, color: 'blue', dashed: false, width: 2 } : { type: 'poly', points: sample((x) => 0.8 * Math.sin((2 * Math.PI * x) / clamp(shown, 0.1, 50)), 0, 10, 600), color: 'blue', width: 2 }];
    for (let x = 0.5; x < 10; x += 2) for (let y = -2; y <= 2; y += 2) items.push({ type: 'point', x, y: y - 3, color: 'line', r: 6 });
    items.push({ type: 'text', x: 0.2, y: -5.2, text: 'kristaldeki atomlar (aralık ≈ 0,2 nm)', color: 'ink' }, { type: 'text', x: 0.2, y: 1.4, text: 'madde dalgası (aynı ölçekte)', color: 'blue' });
    visual = <Plot x={[0, 10]} y={[-5.8, 2]} height={260} axes={false} items={items} ariaLabel="de Broglie dalga boyu ile atomlar arası uzaklık" />;
    side = <>
      <Panel title="Parçacık">
        <Choice options={Object.entries(P).map(([value, [label]]) => ({ value, label }))} value={s.part} onChange={(part) => set({ part })} />
        {s.part === 'top' ? <Slider label="Hız" value={s.vball} min={1} max={40} step={1} unit="m/s" onChange={(vball) => set({ vball })} />
          : <Slider label="Hızlandırma gerilimi" value={s.U} min={10} max={1000} step={10} unit="V" onChange={(U) => set({ U })} />}
      </Panel>
      <Readouts title={name} items={[['Hız', `${sci(v)} m/s`], ['Momentum', `p = mv = ${sci(m * v)} kg·m/s`], ['de Broglie dalga boyu', `λ = h/p = ${sci(lam)} m`, 'ok'], ['Kırınım', ratio > 0.05 && ratio < 20 ? 'λ atomlar arası uzaklık mertebesinde: kristalde kırınım gözlenir (Davisson–Germer).' : 'λ çok küçük: dalga özelliği gözlenemez.']]} />
      <Steps title="Kural" lines={['Her hareketli cismin dalga boyu vardır: λ = h/(mv).', 'Momentum büyüdükçe λ küçülür; günlük cisimlerde dalga özelliği fark edilmez.', 'Elektron kırınımı (Davisson–Germer) madde dalgalarını doğruladı; elektron mikroskobu bu ilkeyle çalışır.', 'Gerilimle hızlanan elektron: eU = ½mv² → λ = h/√(2meU).']} />
      <Note>Işık hem dalga (girişim, kırınım) hem tanecik (fotoelektrik, Compton) davranışı gösterir; madde de öyle. Buna dalga–parçacık ikiliği denir.</Note>
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'siyah', T1: 6000, T2: 4000, rj: false, nm: 400, I: 0.6, metal: 'Na', V: 0, lpm: 10, phi: 90, part: 'e', U: 100, vball: 20 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'siyah' }, { mode: 'fotoelektrik' }, { mode: 'kesme' }, { mode: 'compton' }],
  intro: 'Siyah cisim eğrilerinde sıcaklığın etkisini, metal yüzeye düşen ışığın elektron sökmesini, kesme gerilimiyle akımın durmasını, fotonun elektrondan saçılmasını ve madde dalgalarını sırayla dene. Her deneyde hangi niceliğin neye bağlı olduğunu ayır.',
  lesson: [
    { id: 'siyah', t: 0, title: 'Siyah cisim ışıması', context: 'Isıtılan demir önce kırmızı, sonra sarı-beyaz parlar.',
      say: 'Sıcak bir cisim her dalga boyunda ışır ama en çok belli bir dalga boyunda. Sıcaklık arttıkça bu tepe kısa dalga boyuna kayar (Wien: λmax·T = sabit) ve toplam ışıma T⁴ ile artar.\nKlasik fizik bu eğriyi açıklayamadı; Planck enerjinin hf\'lik paketlerle yayıldığını varsayarak çözdü.',
      setup: { mode: 'siyah', T1: 6000, T2: 4000, rj: true }, look: 'Siyah kesikli klasik eğri kısa dalga boyunda sonsuza gidiyor; gerçek (kırmızı) eğri tepe yapıp düşüyor.',
      ask: { q: 'Sıcaklığı 2 katına çıkan bir cismin ışımasının tepe dalga boyu ne olur?', choices: ['2 katına çıkar', 'Yarıya iner', 'Değişmez'], answer: 1, why: 'λmax·T sabit → T 2 kat → λmax yarı.' },
      rule: 'λmax ∝ 1/T; toplam güç ∝ T⁴; E = hf.' },
    { id: 'fotoelektrik', t: 1, title: 'Fotoelektrik olay', context: 'Otomatik kapılardaki fotosel ışık kesilince devreyi açar.',
      say: 'Metale ışık düşünce elektron sökülebilir. Ama yalnız foton enerjisi metalin bağlanma enerjisinden büyükse: hf > W. Sökülen elektronun en büyük kinetik enerjisi E_k = hf − W.\nŞiddet foton sayısıdır: elektron sayısını artırır, elektronların enerjisini değil.',
      setup: { mode: 'fotoelektrik', nm: 400, I: 0.6, metal: 'Na' }, look: '400 nm (3,1 eV) sodyumdan (2,3 eV) elektron söküyor. Bakır seç: hiç elektron yok.',
      ask: { q: 'Eşik frekansın altındaki ışığın şiddeti artırılırsa ne olur?', choices: ['Elektron sökülür', 'Hiçbir şey değişmez', 'Elektronlar daha hızlı çıkar'], answer: 1, why: 'Her foton tek başına W\'yi aşamaz; foton sayısı artsa da elektron sökülmez.' },
      rule: 'E_k,max = hf − W; şiddet → sayı, frekans → enerji.' },
    { id: 'grafik', t: 1, title: 'E_k–f grafiği', say: 'Maksimum kinetik enerji frekansla doğrusal artar. Doğrunun eğimi Planck sabiti h\'dir ve her metal için aynıdır; metaller yalnız eşik frekansında (f₀ = W/h) ayrılır: grafikte paralel doğrular.',
      setup: { mode: 'fotoelektrik', nm: 300, metal: 'Zn' }, look: 'Bütün doğrular paralel; kırmızı çinko, eşiği daha sağda.',
      ask: { q: 'İki farklı metalin E_k–f grafikleri için hangisi aynıdır?', choices: ['Eşik frekansı', 'Eğim', 'Düşey eksen kesimi'], answer: 1, why: 'Eğim h, evrensel sabit.' },
      rule: 'Eğim h; f₀ = W/h.' },
    { id: 'kesme', t: 2, title: 'Kesme gerilimi', say: 'Anodu eksi yaparsak elektronlar yavaşlar. En hızlı elektronu da durduran gerilim kesme gerilimidir: e·V_k = E_k,max. Böylece elektronların enerjisi gerilimle ölçülür.',
      setup: { mode: 'kesme', nm: 300, metal: 'Na', I: 0.8, V: -1 }, look: 'V_k = 4,13 − 2,3 = 1,83 V. Kaydırıcıyı −1,83 V\'a götür: akım sıfır.',
      ask: { q: 'Işık şiddeti iki katına çıkarılırsa kesme gerilimi ne olur?', choices: ['İki katına çıkar', 'Değişmez', 'Yarıya iner'], answer: 1, why: 'V_k elektronların en büyük enerjisine bağlıdır; şiddet yalnız sayıyı değiştirir.' },
      rule: 'eV_k = hf − W; şiddet doyma akımını değiştirir.' },
    { id: 'compton', t: 3, title: 'Compton saçılması', say: 'Yüksek enerjili foton serbest elektrona çarpınca momentumunun ve enerjisinin bir kısmını verir. Saçılan fotonun dalga boyu büyür: Δλ = (h/mc)(1 − cos φ). Bu, ışığın momentum taşıyan tanecik gibi davrandığını gösterir.',
      setup: { mode: 'compton', lpm: 10, phi: 90 }, look: 'φ = 90°: Δλ = 2,43 pm. 180°\'de en büyük.',
      ask: { q: 'Compton saçılmasında saçılan fotonun hangi niceliği değişmez?', choices: ['Dalga boyu', 'Hızı', 'Enerjisi'], answer: 1, why: 'Foton hep c hızıyla gider; enerjisi azalır, λ artar.' },
      rule: 'λ\' > λ; Δλ yalnız açıya bağlı.' },
    { id: 'debroglie', t: 3, title: 'Madde dalgaları', say: 'de Broglie: ışık tanecik gibi davranabiliyorsa madde de dalga gibi davranabilir. λ = h/(mv). Elektronun dalga boyu atomlar arası uzaklık kadar olabildiğinden kristalde kırınıma uğrar.',
      setup: { mode: 'debroglie', part: 'e', U: 100 }, look: '100 V ile hızlanan elektron: λ ≈ 0,12 nm. Top seç: λ ≈ 10⁻³⁴ m.',
      ask: { q: 'Aynı hızla giden elektron ve protondan hangisinin de Broglie dalga boyu büyüktür?', choices: ['Elektron', 'Proton', 'Eşit'], answer: 0, why: 'λ = h/(mv); kütlesi küçük olanın λ\'sı büyük.' },
      rule: 'λ = h/p.' },
  ],
  questions: [
    q({ id: 'wien', t: 0, title: 'Yıldızların sıcaklığı', topic: 'Siyah Cisim Işıması ve Planck Hipotezi',
      stem: 'K ve L yıldızlarının ışıma eğrilerinin tepe noktaları sırasıyla 400 nm ve 800 nm\'dedir.\nBuna göre;\nI. K\'nın yüzey sıcaklığı L\'ninkinin 2 katıdır.\nII. K\'nın birim yüzeyden yaydığı güç L\'ninkinin 16 katıdır.\nIII. L, K\'ye göre daha kırmızı görünür.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve III', D: 'II ve III', E: 'I, II ve III' }, answer: 'E',
      setup: { mode: 'siyah', T1: 7250, T2: 3625, rj: false }, build: 'Siyah cisim: T₁ = 7250 K, T₂ = 3625 K.', look: 'Tepeler 400 ve 800 nm; güç oranı 16.',
      explanation: 'λmax ∝ 1/T → T_K = 2T_L (I). Güç ∝ T⁴ → 16 kat (II). Uzun dalga boyunda tepe → daha kırmızı (III).', rule: 'Wien ve T⁴.' }),
    q({ id: 'fotoelektrik', t: 1, title: 'Fotoelektrik enerji', topic: 'Fotoelektrik Olay',
      stem: 'Bağlanma enerjisi 2,3 eV olan sodyum yüzeye dalga boyu 310 nm olan ışık düşürülüyor.\nSökülen elektronların maksimum kinetik enerjisi kaç eV\'tur? (hc = 1240 eV·nm)',
      choices: { A: '0,7', B: '1,7', C: '2,3', D: '4,0', E: '6,3' }, answer: 'B',
      setup: { mode: 'fotoelektrik', nm: 310, I: 0.6, metal: 'Na' }, build: 'Fotoelektrik: λ = 310 nm, sodyum.', look: 'E = 4 eV; E_k = 1,7 eV.',
      explanation: 'E = 1240/310 = 4 eV. E_k = 4 − 2,3 = 1,7 eV.', rule: 'E_k = hc/λ − W.' }),
    q({ id: 'siddet', t: 1, title: 'Şiddetin etkisi', topic: 'Fotoelektrik Olay',
      stem: 'Fotoelektrik olayda metal ve ışığın frekansı değiştirilmeden yalnızca ışığın şiddeti artırılıyor.\nBuna göre;\nI. Sökülen elektron sayısı artar.\nII. Elektronların maksimum kinetik enerjisi artar.\nIII. Kesme gerilimi değişmez.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'I ve III', E: 'II ve III' }, answer: 'D',
      setup: { mode: 'kesme', nm: 300, metal: 'Na', I: 1, V: 0 }, build: 'Kesme gerilimi: şiddeti değiştir.', look: 'Doyma akımı değişiyor, −V_k aynı.',
      explanation: 'Şiddet foton sayısını artırır: daha çok elektron (I). E_k,max = hf − W değişmez (II yanlış), dolayısıyla V_k de değişmez (III).', rule: 'Şiddet → sayı.' }),
    q({ id: 'kesme', t: 2, title: 'Kesme gerilimi', topic: 'Fotoelektrik Olay Uygulamaları ve Kesme Gerilimi',
      stem: 'Bir fotosel deneyinde kesme gerilimi 1,5 V ölçülüyor. Kullanılan ışığın foton enerjisi 4 eV\'tur.\nKatot metalinin bağlanma enerjisi kaç eV\'tur?',
      choices: { A: '1,5', B: '2,5', C: '4', D: '5,5', E: '6' }, answer: 'B',
      setup: { mode: 'kesme', nm: 310, metal: 'Na', I: 0.8, V: -1.5 }, build: 'Kesme gerilimi: λ = 310 nm (4 eV).', look: 'eV_k = E − W.',
      explanation: 'eV_k = E − W → 1,5 = 4 − W → W = 2,5 eV.', rule: 'eV_k = hf − W.' }),
    q({ id: 'compton', t: 3, title: 'Compton', topic: 'Compton Saçılması ve De Broglie Dalga Boyu',
      stem: 'Compton saçılmasında foton serbest bir elektrondan saçılıyor.\nSaçılan foton için;\nI. Dalga boyu artar.\nII. Enerjisi azalır.\nIII. Hızı azalır.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'I ve III', E: 'I, II ve III' }, answer: 'C',
      setup: { mode: 'compton', lpm: 10, phi: 120 }, build: 'Compton: φ = 120°.', look: 'λ\' > λ, enerji azaldı.',
      explanation: 'Foton enerjisinin bir kısmını elektrona verir (II), λ artar (I). Fotonun hızı her zaman c (III yanlış).', rule: 'Foton hızı c.' }),
    q({ id: 'debroglie', t: 3, title: 'de Broglie', topic: 'Compton Saçılması ve De Broglie Dalga Boyu',
      stem: 'Kütleleri m ve 4m olan K ve L parçacıklarının hızları sırasıyla 2v ve v\'dir.\nde Broglie dalga boylarının oranı λ_K/λ_L kaçtır?',
      choices: { A: '1/4', B: '1/2', C: '1', D: '2', E: '4' }, answer: 'D',
      setup: { mode: 'debroglie', part: 'e', U: 100 }, build: 'de Broglie: λ = h/(mv).', look: 'Momentum oranı.',
      explanation: 'p_K = 2mv, p_L = 4mv → λ_K/λ_L = p_L/p_K = 2.', rule: 'λ ∝ 1/p.' }),
  ],
  tips: [
    { title: 'Siyah cisim', see: '"tepe dalga boyu", "yıldız rengi"', look: 'Siyah cisim.', rule: 'λmax·T sabit; güç ∝ T⁴.' },
    { title: 'Fotoelektrik', see: '"bağlanma enerjisi", "eşik"', look: 'Fotoelektrik.', rule: 'E_k = hf − W.', trap: 'Şiddet E_k\'yı değiştirmez.' },
    { title: 'Kesme', see: '"kesme gerilimi", "akım sıfır"', look: 'Kesme gerilimi.', rule: 'eV_k = E_k,max.' },
    { title: 'Compton / de Broglie', see: '"saçılan foton", "madde dalgası"', look: 'Compton, de Broglie.', rule: 'λ\' > λ; λ = h/p.' },
  ],
};
