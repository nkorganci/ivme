import { Act, Dot, Line, Live, Move, Pills, Stage, Stepper, Switch, T, Tile, Tools, say, soft, tone } from '../kit.jsx';
import { form, truth } from '../logic.js';
import { range, tex } from '../make.js';
import { CLAIMS, FACTS, FORMS, PROOFS, prime } from '../topics/ispat-yontemleri.js';

/** n·(n + 1) + c: denenen her n bir kutu; asal yeşil, değil kırmızı. */
function Asal({ s, set, go }) {
  const { c } = s; const n = Math.floor(s.n + 1e-6); const at = (i) => i * (i + 1) + c; const v = at(n); const ok = prime(v); const p = range(2, 60).find((d) => v % d === 0); const bad = range(0, n).filter((i) => !prime(at(i)));
  return <>
    <Stage h={336} label={`n = ${n} için sonuç ${v}, ${ok ? 'asal' : 'asal değil'}`}>
      {range(0, 44).map((i) => { const seen = i <= n; const good = prime(at(i)); return <g key={i} className="mx-tap" role="button" aria-label={`n = ${i}`} onClick={() => set({ n: i })}><Tile x={8 + (i % 9) * 60.7} y={6 + Math.floor(i / 9) * 43} w={57} h={39} color={!seen ? 'slate' : good ? 'green' : 'red'} strong={seen && (i === n || !good)} label={i} size={14} rx={8} opacity={seen ? 1 : 0.45} /></g>; })}
      <Tile x={8} y={228} w={544} h={48} color="navy" label={`${n} · ${n + 1} + ${c} = ${v}`} size={18} rx={12} />
      <Tile x={8} y={284} w={544} h={48} color={ok ? 'green' : 'red'} strong label={ok ? `${v} asal` : `${v} = ${p} · ${v / p}: asal değil`} size={18} rx={12} />
    </Stage>
    <Pills label="c" value={c} onChange={(x) => set({ c: x, n: 0 })} options={[[5, '5'], [11, '11'], [17, '17'], [41, '41']]} />
    <Tools><Stepper label="$n$" value={n} min={0} max={44} onChange={(x) => set({ n: x })} color="navy" /><Act onClick={() => (go ? go({ ...s, n: c - 2 }, 1600) : set({ n: c - 2 }))}>{`${c - 2} değerine kadar dene`}</Act></Tools>
    <Live color={bad.length ? 'red' : 'green'}>{bad.length ? `İddia $n = ${bad[0]}$ için bozuldu: $${bad[0]} \\cdot ${bad[0] + 1} + ${c} = ${c}^2$. Bir örnek yetti.` : `${n + 1} deneme, hepsi asal. Denenmeyen sayılar için hâlâ bir şey bilmiyoruz.`}</Live>
  </>;
}

