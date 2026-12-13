import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { clamp, fmt, q } from '../labkit.jsx';

const MODES = [{ value: 'surtunme', label: 'Sürtünme' }, { value: 'dokunma', label: 'Dokunma' }, { value: 'etki', label: 'Etki (indüksiyon)' }, { value: 'elektroskop', label: 'Elektroskop' }, { value: 'dagilim', label: 'Yük dağılımı' }];
const SERIES = ['Cam', 'Saç', 'Yün', 'İpek', 'Kâğıt', 'Pamuk', 'Ebonit', 'Plastik (PVC)'];
const NAMES = ['K', 'L', 'M'];
const X = [-6, 0, 6];

const sign = (v) => (v > 0 ? '+' : '−');
const charge = (v, digits = 1) => (Math.abs(v) < 1e-9 ? '0 (nötr)' : `${v > 0 ? '+' : '−'}${fmt(Math.abs(v), digits)}q`);

/** Kürenin yüzeyine yük işaretleri: |v| kadar (en çok 16) eşit aralıklı + ya da −. */
function marks(cx, cy, r, v, from = 0, to = 360, max = 16) {
  const n = Math.min(max, Math.round(Math.abs(v)));
  if (!n) return [];
  const span = to - from;
  return Array.from({ length: n }, (_, k) => {
    const a = ((from + (span * (k + 0.5)) / n) * Math.PI) / 180;
    return { type: 'text', x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), text: sign(v), color: v > 0 ? 'red' : 'blue', anchor: 'middle', dy: 5 };
  });
}

/** Sınır noktalarına ağırlıkla N yük yerleştir (ağırlık ∝ yerel yük yoğunluğu). */
function spread(points, weights, N) {
  const seg = points.map((p, i) => { const nx = points[(i + 1) % points.length]; return Math.hypot(nx[0] - p[0], nx[1] - p[1]) * weights[i]; });
  const total = seg.reduce((s, v) => s + v, 0);
  const out = []; let acc = 0; let k = 0;
  for (let i = 0; i < points.length && k < N; i += 1) {
    const next = acc + seg[i];
    while (k < N && ((k + 0.5) * total) / N <= next) {
      const f = seg[i] ? (((k + 0.5) * total) / N - acc) / seg[i] : 0;
      const nx = points[(i + 1) % points.length];
      out.push([points[i][0] + f * (nx[0] - points[i][0]), points[i][1] + f * (nx[1] - points[i][1])]);
      k += 1;
    }
    acc = next;
  }
  return out;
}

