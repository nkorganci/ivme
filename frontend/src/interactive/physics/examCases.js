// Each case is an original worked setup. Its answer is measured by the same model as the bench.
function problem(name, mode, inputs, output, prompt, method, trap) {
  return {name, mode, inputs, output, prompt, method, trap};
}
export const examCases = {
  '01.01': [
    problem('Gidiş ve dönüş',0,[-4,4],1,'Başlangıç hızı −4 m/s olan araba +2 m/s² ivmeyle 4 s gider. Yer değiştirmesi kaç metredir?','v–t doğrusunu sıfırdan geçtiği yerde böl. İlk üçgen −4 m, ikinci üçgen +4 m verir. Toplam alan sıfır, gidilen yol 8 m olur.','Yol için alanların büyüklükleri toplanır.'),
    problem('Yavaşlarken pozitif ivme',0,[-6,2],0,'Sola 6 m/s ile giden cismin ivmesi sağa 2 m/s². İki saniye sonraki işaretli hızı nedir?','Sağı pozitif seç. v = v₀ + at = −6 + 2·2 = −2 m/s. Cisim hâlâ sola gider.','İvmenin işareti tek başına hareket yönünü vermez.'),
    problem('Grafikten yer değiştirme',0,[2,3],1,'İlk hızı 2 m/s olan cisim +2 m/s² ivmeyle 3 s hareket ediyor. Yer değiştirmeyi bul.','Son hız 8 m/s. v–t yamuğunun alanı (2 + 8)·3/2 = 15 m.','Son hızı süreyle çarpmak tüm aralığı sabit hızlı varsayar.'),
  ],
  '01.02': [
    problem('İki dik yol',0,[-6,8],0,'6 m batıya ve 8 m kuzeye yürüyen kişinin yer değiştirme büyüklüğü kaç metredir?','Okları uç uca taşı. Dik üçgende büyüklük √(6² + 8²) = 10 m.','14 m yürünmüş yoldur.'),
    problem('Trende yön değiştiren hız',1,[4,9],0,'İki araç doğuya 4 ve 9 m/s ile gidiyor. Hızlı araçtan yavaş aracın hızı kaç m/s görünür? Doğu pozitif.','Önce gözlemciyi seç. vbağıl = vcisim − vgözlemci = 4 − 9 = −5 m/s.','Gözlemciyi değiştirince farkın işareti değişir.'),
  ],
  '01.03': [
    problem('Temasın iki tarafı',3,[7,1],0,'A kutusu B kutusunu sağa 7 N ile itiyor. Sağı pozitif al. B üzerindeki temas kuvveti kaç N?','Diyagramı çizilen cismi B seç. A’dan B’ye sağa yönelen ok +7 N verir.','Tepki oku A üzerinde çizilir.'),
    problem('Etki ve tepki',3,[8,0],0,'A, B’yi sağa 8 N ile iterken B’nin A’ya uyguladığı temas kuvveti kaç N?','Etkileşim çiftinin büyüklükleri eşittir. A üzerindeki ok sola yönelir, değeri −8 N olur.','İki oku tek cismin net kuvvetinde toplama.'),
    problem('Kayma eşiğini aş',0,[12],1,'2 kg sandıkta statik sınır 8 N, kayma sürtünmesi 6 N. 12 N ile çekince ivme kaç m/s²?','12 > 8 olduğu için sandık kayar. Net kuvvet 12 − 6 = 6 N. a = 6/2 = 3 m/s².','Hareket başladıktan sonra statik sınırı çıkarmak hatalıdır.'),
    problem('Eğik kuvveti ayır',1,[8,2],0,'8 N kuvvet yatayla 30° yapıyor, karşı yönde 4 N var. Net yatay kuvvet kaç N?','Yatay bileşen 8 cos30°. Net kuvvet 4√3 − 4 ≈ 2,93 N.','Düşey bileşen yatay ivme oluşturmaz.'),
    problem('Aynı kuvvet, farklı kütle',1,[0,4],1,'4 kg sandık sola 4 N ile çekiliyor. Sağı pozitif al. İvmesi kaç m/s²?','Önce işaretli net kuvveti yaz. a = −4/4 = −1 m/s².','Kuvvetin birimi N, ivmeninki m/s².'),
  ],
  '01.04': [
    problem('Dirençli düşüş',0,[2],0,'Vakumda durgun bırakılan cismin 2 s sonraki sürati kaç m/s? g = 10 m/s².','Vakumda ivme sabit. v = gt = 20 m/s. Dirençli ortamın eğrisi aynı anda bunun altında kalır.','Sınır hız dirençli ortamın özelliğidir.'),
    problem('Düşey atışın tepesi',1,[0,10,5],2,'Yerden 5 m yukarıdaki top 10 m/s ile dik yukarı atılıyor. Yerden en büyük yüksekliği kaç m?','Tepede vy = 0. Ek yükselme 10²/(2·10) = 5 m. Başlangıç yüksekliğiyle toplam 10 m.','Tepede yerçekimi ivmesi sürer.'),
    problem('Yatay atışta iki eksen',1,[8,0,20],1,'20 m yükseklikten 8 m/s yatay hızla bırakılan topun menzili kaç m?','Düşeyde 20 = 5t² ile t = 2 s. Yatayda x = 8·2 = 16 m.','Yatay sürat düşme süresini belirlemez.'),
    problem('Tümleyen açılar',2,[30],2,'Aynı kottan 20 m/s ile 30° ve 60° açılarla atılan iki toptan 30° ile atılanın uçuş süresi kaç s?','Düşey ilk hız 20 sin30° = 10 m/s. Aynı kota dönüş 2vy/g = 2 s.','Eşit menzil eşit uçuş süresi gerektirmez.'),
  ],
  '01.05': [
    problem('Aynı işin süresi',1,[8,4,2],1,'Hareket yönünde 8 N kuvvet 4 m boyunca 2 s etkirse ortalama gücü kaç W olur?','İş 8·4 = 32 J. Güç işi süreye bölerek 16 W bulunur.','Süre değişince aynı işin gücü değişebilir.'),
    problem('Yükseklikten sürate',0,[2,0],1,'2 kg cisim 5 m’den 2 m’ye sürtünmesiz iner. Durgun başladıysa son kinetik enerjisi kaç J?','Kaybedilen potansiyel enerji mgΔh = 2·10·3 = 60 J kinetiğe dönüşür.','Hesapta son yüksekliği değil yükseklik farkını kullan.'),
    problem('Isıyı hesaba kat',0,[1,25],2,'2 kg cisim 5 m’den 1 m’ye inerken açığa çıkan enerjinin %25’i ısıl enerjiye dönüşüyor. Kaç J ısı açığa çıkar?','Potansiyel kayıp 80 J. Isıl pay 80/4 = 20 J, kinetik pay 60 J.','Sürtünmeli sistemde mekanik enerji azalabilir.'),
    problem('Negatif iş',1,[-6,3,2],0,'3 m sağa giden cisme sola doğru 6 N kuvvet uygulanıyor. Bu kuvvetin yaptığı iş kaç J?','Yer değiştirme boyunca kuvvetin işaretli bileşeni −6 N. Alan −6·3 = −18 J.','Kuvvetin büyüklüğünü kullanmak işareti kaybettirir.'),
    problem('Yaydan rampaya',2,[40],1,'100 N/m yay 40 cm sıkışık. 1 kg cisim sürtünmesiz rampada kaç cm yükselir?','40 cm = 0,4 m. Yay enerjisi ½·100·0,4² = 8 J. mgh = 8 ile h = 0,8 m = 80 cm.','Sıkışma iki katına çıkınca enerji dört katına çıkar.'),
  ],
  '01.06': [
    problem('Kuvvet darbesi',1,[8,.5],0,'0,5 s boyunca ortalama 8 N kuvvet alan birinci arabaya aktarılan itme kaç N·s?','F–t alanı 8·0,5 = 4 N·s. Bu alan momentum değişimine eşittir.','İtme ile kuvvetin birimleri farklıdır.'),
    problem('Esnek çarpışmada geri sekme',0,[9,0],0,'1 kg araba 9 m/s ile duran 2 kg arabaya esnek çarpıyor. İlk arabanın son hızı kaç m/s?','Momentum v₁ + 2v₂ = 9. Esneklikte ayrılma bağıl hızı v₂ − v₁ = 9. Birlikte çözünce v₁ = −3 m/s.','Geri seken arabanın momentumu negatif işaretlidir.'),
    problem('Birlikte hareket',0,[6,1],0,'1 kg araba 6 m/s ile duran 2 kg arabaya çarpıp kenetleniyor. Ortak hız kaç m/s?','Dış itme yok. 1·6 = (1 + 2)v ile v = 2 m/s.','Kenetlenmede kinetik enerjinin korunmasını bekleme.'),
  ],
  '01.07': [
    problem('Kapının menteşesi',2,[30,2],1,'2 m kolun ucundaki 10 N kuvvet kolla 30° yapıyor. Tork büyüklüğü kaç N·m?','Dik uzaklık 2 sin30° = 1 m. Tork 10·1 = 10 N·m.','Kuvvet kolu, eksenden etki doğrusuna dik uzaklıktır.'),
    problem('Net kuvvet sıfırken dönme',1,[2,6],1,'Zıt yönlü iki 6 N kuvvetin doğrultuları arası 2 m. Kuvvet çiftinin momenti kaç N·m?','Bileşke kuvvet sıfır. Çiftin momenti bir kuvvet ile iki doğrultu arası uzaklığın çarpımıdır: 6·2 = 12.','Denge için hem net kuvvet hem net tork sıfır olmalıdır.'),
    problem('Eşit yüklerin merkezi',0,[-1,3],0,'Kütlesiz kirişin −1 ve +3 m noktalarında eşit ağırlıklar var. Ağırlık doğrusu hangi x konumundan geçer?','Eşit ağırlıkta konumların ortalaması alınır: (−1 + 3)/2 = +1 m.','Eşit olmayan kütleler için ağırlıklı ortalama gerekir.'),
  ],
  '01.08': [
    problem('Kaldıraç kolları',1,[16,4],0,'60 N yükün kolu 4 cm, dik uygulanan kuvvetin kolu 16 cm. Denge kuvveti kaç N?','Momentleri eşitle: F·16 = 60·4. F = 15 N.','Kuvvet kolunu destekten ölç.'),
    problem('Verimli yük kaldırma',0,[4,75],0,'120 N yükü 1 m kaldırırken ip 4 m çekiliyor. Verim %75 ise çekme kuvveti kaç N?','Yararlı iş 120 J, giriş işi 120/0,75 = 160 J. F = 160/4 = 40 N.','Gerçek makinede giriş işi yararlı işten büyük olabilir.'),
  ],
  '01.09': [
    problem('Tur süresini oku',0,[10,10],3,'10 m yarıçaplı çemberde 10 m/s ile giden cismin bir turu kaç s sürer?','Çevre 2πr. T = 2πr/v = 2π ≈ 6,28 s.','Bir turda yer değiştirme sıfır olsa da alınan yol çevredir.'),
    problem('Merkeze yönelen ivme',0,[10,25],0,'25 m yarıçaplı çemberde 10 m/s süratle dönen cismin merkezcil ivmesi kaç m/s²?','a = v²/r = 100/25 = 4. Hız teğetsel, ivme merkeze yönelir.','Sabit sürat, hız vektörünün sabit olduğu anlamına gelmez.'),
    problem('Virajda tutunma',0,[10,20],1,'Düz bir virajda r = 20 m, v = 10 m/s ve g = 10 m/s². Kaymamak için en küçük sürtünme katsayısı nedir?','Gerekli içe kuvvet mv²/r. Sınırda μmg = mv²/r ile μ = 0,5.','Merkezcil kuvveti sürtünmeye eklenen ikinci bir kuvvet gibi toplama.'),
  ],
  '01.10': [
    problem('Tekerleğin üst noktası',0,[4,0],1,'Kaymadan yuvarlanan diskin merkezi 4 m/s ile sağa gider. En üst noktasının yere göre sürati kaç m/s?','Tepe noktasında öteleme ve dönmeden gelen hızlar aynı yönlüdür: 4 + 4 = 8 m/s.','Temas noktasında aynı iki hız birbirini götürür.'),
    problem('Halkada enerji paylaşımı',0,[4,1],3,'2 kg halka 4 m/s merkez hızıyla kaymadan yuvarlanıyor. Dönme enerjisi kaç J?','Halkada I = mR² ve ω = v/R. Dönme enerjisi ½mv² = 16 J.','Aynı kütleli dolu diskin eylemsizlik momenti halkanın yarısıdır.'),
    problem('Yarıçap küçülünce',1,[1],1,'Dış tork yok. Noktasal kütle 2 m yarıçapta 1 rad/s ile dönerken 1 m’ye çekiliyor. Son açısal sürat kaç rad/s?','L = mr²ω sabit. Yarıçap yarıya inince I dörtte bire ve ω dört katına gider.','Açısal hızın kendisi korunan nicelik değildir.'),
  ],
  '01.11': [
    problem('Yörüngede çekim oranı',0,[2,.5],2,'Yarı büyük eksen 2 AB ve dışmerkezlik 0,5. En yakındaki çekim kuvveti en uzaktakinin kaç katıdır?','Yakın uzaklık a(1−e) = 1 AB, uzak konum 3 AB. Ters kare yasasıyla oran 3² = 9.','Uzaklığı elipsin merkezinden değil odaktaki yıldızdan ölç.'),
    problem('Yarı büyük eksenden periyot',0,[4,.4],0,'Güneş çevresinde yarı büyük ekseni 4 AB olan gezegenin periyodu kaç yıldır?','Dünya birimleriyle T² = a³. T = √64 = 8 yıl. Eşit sürelerde odaktan taranan alanlar eşittir.','Periyot hesabına elipsin uzun ekseninin tamamını koyma.'),
  ],
  '01.12': [
    problem('Denge noktasından ilk geçiş',0,[6,25],1,'Genliği 6 cm, açısal frekansı 2 rad/s olan cisim +A ucundan bırakılıyor. İlk denge geçişindeki işaretli hız kaç cm/s?','İlk geçiş T/4 anındadır. Cisim sola gittiği için v = −ωA = −12 cm/s. Aynı anda x ve a sıfırdır.','Uçta hız sıfırdır. Dengede sıfıra inen nicelik geri çağırıcı kuvvettir.'),
    problem('Sarkacın boyunu dört katına çıkar',1,[4,1],0,'Küçük açılı ipli sarkaçta boy 4 m, g = 10 m/s². Periyot kaç s?','T = 2π√(ℓ/g) = 2π√0,4 ≈ 3,97 s. Boyu 1 m olan sarkaca göre periyot iki katına çıkar.','İpli sarkacın periyodunda kütle yoktur; yaylı sarkaçta kütle etkilidir.'),
  ],
};

export function targetFor(example,model) {
  const target=model.measure(...example.inputs)[example.output][1];
  for(const [i,control] of model.controls.entries()) {
    const options=control.choices?control.choices.map((_,k)=>k):[control.min,control.max];
    for(const value of options) {
      const start=example.inputs.slice(); start[i]=value;
      if(Math.abs(model.measure(...start)[example.output][1]-target)>.02) return {target,start,index:i};
    }
  }
  return null;
}
