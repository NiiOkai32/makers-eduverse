import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {test} from 'node:test';
import {createApp} from '../apps/api/app.mjs';
import {createSafetyService} from '../apps/api/safety/service.mjs';
import {openStore} from '../apps/api/store.mjs';
import {createTeacherDemo} from '../apps/api/teacher-demo.mjs';
import {createTutorService} from '../apps/api/tutor.mjs';

test('invited educators can register and use moderated chat while public learner access stays closed',async t=>{
 const original=process.env.NODE_ENV;
 const db=await openStore(':memory:');
 const code='synthetic invitation';
 const env={NODE_ENV:'production',OPENAI_API_KEY:'fixture-key',TUTOR_ENABLED:'true',
  TEACHER_DEMO_INVITE_HASH:createHash('sha256').update(code).digest('hex'),
  TEACHER_DEMO_UNTIL:new Date(Date.now()+60_000).toISOString()};
 const teacherDemo=createTeacherDemo(env);
 const calls=[];
 const tutor=createTutorService({env,teacherDemo,fetchImpl:async(url,{body})=>{
  const input=JSON.parse(body);
  calls.push(url.split('/').at(-1));
  if(url.endsWith('/moderations'))return Response.json({results:[{flagged:false}]});
  const text=input.text?JSON.stringify({decision:'education',category:'education',severity:'informational'}):'A fraction describes equal parts of a whole.';
  return Response.json({status:'completed',output:[{type:'message',role:'assistant',content:[{type:'output_text',text}]}]});
 }});
 const safety=createSafetyService(db,{env,teacherDemo});
 const server=createApp(db,{teacherDemo,tutor,safety}).listen(0,'127.0.0.1');
 t.after(async()=>{
  if(original===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=original;
  await new Promise(resolve=>server.close(resolve));
  await db.close();
 });
 await new Promise(resolve=>server.once('listening',resolve));
 process.env.NODE_ENV='production';
 const base='http://127.0.0.1:'+server.address().port+'/api';
 const request=(path,data,cookie)=>fetch(base+path,{method:data?'POST':'GET',headers:{
  'Content-Type':'application/json','X-Eduverse-Client':'web',...(cookie?{Cookie:cookie}:{})
 },body:data?JSON.stringify(data):undefined});
 const registration={name:'Demo Educator',email:'teacher-demo@example.test',password:'demo-test-password',level:'Basic 2',adultConsent:true};
 assert.equal((await (await request('/auth/registration')).json()).teacherDemo,true);
 assert.equal((await request('/auth/register',registration)).status,403);
 assert.equal((await request('/auth/register',{...registration,adultConsent:false,inviteCode:code})).status,400);
 const created=await request('/auth/register',{...registration,inviteCode:code,role:'teacher'});
 assert.equal(created.status,201);
 const user=await created.json();
 assert.equal(user.role,'student');
 const cookie=created.headers.get('set-cookie').split(';')[0];
 const question={messages:[{role:'user',content:'Explain fractions.'}]};
 assert.equal((await request('/tutor',question)).status,401);
 const chat=await request('/tutor',question,cookie);
 assert.equal(chat.status,200);
 assert.match((await chat.json()).answer,/equal parts/);
 assert.deepEqual(calls,['responses','moderations','responses','responses','moderations']);
 await db.run("UPDATE safety_profiles SET method='other' WHERE user_id=?",user.id);
 const blocked=await request('/tutor',question,cookie);
 assert.equal(blocked.status,403);
 assert.equal(calls.length,5);
});
