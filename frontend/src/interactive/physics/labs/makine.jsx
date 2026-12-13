import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { PlayBar, block, clamp, fmt, force, q, rad, useClock } from '../labkit.jsx';

const MODES = [{ value: 'kaldirac', label: 'Kaldıraç' }, { value: 'makara', label: 'Makara ve palanga' }, { value: 'egik', label: 'Eğik düzlem ve vida' }, { value: 'cikrik', label: 'Çıkrık, dişli ve kasnak' }];
const ROPES = [{ value: 1, label: 'Sabit makara' }, { value: 2, label: 'Hareketli makara' }, { value: 3, label: 'Palanga (3 ip)' }, { value: 4, label: 'Palanga (4 ip)' }, { value: 6, label: 'Palanga (6 ip)' }];

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const clock = useClock(3, [s.mode, s.n, s.L, s.h], 1, false);
  const [t] = clock;
  let visual; let side; let top = null;
  if (s.mode === 'kaldirac') {
    const a = Math.abs(s.xf - s.xs); const b = Math.abs(s.xl - s.xs);
    const F = a > 0.05 ? (s.G * b) / a : Infinity;
    const between = (p, u, v) => (p - u) * (p - v) < 0;
    const kind = between(s.xs, s.xf, s.xl) ? '1. tip (destek ortada): makas, tahterevalli' : between(s.xl, s.xf, s.xs) ? '2. tip (yük ortada): el arabası, ceviz kıracağı' : '3. tip (kuvvet ortada): cımbız, maşa — kuvvetten kayıp, yoldan kazanç';
    const sameSide = (s.xf - s.xs) * (s.xl - s.xs) > 0;
    const items = [{ type: 'rect', x: -5, y: 1, w: 10, h: 0.25, color: 'warn', opacity: 0.7 }, { type: 'poly', points: [[s.xs - 0.5, 0], [s.xs + 0.5, 0], [s.xs, 1]], closed: true, color: 'black', fill: 'black', fillOpacity: 0.5 },
      ...block({ x: s.xl - 0.45, y: 1.25, w: 0.9, h: 0.9, label: `${s.G} N`, color: 'blue' }),
      ...force([s.xf, sameSide ? 1 : 2.6], [0, sameSide ? F : -F], Math.min(0.03, 1.6 / Math.max(F, 1)), 'red', `F = ${Number.isFinite(F) ? fmt(F, 1) : '∞'} N`, 0.6),
      { type: 'segment', from: [s.xs, 0.6], to: [s.xf, 0.6], color: 'red', width: 1.4 }, { type: 'text', x: (s.xs + s.xf) / 2, y: 0.6, text: `a = ${fmt(a, 1)}`, anchor: 'middle', dy: 14, color: 'red' },
      { type: 'segment', from: [s.xs, 0.35], to: [s.xl, 0.35], color: 'blue', width: 1.4 }, { type: 'text', x: (s.xs + s.xl) / 2, y: 0.35, text: `b = ${fmt(b, 1)}`, anchor: 'middle', dy: 14, color: 'blue' },
      { type: 'point', x: s.xs, y: 0.5, color: 'black', r: 7, onDrag: (x) => set({ xs: clamp(Math.round(x * 2) / 2, -5, 5) }), aria: 'Destek noktası' },
      { type: 'point', x: s.xl, y: 2.4, color: 'blue', r: 7, onDrag: (x) => set({ xl: clamp(Math.round(x * 2) / 2, -5, 5) }), aria: 'Yükün yeri' },
      { type: 'point', x: s.xf, y: 1.12, color: 'red', r: 7, onDrag: (x) => set({ xf: clamp(Math.round(x * 2) / 2, -5, 5) }), aria: 'Kuvvetin yeri' }];
    visual = <Plot x={[-5.5, 5.5]} y={[-0.5, 4.5]} equal axes={false} items={items} ariaLabel="Kaldıraç" />;
    side = <>
      <Panel title="Kaldıraç (noktaları sürükle)"><Slider label="Yük G" value={s.G} min={10} max={200} step={10} unit="N" onChange={(G2) => set({ G: G2 })} /></Panel>
      <Readouts title="Denge" items={[['Moment eşitliği', `F·a = G·b → F = ${s.G}·${fmt(b, 1)}/${fmt(a, 1)} = ${Number.isFinite(F) ? fmt(F, 1) : '∞'} N`, 'ok'], ['Kuvvet kazancı', `G/F = a/b = ${b > 0.05 ? fmt(a / b, 2) : '∞'}`], ['Tür', kind], ['Yol', `yük 1 cm kalkarken kuvvet ${b > 0.05 ? fmt(a / b, 2) : '—'} cm yol alır`]]} />
      <Steps title="Kural" lines={['Kaldıraç destek etrafında döner: dengede F·(kuvvet kolu) = G·(yük kolu).', 'Kuvvet kolu uzunsa kuvvetten kazanç vardır ama yoldan kaybedilir.', 'Hiçbir basit makine işten kazanç sağlamaz: F·(kuvvetin yolu) = G·(yükün yolu) (sürtünmesiz).']} />
    </>;
  } else if (s.mode === 'makara') {
    const F = (s.G + s.Gm * (s.n > 1 ? 1 : 0)) / s.n;
    const eff = s.G / (F * s.n);
    const h = Math.min(1, t / 2.5);
    const rope = s.n * h;
    const y0 = -6 + h * 1.5; // yük
    const items = [{ type: 'rect', x: -4, y: 4, w: 8, h: 0.3, color: 'black', opacity: 0.7 }, { type: 'circle', cx: 2.4, cy: 3.4, r: 0.6, color: 'black', width: 2 }];
    const k = Math.max(1, s.n);
    for (let i = 0; i < k; i += 1) { const x = -1.6 + (3.2 * i) / Math.max(1, k - 1 || 1) * (k > 1 ? 1 : 0); items.push({ type: 'segment', from: [k > 1 ? x : -0.5, 4], to: [k > 1 ? x : -0.5, y0 + 1.4], color: 'black', width: 1.6 }); }
    if (s.n > 1) items.push({ type: 'rect', x: -2, y: y0 + 1.2, w: 4, h: 0.3, color: 'navy', opacity: 0.6 }, { type: 'text', x: 2.1, y: y0 + 1.35, text: s.Gm ? `makara ağırlığı ${s.Gm} N` : 'hareketli makaralar', color: 'navy' });
    items.push(...block({ x: -0.8, y: y0, w: 1.6, h: 1.2, label: `${s.G} N`, color: 'blue' }));
    items.push({ type: 'segment', from: [3, 4], to: [3, 0 - rope * 1.5 / s.n * s.n * 0.5], color: 'red', width: 2 }, ...force([3, -rope * 0.75], [0, -F], 0.02, 'red', `F = ${fmt(F, 1)} N`, 0.8));
    items.push({ type: 'text', x: -3.8, y: 3.5, text: `taşıyan ip sayısı: ${s.n}`, color: 'ink' });
    top = <PlayBar clock={clock} T={3} label="▶ Çek" />;
    visual = <Plot x={[-4.5, 7]} y={[-7, 4.8]} equal axes={false} items={items} ariaLabel="Makara düzeneği" />;
    side = <>
      <Panel title="Düzenek">
        <Choice options={ROPES} value={s.n} onChange={(n) => set({ n })} />
        <Slider label="Yük G" value={s.G} min={20} max={300} step={10} unit="N" onChange={(G2) => set({ G: G2 })} />
        <Slider label="Hareketli makaraların ağırlığı" value={s.Gm} min={0} max={60} step={10} unit="N" onChange={(Gm) => set({ Gm })} />
      </Panel>
      <Readouts title="Hesap" items={[['Kuvvet', `F = (G + G_makara)/n = ${fmt(F, 1)} N`, 'ok'], ['Yol', `yük h kalkarken ip n·h çekilir (${s.n}·${fmt(h, 2)} = ${fmt(rope, 2)} m)`], ['Verim', `G·h / (F·n·h) = %${fmt(eff * 100, 0)}`]]} />
      <Steps title="Kural" lines={['Sabit makara kuvvetten kazandırmaz, yalnız yön değiştirir (F = G).', 'Hareketli makarada yük iki iple taşınır: F = G/2, ip 2h çekilir.', 'Palangada yükü taşıyan ip sayısı n ise F = G/n, ipin çekildiği yol n·h.', 'Makara ağırlığı ve sürtünme verimi düşürür: verim = alınan iş / verilen iş.']} />
    </>;
  } else if (s.mode === 'egik') {
    if (s.screw) {
      const F = (s.G * s.pitch) / (2 * Math.PI * s.R);
      const items = [{ type: 'circle', cx: 0, cy: 0, r: s.R / 10, color: 'navy', width: 2 }, { type: 'arrow', from: [s.R / 10, 0], to: [s.R / 10, 1.2], color: 'red', width: 2.6 }, { type: 'text', x: s.R / 10 + 0.1, y: 1.2, text: `F = ${fmt(F, 2)} N`, color: 'red' },
        { type: 'segment', from: [0, 0], to: [s.R / 10, 0], color: 'line', dashed: true }, { type: 'text', x: s.R / 20, y: 0, text: `R = ${s.R} cm`, anchor: 'middle', dy: -6, color: 'ink' }];
      for (let i = 0; i < 8; i += 1) items.push({ type: 'segment', from: [-0.3, -3 - i * 0.4], to: [0.3, -3.2 - i * 0.4], color: 'black', width: 2 });
      items.push({ type: 'rect', x: -0.15, y: -6.4, w: 0.3, h: 6.4, color: 'line', opacity: 0.5 }, { type: 'text', x: 0.5, y: -4, text: `adım a = ${s.pitch} cm`, color: 'ink' });
      visual = <Plot x={[-6, 6]} y={[-7, 2]} equal axes={false} items={items} ariaLabel="Vida (kriko)" />;
      side = <>
        <Panel title="Vida"><Choice options={[{ value: false, label: 'Eğik düzlem' }, { value: true, label: 'Vida' }]} value={s.screw} onChange={(screw) => set({ screw })} />
          <Slider label="Yük G" value={s.G} min={100} max={2000} step={100} unit="N" onChange={(G2) => set({ G: G2 })} />
          <Slider label="Kol yarıçapı R" value={s.R} min={10} max={50} step={5} unit="cm" onChange={(R) => set({ R })} />
          <Slider label="Vida adımı a" value={s.pitch} min={0.2} max={2} step={0.1} unit="cm" onChange={(pitch) => set({ pitch })} /></Panel>
        <Readouts title="Hesap" items={[['Bir tur', `F·2πR = G·a`], ['Kuvvet', `F = ${fmt(F, 2)} N`, 'ok'], ['Kazanç', `G/F = 2πR/a = ${fmt(s.G / F, 1)}`]]} />
        <Steps title="Kural" lines={['Vida, silindire sarılmış eğik düzlemdir: bir turda yük bir adım (a) ilerler.', 'Kol uzun, adım küçükse kuvvet çok azalır (kriko, mengene).']} />
      </>;
    } else {
      const th = Math.asin(clamp(s.h / s.L, 0, 1));
      const F = s.G * (s.h / s.L) + s.mu * s.G * Math.cos(th);
      const eff = (s.G * s.h) / (F * s.L);
      const u = Math.min(1, t / 2.5) * 0.85;
      const px = s.L * Math.cos(th) * (0.05 + u); const py = s.h * (0.05 + u);
      const items = [{ type: 'poly', points: [[0, 0], [s.L * Math.cos(th), 0], [s.L * Math.cos(th), s.h]], closed: true, color: 'line', fill: 'line', fillOpacity: 0.2 },
        ...block({ x: px, y: py, w: 0.8, h: 0.6, angle: (th * 180) / Math.PI, label: '' }), ...force([px, py + 0.3], [Math.cos(th) * F, Math.sin(th) * F], 0.006, 'red', `F = ${fmt(F, 1)} N`, 0.6),
        { type: 'text', x: s.L * Math.cos(th) + 0.15, y: s.h / 2, text: `h = ${s.h} m`, color: 'ink' }, { type: 'text', x: (s.L * Math.cos(th)) / 2, y: s.h / 2, text: `L = ${s.L} m`, anchor: 'end', dx: -6, color: 'ink' }];
      top = <PlayBar clock={clock} T={3} label="▶ Çek" />;
      visual = <Plot x={[-0.5, 10.5]} y={[-0.5, 5.5]} equal axes={false} items={items} ariaLabel="Eğik düzlem" />;
      side = <>
        <Panel title="Eğik düzlem"><Choice options={[{ value: false, label: 'Eğik düzlem' }, { value: true, label: 'Vida' }]} value={s.screw} onChange={(screw) => set({ screw })} />
          <Slider label="Yük G" value={s.G} min={100} max={1000} step={50} unit="N" onChange={(G2) => set({ G: G2 })} />
          <Slider label="Uzunluk L" value={s.L} min={2} max={10} step={1} unit="m" onChange={(L) => set({ L, h: Math.min(s.h, L) })} />
          <Slider label="Yükseklik h" value={s.h} min={0.5} max={Math.min(5, s.L)} step={0.5} unit="m" onChange={(h) => set({ h })} />
          <Slider label="Sürtünme katsayısı μ" value={s.mu} min={0} max={0.5} step={0.05} onChange={(mu) => set({ mu })} /></Panel>
        <Readouts title="Hesap" items={[['Sürtünmesiz', `F·L = G·h → F = ${fmt((s.G * s.h) / s.L, 1)} N`], ['Gereken kuvvet', `${fmt(F, 1)} N`, 'ok'], ['Verim', `G·h / (F·L) = %${fmt(eff * 100, 0)}`]]} />
        <Steps title="Kural" lines={['Eğik düzlem uzadıkça (h sabit) kuvvet azalır, yol artar: F·L = G·h.', 'Sürtünme verimi azaltır; yapılan fazladan iş ısıya gider.']} />
      </>;
    }
  } else {
    const ang = t * 120;
    const ratio = s.r1 / s.r2;
    const sign = s.link === 'disli' || s.link === 'capraz' ? -1 : 1;
    const gear = (cx, r, a, color, teeth) => { const out = [{ type: 'circle', cx, cy: 0, r, color, width: 2.4, fill: color, fillOpacity: 0.1 }]; for (let k = 0; k < (teeth ? r * 4 : 3); k += 1) { const aa = rad(a + (360 * k) / (teeth ? r * 4 : 3)); out.push({ type: 'segment', from: [cx + (teeth ? r : 0) * Math.cos(aa), (teeth ? r : 0) * Math.sin(aa)], to: [cx + (r + (teeth ? 0.3 : 0)) * Math.cos(aa), (r + (teeth ? 0.3 : 0)) * Math.sin(aa)], color, width: teeth ? 3 : 1.6 }); } return out; };
    const x2 = s.link === 'disli' ? s.r1 + s.r2 + 0.3 : s.r1 + s.r2 + 3;
    const items = [...gear(0, s.r1, ang, 'blue', s.link === 'disli'), ...gear(x2, s.r2, sign * ang * ratio, 'red', s.link === 'disli')];
    if (s.link === 'duz') items.push({ type: 'segment', from: [0, s.r1], to: [x2, s.r2], color: 'black', width: 1.6 }, { type: 'segment', from: [0, -s.r1], to: [x2, -s.r2], color: 'black', width: 1.6 });
    if (s.link === 'capraz') items.push({ type: 'segment', from: [0, s.r1], to: [x2, -s.r2], color: 'black', width: 1.6 }, { type: 'segment', from: [0, -s.r1], to: [x2, s.r2], color: 'black', width: 1.6 });
    const F = (s.G * s.ra) / s.Rk;
    top = <PlayBar clock={clock} T={3} label="▶ Döndür" />;
    visual = <Plot x={[-s.r1 - 1, x2 + s.r2 + 1]} y={[-Math.max(s.r1, s.r2) - 1, Math.max(s.r1, s.r2) + 1]} equal axes={false} items={items} ariaLabel="Dişli ve kasnaklar" />;
    side = <>
      <Panel title="Bağlantı">
        <Choice options={[{ value: 'disli', label: 'Dişli' }, { value: 'duz', label: 'Düz kayış' }, { value: 'capraz', label: 'Çapraz kayış' }]} value={s.link} onChange={(link) => set({ link })} />
        <Slider label="Mavi yarıçap r₁" value={s.r1} min={1} max={4} step={0.5} onChange={(r1) => set({ r1 })} />
        <Slider label="Kırmızı yarıçap r₂" value={s.r2} min={1} max={4} step={0.5} onChange={(r2) => set({ r2 })} />
      </Panel>
      <Readouts title="Dönme" items={[['Tur sayıları', `n₁·r₁ = n₂·r₂ → mavi 1 tur → kırmızı ${fmt(ratio, 2)} tur`, 'ok'], ['Yön', sign < 0 ? 'zıt yönde döner' : 'aynı yönde döner']]} />
      <Panel title="Çıkrık">
        <Slider label="Kol yarıçapı R" value={s.Rk} min={20} max={80} step={5} unit="cm" onChange={(Rk) => set({ Rk })} />
        <Slider label="Mil yarıçapı r" value={s.ra} min={5} max={20} step={1} unit="cm" onChange={(ra) => set({ ra })} />
        <Slider label="Kova + su" value={s.G} min={50} max={300} step={10} unit="N" onChange={(G2) => set({ G: G2 })} />
        <Readouts items={[['Çıkrık dengesi', `F·R = G·r → F = ${fmt(F, 1)} N`, 'ok']]} />
      </Panel>
      <Steps title="Kural" lines={['Dişlilerde ve kasnaklarda çevrede alınan yol eşittir: n₁·r₁ = n₂·r₂ (küçük olan hızlı döner).', 'Birbirine geçen dişliler ve çapraz kayış ters yönde, düz kayış aynı yönde döndürür.', 'Çıkrıkta kuvvet kolun ucuna uygulanır: F·R = G·r.']} />
      <Note>Bisiklette pedal dişlisi büyük, arka dişli küçükse bir pedal turunda tekerlek birden çok tur atar: hızdan kazanç, kuvvetten kayıp.</Note>
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'kaldirac', G: 100, xs: 0, xl: -2, xf: 4, n: 2, Gm: 0, L: 5, h: 2, mu: 0, screw: false, R: 30, pitch: 0.5, link: 'disli', r1: 3, r2: 1.5, Rk: 50, ra: 10 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'kaldirac' }, { mode: 'makara', n: 3 }],
  intro: 'Kaldıraçta destek, yük ve kuvvet noktalarını sürükle; makara ve palangalarda ip sayısını değiştir; eğik düzlem, vida, çıkrık, dişli ve kasnakta kuvvetten kazancın yoldan kayıpla ödendiğini ölç.',
  lesson: [
    { id: 'kaldirac', t: 0, title: 'Kaldıraç', context: 'Uzun bir levye ile kaya yerinden oynatılabilir.',
      say: 'Kaldıraç bir destek etrafında dönen çubuktur. Dengede kuvvetin momenti yükün momentine eşittir: F·a = G·b. Kuvvet kolu a, yük kolu b\'den uzunsa kuvvetten kazanırız ama kuvvetin ucu daha çok yol alır.',
      setup: { mode: 'kaldirac', G: 100, xs: 0, xl: -2, xf: 4 }, look: 'a = 4, b = 2: F = 50 N. Desteği yüke yaklaştır.',
      ask: { q: 'Cımbız hangi tür kaldıraçtır?', choices: ['1. tip', '2. tip', '3. tip'], answer: 2, why: 'Kuvvet ortada: yoldan kazanç, kuvvetten kayıp.' },
      rule: 'F·a = G·b.' },
    { id: 'makara', t: 0, title: 'Makaralar', say: 'Sabit makara yalnız kuvvetin yönünü değiştirir. Hareketli makarada yük iki iple taşınır, kuvvet yarıya iner ama ip iki kat çekilir.',
      setup: { mode: 'makara', n: 2, G: 100, Gm: 0 }, look: 'Hareketli makara: F = 50 N; ▶ ile yük 1 m kalkarken ip 2 m.',
      ask: { q: 'Ağırlığı 20 N olan hareketli makarayla 100 N\'luk yük dengede tutuluyor. F kaç N?', choices: ['50', '60', '120'], answer: 1, why: '(100 + 20)/2 = 60 N.' },
      rule: 'Hareketli makara: F = (G + G_m)/2.' },
    { id: 'palanga', t: 1, title: 'Palanga', say: 'Palanga sabit ve hareketli makaraların birleşimidir. Yükü taşıyan ip sayısı n ise F = G/n. Ama hiçbir zaman işten kazanç yoktur: F·(n·h) = G·h.',
      setup: { mode: 'makara', n: 4, G: 200, Gm: 0 }, look: '4 ip: F = 50 N; ip 4 kat çekilir.',
      ask: { q: '6 ipli palangayla 600 N\'luk yük 2 m kaldırılırsa ip kaç m çekilir?', choices: ['2', '6', '12'], answer: 2, why: 'n·h = 12 m.' },
      rule: 'F = G/n; yol n·h.' },
    { id: 'egik', t: 1, title: 'Eğik düzlem, vida ve verim', say: 'Yükü h yüksekliğe L uzunluğunda eğik düzlemle çıkarmak, F·L = G·h ilişkisiyle kuvvetten kazandırır. Sürtünme varsa daha çok kuvvet gerekir; verim = (G·h)/(F·L).',
      setup: { mode: 'egik', screw: false, G: 500, L: 5, h: 2, mu: 0 }, look: 'Sürtünmesiz: F = 200 N. μ = 0,2 yap: verim düşer.',
      ask: { q: 'h aynı kalıp eğik düzlem uzatılırsa kuvvet ve iş nasıl değişir (sürtünmesiz)?', choices: ['Kuvvet azalır, iş aynı', 'İkisi de azalır', 'Kuvvet aynı, iş artar'], answer: 0, why: 'F = Gh/L azalır; iş = Gh değişmez.' },
      rule: 'F·L = G·h; verim = Gh/(FL).' },
    { id: 'disli', t: 1, title: 'Dişli ve kasnak', say: 'Bağlı dişli ve kasnakların çevrelerinde alınan yol eşittir: n₁·r₁ = n₂·r₂. Dişliler ters, düz kayışlı kasnaklar aynı yönde döner.',
      setup: { mode: 'cikrik', link: 'disli', r1: 3, r2: 1.5 }, look: 'Mavi 1 tur → kırmızı 2 tur, ters yönde.',
      ask: { q: 'Yarıçapları 2r ve r olan düz kayışlı kasnaklarda büyük kasnak 5 tur atarsa küçüğü kaç tur atar?', choices: ['2,5', '5', '10'], answer: 2, why: '5·2r = n·r → n = 10.' },
      rule: 'n₁r₁ = n₂r₂.' },
  ],
  questions: [
    q({ id: 'kaldirac', t: 0, exam: 'TYT', title: 'Kaldıraç dengesi', topic: 'Basit Makineler (Basit Makinelerin Özellikleri, Kaldıraçlar, Makaralar)',
      stem: 'Ağırlığı önemsiz çubuk destek noktasından 1 m uzağa asılan 120 N\'luk yük ile dengededir. Kuvvet, destekten diğer tarafa 3 m uzakta düşey uygulanıyor.\nKuvvetin büyüklüğü kaç N\'dur?',
      choices: { A: '30', B: '40', C: '60', D: '120', E: '360' }, answer: 'B',
      setup: { mode: 'kaldirac', G: 120, xs: 0, xl: -1, xf: 3 }, build: 'Kaldıraç: G = 120 N, b = 1, a = 3.', look: 'F = 40 N.',
      explanation: 'F·3 = 120·1 → F = 40 N.', rule: 'F·a = G·b.' }),
    q({ id: 'palanga', t: 1, exam: 'TYT', title: 'Palanga', topic: 'Basit Makineler (Palanga, Eğik Düzlem, Vida, Çıkrık, Çark, Kasnaklar ve Basit Makinelerde Verim)',
      stem: 'Yükü 4 ipin taşıdığı palanga ile 400 N\'luk yük kaldırılıyor. Hareketli makaraların toplam ağırlığı 40 N\'dur.\nİpe uygulanan kuvvet kaç N\'dur ve sistemin verimi yüzde kaçtır?',
      choices: { A: '100 N, %100', B: '110 N, %91', C: '110 N, %100', D: '120 N, %83', E: '440 N, %91' }, answer: 'B',
      setup: { mode: 'makara', n: 4, G: 300, Gm: 30 }, build: 'Makara: 4 ip, makara ağırlığı ekle.', look: 'Verim satırı.',
      explanation: 'F = (400 + 40)/4 = 110 N. Verim = 400/(110·4) = 400/440 ≈ %91.', rule: 'Verim = G/(F·n).' }),
    q({ id: 'egik', t: 1, exam: 'TYT', title: 'Eğik düzlem', topic: 'Basit Makineler (Palanga, Eğik Düzlem, Vida, Çıkrık, Çark, Kasnaklar ve Basit Makinelerde Verim)',
      stem: 'Uzunluğu 5 m, yüksekliği 2 m olan sürtünmesiz eğik düzlemde 500 N\'luk yük eğime paralel kuvvetle sabit hızla çıkarılıyor.\nUygulanan kuvvet kaç N\'dur?',
      choices: { A: '100', B: '200', C: '250', D: '400', E: '500' }, answer: 'B',
      setup: { mode: 'egik', screw: false, G: 500, L: 5, h: 2, mu: 0 }, build: 'Eğik düzlem: G = 500, L = 5, h = 2.', look: 'F = 200 N.',
      explanation: 'F·5 = 500·2 → F = 200 N.', rule: 'F·L = G·h.' }),
    q({ id: 'disli', t: 1, exam: 'TYT', title: 'Dişliler', topic: 'Basit Makineler (Palanga, Eğik Düzlem, Vida, Çıkrık, Çark, Kasnaklar ve Basit Makinelerde Verim)',
      stem: 'Birbirine geçmiş K ve L dişlilerinin yarıçapları sırasıyla 3r ve r\'dir. K saat yönünde 2 tur dönüyor.\nL dişlisi hangi yönde kaç tur döner?',
      choices: { A: 'Saat yönünde 6', B: 'Saatin tersine 6', C: 'Saatin tersine 2/3', D: 'Saat yönünde 2/3', E: 'Saatin tersine 2' }, answer: 'B',
      setup: { mode: 'cikrik', link: 'disli', r1: 3, r2: 1 }, build: 'Dişli: r₁ = 3, r₂ = 1.', look: '3 kat tur, ters yön.',
      explanation: '2·3r = n·r → n = 6; dişliler zıt yönde döner.', rule: 'n₁r₁ = n₂r₂.' }),
  ],
  tips: [
    { title: 'Kaldıraç', see: '"destek", "çubuk dengede"', look: 'Kaldıraç.', rule: 'F·a = G·b.' },
    { title: 'Palanga', see: '"makara", "ip sayısı"', look: 'Makara ve palanga.', rule: 'F = (G + G_m)/n.', trap: 'Sabit makarayı kuvvet kazancı sanmak.' },
    { title: 'İş korunumu', see: '"kaç m çekilmeli"', look: 'Yol satırı.', rule: 'F·yol = G·h (verim %100).' },
    { title: 'Dişli', see: '"tur", "yarıçap"', look: 'Dişli ve kasnak.', rule: 'n₁r₁ = n₂r₂.' },
  ],
};