const KIND = { bozar: ['red', 'aksine örnek'], uyar: ['green', 'iddiaya uyuyor'], yok: ['slate', 'koşul dışı'] };
/** (a, b) kutuları: koşul ve sonuç ışıkları. */
function Harita({ s, set }) {
  const { iddia, a, b, acik } = s; const k = CLAIMS[iddia]; const { lo, hi } = k; const n = hi - lo + 1; const c = 288 / n; const X = (v) => 36 + (v - lo) * c; const Y = (v) => 6 + (hi - v) * c; const kind = (x, y) => (!k.p(x, y) ? 'yok' : k.q(x, y) ? 'uyar' : 'bozar'); const now = kind(a, b); const [p, q] = [k.p(a, b), k.q(a, b)]; const [cond, res] = k.yaz(a, b);
  const choose = (id) => set(id === 'bolen' ? { iddia: id, a: 2, b: 4 } : { iddia: id, a: 2, b: 4 });
  return <>
    <Stage h={330} label={`a = ${say(a)}, b = ${say(b)}: ${KIND[now][1]}`}>
      {range(lo, hi).flatMap((y) => range(lo, hi).map((x) => { const me = x === a && y === b; const [color] = KIND[kind(x, y)]; const show = acik || me; return <rect key={`${x},${y}`} className="mx-tap" onClick={() => set({ a: x, b: y })} x={X(x) + 1} y={Y(y) + 1} width={c - 2} height={c - 2} rx="4" fill={me ? tone(color) : show ? soft(color, color === 'slate' ? 12 : 48) : soft('blue', 12)} stroke={me ? tone('ink') : 'none'} strokeWidth="3" />; }))}
      {range(lo, hi).filter((v) => (v - lo) % (n > 11 ? 3 : 5) === 0 || v === a).map((v) => <T key={`x${v}`} x={X(v) + c / 2} y={318} size={13} bold={v === a} color={v === a ? 'ink' : 'slate'}>{say(v)}</T>)}
      {range(lo, hi).filter((v) => (v - lo) % (n > 11 ? 3 : 5) === 0 || v === b).map((v) => <T key={`y${v}`} x={18} y={Y(v) + c / 2} dy=".35em" size={13} bold={v === b} color={v === b ? 'ink' : 'slate'}>{say(v)}</T>)}
      <Tile x={336} y={6} w={216} h={50} color="navy" label={`a = ${say(a)},  b = ${say(b)}`} size={16} rx={12} />
      <Tile x={336} y={68} w={216} h={54} color={p ? 'green' : 'slate'} strong={p} label={p ? 'koşul sağlandı' : 'koşul yok'} size={15} rx={12} />
      <Tile x={336} y={134} w={216} h={54} color={!p ? 'slate' : q ? 'green' : 'red'} strong={p} label={!p ? 'sonuç: bakma' : q ? 'sonuç sağlandı' : 'sonuç bozuldu'} size={15} rx={12} />
      <Tile x={336} y={210} w={216} h={84} color={KIND[now][0]} strong={now !== 'yok'} label={KIND[now][1]} size={16} rx={14} />
    </Stage>
    <Pills label="İddia" value={iddia} onChange={choose} options={Object.entries(CLAIMS).map(([id, v]) => [id, v.ad])} />
    <Tools><Stepper label="$a$" value={a} min={lo} max={hi} onChange={(v) => set({ a: v })} color="blue" /><Stepper label="$b$" value={b} min={lo} max={hi} onChange={(v) => set({ b: v })} color="red" /><Switch label="Bütün haritayı aç" checked={acik === 1} onChange={(v) => set({ acik: v ? 1 : 0 })} /></Tools>
    <Live color={KIND[now][0]}>{!p ? `${cond} sağlanmıyor. İddia bu sayılar için bir şey söylemiyor.` : q ? `${cond} doğru, ${res} de doğru. İddiaya uyan bir örnek; ispat değil.` : `${cond} doğru, ama ${res} yanlış. Tek örnek iddiayı çürüttü.`}</Live>
  </>;
}

