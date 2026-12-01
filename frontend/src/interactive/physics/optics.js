import { range, options } from './controls.js';

export default {
  "03.01": [
    {
      title: "Fotometre ve yüzey",
      condition: "İzotrop nokta kaynak 100 cd. Yüzey normali ışının geliş doğrultusuyla belirtilen açıyı yapar.",
      controls: [
        range("Uzaklık (m)", 1, 8, 1, 2),
        range("Geliş açısı (°)", 0, 90, 15, 0),
      ],
      measure: (r, a) => [
        ["Aydınlanma (lx)", 100*Math.cos(a*Math.PI/180)/r**2],
        ["Toplam akı (lm)", 400*Math.PI],
      ],
    },
    {
      title: "Perdede sınır ışınları",
      condition: "Kaynak ile engel arası 1 m. Engel genişliği 4 cm. Kaynak, engel ve perde merkezleri aynı eksendedir.",
      controls: [
        range("Kaynak genişliği (cm)", 0, 10, 1, 2),
        range("Engel–perde arası (m)", 0.5, 3, 0.5, 1),
      ],
      measure: (s, d) => [
        ["Tam gölge genişliği (cm)", Math.max(0,4*(1+d)-s*d)],
        ["Dış sınırlar arası (cm)", 4*(1+d)+s*d],
      ],
    }
  ],
  "03.02": [
    {
      title: "Görüntüyü perdeye düşür",
      condition: "Paraksiyal ışınlar. Pozitif odak yakınsaktır. Gerçek görüntü merceğin öbür tarafında veya aynanın önündedir.",
      controls: [
        options("Eleman", ["İnce kenarlı mercek","Kalın kenarlı mercek","Çukur ayna","Tümsek ayna","Düzlem ayna"]),
        range("Cisim uzaklığı (cm)", 5, 40, 1, 20),
        range("Odak büyüklüğü (cm)", 5, 15, 1, 10),
      ],
      measure: (k, u, f) => [
        ["Görüntü uzaklığı (cm)", k===4 ? -u : (k===0 || k===2) ? (u===f ? 'Sonsuz' : f*u/(u-f)) : -f*u/(u+f)],
        ["Görüntü yönü", k===4 || k===1 || k===3 || u<f ? 'Düz' : u===f ? 'Sonlu görüntü yok' : 'Ters'],
        ["Perdede yakalanır mı?", (k===0 || k===2) && u>f ? 'Evet' : 'Hayır'],
      ],
    }
  ],
  "03.03": [
    {
      title: "Sınırda kırılan ışın",
      condition: "Geliş açısı normale göre ölçülür. Tam yansıma için yoğun ortamdan az yoğun ortama geçiş gerekir.",
      controls: [
        options("Ortam çifti", ["Hava → cam","Cam → hava"]),
        range("Geliş açısı (°)", 0, 80, 1, 35),
      ],
      measure: (k, a) => [
        ["Kırılma açısı (°)", Math.sin(a*Math.PI/180)*(k===0?2/3:1.5)>1?'Tam yansıma':Math.asin(Math.sin(a*Math.PI/180)*(k===0?2/3:1.5))*180/Math.PI],
        ["Sınır açısı (°)", k===1?Math.asin(2/3)*180/Math.PI:'Yok'],
      ],
    },
    {
      title: "Prizma ve renk",
      condition: "60° prizmada minimum sapma koşulu. Normal dağılımda kırmızı için n=1,50 ve mor için n=1,53.",
      controls: [
        options("Renk", ["Kırmızı","Mor"]),
      ],
      measure: (k) => [
        ["Minimum sapma (°)", 2*Math.asin((k===0?1.5:1.53)*0.5)*180/Math.PI-60],
      ],
    },
    {
      title: "Renk kanallarını birleştir",
      condition: "İdeal RGB kaynakları aynı perdeyi aydınlatır. İdeal camgöbeği filtre kırmızı kanalı keser.",
      controls: [
        options("Kırmızı", ["Kapalı","Açık"]),
        options("Yeşil", ["Kapalı","Açık"]),
        options("Mavi", ["Kapalı","Açık"]),
        options("Filtre", ["Yok","Camgöbeği"]),
      ],
      measure: (r, g, b, k) => [
        ["Algılanan renk", ['Siyah','Mavi','Yeşil','Camgöbeği','Kırmızı','Macenta','Sarı','Beyaz'][(k?0:r*4)+g*2+b]],
      ],
    }
  ],
};
