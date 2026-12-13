import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import base, { PRESETS } from '../../units/fizik/elektrik.jsx';
import { Bars, PlayBar, fmt, q, sci, springPoints, useClock } from '../labkit.jsx';

const PARTS = [{ value: 'direnc', label: 'Akım ve direnç' }, { value: 'devre', label: 'Devre kurucu' }, { value: 'uretec', label: 'Üreteçler' }, { value: 'guc', label: 'Güç ve parlaklık' }];
const METALS = { bakir: ['Bakır', 1.7e-8], aluminyum: ['Alüminyum', 2.8e-8], demir: ['Demir', 1.0e-7], nikrom: ['Nikrom', 1.1e-6] };

/** Kapalı devre çevresinde akan yük noktaları: yol köşeleri ve akım. */
function flowDots(path, t, I, n = 18) {
  const seg = path.map((p, i) => { const nx = path[(i + 1) % path.length]; return Math.hypot(nx[0] - p[0], nx[1] - p[1]); });
  const total = seg.reduce((a, b) => a + b, 0);
  return Array.from({ length: n }, (_, k) => {
    let d = ((((k / n) * total + t * I * 1.2) % total) + total) % total;
    let i = 0;
    while (d > seg[i]) { d -= seg[i]; i += 1; }
    const a = path[i]; const b = path[(i + 1) % path.length];
    return { type: 'point', x: a[0] + ((b[0] - a[0]) * d) / seg[i], y: a[1] + ((b[1] - a[1]) * d) / seg[i], color: 'warn', r: 3 };
  });
}
function cellSymbol(x, y, flip = false) {
  const p = flip ? -1 : 1;
  return [{ type: 'segment', from: [x - 0.12 * p, y - 0.45], to: [x - 0.12 * p, y + 0.45], color: 'black', width: 2 }, { type: 'segment', from: [x + 0.12 * p, y - 0.22], to: [x + 0.12 * p, y + 0.22], color: 'black', width: 5 },
    { type: 'text', x: x - 0.12 * p, y: y + 0.45, text: '+', color: 'red', anchor: 'middle', dy: -4 }];
}
function cellV(x, y) {
  return [{ type: 'segment', from: [x - 0.45, y + 0.12], to: [x + 0.45, y + 0.12], color: 'black', width: 2 }, { type: 'segment', from: [x - 0.22, y - 0.12], to: [x + 0.22, y - 0.12], color: 'black', width: 5 },
    { type: 'text', x: x - 0.45, y: y + 0.12, text: '+', color: 'red', anchor: 'end', dx: -4 }];
}
function bulb(x, y, P, Pmax, label) {
  const glow = Pmax > 0 ? Math.min(1, P / Pmax) : 0;
  return [{ type: 'circle', cx: x, cy: y, r: 0.25 + 0.55 * glow, color: 'warn', fill: 'warn', fillOpacity: 0.12 + 0.5 * glow, width: 0.5 },
    { type: 'circle', cx: x, cy: y, r: 0.28, color: 'ink', fill: 'var(--surface)', fillOpacity: 1, width: 1.6 },
    { type: 'segment', from: [x - 0.2, y - 0.2], to: [x + 0.2, y + 0.2], color: 'ink', width: 1.4 }, { type: 'segment', from: [x - 0.2, y + 0.2], to: [x + 0.2, y - 0.2], color: 'ink', width: 1.4 },
    { type: 'text', x, y: y - 0.3, text: label, color: 'ink', anchor: 'middle', dy: 16 }];
}

