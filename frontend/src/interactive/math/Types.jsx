import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { MathText } from '../../learn/math.jsx';
import Bench, { useScene } from './Bench.jsx';
import { Story } from './Flow.jsx';
import MoveFirst from './MoveFirst.jsx';
import QuizCard from './QuizCard.jsx';
import RealQuestion, { QuestionPicture, fetchQuestion, useTopOf } from './RealQuestion.jsx';
import { shuffle } from './make.js';
import { typeRecord } from './store.js';
import { FIRM, FORMATS, LEVELS, byStop, firstTries, moveChoices, nextLevel, nextQuestion, solvedCount, spotRound, typeStatus } from './types.js';

const mix = (list) => shuffle(Math.random, list);
const STATUS = { yeni: ['', 'Yeni'], goruldu: ['•', 'Görüldü'], cozuldu: ['✓', 'Çözüldü'], pekisti: ['★', 'Pekişti'] };
const PHASES = ['Tanı', 'Mantığı', 'Birlikte çöz', 'Sen çöz'];

/** Tipin üreticisi: pattern bir kalıp ya da durak kimliği (ya da birkaçı); birden çoksa her soruda biri seçilir. */
export function makerOf(topic, type) {
  const list = [type.pattern ?? []].flat().map((id) => topic.patterns.find((p) => p.id === id)?.make ?? topic.stops.find((s) => s.id === id)?.check).filter(Boolean);
  return list.length ? (rng) => list[Math.floor(rng() * list.length)](rng) : null;
}

/** Tipin adresi, sayısı ve öğrencinin durumu. */
function TypeCard({ type, no, entry, onOpen }) {
  const status = typeStatus(entry);
  return <button type="button" className={`mx-type ${status}`} onClick={onOpen}>
    <i aria-hidden="true">{STATUS[status][0] || no}</i><strong><MathText text={type.title} /></strong>
    <span className="mx-type-see"><MathText text={type.see} /></span>
    <small>{type.questions.length} soru{type.formats.length > 0 && ` · ${type.formats.map((f) => FORMATS[f]).join(', ')}`}<span className="sr-only"> · {STATUS[status][1]}</span></small></button>;
}

/** Görürsen → ilk hamle tablosu: konunun bütün tipleri tek sayfada, durak durak. */
function Sheet({ groups, onOpen }) {
  return <div className="mx-sheet" role="table" aria-label="Görürsen, ilk hamle tablosu">
    <div role="row" className="head"><span role="columnheader">Soruda görürsen</span><span role="columnheader">İlk hamle</span><span role="columnheader">Hafıza kancası</span></div>
    {groups.map(({ stop, types }) => <Fragment key={stop.id}><div role="row" className="group"><span role="cell"><MathText text={stop.short} /></span></div>
      {types.map((t) => <div key={t.id} role="row"><span role="cell"><button type="button" onClick={() => onOpen(t.id)}><MathText text={t.title} /></button><MathText text={t.see} /></span><span role="cell"><MathText text={t.move} /></span><span role="cell"><MathText text={t.hook} /></span></div>)}</Fragment>)}
  </div>;
}

/** Bakışta tanı: çözmeden, yalnız ilk hamleyi seçme turu. */
function Spot({ data, record, onEnd, onOpen }) {
  const [round, setRound] = useState(() => spotRound(data.types, record, mix));
  const [at, setAt] = useState(0);
  const [log, setLog] = useState([]);
  const item = round[at];
  const options = useMemo(() => (item ? moveChoices(item.type, data.types, mix) : []), [item, data]);
  useEffect(() => { const next = round[at + 1]; if (next) fetchQuestion(next.question.code).catch(() => {}); }, [round, at]);
  if (!item) {
    const missed = round.filter((_, i) => !log[i]);
    return <section className="mx-end"><h2>{log.filter(Boolean).length}/{round.length} soruyu bakışta tanıdın</h2>
      {missed.length > 0 && <><p>Şu tiplerin işaretine bir daha bak:</p><div className="mx-chips">{missed.map(({ type }) => <button key={type.id} type="button" onClick={() => onOpen(type.id)}><MathText text={type.title} /></button>)}</div></>}
      <div className="mx-actions"><button type="button" className="btn btn-secondary" onClick={onEnd}>Bütün tipler</button><button type="button" className="btn btn-primary" onClick={() => { setRound(spotRound(data.types, record, mix)); setAt(0); setLog([]); }}>Yeni tur</button></div></section>;
  }
  return <section className="mx-spot"><header><h2>Bakışta tanı</h2><span className="mx-tag">{at + 1}/{round.length}</span><button type="button" className="mx-skip" onClick={onEnd}>Turu bırak</button></header>
    <div className="mx-spot-body" key={item.question.code}><QuestionPicture code={item.question.code} alt="Tanınacak soru" />
      <MoveFirst options={options} ask="Çözme, yalnız tanı: ilk hamlen ne olur?" onPick={(ok) => setLog((l) => [...l, ok])} onDone={() => setAt(at + 1)} doneLabel={at + 1 < round.length ? 'Sıradaki →' : 'Sonucu gör →'} /></div>
  </section>;
}

