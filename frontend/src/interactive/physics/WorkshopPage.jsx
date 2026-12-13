import { lazy, Suspense, useMemo } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { usePageTitle } from '../../hooks.js';
import ModuleUnit from '../shell/ModuleUnit.jsx';
import past from '../pastQuestions.json';
import catalog from './catalog.json';
import { STUDIOS } from './studios.js';
import { stationUrl } from './Catalog.jsx';

const Workshop = lazy(() => import('./Workshop.jsx'));
// Eski ünitelerin çıkmış soru listeleri stüdyoya taşınır.
const MERGED_PAST = { '01.04': 'fizik/atislar', '02.03': 'fizik/elektrik' };

function pastOf(story) {
  const codes = new Map((past[MERGED_PAST[story.id]] ?? []).map((q) => [q.code, q]));
  for (const code of story.questions) if (!codes.has(code)) codes.set(code, { code, exam: code.startsWith('TYT') ? 'TYT' : 'AYT' });
  return [...codes.values()];
}

/** Fizik atölyesi: konu anlatımı + laboratuvar + sorular (ModuleUnit). Deney defteri ?bolum=defter ile açılır. */
export default function WorkshopPage({ id }) {
  const story = catalog.find((s) => s.id === id);
  const [params] = useSearchParams();
  const studio = STUDIOS[id];
  const index = Math.max(0, story?.topics.findIndex((t) => t.id === params.get('konu')) ?? 0);
  const topic = story?.topics[index];
  const notebook = params.get('bolum') === 'defter';
  const unit = useMemo(() => (story && studio ? {
    subject: 'fizik', id: `atolye-${story.id}`, title: studio.title, load: studio.load, focus: index, topics: story.topics, past: pastOf(story),
  } : null), [story, studio, index]);
  usePageTitle(studio ? `${topic?.title ?? studio.title} · ${studio.title}` : story?.title ?? 'Fizik atölyeleri');
  if (!story) return <Navigate replace to="/interaktif-ogrenme?ders=fizik" />;
  if (id === '01.01' && !notebook) return <Navigate replace to="/interaktif-ogrenme/fizik/hareket" />;
  if (!studio || notebook) return <main className="il-page"><Link to="/interaktif-ogrenme?ders=fizik">← İnteraktif Öğrenme › Fizik</Link>
    {studio && <p><Link to={stationUrl(story, topic)}>← {studio.title} stüdyosuna dön</Link></p>}
    <h1>{story.title}</h1><Suspense fallback={<p>Atölye yükleniyor…</p>}><Workshop id={id} /></Suspense></main>;
  const tab = params.get('tab');
  return <div className="il-page il-unit-page">
    <nav className="il-crumbs small" aria-label="Konum"><Link to="/interaktif-ogrenme">İnteraktif Öğrenme</Link> › <Link to="/interaktif-ogrenme?ders=fizik">Fizik</Link> › {story.group}</nav>
    <div className="ph-studio-head"><div><span className="muted small">{topic.exam} · {topic.unit}</span><h1>{studio.title}</h1></div></div>
    {story.topics.length > 1 && <nav className="ph-topics" aria-label="Konular">{story.topics.map((t) => <Link key={t.id} className="ml-event-chip"
      aria-current={t === topic ? 'page' : undefined} to={stationUrl(story, t) + (tab ? `&tab=${tab}` : '')}>{t.exam} · {t.title}</Link>)}</nav>}
    <ModuleUnit key={`${story.id}:${index}`} unit={unit} />
    <footer className="ph-studio-foot muted">
      <a href={topic.source} target="_blank" rel="noreferrer">MEBİ konu kaynağı</a>
      {topic.bookPage && <a target="_blank" rel="noreferrer" href={`https://ogm-large-cdn.eba.gov.tr/ogm-materyal/mebi-konu-ozetleri/${topic.exam.toLowerCase()}-fizik/${topic.exam.toLowerCase()}-fizik.pdf#page=${topic.bookPage}`}>{topic.exam} Fizik konu özeti · s. {topic.bookPage}</a>}
      <Link to={`/calisma/yeni?${new URLSearchParams({ categoryId: topic.id, examType: topic.exam, includeCandidates: 'false' })}`}>Bu konuda pratik yap</Link>
      <Link to={`?${new URLSearchParams({ konu: topic.id, bolum: 'defter' })}`}>Deney defteri (tahmin ve gözlem kaydı)</Link>
    </footer>
  </div>;
}
