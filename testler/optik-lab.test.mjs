import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { modesOf } from '../frontend/src/interactive/physics/models.js';
import { imageBench, shadowEdges, lightFraction, criticalAngle, refractedAngle } from '../frontend/src/interactive/physics/opticGeometry.js';
import { opticsTrials } from '../frontend/src/interactive/physics/opticTrials.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);
test('Özel ışınlar işaretli görüntü konumunda birleşir; odakta paraleldir',()=>{
  for(let k=0;k<5;k++)for(let u=5;u<=40;u++)for(let f=5;f<=15;f++){
    const {v,m,rays}=imageBench(k,u,f);
    if((k===0 || k===2) && u===f){assert.equal(v,null);near(rays[0].slope,rays[1].slope);continue;}
    near(1/u+1/v,k===4?0:(k%2===0?1:-1)/f);
    for(const ray of rays)near(ray.hit+ray.slope*v,4*m);
  }
});
test('Fotometre, gölge kenarları, sınır açısı, perde, renk ve derinlik',()=>{
  const [photo]=modesOf('03.01'),[,screen]=modesOf('03.02'),[,prism,rgb,depth]=modesOf('03.03');
  near(photo.measure(4,60)[0][1],3.125);
  assert.deepEqual(shadowEdges(4,1),{inner:4,outer:12});
  near(lightFraction(0,4,1),0);near(lightFraction(4,4,1),.5);near(lightFraction(6,4,1),1);
  assert.equal(shadowEdges(10,3).inner,0);assert.ok(lightFraction(0,10,3)>0);
  near(refractedAngle(1,criticalAngle),90);assert.equal(refractedAngle(1,criticalAngle+.001),null);
  near(refractedAngle(0,30),Math.asin(1/3)*180/Math.PI);
  assert.equal(screen.measure(15,30)[0][1],'Net');assert.equal(screen.measure(15,20)[0][1],'Bulanık');
  assert.ok(prism.measure(1)[0][1]>prism.measure(0)[0][1]);assert.equal(rgb.measure(1,1,0,1)[0][1],'Yeşil');
  near(depth.measure(20)[0][1],15);
});
test('On bir konu tek değişkenli geçerli bir deneyle açılır',()=>{
  const catalog=JSON.parse(readFileSync(new URL('../frontend/src/interactive/physics/catalog.json',import.meta.url)));
  let total=0;
  for(const [id,trials] of Object.entries(opticsTrials)){
    assert.equal(trials.length,catalog.find(s=>s.id===id).topics.length);
    for(const ex of trials){total++;assert.equal(ex.a.filter((x,i)=>x!==ex.b[i]).length,1);
      const model=modesOf(id)[ex.mode];for(const args of [ex.a,ex.b]){assert.equal(args.length,model.controls.length);args.forEach((x,i)=>{const c=model.controls[i];assert.ok(c.choices?c.choices[x]:x>=c.min && x<=c.max);});}
      assert.notDeepEqual(model.measure(...ex.a),model.measure(...ex.b));
    }
  }assert.equal(total,11);
});
