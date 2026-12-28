import { Act, Axis, Card, Dot, Hop, Line, Live, Move, Pills, Range, Span, Stage, Stepper, Switch, T, Tile, Tools, scaleOf, soft, tone } from '../kit.jsx';
import { ek, range, say } from '../make.js';

const UP = { '-': '⁻', '+': '⁺', x: 'ˣ', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
/** Üst simge: sup(-3) → ⁻³ */
const sup = (v) => [...String(v)].map((c) => UP[c]).join('');
const frac = (b, n) => (n < 0 ? `1/${b ** -n}` : String(b ** n));

/** Kuvvetler merdiveni: sağa × taban, sola ÷ taban; altta sonucun resmi. */
function Merdiven({ s, set }) {
  const { b, n } = s; const steps = range(-3, b === 2 ? 4 : 3); const w = 540 / steps.length; const count = b ** Math.abs(n); const cols = n < 0 ? (b === 2 ? (count > 4 ? 4 : 2) : count > 9 ? 9 : 3) : b === 2 ? 8 : 9; const rows = Math.ceil(count / cols); const side = 132;
  return <>
    <Stage h={330} label={`${b} üssü ${n} = ${frac(b, n)}`}>
      <T x={20} y={26} size={15} bold anchor="start" color="red">← ÷{b}</T><T x={540} y={26} size={15} bold anchor="end" color="green">×{b} →</T>
      {steps.map((k, i) => <g key={k} className="mx-tap" onClick={() => set({ n: k })}>
        <Tile x={10 + i * w + 3} y={44} w={w - 6} h={46} color={k < 0 ? 'red' : k ? 'green' : 'navy'} strong={k === n} label={`${b}${sup(k)}`} size={16} />
        <T x={10 + i * w + w / 2} y={118} size={13} bold={k === n}>{frac(b, k)}</T>
      </g>)}
      {n >= 0 ? <>
        {range(0, count - 1).map((i) => <rect key={i} x={280 - (Math.min(count, cols) * 38) / 2 + (i % cols) * 38} y={160 + Math.floor(i / cols) * 38} width="32" height="32" rx="4" fill={soft('green', 55)} stroke={tone('green')} strokeWidth="1.8" />)}
        <T x={280} y={312} size={14} bold color="green">{count} tane 1</T>
      </> : <>
        <rect x={280 - side / 2} y={150} width={side} height={side} fill="var(--surface)" stroke={tone('ink')} strokeWidth="2.4" />
        <rect x={280 - side / 2} y={150} width={side / cols} height={side / rows} fill={tone('red')} />
        {range(1, cols - 1).map((i) => <Line key={`c${i}`} from={[280 - side / 2 + (i * side) / cols, 150]} to={[280 - side / 2 + (i * side) / cols, 150 + side]} color="slate" width={1.4} />)}
        {range(1, rows - 1).map((i) => <Line key={`r${i}`} from={[280 - side / 2, 150 + (i * side) / rows]} to={[280 + side / 2, 150 + (i * side) / rows]} color="slate" width={1.4} />)}
        <T x={280} y={316} size={14} bold color="red">1 bütünün 1/{count} parçası</T>
      </>}
    </Stage>
    <Range label="Üs" color={n < 0 ? 'red' : 'green'} value={n} min={-3} max={b === 2 ? 4 : 3} onChange={(v) => set({ n: v })} />
    <Pills label="Taban" value={b} onChange={(v) => set({ b: v, n: Math.min(n, v === 2 ? 4 : 3) })} options={[2, 3]} />
    <Live color={n < 0 ? 'red' : 'green'}>{n === 0 ? `$${b}^{0} = 1$. 1’i hiç çarpmadık, hiç bölmedik.` : n > 0 ? `$${b}^{${n}} = ${range(1, n).map(() => b).join(' \\cdot ')} = ${count}$. 1’i ${n} kez ${b} ile çarptık.` : `$${b}^{${n}} = \\dfrac{1}{${b}^{${-n}}} = \\dfrac{1}{${count}}$. 1’i ${-n} kez ${ek(b, 'e')} böldük.`}</Live>
  </>;
}

/** (−2)ⁿ her çarpışta karşıya geçer; −2ⁿ yalnız sonda bir kez geçer. */
function Isaret({ s, set }) {
  const { n, par } = s; const map = scaleOf(-18, 18, 34, 526); const y = 214; const path = par ? range(0, n).map((k) => (-2) ** k) : [...range(0, n).map((k) => 2 ** k), -(2 ** n)]; const v = path.at(-1);
  const text = par ? range(1, n).map(() => '(−2)').join(' · ') : `−(${range(1, n).map(() => 2).join(' · ')})`;
  return <>
    <Stage h={290} label={`${par ? 'eksi iki, parantezli' : 'eksi, iki'} üssü ${n} = ${v}`}>
      <T x={280} y={34} size={18} bold color={v > 0 ? 'green' : 'red'}>{text} = {say(v)}</T>
      <Axis map={map} min={-16} max={16} step={4} y={y} />
      {path.slice(1).map((to, i) => { const from = path[i]; const flip = !par && i === n; return <Hop key={`${par}${i}`} from={map(from)} to={map(to)} y={y - 8} up={18 + Math.abs(to - from) * 2.1} color={flip ? 'red' : to > 0 ? 'green' : 'red'} width={i === path.length - 2 ? 3.4 : 1.8} />; })}
      {path.map((p, i) => <circle key={`${i}${p}`} cx={map(p)} cy={y} r={i === path.length - 1 ? 11 : 6} fill={tone(p > 0 ? 'green' : 'red')} />)}
      <T x={map(v)} y={y + 62} size={17} bold color={v > 0 ? 'green' : 'red'}>{say(v)}</T>
    </Stage>
    <Tools><Stepper label="Üs" value={n} min={1} max={4} onChange={(k) => set({ n: k })} /></Tools>
    <Pills label="Yazım" value={par} onChange={(p) => set({ par: p })} options={[[true, '$(-2)^n$'], [false, '$-2^n$']]} />
    <Live color={v > 0 ? 'green' : 'red'}>{par ? `Üs parantezin üstünde: eksi ${n} kez çarpıldı. ${n} ${n % 2 ? 'tek' : 'çift'}, sonuç ${v > 0 ? 'artı' : 'eksi'}.` : `Üs yalnız 2’nin üstünde: $2^{${n}} = ${2 ** n}$. Eksi sonda bir kez geldi: $${v}$.`}</Live>
  </>;
}

/** Üs = çarpan karosu sayısı. */
function Vagon({ s, set }) {
  const { m, n, op } = s; const w = 42; const cut = op === 'bol' ? Math.min(m, n) : 0;
  const row = (count, x, y, color, off = 0) => range(0, count - 1).map((i) => <Tile key={`${color}${y}${i}`} x={x + i * w} y={y} w={w - 5} h={w - 5} color={color} label="a" size={16} opacity={i < off ? 0.25 : 1} dashed={i < off} />);
  const wide = (count) => 280 - (count * w) / 2; const left = op === 'bol' ? wide(Math.max(m, n)) : 0;
  const text = op === 'carp' ? `a${sup(m)} · a${sup(n)} = a${sup(m + n)}` : op === 'us' ? `(a${sup(m)})${sup(n)} = a${sup(m * n)}` : `a${sup(m)} ÷ a${sup(n)} = a${sup(m - n)}`;
  return <>
    <Stage h={290} label={text}>
      <T x={280} y={38} size={20} bold>{text}</T>
      {op === 'carp' && <>{row(m, wide(m + n), 130, 'blue')}{row(n, wide(m + n) + m * w, 130, 'red')}<Line from={[wide(m + n), 188]} to={[wide(m + n) + m * w - 5, 188]} color="blue" width={4} /><Line from={[wide(m + n) + m * w, 188]} to={[wide(m + n) + (m + n) * w - 5, 188]} color="red" width={4} /></>}
      {op === 'bol' && <>{row(m, left, 88, 'blue', cut)}<Line from={[left - 12, 144]} to={[left + Math.max(m, n) * w + 7, 144]} width={3} />{row(n, left, 162, 'red', cut)}</>}
      {op === 'us' && range(0, n - 1).map((r) => <g key={r}>{row(m, wide(m), 74 + r * (w + 6), 'purple')}</g>)}
    </Stage>
    <Pills label="İşlem" value={op} onChange={(v) => set({ op: v })} options={[['carp', 'Çarp'], ['bol', 'Böl'], ['us', 'Kuvvetin kuvveti']]} />
    <Tools><Stepper label="$m$" color="blue" value={m} min={1} max={6} onChange={(v) => set({ m: v })} /><Stepper label="$n$" color="red" value={n} min={1} max={4} onChange={(v) => set({ n: v })} /></Tools>
    <Live>{op === 'carp' ? `${m} karo ile ${n} karo yan yana: $${m} + ${n} = ${m + n}$.` : op === 'us' ? `${m} karoluk sıradan ${n} tane: $${m} \\cdot ${n} = ${m * n}$.` : m === n ? 'Hepsi birbirini götürdü: $a^0 = 1$.' : `${cut} çift birbirini götürdü. ${m > n ? 'Üstte' : 'Altta'} ${Math.abs(m - n)} karo kaldı: $a^{${m - n}}$.`}</Live>
  </>;
}

/** Üç terim, hepsi en küçük kuvvet kutusuyla sayılır. */
function Kutular({ s, set }) {
  const { b, p, q, r } = s; const list = [[p, 'blue'], [q, 'red'], [r, 'green']]; const total = b ** p + b ** q + b ** r; const max = b === 2 ? 3 : 2; const w = 46; let up = 0; let t = total; while (t % b === 0) { t /= b; up += 1; }
  return <>
    <Stage h={262} label={`Toplam ${total} kutu`}>
      {list.map(([k, color], i) => <g key={color}>
        <T x={104} y={64 + i * 62} size={17} anchor="end" bold color={color}>{b}{sup(k ? `x+${k}` : 'x')}</T>
        {range(0, b ** k - 1).map((j) => <Tile key={j} x={122 + j * w} y={36 + i * 62} w={w - 6} h={42} color={color} label={`${b}ˣ`} size={13} />)}
      </g>)}
      <Line from={[30, 212]} to={[534, 212]} width={1.8} />
      <T x={280} y={246} size={18} bold color={t === 1 ? 'green' : 'navy'}>{total} · {b}ˣ{t === 1 ? ` = ${b}${sup(`x+${up}`)}` : ''}</T>
    </Stage>
    <Tools><Stepper label="1. terim: x +" color="blue" value={p} min={0} max={max} onChange={(v) => set({ p: v })} /><Stepper label="2. terim: x +" color="red" value={q} min={0} max={max} onChange={(v) => set({ q: v })} /><Stepper label="3. terim: x +" color="green" value={r} min={0} max={max} onChange={(v) => set({ r: v })} /></Tools>
    <Pills label="Taban" value={b} onChange={(v) => set({ b: v, p: Math.min(p, v === 2 ? 3 : 2), q: Math.min(q, v === 2 ? 3 : 2), r: Math.min(r, v === 2 ? 3 : 2) })} options={[2, 3]} />
    <Live color={t === 1 ? 'green' : 'navy'}>{`$${b}^x \\cdot (${b ** p} + ${b ** q} + ${b ** r}) = ${total} \\cdot ${b}^x$${t === 1 ? `. ${total}, ${ek(b, 'in')} kuvveti: tek kuvvete toplandı.` : '.'}`}</Live>
  </>;
}

/** 64 karelik göl; her gün kaplı alan iki katına çıkar. */
function Gol({ s, set }) {
  const { g } = s; const now = 2 ** g; const before = g ? now / 2 : 0; const c = 27; const part = 64 / now;
  return <>
    <Stage h={270} label={`${g}. gün ${now} kare kaplı`}>
      {range(0, 63).map((i) => { const x = 24 + (i % 8) * c; const y = 30 + Math.floor(i / 8) * c; return <rect key={i} x={x} y={y} width={c - 2} height={c - 2} rx="5" fill={i < before ? soft('green', 45) : i < now ? tone('green') : soft('cyan', 16)} stroke={tone(i < now ? 'green' : 'cyan')} strokeWidth="1.2" />; })}
      {range(0, 6).map((d) => { const h = 2 ** d * 3; return <g key={d} className="mx-tap" onClick={() => set({ g: d })}><rect x={286 + d * 37} y={226 - h} width="27" height={h} rx="3" fill={d === g ? tone('green') : soft('green', 34)} stroke={tone('green')} strokeWidth="1.4" /><T x={299.5 + d * 37} y={252} size={13} bold={d === g}>{d}</T></g>; })}
      <Line from={[280, 226]} to={[544, 226]} width={1.8} />
    </Stage>
    <Range label="Gün" color="green" value={g} min={0} max={6} onChange={(v) => set({ g: v })} />
    <Live color="green">{`${g}. gün: $2^{${g}} = ${now}$ kare, gölün ${now === 64 ? 'tamamı' : `$\\dfrac{1}{${part}}$’${ek(part, 'si').split('’')[1]}`}.${g ? ` Koyu ${before} kare bugün eklendi.` : ''}`}</Live>
  </>;
}

// ---------- Soru tiplerinin filmleri ----------
const f = (n, d) => `\\dfrac{${n}}{${d}}`;
const Cross = ({ x, y, w = 30, h = 26 }) => <Line from={[x - w / 2, y + h / 2]} to={[x + w / 2, y - h / 2]} color="bad" width={2.8} />;

/** Eksiler ikişer eşleşir; parantezsiz eksi tek kalır; eksi üs çarpanları paydaya indirir. */
function Esler({ s, set }) {
  const { n, m } = s; const big = 3 ** n; const w = 80; const x0 = 280 - (n * w) / 2; const pairs = Math.floor(n / 2); const odd = n % 2 === 1; const minus = m === 'dis' || (m === 'ic' && odd); const out = m === 'alt' ? `1/${big}` : `${minus ? '−' : ''}${big}`;
  return <>
    <Stage h={226} label={`${m === 'ic' ? '(−3)' : m === 'dis' ? '−3' : '3'} üssü ${m === 'alt' ? -n : n} = ${out}`}>
      {m === 'alt' && <><T x={280} y={56} size={26} bold color="blue">1</T><Line from={[x0 - 6, 74]} to={[x0 + n * w - 2, 74]} width={3} /></>}
      {m === 'dis' && <><T x={x0 - 26} y={110} size={34} bold color="bad" className="mid">−</T><rect x={x0 - 8} y={74} width={n * w + 8} height={72} rx="12" fill="none" stroke={tone('slate')} strokeWidth="1.8" strokeDasharray="6 5" /></>}
      {range(0, n - 1).map((i) => { const open = m === 'ic' && odd && i === n - 1; return <Tile key={i} x={x0 + i * w} y={84} w={w - 8} h={52} rx={10} color={m === 'ic' ? (open ? 'bad' : 'green') : m === 'dis' ? 'blue' : 'purple'} strong={open} label={m === 'ic' ? '−3' : '3'} size={20} />; })}
      {m === 'ic' && range(0, pairs - 1).map((i) => { const [a, b] = [x0 + 2 * i * w + 36, x0 + (2 * i + 1) * w + 36]; return <g key={i}><path d={`M${a},80Q${(a + b) / 2},36 ${b},80`} fill="none" stroke={tone('green')} strokeWidth="2.6" /><T x={(a + b) / 2} y={44} size={18} bold color="green">+</T></g>; })}
      {m === 'ic' && odd && <T x={x0 + (n - 1) * w + 36} y={70} size={14} bold color="bad">açıkta</T>}
      <T x={280} y={196} size={21} bold color={minus ? 'bad' : 'green'}>{m === 'ic' ? '(−3)' : m === 'dis' ? '−3' : '3'}{sup(m === 'alt' ? -n : n)} = {out}</T>
    </Stage>
    <Pills label="yazım" value={m} onChange={(v) => set({ m: v })} options={[['ic', '$(-3)^n$'], ['dis', '$-3^n$'], ['alt', '$3^{-n}$']]} />
    <Tools><Stepper label="$n$" value={n} min={1} max={5} onChange={(v) => set({ n: v })} /></Tools>
    <Live color={minus ? 'bad' : 'green'}>{m === 'ic' ? `${n} eksi: ${pairs ? `${pairs} çift ${odd ? 've açıkta bir tane' : 'tam eşleşti'}` : 'eşi yok, açıkta'}. $(-3)^{${n}} = ${minus ? '-' : ''}${big}$.` : m === 'dis' ? `Üs yalnız 3’ün üstünde, eksi çerçevenin dışında: $-3^{${n}} = -${big}$.` : `Çarpanlar paydaya indi, işaret değişmedi: $3^{-${n}} = ${f(1, big)}$.`}</Live>
  </>;
}

const DIL = [[3, '9² · 3³', '27²', [2, 2, 1, 1, 1], [3, 3]], [2, '4³ · 8', '2⁵', [2, 2, 2, 3], [1, 1, 1, 1, 1]], [5, '25² · 5', '125', [2, 2, 1], [3]]];
/** Farklı tabanlar aynı asalın bloklarına açılır; üstteki ve alttaki eşler gider. */
function Dil({ s, set }) {
  const { i, m } = s; const [b, top, low, U, D] = DIL[i]; const c = 48; const [p, q] = [U, D].map((l) => l.reduce((t, v) => t + v, 0)); const x0 = 280 - (Math.max(p, q) * c) / 2; const colors = ['blue', 'green', 'purple'];
  const row = (list, y) => { let at = 0; return list.map((n, k) => { const from = at; at += n; return m === 0 ? <Tile key={k} x={x0 + from * c} y={y} w={n * c - 6} h={46} rx={9} color={colors[n - 1]} label={b ** n} size={18} /> : <g key={k}>{range(0, n - 1).map((j) => <Tile key={j} x={x0 + (from + j) * c} y={y} w={c - 6} h={46} rx={9} color={colors[n - 1]} label={b} size={18} opacity={m === 2 && from + j < q ? 0.3 : 1} />)}{m === 2 && range(0, n - 1).filter((j) => from + j < q).map((j) => <Cross key={j} x={x0 + (from + j) * c + 21} y={y + 23} />)}</g>; }); };
  return <>
    <Stage h={236} label={`${top} bölü ${low} = ${b ** (p - q)}`}>
      <T x={280} y={28} size={17} bold color="slate">{top} : {low}</T>{row(U, 46)}<Line from={[x0 - 8, 106]} to={[x0 + Math.max(p, q) * c + 2, 106]} width={3} />{row(D, 120)}
      <T x={280} y={212} size={18} bold color={m === 2 ? 'green' : 'slate'}>{m === 0 ? 'tabanlar farklı dilde' : m === 1 ? `üstte ${p}, altta ${q} tane ${b}` : `${b}${sup(`${p}-${q}`)} = ${p - q === 1 ? b : `${b}${sup(p - q)} = ${b ** (p - q)}`}`}</T>
    </Stage>
    <Pills label="işlem" value={i} onChange={(v) => set({ i: v, m: 0 })} options={DIL.map(([, a, d], j) => [j, `${a} : ${d}`])} />
    <Pills label="adım" value={m} onChange={(v) => set({ m: v })} options={[[0, 'soru'], [1, 'asala indir'], [2, 'eşleri götür']]} />
    <Live color={m === 2 ? 'green' : 'navy'}>{m === 0 ? 'Bu tabanlarla hiçbir üs kuralı çalışmaz; kurallar aynı taban ister.' : m === 1 ? `Hepsi ${ek(b, 'in')} kuvveti: üstte $${b}^{${p}}$, altta $${b}^{${q}}$.` : `$${b}^{${p}} : ${b}^{${q}} = ${b}^{${p} - ${q}} = ${b ** (p - q)}$.`}</Live>
  </>;
}

/** (2^(x+3) + 2^(x+1)) / (2^(x−1) + 2^(x−3)): iki yanda da 5 kutu; sadeleşince kutuların boyu kalır. */
function Kasa({ s, set }) {
  const { m } = s; const [U, D] = [88, 66];
  return <>
    <Stage h={250} label="Üstte 5 büyük kutu, altta 5 küçük kutu; oran 16">
      {m < 2 ? <>
        {m === 0 ? <><Tile x={60} y={24} w={4 * U - 6} h={56} rx={9} color="blue" label={`2${sup('x+3')}`} size={19} /><Tile x={60 + 4 * U} y={24} w={U - 6} h={56} rx={9} color="red" label={`2${sup('x+1')}`} size={17} /></> : range(0, 4).map((i) => <Tile key={i} x={60 + i * U} y={24} w={U - 6} h={56} rx={9} color={i < 4 ? 'blue' : 'red'} label={`2${sup('x+1')}`} size={17} />)}
        <Line from={[48, 104]} to={[512, 104]} width={3} />
        {m === 0 ? <><Tile x={115} y={126} w={4 * D - 6} h={46} rx={9} color="green" label={`2${sup('x-1')}`} size={17} /><Tile x={115 + 4 * D} y={126} w={D - 6} h={46} rx={9} color="purple" label={`2${sup('x-3')}`} size={15} /></> : range(0, 4).map((i) => <Tile key={i} x={115 + i * D} y={126} w={D - 6} h={46} rx={9} color={i < 4 ? 'green' : 'purple'} label={`2${sup('x-3')}`} size={15} />)}
        <T x={280} y={224} size={17} bold color={m ? 'green' : 'slate'}>{m ? '5 kutu : 5 kutu' : 'dört farklı kuvvet'}</T>
      </> : <>
        <Tile x={40} y={40} w={480} h={56} rx={9} color="blue" label={`bir üst kutu: 2${sup('x+1')}`} size={17} />{range(0, 15).map((i) => <Tile key={i} x={40 + i * 30} y={108} w={27} h={46} rx={5} color="green" strong={i === 0} />)}
        <T x={40} y={184} size={15} bold anchor="start" color="green">bir alt kutu: 2{sup('x-3')}</T><T x={280} y={232} size={19} bold color="green">oran 2{sup(4)} = 16</T></>}
    </Stage>
    <Pills label="adım" value={m} onChange={(v) => set({ m: v })} options={[[0, 'soru'], [1, 'kutula'], [2, 'sadeleştir']]} />
    <Live color={m ? 'green' : 'navy'}>{m === 0 ? '$\\dfrac{2^{x+3} + 2^{x+1}}{2^{x-1} + 2^{x-3}}$: toplama var, üsler birleşmez.' : m === 1 ? 'Üstte $4 + 1 = 5$ kutu, altta $4 + 1 = 5$ kutu. Boyları farklı, adetleri aynı.' : '5’ler sadeleşti: $\\dfrac{2^{x+1}}{2^{x-3}} = 2^{4} = 16$.'}</Live>
  </>;
}

/** 9^(x+1) = 27^(x−1): iki yanda kaç tane 3 var? Sayaçlar eşitlenince x bulunur. */
function Denkle({ s, set }) {
  const { x } = s; const c = 28; const [L, R] = [2 * (x + 1), 3 * (x - 1)]; const ok = L === R;
  const row = (y, blocks, size, color) => range(0, blocks - 1).map((k) => <g key={k}><rect x={24 + k * size * c} y={y - 5} width={size * c - 4} height={46} rx="9" fill={soft(color, 10)} stroke={tone(color)} strokeWidth="1.6" />{range(0, size - 1).map((j) => <Tile key={j} x={27 + (k * size + j) * c} y={y} w={c - 7} h={36} rx={5} color={color} label="3" size={13} />)}</g>);
  return <>
    <Stage h={236} label={`x = ${x}: solda ${L}, sağda ${R} tane 3`}>
      <T x={24} y={28} size={16} bold anchor="start" color="blue">9{sup(x + 1)}: {L} tane 3</T>{row(48, x + 1, 2, 'blue')}
      <T x={24} y={126} size={16} bold anchor="start" color="red">27{sup(x - 1)}: {R} tane 3</T>{x > 1 ? row(146, x - 1, 3, 'red') : <T x={24} y={172} size={15} anchor="start" color="slate">hiç çarpılmadı: 1</T>}
      <T x={280} y={222} size={17} bold color={ok ? 'green' : 'warn'}>{ok ? 'sayaçlar eşit' : L > R ? `solda ${L - R} fazla` : `sağda ${R - L} fazla`}</T>
    </Stage>
    <Tools><Stepper label="$x$" value={x} min={1} max={7} onChange={(v) => set({ x: v })} /></Tools>
    <Live color={ok ? 'green' : 'navy'}>{ok ? '$2(x + 1) = 3(x - 1)$ yalnız $x = 5$ iken doğru: iki yan da $3^{12}$.' : `$9^{x+1} = 3^{2(x+1)}$ ve $27^{x-1} = 3^{3(x-1)}$. $x = ${x}$ için sayaçlar ${L} ve ${R}.`}</Live>
  </>;
}

/** 10^(x−1) = 5^(x+1): her 10, bir 5 ile bir 2; ortak 5'ler gidince 2'ler yalnız kalır. */
function Ortak({ s, set }) {
  const { m } = s; const X = (k) => 112 + k * 58; const slots = [0, 1, 3, 4];
  return <>
    <Stage h={256} label="10 üssü x eksi 1 eşittir 5 üssü x artı 1">
      <T x={12} y={58} size={18} bold anchor="start" color="blue" className="mid">10{sup('x-1')}</T><T x={12} y={182} size={18} bold anchor="start" color="red" className="mid">5{sup('x+1')}</T>
      {slots.map((k) => m === 0 ? <Tile key={k} x={X(k)} y={28} w={52} h={62} rx={9} color="blue" label="10" size={18} /> : <g key={k}><Tile x={X(k)} y={26} w={52} h={32} rx={7} color="red" label="5" size={16} opacity={m === 2 ? 0.3 : 1} /><Tile x={X(k)} y={60} w={52} h={32} rx={7} color="warn" strong={m === 2} label="2" size={16} />{m === 2 && <Cross x={X(k) + 26} y={42} />}</g>)}
      {slots.map((k) => <g key={k}><Tile x={X(k)} y={160} w={52} h={44} rx={8} color="red" label="5" size={17} opacity={m === 2 ? 0.3 : 1} />{m === 2 && <Cross x={X(k) + 26} y={182} />}</g>)}
      {[5, 6].map((k) => <Tile key={k} x={X(k)} y={160} w={52} h={44} rx={8} color="red" strong label="5" size={17} />)}
      {[58, 182].map((y) => <T key={y} x={X(2) + 26} y={y} size={20} bold color="slate" className="mid">…</T>)}
      <Span from={X(0)} to={X(4) + 52} y={98} label="x − 1 tane" size={14} below color="slate" /><T x={X(5) + 55} y={234} size={14} bold color="red">2 tane fazla</T>
      {m === 2 && <T x={X(5) + 66} y={64} size={17} bold color="green">2{sup('x-1')} = 25</T>}
    </Stage>
    <Pills label="adım" value={m} onChange={(v) => set({ m: v })} options={[[0, 'soru'], [1, '10’u parçala'], [2, 'ortağı sil']]} />
    <Live color={m === 2 ? 'green' : 'navy'}>{m === 0 ? '10 ile 5 aynı asalın kuvveti değil; tabanlar eşitlenmez.' : m === 1 ? '$10^{x-1} = 5^{x-1} \\cdot 2^{x-1}$. İki yanda da $x - 1$ tane 5 var.' : '$2^{x-1} = 5^2 = 25$. Soru $2^{x+1}$ isterse $4 \\cdot 25 = 100$.'}</Live>
  </>;
}

/** 5'in ve 2'nin kuvvetleri aynı doğruda (çarpım ölçeği): iki dizi yalnız 1'de üst üste gelir. */
function Bulus({ s, set }) {
  const { p, q } = s; const X = (v) => 214 + v * 40; const five = Math.log2(5); const same = p === 0 && q === 0; const val = (b, n) => (n < 0 ? `1/${b ** -n}` : `${b ** n}`);
  return <>
    <Stage h={248} label={`5 üssü ${p} ile 2 üssü ${q}${same ? ' eşit' : ' eşit değil'}`}>
      <Line from={[X(0), 22]} to={[X(0), 200]} color="purple" width={3} dashed /><T x={X(0)} y={224} size={17} bold color="purple">1</T>
      <Line from={[14, 64]} to={[546, 64]} width={2} /><Line from={[14, 150]} to={[546, 150]} width={2} />
      {range(-2, 3).map((n) => <g key={n}><circle cx={X(n * five)} cy={64} r={n === p ? 12 : 7} fill={tone('red')} opacity={n === p ? 1 : 0.4} /><T x={X(n * five)} y={n === p ? 40 : 44} size={n === p ? 17 : 13} bold halo color="red" opacity={n === p ? 1 : 0.6}>5{sup(n)}</T></g>)}
      {range(-5, 8).map((n) => <g key={n}><circle cx={X(n)} cy={150} r={n === q ? 12 : 6} fill={tone('blue')} opacity={n === q ? 1 : 0.4} />{(n === q || (Math.abs(n - q) > 1 && n % 2 === 0)) && <T x={X(n)} y={n === q ? 186 : 182} size={n === q ? 17 : 13} bold halo color="blue" opacity={n === q ? 1 : 0.6}>2{sup(n)}</T>}</g>)}
      <T x={546} y={236} size={16} bold anchor="end" color={same ? 'green' : 'bad'}>{val(5, p)} {same ? '=' : '≠'} {val(2, q)}</T>
    </Stage>
    <Tools><Stepper label="5’in üssü" color="red" value={p} min={-2} max={3} onChange={(v) => set({ p: v })} /><Stepper label="2’nin üssü" color="blue" value={q} min={-5} max={8} onChange={(v) => set({ q: v })} /></Tools>
    <Live color={same ? 'green' : 'bad'}>{same ? '$5^{x-y-1} = 2^{x+y-7}$ için tek yol iki üssün de 0 olması: $x - y = 1$, $x + y = 7$. $x = 4$, $y = 3$.' : `$5^{${p}} = ${p < 0 ? f(1, 5 ** -p) : 5 ** p}$, $2^{${q}} = ${q < 0 ? f(1, 2 ** -q) : 2 ** q}$: farklı. ${p > 0 && q > 0 ? 'Biri yalnız 5’lerden, öbürü yalnız 2’lerden kurulu.' : 'Biri 1’den uzaklaşınca öbürü onu yakalayamaz.'}`}</Live>
  </>;
}

const KAPI = [['x - 4', 'x + 1', (x) => x - 4, (x) => x + 1, 6], ['x - 2', 'x^2 - 4', (x) => x - 2, (x) => x * x - 4, 4]];
const ts = (v) => (v < 0 ? `−${-v}` : `${v}`);
/** Kuvveti 1 yapan üç kapı: üs 0, taban 1, taban −1 ve üs çift. */
function Kapi({ s, set }) {
  const { e, x } = s; const [B, E, base, exp, max] = KAPI[e]; const [b, n] = [base(x), exp(x)]; const dead = b === 0 && n <= 0; const v = dead ? null : n < 0 ? (b ** -n) : b ** n; const one = v === 1;
  const doors = [['üs 0', n === 0, b !== 0], ['taban 1', b === 1, true], ['taban −1', b === -1, n % 2 === 0]]; const value = dead ? 'tanımsız' : n < 0 ? (Math.abs(v) === 1 ? ts(v) : `${v < 0 ? '−' : ''}1/${Math.abs(v)}`) : ts(v);
  return <>
    <Stage h={250} label={`x = ${x}: taban ${b}, üs ${n}, değer ${value}`}>
      <Card x={24} y={12} w={160} h={78} title="taban" value={ts(b)} color="blue" size={22} /><Card x={200} y={12} w={160} h={78} title="üs" value={ts(n)} color="red" size={22} /><Card x={376} y={12} w={160} h={78} title="değer" value={value} color={one ? 'green' : dead ? 'bad' : 'slate'} strong={one || dead} size={dead ? 16 : 18} />
      {doors.map(([name, hit, ok], i) => { const c = hit ? (ok ? 'green' : 'bad') : 'slate'; return <g key={i}><Tile x={24 + i * 176} y={112} w={160} h={84} rx={14} color={c} strong={hit} dashed={!hit} opacity={hit ? 1 : 0.55} /><T x={104 + i * 176} y={i === 2 ? 140 : 154} size={18} bold color={hit ? 'surface' : 'slate'} className="mid">{name}</T>{i === 2 && <T x={104 + 352} y={172} size={15} bold color={hit ? 'surface' : 'slate'} className="mid">üs çift</T>}</g>; })}
      <T x={280} y={236} size={17} bold color={one ? 'green' : dead ? 'bad' : 'slate'}>{one ? `x = ${ts(x)} olur` : dead ? '0’ın 0. kuvveti yok' : b === -1 ? `üs ${ts(n)} tek: kapı kapalı` : 'hiçbir kapı açılmadı'}</T>
    </Stage>
    <Pills label="ifade" value={e} onChange={(k) => set({ e: k, x: 0 })} options={KAPI.map(([p, q], k) => [k, `$(${p})^{${q}}$`])} />
    <Tools><Stepper label="$x$" value={x} min={-3} max={max} onChange={(k) => set({ x: k })} /></Tools>
    <Live color={one ? 'green' : dead ? 'bad' : 'navy'}>{`$(${B})^{${E}}$, $x = ${x}$: ${dead ? '$0^{0}$ tanımsız; üssü 0 yapan değer tabanı da 0 yaptı.' : `$${b < 0 ? `(${b})` : b}^{${n}} = ${n < 0 ? (Math.abs(v) === 1 ? v : `${v < 0 ? '-' : ''}${f(1, Math.abs(v))}`) : v}$.`}`}</Live>
  </>;
}

/** (x − 1)ⁿ = dⁿ: çift üs eksiyi sildiği için iki aday, tek üs silmediği için bir aday. */
function Ayna({ s, set }) {
  const { even, d, go } = s; const n = even ? 2 : 3; const R = d ** n; const X = (v) => 280 + (v - 1) * 42; const y = 188;
  return <>
    <Stage h={262} label={`(x − 1) üssü ${n} = ${R}`}>
      {[[-1, 22], [1, 292]].map(([k, x]) => { const ok = even || k > 0; return <Tile key={k} x={x} y={14} w={246} h={62} rx={12} color={ok ? 'green' : 'bad'} strong={ok} dashed={!ok} label={k < 0 ? `(−${d})${sup(n)} = ${even ? '' : '−'}${R}` : `${d}${sup(n)} = ${R}`} size={19} />; })}
      <Axis map={X} min={-5} max={7} y={y} size={13} />
      <circle cx={X(1)} cy={y - 3} r="7" fill={tone('ink')} />
      {go && [-1, 1].map((k) => { const ok = even || k > 0; return <g key={k} opacity={ok ? 1 : 0.35}><Hop from={X(1)} to={X(1 + k * d)} y={y - 10} up={26} color={ok ? 'green' : 'bad'} width={3} label={k < 0 ? `−${d}` : `+${d}`} size={16} /><Dot x={X(1 + k * d)} y={y - 5} r={8} color={ok ? 'green' : 'bad'} hollow={!ok} /></g>; })}
      <T x={280} y={250} size={17} bold color={go ? 'green' : 'slate'}>{!go ? 'x − 1 hangisi?' : even ? `x = ${ts(1 - d)} ya da x = ${1 + d}` : `yalnız x = ${1 + d}`}</T>
    </Stage>
    <Pills label="üs" value={even} onChange={(v) => set({ even: v, go: true })} options={[[true, 'çift: 2'], [false, 'tek: 3']]} />
    <Tools><Stepper label="Sağdaki taban" value={d} min={1} max={5} onChange={(v) => set({ d: v, go: true })} /></Tools>
    <Live color="green">{even ? `$(x - 1)^2 = ${R}$: $x - 1 = ${d}$ ya da $x - 1 = -${d}$. Köklerin toplamı $${1 + d} ${1 - d < 0 ? `- ${d - 1}` : `+ ${1 - d}`} = 2$.` : `$(x - 1)^3 = ${R}$: $(-${d})^3 = -${R}$ olduğundan eksi aday elendi.`}</Live>
  </>;
}

const PARCA = { art: [['a'], ['2', '2', '2'], '2^{x+3} = 2^x \\cdot 2^3 = 8a', '8a'], iki: [['a', 'a'], [], '2^{2x} = (2^x)^2 = a^2', 'a²'], dort: [['a', 'a'], ['2', '2'], '4^{x+1} = 4 \\cdot (2^x)^2 = 4a^2', '4a²'], ters: [['a'], [], '2^{-x} = \\dfrac{1}{2^x} = \\dfrac{1}{a}', '1/a'] };
/** 2ˣ tek parça: adı a. İstenen kuvvet, a parçaları ile 2'lerden kurulur. */
function Parca({ s, set }) {
  const { m } = s; const [big, small, tex, out] = PARCA[m]; const w = big.length * 158 + small.length * 60; let x = 280 - w / 2; const y = m === 'ters' ? 104 : 74;
  return <>
    <Stage h={222} label={`2 üssü x = a; istenen ${out}`}>
      <T x={16} y={26} size={15} bold anchor="start" color="slate">2{sup('x')} = a</T>
      {m === 'ters' && <><T x={280} y={74} size={24} bold>1</T><Line from={[190, 90]} to={[370, 90]} width={3} /></>}
      {big.map((_, i) => { const at = x; x += 158; return <Tile key={`b${i}`} x={at} y={y} w={150} h={62} rx={12} color="blue" strong label="a" size={24} />; })}
      {small.map((_, i) => { const at = x; x += 60; return <Tile key={`s${i}`} x={at} y={y} w={52} h={62} rx={10} color="warn" label="2" size={20} />; })}
      <T x={280} y={204} size={22} bold color="green">{out}</T>
    </Stage>
    <Pills label="istenen" value={m} onChange={(v) => set({ m: v })} options={[['art', '$2^{x+3}$'], ['iki', '$2^{2x}$'], ['dort', '$4^{x+1}$'], ['ters', '$2^{-x}$']]} />
    <Live color="green">{`$${tex}$. ${m === 'art' ? 'Üsse eklenen 3, üç tane 2 demek.' : m === 'iki' ? 'Üssü ikiye katlamak, parçayı iki kez çarpmak demek.' : m === 'dort' ? '4’ü 2’ye indirince üs $2x + 2$ olur: iki parça, iki tane 2.' : 'Eksi üs parçayı alta indirir.'}`}</Live>
  </>;
}

/** 2ˣ = 5 ve 5ʸ = 8: her 5'in içinde x tane 2 var; y tane 5'te toplam x·y tane. */
function Halka({ s, set }) {
  const { m } = s; const cell = 50;
  return <>
    <Stage h={256} label="2 üssü x = 5, 5 üssü y = 8, 2 üssü xy = 8">
      {m === 0 && <><Tile x={30} y={60} w={220} h={86} rx={16} color="blue" label={`2${sup('x')} = 5`} size={26} /><Tile x={310} y={60} w={220} h={86} rx={16} color="red" label="5ʸ = 8" size={26} /><path d="M190,150Q270,214 356,150" fill="none" stroke={tone('purple')} strokeWidth="3" /><T x={272} y={214} size={16} bold color="purple">aynı 5</T></>}
      {m === 1 && <>{[0, 1, 3].map((r) => <g key={r}><Tile x={22} y={22 + r * 48} w={60} h={42} rx={9} color="red" label="5" size={18} /><T x={100} y={43 + r * 48} size={18} bold color="slate" className="mid">=</T>{[0, 1, 2, 4, 5].map((c) => <Tile key={c} x={122 + c * cell} y={22 + r * 48} w={cell - 6} h={42} rx={8} color="blue" label="2" size={17} />)}<T x={122 + 3 * cell + 22} y={43 + r * 48} size={18} bold color="slate" className="mid">…</T></g>)}
        <T x={52} y={22 + 2 * 48 + 20} size={18} bold color="slate" className="mid">⋮</T><T x={272} y={22 + 2 * 48 + 20} size={18} bold color="slate" className="mid">⋮</T><Span from={122} to={122 + 6 * cell - 6} y={216} below label="x tane" size={14} color="blue" /><T x={446} y={112} size={16} bold anchor="start" color="red" className="mid">y satır</T></>}
      {m === 2 && <><T x={280} y={42} size={17} bold color="slate">satırları birleştir: x · y tane 2</T>{range(0, 2).map((i) => <Tile key={i} x={160 + i * 82} y={72} w={74} h={66} rx={12} color="blue" strong label="2" size={24} />)}<T x={280} y={178} size={18} bold>2 · 2 · 2 = 8</T><T x={280} y={226} size={21} bold color="green">x · y = 3</T></>}
    </Stage>
    <Pills label="adım" value={m} onChange={(v) => set({ m: v })} options={[[0, 'iki eşitlik'], [1, '5’i aç'], [2, 'say']]} />
    <Live color={m === 2 ? 'green' : 'navy'}>{m === 0 ? 'Birinci eşitliğin sonucu 5, ikincinin tabanı 5. Halka burada.' : m === 1 ? '$5^y = (2^x)^y = 2^{xy}$: $y$ satır, her satırda $x$ tane 2.' : '$2^{xy} = 8 = 2^3$, yani $xy = 3$. $x$ ile $y$ ayrı ayrı bulunmadı.'}</Live>
  </>;
}

/** 4ˣ + 4ʸ = 80, 4ˣ − 4ʸ = 48: kuvvetler birer şerit; fark çıkınca iki eş şerit kalır. */
function Adlar({ s, set }) {
  const { m } = s; const u = 6; const x0 = 40;
  return <>
    <Stage h={236} label="u + v = 80, u − v = 48: u = 64, v = 16">
      <T x={x0} y={26} size={15} bold anchor="start" color="slate">{m === 2 ? 'adları geri koy' : 'toplam 80'}</T>
      {m === 0 ? <><Tile x={x0} y={38} w={64 * u - 3} h={52} rx={8} color="blue" label={`4${sup('x')} = u`} size={18} /><Tile x={x0 + 64 * u} y={38} w={16 * u - 3} h={52} rx={8} color="red" label="v" size={18} /></>
        : <><Tile x={x0} y={38} w={16 * u - 3} h={52} rx={8} color="red" strong={m === 2} label={m === 2 ? 16 : 'v'} size={18} /><Tile x={x0 + 16 * u} y={38} w={48 * u - 3} h={52} rx={8} color="warn" dashed={m === 1} label="48" size={18} /><Tile x={x0 + 64 * u} y={38} w={16 * u - 3} h={52} rx={8} color="red" strong={m === 2} label={m === 2 ? 16 : 'v'} size={18} /></>}
      {m < 2 ? <><T x={x0} y={122} size={15} bold anchor="start" color="slate">{m ? 'farkı çıkar: 80 − 48 = 32' : 'fark 48'}</T>{m === 0 ? <><Tile x={x0} y={134} w={16 * u - 3} h={52} rx={8} color="red" label="v" size={18} /><Tile x={x0 + 16 * u} y={134} w={48 * u - 3} h={52} rx={8} color="warn" label="48" size={18} /></> : <><Tile x={x0} y={134} w={16 * u - 3} h={52} rx={8} color="red" label="v" size={18} /><Tile x={x0 + 16 * u} y={134} w={16 * u - 3} h={52} rx={8} color="red" label="v" size={18} /><T x={x0 + 34 * u} y={160} size={17} bold anchor="start" color="red" className="mid">= 32, v = 16</T></>}</>
        : <><T x={x0} y={134} size={18} bold anchor="start" color="blue">4{sup('x')} = 64, 2{sup('x')} = 8</T><T x={x0} y={174} size={18} bold anchor="start" color="red">4ʸ = 16, 2ʸ = 4</T><T x={x0} y={218} size={18} bold anchor="start" color="green">çarpımları 8 · 4 = 32</T></>}
    </Stage>
    <Pills label="adım" value={m} onChange={(v) => set({ m: v })} options={[[0, 'ad ver'], [1, 'farkı çıkar'], [2, 'geri dön']]} />
    <Live color={m === 2 ? 'green' : 'navy'}>{m === 0 ? '$4^x = u$, $4^y = v$: $u + v = 80$, $u - v = 48$. Üs kalmadı.' : m === 1 ? '$2v = 80 - 48 = 32$, $v = 16$ ve $u = 16 + 48 = 64$.' : '$2^x = 8$, $2^y = 4$. $2^{x+y} = 8 \\cdot 4 = 32$.'}</Live>
  </>;
}

/** Taban 1'den büyükse sütunlar yükselir, 0 ile 1 arasındaysa alçalır; üs karşılaştırması buna göre döner. */
function Yon({ s, set }) {
  const { small, p, q } = s; const H = 128; const h = (n) => (small ? H / 2 ** n : (H * 2 ** n) / 32); const base = 178; const name = (n) => (small ? (n ? `1/${2 ** n}` : '1') : `${2 ** n}`); const lo = Math.min(p, q); const hi = Math.max(p, q); const same = p === q;
  return <>
    <Stage h={246} label={`${small ? 'yarımın' : '2’nin'} kuvvetleri: ${p} ile ${q} karşılaştırılıyor`}>
      <Line from={[24, base]} to={[536, base]} width={2} />
      {range(0, 5).map((n) => { const on = n === p || n === q; const x = 36 + n * 84; return <g key={n}><rect x={x} y={base - h(n)} width={60} height={h(n)} rx="4" fill={on ? tone(n === p ? 'blue' : 'red') : soft('slate', 30)} /><T x={x + 30} y={base - h(n) - 8} size={15} bold color={on ? (n === p ? 'blue' : 'red') : 'slate'}>{name(n)}</T><T x={x + 30} y={base + 24} size={15} bold={on} color={on ? (n === p ? 'blue' : 'red') : 'slate'}>{n}</T></g>; })}
      <T x={280} y={236} size={18} bold color={small ? 'warn' : 'green'}>{same ? 'üsler eşit, sayılar eşit' : small ? 'üs büyüdü, sayı küçüldü' : 'üs büyüdü, sayı büyüdü'}</T>
    </Stage>
    <Pills label="taban" value={small} onChange={(v) => set({ small: v })} options={[[false, '$2$'], [true, '$\\frac{1}{2}$']]} />
    <Tools><Stepper label="Mavi üs" color="blue" value={p} min={0} max={5} onChange={(v) => set({ p: v })} /><Stepper label="Kırmızı üs" color="red" value={q} min={0} max={5} onChange={(v) => set({ q: v })} /></Tools>
    <Live color={small ? 'warn' : 'green'}>{same ? 'Aynı üs, aynı sayı. Birini değiştir.' : small ? `$\\left(${f(1, 2)}\\right)^{${lo}} > \\left(${f(1, 2)}\\right)^{${hi}}$ ama $${lo} < ${hi}$: üslere geçerken yön **döner**.` : `$2^{${lo}} < 2^{${hi}}$ ve $${lo} < ${hi}$: yön aynı kalır.`}</Live>
  </>;
}

/** Aynı sayı üç merdivende: 2, 3 ve 5'in kuvvetleri arasında hangi basamaklarda duruyor? */
function Merdivenler({ s, set }) {
  const { N, k: say3 } = s; const X = (v) => 78 + (Math.log10(v) / 3) * 452; const rows = [[2, 'a', 'blue'], [3, 'b', 'red'], [5, 'c', 'green']].slice(0, say3); const fl = (b) => { let n = 0; while (b ** (n + 1) <= N) n += 1; return n; };
  return <>
    <Stage h={278} label={`${N}: ${rows.map(([b, l]) => `${b} üssü ${l}, ${l} ${fl(b)} ile ${fl(b) + 1} arasında`).join('; ')}`}>
      {rows.map(([b, , color], i) => { const y = 62 + i * 62; const k = fl(b); return <g key={b}><T x={16} y={y} size={18} bold anchor="start" color={color} className="mid">{b}</T><Line from={[X(1), y]} to={[X(1000), y]} color="line" width={3} /><Line from={[X(b ** k), y]} to={[X(b ** (k + 1)), y]} color={color} width={8} opacity={0.4} />
        {range(0, 9).filter((n) => b ** n <= 1000).map((n) => { const near = n === k || n === k + 1; return <g key={n}><circle cx={X(b ** n)} cy={y} r={near ? 9 : 5} fill={tone(color)} opacity={near ? 1 : 0.45} />{near && <T x={X(b ** n) + (n === k ? -4 : 4)} y={y - 16} size={14} bold color={color} anchor={n === k ? 'end' : 'start'}>{b ** n}</T>}</g>; })}</g>; })}
      <Line from={[X(N), 18]} to={[X(N), 212]} color="purple" width={3} dashed /><T x={X(N)} y={232} size={16} bold color="purple">{N}</T>
      {rows.map(([b, l, color], i) => <T key={b} x={106 + i * 174} y={266} size={17} bold color={color}>{fl(b)} &lt; {l} &lt; {fl(b) + 1}</T>)}
    </Stage>
    <Range label="Sayı" color="purple" value={N} min={10} max={500} step={10} onChange={(v) => set({ N: v })} />
    <Tools><Stepper label="Merdiven" value={say3} min={1} max={3} onChange={(v) => set({ k: v })} /></Tools>
    <Live color="purple">{`$${rows.map(([b, l]) => `${b}^${l}`).join(' = ')} = ${N}$: ${rows.map(([b]) => `$${b ** fl(b)} < ${N} < ${b ** (fl(b) + 1)}$`).join(', ')}. ${say3 > 1 ? 'Taban büyüdükçe daha az çarpan yetiyor.' : `Üs $${fl(2)}$ ile $${fl(2) + 1}$ arasında.`}`}</Live>
  </>;
}

/** 2'ler ile 5'ler el ele verip 10 yapar; her çift sona bir sıfır, artanlar baştaki sayı. */
function Elele({ s, set }) {
  const { a, b, pair } = s; const k = Math.min(a, b); const rest = a > b ? 2 ** (a - b) : 5 ** (b - a); const lead = rest > 1 ? String(rest) : '1'; const all = lead.length + k; const w = 62; const c = Math.min(44, 500 / all); const x1 = 280 - (all * c) / 2;
  return <>
    <Stage h={262} label={`2 üssü ${a} çarpı 5 üssü ${b}: ${all} basamak`}>
      {range(0, k - 1).map((i) => pair && <rect key={i} x={22 + i * w} y={12} width={w - 6} height={106} rx="13" fill={soft('green', 16)} stroke={tone('green')} strokeWidth="2" />)}
      {range(0, a - 1).map((i) => <Tile key={i} x={28 + i * w} y={18} w={w - 18} h={44} rx={9} color={pair && i >= k ? 'warn' : 'blue'} strong={pair && i >= k} label="2" size={18} />)}{range(0, b - 1).map((i) => <Tile key={i} x={28 + i * w} y={68} w={w - 18} h={44} rx={9} color={pair && i >= k ? 'warn' : 'red'} strong={pair && i >= k} label="5" size={18} />)}
      {pair ? <>{[...lead].map((d, i) => <Tile key={`l${i}`} x={x1 + i * c} y={150} w={c - 5} h={46} rx={7} color="warn" strong label={d} size={c > 36 ? 18 : 13} />)}{range(0, k - 1).map((i) => <Tile key={`z${i}`} x={x1 + (lead.length + i) * c} y={150} w={c - 5} h={46} rx={7} color="green" label="0" size={c > 36 ? 18 : 13} />)}<T x={280} y={238} size={18} bold color="green">{lead.length} + {k} = {all} basamak</T></> : <T x={280} y={176} size={17} bold color="slate">{a} tane 2, {b} tane 5</T>}
    </Stage>
    <Tools><Stepper label="2’ler" color="blue" value={a} min={1} max={8} onChange={(v) => set({ a: v })} /><Stepper label="5’ler" color="red" value={b} min={1} max={8} onChange={(v) => set({ b: v })} /><Act main onClick={() => set({ pair: !pair })}>{pair ? 'Ayır' : 'Eşleştir'}</Act></Tools>
    <Live color={pair ? 'green' : 'navy'}>{pair ? `${k} çift: $2^{${a}} \\cdot 5^{${b}} = ${rest > 1 ? `${rest} \\cdot ` : ''}10^{${k}}$. ${rest > 1 ? `Eşini bulamayanlardan ${rest} çıktı.` : 'Herkes eşini buldu; başta yalnız 1 var.'}` : `$2^{${a}} \\cdot 5^{${b}}$: çarpmadan önce kaç çift kurulacağına bak.`}</Live>
  </>;
}

const HIZA = [['3', '2', 5, '4', '5', 4, '36,5', '7,7'], ['7', '2', -8, '5', '1', -9, '77,1', '12,3']];
/** 10 kuvvetleri farklı iki sayı: basamaklar hizalanmadan toplanmaz. */
function Hizala({ s, set }) {
  const { i, on } = s; const [a, b, p, c, d, q, sum, wrong] = HIZA[i]; const cx = 300; const w = 58; const cell = (k) => cx + (k < 0 ? 10 + (-k - 1) * w : -(k + 1) * w - 2);
  const digit = (key, v, k, y, color, strong) => <Move key={key} x={cell(k)} y={y} ms={700}><Tile x={0} y={0} w={w - 6} h={48} rx={8} color={color} strong={strong} label={v} size={20} /></Move>;
  return <>
    <Stage h={256} label={on ? `Hizalı toplam ${sum}` : 'Basamaklar hizasız'}>
      <Line from={[cx + 1, 14]} to={[cx + 1, 212]} color="purple" dashed width={2} /><T x={cx + 1} y={238} size={14} bold color="purple">virgül</T>
      {digit('a', a, on ? 1 : 0, 18, 'blue')}{digit('b', b, on ? 0 : -1, 18, 'blue')}{digit('c', c, 0, 76, 'red')}{digit('d', d, -1, 76, 'red')}
      <Line from={[120, 134]} to={[440, 134]} width={2.4} />
      <T x={462} y={42} size={17} bold anchor="start" color="blue" className="mid">· 10{sup(on ? q : p)}</T><T x={462} y={100} size={17} bold anchor="start" color="red" className="mid">· 10{sup(q)}</T>
      {on ? <>{[...sum.replace(',', '')].map((v, k) => digit(`s${k}`, v, 1 - k, 144, 'green', true))}<T x={462} y={168} size={17} bold anchor="start" color="green" className="mid">· 10{sup(q)}</T></> : <><T x={204} y={172} size={22} bold color="bad" className="mid">{wrong} değil</T></>}
    </Stage>
    <Pills label="toplam" value={i} onChange={(v) => set({ i: v, on: false })} options={HIZA.map(([a1, b1, p1, c1, d1, q1], k) => [k, `$${a1}{,}${b1} \\cdot 10^{${p1}} + ${c1}{,}${d1} \\cdot 10^{${q1}}$`])} />
    <Tools><Act main onClick={() => set({ on: !on })}>{on ? 'Geri al' : 'Aynı kuvvete getir'}</Act></Tools>
    <Live color={on ? 'green' : 'bad'}>{on ? `$${a}{,}${b} \\cdot 10^{${p}} = ${a}${b} \\cdot 10^{${q}}$. Toplam $${sum.replace(',', '{,}')} \\cdot 10^{${q}}$.` : `Biri $10^{${p}}$, öbürü $10^{${q}}$ ile yazılmış. Üstteki 1 birim, alttakinin 10 birimi eder; bu hâliyle toplanmaz.`}</Live>
  </>;
}

/** Her adım bir öncekinin katı: 625'in her gün 4/5'i kalıyor ya da 5 her gün 3 katına çıkıyor. */
function Katlan({ s, set }) {
  const { up, d } = s; const v = range(0, 4).map((n) => (up ? 5 * 3 ** n : (625 * 4 ** n) / 5 ** n)); const H = 150; const max = up ? 405 : 625; const h = (x) => (x / max) * H; const base = 184;
  return <>
    <Stage h={262} label={`${d}. gün: ${v[d]}`}>
      <Line from={[20, base]} to={[540, base]} width={2} />
      {range(0, 4).map((n) => { const x = 32 + n * 102; const on = n <= d; return <g key={n} opacity={on ? 1 : 0.22}>{!up && n > 0 && on && <rect x={x} y={base - h(v[n - 1])} width={84} height={h(v[n - 1]) - h(v[n])} rx="4" fill="none" stroke={tone('bad')} strokeWidth="2" strokeDasharray="5 4" />}<rect x={x} y={base - h(v[n])} width={84} height={h(v[n])} rx="4" fill={n === d ? tone('blue') : soft('blue', 42)} />{on && <T x={x + 42} y={up ? base - h(v[n]) - 8 : base - 12} size={16} bold color={up ? 'blue' : n === d ? 'surface' : 'blue'}>{v[n]}</T>}<T x={x + 42} y={base + 24} size={14} color="slate">{n}. gün</T></g>; })}
      <T x={280} y={251} size={18} bold color="green">{up ? `5 · 3${sup(d)}` : `625 · (4/5)${sup(d)}`} = {v[d]}</T>
    </Stage>
    <Pills label="hikâye" value={up} onChange={(k) => set({ up: k, d: 0 })} options={[[false, 'her gün beşte biri gidiyor'], [true, 'her gün 3 katı oluyor']]} />
    <Tools><Stepper label="Gün" value={d} min={0} max={4} onChange={(k) => set({ d: k })} /></Tools>
    <Live color="green">{up ? (d ? `${d} adım, ${d} tane 3: $5 \\cdot 3^{${d}} = ${v[d]}$.` : 'Başlangıç 5. Her adım bir öncekini 3 ile çarpacak.') : d ? `Giden $${f(1, 5)}$, kalan $${f(4, 5)}$. ${d} gün: $625 \\cdot \\left(${f(4, 5)}\\right)^{${d}} = ${v[d]}$.` : 'Başlangıç 625, yani $5^4$: her gün 5’e tam bölünsün diye seçilmiş.'}</Live>
  </>;
}

/** 32 × 16'lık zemin, kenarı 2ᵏ olan kare karolar: sayı, üslerin farkı. */
function Zemin({ s, set }) {
  const { k } = s; const u = 9.6; const t = 2 ** k; const cols = 32 / t; const rows = 16 / t; const total = cols * rows;
  return <>
    <Stage h={256} label={`Kenarı ${t} olan ${total} karo`}>
      {range(0, rows - 1).map((r) => range(0, cols - 1).map((c) => <rect key={`${r}-${c}`} x={20 + c * t * u + 0.8} y={16 + r * t * u + 0.8} width={t * u - 1.6} height={t * u - 1.6} rx={2} fill={soft('blue', (r + c) % 2 ? 22 : 40)} stroke={tone('blue')} strokeWidth="1" />))}
      <T x={20 + 16 * u} y={196} size={15} bold color="slate">en 32 = 2{sup(5)}</T><T x={344} y={96} size={15} bold anchor="start" color="slate" className="mid">boy 16 = 2{sup(4)}</T>
      <T x={344} y={44} size={15} bold anchor="start" color="warn" className="mid">karo {t} × {t} = 2{sup(2 * k)}</T>
      <T x={280} y={240} size={18} bold color="green">2{sup(9)} : 2{sup(2 * k)} = 2{sup(9 - 2 * k)} = {total}</T>
    </Stage>
    <Tools><Stepper label="Karo kenarı" color="warn" value={k} min={1} max={3} onChange={(v) => set({ k: v })} format={(v) => 2 ** v} /></Tools>
    <Live color="green">{`Zemin $2^5 \\cdot 2^4 = 2^9$, bir karo $2^{${k}} \\cdot 2^{${k}} = 2^{${2 * k}}$. $2^{9 - ${2 * k}} = ${total}$ karo; 512’yi hiç bölmedin.`}</Live>
  </>;
}

/** Uydurma kural: çokgenin içindeki sayı taban, kenar sayısının 1 eksiği üs. */
function Kenar({ s, set }) {
  const { n, a } = s; const c = [140, 128]; const R = 92; const P = range(0, n - 1).map((i) => { const t = -Math.PI / 2 + ((i + (n === 4 ? 0.5 : 0)) * 2 * Math.PI) / n; return [c[0] + R * Math.cos(t), c[1] + R * Math.sin(t)]; }); const v = a ** (n - 1); const name = { 3: 'üçgen', 4: 'kare', 5: 'beşgen', 6: 'altıgen' }[n];
  return <>
    <Stage h={248} label={`${name} içinde ${a}: ${v}`}>
      <polygon points={P.map((p) => p.join(',')).join(' ')} fill={soft('blue', 12)} stroke="none" />
      {P.map((p, i) => <Line key={i} from={p} to={P[(i + 1) % n]} color={i ? 'blue' : 'bad'} width={i ? 6 : 3} dashed={!i} />)}
      <T x={c[0]} y={c[1] + 4} size={34} bold color="red" className="mid">{a}</T>
      <T x={276} y={48} size={15} bold anchor="start" color="blue">{n} kenar, biri hariç</T>
      {range(0, n - 2).map((i) => <Tile key={i} x={276 + i * 54} y={72} w={48} h={48} rx={9} color="red" label={a} size={19} />)}
      <T x={276} y={158} size={17} bold anchor="start" color="slate">{n - 1} tane {a} çarpıldı</T><T x={276} y={206} size={22} bold anchor="start" color="green">{a}{sup(n - 1)} = {v}</T>
    </Stage>
    <Tools><Stepper label="Kenar" color="blue" value={n} min={3} max={6} onChange={(k) => set({ n: k })} /><Stepper label="İçteki sayı" color="red" value={a} min={2} max={5} onChange={(k) => set({ a: k })} /></Tools>
    <Live color="green">{`Kural kelimeyle: içteki sayı taban, kenar sayısının **bir eksiği** üs. $${a}^{${n} - 1} = ${v}$.`}</Live>
  </>;
}

/** Bölecekken çarpan öğrenci: iki sonucun kaç tane 3 taşıdığını alt alta koy. */
function Yanlis({ s, set }) {
  const { q, cmp } = s; const c = 57; const [r, w] = [6 - q, 6 + q];
  const row = (y, n, color) => range(0, n - 1).map((i) => <Tile key={i} x={24 + i * c} y={y} w={c - 7} h={46} rx={9} color={cmp && i >= r ? 'warn' : color} strong={cmp && i >= r} opacity={cmp && i < r ? 0.35 : 1} label="3" size={18} />);
  return <>
    <Stage h={252} label={`Doğru 3 üssü ${r}, yanlış 3 üssü ${w}`}>
      <T x={24} y={28} size={16} bold anchor="start" color="green">doğru: 3{sup(6)} : 3{sup(q)} = 3{sup(r)}</T>{row(40, r, 'green')}
      <T x={24} y={124} size={16} bold anchor="start" color="red">yanlış: 3{sup(6)} · 3{sup(q)} = 3{sup(w)}</T>{row(136, w, 'red')}
      <T x={280} y={236} size={18} bold color={cmp ? 'warn' : 'slate'}>{cmp ? `yanlış, doğrunun 3${sup(2 * q)} = ${3 ** (2 * q)} katı` : `sayaçlar ${r} ve ${w}`}</T>
    </Stage>
    <Tools><Stepper label="Bölenin üssü" value={q} min={1} max={3} onChange={(v) => set({ q: v })} /><Switch label="oranla" checked={cmp} onChange={(v) => set({ cmp: v })} /></Tools>
    <Live color={cmp ? 'warn' : 'navy'}>{cmp ? `$${f(`3^{${w}}`, `3^{${r}}`)} = 3^{${w} - ${r}} = ${3 ** (2 * q)}$. Yarısı bölmeyi unutmaktan, yarısı bir de çarpmaktan.` : `Bölmek ${q} tane 3 **götürür**, çarpmak ${q} tane 3 **getirir**.`}</Live>
  </>;
}

/** Sayıyı 2'nin kuvvetleriyle tart: hep sığan en büyük ağırlığı koy, kalanla devam et. */
function Tart({ s, set }) {
  const { N, k } = s; const W = [32, 16, 8, 4, 2, 1]; const steps = []; let rest = N; W.forEach((w, i) => { const use = i < k && rest >= w; if (use) rest -= w; steps.push({ w, use, seen: i < k, rest }); }); const used = steps.filter((e) => e.use); const done = rest === 0;
  return <>
    <Stage h={236} label={`${N} = ${used.map((e) => e.w).join(' + ')}${done ? '' : ` + kalan ${rest}`}`}>
      {steps.map(({ w, use, seen }, i) => <g key={w} opacity={seen && !use ? 0.35 : 1}><Tile x={22 + i * 88} y={30} w={78} h={74} rx={12} color={use ? 'green' : 'slate'} strong={use} dashed={!use} label={w} size={22} /><T x={61 + i * 88} y={130} size={15} bold color={use ? 'green' : 'slate'}>2{sup(5 - i)}</T></g>)}
      <T x={280} y={174} size={18} bold color="green">{used.length ? used.map((e) => e.w).join(' + ') : 'kefe boş'}</T><T x={280} y={218} size={17} bold color={done ? 'green' : 'warn'}>{done ? `toplam ${N}, kalan yok` : `kalan ${rest}`}</T>
    </Stage>
    <Range label="Sayı" value={N} min={1} max={63} onChange={(v) => set({ N: v, k: 0 })} />
    <Tools><Stepper label="Denenen ağırlık" color="green" value={k} min={0} max={6} onChange={(v) => set({ k: v })} /></Tools>
    <Live color={done ? 'green' : 'navy'}>{done ? `$${N} = ${used.map((e) => `2^{${Math.log2(e.w)}}`).join(' + ')}$. ${N % 2 ? 'Sayı tek; $2^0 = 1$ bu yüzden zorunlu.' : 'Sayı çift; $2^0$ kullanılmadı.'}` : k === 0 ? `${N} için en büyükten başla: 32 sığıyor mu?` : `${steps[k - 1].use ? `${steps[k - 1].w} sığdı` : `${steps[k - 1].w} sığmadı, atla`}; kalan ${rest}.`}</Live>
  </>;
}

export default {
  merdiven: Merdiven, isaret: Isaret, vagon: Vagon, kutular: Kutular, gol: Gol,
  esler: Esler, dil: Dil, kasa: Kasa, denkle: Denkle, ortak: Ortak, bulus: Bulus, kapi: Kapi, ayna: Ayna, parca: Parca, halka: Halka, adlar: Adlar, yon: Yon, merdivenler: Merdivenler, elele: Elele, hizala: Hizala, katlan: Katlan, zemin: Zemin, kenar: Kenar, yanlis: Yanlis, tart: Tart,
};
