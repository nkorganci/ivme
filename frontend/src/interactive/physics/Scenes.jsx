import { orbitalPosition } from './mechanics.js';
import Plot from '../kit/Plot.jsx';

const arrow = (from, to, color) => ({ type: 'arrow', from, to, color });
const segment = (from, to, color, dashed = false) => ({ type: 'segment', from, to, color, dashed });
const wave = (f, color) => ({ type: 'fn', f, color });
const rad = Math.PI / 180;

function scene(x, y, items, xLabel, yLabel) {
  return <Plot x={x} y={y} items={items} xLabel={xLabel} yLabel={yLabel} height={265} ariaLabel={yLabel + ' / ' + xLabel} />;
}

// Sahnelerde fizik koordinatları kullanılır. Sayısal karşılıklar ayrıca ölçüm listesinde sunulur.
export function PhysicalScene({ story, mode, values, setValues }) {
  const [a,b,c] = values;
  if (story === '01.02' && mode === 0) return scene([-10,10],[-10,10],[
    arrow([0,0],[a,0],'blue'), arrow([a,0],[a,b],'green'), arrow([0,0],[a,b],'red'),
    {type:'point',x:a,y:b,r:7,color:'red',snap:1,onDrag:(x,y)=>
      setValues([x,y].map(v=>Math.max(-8,Math.min(8,v))))}], 'Doğu (m)','Kuzey (m)');
  if (story === '01.04' && mode === 0) return scene([0,8],[0,82],[
    wave(t=>10*t,'blue'),wave(t=>20*(1-Math.exp(-t/2)),'red'),
    {type:'vline',x:a}], 'Süre (s)','Hız (m/s) · mavi vakum, kırmızı direnç');
  if (story === '01.04' && mode === 1 && a>0) {
    const end=a*(b+Math.sqrt(b*b+20*c))/10;
    return scene([0,Math.max(1,end)],[0,Math.max(1,c+Math.max(0,b)**2/20+1)],[
      wave(x=>c+b*x/a-5*(x/a)**2,'blue')],'Yatay uzaklık (m)','Yükseklik (m)');
  }
  if (story === '01.07' && mode === 0) return scene([-5,5],[-2,2],[
    segment([-4,0],[4,0],'black'),arrow([a,1],[a,0],'blue'),arrow([b,1],[b,0],'green'),
    arrow([0,-1],[0,0],'red')],'Kirişte konum (m)','Kuvvet yönü');
  if (story === '01.11') {
    const semiMinor=a*Math.sqrt(1-b*b);
    const points=Array.from({length:101},(_,i)=>[a*Math.cos(i*Math.PI/50)-a*b,semiMinor*Math.sin(i*Math.PI/50)]);
    // Eksenlerde eşit Kepler süresi: M = E − e sin E.
    const marks=Array.from({length:12},(_,i)=>{
      const [x,y]=orbitalPosition(a,b,i/12);
      return {type:'point',x,y,color:'blue',r:3};
    });
    return scene([-2*a,1.2*a],[-1.2*a,1.2*a],[{type:'poly',points,color:'navy'},...marks,{type:'point',x:0,y:0,r:6,color:'red'}],'Konum (AB)','Eşit zaman işaretleri');
  }
  if (story==='01.12' && mode===0) return scene([0,100],[-13,13],[wave(t=>a*Math.cos(t*Math.PI/50),'blue'),{type:'vline',x:b}],'Çevrim (%)','Konum (cm)');
  if (story==='02.07' && mode===0) {
    const phase=[0,-90,90][a];
    return scene([0,360],[-1.2,1.2],[wave(t=>Math.sin(t*rad),'blue'),wave(t=>Math.sin((t+phase)*rad),'red'),{type:'vline',x:c}],'Faz (°)','Tepeye oran · mavi gerilim, kırmızı akım');
  }
  if (story==='03.01' && mode===1) {
    const items=[segment([0,-a/2],[0,a/2],'red'),segment([1,-2],[1,2],'black')];
    for (const h of [-a/2,a/2]) for(const tip of [-2,2]) items.push(segment([0,h],[1+b,tip+b*(tip-h)],'blue'));
    return scene([-.2,4.3],[-22,22],items,'Eksen boyunca (m)','Düşey (cm)');
  }
  if (story==='03.02') {
    const kind=mode===1?0:a, u=mode===1?a:b, f=mode===1?10:c;
    const lens=kind<2, flat=kind===4, sign=kind===1||kind===3?-1:1;
    const items=[arrow([-u,0],[-u,3],'green'),segment([0,-6],[0,6],'black'),segment([-u,3],[0,3],'blue'),segment([-u,3],[0,0],'red')];
    const side=lens?1:-1;
    const edge=55;
    items.push(segment([0,3],[side*edge,flat?3:3-3*edge/(sign*f)],'blue'),segment([0,0],[side*edge,-3*edge/u],'red'));
    if(flat||sign<0||u<f) items.push(segment([0,3],[-side*edge,flat?3:3+3*edge/(sign*f)],'blue',true),segment([0,0],[-side*edge,3*edge/u],'red',true));
    if(mode===1) items.push({type:'vline',x:b,color:'green'});
    return scene([-55,55],[-10,10],items,'Asal eksen (cm)','Işın yüksekliği (cm)');
  }
  if(story==='03.03' && mode===0) {
    const sinR=Math.sin(b*rad)*(a===0?2/3:1.5);
    const items=[arrow([-Math.sin(b*rad),Math.cos(b*rad)],[0,0],'blue'),{type:'vline',x:0},
      arrow([0,0],[Math.sin(b*rad),Math.cos(b*rad)],'green')];
    if(sinR<=1) items.push(arrow([0,0],[sinR,-Math.sqrt(1-sinR*sinR)],'red'));
    return scene([-1.2,1.2],[-1.2,1.2],items,'Ara yüz','Normal');
  }
  if (story==='06.01' && mode===0) return scene([-5,5],[-8,8],[
    wave(x=>3*Math.max(0,1-Math.abs(x+3-a))+c*Math.max(0,1-Math.abs(x-3+a)),'navy'),{type:'vline',x:b}],'Konum (m)','Anlık uzanım (cm)');
  if(story==='06.04') {
    const scale=b/(1000*c);
    const intensity=x=>{const z=Math.PI*x/scale;return a===0?Math.cos(z)**2:Math.abs(z)<1e-9?1:(Math.sin(z)/z)**2;};
    return scene([-4*scale,4*scale],[0,1.1],[wave(intensity,'blue')],'Perdede konum (mm)','Göreli ışık şiddeti');
  }
  if(story==='06.03' && mode===2) return scene([-10,75],[-10,75],[
    {type:'circle',cx:0,cy:0,r:30,color:'blue'},{type:'circle',cx:60,cy:0,r:Math.sqrt(1620),color:'red'},
    {type:'circle',cx:0,cy:60,r:Math.sqrt(2340),color:'green'},{type:'point',x:a,y:b,r:5,color:'black'}],'Doğu (km)','Kuzey (km)');
  return null;
}
