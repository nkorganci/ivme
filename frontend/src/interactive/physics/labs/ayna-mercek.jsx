import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { clamp, fmt, q } from '../labkit.jsx';

const MODES = [{ value: 'duzlem', label: 'Düzlem ayna' }, { value: 'ayna', label: 'Küresel aynalar' }, { value: 'mercek', label: 'İnce mercekler' }];
const RAY = ['red', 'green', 'navy', 'var(--chart-purple)'];
const XB = 12;
const snap = (v, step = 0.25) => Math.round(v / step) * step;

/** H noktasından d yönünde, x = ±XB sınırına kadar uzayan ışın. */
function extend(H, d, dashed = false, color = 'red') {
  const t = d[0] > 0 ? (XB - H[0]) / d[0] : d[0] < 0 ? (-XB - H[0]) / d[0] : 20;
  return { type: 'segment', from: H, to: [H[0] + d[0] * t, H[1] + d[1] * t], color, width: 1.8, dashed };
}
const arrowObj = (x, h, color, dashed = false) => ({ type: 'arrow', from: [x, 0], to: [x, h], color, width: 3, head: 11, dashed });

/** Ayna ya da ince mercek için özel ışınlar ve görüntü. fs: işaretli odak uzaklığı. */
function bench(isMirror, fs, u, ho) {
  const near = Math.abs(u - fs) < 0.02;
  const v = near ? Infinity : 1 / (1 / fs - 1 / u);
  const xi = isMirror ? -v : v; const hi = near ? Infinity : (-v / u) * ho;
  const R = 2 * Math.abs(fs); const ap = Math.min(3.6, 0.95 * R);
  const surf = (y) => (isMirror ? (fs > 0 ? -1 : 1) * (R - Math.sqrt(Math.max(0, R * R - y * y))) : 0);
  const T = [-u, ho];
  const hits = [ho, (-ho * fs) / (u - fs), isMirror ? (-2 * fs * ho) / (u - 2 * fs) : 0, isMirror ? 0 : null];
  const items = [];
  const out = isMirror ? -1 : 1;
  const parallelDir = isMirror ? [-u, -ho] : [u, -ho];
  hits.forEach((y, i) => {
    if (y === null || !Number.isFinite(y) || Math.abs(y) > ap) return;
    const H = [surf(y), y]; const color = RAY[i];
    items.push({ type: 'segment', from: T, to: H, color, width: 1.8 });
    if (near) { items.push(extend(H, parallelDir, false, color)); return; }
    const I = [xi, hi];
    const real = v > 0;
    if (real) {
      const d = [I[0] - H[0], I[1] - H[1]];
      items.push(extend(H, Math.sign(d[0]) === out ? d : [-d[0], -d[1]], false, color));
    } else {
      const d = [H[0] - I[0], H[1] - I[1]];
      items.push(extend(H, Math.sign(d[0]) === out ? d : [-d[0], -d[1]], false, color), { type: 'segment', from: H, to: I, color, width: 1.2, dashed: true });
    }
  });
  return { v, xi, hi, near, items, ap, surf };
}

