import { Act, Arrow, Axis, Line, Live, Pills, Range, Stage, Stepper, T, Tile, Tools, scaleOf, soft, tone, useAnim } from '../kit.jsx';
import { clamp } from '../../kit/num.js';
import { ek, range, say, tex } from '../make.js';

const EPS = 1e-6;
const nice = (v) => Number(v.toFixed(2));
const about = (v) => (Math.abs(v - nice(v)) < 1e-9 ? '=' : '\\approx');

/** Üç eşit ağırlık; çubuk, uzaklık toplamı büyük olan yana yatar. */
function Kiris({ s, set }) {
  const { a, b, c, p } = s; const list = [a, b, c]; const map = scaleOf(0, 20, 44, 516); const y = 122; const left = list.reduce((x, v) => x + Math.max(0, p - v), 0); const right = list.reduce((x, v) => x + Math.max(0, v - p), 0); const even = Math.abs(left - right) < 0.02; const tilt = useAnim(clamp((right - left) * 0.7, -8, 8), 450);
  const inks = ['blue', 'cyan', 'purple'];
  return <>
    <Stage h={246} label={`Destek ${say(nice(p))}; sol uzaklıklar ${say(nice(left))}, sağ uzaklıklar ${say(nice(right))}`}>
      <T x={280} y={30} size={18} bold><tspan fill={tone('blue')}>sol {say(nice(left))}</tspan> · <tspan fill={tone('red')}>sağ {say(nice(right))}</tspan> · <tspan fill={tone(even ? 'green' : 'warn')}>{even ? 'dengede ✓' : left > right ? 'sola yatıyor' : 'sağa yatıyor'}</tspan></T>
      <g transform={`rotate(${tilt} ${map(p)} ${y})`}>
        <rect x={30} y={y - 5} width={500} height={10} rx="5" fill={tone('navy')} />
        {list.map((v, i) => { const below = list.slice(0, i).filter((w) => Math.abs(w - v) < 0.5).length; return <Tile key={i} x={map(v) - 17} y={y - 39 - below * 35} w={34} h={34} color={inks[i]} strong label={Math.round(v)} size={15} />; })}
      </g>
      <path d={`M${map(p)},${y + 6}l18,38h-36z`} fill={tone('green')} />
      <Axis map={map} min={0} max={20} y={190} every={2} />
    </Stage>
    <Range label="Destek" color="green" value={nice(p)} min={0} max={20} onChange={(v) => set({ p: v })} />
    <Tools><Stepper label="1. ağırlık" color="blue" value={a} min={0} max={20} onChange={(v) => set({ a: v })} /><Stepper label="2. ağırlık" color="cyan" value={b} min={0} max={20} onChange={(v) => set({ b: v })} /><Stepper label="3. ağırlık" color="purple" value={c} min={0} max={20} onChange={(v) => set({ c: v })} /></Tools>
    <Live color={even ? 'green' : 'navy'}>{even ? `Denge: soldaki uzaklıklar da sağdakiler de $${tex(nice(left))}$. $(${a} + ${b} + ${c}) \\div 3 = ${tex(nice((a + b + c) / 3))}$.` : `Soldaki uzaklıkların toplamı $${tex(nice(left))}$, sağdakilerin $${tex(nice(right))}$. Eşitlenince çubuk düz durur.`}</Live>
  </>;
}

