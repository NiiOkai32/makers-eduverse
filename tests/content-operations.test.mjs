import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {totp} from '../apps/api/safety/crypto.mjs';

test('educational reports, independent publication, and feature controls enforce server permissions',async t=>{
 const db=await openStore(':memory:');
 const server=createApp(db,{teachingEnabled:true,operationsEnabled:true}).listen(0,'127.0.0.1');
 await new Promise(done=>server.once('listening',done));
 t.after(async()=>{await new Promise(done=>server.close(done));await db.close()});
 const origin='http://127.0.0.1:'+server.address().port+'/api';
 async function request(path,cookie,method='GET',body){
  const res=await fetch(origin+path,{method,headers:{'Content-Type':'application/json','X-Eduverse-Client':'web',...(cookie?{Cookie:cookie}:{})},body:body===undefined?undefined:JSON.stringify(body)});
  return {status:res.status,data:await res.json(),cookie:res.headers.get('set-cookie')?.split(';')[0]};
 }
 async function account(label,role){
  const password='synthetic-operations-password';
  const created=await request('/auth/register',null,'POST',{name:'Synthetic '+label,email:label+'@example.test',password,level:'JHS 1',adultConsent:true});
  assert.equal(created.status,201);
  if(role!=='student'){
   await db.run('UPDATE users SET role=? WHERE id=?',role,created.data.id);
   const secret=await request('/safety/mfa/enrol',created.cookie,'POST',{password});
   assert.equal(secret.status,200);
   const verified=await request('/safety/mfa/verify',created.cookie,'POST',{code:totp(secret.data.secret,Math.floor(Date.now()/30000))});
   assert.equal(verified.status,200);
  }
  return created.cookie;
 }
 const student=await account('student','student'),author=await account('author','curriculum_specialist'),reviewer=await account('reviewer','platform_admin');
 const lesson='fractions',reportInput={kind:'lesson',target:lesson,category:'incorrect_explanation'};
 assert.equal((await request('/content/reports',null,'POST',reportInput)).status,401);
 assert.equal((await request('/content/reports',student,'POST',{...reportInput,details:'Private information'})).status,400);
 const report=await request('/content/reports',student,'POST',reportInput);
 assert.equal(report.status,201);
 assert.equal((await request('/content/reports',student)).status,403);
 const queue=await request('/content/reports',reviewer);
 assert.equal(queue.data.reports[0].target_id,lesson);
 assert.ok(!Object.hasOwn(queue.data.reports[0],'reporter_id'));
 const reviewReport={revision:1,status:'resolved',severity:'medium',claim:true,resolution:'Corrected the example denominators.'};
 assert.equal((await request('/content/reports/'+report.data.id,reviewer,'PATCH',reviewReport)).status,200);
 assert.equal((await request('/content/reports/'+report.data.id,reviewer,'PATCH',reviewReport)).status,409);
 assert.equal((await request('/content/reports/'+report.data.id+'/history',reviewer)).data[0].status,'resolved');

 const draft=await request('/content/drafts',author,'POST',{lessonId:lesson,title:'Compare equivalent fractions',text:'Compare halves and quarters on matching fraction strips.'});
 assert.equal(draft.status,201);
 const path='/content/drafts/'+draft.data.id;
 const transition=(cookie,revision,status,checked=false)=>request(path+'/transition',cookie,'POST',{revision,status,checked,reason:'Reviewed the mathematical explanation.'});
 assert.equal((await transition(author,1,'published',true)).status,409);
 assert.equal((await transition(author,1,'pending_verification')).status,200);
 assert.equal((await transition(reviewer,2,'under_review')).status,200);
 assert.equal((await transition(author,3,'approved',true)).status,409);
 assert.equal((await transition(reviewer,3,'approved')).status,409);
 assert.equal((await transition(reviewer,3,'approved',true)).status,200);
 assert.equal((await request('/lessons/'+lesson)).data.supplements,undefined);
 assert.equal((await transition(reviewer,4,'published',true)).status,200);
 assert.equal((await request('/lessons/'+lesson)).data.supplements[0].id,draft.data.id);
 assert.equal((await transition(reviewer,5,'archived')).status,200);
 assert.equal((await request('/lessons/'+lesson)).data.supplements,undefined);
 assert.equal((await transition(reviewer,6,'published',true)).status,200);
 const history=(await request(path+'/history',reviewer)).data;
 assert.equal(history.length,7);
 assert.equal(history[0].snapshot.title,'Compare equivalent fractions');
 assert.match(history.at(-1).snapshot.body.components[0].text,/fraction strips/);

 assert.equal((await request('/content/flags/ai_tutor',student,'PATCH',{revision:0,enabled:false})).status,403);
 assert.equal((await request('/content/flags/ai_tutor',reviewer,'PATCH',{revision:0,enabled:false})).status,200);
 assert.equal((await request('/tutor/status')).data.code,'feature_paused');
 assert.equal((await request('/tutor',student,'POST',{messages:[{role:'user',content:'What are equivalent fractions?'}]})).data.code,'feature_paused');
 assert.equal((await request('/content/flags/educator_word_export',reviewer,'PATCH',{revision:0,enabled:false})).status,200);
 const educator=await account('teacher','teacher');
 assert.equal((await request('/educators/documents/'+draft.data.id+'/word',educator)).status,503);
 assert.equal((await request('/content/flags/history',reviewer)).data.length,2);
 assert.equal((await request('/content/overview',student)).status,403);
 assert.equal((await request('/content/overview',reviewer)).data.drafts.published,1);
});
