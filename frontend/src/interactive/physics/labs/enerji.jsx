import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { Bars, G, PlayBar, clamp, fmt, q, rad, sample, springPoints, useClock } from '../labkit.jsx';

const MODES = [{ value: 'is', label: 'İş ve güç' }, { value: 'parkur', label: 'Enerji parkuru' }, { value: 'yay', label: 'Yay ve rampa' }];
const PROFILES = { sabit: 'Sabit kuvvet', yay: 'Yay kuvveti (F = kx)', parcali: 'Parçalı kuvvet' };

/** Kosinüs geçişli parkur: kontrol noktaları x = 0, 4, 8, 12, 16. */
const trackY = (s, x) => {
  const P = [[0, s.h0], [4, 0], [8, s.h2], [12, 0], [16, s.h4]];
  const i = clamp(Math.floor(x / 4), 0, 3);
  const [x0, y0] = P[i]; const [x1, y1] = P[i + 1];
  const u = clamp((x - x0) / (x1 - x0), 0, 1);
  return y0 + (y1 - y0) * (1 - Math.cos(Math.PI * u)) / 2;
};
const slopeAt = (s, x) => (trackY(s, x + 0.005) - trackY(s, x - 0.005)) / 0.01;
const inFriction = (s, x) => s.fric && x >= 10.5 && x <= 13.5;

