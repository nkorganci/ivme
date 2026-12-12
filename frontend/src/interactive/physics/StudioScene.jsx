import { useId } from 'react';
import { orbitalPosition } from './mechanics.js';
import { apparatus } from './MechanicsScene.jsx';
import { PhysicalScene } from './Scenes.jsx';

const navy='var(--navy)', blue='var(--pen-blue)', red='var(--pen-red)', green='var(--pen-green)';
const fmt=x=>Number(x.toFixed(2)).toLocaleString('tr-TR');
function Vector({x,y,end,color,title}) {
  const d=end-x, h=Math.min(7,Math.abs(d));
  if(Math.abs(d)<.01) return null;
  return <g><path d={`M${x} ${y}H${end}`} stroke={color} strokeWidth="3"/>
    <path d={`M${end} ${y}l${-Math.sign(d)*h} -4v8Z`} fill={color}/>
    <text x={(x+end)/2} y={y-7} textAnchor="middle" fill={color}>{title}</text></g>;
}
function Oscillator({values,result,guides}) {
  const [amp]=values;
  const [x,v,acc]=result.map(r=>r[1]);
  const center=241,scale=12,pos=center+x*scale;
  const coil=Array.from({length:41},(_,i)=>[40+(pos-22-40)*i/40,101+(i===0||i===40?0:i%2?8:-8)].join(','));
  return <g>
    <rect x="19" y="89" width="21" height="42" rx="3" fill={navy}/>
    <path d="M21 129H454v7H21z" fill={navy}/>
    <polyline points={coil.join(' ')} fill="none" stroke={blue} strokeWidth="2.8" strokeLinejoin="round"/>
    {guides && [-amp,0,amp].map((p,i)=><g key={i}><path d={`M${center+p*scale} 46v95`} stroke={i===1?navy:blue} strokeDasharray="4 3" opacity=".6"/>
      <text x={center+p*scale} y={i===1?164:148} textAnchor="middle" fill={navy}>{['−A','Denge','+A'][i]}</text></g>)}
    <g transform={`translate(${pos} 100)`}><path d="M-21 -12h33l8 6v26h-41Z" fill={blue} stroke={navy}/>
      <path d="M-20 -11h32l7 6h-32z" fill="white" opacity=".4"/><text x="0" y="12" fill="white" textAnchor="middle">m</text>
      {[-13,12].map(k=><circle key={k} cx={k} cy="24" r="4" fill={navy}/>)}</g>
    {guides && <><Vector x={pos} y={42} end={pos+v*3} color={blue} title="v"/>
      <Vector x={pos} y={70} end={pos+acc*1.8} color={red} title="a"/></>}
  </g>;
}
function Lever({values,result}) {
  const [forceArm,loadArm]=values, pivot=230, left=pivot-loadArm*8,right=pivot+forceArm*8;
  return <g><path d={`M${left-10} 92H${right+10}v7H${left-10}Z`} fill={navy}/>
    <path d="M230 99l-17 26h34z" fill={green}/><circle cx={pivot} cy="96" r="4" fill="white"/>
    <path d={`M${left} 96v16`} stroke={navy}/><rect x={left-17} y="111" width="34" height="22" rx="3" fill={red}/>
    <text x={left} y="127" textAnchor="middle" fill="white">60 N</text>
    <path d={`M${right} 42v46m-5 -8l5 8 5 -8`} fill="none" stroke={blue} strokeWidth="3"/>
    <text x={right} y="33" textAnchor="middle" fill={blue}>{fmt(result[0][1])} N</text>
    <text x={pivot-45} y="153" textAnchor="end">{loadArm} cm</text><text x={pivot+45} y="153">{forceArm} cm</text></g>;
}
function Machine({values}) {
  const [kind,input,out]=values;
  const ratio=out/input;
  if(kind===0) {
    const length=130, height=length*ratio, run=length*Math.sqrt(1-ratio**2);
    return <g><path d={`M115 145h${run}v-${height}Z`} fill="var(--line)" stroke={navy}/>
      <circle cx={115+run/2} cy={137-height/2} r="8" fill={blue}/><text x="300" y="68">Eğim boyunca {input} cm</text>
      <text x="300" y="94">Dik yükselme {out} cm</text><text x="300" y="120">h/s = {fmt(ratio)}</text></g>;
  }
  if(kind===1) {
    const pitch=6+out,arm=25+input*.5;
    return <g><rect x="186" y="38" width="38" height="100" rx="6" fill="var(--line)" stroke={navy}/>
      {Array.from({length:Math.floor(86/pitch)},(_,i)=><path key={i} d={`M182 ${55+i*pitch}l46 -11`} stroke={blue} strokeWidth="4"/>)}
      <path d={`M${205-arm} 38h${2*arm}`} stroke={navy} strokeWidth="7"/><circle cx={205+arm} cy="38" r="6" fill={green}/>
      <text x="278" y="87">Vida adımı · {out} cm</text><text x="80" y="159">Kol ucunun bir turdaki yolu · {input} cm</text></g>;
  }
  const outer=59,inner=outer*ratio;
  return <g><circle cx="182" cy="86" r={outer} fill="var(--tint)" stroke={blue} strokeWidth="4"/>
    <circle cx="182" cy="86" r={inner} fill="var(--line)" stroke={green} strokeWidth="2"/>
    <path d={`M182 86h${outer}M182 86v-${inner}`} stroke={navy} strokeWidth="2"/><circle cx="182" cy="86" r="3" fill={navy}/>
    <text x="282" y="63">Ortak eksen · aynı açı</text><text x="282" y="88" fill={blue}>Giriş yayı · {input} cm</text>
    <text x="282" y="112" fill={green}>Çıkış yayı · {out} cm</text></g>;
}
function DragPoint({x,y,label,onSlide}) {
  function update(e) {
    const svg=e.currentTarget.ownerSVGElement, p=svg.createSVGPoint();
    p.x=e.clientX;p.y=e.clientY;
    const local=p.matrixTransform(svg.getScreenCTM().inverse());onSlide(local.x,local.y);
  }
  return <g className="ms-handle" aria-label={label} onPointerDown={e=>{
    e.currentTarget.setPointerCapture(e.pointerId);update(e);
  }} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))update(e);}}>
    <title>{label}</title><circle cx={x} cy={y} r="13" fill="transparent"/>
    <circle cx={x} cy={y} r="5" fill="white" stroke={blue} strokeWidth="2"/>
    <circle cx={x} cy={y} r="2" fill={blue}/></g>;
}
function Pulley({ratio,time,force}) {
  const beam=83,span=108,loadY=119-47*time, left=beam+8;
  return <g><path d="M61 21h162" stroke={navy} strokeWidth="6"/>
    {Array.from({length:ratio},(_,i)=>{
      const x=left+(i+.5)*span/ratio;
      return <g key={i}><path d={`M${x} 25V${loadY}`} stroke={blue} strokeWidth="2"/>
        <circle cx={x} cy="27" r="3" fill={navy}/></g>;
    })}
    <rect x={beam} y={loadY} width={span+15} height="6" rx="2" fill={navy}/>
    <rect x={beam+34} y={loadY+8} width="52" height="23" rx="3" fill={blue}/><text x={beam+60} y={loadY+23} fill="white" textAnchor="middle">120 N</text>
    <text x="250" y="53">Taşıyan ip kolu · {ratio}</text><text x="250" y="77">Çekme kuvveti · {fmt(force)} N</text>
    <text x="250" y="102">Çekilen ip · {fmt(ratio*time)} m</text><text x="250" y="127">Yükselme · {fmt(time)} m</text></g>;
}
function Pendulums({values,result,time}) {
  const [length,mass]=values, [period,springPeriod]=result.map(r=>r[1]);
  const phase=2*Math.PI*time,angle=.16*Math.cos(phase/period);
  const size=50+length*13,px=118+size*Math.sin(angle),py=27+size*Math.cos(angle);
  const y=91+18*Math.cos(phase/springPeriod);
  const points=Array.from({length:27},(_,i)=>[335+(i===0||i===26?0:i%2?7:-7),28+(y-28)*i/26].join(','));
  return <g><path d="M66 24h104m113 0h104" stroke={navy} strokeWidth="5"/>
    <path d={`M118 28v${size+12}M335 30v99`} stroke={blue} strokeDasharray="3 4" opacity=".4"/>
    <path d={`M118 27L${px} ${py}`} stroke={navy} strokeWidth="2.5"/><circle cx={px} cy={py} r="9" fill={blue}/>
    <polyline points={points.join(' ')} stroke={green} strokeWidth="2.5" fill="none"/><rect x="319" y={y} width="32" height="21" rx="4" fill={green}/>
    <text x="118" y="158" textAnchor="middle">İpli · ℓ = {fmt(length)} m</text><text x="335" y="158" textAnchor="middle">Yaylı · m = {fmt(mass)} kg</text></g>;
}

