import { Dot, Hop, Line, Live, Pills, Range, Stage, Stepper, Switch, T, Tile, Tools, say, soft, tone, trace } from '../kit.jsx';
import { range, tex } from '../make.js';
import { RATE, RULES, SPOTS, regions, steady, term, terms, web } from '../topics/diziler.js';
import { power } from '../topics/ustel-fonksiyon.js';

const SUB = (k) => `a${String(k).replace(/\d/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[c])}`;
const A = (k) => `a_${k > 9 ? `{${k}}` : k}`;
const par = (v) => (v < 0 ? `(${tex(v)})` : tex(v));

const at = ([x, y]) => [146 + 122 * x, 148 - 122 * y];
/** Çemberdeki noktaların bütün kirişleri daireyi parçalara ayırır; parçalar gerçekten sayılır. */
function Daire({ s, set }) {
  const { n } = s; const parts = regions(n); const { L, X } = web(n); const guess = 2 ** (n - 1); const same = guess === parts.length;
  return <>
    <Stage h={296} label={`${n} nokta: ${L.length} kiriş, ${X.length} kesişim, ${parts.length} parça; tahmin ${guess}`}>
      {parts.map(({ P, odd }, i) => <path key={i} d={`${trace(P.map(at))}Z`} fill={soft(odd ? 'green' : 'olive', odd ? 34 : 12)} />)}
      {L.map(([a, b, last], i) => <Line key={i} from={at(a)} to={at(b)} color="blue" width={last ? 3.4 : 1.8} />)}
      <circle cx={146} cy={148} r={122} fill="none" stroke={tone('navy')} strokeWidth="2.5" />
      {X.map((p, i) => <circle key={i} cx={at(p)[0]} cy={at(p)[1]} r={4} fill={tone('red')} />)}
      {SPOTS.slice(0, n).map((d, i) => <Dot key={d} x={146 + 122 * Math.cos((d * Math.PI) / 180)} y={148 - 122 * Math.sin((d * Math.PI) / 180)} r={8} color={i === n - 1 ? 'blue' : 'navy'} />)}
      {[['kiriş', L.length, 'blue', false], ['kesişim', X.length, 'red', false], ['parça', parts.length, 'green', true], ['tahmin', guess, same ? 'warn' : 'bad', !same]].map(([name, v, color, strong], i) => <g key={name}><T x={312} y={38 + 70 * i} dy=".35em" size={14} bold anchor="start" color={color}>{name}</T><Tile x={430} y={14 + 70 * i} w={110} h={48} rx={12} color={color} strong={strong} size={19} label={v} /></g>)}
    </Stage>
    <Range label="nokta sayısı $n$" value={n} min={1} max={7} onChange={(x) => set({ n: x })} color="blue" />
    <Live color={same ? 'green' : 'bad'}>{`$1 + ${L.length} + ${X.length} = ${parts.length}$: bütün daire, her kiriş ve her kesişim birer parça. Tahmin $2^{${n - 1}} = ${guess}$ ${same ? 'tuttu.' : '**tutmadı**.'}`}</Live>
  </>;
}

