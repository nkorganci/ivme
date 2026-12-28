import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../auth.jsx';
import { api } from '../api.js';
import DataGrid from '../components/DataGrid.jsx';
import Segmented from '../components/Segmented.jsx';
import { Alert, Empty, ErrorBox, Loading } from '../components/States.jsx';
import MockExamForm from '../components/MockExamForm.jsx';
import { usePageTitle } from '../hooks.js';
import { sectionNet, subjectStats, topicStats, unanswered } from '../mockExams.js';

const number = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 });
const show = (value) => value == null ? '—' : number.format(value);
const shortDate = (iso) => iso.split('-').reverse().join('.');
const VIEWS = [{ value: 'konular', label: 'Konular' }, { value: 'dersler', label: 'Dersler' }, { value: 'denemeler', label: 'Denemeler' }];
const count = (field, headerName, width = 104) => ({ field, headerName, width, minWidth: width, maxWidth: 150, cellDataType: 'number' });
const lesson = { colId: 'lesson', headerName: 'Ders', valueGetter: ({ data }) => `${data.section} · ${data.subject}` };
const NO_PAGES = { pagination: false };

/** Metin sütununu en uzun içeriği kadar genişletir; üst sınırı aşan metin alt satıra geçer. */
function textColumn(values, min, max) {
  const context = document.createElement('canvas').getContext('2d');
  context.font = `14px ${getComputedStyle(document.body).fontFamily}`;
  const width = values.reduce((widest, value) => Math.max(widest, Math.ceil(context.measureText(value).width) + 40), min);
  const fixed = Math.min(width, max);
  return { width: fixed, minWidth: fixed, maxWidth: fixed, flex: 0, suppressSizeToFit: true, wrapText: true, autoHeight: true, cellClass: 'mock-text' };
}

export default function DenemeAnalizi() {
  const { user } = useAuth();
  return <Analysis key={user.id} />;
}

