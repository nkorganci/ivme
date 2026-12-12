import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Plot from '../kit/Plot.jsx';
import { modesOf } from './models.js';
import { electricExperiments, predictions } from './electricExperiments.js';
import { circuitReading, fluxReading, scopeReading, formatEM as n, principles } from './emReadings.js';
import EMScene from './EMScene.jsx';
import './emLab.css';

function measurements(id,mode,model,v) {
  const result=model.measure(...v);
  if(id==='02.03' && mode===0){
    const {req,p2,i1,i2}=circuitReading(v,result);
    return [...result,['İkinci eleman gücü (W)',p2],['Eşdeğer direnç (Ω)',req],['K kolundan geçen akım (A)',i1],['L kolundan geçen akım (A)',i2]];
  }
  if(id==='02.07' && mode===0){
    const {currentPeak}=scopeReading(model,v,v[2]);
    return [...result,['Etkin gerilim (V)',10/Math.sqrt(2)],['Etkin akım (A)',currentPeak/Math.sqrt(2)],['Periyot (ms)',1000/v[1]]];
  }
  return result;
}
function relation(model,v,out,axis) {
  const c=model.controls[axis];
  if(!c || c.choices)return [];
  const steps=Math.round((c.max-c.min)/c.step);
  return Array.from({length:steps+1},(_,i)=>{
    const x=c.min+i*c.step, args=v.slice();args[axis]=x;
    return [x,model.measure(...args)[out][1]];
  }).filter(([,y])=>Number.isFinite(y));
}
function Graph({model,v,saved,axis,setAxis,out,setOut,change,flux,fraction,seek}) {
  const rows=model.measure(...v);
  const numeric=rows.map(([,y],i)=>Number.isFinite(y)?i:-1).filter(i=>i>=0);
  const inputs=model.controls.map((c,i)=>c.choices?-1:i).filter(i=>i>=0);
  const [trace,setTrace]=useState('flux'),[slope,showSlope]=useState(true);
  const selected=numeric.includes(out)?out:numeric[0];
  if(!flux && (!inputs.length || selected==null))return null;
  const control=model.controls[axis];
  const points=flux?Array.from({length:91},(_,i)=>[i*v[1]/90,fluxReading(v,i/90)[trace]]):relation(model,v,selected,axis);
  if(!points.length)return null;
  const before=!saved?[]:flux?Array.from({length:91},(_,i)=>[i*saved[1]/90,fluxReading(saved,i/90)[trace]]):relation(model,saved,selected,axis);
  const ys=[...points,...before].map(p=>p[1]),lo=Math.min(0,...ys),hi=Math.max(0,...ys),pad=(hi-lo)*.12 || 1;
  const x=flux?fraction*v[1]:v[axis], y=flux?fluxReading(v,fraction)[trace]:rows[selected][1];
  const label=flux?(trace==='flux'?'Bir sarımda akı (Wb)':'Anlık emk (V)'):rows[selected][0];
  const xlabel=flux?'Zaman (s)':control.label;
  const items=[{type:'poly',points,color:'blue'},...(before.length?[{type:'poly',points:before,dashed:true,color:'red'}]:[]),{type:'vline',x,color:'navy'},{type:'point',x,y,color:'blue',r:5}];
  if(flux && trace==='flux' && slope){
    items.push({type:'segment',from:points[0],to:points.at(-1),color:'green',dashed:true});
    const rate=-fluxReading(v,fraction).emf/v[2], half=v[1]*.09;
    const left=Math.max(0,x-half),right=Math.min(v[1],x+half);
    items.push({type:'segment',from:[left,y+(left-x)*rate],to:[right,y+(right-x)*rate],color:'red'});
  }
  return <section className="em-panel em-chart"><header><h3>{flux?'Akı ve emk kaydı':'Ölçüm eğrisi'}</h3><output>{n(y)}</output></header>
    <div className="em-axes">{flux?<label>Ölçüm<select value={trace} onChange={e=>setTrace(e.target.value)}><option value="flux">Manyetik akı</option><option value="emf">Anlık emk</option></select></label>:<>
      <label>Değiştir<select value={axis} onChange={e=>setAxis(+e.target.value)}>{inputs.map(i=><option value={i} key={i}>{model.controls[i].label}</option>)}</select></label>
      <label>Ölç<select value={selected} onChange={e=>setOut(+e.target.value)}>{numeric.map(i=><option key={i} value={i}>{rows[i][0]}</option>)}</select></label></>}</div>
    <p>{xlabel} → {label}</p><Plot x={flux?[0,Math.max(v[1],saved?.[1]??0)]:[control.min,control.max]} y={[lo-pad,hi+pad]} height={215} items={items}
      xLabel={xlabel} yLabel="" ariaLabel={label+' grafiği'} onClick={px=>flux?seek(px/v[1]):change(axis,px)}/>
    {flux && trace==='flux' && <label className="em-slope"><input type="checkbox" checked={slope} onChange={e=>showSlope(e.target.checked)}/> Ortalama eğim (yeşil) ve anlık teğet (kırmızı)</label>}
    <small>Grafikte bir nokta seçerek düzeneği o değere getir.{before.length>0 && ' Kesikli çizgi sabitlediğin koşullara aittir.'}</small></section>;
}

