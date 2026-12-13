import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { PlayBar, clamp, fmt, force, q, useClock } from '../labkit.jsx';

const MODES = [{ value: 'miknatis', label: 'Mıknatıs ve pusula' }, { value: 'akim', label: 'Akımın manyetik alanı' }, { value: 'kuvvet', label: 'Tele etkiyen kuvvet' }, { value: 'parcacik', label: 'Yüklü parçacık' }];
const BOX = [[-7, 7], [-4.5, 4.5]];
const snap = (v, step = 0.5) => Math.round(v / step) * step;
const dirSym = (out) => (out ? '⊙' : '⊗');

/** Kutup modeli: her mıknatıs iki "manyetik yük" (N +, S −). */
function poles(s) {
  const list = [];
  const add = (cx, flip) => { const a = flip ? -1 : 1; list.push([[cx + a * 1.1, 0], 1], [[cx - a * 1.1, 0], -1]); };
  if (s.m2) { add(-s.sep / 2 - 1.3, false); add(s.sep / 2 + 1.3, s.flip); } else add(0, false);
  return list;
}
function bAt(list, [x, y]) {
  let bx = 0; let by = 0;
  list.forEach(([[px, py], v]) => { const dx = x - px; const dy = y - py; const r2 = dx * dx + dy * dy + 0.02; const r3 = r2 * Math.sqrt(r2); bx += (v * dx) / r3; by += (v * dy) / r3; });
  return [bx, by];
}
function lines(list) {
  const out = [];
  list.filter(([, v]) => v > 0).forEach(([[px, py]]) => {
    for (let k = 0; k < 12; k += 1) {
      const a = (2 * Math.PI * (k + 0.5)) / 12;
      let p = [px + 0.2 * Math.cos(a), py + 0.2 * Math.sin(a)]; const pts = [p];
      for (let i = 0; i < 400; i += 1) {
        const [bx, by] = bAt(list, p); const m = Math.hypot(bx, by) || 1e-9;
        const mid = [p[0] + (0.03 * bx) / m, p[1] + (0.03 * by) / m]; const [mx, my] = bAt(list, mid); const mm = Math.hypot(mx, my) || 1e-9;
        p = [p[0] + (0.06 * mx) / mm, p[1] + (0.06 * my) / mm]; pts.push(p);
        if (p[0] < BOX[0][0] - 1 || p[0] > BOX[0][1] + 1 || p[1] < BOX[1][0] - 1 || p[1] > BOX[1][1] + 1) break;
        if (list.some(([[qx, qy], v]) => v < 0 && Math.hypot(p[0] - qx, p[1] - qy) < 0.15)) break;
      }
      const m = Math.floor(pts.length / 2);
      out.push({ type: 'poly', points: pts, color: 'var(--chart-slate)', width: 1.1 });
      if (pts.length > 10) out.push({ type: 'arrow', from: pts[m], to: pts[m + 2], color: 'var(--chart-slate)', width: 1.1, head: 6 });
    }
  });
  return out;
}
function needle([x, y], [bx, by], L = 0.42) {
  const m = Math.hypot(bx, by) || 1e-9; const ux = bx / m; const uy = by / m;
  return [{ type: 'segment', from: [x, y], to: [x + ux * L, y + uy * L], color: 'red', width: 3 }, { type: 'segment', from: [x, y], to: [x - ux * L, y - uy * L], color: 'ink', width: 3 }];
}
function magnet(cx, flip) {
  const nLeft = flip;
  return [{ type: 'rect', x: cx - 1.3, y: -0.4, w: 1.3, h: 0.8, color: nLeft ? 'red' : 'blue', opacity: 0.75 }, { type: 'rect', x: cx, y: -0.4, w: 1.3, h: 0.8, color: nLeft ? 'blue' : 'red', opacity: 0.75 },
    { type: 'text', x: cx - 0.65, y: 0, text: nLeft ? 'N' : 'S', color: 'ink', anchor: 'middle', dy: 5 }, { type: 'text', x: cx + 0.65, y: 0, text: nLeft ? 'S' : 'N', color: 'ink', anchor: 'middle', dy: 5 }];
}
/** Sayfa düzlemine dik tellerin alanı (μT, uzaklık cm): B = 20·I/d, + akım dışarı (⊙). */
function wireB(wires, [x, y]) {
  let bx = 0; let by = 0;
  wires.forEach(([[wx, wy], I]) => { const dx = x - wx; const dy = y - wy; const d2 = dx * dx + dy * dy || 1e-9; bx += (-20 * I * dy) / d2; by += (20 * I * dx) / d2; });
  return [bx, by];
}

