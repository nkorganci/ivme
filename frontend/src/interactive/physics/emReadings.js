export const radians=degrees=>degrees*Math.PI/180;
const formatter=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:3});
export const formatEM=value=>typeof value==='number'?formatter.format(Math.abs(value)<1e-9?0:value):value;

export function scopeReading(model,values,phase) {
  const [kind,f]=values;
  const [[,voltage],[,current]]=model.measure(kind,f,phase);
  const currentPeak=Math.hypot(model.measure(kind,f,0)[1][1],model.measure(kind,f,90)[1][1]);
  return {voltage,current,currentPeak,ms:phase/360*1000/f};
}
export function fluxReading([angle,seconds,turns],fraction) {
  const theta=radians(angle)*fraction;
  return {theta,flux:Math.cos(theta),emf:turns*radians(angle)/seconds*Math.sin(theta),time:fraction*seconds};
}
export function circuitReading([r,s],result) {
  const [[,current],[,v1],[,v2]]=result;
  return {current,req:6/current,i1:v1/r,i2:v2/s,p1:v1*v1/r,p2:v2*v2/s};
}

export const principles={
  '02.01':['Σq korunur','İletkende elektrostatik denge','qA + qB = 0'],
  '02.02':['E = ΣEᵢ · F = qE · U = qV','Walan = −qΔV','ay = qE/m','F = k|q₁q₂|/r²'],
  '02.03':['V = IR · P = IV','R = ρℓ/A'],
  '02.04':['C = εA/d · Q = CV · U = ½CV²'],
  '02.05':['F = |q|vB sinθ','Sağ el kuralı','F = Bİℓ · τ = BİA sinθ','B ∝ I','Uzak dipolde B ∝ 1/r³'],
  '02.06':['Φ = BA cosθ · ε = −N dΦ/dt','εL = −L dI/dt · |εçubuk| = Bℓv'],
  '02.07':['v = Vₘ sinθ · T = 1/f','V₂/V₁ = N₂/N₁ · V₁I₁ = V₂I₂'],
};
