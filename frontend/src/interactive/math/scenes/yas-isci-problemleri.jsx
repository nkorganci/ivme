import { Act, Arrow, Live, Pills, Range, Span, Stage, T, Tile, Tools, soft, tone } from '../kit.jsx';
import { range, say, tex } from '../make.js';

const nice = (v, n = 2) => Number(v.toFixed(n));
const when = (t) => (t === 0 ? 'Bugün' : t > 0 ? `${t} yıl sonra` : `${-t} yıl önce`);

/** Babanın çubuğu = çocuk + hiç değişmeyen 28. */
function Yaslar({ s, set }) {
  const { t } = s; const c = 12 + t; const b = 40 + t; const U = 7; const x0 = 84; const times = b / c; const whole = Number.isInteger(times);
  return <>
    <Stage h={212} label={`Baba ${b}, çocuk ${c} yaşında`}>
      <T x={280} y={30} size={17} bold color={whole ? 'green' : 'ink'}>{b} ÷ {c} {whole ? '=' : '≈'} {say(nice(times))} kat{whole ? ' ✓' : ''}</T>
      <T x={74} y={77} dy=".35em" size={15} bold anchor="end">Baba</T>
      <Tile x={x0} y={52} w={c * U} h={50} color="blue" label={c > 4 ? c : ''} size={17} /><Tile x={x0 + c * U} y={52} w={28 * U} h={50} color="warn" strong label="fark 28" size={16} />
      {whole && times <= 4 && range(0, times - 1).map((i) => <Span key={i} from={x0 + i * c * U + 3} to={x0 + (i + 1) * c * U - 3} y={108} below color="green" />)}
      <T x={74} y={155} dy=".35em" size={15} bold anchor="end">Çocuk</T>
      <Tile x={x0} y={130} w={c * U} h={50} color="blue" label={c > 4 ? c : ''} size={17} />
    </Stage>
    <Range label="Geçen yıl" value={t} min={-10} max={24} onChange={(v) => set({ t: v })} />
    <Live color="warn">{`${when(t)}: baba $${b}$, çocuk $${c}$. Fark yine $${b} - ${c} = 28$.${whole && times > 1 ? ` Babaya ${times} çocuk sığıyor; fark ${times - 1} çocuk.` : ''}`}</Live>
  </>;
}

const KIDS = [[9, 'blue'], [5, 'red'], [2, 'green']];
/** Her kare bir yaş. Koyu kareler bugünden sonra eklenen mumlar. */
function Mumlar({ s, set }) {
  const { t } = s; const cell = 11; const base = 232; const ages = KIDS.map(([a]) => a + t); const sum = ages.reduce((x, a) => x + Math.max(0, a), 0); const missing = ages.some((a) => a < 0);
  return <>
    <Stage h={280} label={`${when(t)} yaşlar toplamı ${sum}`}>
      {KIDS.map(([a, color], i) => { const now = a + t; const x = 48 + i * 112; return <g key={i}>
        {range(0, Math.max(a, now) - 1).map((j) => <rect key={j} x={x} y={base - (j + 1) * cell} width="76" height={cell - 1.6} rx="2" fill={j >= now ? 'none' : j >= a ? tone(color) : soft(color, 40)} stroke={tone(color)} strokeWidth="1.2" strokeDasharray={j >= now ? '3 3' : undefined} opacity={j >= now ? 0.45 : 1} />)}
        <T x={x + 38} y={base + 14} dy=".6em" size={now < 0 ? 15 : 19} bold color={now < 0 ? 'slate' : color}>{now < 0 ? 'yok' : now}</T></g>; })}
      <T x={466} y={112} size={16} bold>toplam</T><T x={466} y={174} size={32} bold color="navy">{sum}</T>
    </Stage>
    <Range label="Geçen yıl" value={t} min={-6} max={8} onChange={(v) => set({ t: v })} />
    <Live color={missing ? 'red' : 'navy'}>{t === 0 ? '$9 + 5 + 2 = 16$. Yılı değiştir.' : t > 0 ? `Herkese ${t} mum: $16 + 3 \\cdot ${t} = ${sum}$.` : !missing ? `Herkesten ${-t} mum eksik: $16 - 3 \\cdot ${-t} = ${sum}$.` : `${when(t)} doğmamış olan var. $16 - 3 \\cdot ${-t}$ değil, $${ages.filter((a) => a >= 0).join(' + ')} = ${sum}$.`}</Live>
  </>;
}

