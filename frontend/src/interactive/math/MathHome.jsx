import { useState } from 'react';
import { Link } from 'react-router-dom';
import Segmented from '../../components/Segmented.jsx';
import { GROUPS, READY, TOPICS, topicOf, topicPath } from './catalog.js';
import { dueCards } from './deck.js';
import { SAVED, doneStops, firmTypes, useMathLab } from './store.js';
import SUMMARY from './types/kodlar/ozet.json';
import { tone } from './kit.jsx';
import './math.css';

/** Hero süsü: dönen yarıçap ve çizdiği dalga (hareket azaltma tercihinde durur). */
function Spinner() {
  const wave = Array.from({ length: 81 }, (_, i) => `${i ? 'L' : 'M'}${(130 + i * 2.4).toFixed(1)},${(70 - 44 * Math.sin((i / 80) * Math.PI * 4)).toFixed(1)}`).join('');
  return <svg className="mx-spinner" viewBox="0 0 330 140" aria-hidden="true">
    <circle cx="66" cy="70" r="44" /><path d={wave} className="wave" /><path d="M10,70H326" className="axis" />
    <g className="arm"><line x1="66" y1="70" x2="110" y2="70" /><circle cx="110" cy="70" r="6" /></g>
  </svg>;
}

function Tile({ topic, state }) {
  const done = doneStops(state, topic.id);
  const [types] = SUMMARY[topic.id] ?? [0];
  const firm = firmTypes(state, topic.id);
  const body = <><span className={`mx-glyph${topic.glyph.length > 6 ? ' long' : ''}`} aria-hidden="true">{topic.glyph}</span><strong>{topic.title}</strong><span className="mx-tile-ask">{topic.ask}</span>
    {topic.stops ? <span className="mx-dots" aria-label={`${topic.stops} duraktan ${done} tamam`}>{Array.from({ length: topic.stops }, (_, i) => <i key={i} className={i < done ? 'on' : ''} />)}</span> : <span className="muted small">Sırada</span>}
    {types > 0 && <small className="mx-tile-types">{types} soru tipi{firm > 0 && ` · ${firm} pekişti`}</small>}</>;
  return topic.stops ? <Link className={`mx-tile${done >= topic.stops ? ' done' : ''}`} to={topicPath(topic.id)}>{body}</Link> : <div className="mx-tile soon" aria-disabled="true">{body}</div>;
}

/** Matematik Laboratuvarı girişi: kaldığın yer, bugünkü tekrar ve sırayla konu haritası. */
export default function MathHome() {
  const { state, ready, saved } = useMathLab();
  const [exam, setExam] = useState('Tümü');
  const due = dueCards(state.cards, Date.now(), Infinity).length;
  const last = topicOf(state.last?.topic);
  const nextTopic = READY.find((t) => doneStops(state, t.id) < t.stops);
  const target = last?.stops && doneStops(state, last.id) < last.stops ? last : nextTopic ?? READY[0];
  const total = READY.reduce((sum, t) => sum + t.stops, 0);
  const [types, questions] = Object.values(SUMMARY).reduce((sum, [t, q]) => [sum[0] + t, sum[1] + q], [0, 0]);
  const done = READY.reduce((sum, t) => sum + Math.min(t.stops, doneStops(state, t.id)), 0);
  return <div className="mx mx-home">
    <section className="mx-hero">
      <div><h2>Matematik Laboratuvarı</h2>
        <p>Önce tahmin et, sonra dene, nedenini gör. Kuralı kendin bul, kancasını tak. Sonra konunun bütün soru tiplerini tanı ve çöz: <strong>{types} tip, {questions.toLocaleString('tr-TR')} soru</strong>.</p>
        <div className="mx-hero-actions">{ready ? <>
          <Link className="btn mx-hero-main" to={topicPath(target.id)}>{done ? 'Kaldığın yerden devam et' : 'İlk konudan başla'}: {target.title}</Link>
          {(due > 0 || done > 0) && <Link className="btn mx-hero-side" to={topicPath('tekrar')}>{due ? `Bugünkü tekrar: ${due} kart` : 'Karışık tur'}</Link>}
        </> : <button type="button" className="btn mx-hero-main" disabled>Kaydın getiriliyor…</button>}</div>
        <p className="mx-hero-count" role="status">{ready ? `${done}/${total} durak tamam. ${SAVED[saved] ?? ''}` : 'Hesabındaki ilerlemen okunuyor.'}</p></div>
      <Spinner />
    </section>
    <div className="mx-map-head"><h2>Konu haritası</h2><Segmented label="Sınav" options={['Tümü', 'TYT', 'AYT'].map((v) => ({ value: v, label: v }))} value={exam} onChange={setExam} /></div>
    {GROUPS.filter((g) => exam === 'Tümü' || g.exam === exam).map((group) => <section key={group.id} className="mx-group" style={{ '--tone': tone(group.tone) }} aria-label={group.title}>
      <header><span className="mx-exam">{group.exam}</span><h3>{group.title}</h3><p>{group.say}</p></header>
      <div className="mx-tiles">{TOPICS.filter((t) => t.group === group.id).map((topic) => <Tile key={topic.id} topic={topic} state={state} />)}</div>
    </section>)}
  </div>;
}
