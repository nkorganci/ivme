import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Plot from '../kit/Plot.jsx';
import { useUnitProgress } from '../progress.js';
import { modesOf, initialValues, entryMode } from './models.js';
import { examCases, targetFor } from './examCases.js';
import { instrument } from './instrument.js';
import { evidence } from './mechanicsEvidence.js';
import ComparisonMeter from './ComparisonMeter.jsx';
import StudioScene from './StudioScene.jsx';
import { stationUrl } from './Catalog.jsx';
import './mechanicsStudio.css';

const format=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2});
const number=v=>typeof v==='number'?format.format(Math.abs(v)<1e-9?0:v):v;
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const sections=[['lab','Laboratuvar','Serbest deney'],['soru','Soru stüdyosu','Soruyu modele kur'],['hedef','Görevler','Hedefi ölç'],['kalip','Kalıp haritası','İlk hamleyi seç'],['defter','Deney defteri','Tahmin ve gözlem']];

function Readout({label,value}) {
  return <><dt>{label}</dt><dd>{number(value)}</dd></>;
}

function TraceChart({meter,active,setActive,cursor,seek,reference,showReference}) {
  const [area,shade]=useState(true),[tangent,drawTangent]=useState(false);
  const series=meter.series[active] || meter.series[0];
  const refSeries=reference?.series.find(s=>s.label===series.label);
  const points=useMemo(()=>{
    const line=(m,s)=>Array.from({length:121},(_,i)=>{
      const x=m.min+(m.max-m.min)*i/120;
      return [x,s.at(x)];
    });
    return [line(meter,series),...(showReference && refSeries?[line(reference,refSeries)]:[])];
  },[meter,series,refSeries,reference,showReference]);
  const ys=points.flat().map(p=>p[1]),low=Math.min(0,...ys),high=Math.max(0,...ys);
  const margin=(high-low)*.12 || 1, xmax=Math.max(meter.max,...points.map(p=>p.at(-1)[0]),meter.min+.01);
  const items=points.map((p,i)=>({type:'poly',points:p,color:i?'red':'blue',dashed:!!i}));
  if(area && series.area)items.unshift({type:'area',f:series.at,from:meter.min,to:cursor,color:'green',opacity:.25});
  if(tangent && series.slope) {
    const half=(meter.max-meter.min)*.095, x0=Math.max(meter.min,cursor-half),x1=Math.min(meter.max,cursor+half);
    const y=x=>series.at(cursor)+(x-cursor)*series.slope(cursor);
    items.push({type:'segment',from:[x0,y(x0)],to:[x1,y(x1)],color:'red'});
  }
  items.push({type:'vline',x:cursor,color:'navy'},{type:'point',x:cursor,y:series.at(cursor),r:5,color:'blue'});
  return <section className="ms-panel ms-chart"><header><div><h3>Grafik okuma</h3><p>{meter.label} → {series.label}</p></div>
    <strong>{number(series.at(cursor))}</strong></header>
    <div className="ms-pills">{meter.series.map((s,i)=><button type="button" key={s.label} aria-pressed={series===s} onClick={()=>setActive(i)}>{s.label}</button>)}</div>
    <Plot x={[meter.min,xmax]} y={[low-margin,high+margin]} height={215} items={items}
      xLabel={meter.label} yLabel="" ariaLabel={series.label+' grafiği'} onClick={x=>seek(x)}/>
    <div className="ms-analysis">{series.area && <label><input type="checkbox" checked={area} onChange={e=>shade(e.target.checked)}/> İşaretli alan{area && ' · '+series.areaLabel+' = '+number(series.area(cursor))}</label>}
      {series.slope && <label><input type="checkbox" checked={tangent} onChange={e=>drawTangent(e.target.checked)}/> Teğetin eğimi{tangent && ' · '+series.slopeLabel+' = '+number(series.slope(cursor))}</label>}</div>
    <p className="ms-note">Grafikte bir konum seçerek sahnedeki karşılığını incele.{points.length>1 && ' Kesikli kırmızı çizgi sabitlediğin deneyi gösterir.'}</p>
  </section>;
}
function Controls({model,values,change,lockedIndex}) {
  return <div className="ms-controls">{model.controls.map((c,i)=><label key={c.label}><span>{c.label}
    {!c.choices && <b>{number(values[i])}</b>}</span>
    {c.choices?<select disabled={lockedIndex!=null && lockedIndex!==i} value={values[i]} onChange={e=>change(i,+e.target.value)}>
      {c.choices.map((choice,j)=><option key={choice} value={j}>{choice}</option>)}</select>:
      <input type="range" min={c.min} max={c.max} step={c.step} value={values[i]} disabled={lockedIndex!=null && lockedIndex!==i}
        onChange={e=>change(i,+e.target.value)}/>}</label>)}</div>;
}

