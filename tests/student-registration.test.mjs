import assert from 'node:assert/strict';
import {test} from 'node:test';
import {randomBytes} from 'node:crypto';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {createPilotInvitations} from '../apps/api/pilot-invitations.mjs';

for(const withPilot of [false,true]){
 test('public student signup in production with adult invitations '+withPilot,async t=>{
  const db=await openStore(':memory:');
  const env={PILOT_INVITATIONS_ENABLED:'true',PILOT_INVITATION_KEY:randomBytes(32).toString('hex')};
  const pilotInvitations=withPilot?createPilotInvitations(env):null;
  const server=createApp(db,{teachingEnabled:withPilot,pilotInvitations}).listen(0,'127.0.0.1');
  await new Promise(done=>server.once('listening',done));
  t.after(async()=>{await new Promise(done=>server.close(done));await db.close()});
  for(const key of ['NODE_ENV','ALLOW_REGISTRATION']){
   const old=process.env[key];
   t.after(()=>{if(old===undefined)delete process.env[key];else process.env[key]=old});
  }
  process.env.NODE_ENV='production';
  process.env.ALLOW_REGISTRATION='true';
  const url='http://127.0.0.1:'+server.address().port+'/api/auth/';
  const config=await fetch(url+'registration').then(r=>r.json());
  assert.equal(config.publicStudents,true);
  assert.equal(config.primaryClosed,true);
  assert.deepEqual(config.accountTypes,['student','teacher','guardian']);
  assert.equal(config.publicApplications,!withPilot);
  const student={name:'Sample',email:'learner@example.test',adultConsent:true,level:'JHS 1',password:randomBytes(20).toString('hex')};
  const register=changes=>fetch(url+'register',{method:'POST',headers:{'Content-Type':'application/json','X-Eduverse-Client':'web'},body:JSON.stringify({...student,...changes})});
  for(const accountType of ['teacher','guardian']){
   const email=accountType+'@example.test';
   const fields={accountType,email,role:'platform_admin',level:'Basic 1'};
   assert.equal((await register({...fields,adultConsent:false})).status,400);
   const created=await register(fields);
   if(withPilot){assert.equal(created.status,403);continue}
   assert.equal(created.status,201);
   const applicant=await created.json();
   assert.equal(applicant.role,accountType+'_applicant');
   const table=accountType==='teacher'?'educator_applications':'guardian_verifications';
   assert.equal((await db.get('SELECT status FROM '+table+' WHERE user_id=?',applicant.id)).status,'pending');
   const cookie=created.headers.get('set-cookie').split(';')[0];
   const headers={Cookie:cookie,'Content-Type':'application/json','X-Eduverse-Client':'web'};
   assert.equal((await fetch(url+'../author/drafts',{headers})).status,403);
   if(accountType==='guardian'){
    const family=await fetch(url+'../safety/guardian',{headers});
    assert.deepEqual(await family.json(),{pending:true,children:[]});
   }
   assert.equal((await fetch(url+'logout',{method:'POST',headers})).status,200);
   const login=await fetch(url+'login',{method:'POST',headers:{'Content-Type':'application/json','X-Eduverse-Client':'web'},body:JSON.stringify({email,password:student.password})});
   assert.equal((await login.json()).role,applicant.role);
  }
  assert.equal((await register({accountType:'platform_admin'})).status,400);
  assert.equal((await register({level:'Basic 6'})).status,503);
  assert.equal((await register({adultConsent:false})).status,400);
  const response=await register({role:'platform_admin'});
  assert.equal(response.status,201);
  assert.match(response.headers.get('set-cookie'),/Secure/);
  const user=await response.json();
  assert.equal(user.role,'student');
  assert.notEqual((await db.get('SELECT assurance FROM safety_profiles WHERE user_id=?',user.id)).assurance,'verified');
  assert.equal((await register({level:'SHS 2',email:'senior@example.test',accountType:'student'})).status,201);
  process.env.ALLOW_REGISTRATION='false';
  assert.equal((await register({email:'disabled@example.test',accountType:'guardian'})).status,withPilot?403:503);
  assert.equal((await register({email:'closed@example.test'})).status,withPilot?403:503);
 });
}
