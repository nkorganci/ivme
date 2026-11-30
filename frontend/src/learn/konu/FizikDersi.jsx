import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { usePageTitle } from '../../hooks.js';
import { qs } from '../../api.js';
import Plot from '../../interactive/kit/Plot.jsx';
import { KaynakBaglantisi, useIlerleme } from './KonuSayfasi.jsx';
import lessons from './paketler/fizik-dersleri.json';
import { comparisons, experiments } from './paketler/fizik-deneyleri.js';
import './KonuV2.css';

const steps = [['tahmin', 'Tahmin ve gözlem'], ['ornek', 'Gerekçeli örnek'], ['sina', 'Bağımsız deneme'], ['kaynak', 'Tekrar ve PDF']];
const number = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 });

function Experiment({ model }) {
  const [value, setValue] = useState(model.initial);
  const reference = model.compute(model.initial);
  const observed = model.compute(value);
  const unit = model.resultUnit ? ' ' + model.resultUnit : '';
  const { points, vertical } = useMemo(() => {
    const step = Math.max(1, Math.floor((model.max - model.min) / 24));
    const samples = [];
    for (let x = model.min; x <= model.max; x++) samples.push({ x, y: model.compute(x) });
    const low = Math.min(...samples.map(sample => sample.y));
    const high = Math.max(...samples.map(sample => sample.y));
    const pad = (high - low) * .08;
    return {
      points: samples.filter((_, i) => i % step === 0 || i === samples.length - 1)
        .map(sample => ({ ...sample, type: 'point', color: 'navy', r: 2 })),
      vertical: [low - pad, high + pad],
    };
  }, [model]);
  return <section className="kp-etkinlik-rehberi">
    <h3>Bir değişkeni değiştir</h3>
    <label>{model.label} · {value} {model.unit}
      <input className="fizik-model-slider" type="range" min={model.min} max={model.max} value={value} onChange={e => setValue(Number(e.target.value))} />
    </label>
    <Plot x={[model.min, model.max]} y={vertical} height={220} xLabel={model.unit || 'Girdi'} yLabel={model.resultUnit || 'Sonuç'}
      ariaLabel={`${model.label} ve ${model.result} ilişkisi`}
      items={[...points, { type: 'point', x: value, y: observed, color: 'red', r: 6 }]} />
    <p>Başlangıç: {number.format(reference)}{unit}</p>
    <output aria-live="polite">{model.result}: <strong>{number.format(observed)}{unit}</strong></output>
  </section>;
}

function Comparison({ comparison }) {
  const [selected, setSelected] = useState(0);
  return <section className="kp-etkinlik-rehberi">
    <div className="kp-secenekler" role="group" aria-label="Deney koşulu">
      {comparison.conditions.map(([label], index) => <button key={label} type="button"
        className="btn btn-secondary" aria-pressed={selected === index} onClick={() => setSelected(index)}>{label}</button>)}
    </div>
    <output aria-live="polite">{comparison.conditions[selected][1]}</output>
  </section>;
}

function Prediction({ lesson }) {
  const [revealed, setRevealed] = useState(false);
  const model = experiments[lesson.title];
  const comparison = comparisons[lesson.title];
  return <>
    <h2>Tahmin ve gözlem</h2>
    <p>{(model ?? comparison).condition}</p>
    <p>{comparison?.prompt ?? `“${model.label}” değerini değiştirdiğinde “${model.result}” nasıl değişir?`}</p>
    <button type="button" className="btn btn-primary" aria-expanded={revealed} onClick={() => setRevealed(!revealed)}>
      {revealed ? 'Gözlemi gizle' : 'Tahminimi yaptım, gözlemi aç'}
    </button>
    {revealed && (model ? <Experiment model={model} /> : <Comparison comparison={comparison} />)}
  </>;
}

function IndependentQuestion({ lesson, attempt, save }) {
  const options = [lesson.correct, lesson.wrong];
  if (parseInt(lesson.id.at(-1), 16) % 2) options.reverse();
  return <>
    <h2>Bağımsız deneme</h2>
    <p>{lesson.question}</p>
    <div className="kp-secenekler" role="group" aria-label="Cevap seçenekleri">
      {options.map(option => <button key={option} type="button" className="kp-secenek" disabled={attempt !== undefined}
        onClick={() => save('sina', 'ilk', option === lesson.correct)}>{option}</button>)}
    </div>
    {attempt !== undefined && <p role="status" className="kp-etkinlik-rehberi">
      <strong>{attempt ? 'İlk deneme doğru.' : 'İlk deneme yanlış.'}</strong> Doğru cevap {lesson.correct}. {lesson.explanation}
    </p>}
  </>;
}