function Recognise({ type, types, onNext }) {
  const options = useMemo(() => moveChoices(type, types, mix), [type, types]);
  const [open, setOpen] = useState(false);
  return <div className="mx-two">
    <QuestionPicture code={type.sample.code} alt={`${type.title.replaceAll('$', '')} tipinden örnek soru`} />
    <div className="mx-side"><MoveFirst options={options} ask="Bu soruyu görünce ilk hamlen ne olur?" onPick={() => setOpen(true)} />
      {open ? <><dl className="mx-know"><dt>Soruda görürsen</dt><dd><MathText text={type.see} /></dd><dt>İlk hamle</dt><dd><MathText text={type.move} /></dd></dl>
        <button type="button" className="btn btn-primary" onClick={onNext}>Neden böyle? →</button></> : <button type="button" className="mx-skip" onClick={() => setOpen(true)}>Bilmiyorum, göster</button>}</div>
  </div>;
}

function Why({ topic, type, views, onNext }) {
  const stop = topic.stops.find((s) => s.id === type.stop);
  const film = useMemo(() => (type.show ? { story: type.show, scene: type.scene, setup: type.setup } : stop), [type, stop]);
  const scene = useScene(topic, film.scene, film.setup);
  const [beat, setBeatState] = useState(0);
  const { go, start } = scene;
  const stateAt = (i) => film.story.slice(0, i + 1).reduce((acc, b) => ({ ...acc, ...b.set }), start());
  const setBeat = (i) => { setBeatState(i); go(stateAt(i), 1000); };
  // Film açılırken sahne ilk karenin sözüne göre kurulur; yoksa ilk cümle ile çizim birbirini tutmaz.
  useEffect(() => { go(stateAt(0), 900); }, []);
  return <div className="mx-whygrid">
    <section className="mx-side"><p className="mx-why"><MathText text={type.why} /></p>
      <p className="mx-hookbar"><span aria-hidden="true">🪝</span><strong><MathText text={type.hook} /></strong></p>
      <div className="mx-film"><p className="mx-eyebrow">Canlandır: <MathText text={film.title ?? topic.scenes[film.scene].title} /></p><Story stop={film} beat={beat} setBeat={setBeat} onNext={onNext} nextLabel="Birlikte çöz →" /></div></section>
    <Bench topic={topic} views={views} sceneId={film.scene} scene={scene} tag="İzle, sonra dokun" />
    <div className="mx-spark"><span aria-hidden="true">💡</span><div><p className="mx-eyebrow">Zekâ pırıltısı</p><MathText text={type.tip} /></div></div>
  </div>;
}

function Together({ type, onNext }) {
  const { steps, code } = type.sample;
  const [shown, setShown] = useState(0);
  const done = shown >= steps.length;
  return <div className="mx-two">
    <QuestionPicture code={code} alt="Birlikte çözülen soru" />
    <div className="mx-side"><p className="mx-ask">{shown ? 'Her adımdan önce dur: sen olsan ne yazardın?' : 'Önce kâğıdına ilk satırı yaz, sonra adımı aç.'}</p>
      {shown > 0 && <ol className="mx-solution" aria-live="polite">{steps.slice(0, shown).map((line, i) => <li key={i}><MathText text={line} /></li>)}</ol>}
      {done && <div className="mx-feedback bad"><strong>Tuzak</strong><MathText text={type.trap} /></div>}
      <div className="mx-actions">{!done && <><button type="button" className="btn btn-primary" onClick={() => setShown(shown + 1)}>{shown ? 'Sonraki adım' : 'İlk adımı aç'} ({shown + 1}/{steps.length})</button><button type="button" className="mx-skip" onClick={() => setShown(steps.length)}>Hepsini aç</button></>}
        {done && <button type="button" className="btn btn-primary" onClick={onNext}>Şimdi sen çöz →</button>}</div>
    </div>
  </div>;
}

