import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../../hooks.js';
import { MathText, Markdown } from '../../learn/math.jsx';
import { RATING } from '../../learn/engine/cards.js';
import { READY, topicOf, topicPath } from './catalog.js';
import { daysAfter, dealRound, dueCards, parseKey, quizKey, ratingOf } from './deck.js';
import { loadTopic } from './load.js';
import { rngFrom, shuffle } from './make.js';
import QuizCard, { Stem } from './QuizCard.jsx';
import { doneStops, useMathLab } from './store.js';
import './math.css';

const ROUND = 12;
const MIXED = 6;
const RATES = [[RATING.again, 'Unutmuşum'], [RATING.hard, 'Zorlandım'], [RATING.good, 'Hatırladım']];
const inDays = (n) => (n <= 1 ? 'yarın yine gelir' : `${n} gün sonra gelir`);

/** Kanca kartı: önce hatırla, sonra çevir; ne kadar kolay geldiğini sen söylersin. */
function HookCard({ topic, stop, own, days, onRate }) {
  const [open, setOpen] = useState(false);
  return <section className="mx-flash">
    <span className="mx-flash-icon" aria-hidden="true">{stop.hook.icon}</span>
    <p className="mx-stem"><MathText text={stop.hook.cue} /></p>
    {!open && <><p className="muted small">Cevabı içinden söyle, sonra kartı çevir.</p><button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>Kartı çevir</button></>}
    {open && <><p className="mx-hookline"><MathText text={stop.hook.line} /></p><p><MathText text={stop.hook.means} /></p><div className="mx-rule"><Markdown text={stop.rule} /></div>
      {own && <p className="mx-ownline">Senin kancan: {own}</p>}
      <div className="mx-rate">{RATES.map(([rating, name]) => <button key={rating} type="button" onClick={() => onRate(rating)}><strong>{name}</strong><small>{inDays(days(rating))}</small></button>)}</div>
      <Link className="small" to={`${topicPath(topic.id)}?durak=${stop.id}`}>Durağı yeniden aç</Link></>}
  </section>;
}

/** Karışık turda önce yöntem seçilir: soruyu tanımak, çözmekten ayrı bir beceridir. */
function MoveFirst({ options, onDone }) {
  const [picked, setPicked] = useState(null);
  const chosen = options[picked];
  return <section className="mx-move-first"><p className="mx-ask">Çözmeden önce: ilk hamlen ne olur?</p>
    <div className="mx-guess">{options.map((o, i) => <button key={i} type="button" disabled={picked !== null} className={picked === null ? '' : o.ok ? 'right' : i === picked ? 'wrong' : ''} onClick={() => setPicked(i)}><MathText text={o.text} /></button>)}</div>
    {chosen && <div className={`mx-feedback ${chosen.ok ? 'ok' : 'bad'}`}><strong>{chosen.ok ? 'Doğru yerden başlıyorsun.' : 'Bu hamle başka bir kalıbın.'}</strong>{!chosen.ok && <MathText text={`Burada ipucu: ${options.find((o) => o.ok).see}`} />}</div>}
    {chosen && <button type="button" className="btn btn-primary" onClick={onDone}>Şimdi çöz →</button>}
  </section>;
}

function MixedItem({ entry, onLogged, onNext, last }) {
  const [solving, setSolving] = useState(false);
  const [seed] = useState(() => Math.floor(Math.random() * 2 ** 31));
  const [ended, setEnded] = useState(false);
  const { pattern, others } = entry;
  const q = useMemo(() => pattern.make(rngFrom(seed)), [pattern, seed]);
  const options = useMemo(() => shuffle(rngFrom(seed + 1), [{ text: pattern.move, see: pattern.see, ok: true }, ...others.map((p) => ({ text: p.move, ok: false }))]), [pattern, others, seed]);
  if (!solving) return <><div className="mx-quiz"><p className="mx-eyebrow">{entry.meta.exam} · karışık tur</p><Stem q={q} /></div>
    <MoveFirst options={options} onDone={() => setSolving(true)} /></>;
  return <><QuizCard make={pattern.make} seed={seed} eyebrow={entry.meta.title} onResult={(r) => { setEnded(true); onLogged(r); }} />
    {ended && <button type="button" className="btn btn-primary" onClick={onNext}>{last ? 'Turu bitir' : 'Sonraki soru →'}</button>}</>;
}