function WireLab({ s, set }) {
  const [, rho] = METALS[s.metal];
  const R = (rho * s.Lw) / (s.Aw * 1e-6);
  const I = s.Vw / R;
  const clock = useClock(10, [s.metal, s.Lw, s.Aw, s.Vw], 1, true);
  const [t] = clock;
  const len = 1 + s.Lw * 0.9; const th = 0.12 + 0.28 * Math.sqrt(s.Aw);
  const drift = Math.min(3, (I / s.Aw) * 0.05);
  const items = [{ type: 'rect', x: 0, y: -th / 2, w: len, h: th, color: 'warn', opacity: 0.35, stroke: 'warn' },
    { type: 'segment', from: [0, 0], to: [0, 1.6], color: 'ink', width: 1.6 }, { type: 'segment', from: [len, 0], to: [len, 1.6], color: 'ink', width: 1.6 },
    { type: 'segment', from: [0, 1.6], to: [len / 2 - 0.15, 1.6], color: 'ink', width: 1.6 }, { type: 'segment', from: [len / 2 + 0.15, 1.6], to: [len, 1.6], color: 'ink', width: 1.6 },
    ...cellSymbol(len / 2, 1.6), { type: 'text', x: len / 2, y: 1.6, text: `${fmt(s.Vw, 1)} V`, color: 'ink', anchor: 'middle', dy: 26 },
    { type: 'arrow', from: [len * 0.3, -th / 2 - 0.25], to: [len * 0.7, -th / 2 - 0.25], color: 'red' }, { type: 'text', x: len / 2, y: -th / 2 - 0.25, text: 'akım yönü (+ → −)', color: 'red', anchor: 'middle', dy: 16 }];
  const rows = Math.max(1, Math.round(th / 0.12));
  for (let r = 0; r < rows; r += 1) for (let k = 0; k < 10; k += 1) {
    const x = ((((k / 10) * len - drift * t) % len) + len) % len;
    items.push({ type: 'point', x, y: -th / 2 + ((r + 0.5) * th) / rows, color: 'blue', r: 2.5 });
  }
  const iv = [{ type: 'fn', f: (v) => v / R, domain: [0, 12], color: 'navy' }, { type: 'point', x: s.Vw, y: I, color: 'red', label: `${fmt(I, 2)} A` }];
  const Imax = Math.max(0.5, 12 / R);
  return <LabGrid top={<PlayBar clock={clock} T={10} label="▶ Elektronları izle" />} visual={<div className="kit-stack">
    <div><Plot x={[-0.5, 10.5]} y={[-1.2, 2.4]} equal axes={false} items={items} ariaLabel="İletken tel ve sürüklenen elektronlar" /></div>
    <div><Plot x={[0, 12]} y={[0, Imax * 1.1]} height={180} xLabel="V (volt)" yLabel="I (A)" items={iv} ariaLabel="Akım–gerilim grafiği" /></div>
  </div>} side={<>
    <Panel title="Tel">
      <Choice options={Object.entries(METALS).map(([value, [label]]) => ({ value, label }))} value={s.metal} onChange={(metal) => set({ metal })} />
      <Slider label="Boy L" value={s.Lw} min={0.5} max={10} step={0.5} unit="m" onChange={(Lw) => set({ Lw })} />
      <Slider label="Kesit alanı A" value={s.Aw} min={0.1} max={2} step={0.1} unit="mm²" onChange={(Aw) => set({ Aw })} />
      <Slider label="Gerilim" value={s.Vw} min={0.5} max={12} step={0.5} unit="V" onChange={(Vw) => set({ Vw })} />
      <div className="kit-row"><button type="button" className="btn btn-sm" onClick={() => set({ Lw: Math.min(10, s.Lw * 2), Aw: Math.max(0.1, Math.round((s.Aw / 2) * 10) / 10) })}>Teli çekerek 2 kat uzat (hacim sabit)</button></div>
    </Panel>
    <Readouts title="Ölçüm" items={[['Özdirenç ρ', `${sci(METALS[s.metal][1], 1)} Ω·m`], ['R = ρL/A', `${fmt(R, R < 1 ? 4 : 2)} Ω`, 'ok'], ['I = V/R', `${fmt(I, 3)} A`], ['1 s\'de geçen yük', `${fmt(I, 3)} C`]]} />
    <Steps title="Kural" lines={['Akım, kesitten birim zamanda geçen yük: I = q/t. Yönü (+) yükün hareket yönüdür; elektronlar tersine gider.', 'Telin direnci R = ρL/A: boyla doğru, kesit alanıyla ters orantılı, maddeye (ρ) bağlı.', 'Ohm yasası V = IR: sabit sıcaklıkta I–V grafiği doğrudur, eğimi 1/R. Çekilerek boyu 2 katına çıkan telin kesiti yarıya iner, direnci 4 katına çıkar.']} />
  </>} />;
}

