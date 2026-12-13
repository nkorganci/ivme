import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { PlayBar, clamp, fmt, force, q, useClock } from '../labkit.jsx';

const MODES = [{ value: 'coulomb', label: 'Coulomb kuvveti' }, { value: 'alan', label: 'Elektrik alan' }, { value: 'potansiyel', label: 'Potansiyel ve iş' }, { value: 'duzgun', label: 'Düzgün alan (levhalar)' }];
const BOX = [[-6.5, 6.5], [-4.5, 4.5]];
const snap = (v, step = 0.25) => Math.round(v / step) * step;
const pole = (v) => (v > 0 ? 'red' : 'blue');
const signed = (v, unit = 'q') => `${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(Math.abs(v), 0)}${unit}`;

function charges(s) {
  return [['A', s.A, s.qa], ['B', s.B, s.qb], ['C', s.C, s.qc]].filter(([, , v]) => v !== 0);
}
function field(list, [x, y]) {
  let ex = 0; let ey = 0;
  list.forEach(([, [cx, cy], v]) => { const dx = x - cx; const dy = y - cy; const r2 = dx * dx + dy * dy; const r3 = r2 * Math.sqrt(r2) || 1e-9; ex += (v * dx) / r3; ey += (v * dy) / r3; });
  return [ex, ey];
}
const potential = (list, [x, y]) => list.reduce((sum, [, [cx, cy], v]) => sum + v / Math.max(0.15, Math.hypot(x - cx, y - cy)), 0);

function fieldLines(list) {
  const lines = [];
  const hasPos = list.some(([, , v]) => v > 0);
  list.forEach(([, [cx, cy], v]) => {
    if (v < 0 && hasPos) return;
    const dir = v > 0 ? 1 : -1; const n = 6 * Math.abs(v);
    for (let k = 0; k < n; k += 1) {
      const a = (2 * Math.PI * (k + 0.5)) / n;
      let p = [cx + 0.2 * Math.cos(a), cy + 0.2 * Math.sin(a)]; const pts = [p];
      for (let step = 0; step < 450; step += 1) {
        const [ex, ey] = field(list, p); const m = Math.hypot(ex, ey) || 1e-9;
        const mid = [p[0] + (0.03 * dir * ex) / m, p[1] + (0.03 * dir * ey) / m];
        const [mx, my] = field(list, mid); const mm = Math.hypot(mx, my) || 1e-9;
        p = [p[0] + (0.06 * dir * mx) / mm, p[1] + (0.06 * dir * my) / mm]; pts.push(p);
        if (p[0] < BOX[0][0] || p[0] > BOX[0][1] || p[1] < BOX[1][0] || p[1] > BOX[1][1]) break;
        if (list.some(([, [qx, qy]]) => Math.hypot(p[0] - qx, p[1] - qy) < 0.15)) break;
      }
      lines.push({ pts, dir });
    }
  });
  return lines.flatMap(({ pts, dir }) => {
    const m = Math.floor(pts.length / 2);
    const out = [{ type: 'poly', points: pts, color: 'var(--chart-slate)', width: 1.2 }];
    if (pts.length > 8) out.push({ type: 'arrow', from: dir > 0 ? pts[m] : pts[m + 2], to: dir > 0 ? pts[m + 2] : pts[m], color: 'var(--chart-slate)', head: 7, width: 1.2 });
    return out;
  });
}