export default function MechanicsStudio({story,topic,index,lesson,notebook}) {
  const [params,setParams]=useSearchParams();
  const tab=sections.find(([id])=>id===params.get('bolum'))?.[0] || 'lab';
  const go=t=>setParams(current=>{const next=new URLSearchParams(current);next.set('bolum',t);return next;});
  const modes=useMemo(()=>modesOf(story.id),[story.id]);
  const entry=entryMode(story.id,index);
  const [mode,setMode]=useState(entry);
  const preset=i=>initialValues(story.id,index,i,modes[i].controls);
  const [values,setValues]=useState(()=>preset(entry)), [elapsed,setElapsed]=useState(0);
  const [playing,play]=useState(false),[rate,setRate]=useState(1),[guides,guide]=useState(true),[trace,setTrace]=useState(false);
  const [active,setActive]=useState(0),[axis,setAxis]=useState(0),[baseline,pin]=useState(null);
  const [caseIndex,setCaseIndex]=useState(index),[answer,setAnswer]=useState(''),[checked,check]=useState(null);
  const [mission,setMission]=useState(false),[feedback,setFeedback]=useState('');
  const [progress,record]=useUnitProgress('fizik-soru-studyosu-'+topic.id);
  const cases=examCases[story.id], example=cases[caseIndex], caseModel=modes[example.mode];
  const task=targetFor(example,caseModel), expected=caseModel.measure(...example.inputs)[example.output];
  const model=modes[mode], result=model.measure(...values);
  const [formula,observation]=evidence(story.id,mode,values,result);
  const meter=useMemo(()=>instrument(story.id,mode,values,model,axis),[story.id,mode,model,values,axis]);
  const refMeter=useMemo(()=>baseline?instrument(story.id,mode,baseline,model,axis):null,[story.id,mode,baseline,model,axis]);
  const cursor=meter?.input==null?Math.min(elapsed,meter?.max??0):(meter.fromValue?.(values[meter.input])??values[meter.input]);
  const locked=tab==='hedef' && mission;
  function move(t) {
    if(!meter)return;
    const position=clamp(t,meter.min,meter.max);
    if(meter.input==null) setElapsed(position);
    else {
      const i=meter.input,c=model.controls[i], converted=meter.toValue?.(position)??position;
      const value=meter.parameter?clamp(c.min+Math.round((converted-c.min)/c.step)*c.step,c.min,c.max):converted;
      setValues(current=>current.map((v,j)=>i===j?value:v));
    }
  }
  const driver=useRef(null);
  driver.current={move,cursor,meter};
  useEffect(()=>{
    if(!playing || !driver.current.meter)return;
    const {cursor:start,meter:m}=driver.current;
    const duration=m.parameter?5:m.unit==='yıl'?8:m.max-m.min;
    const stamp=performance.now(), span=m.max-m.min;
    const timer=setInterval(()=>{
      const value=start+(performance.now()-stamp)*.001*rate*span/Math.max(.01,duration);
      driver.current.move(value);
      if(value>=m.max)play(false);
    },40);
    return ()=>clearInterval(timer);
  },[playing,rate]);
  useEffect(()=>{play(false);setMission(false);setFeedback('');},[tab]);
  function load(i,v) {
    play(false);setMode(i);setValues(v);setElapsed(0);setActive(0);setAxis(0);pin(null);setFeedback('');
  }
  function seek(value) {if(locked)return;play(false);move(value);}
  function change(i,value) {play(false);setFeedback('');setValues(current=>current.map((v,j)=>j===i?value:v));}
  function chooseCase(i) {setCaseIndex(i);setAnswer('');check(null);setMission(false);setFeedback('');}
  function submit(event) {
    event.preventDefault();
    const v=Number(answer.trim().replace('−','-').replace(',','.'));
    const good=answer.trim()!=='' && Number.isFinite(v) && Math.abs(v-expected[1])<=.015;
    check(good);
    if(good)record('studio',example.name,{solved:true});
  }
  function assess() {
    const measured=model.measure(...values)[example.output][1],good=Math.abs(measured-task.target)<.015;
    setFeedback(good?'Hedefe ulaştın.':'Ölçüm hedefin '+(measured>task.target?'üstünde.':'altında.'));
    if(good)record('tasks','hedef-'+example.name,{solved:true});
  }
  const casePicker=<label className="ms-picker">Soru tipi<select value={caseIndex} onChange={e=>chooseCase(+e.target.value)}>
    {cases.map((q,i)=><option value={i} key={q.name}>{q.name}{progress.studio[q.name]?.solved?' ✓':''}</option>)}</select></label>;
  return <section className="ms-work">
    <header className="ms-top"><div><span>{topic.exam} · {topic.unit}</span><h1>{topic.title}</h1></div>
      <label>Konu seç<select value={topic.id} onChange={e=>{const chosen=story.topics.find(t=>t.id===e.target.value);setParams(new URLSearchParams(stationUrl(story,chosen).split('?')[1]));}}>
      {story.topics.map(t=><option key={t.id} value={t.id}>{t.exam} · {t.title}</option>)}</select></label></header>
    <nav className="ms-nav" aria-label="Atölye bölümleri">{sections.map(([id,title,hint])=><button key={id} type="button" aria-current={tab===id?'page':undefined} onClick={()=>go(id)}><strong>{title}</strong><small>{hint}</small></button>)}</nav>
    {tab==='defter'?notebook:tab==='kalip'?<section className="ms-panel ms-map"><h2>Soruda hangi işareti aramalısın?</h2>
      {lesson && <p>{lesson.rule}</p>}{cases.map((q,i)=><article key={q.name}><h3>{q.name}</h3><p>{q.trap}</p>
      <details><summary>Çözüm yolunu izle</summary><p>{q.prompt}</p><p>{q.method}</p></details>
      <button className="btn btn-secondary" onClick={()=>{chooseCase(i);go('soru');}}>Bu soru tipini çalış</button></article>)}
      <p><Link to={'/calisma/yeni?'+new URLSearchParams({categoryId:topic.id,examType:topic.exam,includeCandidates:'false'})}>Bu konudan soru çöz →</Link></p></section>:<>
    {tab==='soru' && <section className="ms-panel ms-exam">{casePicker}<h2>{example.name}</h2><p>{example.prompt}</p>
      <form onSubmit={submit}><label>Sayısal yanıt (gerekirse iki ondalık) <input required inputMode="decimal" value={answer} onChange={e=>{setAnswer(e.target.value);check(null);}} placeholder="Örn. −2 veya 3,97"/></label>
      <button className="btn btn-primary">Yanıtı kontrol et</button></form>
      {checked!==null && <p role="status"><strong>{checked?'Doğru.':'Tekrar dene.'}</strong> {checked?example.method:example.trap}</p>}
      <button className="btn btn-secondary" onClick={()=>{load(example.mode,[...example.inputs]);setFeedback('Sorunun başlangıç koşulları kuruldu.');}}>Soruyu düzeneğe kur</button>
      <details><summary>Adım adım çözüm</summary><p>{example.method}</p></details>{feedback && <p role="status">{feedback}</p>}
      {story.questions.length>0 && <details><summary>İlişkili çıkmış sorular</summary>{story.questions.map(code=><p key={code}><Link to={'/soru/'+code}>{code}</Link></p>)}</details>}
    </section>}
    {tab==='hedef' && task && <section className="ms-panel ms-exam">{casePicker}<h2>{example.name}</h2>
      <p><strong>{expected[0]} = {number(task.target)}</strong> olacak şekilde {caseModel.controls[task.index].label.toLocaleLowerCase('tr-TR')} ayarını değiştir. Diğer başlangıç koşulları sabit.</p>
      <button className="btn btn-secondary" onClick={()=>{load(example.mode,[...task.start]);setMission(true);}}>Görevi {mission?'yeniden başlat':'başlat'}</button>
      {mission && <button className="btn btn-primary" onClick={assess}>Düzeneğimi kontrol et</button>}
      <p role="status">{feedback || (progress.tasks['hedef-'+example.name]?.solved?'Bu hedefi tamamladın.':'')}</p></section>}
    <div className="ms-grid">
      <section className="ms-panel ms-stage"><header><div><span className="ms-eyebrow">Deney sahnesi</span><h2>{model.title}</h2></div>
        {meter && <output>{meter.parameter?meter.label+' · ':''}{number(cursor)} {meter.unit}</output>}</header>
        <StudioScene story={story.id} mode={mode} values={values} result={result} time={cursor} locked={locked} guides={guides} trace={trace}
          setValues={v=>{if(!locked){play(false);setValues(v);}}}/>
        <div className="ms-task">{mode===entry?topic.task:model.condition}</div>
        {meter && meter.max>meter.min && <div className="ms-transport">
          <button type="button" disabled={locked} className="btn btn-primary" onClick={()=>{if(cursor>=meter.max-.00001)move(meter.min);play(!playing);}}>{playing?'Ⅱ Duraklat':meter.parameter?'▶ Ayarı tara':'▶ Oynat'}</button>
          <button type="button" disabled={locked} aria-label="Başa al" onClick={()=>seek(meter.min)}>↤</button>
          <button type="button" disabled={locked} aria-label="Bir adım geri" onClick={()=>seek(cursor-(meter.step || (meter.max-meter.min)/40))}>−</button>
          <input aria-label={meter.label} type="range" disabled={locked} min={meter.min} max={meter.max} step={meter.step || 'any'} value={cursor} onChange={e=>seek(+e.target.value)}/>
          <button type="button" disabled={locked} aria-label="Bir adım ileri" onClick={()=>seek(cursor+(meter.step || (meter.max-meter.min)/40))}>+</button>
          <select aria-label="Oynatma hızı" value={rate} onChange={e=>setRate(+e.target.value)}>{[.25,.5,1,2,4].map(r=><option key={r} value={r}>{number(r)}×</option>)}</select>
        </div>}
        {meter?.events.length>0 && <div className="ms-pills ms-events">{meter.events.map(([t,label])=><button key={label} disabled={locked} onClick={()=>seek(t)}>{label}</button>)}</div>}
      </section>
      <aside className="ms-panel ms-settings"><h3>Deney ayarları</h3><label className="ms-picker">Düzenek<select disabled={locked} value={mode} onChange={e=>{const i=+e.target.value;load(i,preset(i));}}>
        {modes.map((m,i)=><option key={m.title} value={i}>{m.title}</option>)}</select></label>
        {tab==='lab' && <label className="ms-picker">Hazır sınav durumu<select value="" onChange={e=>{
          if(e.target.value==='')return;
          const i=Number(e.target.value), q=cases[i]; chooseCase(i);load(q.mode,[...q.inputs]);setFeedback(q.prompt);
        }}><option value="">Bir örnek kur…</option>{cases.map((q,i)=><option value={i} key={q.name}>{q.name}</option>)}</select></label>}
        {tab==='lab' && feedback && <p className="ms-note">{feedback}</p>}
        <Controls model={model} values={values} change={change} lockedIndex={locked?task.index:null}/>
        {story.id==='01.12' && mode===0 && <label><input type="checkbox" checked={guides} onChange={e=>guide(e.target.checked)}/> Hız, ivme ve denge işaretleri</label>}
        {meter && meter.input==null && story.id!=='01.12' && !(story.id==='01.03' && mode===0) && !(story.id==='01.08' && mode===0) && <label><input type="checkbox" checked={trace} onChange={e=>setTrace(e.target.checked)}/> Önceki konumların izi</label>}
        <details className="ms-assumptions"><summary>Modelin koşulları</summary><p>{model.condition}</p></details><button className="btn btn-secondary" disabled={locked} onClick={()=>load(mode,preset(mode))}>Başlangıç ayarlarına dön</button>
      </aside>
      <div className="ms-evidence"><strong>{formula}</strong><span>{observation}</span></div>
      {meter?.series.length>0 && <TraceChart meter={meter} active={active} setActive={setActive} cursor={cursor} seek={seek} reference={refMeter} showReference={!!baseline}/>}
      <section className="ms-panel ms-measures"><h3>Ölçüm karşılaştırması</h3>
        <dl>{result.map(([label,value],i)=><div className="ms-reading" key={label}><Readout label={label} value={value}/>{baseline && <dd className="ms-reference">İlk ölçüm · {number(model.measure(...baseline)[i][1])}</dd>}</div>)}</dl>
        <button className="btn btn-secondary" onClick={()=>pin(baseline?null:[...values])}>{baseline?'İlk ölçümü kaldır':'Bu ölçümü sabitle'}</button>
        {meter?.parameter && model.controls.filter(c=>!c.choices).length>1 && <label className="ms-picker">Grafikte değiştirilen nicelik<select value={meter.input} onChange={e=>{play(false);setAxis(+e.target.value);setActive(0);}}>
          {model.controls.map((c,i)=>!c.choices && <option key={c.label} value={i}>{c.label}</option>)}</select></label>}
      </section>
      <ComparisonMeter story={story.id} mode={mode} values={values} result={result} time={cursor}/>
    </div></>}
  </section>;
}
