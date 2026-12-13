import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { PlayBar, clamp, fmt, q, useClock } from '../labkit.jsx';

// Isı iletim katsayısı k (W/m·K) ve boyca uzama katsayısı λ (1/°C)
const MAT = {
  bakir: ['Bakır', 400, 17e-6, 'var(--chart-magenta)'], aluminyum: ['Alüminyum', 237, 23e-6, 'var(--chart-slate)'], demir: ['Demir', 80, 12e-6, 'red'],
  pirinc: ['Pirinç', 120, 19e-6, 'warn'], cam: ['Cam', 1, 9e-6, 'var(--chart-cyan)'], tahta: ['Tahta', 0.15, 5e-6, 'green'],
};
const MODES = [{ value: 'iletim', label: 'İletim, konveksiyon, ışıma' }, { value: 'cubuk', label: 'Boyca uzama' }, { value: 'hacim', label: 'Yüzey ve hacim' }];
const WAYS = [
  ['Tencere sapının ısınması', 'iletim', 'Tanecikler yerinde titreşir, enerjiyi komşusuna aktarır (katılarda baskın).'],
  ['Kaloriferin odayı ısıtması', 'konveksiyon', 'Isınan hava genleşir, hafifler ve yükselir; soğuk hava aşağı iner (akışkanlarda).'],
  ['Güneşin Dünya\'yı ısıtması', 'ışıma', 'Elektromanyetik dalga: madde gerektirmez, boşlukta da yayılır.'],
  ['Deniz ve kara meltemleri', 'konveksiyon', 'Kara ile deniz arasındaki sıcaklık farkı hava akımı oluşturur.'],
  ['Termos', 'üçü de', 'Vakum iletim ve konveksiyonu, gümüş kaplama ışımayı azaltır.'],
  ['Kışın metal korkuluğun tahtadan soğuk hissettirmesi', 'iletim', 'Metal ısıyı elinden hızla iletir; ikisinin sıcaklığı aynıdır.'],
];

