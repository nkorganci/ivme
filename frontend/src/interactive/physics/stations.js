import { range, options } from './controls.js';

export default {
  "01.03": [
    {
      title: "Hangi kuvvet hangi cisimde?",
      condition: "Kitap masada duruyor. Dünya, masa ve kitabı ayrı cisimler olarak izle.",
      controls: [
        options("Kuvvet çifti", ["Dünya kitaba çekim uygular","Masa kitabı yukarı iter"]),
      ],
      measure: (k) => [
        ["Aynı etkileşimin diğer kuvveti", k===0?'Kitap Dünya’yı kendine çeker.':'Kitap masayı aşağı iter.'],
        ["Kitabın serbest cisim diyagramı", 'Ağırlık aşağı, masanın tepki kuvveti yukarı.'],
      ],
    }
  ],
  "01.07": [
    {
      title: "Etki doğrultusunu değiştir",
      condition: "Yatay kapı kolunun ucundaki kuvvetin kol ile yaptığı açı ayarlanır.",
      controls: [
        range("Açı (°)", 0, 180, 15, 90),
        range("Kol (m)", 0.25, 2, 0.25, 1),
      ],
      measure: (a, r) => [
        ["Dik uzaklık (m)", r*Math.sin(a*Math.PI/180)],
        ["10 N için moment (N·m)", 10*r*Math.sin(a*Math.PI/180)],
      ],
    }
  ],
  "01.08": [
    {
      title: "Vida, eğik düzlem ve çark",
      condition: "İdeal sistemde bir turda veya bir geçişte giriş ve çıkış yollarını ölç. Çıkış yükü 60 N.",
      controls: [
        options("Makine", ["Eğik düzlem","Vida","Çark ve kasnak"]),
        range("Giriş yolu (cm)", 20, 100, 5, 60),
        range("Çıkış yolu (cm)", 1, 20, 1, 5),
      ],
      measure: (k, a, b) => [
        ["Giriş kuvveti (N)", 60*b/a],
        ["Ölçüm noktası", ['Eğim boyunca yol ve dik yükselme','Kol ucunun bir turdaki çevresi ve vida adımı','Giriş ve çıkış teğetsel yolları'][k]],
      ],
    }
  ],
  "02.01": [
    {
      title: "Elektronları sırayla taşı",
      condition: "Başlangıçta nötr iki farklı yalıtkan sürtünür. A’dan B’ye n elektron aktarılır. Sonra düzenek dış ortamdan yalıtılır.",
      controls: [
        range("Aktarılan elektron sayısı", 0, 12, 1, 4),
      ],
      measure: (n) => [
        ["A yükü (e)", n],
        ["B yükü (e)", -n],
        ["Toplam (e)", 0],
      ],
    }
  ],
  "02.02": [
    {
      title: "Yüklü taneciğin sapması",
      condition: "Yatay ilk hız 4 m/s. Düzgün düşey alan içinde q/m oranının büyüklüğü 1 C/kg. Yerçekimi ihmal.",
      controls: [
        range("Yukarı alan (N/C)", 0, 6, 1, 2),
        options("Yük", ["Pozitif","Negatif"]),
        range("Zaman (s)", 0, 3, 0.25, 1),
      ],
      measure: (e, q, t) => [
        ["Yatay konum (m)", 4*t],
        ["Düşey sapma (m)", (q===0?1:-1)*e*t*t/2],
      ],
    }
  ],
  "02.05": [
    {
      title: "Tel, halka ve bobinde alan",
      condition: "Vakumda telden uzaklık veya halkanın yarıçapı 0,1 m. Uzun bobinde sarım yoğunluğu 100/m.",
      controls: [
        options("Kaynak", ["Uzun tel","Halka merkezi","Uzun bobin"]),
        range("Akım (A)", -5, 5, 1, 2),
      ],
      measure: (k, i) => [
        ["Yönlü alan (µT)", [2,2*Math.PI,40*Math.PI][k]*i],
      ],
    }
  ],
  "03.03": [
    {
      title: "Su içindeki cismin görünen derinliği",
      condition: "Düz su yüzeyine havadan normale yakın bakılır. Su indisi 4/3. Son ışını geriye doğru uzat.",
      controls: [
        range("Gerçek derinlik (cm)", 4, 40, 1, 20),
      ],
      measure: (d) => [
        ["Görünen derinlik (cm)", .75*d],
        ["Yüzeye doğru görünür kayma (cm)", .25*d],
      ],
    }
  ],
  "04.04": [
    {
      title: "Aynı derinlikte iki kap",
      condition: "Açık kaplarda durgun su. Taban alanı 100 cm². Atmosfer basıncı her iki tarafta aynıdır.",
      controls: [
        range("Su yüksekliği (m)", 0, 3, 0.1, 1),
        options("Kap şekli", ["Dik","Dışa genişleyen","İçe daralan"]),
      ],
      measure: (h, k) => [
        ["Gösterge basıncı (kPa)", 10*h],
        ["Tabanda sıvı sütununa bağlı kuvvet (N)", 100*h],
        ["Kap", k===0?'Dik':k===1?'Genişleyen':'Daralan'],
      ],
    }
  ],
  "06.02": [
    {
      title: "Yarığın arkasında yayılma",
      condition: "Dalga boyu ile açıklık oranı kırınımın belirginliğini gösterir. Düz engelden yansımada geliş açısı normale göre ölçülür.",
      controls: [
        range("Dalga boyu (cm)", 1, 12, 1, 4),
        range("Yarık genişliği (cm)", 1, 12, 1, 4),
        range("Geliş açısı (°)", 0, 75, 15, 30),
      ],
      measure: (l, d, a) => [
        ["Dalga boyu / açıklık", l/d],
        ["Yansıma açısı (°)", a],
      ],
    }
  ],
  "06.05": [
    {
      title: "Tayfta frekansı bul",
      condition: "Vakumda ışık hızı yaklaşık 3×10⁸ m/s. Seçili dalgayı dalga boyundan sınıflandır.",
      controls: [
        options("Dalga boyu", ["3 m","3 cm","600 nm","0.03 nm"]),
      ],
      measure: (k) => [
        ["Frekans (Hz)", [1e8,1e10,5e14,1e19][k]],
        ["Bölge", ['Radyo','Mikrodalga','Görünür','X ışını'][k]],
      ],
    }
  ],
  "07.01": [
    {
      title: "Parçacığı sınıflandır",
      condition: "Standart modelde bileşik parçacıkları temel olanlardan ayır.",
      controls: [
        options("Parçacık", ["Elektron","Yukarı kuark","Proton","Foton"]),
      ],
      measure: (k) => [
        ["Aile", ['Temel lepton','Temel kuark','Bileşik baryon: iki yukarı ve bir aşağı değerlik kuarkı','Temel ayar bozonu'][k]],
      ],
    }
  ],
  "07.04": [
    {
      title: "Fotoselde ters gerilim",
      condition: "İdealize edilmiş doğrusal I–V yaklaşımı. Maksimum kinetik enerji 2 eV. Gerçek eğri yayılan elektronların enerji dağılımına bağlıdır.",
      controls: [
        range("Ters gerilim büyüklüğü (V)", 0, 4, 0.25, 1),
        range("Doyma akımı (µA)", 1, 8, 1, 4),
      ],
      measure: (v, i) => [
        ["Toplanan akım (µA)", i*Math.max(0,1-v/2)],
        ["Kesme gerilimi (V)", 2],
      ],
    }
  ],
};
