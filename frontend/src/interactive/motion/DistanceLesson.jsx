import { useState } from 'react';
import Plot from '../kit/Plot.jsx';

const firstGraph = [[0, 2], [2, -1], [4, 3]];
const laterGraph = [[0, 1], [3, 5], [5, -2]];
const delay = 3 * 24 * 60 * 60 * 1000;

function Answer({ prompt, submit }) {
  return <form className="card" onSubmit={event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const reason = data.get('reason').trim();
    if (reason) submit({ path: Number(data.get('path')), change: Number(data.get('change')), reason });
  }}>
    <h3>{prompt}</h3>
    <p><label>Alınan yol (m) <input name="path" type="number" min="0" step="any" required /></label></p>
    <p><label>İşaretli yer değiştirme (m) <input name="change" type="number" step="any" required /></label></p>
    <p><label>Nasıl düşündün? <input name="reason" required pattern=".*\S.*" /></label></p>
    <button className="btn btn-primary">Yanıtımı kaydet</button>
  </form>;
}

function GraphTask({ points, answer, submit }) {
  const change = points[2][1] - points[0][1];
  const path = Math.abs(points[1][1] - points[0][1]) + Math.abs(points[2][1] - points[1][1]);
  return <section className="card">
    <h3>Grafikten hareketi çöz</h3>
    <Plot x={[-1, 6]} y={[-3, 6]} height={260} xTickStep={1} yTickStep={1} xLabel="t (s)" yLabel="x (m)"
      ariaLabel="Konum–zaman grafiği" items={points.slice(1).map((to, i) => ({ type: 'segment', from: points[i], to, color: 'blue' }))} />
    <p>{points.map(([t, x]) => t + '. saniyede ' + x + ' m').join(' → ')}</p>
    {answer ? <div role="status"><p>İlk yanıtın: {answer.path} m yol, {answer.change} m yer değiştirme. Gerekçen: {answer.reason}</p>
      <p>{answer.path === path && answer.change === change ? 'İki değeri de buldun.' : 'Grafiği dönüş noktasından iki parçaya ayır.'} Parçalardaki uzaklıkları toplayınca {path} m, son konumdan ilkini çıkarınca {change} m elde edilir.</p></div>
      : <Answer prompt="Bu sürede araç ne kadar yol aldı ve başlangıca göre ne kadar yer değiştirdi?" submit={submit} />}
  </section>;
}

export default function DistanceLesson({ saved = {}, record }) {
  const [turn, setTurn] = useState(4);
  const [origin, setOrigin] = useState(0);
  const [graph, setGraph] = useState(Boolean(saved.transfer));
  if (!saved.prediction) return <section className="card">
    <h2>Yol ve yer değiştirme</h2>
    <p>Sağ yön pozitif. Bir koşucu 0 m çizgisinden 4 m çizgisine koşuyor, sonra dönüp 1 m çizgisinde duruyor.</p>
    <Answer prompt="Koşucunun ne kadar ilerlediğini iki farklı biçimde ifade et." submit={prediction => record({ prediction })} />
  </section>;
  if (graph) return <>
    <GraphTask points={firstGraph} answer={saved.transfer} submit={transfer => record({ transfer, transferAt: Date.now() })} />
    {saved.transfer && <p>Yeni grafikle tekrar tarihi: {new Date(saved.transferAt + delay).toLocaleDateString('tr-TR')}.</p>}
    {saved.transfer && Date.now() >= saved.transferAt + delay && <GraphTask points={laterGraph} answer={saved.delayed} submit={delayed => record({ delayed })} />}
    <button className="btn btn-secondary" onClick={() => setGraph(false)}>Deneye dön</button>
  </>;
  const start = -origin, end = 1 - origin, middle = turn - origin;
  return <section className="card">
    <h2>Koşucunun izini değiştir</h2>
    <p>İlk tahminin: {saved.prediction.path} m yol, {saved.prediction.change} m yer değiştirme. Gerekçen: {saved.prediction.reason}</p>
    <label>Dönüş çizgisi (m) <input type="range" min="2" max="6" value={turn} onChange={e => setTurn(Number(e.target.value))} /> {turn}</label>
    <Plot x={[-4, 7]} y={[-1, 3]} height={170} xLabel="konum (m)" xTickStep={1}
      ariaLabel="Üstte gidiş, altta dönüş oku" items={[
        { type: 'arrow', from: [start, 2], to: [middle, 2], color: 'blue' },
        { type: 'arrow', from: [middle, 1], to: [end, 1], color: 'red' }]} />
    <p aria-live="polite">Konumlar: {start} → {middle} → {end} m. Yol: {turn} + {turn - 1} = {2 * turn - 1} m. Yer değiştirme: {end} − ({start}) = +1 m.</p>
    <p>Başlangıç ve bitiş sabitken dönüş çizgisini uzaklaştır. Hangi ölçü büyüyor?</p>
    <label><input type="checkbox" checked={origin === 3} onChange={e => setOrigin(e.target.checked ? 3 : 0)} /> Cetvelin sıfırını 3 m sağa taşı</label>
    <p>Yeni cetvelle üç konumu oku. Koşucunun izinde ne değişti?</p>
    <details><summary>Bir örneğin çözümünü incele</summary>
      <p>2 m çizgisinden 5 m çizgisine gidip 3 m çizgisinde durursan gidişte 3 m, dönüşte 2 m yürürsün. Yol 5 m olur. Başlangıca göre yalnızca 1 m sağda durduğun için yer değiştirmen +1 m olur.</p>
      <p>Kontrol: Başlangıca dönseydin yer değiştirme sıfır olurdu. Yürüdüğün yol yine sayılırdı.</p>
    </details>
    <details><summary>Kaynaklar ve pekiştirme</summary>
      <p><a href="https://ogm-large-cdn.eba.gov.tr/ogm-materyal/mebi-konu-ozetleri/tyt-fizik/tyt-fizik.pdf#page=28">MEBİ TYT Fizik, PDF s. 28–30</a></p>
      <p>OGM 9. sınıf, Hareketle İlgili Temel Kavramlar, PDF s. 9–11 ve 14–15.</p>
      <p><a href="https://ogm-large-cdn.eba.gov.tr/ogm-materyal/3adim/tyt/fizik/fizik.pdf#page=30">3 Adım TYT Fizik, PDF s. 30, soru 6</a></p>
      <p><a href="/soru/TYT-0913">TYT-0913 ile pekiştir</a></p>
    </details>
    <form onSubmit={e => {
      e.preventDefault();
      const note = new FormData(e.currentTarget).get('note').trim();
      if (note) {
        record({ observation: { note, turn, origin } });
        setGraph(true);
      }
    }}>
      <p><label>Ölçümlerine göre, cetvelin sıfırını taşımak ile rotayı uzatmak arasında nasıl bir fark var?
        <textarea name="note" required defaultValue={saved.observation?.note ?? ''} />
      </label></p>
      <button className="btn btn-primary">Yeni grafiği yardımsız çöz</button>
    </form>
  </section>;
}

