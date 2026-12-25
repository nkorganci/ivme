import { Link, useSearchParams } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { usePageTitle } from '../hooks.js';
import { SUBJECTS, pastQuestionsOf, subjectOf, unitsOf } from '../interactive/registry.js';
import catalog from '../interactive/physics/catalog.json';
import { cardOf } from '../interactive/physics/Catalog.jsx';
import { STUDIOS } from '../interactive/physics/studios.js';
import { READY as MATH_READY } from '../interactive/math/catalog.js';
import '../interactive/interactive.css';

const METHOD = [
  ['Gör', 'Olayı canlı izle: hareket, grafik, tanecik, harita ya da metin yapısı.'],
  ['Değiştir', 'Kendi değerlerini gir ya da sürükle; denklem, grafik ve sonuç anında değişsin.'],
  ['Tahmin et', 'Soruyu çözmeden önce kararını ver.'],
  ['Laboratuvarda kur', 'Sınav sorusunu laboratuvara aktar: her soru aynı ortamın bir ayarıdır.'],
  ['Kalıbı yakala', 'Soruda gördüğün işaret → bakacağın yer → tek cümlelik kural.'],
  ['Aktar', 'Benzer soruyu yardımsız çöz; çıkmış sorularla dene.'],
];

// Bu fizik üniteleri, aynı konuları da kapsayan stüdyolara taşındı.
const SUPERSEDED = { atislar: '01.04', elektrik: '02.03' };
const physicsCount = () => unitsOf('fizik').filter((unit) => !STUDIOS[SUPERSEDED[unit.id]]).length + catalog.filter((story) => cardOf(story.id)).length;

const PhysicsCatalog = lazy(() => import('../interactive/physics/Catalog.jsx'));
const MathHome = lazy(() => import('../interactive/math/MathHome.jsx'));
const countOf = (id) => (id === 'fizik' ? physicsCount() : unitsOf(id).length + (id === 'matematik' ? MATH_READY.length : 0));

/** İnteraktif Öğrenme girişi: yöntem ve ders seçimi; seçilen dersin interaktifleri aşağıda listelenir. */
export default function InteractiveLearning() {
  usePageTitle('İnteraktif Öğrenme');
  const [params, setParams] = useSearchParams();
  const subject = subjectOf(params.get('ders')) ?? SUBJECTS[0];
  const exam = params.get('sinav') || 'Tümü';
  const units = unitsOf(subject.id).filter(unit => subject.id !== 'fizik' || ((exam === 'Tümü' || unit.exam.includes(exam)) && !STUDIOS[SUPERSEDED[unit.id]]));
  return <div className="il-page">
    <div className="page-head"><h1>İnteraktif Öğrenme</h1><span className="muted">Konuyu simülasyonla öğren, soruyu laboratuvarda çöz</span></div>
    {subject.id !== 'matematik' && <section className="card il-intro">
      <p className="lead">Her ünite tek bir <strong>laboratuvar</strong> etrafında kurulur: değerleri sen verirsin, grafik, denklem ve sonuç kendiliğinden değişir.
        TYT–AYT soruları aynı laboratuvara aktarılarak çözülür; böylece soru ezber kalıp olmaktan çıkar, <strong>gördüğün bir olayın sorusu</strong> olur.</p>
      <ol className="il-method">{METHOD.map(([title, text]) => <li key={title}><strong>{title}</strong><span>{text}</span></li>)}</ol>
    </section>}

    <section className="il-subjects" aria-labelledby="il-dersler">
      <h2 id="il-dersler" className="section-title">Dersler</h2>
      <nav className="tabs study-tabs il-subject-tabs" aria-label="Ders seç">
        {SUBJECTS.map((s) => <a key={s.id} href={`?ders=${s.id}`} className={s.id === subject.id ? 'active' : ''} aria-current={s.id === subject.id ? 'page' : undefined}
          onClick={(e) => { e.preventDefault(); setParams({ ders: s.id }, { replace: true }); }}>{s.name}&nbsp;<span className="il-count">{countOf(s.id)}</span></a>)}
      </nav>
      {subject.id !== 'matematik' && <p className="muted il-subject-blurb">{subject.blurb}</p>}
      {subject.id === 'matematik' && <Suspense fallback={<p>Matematik Laboratuvarı yükleniyor…</p>}><MathHome /><h2 className="section-title il-free-tools">Serbest grafik araçları</h2></Suspense>}
      {subject.id === 'fizik' && <Suspense fallback={<p>Fizik konuları yükleniyor…</p>}><PhysicsCatalog /></Suspense>}
      <div className="il-units">
        {units.map((unit) => {
          const past = pastQuestionsOf(unit);
          return <article key={unit.id} className="card il-unit ready">
            <header><span className="badge badge-primary">{unit.exam}</span>{past.length > 0 && <span className="badge badge-muted">{past.length} çıkmış soru</span>}</header>
            <h3>{unit.title}</h3>
            {unit.topics && <p className="muted small">{unit.topics}</p>}
            <p>{unit.summary}</p>
            {unit.subject === 'fizik' && unit.id === 'elektrik' && <p><Link to="/interaktif-ogrenme/fizik/atolye-02.03">Akım, gerilim ve lamba gücünü ölç →</Link></p>}
            {unit.kind === 'motion' && <p><Link to="/interaktif-ogrenme/fizik/hareket?tab=yol">Mekanik › Hareket › Yol ve yer değiştirme (TYT)</Link></p>}
            <Link className="btn btn-primary btn-block" to={`/interaktif-ogrenme/${unit.subject}/${unit.id}`}>Aç</Link>
          </article>;
        })}
        {subject.id === 'fizik' && <Suspense fallback={null}><PhysicsCatalog cards /></Suspense>}
        {units.length === 0 && <p className="muted">Bu dersin interaktifleri hazırlanıyor.</p>}
      </div>
    </section>
  </div>;
}
