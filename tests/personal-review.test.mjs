import {randomUUID} from 'node:crypto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {createPersonalReview,nextReview} from '../apps/api/personal-review.mjs';
test('spacing advances after recall and resets after a miss',()=>{
 for(const [streak,days] of [[0,1],[1,3],[2,7],[3,14],[4,30]])assert.equal(nextReview({streak},true,0).dueAt,days*86400000);
 assert.deepEqual(nextReview({streak:4},false,0),{streak:0,days:1,dueAt:86400000});
});
test('quiz misses schedule privately, repeated submissions and answers cannot double count',async t=>{
 const db=await openStore(':memory:'),server=createApp(db).listen(0,'127.0.0.1');
 await new Promise(done=>server.once('listening',done));
 t.after(async()=>{await new Promise(done=>server.close(done));await db.close()});
 const base='http://127.0.0.1:'+server.address().port;
 async function request(path,session,method='GET',body){
  const r=await fetch(base+'/api'+path,{method,headers:{'Content-Type':'application/json','X-Eduverse-Client':'web',...(session?{Cookie:session}:{})},body:body===undefined?undefined:JSON.stringify(body)});
  return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]};
 }
 const password='synthetic-review-passphrase';
 const account=label=>request('/auth/register',null,'POST',{name:'Fixture Learner',email:label+'@example.test',password,level:'JHS 1',adultConsent:true});
 const learner=await account('review-one'),stranger=await account('review-two');
 assert.equal(learner.status,201);assert.equal(stranger.status,201);
 const cookie=learner.cookie,other=stranger.cookie;
 assert.equal((await request('/personal-review',null)).status,401);
 for(const path of ['/safety/teacher','/safety/assignments','/pathways/class/'+randomUUID()])assert.equal((await request(path,cookie)).status,404);
 assert.equal((await request('/safety/admin/classrooms',cookie,'POST',{})).status,404);
 const input={submissionId:randomUUID(),lessonId:'fractions',answers:{f1:'3/5',f2:'0.5',f3:'1/2'}};
 assert.equal((await request('/attempts',cookie,'POST',input)).data.score,67);
 assert.equal((await request('/attempts',cookie,'POST',input)).status,200);
 const notebook=(await request('/personal-review',cookie)).data;
 assert.equal(notebook.total,1);assert.equal(notebook.dueCount,0);
 const [item]=notebook.entries;
 assert.equal(item.mistakes,1);assert.ok(!('answer' in item)&&!('explanation' in item));
 assert.equal((await request('/personal-review',other)).data.total,0);
 const review={lessonId:item.lessonId,questionId:item.questionId,answer:'3/8',revision:item.revision};
 assert.equal((await request('/personal-review',cookie,'POST',review)).status,409);
 assert.equal((await request('/personal-review',other,'POST',{...review,revision:0})).status,404);
 await db.run('UPDATE personal_review SET due_at=0 WHERE user_id=?',learner.data.id);
 const races=await Promise.all([request('/personal-review',cookie,'POST',review),request('/personal-review',cookie,'POST',review)]);
 assert.deepEqual(races.map(r=>r.status).sort(),[200,409]);
 assert.equal(races.find(r=>r.status===200).data.correct,true);
 assert.equal((await request('/progress',cookie)).data.attempts[0].score,67);
 assert.equal((await request('/account/export',cookie)).data.personalReview[0].reviews,1);
 assert.equal((await request('/account',cookie,'DELETE',{password})).status,200);
 assert.equal((await db.all('SELECT user_id FROM personal_review')).length,0);
});
test('historical misses are eligible without rewriting attempts',async t=>{
 const db=await openStore(':memory:');t.after(()=>db.close());
 const id=randomUUID(),now=new Date().toISOString(),stored='{"f1":"3/5","f2":"0.5","f3":"1/2"}';
 await db.run('INSERT INTO users VALUES(?,?,?,?,?,?,?)',id,'synthetic@example.test','synthetic','Fixture','student','JHS 1',now);
 await db.run('INSERT INTO attempts VALUES(?,?,?,?,?,?)',randomUUID(),id,'fractions',67,stored,now);
 const service=createPersonalReview(db,()=>1000000000);
 const [item]=(await service.list(id)).entries;
 assert.equal(item.revision,0);assert.equal(item.due,true);
 assert.equal((await db.all('SELECT * FROM personal_review')).length,0);
 assert.equal((await service.answer(id,{lessonId:item.lessonId,questionId:item.questionId,answer:'3/5',revision:0})).correct,false);
 assert.equal((await db.get('SELECT answers FROM attempts WHERE user_id=?',id)).answers,stored);
 assert.equal((await service.list(id)).entries[0].mistakes,2);
});

test('successful coursework schedules reinforcement without adding a false mistake',async t=>{
 const db=await openStore(':memory:');t.after(()=>db.close());
 const id=randomUUID(),then=Date.parse('2026-12-01T12:00:00Z');
 const service=createPersonalReview(db,()=>then);
 await db.run('INSERT INTO users VALUES(?,?,?,?,?,?,?)',id,'recall@example.test','synthetic','Fixture','student','JHS 1',new Date(then).toISOString());
 const result={score:100,feedback:[{id:'f1',correct:true},{id:'f2',correct:true},{id:'f3',correct:true}]};
 await service.recordAttempt(id,'fractions',result);
 await service.recordAttempt(id,'fractions',result);
 const [item]=(await service.list(id)).entries;
 assert.equal((await service.list(id)).entries.length,1);
 assert.equal(item.origin,'reinforcement');
 assert.equal(item.mistakes,0);
 assert.equal(item.dueAt,then+7*86400000);
 assert.equal(item.due,false);
 const matured=createPersonalReview(db,()=>item.dueAt);
 assert.equal((await matured.list(id)).mixedOrder.length,1);
 assert.equal((await matured.answer(id,{lessonId:'fractions',questionId:'f1',answer:'3/8',revision:item.revision})).correct,true);
 assert.equal((await matured.list(id)).entries[0].mistakes,0);
});

test('the SQLite reinforcement migration preserves existing notebook rows across restarts',async t=>{
 const directory=await mkdtemp(join(tmpdir(),'makers-review-'));
 t.after(()=>rm(directory,{recursive:true,force:true}));
 const path=join(directory,'review.sqlite');
 const old=new DatabaseSync(path);
 try{
  old.exec("CREATE TABLE users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,name TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'student',level TEXT NOT NULL,created_at TEXT NOT NULL)");
  old.exec(await readFile(new URL('../database/migrations/010_personal_review.sql',import.meta.url),'utf8'));
  old.exec(`INSERT INTO users VALUES('existing','existing@example.test','synthetic','Existing','student','JHS 1','2026-12-01');
   INSERT INTO personal_review(user_id,lesson_id,question_id,due_at,streak,mistakes,reviews,revision) VALUES('existing','fractions','f1',1234,1,3,2,5)`);
 }finally{old.close()}
 for(let restart=0;restart<2;restart++){
  const db=await openStore(path);
  try{
   const row=await db.get('SELECT * FROM personal_review WHERE user_id=?','existing');
   assert.deepEqual({...row},{user_id:'existing',lesson_id:'fractions',question_id:'f1',due_at:1234,streak:1,mistakes:3,reviews:2,revision:5,origin:'missed'});
  }finally{await db.close()}
 }
});
