import { Link, useSearchParams } from 'react-router-dom';
import catalog from './catalog.json';

export function stationUrl(story, topic) {
  return '/interaktif-ogrenme/fizik/atolye-' + story.id + '?konu=' + encodeURIComponent(topic.id);
}

export default function PhysicsCatalog() {
  const [params, setParams] = useSearchParams();
  const exam = params.get('sinav') || 'Tümü';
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
