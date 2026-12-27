import { Line, Live, Range, Stage, Stepper, T, Tile, Tools, tone } from '../kit.jsx';
import { range, say, tex } from '../make.js';

const nice = (v) => Number(v.toFixed(2));

/** Alış mavi; satış = alış + kâr ya da − zarar. */
function Fiyat({ s, set }) {
  const { alis, k } = s; const diff = (alis * k) / 100; const satis = alis + diff; const u = 0.74; const x0 = 86; const color = diff > 0 ? 'green' : diff < 0 ? 'red' : 'ink';
  return <>
    <Stage h={226} label={`Alış ${alis}, satış ${say(satis)} lira`}>
      <T x={280} y={30} size={17} bold>{alis} · {say(nice(1 + k / 100))} = {say(satis)}</T>
      <T x={76} y={74} dy=".35em" size={16} bold anchor="end">Alış</T><Tile x={x0} y={50} w={alis * u} h={48} color="blue" label={alis} size={17} />
      <T x={76} y={142} dy=".35em" size={16} bold anchor="end">Satış</T><Tile x={x0} y={118} w={Math.min(alis, satis) * u} h={48} color="blue" label={say(satis)} size={17} />
      {diff > 0 && <Tile x={x0 + alis * u} y={118} w={diff * u} h={48} color="green" strong />}{diff < 0 && <Tile x={x0 + satis * u} y={118} w={-diff * u} h={48} color="red" dashed />}
      <T x={280} y={206} size={16} bold color={color}>{diff ? `${say(Math.abs(diff))} lira: alışın %${Math.abs(k)} · satışın ${nice((100 * Math.abs(diff)) / satis) === (100 * Math.abs(diff)) / satis ? '' : '≈ '}%${say(nice((100 * Math.abs(diff)) / satis))}` : 'ne kâr ne zarar'}</T>
    </Stage>
    <Range label="Alış (lira)" color="blue" value={alis} min={100} max={400} step={20} onChange={(v) => set({ alis: v })} />
    <Range label="Kâr (+) ya da zarar (−) yüzdesi" color={diff < 0 ? 'red' : 'green'} value={k} min={-50} max={50} step={5} onChange={(v) => set({ k: v })} />
    <Live color={diff ? color : 'navy'}>{diff ? `Alışın $\\dfrac{${Math.abs(k)}}{100}$ kadarı: $${alis} \\cdot ${tex(Math.abs(k) / 100)} = ${tex(Math.abs(diff))}$ lira ${diff > 0 ? 'kâr' : 'zarar'}. Satış, alışın %${100 + k} kadarı: $${tex(satis)}$.` : `Satış alışa eşit: $${alis}$ lira.`}</Live>
  </>;
}

/** Zincir: alış 100, etiket, indirimli satış. Kesikli çizgi alış. */
function Etiket({ s, set }) {
  const { e, i } = s; const tag = 100 + e; const off = (tag * i) / 100; const sale = tag - off; const net = sale - 100; const u = 1.72; const x0 = 100; const line = x0 + 100 * u;
  const name = (y, text) => <T x={90} y={y + 22} dy=".35em" size={16} bold anchor="end">{text}</T>;
  return <>
    <Stage h={244} label={`Alış 100, etiket ${tag}, satış ${say(sale)}`}>
      <T x={280} y={28} size={17} bold>100 · {say(nice(1 + e / 100))} · {say(nice(1 - i / 100))} = {say(nice(sale))}</T>
      {name(48, 'Alış')}<Tile x={x0} y={48} w={100 * u} h={44} color="blue" label="100" size={17} />
      {name(110, 'Etiket')}<Tile x={x0} y={110} w={100 * u} h={44} color="blue" />{e > 0 && <Tile x={line} y={110} w={e * u} h={44} color="warn" strong />}<T x={x0 + tag * u + 10} y={132} dy=".35em" size={17} bold anchor="start">{tag}</T>
      {name(172, 'Satış')}<Tile x={x0} y={172} w={Math.min(100, sale) * u} h={44} color="blue" />{net > 0 && <Tile x={line} y={172} w={net * u} h={44} color="green" strong />}
      {i > 0 && <Tile x={x0 + sale * u} y={172} w={off * u} h={44} color="slate" dashed />}<T x={x0 + tag * u + 10} y={194} dy=".35em" size={17} bold anchor="start" color={net > 0 ? 'green' : net < 0 ? 'red' : 'ink'}>{say(nice(sale))}</T>
      <Line from={[line, 40]} to={[line, 232]} dashed color="navy" width={1.8} />
    </Stage>
    <Range label="Etiket, alıştan ne kadar fazla? (%)" color="warn" value={e} min={0} max={100} step={5} onChange={(v) => set({ e: v })} />
    <Range label="Etikete indirim (%)" value={i} min={0} max={60} step={5} onChange={(v) => set({ i: v })} />
    <Live color={net > 0.001 ? 'green' : net < -0.001 ? 'red' : 'navy'}>{`${i ? `İndirim etiketten: $${tag} \\cdot ${tex(i / 100)} = ${tex(nice(off))}$ lira.` : 'Henüz indirim yok.'} Satış $${tex(nice(sale))}$, alış 100: ${Math.abs(net) < 1e-9 ? 'ne kâr ne zarar.' : `%${say(nice(Math.abs(net)))} ${net > 0 ? 'kâr' : 'zarar'}.`}`}</Live>
  </>;
}

