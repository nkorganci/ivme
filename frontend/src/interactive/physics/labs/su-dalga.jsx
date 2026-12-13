import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { PlayBar, clamp, clipLine, fmt, q, rad, useClock } from '../labkit.jsx';

const MODES = [{ value: 'yansima', label: 'Yansıma' }, { value: 'kirilma', label: 'Derinlik ve kırılma' }, { value: 'kirinim', label: 'Kırınım' }, { value: 'girisim', label: 'Girişim' }];
const BOX = [-6, 6, -4.5, 4.5];

/** Doğrusal dalga tepeleri: yayılma yönü d (birim), dalga boyu λ, faz kayması; kutu içinde kırpılmış. */
function fronts(d, lam, phase, box, color, width = 2.4) {
  const out = [];
  const [x0, x1, y0, y1] = box;
  const corners = [[x0, y0], [x0, y1], [x1, y0], [x1, y1]].map(([x, y]) => x * d[0] + y * d[1]);
  const lo = Math.floor(Math.min(...corners) / lam - phase) - 1; const hi = Math.ceil(Math.max(...corners) / lam - phase) + 1;
  for (let n = lo; n <= hi; n += 1) {
    const seg = clipLine(d, (n + phase) * lam, box);
    if (seg) out.push({ type: 'segment', from: seg[0], to: seg[1], color, width });
  }
  return out;
}
/** Dairesel dalga tepeleri (merkez c), yalnız kutu içinde görünür; clip fonksiyonu ile yarı düzleme sınırlanır. */
function circles(c, lam, phase, rmax, color, keep = () => true, width = 2.2) {
  const out = [];
  for (let n = 0; n * lam < rmax + lam; n += 1) {
    const r = (n + (phase % 1)) * lam;
    if (r <= 0.05) continue;
    const pts = Array.from({ length: 121 }, (_, i) => { const a = (2 * Math.PI * i) / 120; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; });
    let run = [];
    for (const p of pts) { if (keep(p) && p[0] >= BOX[0] && p[0] <= BOX[1] && p[1] >= BOX[2] && p[1] <= BOX[3]) run.push(p); else { if (run.length > 1) out.push({ type: 'poly', points: run, color, width }); run = []; } }
    if (run.length > 1) out.push({ type: 'poly', points: run, color, width });
  }
  return out;
}

function Reflection({ s, t }) {
  const lam = s.lam; const phase = (s.f * t) % 1;
  const items = [{ type: 'segment', from: [-6, -3], to: [6, -3], color: 'black', width: 6 }, { type: 'text', x: 5.8, y: -3, text: 'engel', anchor: 'end', dy: 16, color: 'ink' }];
  const box = [BOX[0], BOX[1], -3, BOX[3]];
  if (s.src === 'duz') {
    const i = rad(s.inc);
    const din = [Math.sin(i), -Math.cos(i)]; const dref = [Math.sin(i), Math.cos(i)];
    items.push(...fronts(din, lam, -phase, box, 'blue'), ...fronts(dref, lam, -phase + (3 * Math.cos(i) * 2) / lam, box, 'red', 1.6));
    items.push({ type: 'arrow', from: [-3 * din[0] - 1, 0 - 3 * din[1] - 3], to: [-1, -3], color: 'blue', width: 2.4 }, { type: 'arrow', from: [-1, -3], to: [-1 + 3 * dref[0], -3 + 3 * dref[1]], color: 'red', width: 2.4 });
    items.push({ type: 'segment', from: [-1, -3], to: [-1, 1], color: 'line', dashed: true }, { type: 'angle', at: [-1, -3], from: [-1, 0], to: [-1 - 3 * din[0], -3 - 3 * din[1]], label: `${fmt(s.inc)}°`, color: 'blue', r: 40 }, { type: 'angle', at: [-1, -3], from: [-1, 0], to: [-1 + 3 * dref[0], -3 + 3 * dref[1]], label: `${fmt(s.inc)}°`, color: 'red', r: 52 });
  } else {
    const S = [0, s.h - 3]; const Si = [0, -3 - s.h];
    items.push(...circles(S, lam, phase, 14, 'blue', (p) => p[1] > -3), ...circles(Si, lam, phase, 14, 'red', (p) => p[1] > -3, 1.6));
    items.push({ type: 'point', x: S[0], y: S[1], color: 'blue', label: 'K' }, { type: 'point', x: Si[0], y: Si[1], color: 'red', label: "K' (görüntü)", hollow: true });
  }
  return items;
}

