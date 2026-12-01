import { range, options } from './controls.js';

export default {
  "01.04": [
    {
      title: "Atışın iki bileşeni",
      condition: "Hava direnci yok. Düşey hızın işareti yukarı doğru pozitif. Aynı zaman işaretinde iki bileşeni ayrı takip et.",
      controls: [
        range("Yatay hız (m/s)", 0, 20, 1, 8),
        range("Düşey ilk hız (m/s)", -10, 20, 1, 10),
        range("Başlangıç yüksekliği (m)", 0, 30, 1, 10),
      ],
      measure: (vx, vy, h) => [
        ["Uçuş süresi (s)", (vy+Math.sqrt(vy**2+20*h))/10],
        ["Menzil (m)", vx*(vy+Math.sqrt(vy**2+20*h))/10],
        ["Tepe yüksekliği (m)", h+Math.max(vy,0)**2/20],
      ],
    }
  ],
  "03.02": [
    {
      title: "Perdeyi yerleştir",
      condition: "Yakınsak mercek odak uzaklığı 10 cm. Görüntünün yakalanacağı yeri hesaplamadan önce perde konumunu seç.",
      controls: [
        range("Cisim uzaklığı (cm)", 5, 30, 1, 20),
        range("Perde uzaklığı (cm)", 5, 110, 1, 15),
      ],
      measure: (u, p) => [
        ["Perdedeki görüntü", u<=10?'Bu tarafta sonlu gerçek görüntü yok':Math.abs(p-10*u/(u-10))<=0.5?'Net':'Bulanık'],
        ["Netlik için uzaklık (cm)", u<=10?'—':10*u/(u-10)],
      ],
    }
  ],
  "06.03": [
    {
      title: "Üç istasyonda merkez üssü",
      condition: "Düzlemde tek kaynak, P=6 km/s ve S=3 km/s. Verilen S−P süreleri A(0,0) için 5 s, B(60,0) için √1620/6 s, C(0,60) için √2340/6 s. Haritada ortak konumu ara.",
      controls: [
        range("Tahmini doğu konumu (km)", 0, 60, 2, 12),
        range("Tahmini kuzey konumu (km)", 0, 60, 2, 18),
      ],
      measure: (x, y) => [
        ["A için S−P (s)", Math.hypot(x,y)/6],
        ["B için S−P (s)", Math.hypot(x-60,y)/6],
        ["C için S−P (s)", Math.hypot(x,y-60)/6],
      ],
    }
  ],
  "07.05": [
    {
      title: "Uyarılmış fotonu tanı",
      condition: "Üst düzeydeki atoma düzey farkına uygun bir foton gelir. Aktif ortamda uygun geçiş ve seçilmiş mod varsayılır.",
      controls: [
        options("Olay", ["Kendiliğinden yayım","Uyarılmış yayım"]),
      ],
      measure: (k) => [
        ["Fotonların ilişkisi", k===0?'Yayılma yönü ve fazı bağımsız olabilir.':'Uyarıcı mod ile frekans, yön, faz ve polarizasyon uyumludur.'],
      ],
    }
  ],
};