const CX = (k) => 26 + 65 * (k - 1);
const U = 6;
const Y0 = 194;
/** Aritmetik dizi sütunları: p. terimin üstüne her adımda bir d eklenir. */
function Merdiven({ s, set }) {
  const { a, d, p, q } = s; const v = (k) => a + (k - 1) * d; const Y = (x) => Y0 - U * x; const base = v(p); const steps = q - p; const up = d > 0; const far = q >= 4;
  return <>
    <Stage h={344} label={`Aritmetik dizi: ilk terim ${a}, fark ${say(d)}; ${p}. terimden ${q}. terime ${steps} adım, ${say(base)} ile ${say(v(q))}`}>
      <Line from={[14, Y0]} to={[546, Y0]} color="slate" width={2} />
      {range(1, 8).map((k) => { const on = k >= p && k <= q; const x = CX(k); const solid = on && up ? base : v(k); return <g key={k}>
        <rect x={x} y={Math.min(Y0, Y(solid))} width={52} height={Math.max(2, Math.abs(U * solid))} rx={3} fill={on ? soft('blue', 55) : soft('slate', 16)} stroke={tone(on ? 'blue' : 'line')} strokeWidth="1.6" />
        {on && d !== 0 && range(1, k - p).map((j) => <rect key={j} x={x} y={Math.min(Y(base + (j - 1) * d), Y(base + j * d))} width={52} height={U * Math.abs(d)} fill={soft(up ? 'green' : 'red', up ? 42 : 14)} stroke={tone(up ? 'green' : 'red')} strokeWidth="1.6" strokeDasharray={up ? undefined : '4 3'} />)}
        <T x={x + 26} y={304} size={12} color="slate">{SUB(k)}</T><T x={x + 26} y={332} size={on ? 15 : 13} bold={on} color={k === q ? (up ? 'green' : d < 0 ? 'red' : 'blue') : on ? 'blue' : 'slate'}>{say(v(k))}</T></g>; })}
      <Line from={[CX(p), Y(base)]} to={[CX(q) + 52, Y(base)]} color="navy" width={2} dashed />
      <T x={up ? (far ? CX(q) + 52 : 14) : (CX(p) + CX(q) + 52) / 2} y={Math.min(Y0, Y(up ? v(far ? q : 3) : base)) - 9} size={15} bold halo anchor={!up ? 'middle' : far ? 'end' : 'start'} color={up ? 'green' : d < 0 ? 'red' : 'slate'}>{`${steps} adım: ${steps} · ${d < 0 ? `(${say(d)})` : d}`}</T>
    </Stage>
    <Range label="ilk terim $a_1$" value={a} min={1} max={6} onChange={(x) => set({ a: x })} color="blue" /><Range label="ortak fark $d$" value={d} min={-2} max={3} onChange={(x) => set({ d: x })} color={d < 0 ? 'red' : 'green'} />
    <Tools><Stepper label="$p$" value={p} min={1} max={q - 1} onChange={(x) => set({ p: x })} /><Stepper label="$q$" value={q} min={p + 1} max={8} onChange={(x) => set({ q: x })} /></Tools>
    <Live color={d < 0 ? 'red' : 'green'}>{`$${A(q)} = ${A(p)} + (${q} - ${p})d = ${base} + ${steps} \\cdot ${par(d)} = ${v(q)}$. ${p}. terimden ${q}. terime **${steps} adım**.`}</Live>
  </>;
}

/** Artan sütunlar ve ters kopyası: her sütun a₁ + aₙ boyunda. */
function Cift({ s, set, go }) {
  const { a, d, n, k, ust } = s; const v = (i) => a + (i - 1) * d; const m = n + 1 - k; const full = v(1) + v(n); const S = (n * full) / 2; const w = 62; const x0 = (560 - w * n) / 2; const X = (i) => x0 + w * (i - 1); const Y = (h) => 252 - 6.5 * h; const mid = (i) => X(i) + w / 2 - 2; const alone = k === m; const [ya, yb] = [Y(v(k)) - 6, Y(v(m)) - 6]; const yc = Math.min(ya, yb) - 60; const seat = ust > 0.98;
  return <>
    <Stage h={318} label={`${n} sütun, ilki ${v(1)}, sonuncusu ${v(n)}; ${seat ? `ters kopyayla her sütun ${full}, toplam ${S}` : `${k}. ile ${m}. sütunun toplamı ${alone ? v(k) : v(k) + v(m)}`}`}>
      <Line from={[x0 - 14, 252]} to={[x0 + w * n + 10, 252]} color="slate" width={2} />
      {range(1, n).map((i) => { const on = i === k || i === m; return <g key={i}><rect x={X(i)} y={Y(v(i))} width={w - 4} height={6.5 * v(i)} rx={3} fill={soft('blue', on ? 70 : 28)} stroke={tone('blue')} strokeWidth={on ? 2.6 : 1.6} /><T x={mid(i)} y={278} size={12} color="slate">{SUB(i)}</T><T x={mid(i)} y={306} size={on ? 16 : 13} bold={on} color={on ? 'blue' : 'slate'}>{v(i)}</T></g>; })}
      {ust > 0.02 && range(1, n).map((i) => <rect key={i} x={X(i)} y={Y(v(i)) - 6.5 * v(n + 1 - i) - 46 * (1 - ust)} width={w - 4} height={6.5 * v(n + 1 - i)} rx={3} fill={soft('warn', i === k || i === m ? 60 : 26)} stroke={tone('warn')} strokeWidth="1.6" opacity={ust} />)}
      {seat ? <><Line from={[x0, Y(full)]} to={[x0 + w * n - 4, Y(full)]} color="green" width={4} /><T x={280} y={Y(full) - 12} size={16} bold halo color="green">{`her sütun ${full}`}</T></>
        : ust < 0.02 && (alone ? <T x={mid(k)} y={ya - 6} size={15} bold halo color="blue">tek kaldı</T> : <><path d={`M${mid(k)},${ya}Q${(mid(k) + mid(m)) / 2},${yc} ${mid(m)},${yb}`} fill="none" stroke={tone('green')} strokeWidth="2.6" strokeLinecap="round" /><T x={(mid(k) + mid(m)) / 2} y={(ya + yb) / 4 + yc / 2 - 9} size={16} bold halo color="green">{`${v(k)} + ${v(m)} = ${v(k) + v(m)}`}</T></>)}
    </Stage>
    <Tools><Switch label="ters kopyayı koy" checked={ust > 0.5} onChange={(x) => go({ ...s, ust: x ? 1 : 0 }, 900)} /><Stepper label="sütun" value={n} min={3} max={8} onChange={(x) => set({ n: x, k: Math.min(k, Math.ceil(x / 2)) })} /><Stepper label="$a_1$" value={a} min={1} max={5} onChange={(x) => set({ a: x })} /><Stepper label="$d$" value={d} min={0} max={3} onChange={(x) => set({ d: x })} /></Tools>
    <Range label="baştan kaçıncı?" value={k} min={1} max={Math.ceil(n / 2)} onChange={(x) => set({ k: x })} color="blue" />
    <Live color="green">{seat ? `Dikdörtgen $${n} \\cdot ${full} = ${n * full}$. Mavi, bunun yarısı: $S_${n} = ${S}$.` : alone ? `Ortadaki tek kaldı: $a_${k} = ${v(k)}$. Bu, ortalama: $S_${n} = ${n} \\cdot ${v(k)} = ${S}$.` : `$a_${k} + a_${m} = ${v(k)} + ${v(m)} = ${full}$. ${k === 1 ? 'İlk ile son.' : `$a_1 + a_${n}$ ile aynı.`}`}</Live>
  </>;
}