/** Yeni sütunun fazlası bütün sütunlara eşit dağılır. */
function Duzle({ s, set }) {
  const { m, n, x, ekli } = s; const N = n + 1; const now = (n * m + x) / N; const level = useAnim(ekli ? now : m, 700); const base = 222; const u = 14; const at = (i) => 62 + i * 92;
  return <>
    <Stage h={250} label={ekli ? `Yeni ortalama ${say(nice(now))}` : `${n} verinin ortalaması ${m}`}>
      <T x={280} y={28} size={18} bold>{ekli ? <>yeni ortalama <tspan fill={tone('green')}>{say(nice(now))}</tspan></> : <>{n} verinin ortalaması <tspan fill={tone('blue')}>{m}</tspan></>}</T>
      {range(0, n - 1).map((i) => <g key={i}>
        <rect x={at(i)} y={base - Math.min(m, level) * u} width={68} height={Math.min(m, level) * u} fill={soft('blue', 34)} stroke={tone('blue')} strokeWidth="1.8" />
        {level > m + EPS && <rect x={at(i)} y={base - level * u} width={68} height={(level - m) * u} fill={tone('green')} />}
        {level < m - EPS && <rect x={at(i)} y={base - m * u} width={68} height={(m - level) * u} fill="none" stroke={tone('blue')} strokeWidth="1.8" strokeDasharray="5 4" />}
        <T x={at(i) + 34} y={base - 10} size={15} bold color="blue">{m}</T></g>)}
      <g opacity={ekli ? 1 : 0.4}>
        <rect x={at(n)} y={base - Math.min(x, ekli ? level : x) * u} width={68} height={Math.min(x, ekli ? level : x) * u} fill={soft('red', 34)} stroke={tone('red')} strokeWidth="1.8" />
        {ekli && x > level + EPS && <rect x={at(n)} y={base - x * u} width={68} height={(x - level) * u} fill="none" stroke={tone('red')} strokeWidth="1.8" strokeDasharray="5 4" />}
        {ekli && x < level - EPS && <rect x={at(n)} y={base - level * u} width={68} height={(level - x) * u} fill={tone('green')} />}
        <T x={at(n) + 34} y={base - 10} size={15} bold color="red">{x}</T></g>
      <Line from={[40, base - level * u]} to={[532, base - level * u]} color="green" dashed width={2.6} /><Line from={[40, base]} to={[532, base]} />
    </Stage>
    <Tools><Act main={!ekli} onClick={() => set({ ekli: !ekli })}>{ekli ? 'Yeni veriyi çıkar' : 'Yeni veriyi ekle'}</Act></Tools>
    <Range label="Yeni veri" color="red" value={x} min={0} max={12} onChange={(v) => set({ x: v })} />
    <Live color="green">{ekli ? `Eski toplam $${n} \\cdot ${m} = ${n * m}$. $${n * m} + ${x} = ${n * m + x}$, $${n * m + x} \\div ${N} = ${tex(nice(now))}$. ${x === m ? 'Fazlası da eksiği de yok; ortalama yerinde kaldı.' : `${x > m ? 'Fazlalık' : 'Eksik'} ${Math.abs(x - m)}, ${N} veriye bölündü: ${say(nice(Math.abs(now - m)))}.`}` : `Dört verinin toplamı $${n} \\cdot ${m} = ${n * m}$. Yeni veri ortalamadan ${x === m ? 'farksız' : `${Math.abs(x - m)} ${x > m ? 'fazla' : 'eksik'}`}.`}</Live>
  </>;
}

/** İki uçta iki sınıf; destek ortak ortalamada. */
function Grup({ s, set }) {
  const { k, l } = s; const mean = (60 * k + 80 * l) / (k + l); const map = scaleOf(60, 80, 96, 464); const at = useAnim(map(mean), 600); const y = 132;
  const crowd = (n, cx, color) => range(0, n - 1).map((i) => <circle key={i} cx={cx + (Math.floor(i / 5) - (Math.ceil(n / 5) - 1) / 2) * 15} cy={y - 16 - (i % 5) * 15} r="6" fill={tone(color)} />);
  return <>
    <Stage h={264} label={`${k} kişi 60, ${l} kişi 80 ortalamalı; ortak ortalama ${say(nice(mean))}`}>
      <T x={280} y={28} size={18} bold>ortak ortalama <tspan fill={tone('green')}>{say(nice(mean))}</tspan></T>
      {crowd(k, map(60), 'blue')}{crowd(l, map(80), 'red')}
      <rect x={34} y={y - 4} width={492} height={9} rx="4" fill={tone('navy')} /><path d={`M${at},${y + 6}l17,34h-34z`} fill={tone('green')} />
      <Arrow from={[at - 4, y + 58]} to={[map(60), y + 58]} color="blue" /><Arrow from={[at + 4, y + 58]} to={[map(80), y + 58]} color="red" />
      <T x={280} y={y + 78} dy=".7em" size={16} bold>uzaklıklar <tspan fill={tone('blue')}>{say(nice(mean - 60))}</tspan> ve <tspan fill={tone('red')}>{say(nice(80 - mean))}</tspan></T>
      <T x={map(60)} y={y + 24} dy=".35em" size={16} bold color="blue">60</T><T x={map(80)} y={y + 24} dy=".35em" size={16} bold color="red">80</T>
    </Stage>
    <Range label="60 ortalamalı sınıf (kişi)" color="blue" value={k} min={5} max={40} step={5} onChange={(v) => set({ k: v })} />
    <Range label="80 ortalamalı sınıf (kişi)" color="red" value={l} min={5} max={40} step={5} onChange={(v) => set({ l: v })} />
    <Live color="green">{`$\\dfrac{${k} \\cdot 60 + ${l} \\cdot 80}{${k + l}} ${about(mean)} ${tex(nice(mean))}$. ${about(mean) === '=' ? `$${k} \\cdot ${tex(nice(mean - 60))} = ${l} \\cdot ${tex(nice(80 - mean))}$: iki yan dengede.` : 'Kalabalık taraf destek noktasına daha yakın.'}`}</Live>
  </>;
}

