import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { arcArrow, block, clamp, fmt, force, q, rotate, sinCos } from '../labkit.jsx';

const LOAD_COLORS = ['blue', 'red', 'green'];

function TorqueView({ s, set }) {
  const { sin, cos } = sinCos(s.ang);
  const tau1 = s.F * s.r * sin;
  const f2 = sinCos(s.ang2);
  const tau2 = s.two ? s.F2 * s.r2 * f2.sin : 0;
  const net = tau1 + tau2;
  const k = 1.6 / Math.max(20, s.F, s.two ? s.F2 : 0);
  const end = [s.r, 0];
  const items = [
    { type: 'segment', from: [0, 0], to: [Math.max(s.r, s.r2, 3), 0], color: 'black', width: 9 },
    { type: 'circle', cx: 0, cy: 0, r: 0.13, color: 'black', fill: 'var(--surface)', fillOpacity: 1 },
    { type: 'text', x: 0, y: 0, text: 'O (eksen)', dy: 26, dx: -10, color: 'ink' },
  ];
  // Kuvvetin doğrultusu ve eksenden dik uzaklık
  const dir = [cos, sin];
  items.push({ type: 'segment', from: [end[0] - dir[0] * 6, end[1] - dir[1] * 6], to: [end[0] + dir[0] * 6, end[1] + dir[1] * 6], color: 'line', dashed: true, width: 1.5 });
  const t = -(end[0] * dir[0] + end[1] * dir[1]);
  const foot = [end[0] + dir[0] * t, end[1] + dir[1] * t];
  if (Math.abs(sin) > 0.02) {
    items.push({ type: 'segment', from: [0, 0], to: foot, color: 'green', width: 2.6 });
    items.push({ type: 'text', x: foot[0] / 2, y: foot[1] / 2, text: `d = ${fmt(Math.abs(s.r * sin), 2)} m`, color: 'green', dx: 8, dy: -6 });
  }
  if (s.parts) {
    items.push(...force(end, [cos * s.F, 0], k, 'line', `F·cosθ = ${fmt(s.F * cos, 1)} N`));
    items.push(...force(end, [0, sin * s.F], k, 'warn', `F·sinθ = ${fmt(s.F * sin, 1)} N`));
  }
  items.push(...force(end, [cos * s.F, sin * s.F], k, 'red', `F = ${fmt(s.F)} N`));
  items.push({ type: 'angle', at: end, from: [end[0] + 1, 0], to: [end[0] + cos, end[1] + sin], label: `${fmt(s.ang)}°`, color: 'red', r: 30 });
  items.push({ type: 'point', x: s.r, y: 0, color: 'red', r: 6, onDrag: (px) => set({ r: clamp(Math.round(px * 4) / 4, 0.25, 4) }), aria: 'Kuvvetin uygulama noktası' });
  if (s.two) {
    const e2 = [s.r2, 0];
    items.push(...force(e2, [f2.cos * s.F2, f2.sin * s.F2], k, 'blue', `F₂ = ${fmt(s.F2)} N`));
    items.push({ type: 'point', x: s.r2, y: 0, color: 'blue', r: 6, onDrag: (px) => set({ r2: clamp(Math.round(px * 4) / 4, 0.25, 4) }), aria: 'İkinci kuvvetin uygulama noktası' });
  }
  if (Math.abs(net) > 1e-6) items.push(...arcArrow(0, 0, 0.8, net > 0 ? -40 : 40, net > 0 ? 60 : -60, 'warn', net > 0 ? '↺' : '↻'));
  return { items, tau1, tau2, net, sin };
}

/** Kiriş: tek destek (tahterevalli) ya da iki destek. Kuvvetler N, uzunluklar m. */
function beamSolve(s) {
  const loads = s.loads.filter((l) => l.w > 0);
  const all = [...loads.map((l) => [l.w, l.x])];
  if (s.G > 0) all.push([s.G, s.L / 2]);
  const W = all.reduce((sum, [w]) => sum + w, 0);
  if (s.sup === 'tek') {
    const left = all.filter(([, x]) => x < s.p).reduce((sum, [w, x]) => sum + w * (s.p - x), 0);
    const right = all.filter(([, x]) => x > s.p).reduce((sum, [w, x]) => sum + w * (x - s.p), 0);
    return { W, left, right, net: left - right, N: W };
  }
  const a = s.s1; const b = s.s2;
  const span = b - a;
  const momentA = all.reduce((sum, [w, x]) => sum + w * (x - a), 0);
  const N2 = span > 0 ? momentA / span : NaN;
  const N1 = W - N2;
  return { W, N1, N2, tipping: N1 < -1e-9 || N2 < -1e-9 };
}

