import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../auth.jsx';
import { useUnitProgress } from '../progress.js';
import Plot from '../kit/Plot.jsx';
import DistanceLesson from '../motion/DistanceLesson.jsx';
import catalog from './catalog.json';
import transfer from './transfer.json';
import recall from './recall.json';
import lessons from '../../learn/konu/paketler/fizik-dersleri.json';
import { entryMode, initialValues, modesOf } from './models.js';
import { PhysicalScene } from './Scenes.jsx';
import MechanicsStudio from './MechanicsStudio.jsx';
import MechanicsScene from './MechanicsScene.jsx';
import Construction from './Construction.jsx';
import ExtraScenes from './ExtraScenes.jsx';
import { stationUrl } from './Catalog.jsx';
import './workshop.css';

const days = 86400000;
const format = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 3 });
function show(value) {
  if (typeof value !== 'number') return value;
  if (Math.abs(value)>1e7 || (value!==0 && Math.abs(value)<0.001)) return value.toExponential(2);
  return format.format(value);
}

function Reason({ label, button, onSubmit }) {
  return <form onSubmit={event => {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get('reason').trim();
    if (text) onSubmit(text);
  }}><label>{label}<textarea required name="reason" rows={2} maxLength={1600} /></label>
    <button className="btn btn-primary">{button}</button></form>;
}

function Bench({ story, index, mode, experiment, capture }) {
  const [values,setValues] = useState(() => initialValues(story.id,index,mode,experiment.controls));
  const [axis,setAxis] = useState(() => experiment.controls.findIndex(c => !c.choices));
  const [series,setSeries] = useState(0);
  const result = experiment.measure(...values);
  const axisControl = experiment.controls[axis];
  const sample = [];
  if (axisControl && !axisControl.choices) {
    for (let i=0; i<=60; i++) {
      const x=Math.min(axisControl.max,axisControl.min+Math.round(i/60*(axisControl.max-axisControl.min)/axisControl.step)*axisControl.step);
      const args=[...values]; args[axis]=x;
      const y=experiment.measure(...args)[series][1];
      if(Number.isFinite(y) && sample.at(-1)?.x!==x) sample.push({type:'point',x,y,r:2,color:'blue'});
    }
  }
  const ymin=Math.min(...sample.map(p=>p.y)), ymax=Math.max(...sample.map(p=>p.y));
  const pad=(ymax-ymin)*0.08 || Math.max(1,Math.abs(ymin)*0.1);
  return <div><p>{experiment.condition}</p>
    {experiment.controls.map((c,i)=><label key={c.label}>{c.label}
      {c.choices ? <select value={values[i]} onChange={e=>setValues(values.map((v,j)=>j===i?Number(e.target.value):v))}>
        {c.choices.map((name,j)=><option key={name} value={j}>{name}</option>)}</select>
        : <><strong> {show(values[i])}</strong><input type="range" min={c.min} max={c.max} step={c.step} value={values[i]}
          onChange={e=>setValues(values.map((v,j)=>j===i?Number(e.target.value):v))}/></>}
    </label>)}
    <MechanicsScene key={mode} story={story.id} mode={mode} values={values} result={result}/>
    {story.id === '01.02' && mode === 0 && <p>Kırmızı ucu sürükle veya bileşenleri kaydırıcılarla değiştir.</p>}
    <PhysicalScene story={story.id} mode={mode} values={values} setValues={setValues}/>
    <ExtraScenes story={story.id} mode={mode} values={values}/>
    <Construction story={story.id} mode={mode} values={values}/>
    <dl aria-live="polite">{result.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{show(value)}</dd></div>)}</dl>
    {axis>=0 && result.some(([,v])=>typeof v==='number') && <details open={story.group === 'Mekanik' || undefined}><summary>Değişkenlerin grafiğini incele</summary>
      <label>Yatay eksen<select value={axis} onChange={e=>setAxis(Number(e.target.value))}>{experiment.controls.map((c,i)=>!c.choices && <option key={c.label} value={i}>{c.label}</option>)}</select></label>
      <label>Düşey eksen<select value={series} onChange={e=>setSeries(Number(e.target.value))}>{result.map(([label],i)=><option key={label} value={i}>{label}</option>)}</select></label>
      {sample.length ? <Plot x={[axisControl.min,axisControl.max]} y={[ymin-pad,ymax+pad]} height={245} items={Number.isFinite(result[series][1]) ? [...sample,
          {type:'point', x:values[axis], y:result[series][1], r:5, color:'red'}] : sample}
        ariaLabel={axisControl.label+' ve '+result[series][0]} xLabel={axisControl.label} yLabel={result[series][0]}/> : <p>Bu ölçüm sözel bir sonuç veriyor.</p>}
    </details>}
    {capture && <button className="btn btn-secondary" onClick={()=>capture({
      title:experiment.title, inputs:experiment.controls.map((c,i)=>c.label+' '+(c.choices?.[values[i]] ?? show(values[i]))).join(', '),
      outputs:result.map(([k,v])=>k+' '+show(v)).join(' · '),
    })}>Ölçümü deftere al</button>}
  </div>;
}