function pear() {
  const C = [-0.8, 0]; const r = 1.6; const tip = [2.6, 0]; const al = Math.acos(r / (tip[0] - C[0]));
  const pts = []; const w = [];
  for (let k = 0; k <= 60; k += 1) { const a = al + ((2 * Math.PI - 2 * al) * k) / 60; pts.push([C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]); w.push(1); }
  const lower = pts[pts.length - 1];
  for (let k = 1; k <= 20; k += 1) { const f = k / 20; const p = [lower[0] + f * (tip[0] - lower[0]), lower[1] + f * (tip[1] - lower[1])]; pts.push(p); w.push(1 + 2.2 / (Math.hypot(p[0] - tip[0], p[1] - tip[1]) + 0.35)); }
  const upper = pts[0];
  for (let k = 1; k < 20; k += 1) { const f = k / 20; const p = [tip[0] + f * (upper[0] - tip[0]), tip[1] + f * (upper[1] - tip[1])]; pts.push(p); w.push(1 + 2.2 / (Math.hypot(p[0] - tip[0], p[1] - tip[1]) + 0.35)); }
  return { pts, w };
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  let visual; let side;
  if (s.mode === 'surtunme') {
    const ia = SERIES.indexOf(s.a); const ib = SERIES.indexOf(s.b);
    const n = s.rubbed && ia !== ib ? Math.abs(ia - ib) + 1 : 0;
    const qa = ia < ib ? n : -n;
    const items = [{ type: 'rect', x: -5, y: -0.6, w: 4, h: 1.2, color: 'warn', opacity: 0.25, stroke: 'warn' }, { type: 'text', x: -3, y: 0.6, text: s.a, color: 'ink', anchor: 'middle', dy: -10 },
      { type: 'rect', x: 1, y: -0.6, w: 4, h: 1.2, color: 'green', opacity: 0.25, stroke: 'green' }, { type: 'text', x: 3, y: 0.6, text: s.b, color: 'ink', anchor: 'middle', dy: -10 }];
    for (let k = 0; k < n; k += 1) {
      items.push({ type: 'text', x: -4.6 + (3.2 * (k + 0.5)) / n, y: 0, text: sign(qa), color: qa > 0 ? 'red' : 'blue', anchor: 'middle', dy: 5 }, { type: 'text', x: 1.4 + (3.2 * (k + 0.5)) / n, y: 0, text: sign(-qa), color: qa < 0 ? 'red' : 'blue', anchor: 'middle', dy: 5 });
    }
    if (n) items.push({ type: 'arrow', from: qa > 0 ? [-1, -1.1] : [1, -1.1], to: qa > 0 ? [1, -1.1] : [-1, -1.1], color: 'blue' }, { type: 'text', x: 0, y: -1.1, text: `${n} birim elektron`, color: 'blue', anchor: 'middle', dy: 18 });
    const ladder = SERIES.map((m, i) => ({ type: 'text', x: 0, y: 3.6 - i * 0.5, text: `${i + 1}. ${m}`, color: m === s.a ? 'warn' : m === s.b ? 'green' : 'ink', anchor: 'middle' }));
    visual = <div className="kit-pair">
      <div><Plot x={[-5.5, 5.5]} y={[-2.2, 1.6]} equal axes={false} items={items} ariaLabel="Sürtünmeyle yüklenme" /></div>
      <div><Plot x={[-2, 2]} y={[-0.4, 4.4]} axes={false} items={[{ type: 'text', x: 0, y: 4.1, text: '(+) elektron verir', color: 'red', anchor: 'middle' }, ...ladder, { type: 'text', x: 0, y: -0.1, text: '(−) elektron alır', color: 'blue', anchor: 'middle' }]} ariaLabel="Sürtünme serisi" /></div>
    </div>;
    side = <>
      <Panel title="İki yalıtkanı seç ve sürt">
        <Choice label="1. cisim" options={SERIES.map((m) => ({ value: m, label: m }))} value={s.a} onChange={(a) => set({ a, rubbed: false })} />
        <Choice label="2. cisim" options={SERIES.map((m) => ({ value: m, label: m }))} value={s.b} onChange={(b) => set({ b, rubbed: false })} />
        <div className="kit-row"><button type="button" className="btn btn-sm" onClick={() => set({ rubbed: true })}>Sürt</button><button type="button" className="btn btn-sm" onClick={() => set({ rubbed: false })}>Nötrle</button></div>
      </Panel>
      <Readouts title="Sonuç" items={ia === ib ? [['Aynı madde', 'Elektron alışverişi olmaz']] : n ? [[s.a, charge(qa, 0)], [s.b, charge(-qa, 0)], ['Toplam yük', '0 (korunur)', 'ok']] : [['Henüz sürtülmedi', 'İki cisim de nötr']]} />
      <Steps title="Kural" lines={['Sürtünmede yalnız elektronlar yer değiştirir; protonlar çekirdekte kalır.', 'Seride üstte olan elektron verir (+), altta olan elektron alır (−). İki cisim eşit büyüklükte, zıt işaretli yüklenir.', 'Yalıtkanda yük sürtünen bölgede kalır; toplam yük her zaman korunur.']} />
    </>;
  } else if (s.mode === 'dokunma') {
    const R = [s.rK, s.rL, s.rM];
    const Q = [s.qK, s.qL, s.qM];
    const touch = (i, j) => {
      const tot = Q[i] + Q[j]; const next = [...Q];
      next[i] = (tot * R[i]) / (R[i] + R[j]); next[j] = (tot * R[j]) / (R[i] + R[j]);
      const d = next[i] - Q[i];
      const flow = Math.abs(d) < 1e-9 ? 'yük akmadı' : `${fmt(Math.abs(d), 2)}q yük karşılığı elektron ${d > 0 ? NAMES[i] : NAMES[j]}'den ${d > 0 ? NAMES[j] : NAMES[i]}'ye geçti`;
      set({ qK: next[0], qL: next[1], qM: next[2], log: [...s.log.slice(-3), `${NAMES[i]}–${NAMES[j]} dokundu: ${flow}`] });
    };
    const all = () => { const tot = Q[0] + Q[1] + Q[2]; const sum = R[0] + R[1] + R[2]; set({ qK: (tot * R[0]) / sum, qL: (tot * R[1]) / sum, qM: (tot * R[2]) / sum, log: [...s.log.slice(-3), 'Üçü birden dokundu'] }); };
    const ground = (i) => { const next = [...Q]; next[i] = 0; set({ qK: next[0], qL: next[1], qM: next[2], log: [...s.log.slice(-3), `${NAMES[i]} topraklandı: yükünü toprağa verdi`] }); };
    const items = [];
    R.forEach((r, i) => {
      const rr = 0.8 * r;
      items.push({ type: 'circle', cx: X[i], cy: 0, r: rr, color: 'navy', fill: 'navy', fillOpacity: 0.12, width: 2 }, ...marks(X[i], 0, rr - 0.3, Q[i], 0, 360, 12),
        { type: 'text', x: X[i], y: rr, text: `${NAMES[i]} (r = ${fmt(r, 1)})`, color: 'ink', anchor: 'middle', dy: -8 }, { type: 'text', x: X[i], y: -rr, text: charge(Q[i], 2), color: Q[i] > 0 ? 'red' : Q[i] < 0 ? 'blue' : 'ink', anchor: 'middle', dy: 18 });
    });
    visual = <Plot x={[-9, 9]} y={[-3.3, 3.3]} equal axes={false} items={items} ariaLabel="İletken küreler" />;
    side = <>
      <Panel title="Küreler">
        <Slider label="K yarıçapı" value={s.rK} min={1} max={3} step={0.5} unit="r" onChange={(rK) => set({ rK })} />
        <Slider label="L yarıçapı" value={s.rL} min={1} max={3} step={0.5} unit="r" onChange={(rL) => set({ rL })} />
        <Slider label="M yarıçapı" value={s.rM} min={1} max={3} step={0.5} unit="r" onChange={(rM) => set({ rM })} />
        <Slider label="K yükü" value={Math.round(s.qK)} min={-12} max={12} step={1} unit="q" onChange={(qK) => set({ qK, log: [] })} />
        <Slider label="L yükü" value={Math.round(s.qL)} min={-12} max={12} step={1} unit="q" onChange={(qL) => set({ qL, log: [] })} />
        <Slider label="M yükü" value={Math.round(s.qM)} min={-12} max={12} step={1} unit="q" onChange={(qM) => set({ qM, log: [] })} />
      </Panel>
      <Panel title="İşlem">
        <div className="kit-row">
          <button type="button" className="btn btn-sm" onClick={() => touch(0, 1)}>K–L dokundur</button>
          <button type="button" className="btn btn-sm" onClick={() => touch(1, 2)}>L–M dokundur</button>
          <button type="button" className="btn btn-sm" onClick={() => touch(0, 2)}>K–M dokundur</button>
          <button type="button" className="btn btn-sm" onClick={all}>Üçünü dokundur</button>
          <button type="button" className="btn btn-sm" onClick={() => ground(0)}>K'yi toprakla</button>
        </div>
        {s.log.length > 0 && <Note>{s.log.map((line) => <div key={line}>{line}</div>)}</Note>}
      </Panel>
      <Readouts title="Korunum" items={[['Toplam yük', charge(Q[0] + Q[1] + Q[2], 2), 'ok']]} />
      <Steps title="Kural" lines={['Dokunan iletken küreler aynı potansiyele gelene kadar yük paylaşır: q ∝ r. Eşit kürelerde yük eşit bölünür.', 'Dokunmadan sonra küreler aynı işaretle yüklüdür (ya da ikisi de nötrdür). Toplam yük korunur.', 'Topraklanan cisim, Dünya çok büyük bir küre gibi davrandığı için yükünün tamamını verir.']} />
    </>;
  } else if (s.mode === 'etki') {
    const rod = s.rod; const st = s.stage;
    const steps = s.method === 'ayirma'
      ? ['Bitişik iki nötr iletken küre. Çubuk uzakta.', 'Çubuk yaklaştı: yakın küreye zıt, uzak küreye aynı işaretli yük toplandı (kutuplanma). Net yük hâlâ 0.', 'Çubuk yakındayken küreler ayrıldı: yükler artık geri dönemez.', 'Çubuk uzaklaştırıldı: yakın küre çubuğa zıt, uzak küre aynı işaretle yüklü; yükler yüzeye yayıldı.']
      : ['Nötr iletken küre. Çubuk uzakta.', 'Çubuk yaklaştı: küre kutuplandı (yakın yüz zıt, uzak yüz aynı işaretli).', rod > 0 ? 'Küre topraklandı: (+) çubuk elektronları çeker; topraktan küreye elektron geldi, uzak yüzdeki (+) yük nötrlendi.' : 'Küre topraklandı: (−) çubuğun ittiği elektronlar küreden toprağa aktı.', 'Toprak bağlantısı kesildi (çubuk hâlâ yakın).', 'Çubuk uzaklaştırıldı: küre çubuğa zıt işaretle yüklü kaldı ve yük yüzeye yayıldı.'];
    const last = steps.length - 1;
    const near = st >= 1 && st < last;
    const rx = near ? -3.2 : -7.5;
    const items = [{ type: 'rect', x: rx - 3, y: -0.35, w: 3, h: 0.7, color: rod > 0 ? 'red' : 'blue', opacity: 0.3, stroke: rod > 0 ? 'red' : 'blue' }];
    for (let k = 0; k < 5; k += 1) items.push({ type: 'text', x: rx - 2.7 + k * 0.6, y: 0, text: sign(rod), color: rod > 0 ? 'red' : 'blue', anchor: 'middle', dy: 5 });
    if (s.method === 'ayirma') {
      const apart = st >= 2;
      const A = [apart ? -1.4 : -0.9, 0]; const B = [apart ? 1.4 : 0.9, 0];
      items.push({ type: 'circle', cx: A[0], cy: 0, r: 0.9, color: 'navy', fill: 'navy', fillOpacity: 0.12 }, { type: 'circle', cx: B[0], cy: 0, r: 0.9, color: 'navy', fill: 'navy', fillOpacity: 0.12 },
        { type: 'text', x: A[0], y: 0.9, text: 'X', color: 'ink', anchor: 'middle', dy: -8 }, { type: 'text', x: B[0], y: 0.9, text: 'Y', color: 'ink', anchor: 'middle', dy: -8 });
      if (st === 0) items.push({ type: 'text', x: 0, y: -0.9, text: 'nötr', color: 'ink', anchor: 'middle', dy: 18 });
      else if (st < last) items.push(...marks(A[0], 0, 0.65, -4 * rod, 135, 225), ...marks(B[0], 0, 0.65, 4 * rod, -45, 45));
      else items.push(...marks(A[0], 0, 0.6, -4 * rod), ...marks(B[0], 0, 0.6, 4 * rod));
    } else {
      items.push({ type: 'circle', cx: 0, cy: 0, r: 1.1, color: 'navy', fill: 'navy', fillOpacity: 0.12 });
      if (st === 2) items.push({ type: 'segment', from: [0, -1.1], to: [0, -2], color: 'black', width: 2 }, { type: 'segment', from: [-0.5, -2], to: [0.5, -2], color: 'black', width: 2.4 }, { type: 'segment', from: [-0.3, -2.2], to: [0.3, -2.2], color: 'black', width: 2 }, { type: 'segment', from: [-0.12, -2.4], to: [0.12, -2.4], color: 'black', width: 2 },
        { type: 'arrow', from: rod > 0 ? [0.4, -2.3] : [0.4, -1.3], to: rod > 0 ? [0.4, -1.3] : [0.4, -2.3], color: 'blue' }, { type: 'text', x: 0.6, y: -1.8, text: 'e⁻', color: 'blue' });
      if (st === 1) items.push(...marks(0, 0, 0.85, -4 * rod, 135, 225), ...marks(0, 0, 0.85, 4 * rod, -45, 45));
      else if (st === 2 || st === 3) items.push(...marks(0, 0, 0.85, -4 * rod, 135, 225));
      else if (st === 4) items.push(...marks(0, 0, 0.8, -4 * rod));
      else items.push({ type: 'text', x: 0, y: -1.1, text: 'nötr', color: 'ink', anchor: 'middle', dy: 18 });
    }
    visual = <Plot x={[-10.8, 3.2]} y={[-2.7, 1.8]} equal axes={false} items={items} ariaLabel="Etkiyle yükleme" />;
    side = <>
      <Panel title="Düzenek">
        <Choice options={[{ value: 1, label: '(+) çubuk' }, { value: -1, label: '(−) çubuk' }]} value={s.rod} onChange={(r) => set({ rod: r, stage: 0 })} />
        <Choice options={[{ value: 'ayirma', label: 'İki küreyi ayırarak' }, { value: 'toprak', label: 'Topraklayarak' }]} value={s.method} onChange={(method) => set({ method, stage: 0 })} />
        <div className="kit-row">
          <button type="button" className="btn btn-sm" disabled={st >= last} onClick={() => set({ stage: clamp(st + 1, 0, last) })}>Sonraki adım ({st + 1}/{steps.length})</button>
          <button type="button" className="btn btn-sm" onClick={() => set({ stage: 0 })}>Başa dön</button>
        </div>
      </Panel>
      <Note>{steps[st]}</Note>
      <Steps title="Kural" lines={['Etkiyle yüklemede çubuk cisme dokunmaz; yükü yalnız yaklaşarak yeniden dağıtır.', 'Çubuk uzaklaşmadan önce yüklerin geri dönüş yolu kesilmelidir (küreleri ayır ya da toprak bağlantısını kes).', 'Sonuç: yakın parça (topraklamada tüm küre) çubuğa zıt işaretle yüklenir.']} />
    </>;
  } else if (s.mode === 'elektroskop') {
    const f = (d) => 1 / (1 + (d * d) / 2);
    const leaf = (d) => s.qe + s.Q * f(d);
    const ang = (d) => Math.min(55, 6 * Math.abs(leaf(d)));
    const a = (ang(s.d) * Math.PI) / 180;
    const knob = -s.Q * f(s.d);
    const L = 1.4; const pivot = [0, 0.9];
    const items = [{ type: 'poly', points: [[-1.6, -0.4], [-1.6, 2.4], [1.6, 2.4], [1.6, -0.4]], closed: true, color: 'line', width: 1.4 },
      { type: 'segment', from: [0, 3], to: [0, 0.9], color: 'black', width: 3 }, { type: 'circle', cx: 0, cy: 3.35, r: 0.35, color: 'black', fill: 'warn', fillOpacity: 0.4 },
      { type: 'segment', from: pivot, to: [pivot[0] - L * Math.sin(a), pivot[1] - L * Math.cos(a)], color: 'warn', width: 4 }, { type: 'segment', from: pivot, to: [pivot[0] + L * Math.sin(a), pivot[1] - L * Math.cos(a)], color: 'warn', width: 4 },
      ...marks(0, 3.35, 0.55, knob, 0, 360, 8)];
    const lq = leaf(s.d); const nl = Math.min(4, Math.round(Math.abs(lq) / 1.5));
    for (let k = 0; k < nl; k += 1) {
      const t = 0.3 + 0.2 * k;
      items.push({ type: 'text', x: pivot[0] - t * L * Math.sin(a) - 0.25, y: pivot[1] - t * L * Math.cos(a), text: sign(lq), color: lq > 0 ? 'red' : 'blue', anchor: 'middle', dy: 5 },
        { type: 'text', x: pivot[0] + t * L * Math.sin(a) + 0.25, y: pivot[1] - t * L * Math.cos(a), text: sign(lq), color: lq > 0 ? 'red' : 'blue', anchor: 'middle', dy: 5 });
    }
    if (s.Q) items.push({ type: 'circle', cx: 0.7 + s.d, cy: 3.35, r: 0.45, color: s.Q > 0 ? 'red' : 'blue', fill: s.Q > 0 ? 'red' : 'blue', fillOpacity: 0.25 }, ...marks(0.7 + s.d, 3.35, 0.25, s.Q, 0, 360, 6));
    const curve = [{ type: 'fn', f: ang, domain: [0.3, 7], color: 'warn' }, { type: 'point', x: s.d, y: ang(s.d), color: 'warn' }];
    visual = <div className="kit-stack">
      <div><Plot x={[-2.2, 8.2]} y={[-0.6, 4.2]} equal axes={false} items={items} ariaLabel="Elektroskop ve yaklaşan yüklü küre" /></div>
      <div><Plot x={[0, 7]} y={[0, 60]} height={170} xLabel="uzaklık d" yLabel="yaprak açısı (°)" yTickStep={15} items={curve} ariaLabel="Yaprak açısı–uzaklık grafiği" /></div>
    </div>;
    side = <>
      <Panel title="Elektroskop ve küre">
        <Slider label="Elektroskobun yükü" value={s.qe} min={-6} max={6} step={1} unit="q" onChange={(qe) => set({ qe })} />
        <Slider label="Yaklaşan kürenin yükü" value={s.Q} min={-8} max={8} step={1} unit="q" onChange={(Q) => set({ Q })} />
        <Slider label="Uzaklık" value={s.d} min={0.3} max={7} step={0.1} onChange={(d) => set({ d })} />
        <div className="kit-row"><button type="button" className="btn btn-sm" onClick={() => { const tot = s.qe + s.Q; set({ qe: Math.round(tot / 2), Q: tot - Math.round(tot / 2), d: 6 }); }}>Topuza dokundur ve uzaklaştır</button></div>
      </Panel>
      <Readouts title="Yük dağılımı" items={[['Topuzda', charge(knob, 2)], ['Yapraklarda', charge(lq, 2), 'ok'], ['Yaprak açısı', `${fmt(ang(s.d), 0)}°`]]} />
      <Steps title="Kural" lines={['Yaklaşan cisim topuza zıt işaretli yük çeker, aynı işaretliyi yapraklara iter. Yapraklardaki yük değişir, toplam yük değişmez.', 'Aynı işaretli cisim yaklaşırsa yapraklar daha çok açılır. Zıt işaretli cisim yaklaşırsa yapraklar önce kapanır, cisim çok yakına gelirse yeniden açılabilir.', 'Grafikte eğrinin sıfıra inip yeniden yükseldiği nokta, yaprakların tam kapandığı uzaklıktır.']} />
    </>;
  } else {
    let pts; let w; const items = [];
    if (s.shape === 'armut') ({ pts, w } = pear());
    else pts = Array.from({ length: 120 }, (_, k) => [2 * Math.cos((2 * Math.PI * k) / 120), 2 * Math.sin((2 * Math.PI * k) / 120)]);
    w = w ?? pts.map(() => 1);
    items.push({ type: 'poly', points: pts, closed: true, color: 'navy', fill: s.material === 'iletken' ? 'navy' : 'warn', fillOpacity: 0.12, width: 2.4 });
    if (s.shape === 'kab') items.push({ type: 'circle', cx: 0, cy: 0, r: 1.5, color: 'navy', fill: 'var(--surface)', fillOpacity: 1, width: 2 }, { type: 'text', x: 0, y: 0, text: 'içi boş: E = 0', color: 'ink', anchor: 'middle', dy: 5 });
    let at;
    if (s.material === 'yalitkan') {
      const inner = pts.map(([x, y]) => [x * 0.86, y * 0.86]);
      at = spread(inner, inner.map(([x]) => (x < -1.2 ? 1 : 0.0001)), s.n);
    } else at = spread(pts.map(([x, y]) => [x * 0.88, y * 0.88]), w, s.n);
    at.forEach(([x, y]) => items.push({ type: 'text', x, y, text: '+', color: 'red', anchor: 'middle', dy: 5 }));
    if (s.material === 'iletken' && s.shape !== 'kab') items.push({ type: 'text', x: s.shape === 'armut' ? -0.8 : 0, y: 0, text: 'içeride yük yok', color: 'ink', anchor: 'middle', dy: 5 });
    visual = <Plot x={[-3.2, 3.4]} y={[-2.5, 2.5]} equal axes={false} items={items} ariaLabel="Cisim üzerinde yük dağılımı" />;
    side = <>
      <Panel title="Cisim">
        <Choice options={[{ value: 'kure', label: 'Dolu küre' }, { value: 'kab', label: 'İçi boş küre' }, { value: 'armut', label: 'Sivri uçlu iletken' }]} value={s.shape} onChange={(shape) => set({ shape, material: shape === 'armut' || shape === 'kab' ? 'iletken' : s.material })} />
        <Choice options={[{ value: 'iletken', label: 'İletken' }, { value: 'yalitkan', label: 'Yalıtkan (sol yüzü sürtüldü)' }]} value={s.material} onChange={(material) => set({ material, shape: material === 'yalitkan' ? 'kure' : s.shape })} />
        <Slider label="Yük miktarı" value={s.n} min={6} max={30} step={2} unit="q" onChange={(n) => set({ n })} />
      </Panel>
      <Readouts title="Gözlem" items={s.material === 'yalitkan' ? [['Yük', 'Sürtünen bölgede kalır, yayılmaz']] : s.shape === 'armut' ? [['Yük', 'Dış yüzeyde; sivri uçta en yoğun', 'ok'], ['Uygulama', 'Paratoner, elektrostatik boşalma']] : s.shape === 'kab' ? [['Yük', 'Yalnız dış yüzeyde', 'ok'], ['İçeride', 'Elektrik alan sıfır (Faraday kafesi)']] : [['Yük', 'Dış yüzeye düzgün yayılır', 'ok']]} />
      <Steps title="Kural" lines={['İletkende yükler birbirini iter ve olabildiğince uzaklaşarak dış yüzeye yerleşir; içeride net yük ve alan sıfırdır.', 'Eğrilik yarıçapı küçük (sivri) yerlerde yük yoğunluğu büyüktür; boşalma sivri uçtan olur.', 'Yalıtkanda elektronlar serbestçe hareket edemez; yük konduğu yerde kalır.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid visual={visual} side={side} /></div>;
}

const initial = { mode: 'surtunme', a: 'Cam', b: 'İpek', rubbed: true, rK: 1, rL: 2, rM: 1, qK: 10, qL: -1, qM: 0, log: [], rod: -1, method: 'toprak', stage: 0, qe: 4, Q: -6, d: 6, shape: 'armut', material: 'iletken', n: 18 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'dokunma' }, { mode: 'dagilim' }],
  intro: 'İki yalıtkanı sürt ve elektronların hangi yöne geçtiğini sürtünme serisinde bul. İletken küreleri sırayla dokundur; yükün yarıçapla paylaşıldığını ve toplamın korunduğunu gör. Etkiyle yüklemeyi adım adım yürüt, elektroskop yapraklarını izle ve sivri uçta yükün toplandığını gör.',
  lesson: [
    { id: 'surtunme', t: 0, title: 'Sürtünmeyle yüklenme', context: 'Kazağını çıkarırken çıtırdama, taranınca kâğıt parçalarını çeken tarak.',
      say: 'Sürtünen iki yalıtkandan elektronu daha zayıf tutan elektron verir ve (+) olur, diğeri elektron alır ve (−) olur. Yükler eşit büyüklükte, zıt işaretlidir. Protonlar yer değiştirmez.',
      setup: { mode: 'surtunme', a: 'Cam', b: 'İpek', rubbed: true }, look: 'Ok, elektronların camdan ipeğe geçtiğini gösteriyor.',
      ask: { q: 'Seride yün, ebonitten üsttedir. Yün ile ebonit sürtülürse ebonit nasıl yüklenir?', choices: ['(+)', '(−)', 'Nötr kalır'], answer: 1, why: 'Alttaki madde elektron alır.' },
      rule: 'Üstteki (+), alttaki (−); toplam 0.' },
    { id: 'dokunma', t: 0, title: 'Dokunmayla yüklenme', say: 'Dokunan iletken küreler potansiyelleri eşitlenene kadar yük paylaşır. Kürenin aldığı yük yarıçapıyla orantılıdır: q₁/q₂ = r₁/r₂. Toplam yük korunur ve dokunmadan sonra iki küre aynı işaretlidir.',
      setup: { mode: 'dokunma', rK: 1, rL: 2, rM: 1, qK: 10, qL: -1, qM: 0, log: [] }, look: 'K–L dokundur: toplam +9q, 1:2 oranında → K +3q, L +6q.',
      ask: { q: 'Yarıçapları r ve 2r olan K (+9q) ve L (nötr) küreleri dokundurulursa L\'nin yükü ne olur?', choices: ['+3q', '+4,5q', '+6q'], answer: 2, why: '9q·2/3 = 6q.' },
      rule: 'q ∝ r; toplam korunur.' },
    { id: 'etki', t: 0, title: 'Etkiyle yüklenme', say: 'Yüklü çubuk dokunmadan iletkendeki serbest elektronları iter ya da çeker (kutuplanma). Çubuk uzaklaşmadan topraklama ya da ayırma ile yük yolu kesilirse cisim çubuğa zıt işaretle yüklü kalır.',
      setup: { mode: 'etki', rod: -1, method: 'toprak', stage: 2 }, look: 'Toprak bağlıyken elektronlar küreden toprağa akıyor. Adımları sonuna kadar yürüt.',
      ask: { q: '(−) çubukla etkiyle yüklenen, sonra toprak bağlantısı kesilip çubuğu uzaklaştırılan küre nasıl yüklenir?', choices: ['(−)', '(+)', 'Nötr'], answer: 1, why: 'Etkiyle yüklemede cisim çubuğa zıt işaret alır.' },
      rule: 'Etki: zıt işaret.' },
    { id: 'elektroskop', t: 0, title: 'Elektroskop yaprakları', say: 'Elektroskoba yüklü cisim yaklaştırınca topuz zıt yükü çeker, aynı işaretli yük yapraklara itilir. Yapraklardaki yük artarsa açılma artar, azalırsa kapanır.',
      setup: { mode: 'elektroskop', qe: 4, Q: -6, d: 6 }, look: 'Uzaklığı azalt: (+) elektroskoba (−) küre yaklaşırken yapraklar önce kapanır, çok yakında yeniden açılır.',
      ask: { q: '(+) yüklü elektroskoba (+) yüklü cisim yaklaştırılırsa yapraklar?', choices: ['Kapanır', 'Biraz daha açılır', 'Değişmez'], answer: 1, why: 'Aynı işaretli yük yapraklara itilir.' },
      rule: 'Aynı işaret: açılır; zıt işaret: kapanır (sonra açılabilir).' },
    { id: 'dagilim', t: 1, title: 'İletkende ve yalıtkanda yük dağılımı', say: 'İletkende serbest yükler birbirini iter, dış yüzeye yerleşir; içi boş iletkenin içinde yük ve alan yoktur. Sivri uçta yük yoğunluğu büyüktür. Yalıtkanda yük konduğu yerde kalır.',
      setup: { mode: 'dagilim', shape: 'armut', material: 'iletken', n: 18 }, look: 'Sivri uçta işaretler sıklaşıyor.',
      ask: { q: 'Paratonerin ucu neden sivridir?', choices: ['Ağır olmaması için', 'Sivri uçta yük yoğunluğu büyük olduğu için', 'Yalıtkan olduğu için'], answer: 1, why: 'Yük sivri uçta toplanır ve kolay boşalır.' },
      rule: 'İletkende yük dış yüzeyde, sivri uçta yoğun.' },
  ],
  questions: [
    q({ id: 'sira', t: 0, exam: 'TYT', title: 'Sırayla dokundurma', topic: 'Elektrik Yüklerinin Özellikleri ve Elektrikle Yüklenme Çeşitleri',
      stem: 'Yarıçapları r, 2r ve r olan K, L, M iletken kürelerinin yükleri sırasıyla +10q, −q ve 0\'dır.\nÖnce K ile L dokundurulup ayrılıyor, sonra L ile M dokundurulup ayrılıyor.\nSon durumda M\'nin yükü nedir?',
      choices: { A: '+q', B: '+2q', C: '+3q', D: '+4q', E: '+6q' }, answer: 'B',
      setup: { mode: 'dokunma', rK: 1, rL: 2, rM: 1, qK: 10, qL: -1, qM: 0, log: [] }, build: 'Dokunma: K–L, sonra L–M.', look: 'M\'nin yükü.',
      explanation: 'K+L: toplam 9q, 1:2 → K +3q, L +6q. L+M: toplam 6q, 2:1 → L +4q, M +2q.', rule: 'Her dokunmada q ∝ r.' }),
    q({ id: 'elektroskop', t: 0, exam: 'TYT', title: 'Elektroskop', topic: 'Elektrik Yüklerinin Özellikleri ve Elektrikle Yüklenme Çeşitleri',
      stem: '(−) yüklü elektroskobun topuzuna, dokundurmadan (+) yüklü bir cisim yavaş yavaş yaklaştırılıyor.\nElektroskobun yaprakları için ne söylenebilir?\nI. Kapanır.\nII. Önce kapanır, sonra açılır.\nIII. Daha çok açılır.',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'Yalnız III', D: 'I ya da II', E: 'II ya da III' }, answer: 'D',
      setup: { mode: 'elektroskop', qe: -4, Q: 6, d: 6 }, build: 'Elektroskop: −4, cisim +6.', look: 'Uzaklığı azalt.',
      explanation: 'Zıt işaretli cisim topuza elektron çeker; yapraklardaki (−) yük azalır, yapraklar kapanır. Cismin yükü yeterince büyükse yapraklar (+) yüklenip yeniden açılır.', rule: 'Zıt işaret: kapanır ya da kapanıp açılır.' }),
    q({ id: 'topraklama', t: 0, exam: 'TYT', title: 'Topraklayarak etki', topic: 'Elektrik Yüklerinin Özellikleri ve Elektrikle Yüklenme Çeşitleri',
      stem: 'Nötr iletken küreye (−) yüklü çubuk dokundurulmadan yaklaştırılıyor ve küre topraklanıyor. Çubuk yakındayken toprak bağlantısı kesiliyor, sonra çubuk uzaklaştırılıyor.\nTopraklandığı sırada elektron akışı ve kürenin son yükü nedir?',
      choices: { A: 'Topraktan küreye; (−)', B: 'Küreden toprağa; (+)', C: 'Küreden toprağa; (−)', D: 'Topraktan küreye; (+)', E: 'Akış olmaz; nötr' }, answer: 'B',
      setup: { mode: 'etki', rod: -1, method: 'toprak', stage: 2 }, build: 'Etki: (−) çubuk, toprak.', look: 'e⁻ okunun yönü.',
      explanation: '(−) çubuk elektronları iter; toprak bağlıyken elektronlar küreden toprağa gider. Bağlantı kesilince küre elektron eksikliğiyle (+) kalır.', rule: 'Etki: zıt işaret.' }),
    q({ id: 'seri', t: 0, exam: 'TYT', title: 'Sürtünme serisi', topic: 'Elektrik Yüklerinin Özellikleri ve Elektrikle Yüklenme Çeşitleri',
      stem: 'Bir sürtünme serisinde maddeler (+)\'dan (−)\'ye doğru cam, yün, ipek, ebonit sırasıyla verilmiştir.\nİpek önce camla, sonra (yeni ve nötr bir ipek) ebonitle sürtülüyor.\nİpek bu iki durumda sırasıyla nasıl yüklenir?',
      choices: { A: '(+), (+)', B: '(−), (−)', C: '(−), (+)', D: '(+), (−)', E: 'Nötr, (−)' }, answer: 'C',
      setup: { mode: 'surtunme', a: 'Cam', b: 'İpek', rubbed: true }, build: 'Sürtünme: cam–ipek, sonra ipek–ebonit.', look: 'İpeğin işareti.',
      explanation: 'Camla: ipek alttadır, elektron alır (−). Ebonitle: ipek üsttedir, elektron verir (+).', rule: 'İşaret ortağa göre değişir.' }),
    q({ id: 'bos-kure', t: 1, exam: 'TYT', title: 'İçi boş iletken', topic: 'İletken ve Yalıtkanlarda Yük Dağılımı',
      stem: 'İçi boş iletken küreye yük veriliyor.\nI. Yük kürenin dış yüzeyine dağılır.\nII. Kürenin içinde elektrik alan sıfırdır.\nIII. Yük, kürenin iç yüzeyinde toplanır.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız III', C: 'I ve II', D: 'II ve III', E: 'I, II ve III' }, answer: 'C',
      setup: { mode: 'dagilim', shape: 'kab', material: 'iletken', n: 18 }, build: 'Yük dağılımı: içi boş küre.', look: 'İşaretler yalnız dışta.',
      explanation: 'İletkende yük dış yüzeye yerleşir ve içeride alan sıfırdır (Faraday kafesi).', rule: 'İletken: yük dışta, içte E = 0.' }),
  ],
  tips: [
    { title: 'Dokunma', see: '"yarıçapları r ve 2r olan iletken küreler dokundurulup ayrılıyor"', look: 'Dokunma.', rule: 'Toplamı topla, yarıçapla paylaştır.', trap: 'Farklı yarıçaplı kürelerde yükü eşit bölmek.' },
    { title: 'Etki', see: '"dokundurmadan yaklaştırılıyor", "topraklanıyor"', look: 'Etki adımları.', rule: 'Sonuç çubuğa zıt işaret; elektron yalnız hareket eder.' },
    { title: 'Elektroskop', see: '"yaprakları"', look: 'Elektroskop grafiği.', rule: 'Aynı işaret açar; zıt işaret kapatır ya da kapatıp açar.' },
  ],
};