function BeamView({ s, set, sol }) {
  const pivot = s.sup === 'tek' ? s.p : null;
  const tilt = s.sup === 'tek' ? clamp(sol.net / Math.max(40, sol.W) * 6, -12, 12) : sol.tipping ? (sol.N1 < 0 ? -8 : 8) : 0;
  const center = s.sup === 'tek' ? [s.p, 0] : sol.tipping ? [sol.N1 < 0 ? s.s2 : s.s1, 0] : [0, 0];
  const R = (pt) => rotate(pt, center, tilt);
  const h = 0.22;
  const beam = [[0, 0], [s.L, 0], [s.L, h], [0, h]].map(R);
  const items = [{ type: 'poly', points: beam, closed: true, color: 'black', fill: 'warn', fillOpacity: 0.35, width: 2 }];
  for (let x = 0; x <= s.L + 1e-9; x += 1) {
    const [tx, ty] = R([x, h]);
    items.push({ type: 'text', x: tx, y: ty, text: fmt(x), anchor: 'middle', dy: -4, color: 'ink', small: true });
  }
  const supportAt = (x, label, N) => {
    items.push({ type: 'poly', points: [[x, 0], [x - 0.3, -0.55], [x + 0.3, -0.55]], closed: true, color: 'black', fill: 'line', fillOpacity: 0.9 });
    if (N === undefined || !Number.isFinite(N)) return;
    const len = clamp(Math.abs(N) * (1.5 / Math.max(60, sol.W)), 0.35, 1.5);
    const from = N >= 0 ? [x, -0.62 - len] : [x, -0.62];
    const to = N >= 0 ? [x, -0.62] : [x, -0.62 - len];
    items.push({ type: 'arrow', from, to, color: N < 0 ? 'bad' : 'green', width: 2.6 }, { type: 'text', x, y: -0.62 - len, text: `${label} = ${fmt(N, 1)} N`, color: N < 0 ? 'bad' : 'green', anchor: 'middle', dy: 16 });
  };
  if (s.sup === 'tek') supportAt(s.p, 'N', sol.N);
  else { supportAt(s.s1, 'N₁', sol.N1); supportAt(s.s2, 'N₂', sol.N2); }
  if (s.G > 0) {
    const c = R([s.L / 2, h / 2]);
    items.push(...force(c, [0, -s.G], 1.4 / Math.max(60, sol.W), 'ink', `G = ${fmt(s.G)} N`));
  }
  s.loads.forEach((l, i) => {
    if (l.w <= 0) return;
    const hook = R([l.x, 0]);
    const size = 0.35 + 0.35 * Math.sqrt(l.w / Math.max(...s.loads.map((m) => m.w), 1));
    const top = hook[1] - 0.9;
    items.push({ type: 'segment', from: hook, to: [hook[0], top], color: 'ink', width: 1.5 });
    items.push(...block({ x: hook[0] - size / 2, y: top - size, w: size, h: size, label: `${fmt(l.w)} N`, color: LOAD_COLORS[i] }));
    items.push({ type: 'point', x: hook[0], y: hook[1], color: LOAD_COLORS[i], r: 6, onDrag: (px) => set({ loads: s.loads.map((m, j) => (j === i ? { ...m, x: clamp(Math.round(px * 2) / 2, 0, s.L) } : m)) }), aria: `${i + 1}. yükün yeri` });
    if (pivot !== null) items.push({ type: 'segment', from: [Math.min(pivot, l.x), -2.6 - i * 0.22], to: [Math.max(pivot, l.x), -2.6 - i * 0.22], color: LOAD_COLORS[i], width: 2 });
  });
  if (s.sup === 'tek' && Math.abs(sol.net) > 1e-6) items.push(...arcArrow(s.p, 0.3, 1.2, sol.net > 0 ? 50 : 130, sol.net > 0 ? 130 : 50, 'warn', sol.net > 0 ? '↺ sol iner' : '↻ sağ iner'));
  return items;
}

