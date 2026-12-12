// A and B differ in exactly one control; measurements come from the workshop model.
const pair=(mode,a,b,title,prompt,reason)=>({mode,a,b,title,prompt,reason});
export const electricExperiments={
  '02.01':[
    pair(0,[8,0],[8,1],'Yaklaştırma ve dokunma','Negatif küre nötr küreye yalnız yaklaştırılırsa B net yük kazanır mı? Dokunup ayırınca ne değişir?','Yaklaştırmada B’nin yükleri ayrışır. Dokunmada özdeş küreler toplam −8 e yükü paylaşır ve her kürede −4 e kalır.'),
    pair(1,[0],[1],'Aynı yük, iki malzeme','Aynı noktaya fazla elektron bırak. Yük hangi malzemede yüzeye yayılır?','İletkende hareketli yükler elektrostatik dengeye ulaşana kadar yer değiştirir. Kuru yalıtkanda fazla yük bırakıldığı bölgeye yakın kalır.'),
  ],
  '02.02':[
    pair(0,[2,1],[2,-1],'Deneme yükünü ters çevir','Aynı noktada deneme yükünün işaretini değiştirince alan ve kuvvet oklarından hangisi döner?','Kaynak yükleri ve probun yeri sabit olduğundan E değişmez. F = qE olduğu için negatif yükte kuvvet ters yöne döner.'),
    pair(3,[2,0],[4,0],'Uzaklığı ikiye katla','Aralığı 2 m’den 4 m’ye çıkar. İtme kuvveti yarıya mı, dörtte bire mi iner?','F uzaklığın karesiyle ters orantılıdır. 9 N yerine 2,25 N ölçülür.'),
    pair(0,[3,1],[5,1],'Sıfır alanı bul','İki eşit pozitif yükün ortasında probun alanı ve potansiyeli ne olur?','Ortada alan okları eşit ve zıttır. Potansiyeller skaler toplanır: E = 0 iken V = 3600 V.'),
    pair(0,[5,1],[5,2],'Potansiyel ve enerji','Aynı noktada deneme yükünü ikiye katladığında voltmetrenin ve potansiyel enerjinin değerlerini tahmin et.','Konum sabitken V = 3600 V kalır. U = qV ile enerji 3,6 mJ’den 7,2 mJ’ye çıkar.'),
    pair(1,[2,0],[2,4],'Yol mu, uç noktalar mı?','Yatay ilerleme aynı kalırken düşey sapma ekle. Alanın yaptığı iş değişir mi?','Düşey adım alana diktir. Her iki durumda ΔV = −200 V ve alanın işi −qΔV = 400 µJ.'),
    pair(2,[4,0,2],[4,1,2],'Levhalar arasında sapma','Aynı hızla giren yükün işaretini ters çevir. İki saniye sonra hangi koordinat değişir?','Yatay kuvvet sıfırdır: x = 8 m. Düşey ivme qE/m işaret değiştirir; düşey konum +8 m yerine −8 m olur.'),
  ],
  '02.03':[
    pair(1,[2,0,4,2],[2,0,8,2],'Tel boyunu ikiye katla','Aynı malzemede telin kesiti ve gerilim sabitken boy iki katına çıkarsa akım ne olur?','R = ρℓ/A ile direnç 2 Ω’dan 4 Ω’a çıkar. 6 V kaynakta akım 3 A’den 1,5 A’e iner.'),
    pair(0,[3,6,0],[3,6,1],'Aynı dirençleri yeniden bağla','3 Ω ve 6 Ω dirençlerde seri bağlantıdan paralele geçince kaynak akımı artar mı?','Seride eşdeğer 9 Ω, paralelde 2 Ω. Kaynak gerilimi 6 V kalırken akım yaklaşık 0,67 A’den 3 A’e çıkar.'),
    pair(1,[3,0,6,2],[3,1,6,2],'Özdeş üreteçleri bağla','Üç özdeş ideal pili seri yerine aynı yönde paralel bağla. Telin uçlarındaki gerilim ne olur?','Seride gerilimler toplanır ve 9 V olur. Paralelde ortak uçlar arasında tek pil gerilimi olan 3 V ölçülür.'),
    pair(0,[2,6,0],[2,6,1],'Parlaklık sırasını tersine çevir','Sabit dirençli iki lambadan hangisi seride, hangisi paralelde daha parlaktır?','Seride akım ortaktır ve P = I²R ile 6 Ω daha parlaktır. Paralelde gerilim ortaktır ve P = V²/R ile 2 Ω daha parlaktır.'),
  ],
  '02.04':[
    pair(0,[1,2,1,0],[1,2,1,1],'Aynı levhalar, farklı bağlantı','Başlangıçta 6 V’a yükle. Aralığı iki katına çıkarırken pil bağlı kalırsa ve önceden ayrılırsa hangi nicelik sabit kalır?','İki durumda da C = 0,5 µF. Pil bağlıyken V = 6 V kalır ve Q = 3 µC olur. Önceden ayrılmışken Q = 6 µC kalır ve V = 12 V olur.'),
  ],
  '02.05':[
    pair(4,[0,3],[90,3],'Mıknatıs çevresinde pusula','Aynı uzaklıkta eksenden ekvatora geçerken pusulanın kuzey ucu nasıl döner?','Dipol alanı eksende manyetik moment yönünde, ekvatorda ters yöndedir. Aynı uzaklıkta eksendeki büyüklük iki katıdır.'),
    pair(1,[1],[2],'Akımı tersine çevir','Telin sağındaki pusulayı sabit tut. Akım sayfadan dışarı yerine içeri yönelirse pusula ne gösterir?','Sağ elin başparmağını akım yönüne çevir. Telin sağında alan, dışarı akımda sayfa düzleminde yukarı; içeri akımda aşağı yönelir.'),
    pair(3,[2,2],[2,4],'Bobinde alan şiddeti','Aynı uzun bobinde sarım yoğunluğu sabitken akımı iki katına çıkar. Alanın büyüklüğü ve yönü ne olur?','B = μ₀nI. Alanın büyüklüğü iki katına çıkar; akımın işareti değişmediği için yönü korunur.'),
    pair(2,[2,2,0],[2,2,90],'Kuvvet ile torku ayır','Etkin kenar alana dik kalırken çerçeve normalini 0°’den 90°’ye getir. Kuvvet mi, tork mu değişir?','Kenar kuvveti Bİℓ = 4 N kalır. Tork BİA sinθ ile sıfırdan 4 N·m’ye çıkar. Açı alanla çerçeve normali arasındadır.'),
    pair(0,[0,4,0],[1,4,0],'Yörüngenin yönü','Aynı kütle ve süratte yükün işaretini ters çevir. Sapma yönü, yarıçap ve sürat nasıl değişir?','qv × B yön değiştirir, yarıçap mv/(|q|B) değişmez. Kuvvet hıza dik olduğundan iş yapmaz.'),
  ],
  '02.06':[
    pair(0,[90,2,4],[90,4,4],'Aynı dönüşü yavaşlat','Dört sarımlı bobini aynı 90° açı boyunca iki kat sürede döndür. Hangi grafiğin eğimi azalır?','Bir sarımdaki akı 1 Wb’den 0’a iner. Ortalama emk −NΔΦ/Δt ile 2 V’tan 1 V’a düşer.'),
    pair(1,[2,3,4],[2,-3,4],'Değişime karşı emk','Akımın değişim hızını tersine çevir, çubuğun hızını sabit tut. İki deneyin gerilimlerini karşılaştır.','Bobinde −LΔI/Δt değeri −6 V’tan +6 V’a döner. Ayrı düzenekte hareket emk’sinin büyüklüğü Bℓv = 4 V kalır.'),
  ],
  '02.07':[
    pair(0,[1,50,0],[2,50,0],'Bobin ve sığaçta faz','Gerilim sıfırdan artarak geçerken akım bobinde mi, sığaçta mı pozitif tepededir?','İdeal bobinde akım gerilimden çeyrek çevrim geri, sığaçta çeyrek çevrim ileridir. Aynı gerilim anında akımların işaretleri terstir.'),
    pair(1,[1],[2],'Gerilim kazancının bedeli','Sarım oranını 1’den 2’ye çıkar. Aktarılan güç sabitse ikincil sargıda ne değişir?','İdeal transformatörde V₂/V₁ = N₂/N₁. Gerilim 12 V’tan 24 V’a, yük akımı 2 A’den 1 A’e gider. İki tarafta güç 24 W kalır.'),
  ],
};
export const electricCards={
  '02.01':['Yüklenme ve yük dağılımı','Elektronların nereden nereye gittiğini izle; yaklaşma, temas ve topraklamayı karşılaştır.'],
  '02.02':['Elektrik alan, potansiyel ve iş','Probu iki yük arasında taşı. Alanın sıfır olduğu noktada potansiyeli ölç.'],
  '02.04':['Sığaç ve enerji','Levha aralığını değiştir; aynı düzeneği pil bağlı ve ayrılmış olarak ölç.'],
  '02.05':['Manyetik alan ve kuvvet','Pusulayı mıknatıs çevresinde gezdir; alan, kuvvet ve torkun yönünü incele.'],
  '02.06':['Akı ve indüksiyon','Bobini döndür, akının değişim hızını ve oluşan gerilimi aynı anda izle.'],
  '02.07':['Alternatif akım ve transformatör','Osiloskopta akım ve gerilim tepelerini karşılaştır; sarım oranıyla yük akımını ölç.'],
};
// Predictions refer to both displayed setups, in curriculum topic order.
// The index identifies the claim supported by the B measurement.
export const predictions={
  '02.01':[
    ['B yaklaşmada nötr kalır, temasta negatif olur.','B her iki işlemde de negatif olur.',0],
    ['Yük iki malzemede de aynı biçimde yayılır.','Fazla yük iletken kürenin dış yüzeyine yayılır.',1],
  ],
  '02.02':[
    ['Alan sabit kalır, kuvvet ters döner.','Hem alan hem kuvvet ters döner.',0],
    ['Kuvvet yarıya iner.','Kuvvet dörtte bire iner.',1],
    ['Orta noktada E ve V sıfırdır.','Orta noktada E sıfır, V pozitiftir.',1],
    ['Enerji iki katına çıkar, potansiyel değişmez.','Enerji ve potansiyel iki katına çıkar.',0],
    ['Alan aynı işi yapar.','Uzayan yolda alan daha fazla iş yapar.',0],
    ['Yatay konum işaret değiştirir.','Düşey konum işaret değiştirir.',1],
  ],
  '02.03':[
    ['Akım yarıya iner.','Akım iki katına çıkar.',0],
    ['Kaynak akımı azalır.','Kaynak akımı artar.',1],
    ['Paralelde gerilim 3 V olur.','Paralelde gerilim 9 V kalır.',0],
    ['İki bağlantıda da 6 Ω daha parlaktır.','Seride 6 Ω, paralelde 2 Ω daha parlaktır.',1],
  ],
  '02.04':[['Pil önceden ayrılınca gerilim 6 V kalır.','Pil önceden ayrılınca yük 6 µC kalır.',1]],
  '02.05':[
    ['Ekvator konumunda pusula ters yöne döner.','Pusula her konumda aynı yöne bakar.',0],
    ['Alan yönü aynı kalır.','Alanın yönü tersine döner.',1],
    ['Alan şiddeti iki katına çıkar.','Alan şiddeti dört katına çıkar.',0],
    ['Kenar kuvveti aynı kalır, tork artar.','Kenar kuvveti ve tork birlikte artar.',0],
    ['Yarıçap büyür, yön aynı kalır.','Yarıçap aynı kalır, sapma yönü değişir.',1],
  ],
  '02.06':[
    ['Ortalama emk iki katına çıkar.','Ortalama emk yarıya iner.',1],
    ['Yalnız bobindeki emk işaret değiştirir.','İki düzenekte de emk işaret değiştirir.',0],
  ],
  '02.07':[
    ['Sığaçta akım pozitif tepededir.','Bobinde akım pozitif tepededir.',0],
    ['İkincil gerilim ve akım birlikte artar.','İkincil gerilim artar, akım azalır.',1],
  ],
};
