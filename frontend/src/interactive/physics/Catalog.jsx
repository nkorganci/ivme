import { Link, useSearchParams } from 'react-router-dom';
import { mechanicsCards } from './mechanicsCards.js';
import { opticCards } from './opticTrials.js';
import { electricCards } from './electricExperiments.js';
import catalog from './catalog.json';
import { STUDIOS } from './studios.js';

const legacyCards={...mechanicsCards,...electricCards,...opticCards};
// 01.01 Hareket ünitesi kartıyla gösterilir; diğer atölyeler stüdyo kartıyla.
export const cardOf = id => id === '01.01' ? null : STUDIOS[id] ? [STUDIOS[id].title, STUDIOS[id].summary] : legacyCards[id];

export function stationUrl(story, topic) {
  return '/interaktif-ogrenme/fizik/atolye-' + story.id + '?konu=' + encodeURIComponent(topic.id);
}

export default function PhysicsCatalog({ cards = false }) {
  const [params, setParams] = useSearchParams();
  const exam = params.get('sinav') || 'Tümü';
  if (cards) return catalog.filter(story => cardOf(story.id)).map(story => {
    const topics = story.topics.filter(topic => exam === 'Tümü' || topic.exam === exam);
    if (!topics.length) return null;
    const [title, summary] = cardOf(story.id);
    return <article key={story.id} className="card il-unit ready">
      <header><span className="badge badge-primary">{[...new Set(topics.map(t => t.exam))].join(' · ')}</span>
        <span className="badge badge-muted">{topics.length} konu</span></header>
      <h3>{title}</h3><p>{summary}</p>
      <Link className="btn btn-primary btn-block" aria-label={title + ' atölyesini aç'} to={stationUrl(story, topics[0])}>Aç</Link>
    </article>;
  });
  const groups = [...new Set(catalog.map(story => story.group))];
  return <section className="ph-catalog" aria-label="Ünitelere göre fizik deneyleri">
    <h2>Fizik atölyeleri</h2>
    <nav className="tabs" aria-label="Sınav düzeyi">{['Tümü','TYT','AYT'].map(value =>
      <button key={value} aria-pressed={exam === value} className={exam === value ? 'active' : ''}
        onClick={() => setParams({ ders: 'fizik', sinav: value })}>{value}</button>)}</nav>
    {groups.map(group => {
      const stories = catalog.filter(s => s.group === group).map(story => ({
        ...story, topics: story.topics.filter(t => exam === 'Tümü' || t.exam === exam),
      })).filter(s => s.topics.length);
      if (!stories.length) return null;
      return <details key={group} className="card ph-group">
        <summary>{group} · {stories.reduce((sum,s) => sum+s.topics.length,0)} konu</summary>
        {stories.map(story => <section key={story.id}><h3>{story.title}</h3>
          <ul>{story.topics.map(topic => <li key={topic.id}><Link to={stationUrl(story,topic)}>{topic.exam} · {topic.unit} › {topic.title}</Link></li>)}</ul>
        </section>)}
      </details>;
    })}
  </section>;
}
