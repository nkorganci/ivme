import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { modesOf } from './models.js';
import { opticsTrials } from './opticTrials.js';
import OpticScene, { opticNumber as fmt } from './OpticScene.jsx';
import { criticalAngle, imageBench, lightFraction, shadowEdges, refractedAngle } from './opticGeometry.js';
import Plot from '../kit/Plot.jsx';
import './emLab.css';
import './opticLab.css';

const principles={
  '03.01':['E = I cos θ / r²','Benzer üçgenler'],
  '03.02':['1/f = 1/u + 1/v','Işınların kesişimi'],
  '03.03':['n₁ sin i = n₂ sin r','δₘᵢₙ = 2i − A','Toplamsal renk karışımı','d′ = d / n'],
};
const display=(c,x)=>c.choices?.[x]??fmt(x);

function Profile({id,mode,v,change}){
  let xs,ys,domain,xlabel,ylabel,selected,set,cursor;
  if(id==='03.01' && mode===1){
    const half=shadowEdges(...v).outer*.65;
    domain=[-half,half];xs=Array.from({length:161},(_,i)=>half*(i/80-1));ys=x=>100*lightFraction(x,...v);
    xlabel='Merkeze göre konum (cm)';ylabel='Görülen kaynak yüzdesi';
  }else if(id==='03.01'){
    domain=[1,8];xs=Array.from({length:71},(_,i)=>1+i/10);ys=x=>100*Math.cos(v[1]*Math.PI/180)/x**2;
    xlabel='Uzaklık (m)';ylabel='Aydınlanma (lx)';selected=v[0];set=x=>change(0,x);
  }else if(id==='03.03' && mode===0){
    domain=[0,80];xs=Array.from({length:81},(_,i)=>i);
    if(v[0])xs=[...xs.filter(x=>x<criticalAngle),criticalAngle];
    ys=x=>refractedAngle(v[0],x);xlabel='Geliş açısı (°)';ylabel='Kırılma açısı (°)';selected=v[1];set=x=>change(1,x);
  }else return null;
  const points=xs.map(x=>[x,ys(x)]),items=[{type:'poly',points,color:'blue'}];
  if(selected!=null){cursor=ys(selected);items.push({type:'vline',x:selected,color:'navy'});if(cursor!=null)items.push({type:'point',x:selected,y:cursor,r:5,color:'red'});}
  return <section className="em-panel em-chart"><header><h3>{ylabel}</h3></header><Plot x={domain} y={[0,Math.max(1,...points.map(p=>p[1]))*1.08]} items={items} height={195} xLabel={xlabel} ariaLabel={ylabel+' grafiği'} onClick={set}/>
    <small>{set?'Grafikte bir konum seçerek ölçümü tekrarla.':'%0 tam gölge, %100 tam aydınlıktır. Ara değerlerde kaynağın yalnız bir bölümü görünür.'}</small></section>;
}

