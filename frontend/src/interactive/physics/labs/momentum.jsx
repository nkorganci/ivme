import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { Bars, PlayBar, fmt, q, useClock } from '../labkit.jsx';

const MODES = [{ value: 'itme', label: 'İtme (F·Δt)' }, { value: 'carpisma', label: 'Bir boyutta çarpışma' }, { value: 'patlama', label: 'Patlama' }, { value: 'iki', label: 'İki boyutta yapışma' }];

/** e: esneklik katsayısı (1 esnek, 0 yapışık). */
function collide(m1, v1, m2, v2, e) {
  const P = m1 * v1 + m2 * v2; const M = m1 + m2;
  const u1 = (P + m2 * e * (v2 - v1)) / M; const u2 = (P + m1 * e * (v1 - v2)) / M;
  return [u1, u2];
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const clock = useClock(6, [s.mode, s.m1, s.v1, s.m2, s.v2, s.e, s.M, s.frac, s.vExp, s.dt, s.Fp], 1, false);
  const [t] = clock;
  let visual; let side; let top = <PlayBar clock={clock} T={6} label="▶ Başlat" />;
  if (s.mode === 'itme') {
    const dp = s.m * s.dv; // istenen momentum değişimi
    const Fmax = (2 * dp) / s.dt; // üçgen profil: alan = ½·Fmax·Δt
    const F = (tt) => (tt < 0 || tt > s.dt ? 0 : tt < s.dt / 2 ? (Fmax * tt) / (s.dt / 2) : (Fmax * (s.dt - tt)) / (s.dt / 2));
    const items = [{ type: 'area', f: F, from: 0, to: s.dt, color: 'ok' }, { type: 'fn', f: F, color: 'navy', width: 2.6, domain: [0, 1] },
      { type: 'text', x: s.dt / 2, y: Fmax / 3, text: `alan = I = ${fmt(dp, 1)} N·s`, anchor: 'middle', color: 'ink' }, { type: 'hline', y: Fmax / 2, color: 'red' }, { type: 'text', x: 0.98, y: Fmax / 2, text: `ortalama F = ${fmt(dp / s.dt, 0)} N`, anchor: 'end', dy: -4, color: 'red' }];
    visual = <Plot x={[0, 1]} y={[0, Math.max(200, Fmax * 1.1)]} height={330} items={items} xLabel="t (s)" yLabel="F (N)" ariaLabel="Kuvvet–zaman grafiği ve itme" />;
    top = null;
    side = <>
      <Panel title="Durdurulan cisim">
        <Slider label="Kütle m" value={s.m} min={1} max={10} step={1} unit="kg" onChange={(m) => set({ m })} />
        <Slider label="Hız değişimi Δv" value={s.dv} min={2} max={20} step={1} unit="m/s" onChange={(dv) => set({ dv })} />
        <Slider label="Çarpışma süresi Δt" value={s.dt} min={0.02} max={1} step={0.02} unit="s" onChange={(dt) => set({ dt })} />
      </Panel>
      <Readouts title="İtme–momentum" items={[['Momentum değişimi', `Δp = m·Δv = ${fmt(dp, 1)} kg·m/s`], ['İtme', `I = F_ort·Δt = Δp = ${fmt(dp, 1)} N·s`, 'ok'], ['Ortalama kuvvet', `F = Δp/Δt = ${fmt(dp / s.dt, 1)} N`]]} />
      <Steps title="Kural" lines={['Momentum p = m·v (vektör). İtme I = F·Δt; F–t grafiğinin altındaki alan.', 'İtme = momentum değişimi: F·Δt = Δp.', 'Aynı Δp için süre uzarsa kuvvet küçülür: hava yastığı, kask, dizini bükerek yere inmek.', 'Duvardan geri sekme: Δp = m(v + v\') — yön değiştiği için hızlar toplanır.']} />
    </>;
  } else if (s.mode === 'carpisma') {
    const [u1, u2] = collide(s.m1, s.v1, s.m2, s.v2, s.e);
    const w1 = 0.4 + s.m1 * 0.12; const w2 = 0.4 + s.m2 * 0.12;
    const x1s = -6; const x2s = 4;
    const tc = s.v1 - s.v2 > 0 ? (x2s - x1s - w1) / (s.v1 - s.v2) : Infinity;
    const pos = (x0, v, u) => (t < tc ? x0 + v * t : x0 + v * tc + u * (t - tc));
    const x1 = pos(x1s, s.v1, u1); const x2 = pos(x2s, s.v2, u2);
    const after = t >= tc;
    const p0 = s.m1 * s.v1 + s.m2 * s.v2; const K0 = 0.5 * s.m1 * s.v1 ** 2 + 0.5 * s.m2 * s.v2 ** 2; const K1 = 0.5 * s.m1 * u1 ** 2 + 0.5 * s.m2 * u2 ** 2;
    const items = [{ type: 'segment', from: [-12, 0], to: [24, 0], color: 'black', width: 2 },
      { type: 'rect', x: x1, y: 0, w: w1, h: w1, color: 'blue', opacity: 0.55 }, { type: 'text', x: x1 + w1 / 2, y: w1, text: `${s.m1} kg`, anchor: 'middle', dy: -4, color: 'blue' },
      { type: 'rect', x: x2, y: 0, w: w2, h: w2, color: 'red', opacity: 0.55 }, { type: 'text', x: x2 + w2 / 2, y: w2, text: `${s.m2} kg`, anchor: 'middle', dy: -4, color: 'red' }];
    const vNow1 = after ? u1 : s.v1; const vNow2 = after ? u2 : s.v2;
    if (Math.abs(vNow1) > 0.01) items.push({ type: 'arrow', from: [x1 + w1 / 2, -0.6], to: [x1 + w1 / 2 + vNow1 * 0.5, -0.6], color: 'blue', width: 2.4 });
    if (Math.abs(vNow2) > 0.01) items.push({ type: 'arrow', from: [x2 + w2 / 2, -1.1], to: [x2 + w2 / 2 + vNow2 * 0.5, -1.1], color: 'red', width: 2.4 });
    visual = <Plot x={[-12, 24]} y={[-1.8, 2.6]} equal axes={false} items={items} ariaLabel="Bir boyutta çarpışan iki araba" />;
    side = <>
      <Panel title="Arabalar (sağa +)">
        <Slider label="m₁" value={s.m1} min={1} max={8} step={1} unit="kg" onChange={(m1) => set({ m1 })} />
        <Slider label="v₁" value={s.v1} min={-4} max={8} step={1} unit="m/s" onChange={(v1) => set({ v1 })} />
        <Slider label="m₂" value={s.m2} min={1} max={8} step={1} unit="kg" onChange={(m2) => set({ m2 })} />
        <Slider label="v₂" value={s.v2} min={-8} max={4} step={1} unit="m/s" onChange={(v2) => set({ v2 })} />
        <Choice options={[{ value: 1, label: 'Esnek' }, { value: 0.5, label: 'Esnek olmayan' }, { value: 0, label: 'Kenetlenme' }]} value={s.e} onChange={(e) => set({ e })} />
      </Panel>
      <Bars title="Önce / sonra" items={[['Momentum önce', p0, 'navy'], ['Momentum sonra', s.m1 * u1 + s.m2 * u2, 'navy'], ['Kinetik enerji önce', K0, 'ok'], ['Kinetik enerji sonra', K1, 'ok']]} max={Math.max(Math.abs(p0), K0, 1) * 1.05} digits={1} />
      <Readouts title="Sonuç" items={[['Son hızlar', `v₁' = ${fmt(u1, 2)} m/s · v₂' = ${fmt(u2, 2)} m/s`, 'ok'], ['Enerji kaybı', `${fmt(K0 - K1, 2)} J (${s.e === 1 ? 'esnekte sıfır' : 'ısı, ses, şekil değişimi'})`]]} />
      {tc === Infinity && <Note>Arabalar birbirine yaklaşmıyor: çarpışma olmaz.</Note>}
      <Steps title="Kural" lines={['Dış kuvvet yoksa sistemin toplam momentumu korunur: m₁v₁ + m₂v₂ = m₁v₁\' + m₂v₂\'.', 'Esnek çarpışmada kinetik enerji de korunur; eşit kütleler hızlarını değiş tokuş eder.', 'Kenetlenmede ortak hız v = (m₁v₁ + m₂v₂)/(m₁ + m₂); kinetik enerji kaybı en büyüktür.']} />
    </>;
  } else if (s.mode === 'patlama') {
    const m1 = s.M * s.frac; const m2 = s.M - m1;
    const v0 = s.vExp; // önce sistem hızı
    const P = s.M * v0;
    const v1 = s.v1p; const v2 = (P - m1 * v1) / m2;
    const tb = 2;
    const xs = (v) => (t < tb ? v0 * t : v0 * tb + v * (t - tb));
    const items = [{ type: 'segment', from: [-20, 0], to: [30, 0], color: 'black', width: 2 }];
    if (t < tb) items.push({ type: 'rect', x: xs(0) - 0.8, y: 0, w: 1.6, h: 1, color: 'warn', opacity: 0.6 }, { type: 'text', x: xs(0), y: 1, text: `${s.M} kg`, anchor: 'middle', dy: -4, color: 'ink' });
    else items.push({ type: 'rect', x: xs(v1) - 0.6, y: 0, w: 1.2, h: 0.9, color: 'blue', opacity: 0.6 }, { type: 'text', x: xs(v1), y: 0.9, text: `${fmt(m1, 1)} kg`, anchor: 'middle', dy: -4, color: 'blue' },
      { type: 'rect', x: xs(v2) - 0.6, y: 0, w: 1.2, h: 0.9, color: 'red', opacity: 0.6 }, { type: 'text', x: xs(v2), y: 0.9, text: `${fmt(m2, 1)} kg`, anchor: 'middle', dy: -4, color: 'red' },
      { type: 'point', x: xs(v0) , y: 0.45, color: 'black', r: 4, label: 'kütle merkezi' });
    visual = <Plot x={[-20, 30]} y={[-1, 3]} equal axes={false} items={items} ariaLabel="Patlama" />;
    side = <>
      <Panel title="Patlama">
        <Slider label="Toplam kütle" value={s.M} min={2} max={10} step={1} unit="kg" onChange={(M) => set({ M })} />
        <Slider label="1. parçanın payı" value={s.frac} min={0.2} max={0.8} step={0.1} onChange={(frac) => set({ frac })} />
        <Slider label="Patlamadan önceki hız" value={s.vExp} min={0} max={4} step={1} unit="m/s" onChange={(vExp) => set({ vExp })} />
        <Slider label="1. parçanın son hızı" value={s.v1p} min={-8} max={0} step={1} unit="m/s" onChange={(v1p) => set({ v1p })} />
      </Panel>
      <Readouts title="Korunum" items={[['Önce', `p = M·v = ${fmt(P, 1)} kg·m/s`], ['Sonra', `${fmt(m1, 1)}·(${v1}) + ${fmt(m2, 1)}·v₂ = ${fmt(P, 1)}`], ['2. parçanın hızı', `v₂ = ${fmt(v2, 2)} m/s`, 'ok']]} />
      <Steps title="Kural" lines={['Patlama iç kuvvetlerle olur; toplam momentum değişmez.', 'Durgun cisim patlarsa parçaların momentumları eşit büyüklükte ve zıt yönlüdür: m₁v₁ = m₂v₂.', 'Kütle merkezi patlamadan etkilenmeden aynı hızla gitmeye devam eder.', 'Silahın geri tepmesi ve roketin itişi aynı ilkedir.']} />
    </>;
  } else {
    const p1 = [s.n1 * s.w1, 0]; const p2 = [0, s.n2 * s.w2];
    const P = [p1[0] + p2[0], p1[1] + p2[1]]; const M = s.n1 + s.n2; const V = Math.hypot(...P) / M;
    const ang = (Math.atan2(P[1], P[0]) * 180) / Math.PI;
    const sc = 0.4;
    const items = [{ type: 'arrow', from: [0, 0], to: [p1[0] * sc, 0], color: 'blue', width: 3 }, { type: 'text', x: (p1[0] * sc) / 2, y: 0, text: `p₁ = ${fmt(p1[0])}`, anchor: 'middle', dy: 16, color: 'blue' },
      { type: 'arrow', from: [p1[0] * sc, 0], to: [P[0] * sc, P[1] * sc], color: 'red', width: 3 }, { type: 'text', x: p1[0] * sc, y: (P[1] * sc) / 2, text: `p₂ = ${fmt(p2[1])}`, dx: 6, color: 'red' },
      { type: 'arrow', from: [0, 0], to: [P[0] * sc, P[1] * sc], color: 'black', width: 3.4 }, { type: 'text', x: (P[0] * sc) / 2, y: (P[1] * sc) / 2, text: `p = ${fmt(Math.hypot(...P), 1)}`, anchor: 'end', dx: -6, color: 'black' }];
    visual = <Plot x={[-2, 22]} y={[-2, 18]} equal xTickStep={4} yTickStep={4} items={items} ariaLabel="Momentum vektörleri" />;
    top = null;
    side = <>
      <Panel title="Kavşakta kenetlenme">
        <Slider label="Doğuya giden m₁" value={s.n1} min={1} max={8} step={1} unit="kg" onChange={(m1) => set({ n1: m1 })} />
        <Slider label="v₁" value={s.w1} min={1} max={8} step={1} unit="m/s" onChange={(v1) => set({ w1: v1 })} />
        <Slider label="Kuzeye giden m₂" value={s.n2} min={1} max={8} step={1} unit="kg" onChange={(m2) => set({ n2: m2 })} />
        <Slider label="v₂" value={s.w2} min={1} max={8} step={1} unit="m/s" onChange={(v2) => set({ w2: v2 })} />
      </Panel>
      <Readouts title="Ortak hareket" items={[['Toplam momentum', `√(p₁² + p₂²) = ${fmt(Math.hypot(...P), 2)} kg·m/s`], ['Ortak hız', `V = p/(m₁ + m₂) = ${fmt(V, 2)} m/s`, 'ok'], ['Yön', `doğudan kuzeye ${fmt(ang, 1)}°`]]} />
      <Steps title="Kural" lines={['Momentum vektördür: iki boyutta her doğrultuda ayrı ayrı korunur.', 'Dik doğrultulardan gelenler kenetlenirse toplam momentum Pisagor ile bulunur.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'itme', m: 2, dv: 10, dt: 0.2, m1: 2, v1: 6, m2: 2, v2: 0, e: 1, M: 6, frac: 0.5, vExp: 0, v1p: -4, n1: 3, w1: 4, n2: 2, w2: 8 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'itme' }, { mode: 'carpisma', e: 1 }, { mode: 'carpisma', e: 0 }],
  intro: 'F–t grafiğinde itmeyi alan olarak gör ve çarpışma süresinin kuvveti nasıl değiştirdiğini ölç. İki arabayı esnek, esnek olmayan ya da kenetlenerek çarpıştır; momentum ve kinetik enerji çubuklarını karşılaştır. Patlamada ve iki boyutlu kenetlenmede momentumun korunduğunu gör.',
  lesson: [
    { id: 'itme', t: 0, title: 'İtme = momentum değişimi', context: 'Hava yastığı, sürücünün aynı hızdan durmasını daha uzun sürede sağlar.',
      say: 'Momentum p = mv. Bir cismin momentumunu değiştirmek için kuvvet belli bir süre etki etmelidir: F·Δt = Δp. F–t grafiğinin altındaki alan itmedir.\nAynı Δp için süre uzarsa ortalama kuvvet küçülür.',
      setup: { mode: 'itme', m: 2, dv: 10, dt: 0.2 }, look: 'Δt = 0,2 s: F = 100 N. Δt\'yi 0,8 s yap: 25 N.',
      ask: { q: 'Yumurtayı halıya düşürmek neden kırılmasını önler?', choices: ['Momentum değişimini azaltır', 'Durma süresini uzatıp kuvveti azaltır', 'Hızı azaltır'], answer: 1, why: 'Δp aynı; Δt uzun → F küçük.' },
      rule: 'F·Δt = Δp.' },
    { id: 'esnek', t: 1, title: 'Esnek çarpışma', say: 'Dış kuvvet yoksa toplam momentum korunur. Esnek çarpışmada kinetik enerji de korunur. Eşit kütleli iki cisimde gelen cisim durur, duran cisim aynı hızla gider (hız değiş tokuşu).',
      setup: { mode: 'carpisma', m1: 2, v1: 6, m2: 2, v2: 0, e: 1 }, look: '▶: mavi durdu, kırmızı 6 m/s ile gitti; çubuklar eşit.',
      ask: { q: 'Hafif cisim duran ağır cisme esnek çarparsa ne olur?', choices: ['Durur', 'Geri seker', 'Aynı yönde devam eder'], answer: 1, why: 'v₁\' = (m₁ − m₂)/(m₁ + m₂)·v₁ < 0.' },
      rule: 'Esnek: p ve E_k korunur.' },
    { id: 'kenet', t: 2, title: 'Kenetlenme', say: 'Cisimler yapışırsa ortak hızla giderler: V = (m₁v₁ + m₂v₂)/(m₁ + m₂). Momentum korunur ama kinetik enerjinin bir kısmı ısı ve şekil değiştirmeye gider.',
      setup: { mode: 'carpisma', m1: 2, v1: 6, m2: 4, v2: 0, e: 0 }, look: 'V = 12/6 = 2 m/s; E_k 36 J → 12 J.',
      ask: { q: '3 kg ve 6 m/s\'lik cisim duran 3 kg\'lık cisimle kenetleniyor. Ortak hız kaç m/s?', choices: ['2', '3', '6'], answer: 1, why: '18/6 = 3 m/s.' },
      rule: 'V = Σp/Σm.' },
    { id: 'patlama', t: 2, title: 'Patlama', say: 'Patlamada iç kuvvetler parçaları ayırır; toplam momentum korunur. Durgun cisim patlarsa parçaların momentumları eşit ve zıttır.',
      setup: { mode: 'patlama', M: 6, frac: 0.5, vExp: 0, v1p: -4 }, look: 'Eşit parçalar zıt yönlerde 4 m/s.',
      ask: { q: 'Durgun 6 kg\'lık bomba 2 kg ve 4 kg parçalara ayrılıyor; 4 kg\'lık parça 3 m/s ile gidiyor. Diğer parçanın hızı?', choices: ['3 m/s', '6 m/s', '12 m/s'], answer: 1, why: '4·3 = 2·v → v = 6 m/s (zıt yönde).' },
      rule: 'Durgunken m₁v₁ = m₂v₂.' },
    { id: 'iki', t: 2, title: 'İki boyutta', say: 'Momentum vektördür. Dik yönlerden gelen iki araç kenetlenirse toplam momentum iki momentumun vektör toplamıdır.',
      setup: { mode: 'iki', n1: 3, w1: 4, n2: 2, w2: 8 }, look: 'p₁ = 12, p₂ = 16 → p = 20, V = 4 m/s.',
      ask: { q: 'Kenetlenmeden sonra ortak hareketin yönünü ne belirler?', choices: ['Ağır olanın yönü', 'Toplam momentum vektörü', 'Hızlı olanın yönü'], answer: 1, why: 'Ortak hız toplam momentumla aynı yönlüdür.' },
      rule: 'Her eksende ayrı korunum.' },
  ],
  questions: [
    q({ id: 'itme', t: 0, exam: 'AYT', title: 'Ortalama kuvvet', topic: 'İtme ve Çizgisel Momentum',
      stem: '0,5 kg\'lık top 20 m/s hızla duvara dik çarpıp 10 m/s hızla geri dönüyor. Çarpışma 0,05 s sürüyor.\nDuvarın topa uyguladığı ortalama kuvvet kaç N\'dur?',
      choices: { A: '100', B: '200', C: '300', D: '400', E: '600' }, answer: 'C',
      setup: { mode: 'itme', m: 1, dv: 15, dt: 0.06 }, build: 'İtme: Δp = 15 kg·m/s.', look: 'F = Δp/Δt.',
      explanation: 'Δp = 0,5·(10 − (−20)) = 15 kg·m/s. F = 15/0,05 = 300 N.', rule: 'Geri sekmede hızlar toplanır.' }),
    q({ id: 'esnek', t: 1, exam: 'AYT', title: 'Esnek çarpışma', topic: 'Çizgisel Momentumun Korunumu (Esnek Çarpışmalar)',
      stem: 'Sürtünmesiz yatay yolda 2 kg\'lık K cismi 6 m/s hızla duran 2 kg\'lık L cismine merkezi ve esnek olarak çarpıyor.\nÇarpışmadan sonra K ve L\'nin hızları kaç m/s olur?',
      choices: { A: '0 ve 6', B: '3 ve 3', C: '−2 ve 4', D: '6 ve 0', E: '−6 ve 6' }, answer: 'A',
      setup: { mode: 'carpisma', m1: 2, v1: 6, m2: 2, v2: 0, e: 1 }, build: 'Çarpışma: 2 kg, 6 m/s → 2 kg durgun, esnek.', look: 'Hız değiş tokuşu.',
      explanation: 'Eşit kütleler esnek çarpışmada hızlarını değiştirir: K durur, L 6 m/s.', rule: 'Eşit kütle + esnek → değiş tokuş.' }),
    q({ id: 'kenet', t: 2, exam: 'AYT', title: 'Kenetlenme ve enerji kaybı', topic: 'Çizgisel Momentumun Korunumu (Esnek Olmayan Çarpışmalar ve Patlamalar)',
      stem: '2 kg\'lık cisim 6 m/s hızla, duran 4 kg\'lık cisme çarpıp kenetleniyor.\nÇarpışmada kaybolan kinetik enerji kaç J\'dür?',
      choices: { A: '12', B: '18', C: '24', D: '30', E: '36' }, answer: 'C',
      setup: { mode: 'carpisma', m1: 2, v1: 6, m2: 4, v2: 0, e: 0 }, build: 'Çarpışma: kenetlenme.', look: '36 J → 12 J.',
      explanation: 'V = 12/6 = 2 m/s. Önce ½·2·36 = 36 J, sonra ½·6·4 = 12 J. Kayıp 24 J.', rule: 'Önce V, sonra enerji farkı.' }),
    q({ id: 'iki', t: 2, exam: 'AYT', title: 'Dik kenetlenme', topic: 'Çizgisel Momentumun Korunumu (Esnek Olmayan Çarpışmalar ve Patlamalar)',
      stem: 'Doğuya 4 m/s ile giden 3 kg\'lık cisim, kuzeye 8 m/s ile giden 2 kg\'lık cisimle çarpışıp kenetleniyor.\nOrtak hızın büyüklüğü kaç m/s\'dir?',
      choices: { A: '2', B: '3', C: '4', D: '5', E: '6' }, answer: 'C',
      setup: { mode: 'iki', n1: 3, w1: 4, n2: 2, w2: 8 }, build: 'İki boyut: 3 kg·4, 2 kg·8.', look: 'p = 20.',
      explanation: 'p₁ = 12, p₂ = 16 → p = 20. V = 20/5 = 4 m/s.', rule: 'Pisagor.' }),
  ],
  tips: [
    { title: 'İtme', see: '"ortalama kuvvet", "çarpışma süresi"', look: 'İtme.', rule: 'F = Δp/Δt.', trap: 'Geri sekmede yön değişimini unutmak.' },
    { title: 'Korunum', see: '"çarpışıyor", "kenetleniyor"', look: 'Çarpışma.', rule: 'Σp önce = Σp sonra.' },
    { title: 'Enerji', see: '"kaybolan enerji"', look: 'Çubuklar.', rule: 'Esnek değilse E_k azalır.' },
  ],
};
