import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {lessons} from '../packages/learning/content.mjs';
import {checkGuidedAnswer,lessonStudyGuide,maxAnswerLength} from '../packages/learning/study-guide.mjs';

let db,server,base;
before(async()=>{
 db=await openStore(':memory:');
 server=createApp(db).listen(0,'127.0.0.1');
 await new Promise(resolve=>server.once('listening',resolve));
 base='http://127.0.0.1:'+server.address().port;
});
after(async()=>{await new Promise(resolve=>server.close(resolve));await db.close();});

function request(path,body,cookie){
 return fetch(base+path,{
  method:body?'POST':'GET',
  headers:{'Content-Type':'application/json','X-Eduverse-Client':'web',...(cookie?{Cookie:cookie}:{})},
  body:body?JSON.stringify(body):undefined
 });
}

test('every lesson offers case reasoning and at least two guided exercises',()=>{
 for(const lesson of lessons){
  const guide=lessonStudyGuide(lesson);
  assert.ok(guide.method&&guide.check&&guide.contrast,lesson.id);
  assert.ok(guide.exercises.length>=2,lesson.id);
  assert.equal(new Set(guide.exercises.map(e=>e.id)).size,guide.exercises.length);
  for(const exercise of guide.exercises){
   assert.equal('correctIndex' in exercise,false);
   assert.equal('answer' in exercise,false);
   assert.equal('explanation' in exercise,false);
   const results=exercise.options.map((_,i)=>checkGuidedAnswer(lesson,exercise.id,i));
   assert.equal(results.filter(result=>result.correct).length,1);
   assert.ok(results.every(result=>result.explanation));
   for(const result of results.filter(result=>!result.correct))assert.ok(result.misstep);
   assert.equal(checkGuidedAnswer(lesson,exercise.id,exercise.options.length),null);
  }
  assert.ok(lesson.questions.every(q=>q.options.every(option=>option.length<=maxAnswerLength)),lesson.id);
 }
});

test('a guest gets the correction and can retry without creating a scored attempt',async()=>{
 const before=await db.get('SELECT COUNT(*) AS count FROM attempts');
 const lesson=await (await request('/api/lessons/fractions')).json();
 const exercise=lesson.studyGuide.exercises.find(task=>task.id==='new-case');
 assert.equal('correctIndex' in exercise,false);
 const retry=(choice)=>request('/api/lessons/fractions/guided-practice',{exerciseId:exercise.id,choice});
 const wrong=await retry(exercise.options.indexOf('3/2'));
 assert.equal(wrong.status,200);
 const repair=await wrong.json();
 assert.equal(repair.correct,false);
 assert.equal(repair.selected,'3/2');
 assert.equal(repair.answer,'2/3');
 assert.match(repair.misstep,/reverses the part/);
 assert.equal((await (await retry(exercise.options.indexOf('2/3'))).json()).correct,true);
 assert.equal((await retry(8)).status,400);
 assert.deepEqual(await db.get('SELECT COUNT(*) AS count FROM attempts'),before);
});

test('a correct option longer than the old 200-character limit can be scored',async()=>{
 const lesson=lessons.find(item=>item.questions.some(q=>q.answer.length>200));
 assert.ok(lesson);
 const signUp=await request('/api/auth/register',{name:'Practice Learner',email:'guide@example.test',password:'long-test-password',level:lesson.level,adultConsent:true});
 assert.equal(signUp.status,201);
 const answers=Object.fromEntries(lesson.questions.map(q=>[q.id,q.answer]));
 const response=await request('/api/attempts',{lessonId:lesson.id,answers,submissionId:randomUUID()},signUp.headers.get('set-cookie').split(';')[0]);
 assert.equal(response.status,200);
 assert.equal((await response.json()).score,100);
});
