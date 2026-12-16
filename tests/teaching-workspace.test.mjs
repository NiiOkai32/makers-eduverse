import {randomUUID} from 'node:crypto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {totp} from '../apps/api/safety/crypto.mjs';
import {lessonById} from '../packages/curriculum/pathways.mjs';

test('teaching workflow scopes classroom data and preserves reviewed writing revisions',async t=>{
 const db=await openStore(':memory:');
 const server=createApp(db,{teachingEnabled:true}).listen(0,'127.0.0.1');
 await new Promise(done=>server.once('listening',done));
 t.after(async()=>{await new Promise(done=>server.close(done));await db.close()});
 const request=async(path,account,method='GET',data)=>{
  const res=await fetch('http://127.0.0.1:'+server.address().port+'/api'+path,{method,headers:{
   'Content-Type':'application/json','X-Eduverse-Client':'web',...(account?{Cookie:account.cookie}:{})
  },body:data===undefined?undefined:JSON.stringify(data)});
  return {status:res.status,body:await res.json(),cookie:res.headers.get('set-cookie')?.split(';')[0]};
 };
 const account=async(label,role='student',level='JHS 1')=>{
  const password='synthetic-teaching-password';
  const created=await request('/auth/register',null,'POST',{name:'Sample '+label,email:label+'@example.test',password,level,adultConsent:true});
  assert.equal(created.status,201,JSON.stringify(created.body));
  const identity={id:created.body.id,cookie:created.cookie};
  if(role!=='student'){
   await db.run('UPDATE users SET role=? WHERE id=?',role,identity.id);
   assert.equal((await request(role==='teacher'?'/teaching/classrooms':'/teaching/curriculum',identity)).status,403);
   const factor=await request('/safety/mfa/enrol',identity,'POST',{password});
   assert.equal(factor.status,200);
   assert.equal((await request('/safety/mfa/verify',identity,'POST',{code:totp(factor.body.secret,Math.floor(Date.now()/30000))})).status,200);
  }
  return identity;
 };
 const teacher=await account('teacher','teacher'),other=await account('other-teacher','teacher');
 const admin=await account('admin','platform_admin'),learner=await account('learner'),outside=await account('outside');
 const room=await request('/teaching/classrooms',admin,'POST',{name:'Class A',school:'Sample school',teacherId:teacher.id,studentIds:[learner.id]});
 assert.equal(room.status,201,JSON.stringify(room.body));
 const classroom='/teaching/classrooms/'+room.body.id, base=classroom+'/assignments';
 assert.equal((await request(classroom,other)).status,404);
 const lesson=lessonById.get('fractions'),fields={lessonId:lesson.id,dueDate:'2027-01-30'};
 const task=await request(base,teacher,'POST',{...fields,title:'Fraction quiz',kind:'lesson'});
 assert.equal(task.status,201,JSON.stringify(task.body));
 const overview='/teaching/classrooms/overview';
 const summary=await request(overview,teacher);
 assert.equal(summary.status,200);
 assert.equal(summary.body.groups,1);
 assert.equal(summary.body.assignmentCount,1);
 assert.deepEqual((await request(overview,other)).body,{groups:0,assignmentCount:0,upcoming:[]});
 assert.equal((await request(overview,learner)).status,403);
 assert.deepEqual((await request('/teaching/assignments',outside)).body,[]);
 const question=lesson.questions[0],wrong=question.options.find(option=>option!==question.answer);
 const answers=Object.fromEntries(lesson.questions.map(q=>[q.id,q.id===question.id?wrong:q.answer]));
 assert.equal((await request('/attempts',learner,'POST',{lessonId:lesson.id,answers,submissionId:randomUUID()})).status,200);
 const result=await request(base+'/'+task.body.id,teacher);
 assert.equal(result.status,200,JSON.stringify(result.body));
 assert.ok(result.body.summary.mistakes.some(item=>item.selected===wrong&&item.learners===1&&item.explanation));
 const guide=(await request('/lessons/fractions')).body.studyGuide.exercises[0];
 const exercise=await request(base,teacher,'POST',{...fields,title:'Follow-up fractions',kind:'practice',exerciseId:guide.id,followUpTo:task.body.id});
 assert.equal(exercise.status,201,JSON.stringify(exercise.body));
 const practice='/teaching/assignments/'+exercise.body.id;
 assert.equal((await request(practice,outside)).status,404);
 const checks=await Promise.all(guide.options.map((_,choice)=>request(practice+'/practice',learner,'POST',{choice})));
 assert.ok(checks.every(check=>check.status===200&&check.body.explanation));
 assert.equal((await request(base+'/'+exercise.body.id,teacher)).body.summary.mastered,1);
 const writing=await request(base,teacher,'POST',{...fields,title:'Write a letter',kind:'writing',genre:'letter',instruction:'Ask a shop owner how prices are set.'});
 assert.equal(writing.status,201,JSON.stringify(writing.body));
 const mine='/teaching/assignments/'+writing.body.id, staff=base+'/'+writing.body.id;
 const draft='Dear shop owner, please explain how your prices are set.';
 assert.equal((await request(mine+'/writing',learner,'POST',{draft,previousRevision:0})).status,201);
 assert.equal((await request(mine+'/writing',learner,'POST',{draft,previousRevision:1})).status,409);
 assert.equal((await request(staff,other)).status,404);
 const version=(await request(staff,teacher)).body.writing[0];
 const feedback={rubric:{content:3,organisation:3,evidence:2,language:4},strength:'The purpose is clear.',nextStep:'Give a specific example of an item.'};
 assert.equal((await request(staff+'/writing/'+version.id+'/feedback',teacher,'POST',feedback)).status,200);
 assert.deepEqual((await request(mine,learner)).body.writing[0].feedback,feedback);
 assert.equal((await request(mine+'/writing',learner,'POST',{draft:draft+' Think of a basket.',previousRevision:1})).status,201);
 const exported=(await request('/account/export',learner)).body.writing;
 assert.equal(exported.length,2);
 assert.ok(exported.some(item=>item.draft===draft));
 const stored=await db.get('SELECT draft_cipher,feedback_cipher FROM teaching_writing_versions WHERE id=?',version.id);
 assert.ok(!stored.draft_cipher.includes(draft)&&!stored.feedback_cipher.includes(feedback.nextStep));
 const curriculum='/teaching/curriculum';
 assert.equal((await request(curriculum+'/flags',teacher,'POST',{lessonId:lesson.id,kind:'depth',note:'Add a worked example before the quiz.'})).status,201);
 assert.deepEqual((await request(curriculum,other)).body.flags,[]);
 const flag=(await request(curriculum,admin)).body.flags[0];
 assert.equal((await request(curriculum+'/flags/'+flag.id+'/resolve',admin,'POST',{})).status,200);
 assert.equal((await request(curriculum+'/verify',admin,'POST',{lessonId:lesson.id,versionId:randomUUID(),questionId:question.id,note:'This is an assessment review.'})).status,409);
 for(const [type,answers] of [['foundation',['10','20','GH₵25 loss']],['lesson',['120','95','GH₵25 loss']],['challenge',['120','95','GH₵25 profit']]]){
  const business=await account('business-'+type,'student','SHS 1');
  const result=await request('/pathways/diagnostics/profit-and-loss-v1',business,'POST',{answers});
  assert.equal(result.status,200,JSON.stringify(result.body));
  assert.equal(result.body.recommendation.kind,type);
  assert.ok(result.body.recommendation.why);
 }
});