const extras = {
  '01.01':['hareket?tab=lab','Hareket ve grafik laboratuvarı'],
  '01.04':['atislar','İki atışı yörüngede karşılaştır'],
  '02.03':['elektrik','Devreyi anahtar ve lambalarla kur'],
};

function Activity({ story, topic, index }) {
  const [progress,record]=useUnitProgress('fizik-atolye-'+topic.id);
  const saved=progress.tasks['deney-v1'] ?? {};
  const save=value=>record('tasks','deney-v1',value);
  const modes=modesOf(story.id);
  const [mode,setMode]=useState(()=>entryMode(story.id,index));
  const lesson=Object.values(lessons).find(l=>l.categoryId===topic.id);
  const question=lesson ?? {
    example:'Hız iki saniyede −4 m/s’den sıfıra çıkıyor. İvme nedir?',solution:'Hız değişimi +4 m/s ve ortalama ivme +2 m/s².',
    question:'Bir cisim sola giderken yavaşlıyor. Sağ yön pozitifse ivme hangi yöndedir?',correct:'Sağa',wrong:'Sola',explanation:'Negatif hızın büyüklüğü azalırken hız sıfıra yaklaşır. Hız değişimi sağa doğrudur.',
  };
  const choices=[question.correct,question.wrong];
  if((topic.id.charCodeAt(topic.id.length-1)+index)%2) choices.reverse();
  const measurements=saved.measurements ?? [];
  const challenge=transfer[story.id];
  const sample=saved.bridge?.sample ?? measurements.at(-1);
  return <div className="ph-work">
    <section className="card"><h2>{topic.title}</h2><p>{topic.task}</p>
      {!saved.prediction ? <Reason label="Hangi nicelik değişir? Tahminini ve nedenini yaz." button={story.group === 'Mekanik' ? 'Tahminimi kaydet' : 'Deneyi aç'}
        onSubmit={prediction=>save({prediction})}/> : <p>İlk tahminin · {saved.prediction}</p>}
    </section>
    {(saved.prediction || story.group === 'Mekanik') && <>
      <section className="card"><h3>Laboratuvar</h3>
        <label>Düzenek<select value={mode} onChange={e=>setMode(Number(e.target.value))}>{modes.map((m,i)=><option key={m.title} value={i}>{m.title}</option>)}</select></label>
        <Bench key={mode} story={story} index={index} mode={mode} experiment={modes[mode]}
          capture={saved.prediction && (sample=>{if(!measurements.some(m=>m.title===sample.title && m.inputs===sample.inputs))save({measurements:[...measurements.slice(-5),sample]});})}/>
        {extras[story.id] && <p><Link to={'/interaktif-ogrenme/fizik/'+extras[story.id][0]}>{extras[story.id][1]}</Link></p>}
      </section>
      {saved.prediction && <section className="card"><h3>Deney defteri</h3>
        {measurements.length ? <ol>{measurements.map(m=><li key={m.title+m.inputs}><strong>{m.title}</strong> · {m.inputs}<br/>{m.outputs}</li>)}</ol> : <p>Bir başlangıç ölçümü al. Tek bir koşulu değiştirip ikinci ölçümü kaydet.</p>}
        {measurements.length>=2 && !saved.observation && <Reason label="Ölçümlerin tahminini nasıl etkiledi? İlkenin geçerli olduğu koşulu belirt." button="Gözlemimi kaydet" onSubmit={observation=>save({observation})}/>}
        {saved.observation && <p>{saved.observation}</p>}
      </section>}
    </>}
    {saved.observation && <section className="card"><h3>Örnekten sınav sorusuna</h3>
      <details><summary>{question.example}</summary><p>{question.solution}</p><p>{question.rule}</p></details>
      <details><summary>Örnekten kendi ölçümüne geç</summary>
        <p>{sample?.title} · {sample?.inputs}</p>
        {saved.bridge ? <><p>Senin açıklaman · {saved.bridge.reason}</p><p>Ölçümle karşılaştır · {sample?.outputs}</p></> :
          <Reason label="Örnekteki ilkeyi bu ölçüme uygularsan hangi sonucu beklersin? Aradaki adımı yaz."
            button="Ölçümle karşılaştır" onSubmit={reason=>save({bridge:{reason,sample}})}/>}
      </details>
      <h4>{question.question}</h4>
      {saved.attempt ? <><p>İlk seçimin · {saved.attempt.choice}. {saved.attempt.choice===question.correct?'Doğru.':'Ölçümlerini karşılaştır.'} {question.explanation}<br/>Gerekçen · {saved.attempt.reason}</p>
        {saved.attempt.choice!==question.correct && (saved.revision?<p>Gözden geçirilmiş gerekçen · {saved.revision}</p>:
          <Reason label="İlk açıklamanda hangi varsayımı değiştirdin?" button="Düzeltmemi ayrı kaydet" onSubmit={revision=>save({revision})}/>)}</> :
        <form onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget); const reason=data.get('reason').trim();if(reason)save({attempt:{choice:data.get('answer'),reason,at:Date.now()}});}}>
          {choices.map(v=><label key={v}><input type="radio" name="answer" value={v} required/> {v}</label>)}
          <label>Çözüm gerekçen<textarea name="reason" required rows={2}/></label><button className="btn btn-primary">İlk yanıtımı kaydet</button>
        </form>}
      {saved.attempt && <><h4>Yeni bağlama aktar</h4><p>{challenge.prompt}</p>
        {saved.transfer ? <p>Yanıtın · {saved.transfer}<br/>{challenge.solution}</p> :
          <Reason label="İlkeyi bu duruma nasıl uygularsın?" button="Çözümle karşılaştır" onSubmit={value=>save({transfer:value,transferAt:Date.now()})}/>}</>}
      {saved.transfer && <><p>Tekrar günü · {new Date(saved.transferAt+3*days).toLocaleDateString('tr-TR')}</p>
        {Date.now()>=saved.transferAt+3*days && (saved.delayed?<p>Tekrar gerekçen · {saved.delayed}<br/>{recall[story.id].solution}</p>:
          <Reason label={recall[story.id].prompt} button="Tekrarı kaydet" onSubmit={delayed=>save({delayed})}/>)}</>}
    </section>}
    <details className="card"><summary>Kaynaklar ve soru pratiği</summary>
      <p><a href={topic.source} target="_blank" rel="noreferrer">MEBİ · {topic.title} · PDF sayfası</a></p>
      {topic.bookPage && <p><a target="_blank" rel="noreferrer" href={'https://ogm-large-cdn.eba.gov.tr/ogm-materyal/mebi-konu-ozetleri/'+topic.exam.toLowerCase()+'-fizik/'+topic.exam.toLowerCase()+'-fizik.pdf#page='+topic.bookPage}>{topic.exam} Fizik konu özeti kitabında aç · PDF s. {topic.bookPage}</a></p>}
      {story.questions.map(code=><p key={code}><Link to={'/soru/'+code}>{code} · Atölyeyle ilişkili çıkmış soru</Link></p>)}
      <Link to={'/calisma/yeni?'+new URLSearchParams({categoryId:topic.id,examType:topic.exam,includeCandidates:'false'})}>Bu konuda pratik yap</Link>
    </details>
    <details className="card"><summary>Öğretmen için değerlendirme notu</summary>
      <p>{story.assessmentFocus}</p><p>Gerekçe rubriği: 0 · ilgi kurulamamış; 1 · ilke seçilmiş; 2 · ilke ve geçerlilik koşulu yeni duruma doğru uygulanmış.</p>
      <p>İlk tahmini, ölçüm çiftini ve yardımsız yanıtı birlikte inceleyin. Öğrencinin düzeltmesi ve gecikmeli yanıtı ayrı kaydedilir.</p>
    </details>
  </div>;
}