function Conduction({ s, set }) {
  const [name, k] = MAT[s.mat];
  const T = 60;
  const clock = useClock(T, [s.mat, s.L, s.A, s.dT], 6);
  const [t] = clock;
  const rate = (k * (s.A / 10000) * s.dT) / (s.L / 100); // W
  // Isınma cephesi: basit model, konum ∝ sqrt(t·difüzivite)
  const diff = { bakir: 1.1e-4, aluminyum: 9.7e-5, demir: 2.3e-5, pirinc: 3.4e-5, cam: 3.4e-7, tahta: 1.5e-7 }[s.mat];
  const front = Math.min(s.L, Math.sqrt(4 * diff * t) * 100 * 6);
  const items = [{ type: 'rect', x: -1.5, y: -0.6, w: 1.4, h: 1.2, color: 'red', opacity: 0.4 }, { type: 'text', x: -0.8, y: -0.6, text: `${fmt(20 + s.dT)} °C`, anchor: 'middle', dy: 16, color: 'red' }];
  const n = 40;
  for (let i = 0; i < n; i += 1) {
    const x = (s.L * i) / n; const temp = Math.max(0, 1 - x / Math.max(0.01, front));
    items.push({ type: 'rect', x, y: -0.12 * Math.sqrt(s.A), w: s.L / n + 0.01, h: 0.24 * Math.sqrt(s.A), color: temp > 0 ? 'red' : 'var(--chart-slate)', opacity: 0.15 + 0.7 * temp });
  }
  for (let j = 1; j <= 5; j += 1) { const x = (s.L * j) / 6; const melted = x <= front * 0.85; items.push({ type: 'circle', cx: x, cy: -0.12 * Math.sqrt(s.A) - 0.25, r: 0.18, color: 'warn', fill: 'warn', fillOpacity: melted ? 0 : 0.8, dashed: melted }); }
  items.push({ type: 'text', x: s.L / 2, y: 1.4, text: `${name} çubuk: ${fmt(s.L)} cm`, anchor: 'middle', color: 'ink' });
  const known = WAYS[s.way];
  return <LabGrid top={<PlayBar clock={clock} T={T} label="▶ Isıt" />} visual={<>
    <Plot x={[-2, Math.max(30, s.L + 2)]} y={[-2, 2]} equal axes={false} grid={false} items={items} ariaLabel="Bir ucu ısıtılan çubuk ve mum parçaları" />
    <div className="kit-legend"><span>Çubuğun alt yüzüne mumla yapıştırılmış raptiyeler (sarı) ısı ulaştıkça düşer. Bakır ile camı karşılaştır.</span></div>
  </>} side={<>
    <Panel title="İletim deneyi">
      <Choice label="Malzeme" options={Object.entries(MAT).map(([value, [label]]) => ({ value, label }))} value={s.mat} onChange={(mat) => set({ mat })} />
      <Slider label="Çubuk uzunluğu L" value={s.L} min={10} max={40} step={5} unit="cm" onChange={(L) => set({ L })} />
      <Slider label="Kesit alanı A" value={s.A} min={1} max={4} step={1} unit="cm²" onChange={(A) => set({ A })} />
      <Slider label="Uçlar arası sıcaklık farkı" value={s.dT} min={10} max={100} step={10} unit="°C" onChange={(dT) => set({ dT })} />
    </Panel>
    <Readouts title="İletim hızı" items={[['Q/t', `k·A·ΔT/L = ${fmt(k)}·${fmt(s.A / 10000, 4)}·${fmt(s.dT)}/${fmt(s.L / 100, 2)} = ${fmt(rate, 3)} W`, 'ok'], ['Malzeme', `k = ${fmt(k)} W/(m·K) — ${k > 50 ? 'iyi iletken' : 'yalıtkan'}`]]} />
    <Panel title="Hangi yolla aktarılır?">
      <select value={s.way} onChange={(e) => set({ way: Number(e.target.value) })} aria-label="Örnek olay">{WAYS.map(([w], i) => <option key={w} value={i}>{w}</option>)}</select>
      <p><strong>{known[1]}</strong>: {known[2]}</p>
    </Panel>
    <Steps title="Kural" lines={['İletim: katılarda, tanecikten taneciğe; iletim hızı ∝ A·ΔT/L ve malzemeye bağlı.', 'Konveksiyon (taşıma): sıvı ve gazlarda, ısınan akışkanın yer değiştirmesiyle.', 'Işıma: elektromanyetik dalgalarla; boşlukta da olur. Koyu ve mat yüzeyler iyi soğurur ve yayar.']} />
  </>} />;
}