export function FizikDersListesi() {
  const [exam, setExam] = useState('TYT');
  const units = new Map();
  for (const lesson of Object.values(lessons)) {
    if (lesson.exam !== exam) continue;
    if (!units.has(lesson.unit)) units.set(lesson.unit, []);
    units.get(lesson.unit).push(lesson);
  }
  return <section aria-label="Fizik dersleri">
    <nav className="tabs" aria-label="Fizik sınavı">
      {['TYT', 'AYT'].map(value => <button type="button" key={value} className={value === exam ? 'active' : ''}
        aria-pressed={value === exam} onClick={() => setExam(value)}>{value}</button>)}
    </nav>
    {[...units].map(([unit, entries]) => <section className="card lr-unit" key={unit}>
      <h2>{unit}</h2>
      <ul className="kp-kod-liste">
        {exam === 'TYT' && unit === 'Hareket ve Kuvvet' && <li>
          <Link to="/konuyu-ogrenelim/ogren/fizik-hareket">Hareket ve İvme · Model ders</Link>
        </li>}
        {entries.map(lesson => <li key={lesson.id}><Link to={`/konuyu-ogrenelim/ogren/${lesson.id}`}>{lesson.title}</Link></li>)}
      </ul>
    </section>)}
  </section>;
}

export default function FizikDersi({ id }) {
  const lesson = lessons[id];
  const [params, setParams] = useSearchParams();
  const [progress, save] = useIlerleme(id);
  const stepIndex = Math.max(steps.findIndex(([key]) => key === params.get('bolum')), 0);
  const step = steps[stepIndex][0];
  const source = { ad: 'MEBİ konu özeti', sayfa: 1, url: lesson.source.url };
  const practice = '/calisma/yeni' + qs({ categoryId: lesson.categoryId, examType: lesson.exam, includeCandidates: false });
  usePageTitle(`${lesson.title} · ${lesson.exam} Fizik`);

  return <article className="kp-sayfa">
    <Link to="/konuyu-ogrenelim/harita?ders=fizik">← Fizik konu haritası</Link>
    <div className="kp-duzen">
      <aside className="kp-v2-yan">
        <header className="kp-ust kp-v2-banner">
          <p>{lesson.exam} Fizik · {lesson.unit}</p>
          <h1>{lesson.title}</h1>
          <p className="kp-onay">Öğretmen incelemesi bekleyen ders taslağı</p>
        </header>
        <nav className="kp-yol" aria-label="Ders adımları">
          {steps.map(([key, label]) => <button key={key} type="button" aria-current={step === key ? 'step' : undefined}
            onClick={() => setParams({ bolum: key })}>{label}</button>)}
        </nav>
      </aside>
      <div className="card kp-kart kp-v2-ana" key={step}>
        {step === 'tahmin' && <Prediction lesson={lesson} />}
        {step === 'ornek' && <>
          <h2>Gerekçeli örnek</h2>
          <p>{lesson.rule}</p><h3>{lesson.example}</h3><p>{lesson.solution}</p>
        </>}
        {step === 'sina' && <IndependentQuestion lesson={lesson} attempt={progress.sina?.ilk} save={save} />}
        {step === 'kaynak' && <>
          <h2>Tekrar ve PDF</h2>
          <details><summary>Temel ilke ve geçerli olduğu koşullar</summary><p>{lesson.rule}</p></details>
          <p><Link className="btn btn-primary" to={practice}>Bu konudan banka sorusu çöz</Link></p>
        </>}
        <details className="kp-etkinlik-plani" open={step === 'kaynak'}>
          <summary>PDF dayanağı</summary>
          <p><KaynakBaglantisi kaynak={source} /></p>
        </details>
        <footer className="kp-gezin">
          {stepIndex > 0 && <button type="button" className="btn btn-secondary" onClick={() => setParams({ bolum: steps[stepIndex - 1][0] })}>Önceki adım</button>}
          {stepIndex + 1 < steps.length && <button type="button" className="btn btn-primary" onClick={() => setParams({ bolum: steps[stepIndex + 1][0] })}>Sonraki adım</button>}
        </footer>
      </div>
    </div>
  </article>;
}
