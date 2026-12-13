import {useId} from 'react';
import {imageBench,lightFraction,rad,refractedAngle,shadowEdges} from './opticGeometry.js';

const ink='var(--navy)',blue='var(--pen-blue)',green='var(--pen-green)',red='var(--pen-red)',gold='var(--warn)',glass='var(--line)';
export const opticNumber=v=>typeof v==='number'?Number((Math.abs(v)<1e-9?0:v).toFixed(2)).toLocaleString('tr-TR'):v;
function Line({x,y,X,Y,color=ink,dash,thin=false}) {
  return <line x1={x} y1={y} x2={X} y2={Y} stroke={color} strokeWidth={thin?1.1:2.4} strokeDasharray={dash}/>;
}
function Ray({x,y,X,Y,color=gold}) {
  const angle=Math.atan2(Y-y,X-x)/rad;
  return <g><Line {...{x,y,X,Y,color}}/><path transform={`translate(${x+(X-x)*.57} ${y+(Y-y)*.57}) rotate(${angle})`} d="M4 0l-8 -3v6Z" fill={color}/></g>;
}
function Text({x,y,children,color=ink,anchor='middle'}) {return <text x={x} y={y} fill={color} textAnchor={anchor}>{children}</text>;}
function Handle({x,y,onMove,label}) {
  function update(e){
    const svg=e.currentTarget.ownerSVGElement,p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
    const local=p.matrixTransform(svg.getScreenCTM().inverse());onMove(local.x,local.y);
  }
  return <g className="opt-handle" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);update(e);}}
    onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))update(e);}}>
    <title>{label}</title><circle cx={x} cy={y} r="14" fill="transparent"/><circle cx={x} cy={y} r="5.5" fill="white" stroke={ink} strokeWidth="2.5"/></g>;
}
function Photometer({v:[r,a],change,result}) {
  const x=75+34*r, lux=result[0][1];
  return <><circle cx="56" cy="98" r="12" fill="var(--warn-soft)" stroke={gold} strokeWidth="3"/>
    {[-28,-14,0,14,28].map(t=><Ray key={t} x={72} y={98+t*.15} X={x} Y={98+t*(x-72)/120} color={gold}/>)}
    <g transform={`translate(${x} 98) rotate(${a})`}><Line x={0} y={-30} X={0} Y={30} color={blue}/><Line x={0} y={0} X={-46} Y={0} color={green} dash="4 3"/></g>
    <Line x={56} y={161} X={x} Y={161} thin/><Handle x={x} y={161} label="Fotometreyi taşı" onMove={px=>change(0,(px-75)/34)}/>
    <Text x={(x+56)/2} y={183}>{r} m</Text><Text x={410} y={60}>Fotometre</Text><Text x={410} y={84} color={blue}>{opticNumber(lux)} lx</Text>
    <Text x={410} y={112}>Normal açısı</Text><Text x={410} y={134} color={green}>{a}°</Text></>;
}
function Shadow({v:[s,d],change,guides}) {
  const source=38,block=127,screen=block+89*d,cy=105,{outer,inner}=shadowEdges(s,d);
  const scale=Math.min(10,155/outer),Y=h=>cy-scale*h;
  return <><Line x={source} y={Y(-s/2)} X={source} Y={Y(s/2)} color={gold}/><circle cx={source} cy={Y(s/2)} r="4" fill={gold}/><circle cx={source} cy={Y(-s/2)} r="4" fill={gold}/>
    {guides && [-s/2,s/2].flatMap((start,i)=>[-2,2].map((end,j)=><Ray key={i+'-'+j} x={source} y={Y(start)} X={screen} Y={Y(end+d*(end-start))} color={j?blue:green}/>))}
    <Line x={block} y={Y(-2)} X={block} Y={Y(2)} color={ink}/>
    {Array.from({length:100},(_,i)=>{const y=20+i*1.7,light=lightFraction((cy-y-.85)/scale,s,d);return <rect key={i} x={screen} y={y} width="12" height="1.8" fill={ink} opacity={1-light}/>;})}
    <rect x={screen} y="20" width="12" height="170" fill="none" stroke={ink}/><Text x={source} y={211}>Kaynak</Text><Text x={block} y={211}>Engel</Text>
    <Handle x={screen+6} y={191} label="Perdeyi taşı" onMove={px=>change(1,(px-block-6)/89)}/><Text x={screen+6} y={211}>Perde</Text>
    <Text x={260} y={15}>Tam gölge · {opticNumber(inner)} cm</Text></>;
}
function ImageArrow({x,base,tip,color,virtual}) {
  return <g><Line x={x} y={base} X={x} Y={tip} color={color} dash={virtual?'4 3':undefined}/><path d={`M${x} ${tip}l-4 ${Math.sign(base-tip)*7}h8Z`} fill={color}/></g>;
}
function Imaging({mode,v,change,guides,extensions}) {
  const [kind,u,f]=mode===0?v:[0,v[0],10],screen=mode===1?v[1]:null;
  const model=imageBench(kind,u,f),imageX=model.v===null?null:model.side*model.v,ox=247,cy=106;
  const sx=Math.min(12,210/Math.max(u,Math.abs(imageX??0),screen??0,kind===4?0:2*f,14));
  const screenHeights=screen===null?[]:model.rays.map(ray=>Math.abs(ray.hit+ray.slope*screen));
  const sy=Math.min(10,70/Math.max(4,4*Math.abs(model.m??1),...screenHeights));
  const X=x=>ox+x*sx,Y=y=>cy-y*sy;
  const mirror=kind>=2, far=223/sx;
  const element=kind===4?'M0 -78v156':mirror?(kind===2?'M-12 -78Q12 0 -12 78':'M12 -78Q-12 0 12 78'):
    (kind===0?'M0 -78Q-18 0 0 78Q18 0 0 -78Z':'M-9 -78Q5 0 -9 78H9Q-5 0 9 -78Z');
  return <><Line x={12} y={cy} X={482} Y={cy} color={ink} thin/>
    {kind!==4 && [-1,1].filter(sign=>!mirror || sign===(kind===2?-1:1)).map(sign=><g key={sign}>
      <circle cx={X(sign*f)} cy={cy} r="3" fill={green}/><Text x={X(sign*f)} y={cy+17} color={green}>F</Text></g>)}
    <path d={element} transform={`translate(${ox} ${cy})`} stroke={blue} strokeWidth={mirror?4:2} fill={mirror?'none':glass}/>
    {model.rays.slice(0,guides?2:1).map(({hit,slope},i)=>{
      const color=i?green:gold,limit=screen??far;
      return <g key={i}><Ray x={X(-u)} y={Y(4)} X={ox} Y={Y(hit)} color={color}/>
        <Ray x={ox} y={Y(hit)} X={X(model.side*limit)} Y={Y(hit+slope*limit)} color={color}/>
        {extensions && model.v<0 && <Line x={ox} y={Y(hit)} X={X(imageX)} Y={Y(4*model.m)} color={color} dash="5 4"/>}
        {screen!==null && <circle cx={X(screen)} cy={Y(hit+slope*screen)} r="4" fill={color}/>}</g>;})}
    {screen!==null && <g><Line x={X(screen)} y={15} X={X(screen)} Y={196} color={ink} dash="3 3"/><Handle x={X(screen)} y={194} label="Perde konumu" onMove={px=>change(1,(px-ox)/sx)}/></g>}
    <ImageArrow x={X(-u)} base={cy} tip={Y(4)} color={ink}/>
    {imageX!==null && (screen===null || imageX<=screen+.00001) && (model.v>0 || extensions) && <ImageArrow x={X(imageX)} base={cy} tip={Y(4*model.m)} color={red} virtual={model.v<0}/>}
    <Handle x={X(-u)} y={cy} label="Cismin yerini değiştir" onMove={px=>change(mode===0?1:0,(ox-px)/sx)}/>
    <Text x={245} y={214}>{model.v===null?'Çıkan ışınlar paralel · sonlu görüntü yok':screen!==null?'Perdedeki iki ışın aynı noktaya düşerse görüntü nettir.':'Lacivert: cisim　·　kırmızı: '+(model.v>0?'gerçek':'sanal')+' görüntü'}</Text></>;
}
function Boundary({v:[k,a],change,guides}) {
  const ox=239,cy=108,t=a*rad,r=refractedAngle(k,a);
  const src=[ox-90*Math.sin(t),cy-90*Math.cos(t)];
  return <><rect x="0" y={k?0:cy} width="496" height={k?cy:114} fill={glass} opacity=".55"/>
    <Line x={0} y={cy} X={496} Y={cy}/>{guides && <Line x={ox} y={6} X={ox} Y={209} dash="4 4" thin/>}
    <Text x={48} y={43}>{k?'Cam · 1,5':'Hava · 1'}</Text><Text x={48} y={183}>{k?'Hava · 1':'Cam · 1,5'}</Text>
    <Ray x={src[0]} y={src[1]} X={ox} Y={cy}/><Ray x={ox} y={cy} X={ox+90*Math.sin(t)} Y={cy-90*Math.cos(t)} color={blue}/>
    {r!==null && <Ray x={ox} y={cy} X={ox+100*Math.sin(r*rad)} Y={cy+100*Math.cos(r*rad)} color={green}/>}
    <Handle x={src[0]} y={src[1]} label="Geliş açısını değiştir" onMove={(px,py)=>change(1,Math.atan2(ox-px,cy-py)/rad)}/>
    <Text x={388} y={59} color={blue}>Yansıma · {opticNumber(a)}°</Text><Text x={388} y={163} color={green}>{r===null?'Tam yansıma':'Kırılma · '+opticNumber(r)+'°'}</Text></>;
}
function Prism({v:[k],result,guides}) {
  const i=Math.asin((k?1.53:1.5)/2),angle=i-Math.PI/6,color=k?'var(--chart-purple)':red,dy=116*Math.tan(angle);
  return <><path d="M240 26l-90 155.885h180Z" fill={glass} stroke={blue} strokeWidth="2"/>
    {guides && <><Line x={160} y={84} X={230} Y={124.4} dash="3 4" thin/><Line x={250} y={124.4} X={320} Y={84} dash="3 4" thin/></>}
    <Ray x={79} y={104+dy} X={195} Y={104} color={color}/><Ray x={195} y={104} X={285} Y={104} color={color}/>
    <Ray x={285} y={104} X={401} Y={104+dy} color={color}/><Text x={240} y={79}>60°</Text>
    <Text x={240} y={207}>Minimum sapma · {opticNumber(result[0][1])}°</Text></>;
}
function Depth({v:[d],change,extensions}) {
  const surface=54,cx=195,scale=3.5,offset=d*scale*.22,apparent=.75*d;
  return <><rect x="0" y={surface} width="496" height="169" fill={glass} opacity=".5"/><Line x={0} y={surface} X={496} Y={surface} color={blue}/>
    {[-1,1].map(sign=>{const x=cx+sign*offset;return <g key={sign}><Ray x={cx} y={surface+d*scale} X={x} Y={surface}/>
      <Ray x={x} y={surface} X={x+sign*45*.22*4/3} Y={9} color={green}/>{extensions && <Line x={x} y={surface} X={cx} Y={surface+apparent*scale} color={green} dash="4 4"/>}</g>;})}
    {extensions && <circle cx={cx} cy={surface+apparent*scale} r="4" fill={green}/>}<Handle x={cx} y={surface+d*scale} label="Cismi derine indir" onMove={(_,py)=>change(0,(py-surface)/scale)}/>
    <Text x={379} y={100}>Gerçek · {d} cm</Text><Text x={379} y={126} color={green}>Görünen · {opticNumber(apparent)} cm</Text></>;
}
function ColorMixer({v:[r,g,b,filter],result,change}) {
  const colors=[red,green,blue],swatch=(R,G,B)=>`rgb(${255*R} ${255*G} ${255*B})`;
  return <>{[r,g,b].map((on,i)=><g key={i} role="button" tabIndex={0} aria-label={['Kırmızı','Yeşil','Mavi'][i]+' kaynağı değiştir'} className="opt-button"
    onClick={()=>change(i,1-on)} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();change(i,1-on);}}}>
    {on>0 && <Ray x={99} y={50+i*55} X={200} Y={105} color={colors[i]}/>}<rect x="32" y={37+i*55} width="66" height="27" rx="7" fill={on?colors[i]:ink}/><Text x={65} y={55+i*55} color="white">{['Kırmızı','Yeşil','Mavi'][i]}</Text></g>)}
    <circle cx="204" cy="105" r="21" fill={swatch(r,g,b)} stroke={ink}/><Line x={228} y={105} X={346} Y={105} dash="4 3"/>
    <rect x="274" y="57" width="12" height="96" rx="3" fill={filter?swatch(0,1,1):'var(--surface)'} stroke={ink}/>
    <rect x="350" y="78" width="76" height="54" rx="4" fill={swatch(filter?0:r,g,b)} stroke={ink}/>
    <Text x={204} y={167}>Karışım</Text><Text x={284} y={184}>{filter?'Camgöbeği filtre':'Filtresiz'}</Text><Text x={387} y={162}>{result[0][1]}</Text></>;
}
export default function OpticScene({id,...props}) {
  const grid=useId(),m=props.mode;
  const Scene=id==='03.01'?(m?Shadow:Photometer):id==='03.02'?Imaging:[Boundary,Prism,ColorMixer,Depth][m];
  return <svg className="em-scene opt-scene" viewBox="0 0 496 224" role="group" aria-label={props.model.title+' · '+props.result.map(([k,v])=>k+' '+opticNumber(v)).join(', ')}>
    <defs><pattern id={grid} width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".65" fill={glass}/></pattern></defs>
    <rect width="496" height="224" fill={`url(#${grid})`}/><Scene {...props}/></svg>;
}