const KX = (k) => 5 + 79 * (k - 1);
/** Geometrik dizi: üstte boylar, altta terimler ve p'den q'ya çarpışlar. */
function Katla({ s, set }) {
  const { a, r, p, q } = s; const R = RATE[r]; const L = range(1, 7).map((k) => term(a, r, k)); const size = (x) => Math.abs(x.n / x.d); const top = Math.max(...L.map(size)); const neg = R.n < 0; const [y0, h] = neg ? [72, 60] : [132, 118]; const steps = q - p; const [vp, vq] = [L[p - 1], L[q - 1]]; const pw = power(R, steps);
  return <>
    <Stage h={284} label={`Geometrik dizi: ilk terim ${a}, ortak çarpan ${say(R)}; ${p}. terim ${say(vp)}, ${q}. terim ${say(vq)}, arada ${steps} çarpış`}>
      <Line from={[5, y0]} to={[555, y0]} color="slate" width={2} />
      {L.map((x, i) => { const k = i + 1; const on = k >= p && k <= q; const H = Math.max(2, (h * size(x)) / top); const color = k === p ? 'blue' : k === q ? 'green' : on ? 'purple' : 'slate'; return <g key={k}><rect x={KX(k) + 12} y={x.n < 0 ? y0 : y0 - H} width={50} height={H} rx={3} fill={soft(color, on ? 45 : 20)} stroke={tone(color)} strokeWidth="1.6" /><Tile x={KX(k)} y={208} w={74} h={42} color={color} strong={k === p || k === q} size={14} label={say(x)} /><T x={KX(k) + 37} y={274} size={12} color="slate">{SUB(k)}</T></g>; })}
      {range(p, q - 1).map((k) => <Hop key={k} from={KX(k) + 37} to={KX(k + 1) + 37} y={202} up={20} color="purple" size={13} label={`×${neg ? `(${say(R)})` : say(R)}`} />)}
    </Stage>
    <Pills label="$r$" value={r} onChange={(x) => set({ r: x })} options={RATE.map((x, i) => [i, `$${tex(x)}$`])} /><Pills label="$a_1$" value={a} onChange={(x) => set({ a: x })} options={[1, 2, 3].map((x) => [x, `$${x}$`])} />
    <Tools><Stepper label="$p$" value={p} min={1} max={q - 1} onChange={(x) => set({ p: x })} /><Stepper label="$q$" value={q} min={p + 1} max={7} onChange={(x) => set({ q: x })} /></Tools>
    <Live color="purple">{`${steps} çarpış: $\\dfrac{a_${q}}{a_${p}} = r^${steps} = ${tex(pw)}$. $a_${q} = ${tex(vp)} \\cdot ${pw.n < 0 ? `\\left(${tex(pw)}\\right)` : tex(pw)} = ${tex(vq)}$.`}</Live>
  </>;
}