function Analysis() {
  usePageTitle('Deneme Analizi');
  const [exams, setExams] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [message, setMessage] = useState(null);
  const [view, setView] = useState('konular');
  const [filter, setFilter] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [editing, setEditing] = useState(null); // null: form kapalı
  const [importing, setImporting] = useState(false);

  const load = () => api.get('/api/mock-exams')
    .then((data) => { setExams(data.exams); setLoadError(null); })
    .catch(setLoadError);
  useEffect(() => { load(); }, []);

  const subjects = useMemo(() => subjectStats(exams || []), [exams]);
  const topics = useMemo(() => topicStats(exams || []), [exams]);
  const hidden = useMemo(() => showAll ? new Set() : unanswered(subjects), [subjects, showAll]);
  const visibleSubjects = useMemo(() => subjects.filter((s) => !hidden.has(s.key)), [subjects, hidden]);
  const options = visibleSubjects.map((s) => ({ key: s.key, label: `${s.section} · ${s.subject}` }));
  const selected = options.some((o) => o.key === filter) ? filter : '';
  const topicRows = useMemo(() => topics.filter((t) => !hidden.has(t.parent) && (!selected || t.parent === selected)), [topics, hidden, selected]);
  const subjectRows = useMemo(() => visibleSubjects.filter((s) => !selected || s.key === selected), [visibleSubjects, selected]);

  const topicColumns = useMemo(() => {
    // Dar ekranda konu, doğru ve yanlış kaydırmadan görünür.
    const narrow = window.matchMedia('(max-width: 600px)').matches;
    const lessonColumn = { ...lesson, ...textColumn(topicRows.map((t) => `${t.section} · ${t.subject}`), 110, 220) };
    const name = { field: 'name', headerName: 'Konu', ...textColumn(topicRows.map((t) => t.name), 170, narrow ? 180 : 380),
      cellClass: 'mock-text mock-left', headerClass: 'mock-left' };
    const number = (field, headerName, width) => ({ ...count(field, headerName, width), maxWidth: undefined, flex: 1 });
    const answers = [number('correct', 'Doğru', 100), number('wrong', 'Yanlış', 100), number('blank', 'Boş', 90)];
    const others = [number('questions', 'Soru', 96), number('exams', 'Deneme', 112), number('success', 'Başarı %', 124)];
    return narrow
      ? [name, ...answers, ...others, lessonColumn]
      : [lessonColumn, name, ...others.slice(0, 2), ...answers, others[2]];
  }, [topicRows]);

  const subjectColumns = useMemo(() => [
    { ...lesson, pinned: 'left' },
    { headerName: 'Toplam', children: [count('questions', 'Soru'), count('correct', 'Doğru'), count('wrong', 'Yanlış'),
      count('blank', 'Boş'), count('net', 'Net'), count('success', 'Başarı %')] },
    ...[...(exams || [])].reverse().map((exam) => ({
      headerName: `${shortDate(exam.examDate)} · ${exam.name}`,
      children: [['correct', 'D'], ['wrong', 'Y'], ['blank', 'B'], ['net', 'Net']].map(([field, headerName]) => ({
        colId: `${exam.id}-${field}`, headerName, cellDataType: 'number', width: 86,
        valueGetter: ({ data }) => data.byExam[exam.id]?.[field] ?? null,
      })),
    })),
  ], [exams]);

  const examColumns = useMemo(() => [
    // Öğlen saati eklenir: yalnız tarih, batı saat dilimlerinde bir gün geriye kayar.
    { colId: 'examDate', headerName: 'Tarih', width: 130, minWidth: 120, filterParams: { selectionType: 'date' },
      valueGetter: ({ data }) => `${data.examDate}T12:00:00`, valueFormatter: ({ value }) => shortDate(value.slice(0, 10)) },
    { field: 'name', headerName: 'Deneme', width: 280, minWidth: 180, wrapText: true, autoHeight: true },
    { ...count('tyt', 'TYT net', 118), field: undefined, colId: 'tyt', valueGetter: ({ data }) => sectionNet(data, 'TYT') },
    { ...count('ayt', 'AYT net', 118), field: undefined, colId: 'ayt', valueGetter: ({ data }) => sectionNet(data, 'AYT') },
    { ...count('topics', 'Konu satırı', 144), field: undefined, colId: 'topics', valueGetter: ({ data }) => data.topics.length },
    { colId: 'actions', headerName: 'İşlem', width: 190, minWidth: 190, sortable: false, filter: false,
      cellRenderer: ({ data }) => <>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(data)}>Düzenle</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={async () => {
          if (!window.confirm(`${data.name} (${shortDate(data.examDate)}) silinsin mi?`)) return;
          try { await api.delete(`/api/mock-exams/${data.id}`); await load(); }
          catch (error) { setMessage({ type: 'error', text: error.message }); }
        }}>Sil</button>
      </> },
  ], []);

  const importFile = async (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    setImporting(true); setMessage(null);
    let added = 0; let existing = 0;
    const failed = [];
    try {
      const list = JSON.parse(await file.text()).exams;
      if (!Array.isArray(list)) throw new Error('Dosyada "exams" listesi yok.');
      for (const exam of list) {
        try { await api.post('/api/mock-exams', exam); added += 1; }
        catch (error) {
          if (error.status === 409) existing += 1;
          else failed.push(`${exam.name}: ${error.message}`);
        }
      }
      setMessage({ type: failed.length ? 'error' : 'success',
        text: `${added} deneme eklendi, ${existing} deneme zaten kayıtlıydı.${failed.length ? ` Eklenemeyen: ${failed.join('; ')}` : ''}` });
      await load();
    } catch (error) {
      setMessage({ type: 'error', text: `Dosya okunamadı: ${error.message}` });
    } finally { setImporting(false); }
  };

  if (loadError && !exams) return <ErrorBox error={loadError} onRetry={load} />;
  if (!exams) return <Loading text="Denemeler yükleniyor…" />;

  const latest = (section) => sectionNet([...exams].reverse().find((e) => sectionNet(e, section) != null) || { subjects: [] }, section);
  const best = Math.max(...exams.map((e) => sectionNet(e, 'TYT')).filter((v) => v != null));
  const withTopics = exams.filter((e) => e.topics.length).length;

  // Form kapalıyken sayfa ekrana sığar, yalnız tablo kayar.
  return <section className={`mock-exams${exams.length && !editing ? ' mock-fit' : ''}`} aria-label="Deneme Analizi">
    <div className="page-head">
      <h1>Deneme Analizi</h1>
      <div className="mock-actions">
        <button type="button" className="btn btn-primary" onClick={() => { setEditing({}); setMessage(null); }}>Deneme ekle</button>
        <label className="btn btn-secondary mock-file">
          {importing ? 'Aktarılıyor…' : 'Dosyadan aktar'}
          <input type="file" accept=".json,application/json" className="sr-only" onChange={importFile} disabled={importing} />
        </label>
      </div>
    </div>
    {message && <Alert type={message.type}>{message.text}</Alert>}
    {editing && <MockExamForm key={editing.id || 'new'} exam={editing} onClose={() => setEditing(null)}
      onSaved={async () => { setEditing(null); setMessage({ type: 'success', text: 'Deneme kaydedildi.' }); await load(); }} />}
    {!exams.length ? (!editing && <Empty title="Henüz deneme eklenmedi">Girdiğin denemenin ders ve konu sonuçlarını ekle; toplam doğru, yanlış ve boş sayıları burada birikir.</Empty>) : <>
      <div className="stats">
        <div className="stat"><p className="stat-value">{exams.length}</p><p className="stat-label">Deneme</p></div>
        <div className="stat"><p className="stat-value">{show(latest('TYT'))}</p><p className="stat-label">Son TYT neti</p></div>
        <div className="stat"><p className="stat-value">{show(Number.isFinite(best) ? best : null)}</p><p className="stat-label">En yüksek TYT neti</p></div>
        <div className="stat"><p className="stat-value">{show(latest('AYT'))}</p><p className="stat-label">Son AYT neti</p></div>
      </div>
      <div className="mock-controls">
        <Segmented label="Görünüm" options={VIEWS} value={view} onChange={setView} />
        {view !== 'denemeler' && <>
          <select aria-label="Ders" value={selected} onChange={(event) => setFilter(event.target.value)}>
            <option value="">Bütün dersler</option>
            {options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
          </select>
          <label className="mock-check"><input type="checkbox" checked={showAll} onChange={(event) => setShowAll(event.target.checked)} /> Hiç cevaplanmayan dersleri de göster</label>
        </>}
      </div>
      {view === 'konular' && <>
        <p className="muted small">Konu dökümü {exams.length} denemenin {withTopics} tanesinde var. Her derste en çok yanlış ve boş bırakılan konu üstte.</p>
        <DataGrid rowData={topicRows} columnDefs={topicColumns} gridOptions={NO_PAGES} scrollable selectionFilters exportFileName="deneme-konulari" />
      </>}
      {view === 'dersler' && <DataGrid rowData={subjectRows} columnDefs={subjectColumns} gridOptions={NO_PAGES} scrollable selectionFilters fitContent exportFileName="deneme-dersleri" />}
      {view === 'denemeler' && <DataGrid rowData={exams} columnDefs={examColumns} gridOptions={NO_PAGES} scrollable selectionFilters exportFileName="denemeler" />}
    </>}
  </section>;
}
