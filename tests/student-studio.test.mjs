import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {test} from 'node:test';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {studioActivities,studioProjects,studioGlossary,gradeStudio,publicActivity} from '../packages/learning/studio.mjs';
import {lessonById} from '../packages/curriculum/pathways.mjs';

test('studio activity formats are linked to existing objectives and public catalogue omits scored answers',()=>{
 for(const activity of studioActivities){
  assert.ok(activity.objective.length>10);
  if(activity.lessonId)assert.ok(lessonById.has(activity.lessonId));
  assert.ok(publicActivity(activity).items.every(({answer,feedback})=>answer===undefined&&feedback===undefined));
  if(activity.kind==='rubric')assert.ok(activity.rubric.length>=3&&activity.items.length===0);
  else for(const q of activity.items){assert.ok(q.feedback);if(q.options)assert.ok(q.options.includes(q.answer[0]));}
 }
 assert.ok(studioProjects.every(p=>p.steps.length&&p.safety&&p.objective&&lessonById.has(p.lessonId)));
 assert.ok(studioGlossary.every(g=>g.pronunciation&&lessonById.has(g.lessonId)));
 const fractions=studioActivities.find(a=>a.id==='fraction-workshop-v1');
 assert.equal(gradeStudio(fractions,['8','3 / 8','0.3750']).points,3);
 assert.equal(gradeStudio(fractions,['8','3 / 8','0.5']).points,2);
 const planets=studioActivities.find(a=>a.id==='solar-sequence-v1');
 assert.equal(gradeStudio(planets,['Mercury','Venus','Earth','Mars']).points,4);
});

test('studio protects preferences, working and practice records across accounts and preserves safety gates',async t=>{
 const db=await openStore(':memory:'),server=createApp(db).listen(0,'127.0.0.1');
 await new Promise(r=>server.once('listening',r));
 t.after(async()=>{await new Promise(r=>server.close(r));await db.close()});
 const base='http://127.0.0.1:'+server.address().port;
 const req=async(path,cookie,method='GET',data)=>{
  const r=await fetch(base+'/api'+path,{method,headers:{'Content-Type':'application/json','X-Eduverse-Client':'web',...(cookie?{Cookie:cookie}:{})},body:data===undefined?undefined:JSON.stringify(data)});
  return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]};
 };
 const password='synthetic-studio-password';
 const register=label=>req('/auth/register',null,'POST',{name:'Synthetic '+label,email:label+'@example.test',password,level:'JHS 1',adultConsent:true});
 const a=await register('studio-a'),b=await register('studio-b');
 assert.equal(a.status,201);assert.equal(b.status,201);
 assert.equal((await req('/studio/workspace')).status,401);
 const catalogue=await req('/studio/catalogue');
 assert.equal(catalogue.status,200);assert.equal(catalogue.data.activities.find(x=>x.id==='fraction-workshop-v1').mapping,null);
 assert.ok(!JSON.stringify(catalogue.data).includes('"answer":'));
 const prefs={revision:0,level:'SHS 1',subjects:['Chemistry'],goal:'Catch up',minutes:15};
 assert.equal((await req('/studio/preferences',a.cookie,'PUT',{...prefs,role:'guardian'})).status,400);
 assert.equal((await req('/studio/preferences',a.cookie,'PUT',prefs)).status,200);
 assert.equal((await req('/studio/preferences',a.cookie,'PUT',prefs)).status,409);
 assert.equal((await req('/auth/me',a.cookie)).data.level,'JHS 1');
 assert.equal((await req('/safety/me',a.cookie)).data.eligibility.allowed,false);
 assert.equal((await req('/studio/workspace',b.cookie)).data.preferences,null);
 const entryId=randomUUID(),endpoint='/studio/entries/'+entryId;
 const board={kind:'whiteboard',title:'Fraction working',lessonId:'fractions',text:'I divided 3 by 8.',shapes:[{kind:'line',points:[[10,10],[110,10]]}],revision:0};
 const saved=await req(endpoint,a.cookie,'PUT',board);
 assert.equal(saved.status,200);
 assert.equal((await req(endpoint,b.cookie,'PUT',{...board,revision:1})).status,404);
 assert.equal((await req(endpoint,b.cookie,'DELETE',{revision:1})).status,404);
 assert.equal((await req(endpoint,a.cookie,'PUT',{...board,revision:1,shapes:[{kind:'line',points:[[0,0],[601,20]]}]})).status,400);
 assert.equal((await req(endpoint,a.cookie,'PUT',{...board,revision:1,text:'Synced reasoning.'})).status,200);
 assert.equal((await req(endpoint,a.cookie,'PUT',{...board,revision:1,text:'Stale edit.'})).status,409);
 assert.equal((await req('/studio/workspace',a.cookie)).data.entries[0].text,'Synced reasoning.');
 assert.deepEqual((await req('/studio/workspace',b.cookie)).data.entries,[]);
 const responsePath='/studio/activities/fraction-workshop-v1';
 const attempt={submissionId:randomUUID(),answers:['8','3/8','0.25']};
 const partial=await req(responsePath,a.cookie,'POST',attempt);
 assert.equal(partial.status,200);assert.equal(partial.data.points,2);
 assert.equal((await req(responsePath,a.cookie,'POST',attempt)).data.points,2);
 assert.equal((await req(responsePath,a.cookie,'POST',{...attempt,answers:['8','3/8','0.375']})).status,409);
 assert.equal((await req(responsePath,a.cookie,'POST',{submissionId:randomUUID(),answers:['8','3/8','0.375']})).data.points,3);
 assert.equal((await req('/studio/activities/circuit-observation-v1',a.cookie,'POST',{submissionId:randomUUID(),answers:['1','Decrease']})).status,200);
 assert.equal((await req('/progress',a.cookie)).data.attempts.length,0);
 const profile=await req('/studio/profile',a.cookie);
 assert.equal(profile.data.level,'SHS 1');
 assert.ok(profile.data.concepts.every(c=>c.evidence==='Insufficient roadmap evidence'));
 assert.ok(profile.data.milestones.some(m=>m.id==='checked-reasoning'));
 assert.equal((await req('/pathways/class/'+randomUUID(),a.cookie)).status,404);
 const exported=await req('/account/export',a.cookie);
 assert.equal(exported.data.studentStudio.entries.length,1);
 assert.equal(exported.data.studentStudio.attempts.length,3);
 assert.equal((await req('/account',a.cookie,'DELETE',{password})).status,200);
 assert.equal((await db.all('SELECT * FROM studio_entries')).length,0);
 assert.equal((await db.all('SELECT * FROM studio_preferences')).length,0);
 assert.equal((await db.all('SELECT * FROM studio_attempts')).length,0);
});