/** Tanımdan resme: ikililer, eşit sütunlar, ikişerlenen kare. */
function Nokta({ s, set }) {
  const { iddia, k, es } = s; let art; let line; let text;
  if (iddia === 'iki') {
    const m = k + 1; const d = 34; const wide = (2 * k + 4) * d; const x0 = 280 - wide / 2 + d / 2; const shift = es ? 0 : 1.6 * d; const pair = (x, color, key) => <g key={key}><rect x={x - 14} y="86" width="28" height="78" rx="14" fill={soft(color, 16)} stroke={tone(color)} strokeWidth="2" /><circle cx={x} cy="104" r="10" fill={tone(color)} /><circle cx={x} cy="146" r="10" fill={tone(color)} /></g>;
    art = <>{range(0, k - 1).map((i) => pair(x0 + i * d, 'blue', `a${i}`))}{es === 1 && <rect x={x0 + k * d - 14} y="86" width="28" height="78" rx="14" fill={soft('green', 30)} stroke={tone('green')} strokeWidth="3" />}<Dot x={x0 + k * d} y={104} r={10} color="blue" />
      <Move x={shift} y={0} ms={700}><circle cx={x0 + k * d} cy="146" r="11.5" fill={tone('red')} />{range(1, m).map((i) => pair(x0 + (k + i) * d, 'red', `b${i}`))}</Move>
      <T x={236} y={216} size={17} bold color="blue" anchor="end">{`2 · ${k} + 1 = ${2 * k + 1}`}</T><T x={258 + shift} y={216} size={17} bold color="red" anchor="start">{`2 · ${m} + 1 = ${2 * m + 1}`}</T></>;
    line = `${2 * k + 1} + ${2 * m + 1} = ${2 * (k + m + 1)} = 2 · ${k + m + 1}`; text = es ? `İki artan birleşti: $(2a + 1) + (2b + 1) = 2(a + b + 1)$. Hangi sayılar olursa olsun artan kalmaz.` : 'Her tek sayıda ikililer ve bir artan var. Artanları birleştir.';
  } else if (iddia === 'uc') {
    const n = k + 2; const h = Math.min(34, 226 / (n + 1)); const X = (i) => 130 + i * 110; const base = 252; const box = (x, j, color, key) => <rect key={key} x={x} y={base - (j + 1) * h + 1.5} width="80" height={h - 3} rx="5" fill={soft(color, 45)} stroke={tone(color)} strokeWidth="2" />;
    art = <>{[n - 1, n, n].flatMap((count, i) => range(0, count - 1).map((j) => box(X(i), j, 'blue', `${i}-${j}`)))}<Move x={es ? -220 : 0} y={es ? 2 * h - h : 0} ms={900}>{box(X(2), n, 'warn', 'top')}</Move><Line from={[110, base]} to={[450, base]} color="ink" width={2.4} />{[n - 1, n, n + 1].map((v, i) => <T key={i} x={X(i) + 40} y={274} size={16} bold color={es ? 'green' : 'blue'}>{es ? n : v}</T>)}</>;
    line = `${n - 1} + ${n} + ${n + 1} = ${3 * n} = 3 · ${n}`; text = es ? 'Üç sütun eşit: $(n - 1) + n + (n + 1) = 3n$. Toplam ortadaki sayının 3 katı.' : 'En uzun sütundaki fazla kareyi en kısa sütuna ver.';
  } else {
    const m = 2 * k + 1; const d = 262 / m; const X = (i) => 149 + (i + 0.5) * d; const Y = (j) => 8 + (j + 0.5) * d; const r = d * 0.3; const last = m - 1;
    art = <>{es === 1 && range(0, last).flatMap((j) => range(0, k - 1).map((i) => <rect key={`h${j}${i}`} x={X(2 * i) - d * 0.42} y={Y(j) - d * 0.42} width={d * 1.84} height={d * 0.84} rx={d * 0.4} fill={soft('blue', 18)} stroke={tone('blue')} strokeWidth="1.8" />))}{es === 1 && range(0, k - 1).map((j) => <rect key={`v${j}`} x={X(last) - d * 0.42} y={Y(2 * j) - d * 0.42} width={d * 0.84} height={d * 1.84} rx={d * 0.4} fill={soft('blue', 18)} stroke={tone('blue')} strokeWidth="1.8" />)}
      {range(0, last).flatMap((j) => range(0, last).map((i) => { const one = es === 1 && i === last && j === last; return <circle key={`${i}-${j}`} cx={X(i)} cy={Y(j)} r={one ? r * 1.4 : r} fill={tone(one ? 'red' : 'blue')} />; }))}</>;
    line = `${m} · ${m} = ${m * m} = 2 · ${(m * m - 1) / 2} + 1`; text = es ? 'Köşede hep **bir** nokta kalıyor: $(2k + 1)^2 = 2(2k^2 + 2k) + 1$. Karesi de tek.' : 'Noktaları ikişerle; artan var mı bak.';
  }
  return <>
    <Stage h={344} label={line}>{art}<Tile x={8} y={290} w={544} h={50} color={es ? 'green' : 'navy'} strong label={line} size={18} rx={12} /></Stage>
    <Pills label="Resim" value={iddia} onChange={(v) => set({ iddia: v, es: 0 })} options={[['iki', 'iki tek sayı'], ['uc', 'üç ardışık'], ['kare', 'tek sayının karesi']]} />
    <Tools><Stepper label="$k$" value={k} min={1} max={5} onChange={(v) => set({ k: v })} color="blue" /><Act main onClick={() => set({ es: es ? 0 : 1 })}>{es ? 'Eski hâline al' : iddia === 'uc' ? 'Eşitle' : iddia === 'iki' ? 'Birleştir' : 'İkişerle'}</Act></Tools>
    <Live color={es ? 'green' : 'navy'}>{text}</Live>
  </>;
}