/** Boylar maaş; ortadaki sütun ortanca, kesikli çizgi ortalama. */
function Maas({ s, set }) {
  const { top } = s; const list = [20, 24, 30, 36, top]; const mean = (110 + top) / 5; const base = 226; const u = 0.92; const at = (i) => 70 + i * 90; const under = list.filter((v) => v < mean - EPS).length;
  return <>
    <Stage h={262} label={`Ortalama ${say(nice(mean))}, ortanca 30`}>
      <T x={280} y={28} size={18} bold><tspan fill={tone('blue')}>ortalama {say(nice(mean))}</tspan> · <tspan fill={tone('green')}>ortanca 30</tspan></T>
      {list.map((v, i) => <g key={i}><rect x={at(i)} y={base - v * u} width={60} height={v * u} rx="3" fill={i === 2 ? tone('green') : i === 4 ? soft('red', 60) : soft('slate', 46)} /><T x={at(i) + 30} y={base + 12} dy=".7em" size={15} bold color={i === 2 ? 'green' : i === 4 ? 'red' : 'ink'}>{Math.round(v)}</T></g>)}
      <Line from={[44, base]} to={[516, base]} /><Line from={[44, base - mean * u]} to={[516, base - mean * u]} color="blue" dashed width={3} />
    </Stage>
    <Range label="En yüksek maaş (bin lira)" color="red" value={Math.round(top)} min={40} max={190} step={10} onChange={(v) => set({ top: v })} />
    <Live color="blue">{`Ortalama $${Math.round(110 + top)} \\div 5 = ${tex(nice((110 + Math.round(top)) / 5))}$, ortanca 3. sıradaki 30. Beş kişiden ${ek(under, 'si')} ortalamanın altında.`}</Live>
  </>;
}

const BASE = [2, 4, 5, 6, 8];
/** Üstte ilk veriler, altta her verinin c·x + k hâli. */
function Yay({ s, set }) {
  const { k, c } = s; const map = scaleOf(0, 24, 40, 520); const after = BASE.map((v) => c * v + k); const [y1, y2] = [84, 176]; const mean = 5 * c + k; const spread = 6 * c;
  const row = (list, y, color, m) => <g><Line from={[map(0) - 14, y]} to={[map(24) + 14, y]} color="slate" width={2} />{list.map((v, i) => <circle key={i} cx={map(v)} cy={y} r="9" fill={tone(color)} />)}<path d={`M${map(m)},${y + 11}l9,15h-18z`} fill={tone('green')} /></g>;
  return <>
    <Stage h={248} label={`Yeni ortalama ${say(nice(mean))}, açıklık ${say(nice(spread))}`}>
      <T x={280} y={28} size={17} bold><tspan fill={tone('blue')}>önce: ort. 5, açıklık 6</tspan> → <tspan fill={tone('red')}>ort. {say(nice(mean))}, açıklık {say(nice(spread))}</tspan></T>
      {BASE.map((v, i) => <Line key={i} from={[map(v), y1 + 10]} to={[map(after[i]), y2 - 10]} color="slate" dashed width={1.4} />)}
      {row(BASE, y1, 'blue', 5)}{row(after, y2, 'red', mean)}
      <Arrow from={[map(2), y1 - 20]} to={[map(8), y1 - 20]} both color="blue" /><Arrow from={[map(after[0]), y2 + 40]} to={[map(after[4]), y2 + 40]} both color="red" />
    </Stage>
    <Pills label="Çarp" value={c} onChange={(v) => set({ c: v })} options={[[1, '1'], [1.5, '1,5'], [2, '2']]} />
    <Range label="Ekle" color="red" value={Math.round(k)} min={0} max={8} onChange={(v) => set({ k: v })} />
    <Live color="red">{`Yeni ortalama $${tex(nice(c))} \\cdot 5 + ${tex(nice(k))} = ${tex(nice(mean))}$. Yeni açıklık $${tex(nice(c))} \\cdot 6 = ${tex(nice(spread))}$; eklenen sayı açıklığa girmez.`}</Live>
  </>;
}

export default { kiris: Kiris, duzle: Duzle, grup: Grup, maas: Maas, yay: Yay };
