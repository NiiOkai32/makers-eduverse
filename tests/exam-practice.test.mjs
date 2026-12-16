import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {lessonById} from '../packages/curriculum/pathways.mjs';
import {mixedReviewOrder} from '../apps/api/personal-review.mjs';

test('a mixed review alternates subjects while prioritizing due mistakes',()=>{
 const items=[
  {lessonId:'a',questionId:'1',subject:'Mathematics',due:true,dueAt:1,mistakes:0},
  {lessonId:'b',questionId:'1',subject:'Science',due:true,dueAt:2,mistakes:1},
  {lessonId:'c',questionId:'1',subject:'Science',due:true,dueAt:3,mistakes:1},
  {lessonId:'d',questionId:'1',subject:'Computing',due:false,dueAt:4,mistakes:1}
 ];
 assert.deepEqual(mixedReviewOrder(items).map(item=>JSON.parse(item)[0]),['b','a','c']);
});

test('timed practice exposes choices until marking and keeps progress evidence separate',async t=>{
 const db=await openStore(':memory:');
 const server=createApp(db).listen(0,'127.0.0.1');
 await new Promise(done=>server.once('listening',done));
 t.after(async()=>{await new Promise(done=>server.close(done));await db.close()});
 const origin='http://127.0.0.1:'+server.address().port+'/api';
 async function request(path,cookie,method='GET',body){
  const response=await fetch(origin+path,{method,headers:{'Content-Type':'application/json','X-Eduverse-Client':'web',...(cookie?{Cookie:cookie}:{})},body:body===undefined?undefined:JSON.stringify(body)});
  return {status:response.status,data:await response.json(),cookie:response.headers.get('set-cookie')?.split(';')[0]};
 }
 const paperPath='/exam-practice/paper?level=JHS+1&subject=Mathematics';
 assert.equal((await request(paperPath)).status,401);
 const learner=await request('/auth/register',null,'POST',{name:'Synthetic learner',email:'exam@example.test',password:'synthetic-exam-password',level:'JHS 1',adultConsent:true});
 assert.equal(learner.status,201);
 const cookie=learner.cookie;
 const response=await request(paperPath,cookie);
 assert.equal(response.status,200);
 const {version,level,subject,questions,minutes}=response.data;
 assert.ok(new Set(questions.map(question=>question.lessonId)).size>1);
 assert.equal(minutes,questions.length*2);
 assert.ok(questions.every(q=>!Object.hasOwn(q,'answer')&&!Object.hasOwn(q,'explanation')));
 const first=questions[0],source=lessonById.get(first.lessonId).questions.find(question=>question.prompt===first.prompt);
 const answer=first.options.indexOf(source.answer);
 assert.ok(answer>=0);
 const input={version,level,subject,answers:{[first.id]:answer}};
 assert.equal((await request('/exam-practice/mark',cookie,'POST',{...input,version:'0'.repeat(64)})).status,409);
 assert.equal((await request('/exam-practice/mark',cookie,'POST',{...input,answers:{[first.id]:30}})).status,400);
 const result=await request('/exam-practice/mark',cookie,'POST',input);
 assert.equal(result.data.marks,1);
 assert.equal(result.data.feedback[0].correct,true);
 assert.equal(result.data.feedback.at(-1).chosen,null);
 assert.equal((await request('/progress',cookie)).data.attempts.length,0);
});