/** a² büyük kare, içinde iki b² karesi: örtüşen ve açıkta kalan alan hiç eşitlenmez. */
function Kok2({ s, set }) {
  const { a, b } = s; const L = 276; const u = L / a; const [x0, y0] = [10, 8]; const diff = a * a - 2 * b * b; const over = 2 * b - a; const side = b * u;
  return <>
    <Stage h={296} label={`${a} kare ${a * a}, iki tane ${b} kare ${2 * b * b}, fark ${say(diff)}`}>
      <rect x={x0} y={y0} width={L} height={L} fill={soft('warn', 45)} stroke={tone('warn')} strokeWidth="3" />
      <rect x={x0} y={y0} width={side} height={side} fill="var(--pen-blue)" fillOpacity=".42" stroke={tone('blue')} strokeWidth="2.4" /><rect x={x0 + L - side} y={y0 + L - side} width={side} height={side} fill="var(--pen-blue)" fillOpacity=".42" stroke={tone('blue')} strokeWidth="2.4" />
      {over > 0 && <T x={x0 + L / 2} y={y0 + L / 2} dy=".35em" size={14} bold halo>{over * u > 60 ? `iki kez: ${over * over}` : over * over}</T>}
      {a - b > 0 && (a - b) * u > 44 && <><T x={x0 + L - ((a - b) * u) / 2} y={y0 + ((a - b) * u) / 2} dy=".35em" size={14} bold>{(a - b) ** 2}</T><T x={x0 + ((a - b) * u) / 2} y={y0 + L - ((a - b) * u) / 2} dy=".35em" size={14} bold>{(a - b) ** 2}</T></>}
      <Tile x={304} y={8} w={248} h={52} color="warn" label={`büyük kare: ${a * a}`} size={16} rx={12} /><Tile x={304} y={72} w={248} h={52} color="blue" label={`iki mavi: ${2 * b * b}`} size={16} rx={12} />
      <Tile x={304} y={136} w={248} h={70} color={Math.abs(diff) === 1 ? 'green' : 'navy'} strong label={`fark: ${say(diff)}`} size={21} rx={14} />
      <T x={428} y={240} size={15} bold color="slate">{`${a} : ${b} ≈ ${say(a / b, 4)}`}</T><T x={428} y={276} size={15} color="slate">√2 ≈ 1,4142</T>
    </Stage>
    <Tools><Stepper label="büyük kenar $a$" value={a} min={2} max={20} onChange={(v) => set({ a: v, b: Math.min(b, v) })} color="warn" /><Stepper label="mavi kenar $b$" value={b} min={1} max={Math.min(a, 15)} onChange={(v) => set({ b: v })} color="blue" /></Tools>
    <Live color="navy">{`$${a}^2 - 2 \\cdot ${b}^2 = ${tex(diff)}$. ${Math.abs(diff) === 1 ? 'Bir birimkareye kadar yaklaştın; 0 hiç olmuyor. Bunu denemek değil, **çelişki** ispatlıyor.' : diff > 0 ? 'Büyük kare fazla geldi.' : 'Mavi kareler fazla geldi.'}`}</Live>
  </>;
}

/** Hatalı ispat satır satır; sayı konunca ilk bozulan satır görünür. */
function Satir({ s, set }) {
  const { ispat, v, koy, sec } = s; const P = PROOFS[ispat]; const rh = 68; const hold = ([x, y]) => (P.rel === '<' ? x < y : x === y);
  return <>
    <Stage h={rh * P.lines.length + 4} label={`${P.ad} ispatı, ${P.lines.length} satır${sec >= 0 ? `; seçilen satır ${sec + 1}` : ''}`}>
      {P.lines.map(([line, why, at], i) => { const y = 3 + i * rh; const vals = at(v); const ok = hold(vals); const me = i === sec; return <g key={i} className="mx-tap" role="button" aria-label={`${i + 1}. satır: ${line}`} onClick={() => set({ sec: i })}>
        <rect x="6" y={y} width={koy ? 382 : 548} height={rh - 6} rx="10" fill={soft(me ? 'warn' : 'navy', me ? 26 : 6)} stroke={tone(me ? 'warn' : 'line')} strokeWidth={me ? 4 : 1.8} />
        <T x={22} y={y + (rh - 6) / 2} dy=".35em" size={14} bold color={me ? 'warn' : 'slate'}>{i + 1}</T><T x={44} y={y + 25} size={line.length > 30 ? 13 : 16} bold anchor="start">{line}</T><T x={44} y={y + 54} size={12} color="slate" anchor="start">{why}</T>
        {koy === 1 && <Tile x={396} y={y} w={158} h={rh - 6} color={ok ? 'green' : 'red'} strong={!ok} label={`${say(vals[0])} ${P.rel} ${say(vals[1])}`} size={16} rx={10} />}</g>; })}
    </Stage>
    <Pills label="İspat" value={ispat} onChange={(x) => set({ ispat: x, sec: -1, koy: 0 })} options={Object.entries(PROOFS).map(([id, x]) => [id, `“${x.ad}”`])} />
    <Tools><Switch label="Sayı koy" checked={koy === 1} onChange={(x) => set({ koy: x ? 1 : 0 })} />{P.sayi && <Stepper label={P.sayi === 'a' ? '$a$ ($b$ bir fazlası)' : '$a = b$'} value={v} min={1} max={9} onChange={(x) => set({ v: x })} color="navy" />}</Tools>
    <Live color={sec === P.bad ? 'green' : sec > P.bad ? 'red' : 'navy'}>{sec < 0 ? 'Hatanın yapıldığını düşündüğün satıra dokun.' : sec === 0 ? 'Başlangıç doğru; hata sonraki geçişlerde.' : sec === P.bad ? `**Hata bu geçişte.** ${P.why}` : sec > P.bad ? 'Bu satır da bozuk, ama hata daha **önce** yapılmış.' : 'Bu geçiş doğru: iki yan da eşit kaldı.'}</Live>
  </>;
}