function Refraction({ s, t }) {
  const v1 = 1; const v2 = s.depth; // derinlik oranı ~ hız oranı (sığda yavaş)
  const lam1 = s.lam; const lam2 = s.lam * v2 / v1;
  const i = rad(s.inc); const sr = (Math.sin(i) * v2) / v1;
  const r = Math.asin(clamp(sr, -1, 1));
  const phase = (s.f * t) % 1;
  const d1 = [Math.sin(i), -Math.cos(i)]; const d2 = [Math.sin(r), -Math.cos(r)];
  const items = [{ type: 'rect', x: -6, y: -4.5, w: 12, h: 4.5, color: 'var(--chart-cyan)', opacity: 0.12 },
    ...fronts(d1, lam1, -phase, [BOX[0], BOX[1], 0, BOX[3]], 'blue'), ...fronts(d2, lam2, -phase, [BOX[0], BOX[1], BOX[2], 0], 'blue'),
    { type: 'hline', y: 0, color: 'black', width: 2, dashed: false }, { type: 'text', x: 5.8, y: 0.3, text: 'derin', anchor: 'end', color: 'ink' }, { type: 'text', x: 5.8, y: -0.6, text: 'sığ', anchor: 'end', color: 'ink' },
    { type: 'segment', from: [0, 3], to: [0, -3], color: 'line', dashed: true },
    { type: 'arrow', from: [-3 * d1[0], -3 * d1[1]], to: [0, 0], color: 'red', width: 2.4 }, { type: 'arrow', from: [0, 0], to: [3 * d2[0], 3 * d2[1]], color: 'red', width: 2.4 }];
  if (s.inc > 0) items.push({ type: 'angle', at: [0, 0], from: [0, 3], to: [-3 * d1[0], -3 * d1[1]], label: 'i', color: 'red', r: 36 }, { type: 'angle', at: [0, 0], from: [0, -3], to: [3 * d2[0], 3 * d2[1]], label: 'r', color: 'red', r: 36 });
  return { items, lam1, lam2, r: (r * 180) / Math.PI, v2 };
}

function Diffraction({ s, t }) {
  const lam = s.lam; const phase = (s.f * t) % 1; const w = s.slit;
  const items = [{ type: 'segment', from: [-6, 0], to: [-w / 2, 0], color: 'black', width: 6 }, { type: 'segment', from: [w / 2, 0], to: [6, 0], color: 'black', width: 6 }];
  items.push(...fronts([0, -1], lam, -phase, [BOX[0], BOX[1], 0, BOX[3]], 'blue'));
  // Yarıktan sonra: düz kısım (yarık genişliği kadar) + kenarlarda bükülen yaylar; w ≤ λ ise tümüyle dairesel
  const ratio = lam / w;
  for (let n = 0; n < 12; n += 1) {
    const rr = (n + (phase % 1)) * lam;
    if (rr <= 0.05 || rr > 6) continue;
    const spread = Math.min(Math.PI / 2, ratio > 1 ? Math.PI / 2 : Math.PI / 2 * ratio + 0.15);
    const fade = (a) => a;
    if (ratio >= 1) {
      const pts = Array.from({ length: 61 }, (_, k) => { const a = -Math.PI + (Math.PI * k) / 60; return [rr * Math.cos(a), rr * Math.sin(a)]; }).filter(([x, y]) => x >= -6 && x <= 6 && y >= -4.5);
      items.push({ type: 'poly', points: pts, color: 'blue', width: 2.2 });
    } else {
      items.push({ type: 'segment', from: [-w / 2, -rr], to: [w / 2, -rr], color: 'blue', width: 2.4 });
      const arc = (sgn) => Array.from({ length: 21 }, (_, k) => { const a = (spread * k) / 20; return [sgn * (w / 2 + rr * Math.sin(a)), -rr * Math.cos(a)]; }).filter(([x, y]) => Math.abs(x) <= 6 && y >= -4.5);
      items.push({ type: 'poly', points: arc(1), color: 'blue', width: 1.8 }, { type: 'poly', points: arc(-1), color: 'blue', width: 1.8 });
      void fade;
    }
  }
  return { items, ratio };
}

