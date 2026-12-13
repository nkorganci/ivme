import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { clamp, fmt, q, rgbCss, waveColor } from '../labkit.jsx';

const MODES = [{ value: 'snell', label: 'Kırılma ve tam yansıma' }, { value: 'derinlik', label: 'Görünür derinlik' }, { value: 'prizma', label: 'Prizma' }, { value: 'renk', label: 'Renkler' }];
const MEDIA = { hava: ['Hava', 1], su: ['Su', 1.33], kok2: ['n = √2', Math.SQRT2], cam: ['Cam', 1.5], kok3: ['n = √3', Math.sqrt(3)], elmas: ['Elmas', 2.42] };
const SPECTRUM = [700, 620, 580, 530, 470, 420];
const deg = (r) => (r * 180) / Math.PI;
const rad = (d) => (d * Math.PI) / 180;
const norm = ([x, y]) => { const m = Math.hypot(x, y) || 1; return [x / m, y / m]; };

/** Çokgen (saat yönünün tersine sıralı) içinden ışın izleme; Snell ve tam yansıma. */
function trace(poly, p0, d0, nIn) {
  const segs = []; let p = p0; let d = norm(d0); let inside = false; let tir = 0;
  for (let k = 0; k < 8; k += 1) {
    let best = null;
    for (let i = 0; i < poly.length; i += 1) {
      const a = poly[i]; const b = poly[(i + 1) % poly.length];
      const ex = b[0] - a[0]; const ey = b[1] - a[1];
      const den = d[0] * ey - d[1] * ex;
      if (Math.abs(den) < 1e-12) continue;
      const t = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / den;
      const u = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / den;
      if (t > 1e-6 && u >= 0 && u <= 1 && (!best || t < best.t)) best = { t, n: norm([ey, -ex]) };
    }
    if (!best) { segs.push([p, [p[0] + d[0] * 30, p[1] + d[1] * 30]]); break; }
    const qp = [p[0] + d[0] * best.t, p[1] + d[1] * best.t]; segs.push([p, qp]);
    const N = d[0] * best.n[0] + d[1] * best.n[1] < 0 ? best.n : [-best.n[0], -best.n[1]];
    const ci = -(d[0] * N[0] + d[1] * N[1]);
    const eta = inside ? nIn : 1 / nIn;
    const kk = 1 - eta * eta * (1 - ci * ci);
    if (kk < 0) { d = [d[0] + 2 * ci * N[0], d[1] + 2 * ci * N[1]]; tir += 1; } else { d = norm([eta * d[0] + (eta * ci - Math.sqrt(kk)) * N[0], eta * d[1] + (eta * ci - Math.sqrt(kk)) * N[1]]); inside = !inside; }
    p = qp;
  }
  return { segs, dir: d, tir };
}
const nOf = (n0, nm) => n0 + 0.009 / (nm / 1000) ** 2 - 0.009 / 0.55 ** 2; // flint cam benzeri dağılım
const NAMES = { '1,0,0': 'kırmızı', '0,1,0': 'yeşil', '0,0,1': 'mavi', '1,1,0': 'sarı', '0,1,1': 'camgöbeği (turkuaz)', '1,0,1': 'magenta (eflatun)', '1,1,1': 'beyaz', '0,0,0': 'siyah' };
const nameOf = (c) => NAMES[c.map((v) => (v > 0.5 ? 1 : 0)).join(',')];
const COLORS = { beyaz: [1, 1, 1], kirmizi: [1, 0, 0], yesil: [0, 1, 0], mavi: [0, 0, 1], sari: [1, 1, 0], camgobegi: [0, 1, 1], magenta: [1, 0, 1], siyah: [0, 0, 0] };
const LABEL = { beyaz: 'Beyaz', kirmizi: 'Kırmızı', yesil: 'Yeşil', mavi: 'Mavi', sari: 'Sarı', camgobegi: 'Camgöbeği', magenta: 'Magenta', siyah: 'Siyah' };

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  let visual; let side;
  if (s.mode === 'snell') {
    const n1 = MEDIA[s.m1][1]; const n2 = MEDIA[s.m2][1];
    const t1 = rad(s.th1); const sin2 = (n1 * Math.sin(t1)) / n2;
    const tir = sin2 > 1; const t2 = tir ? null : Math.asin(sin2);
    const crit = n1 > n2 ? deg(Math.asin(n2 / n1)) : null;
    const src = [-3.2 * Math.sin(t1), 3.2 * Math.cos(t1)];
    const items = [{ type: 'rect', x: -4, y: -3.5, w: 8, h: 3.5, color: 'var(--chart-cyan)', opacity: 0.08 + 0.06 * n2 }, { type: 'rect', x: -4, y: 0, w: 8, h: 3.5, color: 'var(--chart-cyan)', opacity: 0.04 * n1 },
      { type: 'segment', from: [-4, 0], to: [4, 0], color: 'ink', width: 1.6 }, { type: 'segment', from: [0, -3.4], to: [0, 3.4], color: 'line', width: 1, dashed: true },
      { type: 'text', x: -3.9, y: 3.2, text: `${MEDIA[s.m1][0]} (n = ${fmt(n1, 2)})`, color: 'ink' }, { type: 'text', x: -3.9, y: -3.2, text: `${MEDIA[s.m2][0]} (n = ${fmt(n2, 2)})`, color: 'ink', dy: 10 },
      { type: 'segment', from: src, to: [0, 0], color: 'red', width: 2.4 }, { type: 'arrow', from: [src[0] * 0.55, src[1] * 0.55], to: [src[0] * 0.45, src[1] * 0.45], color: 'red', head: 9 },
      { type: 'segment', from: [0, 0], to: [-src[0], src[1]], color: 'red', width: tir ? 2.4 : 1, dashed: !tir },
      { type: 'angle', at: [0, 0], from: [0, 1], to: src, color: 'red', label: `${s.th1}°`, r: 34 }];
    if (!tir) {
      const out = [3.2 * Math.sin(t2), -3.2 * Math.cos(t2)];
      items.push({ type: 'segment', from: [0, 0], to: out, color: 'red', width: 2.4 }, { type: 'angle', at: [0, 0], from: [0, -1], to: out, color: 'green', label: `${fmt(deg(t2), 1)}°`, r: 34 });
    }
    items.push({ type: 'point', x: src[0], y: src[1], color: 'red', label: 'ışık', onDrag: (x, y) => set({ th1: clamp(Math.round(deg(Math.atan2(-x, Math.max(0.01, y)))), 0, 89) }), aria: 'Gelme açısı' });
    const curve = [{ type: 'fn', f: (a) => { const v = (n1 * Math.sin(rad(a))) / n2; return v > 1 ? NaN : deg(Math.asin(v)); }, domain: [0, 89.9], color: 'green' }, { type: 'fn', f: (a) => a, domain: [0, 90], color: 'line', dashed: true }];
    if (crit) curve.push({ type: 'vline', x: crit, color: 'warn' }, { type: 'text', x: crit, y: 85, text: `sınır ${fmt(crit, 1)}°`, color: 'warn', anchor: 'end', dx: -4 });
    if (!tir) curve.push({ type: 'point', x: s.th1, y: deg(t2), color: 'green' });
    visual = <div className="kit-pair">
      <div><Plot x={[-4, 4]} y={[-3.5, 3.5]} equal axes={false} items={items} ariaLabel="İki ortam arasında kırılma" /></div>
      <div><Plot x={[0, 90]} y={[0, 90]} xTickStep={15} yTickStep={15} xLabel="gelme açısı (°)" yLabel="kırılma açısı (°)" items={curve} ariaLabel="Kırılma açısı–gelme açısı" /></div>
    </div>;
    side = <>
      <Panel title="Ortamlar (ışık kaynağını sürükle)">
        <Choice label="1. ortam (üst)" options={Object.entries(MEDIA).map(([value, [label]]) => ({ value, label }))} value={s.m1} onChange={(m1) => set({ m1 })} />
        <Choice label="2. ortam (alt)" options={Object.entries(MEDIA).map(([value, [label]]) => ({ value, label }))} value={s.m2} onChange={(m2) => set({ m2 })} />
        <Slider label="Gelme açısı" value={s.th1} min={0} max={89} step={1} unit="°" onChange={(th1) => set({ th1 })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['n₁ sin θ₁ = n₂ sin θ₂', tir ? 'çözüm yok' : `θ₂ = ${fmt(deg(t2), 1)}°`, 'ok'], ['Işık', n2 > n1 ? 'normale yaklaşır (yavaşlar)' : n2 < n1 ? 'normalden uzaklaşır (hızlanır)' : 'kırılmaz'], ['Sınır açısı', crit ? `${fmt(crit, 1)}° (sin θ_s = n₂/n₁)` : 'yok (ışık az yoğundan çok yoğuna)'], ['Durum', tir ? 'TAM YANSIMA' : 'kırılma + kısmi yansıma'], ['Hızlar', `v₁ = ${fmt(3 / n1, 2)}·10⁸, v₂ = ${fmt(3 / n2, 2)}·10⁸ m/s`]]} />
      <Steps title="Kural" lines={['Işık ortam değiştirince hızı değişir ve kırılır: n₁ sin θ₁ = n₂ sin θ₂ (açılar normalle ölçülür). Kırılma indisi n = c/v.', 'Çok yoğun (büyük n) ortama geçen ışık normale yaklaşır; az yoğuna geçen normalden uzaklaşır. Frekans değişmez, dalga boyu λ/n olur.', 'Çok yoğundan az yoğuna giderken gelme açısı sınır açısını aşarsa ışık tümüyle yansır (tam yansıma): fiber optik, elmasın parıltısı, serap.']} />
    </>;
  } else if (s.mode === 'derinlik') {
    const nw = 1.33; const fishInWater = s.view === 'balik';
    const nObj = fishInWater ? nw : 1; const nEye = fishInWater ? 1 : nw;
    const h = s.h; const obj = [0, fishInWater ? -h : h];
    const eye = [s.ex, fishInWater ? 3 : -3];
    const bend = (E) => {
      let lo = Math.min(obj[0], E[0]); let hi = Math.max(obj[0], E[0]);
      const f = (x) => nObj * ((x - obj[0]) / Math.hypot(x - obj[0], obj[1])) - nEye * ((E[0] - x) / Math.hypot(E[0] - x, E[1]));
      for (let k = 0; k < 60; k += 1) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
      return [(lo + hi) / 2, 0];
    };
    const P1 = bend(eye); const P2 = bend([eye[0] + 0.15, eye[1]]);
    const back = (P, E) => [P[0] - E[0], P[1] - E[1]];
    const d1 = back(P1, eye); const d2 = back(P2, [eye[0] + 0.15, eye[1]]);
    const den = d1[0] * d2[1] - d1[1] * d2[0];
    const tt = Math.abs(den) < 1e-9 ? 0 : ((P2[0] - P1[0]) * d2[1] - (P2[1] - P1[1]) * d2[0]) / den;
    const app = [P1[0] + d1[0] * tt, P1[1] + d1[1] * tt];
    const items = [{ type: 'rect', x: -4, y: -4, w: 8, h: 4, color: 'var(--chart-cyan)', opacity: 0.18 }, { type: 'segment', from: [-4, 0], to: [4, 0], color: 'ink', width: 1.4 },
      { type: 'segment', from: obj, to: P1, color: 'red', width: 2 }, { type: 'segment', from: P1, to: eye, color: 'red', width: 2 }, { type: 'arrow', from: [(P1[0] + eye[0]) / 2, (P1[1] + eye[1]) / 2], to: [(P1[0] + eye[0]) / 2 + (eye[0] - P1[0]) * 0.05, (P1[1] + eye[1]) / 2 + (eye[1] - P1[1]) * 0.05], color: 'red', head: 9 },
      { type: 'segment', from: P1, to: app, color: 'red', width: 1.2, dashed: true },
      { type: 'point', x: obj[0], y: obj[1], color: 'blue', r: 7, label: fishInWater ? 'balık' : 'kuş' }, { type: 'point', x: app[0], y: app[1], color: 'blue', hollow: true, r: 7, label: 'görünen' },
      { type: 'point', x: eye[0], y: eye[1], color: 'ink', label: 'göz', onDrag: (x) => set({ ex: clamp(Math.round(x * 4) / 4, -3.5, 3.5) }), aria: 'Gözlemcinin yeri' }];
    visual = <Plot x={[-4, 4]} y={[-4, 4]} equal axes={false} items={items} ariaLabel="Sudaki cismin görünür derinliği" />;
    const ideal = h * (nEye / nObj);
    side = <>
      <Panel title="Görünür derinlik (gözü sürükle)">
        <Choice options={[{ value: 'balik', label: 'Havadan suya bak (balık)' }, { value: 'kus', label: 'Sudan havaya bak (kuş)' }]} value={s.view} onChange={(view) => set({ view })} />
        <Slider label="Gerçek uzaklık h" value={s.h} min={1} max={3.5} step={0.25} unit="m" onChange={(hh) => set({ h: hh })} />
        <Slider label="Gözün yatay konumu" value={s.ex} min={-3.5} max={3.5} step={0.25} unit="m" onChange={(ex) => set({ ex })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['Dik bakışta h\' = h·n_göz/n_cisim', `${fmt(ideal, 2)} m`, 'ok'], ['Bu bakışta görünen', `${fmt(Math.abs(app[1]), 2)} m`], ['Sonuç', fishInWater ? 'Balık olduğundan yakın (yüksekte) görünür' : 'Kuş olduğundan uzak (yüksekte) görünür']]} />
      <Steps title="Kural" lines={['Göz, ışını geldiği doğrultunun uzantısında görür; kırılan ışının uzantıları görüntüde kesişir.', 'Havadan bakınca sudaki cisim daha yakın görünür: h\' = h/n (dik bakışta). Havuz olduğundan sığ görünür.', 'Sudan bakınca havadaki cisim daha uzak görünür: h\' = n·h. Eğik baktıkça fark büyür.']} />
    </>;
  } else if (s.mode === 'prizma') {
    let poly; let p0; let d0; const items = [];
    if (s.pk === 'dik') {
      poly = [[0, 0], [3, 0], [0, 3]];
      d0 = [1, 0]; p0 = [-3, 1];
    } else {
      const A = rad(s.A); const H = 3; const b = H * Math.tan(A / 2);
      poly = [[-b, 0], [b, 0], [0, H]];
      const inward = norm([H, -b]);
      const i = rad(s.inc);
      d0 = [inward[0] * Math.cos(i) - inward[1] * Math.sin(i), inward[0] * Math.sin(i) + inward[1] * Math.cos(i)];
      const M = [-b / 2, H / 2]; p0 = [M[0] - 4 * d0[0], M[1] - 4 * d0[1]];
    }
    items.push({ type: 'poly', points: poly, closed: true, color: 'navy', fill: 'var(--chart-cyan)', fillOpacity: 0.18, width: 2 });
    const beams = s.white ? SPECTRUM : [589];
    const devs = []; let tirAny = false;
    beams.forEach((nm) => {
      const n = s.white ? nOf(s.n, nm) : s.n;
      const { segs, dir, tir } = trace(poly, p0, d0, n);
      if (tir) tirAny = true;
      segs.forEach(([a, b], k) => items.push({ type: 'segment', from: a, to: b, color: s.white && k > 0 ? waveColor(nm) : s.white ? 'ink' : 'red', width: s.white && k === 0 ? 2.6 : 1.8 }));
      devs.push([nm, deg(Math.acos(clamp(dir[0] * d0[0] + dir[1] * d0[1], -1, 1)))]);
    });
    visual = <Plot x={s.pk === 'dik' ? [-3.2, 4.2] : [-5, 5]} y={s.pk === 'dik' ? [-3.5, 3.8] : [-2.5, 4.5]} equal axes={false} items={items} ariaLabel="Prizmada ışığın yolu" />;
    const crit = deg(Math.asin(1 / s.n));
    side = <>
      <Panel title="Prizma">
        <Choice options={[{ value: 'tepe', label: 'Tepe açılı prizma' }, { value: 'dik', label: 'Tam yansımalı (45°) prizma' }]} value={s.pk} onChange={(pk) => set({ pk })} />
        <Slider label="Kırılma indisi n" value={s.n} min={1.2} max={2} step={0.05} onChange={(n) => set({ n })} />
        {s.pk === 'tepe' && <Slider label="Tepe açısı A" value={s.A} min={30} max={80} step={5} unit="°" onChange={(A) => set({ A })} />}
        {s.pk === 'tepe' && <Slider label="Gelme açısı" value={s.inc} min={-10} max={80} step={5} unit="°" onChange={(inc) => set({ inc })} />}
        <Toggle label="Beyaz ışık (renklere ayrılma)" checked={s.white} onChange={(white) => set({ white })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['Prizma–hava sınır açısı', `${fmt(crit, 1)}°`], ['Tam yansıma', tirAny ? 'var' : 'yok', 'ok'], ...(s.white ? [['Sapma: kırmızı / mor', `${fmt(devs[0][1], 1)}° / ${fmt(devs[devs.length - 1][1], 1)}°`]] : [['Sapma açısı', `${fmt(devs[0][1], 1)}°`]])]} />
      <Steps title="Kural" lines={['Işık prizmaya girerken ve çıkarken iki kez kırılır ve tabana doğru sapar.', 'Kırılma indisi dalga boyuna bağlıdır: mor ışığın n\'si büyük, kırmızınınki küçüktür. Bu yüzden beyaz ışık renklere ayrılır; en çok mor, en az kırmızı sapar (gökkuşağı).', 'Dik (45°) prizmada ışık hipotenüse 45° ile gelir; n > 1,41 ise 45° sınır açısından büyüktür ve tam yansıma olur: periskop, dürbün.']} />
    </>;
  } else {
    let cells = []; let info;
    if (s.rk === 'isik' || s.rk === 'boya') {
      const add = s.rk === 'isik';
      const lights = add ? [['R', [1, 0, 0], [-0.9, 0.6], s.lr], ['G', [0, 1, 0], [0.9, 0.6], s.lg], ['B', [0, 0, 1], [0, -0.9], s.lb]]
        : [['C', [0, 1, 1], [-0.9, 0.6], s.lr], ['M', [1, 0, 1], [0.9, 0.6], s.lg], ['Y', [1, 1, 0], [0, -0.9], s.lb]];
      const step = 0.1;
      for (let x = -3; x < 3; x += step) for (let y = -2.6; y < 2.4; y += step) {
        const c = add ? [0, 0, 0] : [1, 1, 1];
        lights.forEach(([, col, [cx, cy], on]) => { if (on && Math.hypot(x + step / 2 - cx, y + step / 2 - cy) < 1.5) for (let k = 0; k < 3; k += 1) c[k] = add ? Math.min(1, c[k] + col[k]) : c[k] * col[k]; });
        cells.push({ type: 'rect', x, y, w: step + 0.005, h: step + 0.005, color: rgbCss(c), opacity: 1 });
      }
      info = add ? [['Kırmızı + yeşil', 'sarı'], ['Yeşil + mavi', 'camgöbeği'], ['Kırmızı + mavi', 'magenta'], ['Üçü birden', 'beyaz', 'ok']] : [['Camgöbeği + magenta', 'mavi'], ['Magenta + sarı', 'kırmızı'], ['Camgöbeği + sarı', 'yeşil'], ['Üçü birden', 'siyah', 'ok']];
    } else {
      const L = COLORS[s.light]; const O = COLORS[s.obj];
      const seen = [0, 1, 2].map((k) => L[k] * O[k]);
      cells = [{ type: 'rect', x: -3, y: -2.6, w: 6, h: 5, color: rgbCss(L.map((v) => v * 0.35)), opacity: 1 }, { type: 'circle', cx: 0, cy: -0.2, r: 1.3, color: 'ink', fill: rgbCss(seen), fillOpacity: 1, width: 1.5 },
        { type: 'text', x: 0, y: 1.6, text: `${LABEL[s.obj]} cisim, ${LABEL[s.light].toLowerCase()} ışıkta`, color: 'ink', anchor: 'middle' }];
      info = [['Cismin yansıttığı', nameOf(O)], ['Gelen ışık', nameOf(L)], ['Görünen renk', nameOf(seen), 'ok']];
    }
    visual = <Plot x={[-3, 3]} y={[-2.6, 2.4]} equal axes={false} items={cells} ariaLabel="Renk karışımı" />;
    side = <>
      <Panel title="Renk">
        <Choice options={[{ value: 'isik', label: 'Işık karışımı (toplama)' }, { value: 'boya', label: 'Boya/süzgeç (çıkarma)' }, { value: 'cisim', label: 'Renkli ışıkta cisim' }]} value={s.rk} onChange={(rk) => set({ rk })} />
        {s.rk !== 'cisim' && <>
          <Toggle label={s.rk === 'isik' ? 'Kırmızı ışık' : 'Camgöbeği'} checked={s.lr} onChange={(lr) => set({ lr })} />
          <Toggle label={s.rk === 'isik' ? 'Yeşil ışık' : 'Magenta'} checked={s.lg} onChange={(lg) => set({ lg })} />
          <Toggle label={s.rk === 'isik' ? 'Mavi ışık' : 'Sarı'} checked={s.lb} onChange={(lb) => set({ lb })} />
        </>}
        {s.rk === 'cisim' && <>
          <Choice label="Cismin rengi (beyaz ışıkta)" options={['beyaz', 'kirmizi', 'yesil', 'mavi', 'sari', 'magenta', 'siyah'].map((k) => ({ value: k, label: LABEL[k] }))} value={s.obj} onChange={(obj) => set({ obj })} />
          <Choice label="Işığın rengi" options={['beyaz', 'kirmizi', 'yesil', 'mavi', 'sari', 'camgobegi', 'magenta'].map((k) => ({ value: k, label: LABEL[k] }))} value={s.light} onChange={(light) => set({ light })} />
        </>}
      </Panel>
      <Readouts title="Sonuç" items={info} />
      <Steps title="Kural" lines={['Işıklar toplanarak karışır: ana renkler kırmızı, yeşil, mavi; ikisi ara rengi, üçü beyazı verir. Ekranlar böyle çalışır.', 'Boyalar ve süzgeçler ışığın bir kısmını soğurur (çıkarma): camgöbeği, magenta ve sarının üçü birden siyah verir. Yazıcılar böyle çalışır.', 'Cisim yalnız kendi rengindeki ışığı yansıtır. Kırmızı cisim yeşil ışıkta siyah görünür; beyaz cisim gelen ışığın rengini alır.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid visual={visual} side={side} /></div>;
}

const initial = { mode: 'snell', m1: 'hava', m2: 'su', th1: 40, view: 'balik', h: 2, ex: 1.5, pk: 'tepe', n: 1.5, A: 60, inc: 40, white: true, rk: 'isik', lr: true, lg: true, lb: true, obj: 'kirmizi', light: 'yesil' };

export default {
  Lab,
  initial,
  focus: [{ mode: 'snell' }, { mode: 'snell', m1: 'cam', m2: 'hava', th1: 45 }, { mode: 'prizma' }, { mode: 'renk' }],
  intro: 'Işık kaynağını sürükle ve ortamları değiştir: Snell yasası, sınır açısı ve tam yansıma canlı ölçülsün. Gözünü hareket ettirip sudaki balığın nerede göründüğünü bul. Prizmada beyaz ışığı renklere ayır, 45° prizmada tam yansımayı gör; renkli ışıkları ve boyaları karıştır.',
  lesson: [
    { id: 'snell', t: 0, title: 'Kırılma ve Snell yasası', context: 'Bardaktaki kalem kırık görünür.',
      say: 'Işık ortam değiştirince hızı değişir ve doğrultusu kırılır: n₁ sin θ₁ = n₂ sin θ₂. Çok yoğun ortama geçen ışık normale yaklaşır.',
      setup: { mode: 'snell', m1: 'hava', m2: 'su', th1: 40 }, look: 'Havadan suya: 40° → 28,9°; ışın normale yaklaştı.',
      ask: { q: 'Işık camdan havaya geçerken normale göre nasıl kırılır?', choices: ['Normale yaklaşır', 'Normalden uzaklaşır', 'Kırılmaz'], answer: 1, why: 'Az yoğun ortama geçiyor.' },
      rule: 'n₁ sin θ₁ = n₂ sin θ₂.' },
    { id: 'sinir', t: 1, title: 'Sınır açısı ve tam yansıma', say: 'Işık çok yoğundan az yoğuna geçerken kırılma açısı 90° olduğunda gelme açısı sınır açısıdır: sin θ_s = n₂/n₁. Daha büyük açıda ışık tümüyle yansır.',
      setup: { mode: 'snell', m1: 'cam', m2: 'hava', th1: 45 }, look: 'Camdan havaya, 45°: sınır açısı 41,8° aşıldı, TAM YANSIMA.',
      ask: { q: 'Elmasın (n = 2,42) hava ile sınır açısı camınkine göre nasıldır?', choices: ['Daha büyük', 'Daha küçük', 'Aynı'], answer: 1, why: 'sin θ_s = 1/n; n büyük → θ_s küçük, elmas çok parlar.' },
      rule: 'sin θ_s = n₂/n₁.' },
    { id: 'derinlik', t: 1, title: 'Görünür derinlik', say: 'Göz ışını geldiği doğrultuda görür. Havadan bakınca sudaki cisim daha yakın görünür: h\' = h/n. Sudan bakınca havadaki cisim daha uzak görünür.',
      setup: { mode: 'derinlik', view: 'balik', h: 2, ex: 1 }, look: '2 m derindeki balık yaklaşık 1,5 m\'de görünüyor.',
      ask: { q: 'Derinliği 4 m olan havuz (n = 4/3) dik bakınca kaç m derin görünür?', choices: ['3', '4', '5,3'], answer: 0, why: '4·3/4 = 3.' },
      rule: 'h\' = h·n_göz/n_cisim.' },
    { id: 'prizma', t: 2, title: 'Prizma ve renklere ayrılma', say: 'Prizmada ışık iki kez kırılır ve tabana doğru sapar. Kırılma indisi renge bağlıdır: mor en çok, kırmızı en az kırılır. Beyaz ışık tayfa ayrılır.',
      setup: { mode: 'prizma', pk: 'tepe', n: 1.5, A: 60, inc: 40, white: true }, look: 'Çıkan ışınlar kırmızıdan mora açılıyor.',
      ask: { q: 'Prizmada en çok sapan renk hangisidir?', choices: ['Kırmızı', 'Yeşil', 'Mor'], answer: 2, why: 'Mor ışığın kırılma indisi en büyük.' },
      rule: 'n_mor > n_kırmızı.' },
    { id: 'dik', t: 2, title: 'Tam yansımalı prizma', say: 'Yüzeyine dik giren ışık 45° prizmanın hipotenüsüne 45° ile çarpar. Camın sınır açısı (41,8°) 45°\'den küçük olduğu için ışık tümüyle yansır ve 90° döner.',
      setup: { mode: 'prizma', pk: 'dik', n: 1.5, white: false }, look: 'n\'yi 1,35\'e indir: tam yansıma kaybolur, ışık dışarı kaçar.',
      ask: { q: 'Tam yansımalı prizmanın kırılma indisi en az kaç olmalıdır?', choices: ['1,2', '√2 ≈ 1,41', '2'], answer: 1, why: 'sin 45° = 1/n → n = √2.' },
      rule: 'n > √2.' },
    { id: 'renk', t: 3, title: 'Işık ve boya karışımı', say: 'Kırmızı, yeşil ve mavi ışıklar toplanarak karışır, üçü beyaz verir. Boyalar ışık soğurur: camgöbeği, magenta ve sarı birlikte siyah verir. Cisim yalnız kendi rengini yansıtır.',
      setup: { mode: 'renk', rk: 'cisim', obj: 'kirmizi', light: 'yesil' }, look: 'Kırmızı cisim yeşil ışıkta siyah.',
      ask: { q: 'Kırmızı ve yeşil ışık beyaz perdede üst üste düşürülürse hangi renk görülür?', choices: ['Sarı', 'Kahverengi', 'Beyaz'], answer: 0, why: 'R + G = sarı.' },
      rule: 'Işık toplar, boya çıkarır.' },
  ],
  questions: [
    q({ id: 'snell', t: 0, exam: 'TYT', title: 'Kırılma açısı', topic: 'Işığın Kırılması',
      stem: 'Havadan (n = 1) kırılma indisi √3 olan ortama 60° gelme açısıyla gelen ışığın kırılma açısı kaç derecedir?',
      choices: { A: '15', B: '30', C: '45', D: '60', E: '90' }, answer: 'B',
      setup: { mode: 'snell', m1: 'hava', m2: 'kok3', th1: 60 }, build: 'Kırılma: havadan n = √3 ortama, 60°.', look: 'Snell satırı.',
      explanation: '1·sin 60° = √3·sin θ₂ → sin θ₂ = 1/2 → θ₂ = 30°.', rule: 'n₁ sin θ₁ = n₂ sin θ₂.' }),
    q({ id: 'sinir', t: 1, exam: 'TYT', title: 'Sınır açısı', topic: 'Tam Yansıma, Sınır Açısı ve Görünür Uzaklık',
      stem: 'Kırılma indisi √2 olan ortamdan havaya geçen ışık için sınır açısı kaç derecedir?',
      choices: { A: '30', B: '37', C: '45', D: '53', E: '60' }, answer: 'C',
      setup: { mode: 'snell', m1: 'kok2', m2: 'hava', th1: 40 }, build: 'Kırılma: n = √2 ortamdan havaya.', look: 'Sınır açısı satırı.',
      explanation: 'sin θ_s = 1/√2 → θ_s = 45°.', rule: 'sin θ_s = n₂/n₁.' }),
    q({ id: 'derinlik', t: 1, exam: 'TYT', title: 'Görünür derinlik', topic: 'Tam Yansıma, Sınır Açısı ve Görünür Uzaklık',
      stem: 'Kırılma indisi 4/3 olan suyun 2 m derinliğindeki taşa havadan dik bakan gözlemci taşı yüzeyden kaç m derinde görür?',
      choices: { A: '1', B: '1,5', C: '2', D: '2,5', E: '8/3' }, answer: 'B',
      setup: { mode: 'derinlik', view: 'balik', h: 2, ex: 0.25 }, build: 'Görünür derinlik: 2 m, göz neredeyse dik.', look: 'h\'.',
      explanation: 'h\' = h·n_hava/n_su = 2·(3/4) = 1,5 m.', rule: 'Havadan suya: daha yakın.' }),
    q({ id: 'prizma', t: 2, exam: 'TYT', title: 'Renklere ayrılma', topic: 'Işık Prizmaları',
      stem: 'Beyaz ışık cam prizmadan geçince renklere ayrılıyor.\nI. Mor ışığın camdaki kırılma indisi kırmızınınkinden büyüktür.\nII. Kırmızı ışık en çok sapar.\nIII. Renklerin camdaki hızları farklıdır.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve III', D: 'II ve III', E: 'I, II ve III' }, answer: 'C',
      setup: { mode: 'prizma', pk: 'tepe', n: 1.5, A: 60, inc: 40, white: true }, build: 'Prizma: beyaz ışık.', look: 'Sapma satırı.',
      explanation: 'n_mor > n_kırmızı (I doğru); en çok mor sapar (II yanlış); v = c/n renge göre farklı (III doğru).', rule: 'Mor çok, kırmızı az kırılır.' }),
    q({ id: 'renk', t: 3, exam: 'TYT', title: 'Renkli ışıkta cisim', topic: 'Renk',
      stem: 'Beyaz ışıkta sarı görünen bir cisim, yalnız kırmızı ışıkla aydınlatılan bir odada hangi renkte görünür?',
      choices: { A: 'Sarı', B: 'Kırmızı', C: 'Yeşil', D: 'Siyah', E: 'Turuncu' }, answer: 'B',
      setup: { mode: 'renk', rk: 'cisim', obj: 'sari', light: 'kirmizi' }, build: 'Renkler: sarı cisim, kırmızı ışık.', look: 'Görünen renk.',
      explanation: 'Sarı cisim kırmızı ve yeşili yansıtır. Yalnız kırmızı geldiğinden kırmızıyı yansıtır ve kırmızı görünür.', rule: 'Görünen = gelen ∩ yansıtılan.' }),
  ],
  tips: [
    { title: 'Snell', see: '"kırılma indisi", "gelme açısı"', look: 'Kırılma ve tam yansıma.', rule: 'n₁ sin θ₁ = n₂ sin θ₂; açılar normalle.', trap: 'Açıyı yüzeyle ölçmek.' },
    { title: 'Tam yansıma', see: '"sınır açısı", "fiber", "ışık dışarı çıkamıyor"', look: 'Camdan havaya.', rule: 'Yalnız çok yoğundan az yoğuna; sin θ_s = n₂/n₁.' },
    { title: 'Görünür uzaklık', see: '"dik bakan gözlemci"', look: 'Görünür derinlik.', rule: 'h\' = h·n_göz/n_cisim.' },
    { title: 'Renk', see: '"… ışıkta … görünür"', look: 'Renkler.', rule: 'Işık toplar (RGB), boya çıkarır (CMY); cisim kendi rengini yansıtır.' },
  ],
};
