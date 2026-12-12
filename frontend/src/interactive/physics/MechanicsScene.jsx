import { useEffect, useId, useState } from 'react';
import { orbitalPosition } from './mechanics.js';
import './mechanicsScene.css';

const blue = 'var(--pen-blue)', red = 'var(--pen-red)', green = 'var(--pen-green)';
const ink = 'var(--navy)', thin = 'var(--line)', tau = 2*Math.PI;
const n = value => Number(value.toFixed(2)).toLocaleString('tr-TR');
function Line({ x, y, X, Y, color=ink, dash }) {
  return <line x1={x} y1={y} x2={X} y2={Y} stroke={color} strokeWidth="2.5" strokeDasharray={dash}/>;
}
function Ball({ x, y, r=8, color=blue }) {
  return <g><circle cx={x} cy={y} r={r} fill={color} stroke={ink} strokeWidth=".8"/>
    {r>=5 && <circle cx={x-r*.32} cy={y-r*.34} r={r*.2} fill="white" opacity=".8"/>}</g>;
}
function Block({ x, y, label, color=blue, width=42 }) {
  return <g><rect x={x-width/2} y={y-24} width={width} height="24" rx="4" fill={color} stroke={ink} strokeWidth="1.4"/>
    <path d={`M${x-width/2+3} ${y-21}h${width-6}`} stroke="white" opacity=".45" strokeWidth="2"/>
    <text x={x} y={y-8} textAnchor="middle" fill="white">{label}</text></g>;
}
function Cart({x,label,color=blue}) {
  return <g transform={`translate(${x} 115)`}><path d="M-21 -9v-11l7 -2 7 -12h17l7 12 4 3v10Z" fill={color} stroke={ink} strokeWidth="1.5"/>
    <path d="M-10 -23l5 -9h12l5 9Z" fill="var(--tint)"/><text x="0" y="-11" textAnchor="middle" fill="white" fontSize="9">{label}</text>
    {[-13,13].map(dx=><g key={dx}><circle cx={dx} cy="-6" r="6" fill={ink}/><circle cx={dx} cy="-6" r="2.4" fill="white"/></g>)}</g>;
}
function Arrow({ x, y, dx, dy, color=red }) {
  const length=Math.hypot(dx,dy);
  if(length<0.01) return null;
  const head=Math.min(length,8);
  return <g transform={`translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})`}>
    <Line x={0} y={0} X={length-head*.7} Y={0} color={color}/>
    <path d={`M${length} 0 l${-head} ${head/2} v${-head} Z`} fill={color}/></g>;
}
function Track() {
  return <g><rect x="8" y="115" width="464" height="15" rx="4" fill="var(--tint)" stroke={thin}/>
    {Array.from({length:33},(_,i)=><path key={i} d={`M${15+i*14} 127l6 -8`} stroke={thin}/>)}
    <Line x={10} y={115} X={470} Y={115}/></g>;
}
function Spring({ x, end, y }) {
  const points=Array.from({length:19},(_,i)=>[x+(end-x)*i/18,y+(i===0||i===18?0:i%2?6:-6)].join(','));
  return <polyline points={points.join(' ')} stroke={ink} strokeWidth="2" fill="none"/>;
}

