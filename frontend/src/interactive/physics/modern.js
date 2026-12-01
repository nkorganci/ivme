import { range, options } from './controls.js';

// Her çekirdeğe tekrarlanabilir bir eşik ata. Aynı örnek zaman ilerlerken büyüyemez.
function survivors(count, halfLives, seed) {
  let state = Math.imul(seed, 2654435761) >>> 0;
  let remaining = 0;
  for (let i = 0; i < count; i++) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    if (state / 4294967296 < 2 ** -halfLives) remaining++;
  }
  return remaining;
}

export default {
  "07.01": [
    {
      title: "Hidrojenin tayf çizgisi",
      condition: "Bohr modelinde enerji düzeyi −13,6/n² eV. İki farklı düzeyi seç, geçişin soğurma mı yayma mı olduğunu bul.",
      controls: [
        range("İlk düzey", 1, 5, 1, 3),
        range("Son düzey", 1, 5, 1, 2),
      ],
      measure: (i, j) => [
        ["Enerji değişimi (eV)", 13.6*(1/i**2-1/j**2)],
        ["Olay", i===j?'Geçiş yok':j>i?'Foton soğurulur':'Foton yayılır'],
        ["Foton dalga boyu (nm)", i===j?'—':1240/Math.abs(13.6*(1/i**2-1/j**2))],
      ],
    },
    {
      title: "Kanıtı seç",
      condition: "Her gözlem için hangi fiziksel sonucu desteklediğini bul. Bir atom modelinin açıklama sınırlarını diğer modelle karşılaştır.",
      controls: [
        options("Kanıt", ["Alfa parçacıklarının büyük açıda saçılması","Kesikli atom çizgileri","Uzak gökadalarda kırmızıya kayma","Kozmik mikrodalga artalanı"]),
      ],
      measure: (k) => [
        ["Çıkarım", ['Kütle ve pozitif yük küçük çekirdekte toplanır.','Bağlı elektronlar ayrık enerji düzeylerinde bulunabilir.','Uzaklıkla artan kayma genişleme modeliyle uyumludur.','Erken sıcak evrenden kalan ışınımla uyumludur.'][k]],
      ],
    }
  ],
  "07.02": [
    {
      title: "Bozunma zincirini izle",
      condition: "Başlangıç çekirdeği Bi-214, Z=83. Tek adımda parçacık salımı için yük ve nükleon sayısını dengele.",
      controls: [
        options("Bozunma", ["Alfa","Beta eksi","Gama"]),
      ],
      measure: (k) => [
        ["Ürün atom numarası", [81,84,83][k]],
        ["Ürün kütle numarası", [210,214,214][k]],
      ],
    },
    {
      title: "Yarı ömür gözlemi",
      condition: "Her çekirdeğin her yarı ömürde kalma olasılığı 1/2. Farklı örnek numaraları bağımsız deneme dizilerini temsil eder.",
      controls: [
        range("Başlangıç çekirdeği", 10, 200, 10, 80),
        range("Geçen yarı ömür", 0, 6, 1, 2),
        range("Örnek numarası", 1, 20, 1, 1),
      ],
      measure: (n, t, s) => [
        ["Beklenen kalan", n/2**t],
        ["Bu örnekte kalan", survivors(n,t,s)],
      ],
    }
  ],
  "07.03": [
    {
      title: "Işık saati",
      condition: "Saatle aynı çerçevedeki süre öz zamandır. Cetvelin durgun boyu 1 m, hareket doğrultusundadır.",
      controls: [
        range("Bağıl sürat / c", 0, 0.95, 0.05, 0.6),
        range("Öz zaman (s)", 1, 10, 1, 4),
      ],
      measure: (v, t) => [
        ["Dış gözlemcinin süresi (s)", t/Math.sqrt(1-v*v)],
        ["Dış gözlemcinin boy ölçümü (m)", Math.sqrt(1-v*v)],
        ["Her iki gözlemcide ışık hızı / c", 1],
      ],
    }
  ],
  "07.04": [
    {
      title: "Fotoselde eşik",
      condition: "Tek foton modeli, metalin iş fonksiyonu 2 eV. Eşik üstünde akım için yeterli toplama gerilimi varsayılır.",
      controls: [
        range("Işık dalga boyu (nm)", 300, 800, 10, 500),
        range("Göreli ışık şiddeti", 1, 8, 1, 2),
      ],
      measure: (l, i) => [
        ["Foton enerjisi (eV)", 1240/l],
        ["Kesme gerilimi büyüklüğü (V)", 1240/l>2?1240/l-2:'Elektron çıkışı yok'],
        ["Sabit dalga boyunda göreli doyma akımı", 1240/l>2?i:0],
      ],
    },
    {
      title: "Sıcak cisim tayfı",
      condition: "İdeal siyah cisim. Tepe, dalga boyu başına yayılan güç dağılımının maksimumudur.",
      controls: [
        range("Sıcaklık (K)", 1000, 8000, 250, 5000),
      ],
      measure: (t) => [
        ["Tepe dalga boyu (nm)", 2898000/t],
        ["Bu dalga boyunda foton enerjisi (eV)", 1240*t/2898000],
      ],
    },
    {
      title: "Saçılan foton ve hareketli elektron",
      condition: "Durgun serbest elektrondan saçılan fotonun ilk dalga boyu 20 pm. Ayrı deneyde bir parçacığın momentumu değişir.",
      controls: [
        range("Saçılma açısı (°)", 0, 180, 15, 90),
        range("Parçacık momentumu (10⁻²⁴ kg·m/s)", 1, 10, 1, 2),
      ],
      measure: (a, p) => [
        ["Saçılan foton dalga boyu (pm)", 20+2.426*(1-Math.cos(a*Math.PI/180))],
        ["Parçacık de Broglie dalga boyu (pm)", 662.6/p],
      ],
    }
  ],
  "07.05": [
    {
      title: "Cihazın fiziksel izini bul",
      condition: "Cihazın algıladığı veya ürettiği sinyali karşılaştır. Ardından cihaz adını kapatıp ilkesinden tanı.",
      controls: [
        options("Cihaz", ["Ultrason","MR","BT","LCD","Plazma ekran","Lazer"]),
      ],
      measure: (k) => [
        ["Mekanizma", ['Ses darbesinin dokudan yankısı','Manyetik alandaki çekirdeklerden radyo sinyali','Farklı açılardan X ışını zayıflaması','Sıvı kristal ve polarizörlerle ışık geçirgenliği','Gaz boşalması ve fosfor ışıması','Uyarılmış yayım ile seçili optik modun güçlenmesi'][k]],
      ],
    },
    {
      title: "Diyot ve kritik sıcaklık",
      condition: "Silikon diyot 1 kΩ seri dirençle bağlı. Basit eşik modeli 0,7 V. Ayrı örneğin kritik sıcaklığı 9 K, alan ve akım kritik sınırların altında.",
      controls: [
        range("Kaynak gerilimi (V)", -5, 5, 0.1, 2),
        range("Örnek sıcaklığı (K)", 2, 16, 1, 8),
      ],
      measure: (v, t) => [
        ["Diyot akımı (mA)", Math.max(v-.7,0)],
        ["Malzeme durumu", t<9?'Süperiletken, DC direnç sıfır ve alan dışlanır':'Normal durum'],
      ],
    },
    {
      title: "Aynı hacmi küçük küplere ayır",
      condition: "Kenar uzunluğu 1 cm olan küpün her kenarı eşit sayıda bölünür. Tüm küçük küpler ayrılır.",
      controls: [
        range("Kenardaki parça sayısı", 1, 12, 1, 3),
      ],
      measure: (n) => [
        ["Küp sayısı", n**3],
        ["Toplam yüzey alanı (cm²)", 6*n],
        ["Toplam hacim (cm³)", 1],
      ],
    }
  ],
};