function Solve({ topic, type, entry, lab, onLab, onAtlas }) {
  const [level, setLevel] = useState(() => type.levels.find((l) => type.questions.some((q) => q.level === l && !entry?.q?.[q.code])) ?? type.levels[0]);
  const [run, setRun] = useState([]);
  const [fresh, setFresh] = useState(false);
  const [question, setQuestion] = useState(() => nextQuestion(type, entry, level));
  const [note, setNote] = useState('');
  const maker = useMemo(() => makerOf(topic, type), [topic, type]);
  const pick = (l) => { setFresh(false); setLevel(l); setRun([]); setNote(''); setQuestion(nextQuestion(type, typeRecord(lab.state, topic.id, type.id), l)); };
  const next = () => {
    const now = nextLevel(type, level, run);
    setNote(now > level ? `İki soruyu ilk denemede çözdün: ${LEVELS[now]} düzeyine geçtin.` : now < level ? `Önce ${LEVELS[now]} düzeyinde ısınalım.` : '');
    if (now !== level) { setLevel(now); setRun([]); }
    setQuestion(nextQuestion(type, typeRecord(lab.state, topic.id, type.id), now, question?.code));
  };
  const solved = solvedCount(entry);
  const first = firstTries(entry);
  const top = useTopOf(question?.code);
  return <div className="mx-solve mx-top" ref={top}>
    <div className="mx-levels"><nav className="mx-chips" aria-label="Soru düzeyi">{type.levels.map((l) => { const all = type.questions.filter((q) => q.level === l); return <button key={l} type="button" aria-current={!fresh && question?.level === l ? 'true' : undefined} onClick={() => pick(l)}>{LEVELS[l]} <small>{all.filter((q) => entry?.q?.[q.code] && entry.q[q.code] !== 'miss').length}/{all.length}</small></button>; })}
      {maker && <button type="button" aria-current={fresh ? 'true' : undefined} onClick={() => setFresh(true)}>∞ Yeni sayılarla</button>}</nav>
      <p className="muted small">{solved ? `${solved} soru çözdün. ` : ''}{first >= FIRM ? 'Bu tip pekişti; arada bir tekrar turunda yine gelecek.' : `Pekişmesi için ${FIRM - first} farklı soruyu daha ilk denemede çöz.`}</p></div>
    {note && !fresh && <p className="mx-feedback info" role="status">{note}</p>}
    {fresh && <QuizCard make={maker} hint={type.move} eyebrow="Aynı tip, yeni sayılar" onLab={onLab} />}
    {!fresh && question && <RealQuestion key={question.code} item={{ code: question.code, first: type.move, trap: type.trap, steps: topic.real.find((r) => r.code === question.code)?.steps }}
      eyebrow={`${question.level === 4 ? 'Çıkmış soru' : 'MEB pratik sorusu'} · ${LEVELS[question.level]}${question.format ? ` · ${FORMATS[question.format]}` : ''}`}
      onResult={(result, before) => { lab.typeResult(topic.id, type.id, question.code, result, !before); if (!before) setRun((r) => [...r, result]); }} onNext={next} nextLabel="Sıradaki soru →" />}
    {!fresh && !question && <section className="mx-end"><h3>Bu tipin bütün sorularını çözdün.</h3><p>{maker ? 'Yeni sayılarla sürdürebilir ya da başka bir tipe geçebilirsin.' : 'Tekrar turunda yeniden karşına çıkacak.'}</p>
      <div className="mx-actions">{maker && <button type="button" className="btn btn-secondary" onClick={() => setFresh(true)}>Yeni sayılarla</button>}<button type="button" className="btn btn-primary" onClick={onAtlas}>Başka tip seç</button></div></section>}
  </div>;
}

