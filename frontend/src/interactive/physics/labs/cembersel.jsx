import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { Bars, G, PlayBar, block, fmt, force, q, rad, sample, useClock } from '../labkit.jsx';

const MODES = [{ value: 'dch', label: 'Düzgün çembersel hareket' }, { value: 'dusey', label: 'Düşey çember' }, { value: 'viraj', label: 'Viraj' }];

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const clock = useClock(8, [s.mode, s.r, s.T, s.cut], 1, s.mode === 'dch' && !s.cut);
  const [t] = clock;
  let visual; let side; let top = null;
  if (s.mode === 'dch') {
    const w = (2 * Math.PI) / s.T; const v = w * s.r; const a = v * v / s.r;
    const tc = s.cut ? s.cutAt : Infinity;
    const ang = w * Math.min(t, tc);
    let p = [s.r * Math.cos(ang), s.r * Math.sin(ang)];
    const vdir = [-Math.sin(ang), Math.cos(ang)];
    if (t > tc) p = [p[0] + vdir[0] * v * (t - tc), p[1] + vdir[1] * v * (t - tc)];
    const items = [{ type: 'circle', cx: 0, cy: 0, r: s.r, color: 'line', dashed: true, width: 1.4 }, { type: 'point', x: 0, y: 0, color: 'black', r: 4 }];
    if (t <= tc) items.push({ type: 'segment', from: [0, 0], to: p, color: 'black', width: 1.4 });
    items.push({ type: 'point', x: p[0], y: p[1], color: 'blue', r: 9 }, ...force(p, [vdir[0] * v, vdir[1] * v], 0.5, 'green', 'v'));
    if (t <= tc) items.push(...force(p, [-Math.cos(ang) * a, -Math.sin(ang) * a], 0.35, 'red', 'a_m'));
    top = <PlayBar clock={clock} T={8} label="▶ Döndür">{!s.cut && <button type="button" className="btn btn-sm" onClick={() => set({ cut: true, cutAt: t })}>✂ İpi kes</button>}{s.cut && <button type="button" className="btn btn-sm" onClick={() => set({ cut: false })}>↻ İpi bağla</button>}</PlayBar>;
    visual = <Plot x={[-9, 9]} y={[-7, 7]} equal axes={false} items={items} ariaLabel="Düzgün çembersel hareket" />;
    side = <>
      <Panel title="Hareket">
        <Slider label="Yarıçap r" value={s.r} min={1} max={5} step={0.5} unit="m" onChange={(r) => set({ r })} />
        <Slider label="Periyot T" value={s.T} min={1} max={8} step={0.5} unit="s" onChange={(T) => set({ T })} />
        <Slider label="Kütle m" value={s.m} min={0.5} max={5} step={0.5} unit="kg" onChange={(m) => set({ m })} />
      </Panel>
      <Readouts title="Büyüklükler" items={[['Frekans', `f = 1/T = ${fmt(1 / s.T, 3)} Hz`], ['Açısal hız', `ω = 2π/T = ${fmt(w, 3)} rad/s`], ['Çizgisel hız', `v = ωr = ${fmt(v, 2)} m/s (yönü sürekli değişir)`], ['Merkezcil ivme', `a = v²/r = ω²r = ${fmt(a, 2)} m/s²`, 'ok'], ['Merkezcil kuvvet', `F = m·v²/r = ${fmt(s.m * a, 2)} N`]]} />
      {s.cut && <Note>İp kesilince merkezcil kuvvet biter: cisim o andaki hız doğrultusunda (teğet) düz gider. Dışa doğru bir "merkezkaç kuvveti" yoktur.</Note>}
      <Steps title="Kural" lines={['Hızın büyüklüğü sabit ama yönü değiştiği için ivme vardır; ivme merkeze doğrudur.', 'Merkezcil kuvvet ayrı bir kuvvet değildir: ip gerilmesi, sürtünme, kütle çekimi gibi bir kuvvet bu görevi yapar.', 'r sabitken T yarıya inerse v iki, a dört katına çıkar.']} />
    </>;
  } else if (s.mode === 'dusey') {
    const phi = rad(s.phi); // alttan açı
    const v2 = s.vb * s.vb - 2 * G * s.R * (1 - Math.cos(phi));
    const ok = v2 >= 0;
    const v = Math.sqrt(Math.max(0, v2));
    const Tn = s.m * (v * v) / s.R + s.m * G * Math.cos(phi);
    const p = [s.R * Math.sin(phi), -s.R * Math.cos(phi)];
    const vmin = Math.sqrt(5 * G * s.R);
    const items = [{ type: 'circle', cx: 0, cy: 0, r: s.R, color: 'line', dashed: true, width: 1.4 }, { type: 'point', x: 0, y: 0, color: 'black', r: 4 },
      { type: 'segment', from: [0, 0], to: p, color: Tn > 0 ? 'black' : 'bad', width: 1.6, dashed: Tn <= 0 },
      { type: 'point', x: p[0], y: p[1], color: 'blue', r: 9, onDrag: (x, y) => set({ phi: Math.round(((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360) }), aria: 'Cismin çemberdeki yeri' },
      ...force(p, [0, -s.m * G], 0.06, 'black', 'mg'), ...(Tn > 0 ? force(p, [-p[0] / s.R * Tn, -p[1] / s.R * Tn], 0.06, 'red', 'T') : [])];
    visual = <Plot x={[-5, 5]} y={[-5, 5]} equal axes={false} items={items} ariaLabel="Düşey çemberde ip gerilmesi" />;
    side = <>
      <Panel title="Düzenek">
        <Slider label="İp uzunluğu R" value={s.R} min={0.5} max={2.5} step={0.25} unit="m" onChange={(R) => set({ R })} />
        <Slider label="Kütle m" value={s.m} min={0.5} max={3} step={0.5} unit="kg" onChange={(m) => set({ m })} />
        <Slider label="En alttaki hız" value={s.vb} min={1} max={15} step={0.5} unit="m/s" onChange={(vb) => set({ vb })} />
        <Slider label="Konum (alttan açı)" value={s.phi} min={0} max={359} step={1} unit="°" onChange={(phi) => set({ phi })} />
      </Panel>
      <Readouts title="Bu noktada" items={[['Hız', ok ? `v² = v_alt² − 2gR(1 − cos φ) → v = ${fmt(v, 2)} m/s` : 'Cisim buraya ulaşamaz'], ['İp gerilmesi', `T = mv²/R + mg·cos φ = ${fmt(Tn, 1)} N`, Tn > 0 ? 'ok' : undefined], ['Tam tur için', `v_alt ≥ √(5gR) = ${fmt(vmin, 2)} m/s; tepede v ≥ √(gR)`]]} />
      <Bars title="Alt ve tepe" items={[['Altta T = mv²/R + mg', s.m * s.vb ** 2 / s.R + s.m * G, 'navy'], ['Tepede T = mv²/R − mg', Math.max(0, s.m * (s.vb ** 2 - 4 * G * s.R) / s.R - s.m * G), 'ok']]} unit="N" max={s.m * s.vb ** 2 / s.R + s.m * G} digits={1} />
      {Tn <= 0 && ok && <Note>İp gevşedi (T ≤ 0): cisim çemberden ayrılıp eğik atış yapar.</Note>}
      <Steps title="Kural" lines={['Merkeze doğru olan kuvvetlerin toplamı mv²/R\'ye eşittir.', 'En altta: T − mg = mv²/R (en büyük gerilme). En üstte: T + mg = mv²/R.', 'İp gevşemeden tepeden geçmek için v_tepe ≥ √(gR).']} />
    </>;
  } else {
    const th = rad(s.bank);
    const v = s.v;
    const need = (v * v) / s.rc; // gereken merkezcil ivme
    const ideal = Math.sqrt(G * s.rc * Math.tan(th));
    // Eğimli yolda sürtünme sınırları
    const vmax = Math.sqrt((G * s.rc * (Math.sin(th) + s.mu * Math.cos(th))) / Math.max(1e-6, Math.cos(th) - s.mu * Math.sin(th)));
    const vminArg = (G * s.rc * (Math.sin(th) - s.mu * Math.cos(th))) / (Math.cos(th) + s.mu * Math.sin(th));
    const vmin = vminArg > 0 ? Math.sqrt(vminArg) : 0;
    const safe = v <= vmax && v >= vmin;
    const fNeed = need * Math.cos(th) - G * Math.sin(th); // eğim boyunca içe doğru gereken (birim kütle)
    const items = [{ type: 'poly', points: [[-4, -4 * Math.tan(th)], [4, 4 * Math.tan(th)], [4, -1.5], [-4, -1.5]].map(([x, y]) => [x, y]), closed: true, color: 'line', fill: 'line', fillOpacity: 0.3 },
      ...block({ x: 0, y: 0, w: 2, h: 1, angle: s.bank, label: 'araç' })];
    const c = [-Math.sin(th) * 0.5, Math.cos(th) * 0.5];
    const N = G * Math.cos(th) + need * Math.sin(th);
    items.push(...force(c, [0, -G], 0.12, 'black', 'mg'), ...force(c, [-Math.sin(th) * N, Math.cos(th) * N], 0.12, 'green', 'N'),
      ...(Math.abs(fNeed) > 0.05 ? force([0, 0], [-Math.cos(th) * fNeed, -Math.sin(th) * fNeed], 0.12, 'warn', 'f') : []), { type: 'arrow', from: [2.5, 2.8], to: [-0.5, 2.8], color: 'red', width: 2 }, { type: 'text', x: 1, y: 2.8, text: 'virajın merkezi ←', anchor: 'middle', dy: -6, color: 'red' });
    const path = [{ type: 'poly', points: sample((a) => a, Math.PI / 2, Math.PI, 60).map(([a]) => [s.rc * Math.cos(a) + s.rc, s.rc * Math.sin(a) - s.rc]), color: 'black', width: 2 }];
    if (!safe) path.push({ type: 'arrow', from: [s.rc * Math.cos(2.2) + s.rc, s.rc * Math.sin(2.2) - s.rc], to: [s.rc * Math.cos(2.2) + s.rc + (v > vmax ? -0.6 : 0.6) * s.rc, s.rc * Math.sin(2.2) - s.rc + 0.5 * s.rc], color: 'bad', width: 2.4 });
    visual = <div className="kit-pair">
      <div><p className="muted small">Arkadan görünüm (kesit)</p><Plot x={[-4.5, 4.5]} y={[-2, 4]} equal axes={false} items={items} ariaLabel="Virajda araca etki eden kuvvetler" /></div>
      <div><p className="muted small">Üstten görünüm</p><Plot x={[-0.2 * s.rc, 1.2 * s.rc]} y={[-1.2 * s.rc, 0.3 * s.rc]} equal axes={false} items={path} ariaLabel="Viraj yolu" /></div>
    </div>;
    side = <>
      <Panel title="Viraj">
        <Slider label="Hız v" value={s.v} min={5} max={40} step={1} unit="m/s" onChange={(vv) => set({ v: vv })} />
        <Slider label="Yarıçap r" value={s.rc} min={20} max={200} step={10} unit="m" onChange={(rc) => set({ rc })} />
        <Slider label="Sürtünme katsayısı μ" value={s.mu} min={0} max={0.8} step={0.05} onChange={(mu) => set({ mu })} />
        <Slider label="Yol eğimi θ" value={s.bank} min={0} max={37} step={1} unit="°" onChange={(bank) => set({ bank })} />
      </Panel>
      <Readouts title="Güvenli hız" items={[['Gereken merkezcil ivme', `v²/r = ${fmt(need, 2)} m/s²`], ['Düz virajda en büyük hız', `√(μgr) = ${fmt(Math.sqrt(s.mu * G * s.rc), 1)} m/s`], ['Sürtünmesiz ideal hız', `√(gr·tan θ) = ${fmt(ideal, 1)} m/s`], ['Bu yolda aralık', `${fmt(vmin, 1)} – ${Number.isFinite(vmax) ? fmt(vmax, 1) : '∞'} m/s`, 'ok'], ['Durum', safe ? 'Güvenli' : v > vmax ? 'Dışa savrulur' : 'İçe kayar']]} />
      <Steps title="Kural" lines={['Düz virajda merkezcil kuvveti yalnız sürtünme sağlar: mv²/r ≤ μmg → v ≤ √(μgr). Kütleye bağlı değil.', 'Eğimli virajda normal kuvvetin yatay bileşeni de merkeze yöneldiği için sürtünmesiz ideal hız v = √(gr·tan θ).', 'Islak ya da buzlu yolda μ küçülür, güvenli hız azalır.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode, cut: false })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'dch', r: 3, T: 4, m: 2, cut: false, cutAt: 0, R: 1, vb: 8, phi: 180, v: 15, rc: 50, mu: 0.4, bank: 0 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'dch' }, { mode: 'dusey' }, { mode: 'viraj' }],
  intro: 'Bir cismi çember üzerinde döndür; hız ve ivme vektörlerinin yönünü izle, ipi keserek cismin nereye gittiğini gör. Düşey çemberde ip gerilmesinin nasıl değiştiğini ölç, virajda güvenli hızı sürtünme ve yol eğimine göre bul.',
  lesson: [
    { id: 'dch', t: 0, title: 'Hız sabit, ivme var', context: 'Atletizm pistinin virajında koşucu sabit hızla koşsa bile içe doğru kuvvet uygulamak zorundadır.',
      say: 'Düzgün çembersel harekette hızın büyüklüğü sabittir ama yönü sürekli değişir; bu yüzden ivme vardır ve merkeze doğrudur: a = v²/r. Periyot T bir tur süresi, frekans f = 1/T.',
      setup: { mode: 'dch', r: 3, T: 4, m: 2, cut: false }, look: 'Yeşil hız teğet, kırmızı ivme merkeze doğru.',
      ask: { q: 'Periyot yarıya inerse (r sabit) merkezcil ivme kaç katına çıkar?', choices: ['2', '4', '1/2'], answer: 1, why: 'a = 4π²r/T²: T yarıya → 4 kat.' },
      rule: 'v = 2πr/T, a = v²/r.' },
    { id: 'kes', t: 0, title: 'İp kesilirse', say: 'Merkezcil kuvvet ortadan kalkınca cisim eylemsizlikle o andaki hız yönünde, yani çembere teğet düz gider. Dışa doğru savrulma sanılan şey budur.',
      setup: { mode: 'dch', r: 3, T: 4, m: 2, cut: false }, look: '▶ Döndür, sonra ✂ İpi kes.',
      ask: { q: 'İp kesildiği anda cisim hangi yönde gider?', choices: ['Merkezden dışa', 'Çembere teğet', 'Merkeze doğru'], answer: 1, why: 'Hız teğettir; kuvvet kalmayınca düz devam eder.' },
      rule: 'Merkezkaç kuvveti yoktur.' },
    { id: 'merkezcil', t: 1, title: 'Merkezcil kuvveti kim sağlar?', say: 'Merkezcil kuvvet yeni bir kuvvet türü değildir; merkeze yönelen kuvvetlerin bileşkesidir. Düşey çemberin altında T − mg = mv²/R, tepesinde T + mg = mv²/R.',
      setup: { mode: 'dusey', R: 1, m: 1, vb: 8, phi: 0 }, look: 'Altta T = 64 + 10 = 74 N. Noktayı tepeye sürükle.',
      ask: { q: 'Düşey çemberde ip gerilmesi en büyük nerededir?', choices: ['En üstte', 'Yatay hizada', 'En altta'], answer: 2, why: 'Altta hız en büyük ve mg ile T zıt yönlü.' },
      rule: 'Merkeze doğru toplam = mv²/r.' },
    { id: 'tepe', t: 1, title: 'Tepeden geçme koşulu', say: 'İpin gevşememesi için tepede T ≥ 0 olmalı: mv²/R ≥ mg → v_tepe ≥ √(gR). Enerji korunumundan en altta en az √(5gR) gerekir.',
      setup: { mode: 'dusey', R: 1, m: 1, vb: 6, phi: 180 }, look: 'v_alt = 6 < √50: ip tepede gevşiyor. Hızı 7,5 m/s yap.',
      ask: { q: 'R = 0,9 m için tepede ipin gevşememesi için en küçük hız kaç m/s?', choices: ['3', '9', '√18'], answer: 0, why: '√(gR) = √9 = 3.' },
      rule: 'v_tepe ≥ √(gR).' },
    { id: 'viraj', t: 2, title: 'Virajda güvenli hız', say: 'Düz virajda merkezcil kuvveti tekerlek–yol sürtünmesi sağlar: v_max = √(μgr). Yol içe eğimli yapılırsa normal kuvvetin bir bileşeni de merkeze yönelir; sürtünme olmadan bile v = √(gr tan θ) hızla dönülebilir.',
      setup: { mode: 'viraj', v: 15, rc: 50, mu: 0.4, bank: 0 }, look: 'μ = 0,4, r = 50: v_max ≈ 14,1 m/s; 15 m/s ile savrulur. Eğimi 20° yap.',
      ask: { q: 'Düz virajda güvenli hız aracın kütlesine bağlı mıdır?', choices: ['Ağır araç daha hızlı dönebilir', 'Hafif araç daha hızlı dönebilir', 'Kütleye bağlı değildir'], answer: 2, why: 'μmg = mv²/r: m sadeleşir.' },
      rule: 'v ≤ √(μgr); eğimli: v₀ = √(gr tan θ).' },
  ],
  questions: [
    q({ id: 'ivme', t: 0, exam: 'AYT', title: 'Merkezcil ivme', topic: 'Düzgün Çembersel Hareket Kavramları',
      stem: 'Yarıçapı 2 m olan çembersel yörüngede düzgün çembersel hareket yapan cismin periyodu π s\'dir.\nCismin merkezcil ivmesi kaç m/s²\'dir?',
      choices: { A: '2', B: '4', C: '8', D: '16', E: '32' }, answer: 'C',
      setup: { mode: 'dch', r: 2, T: 3, m: 1 }, build: 'DÇH: r = 2 m, T ≈ π s (3 s yakın).', look: 'a = ω²r.',
      explanation: 'ω = 2π/T = 2 rad/s. a = ω²r = 4·2 = 8 m/s².', rule: 'a = ω²r.' }),
    q({ id: 'dusey', t: 1, exam: 'AYT', title: 'Düşey çemberde gerilme', topic: 'Merkezcil Kuvvet',
      stem: '1 m uzunluğundaki ipe bağlı 0,5 kg\'lık cisim düşey düzlemde döndürülüyor. Cisim en alt noktadan 6 m/s hızla geçiyor.\nBu anda ipteki gerilme kuvveti kaç N\'dur? (g = 10 m/s²)',
      choices: { A: '13', B: '18', C: '23', D: '28', E: '36' }, answer: 'C',
      setup: { mode: 'dusey', R: 1, m: 0.5, vb: 6, phi: 0 }, build: 'Düşey çember: R = 1, m = 0,5, v_alt = 6.', look: 'Altta T.',
      explanation: 'T − mg = mv²/R → T = 0,5·36 + 5 = 23 N.', rule: 'Altta T = mv²/R + mg.' }),
    q({ id: 'viraj', t: 2, exam: 'AYT', title: 'Düz viraj', topic: 'Virajlarda Emniyetli Dönüş Şartları',
      stem: 'Yarıçapı 80 m olan yatay virajda tekerlekler ile yol arasındaki sürtünme katsayısı 0,5\'tir.\nAracın savrulmadan dönebileceği en büyük hız kaç m/s\'dir? (g = 10 m/s²)',
      choices: { A: '4', B: '8', C: '10', D: '16', E: '20' }, answer: 'E',
      setup: { mode: 'viraj', v: 20, rc: 80, mu: 0.5, bank: 0 }, build: 'Viraj: r = 80, μ = 0,5, θ = 0.', look: 'Düz virajda en büyük hız.',
      explanation: 'μmg = mv²/r → v = √(μgr) = √(0,5·10·80) = √400 = 20 m/s.', rule: 'v = √(μgr).' }),
    q({ id: 'egimli', t: 2, exam: 'AYT', title: 'Eğimli viraj', topic: 'Virajlarda Emniyetli Dönüş Şartları',
      stem: 'Sürtünmesiz, 37° eğimli virajın yarıçapı 120 m\'dir.\nAraç kaç m/s hızla dönerse kaymaz? (g = 10 m/s², tan 37° = 0,75)',
      choices: { A: '15', B: '20', C: '25', D: '30', E: '36' }, answer: 'D',
      setup: { mode: 'viraj', v: 30, rc: 120, mu: 0, bank: 37 }, build: 'Viraj: r = 120, μ = 0, θ = 37°.', look: 'İdeal hız 30 m/s.',
      explanation: 'v = √(gr tan θ) = √(10·120·0,75) = √900 = 30 m/s.', rule: 'v = √(gr tan θ).' }),
  ],
  tips: [
    { title: 'Merkezcil ivme', see: '"periyot", "yarıçap"', look: 'DÇH.', rule: 'a = v²/r = 4π²r/T².' },
    { title: 'Düşey çember', see: '"en alt", "en üst", "ip gerilmesi"', look: 'Düşey çember.', rule: 'Merkeze doğru toplam = mv²/r.' },
    { title: 'Viraj', see: '"savrulmadan", "eğimli viraj"', look: 'Viraj.', rule: '√(μgr) ve √(gr tan θ).', trap: 'Kütleyi formüle sokmak.' },
  ],
};
