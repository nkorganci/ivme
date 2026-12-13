import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { PlayBar, clamp, fmt, q, useClock } from '../labkit.jsx';

const MODES = [{ value: 'toplama', label: 'Toplama ve çıkarma' }, { value: 'bilesen', label: 'Bileşenler' }, { value: 'bagil', label: 'Bağıl hız' }, { value: 'nehir', label: 'Akıntıda yüzme' }];
const len = ([x, y]) => Math.hypot(x, y);
const deg = (v) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;
const snap = (v) => Math.round(v);

function Sum({ s, set }) {
  const a = [s.ax, s.ay]; const b = [s.bx, s.by]; const c = [s.cx, s.cy];
  const bb = s.sub ? [-b[0], -b[1]] : b;
  const vs = s.three ? [a, bb, c] : [a, bb];
  const R = vs.reduce((p, v) => [p[0] + v[0], p[1] + v[1]], [0, 0]);
  const items = [];
  const colors = ['blue', 'red', 'green'];
  const names = ['A', s.sub ? '−B' : 'B', 'C'];
  if (s.method === 'uc') {
    let p = [0, 0];
    vs.forEach((v, i) => { const to = [p[0] + v[0], p[1] + v[1]]; items.push({ type: 'arrow', from: p, to, color: colors[i], width: 3 }, { type: 'text', x: (p[0] + to[0]) / 2, y: (p[1] + to[1]) / 2, text: names[i], dx: 6, dy: -6, color: colors[i] }); p = to; });
  } else {
    vs.forEach((v, i) => items.push({ type: 'arrow', from: [0, 0], to: v, color: colors[i], width: 3 }, { type: 'text', x: v[0], y: v[1], text: names[i], dx: 6, dy: -6, color: colors[i] }));
    if (!s.three) items.push({ type: 'segment', from: a, to: R, color: colors[1], dashed: true, width: 1.4 }, { type: 'segment', from: bb, to: R, color: colors[0], dashed: true, width: 1.4 });
  }
  items.push({ type: 'arrow', from: [0, 0], to: R, color: 'black', width: 3.6 }, { type: 'text', x: R[0], y: R[1], text: 'R', dx: 8, dy: 4, color: 'black' });
  // sürüklenebilir uçlar (orijinden çizilmiş hâlleri)
  items.push({ type: 'point', x: a[0], y: a[1], color: 'blue', r: 7, onDrag: (x, y) => set({ ax: snap(x), ay: snap(y) }), aria: 'A vektörünün ucu' });
  items.push({ type: 'point', x: b[0], y: b[1], color: 'red', r: 7, hollow: s.sub, onDrag: (x, y) => set({ bx: snap(x), by: snap(y) }), aria: 'B vektörünün ucu' });
  if (s.three) items.push({ type: 'point', x: c[0], y: c[1], color: 'green', r: 7, onDrag: (x, y) => set({ cx: snap(x), cy: snap(y) }), aria: 'C vektörünün ucu' });
  return { items, R, a, b };
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const T = s.mode === 'nehir' ? Math.max(1, s.d / Math.max(0.2, s.vb * Math.sin((s.heading * Math.PI) / 180))) : 6;
  const clock = useClock(T, [s.mode, s.d, s.vb, s.heading, s.vr, s.vA, s.vB], 1, false);
  const [t] = clock;
  let visual; let side; let top = null;
  if (s.mode === 'toplama') {
    const r = Sum({ s, set });
    const mA = len(r.a); const mB = len(r.b);
    const ang = Math.abs(((deg(r.a) - deg(r.b) + 540) % 360) - 180);
    visual = <Plot x={[-10, 10]} y={[-8, 8]} equal xTickStep={2} yTickStep={2} items={r.items} ariaLabel="Vektör toplama" />;
    side = <>
      <Panel title="İşlem">
        <Choice options={[{ value: 'uc', label: 'Uç uca ekleme' }, { value: 'paralel', label: 'Paralelkenar' }]} value={s.method} onChange={(method) => set({ method })} />
        <Toggle label="B yerine −B (çıkarma: A − B)" checked={s.sub} onChange={(sub) => set({ sub })} />
        <Toggle label="Üçüncü vektör C" checked={s.three} onChange={(three) => set({ three })} />
      </Panel>
      <Readouts title="Sonuç" items={[['A', `(${s.ax}, ${s.ay}) · |A| = ${fmt(mA, 2)}`], ['B', `(${s.bx}, ${s.by}) · |B| = ${fmt(mB, 2)}`], ['Bileşke', `R = (${fmt(r.R[0], 2)}, ${fmt(r.R[1], 2)}) · |R| = ${fmt(len(r.R), 2)}`, 'ok'], ['A ile B arası açı', `${fmt(ang, 1)}° → |R| = √(A² + B² + 2AB·cos α)`], ['Sınırlar', `|A − B| = ${fmt(Math.abs(mA - mB), 2)} ≤ |A + B| ≤ ${fmt(mA + mB, 2)}`]]} />
      <Steps title="Kural" lines={['Vektörler uç uca eklenir: ilk vektörün başlangıcından son vektörün ucuna çizilen vektör bileşkedir.', 'İki vektörün bileşkesi açı 0° iken en büyük (A + B), 180° iken en küçük (|A − B|).', 'Çıkarma, ters vektörü eklemektir: A − B = A + (−B).', 'Uçları birleşip kapalı çokgen oluşturan vektörlerin bileşkesi sıfırdır.']} />
    </>;
  } else if (s.mode === 'bilesen') {
    const th = (s.th * Math.PI) / 180;
    const vx = s.F * Math.cos(th); const vy = s.F * Math.sin(th);
    const items = [{ type: 'arrow', from: [0, 0], to: [vx, vy], color: 'navy', width: 3.6 }, { type: 'arrow', from: [0, 0], to: [vx, 0], color: 'blue', width: 2.6 }, { type: 'arrow', from: [0, 0], to: [0, vy], color: 'red', width: 2.6 },
      { type: 'segment', from: [vx, 0], to: [vx, vy], color: 'line', dashed: true }, { type: 'segment', from: [0, vy], to: [vx, vy], color: 'line', dashed: true },
      { type: 'angle', at: [0, 0], from: [3, 0], to: [vx, vy], label: `${s.th}°`, color: 'warn', r: 36 },
      { type: 'text', x: vx / 2, y: 0, text: `F·cos θ = ${fmt(vx, 2)}`, anchor: 'middle', dy: 16, color: 'blue' }, { type: 'text', x: 0, y: vy / 2, text: `F·sin θ = ${fmt(vy, 2)}`, dx: 6, color: 'red' },
      { type: 'point', x: vx, y: vy, color: 'navy', r: 7, onDrag: (x, y) => { const F = clamp(Math.round(Math.hypot(x, y)), 1, 10); const a = Math.round((Math.atan2(y, x) * 180) / Math.PI); set({ F, th: clamp(a, -180, 180) }); }, aria: 'Vektörün ucu' }];
    visual = <Plot x={[-11, 11]} y={[-11, 11]} equal xTickStep={2} yTickStep={2} items={items} ariaLabel="Vektörün bileşenleri" />;
    side = <>
      <Panel title="Vektör">
        <Slider label="Büyüklük F" value={s.F} min={1} max={10} step={1} onChange={(F) => set({ F })} />
        <Choice label="Açı" options={[0, 30, 37, 45, 53, 60, 90, 120, 143, 180].map((v) => ({ value: v, label: `${v}°` }))} value={s.th} onChange={(th) => set({ th })} />
      </Panel>
      <Readouts title="Bileşenler" items={[['Yatay', `Fx = F·cos θ = ${fmt(vx, 2)}`, 'ok'], ['Düşey', `Fy = F·sin θ = ${fmt(vy, 2)}`, 'ok'], ['Kontrol', `√(Fx² + Fy²) = ${fmt(Math.hypot(vx, vy), 2)}`]]} />
      <Steps title="Sınav açıları" lines={['sin 37° = cos 53° = 0,6 · cos 37° = sin 53° = 0,8 (3-4-5 üçgeni).', 'sin 30° = 0,5 · cos 30° = √3/2 · sin 45° = cos 45° = √2/2.', 'Bileşenlere ayırmak, vektörleri toplamayı kolaylaştırır: aynı doğrultudakiler sayı gibi toplanır.']} />
    </>;
  } else if (s.mode === 'bagil') {
    const xA = s.vA * t; const xB = s.xB0 + s.vB * t; const rel = s.vB - s.vA;
    const items = [{ type: 'hline', y: 1, color: 'line' }, { type: 'hline', y: -1, color: 'line' },
      { type: 'rect', x: xA - 1, y: 0.4, w: 2, h: 1.1, color: 'blue', opacity: 0.6 }, { type: 'text', x: xA, y: 1.5, text: `A (${s.vA} m/s)`, anchor: 'middle', dy: -4, color: 'blue' },
      { type: 'rect', x: xB - 1, y: -1.6, w: 2, h: 1.1, color: 'red', opacity: 0.6 }, { type: 'text', x: xB, y: -1.6, text: `B (${s.vB} m/s)`, anchor: 'middle', dy: 14, color: 'red' },
      { type: 'arrow', from: [xA, 2.6], to: [xA + rel * 0.8, 2.6], color: 'black', width: 2.6 }, { type: 'text', x: xA, y: 2.6, text: 'A\'ya göre B\'nin hızı', dy: -8, color: 'black' }];
    visual = <div className="kit-stack">
      <Plot x={[-5, 125]} y={[-3, 3.6]} height={220} yTickStep={10} items={items} xLabel="x (m)" ariaLabel="İki aracın hareketi" />
      <Plot x={[0, 6]} y={[-40, 60]} height={200} items={[{ type: 'fn', f: (tt) => s.xB0 + rel * tt, color: 'black', domain: [0, 6] }, { type: 'point', x: t, y: s.xB0 + rel * t, color: 'black', r: 5 }, { type: 'hline', y: 0, color: 'line', dashed: false }]} xLabel="t (s)" yLabel="B'nin A'ya uzaklığı (m)" ariaLabel="Bağıl konum" />
    </div>;
    top = <PlayBar clock={clock} T={6} label="▶ Sür" />;
    side = <>
      <Panel title="Araçlar (sağa +)">
        <Slider label="A'nın hızı" value={s.vA} min={-20} max={20} step={1} unit="m/s" onChange={(vA) => set({ vA })} />
        <Slider label="B'nin hızı" value={s.vB} min={-20} max={20} step={1} unit="m/s" onChange={(vB) => set({ vB })} />
        <Slider label="B'nin başlangıç konumu" value={s.xB0} min={0} max={40} step={5} unit="m" onChange={(xB0) => set({ xB0 })} />
      </Panel>
      <Readouts title="Bağıl hız" items={[['A\'ya göre B', `v_B − v_A = ${s.vB} − (${s.vA}) = ${rel} m/s`, 'ok'], ['B\'ye göre A', `v_A − v_B = ${-rel} m/s`], ['A\'daki gözlemci', rel === 0 ? 'B\'yi duruyor görür' : rel > 0 ? 'B\'yi ileri (sağa) gidiyor görür' : 'B\'yi geri (sola) gidiyor görür']]} />
      <Steps title="Kural" lines={['Bağıl hız = gözlenenin hızı − gözlemcinin hızı: v_BA = v_B − v_A.', 'Aynı yönde gidenler hızlarının farkıyla, zıt yönde gidenler toplamıyla birbirine yaklaşır.', 'Gözlemci kendini durgun kabul eder; çevredeki her şeye kendi hızının tersini ekler.']} />
    </>;
  } else {
    const th = (s.heading * Math.PI) / 180;
    const vx = s.vb * Math.cos(th) + s.vr; const vy = s.vb * Math.sin(th);
    const tc = s.d / vy; const drift = vx * tc;
    const tt = Math.min(t, tc);
    const items = [{ type: 'rect', x: -40, y: 0, w: 120, h: s.d, color: 'var(--chart-cyan)', opacity: 0.18 }, { type: 'hline', y: 0, color: 'ink', dashed: false, width: 2 }, { type: 'hline', y: s.d, color: 'ink', dashed: false, width: 2 },
      { type: 'arrow', from: [-35, s.d / 2], to: [-35 + s.vr * 4, s.d / 2], color: 'blue', width: 2 }, { type: 'text', x: -35, y: s.d / 2, text: `akıntı ${s.vr} m/s`, dy: -8, color: 'blue' },
      { type: 'segment', from: [0, 0], to: [drift, s.d], color: 'line', dashed: true }, { type: 'point', x: vx * tt, y: vy * tt, color: 'red', r: 7, label: 'yüzücü' },
      { type: 'arrow', from: [0, 0], to: [s.vb * Math.cos(th) * 4, s.vb * Math.sin(th) * 4], color: 'green', width: 2.4 }, { type: 'text', x: s.vb * Math.cos(th) * 4, y: s.vb * Math.sin(th) * 4, text: 'suya göre', dx: 4, color: 'green' },
      { type: 'arrow', from: [0, 0], to: [vx * 4, vy * 4], color: 'black', width: 2.4 }, { type: 'text', x: vx * 4, y: vy * 4, text: 'yere göre', dx: 4, dy: 10, color: 'black' },
      { type: 'point', x: drift, y: s.d, color: 'warn', r: 5, label: `${fmt(drift, 1)} m` }];
    top = <PlayBar clock={clock} T={T} label="▶ Yüz" />;
    visual = <Plot x={[-40, 80]} y={[-5, s.d + 6]} equal items={items} xLabel="x (m)" yLabel="y (m)" ariaLabel="Nehirde karşıya geçiş" />;
    side = <>
      <Panel title="Nehir">
        <Slider label="Nehir genişliği" value={s.d} min={20} max={60} step={5} unit="m" onChange={(d) => set({ d })} />
        <Slider label="Akıntı hızı" value={s.vr} min={0} max={4} step={0.5} unit="m/s" onChange={(vr) => set({ vr })} />
        <Slider label="Yüzücünün suya göre hızı" value={s.vb} min={1} max={5} step={0.5} unit="m/s" onChange={(vb) => set({ vb })} />
        <Slider label="Yüzme yönü (kıyıyla açı)" value={s.heading} min={30} max={150} step={1} unit="°" onChange={(heading) => set({ heading })} />
      </Panel>
      <Readouts title="Hesap" items={[['Karşıya geçiş süresi', `t = d / (v·sin θ) = ${fmt(tc, 2)} s`, 'ok'], ['Kıyıdaki kayma', `x = (v·cos θ + v_a)·t = ${fmt(drift, 2)} m`], ['Yere göre hız', `${fmt(Math.hypot(vx, vy), 2)} m/s`]]} />
      {Math.abs(drift) < 0.5 && <Note>Tam karşıya çıkıyor: yüzücünün akıntıya karşı bileşeni akıntıyı dengeliyor.</Note>}
      <Steps title="Kural" lines={['Hareketler bağımsızdır: karşıya geçiş süresini yalnız kıyıya dik hız belirler (akıntı değil).', 'En kısa sürede geçmek için kıyıya dik yüz (θ = 90°): t = d/v.', 'Tam karşıya çıkmak için akıntıya karşı açıyla yüz: v·cos θ = v_a (v > v_a olmalı).']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'toplama', method: 'uc', sub: false, three: false, ax: 4, ay: 3, bx: 2, by: -5, cx: -3, cy: 2, F: 10, th: 37, vA: 10, vB: 15, xB0: 20, d: 40, vr: 2, vb: 4, heading: 90 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'toplama' }, { mode: 'bagil' }],
  intro: 'Vektörlerin uçlarını sürükleyerek uç uca ve paralelkenar yöntemleriyle topla ya da çıkar; bir vektörü sınav açılarıyla bileşenlerine ayır. Bağıl hız bölümünde iki aracı farklı hızlarla sür, nehirde yüzücünün yönünü ayarlayıp nereye çıkacağını bul.',
  lesson: [
    { id: 'uc-uca', t: 0, title: 'Uç uca toplama', context: 'Önce 4 m doğuya, sonra 3 m kuzeye yürüyen kişi başladığı yerden 5 m uzaktadır.',
      say: 'Vektörü taşımak serbesttir; büyüklüğü ve yönü değişmedikçe aynı vektördür. Toplamak için ikinciyi birincinin ucuna taşı: başlangıçtan son uca çizilen vektör bileşkedir.\nSkaler gibi toplamak yalnız aynı yönlü vektörlerde doğrudur.',
      setup: { mode: 'toplama', method: 'uc', sub: false, three: false, ax: 4, ay: 0, bx: 0, by: 3 }, look: 'A = 4, B = 3 dik: R = 5 (3-4-5).',
      ask: { q: '6 ve 8 birimlik iki vektörün bileşkesi hangisi olamaz?', choices: ['2', '10', '15'], answer: 2, why: 'Bileşke 2 ile 14 arasındadır.' },
      rule: '|A − B| ≤ R ≤ A + B.' },
    { id: 'paralel', t: 0, title: 'Paralelkenar ve çıkarma', say: 'Aynı noktadan çizilen iki vektörün oluşturduğu paralelkenarın köşegeni bileşkedir. A − B için B\'yi ters çevirip ekle.',
      setup: { mode: 'toplama', method: 'paralel', sub: true, three: false, ax: 4, ay: 3, bx: 2, by: -5 }, look: '−B içi boş noktayla gösteriliyor; R = A − B.',
      ask: { q: 'A + B ile A − B vektörlerinin büyüklükleri eşitse A ile B arasındaki açı kaçtır?', choices: ['0°', '90°', '180°'], answer: 1, why: 'Paralelkenarın iki köşegeni eşitse dikdörtgendir.' },
      rule: 'A − B = A + (−B).' },
    { id: 'bilesen', t: 0, title: 'Bileşenlere ayırma', say: 'Bir vektörü yatay ve düşey bileşenlerine ayırırız: Fx = F·cos θ, Fy = F·sin θ. Birçok vektörü toplarken önce bileşenleri ayrı ayrı toplarız.',
      setup: { mode: 'bilesen', F: 10, th: 37 }, look: 'F = 10, θ = 37°: Fx = 8, Fy = 6.',
      ask: { q: '20 N\'luk kuvvet yatayla 53° yapıyor. Yatay bileşeni kaç N\'dur?', choices: ['12', '16', '20'], answer: 0, why: '20·cos 53° = 20·0,6 = 12 N.' },
      rule: 'Fx = F cos θ, Fy = F sin θ.' },
    { id: 'bagil', t: 1, title: 'Bağıl hız', context: 'Otoyolda yanınızdan geçen araç, kendi hızınıza göre yavaş ilerliyor gibi görünür.',
      say: 'Hareket, gözlemciye göre tanımlanır. A\'daki gözlemciye göre B\'nin hızı v_B − v_A. Gözlemci kendini durgun sayar.',
      setup: { mode: 'bagil', vA: 10, vB: 15, xB0: 20 }, look: 'A\'ya göre B 5 m/s ile ilerliyor; alttaki grafik eğimi 5.',
      ask: { q: 'Zıt yönlerde 10 ve 15 m/s ile giden araçlardan birine göre diğerinin hızı kaç m/s\'dir?', choices: ['5', '15', '25'], answer: 2, why: '15 − (−10) = 25 m/s.' },
      rule: 'v_bağıl = v_gözlenen − v_gözlemci.' },
    { id: 'nehir', t: 1, title: 'Akıntıda karşıya geçiş', say: 'Yüzücünün yere göre hızı = suya göre hızı + akıntı hızı (vektörel). Karşıya geçiş süresi yalnız kıyıya dik bileşene bağlıdır; akıntı yalnız kıyı boyunca kaydırır.',
      setup: { mode: 'nehir', d: 40, vr: 2, vb: 4, heading: 90 }, look: 'Dik yüzüş: 10 s, 20 m kayma. Yönü 120°\'ye çevir.',
      ask: { q: 'Akıntı hızı artarsa dik yüzen yüzücünün karşıya geçme süresi ne olur?', choices: ['Artar', 'Azalır', 'Değişmez'], answer: 2, why: 'Süre d/v_dik; akıntı dik bileşeni değiştirmez.' },
      rule: 'Süre: dik bileşen; kayma: yatay bileşen.' },
  ],
  questions: [
    q({ id: 'bileske', t: 0, exam: 'TYT', title: 'Bileşke aralığı', topic: 'Vektörler',
      stem: 'Büyüklükleri 5 birim ve 12 birim olan iki vektörün bileşkesinin büyüklüğü;\nI. 6\nII. 13\nIII. 18\ndeğerlerinden hangileri olabilir?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'II ve III', E: 'I, II ve III' }, answer: 'B',
      setup: { mode: 'toplama', method: 'uc', sub: false, three: false, ax: 5, ay: 0, bx: 0, by: -8 }, build: 'Toplama: A ve B\'yi çevir, bileşkenin aralığını oku.', look: 'Sınırlar satırı.',
      explanation: '12 − 5 = 7 ≤ R ≤ 17. Yalnız 13 aralıktadır (dik olduklarında).', rule: '|A − B| ≤ R ≤ A + B.' }),
    q({ id: 'bilesen', t: 0, exam: 'TYT', title: 'Bileşenlerle toplama', topic: 'Vektörler',
      stem: 'Bir cisme doğu yönünde 4 N, kuzey yönünde 6 N ve güney yönünde 3 N\'luk kuvvetler etki ediyor.\nCisme etki eden net kuvvetin büyüklüğü kaç N\'dur?',
      choices: { A: '3', B: '4', C: '5', D: '7', E: '13' }, answer: 'C',
      setup: { mode: 'toplama', method: 'uc', sub: false, three: true, ax: 4, ay: 0, bx: 0, by: 6, cx: 0, cy: -3 }, build: 'Toplama: üç vektör (4, 0), (0, 6), (0, −3).', look: 'R = (4, 3).',
      explanation: 'Kuzey–güney: 6 − 3 = 3 N. Doğu: 4 N. R = √(4² + 3²) = 5 N.', rule: 'Önce aynı doğrultudakileri topla.' }),
    q({ id: 'bagil', t: 1, exam: 'TYT', title: 'Bağıl hız', topic: 'Bağıl Hareket',
      stem: 'Doğrusal bir yolda K aracı doğuya 20 m/s, L aracı batıya 10 m/s hızla gidiyor.\nK\'deki gözlemci L\'yi hangi yönde ve kaç m/s hızla gidiyor görür?',
      choices: { A: 'Doğuya 10', B: 'Batıya 10', C: 'Doğuya 30', D: 'Batıya 30', E: 'Batıya 20' }, answer: 'D',
      setup: { mode: 'bagil', vA: 20, vB: -10, xB0: 40 }, build: 'Bağıl hız: A = 20, B = −10.', look: 'A\'ya göre B −30 m/s.',
      explanation: 'v_LK = v_L − v_K = −10 − 20 = −30 m/s → batıya 30 m/s.', rule: 'Gözlenen − gözlemci.' }),
    q({ id: 'nehir', t: 1, exam: 'TYT', title: 'Nehirde karşıya geçiş', topic: 'Bağıl Hareket',
      stem: 'Genişliği 60 m olan nehirde akıntı hızı 3 m/s\'dir. Suya göre 4 m/s hızla kıyıya dik yüzen yüzücü karşı kıyıya kaç s\'de ulaşır ve kıyı boyunca kaç m sürüklenir?',
      choices: { A: '12 s, 36 m', B: '15 s, 45 m', C: '15 s, 60 m', D: '20 s, 60 m', E: '12 s, 48 m' }, answer: 'B',
      setup: { mode: 'nehir', d: 60, vr: 3, vb: 4, heading: 90 }, build: 'Akıntıda yüzme: d = 60, akıntı 3, yüzücü 4, 90°.', look: 't = 15 s, kayma 45 m.',
      explanation: 't = 60/4 = 15 s. Kayma = 3·15 = 45 m.', rule: 'Hareketler bağımsız.' }),
  ],
  tips: [
    { title: 'Bileşke', see: '"bileşke en az / en çok"', look: 'Toplama.', rule: '|A − B| ≤ R ≤ A + B.' },
    { title: 'Bileşen', see: '37°, 53°', look: 'Bileşenler.', rule: '0,6 ve 0,8.' },
    { title: 'Bağıl hız', see: '"… göre"', look: 'Bağıl hız.', rule: 'v_gözlenen − v_gözlemci.', trap: 'Zıt yönde işaret unutmak.' },
    { title: 'Nehir', see: '"akıntı", "karşı kıyı"', look: 'Akıntıda yüzme.', rule: 'Süre dik bileşenden.' },
  ],
};