/** Bir soru tipi: tanı → mantığını gör → birlikte çöz → sen çöz. */
function TypePage({ topic, data, type, views, lab, onOpen, onAtlas, onLab }) {
  const entry = typeRecord(lab.state, topic.id, type.id);
  const [phase, setPhase] = useState(() => (solvedCount(entry) ? 3 : 0));
  const at = data.types.indexOf(type);
  const after = data.types[at + 1];
  const head = useRef(null);
  const { seeType } = lab;
  useEffect(() => { seeType(topic.id, type.id); }, [seeType, topic, type]);
  const go = (p) => { setPhase(p); head.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  return <article className="mx-typepage">
    <header ref={head}><button type="button" className="mx-back" onClick={onAtlas}>← Bütün tipler</button><span className="mx-tag">{at + 1}/{data.types.length}</span>
      <h2><MathText text={type.title} /></h2></header>
    <ol className="mx-phases">{PHASES.map((name, i) => <li key={name}><button type="button" aria-current={i === phase ? 'step' : undefined} className={i < phase ? 'past' : ''} onClick={() => go(i)}><i>{i + 1}</i><span>{name}</span></button></li>)}</ol>
    <div className="mx-body" key={phase}>
      {phase === 0 && <Recognise type={type} types={data.types} onNext={() => go(1)} />}
      {phase === 1 && <Why topic={topic} type={type} views={views} onNext={() => go(2)} />}
      {phase === 2 && <Together type={type} onNext={() => go(3)} />}
      {phase === 3 && <Solve topic={topic} type={type} entry={entry} lab={lab} onLab={onLab} onAtlas={onAtlas} />}
    </div>
    <footer className="mx-actions">{at > 0 && <button type="button" className="btn btn-secondary btn-sm" onClick={() => onOpen(data.types[at - 1].id)}>← <MathText text={data.types[at - 1].title} /></button>}
      {after && <button type="button" className="btn btn-secondary btn-sm mx-after" onClick={() => onOpen(after.id)}>Sıradaki tip: <MathText text={after.title} /> →</button>}</footer>
  </article>;
}

/** Soru tipleri bölümü: atlas, görürsen–hamle tablosu, bakışta tanı turu ve tip sayfası. */
export default function Types({ topic, data, views, lab, typeId, onOpen, onLab }) {
  const [mode, setMode] = useState('atlas');
  const type = data.types.find((t) => t.id === typeId);
  const record = (id) => typeRecord(lab.state, topic.id, id);
  const open = (id) => { setMode('atlas'); onOpen(id); };
  if (type) return <TypePage key={type.id} topic={topic} data={data} type={type} views={views} lab={lab} onOpen={open} onAtlas={() => open(null)} onLab={onLab} />;
  if (mode === 'tani') return <Spot data={data} record={record} onEnd={() => setMode('atlas')} onOpen={open} />;
  const groups = byStop(data.types, topic.stops);
  const total = data.types.reduce((sum, t) => sum + t.questions.length, 0);
  const firm = data.types.filter((t) => typeStatus(record(t.id)) === 'pekisti').length;
  return <div className="mx-atlas">
    <section className="mx-idea"><div><p className="mx-eyebrow">Konunun mantığı</p><p><MathText text={data.idea} /></p></div>
      <div className="mx-idea-side"><p><strong>{data.types.length}</strong> soru tipi, <strong>{total}</strong> soru{firm > 0 && <> · {firm} tip pekişti</>}</p>
        <button type="button" className="btn btn-primary" onClick={() => setMode('tani')}>👁 Bakışta tanı</button>
        <button type="button" className="btn btn-secondary" aria-pressed={mode === 'tablo'} onClick={() => setMode(mode === 'tablo' ? 'atlas' : 'tablo')}>{mode === 'tablo' ? 'Kartlara dön' : 'Görürsen → hamle tablosu'}</button></div></section>
    {mode === 'tablo' ? <Sheet groups={groups} onOpen={open} />
      : groups.map(({ stop, types }) => <section key={stop.id} className="mx-typegroup"><h3><MathText text={stop.short} /> <small><MathText text={stop.title} /></small></h3>
        <div className="mx-types">{types.map((t) => <TypeCard key={t.id} type={t} no={data.types.indexOf(t) + 1} entry={record(t.id)} onOpen={() => open(t.id)} />)}</div></section>)}
  </div>;
}