function Bench({story,topic,index}) {
  const modes=useMemo(()=>modesOf(story.id),[story.id]),ex=electricExperiments[story.id][index];
  const id=story.id,[mode,setMode]=useState(ex.mode),model=modes[mode];
  const [v,setV]=useState(ex.a),[saved,save]=useState(null),[ran,run]=useState(false);
  const axisOf=m=>id==='02.07' && m===modes[0]?2:Math.max(0,m.controls.findIndex(c=>!c.choices));
  const [prediction,predict]=useState(null);
  const choices=predictions[id][index];
  const [axis,setAxis]=useState(()=>axisOf(model)),[out,setOut]=useState(id==='02.07' && mode===0?1:0);
  const [map,setMap]=useState(true),[contour,setContour]=useState(false);
  const [fraction,setFraction]=useState(0),[playing,play]=useState(false);
  const scope=id==='02.07' && mode===0,flux=id==='02.06' && mode===0,trajectory=id==='02.02' && mode===2;
  const rotating=id==='02.05' && mode===0 && !v[2],canPlay=scope || flux || trajectory || rotating;
  const cursor=scope?v[2]/360:trajectory?v[2]/3:fraction;
  useEffect(()=>{
    if(!playing)return;
    const start=performance.now(),initial=cursor;
    const duration=flux?v[1]:trajectory?3:4;
    const timer=setInterval(()=>{
      const p=Math.min(1,initial+(performance.now()-start)/1000/duration);
      if(scope || trajectory)setV(prev=>prev.map((val,i)=>i===2?p*(scope?360:3):val));
      else setFraction(p);
      if(p===1)play(false);
    },40);
    return ()=>clearInterval(timer);
  },[playing]); // Starting conditions are frozen until a control or the transport stops the run.
  function seek(value) {
    play(false);
    const p=Math.max(0,Math.min(1,value));
    if(scope || trajectory)setV(prev=>prev.map((val,i)=>i===2?p*(scope?360:3):val));else setFraction(p);
  }
  function change(key,value) {
    play(false);run(false);
    const keys=Array.isArray(key)?key:[key],values=Array.isArray(value)?value:[value];
    setV(prev=>{const next=prev.slice();keys.forEach((i,j)=>{
      const c=model.controls[i],lo=c.min??0,hi=c.max??(c.choices.length-1),step=c.step??1;
      next[i]=Math.max(lo,Math.min(hi,lo+Math.round((values[j]-lo)/step)*step));
    });return next;});
  }
  function load(i,values,reference=null,reveal=false) {
    play(false);setMode(i);setV(values.slice());save(reference);run(reveal);setFraction(0);setOut(id==='02.07' && i===0?1:0);setAxis(axisOf(modes[i]));
  }
  const result=measurements(id,mode,model,v),prior=saved?measurements(id,mode,model,saved):null;
  const adjusted=ex.a.findIndex((val,i)=>val!==ex.b[i]),control=modes[ex.mode].controls[adjusted];
  const display=(c,val)=>c.choices?.[val]??n(val);
  const sceneTime=trajectory?n(v[2])+' s':flux?n(cursor*v[1])+' s':scope?n(cursor*1000/v[1])+' ms':n(cursor*360)+'°';
  return <><div className="em-grid">
    <section className="em-panel em-stage"><header><div><span>Deney sahnesi</span><h2>{model.title}</h2></div><b>{principles[id][mode]}</b></header>
      <EMScene id={id} mode={mode} v={v} model={model} result={result} change={change} fraction={cursor} map={map} contour={contour}/>
      {((id==='02.02' && mode===0) || (id==='02.05' && mode===4)) && <div className="em-layers"><label><input type="checkbox" checked={map} onChange={e=>setMap(e.target.checked)}/> Alan yönleri</label>
        {id==='02.02' && <label><input type="checkbox" checked={contour} onChange={e=>setContour(e.target.checked)}/> Eşpotansiyel eğriler</label>}</div>}
      {canPlay && <div className="em-transport"><button className="btn btn-primary" onClick={()=>{if(cursor>=1)seek(0);play(!playing);}}>{playing?'Duraklat':'▶ Oynat'}</button>
        <button className="btn btn-secondary" onClick={()=>seek(0)}>Başa al</button><label>{rotating?'Yörünge açısı':'Deney zamanı'} · {sceneTime}<input aria-label="Deney imleci" type="range" min="0" max="1" step=".001" value={cursor} onChange={e=>seek(+e.target.value)}/></label>
        {scope && <small>Bir çevrim ekranda 4 s sürer.</small>}</div>}
      <p className="em-condition">{model.condition}</p>
    </section>
    <aside className="em-panel em-settings"><h3>Deney ayarları</h3><label>Düzenek<select value={mode} onChange={e=>{const i=+e.target.value;load(i,modes[i].controls.map(c=>c.initial));}}>
      {modes.map((m,i)=><option key={m.title} value={i}>{m.title}</option>)}</select></label>
      {model.controls.map((c,i)=><label key={c.label}>{c.choices?<>{c.label}<select value={v[i]} onChange={e=>change(i,+e.target.value)}>{c.choices.map((name,j)=><option key={name} value={j}>{name}</option>)}</select></>:
        <><span>{c.label} <b>{n(v[i])}</b></span><input type="range" min={c.min} max={c.max} step={c.step} value={v[i]} onChange={e=>change(i,+e.target.value)}/></>}</label>)}
      <button className="btn btn-secondary" onClick={()=>{save(v.slice());run(false);}}>Bu ölçümü sabitle</button>
    </aside>
    <section className="em-investigation"><div><span>Karşılaştırmalı deney</span><h3>{ex.title}</h3><p>{ex.prompt}</p></div>
      <div className="em-pair"><button className="btn btn-secondary" onClick={()=>load(ex.mode,ex.a,ex.a)}>A · {display(control,ex.a[adjusted])}</button>
        <button className="btn btn-primary" onClick={()=>load(ex.mode,ex.b,ex.a,true)}>B · {display(control,ex.b[adjusted])}</button></div>
      <fieldset className="em-prediction"><legend>B’yi ölçmeden önce tahminin</legend>
        {choices.slice(0,2).map((label,i)=><label key={label}><input type="radio" name="em-prediction" checked={prediction===i}
          onChange={()=>{predict(i);load(ex.mode,ex.a,ex.a);}}/>{label}</label>)}</fieldset>
      <small>Değişen koşul · {control.label}</small>{ran && <p role="status" className="em-finding">{prediction!=null && <strong>{prediction===choices[2]?'Tahminin ölçümle uyumlu. ':'İki ölçümü karşılaştır. '}</strong>}{ex.reason}</p>}</section>
    <Graph key={mode} model={model} v={v} saved={saved} out={out} setOut={setOut} axis={axis} setAxis={setAxis} change={change} flux={flux} fraction={cursor} seek={seek}/>
    <section className="em-panel em-readings"><header><h3>Ölçüm bankosu</h3>{saved && <button className="btn btn-secondary" onClick={()=>{save(null);run(false);}}>Referansı kaldır</button>}</header>
      {saved && <p className="em-reference">Sabitlenen koşullar · {model.controls.map((c,i)=>c.label+' '+display(c,saved[i])).join(' · ')}</p>}
      <dl>{result.map(([k,val],i)=><div key={k}><dt>{k}</dt><dd>{n(val)}</dd>{prior && <dd className="em-reference">Önce · {n(prior[i][1])}{typeof val==='number' && typeof prior[i][1]==='number' && '　Δ '+n(val-prior[i][1])}</dd>}</div>)}</dl>
    </section></div>
    {id==='02.03' && <p><Link to="/interaktif-ogrenme/fizik/elektrik">Anahtar, lamba ve dirençlerle kendi devreni kur →</Link></p>}
    <footer><a href={topic.source} target="_blank" rel="noreferrer">Konu kaynağı · {topic.exam}</a> · <Link to={'?'+new URLSearchParams({konu:topic.id,bolum:'defter'})}>Deney defterini aç</Link></footer></>;
}
export default function ElectricLab({story,topic,index}) {
  const [,setParams]=useSearchParams();
  return <section className="em-lab"><div className="em-top"><div><span>{topic.exam} · {story.group}</span><h1>{topic.title}</h1></div>
    <label>Konu seç<select value={topic.id} onChange={e=>setParams({konu:e.target.value})}>{story.topics.map(t=><option key={t.id} value={t.id}>{t.exam} · {t.title}</option>)}</select></label></div>
    <Bench key={topic.id} story={story} topic={topic} index={index}/></section>;
}
