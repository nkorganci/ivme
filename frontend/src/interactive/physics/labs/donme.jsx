import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { Bars, G, PlayBar, fmt, force, q, rad, sample, useClock } from '../labkit.jsx';

const MODES = [{ value: 'yuvarlanma', label: 'Öteleme ve dönme' }, { value: 'yaris', label: 'Eğik düzlemde yarış' }, { value: 'eylemsizlik', label: 'Eylemsizlik momenti' }, { value: 'acisal', label: 'Açısal momentum' }];
const SHAPES = { halka: ['Halka', 1, 'red'], disk: ['Disk', 0.5, 'blue'], kure: ['Dolu küre', 0.4, 'green'], kutu: ['Kayan kutu (sürtünmesiz)', 0, 'warn'] };

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const loop = s.mode === 'acisal';
  const clock = useClock(s.mode === 'yaris' ? 4 : 6, [s.mode, s.kind, s.angle, s.rm, s.tau, s.arms], 1, loop);
  const [t] = clock;
  let visual; let side; const top = <PlayBar clock={clock} T={s.mode === 'yaris' ? 4 : 6} label="▶ Başlat" />;
  if (s.mode === 'yuvarlanma') {
    const R = 1; const v = s.v;
    const w = s.kind === 'kayma' ? 0 : v / R;
    const vc = s.kind === 'yerinde' ? 0 : v;
    const xc = -6 + vc * t; const ang = -w * t;
    const items = [{ type: 'segment', from: [-8, 0], to: [12, 0], color: 'black', width: 2.4 }, { type: 'circle', cx: xc, cy: R, r: R, color: 'navy', width: 2.4, fill: 'navy', fillOpacity: 0.08 }];
    for (let k = 0; k < 4; k += 1) { const a = ang + (k * Math.PI) / 2; items.push({ type: 'segment', from: [xc, R], to: [xc + R * Math.cos(a), R + R * Math.sin(a)], color: 'line', width: 1.2 }); }
    // izlenen nokta ve izi (sikloit)
    const mark = (tt) => { const a0 = -Math.PI / 2 - w * tt; return [-6 + vc * tt + R * Math.cos(a0), R + R * Math.sin(a0)]; };
    items.push({ type: 'poly', points: sample((tt) => tt, 0, t, 200).map(([tt]) => mark(tt)), color: 'warn', width: 1.6 }, { type: 'point', x: mark(t)[0], y: mark(t)[1], color: 'warn', r: 6 });
    // hız vektörleri: üst, merkez, temas
    const pts = [[0, 2 * R, 'üst'], [0, R, 'merkez'], [0, 0, 'temas'], [R, R, 'yan']];
    pts.forEach(([rx, y, label]) => {
      // saat yönünde dönme: ω = −w k, v_nokta = v_merkez + ω × r = (vc + w·ry, −w·rx)
      const ry = y - R;
      items.push(...force([xc + rx, y], [vc + w * ry, -w * rx], 0.5, 'red', label === 'merkez' ? 'v' : label === 'üst' && w > 0 && vc > 0 ? '2v' : undefined), { type: 'point', x: xc + rx, y, color: 'red', r: 3 });
    });
    visual = <Plot x={[-8, 12]} y={[-0.5, 4.5]} equal axes={false} items={items} ariaLabel="Yuvarlanan tekerlek" />;
    side = <>
      <Panel title="Tekerlek">
        <Choice options={[{ value: 'yuvarlanma', label: 'Kaymadan yuvarlanma' }, { value: 'kayma', label: 'Dönmeden kayma' }, { value: 'yerinde', label: 'Yerinde dönme' }]} value={s.kind} onChange={(kind) => set({ kind })} />
        <Slider label="Hız" value={s.v} min={0.5} max={3} step={0.5} unit="m/s" onChange={(vv) => set({ v: vv })} />
      </Panel>
      <Readouts title="Noktaların hızı" items={s.kind === 'yuvarlanma' ? [['Merkez', `v = ωR = ${fmt(v, 2)} m/s`], ['En üst', `2v = ${fmt(2 * v, 2)} m/s`, 'ok'], ['Temas noktası', '0 (anlık olarak durur)']] : s.kind === 'kayma' ? [['Bütün noktalar', `${fmt(v, 2)} m/s (yalnız öteleme)`]] : [['Merkez', '0'], ['Çevre', `ωR = ${fmt(v, 2)} m/s (yalnız dönme)`]]} />
      <Steps title="Kural" lines={['Öteleme: bütün noktalar aynı hızla gider. Dönme: noktalar eksen etrafında döner, hız v = ωr.', 'Kaymadan yuvarlanma ikisinin toplamıdır: v_merkez = ωR, temas noktası anlık durur, en üst nokta 2v ile gider.', 'Tekerleğin bir turda aldığı yol çevresi kadardır: 2πR.']} />
    </>;
  } else if (s.mode === 'yaris') {
    const th = rad(s.angle); const L = 10;
    const keys = Object.keys(SHAPES);
    const items = [{ type: 'poly', points: [[0, 0], [L * Math.cos(th), 0], [0, L * Math.sin(th)]], closed: true, color: 'line', fill: 'line', fillOpacity: 0.2 }];
    const res = keys.map((k, i) => {
      const [, c, color] = SHAPES[k];
      const a = (G * Math.sin(th)) / (1 + c);
      const d = Math.min(L - 0.5, 0.5 * a * t * t);
      const off = 0.3 + i * 0.05;
      const p = [d * Math.cos(th) + off * Math.sin(th), L * Math.sin(th) - d * Math.sin(th) + off * Math.cos(th)];
      items.push(k === 'kutu' ? { type: 'rect', x: p[0] - 0.25, y: p[1] - 0.25, w: 0.5, h: 0.5, color, opacity: 0.6 } : { type: 'circle', cx: p[0], cy: p[1], r: 0.3, color, width: 2.2, fill: color, fillOpacity: k === 'halka' ? 0 : 0.4 });
      return [k, a, Math.sqrt((2 * L) / a)];
    });
    visual = <Plot x={[-0.5, 10.5]} y={[-0.5, 8]} equal axes={false} items={items} ariaLabel="Eğik düzlemde yuvarlanma yarışı" />;
    side = <>
      <Panel title="Eğim"><Slider label="Eğim açısı" value={s.angle} min={10} max={53} step={1} unit="°" onChange={(angle) => set({ angle })} /></Panel>
      <Readouts title="İvme ve varış süresi (10 m)" items={res.map(([k, a, T]) => [SHAPES[k][0], `I = ${SHAPES[k][1]}·mR² → a = g sin θ/(1 + ${SHAPES[k][1]}) = ${fmt(a, 2)} m/s² · ${fmt(T, 2)} s`, k === 'kure' ? 'ok' : undefined])} />
      <Bars title="Altta enerjinin dönme payı" items={keys.map((k) => [SHAPES[k][0], (100 * SHAPES[k][1]) / (1 + SHAPES[k][1]), SHAPES[k][2]])} unit="%" max={50} digits={0} />
      <Steps title="Kural" lines={['Yuvarlanan cisimde potansiyel enerji öteleme ve dönme kinetik enerjisine paylaşılır: mgh = ½mv² + ½Iω².', 'Eylemsizlik momenti büyük olan (kütlesi eksenden uzakta toplanmış) cisim daha yavaş hızlanır: halka en son gelir.', 'Sonuç kütleye ve yarıçapa bağlı değildir, yalnız şekle (I/mR²) bağlıdır.']} />
    </>;
  } else if (s.mode === 'eylemsizlik') {
    const I = 2 * s.mm * s.rm * s.rm + 0.2;
    const alpha = s.tau / I;
    const ang = 0.5 * alpha * t * t;
    const c = Math.cos(ang); const sn = Math.sin(ang);
    const items = [{ type: 'segment', from: [-4 * c, -4 * sn], to: [4 * c, 4 * sn], color: 'black', width: 4 }, { type: 'point', x: 0, y: 0, color: 'black', r: 5 },
      { type: 'circle', cx: s.rm * c, cy: s.rm * sn, r: 0.25 + s.mm * 0.08, color: 'blue', fill: 'blue', fillOpacity: 0.5 }, { type: 'circle', cx: -s.rm * c, cy: -s.rm * sn, r: 0.25 + s.mm * 0.08, color: 'blue', fill: 'blue', fillOpacity: 0.5 }];
    visual = <Plot x={[-5, 5]} y={[-5, 5]} equal axes={false} items={items} ariaLabel="Eylemsizlik momenti düzeneği" />;
    side = <>
      <Panel title="Çubuk">
        <Slider label="Her bir kütle" value={s.mm} min={0.5} max={3} step={0.5} unit="kg" onChange={(mm) => set({ mm })} />
        <Slider label="Kütlelerin eksene uzaklığı" value={s.rm} min={0.5} max={4} step={0.5} unit="m" onChange={(rm) => set({ rm })} />
        <Slider label="Uygulanan tork" value={s.tau} min={1} max={10} step={1} unit="N·m" onChange={(tau) => set({ tau })} />
      </Panel>
      <Readouts title="Hesap" items={[['Eylemsizlik momenti', `I = Σmr² ≈ ${fmt(I, 2)} kg·m²`], ['Açısal ivme', `α = τ/I = ${fmt(alpha, 3)} rad/s²`, 'ok'], ['Dönme kinetik enerjisi', `½Iω² = ${fmt(0.5 * I * (alpha * t) ** 2, 2)} J`]]} />
      <Steps title="Kural" lines={['Dönmede kütlenin karşılığı eylemsizlik momentidir: I = Σmr². Kütle eksenden uzaklaştıkça I hızla (r² ile) artar.', 'Dönme için Newton yasası: τ = I·α.', 'Dönme kinetik enerjisi ½Iω².']} />
    </>;
  } else {
    const I0 = 1.5 + 2 * 3 * 0.9 * 0.9; const I = 1.5 + 2 * 3 * s.arms * s.arms;
    const L = I0 * s.w0; const w = L / I;
    const ang = w * t;
    const items = [{ type: 'circle', cx: 0, cy: 0, r: 0.6, color: 'navy', fill: 'navy', fillOpacity: 0.3 },
      { type: 'segment', from: [-s.arms * Math.cos(ang), -s.arms * Math.sin(ang)], to: [s.arms * Math.cos(ang), s.arms * Math.sin(ang)], color: 'navy', width: 4 },
      { type: 'circle', cx: s.arms * Math.cos(ang), cy: s.arms * Math.sin(ang), r: 0.25, color: 'red', fill: 'red', fillOpacity: 0.6 }, { type: 'circle', cx: -s.arms * Math.cos(ang), cy: -s.arms * Math.sin(ang), r: 0.25, color: 'red', fill: 'red', fillOpacity: 0.6 }];
    visual = <Plot x={[-2, 2]} y={[-2, 2]} equal axes={false} items={items} ariaLabel="Dönen patenci (üstten)" />;
    side = <>
      <Panel title="Patenci (elinde 3 kg ağırlıklar)">
        <Slider label="Başlangıç açısal hızı (kollar açık, 0,9 m)" value={s.w0} min={0.5} max={3} step={0.5} unit="rad/s" onChange={(w0) => set({ w0 })} />
        <Slider label="Kolların uzaklığı" value={s.arms} min={0.2} max={0.9} step={0.05} unit="m" onChange={(arms) => set({ arms })} />
      </Panel>
      <Readouts title="Açısal momentum korunur" items={[['L = Iω', `${fmt(I0, 2)}·${fmt(s.w0, 2)} = ${fmt(I, 2)}·ω → ω = ${fmt(w, 2)} rad/s`, 'ok'], ['Kinetik enerji', `${fmt(0.5 * I0 * s.w0 ** 2, 2)} J → ${fmt(0.5 * I * w * w, 2)} J (kolları çekmek iş ister)`]]} />
      <Steps title="Kural" lines={['Dış tork yoksa açısal momentum L = Iω korunur.', 'Kollar içe çekilince I azalır, ω artar: patenci, dalgıç, kedinin düşerken dönmesi.', 'Kinetik enerji korunmaz; kolları içe çekerken yapılan iş dönme enerjisini artırır.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'yuvarlanma', kind: 'yuvarlanma', v: 1.5, angle: 30, mm: 1, rm: 2, tau: 4, w0: 1.5, arms: 0.9 };


export default {
  Lab,
  initial,
  focus: [{ mode: 'yuvarlanma' }, { mode: 'yaris' }, { mode: 'acisal' }],
  intro: 'Yuvarlanan tekerlekte noktaların hızını ve çizdiği izi gör. Halka, disk ve küreyi eğik düzlemde yarıştır; kütlenin eksene uzaklığının dönmeyi nasıl zorlaştırdığını ölç. Patencinin kollarını çekerek açısal momentumun korunduğunu izle.',
  lesson: [
    { id: 'yuvarlanma', t: 0, title: 'Öteleme + dönme = yuvarlanma', context: 'Bisiklet tekerleğinin üstü bulanık, altı net görünür.',
      say: 'Kaymadan yuvarlanan tekerlekte merkez v = ωR ile ilerler. Her noktanın hızı, merkez hızı ile dönme hızının vektör toplamıdır: temas noktası anlık durur, en üst nokta 2v ile gider.',
      setup: { mode: 'yuvarlanma', kind: 'yuvarlanma', v: 1.5 }, look: '▶ Başlat: turuncu nokta sikloit çiziyor; üstteki ok en uzun.',
      ask: { q: '20 m/s ile giden aracın tekerleğinin en üst noktasının yere göre hızı kaç m/s?', choices: ['0', '20', '40'], answer: 2, why: 'En üst nokta 2v.' },
      rule: 'v = ωR; üst 2v, temas 0.' },
    { id: 'yaris', t: 1, title: 'Hangisi önce iner?', say: 'Yuvarlanan cisimde enerji öteleme ve dönmeye paylaşılır: mgh = ½mv²(1 + I/mR²). I/mR² küçük olan daha hızlı iner: kayan kutu > küre > disk > halka.',
      setup: { mode: 'yaris', angle: 30 }, look: '▶ Başlat: halka en son.',
      ask: { q: 'Aynı kütle ve yarıçaplı halka ile disk aynı yükseklikten yuvarlanıyor. Hangisi önce iner?', choices: ['Halka', 'Disk', 'Aynı anda'], answer: 1, why: 'Diskin I/mR² oranı küçük.' },
      rule: 'a = g sin θ/(1 + I/mR²).' },
    { id: 'eylemsizlik', t: 1, title: 'Eylemsizlik momenti', say: 'Dönmeye karşı direnç yalnız kütleye değil, kütlenin eksene uzaklığına bağlıdır: I = Σmr². Aynı tork, kütleler dışarıdayken çok daha küçük açısal ivme verir.',
      setup: { mode: 'eylemsizlik', mm: 1, rm: 2, tau: 4 }, look: 'Kütleleri 4 m\'ye taşı: I yaklaşık 4 kat, dönme yavaşlıyor.',
      ask: { q: 'Kütle eksene uzaklığı 2 katına çıkarılırsa eylemsizlik momenti kaç kat olur?', choices: ['2', '4', '8'], answer: 1, why: 'I ∝ r².' },
      rule: 'I = Σmr²; τ = Iα.' },
    { id: 'acisal', t: 2, title: 'Açısal momentumun korunumu', say: 'Dış tork yoksa L = Iω sabittir. Patenci kollarını çekince I küçülür, dönme hızı artar.',
      setup: { mode: 'acisal', w0: 1.5, arms: 0.3 }, look: 'Kollar 0,3 m: ω ≈ 2,6 kat.',
      ask: { q: 'Eylemsizlik momenti üçte birine inen cismin açısal hızı ne olur?', choices: ['Üçte biri', 'Aynı', '3 katı'], answer: 2, why: 'Iω sabit.' },
      rule: 'I₁ω₁ = I₂ω₂.' },
  ],
  questions: [
    q({ id: 'nokta', t: 0, exam: 'AYT', title: 'Yuvarlanan tekerlek', topic: 'Öteleme ve Dönme Hareketi',
      stem: 'Yarıçapı 0,5 m olan tekerlek yatay yolda kaymadan 10 m/s hızla yuvarlanıyor.\nTekerleğin açısal hızı kaç rad/s ve en üst noktasının yere göre hızı kaç m/s\'dir?',
      choices: { A: '5 ve 10', B: '20 ve 10', C: '20 ve 20', D: '10 ve 20', E: '5 ve 20' }, answer: 'C',
      setup: { mode: 'yuvarlanma', kind: 'yuvarlanma', v: 2 }, build: 'Yuvarlanma: kaymadan.', look: 'Üst nokta 2v.',
      explanation: 'ω = v/R = 20 rad/s. Üst nokta 2v = 20 m/s.', rule: 'v = ωR; üst 2v.' }),
    q({ id: 'yaris', t: 1, exam: 'AYT', title: 'Yuvarlanma yarışı', topic: 'Eylemsizlik Momenti ve Dönme Kinetik Enerjisi',
      stem: 'Kütleleri ve yarıçapları eşit halka (I = mR²), disk (I = ½mR²) ve dolu küre (I = ⅖mR²) aynı eğik düzlemin tepesinden kaymadan yuvarlanmak üzere serbest bırakılıyor.\nTabana varış sıralaması (ilk gelen önce) nasıldır?',
      choices: { A: 'Halka, disk, küre', B: 'Küre, disk, halka', C: 'Disk, küre, halka', D: 'Hepsi aynı anda', E: 'Küre, halka, disk' }, answer: 'B',
      setup: { mode: 'yaris', angle: 30 }, build: 'Yarış: 30°.', look: 'Varış süreleri.',
      explanation: 'a = g sin θ/(1 + I/mR²): küre (0,4) en büyük ivme, sonra disk (0,5), en son halka (1).', rule: 'Küçük I/mR² önce gelir.' }),
    q({ id: 'enerji', t: 1, exam: 'AYT', title: 'Dönme enerjisi payı', topic: 'Eylemsizlik Momenti ve Dönme Kinetik Enerjisi',
      stem: 'Kaymadan yuvarlanan diskin (I = ½mR²) toplam kinetik enerjisinin yüzde kaçı dönme kinetik enerjisidir?',
      choices: { A: '25', B: '33', C: '50', D: '67', E: '75' }, answer: 'B',
      setup: { mode: 'yaris', angle: 30 }, build: 'Yarış: enerji payı çubukları.', look: 'Disk %33.',
      explanation: 'E_dönme = ½·½mR²·(v/R)² = ¼mv². E_öteleme = ½mv². Pay = ¼/(¾) = 1/3.', rule: 'Pay = c/(1 + c).' }),
    q({ id: 'acisal', t: 2, exam: 'AYT', title: 'Patenci', topic: 'Açısal Momentum',
      stem: 'Kendi ekseni etrafında 2 rad/s ile dönen patencinin eylemsizlik momenti 6 kg·m²\'dir. Kollarını çekince eylemsizlik momenti 2 kg·m² oluyor.\nSon açısal hızı kaç rad/s\'dir?',
      choices: { A: '2/3', B: '2', C: '4', D: '6', E: '12' }, answer: 'D',
      setup: { mode: 'acisal', w0: 2, arms: 0.35 }, build: 'Açısal momentum: kolları çek.', look: 'Iω sabit.',
      explanation: '6·2 = 2·ω → ω = 6 rad/s.', rule: 'L = Iω korunur.' }),
  ],
  tips: [
    { title: 'Yuvarlanma', see: '"kaymadan yuvarlanıyor"', look: 'Öteleme ve dönme.', rule: 'v = ωR; temas 0, üst 2v.' },
    { title: 'Yarış', see: '"halka", "disk", "küre"', look: 'Eğik düzlemde yarış.', rule: 'I/mR² küçük olan önce.', trap: 'Kütle ve yarıçapın sonucu değiştirdiğini sanmak.' },
    { title: 'Açısal momentum', see: '"kollarını çekiyor"', look: 'Açısal momentum.', rule: 'Iω = sabit.' },
  ],
};
