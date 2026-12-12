import { orbitalPosition } from './mechanics.js';

const fmt=x=>Number((Math.abs(x)<1e-8?0:x).toFixed(2)).toLocaleString('tr-TR');

// Bars always share one physical unit and a common zero.
function quantities(id,mode,[a,b,c],r,t) {
  const [x,y,z,w]=r.map(row=>row[1]);
  if(id==='01.01') {
    const reversal=a<0?Math.min(b,-a/2):0, left=-(a*reversal+reversal**2);
    return ['Yol ve yer değiştirme','m',[['Alınan yol',y+2*left],['Yer değiştirme',y]]];
  }
  if(id==='01.02') return mode===0?['Ok uzunlukları','m',[['Doğu bileşeni',a],['Kuzey bileşeni',b],['Bileşke',x]]]:['Referans sistemleri','m/s',[['Cisim · yere göre',a],['Gözlemci · yere göre',b],['Cisim · gözlemciye göre',x]]];
  if(id==='01.03') {
    if(mode===0)return ['Yatay kuvvet dengesi','N',[['Çekme',a],['Sürtünme',-x],['Bileşke',a-x]]];
    if(mode===1)return ['Yatay kuvvet dengesi','N',[['Eğik kuvvetin x bileşeni',a*Math.cos(Math.PI/6)],['Sola çekiş',-4],['Bileşke',x]]];
    if(mode===3)return ['Etkileşen cisimler','N',[['A üzerine',-a],['B üzerine',a]]];
    return null;
  }
  if(id==='01.04'){
    if(mode===0)return ['Aynı anda iki ortam','m/s',[['Vakum',x],['Dirençli ortam',y]]];
    if(mode===1)return ['Anlık hız bileşenleri','m/s',[['Yatay hız',a],['Düşey hız',b-10*t]]];
    return ['Havada kalma süresi','s',[['Birinci top',z],['İkinci top',w]]];
  }
  if(id==='01.05')return mode===0?['Enerji bütçesi','J',[['Çekim potansiyeli',x],['Kinetik',y],['Isıl',z]]]:mode===1?['Yol boyunca iş','J',[['Bu ana kadar',x*t/c],['Yolun sonunda',x]]]:['Dönüşen enerji','J',[['Başta yay',x],['Tepede çekim',x]]];
  if(id==='01.06'){
    if(mode===1)return ['Temas boyunca itme','N·s',[['Birinci araba',a*Math.min(t,b)],['İkinci araba',-a*Math.min(t,b)]]];
    return ['Sistemin anlık momentumu','kg·m/s',[['1 kg araba',t<6/a?a:x],['2 kg araba',t<6/a?0:2*y],['Toplam',a]]];
  }
  if(id==='01.07') {
    if(mode===0)return ['Desteğe göre moment','N·m',[['İlk yük',-10*a],['İkinci yük',-10*b],['Toplam',y]]];
    if(mode===1)return ['Kuvvet çiftinin bileşenleri','N',[['Birinci kuvvet',b],['İkinci kuvvet',-b],['Bileşke',0]]];
    if(mode===2)return ['Menteşeye göre uzunluk','m',[['Kol',b],['Dik uzaklık',x]]];
    return ['Destek sınırları','m',[['Sol sınır',-1],['Ağırlık doğrusu',x],['Sağ sınır',1]]];
  }
  if(id==='01.08')return mode===0?['Kaldırma işi','J',[['Giriş',z],['Yararlı',w],['Kayıp',z-w]]]:['Makinede kuvvet','N',[['Giriş',x],['Yük',60]]];
  if(id==='01.09')return ['İvmenin üstten görünümde bileşenleri','m/s²',[['Doğu',-x*Math.cos(a*t/b)],['Kuzey',-x*Math.sin(a*t/b)],['Büyüklük',x]]];
  if(id==='01.10')return mode===0?['Kinetik enerjinin dağılımı','J',[['Öteleme',z],['Dönme',w]]]:['Merkeze yaklaşma','rad/s',[['İlk açısal sürat',1],['Son açısal sürat',y]]];
  if(id==='01.11')return ['Odaktan uzaklık','AB',[['En yakın',a*(1-b)],['Şu anda',Math.hypot(...orbitalPosition(a,b,t/x))],['En uzak',a*(1+b)]]];
  if(mode===1)return ['Salınımların periyodu','s',[['İpli sarkaç',x],['Yaylı sarkaç',y]]];
  const potential=100*(x/a)**2;
  return ['Bir çevrimde enerji paylaşımı','%',[['Yay potansiyeli',potential],['Kinetik',100-potential]]];
}
export default function ComparisonMeter({story,mode,values,result,time}) {
  const data=quantities(story,mode,values,result,time);
  if(!data)return null;
  const [title,unit,rows]=data;
  const max=Math.max(...rows.map(([,v])=>Math.abs(v)),.001),signed=rows.some(([,v])=>v<-.00001);
  return <section className="ms-panel ms-balance"><h3>{title}</h3>
    {rows.map(([label,v],i)=><div key={label} className="ms-bar-row"><span>{label}</span>
      <div className={'ms-bar-track'+(signed?' signed':'')}><i style={{left:(signed?50+Math.min(0,v/max)*50:0)+'%',width:(Math.abs(v)/max*(signed?50:100))+'%',background:['var(--pen-blue)','var(--pen-red)','var(--pen-green)'][i]}}/></div>
      <strong>{fmt(v)} {unit}</strong></div>)}
  </section>;
}
