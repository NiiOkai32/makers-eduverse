import {randomUUID} from 'node:crypto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {totp} from '../apps/api/safety/crypto.mjs';
import {lessonById,mastery,orderedLessons,planRoadmap} from '../packages/curriculum/pathways.mjs';

test('sequence validates bad references, later-grade prerequisites, and cycles',()=>{
 assert.equal(orderedLessons().length,lessonById.size);
 for(const [graph,reason] of [
  [{fractions:[{anyOf:['missing']}]},/Missing/],
  [{'basic-1-counting':[{anyOf:['fractions']}]},/later year/],
  [{'basic-2-adding-tens':[{anyOf:['basic-2-place-value']}],'basic-2-place-value':[{anyOf:['basic-2-adding-tens']}]},/Circular/]
 ])assert.throws(()=>orderedLessons(graph),reason);
 const available=planRoadmap({level:'JHS 1'}).lessons;
 assert.ok(available.some(l=>l.id==='jhs-1-binary-numbers'&&!l.pending));
 assert.ok(available.some(l=>l.id==='fractions'&&!l.pending&&l.revision.length));
 const alternatives=planRoadmap({level:'JHS 2',records:['basic-6-ratios','fractions'].map(lesson_id=>({lesson_id,kind:'diagnostic',score:100}))});
 assert.equal(alternatives.lessons.find(l=>l.id==='jhs-2-ratio-percentage').pending,false);
 assert.equal(mastery('fractions',[{lesson_id:'fractions',score:100},{lesson_id:'fractions',score:0},{lesson_id:'fractions',score:33}]).needsConfirmation,true);
 assert.equal(mastery('circuits',[{lesson_id:'circuits',score:100}]).mastered,false);
 assert.equal(mastery('circuits',[],[{lesson_id:'circuits',kind:'competency',score:85}]).mastered,true);
});

async function fixture(t){
 const db=await openStore(':memory:'),server=createApp(db,{legacySchoolFixtures:true}).listen(0,'127.0.0.1');
 await new Promise(done=>server.once('listening',done));
 t.after(async()=>{await new Promise(done=>server.close(done));await db.close()});
 const base='http://127.0.0.1:'+server.address().port;
 async function request(path,actor,method='GET',data){
  const r=await fetch(base+'/api'+path,{method,headers:{'Content-Type':'application/json','X-Eduverse-Client':'web',...(actor?{Cookie:actor.cookie}:{})},body:data===undefined?undefined:JSON.stringify(data)});
  return {status:r.status,body:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]};
 }
 async function account(label,role='student',level='JHS 2'){
  const password='synthetic-roadmap-passphrase';
  const r=await request('/auth/register',null,'POST',{name:'Test '+label,email:label+'@example.test',password,level,adultConsent:true});
  assert.equal(r.status,201);const actor={id:r.body.id,cookie:r.cookie};
  if(role!=='student'){
   await db.run('UPDATE users SET role=? WHERE id=?',role,actor.id);
   const enrol=await request('/safety/mfa/enrol',actor,'POST',{password});
   assert.equal(enrol.status,200);
   assert.equal((await request('/safety/mfa/verify',actor,'POST',{code:totp(enrol.body.secret,Math.floor(Date.now()/30000))})).status,200);
  }
  return actor;
 }
 return {db,request,account};
}

test('learner journey uses remediation, authentic diagnostics, mandatory checks and resume',async t=>{
 const f=await fixture(t),student=await f.account('student'),other=await f.account('other'),r=f.request;
 const id='jhs-2-ratio-percentage',find=path=>path.lessons.find(l=>l.id===id);
 assert.equal(find((await r('/pathways/me',student)).body).status,'prerequisites_pending');
 assert.equal((await r('/pathways/start',student,'POST',{id})).status,409);
 const answers=Object.fromEntries(lessonById.get(id).questions.map(q=>[q.id,q.answer]));
 assert.equal((await r('/attempts',student,'POST',{lessonId:id,submissionId:randomUUID(),answers})).status,409);
 const checks=await r('/pathways/diagnostics',student);
 assert.ok(checks.body.every(p=>p.questions.every(q=>!('answers'in q))));
 assert.equal((await r('/pathways/diagnostics/percentages-v1',student,'POST',{answers:['2','3']})).body.score,0);
 assert.equal((await r('/pathways/diagnostics/percentages-v1',student,'POST',{answers:['35','20']})).status,409);
 assert.equal((await r('/pathways/diagnostics/ratio-v1',student,'POST',{answers:['2:3','4']})).body.score,100);
 assert.equal((await r('/pathways/diagnostics/fractions-v1',student,'POST',{answers:['0.75','8/12']})).body.score,100);
 assert.equal((await r('/pathways/start',student,'POST',{id})).status,200);
 assert.equal(find((await r('/pathways/me',student)).body).status,'currently_learning');
 assert.equal((await r('/attempts',student,'POST',{lessonId:id,submissionId:randomUUID(),answers})).body.score,100);
 assert.equal(find((await r('/pathways/me',student)).body).status,'mastered');
 assert.equal(find((await r('/pathways/me',other)).body).status,'prerequisites_pending');
 assert.equal((await r('/pathways/guardian/'+student.id,other)).status,403);
});

