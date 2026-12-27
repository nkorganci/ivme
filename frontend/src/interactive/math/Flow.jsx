import { useEffect, useMemo, useRef, useState } from 'react';
import { MathText, Markdown } from '../../learn/math.jsx';
import Bench, { useScene } from './Bench.jsx';
import QuizCard from './QuizCard.jsx';
import RealQuestion from './RealQuestion.jsx';
import { stopState } from './store.js';
import { typeOfCode } from './types.js';

const PHASES = ['Tahmin et', 'Dene', 'Nedenini gör', 'Kancala', 'Çöz'];

function Wonder({ stop, guess, onGuess, onNext }) {
  return <>
    <blockquote className="mx-story"><MathText text={stop.wonder.say} /></blockquote>
    <p className="mx-ask"><MathText text={stop.wonder.ask} /></p>
    <div className="mx-guess" role="group" aria-label="Tahminin">{stop.wonder.options.map((option, i) => <button key={i} type="button" aria-pressed={guess === i} onClick={() => onGuess(i)}><MathText text={option} /></button>)}</div>
    {guess !== undefined && <div className="mx-actions"><span className="muted small">Tahminin kaydedildi. Doğru mu, laboratuvar söylesin.</span>
      <button type="button" className="btn btn-primary" onClick={onNext}>Laboratuvarda dene →</button></div>}
  </>;
}

function Mission({ stop, hit, guess, onShow, onNext }) {
  const [hints, setHints] = useState(0);
  const { mission, wonder } = stop;
  const ready = hit.every(Boolean);
  const all = mission.hints ?? [];
  return <>
    <p className="mx-say"><MathText text={mission.say} /></p>
    <ul className="mx-goals" aria-live="polite">{mission.goals.map((goal, i) => <li key={i} className={hit[i] ? 'done' : ''}><span aria-hidden="true">{hit[i] ? '✓' : i + 1}</span><MathText text={goal.text} />{hit[i] && <span className="sr-only"> tamam</span>}</li>)}</ul>
    {!ready && all.slice(0, hints).map((hint, i) => <p key={i} className="mx-feedback info"><MathText text={hint} /></p>)}
    {ready && <div className="mx-feedback ok"><strong>Gördün.</strong>
      {guess !== undefined && <span className="mx-compare">Tahminin: <MathText text={wonder.options[guess]} /> {guess === wonder.answer ? <b className="ok">tuttu</b> : <b className="bad">tutmadı</b>}</span>}
      <MathText text={wonder.why} /></div>}
    <div className="mx-actions">
      {!ready && hints < all.length && <button type="button" className="btn btn-secondary btn-sm" onClick={() => setHints(hints + 1)}>İpucu {hints + 1}/{all.length}</button>}
      {!ready && hints >= all.length && <button type="button" className="btn btn-secondary btn-sm" onClick={onShow}>Bana göster</button>}
      <button type="button" className={ready ? 'btn btn-primary' : 'mx-skip'} onClick={onNext}>{ready ? 'Nedenini gör →' : 'Görevi geç'}</button>
    </div>
  </>;
}

/** Kare kare anlatım: sahne kendiliğinden ilerler, istenirse durur. */
export function Story({ stop, beat, setBeat, onNext, nextLabel = 'Kancala →' }) {
  const [playing, setPlaying] = useState(true);
  const last = stop.story.length - 1;
  const box = useRef(null);
  useEffect(() => {
    if (!playing || beat >= last) return undefined;
    const timer = setTimeout(() => setBeat(beat + 1), 2000 + stop.story[beat].say.length * 48);
    return () => clearTimeout(timer);
  }, [playing, beat, last, stop, setBeat]);
  const step = (d) => { setPlaying(false); setBeat(Math.min(last, Math.max(0, beat + d))); };
  return <>
    <ol className="mx-beats" ref={box}>{stop.story.map((b, i) => i <= beat && <li key={i} className={i === beat ? 'now' : ''}><button type="button" onClick={() => { setPlaying(false); setBeat(i); }} aria-label={`${i + 1}. kare`}>{i + 1}</button><MathText text={b.say} /></li>)}</ol>
    <div className="mx-actions">
      <button type="button" className="btn btn-secondary btn-sm" onClick={() => step(-1)} disabled={beat === 0} aria-label="Önceki kare">◀</button>
      {beat < last ? <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPlaying(!playing)}>{playing ? '⏸ Durdur' : '▶ Oynat'}</button>
        : <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setBeat(0); setPlaying(true); }}>↻ Baştan izle</button>}
      <button type="button" className="btn btn-secondary btn-sm" onClick={() => step(1)} disabled={beat === last} aria-label="Sonraki kare">▶▶</button>
      <span className="muted small">{beat + 1}/{last + 1}</span>
      <button type="button" className={beat === last ? 'btn btn-primary' : 'mx-skip'} onClick={onNext}>{nextLabel}</button>
    </div>
  </>;
}