function Rod({ s, set }) {
  const [n1, , l1, c1] = MAT[s.r1]; const [n2, , l2, c2] = MAT[s.r2];
  const d1 = s.L0 * l1 * s.dTr; const d2 = s.L0 * l2 * s.dTr;
  const items = [];
  if (!s.bimetal) {
    [[n1, d1, c1, 1.5], [n2, d2, c2, 0]].forEach(([n, d, c, y]) => {
      items.push({ type: 'rect', x: 0, y, w: 10, h: 0.6, color: 'line', opacity: 0.5 }, { type: 'rect', x: 0, y, w: 10 * (1 + clamp((d / s.L0) * 120, -0.3, 0.9)), h: 0.6, color: c, opacity: 0.55 });
      items.push({ type: 'text', x: 0, y: y + 0.6, text: `${n}: ΔL = ${fmt(d * 10, 3)} mm`, dy: -4, color: 'ink' });
    });
    items.push({ type: 'segment', from: [0, -0.4], to: [0, 2.6], color: 'black', width: 4 }, { type: 'segment', from: [10, -0.4], to: [10, 2.6], color: 'line', dashed: true });
  } else {
    // Çift metal şerit: λ büyük olan dış yayda kalır. Eğrilik ∝ (λ₁ − λ₂)ΔT
    const kappa = -((l1 - l2) * s.dTr) * 100;
    const arc = (offset) => Array.from({ length: 41 }, (_, i) => { const u = (i / 40) * 10; if (Math.abs(kappa) < 1e-6) return [u, offset]; const R = 1 / kappa; const th = u / R; return [R * Math.sin(th) - offset * Math.sin(th), R * (1 - Math.cos(th)) + offset * Math.cos(th)]; });
    items.push({ type: 'poly', points: arc(0.25), color: c1, width: 7 }, { type: 'poly', points: arc(-0.05), color: c2, width: 7 });
    items.push({ type: 'segment', from: [0, -1], to: [0, 1.2], color: 'black', width: 4 });
    items.push({ type: 'text', x: 1, y: 1.6, text: `üst: ${n1}, alt: ${n2}`, color: 'ink' });
  }
  return <LabGrid visual={<>
    <Plot x={[-1, 12]} y={s.bimetal ? [-5, 5] : [-1, 3.2]} equal axes={false} grid={false} items={items} ariaLabel="Isıtılan çubuklar" />
    <div className="kit-legend"><span>{s.bimetal ? 'Çift metal şerit: ısıtılınca uzama katsayısı büyük olan metal dış tarafta kalır.' : 'Uzamalar gözle görülsün diye büyütüldü; gri: ilk boy.'}</span></div>
  </>} side={<>
    <Panel title="Çubuklar">
      <Choice label="1. metal" options={Object.entries(MAT).filter(([k]) => k !== 'tahta').map(([value, [label]]) => ({ value, label }))} value={s.r1} onChange={(r1) => set({ r1 })} />
      <Choice label="2. metal" options={Object.entries(MAT).filter(([k]) => k !== 'tahta').map(([value, [label]]) => ({ value, label }))} value={s.r2} onChange={(r2) => set({ r2 })} />
      <Slider label="İlk boy L₀" value={s.L0} min={10} max={200} step={10} unit="cm" onChange={(L0) => set({ L0 })} />
      <Slider label="Sıcaklık değişimi ΔT" value={s.dTr} min={-100} max={300} step={10} unit="°C" onChange={(dTr) => set({ dTr })} />
      <Toggle label="Çift metal şerit yap" checked={s.bimetal} onChange={(bimetal) => set({ bimetal })} />
    </Panel>
    <Readouts title="Boyca uzama" items={[
      [n1, `ΔL = L₀·λ·ΔT = ${fmt(s.L0)}·${fmt(l1 * 1e6)}×10⁻⁶·${fmt(s.dTr)} = ${fmt(d1, 4)} cm`, 'ok'],
      [n2, `ΔL = ${fmt(s.L0)}·${fmt(l2 * 1e6)}×10⁻⁶·${fmt(s.dTr)} = ${fmt(d2, 4)} cm`],
      s.bimetal && ['Bükülme', Math.abs(l1 - l2) < 1e-9 ? 'Katsayılar eşit: bükülmez.' : `${(l1 - l2) * s.dTr > 0 ? 'Aşağı' : 'Yukarı'} doğru: λ büyük olan (${l1 > l2 ? n1 : n2}) ${s.dTr > 0 ? 'dışta' : 'içte'} kalır.`],
    ]} />
    <Steps title="Kural" lines={['ΔL = L₀·λ·ΔT: ilk boy, cins ve sıcaklık değişimiyle orantılı.', 'Isıtılan çift metal şerit λ\'sı küçük metal tarafına bükülür; soğutulunca ters yöne (termostat, yangın alarmı).', 'Raylar ve köprülerde genleşme aralığı bırakılır.']} />
  </>} />;
}

