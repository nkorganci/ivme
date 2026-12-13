export const rad=Math.PI/180;
export const criticalAngle=Math.asin(2/3)/rad;

export function refractedAngle(glassFirst,angle) {
  const sine=(glassFirst?1.5:2/3)*Math.sin(angle*rad);
  return sine>1+1e-12?null:Math.asin(Math.min(1,sine))/rad;
}

// Distances after interaction are positive along the outgoing optical axis.
export function imageBench(kind,u,f,height=4) {
  const flat=kind===4,mirror=kind>=2;
  const power=flat?0:(kind===0 || kind===2?1:-1)/f;
  const vergence=power-1/u;
  const v=Math.abs(vergence)<1e-12?null:1/vergence;
  return {side:mirror?-1:1,v,m:v===null?null:-v/u,
    rays:[{hit:height,slope:-height*power},{hit:0,slope:-height/u}]};
}
export function shadowEdges(width,d) {
  const projected=4*(1+d), spread=width*d;
  return {outer:projected+spread,inner:Math.max(0,projected-spread)};
}
// Fraction of a uniform linear emitter visible from one point on the screen.
export function lightFraction(y,width,d) {
  if(!width)return Math.abs(y)<=2*(1+d)?0:1;
  const lo=(y-2*(1+d))/d, hi=(y+2*(1+d))/d;
  const blocked=Math.max(0,Math.min(width/2,hi)-Math.max(-width/2,lo));
  return Math.max(0,1-blocked/width);
}
