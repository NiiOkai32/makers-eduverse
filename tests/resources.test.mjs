import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lessons,publicLesson} from '../packages/learning/content.mjs';
import {levels} from '../packages/learning/levels.mjs';
import {sourceReference} from '../packages/learning/source-reference.mjs';
import {readFileSync} from 'node:fs';
import {subjectCatalogue} from '../packages/curriculum/subjects.mjs';
import {englishWorkshopUnits} from '../packages/learning/english-workshop.mjs';

test('the expanded library covers every year with complete notes, multi-step samples and independent tasks',()=>{
 assert.equal(lessons.length,278);assert.equal(new Set(lessons.map(l=>l.id)).size,278);
 for(const level of levels)assert.ok(lessons.filter(l=>l.level===level).length>=4,level);
 for(const l of lessons){
  assert.ok(l.sections.length>=2,l.id+' notes');
  const foundation=l.id.endsWith('-foundation');
  const yearStudy=l.id.endsWith('-year-study');
  assert.equal(l.workedExamples.length,l.unit||foundation||yearStudy?1:2,l.id+' samples');
  for(const s of l.sections){assert.ok(s.heading&&s.text.length>(yearStudy?35:60),l.id+' substantive note');}
  for(const w of l.workedExamples){assert.ok(w.problem&&w.answer);assert.ok(w.steps.length>=(foundation||yearStudy?2:3));assert.ok(w.steps.every(s=>s.trim().length>0),l.id+' reasoning');}
  assert.ok(l.paperTask&&l.paperHint&&l.paperAnswer,l.id+' independent task');
  assert.equal(l.reviewStatus,'awaiting-educator-review');
  assert.equal(l.questions.length,foundation?1:yearStudy?2:3);
  assert.equal(new Set(l.questions.map(q=>q.id)).size,l.questions.length);
  for(const q of l.questions){assert.equal(new Set(q.options).size,q.options.length);assert.ok(q.options.includes(q.answer));assert.ok(q.explanation);}
 }
});
test('all applicable subject years have a lesson and English retains all four skills',()=>{
 const catalogue=subjectCatalogue(lessons,[]);
 const lessonYears=new Map(lessons.map(lesson=>[lesson.id,lesson.level]));
 for(const subject of catalogue){
  const yearCoverage=new Set(subject.lessonIds.map(id=>lessonYears.get(id)));
  for(const year of subject.levels)assert.ok(yearCoverage.has(year),subject.name+' '+year);
 }
 for(const year of levels){
  const english=lessons.filter(l=>l.level===year&&l.subject==='English Language'&&l.unit);
  assert.deepEqual(english.map(l=>l.unit),englishWorkshopUnits);
  for(const l of english){assert.ok(l.practiceText);assert.equal(publicLesson(l,{summary:true}).unit,l.unit);}
 }
});
test('instructional solutions are public while scored question keys remain private',()=>{
 for(const lesson of lessons){const full=publicLesson(lesson),summary=publicLesson(lesson,{summary:true});
  assert.ok(full.workedExamples.every(w=>w.answer));assert.ok(full.paperAnswer);
  for(const q of full.questions){assert.equal('answer' in q,false);assert.equal('explanation' in q,false);}
  for(const key of ['questions','sections','workedExamples','paperAnswer','activity','practiceText'])assert.equal(key in summary,false);
  assert.equal(summary.workedExampleCount,lesson.workedExamples.length);assert.equal(summary.practiceCount,lesson.questions.length);
 }
 assert.ok(JSON.stringify(lessons.map(l=>publicLesson(l,{summary:true}))).length<JSON.stringify(lessons.map(l=>publicLesson(l))).length/4);
});
test('selected new maths and science keys agree with independently calculated quantities',()=>{
 const cases=[['basic-2-adding-tens',0,String(24+13)],['basic-4-perimeter',0,(2*(4+3))+' cm'],['jhs-1-linear-equations',0,String((19-3)/4)],['jhs-2-ratio-percentage',0,((100-80)/80*100)+'%'],['jhs-3-pythagoras',2,String(Math.sqrt(10**2-6**2))],['shs-1-atomic-particles',0,String(35-17)],['shs-2-right-triangle-trigonometry',1,String(Math.round(12*Math.sin(Math.PI/6)))],['shs-2-electrical-power',0,(5*3)+' W'],['shs-3-ecology-evidence',1,(30/6)+' plants/m\u00b2'],['shs-3-energy-efficiency',2,(3*10*2)+' J']];
 for(const [id,index,expected] of cases)assert.equal(lessons.find(l=>l.id===id).questions[index].answer,expected,id);
});
test('document references match the subject and primary band without asserting indicator approval',()=>{
 const docs=JSON.parse(readFileSync(new URL('../curriculum/manifests/acquisition-summary.json',import.meta.url),'utf8')).documents;
 for(const lesson of lessons){const source=sourceReference(lesson,docs);if(/-(foundation|year-study)$/.test(lesson.id)&&!source)continue;assert.ok(source,lesson.id+' source');assert.equal(source.status,'document-reference-indicator-mapping-pending');assert.equal('indicator' in source,false);}
 const young=sourceReference(lessons.find(l=>l.id==='basic-1-counting'),docs),older=sourceReference(lessons.find(l=>l.id==='basic-6-ratios'),docs);assert.notEqual(young.sha256,older.sha256);
 const l={level:'Basic 1',subject:'Mathematics'};assert.equal(sourceReference(l,[{stage:'Primary',subject:'Mathematics B1 B3',source_url:'https://attacker.test/file.pdf',sha256:'abc'}]),null);
 assert.equal(sourceReference(l,[]),null);
});
