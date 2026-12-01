import { range, options } from './controls.js';

export default {
  "04.01": [
    {
      title: "Dereceli silindir ve terazi",
      condition: "Gözeneksiz örnek sıvıya tamamen batırılır. Başlangıç hacmini değiştir, aynı taş için ölçülen hacmi karşılaştır.",
      controls: [
        range("İlk su seviyesi (mL)", 10, 60, 5, 30),
        range("Taş hacmi (cm³)", 2, 12, 1, 6),
        options("Malzeme", ["Cam (2.5 g/cm³)","Alüminyum (2.7 g/cm³)","Bakır (8.9 g/cm³)"]),
      ],
      measure: (v, s, d) => [
        ["Son okuma (mL)", v+s],
        ["Terazi (g)", s*[2.5,2.7,8.9][d]],
        ["Kütle / okuma farkı (g/cm³)", [2.5,2.7,8.9][d]],
      ],
    }
  ],
  "04.02": [
    {
      title: "Ölçekli sütunlar",
      condition: "Aynı maddeden içi dolu küpleri karşılaştır. Öz ağırlık altında geometrik dayanıklılık göstergesi kesit/hacim oranıdır.",
      controls: [
        range("Ayrıt (cm)", 1, 12, 1, 2),
      ],
      measure: (a) => [
        ["Kesit (cm²)", a*a],
        ["Hacim (cm³)", a**3],
        ["Kesit/hacim (1/cm)", 1/a],
      ],
    }
  ],
  "04.03": [
    {
      title: "Menisküs ve kılcal boru",
      condition: "Suyun yüzey gerilimi 0,072 N/m, yoğunluğu 1000 kg/m³. g=10 m/s². Temas açısı yüzeyin ıslanmasını belirler.",
      controls: [
        range("Boru yarıçapı (mm)", 0.5, 5, 0.5, 1),
        range("Temas açısı (°)", 0, 150, 15, 30),
      ],
      measure: (r, a) => [
        ["Denge yüksekliği (mm)", 14.4*Math.cos(a*Math.PI/180)/r],
        ["Yüzey biçimi", a===90?'Düz':a<90?'İçbükey, sıvı yükselir':'Dışbükey, sıvı alçalır'],
      ],
    }
  ],
  "04.04": [
    {
      title: "Taşırma kabı",
      condition: "Cisim serbest bırakılır. Sıvı 1 g/cm³. Tabanla temas etmeden, yüzen cisim için dengede ve batan için tamamen batmış anda ölç.",
      controls: [
        range("Cismin tüm hacmi (cm³)", 10, 100, 5, 40),
        range("Cismin özkütlesi (g/cm³)", 0.25, 2, 0.25, 0.5),
      ],
      measure: (v, d) => [
        ["Taşan hacim (cm³)", v*Math.min(d,1)],
        ["Kaldırma kuvveti (N)", 0.01*v*Math.min(d,1)],
        ["Cismin ağırlığı (N)", 0.01*v*d],
      ],
    },
    {
      title: "Basınç ve hidrolik piston",
      condition: "Küçük piston 2 cm². Pistonlar aynı seviyede, sürtünmesiz ve sıvı durgun. Aynı kuvveti katı bir yüzeye de uygula.",
      controls: [
        range("Küçük pistona kuvvet (N)", 2, 20, 2, 10),
        range("Büyük piston alanı (cm²)", 2, 20, 2, 10),
      ],
      measure: (f, a) => [
        ["Sıvıya eklenen basınç (kPa)", 5*f],
        ["Çıkış kuvveti (N)", f*a/2],
        ["Aynı kuvvetin büyük yüzeyde basıncı (kPa)", 10*f/a],
      ],
    },
    {
      title: "Manometrede referans",
      condition: "Su sütunu kullanılıyor. Ölçülen taraftaki basınç referans taraftan büyük. Atmosfer 100 kPa.",
      controls: [
        options("Referans", ["Açık kol","Kapalı vakum kolu"]),
        range("Seviye farkı (cm)", 0, 80, 5, 20),
      ],
      measure: (k, h) => [
        ["Basınç farkı (kPa)", 0.1*h],
        ["Gaz mutlak basıncı (kPa)", (k===0?100:0)+0.1*h],
      ],
    },
    {
      title: "Yatay boruda akış",
      condition: "Sürtünmesiz su, sabit debi. Geniş kesitte hız 1 m/s ve statik basınç 100 kPa.",
      controls: [
        range("Geniş / dar kesit alanı", 1, 5, 0.5, 2),
      ],
      measure: (r) => [
        ["Dar kesitte hız (m/s)", r],
        ["Dar kesitte statik basınç (kPa)", 100+(1-r*r)/2],
      ],
    }
  ],
};
