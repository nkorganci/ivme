import { Link, Navigate } from 'react-router-dom';
import { usePageTitle } from '../../hooks.js';
import catalog from './catalog.json';
import Workshop from './Workshop.jsx';

export default function WorkshopPage({ id }) {
  const story=catalog.find(s=>s.id===id);
  usePageTitle(story?.title ?? 'Fizik atölyeleri');
  if(!story) return <Navigate replace to="/interaktif-ogrenme?ders=fizik"/>;
  return <main className="il-page"><Link to="/interaktif-ogrenme?ders=fizik">← İnteraktif Öğrenme › Fizik</Link>
    {story.group!=='Mekanik' && <h1>{story.title}</h1>}<Workshop id={id}/></main>;
}
