import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { clamp, fmt, q } from '../labkit.jsx';

const MODES = [{ value: 'aydinlanma', label: 'Aydınlanma şiddeti' }, { value: 'fotometre', label: 'Fotometre' }, { value: 'golge', label: 'Gölge ve yarı gölge' }];
const snap = (v, step = 0.1) => Math.round(v / step) * step;

/** Ekrandaki (D, y) noktasından kaynağın görünen kesri. Kaynak x = 0'da [−w/2, w/2]; engel x = a'da [−h/2, h/2]. */
function lit(y, w, a, h, D) {
  const k = D / (D - a);
  const ys = (e) => y + k * (e - y);
  const lo = Math.min(ys(-h / 2), ys(h / 2)); const hi = Math.max(ys(-h / 2), ys(h / 2));
  if (w < 1e-6) return lo <= 0 && 0 <= hi ? 0 : 1;
  const cut = Math.max(0, Math.min(hi, w / 2) - Math.max(lo, -w / 2));
  return 1 - cut / w;
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  let visual; let side;
  if (s.mode === 'aydinlanma') {
    const al = (s.al * Math.PI) / 180;
    const E = (s.I * Math.cos(al)) / (s.d * s.d);
    const Emax = s.I / 0.25;
    const half = 0.6; const c = [s.d, 0];
    const p1 = [c[0] - half * Math.sin(al), c[1] + half * Math.cos(al)]; const p2 = [c[0] + half * Math.sin(al), c[1] - half * Math.cos(al)];
    const items = [{ type: 'circle', cx: 0, cy: 0, r: 0.15, color: 'warn', fill: 'warn', fillOpacity: 0.9 }, { type: 'text', x: 0, y: 0.15, text: `I = ${fmt(s.I, 0)} cd`, color: 'ink', anchor: 'middle', dy: -8 }];
    if (s.grid) {
      items.push({ type: 'segment', from: [0, 0], to: [4.5, 2.25], color: 'line', width: 1, dashed: true }, { type: 'segment', from: [0, 0], to: [4.5, -2.25], color: 'line', width: 1, dashed: true });
      [1, 2, 3, 4].forEach((x) => items.push({ type: 'segment', from: [x, -x / 2], to: [x, x / 2], color: 'var(--chart-slate)', width: 2 }, { type: 'text', x, y: -x / 2, text: `${x * x} birim alan`, color: 'ink', anchor: 'middle', dy: 14 }));
    }
    items.push({ type: 'poly', points: [[0, 0], p1, p2], closed: true, color: 'warn', fill: 'warn', fillOpacity: 0.12, width: 1 },
      { type: 'segment', from: p1, to: p2, color: 'warn', width: 8 }, { type: 'segment', from: p1, to: p2, color: 'ink', width: 1 },
      { type: 'circle', cx: c[0] + 0.25, cy: 0, r: 0.12, color: 'warn', fill: 'warn', fillOpacity: clamp(E / Emax, 0.05, 1) * 0.95 },
      { type: 'segment', from: c, to: [c[0] + 0.9 * Math.cos(al), 0.9 * Math.sin(al)], color: 'red', width: 1.4, dashed: true }, { type: 'text', x: c[0] + 0.9 * Math.cos(al), y: 0.9 * Math.sin(al), text: 'normal', color: 'red', dx: 4 },
      { type: 'point', x: c[0], y: -1.6, color: 'navy', label: 'ekranı sürükle', dy: 18, onDrag: (x) => set({ d: clamp(snap(x, 0.25), 0.5, 4) }), aria: 'Ekran uzaklığı' });
    const curve = [{ type: 'fn', f: (dd) => (s.I * Math.cos(al)) / (dd * dd), domain: [0.5, 4.5], color: 'warn' }, { type: 'point', x: s.d, y: E, color: 'warn', label: `${fmt(E, 1)} lx` }];
    visual = <div className="kit-stack">
      <div><Plot x={[-0.5, 4.8]} y={[-2.4, 2.4]} equal axes={false} items={items} ariaLabel="Noktasal kaynak ve aydınlatılan yüzey" /></div>
      <div><Plot x={[0, 4.5]} y={[0, (s.I / 0.25) * 1.05]} height={170} xLabel="d (m)" yLabel="E (lx)" items={curve} ariaLabel="Aydınlanma–uzaklık grafiği" /></div>
    </div>;
    side = <>
      <Panel title="Kaynak ve yüzey">
        <Slider label="Işık şiddeti I" value={s.I} min={10} max={200} step={10} unit="cd" onChange={(I) => set({ I })} />
        <Slider label="Uzaklık d" value={s.d} min={0.5} max={4} step={0.25} unit="m" onChange={(d) => set({ d })} />
        <Slider label="Yüzey normali ile ışın arasındaki açı α" value={s.al} min={0} max={80} step={10} unit="°" onChange={(al2) => set({ al: al2 })} />
        <Toggle label="1/d² ızgarasını göster" checked={s.grid} onChange={(grid) => set({ grid })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['E = I cos α / d²', `${fmt(E, 2)} lx`, 'ok'], ['Kaynağın toplam akısı Φ = 4πI', `${fmt(4 * Math.PI * s.I, 0)} lm`], ['d iki katına çıkarsa', `${fmt(E / 4, 2)} lx (dörtte biri)`]]} />
      <Steps title="Kural" lines={['Işık şiddeti (I, kandela) kaynağın gücünü; ışık akısı (Φ, lümen) birim zamanda yayılan ışık enerjisini; aydınlanma (E, lüks) birim yüzeye düşen akıyı anlatır.', 'Noktasal kaynakta akı küre yüzeyine yayılır: uzaklık 2 katına çıkınca aynı akı 4 kat alana düşer, E = I/d².', 'Işık yüzeye eğik gelirse E = I cos α / d² (α: ışın ile yüzey normali arasındaki açı).']} />
    </>;
  } else if (s.mode === 'fotometre') {
    const L = 3; const x = s.x;
    const E1 = s.I1 / (x * x); const E2 = s.I2 / ((L - x) ** 2);
    const xs = (L * Math.sqrt(s.I1)) / (Math.sqrt(s.I1) + Math.sqrt(s.I2));
    const tot = Math.max(E1, E2);
    const items = [{ type: 'segment', from: [0, -0.3], to: [L, -0.3], color: 'ink', width: 3 },
      { type: 'circle', cx: 0, cy: 0.2, r: 0.08 + 0.02 * Math.sqrt(s.I1), color: 'warn', fill: 'warn', fillOpacity: 0.9 }, { type: 'text', x: 0, y: 0.6, text: `${fmt(s.I1, 0)} cd`, color: 'ink', anchor: 'middle' },
      { type: 'circle', cx: L, cy: 0.2, r: 0.08 + 0.02 * Math.sqrt(s.I2), color: 'warn', fill: 'warn', fillOpacity: 0.9 }, { type: 'text', x: L, y: 0.6, text: `${fmt(s.I2, 0)} cd`, color: 'ink', anchor: 'middle' },
      { type: 'rect', x: x - 0.06, y: -0.1, w: 0.06, h: 0.6, color: 'warn', opacity: clamp(E1 / tot, 0.08, 1) }, { type: 'rect', x, y: -0.1, w: 0.06, h: 0.6, color: 'warn', opacity: clamp(E2 / tot, 0.08, 1) },
      { type: 'point', x, y: -0.3, color: 'navy', label: 'ekran', dy: 18, onDrag: (px) => set({ x: clamp(snap(px, 0.05), 0.3, L - 0.3) }), aria: 'Fotometre ekranı' },
      { type: 'segment', from: [xs, -0.45], to: [xs, -0.6], color: 'green', width: 2 }, { type: 'text', x: xs, y: -0.6, text: 'denge', color: 'green', anchor: 'middle', dy: 14 }];
    const top = Math.min(200, Math.max(s.I1, s.I2) / 0.09);
    const curves = [{ type: 'fn', f: (xx) => s.I1 / (xx * xx), domain: [0.3, L - 0.3], color: 'warn' }, { type: 'fn', f: (xx) => s.I2 / ((L - xx) ** 2), domain: [0.3, L - 0.3], color: 'navy' }, { type: 'vline', x: xs, color: 'green' }, { type: 'vline', x, color: 'ink' }];
    visual = <div className="kit-stack">
      <div><Plot x={[-0.4, 3.4]} y={[-0.9, 0.9]} equal axes={false} items={items} ariaLabel="Fotometre sırası" /></div>
      <div><Plot x={[0, L]} y={[0, top]} height={180} xLabel="soldaki kaynaktan uzaklık (m)" yLabel="E (lx)" items={curves} ariaLabel="İki kaynağın aydınlanması" /></div>
    </div>;
    side = <>
      <Panel title="Fotometre (3 m'lik sıra, ekranı sürükle)">
        <Slider label="Sol kaynak I₁" value={s.I1} min={5} max={90} step={5} unit="cd" onChange={(I1) => set({ I1 })} />
        <Slider label="Sağ kaynak I₂" value={s.I2} min={5} max={90} step={5} unit="cd" onChange={(I2) => set({ I2 })} />
        <Slider label="Ekranın konumu" value={s.x} min={0.3} max={2.7} step={0.05} unit="m" onChange={(x2) => set({ x: x2 })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['Sol yüz E₁ = I₁/d₁²', `${fmt(E1, 1)} lx`], ['Sağ yüz E₂ = I₂/d₂²', `${fmt(E2, 1)} lx`], ['Denge konumu', `${fmt(xs, 2)} m`, 'ok'], ['Durum', Math.abs(E1 - E2) / Math.max(E1, E2) < 0.03 ? 'İki yüz eşit aydınlık' : E1 > E2 ? 'Sol yüz daha aydınlık' : 'Sağ yüz daha aydınlık']]} />
      <Steps title="Kural" lines={['Fotometre, iki kaynağın ışık şiddetini karşılaştırır: ekranın iki yüzü eşit aydınlandığında E₁ = E₂.', 'I₁/d₁² = I₂/d₂² → I₁/I₂ = (d₁/d₂)². Şiddeti 4 kat olan kaynak 2 kat uzakta olmalıdır.', 'Denge noktası zayıf kaynağa daha yakındır.']} />
    </>;
  } else {
    const D = 6; const a = s.a; const h = s.h; const w = s.w;
    const top = (sy, oy) => sy + ((oy - sy) * D) / a;
    const yU = top(-w / 2, h / 2); const yP = top(w / 2, h / 2);
    const items = [{ type: 'segment', from: [D, -4], to: [D, 4], color: 'ink', width: 3 }, { type: 'text', x: D, y: 4, text: 'perde', color: 'ink', anchor: 'middle', dy: -6 }];
    if (w > 0) items.push({ type: 'segment', from: [0, -w / 2], to: [0, w / 2], color: 'warn', width: 8 }); else items.push({ type: 'circle', cx: 0, cy: 0, r: 0.12, color: 'warn', fill: 'warn', fillOpacity: 1 });
    items.push({ type: 'segment', from: [a, -h / 2], to: [a, h / 2], color: 'black', width: 7 });
    [[w / 2, h / 2], [-w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2]].forEach(([sy, oy]) => { if (w > 0 || sy === w / 2) items.push({ type: 'segment', from: [0, sy], to: [D, top(sy, oy)], color: 'warn', width: 1, dashed: true }); });
    for (let y = -4; y < 4; y += 0.05) { const f = lit(y + 0.025, w, a, h, D); if (f < 0.999) items.push({ type: 'rect', x: D + 0.05, y, w: 0.35, h: 0.05, color: 'ink', opacity: 0.85 * (1 - f) }); }
    items.push({ type: 'point', x: a, y: h / 2, color: 'navy', label: 'engel', onDrag: (px) => set({ a: clamp(snap(px, 0.25), 1, 5) }), aria: 'Engelin konumu' });
    const prof = [{ type: 'fn', f: (y) => lit(y, w, a, h, D), domain: [-4, 4], color: 'warn' }];
    const umbra = w > 0 ? Math.max(0, 2 * yU) : 2 * top(0, h / 2);
    visual = <div className="kit-stack">
      <div><Plot x={[-0.6, 6.8]} y={[-4.2, 4.4]} equal axes={false} items={items} ariaLabel="Kaynak, engel ve perdede gölge" /></div>
      <div><Plot x={[-4, 4]} y={[0, 1.1]} height={150} xLabel="perde üzerinde konum" yLabel="aydınlık" items={prof} ariaLabel="Perdedeki aydınlanma dağılımı" /></div>
    </div>;
    side = <>
      <Panel title="Gölge düzeneği (perde 6 birim uzakta)">
        <Slider label="Kaynağın genişliği (0: noktasal)" value={s.w} min={0} max={2} step={0.25} onChange={(w2) => set({ w: w2 })} />
        <Slider label="Engelin boyu" value={s.h} min={0.5} max={2} step={0.25} onChange={(h2) => set({ h: h2 })} />
        <Slider label="Engelin kaynağa uzaklığı" value={s.a} min={1} max={5} step={0.25} onChange={(a2) => set({ a: a2 })} />
      </Panel>
      <Readouts title="Perdede" items={[['Tam gölge boyu', umbra > 0 ? fmt(umbra, 2) : 'yok (engel çok uzak/küçük)', 'ok'], ['Yarı gölge', w > 0 ? `her iki yanda ${fmt(Math.abs(yP - yU), 2)}` : 'yok (noktasal kaynak)']]} />
      <Steps title="Kural" lines={['Işık doğrusal yayılır; engelin arkasında ışık almayan bölge gölgedir.', 'Noktasal kaynakta yalnız tam gölge oluşur ve kenarları keskindir. Geniş kaynakta tam gölgenin çevresinde, kaynağın bir kısmını gören yarı gölge oluşur.', 'Engel kaynağa yaklaştıkça perdedeki gölge büyür. Güneş tutulmasında Ay\'ın tam gölgesindeki yerlerde tam, yarı gölgesindeki yerlerde parçalı tutulma görülür.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid visual={visual} side={side} /></div>;
}

const initial = { mode: 'aydinlanma', I: 100, d: 2, al: 0, grid: true, I1: 20, I2: 80, x: 1.5, w: 1, h: 1, a: 2 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'aydinlanma' }, { mode: 'golge' }],
  intro: 'Ekranı kaynaktan uzaklaştır ve eğ: aydınlanmanın 1/d² ve cos α ile nasıl azaldığını grafikte izle. Fotometrede iki kaynağı karşılaştır, denge noktasını bul. Kaynağı genişlet ve engeli kaydır: perdede tam gölge ile yarı gölgenin sınırlarını ölç.',
  lesson: [
    { id: 'ters-kare', t: 0, title: 'Aydınlanma uzaklığın karesiyle azalır', context: 'Masa lambasını kitaba yaklaştırınca sayfa çok daha aydınlık olur.',
      say: 'Noktasal kaynağın akısı küre yüzeyine yayılır. Uzaklık 2 katına çıkınca aynı ışık 4 kat alana dağılır: E = I/d². Izgarada 1, 4, 9, 16 birim alanı gör.',
      setup: { mode: 'aydinlanma', I: 100, d: 1, al: 0, grid: true }, look: 'Ekranı 1 m\'den 2 m\'ye sürükle: 100 lx → 25 lx.',
      ask: { q: 'Uzaklık 3 katına çıkarsa aydınlanma ne olur?', choices: ['Üçte biri', 'Dokuzda biri', 'Aynı'], answer: 1, why: 'E ∝ 1/d².' },
      rule: 'E = I/d².' },
    { id: 'egik', t: 0, title: 'Eğik gelen ışık', say: 'Işık yüzeye eğik gelirse aynı ışık daha geniş alana yayılır: E = I cos α / d². α, ışın ile yüzey normali arasındaki açıdır. Kış güneşinin ısıtmaması bu yüzdendir.',
      setup: { mode: 'aydinlanma', I: 100, d: 2, al: 60, grid: false }, look: 'α = 60°: aydınlanma yarıya indi.',
      ask: { q: 'Işınla normal arasındaki açı 60° ise aydınlanma dik gelişe göre ne olur?', choices: ['Yarısı', 'Aynı', '2 katı'], answer: 0, why: 'cos 60° = 1/2.' },
      rule: 'E = I cos α / d².' },
    { id: 'fotometre', t: 0, title: 'Fotometre', say: 'İki kaynağın arasında ekranı, iki yüzü eşit aydınlanana kadar kaydır. O anda I₁/d₁² = I₂/d₂². Şiddet oranı uzaklık oranının karesidir.',
      setup: { mode: 'fotometre', I1: 20, I2: 80, x: 1 }, look: 'Ekran 1 m\'de: iki yüz eşit; 80 cd\'lik kaynak 2 kat uzakta.',
      ask: { q: 'Şiddetleri I ve 9I olan iki kaynağın arasında denge noktası zayıf kaynaktan uzaklığın kaçta kaçındadır?', choices: ['1/4', '1/3', '1/9'], answer: 0, why: 'd₁/d₂ = 1/3 → d₁ = toplamın 1/4\'ü.' },
      rule: 'I₁/d₁² = I₂/d₂².' },
    { id: 'golge', t: 1, title: 'Tam gölge ve yarı gölge', say: 'Noktasal kaynakta yalnız keskin kenarlı tam gölge oluşur. Kaynak genişleyince tam gölgenin çevresinde, kaynağın bir kısmını gören yarı gölge oluşur.',
      setup: { mode: 'golge', w: 0, h: 1, a: 2 }, look: 'Kaynak genişliğini artır: yarı gölge belirir, tam gölge küçülür.',
      ask: { q: 'Noktasal kaynakla oluşan gölgede hangisi vardır?', choices: ['Yalnız tam gölge', 'Yalnız yarı gölge', 'İkisi de'], answer: 0, why: 'Her nokta kaynağı ya tümüyle görür ya hiç görmez.' },
      rule: 'Noktasal: tam gölge; geniş: tam + yarı gölge.' },
    { id: 'buyukluk', t: 1, title: 'Gölgenin büyüklüğü', say: 'Benzer üçgenler: noktasal kaynakta gölge boyu = engel boyu · (kaynak–perde uzaklığı)/(kaynak–engel uzaklığı). Engel kaynağa yaklaştıkça gölge büyür.',
      setup: { mode: 'golge', w: 0, h: 1, a: 3 }, look: 'Engel 3 birimde: gölge 2 kat (6/3). Engeli 2\'ye çek: 3 kat.',
      ask: { q: 'Noktasal kaynaktan 1 m uzaktaki 20 cm\'lik engelin, kaynaktan 3 m uzaktaki perdedeki gölgesi kaç cm olur?', choices: ['20', '40', '60'], answer: 2, why: '20·3/1 = 60.' },
      rule: 'Benzer üçgen.' },
  ],
  questions: [
    q({ id: 'egik', t: 0, exam: 'TYT', title: 'Eğik yüzeyde aydınlanma', topic: 'Işık, Işık Şiddeti, Işık Akısı ve Aydınlanma Şiddeti',
      stem: 'Işık şiddeti 200 cd olan noktasal kaynaktan 2 m uzaktaki yüzeye ışınlar, yüzey normali ile 60° açı yapacak şekilde geliyor.\nYüzeyin aydınlanma şiddeti kaç lx\'tür?',
      choices: { A: '12,5', B: '25', C: '50', D: '100', E: '200' }, answer: 'B',
      setup: { mode: 'aydinlanma', I: 200, d: 2, al: 60, grid: false }, build: 'Aydınlanma: I = 200, d = 2, α = 60°.', look: 'E satırı.',
      explanation: 'E = I cos α / d² = 200·0,5/4 = 25 lx.', rule: 'E = I cos α / d².' }),
    q({ id: 'fotometre', t: 0, exam: 'TYT', title: 'Fotometre dengesi', topic: 'Işık, Işık Şiddeti, Işık Akısı ve Aydınlanma Şiddeti',
      stem: 'Işık şiddetleri I ve 4I olan iki noktasal kaynak arası 3 m\'dir.\nAradaki bir perdenin iki yüzünün eşit aydınlanması için perde, şiddeti I olan kaynaktan kaç m uzakta olmalıdır?',
      choices: { A: '0,5', B: '1', C: '1,5', D: '2', E: '2,5' }, answer: 'B',
      setup: { mode: 'fotometre', I1: 20, I2: 80, x: 1 }, build: 'Fotometre: 20 ve 80 cd.', look: 'Denge 1 m.',
      explanation: 'I/x² = 4I/(3 − x)² → 3 − x = 2x → x = 1 m.', rule: 'Denge zayıf kaynağa yakın.' }),
    q({ id: 'aki', t: 0, exam: 'TYT', title: 'Toplam akı', topic: 'Işık, Işık Şiddeti, Işık Akısı ve Aydınlanma Şiddeti',
      stem: 'Işık şiddeti 50 cd olan noktasal kaynağın her yöne yaydığı toplam ışık akısı kaç lm\'dir? (π = 3)',
      choices: { A: '150', B: '300', C: '600', D: '1200', E: '2400' }, answer: 'C',
      setup: { mode: 'aydinlanma', I: 50, d: 1, al: 0, grid: true }, build: 'Aydınlanma: I = 50.', look: 'Φ = 4πI.',
      explanation: 'Φ = 4πI = 4·3·50 = 600 lm.', rule: 'Φ = 4πI.' }),
    q({ id: 'golge', t: 1, exam: 'TYT', title: 'Gölgenin çapı', topic: 'Gölge',
      stem: 'Noktasal ışık kaynağından 1 m uzağa çapı 20 cm olan opak disk, kaynaktan 3 m uzağa perde diske paralel konuluyor.\nPerdedeki gölgenin çapı kaç cm\'dir?',
      choices: { A: '20', B: '30', C: '40', D: '60', E: '90' }, answer: 'D',
      setup: { mode: 'golge', w: 0, h: 1, a: 2 }, build: 'Gölge: noktasal kaynak.', look: 'Benzer üçgenler.',
      explanation: 'Gölge çapı = 20·(3/1) = 60 cm.', rule: 'Uzaklık oranı kadar büyür.' }),
    q({ id: 'yari', t: 1, exam: 'TYT', title: 'Geniş kaynak', topic: 'Gölge',
      stem: 'Noktasal kaynak yerine aynı konumda geniş (yüzeysel) bir ışık kaynağı kullanılırsa perdedeki gölge ile ilgili hangisi doğrudur?',
      choices: { A: 'Tam gölge büyür, yarı gölge oluşmaz', B: 'Tam gölge küçülür, çevresinde yarı gölge oluşur', C: 'Gölge tamamen kaybolur', D: 'Yalnız yarı gölge oluşur, tam gölge daima vardır', E: 'Gölgede değişiklik olmaz' }, answer: 'B',
      setup: { mode: 'golge', w: 1, h: 1, a: 2 }, build: 'Gölge: kaynak genişliği 1.', look: 'Aydınlık dağılımı.',
      explanation: 'Geniş kaynağın bazı noktaları engelin kenarlarından görülür: tam gölge daralır, çevresinde yarı gölge oluşur.', rule: 'Geniş kaynak: yarı gölge.' }),
  ],
  tips: [
    { title: 'Aydınlanma', see: '"lüks", "kandela", "uzaklık"', look: 'Aydınlanma şiddeti.', rule: 'E = I cos α / d²; Φ = 4πI.', trap: 'α\'yı yüzeyle yapılan açı sanmak: normalle ölçülür.' },
    { title: 'Fotometre', see: '"iki yüzü eşit aydınlanıyor"', look: 'Fotometre.', rule: 'I₁/d₁² = I₂/d₂².' },
    { title: 'Gölge', see: '"tam gölge", "yarı gölge", "gölgenin çapı"', look: 'Gölge ve yarı gölge.', rule: 'Benzer üçgen; geniş kaynakta kenar ışınlarını çiz.' },
  ],
};