test('assigned teacher can configure a timetable and audit an override, without changing safeguarding',async t=>{
 const f=await fixture(t),student=await f.account('pupil'),teacher=await f.account('teacher','teacher'),other=await f.account('unassigned','teacher'),r=f.request,room=randomUUID();
 await f.db.run('INSERT INTO safety_classrooms(id,school_id,name,teacher_id,created_at) VALUES(?,?,?,?,?)',room,'fixture-school','Fixture classroom',teacher.id,Date.now());
 await f.db.run('INSERT INTO safety_enrolments(classroom_id,student_id,teacher_id) VALUES(?,?,?)',room,student.id,teacher.id);
 const id='jhs-2-ratio-percentage',path='/pathways/class/'+room;
 const plan={academicYear:'2026/2027',level:'JHS 2',periods:[{label:'Term 1',start:'2026-09-14',end:'2026-12-11'}],weeks:[{period:0,week:1,kind:'teaching',lessonIds:[id]}],thresholds:[50,70,85,95],expectedRevision:0};
 assert.equal((await r(path+'/plan',other,'PUT',plan)).status,404);
 assert.equal((await r(path+'/plan',teacher,'PUT',{...plan,weeks:[{...plan.weeks[0],week:52}]})).status,400);
 assert.equal((await r(path+'/plan',teacher,'PUT',plan)).status,200);
 assert.equal((await r(path+'/plan',teacher,'PUT',plan)).status,409);
 assert.equal((await r('/pathways/me',student)).body.schedules[0].academicYear,'2026/2027');
 assert.equal((await r(path+'/evidence',teacher,'POST',{studentId:student.id,id,kind:'override',score:0,reason:'Synthetic supervised alternative pathway.'})).status,201);
 assert.equal((await r('/pathways/start',student,'POST',{id})).status,200);
 assert.equal((await r('/safety/me',student)).body.eligibility.allowed,false);
 assert.ok((await f.db.all('SELECT event FROM audit_logs')).some(e=>e.event==='pathway.teacher.override'));
});

test('source-backed publication retains exact codes, review provenance, and historical learning records',async t=>{
 const f=await fixture(t),author=await f.account('author','curriculum_specialist'),reviewer=await f.account('reviewer','curriculum_specialist'),child=await f.account('learner','student','Basic 2'),r=f.request;
 const doc='a'.repeat(64),indicator='b'.repeat(64),standard='c'.repeat(64);
 await f.db.run('INSERT INTO curriculum_documents(id,sha256,source_id,title,subject,stage,source_url,source_metadata,pages,byte_size,retrieved_at,parser_version) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',doc,doc,'synthetic','Synthetic test evidence','Mathematics','Primary','https://curriculumresources.edu.gh/fixture.pdf','{}',30,100,'2026-12-08T00:00:00Z','test');
 for(const [id,code,kind] of [[indicator,'B2.1.1.1.1','indicator'],[standard,'B2.1.1.1','standard']])await f.db.run('INSERT INTO curriculum_candidates(id,document_id,code,kind,source_page,source_context,occurrences,status,definition,strand,sub_strand) VALUES(?,?,?,?,?,?,?,?,?,?,?)',id,doc,code,kind,13,'Synthetic only','[]','accepted','Synthetic reviewed outcome','Number','Place value');
 const body={scope:{level:'Basic 2',subject:'Mathematics'},title:'Synthetic source-backed test',graph:{},mappings:[{lessonId:'basic-2-place-value',candidateId:indicator,standardCode:'B2.1.1.1',cohort:'Synthetic cohort',frameworkEdition:'Synthetic edition'}]};
 assert.equal((await r('/pathways/versions',child,'POST',body)).status,403);
 const draft=await r('/pathways/versions',author,'POST',body);
 assert.equal(draft.status,201,JSON.stringify(draft.body));
 const route='/pathways/versions/'+draft.body.id+'/transition';
 const change=(actor,revision,status)=>r(route,actor,'POST',{revision,status,reason:'Synthetic verification decision.'});
 await r('/pathways/start',child,'POST',{id:'basic-2-place-value'});
 assert.equal((await change(author,1,'pending_verification')).status,200);
 assert.equal((await change(author,2,'under_review')).status,200);
 assert.equal((await change(author,3,'approved')).status,403);
 assert.equal((await change(reviewer,3,'approved')).status,200);
 assert.equal((await change(author,4,'published')).status,200);
 const publicPath=await r('/pathways/public?level=Basic%202&subject=Mathematics');
 const mapped=publicPath.body.lessons.find(l=>l.id==='basic-2-place-value').mapping;
 assert.equal(mapped.indicatorCode,'B2.1.1.1.1');assert.equal(mapped.page,13);assert.equal(mapped.documentVersion,doc);
 const coverage=await r('/pathways/coverage');
 assert.equal(coverage.body.nationalCoverage,null);
 assert.equal((await r('/curriculum/catalogue',null)).body.summary.verifiedPublishedIndicators,1);
 const teaching='/teaching/curriculum',lessonId='basic-2-place-value';
 const verification={lessonId,versionId:draft.body.id,questionId:lessonById.get(lessonId).questions[0].id,note:'The scored question checks place value using a written numeral.'};
 assert.equal((await r(teaching,reviewer)).body.reviewedIndicators,0);
 assert.equal((await r(teaching+'/verify',reviewer,'POST',verification)).status,201);
 assert.equal((await r(teaching,reviewer)).body.reviewedIndicators,1);
 await f.db.run("UPDATE curriculum_candidates SET revision=revision+1 WHERE id=?",standard);
 assert.equal((await r(teaching,reviewer)).body.reviewedIndicators,0);
 const stale=await r('/pathways/coverage');
 assert.deepEqual(stale.body.staleMappings,['basic-2-place-value']);
 assert.equal(stale.body.verifiedPublishedIndicators,0);
 assert.equal(coverage.body.groups.find(g=>g.level==='Basic 2'&&g.subject==='Mathematics').mappedLessons,1);
 assert.equal((await change(reviewer,5,'archived')).status,200);
 assert.equal((await r('/pathways/lesson/basic-2-place-value',child)).body.status,'currently_learning');
 assert.equal((await f.db.all('SELECT * FROM learning_path_version_events WHERE version_id=?',draft.body.id)).length,6);
});
