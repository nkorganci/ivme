import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { PlayBar, fmt, q, sample, sci, useClock } from '../labkit.jsx';

const MODES = [{ value: 'saat', label: 'Işık saati' }, { value: 'uzunluk', label: 'Uzunluk büzülmesi' }, { value: 'muon', label: 'Müon deneyi' }, { value: 'enerji', label: 'Kütle–enerji' }];
const C = 3; // gösterimde ışık hızı (birim/s)
const Lc = 3; // ışık saatinin yüksekliği
const gammaOf = (b) => 1 / Math.sqrt(1 - b * b);
const tri = (u) => { const f = u - 2 * Math.floor(u / 2); return f <= 1 ? f : 2 - f; }; // 0→1→0

function Clock({ s, t }) {
  const g = gammaOf(s.beta); const v = s.beta * C;
  const tau = t / g; // roketteki saat
  const half = Lc / C; // öz yarım tur (s)
  const yAt = (tt) => Lc * tri(tt / g / half);
  const rocket = [{ type: 'segment', from: [-1, 0], to: [1, 0], color: 'black', width: 4 }, { type: 'segment', from: [-1, Lc], to: [1, Lc], color: 'black', width: 4 },
    { type: 'segment', from: [0, 0], to: [0, Lc], color: 'line', dashed: true }, { type: 'point', x: 0, y: yAt(t), color: 'warn', r: 7 }, { type: 'text', x: 0, y: -0.35, text: `L = ${Lc} birim`, anchor: 'middle', dy: 8, color: 'ink' }];
  const ground = [{ type: 'segment', from: [v * t - 1, 0], to: [v * t + 1, 0], color: 'black', width: 4 }, { type: 'segment', from: [v * t - 1, Lc], to: [v * t + 1, Lc], color: 'black', width: 4 },
    { type: 'poly', points: sample((tt) => tt, 0, t, 300).map(([tt]) => [v * tt, yAt(tt)]), color: 'warn', width: 2 }, { type: 'point', x: v * t, y: yAt(t), color: 'warn', r: 7 }];
  // Pisagor üçgeni: ilk yarım tur
  const th = g * half;
  if (t >= th) ground.push({ type: 'segment', from: [0, 0], to: [v * th, 0], color: 'blue', width: 2 }, { type: 'segment', from: [v * th, 0], to: [v * th, Lc], color: 'green', width: 2 }, { type: 'segment', from: [0, 0], to: [v * th, Lc], color: 'red', width: 2 },
    { type: 'text', x: (v * th) / 2, y: 0, text: 'v·Δt/2', anchor: 'middle', dy: 14, color: 'blue' }, { type: 'text', x: v * th, y: Lc / 2, text: 'L', dx: 5, color: 'green' }, { type: 'text', x: (v * th) / 2 - 0.3, y: Lc / 2 + 0.3, text: 'c·Δt/2', anchor: 'end', color: 'red' });
  return { rocket, ground, g, tau, ticksG: Math.floor(tau / (2 * half)), xmax: Math.max(8, v * 6 + 2) };
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const g = gammaOf(s.beta);
  const clock = useClock(6, [s.mode, s.beta], 1, false);
  const [t] = clock;
  let visual; let side; let top = null;
  const gammaPlot = <Plot x={[0, 1]} y={[1, 7]} height={180} items={[{ type: 'poly', points: sample(gammaOf, 0, 0.99, 200), color: 'navy', width: 2.4 }, { type: 'point', x: s.beta, y: Math.min(7, g), color: 'red', r: 6 }, { type: 'vline', x: 1, color: 'bad', dashed: true }]} xLabel="v/c" yLabel="γ" ariaLabel="γ–hız grafiği" />;
  const speed = <Slider label="Hız v/c" value={s.beta} min={0} max={0.99} step={0.01} onChange={(beta) => set({ beta })} />;
  if (s.mode === 'saat') {
    const c = Clock({ s, t });
    top = <PlayBar clock={clock} T={6} label="▶ Saatleri çalıştır" />;
    visual = <div className="kit-stack">
      <div className="kit-pair">
        <div><p className="muted small">Roketteki gözlemci: ışık dik gidip gelir</p><Plot x={[-4, 4]} y={[-0.8, 3.6]} equal axes={false} items={c.rocket} ariaLabel="Roket çerçevesinde ışık saati" /></div>
        <div>{gammaPlot}</div>
      </div>
      <div><p className="muted small">Yerdeki gözlemci: roket hareket ettiği için ışık çapraz (daha uzun) yol alır</p>
        <Plot x={[-1.5, c.xmax]} y={[-0.8, 3.6]} equal axes={false} items={c.ground} ariaLabel="Yer çerçevesinde ışık saati" /></div>
    </div>;
    side = <>
      <Panel title="Roket">{speed}</Panel>
      <Readouts title="Saatler" items={[['γ', `1/√(1 − v²/c²) = ${fmt(g, 3)}`, 'ok'], ['Yer saati', `${fmt(t, 2)} s`], ['Roket saati (yerden bakınca)', `${fmt(c.tau, 2)} s = t/γ`], ['Öz tik süresi', `Δt₀ = 2L/c = ${fmt((2 * Lc) / C, 2)} s → yerde Δt = γ·Δt₀ = ${fmt(g * (2 * Lc) / C, 2)} s`]]} />
      <Steps title="Kural" lines={['1. postulat: Fizik yasaları bütün eylemsiz çerçevelerde aynıdır.', '2. postulat: Işığın boşluktaki hızı her gözlemci için c\'dir; kaynağın ya da gözlemcinin hızına bağlı değildir.', 'c aynı kalıp yol uzayınca zaman uzar: Δt = γ·Δt₀ (Δt₀: olayla aynı yerdeki saatin ölçtüğü öz zaman).', 'Hareketli saat yavaş işler; bu etki iki yönlüdür ve ancak c\'ye yakın hızlarda belirgindir.']} />
    </>;
  } else if (s.mode === 'uzunluk') {
    const L = s.L0 / g;
    const ship = (y, len, label, color) => [{ type: 'poly', points: [[0, y], [len * 0.85, y], [len, y + 0.5], [len * 0.85, y + 1], [0, y + 1]], closed: true, color, fill: color, fillOpacity: 0.2 }, { type: 'text', x: 0, y: y + 1, text: label, dy: -6, color: 'ink' }];
    visual = <div className="kit-stack">
      <Plot x={[-5, 110]} y={[-0.5, 4.5]} height={210} yTickStep={10} items={[...ship(2.8, s.L0, `Durgunken (öz uzunluk) L₀ = ${fmt(s.L0)} m`, 'blue'), ...ship(0.4, L, `v = ${fmt(s.beta)}c ile giderken L = ${fmt(L, 1)} m`, 'red'), { type: 'arrow', from: [L + 3, 0.9], to: [L + 13, 0.9], color: 'red', width: 2 }]} xLabel="x (m)" ariaLabel="Uzunluk büzülmesi" />
      {gammaPlot}
    </div>;
    side = <>
      <Panel title="Gemi">{speed}<Slider label="Öz uzunluk L₀" value={s.L0} min={20} max={100} step={10} unit="m" onChange={(L0) => set({ L0 })} /></Panel>
      <Readouts title="Ölçüm" items={[['γ', fmt(g, 3)], ['Yerden ölçülen boy', `L = L₀/γ = ${fmt(L, 2)} m`, 'ok'], ['Gemi genişliği', 'değişmez (hareket doğrultusuna dik)']]} />
      <Steps title="Kural" lines={['Hareket doğrultusundaki uzunluk kısalır: L = L₀/γ. Dik boyutlar değişmez.', 'Öz uzunluk L₀ cisme göre durgun gözlemcinin ölçtüğüdür ve en büyük değerdir.', 'Gemideki astronot kendi gemisini L₀ olarak ölçer.']} />
    </>;
  } else if (s.mode === 'muon') {
    const tau0 = 2.2e-6; const v = s.beta * 3e8;
    const classical = v * tau0; const rel = classical * g;
    const H = s.H * 1000;
    const items = [{ type: 'rect', x: -1, y: 0, w: 2, h: s.H, color: 'var(--chart-cyan)', opacity: 0.12 }, { type: 'hline', y: 0, color: 'ink', dashed: false, width: 2 },
      { type: 'segment', from: [-0.4, s.H], to: [-0.4, Math.max(0, s.H - classical / 1000)], color: 'blue', width: 4 }, { type: 'text', x: -0.45, y: Math.max(0, s.H - classical / 1000), text: `klasik: ${fmt(classical, 0)} m`, anchor: 'end', color: 'blue' },
      { type: 'segment', from: [0.4, s.H], to: [0.4, Math.max(0, s.H - rel / 1000)], color: 'red', width: 4 }, { type: 'text', x: 0.45, y: Math.max(0, s.H - rel / 1000), text: `göreli: ${fmt(rel, 0)} m`, color: 'red' },
      { type: 'point', x: 0, y: s.H, color: 'warn', r: 7, label: 'müon oluşur' }];
    visual = <Plot x={[-3, 3]} y={[-0.5, 16]} height={380} xTickStep={10} items={items} yLabel="yükseklik (km)" ariaLabel="Atmosferde müonun aldığı yol" />;
    side = <>
      <Panel title="Müon">{speed}<Slider label="Oluşma yüksekliği" value={s.H} min={5} max={15} step={1} unit="km" onChange={(Hh) => set({ H: Hh })} /></Panel>
      <Readouts title="Hesap" items={[['Öz ömür', 'τ₀ = 2,2 μs'], ['Klasik yol', `v·τ₀ = ${fmt(classical, 0)} m`], ['Yerden bakınca ömür', `γ·τ₀ = ${fmt(g * 2.2, 2)} μs`], ['Göreli yol', `v·γ·τ₀ = ${fmt(rel, 0)} m`, rel >= H ? 'ok' : undefined], ['Müonun gözünden', `atmosfer kalınlığı ${fmt(H / g / 1000, 2)} km (L₀/γ)`]]} />
      <Note>{rel >= H ? 'Müonların çoğu yere ulaşabilir: gözlemle uyumlu.' : 'Bu hızda müonlar ortalama olarak yere ulaşamaz; hızı artır.'}</Note>
      <Steps title="Kural" lines={['Yerdeki gözlemciye göre müonun saati yavaşlar (zaman genişlemesi).', 'Müona göre ise atmosfer kısalır (uzunluk büzülmesi). İki açıklama aynı sonucu verir.']} />
    </>;
  } else {
    const m = s.m; // kg
    const E0 = m * 9e16;
    const items = [{ type: 'poly', points: sample((b) => (gammaOf(b) - 1), 0, 0.99, 200), color: 'red', width: 2.4 }, { type: 'poly', points: sample((b) => 0.5 * b * b, 0, 1, 100), color: 'blue', width: 2, dashed: true },
      { type: 'vline', x: 1, color: 'bad' }, { type: 'point', x: s.beta, y: Math.min(6, g - 1), color: 'red', r: 6 }, { type: 'text', x: 0.6, y: 0.2, text: 'klasik ½mv²', color: 'blue' }, { type: 'text', x: 0.72, y: 2.6, text: 'göreli (γ − 1)mc²', color: 'red' }];
    visual = <Plot x={[0, 1.05]} y={[0, 6]} height={320} items={items} xLabel="v/c" yLabel="E_k / mc²" ariaLabel="Göreli ve klasik kinetik enerji" />;
    side = <>
      <Panel title="Cisim">{speed}<Choice options={[{ value: 0.001, label: '1 g' }, { value: 1, label: '1 kg' }, { value: 9.11e-31, label: 'elektron' }]} value={m} onChange={(mm) => set({ m: mm })} /></Panel>
      <Readouts title="Enerji" items={[['Durgun enerji', `E₀ = mc² = ${sci(E0)} J`, 'ok'], ['Toplam enerji', `E = γmc² = ${fmt(g, 3)}·E₀`], ['Kinetik enerji', `(γ − 1)mc² = ${fmt(g - 1, 3)}·E₀`]]} />
      <Steps title="Kural" lines={['Kütle bir enerji biçimidir: E₀ = mc². Çekirdek tepkimelerinde ve parçacık–karşıt parçacık yok olmasında kütle enerjiye dönüşür.', 'Kinetik enerji (γ − 1)mc²; küçük hızlarda ½mv²\'ye yaklaşır.', 'v → c iken enerji sonsuza gider: kütleli bir cisim ışık hızına ulaşamaz.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'saat', beta: 0.8, L0: 100, H: 10, m: 0.001 };

export default {
  Lab,
  initial,
  focus: [{}],
  intro: 'Bir ışık saatini önce roketteki, sonra yerdeki gözlemcinin gözünden izle; ışık hızı herkes için aynı kalınca zamanın nasıl genişlediğini Pisagor üçgeninden gör. Uzunluk büzülmesini, atmosferde müonların yere ulaşmasını ve E = mc² ilişkisini dene.',
  lesson: [
    { id: 'postulat', t: 0, title: 'İki postulat', context: 'Michelson–Morley deneyi ışık hızının Dünya\'nın hareket yönüne göre değişmediğini gösterdi.',
      say: 'Einstein iki varsayımla başladı: (1) Fizik yasaları bütün eylemsiz çerçevelerde aynıdır. (2) Işığın boşluktaki hızı her gözlemci için aynıdır (c).\nİkinci postulat günlük sezgimize aykırıdır: ışığa doğru koşsanız da ölçtüğünüz hız c kalır.',
      setup: { mode: 'saat', beta: 0.8 }, look: '▶ ile çalıştır: iki gözlemci de ışığın hızını c ölçer ama yolu farklı görür.',
      ask: { q: '0,5c ile giden roketten ileri gönderilen ışığın hızını yerdeki gözlemci ne ölçer?', choices: ['1,5c', 'c', '0,5c'], answer: 1, why: 'Işık hızı kaynağın hızından bağımsızdır.' },
      rule: 'c herkes için aynı.' },
    { id: 'zaman', t: 0, title: 'Zaman genişlemesi', say: 'Rokette ışık L yüksekliğini dik gider. Yerdeki gözlemci roket ilerlediği için ışığın çapraz gittiğini görür. Hız aynı (c), yol daha uzun → süre daha uzun.\nPisagor: (cΔt/2)² = L² + (vΔt/2)² → Δt = γ·Δt₀.',
      setup: { mode: 'saat', beta: 0.8 }, look: 'v = 0,8c: γ = 5/3. Roketin 1 tiki yerde 1,67 kat uzun sürüyor.',
      ask: { q: '0,6c hızla giden rokette 8 s süren olay yerdeki gözlemciye göre kaç s sürer?', choices: ['6,4', '8', '10'], answer: 2, why: 'γ = 1/0,8 = 1,25 → 8·1,25 = 10 s.' },
      rule: 'Δt = γ·Δt₀; öz zaman en kısadır.' },
    { id: 'uzunluk', t: 0, title: 'Uzunluk büzülmesi', say: 'Hareket eden cismin hareket doğrultusundaki boyu kısalmış ölçülür: L = L₀/γ. Dik boyutlar değişmez.',
      setup: { mode: 'uzunluk', beta: 0.8, L0: 100 }, look: '100 m\'lik gemi 0,8c\'de 60 m.',
      ask: { q: 'Gemideki astronot kendi gemisinin boyunu kaç m ölçer? (L₀ = 100 m, v = 0,8c)', choices: ['60', '100', '167'], answer: 1, why: 'Astronota göre gemi durgundur: öz uzunluk.' },
      rule: 'L = L₀/γ; öz uzunluk en büyüktür.' },
    { id: 'muon', t: 0, title: 'Müonlar yere nasıl ulaşır?', say: 'Atmosferin üst katmanında oluşan müonların öz ömrü 2,2 μs. Klasik hesapla ancak ≈ 660 m yol alabilirler ama yerde bolca gözlenirler. Görelilik iki eşdeğer açıklama verir: yerden bakınca müonun ömrü uzar; müondan bakınca atmosfer kısalır.',
      setup: { mode: 'muon', beta: 0.995, H: 10 }, look: '0,995c: γ ≈ 10, göreli yol ≈ 6,6 km.',
      ask: { q: 'Müonun gözünden 10 km\'lik atmosfer (γ = 10) kaç km görünür?', choices: ['1', '10', '100'], answer: 0, why: 'L = L₀/γ = 1 km.' },
      rule: 'Zaman genişlemesi ve uzunluk büzülmesi aynı olayın iki yüzüdür.' },
    { id: 'enerji', t: 0, title: 'E = mc²', say: 'Kütle de bir enerji biçimidir. 1 g kütlenin durgun enerjisi 9·10¹³ J\'dür. Hız arttıkça kinetik enerji (γ − 1)mc² sonsuza gider; kütleli cisim c\'ye ulaşamaz.',
      setup: { mode: 'enerji', beta: 0.8, m: 0.001 }, look: 'Kırmızı eğri v → c iken dikleşiyor; mavi (klasik) eğri bunu göremiyor.',
      ask: { q: '2 g kütlenin tamamı enerjiye dönüşürse kaç J açığa çıkar? (c = 3·10⁸ m/s)', choices: ['1,8·10¹⁴', '6·10⁵', '9·10¹³'], answer: 0, why: '0,002·9·10¹⁶ = 1,8·10¹⁴ J.' },
      rule: 'E₀ = mc²; E_k = (γ − 1)mc².' },
  ],
  questions: [
    q({ id: 'zaman', t: 0, exam: 'AYT', title: 'Zaman genişlemesi', topic: 'Özel Görelilik',
      stem: 'Yere göre 0,8c hızla giden bir uzay aracındaki astronot, araçtaki bir lambanın 6 s yandığını ölçüyor.\nYerdeki gözlemciye göre lamba kaç s yanmıştır?',
      choices: { A: '3,6', B: '4,8', C: '6', D: '7,5', E: '10' }, answer: 'E',
      setup: { mode: 'saat', beta: 0.8 }, build: 'Işık saati: v = 0,8c.', look: 'γ = 5/3.',
      explanation: 'γ = 1/√(1 − 0,64) = 1/0,6 = 5/3. Δt = γ·Δt₀ = 6·5/3 = 10 s.', rule: 'Öz zamanı γ ile çarp.' }),
    q({ id: 'uzunluk', t: 0, exam: 'AYT', title: 'Uzunluk büzülmesi', topic: 'Özel Görelilik',
      stem: 'Durgunken boyu 50 m olan bir uzay aracı yere göre 0,6c hızla gidiyor.\nYerdeki gözlemci aracın boyunu kaç m ölçer?',
      choices: { A: '30', B: '40', C: '50', D: '62,5', E: '80' }, answer: 'B',
      setup: { mode: 'uzunluk', beta: 0.6, L0: 50 }, build: 'Uzunluk: v = 0,6c, L₀ = 50 m.', look: 'L = 40 m.',
      explanation: 'γ = 1,25 → L = 50/1,25 = 40 m.', rule: 'L = L₀/γ.' }),
    q({ id: 'postulat', t: 0, exam: 'AYT', title: 'Postulatlar', topic: 'Özel Görelilik',
      stem: 'Özel görelilik kuramına göre;\nI. Işığın boşluktaki hızı, ışık kaynağının hızına bağlı değildir.\nII. Fizik yasaları bütün eylemsiz gözlem çerçevelerinde aynıdır.\nIII. Hareketli bir saat, ona göre durgun gözlemcinin saatinden hızlı işler.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'I ve III', E: 'I, II ve III' }, answer: 'C',
      setup: { mode: 'saat', beta: 0.6 }, build: 'Işık saati.', look: 'Roket saati yavaş.',
      explanation: 'I ve II postulatlardır. Hareketli saat yavaş işler (III yanlış).', rule: 'Hareketli saat yavaş.' }),
    q({ id: 'enerji', t: 0, exam: 'AYT', title: 'Kütle–enerji', topic: 'Özel Görelilik',
      stem: 'Bir çekirdek tepkimesinde toplam kütle 4·10⁻³⁰ kg azalıyor.\nAçığa çıkan enerji kaç J\'dür? (c = 3·10⁸ m/s)',
      choices: { A: '1,2·10⁻²¹', B: '3,6·10⁻¹³', C: '1,2·10⁻¹³', D: '3,6·10⁻¹⁴', E: '3,6·10⁻¹²' }, answer: 'B',
      setup: { mode: 'enerji', beta: 0.5, m: 0.001 }, build: 'Kütle–enerji.', look: 'E = Δm·c².',
      explanation: 'E = 4·10⁻³⁰ · 9·10¹⁶ = 3,6·10⁻¹³ J.', rule: 'E = Δm·c².' }),
  ],
  tips: [
    { title: 'Zaman', see: '"araçtaki gözlemci … s ölçüyor"', look: 'Işık saati.', rule: 'Δt = γΔt₀ (öz zaman en kısa).', trap: 'Öz zamanı ölçenin kim olduğunu karıştırmak.' },
    { title: 'Uzunluk', see: '"durgunken boyu"', look: 'Uzunluk büzülmesi.', rule: 'L = L₀/γ; dik boyut aynı.' },
    { title: 'γ değerleri', see: '0,6c, 0,8c', look: 'γ grafiği.', rule: '0,6c → 1,25; 0,8c → 5/3.' },
  ],
};
