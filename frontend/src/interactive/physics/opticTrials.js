export const opticCards={
  '03.01':['Fotometre ve gölge perdesi','Dedektörü eğ veya perdeyi taşı; aydınlanmayı, tam ve yarı gölgeyi ölç.'],
  '03.02':['Ayna ve mercek masası','Cismi odağın iki yanına taşı. İki özel ışınla görüntüyü kur ve perdeyle netliği sına.'],
  '03.03':['Kırılma, prizma ve renk','Işını sınır açısından geçir; görünür derinliği, prizmadaki sapmayı ve filtrelenen rengi incele.'],
};
const trial=(mode,a,b,title,question,choices,correct,explanation)=>({mode,a,b,title,question,choices,correct,explanation});
export const opticsTrials={
  '03.01':[
    trial(0,[2,0],[4,0],'Aynı kaynağı uzaktan ölç','Dedektör 2 m’den 4 m’ye taşınırken toplam ışık akısı ve aydınlanma nasıl değişir?',
      ['Toplam akı sabit, aydınlanma dörtte bire iner.','İki nicelik de yarıya iner.'],0,'Kaynağın şiddeti 100 cd ve toplam akısı 400π lm kalır. Dik yüzeyde E = I/r² olduğundan 25 lx yerine 6,25 lx ölçülür.'),
    trial(1,[0,1],[4,1],'Tek noktadan geniş kaynağa','Engeli ve perdeyi sabit tut. Kaynak genişlediğinde perdedeki tam gölge ve dış sınırlar nasıl değişir?',
      ['İki sınır da aynı kalır.','Tam gölge daralır, yarı gölge ortaya çıkar.'],1,'Noktasal kaynakta 8 cm’lik gölgenin kenarı keskindir. 4 cm kaynakta tam gölge 4 cm, iki dış sınır arası 12 cm olur. Aradaki bölgeler kaynağın yalnız bir kısmını görür.'),
  ],
  '03.02':[
    trial(0,[4,10,10],[4,20,10],'Düzlem aynaya uzaklık','Cisim aynadan 10 cm uzaklaşınca cisim ile görüntü arası kaç cm artar?',
      ['10 cm','20 cm'],1,'Düzlem aynada görüntü aynanın arkasında cisim kadar uzaktadır. Aralarındaki uzaklık 20 cm’den 40 cm’ye çıkar. Yansıyan ışınların yalnız geri uzantıları kesişir.'),
    trial(0,[2,20,10],[3,20,10],'Aynanın eğriliğini değiştir','Paralel gelen ışını çukur ayna yerine tümsek aynaya gönder. Yansıyan ışın odağa nasıl bağlanır?',
      ['Tümsek aynada yansıyan ışının geri uzantısı odaktan geçer.','İki aynada da yansıyan ışın gerçek odaktan geçer.'],0,'Çukur aynada paralel ışın yansıdıktan sonra öndeki odaktan geçer. Tümsek aynada odak arkadadır. Kesikli uzantıyı açıp ışının nereden geliyormuş gibi göründüğünü izle.'),
    trial(0,[2,15,10],[2,5,10],'Çukur aynada odağı geç','Cismi F ile ayna arasına taşıyınca görüntünün yönü ve türü nasıl değişir?',
      ['Ters ve gerçek kalır.','Düz ve sanal olur.'],1,'15 cm’de görüntü aynanın önünde 30 cm’de ve terstir. 5 cm’de aynanın arkasında 10 cm’de, düz ve iki kat büyüktür. Odakta yansıyan ışınlar paraleldir.'),
    trial(0,[0,20,10],[1,20,10],'Paralel ışının izini sür','İnce kenarlı merceğin yerine kalın kenarlı mercek takılırsa eksene paralel gelen ışın nasıl çıkar?',
      ['Eksenden uzaklaşır; geri uzantısı cisim tarafındaki odaktan geçer.','Merceğin öte tarafındaki odaktan geçer.'],0,'İnce kenarlı mercek paralel ışını öte taraftaki odağa yöneltir. Kalın kenarlı mercek dağıtır. Merkezden geçen ışının doğrultusu ince mercek yaklaşımında korunur.'),
    trial(1,[15,20],[15,30],'Perdeyi net görüntüye getir','10 cm odaklı merceğe 15 cm uzakta duran cismin net görüntüsünü hangi perde konumunda yakalarsın?',
      ['20 cm','30 cm'],1,'1/v = 1/10 − 1/15 = 1/30. Perde 20 cm’deyken cismin tepesinden gelen ışınlar perdeye farklı yüksekliklerde ulaşır; 30 cm’de aynı noktaya düşer.'),
  ],
  '03.03':[
    trial(0,[0,30],[1,30],'Aynı açı, ters ortam sırası','Geliş açısı 30° iken camdan havaya geçen ışın normalden uzaklaşır mı?',
      ['Evet, kırılma açısı yaklaşık 48,6° olur.','Hayır, iki yönde de yaklaşık 19,5° olur.'],0,'Snell yasasında açı yüzey normalinden ölçülür. Havadan cama r ≈ 19,5° iken camdan havaya r ≈ 48,6° olur.'),
    trial(0,[1,40],[1,45],'Kırılan ışının kaybolduğu eşik','Camdan havaya geçişte geliş açısını 40°’den 45°’ye çıkar. İkinci ortama ışın geçer mi?',
      ['Evet, kırılma açısı 90°’yi geçer.','Hayır, tam yansıma gerçekleşir.'],1,'Sınır açısı arcsin(1/1,5) ≈ 41,81°’dir. Eşikte ışın yüzeyi sıyırır. Eşiğin üstünde kırılan ışın yoktur. Görünür derinliği incelemek için su düzeneğine geç.'),
    trial(1,[0],[1],'Prizmada en küçük sapma','60° prizmada her renk kendi minimum sapma koşulundayken mor ışığın sapması kırmızıdan büyük müdür?',
      ['Evet, mor için kırılma indisi daha büyüktür.','Hayır, prizmanın tepe açısı aynı olduğundan sapma eşittir.'],0,'Minimum sapmada iç açılar 30°’dir. Mor için n = 1,53 olduğundan giriş ve çıkış açıları daha büyük olur. Sapma yaklaşık 37,18°’den 39,81°’ye çıkar.'),
    trial(2,[1,1,0,0],[1,1,0,1],'Sarı ışığı filtreden geçir','Kırmızı ve yeşil ışık üst üste düşerken camgöbeği filtre takılırsa perde hangi renkte görünür?',
      ['Yeşil','Camgöbeği'],0,'Sarı ışık burada kırmızı ve yeşil kanalların toplamıdır. Camgöbeği filtre kırmızıyı soğurur. Kaynakta mavi olmadığı için yalnız yeşil geçer.'),
  ],
};
