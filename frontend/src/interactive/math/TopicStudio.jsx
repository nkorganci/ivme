import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { usePageTitle } from '../../hooks.js';
import { MathText, Markdown } from '../../learn/math.jsx';
import { groupOf, neighbour, topicOf, topicPath } from './catalog.js';
import { FreeBench } from './Bench.jsx';
import Flow from './Flow.jsx';
import QuizCard from './QuizCard.jsx';
import RealQuestion from './RealQuestion.jsx';
import { loadScenes, loadTopic, loadTypes } from './load.js';
import { stopState, useMathLab } from './store.js';
import Types from './Types.jsx';
import { tone } from './kit.jsx';
import './math.css';

const TABS = [['adim', 'Adım adım', 'Tahmin, deney, neden'], ['kalip', 'Soru tipleri', 'Gör, tanı, çöz'], ['cikmis', 'Çıkmış sorular', 'Gerçek TYT–AYT'], ['kanca', 'Hafıza kancaları', 'Kısa hatırlama'], ['serbest', 'Serbest deney', 'Kendi sayılarınla']];

function Patterns({ topic, lab, onLab }) {
  const [id, setId] = useState(topic.patterns[0].id);
  const [seen, setSeen] = useState({});
  const pattern = topic.patterns.find((p) => p.id === id);
  const at = topic.patterns.indexOf(pattern);
  const next = topic.patterns[at + 1];
  const open = seen[id];
  return <div className="mx-patterns">
    <nav aria-label="Soru kalıpları">{topic.patterns.map((p) => { const past = lab.state.patterns[`${topic.id}/${p.id}`]; return <button key={p.id} type="button" aria-current={p.id === id ? 'true' : undefined} onClick={() => setId(p.id)}>
      <span className="mx-exam">{p.exam}</span><MathText text={p.title} />{past && <small>{past.right}/{past.tries}</small>}</button>; })}</nav>
    <div className="mx-pattern">
      <QuizCard key={id} make={pattern.make} hint={pattern.move} eyebrow={`${pattern.exam} kalıbı`} onLab={onLab} onNext={next ? () => setId(next.id) : undefined} nextLabel="Sonraki kalıp →"
        onResult={(result) => { setSeen((s) => ({ ...s, [id]: true })); lab.pattern(topic.id, id, result); }} />
      <details className="mx-card" open={open} onToggle={(e) => { const now = e.currentTarget.open; setSeen((s) => (s[id] === now ? s : { ...s, [id]: now })); }}>
        <summary>Kalıp kartı</summary>
        <dl><dt>Soruda görürsen</dt><dd><MathText text={pattern.see} /></dd><dt>İlk hamle</dt><dd><MathText text={pattern.move} /></dd><dt className="bad">Tuzak</dt><dd><MathText text={pattern.trap} /></dd></dl>
      </details>
    </div>
  </div>;
}

function Reals({ topic, exam }) {
  const [code, setCode] = useState(topic.real[0]?.code);
  const item = topic.real.find((r) => r.code === code);
  if (!item) return <p className="muted">Bu konu için görseli okunup eşlenmiş çıkmış soru yok.</p>;
  const stop = topic.stops.find((s) => s.id === item.stop);
  return <div className="mx-realtab">
    <nav className="mx-chips" aria-label="Çıkmış sorular">{topic.real.map((r, i) => <button key={r.code} type="button" aria-current={r.code === code ? 'true' : undefined} onClick={() => setCode(r.code)}>{i + 1}. soru</button>)}</nav>
    <RealQuestion key={code} item={item} eyebrow={stop ? `${exam} · ${stop.short ?? stop.title}` : undefined} />
  </div>;
}

function Hooks({ topic, lab, onStop }) {
  const [open, setOpen] = useState({});
  return <div className="mx-hooks">{topic.stops.map((stop) => { const own = lab.state.hooks[`${topic.id}/${stop.id}`]; return <article key={stop.id} className={open[stop.id] ? 'open' : ''}>
    <button type="button" aria-expanded={!!open[stop.id]} onClick={() => setOpen((o) => ({ ...o, [stop.id]: !o[stop.id] }))}><span aria-hidden="true">{stop.hook.icon}</span><strong><MathText text={stop.hook.cue} /></strong><small>{open[stop.id] ? 'Kapat' : 'Önce hatırla, sonra çevir'}</small></button>
    {open[stop.id] && <div><p className="mx-hookline"><MathText text={stop.hook.line} /></p><Markdown text={stop.rule} />{own && <p className="mx-ownline">Senin kancan: {own}</p>}
      <button type="button" className="mx-skip" onClick={() => onStop(stop.id)}>Durağa dön</button></div>}
  </article>; })}</div>;
}

function Free({ topic, views, request }) {
  const ids = Object.keys(topic.scenes);
  const [id, setId] = useState(request?.scene ?? ids[0]);
  useEffect(() => { if (request) setId(request.scene); }, [request]);
  const state = request?.scene === id ? request.state : undefined;
  return <div className="mx-free">
    <nav className="mx-chips" aria-label="Sahneler">{ids.map((key) => <button key={key} type="button" aria-current={key === id ? 'true' : undefined} onClick={() => setId(key)}>{topic.scenes[key].title}</button>)}</nav>
    <FreeBench key={`${id}:${state ? JSON.stringify(state) : ''}`} topic={topic} views={views} sceneId={id} state={state} tag="Serbest" />
  </div>;
}