function chargeItems(list, set, keys) {
  return list.flatMap(([name, [x, y], v]) => [{ type: 'circle', cx: x, cy: y, r: 0.3, color: pole(v), fill: pole(v), fillOpacity: 0.85 },
    { type: 'point', x, y, color: pole(v), r: 4, label: `${name}: ${signed(v)}`, dy: -16, onDrag: (px, py) => set({ [keys[name]]: [clamp(snap(px, 0.5), -6, 6), clamp(snap(py, 0.5), -4, 4)] }), aria: `${name} yükü` }]);
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const keys = { A: 'A', B: 'B', C: 'C' };
  const duz = s.mode === 'duzgun';
  // Düzgün alan: q μC, m = 1 mg; ağırlık ihmal.
  const E = s.V / s.dp; const qC = s.qs * 1e-6 * s.sg; const m = 1e-6; const a = (Math.abs(qC) * E) / m;
  const Lp = 0.4;
  const tHit = s.plate === 'saptir' ? Math.min(Lp / s.v0, Math.sqrt(s.dp / a)) : Math.sqrt((2 * s.dp) / a);
  const clock = useClock(duz ? tHit : 1, [s.mode, s.plate, s.V, s.dp, s.v0, s.qs, s.sg], duz ? tHit / 3 : 1);
  const [t] = clock;
  let visual; let side; let top = null;
  const charge3 = (
    <Panel title="Yükler (sürükle)">
      <Slider label="A yükü" value={s.qa} min={-3} max={3} step={1} unit="q" onChange={(qa) => set({ qa })} />
      <Slider label="B yükü" value={s.qb} min={-3} max={3} step={1} unit="q" onChange={(qb) => set({ qb })} />
      <Slider label="C yükü (0: yok)" value={s.qc} min={-3} max={3} step={1} unit="q" onChange={(qc) => set({ qc })} />
    </Panel>);
  if (s.mode === 'coulomb') {
    const list = [[s.x1, s.q1], [s.x2, s.q2]];
    const Ex = (x) => list.reduce((sum, [xi, v]) => { const d = x - xi; return sum + (v * Math.sign(d)) / (d * d); }, 0);
    const F = list.map(([xi, v]) => { const d = s.x3 - xi; return Math.abs(d) < 0.1 ? 0 : (v * s.q3 * Math.sign(d)) / (d * d); });
    const net = F[0] + F[1];
    const zeros = [];
    for (let x = -1; x < 7; x += 0.01) {
      const x2 = x + 0.01;
      if (list.some(([xi]) => xi > x - 0.03 && xi < x2 + 0.03)) continue;
      const a1 = Ex(x); const a2 = Ex(x2);
      if (a1 === 0 || a1 * a2 < 0) zeros.push(x + (0.01 * a1) / (a1 - a2));
    }
    const scl = (f) => clamp(1.2 * f, -3, 3);
    const items = [{ type: 'segment', from: [-1, 0], to: [7, 0], color: 'line', width: 1.2 },
      ...zeros.map((z) => ({ type: 'point', x: z, y: 0, color: 'green', hollow: true, r: 7, label: 'denge', dy: 22 })),
      ...list.flatMap(([x, v], i) => [{ type: 'circle', cx: x, cy: 0, r: 0.25, color: pole(v), fill: pole(v), fillOpacity: 0.85 },
        { type: 'point', x, y: 0, color: pole(v), r: 4, label: `q${i + 1} = ${signed(v)}`, dy: -18, onDrag: (px) => set({ [`x${i + 1}`]: clamp(snap(px, 0.5), -0.5, 6.5) }), aria: `${i + 1}. yük` }]),
      { type: 'circle', cx: s.x3, cy: 0.9, r: 0.2, color: pole(s.q3), fill: pole(s.q3), fillOpacity: 0.5 },
      { type: 'point', x: s.x3, y: 0.9, color: pole(s.q3), r: 4, label: `q₃ = ${signed(s.q3)}`, dy: -14, onDrag: (px) => set({ x3: clamp(snap(px), -1, 7) }), aria: 'Deneme yükü' },
      { type: 'segment', from: [s.x3, 0], to: [s.x3, 0.7], color: 'line', width: 1, dashed: true },
      ...force([s.x3, 1.35], [scl(F[0]), 0], 1, 'warn', 'F₁'), ...force([s.x3, 1.7], [scl(F[1]), 0], 1, 'navy', 'F₂'), ...force([s.x3, 2.05], [scl(net), 0], 1, 'red', 'F_net')];
    const curve = [{ type: 'hline', y: 0, color: 'line', dashed: false, width: 1 }, { type: 'fn', f: (x) => clamp(Ex(x), -4, 4), domain: [-1, 7], color: 'red' },
      ...zeros.map((z) => ({ type: 'point', x: z, y: 0, color: 'green', hollow: true })), { type: 'vline', x: s.x3, color: 'ink' }];
    visual = <div className="kit-stack">
      <div><Plot x={[-1, 7]} y={[-0.9, 2.4]} equal axes={false} items={items} ariaLabel="Doğru üzerindeki yükler ve kuvvetler" /></div>
      <div><Plot x={[-1, 7]} y={[-3, 3]} height={170} xLabel="x (d)" yLabel="E (kq/d²)" xTickStep={1} items={curve} ariaLabel="Doğru üzerinde elektrik alan" /></div>
    </div>;
    side = <>
      <Panel title="Yükler (noktaları sürükle)">
        <Slider label="q₁" value={s.q1} min={-4} max={4} step={1} unit="q" onChange={(q1) => set({ q1 })} />
        <Slider label="q₂" value={s.q2} min={-4} max={4} step={1} unit="q" onChange={(q2) => set({ q2 })} />
        <Slider label="Deneme yükü q₃" value={s.q3} min={-2} max={2} step={1} unit="q" onChange={(q3) => set({ q3: q3 || 1 })} />
        <Slider label="q₂'nin konumu" value={s.x2} min={-0.5} max={6.5} step={0.5} unit="d" onChange={(x2) => set({ x2 })} />
      </Panel>
      <Readouts title="Kuvvet (kq²/d² birimi)" items={[['q₁ ile q₂ arası', `${fmt(Math.abs(s.q1 * s.q2) / Math.max(0.25, (s.x2 - s.x1) ** 2), 3)} · ${s.q1 * s.q2 > 0 ? 'itme' : s.q1 * s.q2 < 0 ? 'çekme' : 'yok'}`], ['q₃\'e q₁\'den', fmt(F[0], 3)], ['q₃\'e q₂\'den', fmt(F[1], 3)], ['q₃\'e net kuvvet', fmt(net, 3), 'ok'], ['Denge noktası', zeros.length ? zeros.map((z) => `x = ${fmt(z, 2)}d`).join(', ') : 'yok']]} />
      <Steps title="Kural" lines={['F = k·q₁q₂/d²: aynı işaretli yükler iter, zıt işaretliler çeker. Kuvvet çifti eşit büyüklükte, zıt yönlüdür.', 'Üçüncü yükün dengesi yükünün işaretine ve büyüklüğüne bağlı değildir; denge noktası alanın sıfır olduğu yerdir.', 'Aynı işaretli iki yükte denge noktası aralarında, küçük yüke yakındır. Zıt işaretlilerde dışarıda, küçük yükün yanındadır.']} />
    </>;
  } else if (s.mode === 'alan') {
    const list = charges(s);
    const parts = list.map(([name, [cx, cy], v]) => { const [ex, ey] = field([[name, [cx, cy], v]], s.P); return [name, ex, ey, v]; });
    const [Ex, Ey] = field(list, s.P);
    const vscale = (vx, vy) => { const mg = Math.hypot(vx, vy); const L = clamp(3 * mg, 0, 3.5); return mg ? [(vx / mg) * L, (vy / mg) * L] : [0, 0]; };
    const items = [...fieldLines(list), ...chargeItems(list, set, keys),
      ...parts.flatMap(([name, ex, ey, v]) => force(s.P, vscale(ex, ey), 1, pole(v), `E_${name}`)), ...force(s.P, vscale(Ex, Ey), 1, 'black', 'E'),
      { type: 'point', x: s.P[0], y: s.P[1], color: 'black', label: 'P', dx: -16, onDrag: (px, py) => set({ P: [clamp(snap(px), -6, 6), clamp(snap(py), -4, 4)] }), aria: 'P noktası' }];
    visual = <Plot x={BOX[0]} y={BOX[1]} equal items={items} xTickStep={1} yTickStep={1} ariaLabel="Elektrik alan çizgileri ve P noktasındaki alan vektörleri" />;
    side = <>
      {charge3}
      <Readouts title="P noktasında alan (kq/d²)" items={[...parts.map(([name, ex, ey]) => [`E_${name}`, `${fmt(Math.hypot(ex, ey), 3)} · (${fmt(ex, 2)}; ${fmt(ey, 2)})`]), ['Bileşke E', `${fmt(Math.hypot(Ex, Ey), 3)} · ${fmt((Math.atan2(Ey, Ex) * 180) / Math.PI, 0)}°`, 'ok']]} />
      <Steps title="Kural" lines={['Alan, o noktaya konan +1 birim yüke etkiyen kuvvettir: E = kq/d². (+) yükten dışarı, (−) yüke doğru yönelir.', 'Birden çok yükün alanı vektörel toplanır: her yükün alanını ayrı çiz, sonra uç uca ekle.', 'Alan çizgileri (+)\'dan çıkar, (−)\'de biter; sık olduğu yerde alan şiddetlidir, çizgiler kesişmez.']} />
    </>;
  } else if (s.mode === 'potansiyel') {
    const list = charges(s);
    const cells = [];
    for (let x = BOX[0][0]; x < BOX[0][1]; x += 0.5) for (let y = BOX[1][0]; y < BOX[1][1]; y += 0.5) {
      const V = potential(list, [x + 0.25, y + 0.25]);
      if (Math.abs(V) > 0.05) cells.push({ type: 'rect', x, y, w: 0.5, h: 0.5, color: pole(V), opacity: Math.min(0.55, Math.abs(V) * 0.28) });
    }
    const VA = potential(list, s.PA); const VB = potential(list, s.PB);
    const W = s.qt * (VB - VA);
    const U = list.reduce((sum, [, p1, v1], i) => sum + list.slice(i + 1).reduce((acc, [, p2, v2]) => acc + (v1 * v2) / Math.hypot(p1[0] - p2[0], p1[1] - p2[1]), 0), 0);
    const mid = [(s.PA[0] + s.PB[0]) / 2 - (s.PB[1] - s.PA[1]) * 0.35, (s.PA[1] + s.PB[1]) / 2 + (s.PB[0] - s.PA[0]) * 0.35];
    const curvy = Array.from({ length: 21 }, (_, k) => { const u = k / 20; return [(1 - u) * (1 - u) * s.PA[0] + 2 * u * (1 - u) * mid[0] + u * u * s.PB[0], (1 - u) * (1 - u) * s.PA[1] + 2 * u * (1 - u) * mid[1] + u * u * s.PB[1]]; });
    const items = [...cells, ...chargeItems(list, set, keys), { type: 'segment', from: s.PA, to: s.PB, color: 'ink', width: 1.4, dashed: true }, { type: 'poly', points: curvy, color: 'warn', width: 1.6, dashed: true },
      { type: 'point', x: s.PA[0], y: s.PA[1], color: 'green', label: `A (${fmt(VA, 2)})`, onDrag: (px, py) => set({ PA: [clamp(snap(px), -6, 6), clamp(snap(py), -4, 4)] }), aria: 'A noktası' },
      { type: 'point', x: s.PB[0], y: s.PB[1], color: 'navy', label: `B (${fmt(VB, 2)})`, onDrag: (px, py) => set({ PB: [clamp(snap(px), -6, 6), clamp(snap(py), -4, 4)] }), aria: 'B noktası' }];
    visual = <Plot x={BOX[0]} y={BOX[1]} equal items={items} xTickStep={1} yTickStep={1} ariaLabel="Potansiyel haritası ve A, B noktaları" />;
    side = <>
      {charge3}
      <Panel title="Taşınan yük"><Slider label="q" value={s.qt} min={-2} max={2} step={1} unit="q" onChange={(qt) => set({ qt: qt || 1 })} /></Panel>
      <Readouts title="Potansiyel (kq/d) ve iş (kq²/d)" items={[['V_A', fmt(VA, 3)], ['V_B', fmt(VB, 3)], ['V_B − V_A', fmt(VB - VA, 3)], ['A → B dış kuvvetin işi W = q(V_B − V_A)', fmt(W, 3), 'ok'], ['Alanın yaptığı iş', fmt(-W, 3)], ['Yük sisteminin potansiyel enerjisi U', fmt(U, 3)]]} />
      <Steps title="Kural" lines={['Potansiyel skalerdir: V = kq/d, işaretiyle toplanır. Kırmızı bölge (+), mavi bölge (−) potansiyel.', 'Yükü A\'dan B\'ye taşımak için yapılan iş W = q(V_B − V_A); düz ya da eğri yol fark etmez.', 'Aynı potansiyelli noktalar arasında (eş potansiyel yüzey) iş sıfırdır. Eşit ve zıt iki yükün ortasında V = 0 ama E ≠ 0.']} />
    </>;
  } else {
    top = <PlayBar clock={clock} T={tHit} label="▶ Parçacığı bırak" />;
    const sat = s.plate === 'saptir';
    const dir = s.sg;
    const H = s.dp / 2;
    let pos; let path;
    if (sat) {
      const y = (tt) => -dir * 0.5 * a * tt * tt;
      pos = [s.v0 * t, y(t)];
      path = Array.from({ length: 41 }, (_, k) => { const tt = (tHit * k) / 40; return [s.v0 * tt, y(tt)]; });
    } else {
      const x0 = dir > 0 ? 0 : s.dp; const sx = dir > 0 ? 1 : -1;
      pos = [x0 + sx * 0.5 * a * t * t, 0];
      path = [[x0, 0], [x0 + sx * 0.5 * a * tHit * tHit, 0]];
    }
    const vEnd = sat ? Math.hypot(s.v0, a * tHit) : a * tHit;
    const items = [];
    if (sat) {
      items.push({ type: 'rect', x: 0, y: H, w: Lp, h: 0.02, color: 'red', opacity: 0.8 }, { type: 'text', x: Lp, y: H + 0.01, text: `(+) ${fmt(s.V, 0)} V`, color: 'red', dx: 6 },
        { type: 'rect', x: 0, y: -H - 0.02, w: Lp, h: 0.02, color: 'blue', opacity: 0.8 }, { type: 'text', x: Lp, y: -H - 0.01, text: '(−) 0 V', color: 'blue', dx: 6 });
      for (let k = 1; k < 8; k += 1) items.push({ type: 'arrow', from: [(Lp * k) / 8, H - 0.01], to: [(Lp * k) / 8, -H + 0.01], color: 'line', width: 1, head: 6 });
    } else {
      items.push({ type: 'rect', x: -0.02, y: -0.25, w: 0.02, h: 0.5, color: 'red', opacity: 0.8 }, { type: 'text', x: -0.01, y: 0.25, text: '(+)', color: 'red', anchor: 'middle', dy: -6 },
        { type: 'rect', x: s.dp, y: -0.25, w: 0.02, h: 0.5, color: 'blue', opacity: 0.8 }, { type: 'text', x: s.dp + 0.01, y: 0.25, text: '(−)', color: 'blue', anchor: 'middle', dy: -6 });
      for (let k = 1; k < 6; k += 1) items.push({ type: 'arrow', from: [0.01, -0.25 + k * 0.083], to: [s.dp - 0.01, -0.25 + k * 0.083], color: 'line', width: 1, head: 6 });
    }
    items.push({ type: 'poly', points: path, color: 'warn', width: 1.6, dashed: true }, { type: 'point', x: pos[0], y: pos[1], color: dir > 0 ? 'red' : 'blue', r: 6, label: dir > 0 ? '+q' : '−q' });
    visual = sat ? <Plot x={[-0.05, 0.62]} y={[-0.3, 0.3]} equal axes={false} items={items} ariaLabel="Levhalar arasında saptırılan parçacık" />
      : <Plot x={[-0.1, 0.6]} y={[-0.32, 0.32]} equal axes={false} items={items} ariaLabel="Levhalar arasında hızlandırılan parçacık" />;
    side = <>
      <Panel title="Levhalar (parçacık: 1 mg, ağırlık ihmal)">
        <Choice options={[{ value: 'hizlandir', label: 'Durgun bırak (hızlandır)' }, { value: 'saptir', label: 'Yatay at (saptır)' }]} value={s.plate} onChange={(plate) => set({ plate })} />
        <Choice options={[{ value: 1, label: '(+) yük' }, { value: -1, label: '(−) yük' }]} value={s.sg} onChange={(sg) => set({ sg })} />
        <Slider label="Gerilim V" value={s.V} min={20} max={200} step={10} unit="V" onChange={(V) => set({ V })} />
        <Slider label="Levha aralığı d" value={s.dp} min={0.1} max={0.5} step={0.05} unit="m" onChange={(dp) => set({ dp })} />
        <Slider label="Yük büyüklüğü" value={s.qs} min={1} max={4} step={1} unit="μC" onChange={(qs) => set({ qs })} />
        {sat && <Slider label="Giriş hızı" value={s.v0} min={10} max={60} step={5} unit="m/s" onChange={(v0) => set({ v0 })} />}
      </Panel>
      <Readouts title="Hesap" items={[['E = V/d', `${fmt(E, 0)} V/m`], ['F = qE', `${fmt(Math.abs(qC) * E * 1000, 2)} mN`], ['a = F/m', `${fmt(a, 0)} m/s²`],
        sat ? ['Sonuç', s.v0 * tHit < Lp - 1e-9 ? `levhaya çarptı (x = ${fmt(s.v0 * tHit, 3)} m)` : `levhalardan çıktı, sapma ${fmt(0.5 * a * tHit * tHit, 3)} m`, 'ok'] : ['qV = ½mv² → v', `${fmt(Math.sqrt((2 * Math.abs(qC) * s.V) / m), 1)} m/s`, 'ok'],
        ['Kazanılan kinetik enerji', `${fmt(0.5 * m * (vEnd * vEnd - (sat ? s.v0 * s.v0 : 0)) * 1000, 3)} mJ`]]} />
      <Steps title="Kural" lines={['Paralel levhalar arasında alan düzgündür: E = V/d, yönü (+) levhadan (−) levhaya.', 'Durgun bırakılan yük için qV = ½mv²: çarpma hızı yalnız gerilime bağlıdır, d\'ye bağlı değildir (d değişince yalnız süre değişir).', 'Yatay giren yük yatay atış gibi parabol çizer: yatayda sabit hız, alan yönünde sabit ivme a = qE/m.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'coulomb', q1: 1, q2: 4, x1: 0, x2: 3, q3: 1, x3: 1.5, A: [-2, 0], B: [2, 0], C: [0, 3], qa: 2, qb: -2, qc: 0, P: [0, 1.5], PA: [-3, 2], PB: [3, -2], qt: 1, plate: 'hizlandir', sg: 1, V: 100, dp: 0.2, qs: 2, v0: 30 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'coulomb' }, { mode: 'coulomb' }, { mode: 'alan' }, { mode: 'potansiyel' }, { mode: 'potansiyel' }, { mode: 'duzgun' }],
  intro: 'Yükleri sürükle: aralarındaki kuvvet, üçüncü yükün denge noktası, alan çizgileri ve P noktasındaki alan vektörleri canlı değişsin. Potansiyel haritasında A\'dan B\'ye yük taşırken yapılan işi ölç; paralel levhalar arasında yüklü parçacığı hızlandır ve saptır.',
  lesson: [
    { id: 'coulomb', t: 0, title: 'Coulomb yasası', context: 'Taranmış saç ile tarak birbirini çeker; aynı tarakla taranan iki balon birbirini iter.',
      say: 'İki noktasal yük arasındaki kuvvet F = k·q₁q₂/d². Yüklerden biri 2 katına çıkarsa kuvvet 2 katına; uzaklık 2 katına çıkarsa kuvvet 4\'te 1\'e iner. Kuvvetler eşit büyüklükte, zıt yönlüdür.',
      setup: { mode: 'coulomb', q1: 1, q2: 4, x1: 0, x2: 3, q3: 1, x3: 1.5 }, look: 'q₂\'yi sürükleyip uzaklaştır: q₁–q₂ kuvveti hızla küçülür.',
      ask: { q: 'Yükler sabitken aradaki uzaklık yarıya inerse kuvvet ne olur?', choices: ['2 katı', '4 katı', 'Yarısı'], answer: 1, why: 'F ∝ 1/d².' },
      rule: 'F = kq₁q₂/d².' },
    { id: 'denge', t: 1, title: 'Üçüncü yük nerede dengede?', say: 'Üçüncü yük, iki yükün alanlarının birbirini yok ettiği noktada dengededir. Bu nokta deneme yükünün işaretine bağlı değildir. +q ile +4q arasında, küçük yüke yakın; uzaklık oranı √(q₁/q₂).',
      setup: { mode: 'coulomb', q1: 1, q2: 4, x1: 0, x2: 3, q3: 1, x3: 1 }, look: 'Yeşil halka x = 1d\'de: q₃\'ü oraya sürükle, net kuvvet 0.',
      ask: { q: '+q ve −4q yükleri için denge noktası nerededir?', choices: ['Aralarında', 'Dışarıda, +q tarafında', 'Dışarıda, −4q tarafında'], answer: 1, why: 'Zıt işaretlilerde dışarıda, küçük yükün yanında.' },
      rule: 'Denge noktası küçük yüke yakın.' },
    { id: 'alan', t: 2, title: 'Elektrik alan vektörü', say: 'P noktasındaki alan, oraya konan +1 birim yüke etkiyen kuvvettir. (+) yükün alanı dışa, (−) yükün alanı yüke doğrudur. Birden çok yükün alanları vektörel toplanır.',
      setup: { mode: 'alan', A: [-2, 0], B: [2, 0], qa: 2, qb: -2, qc: 0, P: [0, 0] }, look: 'Ortada iki alan da (−) yüke doğru: toplanırlar. B yükünü +2 yap: ortada alan sıfır.',
      ask: { q: 'Eşit ve aynı işaretli iki yükün tam ortasında alan nedir?', choices: ['Sıfır', 'İki katı', 'Bir yükünkiyle aynı'], answer: 0, why: 'Eşit büyüklükte, zıt yönlü iki vektör.' },
      rule: 'E = kq/d²; vektörel topla.' },
    { id: 'potansiyel', t: 3, title: 'Potansiyel skalerdir', say: 'V = kq/d. Potansiyel işaretiyle (yönsüz) toplanır. Eşit ve zıt iki yükün ortasında potansiyel sıfırdır ama alan sıfır değildir. Sistemin potansiyel enerjisi U = kq₁q₂/d.',
      setup: { mode: 'potansiyel', A: [-2, 0], B: [2, 0], qa: 2, qb: -2, qc: 0, PA: [0, 0], PB: [0, 3] }, look: 'A noktası ortada: V_A = 0. Harita ortada beyaz.',
      ask: { q: '+q ve −q yüklerinin tam ortasında V ve E için hangisi doğru?', choices: ['V = 0, E = 0', 'V = 0, E ≠ 0', 'V ≠ 0, E = 0'], answer: 1, why: 'V skaler toplam 0; E vektörleri aynı yönde.' },
      rule: 'V = Σkq/d (işaretli).' },
    { id: 'is', t: 4, title: 'Potansiyel farkı ve iş', say: 'Yükü A\'dan B\'ye sabit hızla taşımak için yapılan iş W = q(V_B − V_A). İş yola bağlı değildir: düz kesikli çizgi ile turuncu eğri aynı sonucu verir.',
      setup: { mode: 'potansiyel', A: [-2, 0], B: [2, 0], qa: 2, qb: -2, qc: 0, PA: [-3, 2], PB: [3, -2], qt: 1 }, look: 'B\'yi aynı potansiyelde başka yere taşı: iş değişmez.',
      ask: { q: 'Eş potansiyel yüzey üzerinde yük taşınırsa yapılan iş?', choices: ['Sıfır', 'Pozitif', 'Yola bağlı'], answer: 0, why: 'V_B − V_A = 0.' },
      rule: 'W = qΔV, yoldan bağımsız.' },
    { id: 'duzgun', t: 5, title: 'Levhalar arasında düzgün alan', say: 'Paralel levhalar arasında E = V/d. Durgun bırakılan yük diğer levhaya qV = ½mv² enerjisiyle çarpar. Yatay giren yük parabol çizer.',
      setup: { mode: 'duzgun', plate: 'hizlandir', V: 100, dp: 0.2, qs: 2, sg: 1 }, look: '▶ bırak; sonra d\'yi değiştir: çarpma hızı aynı, yalnız süre değişiyor.',
      ask: { q: 'Gerilim 4 katına çıkarılırsa durgun bırakılan parçacığın çarpma hızı kaç katına çıkar?', choices: ['2', '4', '16'], answer: 0, why: 'v ∝ √V.' },
      rule: 'E = V/d; qV = ½mv².' },
  ],
  questions: [
    q({ id: 'kuvvet', t: 0, exam: 'TYT', title: 'Coulomb kuvveti', topic: 'Elektriksel Kuvvet ve Elektrik Alan',
      stem: 'Aralarında d uzaklık bulunan +q ve +2q noktasal yükleri arasındaki elektriksel kuvvet F\'dir.\nYükler +2q ve +4q yapılır, uzaklık 2d\'ye çıkarılırsa kuvvet kaç F olur?',
      choices: { A: '1/2', B: '1', C: '2', D: '4', E: '8' }, answer: 'B',
      setup: { mode: 'coulomb', q1: 2, q2: 4, x1: 0, x2: 2, q3: 1, x3: 4 }, build: 'Coulomb: +2q, +4q, 2d.', look: 'q₁–q₂ kuvveti.',
      explanation: 'F ∝ q₁q₂/d²: ilk 2/1 = 2; son 8/4 = 2. Kuvvet değişmez: F.', rule: 'Oranla çöz.' }),
    q({ id: 'denge', t: 1, exam: 'AYT', title: 'Denge noktası', topic: 'Elektriksel Kuvvet',
      stem: 'Bir doğru üzerinde +q yükü x = 0\'da, +4q yükü x = 3d\'dedir.\nÜçüncü bir yük, bu iki yükün etkisiyle hangi noktada dengede kalır?',
      choices: { A: 'x = −d', B: 'x = d', C: 'x = 1,5d', D: 'x = 2d', E: 'x = 4d' }, answer: 'B',
      setup: { mode: 'coulomb', q1: 1, q2: 4, x1: 0, x2: 3, q3: 1, x3: 1 }, build: 'Coulomb: +q ve +4q, 3d.', look: 'Yeşil denge halkası.',
      explanation: 'q/x² = 4q/(3d − x)² → 3d − x = 2x → x = d.', rule: 'Aynı işaret: arada, küçük yüke yakın.' }),
    q({ id: 'alan', t: 2, exam: 'AYT', title: 'Ortadaki alan', topic: 'Elektrik Alan',
      stem: 'Aralarında 2d uzaklık bulunan +q ve −q yüklerinin tam ortasındaki elektrik alanın büyüklüğü nedir?',
      choices: { A: '0', B: 'kq/d²', C: '2kq/d²', D: 'kq/(4d²)', E: '4kq/d²' }, answer: 'C',
      setup: { mode: 'alan', A: [-2, 0], B: [2, 0], qa: 2, qb: -2, qc: 0, P: [0, 0] }, build: 'Alan: P ortada.', look: 'İki vektör aynı yönde.',
      explanation: 'Her yükün alanı kq/d² ve ikisi de (−) yüke doğru: toplam 2kq/d².', rule: 'Zıt yüklerin ortasında alanlar toplanır.' }),
    q({ id: 'sifir-v', t: 3, exam: 'AYT', title: 'Potansiyelin sıfır olduğu nokta', topic: 'Elektriksel Potansiyel Enerji ve Elektriksel Potansiyel',
      stem: 'Aralarında 3d uzaklık bulunan +2q ve −q yükleri arasında, bu yükleri birleştiren doğru üzerinde potansiyelin sıfır olduğu nokta +2q yükünden kaç d uzaklıktadır?',
      choices: { A: '0,5', B: '1', C: '1,5', D: '2', E: '2,5' }, answer: 'D',
      setup: { mode: 'potansiyel', A: [-3, 0], B: [0, 0], qa: 2, qb: -1, qc: 0, PA: [-1, 0], PB: [3, 0] }, build: 'Potansiyel: +2q ve −q, 3 birim.', look: 'A noktası haritada beyaz bölgede.',
      explanation: 'k·2q/x = kq/(3d − x) → 2(3d − x) = x → x = 2d.', rule: 'V = 0 için |q|/d oranları eşit.' }),
    q({ id: 'is', t: 4, exam: 'AYT', title: 'Elektriksel iş', topic: 'Elektriksel Potansiyel Farkı ve Elektriksel İş',
      stem: 'Potansiyeli 20 V olan A noktasından potansiyeli 50 V olan B noktasına +2 μC\'luk yük sabit hızla taşınıyor.\nDış kuvvetin yaptığı iş kaç μJ\'dir?',
      choices: { A: '−60', B: '30', C: '40', D: '60', E: '140' }, answer: 'D',
      setup: { mode: 'potansiyel', A: [-2, 0], B: [2, 0], qa: 2, qb: -2, qc: 0, PA: [3, 2], PB: [-3, 2], qt: 1 }, build: 'Potansiyel: A düşük, B yüksek.', look: 'W = q(V_B − V_A).',
      explanation: 'W = q(V_B − V_A) = 2 μC · 30 V = 60 μJ.', rule: 'Dış kuvvetin işi qΔV.' }),
    q({ id: 'levha', t: 5, exam: 'AYT', title: 'Levha aralığı değişirse', topic: 'Düzgün Elektrik Alan',
      stem: 'Üretece bağlı paralel levhalar arasında (+) levhanın yanında durgun bırakılan yüklü parçacık (−) levhaya v hızıyla çarpıyor.\nÜreteç bağlıyken levhalar arası uzaklık yarıya indirilirse levhalar arasındaki elektrik alan ve çarpma hızı nasıl değişir?',
      choices: { A: 'E değişmez, v değişmez', B: 'E 2 katı, v değişmez', C: 'E 2 katı, v √2 katı', D: 'E yarıya iner, v yarıya iner', E: 'E 4 katı, v 2 katı' }, answer: 'B',
      setup: { mode: 'duzgun', plate: 'hizlandir', V: 100, dp: 0.1, qs: 2, sg: 1 }, build: 'Düzgün alan: d = 0,1.', look: 'E arttı, v aynı.',
      explanation: 'V sabit, d yarıya: E = V/d iki katına. qV = ½mv²: V değişmediği için v aynı.', rule: 'Hız V\'ye bağlı, d\'ye değil.' }),
  ],
  tips: [
    { title: 'Denge noktası', see: '"üçüncü yük dengede kalır"', look: 'Coulomb: yeşil halka.', rule: 'Alanın sıfır olduğu yer; küçük yüke yakın.', trap: 'Üçüncü yükün işaretine göre yer değiştirmek.' },
    { title: 'Alan mı potansiyel mi?', see: '"bileşke alan", "potansiyel"', look: 'Alan ve potansiyel modları.', rule: 'E vektörel topla; V işaretiyle topla.' },
    { title: 'İş', see: '"A\'dan B\'ye taşınıyor"', look: 'Potansiyel ve iş.', rule: 'W = q(V_B − V_A); yol önemsiz.' },
    { title: 'Levhalar', see: '"üretece bağlı levhalar", "durgun bırakılıyor"', look: 'Düzgün alan.', rule: 'E = V/d; qV = ½mv².' },
  ],
};