function comOf(s) {
  const pts = s.pts.filter((p) => p.m > 0).map((p) => [p.m, p.x, p.y]);
  if (s.rod > 0) pts.push([s.rod, 3, 0]);
  const M = pts.reduce((a, [m]) => a + m, 0);
  return { M, pts, x: M ? pts.reduce((a, [m, x]) => a + m * x, 0) / M : 0, y: M ? pts.reduce((a, [m, , y]) => a + m * y, 0) / M : 0 };
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const setLoad = (i, patch) => set({ loads: s.loads.map((l, j) => (j === i ? { ...l, ...patch } : l)) });
  const setPt = (i, patch) => set({ pts: s.pts.map((p, j) => (j === i ? { ...p, ...patch } : p)) });
  const modeChoice = <Choice options={[{ value: 'tork', label: 'Tork' }, { value: 'denge', label: 'Kiriş dengesi' }, { value: 'agirlik', label: 'Ağırlık merkezi' }]} value={s.mode} onChange={(mode) => set({ mode })} />;

  if (s.mode === 'tork') {
    const v = TorqueView({ s, set });
    return <LabGrid top={modeChoice} visual={<>
      <Plot x={[-1.2, 4.8]} y={[-2.6, 2.8]} equal items={v.items} axes={false} ariaLabel="Tork düzeneği: eksen, çubuk ve kuvvet" />
      <div className="kit-legend"><span><i style={{ background: 'var(--pen-red)' }} />F</span><span><i style={{ background: 'var(--warn)' }} />döndüren bileşen F·sinθ</span><span><i style={{ background: 'var(--pen-green)' }} />dik uzaklık d</span><span>Kırmızı noktayı çubuk boyunca sürükle.</span></div>
    </>} side={<>
      <Panel title="Kuvvet">
        <Slider label="F" value={s.F} min={0} max={100} step={1} unit="N" onChange={(F) => set({ F })} />
        <Slider label="Eksene uzaklık r" value={s.r} min={0.25} max={4} step={0.25} unit="m" onChange={(r) => set({ r })} />
        <Slider label="Çubukla açı θ" value={s.ang} min={-180} max={180} step={1} unit="°" onChange={(ang) => set({ ang })} />
        <div className="kit-chips">{[0, 30, 37, 53, 90, 127, 150, 180, -90].map((a) => <button key={a} type="button" className="ml-event-chip" onClick={() => set({ ang: a })}>{a}°</button>)}</div>
        <Toggle label="Bileşenleri göster" checked={s.parts} onChange={(parts) => set({ parts })} />
        <Toggle label="İkinci kuvvet (F₂)" checked={s.two} onChange={(two) => set({ two })} />
        {s.two && <>
          <Slider label="F₂" value={s.F2} min={0} max={100} step={1} unit="N" onChange={(F2) => set({ F2 })} />
          <Slider label="F₂ uzaklığı r₂" value={s.r2} min={0.25} max={4} step={0.25} unit="m" onChange={(r2) => set({ r2 })} />
          <Slider label="F₂ açısı θ₂" value={s.ang2} min={-180} max={180} step={1} unit="°" onChange={(ang2) => set({ ang2 })} />
        </>}
      </Panel>
      <Readouts title="Hesap" items={[
        ['Dik uzaklık', `d = r·sinθ = ${fmt(s.r)}·${fmt(v.sin, 3)} = ${fmt(s.r * v.sin, 3)} m`],
        ['Tork', `τ = F·d = ${fmt(s.F)}·${fmt(s.r * v.sin, 3)} = ${fmt(v.tau1, 2)} N·m`, 'ok'],
        s.two && ['F₂ torku', `τ₂ = ${fmt(s.F2)}·${fmt(s.r2)}·sin${fmt(s.ang2)}° = ${fmt(v.tau2, 2)} N·m`],
        s.two && ['Net tork', `${fmt(v.net, 2)} N·m`, Math.abs(v.net) < 1e-6 ? 'ok' : 'warn'],
        ['Dönme', Math.abs(v.net) < 1e-6 ? 'Dönmez (net tork sıfır)' : v.net > 0 ? 'Saat yönünün tersine (+)' : 'Saat yönünde (−)'],
      ]} />
      <Steps title="Kural" lines={['τ = F·d: d, eksenden kuvvetin doğrultusuna dik uzaklıktır.', 'Çubuk boyunca bileşen (F·cosθ) ekseni çeker, döndürmez.', 'θ = 90° en büyük tork; doğrultu eksenden geçerse tork sıfır.', 'Saat yönünün tersi +, saat yönü − alınır; net tork toplanarak bulunur.']} />
    </>} />;
  }

  if (s.mode === 'denge') {
    const sol = beamSolve(s);
    const items = BeamView({ s, set, sol });
    return <LabGrid top={modeChoice} visual={<>
      <Plot x={[-0.8, s.L + 0.8]} y={[-3.4, 2.4]} equal items={items} axes={false} ariaLabel="Kiriş, destekler ve asılı yükler" />
      <div className="kit-legend"><span>Yük noktalarını kiriş boyunca sürükle.</span>{s.sup === 'tek' && <span>Alttaki renkli çizgiler: her yükün desteğe uzaklığı (moment kolu).</span>}</div>
    </>} side={<>
      <Panel title="Kiriş">
        <Choice options={[{ value: 'tek', label: 'Tek destek' }, { value: 'iki', label: 'İki destek' }]} value={s.sup} onChange={(sup) => set({ sup })} />
        <Slider label="Boy L" value={s.L} min={2} max={10} step={1} unit="m" onChange={(L) => set({ L, p: Math.min(s.p, L), s1: Math.min(s.s1, L), s2: Math.min(s.s2, L), loads: s.loads.map((l) => ({ ...l, x: Math.min(l.x, L) })) })} />
        <Slider label="Kiriş ağırlığı G (türdeş)" value={s.G} min={0} max={100} step={5} unit="N" onChange={(G) => set({ G })} />
        {s.sup === 'tek' ? <Slider label="Destek yeri" value={s.p} min={0} max={s.L} step={0.5} unit="m" onChange={(p) => set({ p })} /> : <>
          <Slider label="1. destek" value={s.s1} min={0} max={s.L} step={0.5} unit="m" onChange={(s1) => set({ s1 })} />
          <Slider label="2. destek" value={s.s2} min={0} max={s.L} step={0.5} unit="m" onChange={(s2) => set({ s2 })} />
        </>}
      </Panel>
      <Panel title="Yükler">
        {s.loads.map((l, i) => <div key={i} className="kit-row">
          <Slider label={`${i + 1}. yük`} value={l.w} min={0} max={120} step={5} unit="N" onChange={(w) => setLoad(i, { w })} />
          <Slider label="yeri" value={l.x} min={0} max={s.L} step={0.5} unit="m" onChange={(x) => setLoad(i, { x })} />
        </div>)}
      </Panel>
      {s.sup === 'tek' ? <Readouts title="Moment dengesi (destek çevresinde)" items={[
        ['Sol momentler', `${fmt(sol.left, 2)} N·m (↺)`],
        ['Sağ momentler', `${fmt(sol.right, 2)} N·m (↻)`],
        ['Durum', Math.abs(sol.net) < 1e-6 ? 'Dengede: sol = sağ' : sol.net > 0 ? 'Sol taraf aşağı iner' : 'Sağ taraf aşağı iner', Math.abs(sol.net) < 1e-6 ? 'ok' : 'warn'],
        ['Destek tepkisi', `N = toplam ağırlık = ${fmt(sol.N, 2)} N`],
      ]} /> : <Readouts title="İki destek: tepkiler" items={[
        ['Toplam ağırlık', `ΣW = ${fmt(sol.W, 2)} N = N₁ + N₂`],
        ['N₁ üzerinden moment', `N₂·${fmt(s.s2 - s.s1)} = Σ W·(x − ${fmt(s.s1)})`],
        ['N₂', `${fmt(sol.N2, 2)} N`, sol.N2 < 0 ? 'bad' : 'ok'],
        ['N₁', `${fmt(sol.N1, 2)} N`, sol.N1 < 0 ? 'bad' : 'ok'],
        sol.tipping && ['Durum', 'Bir tepki negatif çıktı: kiriş devrilir.', 'bad'],
      ]} />}
      <Steps title="Denge şartları" lines={['ΣF = 0: yukarı kuvvetler = aşağı kuvvetler (destek tepkileri = toplam ağırlık).', 'Στ = 0: herhangi bir nokta çevresinde ↺ momentler = ↻ momentler.', 'Bilinmeyen bir kuvvetin üzerinden moment al: o kuvvet denklemden düşer.', 'Türdeş kirişin ağırlığı tam ortasından etki eder.']} />
    </>} />;
  }

  const c = comOf(s);
  const items = [];
  if (s.rod > 0) items.push({ type: 'segment', from: [0, 0], to: [6, 0], color: 'warn', width: 10 }, { type: 'text', x: 3, y: 0, text: `türdeş çubuk ${fmt(s.rod)} kg`, dy: 22, anchor: 'middle', color: 'ink' });
  s.pts.forEach((p, i) => {
    if (p.m <= 0) return;
    items.push({ type: 'circle', cx: p.x, cy: p.y, r: 0.18 + 0.12 * Math.sqrt(p.m), color: LOAD_COLORS[i], fill: LOAD_COLORS[i], fillOpacity: 0.3 });
    items.push({ type: 'point', x: p.x, y: p.y, color: LOAD_COLORS[i], r: 6, label: `${fmt(p.m)} kg`, onDrag: (px, py) => setPt(i, { x: clamp(Math.round(px * 2) / 2, 0, 6), y: clamp(Math.round(py * 2) / 2, 0, 5) }), aria: `${i + 1}. kütle` });
  });
  if (c.M > 0) {
    items.push({ type: 'segment', from: [c.x, 0], to: [c.x, c.y], color: 'line', dashed: true }, { type: 'segment', from: [0, c.y], to: [c.x, c.y], color: 'line', dashed: true });
    items.push({ type: 'point', x: c.x, y: c.y, color: 'black', r: 8, label: 'AM', hollow: true });
  }
  const sum = (f) => c.pts.map(f).join(' + ');
  return <LabGrid top={modeChoice} visual={<>
    <Plot x={[-0.5, 6.5]} y={[-0.8, 5.5]} equal items={items} xLabel="x (m)" yLabel="y (m)" ariaLabel="Kütleler ve ağırlık merkezi" />
    <div className="kit-legend"><span>Kütleleri ızgarada sürükle; içi boş siyah nokta ağırlık merkezidir (AM).</span></div>
  </>} side={<>
    <Panel title="Kütleler">
      {s.pts.map((p, i) => <Slider key={i} label={`${i + 1}. kütle (${fmt(p.x)}; ${fmt(p.y)})`} value={p.m} min={0} max={6} step={0.5} unit="kg" onChange={(m) => setPt(i, { m })} />)}
      <Slider label="x ekseninde 0–6 m türdeş çubuk" value={s.rod} min={0} max={12} step={1} unit="kg" onChange={(rod) => set({ rod })} />
    </Panel>
    <Readouts title="Ağırlık merkezi" items={[
      ['Toplam kütle', `M = ${fmt(c.M, 2)} kg`],
      ['x̄', c.M ? `(${sum(([m, x]) => `${fmt(m)}·${fmt(x)}`)}) / ${fmt(c.M)} = ${fmt(c.x, 3)} m` : '—', 'ok'],
      ['ȳ', c.M ? `(${sum(([m, , y]) => `${fmt(m)}·${fmt(y)}`)}) / ${fmt(c.M)} = ${fmt(c.y, 3)} m` : '—', 'ok'],
    ]} />
    <Steps title="Kural" lines={['x̄ = Σ(m·x) / Σm, ȳ = Σ(m·y) / Σm: koordinatların kütleyle ağırlıklı ortalaması.', 'Türdeş çubuk, levha ya da küre: ağırlık merkezi geometrik merkezdedir.', 'AM her zaman ağır kütleye daha yakındır; kütleler arasında kalır.', 'Cisim AM\'sinden asılırsa her konumda dengede kalır.']} />
    <Note>Düzgün g alanında kütle merkezi ile ağırlık merkezi aynı noktadır.</Note>
  </>} />;
}

