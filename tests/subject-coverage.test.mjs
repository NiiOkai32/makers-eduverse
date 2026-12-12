import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {resolveTutorContext} from '../apps/api/tutor-context.mjs';
import {activities,assessEntry,distanceKm,linearValue,marketScenario,stallProjection,transactions,trialBalance} from '../packages/learning/subject-activities.mjs';
import {lessons} from '../packages/learning/content.mjs';
import {subjectLessons} from '../packages/learning/subject-lessons.mjs';
import {documentMatchesSubject,subjectCatalogue,subjectFor} from '../packages/curriculum/subjects.mjs';
const documents=JSON.parse(readFileSync(new URL('../curriculum/manifests/acquisition-summary.json',import.meta.url),'utf8')).documents;

test('catalogue assigns stable subject IDs and keeps old aliases and distinct curricula discoverable',()=>{
 const list=subjectCatalogue(lessons,documents);
 assert.equal(new Set(list.map(s=>s.id)).size,list.length);
 assert.equal(lessons.length,list.flatMap(s=>s.lessonIds).length);
 assert.equal(subjectFor('Financial Accounting','SHS 1').id,'accounting');
 assert.equal(subjectFor('E-Maths','SHS 1').id,'additional-mathematics');
 assert.equal(subjectFor('Core Mathematics','SHS 1').id,'mathematics');
 assert.equal(subjectFor('History','Basic 6').id,'history-primary');
 assert.equal(subjectFor('History','SHS 1').id,'history');
 assert.equal(subjectFor('History','JHS 1'),undefined);
 assert.equal(subjectFor('French','Basic 3'),undefined);
 assert.equal(subjectFor('CRS','JHS 1'),undefined);
 assert.equal(subjectFor('CRS','SHS 1').id,'crs');
 assert.equal(subjectFor('RME','SHS 1').id,'rme');
 assert.ok(documentMatchesSubject('French','JHS 1',{stage:'JHS',subject:'French Language JHS1 JHS3'}));
 assert.equal(documentMatchesSubject('General Science','SHS 1',{stage:'SHS',subject:'Integrated Science'}),false);
 assert.ok(list.find(s=>s.id==='robotics').offerings[0].documents.length);
 assert.deepEqual(list.find(s=>s.id==='robotics').lessonIds,['robotics-foundation','shs-2-robotics-year-study','shs-3-robotics-year-study']);
 for(const activity of activities){
  const lesson=subjectLessons.find(l=>l.id===activity.lessonId);
  assert.equal(lesson.subjectActivity,activity.id);
  const context=resolveTutorContext({kind:'lesson',id:lesson.id},documents);
  assert.equal(context.subject,lesson.subject);
  assert.ok(context.references.length>0,lesson.id);
  const material=JSON.parse(context.material);
  assert.ok(material.approach);
  assert.equal(material.indicator,null);
 }
});

test('deterministic subject activities handle balances, price boundaries, maps and lines',()=>{
 const stall={price:6,unitCost:3.5,capacity:30,demand:30,rent:50,wages:0,marketing:0};
 assert.deepEqual(stallProjection(stall),{sold:30,revenue:180,cost:155,profit:25,breakEven:20});
 assert.equal(stallProjection({...stall,demand:0}).profit,-155);
 assert.equal(stallProjection({...stall,price:3}).breakEven,null);
 const t=transactions[1];
 assert.equal(assessEntry(t,{...t,debit:t.credit,credit:t.debit}).correct,false);
 assert.match(assessEntry(t,{...t,pesewas:12500}).feedback,/125.50/);
 assert.equal(assessEntry(t,t).correct,true);
 const rows=trialBalance(transactions);
 assert.deepEqual(rows[0],{account:'Cash',debit:42450,credit:0});
 assert.equal(rows.reduce((total,row)=>total+row.debit-row.credit,0),0);
 assert.throws(()=>trialBalance([{...t,pesewas:1.5}]),RangeError);
 assert.equal(distanceKm(4.5,50000),2.25);
 assert.equal(linearValue(-3,4,-2),10);
 assert.deepEqual(marketScenario(60,12,10),{price:12,quantity:36,demand:40,supply:32,excess:8});
 assert.equal(marketScenario(10,30,0).price,null);
 assert.equal(marketScenario(60,12,40).demand,0);
});

test('each new subject resource can be reached, scored and saved using the same progression system',async()=>{
 const store=await openStore(':memory:');
 const server=createApp(store).listen(0,'127.0.0.1');
 await new Promise(resolve=>server.once('listening',resolve));
 const base='http://127.0.0.1:'+server.address().port+'/api';
 let cookie='';
 const request=(path,data)=>fetch(base+path,{method:data?'POST':'GET',
  headers:{'Content-Type':'application/json','X-Eduverse-Client':'web',Cookie:cookie},
  body:data?JSON.stringify(data):undefined});
 try{
  const catalogue=await (await request('/subjects')).json();
  const signup=await request('/auth/register',{name:'Subject Test',email:'subject@example.test',password:'local-test-password',level:'SHS 1',adultConsent:true});
  assert.equal(signup.status,201);
  cookie=signup.headers.get('set-cookie').split(';')[0];
  for(const lesson of subjectLessons){
   assert.ok(catalogue.some(s=>s.lessonIds.includes(lesson.id)));
   const response=await request('/lessons/'+lesson.id);
   assert.equal(response.status,200);
   const publicLesson=await response.json();
   assert.ok(publicLesson.curriculumSource,lesson.id);
   assert.ok(publicLesson.questions.every(q=>!('answer' in q)));
   const marked=await request('/attempts',{lessonId:lesson.id,answers:Object.fromEntries(lesson.questions.map(q=>[q.id,q.answer])),submissionId:randomUUID()});
   assert.equal(marked.status,200,lesson.id);
   assert.equal((await marked.json()).score,100);
  }
  const progress=await (await request('/progress')).json();
  assert.equal(progress.completed.length,subjectLessons.length);
  const roadmap=await (await request('/pathways/me?level=SHS%202&subject=Accounting')).json();
  assert.equal(roadmap.lessons[0].prerequisites[0].options[0].id,'shs-accounting-double-entry');
 }finally{
  await new Promise(resolve=>server.close(resolve));
  await store.close();
 }
});
