import { lazy, Suspense } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { usePageTitle } from '../../hooks.js';
import catalog from './catalog.json';
import Workshop from './Workshop.jsx';

const ElectricLab = lazy(()=>import('./ElectricLab.jsx'));

export default function WorkshopPage({ id }) {
  const story=catalog.find(s=>s.id===id);
  const [params]=useSearchParams();
  const electric=id.startsWith('02.') && params.get('bolum')!=='defter';
  const index=Math.max(0,story?.topics.findIndex(t=>t.id===params.get('konu'))??0);
  const topic=story?.topics[index];
  usePageTitle((electric?topic?.title:story?.title) ?? 'Fizik atölyeleri');
  if(!story) return <Navigate replace to="/interaktif-ogrenme?ders=fizik"/>;
  return <main className="il-page"><Link to="/interaktif-ogrenme?ders=fizik">← İnteraktif Öğrenme › Fizik</Link>
    {electric?<Suspense fallback={<p>Laboratuvar yükleniyor…</p>}><ElectricLab story={story} topic={topic} index={index}/></Suspense>:
    <>{story.group!=='Mekanik' && <h1>{story.title}</h1>}<Workshop id={id}/></>}</main>;
}