function particlePath(s) {
  const qs = s.pq; const B = s.Bp; const E = s.sel ? s.Ep : 0;
  let p = [-6.5, 0]; let v = [s.v, 0]; const dt = 0.004; const pts = [[0, p[0], p[1]]];
  for (let t = 0; t < 30; t += dt) {
    const inF = p[0] >= -3;
    const ax = inF ? -qs * B * v[1] : 0; // q(v × B), B = −B ẑ → (−B·vy, B·vx)
    const ay = inF ? qs * (-v[0] * -B) - qs * E : 0;
    const vx = v[0] + ax * dt; const vy = v[1] + ay * dt;
    p = [p[0] + vx * dt, p[1] + vy * dt]; v = [vx, vy];
    if (Math.round(t / dt) % 5 === 0) pts.push([t, p[0], p[1]]);
    if (p[0] < -7.2 || p[0] > 7.2 || Math.abs(p[1]) > 6.2) break;
  }
  return pts;
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const path = s.mode === 'parcacik' ? particlePath(s) : null;
  const Tsim = path ? path[path.length - 1][0] : 1;
  const motor = s.mode === 'kuvvet' && s.fconf === 'motor';
  const clock = useClock(path ? Tsim : motor ? 8 : 1, [s.mode, s.pq, s.v, s.Bp, s.sel, s.Ep, s.fconf], path ? Math.max(1, Tsim / 6) : 1, motor);
  const [t] = clock;
  let visual; let side; let top = null;
  if (s.mode === 'miknatis') {
    const list = poles(s);
    const items = [...lines(list)];
    for (let x = -6; x <= 6; x += 2) for (let y = -3.5; y <= 3.5; y += 1.75) { if (Math.abs(y) < 0.9 && Math.abs(x) < (s.m2 ? 7 : 1.8)) continue; items.push(...needle([x, y], bAt(list, [x, y]), 0.32)); }
    if (s.m2) items.push(...magnet(-s.sep / 2 - 1.3, false), ...magnet(s.sep / 2 + 1.3, s.flip)); else items.push(...magnet(0, false));
    items.push(...needle(s.P, bAt(list, s.P), 0.6), { type: 'circle', cx: s.P[0], cy: s.P[1], r: 0.65, color: 'ink', width: 1.4 }, { type: 'point', x: s.P[0], y: s.P[1], color: 'ink', r: 4, onDrag: (x, y) => set({ P: [clamp(snap(x, 0.25), -6.5, 6.5), clamp(snap(y, 0.25), -4, 4)] }), aria: 'Pusula' });
    const facing = s.m2 ? (s.flip ? 'N–N: birbirini iter' : 'N–S: birbirini çeker') : '';
    visual = <Plot x={BOX[0]} y={BOX[1]} equal axes={false} items={items} ariaLabel="Mıknatıs alan çizgileri ve pusulalar" />;
    side = <>
      <Panel title="Mıknatıslar (büyük pusulayı sürükle)">
        <Toggle label="İkinci mıknatıs" checked={s.m2} onChange={(m2) => set({ m2 })} />
        {s.m2 && <Toggle label="İkinciyi ters çevir" checked={s.flip} onChange={(flip) => set({ flip })} />}
        {s.m2 && <Slider label="Aradaki uzaklık" value={s.sep} min={1} max={5} step={0.5} onChange={(sep) => set({ sep })} />}
      </Panel>
      <Readouts title="Gözlem" items={[['Pusulanın N ucu (kırmızı)', 'Alan çizgisine teğet, alan yönünde'], ...(s.m2 ? [['Karşılıklı kutuplar', facing, 'ok']] : [])]} />
      <Steps title="Kural" lines={['Mıknatısın dışında alan çizgileri N\'den çıkar, S\'ye girer; çizgiler kapalıdır ve kesişmez.', 'Aynı adlı kutuplar iter, zıt adlı kutuplar çeker. Pusulanın kırmızı (N) ucu alan yönünü gösterir.', 'Mıknatıs bölünürse her parça yine N ve S kutuplu bir mıknatıs olur; tek kutup elde edilemez.']} />
    </>;
  } else if (s.mode === 'akim') {
    if (s.conf === 'tel' || s.conf === 'iki') {
      const wires = s.conf === 'tel' ? [[[0, 0], s.I1]] : [[[-s.d12 / 2, 0], s.I1], [[s.d12 / 2, 0], s.I2]];
      const [bx, by] = wireB(wires, s.P);
      const items = [];
      wires.forEach(([[wx, wy], I]) => {
        [1, 2, 3].forEach((r) => items.push({ type: 'circle', cx: wx, cy: wy, r, color: 'var(--chart-slate)', width: 1, dashed: true }));
        items.push({ type: 'circle', cx: wx, cy: wy, r: 0.32, color: 'ink', fill: 'var(--surface)', fillOpacity: 1, width: 2 }, { type: 'text', x: wx, y: wy, text: dirSym(I > 0), color: I > 0 ? 'red' : 'blue', anchor: 'middle', dy: 6 },
          { type: 'text', x: wx, y: wy - 0.35, text: `${fmt(Math.abs(I), 0)} A`, color: 'ink', anchor: 'middle', dy: 16 });
        const tang = (a) => { const r = 3; const p = [wx + r * Math.cos(a), wy + r * Math.sin(a)]; const d = I > 0 ? 1 : -1; return { type: 'arrow', from: p, to: [p[0] - d * 0.3 * Math.sin(a), p[1] + d * 0.3 * Math.cos(a)], color: 'var(--chart-slate)', width: 1.2, head: 7 }; };
        items.push(tang(Math.PI / 2), tang(-Math.PI / 2));
      });
      const zeros = [];
      if (s.conf === 'iki') for (let x = -6.9; x < 6.9; x += 0.02) { const a1 = wireB(wires, [x, 0])[1]; const a2 = wireB(wires, [x + 0.02, 0])[1]; if (a1 * a2 < 0 && !wires.some(([[wx]]) => Math.abs(wx - x) < 0.1)) zeros.push(x + 0.01); }
      zeros.forEach((z) => items.push({ type: 'point', x: z, y: 0, color: 'green', hollow: true, r: 7, label: 'B = 0', dy: 22 }));
      const Bm = Math.hypot(bx, by); const L = clamp(Bm * 0.12, 0, 3);
      items.push(...force(s.P, Bm ? [(bx / Bm) * L, (by / Bm) * L] : [0, 0], 1, 'navy', 'B'), { type: 'point', x: s.P[0], y: s.P[1], color: 'navy', label: 'P', dx: -16, onDrag: (x, y) => set({ P: [clamp(snap(x, 0.25), -6.5, 6.5), clamp(snap(y, 0.25), -4, 4)] }), aria: 'P noktası' });
      visual = <Plot x={BOX[0]} y={BOX[1]} equal xLabel="cm" items={items} xTickStep={1} yTickStep={1} ariaLabel="Akım taşıyan tellerin manyetik alanı (kesit)" />;
      const d1 = Math.hypot(s.P[0] - wires[0][0][0], s.P[1] - wires[0][0][1]);
      side = <>
        <Panel title="Teller sayfa düzlemine dik (⊙ dışarı, ⊗ içeri)">
          <Choice options={[{ value: 'tel', label: 'Tek tel' }, { value: 'iki', label: 'İki paralel tel' }, { value: 'halka', label: 'Çembersel tel' }, { value: 'bobin', label: 'Akım makarası' }]} value={s.conf} onChange={(conf) => set({ conf })} />
          <Slider label="1. telin akımı (+ dışarı)" value={s.I1} min={-6} max={6} step={1} unit="A" onChange={(I1) => set({ I1: I1 || 1 })} />
          {s.conf === 'iki' && <Slider label="2. telin akımı (+ dışarı)" value={s.I2} min={-6} max={6} step={1} unit="A" onChange={(I2) => set({ I2: I2 || 1 })} />}
          {s.conf === 'iki' && <Slider label="Teller arası uzaklık" value={s.d12} min={2} max={10} step={1} unit="cm" onChange={(d12) => set({ d12 })} />}
        </Panel>
        <Readouts title="P noktasında" items={[...(s.conf === 'tel' ? [['B = 2kI/d', `2·10⁻⁷·${fmt(Math.abs(s.I1), 0)}/${fmt(d1 / 100, 3)} m = ${fmt(Bm, 1)} μT`, 'ok']] : [['Bileşke B', `${fmt(Bm, 1)} μT`, 'ok'], ['B = 0 noktası', zeros.length ? zeros.map((z) => `x = ${fmt(z, 1)} cm`).join(', ') : 'yok']])]} />
        <Steps title="Kural" lines={['Sağ el: başparmak akım yönünde, kıvrılan dört parmak alan çizgilerinin yönünü verir. Alan çizgileri tel çevresinde çemberlerdir.', 'Düz telin alanı B = 2kI/d (k = 10⁻⁷ T·m/A): akımla doğru, uzaklıkla ters orantılı.', 'Birden çok telin alanı vektörel toplanır. Aynı yönlü akımlarda B = 0 noktası teller arasında, küçük akıma yakındır; zıt yönlülerde dışarıda.']} />
      </>;
    } else if (s.conf === 'halka') {
      const out = s.I1 > 0; const Bc = (2 * Math.PI * 1e-7 * Math.abs(s.I1) * s.Nh) / (s.rh / 100) * 1e6;
      const items = [{ type: 'circle', cx: 0, cy: 0, r: 2.5, color: 'warn', width: 4 }];
      [0, 90, 180, 270].forEach((deg) => { const a = (deg * Math.PI) / 180; const p = [2.5 * Math.cos(a), 2.5 * Math.sin(a)]; const d = out ? 1 : -1; items.push({ type: 'arrow', from: p, to: [p[0] - d * 0.5 * Math.sin(a), p[1] + d * 0.5 * Math.cos(a)], color: 'warn', width: 3, head: 10 }); });
      [[0, 0], [0.9, 0.9], [-0.9, 0.9], [0.9, -0.9], [-0.9, -0.9]].forEach(([x, y]) => items.push({ type: 'text', x, y, text: dirSym(out), color: 'navy', anchor: 'middle', dy: 6 }));
      [[3.6, 0], [-3.6, 0], [0, 3.6], [0, -3.6]].forEach(([x, y]) => items.push({ type: 'text', x, y, text: dirSym(!out), color: 'var(--chart-slate)', anchor: 'middle', dy: 6 }));
      visual = <Plot x={[-5, 5]} y={[-4.3, 4.3]} equal axes={false} items={items} ariaLabel="Çembersel telin manyetik alanı" />;
      side = <>
        <Panel title="Çembersel tel">
          <Choice options={[{ value: 'tel', label: 'Tek tel' }, { value: 'iki', label: 'İki paralel tel' }, { value: 'halka', label: 'Çembersel tel' }, { value: 'bobin', label: 'Akım makarası' }]} value={s.conf} onChange={(conf) => set({ conf })} />
          <Slider label="Akım (+ saat yönünün tersi)" value={s.I1} min={-6} max={6} step={1} unit="A" onChange={(I1) => set({ I1: I1 || 1 })} />
          <Slider label="Yarıçap" value={s.rh} min={2} max={20} step={1} unit="cm" onChange={(rh) => set({ rh })} />
          <Slider label="Sarım sayısı" value={s.Nh} min={1} max={50} step={1} onChange={(Nh) => set({ Nh })} />
        </Panel>
        <Readouts title="Merkezde" items={[['B = 2πkNI/r', `${fmt(Bc, 1)} μT`, 'ok'], ['Yön', out ? 'Sayfadan dışarı (⊙)' : 'Sayfadan içeri (⊗)']]} />
        <Steps title="Kural" lines={['Dört parmak akım yönünde kıvrılırsa başparmak halkanın merkezindeki alan yönünü gösterir.', 'Merkezdeki alan B = 2πkI/r; N sarımda N katı.', 'Halkanın içinde ve dışında alan zıt yönlüdür.']} />
      </>;
    } else {
      const Bm = (4 * Math.PI * 1e-7 * s.Nb * Math.abs(s.I1)) / (s.Lb / 100) * 1000;
      const right = s.I1 > 0;
      const items = [];
      const n = 10;
      for (let k = 0; k < n; k += 1) {
        const x = -3 + (6 * (k + 0.5)) / n;
        items.push({ type: 'segment', from: [x - 0.15, -1.3], to: [x + 0.15, 1.3], color: 'warn', width: 2.4 }, { type: 'text', x, y: 1.5, text: dirSym(right), color: 'red', anchor: 'middle', dy: 0 }, { type: 'text', x, y: -1.5, text: dirSym(!right), color: 'red', anchor: 'middle', dy: 12 });
      }
      for (let y = -0.8; y <= 0.81; y += 0.4) items.push({ type: 'arrow', from: right ? [-3.6, y] : [3.6, y], to: right ? [3.6, y] : [-3.6, y], color: 'navy', width: 1.2, head: 7 });
      items.push({ type: 'text', x: right ? 4.1 : -4.1, y: 0, text: 'N', color: 'red', anchor: 'middle', dy: 6 }, { type: 'text', x: right ? -4.1 : 4.1, y: 0, text: 'S', color: 'blue', anchor: 'middle', dy: 6 });
      visual = <Plot x={[-5, 5]} y={[-2.6, 2.6]} equal axes={false} items={items} ariaLabel="Akım makarasının manyetik alanı" />;
      side = <>
        <Panel title="Akım makarası (bobin)">
          <Choice options={[{ value: 'tel', label: 'Tek tel' }, { value: 'iki', label: 'İki paralel tel' }, { value: 'halka', label: 'Çembersel tel' }, { value: 'bobin', label: 'Akım makarası' }]} value={s.conf} onChange={(conf) => set({ conf })} />
          <Slider label="Akım (yön değiştir)" value={s.I1} min={-6} max={6} step={1} unit="A" onChange={(I1) => set({ I1: I1 || 1 })} />
          <Slider label="Sarım sayısı N" value={s.Nb} min={50} max={1000} step={50} onChange={(Nb) => set({ Nb })} />
          <Slider label="Boy L" value={s.Lb} min={5} max={50} step={5} unit="cm" onChange={(Lb) => set({ Lb })} />
        </Panel>
        <Readouts title="İçeride (düzgün alan)" items={[['B = 4πkNI/L', `${fmt(Bm, 2)} mT`, 'ok'], ['N kutbu', right ? 'Sağ uç' : 'Sol uç']]} />
        <Steps title="Kural" lines={['Sağ el: dört parmak sarımlardaki akım yönünde kıvrılırsa başparmak N kutbunu gösterir.', 'Makaranın içindeki alan düzgündür: B = 4πkNI/L. Birim boydaki sarım (N/L) ve akım arttıkça artar.', 'İçine demir çekirdek konursa alan çok güçlenir: elektromıknatıs.']} />
      </>;
    }
  } else if (s.mode === 'kuvvet') {
    if (s.fconf === 'tel') {
      const Idir = s.Idir; const th = (s.angle * Math.PI) / 180;
      const Fmag = s.B * s.Iw * s.Lw * (s.Bdir === 'aci' ? Math.abs(Math.sin(th)) : 1);
      const items = [];
      if (s.Bdir === 'aci') for (let x = -5; x <= 5; x += 2.5) for (let y = -3; y <= 3; y += 2) items.push({ type: 'arrow', from: [x - 0.6 * Math.cos(th), y - 0.6 * Math.sin(th)], to: [x + 0.6 * Math.cos(th), y + 0.6 * Math.sin(th)], color: 'var(--chart-slate)', width: 1.2, head: 7 });
      else for (let x = -5.5; x <= 5.5; x += 1.1) for (let y = -3.3; y <= 3.3; y += 1.1) items.push({ type: 'text', x, y, text: dirSym(s.Bdir === 'disa'), color: 'var(--chart-slate)', anchor: 'middle', dy: 5 });
      items.push({ type: 'segment', from: [-4, 0], to: [4, 0], color: 'warn', width: 5 }, { type: 'arrow', from: [Idir > 0 ? -1 : 1, 0.45], to: [Idir > 0 ? 1 : -1, 0.45], color: 'warn', head: 10 }, { type: 'text', x: 0, y: 0.45, text: 'I', color: 'warn', anchor: 'middle', dy: -8 });
      let fdesc;
      if (s.Bdir === 'aci') { const outF = Idir * Math.sin(th) > 0; fdesc = Math.abs(Math.sin(th)) < 1e-6 ? 'Kuvvet yok (tel alana paralel)' : `Sayfa düzlemine dik, ${outF ? 'dışarı (⊙)' : 'içeri (⊗)'}`; if (Math.abs(Math.sin(th)) > 1e-6) items.push({ type: 'circle', cx: 2.5, cy: 0, r: 0.45, color: 'red', fill: 'var(--surface)', fillOpacity: 1, width: 2 }, { type: 'text', x: 2.5, y: 0, text: dirSym(outF), color: 'red', anchor: 'middle', dy: 6 }, { type: 'text', x: 2.5, y: -0.5, text: 'F', color: 'red', anchor: 'middle', dy: 14 }); }
      else { const up = (s.Bdir === 'ice' ? 1 : -1) * Idir > 0; fdesc = up ? 'Yukarı' : 'Aşağı'; items.push(...force([0, 0], [0, up ? 2.4 : -2.4], 1, 'red', 'F')); }
      visual = <Plot x={[-6.2, 6.2]} y={[-3.8, 3.8]} equal axes={false} items={items} ariaLabel="Manyetik alandaki akım taşıyan tel" />;
      side = <>
        <Panel title="Alandaki tel">
          <Choice options={[{ value: 'tel', label: 'Tek tel' }, { value: 'paralel', label: 'Paralel teller' }, { value: 'motor', label: 'Akım çerçevesi (motor)' }]} value={s.fconf} onChange={(fconf) => set({ fconf })} />
          <Choice label="Alan" options={[{ value: 'ice', label: 'İçeri ⊗' }, { value: 'disa', label: 'Dışarı ⊙' }, { value: 'aci', label: 'Düzlemde, açılı' }]} value={s.Bdir} onChange={(Bdir) => set({ Bdir })} />
          <Choice label="Akım" options={[{ value: 1, label: 'Sağa' }, { value: -1, label: 'Sola' }]} value={s.Idir} onChange={(v) => set({ Idir: v })} />
          {s.Bdir === 'aci' && <Slider label="Alan ile tel arasındaki açı" value={s.angle} min={0} max={180} step={15} unit="°" onChange={(angle) => set({ angle })} />}
          <Slider label="B" value={s.B} min={0.1} max={1} step={0.1} unit="T" onChange={(B) => set({ B })} />
          <Slider label="Akım" value={s.Iw} min={1} max={10} step={1} unit="A" onChange={(Iw) => set({ Iw })} />
          <Slider label="Alandaki tel boyu" value={s.Lw} min={0.1} max={1} step={0.1} unit="m" onChange={(Lw) => set({ Lw })} />
        </Panel>
        <Readouts title="Kuvvet" items={[['F = BIL sin θ', `${fmt(Fmag, 3)} N`, 'ok'], ['Yön', fdesc]]} />
        <Steps title="Kural" lines={['Sağ el: başparmak akım yönünde, dört parmak alan yönünde tutulursa avuç içi kuvvetin yönünü gösterir (F = IL × B).', 'Kuvvet hem akıma hem alana diktir. Tel alana paralelse kuvvet sıfır; dikse en büyük: F = BIL.', 'Akımın ya da alanın yönü ters çevrilirse kuvvet de ters döner.']} />
      </>;
    } else if (s.fconf === 'paralel') {
      const same = s.I1 * s.I2 > 0; const Fl = (2e-7 * Math.abs(s.I1 * s.I2)) / (s.d12 / 100);
      const x1 = -s.d12 / 4; const x2 = s.d12 / 4;
      const items = [{ type: 'segment', from: [x1, -3.5], to: [x1, 3.5], color: 'warn', width: 4 }, { type: 'segment', from: [x2, -3.5], to: [x2, 3.5], color: 'warn', width: 4 },
        { type: 'arrow', from: [x1 - 0.35, s.I1 > 0 ? -0.8 : 0.8], to: [x1 - 0.35, s.I1 > 0 ? 0.8 : -0.8], color: 'warn', head: 10 }, { type: 'arrow', from: [x2 + 0.35, s.I2 > 0 ? -0.8 : 0.8], to: [x2 + 0.35, s.I2 > 0 ? 0.8 : -0.8], color: 'warn', head: 10 },
        { type: 'text', x: x1 - 0.35, y: 1.2, text: `${fmt(Math.abs(s.I1), 0)} A`, color: 'warn', anchor: 'end' }, { type: 'text', x: x2 + 0.35, y: 1.2, text: `${fmt(Math.abs(s.I2), 0)} A`, color: 'warn' },
        ...force([x1, -2], [same ? 1.2 : -1.2, 0], 1, 'red', 'F'), ...force([x2, -2], [same ? -1.2 : 1.2, 0], 1, 'red', 'F')];
      visual = <Plot x={[-4, 4]} y={[-4, 4]} equal axes={false} items={items} ariaLabel="Paralel akım taşıyan teller" />;
      side = <>
        <Panel title="Paralel teller">
          <Choice options={[{ value: 'tel', label: 'Tek tel' }, { value: 'paralel', label: 'Paralel teller' }, { value: 'motor', label: 'Akım çerçevesi (motor)' }]} value={s.fconf} onChange={(fconf) => set({ fconf })} />
          <Slider label="1. akım (+ yukarı)" value={s.I1} min={-6} max={6} step={1} unit="A" onChange={(I1) => set({ I1: I1 || 1 })} />
          <Slider label="2. akım (+ yukarı)" value={s.I2} min={-6} max={6} step={1} unit="A" onChange={(I2) => set({ I2: I2 || 1 })} />
          <Slider label="Aradaki uzaklık" value={s.d12} min={2} max={12} step={1} unit="cm" onChange={(d12) => set({ d12 })} />
        </Panel>
        <Readouts title="Birim boya etkiyen kuvvet" items={[['F/L = 2kI₁I₂/d', `${fmt(Fl * 1e6, 1)} μN/m`, 'ok'], ['Etkileşim', same ? 'Aynı yönlü akımlar: çekme' : 'Zıt yönlü akımlar: itme']]} />
        <Steps title="Kural" lines={['Her tel, diğerinin manyetik alanında akım taşıyan bir teldir; bu yüzden kuvvet görür.', 'Aynı yönlü akımlar birbirini çeker, zıt yönlü akımlar iter (elektrik yüklerinin tersi!).', 'Kuvvetler etki–tepki çiftidir: akımlar farklı olsa bile iki tele etkiyen kuvvet eşittir.']} />
      </>;
    } else {
      top = <PlayBar clock={clock} T={8} label="▶ Döndür" />;
      const ang = s.spin ? (t / 8) * 2 * Math.PI : (s.loopA * Math.PI) / 180;
      const tau = s.Nl * s.B * s.Iw * 0.01 * Math.abs(Math.cos(ang));
      const half = 2;
      const pA = [half * Math.cos(ang), half * Math.sin(ang)]; const pB = [-pA[0], -pA[1]];
      const items = [];
      for (let y = -3; y <= 3; y += 1) items.push({ type: 'arrow', from: [-5.5, y], to: [5.5, y], color: 'var(--chart-slate)', width: 1, head: 6 });
      items.push({ type: 'text', x: 5.5, y: 3, text: 'B', color: 'ink', dx: 4 }, { type: 'segment', from: pA, to: pB, color: 'warn', width: 5 }, { type: 'point', x: 0, y: 0, color: 'black', r: 4 },
        { type: 'circle', cx: pA[0], cy: pA[1], r: 0.35, color: 'red', fill: 'var(--surface)', fillOpacity: 1, width: 2 }, { type: 'text', x: pA[0], y: pA[1], text: '⊙', color: 'red', anchor: 'middle', dy: 6 },
        { type: 'circle', cx: pB[0], cy: pB[1], r: 0.35, color: 'blue', fill: 'var(--surface)', fillOpacity: 1, width: 2 }, { type: 'text', x: pB[0], y: pB[1], text: '⊗', color: 'blue', anchor: 'middle', dy: 6 },
        ...force(pA, [0, 1.6], 1, 'red', 'F'), ...force(pB, [0, -1.6], 1, 'red', 'F'));
      visual = <Plot x={[-6, 6]} y={[-3.6, 3.6]} equal axes={false} items={items} ariaLabel="Manyetik alanda akım çerçevesi (üstten görünüş)" />;
      side = <>
        <Panel title="Akım çerçevesi (üstten, 10 cm × 10 cm)">
          <Choice options={[{ value: 'tel', label: 'Tek tel' }, { value: 'paralel', label: 'Paralel teller' }, { value: 'motor', label: 'Akım çerçevesi (motor)' }]} value={s.fconf} onChange={(fconf) => set({ fconf })} />
          <Toggle label="Sürekli döndür (yön değiştirici ile)" checked={s.spin} onChange={(spin) => set({ spin })} />
          {!s.spin && <Slider label="Çerçeve düzlemi ile B arasındaki açı" value={s.loopA} min={0} max={90} step={15} unit="°" onChange={(loopA) => set({ loopA })} />}
          <Slider label="Sarım sayısı" value={s.Nl} min={1} max={100} step={1} onChange={(Nl) => set({ Nl })} />
          <Slider label="Akım" value={s.Iw} min={1} max={10} step={1} unit="A" onChange={(Iw) => set({ Iw })} />
          <Slider label="B" value={s.B} min={0.1} max={1} step={0.1} unit="T" onChange={(B) => set({ B })} />
        </Panel>
        <Readouts title="Tork" items={[['τ = NBIA cos θ', `${fmt(tau, 3)} N·m`, 'ok'], ['En büyük tork', 'Çerçeve düzlemi alana paralelken'], ['Sıfır tork', 'Çerçeve düzlemi alana dikken (denge)']]} />
        <Steps title="Kural" lines={['Çerçevenin karşılıklı kenarlarına eşit ve zıt kuvvetler etkir: net kuvvet sıfır, ama tork vardır.', 'Tork τ = NBIA cos θ (θ: çerçeve düzlemi ile alan arasındaki açı). Düzlem alana dikken kuvvetler aynı doğrultudadır, tork sıfır.', 'Elektrik motoru: yön değiştirici (komütatör) her yarım turda akımı çevirerek dönmeyi sürekli kılar.']} />
      </>;
    }
  } else {
    top = <PlayBar clock={clock} T={Tsim} label="▶ Parçacığı gönder" />;
    const idx = path.findIndex((p) => p[0] >= t);
    const cur = path[idx < 0 ? path.length - 1 : idx];
    const items = [{ type: 'rect', x: -3, y: -6, w: 10, h: 12, color: 'var(--chart-slate)', opacity: 0.06 }];
    for (let x = -2.5; x <= 6.5; x += 1) for (let y = -5.5; y <= 5.5; y += 1) items.push({ type: 'text', x, y, text: '⊗', color: 'var(--chart-slate)', anchor: 'middle', dy: 5 });
    if (s.sel) items.push({ type: 'rect', x: -3, y: 5.8, w: 10, h: 0.2, color: 'red', opacity: 0.6 }, { type: 'rect', x: -3, y: -6, w: 10, h: 0.2, color: 'blue', opacity: 0.6 }, { type: 'text', x: 6.8, y: 5.9, text: '+', color: 'red' });
    items.push({ type: 'poly', points: path.map(([, x, y]) => [x, y]), color: 'warn', width: 1.6, dashed: true }, { type: 'point', x: cur[1], y: cur[2], color: s.pq > 0 ? 'red' : 'blue', r: 7, label: s.pq > 0 ? '+q' : '−q' });
    const r = (s.m * s.v) / s.Bp; const T = (2 * Math.PI * s.m) / s.Bp;
    visual = <Plot x={[-7, 7]} y={[-6.2, 6.2]} equal axes={false} items={items} ariaLabel="Manyetik alanda yüklü parçacığın yolu" />;
    side = <>
      <Panel title="Parçacık (alan sayfadan içeri)">
        <Choice options={[{ value: 1, label: '(+) yük' }, { value: -1, label: '(−) yük' }]} value={s.pq} onChange={(pq) => set({ pq })} />
        <Slider label="Hız v" value={s.v} min={0.5} max={3} step={0.25} onChange={(v) => set({ v })} />
        <Slider label="Manyetik alan B" value={s.Bp} min={0.5} max={2} step={0.25} onChange={(Bp) => set({ Bp })} />
        <Toggle label="Hız seçici (elektrik alan ekle)" checked={s.sel} onChange={(sel) => set({ sel })} />
        {s.sel && <Slider label="Elektrik alan E" value={s.Ep} min={0} max={4} step={0.25} onChange={(Ep) => set({ Ep })} />}
      </Panel>
      <Readouts title="Ölçüm (m = 1, |q| = 1 birim)" items={s.sel ? [['qE = qvB koşulu', `v = E/B = ${fmt(s.Ep / s.Bp, 2)}`], ['Sonuç', Math.abs(s.v - s.Ep / s.Bp) < 0.01 ? 'Sapmadan geçer' : s.v > s.Ep / s.Bp ? 'Manyetik kuvvet baskın' : 'Elektrik kuvvet baskın', 'ok']] : [['Yarıçap r = mv/qB', fmt(r, 2), 'ok'], ['Periyot T = 2πm/qB', `${fmt(T, 2)} (hızdan bağımsız)`], ['Kuvvet', 'Hıza dik: hızın büyüklüğü ve kinetik enerji değişmez']]} />
      <Steps title="Kural" lines={['Manyetik kuvvet F = qvB, hıza her an diktir: iş yapmaz, yalnız yönü değiştirir. Parçacık düzgün çembersel hareket yapar.', 'qvB = mv²/r → r = mv/(qB); periyot T = 2πm/(qB) hıza bağlı değildir.', '(+) ve (−) yükler zıt yöne sapar. Hız seçicide qE = qvB olan (v = E/B) parçacıklar sapmadan geçer.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'miknatis', m2: false, flip: false, sep: 3, P: [2, 2.5], conf: 'tel', I1: 2, I2: 4, d12: 6, rh: 10, Nh: 1, Nb: 200, Lb: 20, fconf: 'tel', Bdir: 'ice', Idir: 1, angle: 90, B: 0.5, Iw: 2, Lw: 0.5, spin: false, loopA: 0, Nl: 10, pq: 1, v: 2, Bp: 1, m: 1, sel: false, Ep: 2 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'miknatis' }, { mode: 'akim', conf: 'tel' }, { mode: 'akim', conf: 'iki' }, { mode: 'kuvvet', fconf: 'tel' }, { mode: 'parcacik' }],
  intro: 'Pusulayı mıknatısın çevresinde gezdir; alan çizgilerini gör. Akım taşıyan tel, halka ve bobinin alanını sağ el kuralıyla bul; iki telin alanının sıfır olduğu noktayı ara. Manyetik alandaki tele etkiyen kuvveti, motor çerçevesindeki torku ve yüklü parçacığın çembersel yolunu izle.',
  lesson: [
    { id: 'miknatis', t: 0, title: 'Mıknatısın alanı', context: 'Pusula Dünya\'nın mıknatıs alanında yön gösterir.',
      say: 'Mıknatısın dışında alan çizgileri N kutbundan çıkar, S kutbuna girer. Pusulanın N ucu alan yönünü gösterir. Aynı adlı kutuplar iter, zıt adlılar çeker.',
      setup: { mode: 'miknatis', m2: false, P: [2, 2.5] }, look: 'Büyük pusulayı mıknatısın çevresinde dolaştır: kırmızı uç çizgilere teğet.',
      ask: { q: 'Çubuk mıknatıs ortadan ikiye bölünürse ne olur?', choices: ['Bir N, bir S parçası', 'İki ayrı mıknatıs', 'Mıknatıslık kaybolur'], answer: 1, why: 'Her parça yine N ve S kutupludur.' },
      rule: 'Dışarıda N → S; tek kutup yok.' },
    { id: 'tel', t: 1, title: 'Akımın manyetik alanı', say: 'Akım taşıyan telin çevresinde çember biçiminde alan çizgileri oluşur. Sağ elin başparmağı akım yönünde tutulursa parmaklar alan yönünü verir. B = 2kI/d.',
      setup: { mode: 'akim', conf: 'tel', I1: 2, P: [2, 0] }, look: 'P\'yi 4 cm\'ye taşı: B yarıya iner.',
      ask: { q: 'Akım 2 katına, uzaklık 4 katına çıkarsa B ne olur?', choices: ['Yarısı', '2 katı', '8 katı'], answer: 0, why: 'B ∝ I/d = 2/4.' },
      rule: 'B = 2kI/d.' },
    { id: 'iki-tel', t: 2, title: 'İki telin alanı', say: 'İki telin alanı P noktasında vektörel toplanır. Aynı yönlü akımlarda teller arasında alanlar zıttır; sıfır noktası küçük akıma yakındır.',
      setup: { mode: 'akim', conf: 'iki', I1: 2, I2: 4, d12: 6, P: [-1, 0] }, look: 'Yeşil halka: 2 A\'lik telden 2 cm uzakta B = 0.',
      ask: { q: 'Zıt yönlü akım taşıyan iki paralel telin alanı nerede sıfır olabilir?', choices: ['Teller arasında', 'Tellerin dışında, küçük akım tarafında', 'Hiçbir yerde'], answer: 1, why: 'Arada alanlar aynı yönde toplanır.' },
      rule: 'Aynı yön: arada; zıt yön: dışarıda.' },
    { id: 'bobin', t: 2, title: 'Akım makarası', say: 'Sarımlardaki akım yönünde dört parmağı kıvırırsan başparmak N kutbunu gösterir. İçerideki alan düzgündür: B = 4πkNI/L.',
      setup: { mode: 'akim', conf: 'bobin', I1: 2, Nb: 200, Lb: 20 }, look: 'Akımı ters çevir: N ve S yer değiştirir.',
      ask: { q: 'Sarım sayısı ve boyu 2 katına çıkan bobinin alanı ne olur?', choices: ['2 katı', 'Değişmez', 'Yarısı'], answer: 1, why: 'B ∝ N/L.' },
      rule: 'B = 4πkNI/L.' },
    { id: 'kuvvet', t: 3, title: 'Alandaki tele kuvvet', say: 'Manyetik alandaki akım taşıyan tele F = BIL sin θ kuvveti etkir; kuvvet hem akıma hem alana diktir. Aynı yönlü akım taşıyan paralel teller birbirini çeker.',
      setup: { mode: 'kuvvet', fconf: 'tel', Bdir: 'ice', Idir: 1, B: 0.5, Iw: 2, Lw: 0.5 }, look: 'Alan içeri, akım sağa: kuvvet yukarı. Akımı çevir: aşağı.',
      ask: { q: 'Tel manyetik alana paralel tutulursa kuvvet nedir?', choices: ['En büyük', 'Sıfır', 'BIL/2'], answer: 1, why: 'sin 0 = 0.' },
      rule: 'F = BIL sin θ.' },
    { id: 'motor', t: 3, title: 'Döndürme etkisi', say: 'Alandaki akım çerçevesinin karşılıklı kenarlarına zıt kuvvetler etkir ve çerçeve döner. Tork en büyük, çerçeve düzlemi alana paralelken; sıfır, dikken.',
      setup: { mode: 'kuvvet', fconf: 'motor', spin: false, loopA: 0, Nl: 10, Iw: 2, B: 0.5 }, look: 'Açıyı 90°\'ye getir: tork sıfır.',
      ask: { q: 'Elektrik motorunda dönmenin sürmesini hangi parça sağlar?', choices: ['Yön değiştirici (komütatör)', 'Mıknatıs', 'Sigorta'], answer: 0, why: 'Her yarım turda akımı ters çevirir.' },
      rule: 'τ = NBIA cos θ.' },
    { id: 'parcacik', t: 4, title: 'Yüklü parçacığın çembersel yolu', say: 'Manyetik kuvvet hıza diktir ve iş yapmaz: parçacık çember çizer. r = mv/qB; periyot T = 2πm/qB hıza bağlı değildir.',
      setup: { mode: 'parcacik', pq: 1, v: 2, Bp: 1, sel: false }, look: '▶ Gönder; hızı artır: yarıçap büyür ama alanda kalma süresi aynı.',
      ask: { q: 'Hızı 2 katına çıkan parçacığın yörünge yarıçapı ve periyodu ne olur?', choices: ['r 2 katı, T aynı', 'r aynı, T yarı', 'İkisi de 2 katı'], answer: 0, why: 'r ∝ v; T hızdan bağımsız.' },
      rule: 'r = mv/qB; T = 2πm/qB.' },
  ],
  questions: [
    q({ id: 'bolme', t: 0, exam: 'TYT', title: 'Mıknatıs bölme', topic: 'Mıknatıslar ve Manyetik Alan',
      stem: 'Bir çubuk mıknatıs ortasından ikiye bölünüyor.\nI. Parçalardan biri yalnız N, diğeri yalnız S kutbuna sahip olur.\nII. Her parça N ve S kutbu olan bir mıknatıs olur.\nIII. Bölünen yüzeyler karşılıklı getirilirse birbirini çeker.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve III', D: 'II ve III', E: 'I, II ve III' }, answer: 'D',
      setup: { mode: 'miknatis', m2: true, flip: false, sep: 1 }, build: 'Mıknatıs: iki mıknatıs, yakın.', look: 'Karşılıklı N–S.',
      explanation: 'Tek kutup olmaz; her parça mıknatıstır (II). Kesik yüzeyler zıt kutuplardır (orijinal mıknatısın ortası), birbirini çeker (III).', rule: 'Tek kutup yok.' }),
    q({ id: 'tel', t: 1, exam: 'TYT', title: 'Düz telin alanı', topic: 'Akım ve Manyetik Alan',
      stem: 'I akımı taşıyan düz telden d uzaklıktaki manyetik alan B\'dir.\nAkım 3I yapılır ve nokta tele 3d/2 uzaklığa getirilirse alan kaç B olur?',
      choices: { A: '1/2', B: '1', C: '3/2', D: '2', E: '9/2' }, answer: 'D',
      setup: { mode: 'akim', conf: 'tel', I1: 3, P: [3, 0] }, build: 'Akımın alanı: tek tel.', look: 'B = 2kI/d.',
      explanation: 'B ∝ I/d: (3I)/(1,5d) = 2 · (I/d) → 2B.', rule: 'Oranla çöz.' }),
    q({ id: 'sifir', t: 2, exam: 'AYT', title: 'Alanın sıfır olduğu nokta', topic: 'Manyetik Alan',
      stem: 'Aralarında 6 cm bulunan iki paralel uzun tel aynı yönde 2 A ve 4 A akım taşıyor.\nTellerin oluşturduğu bileşke manyetik alan, 2 A taşıyan telden kaç cm uzakta sıfırdır?',
      choices: { A: '1', B: '2', C: '3', D: '4', E: '6' }, answer: 'B',
      setup: { mode: 'akim', conf: 'iki', I1: 2, I2: 4, d12: 6, P: [-1, 0] }, build: 'Akımın alanı: iki tel, 2 ve 4 A, 6 cm.', look: 'Yeşil halka.',
      explanation: '2/x = 4/(6 − x) → 12 − 2x = 4x → x = 2 cm.', rule: 'Aynı yön: arada, küçük akıma yakın.' }),
    q({ id: 'bobin', t: 2, exam: 'AYT', title: 'Akım makarası', topic: 'Manyetik Alan',
      stem: 'N sarımlı, L boyundaki akım makarasından I akımı geçerken içindeki alan B\'dir.\nSarım sayısı 2N, boy L/2 ve akım I/2 yapılırsa alan kaç B olur?',
      choices: { A: '1/2', B: '1', C: '2', D: '4', E: '8' }, answer: 'C',
      setup: { mode: 'akim', conf: 'bobin', I1: 1, Nb: 400, Lb: 10 }, build: 'Akım makarası: N = 400, L = 10.', look: 'B = 4πkNI/L.',
      explanation: 'B ∝ NI/L: (2N·I/2)/(L/2) = 2·NI/L → 2B.', rule: 'B ∝ NI/L.' }),
    q({ id: 'kuvvet', t: 3, exam: 'AYT', title: 'Tele etkiyen kuvvet', topic: 'Düz Tele Etki Eden Manyetik Kuvvet ve Manyetik Kuvvetin Döndürme Etkisi',
      stem: '0,2 T\'lık düzgün manyetik alanda 4 A akım taşıyan telin 0,5 m\'lik kısmı alanla 30° açı yapıyor.\nTele etkiyen manyetik kuvvet kaç N\'dur?',
      choices: { A: '0,1', B: '0,2', C: '0,4', D: '0,8', E: '1,6' }, answer: 'B',
      setup: { mode: 'kuvvet', fconf: 'tel', Bdir: 'aci', angle: 30, Idir: 1, B: 0.2, Iw: 4, Lw: 0.5 }, build: 'Tele etkiyen kuvvet: düzlemde, 30°.', look: 'F = BIL sin θ.',
      explanation: 'F = 0,2·4·0,5·sin 30° = 0,4·0,5 = 0,2 N.', rule: 'Yalnız alana dik bileşen sayılır.' }),
    q({ id: 'proton-alfa', t: 4, exam: 'AYT', title: 'Proton ve alfa', topic: 'Yüklü Parçacıkların Manyetik Alan İçindeki Hareketi',
      stem: 'Proton (kütle m, yük e) ve alfa parçacığı (kütle 4m, yük 2e) aynı hızla, aynı düzgün manyetik alana alana dik giriyor.\nAlfa parçacığının yörünge yarıçapının ve periyodunun protonunkine oranı nedir?',
      choices: { A: '1 ve 1', B: '2 ve 1', C: '2 ve 2', D: '4 ve 2', E: '1/2 ve 2' }, answer: 'C',
      setup: { mode: 'parcacik', pq: 1, v: 2, Bp: 1, sel: false }, build: 'Yüklü parçacık.', look: 'r = mv/qB, T = 2πm/qB.',
      explanation: 'r ∝ m/q: (4m/2e)/(m/e) = 2. T ∝ m/q: aynı oran 2.', rule: 'Hem r hem T, m/q ile orantılı.' }),
  ],
  tips: [
    { title: 'Sağ el kuralları', see: '"akım taşıyan tel", "yönü nedir"', look: 'Akımın manyetik alanı.', rule: 'Tel: başparmak akım, parmaklar alan. Halka ve bobin: parmaklar akım, başparmak alan (N).' },
    { title: 'Sıfır noktası', see: '"bileşke manyetik alan sıfır"', look: 'İki paralel tel.', rule: 'Aynı yön: arada; zıt yön: dışarıda, küçük akım tarafında.' },
    { title: 'Kuvvet', see: '"manyetik alandaki tele etkiyen kuvvet"', look: 'Tele etkiyen kuvvet.', rule: 'F = BIL sin θ; paralelse 0.', trap: 'Paralel tellerde elektrikteki gibi "aynı iter" demek: akımda aynı yön çeker.' },
    { title: 'Yüklü parçacık', see: '"alana dik giriyor"', look: 'Yüklü parçacık.', rule: 'r = mv/qB; T hızdan bağımsız; kinetik enerji değişmez.' },
  ],
};
