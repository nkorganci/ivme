import { range, options } from './controls.js';

export default {
  "01.03": [
    {
      title: "İki cisim arasındaki etkileşim",
      condition: "Kutu A kutu B’ye sürtünmesiz yatay yüzeyde kuvvet uyguluyor. İki cismi ayrı incele.",
      controls: [
        range("A’nın B’ye kuvveti (N)", 1, 12, 1, 4),
        options("Diyagramı çizilen cisim", ["A","B"]),
      ],
      measure: (f, k) => [
        ["Temas kuvveti (N)", k===0?-f:f],
        ["Kuvvetin türü", 'Temas'],
        ["Ağırlığın türü", 'Dünya ile kütleçekim etkileşimi'],
      ],
    }
  ],
  "01.04": [
    {
      title: "Aynı anda iki atış",
      condition: "Aynı seviyeden 20 m/s ile başlayıp aynı kota dönen iki top. Hava direnci yok. İkinci açı ilkini 90°ye tamamlar.",
      controls: [
        range("Birinci açı (°)", 5, 85, 5, 30),
      ],
      measure: (a) => [
        ["İlk menzil (m)", 40*Math.sin(2*a*Math.PI/180)],
        ["İkinci menzil (m)", 40*Math.sin(2*(90-a)*Math.PI/180)],
        ["İlk uçuş süresi (s)", 4*Math.sin(a*Math.PI/180)],
        ["İkinci uçuş süresi (s)", 4*Math.cos(a*Math.PI/180)],
      ],
    }
  ],
  "01.07": [
    {
      title: "Destek dışına taşma",
      condition: "Taban −1 ile +1 m arasında. Kütlesiz platformda iki yük duruyor. Ağırlık merkezi taban izdüşümünden çıkarsa düzenek devrilir.",
      controls: [
        range("Birinci yük konumu (m)", -3, 3, 0.25, -2),
        range("İkinci yük konumu (m)", -3, 3, 0.25, 2),
        range("İkinci yük (kg)", 1, 5, 1, 1),
      ],
      measure: (x, y, m) => [
        ["1 kg ilk yük ile kütle merkezi (m)", (x+m*y)/(1+m)],
        ["Karar", Math.abs((x+m*y)/(1+m))>1?'Devrilir':Math.abs((x+m*y)/(1+m))===1?'Sınırda':'Dengede kalabilir'],
      ],
    }
  ],
  "02.02": [
    {
      title: "Noktasal yükler arası kuvvet",
      condition: "İki sabit yükün 1 m uzaktaki kuvveti 36 N. Deneme yükünün işaretini değiştir.",
      controls: [
        range("Uzaklık (m)", 1, 6, 1, 2),
        options("İşaretler", ["Aynı","Zıt"]),
      ],
      measure: (r, q) => [
        ["Kuvvet büyüklüğü (N)", 36/r**2],
        ["Yön", q===0?'Birbirinden uzaklaşacak yönde':'Birbirine yaklaşacak yönde'],
      ],
    }
  ],
  "02.05": [
    {
      title: "Mıknatıs çevresinde serbest pusula",
      condition: "Mıknatısı uzakta noktasal dipol say. Kuzey doğrultusu +x. Açıyı ve uzaklığı değiştirerek pusulanın yönünü gözle.",
      controls: [
        range("Konum açısı (°)", 0, 360, 15, 0),
        range("Merkeze uzaklık (birim)", 2, 8, 1, 3),
      ],
      measure: (a, r) => [
        ["Alan x (göreli)", (3*Math.cos(a*Math.PI/180)**2-1)/r**3],
        ["Alan y (göreli)", 3*Math.sin(a*Math.PI/180)*Math.cos(a*Math.PI/180)/r**3],
        ["Pusula açısı (°)", Math.atan2(3*Math.sin(a*Math.PI/180)*Math.cos(a*Math.PI/180),3*Math.cos(a*Math.PI/180)**2-1)*180/Math.PI],
      ],
    }
  ],
  "04.01": [
    {
      title: "Deneyi planla",
      condition: "Aynı maddeden farklı büyüklükte örneklerin kütle–hacim grafiğini çıkarmak istiyorsun. Sabit sıcaklıkta hangi niceliği değiştirmelisin?",
      controls: [
        options("Değiştirdiğim koşul", ["Örnek hacmi","Malzeme türü"]),
      ],
      measure: (k) => [
        ["Karar", k===0?'Hacim bağımsız, ölçülen kütle bağımlı, malzeme kontrol edilen değişkendir.':'Malzeme de değişirse tek bir özkütle doğrusunun eğimini yorumlayamazsın.'],
      ],
    }
  ],
  "04.03": [
    {
      title: "Damlanın yan profili",
      condition: "Eşit hacimli küçük damlalar için yerçekimini ihmal et. Temas açısı verilen sıvı–yüzey çiftine özeldir.",
      controls: [
        options("Yüzey", ["İyi ıslanan","Orta düzeyde ıslanan","Zayıf ıslanan"]),
      ],
      measure: (k) => [
        ["Temas açısı (°)", [30,90,135][k]],
        ["Gözlem", ['Damla yayvan, yüzeyle temas geniş.','Damla yaklaşık yarım küre.','Damla küreselliğe yakın, temas alanı küçük.'][k]],
      ],
    }
  ],
  "05.03": [
    {
      title: "Bir yerleşim için kaynak seç",
      condition: "Bir saatlik hedef 8 kWh elektrik. Örnek sahada PV için nominal güç 10 kW, hidroelektrik için nominal güç 8 kW. Verilen oran gerçekleşen üretim payıdır.",
      controls: [
        options("Kaynak", ["Güneş","Hidroelektrik"]),
        range("Bu saatte kullanılabilir pay (%)", 0, 100, 10, 80),
      ],
      measure: (k, r) => [
        ["Üretilen elektrik (kWh)", (k===0?10:8)*r/100],
        ["Eksik enerji (kWh)", Math.max(0,8-(k===0?10:8)*r/100)],
        ["İncelenecek saha verisi", k===0?'Güneşlenme ve gölgelenme':'Su debisi ve düşü'],
      ],
    }
  ],
  "06.02": [
    {
      title: "Derinlik sınırında kırılma",
      condition: "Gelen su dalgasının hızı 2 m/s. İkinci ortama geçişte frekans sabittir. Açılar normale göredir.",
      controls: [
        range("Geliş açısı (°)", 0, 75, 5, 30),
        range("İkinci ortam hızı (m/s)", 0.5, 2, 0.25, 1),
      ],
      measure: (a, v) => [
        ["Kırılma açısı (°)", Math.asin(v/2*Math.sin(a*Math.PI/180))*180/Math.PI],
        ["Dalga boyu oranı", v/2],
      ],
    }
  ],
  "07.01": [
    {
      title: "Atom modellerinin sınırı",
      condition: "Gözlemi seç ve bir modelin hangi ölçümü açıklamakta zorlandığını incele.",
      controls: [
        options("Gözlem", ["Büyük açılı saçılma","Hidrojenin çizgi spektrumu"]),
      ],
      measure: (k) => [
        ["Sınanan model", k===0?'Thomson modelinde pozitif yük yaygındır.':'Klasik çekirdekli atomda izinli durağan enerjiler bulunmaz.'],
        ["Yeni açıklama", k===0?'Küçük ve yoğun pozitif çekirdek.':'Hidrojen için belirli enerji düzeyleri ve geçişler.'],
      ],
    }
  ],
};
