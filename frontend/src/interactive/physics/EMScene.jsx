import { useId, useState } from 'react';
import { dipoleVector, equipotentials, probeMap } from './emFields.js';
import { circuitReading, fluxReading, formatEM as n, radians, scopeReading } from './emReadings.js';

const ink='var(--navy)',red='var(--pen-red)',blue='var(--pen-blue)',green='var(--pen-green)',gold='var(--warn)';
function Wire({d,color=ink,dash,width=3}) {return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round"/>;}
function Label({x,y,children,color=ink,anchor='middle'}) {return <text x={x} y={y} textAnchor={anchor} fill={color}>{children}</text>;}
function Arrow({x,y,dx,dy,color=blue}) {
  const length=Math.hypot(dx,dy);
  if(length<.1)return <circle cx={x} cy={y} r="2" fill={color}/>;
  const h=Math.min(8,length);
  return <g transform={`translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})`}><Wire d={`M0 0H${length-h/2}`} color={color}/>
    <path d={`M${length} 0l${-h} -4v8Z`} fill={color}/></g>;
}
function Charge({x,y,positive,r=8}) {return <g><circle cx={x} cy={y} r={r} fill={positive?red:blue}/><path d={`M${x-r*.52} ${y}h${r*1.04}`+(positive?`M${x} ${y-r*.52}v${r*1.04}`:'')} stroke="white" strokeWidth="2"/></g>;}
function Stand({x}) {return <g><Wire d={`M${x} 132v27m-19 0h38`} width={5}/><circle cx={x} cy="94" r="40" fill="var(--surface)" stroke={ink} strokeWidth="2.5"/></g>;}
function RingCharges({x,count,positive,start=0,arc=360,r=32}) {
  return Array.from({length:count},(_,i)=>{const angle=radians(start+arc*(i+.5)/count);return <Charge key={i} x={x+r*Math.cos(angle)} y={94+r*Math.sin(angle)} positive={positive} r={6}/>;});
}
function Handle({x,y,label,move}) {
  function update(e){const svg=e.currentTarget.ownerSVGElement,p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const local=p.matrixTransform(svg.getScreenCTM().inverse());move(local.x,local.y);}
  return <g className="em-handle" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);update(e);}}
    onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))update(e);}}><title>{label}</title>
    <circle cx={x} cy={y} r="17" fill="transparent"/><circle cx={x} cy={y} r="7" fill="white" stroke={ink} strokeWidth="3"/><circle cx={x} cy={y} r="2" fill={ink}/></g>;
}
function SceneButton({x,y,label,activate,children}) {
  return <g transform={`translate(${x} ${y})`} role="button" tabIndex="0" aria-label={label}
    className="em-scene-button" onClick={activate} onKeyDown={e=>{
      if(e.key==='Enter' || e.key===' '){e.preventDefault();activate();}
    }}><title>{label}</title>{children}</g>;
}
function Electrostatic({mode,v:[a,b]}) {
  if(mode===1)return <><Stand x={240}/><RingCharges x={240} count={6} positive={false} start={a?-42:0} arc={a?84:360}/><Label x={240} y={188}>{a?'Yalıtkan · yük yerel kalır':'İletken · dış yüzeye yayılır'}</Label></>;
  const rubbing=mode===2;
  return <><Stand x={132}/><Stand x={344}/><Label x={132} y={37}>A</Label><Label x={344} y={37}>B</Label>
    <RingCharges x={132} positive={rubbing} count={rubbing?a:b===1?a/2:a}/>
    {rubbing || b===1?<RingCharges x={344} count={rubbing?a:a/2} positive={false}/>:b===0?<><RingCharges x={344} count={3} start={115} arc={130} positive/><RingCharges x={344} count={3} start={-65} arc={130} positive={false}/></>:<RingCharges x={344} count={3} positive/>}
    {rubbing && a>0 && <Arrow x={202} y={94} dx={70} dy={0}/>}
    <Label x={240} y={188}>{rubbing?'Elektron aktarımı · A → B':b===0?'B kutuplanır · net yük sıfır':b===1?'Temastan sonra küreler ayrılmıştır':'Toprak kesilip A uzaklaştırıldığında B pozitif kalır'}</Label></>;
}
function DirectionMap({dipole=false}) {
  const field=[];
  for(let x=30;x<468;x+=35)for(let y=22;y<171;y+=31){
    if(dipole && Math.abs(x-235)<56 && Math.abs(y-98)<26)continue;
    if(!dipole && [58,418].some(cx=>Math.hypot(x-cx,y-108)<23))continue;
    const probe=dipole?null:probeMap(x,y);
    const [ex,ey]=dipole?dipoleVector((x-235)/30,(98-y)/30):[probe.ex,probe.ey];
    const length=Math.hypot(ex,ey);
    if(length>1e-7)field.push(<Arrow key={x+'-'+y} x={x} y={y} dx={11*ex/length} dy={-11*ey/length} color={dipole?green:blue}/>);
  }
  return <g opacity=".45">{field}</g>;
}
function Field({mode,v:[a,b,c],result,change,map,contour}) {
  if(mode===0) {
    const x=58+36*a,[E,F]=result.map(r=>r[1]);
    return <>{map && <DirectionMap/>}{contour && <g>{equipotentials.map(({level,path})=><path key={level} d={path} fill="none" stroke={gold} strokeWidth="1.3" strokeDasharray="3 3"><title>{level} V</title></path>)}</g>}
      <Wire d="M58 110H418" dash="4 5" width={1}/>{[0,2,4,6,8,10].map(i=><g key={i}><Wire d={`M${58+i*36} 119v5`} width={1}/><Label x={58+i*36} y={143}>{i} m</Label></g>)}
      <Charge x={58} y={108} positive r={15}/><Charge x={418} y={108} positive r={15}/>
      <Arrow x={x} y={54} dx={Math.sign(E)*Math.min(90,Math.sqrt(Math.abs(E)))} dy={0}/><Label x={x} y={42} color={blue}>E · {n(E)} N/C</Label>
      <Arrow x={x} y={83} dx={Math.sign(F)*Math.min(80,18*Math.sqrt(Math.abs(F)))} dy={0} color={green}/>
      <Handle x={x} y={108} label="Probu taşı" move={px=>change(0,(px-58)/36)}/><Label x={240} y={181}>Yeşil ok · deneme yüküne etkiyen kuvvet</Label></>;
  }
  if(mode===1){const x=240+43*a,y=145-20*b;return <>{[68,154,240,326,412].map(px=><Wire key={px} d={`M${px} 28v124`} dash="3 4" color={blue} width={1}/>)}
    <Arrow x={48} y={24} dx={64} dy={0}/><Label x={131} y={28}>E</Label><Wire d={`M240 145L${x} ${y}`} color={ink} dash="5 4"/>
    <Wire d={`M240 145V${y}H${x}`} color={green}/><Charge x={240} y={145} positive/><Handle x={x} y={y} label="Bitiş noktasını taşı" move={(px,py)=>change([0,1],[(px-240)/43,(145-py)/20])}/>
    <Label x={240} y={184}>Kesikli ve yeşil yol · aynı uç noktalar</Label></>;}
  if(mode===2){const sign=b?-1:1;const point=t=>[50+28*4*t,100-2.5*sign*a*t*t/2];const [px,py]=point(c);
    return <><Wire d="M40 19H445M40 180H445" width={5}/>{[110,210,310,410].map(x=><Arrow key={x} x={x} y={143} dx={0} dy={-a*13} color={green}/>)}
    <polyline points={Array.from({length:50},(_,i)=>point(c*i/49).join(',')).join(' ')} fill="none" stroke={blue} strokeWidth="3"/>
    <Charge x={px} y={py} positive={!b} r={10}/><Label x={145} y={42}>Üst levha {a?'−':'·'}</Label><Label x={140} y={169}>Alt levha {a?'+':'·'}</Label></>;}
  const left=130,right=left+36*a,sign=b?-1:1,len=8+result[0][1]*1.1;
  return <><Charge x={left} y={94} positive r={20}/><Charge x={right} y={94} positive={!b} r={20}/>
    <Arrow x={left} y={62} dx={-sign*len} dy={0}/><Arrow x={right} y={62} dx={sign*len} dy={0} color={green}/>
    <Wire d={`M${left} 134H${right}`} dash="4 3"/><Label x={(left+right)/2} y={155}>{a} m</Label>
    <Handle x={right} y={125} label="Yük aralığını değiştir" move={x=>change(0,(x-left)/36)}/></>;
}
function Battery({x,y}) {return <g transform={`translate(${x} ${y})`}><Wire d="M-8 -18v36M7 -10v20" width={4}/><Label x={-15} y={-18} color={red}>+</Label></g>;}
function Lamp({x,y,p,name}) {return <g><circle cx={x} cy={y} r={17+Math.min(13,p)} fill="var(--warn)" opacity={.12+.55*p/(p+4)}/>
  <circle cx={x} cy={y} r="14" fill="var(--warn-soft)" stroke={ink} strokeWidth="2"/><Wire d={`M${x-9} ${y-9}l18 18m0 -18l-18 18`} width={2}/><Label x={x} y={y-25}>{name}</Label></g>;}