function describe(v, hi, ho, near) {
  if (near) return ['Görüntü oluşmaz (sonsuzda)', ''];
  const m = Math.abs(hi / ho);
  return [`${v > 0 ? 'Gerçek' : 'Sanal'}, ${hi * ho < 0 ? 'ters' : 'düz'}, ${m > 1.02 ? 'büyük' : m < 0.98 ? 'küçük' : 'aynı boyda'}`, `büyütme ${fmt(m, 2)}`];
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  let visual; let side;
  if (s.mode === 'duzlem') {
    if (s.pm === 'tek') {
      const O = s.O; const Ei = s.E; const Oi = [-O[0], O[1]];
      const ty = Oi[1] + ((Ei[1] - Oi[1]) * (0 - Oi[0])) / (Ei[0] - Oi[0]);
      const P = [0, ty]; const ok = Math.abs(ty) <= 3.5;
      const items = [{ type: 'segment', from: [0, -3.5], to: [0, 3.5], color: 'navy', width: 5 }];
      for (let y = -3.4; y <= 3.4; y += 0.4) items.push({ type: 'segment', from: [0.05, y], to: [0.3, y - 0.2], color: 'line', width: 1 });
      if (ok) items.push({ type: 'segment', from: O, to: P, color: 'red', width: 2 }, { type: 'arrow', from: P, to: [(P[0] + Ei[0]) / 2, (P[1] + Ei[1]) / 2], color: 'red', head: 9 }, { type: 'segment', from: P, to: Ei, color: 'red', width: 2 },
        { type: 'segment', from: P, to: Oi, color: 'red', width: 1.2, dashed: true }, { type: 'segment', from: [0, ty], to: [-2.5, ty], color: 'line', width: 1, dashed: true },
        { type: 'angle', at: P, from: [-1, ty], to: O, color: 'green', label: 'i' }, { type: 'angle', at: P, from: [-1, ty], to: Ei, color: 'warn', label: 'r' });
      items.push({ type: 'segment', from: O, to: Oi, color: 'line', width: 1, dashed: true }, { type: 'point', x: Oi[0], y: Oi[1], color: 'blue', hollow: true, r: 7, label: "O' (görüntü)" },
        { type: 'point', x: O[0], y: O[1], color: 'blue', label: 'O', onDrag: (x, y) => set({ O: [clamp(snap(x), -6, -0.5), clamp(snap(y), -3, 3)] }), aria: 'Cisim' },
        { type: 'point', x: Ei[0], y: Ei[1], color: 'ink', label: 'göz', onDrag: (x, y) => set({ E: [clamp(snap(x), -6, -0.5), clamp(snap(y), -3, 3)] }), aria: 'Göz' });
      visual = <Plot x={[-6.5, 6.5]} y={[-4, 4]} equal axes={false} items={items} ariaLabel="Düzlem aynada yansıma ve görüntü" />;
      side = <>
        <Panel title="Düzlem ayna (cismi ve gözü sürükle)">
          <Choice options={[{ value: 'tek', label: 'Tek ayna' }, { value: 'aci', label: 'Açılı iki ayna' }, { value: 'donme', label: 'Aynayı döndür' }]} value={s.pm} onChange={(pm) => set({ pm })} />
        </Panel>
        <Readouts title="Ölçüm" items={[['Cismin aynaya uzaklığı', `${fmt(-O[0], 2)}`], ['Görüntünün aynaya uzaklığı', `${fmt(-O[0], 2)} (eşit)`, 'ok'], ['Görüntü', 'Sanal, düz, aynı boyda; sağ–sol yer değiştirmiş'], ['Göz görüntüyü görüyor mu?', ok ? 'Evet' : 'Hayır: yansıyan ışın aynanın dışından gelmeli']]} />
        <Steps title="Kural" lines={['Yansıma kanunu: gelme açısı yansıma açısına eşittir; gelen ışın, normal ve yansıyan ışın aynı düzlemdedir.', 'Düzlem aynada görüntü, aynaya göre cismin simetriğidir: sanal, düz, cisimle aynı boyda.', 'Göz, görüntüden geliyormuş gibi görünen ışını görür: görüntüyü gözle birleştiren doğru aynayı kesmelidir (görüş alanı).']} />
      </>;
    } else if (s.pm === 'aci') {
      const th = (s.th * Math.PI) / 180; const phi = th * 0.35; const r = 2.5;
      const N = Math.round(360 / s.th);
      const angs = [];
      for (let k = 0; k < N; k += 1) [2 * k * th + phi, 2 * k * th - phi].forEach((a) => { const n = ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); if (!angs.some((b) => Math.abs(b - n) < 1e-6 || Math.abs(Math.abs(b - n) - 2 * Math.PI) < 1e-6)) angs.push(n); });
      const imgs = angs.filter((a) => Math.abs(a - phi) > 1e-6);
      const items = [{ type: 'segment', from: [0, 0], to: [4, 0], color: 'navy', width: 5 }, { type: 'segment', from: [0, 0], to: [4 * Math.cos(th), 4 * Math.sin(th)], color: 'navy', width: 5 },
        { type: 'angle', at: [0, 0], from: [1, 0], to: [Math.cos(th), Math.sin(th)], color: 'ink', label: `${s.th}°`, r: 30 },
        { type: 'point', x: r * Math.cos(phi), y: r * Math.sin(phi), color: 'blue', r: 7, label: 'cisim' },
        ...imgs.map((a, i) => ({ type: 'point', x: r * Math.cos(a), y: r * Math.sin(a), color: 'blue', hollow: true, r: 6, label: `${i + 1}` })),
        { type: 'circle', cx: 0, cy: 0, r, color: 'line', width: 1, dashed: true }];
      visual = <Plot x={[-4.2, 4.2]} y={[-4.2, 4.2]} equal axes={false} items={items} ariaLabel="Açılı iki aynada görüntüler" />;
      side = <>
        <Panel title="Açılı aynalar">
          <Choice options={[{ value: 'tek', label: 'Tek ayna' }, { value: 'aci', label: 'Açılı iki ayna' }, { value: 'donme', label: 'Aynayı döndür' }]} value={s.pm} onChange={(pm) => set({ pm })} />
          <Choice label="Aynalar arası açı" options={[30, 45, 60, 72, 90, 120].map((v) => ({ value: v, label: `${v}°` }))} value={s.th} onChange={(th2) => set({ th: th2 })} />
        </Panel>
        <Readouts title="Görüntü sayısı" items={[['n = 360°/θ − 1', `${360 / s.th} − 1 = ${imgs.length}`, 'ok']]} />
        <Steps title="Kural" lines={['Aralarında θ açısı olan iki düzlem aynada görüntü sayısı n = 360°/θ − 1 (360/θ tam sayıyken).', 'Görüntülerin hepsi aynaların kesişim noktası merkezli, cismin geçtiği çember üzerindedir.', 'Paralel aynalarda (θ = 0) sonsuz görüntü oluşur: berber dükkânı aynaları.']} />
      </>;
    } else {
      const a = (s.rot * Math.PI) / 180; const inc = (200 * Math.PI) / 180;
      const n0 = [-1, 0]; const n1 = [-Math.cos(a), -Math.sin(a)];
      const d = [Math.cos(inc + Math.PI), Math.sin(inc + Math.PI)];
      const refl = (nv) => { const k = 2 * (d[0] * nv[0] + d[1] * nv[1]); return [d[0] - k * nv[0], d[1] - k * nv[1]]; };
      const r0 = refl(n0); const r1 = refl(n1);
      const items = [{ type: 'segment', from: [-4 * d[0], -4 * d[1]], to: [0, 0], color: 'red', width: 2 }, { type: 'segment', from: [0, -3], to: [0, 3], color: 'line', width: 3, dashed: true },
        { type: 'segment', from: [-3 * Math.sin(a), 3 * Math.cos(a)], to: [3 * Math.sin(a), -3 * Math.cos(a)], color: 'navy', width: 5 },
        { type: 'segment', from: [0, 0], to: [4 * r0[0], 4 * r0[1]], color: 'warn', width: 1.6, dashed: true }, { type: 'segment', from: [0, 0], to: [4 * r1[0], 4 * r1[1]], color: 'warn', width: 2.4 }];
      if (Math.abs(s.rot) > 0) items.push({ type: 'angle', at: [0, 0], from: r0, to: r1, color: 'green', label: `${fmt(2 * Math.abs(s.rot), 0)}°`, r: 60 });
      visual = <Plot x={[-4.5, 1.5]} y={[-3.5, 3.5]} equal axes={false} items={items} ariaLabel="Dönen ayna ve yansıyan ışın" />;
      side = <>
        <Panel title="Ayna döndürülüyor (gelen ışın sabit)">
          <Choice options={[{ value: 'tek', label: 'Tek ayna' }, { value: 'aci', label: 'Açılı iki ayna' }, { value: 'donme', label: 'Aynayı döndür' }]} value={s.pm} onChange={(pm) => set({ pm })} />
          <Slider label="Dönme açısı α" value={s.rot} min={-20} max={20} step={5} unit="°" onChange={(rot) => set({ rot })} />
        </Panel>
        <Readouts title="Yansıyan ışın" items={[['Dönme', `ayna ${fmt(Math.abs(s.rot), 0)}° → ışın ${fmt(2 * Math.abs(s.rot), 0)}°`, 'ok']]} />
        <Steps title="Kural" lines={['Ayna α kadar dönerse normal de α döner; gelme açısı α değişir, yansıma açısı da α değişir.', 'Böylece yansıyan ışın 2α döner (gelen ışın sabitken).', 'Kesikli turuncu çizgi ilk yansıyan ışın, koyu çizgi döndükten sonraki ışındır.']} />
      </>;
    }
  } else {
    const mirror = s.mode === 'ayna';
    const f = mirror ? s.f : s.fl; const u = mirror ? s.u : s.ul; const ho = mirror ? s.ho : s.hl;
    const sign = mirror ? (s.kind === 'cukur' ? 1 : -1) : (s.lens === 'yakinsak' ? 1 : -1);
    const fs = sign * f;
    const { v, xi, hi, near, items: rays, ap, surf } = bench(mirror, fs, u, ho);
    const items = [{ type: 'segment', from: [-XB, 0], to: [mirror ? 8 : XB, 0], color: 'ink', width: 1.2 }];
    if (mirror) {
      const pts = Array.from({ length: 41 }, (_, k) => { const y = -ap + (2 * ap * k) / 40; return [surf(y), y]; });
      items.push({ type: 'poly', points: pts, color: 'navy', width: 5 });
      for (let k = 0; k <= 16; k += 1) { const y = -ap + (2 * ap * k) / 16; const x = surf(y); items.push({ type: 'segment', from: [x + 0.05, y], to: [x + 0.3, y - 0.2], color: 'line', width: 1 }); }
      [[-fs, 'F'], [-2 * fs, 'M']].forEach(([x, l]) => { if (Math.abs(x) < XB) items.push({ type: 'point', x, y: 0, color: 'ink', r: 4, label: l, dy: 18 }); });
    } else {
      items.push({ type: 'segment', from: [0, -3.8], to: [0, 3.8], color: 'navy', width: 3 });
      const tip = sign > 0 ? -0.3 : 0.3;
      [[3.8, 1], [-3.8, -1]].forEach(([y, sg]) => items.push({ type: 'segment', from: [0, y], to: [-0.3, y + tip * sg], color: 'navy', width: 3 }, { type: 'segment', from: [0, y], to: [0.3, y + tip * sg], color: 'navy', width: 3 }));
      [[-f, 'F'], [f, "F'"], [-2 * f, '2F'], [2 * f, "2F'"]].forEach(([x, l]) => { if (Math.abs(x) < XB) items.push({ type: 'point', x, y: 0, color: 'ink', r: 4, label: l, dy: 18 }); });
    }
    items.push(...rays, arrowObj(-u, ho, 'blue'));
    if (!near && Math.abs(xi) < XB && Math.abs(hi) < 6) items.push(arrowObj(xi, hi, 'warn', v < 0), { type: 'text', x: xi, y: hi, text: v > 0 ? 'gerçek' : 'sanal', color: 'warn', anchor: 'middle', dy: hi > 0 ? -8 : 16 });
    const keyU = mirror ? 'u' : 'ul'; const keyH = mirror ? 'ho' : 'hl';
    items.push({ type: 'point', x: -u, y: ho, color: 'blue', label: 'cisim', onDrag: (x, y) => set({ [keyU]: clamp(snap(-x), 0.5, 11), [keyH]: clamp(snap(y), -3, 3) || 0.5 }), aria: 'Cismin ucu' });
    const [kind, mag] = describe(v, hi, ho, near);
    const region = near ? 'cisim odakta' : mirror
      ? (s.kind === 'tumsek' ? 'tümsek ayna: her konumda aynı tür görüntü' : u > 2 * f + 0.01 ? 'M\'nin dışında' : Math.abs(u - 2 * f) <= 0.01 ? 'M\'de' : u > f ? 'M ile F arasında' : 'F ile ayna arasında')
      : (s.lens === 'iraksak' ? 'ince kenarlı değil: her konumda aynı tür görüntü' : u > 2 * f + 0.01 ? '2F\'nin dışında' : Math.abs(u - 2 * f) <= 0.01 ? '2F\'de' : u > f ? '2F ile F arasında' : 'F ile mercek arasında');
    visual = <Plot x={[-XB, mirror ? 8 : XB]} y={[-5, 5]} equal axes={false} items={items} ariaLabel={mirror ? 'Küresel aynada özel ışınlar ve görüntü' : 'İnce mercekte özel ışınlar ve görüntü'} />;
    side = <>
      <Panel title={mirror ? 'Küresel ayna (cismin ucunu sürükle)' : 'İnce mercek (cismin ucunu sürükle)'}>
        {mirror
          ? <Choice options={[{ value: 'cukur', label: 'Çukur ayna' }, { value: 'tumsek', label: 'Tümsek ayna' }]} value={s.kind} onChange={(k) => set({ kind: k })} />
          : <Choice options={[{ value: 'yakinsak', label: 'İnce kenarlı (yakınsak)' }, { value: 'iraksak', label: 'Kalın kenarlı (ıraksak)' }]} value={s.lens} onChange={(lens) => set({ lens })} />}
        <Slider label="Odak uzaklığı f" value={f} min={1} max={4} step={0.5} onChange={(x) => set({ [mirror ? 'f' : 'fl']: x })} />
        <Slider label="Cismin uzaklığı" value={u} min={0.5} max={11} step={0.25} onChange={(x) => set({ [keyU]: x })} />
      </Panel>
      <Readouts title="Görüntü" items={[['Cismin yeri', region], ['1/f = 1/d_c + 1/d_g', near ? 'd_g → ∞' : `d_g = ${fmt(v, 2)} ${v > 0 ? (mirror ? '(aynanın önünde)' : '(merceğin arkasında)') : (mirror ? '(aynanın arkasında)' : '(cisimle aynı tarafta)')}`], ['Görüntü boyu', near ? '—' : fmt(hi, 2)], ['Tür', kind, 'ok'], ...(mag ? [['Büyütme |h_g/h_c|', mag.replace('büyütme ', '')]] : [])]} />
      <Steps title="Özel ışınlar" lines={mirror
        ? ['Kırmızı: asal eksene paralel gelen ışın odaktan geçerek (tümsekte odaktan geliyormuş gibi) yansır.', 'Yeşil: odaktan geçen (ya da odağa doğru giden) ışın asal eksene paralel yansır.', 'Lacivert: merkezden (M) geçen ışın kendi üzerinden geri döner. Mor: tepeye gelen ışın asal eksenle eşit açı yaparak yansır.']
        : ['Kırmızı: asal eksene paralel gelen ışın kırıldıktan sonra arka odaktan (F\') geçer; ıraksakta ön odaktan geliyormuş gibi dağılır.', 'Yeşil: ön odaktan geçen (ya da arka odağa doğru giden) ışın asal eksene paralel çıkar.', 'Lacivert: merceğin merkezinden geçen ışın kırılmadan yoluna devam eder.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid visual={visual} side={side} /></div>;
}

const initial = { mode: 'duzlem', pm: 'tek', O: [-3, 1.5], E: [-4, -2], th: 60, rot: 10, kind: 'cukur', f: 2, u: 6, ho: 1.5, lens: 'yakinsak', fl: 2, ul: 6, hl: 1.5 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'duzlem' }, { mode: 'ayna', kind: 'cukur' }, { mode: 'ayna', kind: 'cukur', u: 3 }, { mode: 'mercek', lens: 'yakinsak' }, { mode: 'mercek', lens: 'yakinsak', ul: 3 }],
  intro: 'Düzlem aynada cismi ve gözü sürükle, yansıma kanununu ve görüntünün simetrisini gör; açılı aynalarda görüntüleri say. Çukur ve tümsek aynada, ince ve kalın kenarlı mercekte cismi sürükle: özel ışınlar kesiştiği yerde görüntü oluşsun, türü ve boyu canlı değişsin.',
  lesson: [
    { id: 'duzlem', t: 0, title: 'Düzlem ayna', context: 'Aynaya yaklaştıkça görüntün de aynaya yaklaşır.',
      say: 'Gelme açısı yansıma açısına eşittir. Düzlem aynada görüntü, aynaya göre cismin simetriğidir: sanal, düz, aynı boyda. Göz, ışını görüntüden geliyormuş gibi algılar.',
      setup: { mode: 'duzlem', pm: 'tek', O: [-3, 1.5], E: [-4, -2] }, look: 'Cismi sürükle: O\' her zaman simetrik; i ve r açıları eşit.',
      ask: { q: 'Aynadan 2 m uzaktaki kişi aynaya 0,5 m yaklaşırsa görüntüsüne uzaklığı kaç m olur?', choices: ['1,5', '3', '3,5'], answer: 1, why: '1,5 + 1,5 = 3 m.' },
      rule: 'i = r; görüntü simetrik.' },
    { id: 'aci', t: 0, title: 'Açılı aynalar ve dönen ayna', say: 'Aralarında θ açısı olan iki aynada n = 360°/θ − 1 görüntü oluşur. Ayna α döndürülürse yansıyan ışın 2α döner.',
      setup: { mode: 'duzlem', pm: 'aci', th: 60 }, look: '60°: 5 görüntü. 90°\'ye geç: 3.',
      ask: { q: 'Aralarında 45° olan iki aynada kaç görüntü oluşur?', choices: ['6', '7', '8'], answer: 1, why: '360/45 − 1 = 7.' },
      rule: 'n = 360/θ − 1; ışın 2α döner.' },
    { id: 'ozel', t: 1, title: 'Küresel aynada özel ışınlar', say: 'Asal eksene paralel gelen ışın odaktan geçer; odaktan gelen ışın paralel döner; merkezden gelen ışın geri döner; tepeye gelen ışın eşit açıyla yansır. İki ışının kesiştiği yer görüntüdür.',
      setup: { mode: 'ayna', kind: 'cukur', f: 2, u: 6, ho: 1.5 }, look: 'Dört renkli ışın aynı noktada kesişiyor: gerçek, ters, küçük görüntü.',
      ask: { q: 'Çukur aynaya asal eksene paralel gelen ışın yansıdıktan sonra nereden geçer?', choices: ['Merkezden', 'Odaktan', 'Tepeden'], answer: 1, why: 'Paralel → odak.' },
      rule: 'Paralel ↔ odak; merkez ↔ geri.' },
    { id: 'ayna-goruntu', t: 2, title: 'Çukur aynada görüntü bölgeleri', say: 'Cisim M\'nin dışında: gerçek, ters, küçük. M ile F arasında: gerçek, ters, büyük. F ile ayna arasında: sanal, düz, büyük. Tümsek ayna her zaman sanal, düz, küçük görüntü verir.',
      setup: { mode: 'ayna', kind: 'cukur', f: 2, u: 1.5, ho: 1 }, look: 'Cisim F\'nin içinde: ışınlar aynanın arkasında kesikli çizgilerle buluşuyor.',
      ask: { q: 'Çukur aynada cisim odak ile ayna arasındaysa görüntü nasıldır?', choices: ['Gerçek, ters, küçük', 'Sanal, düz, büyük', 'Sanal, düz, küçük'], answer: 1, why: 'Makyaj aynası.' },
      rule: '1/f = 1/d_c + 1/d_g.' },
    { id: 'mercek-ozel', t: 3, title: 'Mercekte özel ışınlar', say: 'İnce kenarlı (yakınsak) mercek paralel ışınları arka odakta toplar; kalın kenarlı (ıraksak) mercek dağıtır. Merkezden geçen ışın sapmaz.',
      setup: { mode: 'mercek', lens: 'yakinsak', fl: 2, ul: 6, hl: 1.5 }, look: 'Kalın kenarlıya geç: ışınlar dağılıyor, kesikli uzantılar cisim tarafında buluşuyor.',
      ask: { q: 'Kalın kenarlı merceğin verdiği görüntü her zaman nasıldır?', choices: ['Gerçek, ters', 'Sanal, düz, küçük', 'Sanal, ters'], answer: 1, why: 'Iraksak mercek.' },
      rule: 'Merkezden geçen sapmaz.' },
    { id: 'mercek-goruntu', t: 4, title: 'Mercekte görüntü', say: 'İnce kenarlı mercekte cisim 2F\'nin dışında: gerçek, ters, küçük (fotoğraf makinesi). 2F ile F arasında: gerçek, ters, büyük (projektör). F\'nin içinde: sanal, düz, büyük (büyüteç).',
      setup: { mode: 'mercek', lens: 'yakinsak', fl: 2, ul: 3, hl: 1 }, look: 'Cisim 2F ile F arasında: görüntü 2F\'nin ötesinde, büyük ve ters.',
      ask: { q: 'Büyüteç olarak kullanılan ince kenarlı mercekte cisim nerededir?', choices: ['2F dışında', 'F ile 2F arasında', 'F ile mercek arasında'], answer: 2, why: 'Sanal, düz, büyük görüntü için.' },
      rule: 'Büyüteç: cisim F\'nin içinde.' },
  ],
  questions: [
    q({ id: 'aci', t: 0, exam: 'TYT', title: 'Açılı aynalar', topic: 'Işığın Yansıması ve Düzlem Aynalar',
      stem: 'Aralarındaki açı 30° olan iki düzlem aynanın arasına konan bir cismin bu aynalarda kaç görüntüsü oluşur?',
      choices: { A: '9', B: '10', C: '11', D: '12', E: '13' }, answer: 'C',
      setup: { mode: 'duzlem', pm: 'aci', th: 30 }, build: 'Düzlem ayna: açılı, 30°.', look: 'Görüntü sayısı.',
      explanation: 'n = 360/30 − 1 = 11.', rule: 'n = 360/θ − 1.' }),
    q({ id: 'donme', t: 0, exam: 'TYT', title: 'Dönen ayna', topic: 'Işığın Yansıması ve Düzlem Aynalar',
      stem: 'Düzlem aynaya gelen ışın sabit tutulurken ayna 15° döndürülüyor.\nYansıyan ışın kaç derece döner?',
      choices: { A: '7,5', B: '15', C: '30', D: '45', E: '60' }, answer: 'C',
      setup: { mode: 'duzlem', pm: 'donme', rot: 15 }, build: 'Düzlem ayna: döndür 15°.', look: 'Yeşil açı.',
      explanation: 'Yansıyan ışın aynanın dönme açısının 2 katı döner: 30°.', rule: 'Işın 2α döner.' }),
    q({ id: 'cukur', t: 2, exam: 'TYT', title: 'Çukur aynada görüntü', topic: 'Küresel Aynalarda Görüntü Oluşumu',
      stem: 'Odak uzaklığı 10 cm olan çukur aynanın önüne, aynadan 15 cm uzağa 2 cm boyunda cisim konuyor.\nGörüntünün aynaya uzaklığı ve boyu nedir?',
      choices: { A: '30 cm, 4 cm (gerçek, ters)', B: '30 cm, 2 cm (gerçek, ters)', C: '6 cm, 0,8 cm (sanal, düz)', D: '15 cm, 2 cm (gerçek, ters)', E: '30 cm, 4 cm (sanal, düz)' }, answer: 'A',
      setup: { mode: 'ayna', kind: 'cukur', f: 2, u: 3, ho: 1 }, build: 'Küresel ayna: çukur, f = 2, d = 3 (aynı oran).', look: 'd_g = 6, boy 2 kat.',
      explanation: '1/10 = 1/15 + 1/d_g → d_g = 30 cm. Büyütme 30/15 = 2 → 4 cm; gerçek ve ters.', rule: '1/f = 1/d_c + 1/d_g.' }),
    q({ id: 'tumsek', t: 1, exam: 'TYT', title: 'Tümsek ayna', topic: 'Küresel Aynaların Özellikleri ve Küresel Aynalarda Özel Işınlar',
      stem: 'Araçlarda dikiz aynası olarak tümsek ayna kullanılır. Bunun nedeni hangisidir?',
      choices: { A: 'Gerçek ve büyük görüntü vermesi', B: 'Görüş alanının geniş olması; sanal, düz, küçük görüntü vermesi', C: 'Işığı odakta toplaması', D: 'Ters görüntü vermesi', E: 'Görüntüyü büyütmesi' }, answer: 'B',
      setup: { mode: 'ayna', kind: 'tumsek', f: 2, u: 6, ho: 1.5 }, build: 'Küresel ayna: tümsek.', look: 'Görüntü türü.',
      explanation: 'Tümsek ayna ışınları dağıtır; geniş alanı küçük, düz ve sanal görüntüyle gösterir.', rule: 'Tümsek: daima sanal, düz, küçük.' }),
    q({ id: 'mercek', t: 4, exam: 'TYT', title: 'İnce kenarlı mercek', topic: 'Merceklerde Görüntü Oluşumu',
      stem: 'Odak uzaklığı f olan ince kenarlı merceğe 3f uzaklığa konan cismin görüntüsü için hangisi doğrudur?',
      choices: { A: 'Sanal, düz, büyük', B: 'Gerçek, ters, büyük; 3f uzakta', C: 'Gerçek, ters, küçük; 1,5f uzakta', D: 'Gerçek, düz, küçük', E: 'Görüntü oluşmaz' }, answer: 'C',
      setup: { mode: 'mercek', lens: 'yakinsak', fl: 2, ul: 6, hl: 1.5 }, build: 'İnce mercek: yakınsak, f = 2, d = 6.', look: 'd_g = 3.',
      explanation: '1/f = 1/3f + 1/d_g → d_g = 1,5f. Büyütme 0,5: gerçek, ters, küçük.', rule: '2F dışı: küçük, ters, gerçek.' }),
    q({ id: 'iraksak', t: 3, exam: 'TYT', title: 'Kalın kenarlı mercek', topic: 'Merceklerin Özellikleri ve Merceklerde Özel Işınlar',
      stem: 'Kalın kenarlı merceğe asal eksene paralel gelen ışın kırıldıktan sonra nasıl ilerler?',
      choices: { A: 'Arka odaktan geçer', B: 'Ön odaktan geliyormuş gibi dağılır', C: 'Merkezden geçer', D: 'Asal eksene paralel devam eder', E: 'Geri yansır' }, answer: 'B',
      setup: { mode: 'mercek', lens: 'iraksak', fl: 2, ul: 6, hl: 1.5 }, build: 'İnce mercek: ıraksak.', look: 'Kırmızı ışın ve uzantısı.',
      explanation: 'Iraksak mercek paralel ışını, uzantısı ön odaktan geçecek şekilde dağıtır.', rule: 'Iraksak: odaktan geliyormuş gibi.' }),
  ],
  tips: [
    { title: 'Düzlem ayna', see: '"aynaya yaklaşırsa", "görüntü sayısı"', look: 'Düzlem ayna.', rule: 'Görüntü simetrik; n = 360/θ − 1; ışın 2α döner.' },
    { title: 'Görüntü bölgeleri', see: '"çukur ayna", "ince kenarlı mercek", "M/2F ile F arası"', look: 'Küresel ayna / mercek.', rule: 'Uzak: küçük ters gerçek; M–F (2F–F): büyük ters gerçek; F içi: büyük düz sanal.', trap: 'Tümsek ayna ve ıraksak mercekte konuma göre tür değiştiğini sanmak.' },
    { title: 'Formül', see: '"odak uzaklığı", "görüntünün uzaklığı"', look: 'Görüntü satırları.', rule: '1/f = 1/d_c + 1/d_g; büyütme d_g/d_c.' },
  ],
};
