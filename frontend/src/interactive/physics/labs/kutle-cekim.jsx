import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { Bars, PlayBar, clamp, fmt, force, q, useClock } from '../labkit.jsx';

const MODES = [{ value: 'kuvvet', label: 'Ters kare yasası' }, { value: 'g', label: 'Çekim ivmesi g' }, { value: 'uydu', label: 'Uydu yörüngesi' }, { value: 'kepler', label: 'Kepler yasaları' }];
const PLANETS = [['Merkür', 0.387, 0.241], ['Venüs', 0.723, 0.615], ['Dünya', 1, 1], ['Mars', 1.524, 1.881], ['Jüpiter', 5.203, 11.86], ['Satürn', 9.537, 29.45]];

// Kepler denklemi M = E − e·sin E (Newton yöntemi); odak orijinde.
function orbit(M, a, e) {
  let E = M;
  for (let k = 0; k < 10; k += 1) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const b = a * Math.sqrt(1 - e * e);
  return { E, p: [a * (Math.cos(E) - e), b * Math.sin(E)], v: [(-a * Math.sin(E)) / (1 - e * Math.cos(E)), (b * Math.cos(E)) / (1 - e * Math.cos(E))] };
}
const shoelace = (pts) => Math.abs(pts.reduce((s, [x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return s + x * y2 - x2 * y; }, 0)) / 2;
const minutes = (m) => (m < 120 ? `${fmt(m, 0)} dk` : `${fmt(m / 60, 1)} saat`);

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const T = s.mode === 'uydu' ? 40 : 8;
  const clock = useClock(T, [s.mode], 1, true);
  const [t] = clock;
  let visual; let side; let top = null;
  if (s.mode === 'kuvvet') {
    const F = (s.m1 * s.m2) / (s.r * s.r);
    const L = 1.6 / (s.r * s.r);
    const R1 = 0.3 * Math.cbrt(s.m1); const R2 = 0.3 * Math.cbrt(s.m2);
    const scene = [{ type: 'segment', from: [0, -0.9], to: [s.r, -0.9], color: 'line', width: 1.4 }, { type: 'text', x: s.r / 2, y: -0.9, text: `r = ${fmt(s.r, 1)}d`, color: 'ink', anchor: 'middle', dy: 18 },
      { type: 'circle', cx: 0, cy: 0, r: R1, color: 'navy', fill: 'navy', fillOpacity: 0.35 }, { type: 'text', x: 0, y: R1, text: `${fmt(s.m1, 0)}m`, color: 'navy', anchor: 'middle', dy: -8 },
      { type: 'circle', cx: s.r, cy: 0, r: R2, color: 'blue', fill: 'blue', fillOpacity: 0.35 },
      ...force([R1, 0], [L, 0], 1, 'red', 'F'), ...force([s.r - R2, 0], [-L, 0], 1, 'red', 'F'),
      { type: 'point', x: s.r, y: 0, color: 'blue', r: 6, label: `${fmt(s.m2, 0)}m`, dy: -18, onDrag: (x) => set({ r: clamp(Math.round(x * 2) / 2, 1, 6) }), aria: 'İkinci kütlenin uzaklığı' }];
    const ymax = s.m1 * s.m2 * 1.1;
    const curve = [{ type: 'fn', f: (r) => (s.m1 * s.m2) / (r * r), domain: [0.9, 6.5], color: 'red' }, { type: 'point', x: s.r, y: F, color: 'red', label: `F = ${fmt(F, 3)}F₀` }];
    if (2 * s.r <= 6.5) curve.push({ type: 'point', x: 2 * s.r, y: F / 4, color: 'warn', hollow: true, label: '2r → F/4' });
    visual = <div className="kit-stack">
      <div><Plot x={[-1, 7]} y={[-1.4, 1.4]} equal axes={false} items={scene} ariaLabel="İki kütle arasındaki çekim kuvveti" /></div>
      <div><Plot x={[0, 6.5]} y={[0, ymax]} height={200} xLabel="r (d)" yLabel="F (F₀)" xTickStep={1} items={curve} ariaLabel="Kuvvet–uzaklık grafiği" /></div>
    </div>;
    side = <>
      <Panel title="Kütleler ve uzaklık (mavi topu sürükle)">
        <Slider label="1. kütle" value={s.m1} min={1} max={4} step={1} unit="m" onChange={(m1) => set({ m1 })} />
        <Slider label="2. kütle" value={s.m2} min={1} max={4} step={1} unit="m" onChange={(m2) => set({ m2 })} />
        <Slider label="Merkezler arası uzaklık" value={s.r} min={1} max={6} step={0.5} unit="d" onChange={(r) => set({ r })} />
      </Panel>
      <Readouts title="Kuvvet (F₀: m ile m arasında, d uzaklıkta)" items={[['F = G·m₁m₂/r²', `${fmt(s.m1, 0)}·${fmt(s.m2, 0)}/${fmt(s.r, 1)}² = ${fmt(F, 3)}F₀`, 'ok'], ['Kuvvet çifti', 'İki cisme etkiyen kuvvet eşit büyüklükte, zıt yönlü']]} />
      <Bars title="Kuvvetin büyüklüğü" items={[['F', F, 'red']]} unit="F₀" max={16} digits={2} />
      <Steps title="Kural" lines={['Kuvvet kütlelerin çarpımıyla doğru, merkezler arası uzaklığın karesiyle ters orantılıdır.', 'Uzaklık 2 katına çıkarsa kuvvet 4\'te 1\'e, 3 katına çıkarsa 9\'da 1\'e iner.', 'Küçük kütle de büyük kütleyi aynı büyüklükte kuvvetle çeker (etki–tepki); oklar bu yüzden eşit.']} />
    </>;
  } else if (s.mode === 'g') {
    const gs = (10 * s.kM) / (s.kR * s.kR);
    const g = (r) => (r <= s.kR ? (gs * r) / s.kR : (10 * s.kM) / (r * r));
    const gp = g(s.probe);
    const L = gs > 0 ? (1.4 * gp) / gs : 0;
    const scene = [{ type: 'circle', cx: 0, cy: 0, r: s.kR, color: 'green', fill: 'green', fillOpacity: 0.2, width: 2.4 }, { type: 'point', x: 0, y: 0, color: 'black', r: 3 },
      { type: 'circle', cx: 0, cy: 0, r: 1, color: 'line', dashed: true, width: 1 },
      ...force([s.probe, 0], [-L, 0], 1, 'red', 'g'),
      { type: 'point', x: s.probe, y: 0, color: 'red', label: `r = ${fmt(s.probe, 2)}R`, dy: -16, onDrag: (x) => set({ probe: clamp(Math.round(x * 4) / 4, 0, 6) }), aria: 'Ölçüm noktası' }];
    const curve = [{ type: 'fn', f: g, domain: [0, 6.5], color: 'red' }, { type: 'vline', x: s.kR, color: 'green' }, { type: 'point', x: s.probe, y: gp, color: 'red', label: `${fmt(gp, 2)} m/s²` }];
    visual = <div className="kit-stack">
      <div><Plot x={[-2.6, 6.6]} y={[-2.2, 2.2]} equal axes={false} items={scene} ariaLabel="Gezegen ve ölçüm noktası" /></div>
      <div><Plot x={[0, 6.5]} y={[0, gs * 1.15]} height={200} xLabel="r (R_Dünya)" yLabel="g (m/s²)" xTickStep={1} items={curve} ariaLabel="g–uzaklık grafiği" /></div>
    </div>;
    side = <>
      <Panel title="Gezegen (kırmızı noktayı sürükle)">
        <Slider label="Kütlesi (Dünya kütlesi)" value={s.kM} min={0.5} max={4} step={0.5} unit="M" onChange={(kM) => set({ kM })} />
        <Slider label="Yarıçapı (Dünya yarıçapı)" value={s.kR} min={0.5} max={2} step={0.5} unit="R" onChange={(kR) => set({ kR })} />
        <Slider label="Ölçüm noktasının merkeze uzaklığı" value={s.probe} min={0} max={6} step={0.25} unit="R" onChange={(probe) => set({ probe })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['Yüzeyde g', `10·${fmt(s.kM, 1)}/${fmt(s.kR, 1)}² = ${fmt(gs, 2)} m/s²`], ['Bu noktada g', `${fmt(gp, 2)} m/s²`, 'ok'], ['Yükseklik', s.probe >= s.kR ? `h = ${fmt(s.probe - s.kR, 2)}R` : 'Gezegenin içinde'], ['60 kg cismin ağırlığı', `${fmt(60 * gp, 0)} N`]]} />
      <Steps title="Kural" lines={['Yüzeyde g = GM/R²: kütleyle doğru, yarıçapın karesiyle ters orantılı.', 'Dışarıda g = GM/r²: merkezden uzaklık 2 katına çıkınca (h = R) g dörtte birine iner.', 'Düzgün gezegenin içinde g merkeze doğru doğrusal azalır, merkezde sıfırdır. Kütle her yerde aynı, ağırlık mg değişir.']} />
    </>;
  } else if (s.mode === 'uydu') {
    top = <PlayBar clock={clock} T={T} label="▶ Döndür" />;
    const v = 7.9 / Math.sqrt(s.ro);
    const per = 84.5 * s.ro ** 1.5;
    const th = (2 * Math.PI * t) / (2 * s.ro ** 1.5);
    const p = [s.ro * Math.cos(th), s.ro * Math.sin(th)];
    const vel = [-Math.sin(th), Math.cos(th)];
    const scene = [{ type: 'circle', cx: 0, cy: 0, r: 1, color: 'green', fill: 'green', fillOpacity: 0.3, width: 2 }, { type: 'text', x: 0, y: 0, text: 'Dünya', color: 'ink', anchor: 'middle', dy: 5 },
      { type: 'circle', cx: 0, cy: 0, r: 6.6, color: 'line', dashed: true, width: 1 }, { type: 'text', x: 0, y: 6.6, text: 'yerdurağan yörünge (6,6R)', color: 'ink', anchor: 'middle', dy: -6 },
      { type: 'circle', cx: 0, cy: 0, r: s.ro, color: 'navy', width: 1.6 },
      ...force(p, vel.map((c) => c * v), 0.22, 'blue', 'v'), ...force(p, [-p[0] / s.ro, -p[1] / s.ro], 1.1, 'red', 'a'),
      { type: 'point', x: p[0], y: p[1], color: 'navy', r: 6 }];
    visual = <Plot x={[-7.6, 7.6]} y={[-7.6, 7.6]} equal axes={false} items={scene} ariaLabel="Dünya çevresinde dairesel yörüngede uydu" />;
    side = <>
      <Panel title="Yörünge"><Slider label="Yörünge yarıçapı (merkezden)" value={s.ro} min={1} max={7} step={0.1} unit="R" onChange={(ro) => set({ ro })} /></Panel>
      <Readouts title="Uydu (kütlesinden bağımsız)" items={[['Yörünge hızı v = √(GM/r)', `${fmt(v, 2)} km/s`, 'ok'], ['Periyot T = 2πr/v', minutes(per)], ['Merkezcil ivme = g(r)', `${fmt(10 / (s.ro * s.ro), 2)} m/s²`], ['Bu yükseklikten kaçış hızı', `√2·v = ${fmt(Math.SQRT2 * v, 2)} km/s`]]} />
      <Steps title="Kural" lines={['Uyduyu yörüngede tutan merkezcil kuvvet kütle çekimidir: GMm/r² = mv²/r → v = √(GM/r).', 'Uydunun kütlesi sadeleşir: aynı yörüngedeki ağır ve hafif uydu aynı hızla döner.', 'Yörünge yarıçapı 4 katına çıkarsa hız yarıya iner, periyot 8 katına çıkar (T² ∝ r³). Uydudaki astronot "ağırlıksız" değildir; serbest düşmededir.']} />
    </>;
  } else {
    top = <PlayBar clock={clock} T={T} label="▶ Döndür" />;
    const a = 4; const e = s.e; const b = a * Math.sqrt(1 - e * e);
    const ring = Array.from({ length: 121 }, (_, k) => orbit((2 * Math.PI * k) / 120, a, e).p);
    const sector = (m0, m1) => [[0, 0], ...Array.from({ length: 25 }, (_, k) => orbit(m0 + ((m1 - m0) * k) / 24, a, e).p)];
    const peri = sector(-Math.PI / 8, Math.PI / 8); const aph = sector(Math.PI - Math.PI / 8, Math.PI + Math.PI / 8);
    const now = orbit((2 * Math.PI * t) / T, a, e);
    const n = (2 * Math.PI) / T;
    const scene = [{ type: 'poly', points: ring, closed: true, color: 'navy', width: 1.6 },
      { type: 'poly', points: peri, closed: true, color: 'warn', fill: 'warn', fillOpacity: 0.3, width: 1 }, { type: 'poly', points: aph, closed: true, color: 'warn', fill: 'warn', fillOpacity: 0.3, width: 1 },
      { type: 'circle', cx: 0, cy: 0, r: 0.35, color: 'warn', fill: 'warn', fillOpacity: 0.9 }, { type: 'point', x: -2 * a * e, y: 0, color: 'ink', r: 3, hollow: true, label: 'boş odak', dy: 16 },
      { type: 'segment', from: [0, 0], to: now.p, color: 'line', width: 1.2 },
      ...force(now.p, now.v.map((c) => c * n), 0.35, 'blue', 'v'), { type: 'point', x: now.p[0], y: now.p[1], color: 'blue', r: 6 },
      { type: 'text', x: a * (1 - e), y: 0, text: 'günberi', color: 'ink', dx: 6 }, { type: 'text', x: -a * (1 + e), y: 0, text: 'günöte', color: 'ink', anchor: 'end', dx: -6 }];
    const ellipse = Math.PI * a * b;
    visual = <Plot x={[-8.6, 4.8]} y={[-4.4, 4.4]} equal axes={false} items={scene} ariaLabel="Güneş çevresinde eliptik yörünge ve eşit sürede taranan alanlar" />;
    side = <>
      <Panel title="Yörünge">
        <Slider label="Basıklık (dış merkezlik) e" value={s.e} min={0} max={0.8} step={0.05} onChange={(ev) => set({ e: ev })} />
        <Slider label="Yarı büyük eksen a" value={s.aAU} min={0.4} max={10} step={0.1} unit="AB" onChange={(aAU) => set({ aAU })} />
      </Panel>
      <Readouts title="Ölçüm" items={[['Eşit sürede (T/8) taranan alanlar', `${fmt((100 * shoelace(peri)) / ellipse, 1)}% ve ${fmt((100 * shoelace(aph)) / ellipse, 1)}%`, 'ok'], ['Günberi / günöte uzaklığı', `${fmt(1 - e, 2)}a / ${fmt(1 + e, 2)}a`], ['Hız oranı v_günberi / v_günöte', `${fmt((1 + e) / (1 - e), 2)}`], ['Periyot T = a^1,5', `${fmt(s.aAU ** 1.5, 2)} yıl`, 'ok']]} />
      <Readouts title="Güneş sistemi: T² / a³" items={PLANETS.map(([name, ap, Tp]) => [name, `a = ${fmt(ap, 2)} AB, T = ${fmt(Tp, 2)} yıl → ${fmt((Tp * Tp) / ap ** 3, 3)}`])} />
      <Steps title="Kural" lines={['1. yasa: Gezegenler elips yörüngede döner, Güneş odaklardan birindedir.', '2. yasa: Güneşi gezegene birleştiren doğru eşit sürelerde eşit alanlar tarar; gezegen günberide hızlı, günötede yavaştır (açısal momentum korunur: v₁r₁ = v₂r₂).', '3. yasa: T²/a³ aynı yıldızın bütün gezegenleri için sabittir; a 4 katına çıkarsa T 8 katına çıkar.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'kuvvet', m1: 1, m2: 2, r: 2, kM: 1, kR: 1, probe: 2, ro: 2, e: 0.5, aAU: 4 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'kuvvet' }, { mode: 'kepler' }],
  intro: 'İki kütleyi birbirinden uzaklaştır ve kuvvetin 1/r² ile nasıl düştüğünü grafikte izle. Gezegenin kütlesini ve yarıçapını değiştirip yüzeyde, yukarıda ve içeride g\'yi ölç. Uyduyu farklı yörüngelerde döndür; eliptik yörüngede eşit sürelerde taranan alanları ve T²/a³ oranını karşılaştır.',
  lesson: [
    { id: 'ters-kare', t: 0, title: 'Kuvvet uzaklığın karesiyle azalır', context: 'Ay Dünya\'ya, Dünya da Ay\'a aynı büyüklükte kuvvet uygular.',
      say: 'F = G·m₁m₂/r². Kütlelerden biri 2 katına çıkarsa kuvvet 2 katına, uzaklık 2 katına çıkarsa kuvvet 4\'te 1\'e iner. Grafikte r iki katına çıkınca noktanın dörtte bire indiğine bak.',
      setup: { mode: 'kuvvet', m1: 1, m2: 2, r: 2 }, look: 'Mavi topu 4d\'ye sürükle: F 0,5F₀\'dan 0,125F₀\'a iner.',
      ask: { q: 'Kütleler sabitken uzaklık 3 katına çıkarsa kuvvet ne olur?', choices: ['F/3', 'F/6', 'F/9'], answer: 2, why: 'F ∝ 1/r²: 3² = 9.' },
      rule: 'F ∝ m₁m₂/r².' },
    { id: 'g', t: 0, title: 'g gezegene ve yüksekliğe bağlıdır', say: 'Yüzeyde g = GM/R². Kütlesi 2, yarıçapı 2 katı olan gezegende g = 10·2/4 = 5 m/s². Yüzeyden R kadar yukarıda merkez uzaklığı 2R olur, g dörtte bire iner.',
      setup: { mode: 'g', kM: 1, kR: 1, probe: 2 }, look: 'Nokta r = 2R\'de: g = 2,5 m/s². İçeriye sürükle: g doğrusal azalıyor.',
      ask: { q: 'Yerden R yükseklikte g kaç m/s² olur? (yüzeyde 10)', choices: ['5', '2,5', '1,25'], answer: 1, why: 'Merkez uzaklığı 2R: 10/4 = 2,5.' },
      rule: 'g = GM/r²; r merkezden ölçülür.' },
    { id: 'uydu', t: 0, title: 'Uydu neden düşmez?', say: 'Uydu sürekli düşer ama yatay hızı yüzünden yeri hiç yakalayamaz. Çekim kuvveti merkezcil kuvvettir: v = √(GM/r). Uydunun kütlesi sadeleşir.',
      setup: { mode: 'uydu', ro: 2 }, look: '▶ Döndür; yarıçapı 1\'den 4\'e çıkar: hız yarıya iner, periyot 8 kat olur.',
      ask: { q: 'Yörünge yarıçapı 4 katına çıkan uydunun hızı ne olur?', choices: ['4 katı', 'Yarısı', 'Dörtte biri'], answer: 1, why: 'v ∝ 1/√r.' },
      rule: 'v = √(GM/r); kütleden bağımsız.' },
    { id: 'kepler2', t: 1, title: 'Eşit sürede eşit alan', say: 'Güneş odakta. Turuncu iki dilim aynı sürede (T/8) taranır ve alanları eşittir. Günberide yarıçap kısa olduğu için gezegen daha hızlı gitmek zorundadır: v·r sabit.',
      setup: { mode: 'kepler', e: 0.5 }, look: '▶ Döndür: mavi ok günberide uzun, günötede kısa. Alanlar %12,5 ve %12,5.',
      ask: { q: 'Günberi uzaklığı 1 AB, günöte uzaklığı 3 AB olan gezegenin günberideki hızı günötedekinin kaç katıdır?', choices: ['1/3', '3', '9'], answer: 1, why: 'v₁r₁ = v₂r₂: v_g/v_ö = 3/1.' },
      rule: 'v₁r₁ = v₂r₂ (uç noktalarda).' },
    { id: 'kepler3', t: 1, title: 'Periyotlar yasası', say: 'Aynı yıldızın gezegenleri için T²/a³ sabittir. Dünya için T = 1 yıl, a = 1 AB alınırsa T = a^1,5 yıl olur. Tablo bütün gezegenler için yaklaşık 1 verir.',
      setup: { mode: 'kepler', e: 0.2, aAU: 4 }, look: 'a = 4 AB: T = 8 yıl.',
      ask: { q: 'Yarı büyük ekseni 9 AB olan gezegenin periyodu kaç yıldır?', choices: ['9', '27', '81'], answer: 1, why: 'T = 9^1,5 = 27.' },
      rule: 'T² ∝ a³.' },
  ],
  questions: [
    q({ id: 'kuvvet', t: 0, exam: 'AYT', title: 'Kütle çekim kuvveti', topic: 'Kütle Çekim Kuvveti',
      stem: 'Kütleleri m ve 2m olan, merkezleri arası uzaklık d olan iki küre arasındaki çekim kuvveti F\'dir.\nKütleleri 3m ve 4m olan, merkezleri arası uzaklık 2d olan iki küre arasındaki çekim kuvveti kaç F\'dir?',
      choices: { A: '1/2', B: '1', C: '3/2', D: '3', E: '6' }, answer: 'C',
      setup: { mode: 'kuvvet', m1: 3, m2: 4, r: 2 }, build: 'Ters kare: 3m, 4m, 2d.', look: 'F = 12/4 = 3F₀; ilk durum 2F₀.',
      explanation: 'F ∝ m₁m₂/r². İlk: 2/1 = 2 birim. Son: 12/4 = 3 birim. Oran 3/2.', rule: 'Oranla çöz: kütle çarpımı / uzaklık karesi.' }),
    q({ id: 'gezegen', t: 0, exam: 'AYT', title: 'Gezegende g', topic: 'Kütle Çekim Kuvveti',
      stem: 'Kütlesi Dünya\'nın 2 katı, yarıçapı Dünya\'nın 2 katı olan gezegenin yüzeyinde çekim ivmesi kaç m/s²\'dir? (Dünya\'da g = 10 m/s²)',
      choices: { A: '2,5', B: '5', C: '10', D: '20', E: '40' }, answer: 'B',
      setup: { mode: 'g', kM: 2, kR: 2, probe: 2 }, build: 'Çekim ivmesi: M = 2, R = 2.', look: 'Yüzeyde g = 5.',
      explanation: 'g = GM/R² → 10·2/2² = 5 m/s².', rule: 'g ∝ M/R².' }),
    q({ id: 'yukseklik', t: 0, exam: 'AYT', title: 'Yükseklikte ağırlık', topic: 'Kütle Çekim Kuvveti',
      stem: 'Yer yüzeyinde ağırlığı 600 N olan cisim, yerden Dünya yarıçapı kadar yükseğe çıkarılıyor.\nCismin bu yükseklikteki ağırlığı kaç N\'dur?',
      choices: { A: '600', B: '300', C: '200', D: '150', E: '75' }, answer: 'D',
      setup: { mode: 'g', kM: 1, kR: 1, probe: 2 }, build: 'Çekim ivmesi: nokta 2R.', look: '60 kg: 150 N.',
      explanation: 'Merkez uzaklığı R\'den 2R\'ye çıkar, g dörtte birine iner: 600/4 = 150 N.', rule: 'r merkezden ölçülür: h = R → r = 2R.' }),
    q({ id: 'uydu', t: 0, exam: 'AYT', title: 'İki uydu', topic: 'Kütle Çekim Kuvveti',
      stem: 'K ve L uyduları Dünya çevresinde yarıçapları r ve 4r olan dairesel yörüngelerde dönüyor.\nK\'nin hızının L\'ninkine oranı v_K/v_L ve periyotlarının oranı T_K/T_L nedir?',
      choices: { A: '2 ve 1/8', B: '4 ve 1/4', C: '1/2 ve 8', D: '2 ve 1/4', E: '4 ve 1/8' }, answer: 'A',
      setup: { mode: 'uydu', ro: 1.5 }, build: 'Uydu: yarıçap 1,5 ve 6.', look: 'Hız yarıya, periyot 8 katına.',
      explanation: 'v ∝ 1/√r: v_K/v_L = √4 = 2. T ∝ r^1,5: T_K/T_L = 1/8.', rule: 'v ∝ r^(−1/2), T ∝ r^(3/2).' }),
    q({ id: 'alan', t: 1, exam: 'AYT', title: 'Eşit alanlar', topic: 'Kepler Kanunları',
      stem: 'Bir gezegen Güneş çevresinde eliptik yörüngede dolanıyor. Güneş\'e en yakın uzaklığı r, en uzak uzaklığı 4r\'dir.\nGezegenin en yakın noktadaki hızının en uzak noktadaki hızına oranı kaçtır?',
      choices: { A: '1/4', B: '1/2', C: '2', D: '4', E: '16' }, answer: 'D',
      setup: { mode: 'kepler', e: 0.6 }, build: 'Kepler: e = 0,6 (r_ö/r_g = 4).', look: 'Hız oranı 4.',
      explanation: 'Eşit sürede eşit alan (açısal momentum korunumu): v₁r = v₂·4r → v₁/v₂ = 4.', rule: 'Uç noktalarda v·r sabit.' }),
    q({ id: 'periyot', t: 1, exam: 'AYT', title: 'Periyotlar yasası', topic: 'Kepler Kanunları',
      stem: 'Dünya\'nın Güneş çevresindeki periyodu 1 yıl, yörünge yarı büyük ekseni 1 AB\'dir.\nYarı büyük ekseni 4 AB olan bir gök cisminin periyodu kaç yıldır?',
      choices: { A: '2', B: '4', C: '8', D: '16', E: '64' }, answer: 'C',
      setup: { mode: 'kepler', e: 0.2, aAU: 4 }, build: 'Kepler: a = 4 AB.', look: 'T = 8 yıl.',
      explanation: 'T²/a³ sabit: T² = 4³ = 64 → T = 8 yıl.', rule: 'T² ∝ a³.' }),
  ],
  tips: [
    { title: 'Oranla çöz', see: '"m ve 2m, d uzaklıkta; 3m ve 4m, 2d uzaklıkta"', look: 'Ters kare yasası.', rule: 'F ∝ m₁m₂/r²; G ile hesap yapma.' },
    { title: 'Yükseklik tuzağı', see: '"yerden R yükseklikte"', look: 'Çekim ivmesi g.', rule: 'r = R + h; h = R ise g/4.', trap: 'h = R için g/2 demek.' },
    { title: 'Uydu', see: '"dairesel yörüngede dolanan uydu"', look: 'Uydu yörüngesi.', rule: 'v = √(GM/r), kütleden bağımsız; T² ∝ r³.' },
    { title: 'Kepler', see: '"en yakın / en uzak", "periyot"', look: 'Kepler yasaları.', rule: 'v₁r₁ = v₂r₂; T²/a³ sabit.' },
  ],
};
