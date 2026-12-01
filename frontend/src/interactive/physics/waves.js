import { range, options } from './controls.js';

export default {
  "06.01": [
    {
      title: "Üst üste gelen atmalar",
      condition: "İki üçgen atma zıt yönlerde saniyede 1 m ilerler. Başlangıç merkezleri −3 ve +3 m, her atmanın yarı genişliği 1 m.",
      controls: [
        range("Zaman (s)", 0, 6, 0.25, 2),
        range("Prob konumu (m)", -4, 4, 0.25, 0),
        range("İkinci tepe (cm)", -4, 4, 1, -3),
      ],
      measure: (t, x, b) => [
        ["Birinci uzanım (cm)", 3*Math.max(0,1-Math.abs(x+3-t))],
        ["İkinci uzanım (cm)", b*Math.max(0,1-Math.abs(x-3+t))],
        ["Bileşke (cm)", 3*Math.max(0,1-Math.abs(x+3-t))+b*Math.max(0,1-Math.abs(x-3+t))],
      ],
    },
    {
      title: "İp sınırında yansıma",
      condition: "Gelen atma yukarı yönlüdür. Ağır ip daha yüksek dalga empedansı sunar.",
      controls: [
        options("Sınır", ["Sabit uç","Serbest uç","Hafiften ağır ipe","Ağırdan hafif ipe"]),
      ],
      measure: (k) => [
        ["Yansıyan atma", k===0 || k===2 ? 'Ters' : 'Düz'],
        ["İletilen atma", k<2 ? 'Uçta iletilen atma yok' : 'Düz'],
      ],
    }
  ],
  "06.02": [
    {
      title: "Dalga leğeninde cepheler",
      condition: "Sığ su yaklaşımında hız √(gh). Su derinliği değiştiğinde aynı kaynak salınmaya devam eder.",
      controls: [
        range("Derinlik (cm)", 1, 10, 1, 4),
        range("Frekans (Hz)", 2, 10, 1, 5),
      ],
      measure: (h, f) => [
        ["Hız (m/s)", Math.sqrt(h/10)],
        ["Dalga boyu (cm)", 100*Math.sqrt(h/10)/f],
        ["Ardışık tepeler arası süre (s)", 1/f],
      ],
    },
    {
      title: "İki eş fazlı kaynak",
      condition: "Kaynak genlikleri eşit. Yol farkını dalga boyuna göre ayarla, düğüm ve karın noktalarını bul.",
      controls: [
        range("Yol farkı (cm)", 0, 12, 0.5, 2),
        range("Dalga boyu (cm)", 1, 8, 1, 4),
      ],
      measure: (d, l) => [
        ["Bileşke genlik / tek genlik", 2*Math.abs(Math.cos(Math.PI*d/l))],
        ["Faz farkı (°)", 360*d/l],
      ],
    }
  ],
  "06.03": [
    {
      title: "Sismogramda varış sırası",
      condition: "Basit düz yol modelinde P hızı 6 km/s, S hızı 3 km/s. Aynı olay ve saat kullanılır.",
      controls: [
        range("İstasyona uzaklık (km)", 0, 180, 6, 60),
      ],
      measure: (x) => [
        ["P varış süresi (s)", x/6],
        ["S varış süresi (s)", x/3],
        ["S–P (s)", x/6],
      ],
    },
    {
      title: "Ses dalgasını örnekle",
      condition: "Sabit ortamda ses hızı 340 m/s. Aynı frekansta basınç genliği iki kat olunca ortalama şiddet dört kat olur.",
      controls: [
        range("Frekans (Hz)", 100, 1000, 50, 400),
        range("Basınç genliği oranı", 1, 5, 1, 2),
      ],
      measure: (f, a) => [
        ["Dalga boyu (m)", 340/f],
        ["Göreli şiddet", a*a],
        ["Periyot (ms)", 1000/f],
      ],
    }
  ],
  "06.04": [
    {
      title: "Saçakları ölç",
      condition: "Küçük açı yaklaşımı, perde uzaklığı 1 m. Açıklık çift yarıkta merkezler arası uzaklık, tek yarıkta yarık genişliğidir.",
      controls: [
        options("Düzenek", ["Çift yarık","Tek yarık"]),
        range("Dalga boyu (nm)", 400, 700, 25, 500),
        range("Açıklık (mm)", 0.1, 1, 0.1, 0.5),
      ],
      measure: (k, l, d) => [
        ["İlk minimum merkeze uzaklık (mm)", (k===0?.5:1)*l/(1000*d)],
        ["Merkezî aydınlık genişliği (mm)", (k===0?1:2)*l/(1000*d)],
      ],
    }
  ],
  "06.05": [
    {
      title: "Spektral çizgide Doppler kayması",
      condition: "Vakumda kaynağın gözlemciye göre radyal hızı. Pozitif hız uzaklaşma, negatif hız yaklaşmadır.",
      controls: [
        range("Hız / ışık hızı", -0.5, 0.5, 0.05, 0.1),
        range("Kaynak dalga boyu (nm)", 400, 700, 10, 500),
      ],
      measure: (b, l) => [
        ["Gözlenen dalga boyu (nm)", l*Math.sqrt((1+b)/(1-b))],
        ["Gözlenen frekans (THz)", 300000/(l*Math.sqrt((1+b)/(1-b)))],
      ],
    }
  ],
};