/** Eşit iki para şeridi: n satış parçası, m alış parçası. */
function Takas({ s, set }) {
  const { n, m } = s; const W = 500; const x0 = 30; const a = W / m; const b = W / n; const up = m > n; const rate = (100 * (m - n)) / n; const c = up ? 'green' : 'red';
  const strip = (y, count, color) => range(0, count - 1).map((i) => <Tile key={`${y}${i}`} x={x0 + (i * W) / count + 1.5} y={y} w={W / count - 3} h={42} rx={4} color={color} strong={color === 'warn'} />);
  return <>
    <Stage h={258} label={`${n} ürünün satışı ${m} ürünün alışına eşit`}>
      <T x={x0} y={24} size={16} bold anchor="start" color="warn">{n} ürünün satışı</T>{strip(34, n, 'warn')}
      <T x={x0} y={106} size={16} bold anchor="start" color="blue">{m} ürünün alışı (aynı para)</T>{strip(116, m, 'blue')}
      <T x={x0} y={188} size={16} bold anchor="start">1 ürün: satış {m}, alış {n}</T>
      <Tile x={x0} y={200} w={Math.min(a, b) - 1} h={42} rx={4} color="blue" />{m !== n && <Tile x={x0 + Math.min(a, b)} y={200} w={Math.abs(b - a)} h={42} rx={4} color={c} strong={up} dashed={!up} />}
      <T x={x0 + Math.max(a, b) + 14} y={221} dy=".35em" size={18} bold anchor="start" color={m === n ? 'ink' : c}>{m === n ? 'eşit' : `${Number.isInteger(nice(rate)) || nice(rate) === rate ? '' : '≈ '}%${say(Math.abs(nice(rate)))} ${up ? 'kâr' : 'zarar'}`}</T>
    </Stage>
    <Tools><Stepper label="Satılan" color="warn" value={n} min={2} max={10} onChange={(v) => set({ n: v })} /><Stepper label="Alınan" color="blue" value={m} min={2} max={10} onChange={(v) => set({ m: v })} /></Tools>
    <Live color={m === n ? 'navy' : c}>{m === n ? 'Satış alışa eşit: ne kâr ne zarar.' : `Alışa $${n}$ de: $${m}$ ürün $${n * m}$ lira. Bu para $${n}$ ürünün satışı, tanesi $${m}$ lira. $\\dfrac{${Math.abs(m - n)}}{${n}}$ ${up ? 'kâr' : 'zarar'}.`}</Live>
  </>;
}

/** 10 kalem: alış çizgisinin üstü kâr, altı zarar. */
function Sepet({ s, set }) {
  const { x, u, d } = s; const h = 9.6; const base = 238; const cw = 49; const x0 = 35; const line = base - 10 * h; const net = x * u - (10 - x) * d; const color = net > 0 ? 'green' : net < 0 ? 'red' : 'navy';
  return <>
    <Stage h={252} label={`${x} kalem ${u} lira kârla, ${10 - x} kalem ${d} lira zararla: toplam ${net} lira`}>
      <T x={280} y={30} size={18} bold><tspan fill={tone('green')}>{x} · {u}</tspan> − <tspan fill={tone('red')}>{10 - x} · {d}</tspan> = <tspan fill={tone(color)}>{say(net)} lira</tspan></T>
      {range(0, 9).map((i) => { const good = i < x; const at = x0 + i * cw; return <g key={i} className="mx-tap" onClick={() => set({ x: good ? i : i + 1 })}>
        <rect x={at} y={50} width={cw} height={base - 50} fill="transparent" />
        <Tile x={at + 2} y={good ? line : line + d * h} w={cw - 4} h={good ? 10 * h : (10 - d) * h} rx={3} color="blue" />
        {good && u > 0 && <Tile x={at + 2} y={line - u * h} w={cw - 4} h={u * h - 2} rx={3} color="green" strong label={u >= 3 ? `+${u}` : ''} size={14} />}
        {!good && d > 0 && <Tile x={at + 2} y={line + 1} w={cw - 4} h={d * h - 2} rx={3} color="red" dashed label={d >= 3 ? `−${d}` : ''} size={14} />}</g>; })}
      <Line from={[x0 - 8, line]} to={[x0 + 10 * cw + 8, line]} color="navy" width={2.4} />
    </Stage>
    <Range label="Kârla satılan kalem" color="green" value={x} min={0} max={10} onChange={(v) => set({ x: v })} />
    <Tools><Stepper label="Tanesi kâr" color="green" value={u} min={0} max={8} onChange={(v) => set({ u: v })} /><Stepper label="Tanesi zarar" color="red" value={d} min={0} max={8} onChange={(v) => set({ d: v })} /></Tools>
    <Live color={color}>{`Alış $10 \\cdot 10 = 100$ lira. Kazanç $${x * u}$, kayıp $${(10 - x) * d}$. ${net === 0 ? 'Birbirini götürdü.' : `Toplam ${Math.abs(net)} lira ${net > 0 ? 'kâr' : 'zarar'}: 100 liranın %${Math.abs(net)} kadarı.`}`}</Live>
  </>;
}

export default { fiyat: Fiyat, etiket: Etiket, takas: Takas, sepet: Sepet };
