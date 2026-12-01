import Plot from '../kit/Plot.jsx';

const box=(x,y,w,h,color)=>({type:'rect',x,y,w,h,color});
const arrow=(from,to,color)=>({type:'arrow',from,to,color});
const dot=(x,y,color,r=4)=>({type:'point',x,y,r,color});
const line=(from,to,color)=>({type:'segment',from,to,color});
const curve=(f,color)=>({type:'fn',f,color});
const graph=(x,y,items,xLabel,yLabel)=> <Plot x={x} y={y} items={items} xLabel={xLabel} yLabel={yLabel} height={240} ariaLabel={yLabel+' / '+xLabel}/>;
const rad=Math.PI/180;

export default function ExtraScenes({ story,mode,values }) {
  const [a,b,c]=values;
  if(story==='01.01') return graph([0,8],[-7,24],[curve(t=>a+2*t,'blue'),{type:'area',f:t=>a+2*t,from:0,to:b,color:'green'},{type:'vline',x:b}],'Süre (s)','Hız (m/s)');
  if(story==='01.05' && mode===0) {
    const U=20*a, Q=(100-U)*b/100;
    return graph([0,4],[0,105],[box(.3,0,.7,U,'blue'),box(1.5,0,.7,100-U-Q,'green'),box(2.7,0,.7,Q,'red')],'Potansiyel · kinetik · ısıl','Enerji (J)');
  }
  if(story==='01.06' && mode===0) {
    const v1=b===0?-a/3:a/3,v2=b===0?2*a/3:a/3;
    return graph([-6,9],[-1,3],[arrow([0,2],[a,2],'blue'),arrow([0,1],[v1,1],'red'),arrow([0,0],[v2,0],'green')],'Hız (m/s)','İlk araç önce · ilk araç sonra · ikinci araç sonra');
  }
  if(story==='01.08' && mode===1) return graph([-21,21],[-2,2],[line([-b,0],[a,0],'navy'),arrow([-b,1],[-b,0],'blue'),arrow([a,1],[a,0],'red'),dot(0,0,'black')],'Kol (cm)','Yük ve uygulama noktası');
  if(story==='01.10' && mode===0) return graph([-3,20],[-2,3],[{type:'circle',cx:0,cy:0,r:1,color:'navy'},arrow([0,1],[2*a,1],'blue'),arrow([0,0],[a,0],'green'),dot(0,-1,'red')],'Yatay hız oku','Tepe, merkez ve temas');
  if(story==='02.02' && mode===0) return graph([-.5,10.5],[-1,1],[dot(0,0,'red'),dot(10,0,'red'),dot(a,0,'black'),arrow([a,0],[a+Math.sign(1/a**2-1/(10-a)**2)*Math.sign(b),0],'blue')],'Konum (m)','Deneme yükünde kuvvet yönü');
  if(story==='02.04')return graph([-1,6],[-2,2],[line([0,-a/4],[0,a/4],'blue'),line([b,-a/4],[b,a/4],'red'),box(.05,-a/4,b-.1,a/2,'tint')],'Levha aralığı (göreli)','Levha kesiti (şematik)');
  if(story==='02.05' && mode===4) {
    const x=b*Math.cos(a*rad),y=b*Math.sin(a*rad),bx=3*Math.cos(a*rad)**2-1,by=3*Math.sin(a*rad)*Math.cos(a*rad);
    return graph([-10,10],[-10,10],[box(-1,-.25,1,.5,'blue'),box(0,-.25,1,.5,'red'),dot(x,y,'black'),arrow([x,y],[x+bx,y+by],'green')],'x','Pusula yönü');
  }
  if(story==='02.06' && mode===0) return graph([0,b],[-1.1,1.1],[curve(t=>Math.cos(t/b*a*rad),'blue')],'Düzgün dönüşte süre (s)','Sarım başına akı (Wb)');
  if(story==='04.01' && mode===0) return graph([0,14],[0,112],[curve(v=>v*[2.5,2.7,8.9][c],'blue'),dot(b,b*[2.5,2.7,8.9][c],'red')],'Hacim (cm³)','Kütle (g)');
  if(story==='04.02')return graph([0,14],[0,14],[box(0,0,a,a,'blue')],'Kenar (cm)','Taşıyan kesit (cm)');
  if(story==='04.03' && mode===0) {
    const h=14.4*Math.cos(b*rad)/a;
    return graph([-7,7],[-29,30],[line([-7,0],[-a,0],'blue'),line([a,0],[7,0],'blue'),line([-a,-29],[-a,30],'black'),line([a,-29],[a,30],'black'),line([-a,h],[a,h],'blue')],'Yatay uzaklık (mm)','Sıvı seviyesi (mm)');
  }
  if(story==='04.04' && mode===0) {
    const side=Math.cbrt(a), immersed=side*Math.min(b,1);
    return graph([-2,8],[-6,6],[box(-2,-6,10,6,'tint'),box(0,-immersed,side,side,'navy'),line([-2,0],[8,0],'blue')],'Küp kesiti (cm)','Su yüzeyi y = 0');
  }
  if(story==='05.01' && mode===1)return graph([0,60],[-3,70],[curve(t=>Math.max(0,10*t-334)/4.2,'red'),{type:'vline',x:a}],'Süre (s)','Sıcaklık (°C)');
  if(story==='06.03' && mode===1)return graph([0,12],[-6,6],[curve(t=>b*Math.sin(a*2*Math.PI*t/1000),'blue')],'Zaman (ms)','Ses basıncı (göreli)');
  if(story==='07.03')return graph([0,1],[-.2,1.6],[line([0,0],[0,1],'blue'),line([0,0],[a/Math.sqrt(1-a*a),1],'red')],'Işık saatinde yatay yol (şematik)','Aynalar arası düşey yol');
  if(story==='07.02' && mode===1)return graph([0,6],[0,a+5],[curve(t=>a/2**t,'navy'),{type:'vline',x:b}],'Yarı ömür sayısı','Beklenen çekirdek sayısı');
  if(story==='07.04' && mode===1) {
    const peak=2898000/a;
    return graph([100,4000],[0,1.1],[curve(l=>{const u=peak/l;return u**5*Math.expm1(4.965)/Math.expm1(4.965*u);},'red'),{type:'vline',x:peak}],'Dalga boyu (nm)','Tepeye göre spektral güç');
  }
  return null;
}