function CellLab({ s, set }) {
  const n = s.n; const e = 1.5 * s.e15; const r = s.rc;
  const mode = n === 1 ? 'seri' : s.conn;
  const eq = mode === 'seri' ? n * e : mode === 'ters' ? (n - 2) * e : e;
  const req = mode === 'paralel' ? r / n : n * r;
  const Rt = s.Rx + req;
  const I = Rt > 1e-9 ? Math.abs(eq) / Rt : 0;
  const Vt = Math.abs(eq) - I * req;
  const clock = useClock(10, [n, s.conn, s.Rx, s.e15, s.rc], 1, true);
  const [t] = clock;
  const items = [];
  const top = 2;
  if (mode === 'paralel') {
    items.push({ type: 'segment', from: [-4, top], to: [-1.5, top], color: 'ink', width: 1.6 }, { type: 'segment', from: [1.5, top], to: [4, top], color: 'ink', width: 1.6 });
    for (let k = 0; k < n; k += 1) {
      const y = top + k * 0.9;
      items.push({ type: 'segment', from: [-1.5, y], to: [-0.12, y], color: 'ink', width: 1.6 }, { type: 'segment', from: [0.12, y], to: [1.5, y], color: 'ink', width: 1.6 }, ...cellSymbol(0, y));
    }
    items.push({ type: 'segment', from: [-1.5, top], to: [-1.5, top + (n - 1) * 0.9], color: 'ink', width: 1.6 }, { type: 'segment', from: [1.5, top], to: [1.5, top + (n - 1) * 0.9], color: 'ink', width: 1.6 });
  } else {
    const xs = Array.from({ length: n }, (_, k) => -((n - 1) * 0.9) / 2 + k * 0.9);
    items.push({ type: 'segment', from: [-4, top], to: [xs[0] - 0.12, top], color: 'ink', width: 1.6 }, { type: 'segment', from: [xs[n - 1] + 0.12, top], to: [4, top], color: 'ink', width: 1.6 });
    xs.forEach((x, k) => { items.push(...cellSymbol(x, top, mode === 'ters' && k === n - 1)); if (k < n - 1) items.push({ type: 'segment', from: [x + 0.12, top], to: [xs[k + 1] - 0.12, top], color: 'ink', width: 1.6 }); });
  }
  items.push({ type: 'segment', from: [-4, top], to: [-4, -1], color: 'ink', width: 1.6 }, { type: 'segment', from: [4, top], to: [4, 0.4], color: 'ink', width: 1.6 }, { type: 'segment', from: [4, -0.4], to: [4, -1], color: 'ink', width: 1.6 },
    { type: 'circle', cx: 4, cy: 0, r: 0.4, color: 'navy', fill: 'var(--surface)', fillOpacity: 1, width: 1.8 }, { type: 'text', x: 4, y: 0, text: 'A', color: 'navy', anchor: 'middle', dy: 5 }, { type: 'text', x: 4.5, y: 0, text: `${fmt(I, 2)} A`, color: 'navy' },
    { type: 'segment', from: [-4, -1], to: [-1.2, -1], color: 'ink', width: 1.6 }, { type: 'segment', from: [1.2, -1], to: [4, -1], color: 'ink', width: 1.6 },
    { type: 'poly', points: springPoints([-1.2, -1], [1.2, -1], 6, 0.25), color: 'ink', width: 1.8 }, { type: 'text', x: 0, y: -1.3, text: `R = ${fmt(s.Rx, 1)} Ω`, color: 'ink', anchor: 'middle', dy: 12 });
  const path = [[-4, top], [4, top], [4, -1], [-4, -1]].reverse();
  if (I > 1e-6) items.push(...flowDots(path, t, Math.min(5, I * 3), 22));
  const line = [{ type: 'fn', f: (i) => Math.abs(eq) - i * req, domain: [0, Math.abs(eq) / Math.max(req, 1e-9)], color: 'navy' }, { type: 'point', x: I, y: Vt, color: 'red', label: `V = ${fmt(Vt, 2)} V` }];
  const isc = req ? Math.abs(eq) / req : 10;
  return <LabGrid top={<PlayBar clock={clock} T={10} label="▶ Akımı izle" />} visual={<div className="kit-stack">
    <div><Plot x={[-5, 6]} y={[-1.8, 5.2]} equal axes={false} items={items} ariaLabel="Üreteç ve dış direnç devresi" /></div>
    <div><Plot x={[0, Math.min(isc, 30) * 1.05]} y={[0, Math.max(1, Math.abs(eq)) * 1.15]} height={170} xLabel="I (A)" yLabel="V uç (V)" items={line} ariaLabel="Üreteç uç gerilimi–akım grafiği" /></div>
  </div>} side={<>
    <Panel title="Üreteçler">
      <Slider label="Pil sayısı" value={s.n} min={1} max={4} step={1} onChange={(nn) => set({ n: nn })} />
      {n > 1 && <Choice options={[{ value: 'seri', label: 'Seri' }, { value: 'paralel', label: 'Paralel' }, { value: 'ters', label: 'Seri, biri ters' }]} value={s.conn} onChange={(conn) => set({ conn })} />}
      <Slider label="Her pilin emk'sı" value={s.e15} min={1} max={4} step={1} unit="× 1,5 V" onChange={(e15) => set({ e15 })} />
      <Slider label="Her pilin iç direnci" value={s.rc} min={0} max={2} step={0.5} unit="Ω" onChange={(rc) => set({ rc })} />
      <Slider label="Dış direnç R" value={s.Rx} min={0} max={20} step={0.5} unit="Ω" onChange={(Rx) => set({ Rx })} />
    </Panel>
    <Readouts title="Ölçüm" items={[['Eşdeğer emk', `${fmt(eq, 2)} V`], ['Eşdeğer iç direnç', `${fmt(req, 2)} Ω`], ['I = ε/(R + r)', `${fmt(I, 3)} A`, 'ok'], ['Uç gerilimi V = ε − Ir', `${fmt(Vt, 2)} V`], ['Dış dirençteki güç', `${fmt(I * I * s.Rx, 2)} W${req > 0 && Math.abs(s.Rx - req) < 0.26 ? ' (en büyük: R = r)' : ''}`], ...(Rt > 1e-9 ? [] : [['Kısa devre', 'İç direnç de sıfır: ideal pilde akım sınırsız olurdu']])]} />
    <Steps title="Kural" lines={['Seri bağlı pillerde emk\'lar ve iç dirençler toplanır; ters bağlı pil emk\'yı azaltır.', 'Özdeş pilleri paralel bağlamak emk\'yı değiştirmez, iç direnci küçültür ve pil ömrünü uzatır.', 'Akım geçerken uç gerilimi V = ε − Ir emk\'dan küçüktür; açık devrede V = ε, kısa devrede (R = 0) I = ε/r.']} />
  </>} />;
}