function Bench({story,topic,index}){
  const id=story.id,modes=modesOf(id),ex=opticsTrials[id][index];
  const [mode,setMode]=useState(ex.mode),[v,values]=useState(ex.a),[saved,save]=useState(null);
  const [prediction,predict]=useState(null),[ran,run]=useState(false),[guides,guide]=useState(true),[extensions,extend]=useState(true);
  const model=modes[mode],result=model.measure(...v),prior=saved && model.measure(...saved);
  const imaging=id==='03.02',boundary=id==='03.03' && mode===0,depth=id==='03.03' && mode===3;
  const adjusted=ex.a.findIndex((x,i)=>x!==ex.b[i]),control=modes[ex.mode].controls[adjusted];
  function load(i,args,reference=null,reveal=false){setMode(i);values(args.slice());save(reference);run(reveal);}
  function change(i,x){
    const c=model.controls[i],lo=c.min??0,hi=c.max??(c.choices.length-1),step=c.step??1;
    const value=Math.min(hi,Math.max(lo,lo+Math.round((x-lo)/step)*step));
    values(old=>old.map((a,j)=>i===j?value:a));run(false);
  }
  const guideLabel=imaging?'İkinci özel ışın':boundary || (id==='03.03' && mode===1)?'Yüzey normali':id==='03.01' && mode===1?'Sınır ışınları':null;
  const lens=imaging && mode===0 && v[0]!==4;
  const actualImage=imaging && mode===0?imageBench(...v):null;
  const readings=actualImage?[...result,['Boy oranı |h′/h|',actualImage.m==null?'—':Math.abs(actualImage.m)]]:result;
  const oldImage=actualImage && saved?imageBench(...saved):null;
  return <><div className="em-grid">
    <section className="em-panel em-stage"><header><div><span>Optik deney masası</span><h2>{model.title}</h2></div><b>{principles[id][mode]}</b></header>
      <OpticScene {...{id,mode,v,model,result,change,guides,extensions}}/>
      <div className="em-layers">{guideLabel && <label><input type="checkbox" checked={guides} onChange={e=>guide(e.target.checked)}/>{guideLabel}</label>}
        {(imaging || depth) && <label><input type="checkbox" checked={extensions} onChange={e=>extend(e.target.checked)}/>Geri uzantılar</label>}</div>
      <p className="em-condition">{model.condition}</p></section>
    <aside className="em-panel em-settings"><h3>Deney ayarları</h3><label>Düzenek<select value={mode} onChange={e=>{const i=+e.target.value;load(i,modes[i].controls.map(c=>c.initial));}}>{modes.map((m,i)=><option key={m.title} value={i}>{m.title}</option>)}</select></label>
      {model.controls.map((c,i)=><label key={c.label}><span>{c.label} {!c.choices && <b>{fmt(v[i])}</b>}</span>{c.choices?<select value={v[i]} onChange={e=>change(i,+e.target.value)}>{c.choices.map((s,j)=><option value={j} key={s}>{s}</option>)}</select>:
      <input type="range" aria-label={c.label} min={c.min} max={c.max} step={c.step} disabled={imaging && mode===0 && v[0]===4 && i===2} value={v[i]} onChange={e=>change(i,+e.target.value)}/>}</label>)}
      {lens && <div className="em-pair"><button className="btn btn-secondary" onClick={()=>change(1,v[2])}>u = f</button><button className="btn btn-secondary" onClick={()=>change(1,2*v[2])}>u = 2f</button></div>}
      {boundary && <button className="btn btn-secondary" onClick={()=>load(0,[1,criticalAngle])}>Camdan havaya · sınır açısını kur</button>}
      <button className="btn btn-secondary" onClick={()=>save(v.slice())}>Bu ölçümü sabitle</button></aside>
    <section className="em-investigation"><div><span>Karşılaştırmalı deney</span><h3>{ex.title}</h3><p>{ex.question}</p></div>
      <div className="em-pair"><button className="btn btn-secondary" onClick={()=>load(ex.mode,ex.a,ex.a)}>A · {display(control,ex.a[adjusted])}</button>
      <button className="btn btn-primary" onClick={()=>load(ex.mode,ex.b,ex.a,true)}>B · {display(control,ex.b[adjusted])}</button></div>
      <fieldset className="em-prediction"><legend>B’yi ölçmeden önce tahminin</legend>{ex.choices.map((s,i)=><label key={s}><input type="radio" name="opt-prediction" checked={prediction===i} onChange={()=>{predict(i);load(ex.mode,ex.a,ex.a);}}/>{s}</label>)}</fieldset>
      <small>Değişen koşul · {control.label}</small>{ran && <p className="em-finding" role="status"><strong>{prediction===null?'Ölçüm sonucu. ':prediction===ex.correct?'Tahminin ölçümle uyumlu. ':'İki ölçümü karşılaştır. '}</strong>{ex.explanation}</p>}</section>
    <section className="em-panel em-readings"><header><h3>Ölçüm bankosu</h3>{saved && <button className="btn btn-secondary" onClick={()=>save(null)}>Referansı kaldır</button>}</header>
      {saved && <p className="em-reference">{model.controls.map((c,i)=>c.label+' '+display(c,saved[i])).join(' · ')}</p>}
      <dl>{readings.map(([label,val],i)=>{const before=prior?.[i]?.[1]??(oldImage?.m!=null?Math.abs(oldImage.m):'—');return <div key={label}><dt>{label}</dt><dd>{fmt(val)}</dd>{saved && <dd className="em-reference">Önce · {fmt(before)}{Number.isFinite(val) && Number.isFinite(before) && '　Δ '+fmt(val-before)}</dd>}</div>;})}</dl></section>
    <Profile {...{id,mode,v,change}}/></div>
    <footer><a href={topic.source} target="_blank" rel="noreferrer">Konu kaynağı · {topic.exam}</a> · <Link to={'?'+new URLSearchParams({konu:topic.id,bolum:'defter'})}>Deney defterini aç</Link></footer></>;
}
export default function OpticsLab({story,topic,index}){
  const [,setParams]=useSearchParams();
  return <section className="em-lab"><div className="em-top"><div><span>{topic.exam} · Optik</span><h1>{topic.title}</h1></div><label>Konu seç<select value={topic.id} onChange={e=>setParams({konu:e.target.value})}>{story.topics.map(t=><option key={t.id} value={t.id}>{t.exam} · {t.title}</option>)}</select></label></div><Bench key={topic.id} {...{story,topic,index}}/></section>;
}