function Hook({ stop, own, onOwn, onNext }) {
  const [text, setText] = useState(own ?? '');
  return <>
    <div className="mx-rule"><p className="mx-eyebrow">Kural</p><Markdown text={stop.rule} /></div>
    <div className="mx-hook"><span aria-hidden="true">{stop.hook.icon}</span><div><p className="mx-eyebrow">Hafıza kancası</p><strong><MathText text={stop.hook.line} /></strong><p><MathText text={stop.hook.means} /></p></div></div>
    <label className="mx-own"><span>Kendi kancan (istersen): sana ne hatırlatıyor?</span>
      <input value={text} maxLength={140} placeholder="Kısa bir cümle yaz" onChange={(e) => setText(e.target.value)} onBlur={() => onOwn(text.trim())} /></label>
    <div className="mx-actions"><button type="button" className="btn btn-primary" onClick={() => { onOwn(text.trim()); onNext(); }}>Şimdi çöz →</button></div>
  </>;
}

/** Bir durağın akışı: tahmin → dene → nedenini gör → kancala → çöz; ardından aynı fikrin gerçek sınav sorusu. */
export default function Flow({ topic, stop, views, lab, next, onNext, onLab, types, onType }) {
  const saved = stopState(lab.state, topic.id, stop.id);
  const [phase, setPhase] = useState(0);
  const [reached, setReached] = useState(saved.done ? 4 : 0);
  const [guess, setGuess] = useState(saved.guess);
  const [hit, setHit] = useState(() => stop.mission.goals.map(() => false));
  const [beat, setBeatState] = useState(0);
  const [solved, setSolved] = useState(false);
  const scene = useScene(topic, stop.scene, stop.setup);
  const { s, go, start } = scene;
  const coach = useRef(null);
  const real = useMemo(() => (topic.real ?? []).filter((r) => r.stop === stop.id).slice(0, 2), [topic, stop]);
  const kin = (types?.types ?? []).filter((t) => t.stop === stop.id);

  useEffect(() => {
    if (phase !== 1) return;
    setHit((old) => { const now = stop.mission.goals.map((goal, i) => old[i] || !!goal.done(s)); return now.some((v, i) => v !== old[i]) ? now : old; });
  }, [s, phase, stop]);

  const stateAt = (i) => stop.story.slice(0, i + 1).reduce((acc, b) => ({ ...acc, ...b.set }), start());
  const setBeat = (i) => { setBeatState(i); go(stateAt(i), 1000); };
  const enter = (p) => {
    setPhase(p);
    setReached((r) => Math.max(r, p));
    if (p === 1) go(start(), 300);
    if (p === 2) { setBeatState(0); go(stateAt(0), 900); }
    coach.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  return <div className="mx-flow">
    <div className="mx-grid">
      <section className="mx-coach" ref={coach} aria-label="Durak anlatımı">
        <h2><MathText text={stop.title} /></h2>
        <ol className="mx-phases">{PHASES.map((name, i) => <li key={name}><button type="button" aria-current={i === phase ? 'step' : undefined} className={i < phase ? 'past' : ''} disabled={i > reached} onClick={() => enter(i)}><i>{i + 1}</i><span>{name}</span></button></li>)}</ol>
        <div className="mx-body" key={phase}>
          {phase === 0 && <Wonder stop={stop} guess={guess} onGuess={(i) => { setGuess(i); lab.stop(topic.id, stop.id, { guess: i }); }} onNext={() => enter(1)} />}
          {phase === 1 && <Mission stop={stop} hit={hit} guess={guess} onShow={() => go({ ...start(), ...stop.mission.sample }, 1400)} onNext={() => enter(2)} />}
          {phase === 2 && <Story stop={stop} beat={beat} setBeat={setBeat} onNext={() => enter(3)} />}
          {phase === 3 && <Hook stop={stop} own={lab.state.hooks[`${topic.id}/${stop.id}`]} onOwn={(text) => lab.ownHook(topic.id, stop.id, text)} onNext={() => enter(4)} />}
          {phase === 4 && <QuizCard make={stop.check} onResult={(result) => { setSolved(true); lab.finish(topic.id, stop.id, result); }} onLab={onLab}
            onNext={next ? onNext : undefined} nextLabel={next ? `Sıradaki durak: ${next.short ?? next.title} →` : undefined} />}
        </div>
      </section>
      <Bench topic={topic} views={views} sceneId={stop.scene} scene={scene} veil={phase === 0 && guess === undefined && !saved.done ? 'Önce tahminini seç, laboratuvar açılsın.' : null} tag={phase === 1 ? 'Deney sende' : phase === 2 ? 'İzle' : null} />
    </div>
    {phase === 4 && (solved || saved.done) && real.length > 0 && <section className="mx-reals"><h3>Bu fikir sınavda böyle soruldu</h3>
      <div className="mx-real-list">{real.map((item) => <RealQuestion key={item.code} item={item} onResult={(result, before) => { const type = typeOfCode(types?.types ?? [], item.code); if (type) lab.typeResult(topic.id, type.id, item.code, result, !before); }} />)}</div></section>}
    {phase === 4 && (solved || saved.done) && kin.length > 0 && <section className="mx-reals"><h3>Bu fikirle çözülen soru tipleri</h3>
      <div className="mx-chips">{kin.map((t) => <button key={t.id} type="button" onClick={() => onType(t.id)}><MathText text={t.title} /> <small>{t.questions.length} soru</small></button>)}</div></section>}
  </div>;
}
