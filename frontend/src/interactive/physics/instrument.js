import { orbitalPosition } from './mechanics.js';

const tau=2*Math.PI;
const channel=(label,at,extra={})=>({label,at,...extra});
const clock=(end,series,events=[],unit='s')=>({min:0,max:end,series,events,unit,label:'Zaman ('+unit+')'});
// A trace uses the very same independent variable as the scene cursor.
export function instrument(id,mode,values,model,axis=0) {
  const [a,b,c]=values;
  const result=model.measure(...values).map(([,v])=>v);
  const sample=(t,index,input)=>{const args=[...values];args[input]=t;return model.measure(...args)[index][1];};
  if(id==='01.12' && mode===0) {
    const period=Math.PI;
    return {...clock(period,[channel('Konum (cm)',t=>a*Math.cos(2*t),{slope:t=>-2*a*Math.sin(2*t),slopeLabel:'Hız (cm/s)'}),channel('Hız (cm/s)',t=>-2*a*Math.sin(2*t),{slope:t=>-4*a*Math.cos(2*t),slopeLabel:'İvme (cm/s²)',area:t=>a*(Math.cos(2*t)-1),areaLabel:'Yer değiştirme (cm)'}),channel('İvme (cm/s²)',t=>-4*a*Math.cos(2*t))],
      [[0,'+A'],[period/4,'Dengeye geçiş'],[period/2,'−A'],[3*period/4,'Dönüşte denge'],[period,'Bir tur']]),input:1,toValue:t=>100*t/period,fromValue:p=>p*period/100};
  }
  if(id==='01.12') return clock(8,[channel('İpli sarkaç · açı (°)',t=>.16*180/Math.PI*Math.cos(tau*t/result[0])),channel('Yay · uzanım / genlik',t=>Math.cos(tau*t/result[1]))],[[result[0],'İpli · bir tur'],[result[1],'Yay · bir tur']]);
  if(id==='01.01' || (id==='01.04' && mode===0)) {
    const input=id==='01.01'?1:0;
    const events=id==='01.01' && a<0?[[-a/2,'Yön değişimi']]:[];
    return {...clock(8,result.map((_,i)=>channel(model.measure(...values)[i][0],t=>sample(t,i,input),
      id==='01.01' && i===0?{area:t=>a*t+t*t,areaLabel:'Yer değiştirme (m)',slope:()=>2,slopeLabel:'İvme (m/s²)'}:
      id==='01.04' && i<2?{area:i===0?t=>5*t*t:t=>20*t-40*(1-Math.exp(-t/2)),areaLabel:'Düşülen mesafe (m)'}:{})),events),input};
  }
  if(id==='01.02' && mode===1) return clock(2,[channel('Bağıl konum (m)',t=>(a-b)*t),channel('Yere göre konum (m)',t=>a*t)]);
  if(id==='01.03' && mode<2) return clock(2,[channel('Konum (m)',t=>result[1]*t*t/2),channel('Hız (m/s)',t=>result[1]*t)]);
  if(id==='01.04' && mode===1) return clock(result[0],[channel('Yükseklik (m)',t=>c+b*t-5*t*t),channel('Düşey hız (m/s)',t=>b-10*t),channel('Yatay konum (m)',t=>a*t)],[[Math.max(0,b/10),'Tepe'],[result[0],'Zemine varış']]);
  if(id==='01.04' && mode===2) {
    const theta=a*Math.PI/180;
    return clock(Math.max(result[2],result[3]),[Math.sin(theta),Math.cos(theta)].map((sin,i)=>channel((i?'İkinci':'İlk')+' yükseklik (m)',t=>Math.max(0,20*sin*t-5*t*t))),[[result[2],'İlk top iner'],[result[3],'İkinci top iner']]);
  }
  if(id==='01.05' && mode===1) return clock(c,[channel('Biriken iş (J)',t=>result[0]*t/c,{slope:()=>result[0]/c,slopeLabel:'Güç (W)'}),channel('Alınan yol (m)',t=>b*t/c)]);
  if(id==='01.06' && mode===0) {
    const contact=6/a;
    return clock(10/a,[channel('1. arabanın hızı (m/s)',t=>t<contact?a:result[0]),channel('2. arabanın hızı (m/s)',t=>t<contact?0:result[1]),channel('Toplam kinetik enerji (J)',t=>t<contact?a*a/2:result[3])],[[contact,'Temas anı']]);
  }
  if(id==='01.06') return clock(b+1,[channel('Birinciye itme (N·s)',t=>a*Math.min(b,t)),channel('İkinciye itme (N·s)',t=>-a*Math.min(b,t)),channel('Uygulanan kuvvet (N)',t=>t<b?a:0,{area:t=>a*Math.min(t,b),areaLabel:'İtme (N·s)'})],[[b,'Temasın sonu']]);
  if(id==='01.08' && mode===0) return clock(1,[channel('Çekilen ip (m)',t=>a*t),channel('Yükün yükselmesi (m)',t=>t),channel('Giriş işi (J)',t=>result[2]*t)]);
  if(id==='01.09') return clock(result[3],[channel('Yatay konum (m)',t=>b*Math.cos(a*t/b)),channel('Düşey konum · üstten (m)',t=>b*Math.sin(a*t/b))],[[result[3]/4,'Çeyrek tur'],[result[3]/2,'Yarım tur']]);
  if(id==='01.10' && mode===0) return clock(2,[channel('İşaretli noktanın yüksekliği (m)',t=>1-Math.cos(a*t)),channel('Merkezin konumu (m)',t=>a*t)]);
  if(id==='01.10') return clock(4,[channel('Açısal yer değiştirme (rad)',t=>t*result[1]),channel('Yatay konum (m)',t=>a*Math.cos(t*result[1]))]);
  if(id==='01.11') {
    const radius=t=>Math.hypot(...orbitalPosition(a,b,t/result[0]));
    return clock(result[0],[channel('Güneş’e uzaklık (AB)',radius),channel('Çekim / 1 AB’deki çekim',t=>1/radius(t)**2)],[[0,'En yakın'],[result[0]/2,'En uzak'],[result[0],'Bir tur']],'yıl');
  }
  const input=model.controls[axis]?.choices?model.controls.findIndex(ctrl=>!ctrl.choices):axis;
  if(input<0) return null;
  const control=model.controls[input], series=model.measure(...values).flatMap(([label,v],i)=>typeof v==='number'?[channel(label,t=>sample(t,i,input))]:[]);
  return {min:control.min,max:control.max,series,input,label:control.label,parameter:true,events:[],step:control.step};
}
