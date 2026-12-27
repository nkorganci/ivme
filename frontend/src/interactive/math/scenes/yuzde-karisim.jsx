import { Line, Live, Range, Stage, Stepper, T, Tile, Tools, soft, tone } from '../kit.jsx';
import { range, roughly, say, tex } from '../make.js';

const nice = (v) => Number(v.toFixed(2));

/** Bütün 100 eş kare; p tanesi boyalı. */
function Yuzluk({ s, set }) {
  const { total, p } = s; const one = total / 100; const c = 21.6;
  return <>
    <Stage h={248} label={`${total} liranın yüzde ${p} kadarı ${say(one * p)} lira`}>
      {range(0, 99).map((i) => <rect key={i} className="mx-tap" onClick={() => set({ p: Math.ceil((i + 1) / 5) * 5 })} x={22 + (i % 10) * c} y={16 + Math.floor(i / 10) * c} width={c - 2.4} height={c - 2.4} rx="3" fill={i < p ? tone('blue') : soft('slate', 14)} />)}
      <T x={404} y={52} size={16}>1 kare = {say(one)}</T>
      <T x={404} y={106} size={19} bold color="blue">{p} kare = {say(nice(one * p))}</T>
      <T x={404} y={158} size={16} color="slate">{100 - p} kare = {say(nice(one * (100 - p)))}</T>
      <T x={404} y={214} size={17} bold>bütün = {total}</T>
    </Stage>
    <Range label="Boyalı kare (yüzde)" color="blue" value={p} min={0} max={100} step={5} onChange={(v) => set({ p: v })} />
    <Tools><Stepper label="Bütün (lira)" value={total} min={100} max={500} step={50} onChange={(v) => set({ total: v })} /></Tools>
    <Live color="blue">{`$${total} \\div 100 = ${tex(one)}$ lira bir kare. $${p} \\cdot ${tex(one)} = ${tex(nice(one * p))}$ lira, ${total} liranın %${p} kadarı.`}</Live>
  </>;
}

const sign = (v) => (v === 0 ? 'aynı' : `${v > 0 ? '+' : '−'}%${Math.abs(v)}`);
/** Her satırın yüzdesi bir üst satırın boyundan alınır. */
function Zincir({ s, set }) {
  const { a, b } = s; const one = 100 + a; const two = (one * (100 + b)) / 100; const k = 1.5; const x0 = 98;
  const rows = [[100, 100, 'Başta'], [one, 100, sign(a)], [two, one, sign(b)]];
  return <>
    <Stage h={236} label={`100 lira ${say(one)} lira, sonra ${say(nice(two))} lira oldu`}>
      <T x={280} y={30} size={17} bold>100 · {say(nice(1 + a / 100))} · {say(nice(1 + b / 100))} = {say(nice(two))}</T>
      {rows.map(([v, prev, name], i) => { const y = 50 + i * 62; const d = v - prev; return <g key={i}>
        <T x={88} y={y + 22} dy=".35em" size={16} bold anchor="end" color={d > 0 ? 'green' : d < 0 ? 'red' : 'ink'}>{name}</T>
        <Tile x={x0} y={y} w={Math.min(v, prev) * k} h={44} color="blue" />
        {d > 0 && <Tile x={x0 + prev * k} y={y} w={d * k} h={44} color="green" strong />}{d < 0 && <Tile x={x0 + v * k} y={y} w={-d * k} h={44} color="red" dashed />}
        <T x={x0 + Math.max(v, prev) * k + 10} y={y + 22} dy=".35em" size={18} bold anchor="start">{say(nice(v))}{d ? <tspan fill={tone(d > 0 ? 'green' : 'red')} fontSize="0.82em"> ({d > 0 ? '+' : '−'}{say(nice(Math.abs(d)))})</tspan> : null}</T></g>; })}
    </Stage>
    <Range label="Birinci değişim (%)" value={a} min={-50} max={50} step={5} onChange={(v) => set({ a: v })} />
    <Range label="İkinci değişim (%)" value={b} min={-50} max={50} step={5} onChange={(v) => set({ b: v })} />
    <Live color={two > 100.001 ? 'green' : two < 99.999 ? 'red' : 'navy'}>{`${b ? `İkinci yüzde $${tex(one)}$ üzerinden: $${tex(one)} \\cdot \\dfrac{${Math.abs(b)}}{100} = ${tex(nice(Math.abs((one * b) / 100)))}$ lira.` : `Birinci değişim $${Math.abs(a)}$ lira, ikinci değişim yok.`} Sonuç $${tex(nice(two))}$${Math.abs(two - 100) < 1e-9 ? ': başa döndü.' : `: başa göre %${say(nice(Math.abs(two - 100)))} ${two > 100 ? 'fazla' : 'eksik'}.`}`}</Live>
  </>;
}