// seconds = fiziksel süre; yörüngede birim yıl. Süresiz düzenekler girişe doğrudan tepki verir.
export function apparatus(story,mode,[a,b,c],results) {
  const [first,second,third]=results.map(([,v])=>v);
  if(story==='01.01') {
    const position=110+2.8*second;
    return {caption:'Süreyi kaydır. İlk hız sola doğruysa cisim önce başlangıç çizgisinin soluna gider. Dönüş anını hız grafiğinde bul.',
      frame:()=><><Track/><Line x={110} y={74} X={110} Y={125} dash="4 4"/>
        <Cart x={position} label="K"/><Arrow x={position} y={75} dx={2*first} dy={0} color={blue}/>
        <text x="18" y="36">Konum = {n(second)} m · Hız = {n(first)} m/s</text></>};
  }
  if(story==='01.04' && mode===0) {
    const vacuum=5*a*a, air=20*a-40*(1-Math.exp(-a/2));
    return {caption:'İki cisim aynı yükseklikten serbest bırakılır. Süreyi kaydırarak eşit zamanda aldıkları düşey yolları karşılaştır.',
      frame:()=><><text x="72" y="22">Vakum · {n(vacuum)} m</text><text x="255" y="22">Dirençli · {n(air)} m</text>
        {[vacuum,air].map((distance,i)=><g key={i}><Line x={120+196*i} y={34} X={120+196*i} Y={34+.38*distance} dash="3 3"/>
          <Ball x={120+196*i} y={34+.38*distance} color={i?green:blue}/></g>)}</>};
  }
  if(story==='01.04') {
    const angle=a*Math.PI/180;
    const flights=mode===1 ? [[a,b,c,first]] : [
      [20*Math.cos(angle),20*Math.sin(angle),0,third],
      [20*Math.sin(angle),20*Math.cos(angle),0,results[3][1]],
    ];
    const height=Math.max(1,...flights.map(([,vy,h])=>h+Math.max(0,vy)**2/20));
    const range=Math.max(1,...flights.map(([vx,,,end])=>vx*end));
    const scale=Math.min(420/range,115/height);
    return {duration:Math.max(...flights.map(f=>f[3])),
      caption:mode===1?'Topu uçuş boyunca izle. Yatay hız sıfırken hareket tek bir düşey doğru üzerindedir.':'İki top aynı anda başlar. Önce yere ulaşanı ve iki topun son konumunu karşılaştır.',
      frame:t=><><Line x={12} y={144} X={465} Y={144}/>
        {flights.map(([vx,vy,h,end],i)=>{
          const position=u=>[30+scale*vx*u,140-scale*(h+vy*u-5*u*u)];
          const track=Array.from({length:41},(_,j)=>position(end*j/40).join(','));
          const [x,y]=position(Math.min(t,end));
          return <g key={i}><polyline points={track.join(' ')} fill="none" stroke={i?green:blue} strokeDasharray="4 3"/>
            <Ball x={x} y={y} r={i?5:8} color={i?green:blue}/></g>;
        })}</>};
  }
  if(story==='01.02' && mode===1) return {
    duration:2, caption:'Gözlemci orta çizgide sabit. Aracın gözlemciye göre aldığı yolu izle.',
    frame:t=><><Track/><Line x={240} y={55} X={240} Y={126} dash="4 4"/><Cart x={240+4*first*t} label="K"/>
      <text x="18" y="40">Bağıl yer değiştirme = {n(first*t)} m</text></>};
  if(story==='01.03' && mode<=1) {
    const accel=second;
    return {duration:2,caption:'Sandık durgun başlar. Ok net yatay kuvveti gösterir. Net kuvvet sıfırken sandığın konumunu kontrol et.',
      frame:t=>{const x=125+8*accel*t*t/2;return <><Track/><Block x={x} y={115} label="m"/>
        <Arrow x={x} y={76} dx={4*(mode===0?a-first:first)} dy={0}/>
        <text x="18" y="36">Yer değiştirme = {n(accel*t*t/2)} m</text></>;}}
  }
  if(story==='01.03') {
    const vertical=mode===2;
    return {caption:vertical?'Seçilen etkileşimde kuvvetler farklı cisimlere etkir. Okların başlangıcındaki cisimleri karşılaştır.':'Temas kuvvetleri aynı büyüklükte ve zıt yönlüdür. Diyagramı çizilen cismi değiştir.',
      frame:()=>vertical?<><Block x={155} y={96} label="Kitap" width={65}/><Block x={325} y={96} label={a?'Masa':'Dünya'} width={70}/>
        <Arrow x={155} y={a?68:100} dx={0} dy={a?-33:33}/><Arrow x={325} y={a?100:68} dx={0} dy={a?33:-33} color={green}/></>:
        <><Track/><Block x={218} y={115} label="A"/><Block x={260} y={115} label="B" color={green}/>
        <Arrow x={b?260:218} y={78} dx={first*7} dy={0}/></>};
  }
  if(story==='01.05' && mode===0) return {caption:'Yüksekliği kaydır. Cisim aşağı indikçe potansiyel enerji kinetik enerjiye ve ısıya dönüşür.',
    frame:()=><><path d="M35 40L300 135H35Z" fill="var(--tint)" stroke={blue}/><Line x={35} y={40} X={300} Y={135}/><Ball x={300-53*a} y={126-19*a}/>
      {[first,second,third].map((v,i)=><g key={i}><text x="320" y={45+i*36}>{['Potansiyel','Kinetik','Isıl'][i]} · {n(v)} J</text>
        <rect x="320" y={50+i*36} width={1.2*v} height="7" fill={[blue,green,red][i]}/></g>)}</>};
  if(story==='01.05' && mode===1) return {duration:c,caption:'Cisim seçilen yolu sabit hızla alıyor. Ok, işini ölçtüğün kuvveti gösterir. Kuvveti ters çevirip işin işaretine bak.',
    frame:t=><><Track/><Block x={75+38*b*t/c} y={115} label="m"/><Arrow x={75+38*b*t/c} y={77} dx={5*a} dy={0}/>
      <text x="18" y="39">Kuvvetin yaptığı iş = {n(first*t/c)} J</text></>};
  if(story==='01.05' && mode===2) return {caption:'Sıkışmayı artır. Solda başlangıçtaki yay, sağda cismin rampada ulaşacağı en yüksek nokta gösterilir.',
    frame:()=><><Spring x={32} end={145-a} y={113}/><Block x={165-a} y={126} label="m"/>
      <Line x={20} y={128} X={270} Y={128}/><Line x={270} y={128} X={455} Y={45}/>
      <Ball x={270+second*1.35} y={120-second*.606} color={green}/></>};
  if(story==='01.06' && mode===0) {
    const impact=6/a, duration=impact+4/a;
    return {duration, landmark:[impact,'Temas anı'],caption:'Mavi araba 1 kg, yeşil araba 2 kg. Temas anında durdur ve çarpışma türünü değiştir.',
      frame:t=>{const after=Math.max(0,t-impact);
        return <><Track/><Cart x={70+20*(a*Math.min(t,impact)+first*after)} label="K"/>
          <Cart x={232+20*second*after} label="L" color={green}/>
          <text x="18" y="40">{t<impact?'Temastan önce':'Temastan sonra'} · Toplam momentum = {n(a)} kg·m/s</text></>;}}
  }
  if(story==='01.06') return {duration:b+1,landmark:[b,'Temasın sonu'],caption:'Ortalama kuvveti temas boyunca sabit al. Yay iki arabayı zıt yönlere iter. Temas bitince hızlarını korurlar.',
    frame:t=>{const u=Math.min(t,b), distance=a*u*u/2+a*u*Math.max(0,t-b);
      return <><Track/><Cart x={260+8*distance} label="K"/><Cart x={218-4*distance} label="L" color={green}/>
        <text x="18" y="40">Birinci arabaya aktarılan itme = {n(a*u)} N·s</text></>;}}
  if(story==='01.07') {
    const center=238;
    return {caption:['Aşağı oklar yükleri, üçgen desteği gösterir. İki yükü aynı tarafa taşı ve momentin işaretine bak.',
      'Kuvvetlerin toplamı sıfırdır. Doğrultuları arasındaki dik uzaklığı değiştir.',
      'Kuvvetin doğrultusu menteşeden geçtiğinde kapıyı döndüren momenti oku.',
      'Yeşil nokta kütle merkezidir. İzdüşümünü tabanın iki kenarıyla karşılaştır.'][mode],
      frame:()=> {
        if(mode===1) return <><Line x={120} y={90} X={360} Y={90}/><Arrow x={center-22*a} y={90} dx={0} dy={4*b}/><Arrow x={center+22*a} y={90} dx={0} dy={-4*b}/></>;
        if(mode===2) {const tip=135+70*b, angle=a*Math.PI/180;return <><Line x={135} y={115} X={tip} Y={115}/><Ball x={135} y={115} color={ink}/><Arrow x={tip} y={115} dx={55*Math.cos(angle)} dy={-55*Math.sin(angle)}/></>;}
        return <><Line x={43} y={95} X={433} Y={95}/>
          {mode===0?<path d="M238 96l-15 25h30z" fill={ink}/>:<rect x={196} y={96} width={84} height={20} fill={thin}/>}
          <Arrow x={center+42*a} y={50} dx={0} dy={40}/><Arrow x={center+42*b} y={mode===3?88-10*c:50} dx={0} dy={mode===3?10*c:40} color={blue}/>
          <Ball x={center+42*first} y={95} color={green}/></>;
      }};
  }
  if(story==='01.08' && mode===0) return {duration:1,caption:'Yük 1 saniyede 1 m yükselir. Çubuklar aynı ölçekte yükün ve çekilen ipin aldığı yolu gösterir.',
    frame:t=><><Block x={70} y={137-58*t} label="Yük"/>{[1,a].map((v,i)=><g key={i}><text x="133" y={59+i*50}>{i?'İp':'Yük'} · {n(v*t)} m</text>
      <rect x={133} y={65+i*50} width={36*v*t} height={8} fill={i?blue:green}/></g>)}</>};
  if(story==='01.08' && mode===2) return {caption:'Bir geçişte ölçülen yollar aynı ölçektedir. İdeal makinede giriş ve çıkış işlerini karşılaştır.',
    frame:()=><>{[b,c].map((v,i)=><g key={i}><text x="24" y={56+i*55}>{i?'Çıkış':'Giriş'} · {v} cm</text>
      <Line x={134} y={50+i*55} X={134+3*v} Y={50+i*55} color={i?green:blue}/></g>)}</>};
  if(story==='01.09') {
    const radius=34+b*.55;
    return {duration:results[3][1],caption:'Üstten görünüm. Mavi hız oku yola teğet, kırmızı ivme oku merkeze doğrudur. Oklar farklı birimlerde ölçeklenmiştir.',
      frame:t=>{const angle=a*t/b, cos=Math.cos(angle), sin=Math.sin(angle), x=240+radius*cos,y=86-radius*sin;
        return <><circle cx="240" cy="86" r={radius} stroke={ink} strokeWidth="13" fill="none"/><circle cx="240" cy="86" r={radius} stroke="white" strokeDasharray="5 6" fill="none"/><Ball x={240} y={86} r={3} color={ink}/>
          <Ball x={x} y={y}/><Arrow x={x} y={y} dx={-2*a*sin} dy={-2*a*cos} color={blue}/>
          <Arrow x={x} y={y} dx={-.72*first*cos} dy={.72*first*sin}/></>;}}
  }
  if(story==='01.10' && mode===0) return {duration:2,caption:'İşaretli nokta tekerlekle birlikte döner. Yere değdiği anda noktanın yere göre hızını kontrol et.',
    frame:t=>{const x=48+24*a*t, angle=a*t;
      return <><Track/><circle cx={x} cy="92" r="24" fill="var(--tint)" stroke={ink} strokeWidth={b?5:2}/>
        {[0,1,2,3,4,5].map(i=><Line key={i} x={x} y={92} X={x+22*Math.cos(angle+i*tau/6)} Y={92+22*Math.sin(angle+i*tau/6)} color={blue}/>)}
        <Line x={x} y={92} X={x-24*Math.sin(angle)} Y={92+24*Math.cos(angle)}/><Ball x={x-24*Math.sin(angle)} y={92+24*Math.cos(angle)} r={5} color={red}/></>;}}
  if(story==='01.10') return {duration:4,caption:'Kütlenin eksene uzaklığını küçült. Dış tork yokken aynı sürede aldığı açı nasıl değişiyor?',
    frame:t=>{const r=17*a, angle=second*t,x=240+r*Math.cos(angle),y=87-r*Math.sin(angle);
      return <><circle cx="240" cy="87" r={r} fill="none" stroke={thin}/><Line x={240} y={87} X={x} Y={y}/><Ball x={x} y={y}/><Ball x={240} y={87} r={3} color={ink}/></>;}}
  if(story==='01.11') return {duration:first,unit:'yıl',landmark:[first/2,'En uzak konum'],caption:'Bir turu ilerlet. Renkli dilim son 1/12 periyotta taranan alandır. En yakın ve en uzak konumda dilimin biçimini karşılaştır.',
    frame:t=>{const r=44+4*a, phase=t/first, focus=238+r*b;
      const arc=Array.from({length:25},(_,i)=>{
        const [x,y]=orbitalPosition(r,b,phase-(1-i/24)/12);
        return [focus+x,91-y];
      });
      const [x,y]=arc.at(-1);
      return <><ellipse cx="238" cy="91" rx={r} ry={r*Math.sqrt(1-b*b)} fill="none" stroke={thin} strokeWidth="3"/>
        <polygon points={[[focus,91],...arc].map(p=>p.join(',')).join(' ')} fill={green} opacity=".3"/>
        <Ball x={focus} y={91} color={red} r={6}/><Ball x={x} y={y}/></>;}}
  if(story==='01.12' && mode===0) return {caption:'Çevrimi kaydır. Denge konumunda hızın, uçlarda ivmenin büyüklüğünü karşılaştır.',
    frame:()=><><Track/><Line x={240} y={55} X={240} Y={124} dash="4 4"/><Spring x={36} end={219+12*first} y={102}/>
      <Block x={240+12*first} y={115} label="m"/><Arrow x={240+12*first} y={76} dx={2.2*second} dy={0} color={blue}/></>};
  if(story==='01.12') return {duration:8,caption:'Soldaki ipli ve sağdaki yaylı sarkaç uçtan başlar. Boyu veya kütleyi değiştirip aynı sürede tamamladıkları salınımları say.',
    frame:t=>{const angle=.16*Math.cos(t*tau/first),length=50+14*a, x=125+length*Math.sin(angle),y=29+length*Math.cos(angle);
      const springEnd=330+38*Math.cos(t*tau/second);
      return <><Line x={125} y={29} X={x} Y={y}/><Ball x={x} y={y}/><Ball x={125} y={29} r={3} color={ink}/>
        <Spring x={238} end={springEnd-21} y={91}/><Block x={springEnd} y={103} label="m" color={green}/></>;}}
  return null;
}

