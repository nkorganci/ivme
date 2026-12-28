import { useState } from 'react';
import { api } from '../api.js';
import { SECTIONS, TEMPLATES } from '../mockExams.js';

const rowId = () => `${Date.now()}-${Math.random()}`;
const whole = (value) => value === '' ? 0 : Number(value);
const withIds = (rows) => (rows || []).map((row) => ({ ...row, rowId: rowId() }));

function NumberBox({ label, value, onChange }) {
  return <input type="number" min="0" max="200" step="1" inputMode="numeric" aria-label={label}
    value={value} onChange={(event) => onChange(event.target.value)} />;
}

/** Elle deneme girişi ve düzenleme. Boş sayısı soru − doğru − yanlış olarak hesaplanır. */
export default function MockExamForm({ exam, onClose, onSaved }) {
  const [examDate, setExamDate] = useState(exam.examDate || new Date().toLocaleDateString('sv-SE'));
  const [name, setName] = useState(exam.name || '');
  const [subjects, setSubjects] = useState(() => withIds(exam.subjects));
  const [topics, setTopics] = useState(() => withIds(exam.topics));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const change = (setter) => (id, field, value) => setter((rows) => rows.map((r) => r.rowId === id ? { ...r, [field]: value } : r));
  const changeSubject = change(setSubjects);
  const changeTopic = change(setTopics);
  const addTemplate = (key) => setSubjects((rows) => {
    const section = key.split(' ')[0];
    const missing = TEMPLATES[key].filter(([subject]) => !rows.some((r) => r.section === section && r.name === subject));
    return [...rows, ...missing.map(([subject, questions]) => ({ rowId: rowId(), section, name: subject, questions, correct: '', wrong: '' }))];
  });
  // Ders adı veya bölümü değişirse konu satırları da yeni derse taşınır.
  const renameSubject = (row, field, value) => {
    changeSubject(row.rowId, field, value);
    setTopics((rows) => rows.map((t) => t.section === row.section && t.subject === row.name
      ? { ...t, [field === 'name' ? 'subject' : 'section']: value } : t));
  };

  const save = async (event) => {
    event.preventDefault();
    const body = {
      examDate, name, revision: exam.revision,
      subjects: subjects.map(({ section, name: subject, questions, correct, wrong }) => ({
        section, name: subject.trim(), questions: whole(questions), correct: whole(correct), wrong: whole(wrong),
        blank: whole(questions) - whole(correct) - whole(wrong),
      })),
      topics: topics.map(({ section, subject, code, name: topicName, correct, wrong, blank }) => ({
        section, subject: subject.trim(), code: code || '', name: topicName.trim(), correct: whole(correct), wrong: whole(wrong), blank: whole(blank),
      })),
    };
    setSaving(true); setError('');
    try {
      if (exam.id) await api.put(`/api/mock-exams/${exam.id}`, body);
      else await api.post('/api/mock-exams', body);
      await onSaved();
    } catch (failure) { setError(failure.message); setSaving(false); }
  };

  return <form className="card mock-form" onSubmit={save}>
    <h2>{exam.id ? 'Denemeyi düzenle' : 'Deneme ekle'}</h2>
    <div className="mock-head">
      <label className="field">Tarih<input type="date" required value={examDate} onChange={(event) => setExamDate(event.target.value)} /></label>
      <label className="field">Deneme adı<input required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} /></label>
    </div>

    <h3>Dersler</h3>
    <div className="mock-actions">
      {Object.keys(TEMPLATES).map((key) => <button key={key} type="button" className="btn btn-secondary btn-sm" onClick={() => addTemplate(key)}>{key} derslerini ekle</button>)}
      <button type="button" className="btn btn-secondary btn-sm"
        onClick={() => setSubjects((rows) => [...rows, { rowId: rowId(), section: 'TYT', name: '', questions: '', correct: '', wrong: '' }])}>Boş ders satırı</button>
    </div>
    {subjects.length > 0 && <div className="mock-rows">
      <div className="mock-row mock-labels" aria-hidden="true"><span>Bölüm</span><span>Ders</span><span>Soru</span><span>Doğru</span><span>Yanlış</span><span>Boş</span><span /></div>
      {subjects.map((row) => <div key={row.rowId} className="mock-row">
        <select aria-label="Bölüm" value={row.section} onChange={(event) => renameSubject(row, 'section', event.target.value)}>
          {SECTIONS.map((section) => <option key={section}>{section}</option>)}
        </select>
        <input required aria-label="Ders" maxLength={60} value={row.name} onChange={(event) => renameSubject(row, 'name', event.target.value)} />
        <NumberBox label={`${row.name} soru sayısı`} value={row.questions} onChange={(v) => changeSubject(row.rowId, 'questions', v)} />
        <NumberBox label={`${row.name} doğru`} value={row.correct} onChange={(v) => changeSubject(row.rowId, 'correct', v)} />
        <NumberBox label={`${row.name} yanlış`} value={row.wrong} onChange={(v) => changeSubject(row.rowId, 'wrong', v)} />
        <output>{whole(row.questions) - whole(row.correct) - whole(row.wrong)}</output>
        <button type="button" className="btn btn-secondary btn-sm" aria-label={`${row.name} satırını kaldır`}
          onClick={() => { setSubjects((rows) => rows.filter((r) => r.rowId !== row.rowId)); setTopics((rows) => rows.filter((t) => t.section !== row.section || t.subject !== row.name)); }}>×</button>
      </div>)}
    </div>}

    <details>
      <summary>Konu dökümü ({topics.length} satır, isteğe bağlı)</summary>
      {topics.map((row) => <div key={row.rowId} className="mock-row mock-topic">
        <select required aria-label="Konunun dersi" value={`${row.section}|${row.subject}`}
          onChange={(event) => { const [section, subject] = event.target.value.split('|'); setTopics((rows) => rows.map((r) => r.rowId === row.rowId ? { ...r, section, subject } : r)); }}>
          {subjects.map((s) => <option key={s.rowId} value={`${s.section}|${s.name}`}>{s.section} · {s.name}</option>)}
        </select>
        <input required aria-label="Konu" maxLength={400} value={row.name} onChange={(event) => changeTopic(row.rowId, 'name', event.target.value)} />
        <NumberBox label={`${row.name} doğru`} value={row.correct} onChange={(v) => changeTopic(row.rowId, 'correct', v)} />
        <NumberBox label={`${row.name} yanlış`} value={row.wrong} onChange={(v) => changeTopic(row.rowId, 'wrong', v)} />
        <NumberBox label={`${row.name} boş`} value={row.blank} onChange={(v) => changeTopic(row.rowId, 'blank', v)} />
        <button type="button" className="btn btn-secondary btn-sm" aria-label={`${row.name} konusunu kaldır`}
          onClick={() => setTopics((rows) => rows.filter((r) => r.rowId !== row.rowId))}>×</button>
      </div>)}
      <button type="button" className="btn btn-secondary btn-sm" disabled={!subjects.length}
        onClick={() => setTopics((rows) => [...rows, { rowId: rowId(), section: subjects[0].section, subject: subjects[0].name, code: '', name: '', correct: '', wrong: '', blank: '' }])}>
        Konu ekle (doğru · yanlış · boş)
      </button>
    </details>

    {error && <p className="field-error" role="alert">{error}</p>}
    <div className="mock-actions">
      <button type="submit" className="btn btn-primary" disabled={saving || !subjects.length}>{saving ? 'Kaydediliyor…' : 'Kaydet'}</button>
      <button type="button" className="btn btn-secondary" onClick={onClose}>Vazgeç</button>
    </div>
  </form>;
}
