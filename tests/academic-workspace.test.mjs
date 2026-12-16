import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {totp} from '../apps/api/safety/crypto.mjs';

test('academic confirmation, private search and device preferences preserve account boundaries',async t=>{
 const db=await openStore(':memory:');
 const server=createApp(db,{teachingEnabled:true}).listen(0,'127.0.0.1');
 await new Promise(done=>server.once('listening',done));
 t.after(async()=>{await new Promise(done=>server.close(done));await db.close()});
 const origin='http://127.0.0.1:'+server.address().port+'/api';
 const password='synthetic-academic-password';
 async function request(path,actor,method='GET',body){
  const res=await fetch(origin+path,{method,headers:{'Content-Type':'application/json','X-Eduverse-Client':'web',...(actor?{Cookie:actor.cookie}:{})},body:body===undefined?undefined:JSON.stringify(body)});
  return {status:res.status,data:await res.json(),cookie:res.headers.get('set-cookie')?.split(';')[0]};
 }
 async function account(label,role='student'){
  const email=label+'@example.test';
  const registered=await request('/auth/register',null,'POST',{name:'Synthetic '+label,email,password,level:'JHS 1',adultConsent:true});
  assert.equal(registered.status,201);
  const actor={...registered.data,cookie:registered.cookie};
  if(role!=='student'){
   await db.run('UPDATE users SET role=? WHERE id=?',role,actor.id);
   const secret=await request('/safety/mfa/enrol',actor,'POST',{password});
   assert.equal(secret.status,200);
   assert.equal((await request('/safety/mfa/verify',actor,'POST',{code:totp(secret.data.secret,Math.floor(Date.now()/30000))})).status,200);
  }
  return actor;
 }
 const learner=await account('learner'),other=await account('other'),admin=await account('admin','platform_admin'),guardian=await account('guardian','guardian');
 const today=(offset=0)=>new Date(Date.now()+offset*86400000).toISOString().slice(0,10);
 const year=Number(today(-1).slice(0,4));
 const calendar={academicYear:year+'/'+(year+1),segment:'Term 1',startsOn:today(-1),endsOn:today(2)};
 assert.equal((await request('/academic/periods',learner,'POST',calendar)).status,403);
 const first=await request('/academic/periods',admin,'POST',calendar);
 assert.equal(first.status,201,JSON.stringify(first.data));
 assert.equal((await request('/academic/admin',admin)).data.periods,1);
 assert.equal((await request('/academic/admin',learner)).status,403);
 assert.equal((await request('/academic/periods',admin,'POST',calendar)).status,409);
 const confirmFirst={periodId:first.data.id,level:'JHS 1',previousEnrollment:null,confirmed:true};
 assert.equal((await request('/academic/confirm',learner,'POST',{...confirmFirst,confirmed:false})).status,400);
 assert.equal((await request('/academic/confirm',learner,'POST',{...confirmFirst,level:'JHS 2'})).status,409);
 const enrolled=await request('/academic/confirm',learner,'POST',confirmFirst);
 assert.equal(enrolled.status,201);
 const attemptId=randomUUID();
 await db.run('INSERT INTO attempts VALUES(?,?,?,?,?,?)',attemptId,learner.id,'fractions',100,'{}',new Date().toISOString());
 const before=await request('/academic/me',learner);
 assert.deepEqual(before.data.review,{practiceCount:1,lessonsPractised:1,lessonsAtThreshold:1});
 assert.equal((await request('/auth/me',learner)).data.level,'JHS 1');
 const second=await request('/academic/periods',admin,'POST',{...calendar,segment:'Term 2',startsOn:today()});
 const next={periodId:second.data.id,level:'JHS 2',previousEnrollment:enrolled.data.id,confirmed:true};
 assert.equal((await request('/academic/confirm',learner,'POST',{...next,level:'JHS 3'})).status,409);
 const races=await Promise.all([request('/academic/confirm',learner,'POST',next),request('/academic/confirm',learner,'POST',next)]);
 assert.deepEqual(races.map(item=>item.status).sort(),[201,409]);
 const after=await request('/academic/me',learner);
 assert.equal(after.data.history.length,2);
 assert.equal(after.data.current,'JHS 2');
 assert.equal((await request('/progress',learner)).data.attempts[0].id,attemptId);
 assert.equal((await request('/academic/me',other)).data.history.length,0);
 assert.equal((await request('/academic/guardian/'+learner.id,guardian)).status,403);
 const expiry=Date.now()+86400000;
 await db.run("INSERT INTO guardian_verifications(user_id,status,expires_at,created_at) VALUES(?,'verified',?,?)",guardian.id,expiry,Date.now());
 await db.run("INSERT INTO safety_guardian_links(id,guardian_id,student_id,status,expires_at,created_at) VALUES(?,?,?,'verified',?,?)",randomUUID(),guardian.id,learner.id,expiry,Date.now());
 assert.equal((await request('/academic/guardian/'+learner.id,guardian)).data.history.length,2);
 assert.equal((await request('/academic/guardian/'+other.id,guardian)).status,403);

 const preference='/workspace/preferences/reading',reading={larger:true,contrast:false,reducedMotion:true};
 assert.equal((await request(preference,null)).status,401);
 assert.equal((await request(preference,learner,'PUT',{revision:0,value:reading})).status,200);
 const login=await request('/auth/login',null,'POST',{email:learner.email,password});
 assert.deepEqual((await request(preference,login)).data,{revision:1,value:reading});
 assert.equal((await request(preference,login,'PUT',{revision:0,value:reading})).status,409);
 assert.equal((await request(preference,other)).data.revision,0);
 assert.equal((await request('/workspace/preferences/learning',learner,'PUT',{revision:0,value:{programme:'',subjects:['not-a-subject']}})).status,400);

 await db.run('INSERT INTO studio_entries(id,user_id,kind,title,body,updated_at) VALUES(?,?,?,?,?,?)',randomUUID(),learner.id,'note','Private recall note','{}',new Date().toISOString());
 const publicIndex=await request('/search/catalogue',null);
 assert.equal(publicIndex.status,200);
 assert.ok(publicIndex.data.some(item=>item.kind==='definition'));
 assert.ok(publicIndex.data.some(item=>item.kind==='lab'));
 assert.ok(!JSON.stringify(publicIndex.data).includes('Private recall note'));
 assert.ok(publicIndex.data.every(item=>!('answer' in item)&&!('questions' in item)));
 assert.equal((await request('/search/personal',null)).status,401);
 assert.equal((await request('/search/personal',learner)).data[0].title,'Private recall note');
 assert.deepEqual((await request('/search/personal',other)).data,[]);
 await db.run('INSERT INTO plans(id,user_id,title,due_date,done) VALUES(?,?,?,?,0)',randomUUID(),learner.id,'Revise fractions',today());
 assert.equal((await request('/workspace/updates',learner)).data[0].title,'Revise fractions');
 assert.deepEqual((await request('/workspace/updates',other)).data,[]);
});