function Circuit({mode,v:[a,b,c,d],result}) {
  const [probe,setProbe]=useState('K');
  if(mode===1)return <><Wire d="M82 65V145H395V65H280M194 65H82"/><Battery x={202} y={65}/><Wire d="M209 65H280"/>
    <rect x="134" y={145-d*2.5} width={22*c} height={5*d} rx="2" fill="var(--warn-soft)" stroke={gold}/><Label x={240} y={32}>{a} pil · {b?'paralel':'seri'} · {n(result[0][1])} V</Label><Label x={240} y={185}>Tel · ℓ = {c} m · A = {d} mm²</Label></>;
  const {p1,p2,i1,i2}=circuitReading([a,b,c],result);
  return <><Wire d={c?'M72 94V58H403V154H72V94M72 105H403':'M72 94V58H403V154H72V94'}/>
    <rect x="169" y="141" width="30" height="27" fill="var(--surface)"/><Battery x={183} y={154}/>
    {[['K',c?250:167,58,p1,a],['L',c?250:324,c?105:58,p2,b]].map(([name,x,y,power,resistance])=>
      <SceneButton key={name} x={x} y={y} label={name+' lambasını ölç'} activate={()=>setProbe(name)}>
        <Lamp x={0} y={0} p={power} name={name+' · '+resistance+' Ω'}/>
        {probe===name && <circle r="21" fill="none" stroke={green} strokeWidth="2" strokeDasharray="3 3"/>}</SceneButton>)}
    <Label x={95} y={185}>6 V</Label><Label x={302} y={185}>{probe} probu · {n(probe==='K'?i1:i2)} A · {n(probe==='K'?p1:p2)} W</Label></>;
}
function Capacitor({v:[a,d,e,k],result,change}) {
  const left=174,right=left+32*d,top=96-(37+6*a),height=2*(37+6*a);
  return <><rect x={left} y={top} width={right-left} height={height} fill="var(--line)" opacity={.15+.12*e}/>
    {[0,.25,.5,.75,1].map(f=><g key={f}><Label x={left-12} y={top+5+(height-6)*f} color={red}>+</Label><Label x={right+12} y={top+5+(height-6)*f} color={blue}>−</Label></g>)}
    <Wire d={`M${left} ${top}v${height}`} color={red} width={6}/><Wire d={`M${right} ${top}v${height}`} color={blue} width={6}/>
    <Wire d={`M${left} 96H89V27H155m26 0h13M210 27H394V96H${right}`} width={2}/><Battery x={202} y={27}/><SceneButton x={155} y={27} label="Pil bağlantısını değiştir" activate={()=>change(3,k?0:1)}><rect x="-6" y="-18" width="36" height="29" fill="transparent"/><Wire d={k?'M0 0l22 -14':'M0 0h26'} color={green}/><circle r="3" fill={green}/></SceneButton>
    <Handle x={right} y={96} label="Sağ levhayı taşı" move={x=>change(1,(x-left)/32)}/>
    <Label x={75} y={124} color={red}>+{n(result[1][1])} µC</Label>
    <Label x={409} y={124} color={blue}>−{n(result[1][1])} µC</Label><Label x={238} y={188}>{k?'Q sabit':'V sabit'}　·　C = {n(result[0][1])} µF　·　εᵣ = {e}</Label></>;
}
function Magnet({x=235,y=98}) {return <g transform={`translate(${x} ${y})`}><rect x="-43" y="-14" width="43" height="28" rx="3" fill={blue}/><rect y="-14" width="43" height="28" rx="3" fill={red}/><Label x={-22} y={5} color="white">S</Label><Label x={22} y={5} color="white">N</Label></g>;}
function Needle({x,y,angle}) {return <g transform={`translate(${x} ${y}) rotate(${angle})`}><circle r="17" fill="var(--surface)" stroke={ink}/><path d="M15 0L0 -4v8Z" fill={red}/><path d="M-15 0L0 -4v8Z" fill={blue}/><circle r="2" fill={ink}/></g>;}
function Magnetic({mode,v:[a,b,c],result,change,fraction,map}) {
  if(mode===4){const t=radians(a),r=48+4*b,x=235+r*Math.cos(t),y=98-r*Math.sin(t);
    return <>{map && <DirectionMap dipole/>}<circle cx="235" cy="98" r={r} fill="none" stroke="var(--line)" strokeDasharray="4 4"/><Magnet/>
      <Needle x={x} y={y} angle={-result[2][1]}/><Handle x={x} y={y+19} label="Pusulayı yörüngede gezdir" move={(px,py)=>change(0,(Math.atan2(117-py,px-235)*180/Math.PI+360)%360)}/><Label x={240} y={191}>Kırmızı uç · yerel manyetik alan yönü</Label></>;}
  if(mode===1)return <>{a===0?<Magnet x={188}/>:<><circle cx="183" cy="98" r="26" fill="var(--tint)" stroke={ink}/><Label x={183} y={103}>{a===1?'⊙':'⊗'}</Label></>}
    <Needle x={310} y={98} angle={a===0?0:a===1?-90:90}/><Label x={240} y={166}>{['Kuzey kutbunun önü','Akım sayfadan dışarı ⊙','Akım sayfaya içeri ⊗'][a]}</Label></>;
  if(mode===0){const sign=a?-1:1,r=6*b,t=fraction*2*Math.PI;
    if(c)return <><circle cx="240" cy="92" r="45" fill="var(--tint)" stroke={ink}/><Label x={240} y={99}>⊙</Label><Label x={240} y={167}>v ∥ B · hız sayfa düzlemine dik · F = 0</Label></>;
    const cy=100,px=218+r*Math.sin(t),py=cy-sign*r*Math.cos(t);
    return <>{[110,156,310,356].map(x=><g key={x}>{[45,92,139].map(y=><Label key={y} x={x} y={y} color={green}>⊙</Label>)}</g>)}<circle cx="218" cy={cy} r={r} stroke={ink} fill="none" strokeDasharray="4 3"/>
      <Arrow x={px} y={py} dx={29*Math.cos(t)} dy={sign*29*Math.sin(t)}/><Arrow x={px} y={py} dx={-20*Math.sin(t)} dy={sign*20*Math.cos(t)} color={red}/><Charge x={px} y={py} positive={!a}/><Label x={240} y={186}>Mavi · hız　 Kırmızı ok · merkeze yönelen kuvvet</Label></>;}
  if(mode===2){const angle=radians(c);return <>{[52,94,137].map(y=><Arrow key={y} x={65} y={y} dx={a*22} dy={0} color={green}/>)}
    <ellipse cx="257" cy="96" rx={8+49*Math.sin(angle)} ry="43" fill="var(--tint)" stroke={ink} strokeWidth="4"/>
    <Arrow x={257} y={96} dx={57*Math.cos(angle)} dy={-57*Math.sin(angle)}/><Label x={338} y={54}>Normal · {c}°</Label><Label x={240} y={181}>τ = {n(result[1][1])} N·m　·　I = {b} A</Label></>;}
  return <>{a===0?<Wire d="M230 34V151" width={7}/>:a===1?<ellipse cx="240" cy="91" rx="27" ry="55" stroke={ink} strokeWidth="5" fill="none"/>:
    Array.from({length:9},(_,i)=><ellipse key={i} cx={169+i*16} cy="92" rx="13" ry="38" fill="none" stroke={ink} strokeWidth="3"/>)}
    {a===0?<Label x={277} y={97}>{b>0?'⊗':b<0?'⊙':'B = 0'}</Label>:<Arrow x={240} y={93} dx={b*15} dy={0} color={green}/>}
    <Label x={240} y={177}>{['Düz tel · pozitif akım yukarı','Halka · eksen boyunca alan','Uzun bobin · iç alan'][a]}　·　{n(result[0][1])} µT</Label></>;
}
function Induction({mode,v:[a,b,c],fraction}) {
  if(mode===1) return <><Label x={125} y={35}>Bobin · {a} H</Label><Wire d="M44 101h24q7 -40 14 0t14 0t14 0t14 0t14 0t14 0h35"/>
    <Label x={125} y={151}>dI/dt = {b} A/s</Label><Wire d="M265 58h132M265 137h132" color={ink}/>
    <Wire d={`M${292+c*8} 50v95`} color={red} width={6}/><Arrow x={292+c*8} y={96} dx={c*9} dy={0} color={green}/>
    {c>0 && <><Charge x={292+c*8} y={53} positive r={7}/><Charge x={292+c*8} y={141} positive={false} r={7}/></>}
    <Label x={344} y={167}>B ⊗　·　v = {c} m/s</Label></>;
  const {theta,flux,emf}=fluxReading([a,b,c],fraction);
  return <>{[54,95,136].map(y=><Arrow key={y} x={52} y={y} dx={75} dy={0} color={green}/>)}
    <ellipse cx="235" cy="98" rx={3+46*Math.abs(Math.sin(theta))} ry="49" fill="var(--tint)" stroke={gold} strokeWidth="5"/>
    <Arrow x={235} y={98} dx={68*Math.cos(theta)} dy={-68*Math.sin(theta)}/><Label x={380} y={76}>Φ = {n(flux)} Wb</Label><Label x={380} y={108}>Anlık ε = {n(emf)} V</Label>
    <Label x={240} y={182}>Alan →　·　mavi ok: halka normali　·　θ = {n(theta*180/Math.PI)}°</Label></>;
}
function Alternating({mode,v,model,result,change}) {
  if(mode===1){const coils=(x,count,color)=>Array.from({length:count},(_,i)=><Wire key={i} d={`M${x-12} ${54+i*85/count}q20 -7 25 0`} color={color} width={3}/>);
    return <><rect x="144" y="40" width="190" height="112" rx="13" fill="none" stroke={ink} strokeWidth="13"/>{coils(145,6,blue)}{coils(334,6*v[0],red)}
      <Label x={84} y={81}>12 V</Label><Label x={84} y={105}>2 A</Label><Label x={397} y={81}>{n(result[0][1])} V</Label><Label x={397} y={105}>{n(result[1][1])} A</Label><Label x={240} y={184}>6 : {6*v[0]} sarım　·　ideal çekirdek</Label></>;}
  const scope=scopeReading(model,v,v[2]),p=v[2]/360;
  const series=[0,1].map(row=>Array.from({length:121},(_,i)=>{const s=scopeReading(model,v,i*3);return [45+i*3.2,(row?135:63)-26*(row?s.current/s.currentPeak:s.voltage/10)].join(',');}).join(' '));
  return <>{[63,135].map(y=><Wire key={y} d={`M45 ${y}h384`} width={1} dash="4 3"/>)}{series.map((points,i)=><polyline key={i} points={points} fill="none" stroke={i?green:blue} strokeWidth="3"/>)}
    <Label x={48} y={24} anchor="start">Gerilim · ±10 V</Label><Label x={48} y={101} anchor="start" color={green}>Akım · ±{n(scope.currentPeak)} A</Label><Wire d={`M${45+384*p} 32v133`} color={red} width={2}/>
    <Handle x={45+384*p} y={164} label="Osiloskop imlecini sürükle" move={x=>change(2,(x-45)*360/384)}/>
    <Label x={240} y={187}>Bir periyot · {n(1000/v[1])} ms　·　θ = {n(v[2])}°</Label></>;
}
const scenes={'02.01':Electrostatic,'02.02':Field,'02.03':Circuit,'02.04':Capacitor,'02.05':Magnetic,'02.06':Induction,'02.07':Alternating};
export default function EMScene({id,...props}) {
  const Scene=scenes[id],grid=useId().replace(/:/g,'');
  return <svg className="em-scene" viewBox="0 0 480 202" role="img" aria-label={props.model.title+' · '+props.result.map(([k,v])=>k+' '+n(v)).join(', ')}>
    <defs><pattern id={grid} width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="var(--line)"/></pattern></defs>
    <rect width="480" height="202" fill={`url(#${grid})`}/><Scene {...props}/></svg>;
}