function simulate(s) {
  const out = []; const dt = 0.01; let x = 0.02; let dir = 1; let heat = 0; const E0 = s.m * G * trackY(s, x);
  let stopped = false;
  for (let k = 0; k <= 1500; k += 1) {
    const y = trackY(s, x); const Ek = Math.max(0, E0 - s.m * G * y - heat);
    out.push({ x, y, Ek, Ep: s.m * G * y, heat, v: Math.sqrt((2 * Ek) / s.m) });
    if (stopped) continue;
    const slope = slopeAt(s, x); const cosA = 1 / Math.sqrt(1 + slope * slope);
    let v = Math.sqrt((2 * Ek) / s.m);
    if (v < 0.05) {
      if (Math.abs(slope) < 0.02 && inFriction(s, x)) { stopped = true; continue; }
      dir = slope > 0 ? -1 : slope < 0 ? 1 : dir; v = 0.05;
    }
    const ds = v * dt; const nx = x + dir * ds * cosA;
    if (inFriction(s, x)) heat += s.mu * s.m * G * cosA * ds;
    if (nx <= 0 || nx >= 16) { stopped = true; continue; }
    x = nx;
  }
  return { out, E0 };
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const T = s.mode === 'parkur' ? 15 : s.mode === 'yay' ? 4 : 1;
  const clock = useClock(T, [s.mode, s.h0, s.h2, s.h4, s.m, s.fric, s.mu, s.k, s.xc, s.ramp, s.mu2], 1, false);
  const [t] = clock;
  let visual; let side; let top = null;
  if (s.mode === 'is') {
    const F = (x) => (s.profile === 'sabit' ? s.F : s.profile === 'yay' ? s.kf * x : x < 2 ? s.F : x < 4 ? s.F * 0.5 : -s.F * 0.5);
    const along = s.profile === 'sabit' ? Math.cos(rad(s.th)) : 1;
    const W = sample((x) => F(x) * along, 0, s.d, 400).reduce((acc, [, f], i, arr) => (i ? acc + ((f + arr[i - 1][1]) / 2) * (s.d / 400) : 0), 0);
    const P = W / s.time;
    const ymax = Math.max(10, s.F * 1.2, s.kf * 6.2);
    const items = [{ type: 'area', f: (x) => F(x) * along, from: 0, to: s.d, color: W >= 0 ? 'ok' : 'bad' }, { type: 'fn', f: (x) => F(x) * along, color: 'navy', width: 2.6, domain: [0, 6] },
      { type: 'hline', y: 0, color: 'ink', dashed: false }, { type: 'point', x: s.d, y: 0, color: 'red', r: 7, onDrag: (x) => set({ d: clamp(Math.round(x * 4) / 4, 0.25, 6) }), aria: 'Yer değiştirme' },
      { type: 'text', x: s.d / 2, y: (F(s.d / 2) * along) / 2, text: `W = ${fmt(W, 1)} J`, anchor: 'middle', color: 'ink' }];
    visual = <Plot x={[0, 6.2]} y={[-ymax * 0.6, ymax]} height={340} items={items} xLabel="x (m)" yLabel="F·cos θ (N)" ariaLabel="Kuvvet–yol grafiği ve iş" />;
    side = <>
      <Panel title="Kuvvet">
        <Choice options={Object.entries(PROFILES).map(([value, label]) => ({ value, label }))} value={s.profile} onChange={(profile) => set({ profile })} />
        {s.profile === 'yay' ? <Slider label="Yay sabiti k" value={s.kf} min={2} max={20} step={1} unit="N/m" onChange={(kf) => set({ kf })} />
          : <Slider label="Kuvvet F" value={s.F} min={2} max={50} step={1} unit="N" onChange={(F2) => set({ F: F2 })} />}
        {s.profile === 'sabit' && <Slider label="Kuvvet ile yol arasındaki açı θ" value={s.th} min={0} max={180} step={1} unit="°" onChange={(th) => set({ th })} />}
        <Slider label="Yer değiştirme d" value={s.d} min={0.25} max={6} step={0.25} unit="m" onChange={(d) => set({ d })} />
        <Slider label="Süre" value={s.time} min={1} max={10} step={1} unit="s" onChange={(time) => set({ time })} />
      </Panel>
      <Readouts title="Hesap" items={[['İş', s.profile === 'sabit' ? `W = F·d·cos θ = ${fmt(W, 2)} J` : s.profile === 'yay' ? `W = ½kx² = ${fmt(W, 2)} J (üçgen alanı)` : `W = grafiğin altındaki alan = ${fmt(W, 2)} J`, 'ok'], ['Güç', `P = W/t = ${fmt(P, 2)} W`], ['İşaret', W > 0 ? 'Pozitif iş: enerji aktarıldı' : W < 0 ? 'Negatif iş: enerji alındı (sürtünme gibi)' : 'Sıfır iş']]} />
      <Steps title="Kural" lines={['İş = kuvvetin yol doğrultusundaki bileşeni × yol: W = F·d·cos θ (J).', 'Kuvvet yola dik ise iş sıfırdır (θ = 90°): taşıdığın çantayı yatay yürürken iş yapmazsın.', 'F–x grafiğinin altındaki alan işi verir; değişken kuvvette de geçerlidir.', 'Güç, işin yapılma hızıdır: P = W/t (W, watt).']} />
    </>;
  } else if (s.mode === 'parkur') {
    const { out, E0 } = simulate(s);
    const cur = out[Math.min(out.length - 1, Math.round(t / 0.01))];
    const track = [{ type: 'poly', points: sample((x) => trackY(s, x), 0, 16, 320), color: 'black', width: 3 }];
    if (s.fric) track.push({ type: 'poly', points: sample((x) => trackY(s, x), 10.5, 13.5, 40), color: 'warn', width: 7 }, { type: 'text', x: 12, y: -0.4, text: `sürtünmeli (μ = ${s.mu})`, anchor: 'middle', dy: 8, color: 'warn' });
    track.push({ type: 'hline', y: E0 / (s.m * G), color: 'ok' }, { type: 'text', x: 15.8, y: E0 / (s.m * G), text: 'başlangıç enerjisi seviyesi', anchor: 'end', dy: -4, color: 'ok' });
    track.push({ type: 'point', x: 0, y: s.h0, color: 'navy', r: 6, onDrag: (_, y) => set({ h0: clamp(Math.round(y * 2) / 2, 1, 8) }), aria: 'Başlangıç yüksekliği' },
      { type: 'point', x: 8, y: s.h2, color: 'navy', r: 6, onDrag: (_, y) => set({ h2: clamp(Math.round(y * 2) / 2, 0, 8) }), aria: 'Tepe yüksekliği' },
      { type: 'point', x: 16, y: s.h4, color: 'navy', r: 6, onDrag: (_, y) => set({ h4: clamp(Math.round(y * 2) / 2, 0, 8) }), aria: 'Son tepe yüksekliği' });
    track.push({ type: 'circle', cx: cur.x, cy: cur.y + 0.35, r: 0.35, color: 'red', fill: 'red', fillOpacity: 0.7 });
    top = <PlayBar clock={clock} T={T} label="▶ Topu bırak" />;
    visual = <Plot x={[-0.5, 16.5]} y={[-1, 9]} equal items={track} xLabel="x (m)" yLabel="h (m)" ariaLabel="Enerji parkuru" />;
    side = <>
      <Panel title="Parkur (mavi noktaları sürükle)">
        <Slider label="Kütle m" value={s.m} min={1} max={5} step={1} unit="kg" onChange={(m) => set({ m })} />
        <Toggle label="Sürtünmeli bölge" checked={s.fric} onChange={(fric) => set({ fric })} />
        {s.fric && <Slider label="Sürtünme katsayısı μ" value={s.mu} min={0.05} max={0.6} step={0.05} onChange={(mu) => set({ mu })} />}
      </Panel>
      <Bars title="Enerji (J)" items={[['Potansiyel mgh', cur.Ep, 'navy'], ['Kinetik ½mv²', cur.Ek, 'ok'], ['Isıya dönüşen', cur.heat, 'warn'], ['Toplam', cur.Ep + cur.Ek + cur.heat, 'line']]} unit="J" max={E0 * 1.05} digits={1} />
      <Readouts title="Anlık" items={[['Yükseklik', `${fmt(cur.y, 2)} m`], ['Hız', `v = √(2E_k/m) = ${fmt(cur.v, 2)} m/s`, 'ok']]} />
      {!s.fric && s.h2 >= s.h0 && <Note>Orta tepe başlangıçtan yüksek ya da eşit: sürtünmesiz parkurda top onu aşamaz, geri döner.</Note>}
      <Steps title="Kural" lines={['Sürtünme yoksa mekanik enerji korunur: mgh + ½mv² = sabit. Top başladığı yükseklikten yükseğe çıkamaz.', 'Aynı yükseklikte hız aynıdır; hız kütleye bağlı değildir (v = √(2gΔh)).', 'Sürtünme mekanik enerjiyi ısıya çevirir; toplam enerji yine korunur.']} />
    </>;
  } else {
    const Es = 0.5 * s.k * s.xc * s.xc; const m = s.m;
    const fricW = s.mu2 * m * G * 2; // 2 m sürtünmeli yatay
    const Ek = Math.max(0, Es - fricW); const h = Ek / (m * G);
    const v = Math.sqrt((2 * Ek) / m);
    const ph = clamp(t / 3, 0, 1);
    const L = s.xc;
    let bx; let by;
    if (ph < 0.25) { bx = -L * (1 - ph / 0.25); by = 0; } else if (ph < 0.6) { bx = ((ph - 0.25) / 0.35) * 4; by = 0; } else { const hh = h * Math.min(1, (ph - 0.6) / 0.3); bx = 4 + hh / Math.tan(rad(s.ramp)); by = hh; }
    const items = [{ type: 'segment', from: [-3, 0], to: [4, 0], color: 'black', width: 2.4 }, { type: 'rect', x: 1, y: -0.12, w: 2, h: 0.12, color: 'warn', opacity: s.mu2 ? 0.9 : 0 },
      { type: 'segment', from: [4, 0], to: [4 + 6 / Math.tan(rad(s.ramp)), 6], color: 'black', width: 2.4 }, { type: 'rect', x: -3.2, y: 0, w: 0.2, h: 1.2, color: 'black', opacity: 0.8 },
      { type: 'poly', points: springPoints([-3, 0.4], [Math.min(bx, -0.05) - 0.01, 0.4], 12, 0.25), color: 'navy', width: 2 },
      { type: 'rect', x: bx, y: by, w: 0.8, h: 0.8, color: 'red', opacity: 0.6 }, { type: 'hline', y: h, color: 'ok' }, { type: 'text', x: -2.8, y: h, text: `h = ${fmt(h, 2)} m`, dy: -4, color: 'ok' }];
    top = <PlayBar clock={clock} T={T} label="▶ Yayı bırak" />;
    visual = <Plot x={[-3.5, 12]} y={[-0.6, 6.4]} equal axes={false} items={items} ariaLabel="Yayla fırlatılan blok ve rampa" />;
    side = <>
      <Panel title="Düzenek">
        <Slider label="Yay sabiti k" value={s.k} min={100} max={800} step={50} unit="N/m" onChange={(k) => set({ k })} />
        <Slider label="Sıkıştırma x" value={s.xc} min={0.1} max={1} step={0.05} unit="m" onChange={(xc) => set({ xc })} />
        <Slider label="Kütle m" value={s.m} min={1} max={5} step={1} unit="kg" onChange={(mm) => set({ m: mm })} />
        <Slider label="Turuncu bölgede μ (2 m)" value={s.mu2} min={0} max={0.5} step={0.05} onChange={(mu2) => set({ mu2 })} />
        <Slider label="Rampa açısı" value={s.ramp} min={20} max={60} step={5} unit="°" onChange={(ramp) => set({ ramp })} />
      </Panel>
      <Readouts title="Enerji zinciri" items={[['Yayda', `½kx² = ${fmt(Es, 2)} J`], ['Sürtünmede kaybolan', `μmg·d = ${fmt(Math.min(Es, fricW), 2)} J`], ['Rampaya giriş hızı', `${fmt(v, 2)} m/s`], ['Çıkılan yükseklik', `h = E_k/(mg) = ${fmt(h, 2)} m`, 'ok']]} />
      <Steps title="Kural" lines={['Yayda depolanan esneklik potansiyel enerjisi ½kx²\'dir.', 'Enerji biçim değiştirir: esneklik → kinetik → yer çekimi potansiyel (+ ısı).', 'Sürtünmesiz rampada çıkılan yükseklik rampa açısına bağlı değildir.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'is', profile: 'sabit', F: 20, kf: 8, th: 0, d: 4, time: 2, h0: 6, h2: 4, h4: 5, m: 2, fric: false, mu: 0.3, k: 400, xc: 0.5, mu2: 0, ramp: 37 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'is' }, { mode: 'parkur', fric: false }, { mode: 'parkur', fric: true }, { mode: 'yay' }, { mode: 'parkur', fric: true }],
  intro: 'Kuvvet–yol grafiğinde işi alan olarak ölç, gücü hesapla. Parkurun tepelerini sürükleyip topu bırak; potansiyel, kinetik enerji ve ısının toplamının sabit kaldığını çubuklarda izle. Yayla fırlatılan bloğun rampada ne kadar yükseleceğini bul.',
  lesson: [
    { id: 'is', t: 0, title: 'İş = kuvvet × yol (yol doğrultusunda)', context: 'Bavulu yatay taşırken yorulursun ama fizikteki anlamıyla iş yapmazsın.',
      say: 'Bir kuvvet cismi kendi doğrultusunda hareket ettirirse iş yapar: W = F·d·cos θ. Kuvvet harekete dikse (θ = 90°) iş sıfır, zıtsa (θ = 180°) negatiftir.',
      setup: { mode: 'is', profile: 'sabit', F: 20, th: 0, d: 4 }, look: 'Yeşil alan = 80 J. Açıyı 60° yap: 40 J.',
      ask: { q: '10 N\'luk kuvvet yatayla 60° açıyla cismi yatayda 4 m çekiyor. İş kaç J?', choices: ['20', '34,6', '40'], answer: 0, why: '10·4·cos 60° = 20 J.' },
      rule: 'W = F·d·cos θ.' },
    { id: 'alan', t: 0, title: 'Grafiğin altındaki alan', say: 'Kuvvet değişiyorsa F–x grafiğinin altındaki alan işi verir. Yayda F = kx, alan üçgendir: W = ½kx².',
      setup: { mode: 'is', profile: 'yay', kf: 8, d: 4 }, look: 'Üçgen alan: ½·8·4² = 64 J.',
      ask: { q: 'Yayı 2 kat daha fazla sıkıştırmak için yapılan iş kaç katına çıkar?', choices: ['2', '4', '8'], answer: 1, why: 'W = ½kx²: x² ile orantılı.' },
      rule: 'W = alan; yayda ½kx².' },
    { id: 'guc', t: 0, title: 'Güç', say: 'Aynı işi daha kısa sürede yapan daha güçlüdür: P = W/t. 1 W = 1 J/s.',
      setup: { mode: 'is', profile: 'sabit', F: 20, th: 0, d: 4, time: 2 }, look: '80 J / 2 s = 40 W.',
      ask: { q: '50 kg\'lık öğrenci 4 m yükseğe 10 s\'de çıkıyor. Gücü kaç W?', choices: ['20', '200', '2000'], answer: 1, why: 'mgh/t = 50·10·4/10 = 200 W.' },
      rule: 'P = W/t.' },
    { id: 'korunum', t: 2, title: 'Mekanik enerjinin korunumu', say: 'Sürtünmesiz parkurda topun potansiyel enerjisi azaldıkça kinetik enerjisi artar; toplam sabittir. Top başladığı yüksekliğe kadar çıkabilir, daha yükseğe değil.',
      setup: { mode: 'parkur', h0: 6, h2: 4, h4: 5, m: 2, fric: false }, look: '▶ Topu bırak: toplam çubuk sabit; top 6 m çizgisine kadar çıkıyor.',
      ask: { q: '5 m yükseklikten sürtünmesiz bırakılan top en alt noktada kaç m/s hıza ulaşır?', choices: ['5', '10', '50'], answer: 1, why: 'v = √(2gh) = √100 = 10.' },
      rule: 'mgh = ½mv² → v = √(2gh).' },
    { id: 'surtunme', t: 2, title: 'Sürtünme ve ısı', say: 'Sürtünme kuvvetinin yaptığı iş mekanik enerjiyi ısıya çevirir. Toplam enerji korunur ama top artık başladığı yüksekliğe çıkamaz.',
      setup: { mode: 'parkur', h0: 6, h2: 4, h4: 5, m: 2, fric: true, mu: 0.3 }, look: 'Turuncu bölgeden her geçişte ısı çubuğu büyüyor.',
      ask: { q: 'Sürtünmeli yolda kaybolan mekanik enerji nereye gider?', choices: ['Yok olur', 'Isı (iç enerji) olur', 'Kütleye dönüşür'], answer: 1, why: 'Enerji korunur; biçim değiştirir.' },
      rule: 'ΔE_mekanik = −f·d (ısı).' },
    { id: 'yay', t: 3, title: 'Enerji dönüşüm zinciri', say: 'Sıkıştırılmış yay enerjiyi esneklik potansiyel enerjisi olarak depolar; bırakınca kinetik enerjiye, rampada yer çekimi potansiyel enerjisine dönüşür.',
      setup: { mode: 'yay', k: 400, xc: 0.5, m: 2, mu2: 0, ramp: 37 }, look: '½·400·0,25 = 50 J → h = 2,5 m.',
      ask: { q: 'Rampa açısı büyütülürse (sürtünmesiz) blok hangi yüksekliğe çıkar?', choices: ['Daha yükseğe', 'Aynı yüksekliğe', 'Daha alçağa'], answer: 1, why: 'h = E/(mg); açıya bağlı değil.' },
      rule: '½kx² = mgh (+ ısı).' },
  ],
  questions: [
    q({ id: 'is', t: 0, exam: 'TYT', title: 'Açılı kuvvetin işi', topic: 'İş, Enerji ve Güç Kavramı',
      stem: 'Yatay düzlemdeki cisim, yatayla 37° açı yapan 50 N\'luk kuvvetle 10 m çekiliyor.\nKuvvetin yaptığı iş kaç J\'dür? (cos 37° = 0,8)',
      choices: { A: '300', B: '400', C: '500', D: '600', E: '800' }, answer: 'B',
      setup: { mode: 'is', profile: 'sabit', F: 50, th: 37, d: 6 }, build: 'İş: sabit kuvvet 50 N, 37° (grafikte 6 m; 10 m için alanı uzat).', look: 'F cos θ çizgisi.',
      explanation: 'W = 50·10·0,8 = 400 J.', rule: 'Yalnız yol doğrultusundaki bileşen iş yapar.' }),
    q({ id: 'grafik', t: 3, exam: 'AYT', title: 'F–x grafiği', topic: 'İş Kavramı ve Enerji Türleri',
      stem: 'Bir cisme etki eden kuvvet 0–2 m arasında 20 N, 2–4 m arasında 10 N ve 4–6 m arasında hareket yönüne zıt 10 N\'dur.\nKuvvetin 0–6 m arasında yaptığı net iş kaç J\'dür?',
      choices: { A: '20', B: '40', C: '60', D: '80', E: '100' }, answer: 'B',
      setup: { mode: 'is', profile: 'parcali', F: 20, d: 6 }, build: 'İş: parçalı kuvvet, F = 20, d = 6.', look: 'Yeşil 60 J, kırmızı −20 J.',
      explanation: '20·2 + 10·2 − 10·2 = 40 J.', rule: 'Eksenin altı negatif iş.' }),
    q({ id: 'parkur', t: 2, exam: 'TYT', title: 'Enerji korunumu', topic: 'Enerji Korunumu',
      stem: 'Sürtünmesiz bir yolda 6 m yükseklikteki K noktasından serbest bırakılan cisim, 1 m yükseklikteki L noktasından geçiyor.\nCismin L noktasındaki hızı kaç m/s\'dir? (g = 10 m/s²)',
      choices: { A: '5', B: '10', C: '√60', D: '√110', E: '12' }, answer: 'B',
      setup: { mode: 'parkur', h0: 6, h2: 1, h4: 5, m: 2, fric: false }, build: 'Parkur: başlangıç 6 m, orta tepe 1 m.', look: 'Tepede hız satırı.',
      explanation: 'mgΔh = ½mv² → v = √(2·10·5) = 10 m/s.', rule: 'v = √(2gΔh).' }),
    q({ id: 'surtunme', t: 4, exam: 'AYT', title: 'Sürtünmede ısı', topic: 'Enerji Korunumu',
      stem: '2 kg\'lık cisim 5 m yükseklikten sürtünmesiz rampadan kayıp sürtünme katsayısı 0,5 olan yatay yola giriyor.\nCisim yatay yolda kaç m gittikten sonra durur? (g = 10 m/s²)',
      choices: { A: '2,5', B: '5', C: '10', D: '20', E: '25' }, answer: 'C',
      setup: { mode: 'parkur', h0: 5, h2: 4, h4: 5, m: 2, fric: true, mu: 0.5 }, build: 'Parkur: 5 m, μ = 0,5.', look: 'Isı çubuğu 100 J\'e ulaşınca durur.',
      explanation: 'mgh = μmg·d → d = h/μ = 5/0,5 = 10 m.', rule: 'mgh = μmgd.' }),
    q({ id: 'yay', t: 3, exam: 'AYT', title: 'Yay enerjisi', topic: 'İş Kavramı ve Enerji Türleri',
      stem: 'Yay sabiti 400 N/m olan yay 0,5 m sıkıştırılıp önüne 2 kg\'lık cisim konuyor ve serbest bırakılıyor. Yollar sürtünmesizdir.\nCisim rampada en fazla kaç m yükselir? (g = 10 m/s²)',
      choices: { A: '1', B: '1,5', C: '2', D: '2,5', E: '5' }, answer: 'D',
      setup: { mode: 'yay', k: 400, xc: 0.5, m: 2, mu2: 0, ramp: 37 }, build: 'Yay ve rampa: k = 400, x = 0,5, m = 2.', look: 'h = 2,5 m.',
      explanation: '½·400·0,25 = 50 J = 2·10·h → h = 2,5 m.', rule: '½kx² = mgh.' }),
  ],
  tips: [
    { title: 'İş', see: '"yaptığı iş", "açıyla çekiliyor"', look: 'İş ve güç.', rule: 'W = Fd cos θ; dik kuvvet iş yapmaz.' },
    { title: 'Grafik', see: '"F–x grafiği"', look: 'Parçalı kuvvet.', rule: 'Alan = iş.' },
    { title: 'Korunum', see: '"sürtünmesiz", "serbest bırakılıyor"', look: 'Enerji parkuru.', rule: 'mgh₁ + ½mv₁² = mgh₂ + ½mv₂².', trap: 'Hız kütleye bağlı değildir.' },
    { title: 'Sürtünme', see: '"durana kadar"', look: 'Sürtünmeli bölge.', rule: 'Kaybolan = μmg·d.' },
  ],
};
