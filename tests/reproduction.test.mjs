import {test} from 'node:test';
import assert from 'node:assert/strict';
import {experiments} from '../packages/learning/labs.mjs';
import {cycleAtDay,developmentStages,gametogenesis,reproductionQuestions,reproductiveStructures,spermPath} from '../packages/learning/reproduction.mjs';
import {analyseTitres} from '../packages/learning/titration.mjs';

test('dedicated reproduction modules are registered separately for JHS and SHS',()=>{
 const modules=experiments.filter(e=>e.module==='reproduction');assert.equal(modules.length,2);
 for(const stage of ['JHS','SHS']){const e=modules.find(e=>e.learningStage===stage);assert.deepEqual(e.stages,[stage]);assert.equal(e.subject,'Biology');assert.equal(e.reviewStatus,'awaiting-educator-review');}
 assert.equal(modules.find(e=>e.learningStage==='JHS').curriculumAlignment,'requested-extension-awaiting-mapping');
 assert.equal(modules.find(e=>e.learningStage==='JHS').references.length,0);
 assert.ok(modules.find(e=>e.learningStage==='SHS').references.length>0);
});
test('both anatomy systems have distinct structures, functions and accessible diagram coordinates',()=>{
 for(const sex of ['male','female']){const parts=reproductiveStructures[sex];assert.equal(parts.length,9);assert.equal(new Set(parts.map(p=>p.id)).size,9);assert.ok(parts.every(p=>p.description&&p.advanced&&p.x>0&&p.x<600&&p.y>0&&p.y<420));}
 assert.match(reproductiveStructures.male.find(p=>p.id==='testis').description,/Produces sperm/);
 assert.match(reproductiveStructures.male.find(p=>p.id==='epididymis').description,/mature/);
 assert.match(reproductiveStructures.female.find(p=>p.id==='oviduct').description,/fertilisation/);
 assert.match(reproductiveStructures.female.find(p=>p.id==='endometrium').advanced,/Implantation/);
 assert.deepEqual(spermPath,['Testis','Epididymis','Vas deferens','Ejaculatory duct','Urethra']);
});
test('illustrative cycle validates its domain and separates phases without personal predictions',()=>{
 assert.equal(cycleAtDay(1).phase,'Menstruation');assert.equal(cycleAtDay(8).phase,'Follicular / proliferative phase');assert.match(cycleAtDay(14).text,/Actual ovulation timing varies/);assert.equal(cycleAtDay(21).phase,'Luteal / secretory phase');
 for(let day=1;day<=28;day++){const model=cycleAtDay(day);for(const key of ['oestrogen','progesterone','lh','fsh','lining'])assert.ok(Number.isFinite(model[key])&&model[key]>=0&&model[key]<=1.05);}
 assert.ok(cycleAtDay(14).lh>cycleAtDay(8).lh);assert.ok(cycleAtDay(21).progesterone>cycleAtDay(3).progesterone);
 for(const day of [0,29,1.5,NaN])assert.throws(()=>cycleAtDay(day));
});
test('gamete and development materials distinguish chromosome reduction and implantation',()=>{
 for(const stages of Object.values(gametogenesis))assert.deepEqual(stages.map(s=>s.chromosomes),[46,23,23,23]);
 assert.match(gametogenesis.oocyte[1].text,/polar body/);assert.match(gametogenesis.oocyte[3].text,/Completion of meiosis II/);
 assert.deepEqual(developmentStages.map(s=>s.id),['gametes','fertilisation','cleavage','blastocyst','implantation','placenta','birth']);
 assert.match(developmentStages.find(s=>s.id==='placenta').advanced,/separate circulations/);
 for(const q of reproductionQuestions){assert.ok(q.options.includes(q.answer));assert.equal(new Set(q.options).size,q.options.length);}
 assert.equal(new Set(reproductionQuestions.map(q=>q.id)).size,reproductionQuestions.length);
 assert.ok(reproductionQuestions.filter(q=>q.stages.includes('SHS')).length>reproductionQuestions.filter(q=>q.stages.includes('JHS')).length);
});
test('SHS titration activities stay available in SHS and not JHS',()=>{
 for(const id of ['acid-base-titration','weak-acid-titration','acid-base-stoichiometry','redox-iron','redox-oxalate','redox-iodine'])assert.deepEqual(experiments.find(e=>e.id===id).stages,['SHS']);
});
test('titre comparison averages agreeing readings and excludes discordant results',()=>{
 const all=analyseTitres([24.8,24.9,25],.2);assert.deepEqual(all.selected,[0,1,2]);assert.ok(Math.abs(all.mean-24.9)<1e-10);
 const pair=analyseTitres([18.8,24.9,25],.2);assert.deepEqual(pair.selected,[1,2]);assert.ok(Math.abs(pair.mean-24.95)<1e-10);
 assert.equal(analyseTitres([19,21,24],.2).mean,null);assert.equal(analyseTitres([24.7,24.9],.1).mean,null);
 for(const values of [[0,1],[-1,1],[101,1],[NaN,1],[1]])assert.throws(()=>analyseTitres(values));assert.throws(()=>analyseTitres([1,1],0));
});
