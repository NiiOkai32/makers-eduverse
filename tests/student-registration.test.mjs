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
  const server=createApp(db,{teachingEnabled:true,pilotInvitations}).listen(0,'127.0.0.1');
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
  assert.deepEqual(config.accountTypes,withPilot?['student','teacher','guardian']:['student']);
  const student={name:'Sample',email:'learner@example.test',adultConsent:true,level:'JHS 1',password:randomBytes(20).toString('hex')};
  const register=changes=>fetch(url+'register',{method:'POST',headers:{'Content-Type':'application/json','X-Eduverse-Client':'web'},body:JSON.stringify({...student,...changes})});
  for(const accountType of ['teacher','guardian'])assert.equal((await register({accountType})).status,403);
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
  assert.equal((await register({email:'closed@example.test'})).status,withPilot?403:503);
 });
}