function Volume({ s, set }) {
  const [n, , l, c] = MAT[s.plate];
  const scale = 1 + 2 * l * s.dTv * 40; // gösterim için büyütülmüş
  const items = [{ type: 'rect', x: -3 * scale, y: -2 * scale, w: 6 * scale, h: 4 * scale, color: c, opacity: 0.35, stroke: c },
    { type: 'circle', cx: 0, cy: 0, r: 0.9 * scale, color: 'ink', fill: 'var(--surface)', fillOpacity: 1 },
    { type: 'circle', cx: 0, cy: 0, r: 0.9, color: 'red', dashed: true },
    { type: 'text', x: 0, y: 0, text: 'delik', anchor: 'middle', dy: 4, color: 'ink' }];
  // Suyun özkütlesi 0–10 °C (anomali)
  const rho = (T) => 1000 * (1 - (6.8e-6) * (T - 4) ** 2);
  const water = [{ type: 'fn', f: rho, color: 'blue', domain: [0, 12] }, { type: 'point', x: s.Tw, y: rho(s.Tw), color: 'red' }, { type: 'vline', x: 4, color: 'line' }];
  return <LabGrid visual={<>
    <Plot x={[-4.5, 4.5]} y={[-3, 3]} equal axes={false} grid={false} items={items} ariaLabel="Delikli levha ısıtılıyor" />
    <Plot x={[0, 12]} y={[999.0, 1000.1]} height={200} items={water} xLabel="T (°C)" yLabel="ρ (kg/m³)" ariaLabel="Suyun özkütlesi ve sıcaklık" />
  </>} side={<>
    <Panel title="Delikli levha">
      <Choice options={Object.entries(MAT).filter(([k]) => k !== 'tahta').map(([value, [label]]) => ({ value, label }))} value={s.plate} onChange={(plate) => set({ plate })} />
      <Slider label="ΔT" value={s.dTv} min={-100} max={300} step={10} unit="°C" onChange={(dTv) => set({ dTv })} />
    </Panel>
    <Panel title="Suyun düzensiz genleşmesi">
      <Slider label="Su sıcaklığı" value={s.Tw} min={0} max={12} step={0.5} unit="°C" onChange={(Tw) => set({ Tw })} />
    </Panel>
    <Readouts title="Hesap" items={[
      ['Yüzey', `ΔA ≈ A₀·2λ·ΔT → alan %${fmt(2 * l * s.dTv * 100, 4)} değişir`],
      ['Hacim', `ΔV ≈ V₀·3λ·ΔT → hacim %${fmt(3 * l * s.dTv * 100, 4)} değişir`],
      ['Delik', s.dTv > 0 ? 'Isıtılınca delik de büyür (levha fotoğraf gibi büyür).' : s.dTv < 0 ? 'Soğutulunca delik küçülür.' : '—', 'ok'],
      ['Su', s.Tw < 4 ? '0–4 °C arasında ısıtılınca büzülür (özkütle artar).' : s.Tw > 4 ? '4 °C üstünde ısıtılınca genleşir.' : '4 °C: özkütle en büyük.'],
    ]} />
    <Steps title="Kural" lines={['Katı levhadaki delik, delik yerinde aynı maddeden parça varmış gibi genleşir.', 'Yüzey genleşme katsayısı ≈ 2λ, hacim genleşme katsayısı ≈ 3λ.', 'Su 4 °C\'de en yoğundur: göller yüzeyden donar, dipte 4 °C su kalır; canlılar yaşar.', 'Sıvılar katılardan daha çok genleşir; gazlar en çok genleşir.']} />
  </>} />;
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const View = { iletim: Conduction, cubuk: Rod, hacim: Volume }[s.mode];
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><View s={s} set={set} /></div>;
}