function Interference({ s, set, t }) {
  const lam = s.lam; const phase = (s.f * t) % 1; const d = s.d;
  const S1 = [-d / 2, -3]; const S2 = [d / 2, -3];
  const items = [...circles(S1, lam, phase, 12, 'blue', (p) => p[1] >= -3, 1.4), ...circles(S2, lam, phase, 12, 'red', (p) => p[1] >= -3, 1.4)];
  // Düğüm çizgileri: |PS1 − PS2| = (n − ½)λ, hiperbol kolları
  const nodes = [];
  for (let n = 1; (n - 0.5) * lam < d; n += 1) nodes.push((n - 0.5) * lam);
  const hyper = (delta, sign) => {
    const a = delta / 2; const c = d / 2; const b = Math.sqrt(Math.max(1e-9, c * c - a * a));
    return Array.from({ length: 60 }, (_, k) => { const u = (k / 59) * 3; return [sign * a * Math.cosh(u), b * Math.sinh(u) - 3]; }).filter(([x, y]) => Math.abs(x) <= 6 && y <= 4.5);
  };
  if (s.lines) nodes.forEach((delta) => { items.push({ type: 'poly', points: hyper(delta, 1), color: 'black', width: 1.6, dashed: true }, { type: 'poly', points: hyper(delta, -1), color: 'black', width: 1.6, dashed: true }); });
  if (s.lines) items.push({ type: 'segment', from: [0, -3], to: [0, 4.5], color: 'green', width: 1.6, dashed: true });
  const P = [s.px, s.py];
  const r1 = Math.hypot(P[0] - S1[0], P[1] - S1[1]); const r2 = Math.hypot(P[0] - S2[0], P[1] - S2[1]);
  const pd = Math.abs(r1 - r2) / lam;
  items.push({ type: 'segment', from: S1, to: P, color: 'blue', dashed: true, width: 1.4 }, { type: 'segment', from: S2, to: P, color: 'red', dashed: true, width: 1.4 });
  items.push({ type: 'point', x: S1[0], y: S1[1], color: 'blue', label: 'K₁' }, { type: 'point', x: S2[0], y: S2[1], color: 'red', label: 'K₂' });
  items.push({ type: 'point', x: P[0], y: P[1], color: 'black', r: 7, label: 'P', onDrag: (x, y) => set({ px: clamp(x, -5.8, 5.8), py: clamp(y, -2.8, 4.4) }), aria: 'P noktası' });
  return { items, pd, r1, r2, nodeCount: nodes.length * 2 };
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const clock = useClock(20, [s.mode], 1, true);
  const [t] = clock;
  const top = <PlayBar clock={clock} T={20} label="▶ Dalgalandır" />;
  const choice = <Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} />;
  const plot = (items, label) => <Plot x={[BOX[0], BOX[1]]} y={[BOX[2], BOX[3]]} equal axes={false} items={items} ariaLabel={label} />;
  const common = <>
    <Slider label="Frekans f" value={s.f} min={0.25} max={2} step={0.25} unit="Hz" onChange={(f) => set({ f })} />
    <Slider label={s.mode === 'kirilma' ? 'Dalga boyu λ (derin bölgede)' : 'Dalga boyu λ'} value={s.lam} min={0.5} max={3} step={0.25} unit="cm" onChange={(lam) => set({ lam })} />
  </>;
  let visual; let side;
  if (s.mode === 'yansima') {
    visual = plot(Reflection({ s, t }), 'Dalga leğeninde yansıma');
    side = <>
      <Panel title="Kaynak">{common}
        <Choice options={[{ value: 'duz', label: 'Doğrusal dalga' }, { value: 'nokta', label: 'Noktasal kaynak' }]} value={s.src} onChange={(src) => set({ src })} />
        {s.src === 'duz' ? <Slider label="Gelme açısı (normalle)" value={s.inc} min={0} max={70} step={5} unit="°" onChange={(inc) => set({ inc })} />
          : <Slider label="Kaynağın engele uzaklığı" value={s.h} min={1} max={5} step={0.5} unit="cm" onChange={(h) => set({ h })} />}
      </Panel>
      <Readouts title="Gözlem" items={[['Hız', `v = λ·f = ${fmt(s.lam * s.f, 2)} cm/s (yansıyanda da aynı)`], ['Açılar', s.src === 'duz' ? `gelme = yansıma = ${fmt(s.inc)}°` : 'Yansıyan dalgalar engelin arkasındaki görüntü noktasından (K\') çıkıyormuş gibi yayılır.', 'ok']]} />
      <Steps title="Kural" lines={['Gelme açısı = yansıma açısı (açılar normalle ölçülür; dalga tepesiyle engel arasındaki açı da aynı).', 'Yansımada hız, dalga boyu ve frekans değişmez.', 'Düz engelden yansıyan dairesel dalgalar engele göre simetrik noktadan çıkıyormuş gibi görünür.']} />
    </>;
  } else if (s.mode === 'kirilma') {
    const r = Refraction({ s, t });
    visual = plot(r.items, 'Derin ve sığ bölgede dalga tepeleri');
    side = <>
      <Panel title="Leğen">{common}
        <Slider label="Sığ bölgede hız oranı v₂/v₁" value={s.depth} min={0.3} max={1} step={0.05} onChange={(depth) => set({ depth })} />
        <Slider label="Gelme açısı" value={s.inc} min={0} max={70} step={5} unit="°" onChange={(inc) => set({ inc })} />
      </Panel>
      <Readouts title="Derinden sığa" items={[['Frekans', `${fmt(s.f)} Hz (değişmez)`], ['Dalga boyu', `${fmt(r.lam1, 2)} → ${fmt(r.lam2, 2)} cm`, 'ok'], ['Hız', `${fmt(s.lam * s.f, 2)} → ${fmt(r.lam2 * s.f, 2)} cm/s`], ['Kırılma açısı', `sin r = sin i·v₂/v₁ → r = ${fmt(r.r, 1)}°`]]} />
      <Steps title="Kural" lines={['Sığ suda dalgalar yavaşlar: v ve λ küçülür, f aynı kalır (kaynak belirler).', 'Sınıra eğik gelen dalga kırılır: yavaşladığı ortamda normale yaklaşır. sin i / sin r = v₁/v₂ = λ₁/λ₂.', 'Dik gelen dalga kırılmaz ama yine yavaşlar ve dalga boyu kısalır.']} />
    </>;
  } else if (s.mode === 'kirinim') {
    const d = Diffraction({ s, t });
    visual = plot(d.items, 'Yarıkta kırınım');
    side = <>
      <Panel title="Yarık">{common}
        <Slider label="Yarık genişliği w" value={s.slit} min={0.5} max={6} step={0.25} unit="cm" onChange={(slit) => set({ slit })} />
      </Panel>
      <Readouts title="Gözlem" items={[['λ / w', fmt(d.ratio, 2)], ['Kırınım', d.ratio >= 1 ? 'Belirgin: dalga yarıktan noktasal kaynak gibi yayılır.' : d.ratio > 0.4 ? 'Orta: kenarlarda bükülme.' : 'Zayıf: dalga büyük ölçüde düz geçer.', 'ok']]} />
      <Steps title="Kural" lines={['Kırınım: dalganın engel kenarından ya da dar yarıktan geçerken bükülmesi.', 'Yarık dalga boyuna göre ne kadar darsa kırınım o kadar belirgindir (w ≤ λ).', 'Kırınımı artırmak için λ\'yı büyüt (frekansı düşür) ya da yarığı daralt.', 'Kırınımda hız, frekans ve dalga boyu değişmez.']} />
    </>;
  } else {
    const g = Interference({ s, set, t });
    const isNode = Math.abs(g.pd - Math.round(g.pd)) > 0.4; const nearest = Math.round(g.pd * 2) / 2;
    visual = plot(g.items, 'İki kaynaktan girişim');
    side = <>
      <Panel title="İki eş fazlı kaynak">{common}
        <Slider label="Kaynaklar arası uzaklık d" value={s.d} min={1} max={8} step={0.5} unit="cm" onChange={(dd) => set({ d: dd })} />
        <Toggle label="Düğüm (kesikli) ve merkez (yeşil) çizgileri" checked={s.lines} onChange={(lines) => set({ lines })} />
      </Panel>
      <Readouts title="P noktası" items={[
        ['Yol farkı', `|PK₁ − PK₂| = |${fmt(g.r1, 2)} − ${fmt(g.r2, 2)}| = ${fmt(g.pd, 2)}·λ`, 'ok'],
        ['Tür', Number.isInteger(nearest) ? `${nearest === 0 ? 'Merkez' : `${nearest}.`} katar (dalgalar güçlenir)` : `${Math.round(nearest + 0.5)}. düğüm çizgisi (dalgalar söner)`],
        ['Düğüm çizgisi sayısı', `${g.nodeCount} (kaynaklar arasında (n − ½)λ < d)`],
      ]} />
      <Steps title="Kural" lines={['Eş fazlı kaynaklarda yol farkı nλ → katar (tepe+tepe), (n − ½)λ → düğüm (tepe+çukur).', 'Merkez doğrusu her zaman katardır (yol farkı 0).', 'λ küçülür ya da d büyürse düğüm çizgisi sayısı artar, çizgiler sıklaşır.']} />
      {isNode && <Note>P bir düğüm çizgisi yakınında: burada su neredeyse durgun.</Note>}
    </>;
  }
  return <div className="kit-lab">{choice}<LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'yansima', f: 1, lam: 1.5, src: 'duz', inc: 30, h: 2.5, depth: 0.6, slit: 3, d: 4, lines: true, px: 2, py: 2 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'yansima' }, { mode: 'kirilma' }, { mode: 'kirinim' }],
  intro: 'Dalga leğenini üstten izle (çizgiler dalga tepeleri). Doğrusal ve dairesel dalgaları engelden yansıt, sığ bölgeye geçirip kırılmayı gör, yarıktan geçirip kırınımı ölç, iki kaynaktan girişim desenini ve düğüm çizgilerini incele.',
  lesson: [
    { id: 'yansima', t: 0, title: 'Engelden yansıma', context: 'Havuz kenarına çarpan dalgalar geri dönerken gelen dalgalarla kesişir.',
      say: 'Dalga leğenine yukarıdan bakınca dalga tepeleri parlak çizgiler olarak görünür. Doğrusal bir dalga engele eğik çarptığında aynı açıyla yansır: gelme açısı = yansıma açısı.\nYansıma aynı ortamda olduğu için hız, frekans ve dalga boyu değişmez.',
      setup: { mode: 'yansima', src: 'duz', inc: 30, lam: 1.5, f: 1 }, look: 'Mavi gelen, kırmızı yansıyan tepeler. Açıyı değiştir: iki açı birlikte değişiyor.',
      ask: { q: 'Yansıyan dalganın dalga boyu gelen dalgaya göre nasıldır?', choices: ['Daha kısa', 'Aynı', 'Daha uzun'], answer: 1, why: 'Ortam aynı → hız aynı; frekans kaynağa bağlı, aynı. λ = v/f aynı.' },
      rule: 'Gelme = yansıma açısı; v, f, λ değişmez.' },
    { id: 'nokta', t: 0, title: 'Dairesel dalganın yansıması', say: 'Noktasal kaynaktan çıkan dairesel dalgalar düz engelden yansıyınca, engelin arkasında simetrik bir noktadan (görüntü) çıkıyormuş gibi yayılır — düzlem aynadaki görüntü gibi.',
      setup: { mode: 'yansima', src: 'nokta', h: 2.5, lam: 1.5, f: 1 }, look: 'Kırmızı halkalar K\' merkezli. Kaynağı engele yaklaştır.',
      ask: { q: 'Kaynak engelden 3 cm uzaktaysa yansıyan dalgaların merkezi nerede görünür?', choices: ['Kaynağın üstünde', 'Engelin 3 cm arkasında', 'Engelin üzerinde'], answer: 1, why: 'Görüntü engele göre simetrik: engelin diğer tarafında 3 cm.' },
      rule: 'Düz engelde yansıyan dairesel dalga, simetrik görüntü noktasından yayılır.' },
    { id: 'derinlik', t: 1, title: 'Sığ suda dalga yavaşlar', context: 'Kıyıya yaklaşan dalgalar sıklaşır ve kıyıya paralel hâle gelir.',
      say: 'Su dalgalarının hızı derinliğe bağlıdır: sığ suda yavaştır. Kaynak aynı olduğu için frekans değişmez; v = λf\'den dalga boyu da kısalır.\nDik gelen dalgalar yön değiştirmez, yalnız sıklaşır.',
      setup: { mode: 'kirilma', inc: 0, depth: 0.6, lam: 1.5, f: 1 }, look: 'Sığ bölgede tepeler daha sık: λ 1,5 → 0,9 cm.',
      ask: { q: 'Derin bölgeden sığ bölgeye geçen dalganın hangi niceliği değişmez?', choices: ['Hız', 'Dalga boyu', 'Frekans'], answer: 2, why: 'Frekansı kaynak belirler; ortam değişse de aynı kalır.' },
      rule: 'Ortam değişince f sabit; v ve λ birlikte değişir.' },
    { id: 'kirilma', t: 1, title: 'Eğik gelişte kırılma', say: 'Sınıra eğik gelen dalga tepesinin bir ucu önce yavaşlar, tepe döner: dalga kırılır. Yavaşladığı (sığ) ortamda normale yaklaşır.\nsin i / sin r = v₁/v₂ = λ₁/λ₂.',
      setup: { mode: 'kirilma', inc: 40, depth: 0.6, lam: 1.5, f: 1 }, look: 'Kırmızı ok sığ bölgede normale yaklaşıyor; r ≈ 22,7°.',
      ask: { q: 'Dalga sığdan derine geçerse ne olur?', choices: ['Normale yaklaşır', 'Normalden uzaklaşır', 'Yön değiştirmez'], answer: 1, why: 'Hızlandığı ortamda normalden uzaklaşır.' },
      rule: 'Yavaş ortamda normale yakın, hızlı ortamda uzak.' },
    { id: 'kirinim', t: 2, title: 'Yarıkta kırınım', context: 'Liman girişinden geçen dalgalar limanın içinde yelpaze gibi açılır.',
      say: 'Dalga dar bir yarıktan geçerken yarığın arkasına doğru bükülür. Yarık dalga boyuna göre dar ise (w ≤ λ) yarık yeni bir noktasal kaynak gibi davranır.',
      setup: { mode: 'kirinim', slit: 3, lam: 1.5, f: 1 }, look: 'w = 3 cm, λ = 1,5 cm: kırınım zayıf. Yarığı 1 cm\'ye daralt.',
      ask: { q: 'Kırınımı artırmak için frekans nasıl değiştirilmeli?', choices: ['Artırılmalı', 'Azaltılmalı', 'Frekans etkilemez'], answer: 1, why: 'Frekans azalınca aynı ortamda λ büyür; λ/w artar.' },
      rule: 'λ/w büyüdükçe kırınım belirginleşir.' },
    { id: 'girisim', t: 2, title: 'İki kaynaktan girişim', say: 'İki eş fazlı kaynaktan çıkan dalgalar üst üste biner. Bir noktaya iki kaynaktan gelen yolların farkı λ\'nın tam katıysa (nλ) dalgalar güçlenir (katar); yarım fazlası ise ((n − ½)λ) söner (düğüm).\nP noktasını sürükle ve yol farkını oku.',
      setup: { mode: 'girisim', d: 4, lam: 1.5, f: 1, lines: true, px: 2, py: 2 }, look: 'Kesikli siyah eğriler düğüm çizgileri; aralarındaki bölgeler katarlar.',
      ask: { q: 'd = 4 cm, λ = 1,5 cm iken kaynaklar arasında kaç düğüm çizgisi vardır?', choices: ['2', '4', '6'], answer: 2, why: '(n − ½)·1,5 < 4 koşulunu n = 1, 2, 3 sağlar (0,75; 2,25; 3,75 cm). Her değer merkezin iki yanında birer çizgi verir: 3 × 2 = 6.' },
      rule: 'Katar: Δ = nλ; düğüm: Δ = (n − ½)λ. Düğüm sayısı = 2 × {(n − ½)λ < d olan n sayısı}.' },
  ],
  questions: [
    q({ id: 'derin-sig', t: 1, exam: 'TYT', title: 'Derinden sığa', topic: 'Su dalgalarının hızı ve kırılması',
      stem: 'Bir dalga leğeninde doğrusal dalgalar derin bölgeden sığ bölgeye geçiyor.\nDalgaların hızı, frekansı ve dalga boyu nasıl değişir?',
      choices: { A: 'Hepsi azalır', B: 'Hız ve dalga boyu azalır, frekans değişmez', C: 'Hız azalır, frekans ve dalga boyu değişmez', D: 'Frekans azalır, diğerleri değişmez', E: 'Hız ve frekans azalır, dalga boyu değişmez' }, answer: 'B',
      setup: { mode: 'kirilma', inc: 0, depth: 0.6, lam: 1.5, f: 1 }, build: 'Derinlik: dik geliş, v₂/v₁ = 0,6.', look: 'λ 1,5 → 0,9; f aynı.',
      explanation: 'Sığ suda hız azalır. Frekans kaynağa bağlı, değişmez. λ = v/f azalır.', rule: 'f sabit, v ∝ λ.' }),
    q({ id: 'kirilma-oran', t: 1, exam: 'TYT', title: 'Kırılma ve dalga boyu', topic: 'Su dalgalarının hızı ve kırılması',
      stem: 'Derin bölgede dalga boyu 3 cm olan doğrusal su dalgaları sığ bölgeye geçince dalga boyu 2 cm oluyor. Derin bölgede dalgaların hızı 12 cm/s\'dir.\nSığ bölgede hız kaç cm/s\'dir?',
      choices: { A: '4', B: '6', C: '8', D: '12', E: '18' }, answer: 'C',
      setup: { mode: 'kirilma', inc: 30, depth: 0.65, lam: 3, f: 1 }, build: 'Derinlik: λ = 3 cm, hız oranı ≈ 2/3.', look: 'λ₂/λ₁ = v₂/v₁.',
      explanation: 'f sabit → v₂/v₁ = λ₂/λ₁ = 2/3 → v₂ = 8 cm/s. (f = 12/3 = 4 Hz; v₂ = 4·2 = 8.)', rule: 'f sabit olduğundan hız oranı = dalga boyu oranı.' }),
    q({ id: 'kirinim', t: 2, exam: 'AYT', title: 'Kırınımı artırma', topic: 'Su dalgalarında kırınım',
      stem: 'Dalga leğeninde doğrusal dalgalar bir yarıktan geçiyor. Kırınımın daha belirgin olması için;\nI. yarık genişliğini azaltmak,\nII. dalga kaynağının frekansını artırmak,\nIII. leğendeki suyun derinliğini artırmak\nişlemlerinden hangileri tek başına yapılabilir?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'I ve III', E: 'II ve III' }, answer: 'D',
      setup: { mode: 'kirinim', slit: 3, lam: 1.5, f: 1 }, build: 'Kırınım: önce yarığı daralt, sonra λ\'yı büyüt.', look: 'λ/w büyüdükçe dairesel yayılma artıyor.',
      explanation: 'Kırınım λ/w ile artar. Yarığı daraltmak (I) ve derinliği artırmak (hız ve λ artar, III) işe yarar. Frekansı artırmak λ\'yı küçültür (II yanlış).', rule: 'λ/w ↑ → kırınım ↑.' }),
    q({ id: 'girisim', t: 2, exam: 'AYT', title: 'Yol farkı', topic: 'Su dalgalarında girişim',
      stem: 'Eş fazlı K₁ ve K₂ kaynaklarının oluşturduğu dalgaların dalga boyu 2 cm\'dir. P noktasının K₁\'e uzaklığı 9 cm, K₂\'ye uzaklığı 4 cm\'dir.\nP noktası için hangisi doğrudur?',
      choices: { A: '2. katar', B: '3. düğüm çizgisi', C: '2. düğüm çizgisi', D: '3. katar', E: 'Merkez katar' }, answer: 'B',
      setup: { mode: 'girisim', d: 6, lam: 2, f: 1, lines: true, px: 4.2, py: 1 }, build: 'Girişim: d = 6 cm, λ = 2 cm; P\'yi yol farkı 2,5λ olacak yere sürükle.', look: 'Yol farkı 2,5λ → 3. düğüm.',
      explanation: 'Yol farkı 9 − 4 = 5 cm = 2,5λ = (3 − ½)λ → 3. düğüm çizgisi.', rule: 'Δ/λ tam sayı → katar; buçuklu → düğüm (n = Δ/λ + ½).' }),
  ],
  tips: [
    { title: 'Yansıma', see: '"engel", "gelme açısı"', look: 'Yansıma modu.', rule: 'Gelme = yansıma; v, f, λ aynı.' },
    { title: 'Derinlik', see: '"sığ bölge", "derin bölge"', look: 'Kırılma modu.', rule: 'Sığda v ve λ küçük; f sabit. Eğik gelişte sığda normale yaklaşır.' },
    { title: 'Kırınım', see: '"yarık", "kırınım daha belirgin"', look: 'Kırınım modu, λ/w.', rule: 'λ/w ↑ → kırınım ↑.', trap: 'Frekansı artırmak kırınımı azaltır.' },
    { title: 'Girişim', see: '"eş fazlı kaynaklar", "yol farkı", "düğüm çizgisi"', look: 'Girişim modunda P noktası.', rule: 'Δ = nλ katar, Δ = (n − ½)λ düğüm.' },
  ],
};
