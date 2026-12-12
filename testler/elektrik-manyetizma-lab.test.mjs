import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { modesOf } from '../frontend/src/interactive/physics/models.js';
import { electricExperiments,predictions } from '../frontend/src/interactive/physics/electricExperiments.js';
import { circuitReading,fluxReading,scopeReading,principles } from '../frontend/src/interactive/physics/emReadings.js';

const stories=JSON.parse(readFileSync(new URL('../frontend/src/interactive/physics/catalog.json',import.meta.url))).filter(s=>s.id.startsWith('02.'));
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} ≠ ${b}`);
test('22 konu için A ve B yalnız bir geçerli deney koşulunda ayrılır',()=>{
  assert.equal(stories.flatMap(s=>s.topics).length,22);
  for(const s of stories){
    const modes=modesOf(s.id);
    assert.equal(principles[s.id].length,modes.length);
    assert.equal(electricExperiments[s.id].length,s.topics.length);
    for(const [i,ex] of electricExperiments[s.id].entries()) {
      const m=modes[ex.mode],p=predictions[s.id][i];assert.ok(p[p[2]]);
      assert.equal(ex.a.filter((v,j)=>v!==ex.b[j]).length,1,ex.title);
      for(const setup of [ex.a,ex.b]){
        assert.equal(setup.length,m.controls.length);
        m.controls.forEach((c,j)=>assert.ok(c.choices?c.choices[setup[j]]:setup[j]>=c.min && setup[j]<=c.max && Math.abs((setup[j]-c.min)/c.step-Math.round((setup[j]-c.min)/c.step))<1e-8,ex.title));
      }
      assert.notDeepEqual(m.measure(...ex.a),m.measure(...ex.b),ex.title);
    }
  }
});
test('Seri ve paralel devrelerde güç dengesi, düğüm akımı ve parlaklık sıralaması',()=>{
  const m=modesOf('02.03')[0];
  for(const r of [1,2,6,12])for(const s of [1,3,7,12])for(const p of [0,1]){
    const v=[r,s,p],out=m.measure(...v),meter=circuitReading(v,out);
    close(meter.p1+meter.p2,6*meter.current);close(meter.req,p?r*s/(r+s):r+s);
    if(p)close(meter.i1+meter.i2,meter.current);else close(meter.i1,meter.i2);
    assert.equal(Math.sign(meter.p1-meter.p2),Math.sign(p?s-r:r-s));
  }
});
test('Akı eğrisinin eğimi anlık emk, uç değer farkı ortalama emk verir',()=>{
  const m=modesOf('02.06')[0];
  for(const angle of [0,30,90,180])for(const t of [1,2,8])for(const turns of [1,4,10]){
    const v=[angle,t,turns],result=m.measure(...v);
    close(fluxReading(v,1).flux,result[0][1]);close(turns*(1-fluxReading(v,1).flux)/t,result[1][1]);
    const high=fluxReading(v,.500001),low=fluxReading(v,.499999);
    assert.ok(Math.abs(-turns*(high.flux-low.flux)/(high.time-low.time)-fluxReading(v,.5).emf)<1e-7);
  }
});
test('Osiloskopta faz, frekans ve fiziksel zaman',()=>{
  const m=modesOf('02.07')[0];
  for(const f of [10,50,100])for(const k of [0,1,2]){
    const at=p=>scopeReading(m,[k,f,p],p);
    close(at(360).ms,1000/f);close(at(90).voltage,10);close(at(0).voltage,0);
    close(at(0).current,[0,-10/(2*Math.PI*f*.1),10*2*Math.PI*f*.0001][k]);
    close(at(90).current,k===0?1:0);
  }
});
test('Alan, potansiyel, topraklama ve sabit tutulan sığaç niceliği',()=>{
  const probe=modesOf('02.02')[0];assert.deepEqual(probe.measure(5,2).map(r=>r[1]),[0,0,3600,7.2]);
  const caps=modesOf('02.04')[0];assert.deepEqual(caps.measure(1,2,1,1).map(r=>r[1]),[.5,6,12,36]);
  assert.deepEqual(caps.measure(1,2,1,0).map(r=>r[1]),[.5,3,6,9]);
  assert.ok(modesOf('02.01')[0].measure(8,2)[1][1].includes('pozitif'));
});

test('Alan haritası ile eksen probu aynı büyüklük ve yönü gösterir',async()=>{
  const {probeMap,dipoleVector,equipotentials}=await import('../frontend/src/interactive/physics/emFields.js');
  for(let x=1;x<=9;x++){
    const p=probeMap(58+36*x,108),r=modesOf('02.02')[0].measure(x,1);
    close(9000*p.ex,r[0][1]);close(p.ey,0);close(p.potential,r[2][1]);
  }
  for(const degrees of [0,45,90,180,270]){
    const angle=degrees*Math.PI/180, r=modesOf('02.05')[4].measure(degrees,3);
    dipoleVector(3*Math.cos(angle),3*Math.sin(angle)).forEach((v,i)=>close(v,r[i][1]));
  }
  assert.ok(equipotentials.every(c=>c.path.startsWith('M') && !c.path.includes('NaN')));
});