/** Kareler litre, konum yüzde; üçgen ağırlıklı ortalama. */
function Tahterevalli({ s, set }) {
  const { x, y, A, B } = s; const z = (A * x + B * y) / (A + B); const map = (v) => 44 + v * 7.9; const beam = 182; const h = 17;
  const stack = (at, n, color) => <g>{range(0, n - 1).map((i) => <rect key={i} x={map(at) - 15} y={beam - 4 - (i + 1) * h} width="30" height={h - 2} rx="3" fill={soft(color, 70)} stroke={tone(color)} strokeWidth="1.4" />)}<T x={map(at)} y={beam - 14 - n * h} size={16} bold color={color}>%{at}</T></g>;
  return <>
    <Stage h={262} label={`${A} litre yüzde ${x} ile ${B} litre yüzde ${y}: denge yüzde ${say(nice(z))}`}>
      <Line from={[map(0) - 16, beam]} to={[map(60) + 16, beam]} color="navy" width={5} />
      {range(0, 60, 10).map((v) => <line key={v} x1={map(v)} x2={map(v)} y1={beam} y2={beam + 9} stroke={tone('navy')} strokeWidth="2" />)}
      {stack(x, A, 'blue')}{stack(y, B, 'warn')}
      <path d={`M${map(z)},${beam + 4}l15,32h-30z`} fill={tone('green')} />
      <T x={map(z)} y={beam + 66} size={20} bold color="green">%{say(nice(z))}</T>
    </Stage>
    <Tools><Stepper label="1. oran (%)" color="blue" value={x} min={0} max={y - 5} step={5} onChange={(v) => set({ x: v })} /><Stepper label="1. miktar (L)" color="blue" value={A} min={1} max={8} onChange={(v) => set({ A: v })} /></Tools>
    <Tools><Stepper label="2. oran (%)" color="warn" value={y} min={x + 5} max={60} step={5} onChange={(v) => set({ y: v })} /><Stepper label="2. miktar (L)" color="warn" value={B} min={1} max={8} onChange={(v) => set({ B: v })} /></Tools>
    <Live color="green">{`Miktar · uzaklık: $${A} \\cdot ${tex(nice(z - x))} ${nice(z) === z ? '=' : '\\approx'} ${tex(nice(A * (z - x)))}$ ve $${B} \\cdot ${tex(nice(y - z))} ${nice(z) === z ? '=' : '\\approx'} ${tex(nice(B * (y - z)))}$. Yeni oran %${say(nice(z))}.`}</Live>
  </>;
}

/** Şeker ile suyun sınırı sabit çizgide: hangi yan değişti, hemen görülür. */
function Kap({ s, set }) {
  const { seker, su } = s; const bx = 178; const k = 5; const rate = (t, w) => nice((100 * t) / (t + w));
  const row = (y, t, w) => <g><Tile x={bx - t * k} y={y} w={t * k} h={46} rx={2} color="red" strong label={t} size={16} />
    {w > 0 && <Tile x={bx} y={y} w={w * k} h={46} rx={2} color="blue" label={w >= 10 ? w : ''} size={16} />}<T x={bx + w * k + 12} y={y + 23} dy=".35em" size={16} bold anchor="start">{t + w} g</T></g>;
  const sugarOnly = seker === 10; const waterOnly = su === 30;
  return <>
    <Stage h={218} label={`${seker} gram şeker, ${su} gram su`}>
      <T x={280} y={28} size={17} bold>başta %25, şimdi <tspan fill={tone('green')}>%{say(rate(seker, su))}</tspan></T>
      <T x={bx - 10} y={66} size={15} bold anchor="end" color="red">şeker</T><T x={bx + 10} y={66} size={15} bold anchor="start" color="blue">su</T>
      {row(78, 10, 30)}{row(156, seker, su)}
      <Line from={[bx, 48]} to={[bx, 212]} dashed color="navy" width={1.6} />
    </Stage>
    <Range label="Su (gram)" color="blue" value={su} min={5} max={60} step={5} onChange={(v) => set({ su: v })} />
    <Range label="Şeker (gram)" color="red" value={seker} min={5} max={30} step={5} onChange={(v) => set({ seker: v })} />
    <Live color={sugarOnly && !waterOnly ? 'red' : 'blue'}>{`${sugarOnly && waterOnly ? 'Başlangıç' : sugarOnly ? 'Şeker sabit, su değişti' : waterOnly ? 'Su sabit, şeker değişti' : 'İkisi de değişti'}. Bütün $${seker} + ${su} = ${seker + su}$ gram; şeker $\\dfrac{${seker}}{${seker + su}}$, yani ${roughly([(100 * seker) / (seker + su)])}%${say(rate(seker, su))}.`}</Live>
  </>;
}

export default { yuzluk: Yuzluk, zincir: Zincir, tahterevalli: Tahterevalli, kap: Kap };
