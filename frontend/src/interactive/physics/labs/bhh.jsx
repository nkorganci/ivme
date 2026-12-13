import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { Bars, PlayBar, block, fmt, force, ground, q, rad, springPoints, useClock } from '../labkit.jsx';

const MODES = [{ value: 'yay', label: 'Yay sarkacı' }, { value: 'cember', label: 'Referans çemberi' }, { value: 'sarkac', label: 'Basit sarkaç' }, { value: 'baglama', label: 'Yayların bağlanması' }];
const PLANETS = { dunya: ['Dünya', 10], ay: ['Ay', 1.6], mars: ['Mars', 3.7], jupiter: ['Jüpiter', 25] };
const WALL = -1.4;

function graph(label, f, T2, t, amp, color, unit) {
  return <div><Plot x={[0, T2]} y={[-amp * 1.2, amp * 1.2]} height={110} yTickStep={amp} xLabel="t (s)" yLabel={`${label} (${unit})`} items={[
    { type: 'hline', y: 0, color: 'line', dashed: false, width: 1 },
    { type: 'fn', f, domain: [0, T2], color }, { type: 'vline', x: t % T2, color: 'ink' }, { type: 'point', x: t % T2, y: f(t % T2), color }]} ariaLabel={`${label}–zaman grafiği`} /></div>;
}

