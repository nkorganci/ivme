import { useState } from 'react';
import Plot from '../kit/Plot.jsx';

const arrow=(from,to,color)=>({type:'arrow',from,to,color});
const line=(from,to,color)=>({type:'segment',from,to,color});
const rad=Math.PI/180;

function construction(id,mode,[a,b,c]) {
  if(id==='01.02' && mode===0) return {
    prompt:'İki okun bileşkesinin uç noktasını yerleştir.', x:[-10,10], y:[-10,10],
    target:[a,b], items:[arrow([0,0],[a,0],'blue'),arrow([a,0],[a,b],'green')], start:[0,0],
  };
  if(id==='01.03' && mode===1) return {
    prompt:'Sandığın net kuvvet okunun ucunu yerleştir (N). Düşey dengede olduğunu kullan.',
    x:[-10,16],y:[-8,8],target:[a*Math.cos(Math.PI/6)-4,0],start:[0,0],
    items:[arrow([0,0],[a*Math.cos(Math.PI/6),a/2],'blue'),arrow([0,0],[-4,0],'red')],
  };
  if(id==='03.02' && mode===0) {
    const lens=a<2,flat=a===4,f=(a===0||a===2)?c:-c;
    if(!flat && b===f)return null;
    const image=flat?-b:b*f/(b-f);
    const x=(lens?1:-1)*image, y=-3*image/b;
    const span=Math.max(12,b+2,Math.abs(x)+2);
    return {prompt:'İki ışının veya geri uzantılarının kesiştiği görüntü tepesini işaretle (cm).',
      x:[-span,span],y:[-Math.max(8,Math.abs(y)+2),Math.max(8,Math.abs(y)+2)], target:[x,y],start:[0,3],
      items:[arrow([-b,0],[-b,3],'green'),line([0,-7],[0,7],'black'),line([-b,3],[0,3],'blue'),line([-b,3],[0,0],'red')]};
  }
  if(id==='03.03' && mode===0){
    const ratio=Math.sin(b*rad)*(a===0?2/3:1.5);
    if(ratio>1)return null;
    return {prompt:'Kırılan ışının yönünü seç. Ucunu merkezden 5 birim uzağa yerleştir.',x:[-6,6],y:[-6,6],target:[5*ratio,-5*Math.sqrt(1-ratio*ratio)],start:[0,0],
      items:[arrow([-5*Math.sin(b*rad),5*Math.cos(b*rad)],[0,0],'blue'),{type:'vline',x:0}]};
  }
  if(id==='01.09')return {prompt:'Virajın sağ ucundaki aracın ivme yönünü göster. Oku 3 birim uzunluğunda çiz.',x:[-4,4],y:[-4,4],start:[3,0],target:[0,0],
    items:[{type:'circle',cx:0,cy:0,r:3,color:'navy'},arrow([3,0],[3,2],'blue')]};
  return null;
}

function Drawing({ spec }) {
  const [tip,setTip]=useState([spec.start[0],spec.start[1]]);
  const [checked,check]=useState(false);
  const move=(i,n)=>{setTip(tip.map((v,j)=>i===j?n:v));check(false);};
  return <details><summary>Çizerek dene</summary><p>{spec.prompt}</p>
    {['x','y'].map((label,i)=><label key={label}>{label} · {tip[i]}
      <input type="range" min={spec[label][0]} max={spec[label][1]} step="0.1" value={tip[i]} onChange={e=>move(i,Number(e.target.value))}/></label>)}
    <Plot x={spec.x} y={spec.y} height={255} ariaLabel="Öğrenci çizimi" xLabel="x" yLabel="y"
      items={[...spec.items,arrow(spec.start,tip,'green'),...(checked?[{type:'point',x:spec.target[0],y:spec.target[1],r:4,color:'red'}]:[])]}/>
    <button type="button" className="btn btn-secondary" onClick={()=>check(true)}>Çizimimi kontrol et</button>
    {checked && <p role="status">{Math.hypot(tip[0]-spec.target[0],tip[1]-spec.target[1])<0.3?'Hedefi buldun.':'Kırmızı noktayla karşılaştır.'} Beklenen uç ({spec.target.map(n=>Number(n.toFixed(1))).join(', ')}).</p>}
  </details>;
}

export default function Construction({ story,mode,values }) {
  const spec=construction(story,mode,values);
  return spec && <Drawing key={values.join('/')} spec={spec}/>;
}
