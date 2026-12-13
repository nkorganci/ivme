import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { Bars, PlayBar, fmt, q, useClock } from '../labkit.jsx';

const MODES = [{ value: 'levha', label: 'Levhalı sığaç' }, { value: 'baglama', label: 'Seri ve paralel' }, { value: 'sarj', label: 'Yüklenme ve boşalma' }];
const wire = (from, to) => ({ type: 'segment', from, to, color: 'ink', width: 1.6 });

/** Tel üzerindeki sığaç sembolü; yatay telde dikey levhalar, dikey telde yatay levhalar. */
function cap(x, y, vertical, label) {
  const g = 0.12; const h = 0.45;
  return vertical
    ? [{ type: 'segment', from: [x - h, y + g], to: [x + h, y + g], color: 'navy', width: 3 }, { type: 'segment', from: [x - h, y - g], to: [x + h, y - g], color: 'navy', width: 3 }, { type: 'text', x: x + h, y, text: label, color: 'navy', dx: 6, dy: 5 }]
    : [{ type: 'segment', from: [x - g, y - h], to: [x - g, y + h], color: 'navy', width: 3 }, { type: 'segment', from: [x + g, y - h], to: [x + g, y + h], color: 'navy', width: 3 }, { type: 'text', x, y: y + h, text: label, color: 'navy', anchor: 'middle', dy: -6 }];
}
function cellV(x, y) {
  return [{ type: 'segment', from: [x - 0.45, y + 0.12], to: [x + 0.45, y + 0.12], color: 'black', width: 2 }, { type: 'segment', from: [x - 0.22, y - 0.12], to: [x + 0.22, y - 0.12], color: 'black', width: 5 },
    { type: 'text', x: x - 0.45, y: y + 0.12, text: '+', color: 'red', anchor: 'end', dx: -4 }];
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const tau = s.Rk * s.Cu * 1e-3; // kΩ · μF = ms → s
  const clock = useClock(5 * tau, [s.mode, s.Rk, s.Cu, s.dir], Math.max(0.2, tau));
  const [t] = clock;
  let visual; let side; let top = null;
  if (s.mode === 'levha') {
    const C = (s.k * s.A) / s.d;
    const Q = s.bat ? C : 1; const V = s.bat ? 1 : 1 / C; const E = V / s.d; const U = Q * V; // (½QV)/(½Q₀V₀)
    const half = 0.6 * s.d; const h = 1.2 * s.A;
    const items = [{ type: 'rect', x: -half - 0.12, y: -h, w: 0.12, h: 2 * h, color: 'red', opacity: 0.7 }, { type: 'rect', x: half, y: -h, w: 0.12, h: 2 * h, color: 'blue', opacity: 0.7 }];
    if (s.k > 1) items.push({ type: 'rect', x: -half, y: -h, w: 2 * half, h: 2 * h, color: 'var(--chart-purple)', opacity: 0.08 + 0.05 * s.k }, { type: 'text', x: 0, y: -h, text: `yalıtkan κ = ${fmt(s.k, 0)}`, color: 'ink', anchor: 'middle', dy: 16 });
    const nq = Math.min(24, Math.round(8 * Q));
    for (let i = 0; i < nq; i += 1) {
      const y = -h + ((i + 0.5) * 2 * h) / nq;
      items.push({ type: 'text', x: -half - 0.32, y, text: '+', color: 'red', anchor: 'middle', dy: 5 }, { type: 'text', x: half + 0.32, y, text: '−', color: 'blue', anchor: 'middle', dy: 5 });
    }
    const nl = Math.max(1, Math.min(18, Math.round(3 * E * h)));
    for (let i = 0; i < nl; i += 1) { const y = -h + ((i + 0.5) * 2 * h) / nl; items.push({ type: 'arrow', from: [-half + 0.05, y], to: [half - 0.05, y], color: 'var(--chart-slate)', width: 1, head: 6 }); }
    items.push(wire([-half - 0.06, h], [-half - 0.06, 3.1]), wire([half + 0.06, h], [half + 0.06, 3.1]));
    if (s.bat) items.push(wire([-half - 0.06, 3.1], [-0.6, 3.1]), wire([half + 0.06, 3.1], [0.6, 3.1]), { type: 'segment', from: [-0.12, 2.65], to: [-0.12, 3.55], color: 'black', width: 2 }, { type: 'segment', from: [0.12, 2.85], to: [0.12, 3.35], color: 'black', width: 5 }, wire([-0.6, 3.1], [-0.12, 3.1]), wire([0.12, 3.1], [0.6, 3.1]), { type: 'text', x: 0, y: 3.55, text: 'pil bağlı: V sabit', color: 'ink', anchor: 'middle', dy: -6 });
    else items.push({ type: 'text', x: 0, y: 3.1, text: 'pil ayrıldı: Q sabit', color: 'ink', anchor: 'middle', dy: 5 });
    visual = <Plot x={[-3.4, 3.4]} y={[-3, 3.9]} equal axes={false} items={items} ariaLabel="Paralel levhalı sığaç" />;
    side = <>
      <Panel title="Sığaç (başlangıç: A = 1, d = 1, κ = 1, pille V'ye yüklendi)">
        <Choice options={[{ value: true, label: 'Pil bağlı' }, { value: false, label: 'Pil ayrıldı' }]} value={s.bat} onChange={(bat) => set({ bat })} />
        <Slider label="Levha alanı A" value={s.A} min={0.5} max={2} step={0.25} unit="×" onChange={(A) => set({ A })} />
        <Slider label="Levha aralığı d" value={s.d} min={0.5} max={3} step={0.25} unit="×" onChange={(d) => set({ d })} />
        <Slider label="Yalıtkan katsayısı κ" value={s.k} min={1} max={5} step={1} onChange={(k) => set({ k })} />
      </Panel>
      <Bars title="Başlangıca göre (1 = başlangıç)" items={[['Sığa C', C, 'navy'], ['Yük Q', Q, 'red'], ['Gerilim V', V, 'green'], ['Alan E', E, 'var(--chart-slate)'], ['Enerji U', U, 'warn']]} max={Math.max(2, C, Q, V, E, U)} unit="×" digits={2} />
      <Steps title="Kural" lines={['C = εA/d: sığa yalnız geometriye ve yalıtkana bağlıdır; Q ya da V\'ye bağlı değildir.', 'Pil bağlıyken V sabit: C değişince Q = CV değişir, E = V/d.', 'Pil ayrılmışken Q sabit: C azalınca V = Q/C artar. Levhalar arası uzaklık değişse de E değişmez (yük yoğunluğu aynı). Enerji U = ½QV = Q²/2C.']} />
    </>;
  } else if (s.mode === 'baglama') {
    const [C1, C2, C3] = [s.c1, s.c2, s.c3]; const V = s.Vb;
    let Ceq; let Qs; let Vs;
    if (s.bag === 'seri') { Ceq = 1 / (1 / C1 + 1 / C2 + 1 / C3); const Qx = Ceq * V; Qs = [Qx, Qx, Qx]; Vs = [Qx / C1, Qx / C2, Qx / C3]; }
    else if (s.bag === 'paralel') { Ceq = C1 + C2 + C3; Vs = [V, V, V]; Qs = [C1 * V, C2 * V, C3 * V]; }
    else { const C23 = C2 + C3; Ceq = (C1 * C23) / (C1 + C23); const Q1 = Ceq * V; const V1 = Q1 / C1; const V23 = V - V1; Qs = [Q1, C2 * V23, C3 * V23]; Vs = [V1, V23, V23]; }
    const items = [wire([-4, -1], [-4, 0.38]), wire([-4, 0.62], [-4, 2]), ...cellV(-4, 0.5), { type: 'text', x: -3.4, y: 0.5, text: `${fmt(V, 0)} V`, color: 'ink' }];
    const lab = (i) => `C${i + 1} = ${fmt([C1, C2, C3][i], 0)} μF`;
    if (s.bag === 'seri') {
      items.push(wire([-4, 2], [-2.12, 2]), wire([-1.88, 2], [-0.12, 2]), wire([0.12, 2], [1.88, 2]), wire([2.12, 2], [4, 2]), wire([4, 2], [4, -1]), wire([4, -1], [-4, -1]), ...cap(-2, 2, false, lab(0)), ...cap(0, 2, false, lab(1)), ...cap(2, 2, false, lab(2)));
    } else if (s.bag === 'paralel') {
      items.push(wire([-4, 2], [3, 2]), wire([-4, -1], [3, -1]));
      [-1.5, 0.75, 3].forEach((x, i) => items.push(wire([x, 2], [x, 0.62]), wire([x, 0.38], [x, -1]), ...cap(x, 0.5, true, lab(i))));
    } else {
      items.push(wire([-4, 2], [-2.62, 2]), wire([-2.38, 2], [0.75, 2]), wire([0.75, 2], [3, 2]), wire([-4, -1], [3, -1]), ...cap(-2.5, 2, false, lab(0)));
      [0.75, 3].forEach((x, i) => items.push(wire([x, 2], [x, 0.62]), wire([x, 0.38], [x, -1]), ...cap(x, 0.5, true, lab(i + 1))));
    }
    visual = <Plot x={[-5, 5.2]} y={[-1.6, 3]} equal axes={false} items={items} ariaLabel="Sığaç devresi" />;
    side = <>
      <Panel title="Sığaçlar">
        <Choice options={[{ value: 'seri', label: 'Seri' }, { value: 'paralel', label: 'Paralel' }, { value: 'karisik', label: 'C1 + (C2 ∥ C3)' }]} value={s.bag} onChange={(bag) => set({ bag })} />
        <Slider label="C1" value={s.c1} min={1} max={12} step={1} unit="μF" onChange={(c1) => set({ c1 })} />
        <Slider label="C2" value={s.c2} min={1} max={12} step={1} unit="μF" onChange={(c2) => set({ c2 })} />
        <Slider label="C3" value={s.c3} min={1} max={12} step={1} unit="μF" onChange={(c3) => set({ c3 })} />
        <Slider label="Üreteç" value={s.Vb} min={6} max={24} step={6} unit="V" onChange={(Vb) => set({ Vb })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['C_eş', `${fmt(Ceq, 3)} μF`, 'ok'], ...[0, 1, 2].map((i) => [`C${i + 1}`, `Q = ${fmt(Qs[i], 2)} μC · V = ${fmt(Vs[i], 2)} V · U = ${fmt(0.5 * Qs[i] * Vs[i], 1)} μJ`]), ['Toplam enerji ½C_eşV²', `${fmt(0.5 * Ceq * V * V, 1)} μJ`]]} />
      <Steps title="Kural" lines={['Seri sığaçlarda yük ortaktır: 1/C_eş = 1/C₁ + 1/C₂ + …; küçük sığaç büyük gerilim alır.', 'Paralel sığaçlarda gerilim ortaktır: C_eş = C₁ + C₂ + …; büyük sığaç büyük yük alır.', 'Bağlama kuralları dirençlerin tersidir: sığaçta paralel toplanır, seri ters toplanır.']} />
    </>;
  } else {
    top = <PlayBar clock={clock} T={5 * tau} label={s.dir === 'sarj' ? '▶ Yükle' : '▶ Boşalt'} />;
    const f = (tt) => (s.dir === 'sarj' ? 1 - Math.exp(-tt / tau) : Math.exp(-tt / tau));
    const Qn = f(t); const In = Math.exp(-t / tau);
    const graphQ = [{ type: 'fn', f, domain: [0, 5 * tau], color: 'red' }, { type: 'vline', x: tau, color: 'line' }, { type: 'text', x: tau, y: 0.05, text: 'τ = RC', color: 'ink', dx: 4 }, { type: 'point', x: t, y: Qn, color: 'red' }];
    const graphI = [{ type: 'fn', f: (tt) => Math.exp(-tt / tau), domain: [0, 5 * tau], color: 'navy' }, { type: 'point', x: t, y: In, color: 'navy' }];
    visual = <div className="kit-pair">
      <div><Plot x={[0, 5 * tau]} y={[0, 1.1]} xLabel="t (s)" yLabel="q / Q_max" items={graphQ} ariaLabel="Yük–zaman grafiği" /></div>
      <div><Plot x={[0, 5 * tau]} y={[0, 1.1]} xLabel="t (s)" yLabel="I / I_max" items={graphI} ariaLabel="Akım–zaman grafiği" /></div>
    </div>;
    side = <>
      <Panel title="RC devresi (12 V)">
        <Choice options={[{ value: 'sarj', label: 'Yüklenme' }, { value: 'bosalma', label: 'Boşalma' }]} value={s.dir} onChange={(dir) => set({ dir })} />
        <Slider label="Direnç R" value={s.Rk} min={1} max={10} step={1} unit="kΩ" onChange={(Rk) => set({ Rk })} />
        <Slider label="Sığa C" value={s.Cu} min={100} max={1000} step={100} unit="μF" onChange={(Cu) => set({ Cu })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['Zaman sabiti τ = RC', `${fmt(tau, 2)} s`], ['Sığacın yükü', `${fmt(100 * Qn, 0)}% · ${fmt(12 * Qn * s.Cu, 0)} μC`, 'ok'], ['Akım', `${fmt((12 / s.Rk) * In, 2)} mA`], ['Sığaç gerilimi', `${fmt(12 * Qn, 2)} V`]]} />
      <Steps title="Kural" lines={['Yüklenme başında akım en büyüktür (I = V/R), sığaç doldukça akım azalır, sonunda sıfır olur.', 'Tam dolmuş sığaç doğru akım devresinde açık anahtar gibidir: koldan akım geçmez.', 'Bir zaman sabiti (τ = RC) sonunda yük yaklaşık %63\'e ulaşır; büyük R ya da C daha yavaş dolar.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'levha', bat: true, A: 1, d: 1, k: 1, bag: 'seri', c1: 3, c2: 6, c3: 6, Vb: 12, dir: 'sarj', Rk: 2, Cu: 500 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'levha' }],
  intro: 'Levha alanını, aralığını ve yalıtkanı değiştir; pil bağlıyken ve ayrılmışken sığa, yük, gerilim, alan ve enerjinin nasıl değiştiğini çubuklarla karşılaştır. Sığaçları seri ve paralel bağla; RC devresinde yüklenme ve boşalmayı izle.',
  lesson: [
    { id: 'sigac', t: 0, title: 'Sığa geometriye bağlıdır', context: 'Fotoğraf makinesinin flaşı, defibrilatör, klavye tuşları sığaçla çalışır.',
      say: 'Sığaç iki iletken levhadan oluşur ve yük depolar: Q = CV. Sığa C = εA/d; levha alanı büyüdükçe artar, levhalar uzaklaştıkça azalır, araya yalıtkan konunca κ katına çıkar.',
      setup: { mode: 'levha', bat: true, A: 1, d: 2, k: 1 }, look: 'd = 2: sığa yarıya indi, pil bağlı olduğu için yük de yarıya indi.',
      ask: { q: 'Levha alanı 2 katına, aralığı 4 katına çıkarılan sığacın sığası ne olur?', choices: ['Yarısı', '2 katı', '8 katı'], answer: 0, why: 'C ∝ A/d = 2/4.' },
      rule: 'C = εA/d.' },
    { id: 'bagli', t: 0, title: 'Pil bağlıyken: V sabit', say: 'Pil bağlıyken sığacın gerilimi pilinkine eşit kalır. Aralığı artırırsan C azalır, Q = CV azalır, E = V/d azalır, enerji ½CV² azalır.',
      setup: { mode: 'levha', bat: true, A: 1, d: 2, k: 1 }, look: 'Çubuklar: C, Q, E, U yarıya indi; V 1.',
      ask: { q: 'Pil bağlıyken araya κ = 3 yalıtkan konursa yük ne olur?', choices: ['3 katı', 'Değişmez', 'Üçte biri'], answer: 0, why: 'V sabit, C 3 kat → Q 3 kat.' },
      rule: 'Pil bağlı: V sabit.' },
    { id: 'ayrik', t: 0, title: 'Pil ayrılmışken: Q sabit', say: 'Yüklenen sığaç pilden ayrılırsa yükün gidecek yeri yoktur: Q sabit. Aralığı artırınca C azalır, V = Q/C artar. Alan E yük yoğunluğuna bağlı olduğundan değişmez. Levhaları ayırmak iş ister, bu iş enerjiyi artırır.',
      setup: { mode: 'levha', bat: false, A: 1, d: 2, k: 1 }, look: 'Q ve E 1, V ve U 2 katı.',
      ask: { q: 'Pilden ayrılmış sığaca κ = 2 yalıtkan konursa gerilim ne olur?', choices: ['2 katı', 'Yarısı', 'Değişmez'], answer: 1, why: 'Q sabit, C 2 kat → V yarı.' },
      rule: 'Pil ayrık: Q sabit.' },
    { id: 'baglama', t: 0, title: 'Seri ve paralel sığaçlar', say: 'Seri sığaçlarda yük ortak, gerilim sığa ile ters orantılı paylaşılır. Paralelde gerilim ortak, yük sığa ile orantılı paylaşılır. Kurallar dirençlerin tersidir.',
      setup: { mode: 'baglama', bag: 'seri', c1: 3, c2: 6, c3: 6, Vb: 12 }, look: 'Seri 3, 6, 6 μF: C_eş = 1,5 μF; Q = 18 μC; 3 μF\'lık 6 V alır.',
      ask: { q: '3 μF ve 6 μF seri bağlanırsa eşdeğer sığa kaç μF olur?', choices: ['2', '4,5', '9'], answer: 0, why: '3·6/(3 + 6) = 2.' },
      rule: 'Paralel toplanır, seri ters toplanır.' },
    { id: 'sarj', t: 0, title: 'Yüklenme ve boşalma', say: 'Sığaç direnç üzerinden yüklenirken akım başta büyüktür ve zamanla azalır. Tam dolan sığaçtan doğru akım geçmez.',
      setup: { mode: 'sarj', dir: 'sarj', Rk: 2, Cu: 500 }, look: '▶ Yükle: yük eğrisi doyuma gidiyor, akım sıfıra iniyor.',
      ask: { q: 'Uzun süre bağlı kalan doğru akım devresinde sığacın bulunduğu koldan geçen akım nedir?', choices: ['En büyük', 'Sıfır', 'V/R'], answer: 1, why: 'Dolu sığaç açık devre gibidir.' },
      rule: 'Dolu sığaç: akım 0.' },
  ],
  questions: [
    q({ id: 'bagli', t: 0, exam: 'AYT', title: 'Pil bağlıyken aralık artarsa', topic: 'Sığa Kavramı ve Sığaçlar',
      stem: 'Üretece bağlı paralel levhalı sığacın levhaları arasındaki uzaklık 2 katına çıkarılıyor.\nSığacın yükü Q, levhalar arasındaki elektrik alan E ve depolanan enerji U nasıl değişir?',
      choices: { A: 'Q, E, U yarıya iner', B: 'Q yarıya iner; E, U değişmez', C: 'Q değişmez; E yarıya, U 2 katına', D: 'Q, E değişmez; U 2 katına', E: 'Q 2 katına; E, U yarıya' }, answer: 'A',
      setup: { mode: 'levha', bat: true, A: 1, d: 2, k: 1 }, build: 'Levhalı sığaç: pil bağlı, d = 2.', look: 'Çubuklar.',
      explanation: 'V sabit. C = εA/d yarıya → Q = CV yarıya; E = V/d yarıya; U = ½CV² yarıya.', rule: 'Pil bağlı: V sabit.' }),
    q({ id: 'ayrik', t: 0, exam: 'AYT', title: 'Pil ayrıldıktan sonra', topic: 'Sığa Kavramı ve Sığaçlar',
      stem: 'Yüklenen paralel levhalı sığaç üreteçten ayrılıyor, sonra levhalar arasındaki uzaklık 2 katına çıkarılıyor.\nSığacın gerilimi V, elektrik alan E ve enerjisi U nasıl değişir?',
      choices: { A: 'V, E, U 2 katına', B: 'V 2 katına; E değişmez; U 2 katına', C: 'V yarıya; E değişmez; U yarıya', D: 'V değişmez; E yarıya; U yarıya', E: 'V 2 katına; E 2 katına; U değişmez' }, answer: 'B',
      setup: { mode: 'levha', bat: false, A: 1, d: 2, k: 1 }, build: 'Levhalı sığaç: pil ayrıldı, d = 2.', look: 'Q ve E 1.',
      explanation: 'Q sabit. C yarıya → V = Q/C 2 katına. E = V/d = 2V/2d değişmez. U = Q²/2C 2 katına.', rule: 'Pil ayrık: Q sabit, E aralıktan bağımsız.' }),
    q({ id: 'seri', t: 0, exam: 'AYT', title: 'Seri sığaçlar', topic: 'Sığa Kavramı ve Sığaçlar',
      stem: 'Sığaları 3 μF ve 6 μF olan iki sığaç seri bağlanarak 12 V\'luk üretece bağlanıyor.\n3 μF\'lık sığacın gerilimi kaç V\'tur?',
      choices: { A: '2', B: '4', C: '6', D: '8', E: '12' }, answer: 'D',
      setup: { mode: 'baglama', bag: 'seri', c1: 3, c2: 6, c3: 12, Vb: 12 }, build: 'Seri ve paralel: seri.', look: 'Gerilim paylaşımı.',
      explanation: 'C_eş = 2 μF; Q = 24 μC. V₁ = 24/3 = 8 V; V₂ = 24/6 = 4 V.', rule: 'Seride küçük sığaç büyük gerilim alır.' }),
    q({ id: 'paralel', t: 0, exam: 'AYT', title: 'Paralel sığaçlarda enerji', topic: 'Sığa Kavramı ve Sığaçlar',
      stem: 'Sığaları 2 μF ve 4 μF olan iki sığaç paralel bağlanarak 10 V\'luk üretece bağlanıyor.\nSığaçlarda depolanan toplam enerji kaç μJ\'dür?',
      choices: { A: '60', B: '120', C: '200', D: '300', E: '600' }, answer: 'D',
      setup: { mode: 'baglama', bag: 'paralel', c1: 2, c2: 4, c3: 1, Vb: 12 }, build: 'Seri ve paralel: paralel.', look: 'U = ½C_eşV².',
      explanation: 'C_eş = 6 μF. U = ½·6·10² = 300 μJ.', rule: 'Paralelde C toplanır.' }),
    q({ id: 'yalitkan', t: 0, exam: 'AYT', title: 'Yalıtkan eklemek', topic: 'Sığa Kavramı ve Sığaçlar',
      stem: 'Yüklenip üreteçten ayrılmış sığacın levhaları arasına dielektrik katsayısı 2 olan yalıtkan yerleştiriliyor.\nSığacın gerilimi ve enerjisi nasıl değişir?',
      choices: { A: 'İkisi de 2 katına', B: 'İkisi de yarıya', C: 'Gerilim yarıya, enerji değişmez', D: 'Gerilim değişmez, enerji 2 katına', E: 'Gerilim yarıya, enerji 2 katına' }, answer: 'B',
      setup: { mode: 'levha', bat: false, A: 1, d: 1, k: 2 }, build: 'Levhalı sığaç: pil ayrıldı, κ = 2.', look: 'V ve U yarıya.',
      explanation: 'Q sabit, C 2 katına. V = Q/C yarıya; U = Q²/2C yarıya.', rule: 'Pil ayrık: C artarsa V ve U azalır.' }),
  ],
  tips: [
    { title: 'Önce soruyu sor: pil bağlı mı?', see: '"üreteçten ayrılıyor" ya da "üretece bağlıyken"', look: 'Levhalı sığaç: pil seçimi.', rule: 'Bağlı: V sabit. Ayrık: Q sabit.', trap: 'Pil ayrıkken E\'nin d ile değiştiğini sanmak.' },
    { title: 'Sığa formülü', see: '"levha alanı", "levhalar arası uzaklık", "yalıtkan"', look: 'C çubuğu.', rule: 'C = κε₀A/d; Q ve V\'ye bağlı değil.' },
    { title: 'Bağlama', see: '"seri bağlı sığaçlar"', look: 'Seri ve paralel.', rule: 'Seri: Q ortak; paralel: V ortak. Dirençlerin tersi.' },
  ],
};