/** Tekrar sayfası: günü gelen kartlar ya da karışık kalıp turu. */
export default function Review() {
  usePageTitle('Tekrar turu · Matematik Laboratuvarı');
  const lab = useMathLab();
  const [mode, setMode] = useState(null);
  const [items, setItems] = useState([]);
  const [at, setAt] = useState(0);
  const [score, setScore] = useState([]);
  const [error, setError] = useState(false);
  const waiting = useMemo(() => dueCards(lab.state.cards, Date.now(), Infinity).length, [mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const due = useMemo(() => dueCards(lab.state.cards, Date.now(), ROUND), [mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const started = READY.filter((t) => doneStops(lab.state, t.id) > 0);
  const page = useRef(null);

  const begin = async (kind) => {
    setError(false); setAt(0); setScore([]);
    try {
      if (kind === 'kart') {
        const topics = new Map();
        for (const key of due) { const { topic } = parseKey(key); if (topicOf(topic)?.stops && !topics.has(topic)) topics.set(topic, await loadTopic(topic)); }
        setItems(due.map((key) => {
          const { kind: k, topic: id, id: part } = parseKey(key);
          const topic = topics.get(id);
          const stop = topic?.stops.find((s) => s.id === part);
          const pattern = topic?.patterns.find((p) => p.id === part);
          return stop || pattern ? { key, kind: k, topic, stop, pattern, meta: topicOf(id) } : null;
        }).filter(Boolean));
      } else {
        const rng = Math.random;
        // Bitmiş konu ikiden çoksa yalnız onlar: henüz görülmemiş durağın kalıbı sorulmasın.
        const finished = started.filter((t) => doneStops(lab.state, t.id) >= t.stops);
        const pool = shuffle(rng, finished.length >= 2 ? finished : started).slice(0, MIXED);
        const loaded = await Promise.all(pool.map((t) => loadTopic(t.id)));
        const decks = loaded.map((topic) => shuffle(rng, topic.patterns).map((pattern) => ({ topic, pattern, meta: topicOf(topic.id) })));
        const all = decks.flat();
        setItems(dealRound(decks, MIXED).map((x) => {
          const outside = all.filter((y) => y.topic !== x.topic && y.pattern.move !== x.pattern.move);
          const source = outside.length >= 2 ? outside : all.filter((y) => y.pattern.move !== x.pattern.move);
          return { ...x, key: quizKey(x.topic.id, x.pattern.id), others: shuffle(rng, source).slice(0, 2).map((y) => y.pattern) };
        }));
      }
      setMode(kind);
    } catch { setError(true); }
  };
  // Yeni kart hep başından okunur: uzun çözümün altındaki düğmeden sonra sayfa ortada kalmasın.
  useEffect(() => { window.scrollTo({ top: 0 }); if (mode) page.current?.focus({ preventScroll: true }); }, [mode, at]);

  const item = items[at];
  const next = () => (at + 1 < items.length ? setAt(at + 1) : setMode('bitti'));
  // Her kartın ilk sonucu sayılır; "Yeni sayılarla" yapılan ek denemeler tur sonucunu ve kartın gününü değiştirmez.
  const fresh = score.length === at;
  const log = (result) => { if (fresh) setScore((s) => [...s, result]); };
  const unit = mode === 'karisik' ? 'soru' : 'kart';
  const right = score.filter((r) => r === 'first').length;
  return <div className="il-page mx mx-review" ref={page} tabIndex={-1}>
    <nav className="il-crumbs small" aria-label="Konum"><Link to="/interaktif-ogrenme">İnteraktif Öğrenme</Link> › <Link to="/interaktif-ogrenme?ders=matematik">Matematik Laboratuvarı</Link> › Tekrar</nav>
    <header className="mx-head"><span className="mx-glyph" aria-hidden="true">↻</span><div><h1>Tekrar turu</h1><p>Unutmadan hemen önce hatırlamak, yeniden okumaktan daha kalıcıdır.</p></div>
      {mode && mode !== 'bitti' && <div className="mx-count"><strong>{at + 1}/{items.length}</strong><span>{unit}</span></div>}</header>
    {error && <p className="field-error" role="alert">Kartlar yüklenemedi. Sayfayı yenile.</p>}
    {!mode && <div className="mx-modes">
      <button type="button" disabled={!due.length} onClick={() => begin('kart')}><strong>Bugünün kartları</strong><span>{!due.length ? 'Bugün için kart yok. Durak bitirdikçe kartların burada birikir.' : `${waiting > due.length ? `${waiting} kart bekliyor, bu turda ${due.length} tanesi` : `${due.length} kart hazır`}. Sorular her seferinde yeni sayılarla gelir.`}</span></button>
      <button type="button" disabled={!started.length} onClick={() => begin('karisik')}><strong>Karışık tur</strong><span>{started.length ? 'Çalıştığın konulardan sırayla sorular. Önce hangi yöntemi kullanacağını seç, sonra çöz.' : 'Önce bir konuda bir durak bitir; sorular çalıştığın konulardan gelir.'}</span></button></div>}
    {mode === 'kart' && item && (item.kind === 'k'
      ? <HookCard key={item.key} topic={item.meta} stop={item.stop} own={lab.state.hooks[`${item.topic.id}/${item.stop.id}`]} days={(rating) => daysAfter(lab.state.cards, item.key, rating)} onRate={(rating) => { lab.review(item.key, rating); log(rating === RATING.again ? 'miss' : 'first'); next(); }} />
      : <QuizCard key={item.key} make={item.stop?.check ?? item.pattern.make} hint={item.pattern?.move} eyebrow={item.meta.title} onResult={(r) => { if (fresh) lab.review(item.key, ratingOf(r)); log(r); }} onNext={next} nextLabel={at + 1 < items.length ? 'Sonraki kart →' : 'Turu bitir'} />)}
    {mode === 'karisik' && item && <MixedItem key={`${at}-${item.key}`} entry={item} last={at + 1 === items.length} onNext={next} onLogged={(r) => { if (fresh) lab.pattern(item.topic.id, item.pattern.id, r); log(r); }} />}
    {mode === 'bitti' && <section className="mx-end"><h2>Tur bitti</h2><p><strong>{right}/{score.length}</strong> ilk denemede tamam. Zorlandıkların daha erken geri gelecek.</p>
      <div className="mx-actions"><button type="button" className="btn btn-secondary" onClick={() => setMode(null)}>Yeni tur</button><Link className="btn btn-primary" to="/interaktif-ogrenme?ders=matematik">Konu haritasına dön</Link></div></section>}
  </div>;
}