function PowerLab({ s, set }) {
  const R1 = s.R1; const R2 = s.R2; const e = s.ep;
  let V1; let V2; let I1; let I2;
  if (s.bag === 'seri') { const I = e / (R1 + R2); I1 = I; I2 = I; V1 = I * R1; V2 = I * R2; } else { V1 = e; V2 = e; I1 = e / R1; I2 = e / R2; }
  const P1 = V1 * I1; const P2 = V2 * I2; const Pmax = Math.max(P1, P2);
  const items = [{ type: 'segment', from: [-4, -1], to: [-4, 0.38], color: 'ink', width: 1.6 }, { type: 'segment', from: [-4, 0.62], to: [-4, 2], color: 'ink', width: 1.6 }, ...cellV(-4, 0.5), { type: 'text', x: -3.4, y: 0.5, text: `${fmt(e, 0)} V`, color: 'ink' }];
  if (s.bag === 'seri') {
    items.push({ type: 'segment', from: [-4, 2], to: [4, 2], color: 'ink', width: 1.6 }, { type: 'segment', from: [4, 2], to: [4, -1], color: 'ink', width: 1.6 }, { type: 'segment', from: [4, -1], to: [-4, -1], color: 'ink', width: 1.6 },
      ...bulb(-1.2, 2, P1, Pmax, `X: ${fmt(R1, 0)} Ω`), ...bulb(1.8, 2, P2, Pmax, `Y: ${fmt(R2, 0)} Ω`));
  } else {
    items.push({ type: 'segment', from: [-4, 2], to: [2, 2], color: 'ink', width: 1.6 }, { type: 'segment', from: [-4, -1], to: [2, -1], color: 'ink', width: 1.6 },
      { type: 'segment', from: [-1, 2], to: [-1, -1], color: 'ink', width: 1.6 }, { type: 'segment', from: [2, 2], to: [2, -1], color: 'ink', width: 1.6 },
      ...bulb(-1, 0.5, P1, Pmax, `X: ${fmt(R1, 0)} Ω`), ...bulb(2, 0.5, P2, Pmax, `Y: ${fmt(R2, 0)} Ω`));
  }
  const kwh = (s.watt * s.hours * 30) / 1000;
  return <LabGrid visual={<Plot x={[-5.4, 5]} y={[-1.6, 3]} equal axes={false} items={items} ariaLabel="İki ampullü devre ve parlaklıklar" />} side={<>
    <Panel title="Ampuller">
      <Choice options={[{ value: 'seri', label: 'Seri' }, { value: 'paralel', label: 'Paralel' }]} value={s.bag} onChange={(bag) => set({ bag })} />
      <Slider label="X direnci" value={s.R1} min={2} max={24} step={2} unit="Ω" onChange={(R1v) => set({ R1: R1v })} />
      <Slider label="Y direnci" value={s.R2} min={2} max={24} step={2} unit="Ω" onChange={(R2v) => set({ R2: R2v })} />
      <Slider label="Üreteç" value={s.ep} min={6} max={24} step={6} unit="V" onChange={(ep) => set({ ep })} />
    </Panel>
    <Bars title="Güç (parlaklık)" items={[['X', P1, 'warn'], ['Y', P2, 'warn']]} unit="W" digits={2} />
    <Readouts title="Ölçüm" items={[['X', `I = ${fmt(I1, 2)} A, V = ${fmt(V1, 2)} V, P = ${fmt(P1, 2)} W`], ['Y', `I = ${fmt(I2, 2)} A, V = ${fmt(V2, 2)} V, P = ${fmt(P2, 2)} W`], ['Daha parlak', Math.abs(P1 - P2) < 1e-9 ? 'Eşit' : P1 > P2 ? 'X' : 'Y', 'ok']]} />
    <Panel title="Evde enerji">
      <Slider label="Cihaz gücü" value={s.watt} min={10} max={2000} step={10} unit="W" onChange={(watt) => set({ watt })} />
      <Slider label="Günde kullanım" value={s.hours} min={1} max={24} step={1} unit="saat" onChange={(hours) => set({ hours })} />
    </Panel>
    <Readouts title="Aylık tüketim (30 gün)" items={[['E = P·t', `${fmt(kwh, 1)} kWh = ${fmt(kwh * 3.6, 1)} MJ`]]} />
    <Steps title="Kural" lines={['Güç P = VI = I²R = V²/R; ampulün parlaklığı harcadığı güçle orantılıdır.', 'Seride akım ortak: P = I²R, büyük dirençli ampul daha parlak. Paralelde gerilim ortak: P = V²/R, küçük dirençli daha parlak.', 'Elektrik enerjisi E = Pt; 1 kWh = 3,6·10⁶ J. Etiketi 220 V–100 W olan ampul 110 V\'ta 25 W harcar (R sabit, P ∝ V²).']} />
  </>} />;
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  return <div className="kit-lab">
    <Choice options={PARTS} value={s.part} onChange={(part) => set({ part })} />
    {s.part === 'devre' ? <base.Lab value={s} onChange={onChange} /> : s.part === 'direnc' ? <WireLab s={s} set={set} /> : s.part === 'uretec' ? <CellLab s={s} set={set} /> : <PowerLab s={s} set={set} />}
  </div>;
}

