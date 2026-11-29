import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAsync } from '../hooks.js';
import { AYT_AREAS, AYT_TESTS } from '../aytTrials.js';
import { calculateTrial, sortTrialsByDate, SUBJECTS, TESTS } from '../tytTrials.js';
import { ErrorBox, Loading } from '../components/States.jsx';

const endpoint = '/api/student-dashboard';
const trialsPage = '/ogrenci-takip';
const dateNumber = date => Date.parse(date + 'T00:00:00Z');
const number = value => value == null ? '—' : value.toLocaleString('tr-TR', { maximumFractionDigits: 2 });
const enteredNet = raw => /^-?\d+(?:[.,]\d{0,2})?$/.test(raw ?? '') ? Number(raw.replace(',', '.')) : null;

function tytResults(rows, today) {
  return sortTrialsByDate(rows ?? []).filter(row => row.date && row.date <= today).map(row => {
    const trial = calculateTrial(row);
    const nets = Object.fromEntries(TESTS.map(test => {
      const raw = row.testNets?.[test.key];
      if (raw !== undefined) return [test.key, enteredNet(raw)];
      const complete = SUBJECTS.filter(subject => subject.test === test.key).every(subject => {
        const net = row.nets?.[subject.key];
        return net !== undefined ? enteredNet(net) != null : row.answers?.[subject.key] != null;
      });
      return [test.key, complete ? trial.totals[test.key] : null];
    }));
    return { date: row.date, ...nets, net: Object.values(nets).every(value => value != null) ? trial.net : null };
  });
}

function aytResults(rows, area, today) {
  const keys = Object.keys(AYT_AREAS[area]?.weights ?? {});
  return (rows ?? []).filter(row => row.date && row.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date)).map(row => {
      const branchNets = Object.fromEntries(keys.map(key => [key, enteredNet(row.testNets?.[key])]));
      const values = Object.values(branchNets);
      return { date: row.date, ...branchNets, net: values.every(val => val != null)
        ? values.reduce((total, val) => total + val, 0) : null };
    });
}

function expected(results, target, goal, date) {
  if (target == null) return null;
  if (date >= goal.examDate) return target;
  const baseline = results.findLast(result => result.date <= goal.startedOn) ?? results[0];
  if (!baseline || date < baseline.date) return null;
  const start = dateNumber(baseline.date > goal.startedOn ? baseline.date : goal.startedOn);
  const duration = dateNumber(goal.examDate) - start;
  const fraction = duration > 0 ? Math.max(0, (dateNumber(date) - start) / duration) : 0;
  return baseline.net + fraction * Math.max(0, target - baseline.net);
}