function Orbit({values,period,time,trace}) {
  const [a,e]=values, rx=100+3*a,ry=rx*Math.sqrt(1-e*e);
  // A uniform pixel scale preserves the ellipse and the swept-area ratios.
  const unit=Math.min(1,66/ry), cx=192,cy=87, focus=cx+rx*unit*e;
  const at=phase=>{const [x,y]=orbitalPosition(rx,e,phase);return [focus+x*unit,cy-y*unit];};
  const fraction=time/period, [x,y]=at(fraction);
  const sector=(start,end)=>[[focus,cy],...Array.from({length:33},(_,i)=>at(start+(end-start)*i/32))].map(p=>p.join(',')).join(' ');
  const distance=Math.hypot(...orbitalPosition(a,e,fraction));
  return <g><ellipse cx={cx} cy={cy} rx={rx*unit} ry={ry*unit} stroke={navy} fill="none" strokeWidth="2"/>
    <polygon points={sector(fraction-1/12,fraction)} fill={blue} opacity=".28"/>
    <polygon points={sector(fraction+.5-1/12,fraction+.5)} fill={green} opacity=".28"/>
    {trace && Array.from({length:12},(_,i)=>{const [px,py]=at(i/12);return <circle key={i} cx={px} cy={py} r="2.6" fill={navy}/>;})}
    <path d={`M${focus} ${cy}L${x} ${y}`} stroke={red} strokeDasharray="3 2"/>
    <circle cx={focus} cy={cy} r="9" fill="var(--warn-soft)" stroke="var(--warn)"/><circle cx={focus} cy={cy} r="5" fill="var(--warn)"/>
    <circle cx={x} cy={y} r="6" fill={blue} stroke={navy}/><circle cx={x-1.5} cy={y-1.5} r="1.5" fill="white"/>
    <text x="324" y="51">Odaktan uzaklık</text><text x="324" y="68" fill={red}>{fmt(distance)} AB</text>
    <text x="324" y="99" fill={blue}>Mavi dilim · T/12</text><text x="324" y="119" fill={green}>Yeşil dilim · T/12</text>
    <text x="324" y="145">Alan oranı · 1</text></g>;
}
function Crate({force,result,time}) {
  const friction=result[0][1],acc=result[1][1],x=90+8*acc*time*time/2;
  return <g><path d="M16 119H461v9H16z" fill={navy}/>
    {Array.from({length:38},(_,i)=><path key={i} d={`M${16+i*12} 135l8 -7`} stroke={blue} opacity=".5"/>)}
    <rect x={x-20} y="81" width="40" height="36" rx="2" fill="var(--warn-soft)" stroke="var(--warn)" strokeWidth="2"/>
    <path d={`M${x-17} 84l34 30m0 -30l-34 30`} stroke="var(--warn)" strokeWidth="2"/>
    <Vector x={x+20} y={74} end={x+20+force*4} color={blue} title={force+' N'}/>
    <Vector x={x-20} y={100} end={x-20-friction*4} color={red} title={friction+' N'}/>
    <text x="23" y="24">2 kg · {acc?'Kayıyor':'Durgun'}</text><text x="282" y="31" fill={blue}>Çekme →</text>
    <text x="355" y="31" fill={red}>← Sürtünme</text><text x="286" y="156">Δx = {fmt(acc*time*time/2)} m</text></g>;
}
export default function StudioScene({story,mode,values,setValues,result,time,guides,trace,locked=false}) {
  const grid=useId().replace(/:/g,'');
  if(story==='01.02' && mode===0) return <div className="ms-vector"><PhysicalScene story={story} mode={mode} values={values} setValues={setValues}/></div>;
  const scene=apparatus(story,mode,values,result);
  let frame=scene?.frame(time);
  if(story==='01.12' && mode===0) frame=<Oscillator values={values} result={result} guides={guides}/>;
  if(story==='01.08' && mode===1) frame=<Lever values={values} result={result}/>;
  if(story==='01.08' && mode===2) frame=<Machine values={values}/>;
  if(story==='01.11') frame=<Orbit values={values} period={result[0][1]} time={time} trace={trace}/>;
  if(story==='01.03' && mode===0) frame=<Crate force={values[0]} result={result} time={time}/>;
  if(story==='01.08' && mode===0) frame=<Pulley ratio={values[0]} time={time} force={result[0][1]}/>;
  if(story==='01.12' && mode===1) frame=<Pendulums values={values} result={result} time={time}/>;
  const snap=(v,min,max,step=1)=>Math.min(max,Math.max(min,Math.round(v/step)*step));
  const change=(i,v)=>setValues(values.map((old,j)=>j===i?v:old));
  let handles=[];
  if(story==='01.12' && mode===0) {
    handles=[[241+12*result[0][1],104,'Cismi sürükle; çevrimdeki konumu seç',x=>{
      const phase=Math.acos(snap((x-241)/(12*values[0]),-1,1,.001))/(2*Math.PI);
      change(1,100*(values[1]>50?1-phase:phase));
    }]];
  }
  if(story==='01.05' && mode===0) handles=[[300-53*values[0],126-19*values[0],'Cismi rampada taşı',x=>change(0,snap((300-x)/53,0,5,.5))]];
  if(story==='01.07' && [0,3].includes(mode)) handles=[0,1].map(i=>[238+42*values[i],i===0?46:61,'Yük '+(i+1)+' konumu',x=>change(i,snap((x-238)/42,mode===0?-4:-3,mode===0?4:3,mode===0?1:.25))]);
  if(story==='01.08' && mode===1) handles=[[230+values[0]*8,90,'Kuvvet kolunu sürükle',x=>change(0,snap((x-230)/8,1,20))],[230-values[1]*8,108,'Yük kolunu sürükle',x=>change(1,snap((230-x)/8,1,20))]];
  return <><svg className="ms-diagram" viewBox="0 0 480 172" role="img" aria-label={scene?.caption || 'Makinede giriş, yük ve kuvvet kolu'}>
    <defs><pattern id={grid} width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="var(--line)"/></pattern></defs>
    <rect width="480" height="172" fill={`url(#${grid})`}/>
    {trace && !['01.11','01.12'].includes(story) && !(story==='01.03' && mode===0) && !(story==='01.08' && mode===0) && scene?.duration>0 && [1,2,3].map(k=><g key={k} className="ms-ghost" opacity=".1">{scene.frame(time*k/4)}</g>)}
    {frame}
    {!locked && handles.map(([x,y,label,onSlide])=><DragPoint key={label} {...{x,y,label,onSlide}}/>)}
  </svg>{handles.length>0 && !locked && <div className="ms-drag-note">Halkalı tutamacı sürükleyerek düzeneği değiştir.</div>}</>;
}