const initial = { ...base.initial, part: 'direnc', metal: 'nikrom', Lw: 2, Aw: 0.5, Vw: 1.5, n: 2, conn: 'seri', e15: 1, rc: 0.5, Rx: 5, bag: 'seri', R1: 6, R2: 12, ep: 12, watt: 100, hours: 5 };
const devre = (o) => ({ part: 'devre', internal: 0, ...o });
const T_OF = { karisik: 1, anahtar: 3, guc: 3, 'kisa-devre': 1 };

export default {
  Lab,
  initial,
  focus: [{ part: 'direnc' }, devre({ root: PRESETS[2].root, emf: 24 }), { part: 'uretec' }, { part: 'guc' }],
  intro: 'Telin boyunu, kesitini ve maddesini değiştir; direnç ve akım canlı hesaplansın. Devre kurucuda eşdeğer direnci ve kolların akımını bul. Pilleri seri, paralel ve ters bağla; uç gerilimini ölç. Ampulleri seri ve paralel bağlayıp parlaklıklarını karşılaştır.',
  lesson: [
    { id: 'direnc', t: 0, title: 'Direnç neye bağlıdır?', context: 'Uzatma kablosu ısınır; ince tel kalın telden daha çok direnç gösterir.',
      say: 'Telin direnci R = ρL/A. Boy 2 katına çıkarsa direnç 2 katına, kesit 2 katına çıkarsa direnç yarıya iner. Teli çekerek uzatırsan hacim sabit kalır: boy 2 kat, kesit yarı, direnç 4 kat.',
      setup: { part: 'direnc', metal: 'nikrom', Lw: 2, Aw: 0.5, Vw: 1.5 }, look: '"Teli çekerek uzat" düğmesine bas: R 4 katına çıktı, akım dörtte birine indi.',
      ask: { q: 'Boyu 2 katına, kesiti 4 katına çıkarılan telin direnci ne olur?', choices: ['Yarısı', '2 katı', '8 katı'], answer: 0, why: 'R ∝ L/A = 2/4.' },
      rule: 'R = ρL/A.' },
    { id: 'ohm', t: 1, title: 'Ohm yasası ve bağlama', say: 'V = IR. Seri dirençler toplanır, akım ortaktır. Paralel dirençlerde gerilim ortaktır, 1/R toplanır ve akım dirençle ters orantılı paylaşılır.',
      setup: devre({ root: PRESETS[2].root, emf: 24 }), look: 'R2 ∥ R3 = 2 Ω, Reş = 8 Ω, ana akım 3 A.',
      ask: { q: '6 Ω ve 3 Ω paralel bağlanırsa eşdeğer direnç kaç Ω olur?', choices: ['2', '4,5', '9'], answer: 0, why: '6·3/(6 + 3) = 2.' },
      rule: 'Seri toplanır; paralel çarpım/toplam.' },
    { id: 'uretec', t: 2, title: 'Üreteçlerin bağlanması', say: 'Seri pillerde emk ve iç dirençler toplanır. Ters bağlı pil emk\'yı azaltır. Özdeş paralel pillerde emk değişmez, iç direnç küçülür. Akım geçerken uç gerilimi V = ε − Ir olur.',
      setup: { part: 'uretec', n: 2, conn: 'seri', e15: 1, rc: 0.5, Rx: 5 }, look: 'Bağlamayı "Seri, biri ters" yap: iki pilde emk sıfır, akım yok.',
      ask: { q: 'Özdeş üç pil seri, biri ters bağlanırsa eşdeğer emk kaç ε olur?', choices: ['3', '1', '0'], answer: 1, why: 'ε + ε − ε = ε.' },
      rule: 'Seri topla, ters çıkar; paralel özdeş: ε aynı.' },
    { id: 'uc', t: 2, title: 'Uç gerilimi ve iç direnç', say: 'İç direnç r olan üreteçten I akımı çekilirse Ir kadar gerilim pilin içinde harcanır. Dış direnç küçüldükçe akım artar, uç gerilimi düşer.',
      setup: { part: 'uretec', n: 1, e15: 4, rc: 1, Rx: 5 }, look: 'R\'yi 0\'a indir: kısa devre akımı ε/r, uç gerilimi 0.',
      ask: { q: 'emk\'sı 6 V, iç direnci 1 Ω olan üretece 2 Ω bağlanırsa uç gerilimi kaç V olur?', choices: ['2', '4', '6'], answer: 1, why: 'I = 6/3 = 2 A; V = 6 − 2 = 4 V.' },
      rule: 'V = ε − Ir.' },
    { id: 'parlaklik', t: 3, title: 'Parlaklık güçle ölçülür', say: 'Seride akım aynıdır, P = I²R: büyük dirençli ampul parlak. Paralelde gerilim aynıdır, P = V²/R: küçük dirençli ampul parlak.',
      setup: { part: 'guc', bag: 'seri', R1: 6, R2: 12, ep: 12 }, look: 'Seride Y (12 Ω) parlak; paralele geç: X (6 Ω) parlak.',
      ask: { q: 'Paralel bağlı 6 Ω ve 12 Ω ampullerden hangisi daha parlaktır?', choices: ['6 Ω', '12 Ω', 'Eşit'], answer: 0, why: 'P = V²/R; küçük R büyük güç.' },
      rule: 'Seri: I²R; paralel: V²/R.' },
  ],
  questions: [
    q({ id: 'tel', t: 0, exam: 'TYT', title: 'Tel direnci', topic: 'Elektrik Akımı ve Direnç',
      stem: 'Aynı maddeden yapılmış X telinin boyu L, kesit alanı A; Y telinin boyu 3L, kesit alanı 2A\'dır.\nY\'nin direncinin X\'inkine oranı R_Y/R_X kaçtır?',
      choices: { A: '2/3', B: '1', C: '3/2', D: '3', E: '6' }, answer: 'C',
      setup: { part: 'direnc', metal: 'nikrom', Lw: 3, Aw: 1, Vw: 1.5 }, build: 'Akım ve direnç: boy 3, kesit 1 (X: 1 m, 0,5 mm²).', look: 'R = ρL/A.',
      explanation: 'R ∝ L/A: (3L/2A)/(L/A) = 3/2.', rule: 'Oran: boy/kesit.' }),
    ...base.questions.map((x) => ({ ...x, t: T_OF[x.id] ?? 1, exam: 'TYT', topic: (T_OF[x.id] ?? 1) === 3 ? 'Elektrik Enerjisi, Elektriksel Güç ve Lamba Parlaklıkları' : 'Ohm Yasası ve Dirençlerin Bağlanması', setup: devre(x.setup) })),
    q({ id: 'uc', t: 2, exam: 'TYT', title: 'Uç gerilimi', topic: 'Üreteçler',
      stem: 'emk\'sı 1,5 V, iç direnci 0,5 Ω olan özdeş iki pil seri bağlanarak 5 Ω\'luk dirence bağlanıyor.\nDevreden geçen akım kaç A ve pillerin uç gerilimi kaç V\'tur?',
      choices: { A: '0,5 ve 2,5', B: '0,6 ve 3', C: '0,5 ve 3', D: '0,3 ve 1,5', E: '0,6 ve 2,4' }, answer: 'A',
      setup: { part: 'uretec', n: 2, conn: 'seri', e15: 1, rc: 0.5, Rx: 5 }, build: 'Üreteçler: 2 seri, r = 0,5, R = 5.', look: 'I ve uç gerilimi.',
      explanation: 'ε = 3 V, r = 1 Ω: I = 3/(5 + 1) = 0,5 A. V = 3 − 0,5·1 = 2,5 V.', rule: 'I = ε/(R + r); V = ε − Ir.' }),
    q({ id: 'etiket', t: 3, exam: 'TYT', title: 'Etiket değeri', topic: 'Elektrik Enerjisi, Elektriksel Güç ve Lamba Parlaklıkları',
      stem: 'Üzerinde 220 V – 100 W yazan ampul 110 V gerilime bağlanıyor.\nAmpulün harcadığı güç kaç W olur? (Direnç sabit kabul edilecek.)',
      choices: { A: '200', B: '100', C: '50', D: '25', E: '12,5' }, answer: 'D',
      setup: { part: 'guc', bag: 'paralel', R1: 12, R2: 12, ep: 12 }, build: 'Güç: paralel; gerilimi yarıya indir.', look: 'P ∝ V².',
      explanation: 'R = V²/P sabit. P\' = P·(110/220)² = 100/4 = 25 W.', rule: 'Direnç sabit: P ∝ V².' }),
  ],
  tips: [
    { title: 'Tel direnci', see: '"boyu", "kesit alanı", "çekilerek uzatılıyor"', look: 'Akım ve direnç.', rule: 'R = ρL/A; çekme: L·k, A/k → R·k².' },
    ...base.tips,
    { title: 'Pil bağlama', see: '"seri", "paralel", "ters bağlı pil"', look: 'Üreteçler.', rule: 'Seri topla; ters çıkar; paralel özdeş: ε aynı, r/n.', trap: 'Paralel pillerde emk\'yı toplamak.' },
    { title: 'Uç gerilimi', see: '"iç direnci", "voltmetre üretecin uçlarında"', look: 'Üreteçler grafiği.', rule: 'V = ε − Ir.' },
  ],
};