function Pilot() {
  const [progress,record]=useUnitProgress('fizik-hareket');
  return <DistanceLesson saved={progress.tasks['yol-pilot-v1']} record={value=>record('tasks','yol-pilot-v1',value)}/>;
}

export default function Workshop({ id }) {
  const [params]=useSearchParams();
  const {user}=useAuth();
  const story=catalog.find(s=>s.id===id);
  const index=Math.max(0,story.topics.findIndex(t=>t.id===params.get('konu')));
  const topic=story.topics[index];
  if(story.group==='Mekanik') {
    const lesson=Object.values(lessons).find(l=>l.categoryId===topic.id);
    const notebook=story.id==='01.01' && index===0 ? <Pilot/> : <Activity story={story} topic={topic} index={index}/>;
    return <MechanicsStudio key={topic.id+':'+user?.id} story={story} topic={topic} index={index} lesson={lesson} notebook={notebook}/>;
  }
  return <><p>{story.group} › {topic.unit} · {topic.exam}</p>
    <nav className="tabs" aria-label="Atölye konuları">{story.topics.map(t=><Link key={t.id} aria-current={t===topic?'page':undefined}
      className={t===topic?'active':''} to={stationUrl(story,t)}>{t.exam} · {t.title}</Link>)}</nav>
    <Activity key={topic.id+':'+user?.id} story={story} topic={topic} index={index}/>
  </>;
}
