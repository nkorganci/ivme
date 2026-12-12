const spacing=36;
// Source coordinates are expressed in metres. Scaling the potential by 9000 preserves its contours.
export function probeMap(px,py) {
  const x=(px-58)/spacing,y=(108-py)/spacing;
  const r1=Math.max(.001,Math.hypot(x,y)),r2=Math.max(.001,Math.hypot(x-10,y));
  return {ex:x/r1**3+(x-10)/r2**3,ey:y/r1**3+y/r2**3,potential:9000*(1/r1+1/r2)};
}
// Sample the implicit equipotential on a fixed grid using linear interpolation at crossed edges.
function contours(level) {
  const lines=[];
  function edge(p,q) {
    const a=p[2]-level,b=q[2]-level;
    if((a>=0)===(b>=0))return null;
    const f=a/(a-b);return [p[0]+f*(q[0]-p[0]),p[1]+f*(q[1]-p[1])];
  }
  const node=(x,y)=>[x,y,probeMap(x,y).potential];
  for(let x=8;x<472;x+=8)for(let y=8;y<168;y+=8) {
    const corners=[node(x,y),node(x+8,y),node(x+8,y+8),node(x,y+8)];
    const cross=corners.map((p,i)=>edge(p,corners[(i+1)%4])).filter(Boolean);
    for(let i=1;i<cross.length;i+=2)lines.push('M'+cross[i-1].map(k=>k.toFixed(1)).join(' ')+'L'+cross[i].map(k=>k.toFixed(1)).join(' '));
  }
  return lines.join('');
}
export const equipotentials=[3400,4000,6000,10000].map(level=>({level,path:contours(level)}));

export function dipoleVector(x,y) {
  const r=Math.hypot(x,y);
  if(!r)return [0,0];
  return [(3*(x/r)**2-1)/r**3,3*x*y/r**5];
}