function Player({ scene }) {
  const [fraction,setFraction]=useState(0), [playing,setPlaying]=useState(false);
  const label=useId();
  useEffect(()=>{
    if(!playing) return;
    const start=performance.now(), initial=fraction;
    // Bir yörünge veya uzun bir deneyi ekranda en çok sekiz saniyeye sığdır.
    const period=Math.min(8,Math.max(2,scene.duration))*1000;
    const timer=setInterval(()=>{
      const next=Math.min(1,initial+(performance.now()-start)/period);
      setFraction(next);
      if(next>=1)setPlaying(false);
    },40);
    return ()=>clearInterval(timer);
  },[playing,scene.duration]); // Başlangıç karesi yalnız oynatılırken yakalanır.
  const time=fraction*(scene.duration || 0);
  return <figure className="mech-scene">
    <svg viewBox="0 0 480 172" role="img" aria-labelledby={label}>{scene.frame(time)}</svg>
    <figcaption id={label}>{scene.caption}</figcaption>
    {scene.duration>0 && <div className="mech-clock">
      <button type="button" className="btn btn-primary" onClick={()=>{if(fraction>=1)setFraction(0);setPlaying(!playing);}}>{playing?'Duraklat':'Oynat'}</button>
      <button type="button" className="btn btn-secondary" onClick={()=>{setPlaying(false);setFraction(0);}}>Başa al</button>
      {scene.landmark && <button type="button" className="btn btn-secondary" onClick={()=>{
        setPlaying(false);setFraction(scene.landmark[0]/scene.duration);
      }}>{scene.landmark[1]}</button>}
      <label>Deney zamanı · {n(time)} / {n(scene.duration)} {scene.unit || 's'}
        <input type="range" min="0" max="1000" value={Math.round(fraction*1000)} onChange={e=>{setPlaying(false);setFraction(Number(e.target.value)/1000);}}/></label>
    </div>}
  </figure>;
}
export default function MechanicsScene({story,mode,values,result}) {
  const scene=apparatus(story,mode,values,result);
  return scene && <Player scene={scene}/>;
}