const JX = (j) => 78 + 68 * j;
/** S ve rS satırları: bir kaydırınca ortadakiler alt alta gelir, çıkarınca uçlar kalır. */
function Kaydir({ s, set, go }) {
  const { r, n, kay, sil } = s; const top = range(1, n).map((j) => r ** j); const low = range(0, n - 1).map((j) => r ** j); const S = low.reduce((x, y) => x + y, 0); const done = kay === 1 && sil; const Row = ({ y, list, x, end, color }) => list.map((v, j) => { const keep = j === end; const gone = done && !keep; return <g key={j}><Tile x={x(j)} y={y} w={62} h={46} color={gone ? 'slate' : color} strong={done && keep} opacity={gone ? 0.35 : 1} size={16} label={v} />{gone && <Line from={[x(j) + 8, y + 38]} to={[x(j) + 54, y + 8]} color="bad" width={3} />}</g>; });
  return <>
    <Stage h={226} label={`Üst satır ${r}S: ${top.join(', ')}; alt satır S: ${low.join(', ')}${done ? `; kalan ${r ** n} ve 1` : ''}`}>
      <T x={12} y={45} dy=".35em" size={18} bold anchor="start" color="purple">{`${r}S`}</T><T x={12} y={117} dy=".35em" size={18} bold anchor="start" color="blue">S</T>
      <Row y={22} list={top} x={(j) => JX(j + kay)} end={n - 1} color="purple" /><Row y={94} list={low} x={(j) => JX(j)} end={0} color="blue" />
      <T x={280} y={196} size={18} bold color={done ? 'green' : 'slate'}>{done ? `${r}S − S = ${r ** n} − 1` : kay === 1 ? 'aynı sayılar alt alta' : 'aynı sayılar çapraz duruyor'}</T>
    </Stage>
    <Pills label="$r$" value={r} onChange={(x) => set({ r: x })} options={[2, 3, 4].map((x) => [x, `$${x}$`])} />
    <Tools><Stepper label="terim sayısı $n$" value={n} min={3} max={6} onChange={(x) => set({ n: x })} /><Switch label="üst satırı kaydır" checked={kay > 0.5} onChange={(x) => go({ ...s, kay: x ? 1 : 0, sil: false }, 800)} /><Switch label="aynıları sil" checked={sil} onChange={(x) => (kay === 1 ? set({ sil: x }) : go({ ...s, kay: 1, sil: x }, 800))} /></Tools>
    <Live color={done ? 'green' : 'purple'}>{done ? `$${r}S - S = ${r ** n} - 1$${r > 2 ? `, $${r - 1}S = ${r ** n - 1}$` : ''}, $S = ${S}$.` : `$S = ${low.join(' + ')}$. Her terimi ${r} ile çarpınca bir sonraki terim çıkıyor.`}</Live>
  </>;
}

/** Terimler w uzunluğunda dört satıra dizilir; hep aynı sayının geldiği sütun yeşildir. */
function Satir({ s, set }) {
  const { k, w } = s; const t = terms(k, 4 * w); const same = steady(k, w); const all = same.length === w; const cw = Math.min(70, 532 / w); const x0 = (560 - cw * w) / 2; const rest = 100 % w; const v = terms(k, 100)[99];
  return <>
    <Stage h={246} label={`Terimler ${w} uzunluğunda satırlarda; ${same.length} sütunda hep aynı sayı var`}>
      {range(0, w - 1).map((c) => <T key={c} x={x0 + cw * (c + 0.5)} y={22} size={12} bold={same.includes(c)} color={same.includes(c) ? 'green' : 'slate'}>{`${c + 1}.`}</T>)}
      {t.map((x, i) => { const c = i % w; const on = same.includes(c); return <Tile key={i} x={x0 + cw * c + 2} y={34 + 52 * Math.floor(i / w)} w={cw - 4} h={46} color={on ? 'green' : 'slate'} strong={on} size={15} label={say(x)} />; })}
    </Stage>
    <Pills label="kural" value={k} onChange={(x) => set({ k: x })} options={RULES.map((x, i) => [i, x.name])} />
    <Range label="satır uzunluğu" value={w} min={2} max={8} onChange={(x) => set({ w: x })} color="green" />
    <Live color={all ? 'green' : 'warn'}>{all ? `Dizi ${w} terimde bir başa dönüyor. $100 = ${Math.floor(100 / w)} \\cdot ${w}${rest ? ` + ${rest}` : ''}$: $a_{100}$, ${rest || w}. sütunda: **${say(v)}**.` : same.length ? `${same.length} sütun yeşil, ${w - same.length} sütun değil.` : k === 2 ? `Hiçbir sütun yeşil değil. Bu dizi hep artıyor; hangi satırı seçersen seç tekrar etmez.` : `Hiçbir sütun yeşil değil. Satırı değiştir.`}</Live>
  </>;
}

export default { daire: Daire, merdiven: Merdiven, cift: Cift, katla: Katla, kaydir: Kaydir, satir: Satir };