const plain = (f, env) => form(f, env).replace(/\\wedge/g, '∧').replace(/\\vee/g, '∨').replace(/\\Rightarrow/g, '⇒').replace(/'/g, '′');
/** Üç ışık; tabloda yalnız bu değerlere tam uyan AB sayıları yanar. */
function Coz({ s, set }) {
  const env = { p: Boolean(s.p), q: Boolean(s.q), r: Boolean(s.r) }; const [f, want] = FORMS[s.f]; const now = truth(f, env); const done = now === Boolean(want); const list = range(10, 99).filter((n) => ['p', 'q', 'r'].every((k) => FACTS[k][1](Math.floor(n / 10), n % 10) === env[k]));
  return <>
    <Stage h={338} label={`${plain(f, env)} değeri ${+now}; uyan ${list.length} sayı`}>
      {range(10, 99).map((n) => { const on = list.includes(n); const [x, y] = [8 + (n % 10) * 28.6, 6 + (Math.floor(n / 10) - 1) * 29.6]; return <g key={n}><rect x={x} y={y} width="26.6" height="27.6" rx="5" fill={on ? tone('green') : soft('slate', 12)} />{on && <T x={x + 13.3} y={y + 13.8} dy=".35em" size={12} bold color="surface">{n}</T>}</g>; })}
      {['p', 'q', 'r'].map((k, i) => <g key={k} className="mx-tap" role="button" aria-label={`${k}: ${FACTS[k][0]}, ${s[k] ? 'doğru' : 'yanlış'}`} onClick={() => set({ [k]: s[k] ? 0 : 1 })}><rect x="304" y={6 + i * 64} width="248" height="54" rx="12" fill={soft(s[k] ? 'green' : 'red', 16)} stroke={tone(s[k] ? 'green' : 'red')} strokeWidth="2" /><T x={318} y={33 + i * 64} dy=".35em" size={14} bold anchor="start">{`${k}: ${FACTS[k][0]}`}</T><circle cx="528" cy={33 + i * 64} r="16" fill={tone(s[k] ? 'green' : 'red')} /><T x={528} y={33 + i * 64} dy=".35em" size={15} bold color="surface">{s[k]}</T></g>)}
      <Tile x={304} y={202} w={248} h={68} color="green" label={list.length === 1 ? `uyan sayı: ${list[0]}` : `uyan: ${list.length} sayı`} size={18} rx={12} />
      <Tile x={8} y={284} w={544} h={50} color={now ? 'green' : 'red'} strong label={`${plain(f, env)} ≡ ${+now}`} size={19} rx={12} />
    </Stage>
    <Pills label="Önerme" value={s.f} onChange={(v) => set({ f: v })} options={[0, 1, 2].map((i) => [i, `$${form(FORMS[i][0])}$`])} />
    <Live color={done ? 'green' : 'navy'}>{done ? `$${form(f)}$ şimdi **${want ? 'doğru' : 'yanlış'}**. Bunu yapan tek yerleşim: ${s.p}, ${s.q}, ${s.r}.` : `Hedef: $${form(f)}$ **${want ? 'doğru' : 'yanlış'}** olsun. Şimdi $${form(f, env)} \\equiv ${+now}$.`}</Live>
  </>;
}

export default { asal: Asal, harita: Harita, nokta: Nokta, kok2: Kok2, satir: Satir, coz: Coz };