export default {
  Lab,
  initial: { mode: 'iletim', mat: 'bakir', L: 20, A: 1, dT: 80, way: 0, r1: 'aluminyum', r2: 'demir', L0: 100, dTr: 100, bimetal: false, plate: 'aluminyum', dTv: 200, Tw: 8 },
  focus: [{ mode: 'iletim' }, { mode: 'cubuk' }],
  intro: 'Bir ucu ısıtılan çubukta mum parçalarının sırayla düşmesini izle (iletim), metal çubukları ısıtıp uzamaları karşılaştır, çift metal şeridi bük ve delikli levhanın genleşmesini gör.',
  lesson: [
    { id: 'yollar', t: 0, title: 'Isı üç yolla yayılır', context: 'Ocaktaki tencerenin sapı ısınır, üstündeki hava yükselir, ocağın yanında elini tutunca yüzün ısınır.',
      say: 'İletim: katıda tanecikler yerinde titreşerek enerjiyi komşusuna verir.\nKonveksiyon: sıvı ve gazlarda ısınan kısım genleşip yükselir, yerine soğuk akışkan gelir.\nIşıma: enerji elektromanyetik dalgayla taşınır; madde gerektirmez.',
      setup: { mode: 'iletim', mat: 'bakir', L: 20, A: 1, dT: 80, way: 2 }, look: 'Alttaki listeden olayları seç; her birinin yolunu oku.',
      ask: { q: 'Güneş enerjisi Dünya\'ya hangi yolla ulaşır?', choices: ['İletim', 'Konveksiyon', 'Işıma'], answer: 2, why: 'Uzay boşluğunda tanecik yok; yalnız ışıma madde gerektirmez.' },
      rule: 'Katı → iletim, akışkan → konveksiyon, boşluk → ışıma.' },
    { id: 'iletim-hizi', t: 0, title: 'İletim hızı neye bağlı?', say: 'Çubuğun bir ucunu ısıt: ısı akış hızı Q/t = k·A·ΔT/L. Kesit büyürse ve sıcaklık farkı artarsa hızlanır; çubuk uzarsa yavaşlar. k (iletim katsayısı) maddeye bağlıdır: metaller iyi, cam ve tahta kötü iletkendir.',
      setup: { mode: 'iletim', mat: 'bakir', L: 20, A: 1, dT: 80 }, look: '▶ Isıt: bakırda raptiyeler hızla düşüyor. Malzemeyi cam yap: neredeyse hiç düşmüyor.',
      ask: { q: 'Kesit alanı iki katına, boyu da iki katına çıkarılırsa iletim hızı?', choices: ['İki katına çıkar', 'Değişmez', 'Yarıya iner'], answer: 1, why: 'A/L oranı aynı kalır.' },
      rule: 'Q/t ∝ k·A·ΔT/L.' },
    { id: 'uzama', t: 1, title: 'Isıtılan çubuk uzar', context: 'Yaz sıcağında elektrik telleri sarkar, kışın gerilir.',
      say: 'Isıtılan katının tanecikleri daha geniş titreşir, aralarındaki ortalama uzaklık artar. Boyca uzama ΔL = L₀·λ·ΔT.\nλ (uzama katsayısı) maddenin ayırt edici özelliğidir.',
      setup: { mode: 'cubuk', r1: 'aluminyum', r2: 'demir', L0: 100, dTr: 100, bimetal: false }, look: 'Aynı boy ve sıcaklık artışında alüminyum demirden daha çok uzar.',
      ask: { q: 'Demir çubuğun boyu iki katına çıkarılırsa aynı ΔT\'de uzama?', choices: ['Aynı', 'İki katına çıkar', 'Dört katına çıkar'], answer: 1, why: 'ΔL ∝ L₀.' },
      rule: 'ΔL = L₀·λ·ΔT.' },
    { id: 'bimetal', t: 1, title: 'Çift metal şerit ve delik', say: 'Farklı λ\'lı iki metal perçinlenirse ısıtılınca çok uzayan dış yayda kalır: şerit az uzayanın tarafına bükülür. Termostat ve yangın alarmları böyle çalışır.\nDelikli levha ısıtılınca delik de büyür; delik, oradan çıkarılan parçanın genleşeceği kadar genişler.',
      setup: { mode: 'cubuk', r1: 'pirinc', r2: 'demir', L0: 100, dTr: 200, bimetal: true }, look: 'Pirinç (λ büyük) dışta kaldı. ΔT\'yi negatif yap: şerit ters yöne bükülür.',
      ask: { q: 'Cam kavanozun metal kapağı açılmıyorsa ne yapılır?', choices: ['Kapak soğutulur', 'Kapak sıcak suya tutulur', 'Kavanoz ısıtılır'], answer: 1, why: 'Metalin λ\'sı camınkinden büyük: ısıtılınca kapak camdan çok genleşir, gevşer.' },
      rule: 'Isıtılan çift metal λ\'sı küçük olan tarafa bükülür; delik genleşir.' },
  ],
  questions: [
    q({ id: 'yollar', t: 0, exam: 'TYT', title: 'Isı aktarım yolları', topic: 'Enerji iletim yolları',
      stem: 'I. Kaloriferin bulunduğu odanın tavanının yakınındaki havanın daha sıcak olması\nII. Metal kaşığın sıcak çay içinde ısınması\nIII. Şömineye dönük yüzün ısınması\nOlaylarında ısının aktarım yolları sırasıyla hangileridir?',
      choices: { A: 'İletim, konveksiyon, ışıma', B: 'Konveksiyon, iletim, ışıma', C: 'Işıma, iletim, konveksiyon', D: 'Konveksiyon, ışıma, iletim', E: 'İletim, ışıma, konveksiyon' }, answer: 'B',
      setup: { mode: 'iletim', way: 1 }, build: 'İletim modu; olay listesinden kalorifer ve korkuluk örneklerini incele.', look: 'Akışkan → konveksiyon; katı → iletim; uzaktan → ışıma.',
      explanation: 'Isınan hava yükselir (konveksiyon); kaşık katıdır (iletim); şömineden yüze ışıma.', rule: 'Ortama bak: katı, akışkan, boşluk.' }),
    q({ id: 'iletim', t: 0, exam: 'TYT', title: 'İletim hızı', topic: 'Enerji iletim yolları',
      stem: 'Aynı maddeden yapılmış K ve L çubuklarının uzunlukları sırasıyla L ve 2L, kesit alanları A ve 4A\'dır. Uçları arasındaki sıcaklık farkları eşittir.\nL çubuğundaki ısı iletim hızı K\'dekinin kaç katıdır?',
      choices: { A: '1/2', B: '1', C: '2', D: '4', E: '8' }, answer: 'C',
      setup: { mode: 'iletim', mat: 'bakir', L: 20, A: 1, dT: 80 }, build: 'İletim: önce L = 20 cm, A = 1 cm²; sonra L = 40 cm, A = 4 cm².', look: 'Q/t satırı iki katına çıkıyor.',
      explanation: 'Q/t ∝ A/L: K için A/L, L için 4A/2L = 2A/L → 2 katı.', rule: 'Q/t ∝ A·ΔT/L.' }),
    q({ id: 'uzama', t: 1, exam: 'TYT', title: 'İki çubuğun uzaması', topic: 'Genleşme',
      stem: 'İlk boyları L ve 2L olan X ve Y çubukları sıcaklıkları sırasıyla ΔT ve 2ΔT kadar artırıldığında eşit miktarda uzuyor.\nUzama katsayıları oranı λ_X / λ_Y kaçtır?',
      choices: { A: '1/4', B: '1/2', C: '1', D: '2', E: '4' }, answer: 'E',
      setup: { mode: 'cubuk', r1: 'aluminyum', r2: 'demir', L0: 100, dTr: 100 }, build: 'Boyca uzama: L₀ ve ΔT kaydırıcılarıyla dene.', look: 'ΔL = L₀·λ·ΔT.',
      explanation: 'L·λ_X·ΔT = 2L·λ_Y·2ΔT → λ_X = 4λ_Y → oran 4.', rule: 'ΔL = L₀·λ·ΔT; eşitle ve sadeleştir.' }),
    q({ id: 'bimetal', t: 1, exam: 'TYT', title: 'Çift metal şerit', topic: 'Genleşme',
      stem: 'Uzama katsayısı λ_K > λ_L olan K ve L metal şeritleri perçinlenerek düz bir çift metal şerit yapılmıştır. Şerit ısıtılırsa nasıl davranır?',
      choices: { A: 'Düz kalır', B: 'K tarafına bükülür', C: 'L tarafına bükülür', D: 'Önce K, sonra L tarafına bükülür', E: 'Kısalır' }, answer: 'C',
      setup: { mode: 'cubuk', r1: 'pirinc', r2: 'demir', L0: 100, dTr: 200, bimetal: true }, build: 'Boyca uzama: çift metal şerit, üst pirinç (K), alt demir (L), ΔT = +200 °C.', look: 'Pirinç dış yayda, şerit demir tarafına bükülüyor.',
      explanation: 'K daha çok uzar; uzun kalan dış yayda olur. Şerit az uzayan L tarafına bükülür.', rule: 'Isıtınca λ küçük tarafa bükülür.' }),
  ],
  tips: [
    { title: 'Aktarım yolu', see: '"hangi yolla", günlük olaylar', look: 'İletim modundaki olay listesi.', rule: 'Katı → iletim, akışkan → konveksiyon, boşluk/uzaktan → ışıma.' },
    { title: 'İletim hızı', see: '"kesit", "uzunluk", "iletkenlik"', look: 'Q/t satırı.', rule: 'Q/t ∝ k·A·ΔT/L.' },
    { title: 'Boyca uzama', see: '"eşit miktarda uzar", "ΔL"', look: 'Boyca uzama modu.', rule: 'ΔL = L₀·λ·ΔT.', trap: 'λ yalnız maddeye bağlıdır; boyla değişmez.' },
    { title: 'Çift metal ve delik', see: '"perçinlenmiş", "delikli levha"', look: 'Çift metal anahtarı, yüzey modu.', rule: 'Isıtınca λ küçük tarafa bükülür; delik büyür.' },
  ],
};
