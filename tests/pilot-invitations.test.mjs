import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {createPilotInvitations} from '../apps/api/pilot-invitations.mjs';
import {totp} from '../apps/api/safety/crypto.mjs';

const env={PILOT_INVITATIONS_ENABLED:'true',PILOT_INVITATION_KEY:'ab'.repeat(32)};

test('pilot invitations expire, bind an account type and recipient, and reject changed codes',()=>{
 let now=Date.now();
 const pilot=createPilotInvitations(env,()=>now);
 const teacher={email:'teacher@example.test',accountType:'teacher'};
 const {code}=pilot.issue({...teacher,hours:1});
 assert.ok(pilot.verify(code,teacher));
 assert.equal(pilot.verify(code,{...teacher,email:'other@example.test'}),null);
 assert.equal(pilot.verify(code,{...teacher,accountType:'guardian'}),null);
 assert.equal(pilot.verify(code.replace(/^./,'!'),teacher),null);
 assert.equal(pilot.verify(code.slice(0,-1)+(code.endsWith('a')?'b':'a'),teacher),null);
 now+=3600000;
 assert.equal(pilot.verify(code,teacher),null);
 assert.throws(()=>createPilotInvitations({PILOT_INVITATIONS_ENABLED:'true'}),/signing key/);
});

test('the authenticated administrator issues single-use adult pilot invitations without granting privileged roles',async t=>{
 const db=await openStore(':memory:');
 const server=createApp(db,{teachingEnabled:true,pilotInvitations:createPilotInvitations(env)}).listen(0,'127.0.0.1');
 await new Promise(done=>server.once('listening',done));
 t.after(async()=>{await new Promise(done=>server.close(done));await db.close()});
 const root='http://127.0.0.1:'+server.address().port+'/api';
 const password='synthetic-invitation-password';
 async function call(path,method='GET',data,cookie){
  const response=await fetch(root+path,{method,headers:{'Content-Type':'application/json','X-Eduverse-Client':'web',...(cookie?{Cookie:cookie}:{})},body:data?JSON.stringify(data):undefined});
  return {status:response.status,data:await response.json(),cookie:response.headers.get('set-cookie')?.split(';')[0],cache:response.headers.get('cache-control')};
 }
 const config=await call('/auth/registration');
 assert.deepEqual(config.data.accountTypes,['teacher','guardian']);
 const adminEmail='pilot-admin@example.test';
 // Seed an existing account through the same application authentication workflow.
 const fixture=createPilotInvitations(env);
 const seed=fixture.issue({email:adminEmail,accountType:'teacher',hours:1});
 const registration=(email,accountType,inviteCode)=>({email,password,name:'Synthetic Pilot Account',level:'JHS 1',adultConsent:true,accountType,inviteCode});
 const admin=await call('/auth/register','POST',registration(adminEmail,'teacher',seed.code));
 assert.equal(admin.status,201);
 const recipient={email:'pilot-teacher@example.test',accountType:'teacher',hours:1};
 assert.equal((await call('/admin/pilot-invitations','POST',recipient)).status,401);
 assert.equal((await call('/admin/pilot-invitations','POST',recipient,admin.cookie)).status,403);
 await db.run("UPDATE users SET role='platform_admin' WHERE id=?",admin.data.id);
 assert.equal((await call('/admin/pilot-invitations','POST',recipient,admin.cookie)).status,403);
 const {data:{secret}}=await call('/safety/mfa/enrol','POST',{password},admin.cookie);
 assert.equal((await call('/safety/mfa/verify','POST',{code:totp(secret,Math.floor(Date.now()/30000))},admin.cookie)).status,200);
 assert.equal((await call('/admin/pilot-invitations','POST',{...recipient,accountType:'platform_admin'},admin.cookie)).status,400);
 const issued=await call('/admin/pilot-invitations','POST',recipient,admin.cookie);
 assert.equal(issued.status,201);
 assert.equal(issued.cache,'no-store');
 const attempt=registration(recipient.email,'teacher',issued.data.code);
 assert.equal((await call('/auth/register','POST',{...attempt,accountType:'student'})).status,403);
 assert.equal((await call('/auth/register','POST',{...attempt,email:'another@example.test'})).status,403);
 const racing=await Promise.all([call('/auth/register','POST',attempt),call('/auth/register','POST',attempt)]);
 assert.deepEqual(racing.map(result=>result.status).sort(),[201,409]);
 const teacher=racing.find(result=>result.status===201);
 assert.equal(teacher.data.role,'teacher_applicant');
 assert.equal((await call('/auth/me','GET',undefined,teacher.cookie)).data.role,'teacher_applicant');
 assert.equal((await call('/account','DELETE',{password},teacher.cookie)).status,200);
 assert.equal((await call('/auth/register','POST',attempt)).status,409);
 assert.equal((await call('/auth/me','GET',undefined,teacher.cookie)).status,401);
});
