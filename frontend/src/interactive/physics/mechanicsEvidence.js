// Equations and observations correspond to the selected apparatus, including sign and limiting cases.
export function evidence(id,mode,[a,b,c],result) {
  const [x,y,z]=result.map(r=>r[1]);
  const n=v=>typeof v==='number'?Number((Math.abs(v)<1e-9?0:v).toFixed(2)).toLocaleString('tr-TR'):v;
  if(id==='01.01') return ['Δx = v₀t + ½at²',`v–t grafiğinin işaretli alanı ${n(y)} m. Son hız ${n(x)} m/s.`];
  if(id==='01.02') return mode===0?['R² = x² + y²',`Dik bileşenleri ${a} ve ${b} m olan okun uzunluğu ${n(x)} m.`]:['vbağıl = vcisim − vgözlemci',`Gözlemciye göre hız ${n(x)} m/s. ${x===0?'Araçlar birbirine göre duruyor.':x<0?'Cisim batıya gidiyor görünür.':'Cisim doğuya gidiyor görünür.'}`];
  if(id==='01.03') {
    if(mode===0)return ['ΣF = ma',a<=8?`Çekiş ${a} N, statik sürtünme aynı büyüklükte. Sandık duruyor.`:`Kayma başladı. Net kuvvet ${a} − 6 = ${a-6} N. 2 kg sandığın ivmesi ${n(y)} m/s².`];
    if(mode===1)return ['ΣFₓ = F cos 30° − 4',`Yatay bileşke ${n(x)} N. Düşey dengeyi sağlayan normal kuvvet ${n(z)} N.`];
    return ['F₍A→B₎ = −F₍B→A₎',mode===2?x:`Seçilen cisim üzerindeki temas kuvveti ${x} N. Diğer cismin oku ters yöndedir.`];
  }
  if(id==='01.04')return mode===0?['v = gt',`Vakumda hız ${n(x)}, dirençli ortamda ${n(y)} m/s. Eğim ivmeyi verir.`]:mode===1?['x = vₓt  ·  y = h + vᵧ₀t − ½gt²',`Düşey hareket uçuş süresini belirler. Yatay hız × ${n(x)} s = ${n(y)} m menzil.`]:['R = v₀² sin(2θ) / g',`Tümleyen açılar aynı ${n(x)} m menzili verir. Uçuş süreleri ${n(z)} ve ${n(result[3][1])} s.`];
  if(id==='01.05')return mode===0?['Eₚ + Eₖ + Eısıl = 100 J',`${n(x)} + ${n(y)} + ${n(z)} = 100 J. Isıl pay yükseldikçe aynı yükseklikte kinetik enerji azalır.`]:mode===1?['W = FₓΔx  ·  P = W/Δt',`İş ${n(x)} J. Aynı işi ${c} saniyede yapan kuvvetin ortalama gücü ${n(y)} W.`]:['½kΔx² = mgh',`Yayın verdiği ${n(x)} J, ${n(y)} cm dikey yükselmeye yeter.`];
  if(id==='01.06')return mode===0?['Σpönce = Σpsonra',`1·(${n(x)}) + 2·(${n(y)}) = ${n(z)} kg·m/s. ${b?'Arabalar aynı hızda.':'Negatif son hız geri sekmeyi gösterir.'}`]:['J = F̄Δt = Δp',`Birinci arabaya ${n(x)}, ikinciye ${n(y)} N·s itme aktarılır. Toplamları sıfırdır.`];
  if(id==='01.07')return [
    ['Στ = −10(x₁ + x₂)',`Destek çevresinde moment ${n(y)} N·m. ${y===0?'Kiriş dönme dengesinde.':y>0?'Kiriş saat yönünün tersine dönme eğiliminde.':'Kiriş saat yönünde dönme eğiliminde.'}`],
    ['τçift = Fd',`Net kuvvet 0 N iken moment ${n(y)} N·m. İki denge koşulunu ayrı kontrol et.`],
    ['τ = Fr sin θ',`Dik uzaklık ${n(x)} m, moment ${n(y)} N·m. Kuvvetin eksenden geçen bileşeni döndürmez.`],
    ['xₘ = Σmx / Σm',`Kütle merkezi ${n(x)} m. Destek aralığı −1 ile +1 m. ${y}.`],
  ][mode];
  if(id==='01.08')return mode===0?['η = Wçıkış / Wgiriş',`Yararlı iş 120 J. ${b}% verimde giriş işi ${n(z)} J, ipte kuvvet ${n(x)} N.`]:mode===1?['F · rkuvvet = P · ryük',`${n(x)} N × ${a} cm = 60 N × ${b} cm. Kuvvet kazancı ${n(y)}.`]:['Fgiriş · sgiriş = Fçıkış · sçıkış',`Giriş kuvveti ${n(x)} N. Karşılaştırılan yollar: ${y}.`];
  if(id==='01.09')return ['aₘ = v²/r  ·  μmin = v²/(rg)',`İçe ivme ${n(x)} m/s². Düz virajda gereken sürtünme katsayısı en az ${n(y)}.`];
  if(id==='01.10')return mode===0?['vtepe = 2vmerkez',`Yerdeki anlık temas noktasında hız sıfır, tepede ${n(y)} m/s. Dönme enerjisi ${n(result[3][1])} J.`]:['L = Iω',`I = ${n(x)} kg·m², ω = ${n(y)} rad/s. Çarpımları ${n(z)} kg·m²/s.`];
  if(id==='01.11')return ['T² / a³ = sabit',`T = ${n(x)} yıl. Güneş yakınında hız oranı ${n(y)}, çekim oranı ${n(z)}. Alan hızı sabit kalır.`];
  return mode===0?['a = −ω²x  ·  vₘₐₓ = ωA',`x = ${n(Math.abs(x)<1e-9?0:x)} cm. ${Math.abs(x)<1e-8?'Denge geçişinde ivme sıfır ve sürat en büyük.':Math.abs(y)<1e-8?'Dönüş noktasında hız sıfır. İvme dengeye yönelir.':'İvme dengeye yönelir. Hızın işareti cismin hangi yöne gittiğini gösterir.'}`]:['Tip = 2π√(ℓ/g)  ·  Tyay = 2π√(m/k)',`İpli sarkaç ${n(x)} s, yaylı sarkaç ${n(y)} s sürede bir tur tamamlar.`];
}
