import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { usePageTitle } from '../hooks.js';
import { findUnit, subjectOf } from '../interactive/registry.js';
import { topicOf } from '../interactive/math/catalog.js';
import MotionUnit from '../interactive/motion/MotionUnit.jsx';
import ModuleUnit from '../interactive/shell/ModuleUnit.jsx';
import '../interactive/interactive.css';
const WorkshopPage = lazy(() => import('../interactive/physics/WorkshopPage.jsx'));
const MathRoute = lazy(() => import('../interactive/math/MathRoute.jsx'));

/** Bir ünitenin interaktif ortamı. Fizik · Hareket kendi stüdyosuyla, diğerleri ortak kabukla açılır. */
export default function InteractiveUnit() {
  const { subjectId, unitId } = useParams();
  const { state } = useLocation();
  const unit = findUnit(subjectId, unitId);
  usePageTitle(unit ? `${unit.title} · İnteraktif Öğrenme` : 'İnteraktif Öğrenme');
  if (subjectId === 'fizik' && unitId.startsWith('atolye-')) return <Suspense fallback={<p>Atölye yükleniyor…</p>}>
    <WorkshopPage id={unitId.slice(7)} />
  </Suspense>;
  if (subjectId === 'matematik' && (unitId === 'tekrar' || topicOf(unitId)?.stops)) return <Suspense fallback={<p>Laboratuvar yükleniyor…</p>}>
    <MathRoute id={unitId} />
  </Suspense>;
  if (!unit) return <Navigate to="/interaktif-ogrenme" replace />;
  const subject = subjectOf(subjectId);
  return <div className="il-page il-unit-page">
    <nav className="il-crumbs small" aria-label="Konum"><Link to="/interaktif-ogrenme">İnteraktif Öğrenme</Link> › <Link to={`/interaktif-ogrenme?ders=${subject.id}`}>{subject.name}</Link></nav>
    <div className="page-head"><h1>{unit.title}</h1><span className="muted">{unit.exam}{unit.topics ? ` · ${unit.topics}` : ''}</span></div>
    {unit.kind === 'motion' && <p><Link to={state?.lessonReturn || "/konuyu-ogrenelim/ogren/fizik-hareket"}>Hareket dersine dön</Link></p>}
    {unit.kind === 'motion' ? <MotionUnit /> : <ModuleUnit key={`${subjectId}/${unitId}`} unit={unit} />}
  </div>;
}