const NAMES = [[3, '3'], [4, '4'], [6, '6'], [12, '12']];
/** 12 tuğla: Ali soldan, Ece sağdan örer. */
function Duvar({ s, set, go }) {
  const { a, b } = s; const [ra, rb] = [12 / a, 12 / b]; const T0 = 12 / (ra + rb); const day = Math.min(s.day, T0); const w = 41; const x0 = 34; const done = (ra + rb) * day; const over = day >= T0 - 1e-6;
  return <>
    <Stage h={210} label={`${say(nice(day))} günde ${say(nice(done))} tuğla`}>
      <T x={280} y={32} size={16} bold><tspan fill={tone('blue')}>Ali günde {ra}</tspan> · <tspan fill={tone('red')}>Ece günde {rb}</tspan> · birlikte {ra + rb}</T>
      <rect x={x0} y={62} width={12 * w} height={72} fill={soft('slate', 8)} />
      <rect x={x0} y={62} width={ra * day * w} height={72} fill={soft('blue', 62)} /><rect x={x0 + 12 * w - rb * day * w} y={62} width={rb * day * w} height={72} fill={soft('red', 58)} />
      {range(0, 11).map((i) => <rect key={i} x={x0 + i * w} y={62} width={w} height={72} fill="none" stroke="var(--surface)" strokeWidth="3" />)}
      <rect x={x0} y={62} width={12 * w} height={72} fill="none" stroke={tone('navy')} strokeWidth="2.4" rx="3" />
      <T x={280} y={178} size={18} bold color={over ? 'green' : 'ink'}>{say(nice(day))} gün: {say(nice(done))} tuğla{over ? ', duvar bitti ✓' : ''}</T>
    </Stage>
    <Pills label="Ali tek başına (gün)" value={a} onChange={(v) => set({ a: v, day: 0 })} options={NAMES} />
    <Pills label="Ece tek başına (gün)" value={b} onChange={(v) => set({ b: v, day: 0 })} options={NAMES} />
    <Tools><Act main disabled={over} onClick={() => go({ ...s, day: Math.min(T0, Math.floor(day + 1e-6) + 1) }, 900)}>1 gün çalıştır</Act><Act disabled={!day} onClick={() => set({ day: 0 })}>Duvarı sıfırla</Act></Tools>
    <Live color="navy">{`Ali $12 \\div ${a} = ${ra}$, Ece $12 \\div ${b} = ${rb}$ tuğla. Birlikte $12 \\div ${ra + rb} ${Number.isInteger(nice(T0)) || nice(T0) === T0 ? '=' : '\\approx'} ${tex(nice(T0))}$ gün.`}</Live>
  </>;
}

/** 12 birimlik havuz: musluk ekler, delik götürür. */
function Havuz({ s, set, go }) {
  const { a, b, t } = s; const [p, q] = [12 / a, 12 / b]; const net = p - q; const level = Math.max(0, Math.min(12, net * t)); const u = 15; const top = 44; const x = 190; const w = 180; const bottom = top + 12 * u; const full = level >= 12 - 1e-6;
  return <>
    <Stage h={262} label={`${say(nice(t, 1))} saat sonra ${say(nice(level, 1))} birim su`}>
      <rect x={x} y={bottom - level * u} width={w} height={level * u} fill={soft('blue', 46)} />
      {range(1, 11).map((i) => <line key={i} x1={x} x2={x + w} y1={bottom - i * u} y2={bottom - i * u} stroke={tone('line')} strokeWidth="1.2" />)}
      <path d={`M${x},${top}V${bottom}H${x + w}V${top}`} fill="none" stroke={tone('navy')} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      <Arrow from={[132, 32]} to={[x + 34, 32]} color="blue" width={5} head={12} /><T x={88} y={32} dy=".35em" size={19} bold color="blue">+{p}</T><T x={88} y={76} size={14} color="blue">musluk</T>
      <Arrow from={[x + w + 6, bottom - 16]} to={[x + w + 62, bottom - 16]} color="red" width={5} head={12} /><T x={478} y={bottom - 16} dy=".35em" size={19} bold color="red">−{q}</T><T x={478} y={bottom - 48} size={14} color="red">delik</T>
      <T x={280} y={bottom - 6 * u} dy=".35em" size={24} bold halo color={full ? 'green' : 'navy'}>{say(nice(level, 1))}/12</T>
      <T x={478} y={76} size={17} bold>{say(nice(t, 1))} saat</T>
    </Stage>
    <Pills label="Doldurma (saat)" value={a} onChange={(v) => set({ a: v, t: 0 })} options={[2, 3, 4, 6]} />
    <Pills label="Boşaltma (saat)" value={b} onChange={(v) => set({ b: v, t: 0 })} options={[3, 4, 6, 12]} />
    <Range label="Geçen saat" color="blue" value={nice(t, 1)} min={0} max={12} onChange={(v) => set({ t: v })} />
    <Tools><Act main disabled={t >= 12 - 1e-6} onClick={() => go({ ...s, t: 12 }, 2600)}>12 saat izle</Act></Tools>
    <Live color={net > 0 ? 'blue' : 'red'}>{net > 0 ? `Saatte $${p} - ${q} = ${net}$ birim yükselir: $12 \\div ${net} ${Number.isInteger(12 / net) || nice(12 / net) === 12 / net ? '=' : '\\approx'} ${tex(nice(12 / net))}$ saatte dolar.` : net === 0 ? `Giren $${p}$, çıkan $${q}$: su yükselmez.` : `Çıkan girenden fazla: $${p} - ${q} < 0$. Boş havuz dolmaz.`}</Live>
  </>;
}

export default { yaslar: Yaslar, mumlar: Mumlar, duvar: Duvar, havuz: Havuz };