/** Konu stüdyosu: duraklar, kalıplar, gerçek sorular, kancalar ve serbest deney. */
export default function TopicStudio({ id }) {
  const meta = topicOf(id);
  const lab = useMathLab();
  const [params, setParams] = useSearchParams();
  const [topic, setTopic] = useState(null);
  const [views, setViews] = useState(null);
  const [types, setTypes] = useState(null);
  const [error, setError] = useState(false);
  const [request, setRequest] = useState(null);
  usePageTitle(`${meta.title} · Matematik Laboratuvarı`);
  useEffect(() => {
    let live = true;
    setTopic(null); setViews(null); setTypes(null); setError(false); setRequest(null);
    Promise.all([loadTopic(id), loadScenes(id), loadTypes(id)]).then(([t, v, k]) => { if (live) { setTopic(t); setViews(v); setTypes(k); } }, () => { if (live) setError(true); });
    return () => { live = false; };
  }, [id]);

  const group = groupOf(meta);
  const tab = TABS.some(([key]) => key === params.get('bolum')) ? params.get('bolum') : 'adim';
  const stopId = params.get('durak');
  const index = useMemo(() => {
    if (!topic) return 0;
    const asked = topic.stops.findIndex((s) => s.id === stopId);
    if (asked >= 0) return asked;
    const open = topic.stops.findIndex((s) => !stopState(lab.state, topic.id, s.id).done);
    return open < 0 ? 0 : open;
    // Durak bitince sayfa kendiliğinden atlamasın: yalnız konu ya da adres değişince hesaplanır.
  }, [topic, stopId]); // eslint-disable-line react-hooks/exhaustive-deps
  const stop = topic?.stops[index];
  const { visit } = lab;
  useEffect(() => { if (topic && stop) visit(topic.id, stop.id); }, [topic, stop, visit]);

  const go = (patch) => setParams((old) => { const next = new URLSearchParams(old); for (const [k, v] of Object.entries(patch)) if (v) next.set(k, v); else next.delete(k); return next; }, { replace: true });
  const toLab = (labState) => { setRequest(labState); go({ bolum: 'serbest', durak: null, tip: null }); };
  const done = topic ? topic.stops.filter((s) => stopState(lab.state, topic.id, s.id).done).length : 0;
  const previous = neighbour(id, -1);
  const following = neighbour(id, 1);

  return <div className="il-page mx" style={{ '--tone': tone(group.tone) }}>
    <nav className="il-crumbs small" aria-label="Konum"><Link to="/interaktif-ogrenme">İnteraktif Öğrenme</Link> › <Link to="/interaktif-ogrenme?ders=matematik">Matematik Laboratuvarı</Link> › {group.title}</nav>
    <header className="mx-head"><span className={`mx-glyph${meta.glyph.length > 6 ? ' long' : ''}`} aria-hidden="true">{meta.glyph}</span>
      <div><h1>{meta.title}</h1><p>{meta.ask}</p></div>
      {topic && <div className="mx-count" aria-label={`${topic.stops.length} duraktan ${done} tamam`}><strong>{done}/{topic.stops.length}</strong><span>durak</span></div>}</header>
    {error && <p className="field-error" role="alert">Konu yüklenemedi. Sayfayı yenile.</p>}
    {!error && (!topic || !views) && <p className="muted">Laboratuvar hazırlanıyor…</p>}
    {topic && views && <>
      <nav className="mx-tabs" aria-label="Bölümler">{TABS.map(([key, name, text]) => <button key={key} type="button" aria-current={key === tab ? 'page' : undefined} onClick={() => go({ bolum: key === 'adim' ? null : key, tip: null })}><strong>{name}</strong><small>{text}</small></button>)}</nav>
      {tab === 'adim' && <>
        <ol className="mx-rail">{topic.stops.map((s, i) => { const st = stopState(lab.state, topic.id, s.id); return <li key={s.id}><button type="button" className={st.done ? 'done' : ''} aria-current={i === index ? 'step' : undefined} onClick={() => go({ durak: s.id })}><i>{st.done ? '✓' : i + 1}</i><MathText text={s.short ?? s.title} /></button></li>; })}</ol>
        <Flow key={`${topic.id}/${stop.id}`} topic={topic} stop={stop} views={views} lab={lab} next={topic.stops[index + 1]} onNext={() => go({ durak: topic.stops[index + 1].id })} onLab={toLab} types={types} onType={(tip) => go({ bolum: 'kalip', tip })} />
      </>}
      {tab === 'kalip' && (types ? <Types topic={topic} data={types} views={views} lab={lab} typeId={params.get('tip')} onOpen={(tip) => go({ tip })} onLab={toLab} /> : <Patterns topic={topic} lab={lab} onLab={toLab} />)}
      {tab === 'cikmis' && <Reals topic={topic} exam={meta.exam} />}
      {tab === 'kanca' && <Hooks topic={topic} lab={lab} onStop={(s) => go({ bolum: null, durak: s })} />}
      {tab === 'serbest' && <Free topic={topic} views={views} request={request} />}
      <footer className="mx-foot">
        {previous ? <Link to={topicPath(previous.id)}>← {previous.title}</Link> : <span />}
        <span><Link to={`/konuyu-ogrenelim/ders/${id}`}>Konu dersi</Link> · <Link to={topicPath('tekrar')}>Tekrar turu</Link></span>
        {following ? <Link to={topicPath(following.id)}>{following.title} →</Link> : <span />}
      </footer>
    </>}
  </div>;
}