const initial = {
  mode: 'tork', F: 20, r: 2, ang: 90, parts: true, two: false, F2: 20, r2: 1, ang2: -90,
  sup: 'tek', L: 6, G: 0, p: 3, s1: 0, s2: 6, loads: [{ w: 60, x: 1 }, { w: 40, x: 6 }, { w: 0, x: 4 }],
  pts: [{ m: 2, x: 1, y: 1 }, { m: 1, x: 5, y: 1 }, { m: 3, x: 2, y: 4 }], rod: 0,
};

export default {
  Lab,
  initial,
  focus: [{ mode: 'tork' }, { mode: 'denge' }, { mode: 'agirlik' }],
  intro: 'Tork: kuvvetin ve eksene uzaklığın açısını değiştir, dik uzaklığı ve dönme yönünü gör. Kiriş dengesi: yükleri sürükle, destek tepkilerini ve devrilmeyi izle. Ağırlık merkezi: kütleleri ızgarada taşı, x̄ ve ȳ formülleriyle canlı hesaplansın.',
  lesson: [
    { id: 'kol', t: 0, title: 'Kapıyı nereden itersin?', context: 'Kapıyı menteşeye yakın bir yerden itmeyi dene: çok zorlanırsın. Kolundan itince aynı kuvvet kapıyı kolayca döndürür.',
      say: 'Bir kuvvetin döndürme etkisine tork (moment) denir. Tork, kuvvetin büyüklüğüne ve dönme eksenine olan dik uzaklığa bağlıdır: τ = F·d.\nLaboratuvarda kuvvet çubuğa dik (θ = 90°). Kırmızı noktayı sürükleyerek r\'yi değiştir.',
      setup: { mode: 'tork', F: 20, r: 1, ang: 90, two: false, parts: false }, look: 'r = 1 m iken τ = 20 N·m. Noktayı 2 m\'ye taşı: tork satırı 40 N·m olur.',
      ask: { q: 'Aynı kuvvet eksenden iki kat uzağa uygulanırsa tork ne olur?', choices: ['Yarıya iner', 'Değişmez', 'İki katına çıkar'], answer: 2, why: 'τ = F·d; d iki katına çıkınca tork da iki katına çıkar. Kapı kolu bu yüzden menteşeden uzaktadır.' },
      rule: 'τ = F·d. Kuvvet aynıyken kol uzarsa döndürme etkisi orantılı olarak artar.' },
    { id: 'aci', t: 0, title: 'Açı neden önemli?', context: 'Kapıyı kenarından, kapının yüzeyine paralel çekersen kapı dönmez; yalnız menteşeyi zorlarsın.',
      say: 'Kuvveti iki bileşene ayır: çubuk boyunca olan F·cosθ eksenden geçer, döndürmez. Döndüren yalnız çubuğa dik bileşen F·sinθ\'dır.\nBu yüzden τ = F·r·sinθ. Aynı sonucu kuvvetin doğrultusunu uzatıp eksenden dik uzaklığı (d = r·sinθ) ölçerek de bulursun.',
      setup: { mode: 'tork', F: 20, r: 2, ang: 30, two: false, parts: true }, look: 'Yeşil çizgi eksenden kuvvetin doğrultusuna dik uzaklık: d = 2·0,5 = 1 m, τ = 20 N·m. Açıyı 0°\'ye getir.',
      ask: { q: 'Kuvvet çubuk doğrultusunda (θ = 0°) uygulanırsa tork kaç olur?', choices: ['En büyük değer', 'Sıfır', 'F·r / 2'], answer: 1, why: 'θ = 0° iken sinθ = 0: kuvvetin doğrultusu eksenden geçer, dik uzaklık sıfırdır.' },
      rule: 'τ = F·r·sinθ = F·d. θ = 90° en büyük torku verir; doğrultusu eksenden geçen kuvvetin torku sıfırdır.',
      check: 'Kuvvetin doğrultusunu uzat; eksenden geçiyorsa tork sıfırdır.' },
    { id: 'net', t: 0, title: 'İki kuvvet: net tork ve yön', say: 'Birden çok kuvvet varsa torkları işaretli toplanır: saat yönünün tersi (↺) +, saat yönü (↻) −.\nLaboratuvarda ucu 2 m\'de 20 N yukarı, 1 m\'de F₂ aşağı kuvvet var.',
      setup: { mode: 'tork', F: 20, r: 2, ang: 90, two: true, F2: 40, r2: 1, ang2: -90, parts: false }, look: 'τ₁ = +40 N·m, τ₂ = −40 N·m. Net tork satırına bak; F₂\'yi 60 N yap ve yönün değiştiğini gör.',
      ask: { q: 'Bu durumda çubuk hangi yönde dönmeye başlar?', choices: ['Saat yönünde', 'Dönmez: net tork sıfır', 'Saat yönünün tersine'], answer: 1, why: '20·2 = 40 N·m (↺) ve 40·1 = 40 N·m (↻) birbirini götürür.' },
      rule: 'Net tork = Σ(±F·d). Net tork sıfırsa dönmeye başlamaz; durgun cisim dönmeye başlamaz.' },
    { id: 'tahterevalli', t: 1, title: 'Tahterevallide denge', context: 'Tahterevallide ağır olan çocuk desteğe yaklaşınca hafif çocukla dengeye gelir.',
      say: 'Tek destek üzerinde duran kirişte desteği eksen al. Sol taraftaki yüklerin momentleri ↺, sağ taraftakilerin ↻ yönündedir.\nLaboratuvarda destek 3 m\'de, 60 N yük 1 m\'de (desteğe 2 m), 40 N yük 6 m\'de (desteğe 3 m).',
      setup: { mode: 'denge', sup: 'tek', L: 6, G: 0, p: 3, loads: [{ w: 60, x: 1 }, { w: 40, x: 6 }, { w: 0, x: 4 }] }, look: 'Sol moment 60·2 = 120, sağ moment 40·3 = 120 N·m. Bir yükü sürükleyerek dengeyi boz.',
      ask: { q: 'Bu kiriş dengede mi?', choices: ['Sol taraf aşağı iner', 'Dengededir', 'Sağ taraf aşağı iner'], answer: 1, why: 'Sol momentler toplamı (120 N·m) sağ momentler toplamına (120 N·m) eşit.' },
      rule: 'Dengede: Σ(sol ağırlık × uzaklık) = Σ(sağ ağırlık × uzaklık). Ağır yük desteğe daha yakın olmalıdır.' },
    { id: 'kosullar', t: 1, title: 'İki denge şartı ve destek tepkisi', say: 'Durgun kalmak için iki şart birlikte sağlanmalı:\n1) ΣF = 0: cisim ötelenmez. Yukarı kuvvetler = aşağı kuvvetler.\n2) Στ = 0: cisim dönmez.\nTek destekli kirişte birinci şart desteğin tepkisini verir: N = toplam ağırlık (kirişin kendi ağırlığı dahil).',
      setup: { mode: 'denge', sup: 'tek', L: 6, G: 20, p: 3, loads: [{ w: 60, x: 1 }, { w: 40, x: 6 }, { w: 0, x: 4 }] }, look: 'Kiriş ağırlığı 20 N ortadan (destek üzerinden) etki ediyor; momente katkısı yok ama tepkiyi artırıyor.',
      ask: { q: 'Desteğin tepki kuvveti kaç N?', choices: ['100 N', '120 N', '80 N'], answer: 1, why: 'N = 60 + 40 + 20 = 120 N. Kirişin ağırlığını eklemeyi unutma.' },
      rule: 'ΣF = 0 ve Στ = 0 birlikte. Türdeş kirişin ağırlığı ortasından etki eder.' },
    { id: 'iki-destek', t: 1, title: 'İki destek: tepkileri bul', say: 'İki bilinmeyen (N₁, N₂) için iki denklem gerekir. En kısa yol: bilinmeyenlerden birinin üzerinden moment almak — o kuvvetin kolu sıfır olduğu için denklemden düşer.\nÖrnek: 4 m, 40 N türdeş kalas uçlarından desteklenmiş; A ucundan 1 m uzakta 80 N yük var. B üzerinden moment: N₁·4 = 40·2 + 80·3 → N₁ = 80 N. Sonra N₂ = 120 − 80 = 40 N.',
      setup: { mode: 'denge', sup: 'iki', L: 4, G: 40, s1: 0, s2: 4, loads: [{ w: 80, x: 1 }, { w: 0, x: 3 }, { w: 0, x: 2 }] }, look: 'Yükü A\'ya (0 m) doğru sürükle: N₁ büyür, N₂ küçülür.',
      ask: { q: 'Yük A desteğine yaklaştıkça N₁ nasıl değişir?', choices: ['Artar', 'Azalır', 'Değişmez'], answer: 0, why: 'Yük hangi desteğe yakınsa o destek yükün daha büyük kısmını taşır.' },
      rule: 'Bilinmeyen kuvvetin uygulama noktasını eksen seç. Yük hangi desteğe yakınsa o destek daha çok taşır.' },
    { id: 'devrilme', t: 1, title: 'Devrilme sınırı', say: 'Kirişin bir ucu desteğin dışına taşabilir. Dıştaki yük artınca iç destekteki tepki azalır; sıfır olduğu an kiriş devrilmenin eşiğindedir.\nLaboratuvarda 6 m\'lik 60 N türdeş kiriş 0 ve 4 m\'deki desteklerde; sağ uçta 60 N yük var.',
      setup: { mode: 'denge', sup: 'iki', L: 6, G: 60, s1: 0, s2: 4, loads: [{ w: 60, x: 6 }, { w: 0, x: 1 }, { w: 0, x: 2 }] }, look: 'N₁ negatif çıkıyor: destek kirişi aşağı çekemez, kiriş devrilir. Yükü azaltıp N₁ = 0 olduğu sınırı bul (30 N).',
      ask: { q: 'Kiriş bu hâliyle ne yapar?', choices: ['Dengede kalır', '4 m\'deki destek çevresinde devrilir', 'Soldaki destek çevresinde devrilir'], answer: 1, why: '4 m çevresinde: yük 60·2 = 120 N·m (↻), kiriş ağırlığı 60·1 = 60 N·m (↺). Fark sol desteğin aşağı çekmesiyle karşılanamaz.' },
      rule: 'Devrilme eşiğinde uzaktaki desteğin tepkisi sıfırdır; moment yalnız kalan destek çevresinde alınır.' },
    { id: 'am-1', t: 2, title: 'Ağırlık merkezi: ağırlıklı ortalama', context: 'Bir cetveli parmağının üstünde dengelersen parmağın ağırlık merkezinin altındadır.',
      say: 'Birden çok kütlenin ağırlık merkezi, konumların kütlelerle ağırlıklandırılmış ortalamasıdır: x̄ = Σ(m·x)/Σm.\nLaboratuvarda x ekseni üzerinde 0 m\'de 2 kg, 3 m\'de 1 kg, 6 m\'de 3 kg var.',
      setup: { mode: 'agirlik', pts: [{ m: 2, x: 0, y: 0 }, { m: 1, x: 3, y: 0 }, { m: 3, x: 6, y: 0 }], rod: 0 }, look: 'x̄ satırı: (0 + 3 + 18)/6 = 3,5 m. AM ağır kütleye (3 kg) daha yakın.',
      ask: { q: '3 kg\'lık kütle 4 kg yapılırsa AM nereye kayar?', choices: ['Sola', 'Yerinde kalır', 'Sağa'], answer: 2, why: 'Sağdaki kütle artınca ağırlıklı ortalama sağa kayar: (0 + 3 + 24)/7 ≈ 3,86 m.' },
      rule: 'x̄ = Σ(m·x)/Σm. AM, ağır kütleye daha yakındır ve kütlelerin arasında kalır.' },
    { id: 'am-cubuk', t: 2, title: 'Türdeş çubuk ve ekli kütle', say: 'Türdeş bir çubuğun ağırlık merkezi ortasındadır. Üzerine kütle eklenirse çubuğu ortasında tek bir kütle gibi düşün ve yine ağırlıklı ortalama al.\nLaboratuvarda 6 m\'lik 6 kg türdeş çubuğun sağ ucuna (6 m) 3 kg eklendi.',
      setup: { mode: 'agirlik', pts: [{ m: 0, x: 1, y: 1 }, { m: 0, x: 5, y: 1 }, { m: 3, x: 6, y: 0 }], rod: 6 }, look: 'x̄ = (6·3 + 3·6)/9 = 4 m.',
      ask: { q: 'Ağırlık merkezi çubuğun sol ucundan kaç m uzakta?', choices: ['3 m', '4 m', '4,5 m'], answer: 1, why: 'Çubuk 6 kg × 3 m, ek kütle 3 kg × 6 m: (18 + 18)/9 = 4 m.' },
      rule: 'Türdeş parçayı kendi orta noktasında tek kütle say; sonra Σ(m·x)/Σm.' },
    { id: 'am-2b', t: 2, title: 'İki boyutta ağırlık merkezi', say: 'Düzlemde x̄ ve ȳ ayrı ayrı hesaplanır. Bir kütleyi yukarı taşırsan yalnız ȳ değişir.\nSoru kalıbı: "Levhanın bir parçası kesilip başka yere yapıştırılırsa AM nereye kayar?" → taşınan parçanın kütlesi ile yer değiştirmesi kadar AM o yöne kayar.',
      setup: { mode: 'agirlik', pts: [{ m: 2, x: 1, y: 1 }, { m: 2, x: 5, y: 1 }, { m: 2, x: 3, y: 4 }], rod: 0 }, look: 'Eşit kütlelerde AM üçgenin ağırlık merkezidir: (3; 2). Üst kütleyi 2 birim sağa sürükle.',
      ask: { q: 'Üstteki kütle 2 m sağa taşınırsa x̄ ne kadar değişir?', choices: ['2 m', '2/3 m', '0'], answer: 1, why: 'Δx̄ = m·Δx / M = 2·2 / 6 = 2/3 m. AM, taşınan kütle yönünde kayar.' },
      rule: 'Δx̄ = (taşınan kütle × yer değiştirme) / toplam kütle.' },
  ],
  questions: [
    q({ id: 'tork-aci', t: 0, title: 'Açılı kuvvetin torku', topic: 'Tork',
      stem: 'O noktası çevresinde dönebilen ağırlığı önemsiz 2 m\'lik çubuğun ucuna, çubukla 30° açı yapan 20 N büyüklüğünde kuvvet uygulanıyor.\nKuvvetin O noktasına göre torku kaç N·m\'dir?',
      choices: { A: '10', B: '20', C: '20√3', D: '40', E: '80' }, answer: 'B',
      setup: { mode: 'tork', F: 20, r: 2, ang: 30, two: false, parts: true }, build: 'Tork düzeneği: F = 20 N, r = 2 m, θ = 30°.',
      look: 'Yeşil dik uzaklık d = 1 m; tork satırı 20 N·m.', explanation: 'τ = F·r·sinθ = 20·2·0,5 = 20 N·m.\nYa da: dik uzaklık d = 2·sin30° = 1 m, τ = 20·1 = 20 N·m.',
      rule: 'Açılı kuvvette çubuğa dik bileşeni (F·sinθ) ya da dik uzaklığı (r·sinθ) kullan.' }),
    q({ id: 'tahterevalli', t: 1, title: 'Tek destekte denge', topic: 'Denge',
      stem: 'Ağırlığı önemsiz 6 m uzunluğundaki çubuk, sol ucundan 2 m uzaklıktaki destek üzerinde yatay dengededir. Çubuğun sol ucunda 60 N\'luk yük asılıdır.\nSağ uca asılan yük kaç N\'dur?',
      choices: { A: '15', B: '20', C: '30', D: '45', E: '60' }, answer: 'C',
      setup: { mode: 'denge', sup: 'tek', L: 6, G: 0, p: 2, loads: [{ w: 60, x: 0 }, { w: 30, x: 6 }, { w: 0, x: 4 }] },
      build: 'Kiriş dengesi, tek destek: L = 6 m, destek 2 m; 1. yük 60 N, 0 m. 2. yükü 6 m\'ye koy ve değerini değiştir.',
      look: 'Sol moment 60·2 = 120 N·m; sağ yük 4 m kolla 30 N iken dengede.', explanation: 'Destek çevresinde: 60·2 = W·4 → W = 30 N.',
      rule: 'Desteği eksen al: sol moment = sağ moment.' }),
    q({ id: 'iki-destek', t: 1, title: 'İki destekli kalas', topic: 'Denge',
      stem: 'Ağırlığı 40 N, uzunluğu 4 m olan türdeş kalas, uçlarındaki A ve B desteklerine oturmuştur. A ucundan 1 m uzaklığa 80 N\'luk yük konuyor.\nA desteğinin kalasa uyguladığı tepki kuvveti kaç N\'dur?',
      choices: { A: '40', B: '60', C: '80', D: '100', E: '120' }, answer: 'C',
      setup: { mode: 'denge', sup: 'iki', L: 4, G: 40, s1: 0, s2: 4, loads: [{ w: 80, x: 1 }, { w: 0, x: 3 }, { w: 0, x: 2 }] },
      build: 'Kiriş dengesi, iki destek: L = 4 m, G = 40 N, destekler 0 ve 4 m; 80 N yük 1 m\'de.',
      look: 'N₁ (A) = 80 N, N₂ (B) = 40 N; toplam 120 N.', explanation: 'B çevresinde moment: N_A·4 = 40·2 + 80·3 = 320 → N_A = 80 N.\nKontrol: N_B = 120 − 80 = 40 N.',
      rule: 'Bilinmeyen tepkilerden birinin üzerinden moment al; diğerini ΣF = 0 ile bul.' }),
    q({ id: 'devrilme', t: 1, title: 'Devrilmeden asılabilecek yük', topic: 'Denge',
      stem: 'Ağırlığı 60 N, boyu 6 m olan türdeş kalas, sol ucu (0 m) ile 4 m noktasındaki iki desteğe oturmuştur.\nKalasın sağ ucuna en fazla kaç N\'luk yük konursa kalas devrilmez?',
      choices: { A: '10', B: '20', C: '30', D: '40', E: '60' }, answer: 'C',
      setup: { mode: 'denge', sup: 'iki', L: 6, G: 60, s1: 0, s2: 4, loads: [{ w: 0, x: 6 }, { w: 0, x: 1 }, { w: 0, x: 2 }] },
      build: 'İki destek: L = 6 m, G = 60 N, destekler 0 ve 4 m. 1. yükü 6 m\'ye koy ve 0\'dan artır.',
      look: 'Yük arttıkça N₁ azalır; 30 N\'da N₁ = 0 (eşik), daha büyükte negatif (devrilir).',
      explanation: 'Devrilme eşiğinde sol desteğin tepkisi sıfırdır. 4 m desteği çevresinde moment: kalasın ağırlığı 60·1 = 60 N·m, yük W·2.\n60 = 2W → W = 30 N.',
      rule: 'Devrilme eşiğinde uzak desteğin tepkisi sıfırdır; momenti kalan destek çevresinde al.' }),
    q({ id: 'am', t: 2, title: 'Çubuktaki kütlelerin ağırlık merkezi', topic: 'Kütle ve ağırlık merkezi',
      stem: 'Ağırlığı önemsiz 6 m\'lik çubuğun 0 m, 3 m ve 6 m noktalarına sırasıyla 2 kg, 1 kg ve 3 kg kütleli küçük cisimler takılmıştır.\nSistemin ağırlık merkezi çubuğun sol ucundan kaç m uzaktadır?',
      choices: { A: '2,5', B: '3', C: '3,5', D: '4', E: '4,5' }, answer: 'C',
      setup: { mode: 'agirlik', pts: [{ m: 2, x: 0, y: 0 }, { m: 1, x: 3, y: 0 }, { m: 3, x: 6, y: 0 }], rod: 0 },
      build: 'Ağırlık merkezi: 2 kg (0; 0), 1 kg (3; 0), 3 kg (6; 0).', look: 'x̄ = 21/6 = 3,5 m.',
      explanation: 'x̄ = (2·0 + 1·3 + 3·6)/(2 + 1 + 3) = 21/6 = 3,5 m.', rule: 'x̄ = Σ(m·x)/Σm.' }),
  ],
  tips: [
    { title: 'Açılı kuvvet', see: '"çubukla θ açısı yapan kuvvet"', look: 'Tork modunda dik uzaklık (yeşil) ve F·sinθ bileşeni.', rule: 'τ = F·r·sinθ. Çubuk doğrultusundaki bileşen döndürmez.', trap: 'Kuvvetin uygulandığı noktaya uzaklık değil, doğrultusuna dik uzaklık kullanılır.' },
    { title: 'Tek destekli denge', see: '"destek üzerinde yatay dengede"', look: 'Sol ve sağ moment satırları.', rule: 'Desteği eksen al: Σ(sol W·d) = Σ(sağ W·d); destek tepkisi = toplam ağırlık.' },
    { title: 'İki destek / ip gerilmeleri', see: '"desteklerin tepki kuvvetleri", "iplerdeki gerilme"', look: 'İki destek modu: N₁, N₂.', rule: 'Bir bilinmeyenin üzerinden moment al, diğerini ΣF = 0 ile bul.', trap: 'Türdeş kirişin ağırlığını ortasına koymayı unutma.' },
    { title: 'Devrilme', see: '"devrilmeden en fazla", "devrilme eşiğinde"', look: 'Tepki negatif olunca kırmızı uyarı.', rule: 'Eşikte uzak desteğin tepkisi 0; moment kalan destek çevresinde.' },
    { title: 'Ağırlık merkezi', see: '"ağırlık merkezi nerededir", "kesilip yapıştırılırsa"', look: 'Ağırlık merkezi modunda x̄, ȳ satırları.', rule: 'x̄ = Σ(m·x)/Σm. Taşınan parça için Δx̄ = m·Δx/M.' },
  ],
};