function GoalForm({ goal, today, onSave, onCancel }) {
  const [area, setArea] = useState(goal?.area ?? 'TYT');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    const fields = new FormData(event.currentTarget);
    try {
      await api.put(endpoint + '/goal', {
        area, examDate: fields.get('examDate'), weeklyHours: Number(fields.get('weeklyHours')),
        tytTarget: Number(fields.get('tytTarget')), aytTarget: area === 'TYT' ? null : Number(fields.get('aytTarget')),
      });
      onSave();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  return <section className="card">
    <h2>YKS hedefin</h2>
    <form className="study-goal-form" onSubmit={submit}>
      <label>Sınav tarihi<input name="examDate" type="date" min={today} defaultValue={goal?.examDate} required /></label>
      <label>Alan<select value={area} onChange={e => setArea(e.target.value)}>
        <option value="TYT">Yalnız TYT</option>
        {Object.entries(AYT_AREAS).map(([id, item]) => <option key={id} value={id}>{item.label}</option>)}
      </select></label>
      <label>TYT hedef neti<input name="tytTarget" type="number" min="0" max="120" step="0.01" defaultValue={goal?.tytTarget} required /></label>
      {area !== 'TYT' && <label>{area === 'DIL' ? 'YDT' : 'AYT'} hedef neti
        <input name="aytTarget" type="number" min="0" max="80" step="0.01" defaultValue={goal?.aytTarget} required />
      </label>}
      <label>Haftalık çalışma saati<input name="weeklyHours" type="number" min="1" max="60" defaultValue={goal?.weeklyHours} required /></label>
      {error && <p role="alert">{error}</p>}
      <div className="quick">
        <button className="btn btn-primary" disabled={saving}>Hedefi kaydet</button>
        {goal && <button type="button" className="btn btn-secondary" onClick={onCancel}>Vazgeç</button>}
      </div>
    </form>
  </section>;
}

function Results({ title, rows, complete, target, planned, branches, path }) {
  const latest = complete.at(-1);
  const previous = complete.at(-2);
  return <section className="card">
    <h2>{title} denemeleri</h2>
    <p>{latest ? <>Son net <strong>{number(latest.net)}</strong> · Bugünkü plan {number(planned)}
      {' · '}Hedef {number(target)} · Kalan {number(Math.max(0, target - latest.net))}
      {' · '}{previous ? 'Son denemeye göre ' + number(latest.net - previous.net) + ' net' : 'İlk ölçüm'}</>
      : 'Başlangıç düzeyini görmek için tam deneme sonucunu kaydet.'}</p>
    <details>
      <summary>Derslere göre netler</summary>
      <ul>{branches.map(({ key, label }) => {
        const results = rows.filter(row => row[key] != null);
        const last = results.at(-1)?.[key];
        const before = results.at(-2)?.[key];
        return <li key={key}>{label} · {number(last)}{before == null ? '' : ' · Değişim ' + number(last - before)}</li>;
      })}</ul>
    </details>
    <Link className="btn btn-secondary" to={path}>Deneme çizelgesini aç</Link>
  </section>;
}

export default function StudentDashboard() {
  const { data, loading, error, retry } = useAsync(() => api.get(endpoint), []);
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [mixedBusy, setMixedBusy] = useState(false);
  const [mixedError, setMixedError] = useState('');
  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} onRetry={retry} />;
  if (!data) return null;
  const { goal, periods, today, priorities, mixedSessionId } = data;
  if (!goal || editing) return <GoalForm goal={goal} today={today}
    onCancel={() => setEditing(false)} onSave={() => { setEditing(false); retry(); }} />;
  const tyt = tytResults(data.tytRows, today);
  const ayt = aytResults(data.aytRows, goal.area, today);
  const tytComplete = tyt.filter(row => row.net != null);
  const aytComplete = ayt.filter(row => row.net != null);
  const complete = [...tytComplete, ...aytComplete];
  const week = periods[1];
  const aytLabel = goal.area === 'DIL' ? 'YDT' : 'AYT';
  const expired = goal.examDate < today;
  const baselinePath = !tytComplete.length ? trialsPage + '/tyt-denemeleri'
    : goal.aytTarget != null && !aytComplete.length ? trialsPage + '/ayt-denemeleri' : null;
  const trialsIn = period => complete.filter(trial => trial.date >= period.from && trial.date <= period.until).length;
  async function startMixed() {
    setMixedBusy(true);
    setMixedError('');
    try {
      const { sessionId } = await api.post(endpoint + '/mixed');
      navigate('/pratik/' + sessionId);
    } catch (err) { setMixedError(err.message); }
    finally { setMixedBusy(false); }
  }
  return <>
    <section className="card">
      <h2>Bu hafta</h2>
      <p><strong>{week.activity.solved}</strong> / {week.questionTarget} soru · {week.activity.correct} doğru · {week.activity.wrong} yanlış</p>
      <p><strong>{trialsIn(week)}</strong> / {week.trialTarget} deneme</p>
      {week.activity.topics.length > 0 && <details><summary>Çalıştığın konular</summary>
        <ul>{week.activity.topics.map(topic => <li key={JSON.stringify([topic.exam, topic.subject, topic.name])}>
          {topic.subject} · {topic.name} · {topic.solved} soru, {topic.wrong} yanlış
        </li>)}</ul>
      </details>}
      <h3>Sıradaki çalışma</h3>
      {expired ? <p>Yeni sınav dönemi için hedefini güncelle.</p> : baselinePath
        ? <p><Link to={baselinePath}>Başlangıç denemeni kaydet</Link></p>
        : priorities.length > 0 && <ul>{priorities.map(topic => <li key={JSON.stringify([topic.exam, topic.subject, topic.name])}>
          <Link to={'/calisma/yeni?' + new URLSearchParams({ subject: topic.subject, topic: topic.name })}>
            {topic.subject} · {topic.name}
          </Link> · {topic.wrong} yanlış
        </li>)}</ul>}
      {mixedError && <p role="alert">{mixedError}</p>}
      <div className="quick">
        {!expired && (mixedSessionId
          ? <Link className="btn btn-primary" to={'/pratik/' + mixedSessionId}>Karma teste devam et</Link>
          : <button className="btn btn-primary" onClick={startMixed} disabled={mixedBusy}>Karma testi aç</button>)}
        {!expired && !baselinePath && trialsIn(week) < week.trialTarget &&
          <Link className="btn btn-secondary" to={trialsPage + '/tyt-denemeleri'}>Haftalık denemeni kaydet</Link>}
        <button className="btn btn-secondary" onClick={() => setEditing(true)}>Hedefi düzenle</button>
      </div>
    </section>
    <Results title="TYT" rows={tyt} complete={tytComplete} target={goal.tytTarget} branches={TESTS}
      planned={expected(tytComplete, goal.tytTarget, goal, today)} path={trialsPage + '/tyt-denemeleri'} />
    {goal.aytTarget != null && <Results title={aytLabel} rows={ayt} complete={aytComplete} target={goal.aytTarget}
      branches={Object.keys(AYT_AREAS[goal.area].weights).map(key => AYT_TESTS[key])}
      planned={expected(aytComplete, goal.aytTarget, goal, today)} path={trialsPage + '/ayt-denemeleri'} />}
    <section className="card">
      <h2>Çalışma takvimi</h2>
      <ul>{periods.map(period => <li key={period.label}>
        <strong>{period.label}</strong> · {period.activity.solved}/{period.questionTarget} soru
        {period.trialTarget > 0 && <> · {trialsIn(period)}/{period.trialTarget} deneme</>}
        {' · '}Planlanan TYT neti {number(expected(tytComplete, goal.tytTarget, goal, period.until))}
        {goal.aytTarget != null && <> · Planlanan {aytLabel} neti {number(expected(aytComplete, goal.aytTarget, goal, period.until))}</>}
      </li>)}</ul>
    </section>
  </>;
}
