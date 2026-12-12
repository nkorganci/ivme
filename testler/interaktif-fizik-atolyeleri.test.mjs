import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { entryMode, initialValues, modesOf } from '../frontend/src/interactive/physics/models.js';

function data(path) { return JSON.parse(readFileSync(new URL('../frontend/src/'+path,import.meta.url),'utf8')); }
const stories=data('interactive/physics/catalog.json');
const topics=data('data/curriculumIdentities.json').curriculumNavigation.courses
  .filter(c=>c.subjectId==='fizik' && ['TYT','AYT'].includes(c.exam)).flatMap(c=>c.units.flatMap(u=>u.topics.map(t=>t.categoryId)));
const transfer=data('interactive/physics/transfer.json');

test('Her yayımlı fizik konusu tek bir atölyede açılır',()=>{
  assert.equal(stories.length,39);
  assert.deepEqual(stories.flatMap(s=>s.topics.map(t=>t.id)).sort(),topics.sort());
  assert.equal(topics.length,112);
});
for (const story of stories) test(story.id+' '+story.title,()=>{
  assert.ok(transfer[story.id].solution);
  const modes=modesOf(story.id);
  story.topics.forEach((t,i)=>{
    assert.ok(t.source.includes('#page='));
    const mode=entryMode(story.id,i);
    assert.ok(modes[mode]);
    assert.equal(initialValues(story.id,i,mode,modes[mode].controls).length,modes[mode].controls.length);
  });
  for (const m of modes) {
    const combinations=m.controls.reduce((sets,c)=>sets.flatMap(values=>(c.choices?c.choices.map((_,i)=>i):[c.min,c.initial,c.max]).map(v=>[...values,v])),[[]]);
    for(const values of combinations) for(const [label,value] of m.measure(...values)) {
      assert.ok(label && (Number.isFinite(value) || typeof value==='string' && value.length),m.title+' '+values+' '+label);
    }
  }
});

test('Fiziksel sınır durumları',()=>{
  const outputs=(id,mode,...args)=>modesOf(id)[mode].measure(...args).map(([,v])=>v);
  assert.deepEqual(outputs('01.06',0,6,1),[2,2,6,6]);
  assert.deepEqual(outputs('02.04',0,1,2,1,1),[0.5,6,12,36]);
  assert.deepEqual(outputs('03.02',0,0,10,10),['Sonsuz','Sonlu görüntü yok','Hayır']);
  assert.deepEqual(outputs('04.04',0,40,.5),[20,.2,.2]);
  assert.equal(outputs('07.03',0,.6,4)[0],5);
});

test('Kepler yörüngesinde odak uzaklıkları ve eşit sürede taranan alan', async () => {
  const { orbitalPosition } = await import('../frontend/src/interactive/physics/mechanics.js');
  const axis=4, eccentricity=.8;
  const near=orbitalPosition(axis,eccentricity,0), far=orbitalPosition(axis,eccentricity,.5);
  assert.ok(Math.abs(near[0]-axis*(1-eccentricity))<1e-10);
  assert.ok(Math.abs(far[0]+axis*(1+eccentricity))<1e-10);
  function sweptArea(start) {
    let area=0, previous=orbitalPosition(axis,eccentricity,start);
    for(let i=1;i<=500;i++) {
      const point=orbitalPosition(axis,eccentricity,start+i/6000);
      area+=(previous[0]*point[1]-previous[1]*point[0])/2;
      previous=point;
    }
    return area;
  }
  assert.ok(Math.abs(sweptArea(0)-sweptArea(.5))<.0001);
});

test('Esnek olmayan çarpışma konusunun ilk düzeneğinde arabalar kenetlenir', () => {
  const mode=entryMode('01.06',2), model=modesOf('01.06')[mode];
  const values=initialValues('01.06',2,mode,model.controls);
  const [[,v1],[,v2]]=model.measure(...values);
  assert.equal(v1,v2);
});

test('37 sınav düzeneği, ters görevleri ve tüm ölçüm eğrileri modelle uyumludur', async () => {
  const { examCases,targetFor }=await import('../frontend/src/interactive/physics/examCases.js');
  const { instrument }=await import('../frontend/src/interactive/physics/instrument.js');
  const { evidence }=await import('../frontend/src/interactive/physics/mechanicsEvidence.js');
  for(const story of stories.filter(s=>s.group==='Mekanik')) {
    const modes=modesOf(story.id), cases=examCases[story.id];
    assert.equal(cases.length,story.topics.length);
    for(const q of cases) {
      const m=modes[q.mode],task=targetFor(q,m);
      assert.equal(q.inputs.length,m.controls.length,q.name);
      q.inputs.forEach((v,i)=>{const c=m.controls[i];assert.ok(c.choices?!!c.choices[v]:v>=c.min && v<=c.max,q.name);});
      assert.ok(task && Number.isFinite(task.target),q.name);
      assert.ok(Math.abs(m.measure(...task.start)[q.output][1]-task.target)>.015,q.name);
    }
    for(const [mode,m] of modes.entries()) {
      const combinations=m.controls.reduce((sets,c)=>sets.flatMap(args=>(c.choices?c.choices.map((_,i)=>i):[c.min,c.initial,c.max]).map(v=>[...args,v])),[[]]);
      for(const values of combinations) {
        const chart=instrument(story.id,mode,values,m);
        const info=evidence(story.id,mode,values,m.measure(...values));
        assert.ok(info.every(t=>typeof t==='string' && !/NaN|undefined/.test(t)),m.title);
        if(!chart)continue;
        for(const curve of chart.series) for(const t of [chart.min,(chart.min+chart.max)/2,chart.max])
          assert.ok(Number.isFinite(curve.at(t)),m.title+' '+curve.label);
      }
    }
  }
});