function springRow(y, x, k, extra = []) {
  return [{ type: 'segment', from: [WALL, y - 0.05], to: [WALL, y + 0.35], color: 'black', width: 3 },
    { type: 'poly', points: springPoints([WALL, y + 0.125], [x - 0.15, y + 0.125], 12, 0.05), color: 'navy', width: 1.8 },
    ...block({ x: x - 0.15, y, w: 0.3, h: 0.25, label: k }), ...extra];
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const g0 = PLANETS[s.gp][1];
  const geff = Math.max(0.5, g0 + s.acc);
  const keq = s.bag === 'seri' ? (s.k1 * s.k2) / (s.k1 + s.k2) : s.bag === 'paralel' ? s.k1 + s.k2 : s.k1;
  const Tp = s.mode === 'yay' ? 2 * Math.PI * Math.sqrt(s.m / s.k) : s.mode === 'sarkac' ? 2 * Math.PI * Math.sqrt(s.L / geff) : s.mode === 'cember' ? s.Tc : 2 * Math.PI * Math.sqrt(s.m / keq);
  const span = s.mode === 'baglama' ? 8 : 2 * Tp;
  const clock = useClock(span, [s.mode, s.m, s.k, s.L, s.gp, s.acc, s.Tc, s.k1, s.k2, s.bag], s.slow ? 0.25 : 1, true);
  const [t] = clock;
  const w = (2 * Math.PI) / Tp;
  const top = <PlayBar clock={clock} T={span} label="▶ Salındır"><Toggle label="Ağır çekim (¼)" checked={s.slow} onChange={(slow) => set({ slow })} /></PlayBar>;
  let visual; let side;
  if (s.mode === 'yay') {
    const x = s.A * Math.cos(w * t); const v = -s.A * w * Math.sin(w * t); const a = -w * w * x;
    const vmax = s.A * w; const amax = w * w * s.A;
    const scene = [...ground(-1.5, 0.9), { type: 'vline', x: 0, color: 'line' }, { type: 'text', x: 0, y: -0.12, text: 'denge', color: 'ink', anchor: 'middle', dy: 10 },
      { type: 'text', x: -s.A, y: -0.12, text: '−A', color: 'ink', anchor: 'middle', dy: 10 }, { type: 'text', x: s.A, y: -0.12, text: '+A', color: 'ink', anchor: 'middle', dy: 10 },
      ...springRow(0, x, 'm'), ...force([x, 0.34], [(0.45 * v) / vmax, 0], 1, 'blue', 'v'), ...force([x, 0.46], [(0.45 * a) / amax, 0], 1, 'red', 'a, F')];
    const KE = 0.5 * s.m * v * v; const PE = 0.5 * s.k * x * x;
    visual = <div className="kit-stack">
      <div><Plot x={[-1.6, 0.9]} y={[-0.25, 0.6]} equal axes={false} items={scene} ariaLabel="Yatay yay sarkacı" /></div>
      {graph('x', (tt) => s.A * Math.cos(w * tt), 2 * Tp, t, s.A, 'navy', 'm')}
      {graph('v', (tt) => -vmax * Math.sin(w * tt), 2 * Tp, t, vmax, 'blue', 'm/s')}
      {graph('a', (tt) => -amax * Math.cos(w * tt), 2 * Tp, t, amax, 'red', 'm/s²')}
    </div>;
    side = <>
      <Panel title="Sarkaç">
        <Slider label="Kütle" value={s.m} min={0.5} max={4} step={0.5} unit="kg" onChange={(m) => set({ m })} />
        <Slider label="Yay sabiti" value={s.k} min={20} max={200} step={10} unit="N/m" onChange={(k) => set({ k })} />
        <Slider label="Genlik" value={s.A} min={0.1} max={0.5} step={0.05} unit="m" onChange={(A) => set({ A })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['Periyot T = 2π√(m/k)', `${fmt(Tp, 3)} s`, 'ok'], ['Anlık x, v, a', `${fmt(x, 2)} m · ${fmt(v, 2)} m/s · ${fmt(a, 2)} m/s²`], ['v_max = ωA', `${fmt(vmax, 2)} m/s (dengede)`], ['a_max = ω²A', `${fmt(amax, 2)} m/s² (uçlarda)`]]} />
      <Bars title="Enerji" items={[['Kinetik', KE, 'blue'], ['Yay potansiyel', PE, 'green'], ['Toplam', KE + PE, 'navy']]} unit="J" max={0.5 * s.k * s.A * s.A} digits={2} />
      <Steps title="Kural" lines={['Geri çağırıcı kuvvet F = −kx: uzanımla doğru orantılı ve her zaman dengeye doğru. İvme de a = −ω²x.', 'Uçlarda (x = ±A) hız sıfır, ivme ve kuvvet en büyük; dengede hız en büyük, ivme sıfır.', 'Periyot yalnız m ve k\'ye bağlıdır; genliği değiştir, T değişmez.']} />
    </>;
  } else if (s.mode === 'cember') {
    const ph = w * t; const P = [Math.cos(ph), Math.sin(ph)];
    const circle = [{ type: 'circle', cx: 0, cy: 0, r: 1, color: 'line', width: 1.4 }, { type: 'segment', from: [-1.3, 0], to: [1.3, 0], color: 'black', width: 1.6 },
      { type: 'segment', from: [0, 0], to: P, color: 'line', width: 1.2 }, { type: 'segment', from: P, to: [P[0], 0], color: 'line', width: 1.2 },
      ...force(P, [-0.55 * Math.sin(ph), 0.55 * Math.cos(ph)], 1, 'blue', 'ωA'), ...force(P, [-0.45 * P[0], -0.45 * P[1]], 1, 'red', 'ω²A'),
      ...force([P[0], 0], [-0.55 * Math.sin(ph), 0], 1, 'blue'), ...force([P[0], 0], [-0.45 * P[0], 0], 1, 'red'),
      { type: 'point', x: P[0], y: P[1], color: 'navy', r: 6, label: 'P' }, { type: 'point', x: P[0], y: 0, color: 'warn', r: 7, label: 'Q', dy: 18 }];
    const xt = [{ type: 'hline', y: 0, color: 'line', dashed: false, width: 1 }, { type: 'fn', f: (tt) => Math.cos(w * tt), domain: [0, 2 * Tp], color: 'warn' }, { type: 'vline', x: t, color: 'ink' }, { type: 'point', x: t, y: P[0], color: 'warn' }];
    visual = <div className="kit-pair">
      <div><Plot x={[-1.4, 1.4]} y={[-1.4, 1.4]} equal axes={false} items={circle} ariaLabel="Referans çemberi ve izdüşüm" /></div>
      <div><Plot x={[0, 2 * Tp]} y={[-1.25, 1.25]} xLabel="t (s)" yLabel="x (A)" items={xt} ariaLabel="İzdüşümün konum–zaman grafiği" /></div>
    </div>;
    side = <>
      <Panel title="Çembersel hareket"><Slider label="Periyot" value={s.Tc} min={1} max={4} step={0.5} unit="s" onChange={(Tc) => set({ Tc })} /></Panel>
      <Readouts title="İzdüşüm Q (A = 1 birim)" items={[['Açısal hız ω = 2π/T', `${fmt(w, 2)} rad/s`], ['x = A cos ωt', `${fmt(P[0], 2)}A`, 'ok'], ['v = −ωA sin ωt', `${fmt(-w * Math.sin(ph), 2)}A/s`], ['a = −ω²x', `${fmt(-w * w * P[0], 2)}A/s²`]]} />
      <Steps title="Kural" lines={['Düzgün çembersel hareket yapan P noktasının çap üzerindeki gölgesi Q basit harmonik hareket yapar.', 'P\'nin hızı ωA, ivmesi ω²A; Q\'nun hız ve ivmesi bunların yatay bileşenleridir. Bu yüzden v_max = ωA ve a_max = ω²A.', 'Q dengedeyken (P en üstte) hız en büyük, ivme sıfır; Q uçtayken hız sıfır, ivme en büyük.']} />
    </>;
  } else if (s.mode === 'sarkac') {
    const th0 = rad(s.th0); const th = th0 * Math.cos(w * t);
    const bob = [s.L * Math.sin(th), -s.L * Math.cos(th)];
    const arc = Array.from({ length: 41 }, (_, k) => { const a = -th0 + (2 * th0 * k) / 40; return [s.L * Math.sin(a), -s.L * Math.cos(a)]; });
    const tang = [-Math.cos(th), -Math.sin(th)];
    const scene = [{ type: 'segment', from: [-0.6, 0], to: [0.6, 0], color: 'black', width: 3 }, { type: 'segment', from: [0, 0], to: [0, -s.L - 0.2], color: 'line', width: 1, dashed: true },
      { type: 'poly', points: arc, color: 'line', width: 1.2, dashed: true }, { type: 'segment', from: [0, 0], to: bob, color: 'ink', width: 1.6 },
      ...force(bob, [0, -0.7], 1, 'navy', 'mg'), ...force(bob, tang.map((c) => c * 0.7 * Math.sin(th)), 1, 'red', 'mg sin θ'),
      { type: 'circle', cx: bob[0], cy: bob[1], r: 0.08 + 0.04 * s.m, color: 'blue', fill: 'blue', fillOpacity: 0.6 }];
    visual = <div className="kit-stack">
      <div><Plot x={[-2.2, 2.2]} y={[-4.5, 0.3]} equal axes={false} height={320} items={scene} ariaLabel="Basit sarkaç" /></div>
      {graph('θ', (tt) => s.th0 * Math.cos(w * tt), 2 * Tp, t, s.th0, 'navy', '°')}
    </div>;
    const h = s.L * (1 - Math.cos(th)); const hmax = s.L * (1 - Math.cos(th0));
    side = <>
      <Panel title="Sarkaç">
        <Slider label="İp uzunluğu" value={s.L} min={0.25} max={4} step={0.25} unit="m" onChange={(L) => set({ L })} />
        <Slider label="Kütle (periyodu değiştirmez)" value={s.m} min={0.5} max={4} step={0.5} unit="kg" onChange={(m) => set({ m })} />
        <Slider label="Başlangıç açısı (küçük açı)" value={s.th0} min={4} max={16} step={2} unit="°" onChange={(th0) => set({ th0 })} />
        <Choice options={Object.entries(PLANETS).map(([value, [label]]) => ({ value, label }))} value={s.gp} onChange={(gp) => set({ gp })} />
        <Slider label="Asansör ivmesi (yukarı +)" value={s.acc} min={-5} max={5} step={1} unit="m/s²" onChange={(acc) => set({ acc })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['Etkin çekim ivmesi', `g + a = ${fmt(geff, 1)} m/s²`], ['T = 2π√(L/g)', `${fmt(Tp, 3)} s`, 'ok'], ['Saniyelik sarkaç (T = 2 s) için L', `g/π² = ${fmt(geff / (Math.PI * Math.PI), 2)} m`]]} />
      <Bars title="Enerji (en alt nokta sıfır)" items={[['Potansiyel', s.m * geff * h, 'green'], ['Kinetik', s.m * geff * (hmax - h), 'blue']]} unit="J" max={s.m * geff * hmax || 1} digits={3} />
      <Steps title="Kural" lines={['Geri çağırıcı kuvvet ağırlığın yola teğet bileşenidir: mg sin θ ≈ mg·x/L. Küçük açıda bu BHH\'dir.', 'T = 2π√(L/g): kütleye ve (küçük) genliğe bağlı değil; boy 4 katına çıkarsa T 2 katına çıkar.', 'Yukarı doğru hızlanan (ya da aşağı doğru yavaşlayan) asansörde etkin g büyür, sarkaç hızlanır; serbest düşmede sarkaç salınmaz.']} />
    </>;
  } else {
    const w1 = Math.sqrt(s.k1 / s.m); const wc = Math.sqrt(keq / s.m); const A = 0.3;
    const x1 = A * Math.cos(w1 * t); const xc = A * Math.cos(wc * t);
    let combo;
    if (s.bag === 'seri') {
      const xj = -0.775 + (xc * s.k2) / (s.k1 + s.k2);
      combo = [{ type: 'segment', from: [WALL, -0.05], to: [WALL, 0.35], color: 'black', width: 3 },
        { type: 'poly', points: springPoints([WALL, 0.125], [xj, 0.125], 7, 0.05), color: 'navy', width: 1.8 }, { type: 'poly', points: springPoints([xj, 0.125], [xc - 0.15, 0.125], 7, 0.05), color: 'green', width: 1.8 },
        { type: 'point', x: xj, y: 0.125, color: 'ink', r: 3 }, ...block({ x: xc - 0.15, y: 0, w: 0.3, h: 0.25, label: 'm' })];
    } else if (s.bag === 'paralel') {
      combo = [{ type: 'segment', from: [WALL, -0.05], to: [WALL, 0.35], color: 'black', width: 3 },
        { type: 'poly', points: springPoints([WALL, 0.06], [xc - 0.15, 0.06], 12, 0.035), color: 'navy', width: 1.8 }, { type: 'poly', points: springPoints([WALL, 0.19], [xc - 0.15, 0.19], 12, 0.035), color: 'green', width: 1.8 },
        ...block({ x: xc - 0.15, y: 0, w: 0.3, h: 0.25, label: 'm' })];
    } else combo = springRow(0, xc, 'm');
    const scene = [...ground(-1.5, 0.9, 0.8), ...springRow(0.8, x1, 'm'), { type: 'text', x: 0.55, y: 0.92, text: `k₁ (T = ${fmt(2 * Math.PI / w1, 2)} s)`, color: 'ink' },
      ...ground(-1.5, 0.9, 0), ...combo, { type: 'text', x: 0.55, y: 0.12, text: `k_eş (T = ${fmt(2 * Math.PI / wc, 2)} s)`, color: 'ink' }, { type: 'vline', x: 0, color: 'line' }];
    visual = <Plot x={[-1.6, 1.6]} y={[-0.2, 1.25]} equal axes={false} items={scene} ariaLabel="Tek yay ve bağlı yaylarla salınım karşılaştırması" />;
    side = <>
      <Panel title="Yaylar">
        <Choice options={[{ value: 'seri', label: 'Seri (uç uca)' }, { value: 'paralel', label: 'Paralel (yan yana)' }, { value: 'tek', label: 'Tek yay' }]} value={s.bag} onChange={(bag) => set({ bag })} />
        <Slider label="k₁ (mavi)" value={s.k1} min={20} max={160} step={20} unit="N/m" onChange={(k1) => set({ k1 })} />
        <Slider label="k₂ (yeşil)" value={s.k2} min={20} max={160} step={20} unit="N/m" onChange={(k2) => set({ k2 })} />
        <Slider label="Kütle" value={s.m} min={0.5} max={4} step={0.5} unit="kg" onChange={(m) => set({ m })} />
      </Panel>
      <Readouts title="Eşdeğer yay" items={[['Bağlantı', s.bag === 'seri' ? '1/k = 1/k₁ + 1/k₂' : s.bag === 'paralel' ? 'k = k₁ + k₂' : 'k = k₁'], ['k_eş', `${fmt(keq, 1)} N/m`, 'ok'], ['T_eş / T₁', `√(k₁/k_eş) = ${fmt(Math.sqrt(s.k1 / keq), 3)}`]]} />
      <Steps title="Kural" lines={['Seri bağlı yaylarda kuvvet aynı, uzamalar toplanır: yay yumuşar, periyot büyür. Eşit iki yay: k/2, T·√2.', 'Paralel bağlı yaylarda uzama aynı, kuvvetler toplanır: yay sertleşir, periyot küçülür. Eşit iki yay: 2k, T/√2.', 'Bir yayı ikiye kesmek her parçanın sabitini 2 katına çıkarır.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'yay', m: 1, k: 40, A: 0.3, slow: false, L: 1, th0: 10, gp: 'dunya', acc: 0, Tc: 2, k1: 40, k2: 40, bag: 'seri' };

export default {
  Lab,
  initial,
  focus: [{ mode: 'yay' }, { mode: 'sarkac' }],
  intro: 'Yay sarkacını salındır; konum, hız ve ivme grafikleri cisimle birlikte aksın. Referans çemberinde BHH\'nin düzgün çembersel hareketin gölgesi olduğunu gör. Sarkacın boyunu, gezegeni ve asansör ivmesini değiştir; yayları seri ve paralel bağla.',
  lesson: [
    { id: 'geri', t: 0, title: 'Geri çağırıcı kuvvet', context: 'Salıncak, gitar teli, araba süspansiyonu: hepsi dengeye geri çekilir.',
      say: 'Cisim dengeden x kadar uzaklaşınca yay F = −kx ile geri çeker. Kuvvet ve ivme uzanımla orantılı ve dengeye yönelik. Uçlarda cisim durur, ivme en büyüktür; dengeden geçerken hız en büyük, ivme sıfırdır.',
      setup: { mode: 'yay', m: 1, k: 40, A: 0.3, slow: true }, look: '▶ Salındır: kırmızı ok uçlarda en uzun, dengede yok; mavi ok tersine.',
      ask: { q: 'BHH yapan cisim denge konumundan geçerken hangisi en büyüktür?', choices: ['İvme', 'Hız', 'Geri çağırıcı kuvvet'], answer: 1, why: 'Dengede x = 0: kuvvet ve ivme sıfır, hız ωA.' },
      rule: 'F = −kx, a = −ω²x.' },
    { id: 'referans', t: 0, title: 'BHH bir çember gölgesidir', say: 'Düzgün çembersel hareket yapan noktanın çap üzerindeki izdüşümü BHH yapar. Çember noktasının hızı ωA, ivmesi ω²A olduğundan izdüşümün en büyük hızı ve ivmesi de bunlardır.',
      setup: { mode: 'cember', Tc: 2 }, look: 'Q dengedeyken mavi yatay ok en uzun; Q uçtayken kırmızı ok en uzun.',
      ask: { q: 'Genliği 0,2 m, açısal frekansı 10 rad/s olan BHH\'nin en büyük ivmesi kaç m/s²\'dir?', choices: ['2', '20', '200'], answer: 1, why: 'ω²A = 100·0,2 = 20.' },
      rule: 'v_max = ωA, a_max = ω²A.' },
    { id: 'yay-periyot', t: 1, title: 'Yay sarkacının periyodu', say: 'T = 2π√(m/k). Ağır cisim yavaş, sert yay hızlı salınır. Genlik periyodu değiştirmez: büyük genlikte cisim daha uzun yol alır ama daha hızlı gider.',
      setup: { mode: 'yay', m: 1, k: 40, A: 0.2 }, look: 'Kütleyi 4 kg yap: T 2 katına çıkar. Genliği değiştir: T aynı.',
      ask: { q: 'Kütle 4 katına çıkarılırsa yay sarkacının periyodu ne olur?', choices: ['4 katı', '2 katı', 'Değişmez'], answer: 1, why: 'T ∝ √m.' },
      rule: 'T = 2π√(m/k).' },
    { id: 'sarkac', t: 1, title: 'Basit sarkacın periyodu', say: 'Küçük açılarda T = 2π√(L/g). Kütle sadeleşir; ip uzadıkça ya da g küçüldükçe sarkaç yavaşlar. Ay\'da sarkaçlı saat geri kalır.',
      setup: { mode: 'sarkac', L: 1, gp: 'dunya', acc: 0 }, look: 'Ay\'ı seç: T yaklaşık 2,5 katına çıkar. Kütleyi değiştir: T aynı.',
      ask: { q: 'İp uzunluğu 4 katına çıkarılan sarkacın periyodu ne olur?', choices: ['2 katı', '4 katı', 'Yarısı'], answer: 0, why: 'T ∝ √L.' },
      rule: 'T = 2π√(L/g); kütleden bağımsız.' },
    { id: 'asansor', t: 1, title: 'Asansörde sarkaç', say: 'Hızlanan asansörde cisme etkiyen etkin çekim g + a olur (a yukarı yönlü ivme). Yukarı hızlanırken T küçülür; aşağı hızlanırken T büyür; serbest düşmede (a = −g) sarkaç salınmaz.',
      setup: { mode: 'sarkac', L: 1, gp: 'dunya', acc: 5 }, look: 'a = +5: g_etkin = 15, T küçüldü.',
      ask: { q: 'Yukarı doğru yavaşlayan asansörde sarkacın periyodu nasıl değişir?', choices: ['Artar', 'Azalır', 'Değişmez'], answer: 0, why: 'Yukarı giderken yavaşlama ivmesi aşağı yönlü: g_etkin = g − a.' },
      rule: 'g_etkin = g + a (a yukarı +).' },
    { id: 'baglama', t: 1, title: 'Yaylar seri ve paralel', say: 'Seri yaylar uç uca eklenir: kuvvet aynı, uzamalar toplanır, 1/k = 1/k₁ + 1/k₂. Paralel yaylar yan yana: uzama aynı, kuvvetler toplanır, k = k₁ + k₂.',
      setup: { mode: 'baglama', bag: 'paralel', k1: 40, k2: 40, m: 1 }, look: 'Paralel: alttaki blok daha hızlı salınıyor, T/√2.',
      ask: { q: 'Özdeş iki yay seri bağlanırsa periyot tek yaya göre kaç katına çıkar?', choices: ['2', '√2', '1/√2'], answer: 1, why: 'k_eş = k/2 → T ∝ 1/√k → √2.' },
      rule: 'Seri 1/k toplanır; paralel k toplanır.' },
  ],
  questions: [
    q({ id: 'max', t: 0, exam: 'AYT', title: 'En büyük hız ve ivme', topic: 'Basit Harmonik Hareket Kavramları',
      stem: 'Genliği 0,1 m olan basit harmonik hareketin periyodu π/5 s\'dir.\nCismin en büyük hızı kaç m/s, en büyük ivmesi kaç m/s²\'dir?',
      choices: { A: '0,5 ve 5', B: '1 ve 10', C: '1 ve 100', D: '10 ve 10', E: '2 ve 20' }, answer: 'B',
      setup: { mode: 'cember', Tc: 1 }, build: 'Referans çemberi.', look: 'v_max = ωA, a_max = ω²A.',
      explanation: 'ω = 2π/T = 10 rad/s. v_max = ωA = 1 m/s. a_max = ω²A = 100·0,1 = 10 m/s².', rule: 'Önce ω\'yı bul.' }),
    q({ id: 'yargi', t: 0, exam: 'AYT', title: 'BHH yargıları', topic: 'Basit Harmonik Hareket Kavramları',
      stem: 'Yatay sürtünmesiz düzlemde yay sarkacı basit harmonik hareket yapıyor.\nI. Denge konumunda cismin hızı en büyüktür.\nII. Uç noktalarda ivme sıfırdır.\nIII. Geri çağırıcı kuvvet, uzanımla doğru orantılıdır.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'I ve III', E: 'I, II ve III' }, answer: 'D',
      setup: { mode: 'yay', m: 1, k: 40, A: 0.3, slow: true }, build: 'Yay sarkacı: ağır çekim.', look: 'Uçlarda kırmızı ok en uzun.',
      explanation: 'Dengede hız en büyük (I doğru). Uçlarda ivme en büyük, sıfır değil (II yanlış). F = −kx (III doğru).', rule: 'Uç: v = 0, a max.' }),
    q({ id: 'yay', t: 1, exam: 'AYT', title: 'Yay sarkaçlarının periyotları', topic: 'Basit Sarkaç ve Yay Sarkacı',
      stem: 'Kütlesi m olan cisim yay sabiti k olan yayla T periyotlu salınım yapıyor.\nKütlesi 2m olan cisim yay sabiti k/2 olan yayla salınırsa periyot kaç T olur?',
      choices: { A: '1/2', B: '1', C: '√2', D: '2', E: '4' }, answer: 'D',
      setup: { mode: 'yay', m: 2, k: 20, A: 0.2 }, build: 'Yay sarkacı: m = 2, k = 20.', look: 'T = 2π√(m/k).',
      explanation: 'T ∝ √(m/k): √(2m/(k/2)) = √(4m/k) → 2T.', rule: 'Oranla çöz.' }),
    q({ id: 'ay', t: 1, exam: 'AYT', title: 'Ay\'da sarkaç', topic: 'Basit Sarkaç ve Yay Sarkacı',
      stem: 'Dünya\'da periyodu T olan basit sarkaç, çekim ivmesi Dünya\'nınkinin 1/4\'ü olan bir gezegene götürülüyor.\nAynı periyodu elde etmek için ipin boyu kaç katına getirilmelidir?',
      choices: { A: '1/4', B: '1/2', C: '1', D: '2', E: '4' }, answer: 'A',
      setup: { mode: 'sarkac', L: 1, gp: 'ay', acc: 0 }, build: 'Basit sarkaç: g küçük.', look: 'T = 2π√(L/g).',
      explanation: 'T sabitse L/g sabit: g dörtte birine inerse L de dörtte birine inmeli.', rule: 'T ∝ √(L/g).' }),
    q({ id: 'asansor', t: 1, exam: 'AYT', title: 'Asansörde sarkaç', topic: 'Basit Sarkaç ve Yay Sarkacı',
      stem: 'Duran asansörde periyodu T olan basit sarkaç, yukarı doğru g/3 büyüklüğünde ivmeyle hızlanan asansörde salınıyor.\nYeni periyot kaç T\'dir?',
      choices: { A: '√3/2', B: '3/4', C: '1', D: '2/√3', E: '4/3' }, answer: 'A',
      setup: { mode: 'sarkac', L: 1, gp: 'dunya', acc: 3 }, build: 'Basit sarkaç: asansör +3.', look: 'g_etkin büyür, T küçülür.',
      explanation: 'g_etkin = g + g/3 = 4g/3. T\' = T·√(g/g_etkin) = T·√(3/4) = (√3/2)T.', rule: 'g_etkin = g + a.' }),
    q({ id: 'seri', t: 1, exam: 'AYT', title: 'Seri yaylar', topic: 'Basit Sarkaç ve Yay Sarkacı',
      stem: 'Yay sabitleri k olan özdeş iki yay uç uca bağlanıp ucuna m kütleli cisim asılıyor.\nTek yayla periyot T ise bu düzenekte periyot kaç T olur?',
      choices: { A: '1/2', B: '1/√2', C: '1', D: '√2', E: '2' }, answer: 'D',
      setup: { mode: 'baglama', bag: 'seri', k1: 40, k2: 40, m: 1 }, build: 'Yaylar: seri, eşit.', look: 'T_eş/T₁ = 1,414.',
      explanation: 'Seri: k_eş = k/2. T ∝ 1/√k → √2·T.', rule: 'Seri yumuşatır, paralel sertleştirir.' }),
  ],
  tips: [
    { title: 'Uç ve denge', see: '"denge konumunda", "uç noktada"', look: 'Yay sarkacı: ağır çekim.', rule: 'Dengede v max, a = 0; uçta v = 0, a max.', trap: 'Uçta ivmeyi sıfır sanmak.' },
    { title: 'ω ile başla', see: '"genlik", "periyot", "en büyük hız"', look: 'Referans çemberi.', rule: 'ω = 2π/T; v_max = ωA; a_max = ω²A.' },
    { title: 'Periyot neye bağlı?', see: '"kütle", "boy", "genlik", "gezegen"', look: 'Sarkaç ve yay modları.', rule: 'Yay: √(m/k). Sarkaç: √(L/g). Genlik ikisini de değiştirmez.', trap: 'Sarkaçta kütleyi, yayda g\'yi hesaba katmak.' },
    { title: 'Asansör', see: '"ivmeli asansörde sarkaç"', look: 'Asansör ivmesi.', rule: 'g_etkin = g + a (yukarı +).' },
  ],
};
