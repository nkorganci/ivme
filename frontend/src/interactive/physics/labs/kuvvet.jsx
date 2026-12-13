import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { Bars, G, PlayBar, block, fmt, force, ground, q, rad, rotate, sample, useClock } from '../labkit.jsx';

const MODES = [{ value: 'yatay', label: 'Yatay düzlem ve sürtünme' }, { value: 'egik', label: 'Eğik düzlem' }, { value: 'bagli', label: 'Bağlı cisimler' }, { value: 'asansor', label: 'Asansör' }];

/** Yatay düzlemde F (θ açılı) ile çekilen blok. */
function flat(s) {
  const th = rad(s.th);
  const Fx = s.F * Math.cos(th); const Fy = s.F * Math.sin(th);
  const N = Math.max(0, s.m * G - Fy);
  const fsMax = s.mus * N; const fk = s.muk * N;
  const moving = Fx > fsMax;
  const f = moving ? fk : Fx;
  const a = moving ? (Fx - fk) / s.m : 0;
  return { Fx, Fy, N, fsMax, fk, f, a, moving };
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const clock = useClock(4, [s.mode, s.F, s.th, s.m, s.mus, s.muk, s.angle, s.m1, s.m2, s.mu, s.aEl], 1, false);
  const [t] = clock;
  let visual; let side; let top = <PlayBar clock={clock} T={4} label="▶ Bırak" />;
  if (s.mode === 'yatay') {
    const r = flat(s);
    const x = 0.5 * r.a * t * t; const v = r.a * t;
    const sc = 0.04;
    const items = [...ground(-2, 30), ...block({ x: x + 2, y: 0, w: 2.4, h: 1.6, label: `${s.m} kg` }),
      force([x + 3.2, 0.8], [r.Fx, r.Fy], sc, 'red', `F = ${s.F} N`, 0.3), force([x + 3.2, 0.8], [0, -s.m * G], sc, 'black', 'G'), force([x + 3.2, 0], [0, r.N], sc, 'green', 'N'),
      ...(r.f > 0.01 ? force([x + 2, 0.1], [-r.f, 0], sc, 'warn', r.moving ? 'f_k' : 'f_s') : [])];
    const fx = (F) => { const Fxx = F * Math.cos(rad(s.th)); const NN = Math.max(0, s.m * G - F * Math.sin(rad(s.th))); return Fxx > s.mus * NN ? s.muk * NN : Fxx; };
    visual = <div className="kit-stack">
      <Plot x={[-2, 30]} y={[-1.5, 6]} equal axes={false} items={items} ariaLabel="Yatay düzlemde blok ve kuvvetler" />
      <Plot x={[0, 100]} y={[0, Math.max(10, s.mus * s.m * G * 1.3)]} height={200} items={[{ type: 'poly', points: sample(fx, 0, 100, 400), color: 'warn', width: 2.4 }, { type: 'fn', f: (F) => F * Math.cos(rad(s.th)), color: 'line', dashed: true }, { type: 'vline', x: s.F, color: 'red', dashed: false }, { type: 'text', x: 2, y: s.mus * s.m * G, text: 'f_s,max', dy: -6, color: 'warn' }]} xLabel="uygulanan F (N)" yLabel="sürtünme (N)" ariaLabel="Sürtünme kuvveti–uygulanan kuvvet" />
    </div>;
    side = <>
      <Panel title="Blok ve kuvvet">
        <Slider label="Kütle m" value={s.m} min={1} max={10} step={1} unit="kg" onChange={(m) => set({ m })} />
        <Slider label="Kuvvet F" value={s.F} min={0} max={100} step={2} unit="N" onChange={(F) => set({ F })} />
        <Slider label="Kuvvetin açısı" value={s.th} min={0} max={60} step={1} unit="°" onChange={(th) => set({ th })} />
        <Slider label="Statik sürtünme katsayısı μs" value={s.mus} min={0} max={0.8} step={0.05} onChange={(mus) => set({ mus })} />
        <Slider label="Kinetik sürtünme katsayısı μk" value={s.muk} min={0} max={s.mus} step={0.05} onChange={(muk) => set({ muk })} />
      </Panel>
      <Readouts title="Hesap" items={[['Tepki kuvveti', `N = mg − F·sin θ = ${fmt(r.N, 1)} N`], ['Kaydırmaya çalışan', `F·cos θ = ${fmt(r.Fx, 1)} N · f_s,max = μs·N = ${fmt(r.fsMax, 1)} N`], ['Durum', r.moving ? `Kayar: a = (F cos θ − μk N)/m = ${fmt(r.a, 2)} m/s²` : `Durur: statik sürtünme = ${fmt(r.f, 1)} N (uygulanan kadar)`, 'ok'], ['Hız', `${fmt(v, 2)} m/s`]]} />
      <Steps title="Kural" lines={['1. yasa: net kuvvet sıfırsa cisim durur ya da sabit hızla gider (eylemsizlik).', '2. yasa: F_net = m·a. 3. yasa: etki = tepki (farklı cisimlere etki eder).', 'Statik sürtünme uygulanan kuvvet kadardır, en çok μs·N. Kayma başlayınca kinetik sürtünme μk·N sabit.', 'Kuvvet yukarı eğik çekiyorsa N ve dolayısıyla sürtünme azalır.']} />
    </>;
  } else if (s.mode === 'egik') {
    const th = rad(s.angle);
    const along = s.m * G * Math.sin(th); const perp = s.m * G * Math.cos(th);
    const fsMax = s.mus * perp; const moving = along > fsMax;
    const a = moving ? G * (Math.sin(th) - s.muk * Math.cos(th)) : 0;
    const d = Math.min(9, 0.5 * a * t * t);
    const L = 12; const top0 = [0, L * Math.sin(th)];
    const pos = (u) => [top0[0] + u * Math.cos(th), top0[1] - u * Math.sin(th)];
    const c = pos(1.5 + d);
    const items = [{ type: 'poly', points: [[0, 0], [L * Math.cos(th), 0], [0, L * Math.sin(th)]], closed: true, color: 'line', fill: 'line', fillOpacity: 0.2 }, ...ground(-1, 13),
      ...block({ x: c[0], y: c[1], w: 1.6, h: 1, angle: -s.angle, label: `${s.m} kg` })];
    const center = rotate([c[0], c[1] + 0.5], c, -s.angle);
    const sc = 0.05;
    items.push(...force(center, [0, -s.m * G], sc, 'black', 'mg'), ...force(center, [Math.sin(th) * perp, Math.cos(th) * perp], sc, 'green', 'N'),
      ...force(center, [Math.cos(th) * along, -Math.sin(th) * along], sc, 'red', 'mg sin θ'), ...(moving || along > 0 ? force(c, [-Math.cos(th) * (moving ? s.muk * perp : along), Math.sin(th) * (moving ? s.muk * perp : along)], sc, 'warn', 'f') : []));
    visual = <Plot x={[-1, 13]} y={[-1, 9.5]} equal axes={false} items={items} ariaLabel="Eğik düzlemde blok" />;
    side = <>
      <Panel title="Eğik düzlem">
        <Slider label="Eğim açısı θ" value={s.angle} min={0} max={53} step={1} unit="°" onChange={(angle) => set({ angle })} />
        <Slider label="Kütle m" value={s.m} min={1} max={10} step={1} unit="kg" onChange={(m) => set({ m })} />
        <Slider label="μs" value={s.mus} min={0} max={0.8} step={0.05} onChange={(mus) => set({ mus })} />
        <Slider label="μk" value={s.muk} min={0} max={s.mus} step={0.05} onChange={(muk) => set({ muk })} />
      </Panel>
      <Readouts title="Bileşenler" items={[['Eğim boyunca', `mg·sin θ = ${fmt(along, 1)} N`], ['Yüzeye dik', `N = mg·cos θ = ${fmt(perp, 1)} N`], ['Durum', moving ? `Kayar: a = g(sin θ − μk cos θ) = ${fmt(a, 2)} m/s²` : `Durur (tan θ = ${fmt(Math.tan(th), 2)} ≤ μs)`, 'ok']]} />
      <Steps title="Kural" lines={['Ağırlığı eğime paralel (mg sin θ) ve dik (mg cos θ) bileşenlere ayır.', 'Sürtünmesiz eğimde a = g·sin θ; kütleye bağlı değil.', 'Blok tan θ > μs olunca kaymaya başlar.']} />
    </>;
  } else if (s.mode === 'bagli') {
    const pull = s.m2 * G; const fr = s.mu * s.m1 * G;
    const a = pull > fr ? (pull - fr) / (s.m1 + s.m2) : 0;
    const T = s.m2 * (G - a);
    const d = Math.min(3.4, 0.5 * a * t * t);
    const items = [{ type: 'rect', x: -6, y: -0.3, w: 8, h: 0.3, color: 'line', opacity: 0.8 }, { type: 'rect', x: 1.7, y: -6, w: 0.3, h: 6, color: 'line', opacity: 0.8 }, { type: 'circle', cx: 2, cy: 0.4, r: 0.4, color: 'black', width: 2 },
      ...block({ x: -4 + d, y: 0, w: 2, h: 1.4, label: `${s.m1} kg`, color: 'blue' }), { type: 'segment', from: [-2 + d, 0.7], to: [2, 0.8], color: 'black', width: 1.4 }, { type: 'segment', from: [2.4, 0.4], to: [2.4, -1.4 - d], color: 'black', width: 1.4 },
      ...block({ x: 1.7, y: -2.6 - d, w: 1.4, h: 1.2, label: `${s.m2} kg`, color: 'red' })];
    items.push(...force([-3 + d, 0.7], [T, 0], 0.08, 'black', 'T'), ...force([2.4, -2 - d], [0, -s.m2 * G], 0.08, 'red', 'm₂g'), ...force([2.4, -1.4 - d], [0, T], 0.08, 'black', 'T'), ...(fr > 0 ? force([-4 + d, 0.1], [-Math.min(fr, pull), 0], 0.08, 'warn', 'f') : []));
    visual = <Plot x={[-7, 5]} y={[-9, 2.5]} equal axes={false} items={items} ariaLabel="Masada ve askıda bağlı iki cisim" />;
    side = <>
      <Panel title="Sistem">
        <Slider label="Masadaki kütle m₁" value={s.m1} min={1} max={10} step={1} unit="kg" onChange={(m1) => set({ m1 })} />
        <Slider label="Asılı kütle m₂" value={s.m2} min={1} max={10} step={1} unit="kg" onChange={(m2) => set({ m2 })} />
        <Slider label="Masa sürtünme katsayısı μ" value={s.mu} min={0} max={0.8} step={0.05} onChange={(mu) => set({ mu })} />
      </Panel>
      <Readouts title="Sistem yaklaşımı" items={[['Net kuvvet', `m₂g − μm₁g = ${fmt(pull, 0)} − ${fmt(fr, 1)} = ${fmt(Math.max(0, pull - fr), 1)} N`], ['İvme', `a = F_net / (m₁ + m₂) = ${fmt(a, 2)} m/s²`, 'ok'], ['İp gerilmesi', `T = m₂(g − a) = ${fmt(T, 1)} N`]]} />
      <Steps title="Kural" lines={['Bağlı cisimler aynı büyüklükte ivmeyle hareket eder: sistemi tek cisim gibi düşün.', 'İç kuvvetler (ip gerilmesi) sistem denkleminde birbirini götürür; T\'yi bulmak için tek cisme bak.', 'Asılı cisim için: m₂g − T = m₂a.']} />
    </>;
  } else {
    const a = s.aEl; const N = s.m * (G + a);
    const items = [{ type: 'rect', x: -2, y: 0, w: 4, h: 6, color: 'line', opacity: 0.15 }, { type: 'rect', x: -2, y: 0, w: 4, h: 0.2, color: 'black', opacity: 0.7 },
      { type: 'rect', x: -0.9, y: 0.2, w: 1.8, h: 0.5, color: 'navy', opacity: 0.6 }, { type: 'text', x: 0, y: 0.45, text: `${fmt(N, 0)} N`, anchor: 'middle', dy: 4, color: 'ink' },
      ...block({ x: 0, y: 0.7, w: 1.2, h: 2.2, label: `${s.m} kg`, color: 'blue' }), ...force([0, 1.8], [0, -s.m * G], 0.006, 'black', 'mg'), ...force([0, 0.7], [0, N], 0.006, 'green', 'N'),
      ...(a !== 0 ? [{ type: 'arrow', from: [2.8, 3], to: [2.8, 3 + Math.sign(a) * 1.6], color: 'red', width: 2.6 }, { type: 'text', x: 3, y: 3, text: `a = ${a} m/s²`, color: 'red' }] : [])];
    visual = <Plot x={[-4, 6]} y={[-0.5, 6.5]} equal axes={false} items={items} ariaLabel="Asansörde tartı" />;
    top = null;
    side = <>
      <Panel title="Asansör">
        <Slider label="Kişinin kütlesi" value={s.m} min={40} max={90} step={5} unit="kg" onChange={(m) => set({ m })} />
        <Slider label="Asansörün ivmesi (yukarı +)" value={s.aEl} min={-10} max={5} step={1} unit="m/s²" onChange={(aEl) => set({ aEl })} />
      </Panel>
      <Bars title="Kuvvetler" items={[['Ağırlık mg', s.m * G, 'navy'], ['Tartının gösterdiği N', N, 'ok']]} unit="N" max={1400} digits={0} />
      <Readouts title="Hesap" items={[['Newton 2', `N − mg = m·a → N = m(g + a) = ${fmt(N, 0)} N`, 'ok'], ['Durum', a > 0 ? 'Yukarı hızlanan ya da aşağı yavaşlayan: ağır hisseder' : a < 0 ? (a === -10 ? 'Serbest düşme: ağırlıksızlık' : 'Aşağı hızlanan ya da yukarı yavaşlayan: hafif hisseder') : 'Sabit hız ya da durgun: N = mg']]} />
      {a === -10 && <Note>a = −g: tartı sıfır gösterir. Uzay istasyonundaki ağırlıksızlık da budur — kütle çekimi var ama her şey birlikte düşüyor.</Note>}
      <Steps title="Kural" lines={['Tartı ağırlığı değil, tepki kuvvetini (N) gösterir.', 'İvme yönü önemlidir, hareket yönü değil: yukarı ivme N > mg, aşağı ivme N < mg.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'yatay', m: 4, F: 30, th: 0, mus: 0.5, muk: 0.4, angle: 30, m1: 3, m2: 2, mu: 0.2, aEl: 2 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'yatay', F: 0 }, { mode: 'yatay', mus: 0, muk: 0, F: 20 }, { mode: 'yatay', F: 15 }, { mode: 'bagli' }, { mode: 'egik' }],
  intro: 'Bloğa kuvvet uygula, sürtünmenin nasıl önce eşlik edip sonra sabitlendiğini gör. Eğik düzlemde ağırlığı bileşenlerine ayır, bağlı cisimlerde sistemin ivmesini ve ip gerilmesini bul, asansörde tartının neden farklı gösterdiğini incele.',
  lesson: [
    { id: 'kuvvet', t: 0, title: 'Kuvvet ve serbest cisim diyagramı', say: 'Kuvvet, cismin hareket durumunu ya da şeklini değiştiren etkidir; vektördür (N). Çözüme her zaman cisme etki eden bütün kuvvetleri çizerek başla: ağırlık (mg), yüzeyin tepkisi (N), sürtünme (f), uygulanan kuvvet (F).',
      setup: { mode: 'yatay', m: 4, F: 0, th: 0 }, look: 'F = 0: yalnız mg ve N; eşit ve zıt.',
      ask: { q: 'Masada duran kitaba etki eden ağırlık ile tepki kuvveti için ne söylenir?', choices: ['Etki–tepki çiftidir', 'Dengeleyici iki kuvvettir', 'Tepki daha büyüktür'], answer: 1, why: 'İkisi de kitaba etki eder ve dengelenir; ağırlığın tepkisi kitabın Dünya\'yı çekmesidir.' },
      rule: 'Önce bütün kuvvetleri çiz.' },
    { id: 'newton', t: 1, title: 'Newton\'ın yasaları', context: 'Otobüs aniden fren yapınca yolcular öne savrulur.',
      say: 'Eylemsizlik: net kuvvet yoksa hız değişmez. Dinamiğin temel yasası: F_net = m·a. Etki–tepki: iki cisim birbirine eşit büyüklükte, zıt yönde kuvvet uygular.',
      setup: { mode: 'yatay', m: 4, F: 20, th: 0, mus: 0, muk: 0 }, look: 'Sürtünmesiz: a = 20/4 = 5 m/s².',
      ask: { q: 'Aynı kuvvet kütlesi iki katı olan cisme uygulanırsa ivme ne olur?', choices: ['İki katına çıkar', 'Yarıya iner', 'Değişmez'], answer: 1, why: 'a = F/m.' },
      rule: 'F_net = m·a.' },
    { id: 'surtunme', t: 2, title: 'Statik ve kinetik sürtünme', say: 'Duran bir cismi itmeye başladığında sürtünme kuvveti itişin kadar büyür ve cisim kıpırdamaz. En büyük değer μs·N\'ye ulaşınca cisim kayar; sonra kinetik sürtünme μk·N sabit kalır (genellikle μk < μs).',
      setup: { mode: 'yatay', m: 4, F: 15, th: 0, mus: 0.5, muk: 0.4 }, look: 'F = 15 N < 20 N: f_s = 15 N, blok durur. F\'yi 24 N yap.',
      ask: { q: '4 kg\'lık blokta μs = 0,5. Blok 12 N ile itilirse sürtünme kuvveti kaç N olur?', choices: ['12', '16', '20'], answer: 0, why: 'f_s,max = 20 N > 12 N → blok durur, f_s = 12 N.' },
      rule: 'Durgunken f = F (≤ μsN); kayarken f = μkN.' },
    { id: 'aci', t: 3, title: 'Açılı kuvvet ve net kuvvet', say: 'Kuvveti açıyla uygularsak yatay bileşeni (F cos θ) iter, düşey bileşeni (F sin θ) N\'yi azaltır. Net kuvveti bulmak için önce bileşenlere ayır, sonra her doğrultuda topla.',
      setup: { mode: 'yatay', m: 4, F: 25, th: 37, mus: 0.5, muk: 0.4 }, look: 'N = 40 − 15 = 25 N; f_s,max = 12,5 N < 20 N → kayıyor.',
      ask: { q: 'Kuvvetin açısı büyütülürse (aynı F) sürtünme kuvveti nasıl değişir?', choices: ['Artar', 'Azalır', 'Değişmez'], answer: 1, why: 'F sin θ artar, N azalır, μN azalır.' },
      rule: 'N = mg − F sin θ (yukarı çekişte).' },
    { id: 'sistem', t: 3, title: 'Bağlı cisimler', say: 'İple bağlı cisimler aynı ivmeyle hareket eder. Bütün sistemi tek cisim gibi alırsak ip gerilmesi iç kuvvettir ve düşer: a = (dış net kuvvet)/(toplam kütle).',
      setup: { mode: 'bagli', m1: 3, m2: 2, mu: 0.2 }, look: 'a = (20 − 6)/5 = 2,8 m/s²; T = 2·7,2 = 14,4 N.',
      ask: { q: 'Sürtünme sıfırsa m₁ = 3 kg, m₂ = 2 kg için ivme kaç m/s²?', choices: ['4', '5', '10'], answer: 0, why: 'a = 20/5 = 4.' },
      rule: 'a = F_dış / Σm; T için tek cisim.' },
    { id: 'egik', t: 4, title: 'Eğik düzlemde hareket', say: 'Eğik düzlemde ağırlığın eğim boyunca bileşeni mg sin θ cismi aşağı çeker; dik bileşen N\'yi belirler. Sürtünmesiz eğimde a = g sin θ.',
      setup: { mode: 'egik', angle: 37, m: 2, mus: 0.25, muk: 0.25 }, look: 'a = 10(0,6 − 0,25·0,8) = 4 m/s².',
      ask: { q: 'Sürtünmesiz 30°\'lik eğik düzlemde serbest bırakılan cismin ivmesi kaç m/s²?', choices: ['5', '8,7', '10'], answer: 0, why: 'g sin 30° = 5.' },
      rule: 'a = g(sin θ − μ cos θ).' },
    { id: 'asansor', t: 4, title: 'Asansörde ağırlık hissi', say: 'Tartı N\'yi gösterir. Asansör yukarı ivmelenirken N = m(g + a) büyür; aşağı ivmelenirken küçülür. Serbest düşmede N = 0.',
      setup: { mode: 'asansor', m: 60, aEl: 2 }, look: '60 kg, a = +2: tartı 720 N.',
      ask: { q: 'Asansör yukarı çıkarken yavaşlıyorsa tartı ne gösterir?', choices: ['mg\'den fazla', 'mg\'den az', 'mg'], answer: 1, why: 'Yavaşlama → ivme aşağı → N < mg.' },
      rule: 'N = m(g + a), a yukarı +.' },
  ],
  questions: [
    q({ id: 'surtunme', t: 2, exam: 'TYT', title: 'Sürtünme kuvveti', topic: 'Sürtünme Kuvveti',
      stem: 'Yatay düzlemde duran 5 kg\'lık cisim ile düzlem arasındaki statik sürtünme katsayısı 0,4, kinetik sürtünme katsayısı 0,3\'tür. Cisme yatay 15 N\'luk kuvvet uygulanıyor.\nCisme etki eden sürtünme kuvveti kaç N\'dur? (g = 10 m/s²)',
      choices: { A: '0', B: '10', C: '15', D: '20', E: '25' }, answer: 'C',
      setup: { mode: 'yatay', m: 5, F: 15, th: 0, mus: 0.4, muk: 0.3 }, build: 'Yatay: m = 5, F = 15, μs = 0,4, μk = 0,3.', look: 'f_s,max = 20 N > 15 N.',
      explanation: 'f_s,max = 0,4·50 = 20 N. 15 N bunu aşmaz; cisim durur, statik sürtünme 15 N.', rule: 'Durgunken f = F.' }),
    q({ id: 'ivme', t: 4, exam: 'TYT', title: 'Kayan blok', topic: "Newton'ın Hareket Yasaları (Net Kuvvet Etkisindeki Cismin Hareketi)",
      stem: '2 kg\'lık cisme yatay düzlemde yatay 20 N\'luk kuvvet uygulanıyor. Kinetik sürtünme katsayısı 0,25\'tir.\nCismin ivmesi kaç m/s²\'dir? (g = 10 m/s²)',
      choices: { A: '2,5', B: '5', C: '7,5', D: '10', E: '12,5' }, answer: 'C',
      setup: { mode: 'yatay', m: 2, F: 20, th: 0, mus: 0.25, muk: 0.25 }, build: 'Yatay: m = 2, F = 20, μ = 0,25.', look: 'a = 7,5 m/s².',
      explanation: 'f = 0,25·20 = 5 N; F_net = 15 N; a = 15/2 = 7,5 m/s².', rule: 'a = (F − μmg)/m.' }),
    q({ id: 'bagli', t: 3, exam: 'AYT', title: 'İp gerilmesi', topic: "Newton'ın Hareket Yasaları (Net Kuvvetin Hesaplanması)",
      stem: 'Sürtünmesiz yatay masadaki 3 kg\'lık cisim, makaradan geçen iple 2 kg\'lık asılı cisme bağlıdır.\nİpteki gerilme kuvveti kaç N\'dur? (g = 10 m/s²)',
      choices: { A: '8', B: '10', C: '12', D: '15', E: '20' }, answer: 'C',
      setup: { mode: 'bagli', m1: 3, m2: 2, mu: 0 }, build: 'Bağlı: m₁ = 3, m₂ = 2, μ = 0.', look: 'a = 4, T = 12 N.',
      explanation: 'a = 20/5 = 4 m/s². Masadaki cisim: T = m₁a = 12 N (ya da asılı: 20 − T = 2·4).', rule: 'Sistem → a; tek cisim → T.' }),
    q({ id: 'egik', t: 4, exam: 'AYT', title: 'Eğik düzlem', topic: "Newton'ın Hareket Yasaları (Net Kuvvet Etkisindeki Cismin Hareketi)",
      stem: 'Eğim açısı 37° olan eğik düzlemde serbest bırakılan cisim ile düzlem arasındaki kinetik sürtünme katsayısı 0,5\'tir.\nCismin ivmesi kaç m/s²\'dir? (g = 10 m/s², sin 37° = 0,6, cos 37° = 0,8)',
      choices: { A: '1', B: '2', C: '4', D: '6', E: '8' }, answer: 'B',
      setup: { mode: 'egik', angle: 37, m: 2, mus: 0.5, muk: 0.5 }, build: 'Eğik: 37°, μ = 0,5.', look: 'a = 2 m/s².',
      explanation: 'a = g(sin θ − μ cos θ) = 10(0,6 − 0,4) = 2 m/s². (tan 37° = 0,75 > 0,5 olduğu için kayar.)', rule: 'Önce kayıp kaymadığını kontrol et.' }),
    q({ id: 'asansor', t: 1, exam: 'TYT', title: 'Asansör', topic: "Newton'ın Hareket Yasaları",
      stem: 'Kütlesi 50 kg olan öğrenci asansördeki tartının üstünde duruyor. Asansör aşağı yönde 2 m/s² ivmeyle hızlanıyor.\nTartı kaç N gösterir? (g = 10 m/s²)',
      choices: { A: '400', B: '450', C: '500', D: '550', E: '600' }, answer: 'A',
      setup: { mode: 'asansor', m: 50, aEl: -2 }, build: 'Asansör: 50 kg, a = −2.', look: 'N = 400 N.',
      explanation: 'N = m(g + a) = 50(10 − 2) = 400 N.', rule: 'İvme aşağı → N < mg.' }),
  ],
  tips: [
    { title: 'Statik sürtünme', see: '"hareketsiz kalıyor", "sürtünme kaç N"', look: 'Yatay mod, F–f grafiği.', rule: 'f = F (≤ μsN).', trap: 'Durgun cisimde μN yazmak.' },
    { title: 'Açılı kuvvet', see: '"yatayla 37° açı yapan kuvvet"', look: 'Kuvvet açısı.', rule: 'N = mg ∓ F sin θ.' },
    { title: 'Bağlı cisimler', see: '"iple bağlı", "makara"', look: 'Bağlı cisimler.', rule: 'a = F_dış/Σm.' },
    { title: 'Asansör', see: '"tartı", "asansör"', look: 'Asansör.', rule: 'N = m(g + a).' },
  ],
};
