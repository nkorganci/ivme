import { range, options } from './controls.js';

// Position relative to the occupied focus, in the same units as the semi-major axis.
export function orbitalPosition(axis, eccentricity, turns) {
  const mean = 2 * Math.PI * turns;
  let anomaly = mean;
  for (let i = 0; i < 12; i++) {
    anomaly -= (anomaly - eccentricity * Math.sin(anomaly) - mean)
      / (1 - eccentricity * Math.cos(anomaly));
  }
  return [
    axis * (Math.cos(anomaly) - eccentricity),
    axis * Math.sqrt(1 - eccentricity ** 2) * Math.sin(anomaly),
  ];
}

export default {
  "01.01": [
    {
      title: "Hız grafiğinde yön değişimi",
      condition: "Sağ yön pozitif. Sabit ivme +2 m/s². Negatif alan sola yer değiştirmeyi anlatır.",
      controls: [
        range("İlk hız (m/s)", -6, 6, 1, -4),
        range("Süre (s)", 0, 8, 1, 2),
      ],
      measure: (v, t) => [
        ["Son hız (m/s)", v+2*t],
        ["İşaretli alan (m)", v*t+t*t],
        ["İvme (m/s²)", 2],
      ],
    }
  ],
  "01.02": [
    {
      title: "Uç uca iki ok",
      condition: "İlk ok doğuya, ikinci ok kuzeye doğru. Negatif girdi ilgili yönü ters çevirir.",
      controls: [
        range("Doğu bileşeni (m)", -8, 8, 1, 3),
        range("Kuzey bileşeni (m)", -8, 8, 1, 4),
      ],
      measure: (x, y) => [
        ["Bileşke uzunluğu (m)", Math.hypot(x,y)],
        ["Doğu bileşeni (m)", x],
        ["Kuzey bileşeni (m)", y],
      ],
    },
    {
      title: "Tren camından bakış",
      condition: "Aynı doğrultuda doğuyu pozitif seç. Gözlemcinin hızı her iki araç için ortak referansa göre ölçülür.",
      controls: [
        range("Cismin yere göre hızı (m/s)", -12, 12, 1, 8),
        range("Gözlemcinin yere göre hızı (m/s)", -12, 12, 1, 5),
      ],
      measure: (v, u) => [
        ["Gözlenen hız (m/s)", v-u],
        ["Ters gözlemde hız (m/s)", u-v],
      ],
    }
  ],
  "01.03": [
    {
      title: "Sandık ve zemin",
      condition: "Yatay çekilen sandık 2 kg. Statik sınır 8 N, kaymada sürtünme 6 N. Her deney durgun başlar.",
      controls: [
        range("Çekme kuvveti (N)", 0, 20, 1, 6),
      ],
      measure: (f) => [
        ["Sürtünme büyüklüğü (N)", Math.min(f, f>8?6:8)],
        ["Sandığın ivmesi (m/s²)", Math.max(0,f-(f>8?6:8))/2],
        ["Zemine uygulanan sürtünmenin yönü", f?'sağa':'yön yok'],
      ],
    },
    {
      title: "Eğik çekiş",
      condition: "Yatay sürtünmesiz zeminde sandık sola 4 N ile çekiliyor. Diğer kuvvet yatayla 30° yapıyor. Temas sürer.",
      controls: [
        range("Eğik kuvvet (N)", 0, 16, 1, 8),
        range("Kütle (kg)", 1, 6, 1, 2),
      ],
      measure: (f, m) => [
        ["Yatay bileşke (N)", f*Math.cos(Math.PI/6)-4],
        ["İvme (m/s²)", (f*Math.cos(Math.PI/6)-4)/m],
        ["Normal kuvvet (N)", 10*m-f/2],
      ],
    }
  ],
  "01.04": [
    {
      title: "Vakum ve dirençli düşüş",
      condition: "Durgun başlangıç. Düşeyde aşağı yön pozitif, g = 10 m/s². Doğrusal dirençli modelde sınır hız 20 m/s.",
      controls: [
        range("Süre (s)", 0, 8, 0.25, 2),
      ],
      measure: (t) => [
        ["Vakumda hız (m/s)", 10*t],
        ["Dirençli ortamda hız (m/s)", 20*(1-Math.exp(-t/2))],
        ["Dirençli ortamda ivme (m/s²)", 10*Math.exp(-t/2)],
      ],
    }
  ],
  "01.05": [
    {
      title: "Enerji parkuru",
      condition: "2 kg cisim 5 m yüksekten durgun bırakılır. Aşağı inerken kaybedilen potansiyel enerjinin seçilen yüzdesi ısıya dönüşür.",
      controls: [
        range("Bulunulan yükseklik (m)", 0, 5, 0.5, 3),
        range("Isıl pay (%)", 0, 100, 5, 20),
      ],
      measure: (h, s) => [
        ["Potansiyel (J)", 20*h],
        ["Kinetik (J)", 20*(5-h)*(1-s/100)],
        ["Isıl (J)", 20*(5-h)*s/100],
        ["Toplam (J)", 100],
      ],
    },
    {
      title: "İş ve güç",
      condition: "Sabit kuvvet yer değiştirme ile aynı doğrultuda. Negatif kuvvet harekete karşıdır.",
      controls: [
        range("Kuvvet (N)", -10, 10, 1, 5),
        range("Yol (m)", 1, 8, 1, 3),
        range("Süre (s)", 1, 10, 1, 2),
      ],
      measure: (f, x, t) => [
        ["Kuvvet–yol alanı (J)", f*x],
        ["Ortalama güç (W)", f*x/t],
      ],
    },
    {
      title: "Yaydan rampaya",
      condition: "İdeal yay 100 N/m. 1 kg cisim sürtünmesiz rampada durana dek yükselir.",
      controls: [
        range("Sıkışma (cm)", 0, 50, 1, 20),
      ],
      measure: (x) => [
        ["Yay enerjisi (J)", 50*(x/100)**2],
        ["Dikey yükselme (cm)", 500*(x/100)**2],
      ],
    }
  ],
  "01.06": [
    {
      title: "İki arabanın çarpışması",
      condition: "1 kg araba duran 2 kg arabaya çarpıyor. Dış itme yok. Pozitif yön ilk arabanın ilerlediği yön.",
      controls: [
        range("İlk hız (m/s)", 1, 9, 1, 6),
        options("Çarpışma", ["Esnek","Kenetlenme"]),
      ],
      measure: (v, k) => [
        ["1. son hız (m/s)", k===0?-v/3:v/3],
        ["2. son hız (m/s)", k===0?2*v/3:v/3],
        ["Toplam son momentum (kg·m/s)", v],
        ["Son kinetik enerji (J)", k===0?v*v/2:v*v/6],
      ],
    },
    {
      title: "Temas ve ayrılma",
      condition: "Durgun 1 ve 2 kg arabalar iç yay etkisiyle ayrılır. Temas boyunca ortalama kuvvetler eşit ve zıttır.",
      controls: [
        range("Ortalama kuvvet (N)", 1, 12, 1, 6),
        range("Temas süresi (s)", 0.1, 1, 0.1, 0.5),
      ],
      measure: (f, t) => [
        ["Birinciye itme (N·s)", f*t],
        ["İkinciye itme (N·s)", -f*t],
        ["Bağıl ayrılma hızı (m/s)", 1.5*f*t],
      ],
    }
  ],
  "01.07": [
    {
      title: "Kiriş ve destek",
      condition: "Kütlesiz yatay kirişte iki adet 10 N yük var. Destek x=0 noktasında. Pozitif moment saat yönünün tersidir.",
      controls: [
        range("İlk yükün konumu (m)", -4, 4, 1, -2),
        range("İkinci yükün konumu (m)", -4, 4, 1, 2),
      ],
      measure: (a, b) => [
        ["Ağırlık doğrusu (m)", (a+b)/2],
        ["Desteğe göre moment (N·m)", -10*(a+b)],
        ["Düşey denge için tepki (N)", 20],
      ],
    },
    {
      title: "Kuvvet çifti",
      condition: "Eşit ve zıt iki kuvvet birbirine paraleldir. Etki doğrultularını ayır.",
      controls: [
        range("Dik uzaklık (m)", 0, 4, 0.25, 1),
        range("Kuvvet (N)", 1, 10, 1, 4),
      ],
      measure: (d, f) => [
        ["Net kuvvet (N)", 0],
        ["Çiftin moment büyüklüğü (N·m)", f*d],
      ],
    }
  ],
  "01.08": [
    {
      title: "Yük kaldırma",
      condition: "120 N yükü 1 m kaldır. İdeal hız oranı makinedeki giriş yolunun yük yoluna oranıdır. Palangada bu sayı taşıyan ip sayısıdır.",
      controls: [
        range("Yol oranı", 1, 8, 1, 3),
        range("Verim (%)", 25, 100, 5, 100),
      ],
      measure: (r, e) => [
        ["Çekme kuvveti (N)", 120/(r*e/100)],
        ["Giriş yolu (m)", r],
        ["Giriş işi (J)", 120/(e/100)],
        ["Yararlı iş (J)", 120],
      ],
    },
    {
      title: "Kaldıraç veya çıkrık",
      condition: "Aynı eksen çevresinde zıt momentler. Yük 60 N. Kuvvetler kollara dik.",
      controls: [
        range("Kuvvet kolu (cm)", 1, 20, 1, 12),
        range("Yük kolu (cm)", 1, 20, 1, 4),
      ],
      measure: (a, b) => [
        ["Denge kuvveti (N)", 60*b/a],
        ["Kuvvet kazancı", a/b],
      ],
    }
  ],
  "01.09": [
    {
      title: "Viraj eşiği",
      condition: "Düz yolda yatay statik sürtünme içe kuvvet sağlar. Sürtünmesiz eğimli yol için aynı hızdaki ideal eğimi karşılaştır.",
      controls: [
        range("Sürat (m/s)", 1, 20, 1, 10),
        range("Yarıçap (m)", 5, 60, 5, 20),
      ],
      measure: (v, r) => [
        ["İçe ivme (m/s²)", v*v/r],
        ["Gerekli en küçük sürtünme katsayısı", v*v/(10*r)],
        ["Sürtünmesiz eğim (°)", Math.atan(v*v/(10*r))*180/Math.PI],
        ["Tur süresi (s)", 2*Math.PI*r/v],
      ],
    }
  ],
  "01.10": [
    {
      title: "Yuvarlanan disk ve halka",
      condition: "Kütle 2 kg, yarıçap 1 m. Cisim kaymadan yuvarlanıyor.",
      controls: [
        range("Merkez hızı (m/s)", 0, 8, 1, 3),
        options("Cisim", ["Disk","Halka"]),
      ],
      measure: (v, k) => [
        ["Temas noktasının hızı (m/s)", 0],
        ["Tepe hızı (m/s)", 2*v],
        ["Öteleme enerjisi (J)", v*v],
        ["Dönme enerjisi (J)", (k===0?0.5:1)*v*v],
      ],
    },
    {
      title: "Döner tabla",
      condition: "Dış tork yok. Noktasal 1 kg kütlenin başlangıç yarıçapı 2 m, açısal sürati 1 rad/s. Tabla kütlesiz.",
      controls: [
        range("Son yarıçap (m)", 0.5, 4, 0.25, 2),
      ],
      measure: (r) => [
        ["Eylemsizlik momenti (kg·m²)", r*r],
        ["Açısal sürat (rad/s)", 4/(r*r)],
        ["Açısal momentum (kg·m²/s)", 4],
      ],
    }
  ],
  "01.11": [
    {
      title: "Elipsin iki ucu",
      condition: "Güneş bir odakta. Dünya yörünge birimleriyle yarı büyük eksen ve dışmerkezliği ayarla. Eşit kısa sürelerde alan hızı sabittir.",
      controls: [
        range("Yarı büyük eksen (AB)", 1, 8, 1, 2),
        range("Dışmerkezlik", 0, 0.8, 0.1, 0.4),
      ],
      measure: (a, e) => [
        ["Periyot (yıl)", a**1.5],
        ["Yakın / uzak sürat oranı", (1+e)/(1-e)],
        ["Yakın / uzak çekim oranı", ((1+e)/(1-e))**2],
        ["Eşit sürelerde alan oranı", 1],
      ],
    }
  ],
  "01.12": [
    {
      title: "Salınımı durdur",
      condition: "İdeal yayda açısal frekans 2 rad/s. Cisim pozitif uçtan durgun başlar.",
      controls: [
        range("Genlik (cm)", 1, 12, 1, 5),
        range("Çevrimin yüzdesi", 0, 100, 5, 25),
      ],
      measure: (a, p) => [
        ["Konum (cm)", a*Math.cos(p*Math.PI/50)],
        ["Hız (cm/s)", -2*a*Math.sin(p*Math.PI/50)],
        ["İvme (cm/s²)", -4*a*Math.cos(p*Math.PI/50)],
      ],
    },
    {
      title: "İki sarkaç",
      condition: "Küçük açı, g = 10 m/s² ve yay sabiti 10 N/m. Boy yalnız ipli sarkacı, kütle yalnız yaylı sarkacın periyodunu etkiler.",
      controls: [
        range("İp boyu (m)", 0.25, 4, 0.25, 1),
        range("Yay ucundaki kütle (kg)", 0.25, 4, 0.25, 1),
      ],
      measure: (l, m) => [
        ["İpli periyot (s)", 2*Math.PI*Math.sqrt(l/10)],
        ["Yaylı periyot (s)", 2*Math.PI*Math.sqrt(m/10)],
      ],
    }
  ],
};
