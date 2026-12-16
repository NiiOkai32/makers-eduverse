import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {documentMatchesSubject} from '../../packages/curriculum/subjects.mjs';
import {levels,stageFor} from '../../packages/learning/levels.mjs';
import {defaults,labFoundations,lessonById,orderedLessons,planRoadmap,recommendedGraph} from '../../packages/curriculum/pathways.mjs';
import {diagnostics,publicDiagnostic,scoreDiagnostic} from '../../packages/curriculum/diagnostics.mjs';
import {SafetyError} from './safety/service.mjs';

const sourceEvidence=JSON.parse(readFileSync(new URL('../../curriculum/manifests/pathway-evidence.json',import.meta.url),'utf8'));
const candidateFor=id=>{
 const evidence=sourceEvidence.evidence[id];
 return evidence&&{...evidence,...sourceEvidence.sources[evidence.source],status:sourceEvidence.reviewStatus};
};
const canonicalSubject=value=>value.toLowerCase().trim()
 .replace(/ (?:basic )?b[1-6] b[1-6].*$/,'')
 .replace(/ jhs ?[123] jhs ?[123].*$/,'')
 .replace(/^english$/,'english language');
const timestamp=()=>new Date().toISOString();
const fail=(status,message)=>{throw new SafetyError('learning_path',status,message)};
const lessonId=z.string().refine(id=>lessonById.has(id),'Unknown lesson.');
const subject=z.string().trim().min(1).max(100);
const scopeSchema=z.object({level:z.enum(levels),subject}).strict();
const scopeKey=scope=>JSON.stringify([scope.level,scope.subject]);
const thresholds=z.array(z.number().int().min(1).max(100)).length(4).refine(v=>v.every((n,i)=>i===0||n>v[i-1]));
const reason=z.string().trim().min(8).max(500);
const revision=z.number().int().positive();
const edge=z.object({kind:z.enum(['mandatory','recommended']),anyOf:z.array(lessonId).min(1).max(8).refine(a=>new Set(a).size===a.length)}).strict();
const mapping=z.object({lessonId,candidateId:z.string().regex(/^[a-f0-9]{64}$/),frameworkEdition:z.string().trim().min(2).max(120),cohort:z.string().trim().min(2).max(120),standardCode:z.string().trim().min(2).max(80),exemplar:z.string().trim().max(500).optional()}).strict();
const versionBody=z.object({scope:scopeSchema,title:z.string().trim().min(3).max(120),graph:z.record(lessonId,z.array(edge).max(10)),mappings:z.array(mapping).max(60)}).strict();
const year=z.string().regex(/^\d{4}\/\d{4}$/).refine(s=>Number(s.slice(5))===Number(s.slice(0,4))+1);
const calendar=z.object({academicYear:year,level:z.enum(levels),periods:z.array(z.object({label:z.string().trim().min(1).max(60),start:z.iso.date(),end:z.iso.date()}).strict()).min(1).max(8),weeks:z.array(z.object({period:z.number().int().min(0).max(7),week:z.number().int().min(1).max(52),kind:z.enum(['teaching','revision','assessment']),lessonIds:z.array(lessonId).max(20)}).strict()).max(104),thresholds}).strict();

function validateCalendar(plan){
 const p=plan.periods;
 const years=new Set(plan.academicYear.split('/'));
 if(p.some((v,i)=>!years.has(v.start.slice(0,4))||!years.has(v.end.slice(0,4))||v.start>v.end||(i>0&&p[i-1].end>=v.start)))fail(400,'Periods must be in date order and cannot overlap.');
 const weeks=new Set();
 for(const w of plan.weeks){
  const period=p[w.period],key=w.period+':'+w.week;
  if(!period||weeks.has(key)||(Date.parse(period.start)+(w.week-1)*604800000)>Date.parse(period.end))fail(400,'Check for duplicate weeks or weeks outside the selected teaching period.');
  if(w.lessonIds.some(id=>lessonById.get(id).level!==plan.level))fail(400,'Use lessons from this classroom year.');
  weeks.add(key);
 }
}

export function createProgression(db,{exposeLegacySchool=false}={}){
 async function catalogue(excludeScope){
  const active=await db.all("SELECT v.id,v.scope,v.body FROM learning_path_active a JOIN learning_path_versions v ON v.id=a.version_id WHERE v.status='published'");
  const graph={...recommendedGraph}, mappings={};
  for(const v of active){
   if(v.scope===excludeScope)continue;
   const body=JSON.parse(v.body);
   Object.assign(graph,body.graph);
   for(const m of body.resolved||[])mappings[m.lessonId]={...m,versionId:v.id};
  }
  const candidates=[...new Set(Object.values(mappings).flatMap(m=>[m.candidateId,m.standardId]).filter(Boolean))];
  const staleMappings=[];
  if(candidates.length){
   const rows=await db.all('SELECT id,status,revision FROM curriculum_candidates WHERE id IN ('+candidates.map(()=>'?').join(',')+')',...candidates);
   const evidence=new Map(rows.map(r=>[r.id,r]));
   for(const [id,mapping] of Object.entries(mappings)){
    const current=evidence.get(mapping.candidateId);
    const standard=evidence.get(mapping.standardId);
    if(!current||current.status!=='accepted'||current.revision!==mapping.candidateRevision||!standard||standard.status!=='accepted'||standard.revision!==mapping.standardRevision){staleMappings.push(id);delete mappings[id]}
   }
  }
  return {graph,mappings,staleMappings};
 }
 async function classSettings(studentId,level){
  const rows=await db.all('SELECT p.body FROM learning_path_class_plans p JOIN safety_enrolments e ON e.classroom_id=p.classroom_id WHERE e.student_id=?',studentId);
  const plans=rows.map(x=>JSON.parse(x.body)).filter(p=>p.level===level);
  return {plans,thresholds:[...defaults].map((value,i)=>plans.length?Math.max(...plans.map(p=>p.thresholds[i])):value)};
 }
 async function roadmap(level,area,studentId){
  const base=await catalogue();
  const [attempts,records,started,configuration]=studentId?await Promise.all([
   db.all('SELECT lesson_id,score,answers,created_at FROM attempts WHERE user_id=? ORDER BY created_at DESC,id DESC',studentId),
   db.all('SELECT lesson_id,kind,score FROM learning_path_evidence WHERE user_id=?',studentId),
   db.all('SELECT lesson_id,opened_at FROM learning_path_visits WHERE user_id=?',studentId),
   classSettings(studentId,level)
  ]):[[],[],[],{plans:[],thresholds:defaults}];
  const result=planRoadmap({level,subject:area,attempts,records,started,...base,thresholds:configuration.thresholds});
  for(const lesson of result.lessons)lesson.candidate=candidateFor(lesson.id)||null;
  return {...result,schedules:exposeLegacySchool?configuration.plans:[]};
 }
 async function lessonState(id,studentId){
  const l=lessonById.get(id);
  if(!l)return null;
  const path=await roadmap(l.level,l.subject,studentId);
  return {...path.lessons.find(r=>r.id===id),next:path.lessons.find(r=>r.id!==id&&r.status==='available')||null};
 }
 async function assertLesson(id,studentId){
  const state=await lessonState(id,studentId);
  if(state.pending&&!state.understanding.mastered)fail(409,'Build the foundation first. Open the learning roadmap to see prerequisite lessons or an available starting check.');
  return state;
 }
 async function record(actor,studentId,id,kind,score,reason){
  await db.run('INSERT INTO learning_path_evidence(id,user_id,lesson_id,kind,score,actor_id,reason,created_at) VALUES(?,?,?,?,?,?,?,?)',randomUUID(),studentId,id,kind,score,actor,reason,timestamp());
 }
 async function audit(actor,event){
  await db.run('INSERT INTO audit_logs(id,user_id,event,created_at) VALUES(?,?,?,?)',randomUUID(),actor,event,timestamp());
 }
 async function coverage(){
  const {graph,mappings,staleMappings}=await catalogue();
  const normalized=new Map(),duplicateTopics=[],groups=new Map();
  for(const l of orderedLessons(graph)){
   const key=scopeKey(l),title=l.title.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
   const row=groups.get(key)||{level:l.level,subject:l.subject,catalogueLessons:0,mappedLessons:0,unverified:[],assessmentGaps:[],verifiedIndicators:[],totalRequiredIndicators:null,coveragePercentage:null};
   const topicKey=key+title;
   if(normalized.has(topicKey))duplicateTopics.push([normalized.get(topicKey),l.id]);
   normalized.set(topicKey,l.id);
   row.catalogueLessons++;
   if(mappings[l.id]){row.mappedLessons++;row.verifiedIndicators.push(mappings[l.id].indicatorCode);}
   else row.unverified.push(l.id);
   if(!l.questions.length)row.assessmentGaps.push(l.id);
   groups.set(key,row);
  }
  const docs=await db.all('SELECT DISTINCT stage,subject FROM curriculum_documents');
  const accepted=await db.all("SELECT c.id,c.code,c.source_page,d.stage,d.subject,d.source_url FROM curriculum_candidates c JOIN curriculum_documents d ON d.id=c.document_id WHERE c.kind='indicator' AND c.status='accepted' ORDER BY d.stage,d.subject,c.code");
  const covered=new Set(Object.values(mappings).map(m=>m.candidateId));
  const unmappedReviewedIndicators=accepted.filter(c=>!covered.has(c.id));
  return {groups:[...groups.values()].map(g=>({...g,verifiedIndicators:[...new Set(g.verifiedIndicators)]})),duplicateTopics,staleMappings,unmappedReviewedIndicators,placementReviews:Object.entries(sourceEvidence.evidence).filter(([, evidence])=>evidence.placementReview).map(([id])=>({lessonId:id,...candidateFor(id)})),
   sourceSubjectsWithoutExactCatalogueMatch:docs.filter(d=>![...lessonById.values()].some(l=>stageFor(l.level)===d.stage&&(canonicalSubject(l.subject)===canonicalSubject(d.subject)||documentMatchesSubject(l.subject,l.level,d)))),
   verifiedPublishedIndicators:covered.size,nationalCoverage:null,denominator:'Pending reviewer verification of required indicators by cohort, subject and programme.',missingSchemes:'No universal teaching weeks are assumed. Local schedules are tracked separately.'};
 }
 async function validateVersion(body){
  const inScope=id=>scopeKey(lessonById.get(id))===scopeKey(body.scope);
  if(![...lessonById.keys()].some(inScope)||Object.keys(body.graph).some(id=>!inScope(id))||body.mappings.some(m=>!inScope(m.lessonId)))fail(400,'Every modified lesson and mapping must belong to this class and subject.');
  if(new Set(body.mappings.map(m=>m.lessonId)).size!==body.mappings.length)fail(400,'A lesson has duplicate mapping entries.');
  const current=await catalogue(scopeKey(body.scope));
  try{orderedLessons({...current.graph,...body.graph})}catch(e){fail(400,e.message)}
  const resolved=[];
  for(const m of body.mappings){
   const row=await db.get("SELECT c.*,d.title,d.subject,d.stage,d.sha256,d.source_url FROM curriculum_candidates c JOIN curriculum_documents d ON d.id=c.document_id WHERE c.id=? AND c.kind='indicator' AND c.status='accepted'",m.candidateId);
   if(!row||row.stage!==stageFor(body.scope.level)||!row.strand||!row.sub_strand||(canonicalSubject(row.subject)!==canonicalSubject(body.scope.subject)&&!documentMatchesSubject(body.scope.subject,body.scope.level,row)))fail(400,'Select an accepted indicator for the same stage and subject.');
   const stage=stageFor(body.scope.level),grade=Number(body.scope.level.split(' ')[1]),jhsGrade=/^JHS (\d)\./.exec(row.code),codeGrade=/^B(\d+)(?:[.]| )/i.exec(row.code);
   if(stage==='SHS'&&!row.code.startsWith(grade+'.'))fail(400,'Indicator code does not match the SHS year.');
   if((stage==='Primary'||stage==='JHS')&&(!(codeGrade&&Number(codeGrade[1])===grade+(stage==='JHS'?6:0))&&!(stage==='JHS'&&jhsGrade&&Number(jhsGrade[1])===grade)))fail(400,'Indicator code does not match the selected class.');
   const standard=await db.get("SELECT id,revision FROM curriculum_candidates WHERE document_id=? AND code=? AND kind='standard' AND status='accepted'",row.document_id,m.standardCode);
   if(!standard)fail(400,'The content standard must be accepted from the same document.');
   const indicatorPrefix=row.code.replace(/\.LI\.\d+$/,'').replace(/\.\d+$/,m=>stage==='SHS'?m:'');
   const standardPrefix=m.standardCode.replace(/\.CS\.\d+$/,'');
   if(indicatorPrefix!==standardPrefix)fail(400,'Indicator and standard must share the same official reference hierarchy.');
   resolved.push({...m,indicatorCode:row.code,definition:row.definition,strand:row.strand,subStrand:row.sub_strand,page:row.source_page,sourceTitle:row.title,sourceURL:row.source_url,documentVersion:row.sha256,candidateRevision:row.revision,standardId:standard.id,standardRevision:standard.revision});
  }
  return {...body,resolved};
 }
 return {roadmap,lessonState,assertLesson,record,audit,coverage,validateVersion,catalogue};
}

export function mountProgression(app,db,service,{auth,roles,safe,safety}){
 const route=(method,path,...handlers)=>app[method]('/api/pathways'+path,...handlers);
 const readLevel=z.enum(levels);
 const review=roles('curriculum_specialist','platform_admin');
 const teacher=roles('teacher');
 const room=async(req)=>{
  const r=await db.get('SELECT id,name FROM safety_classrooms WHERE id=? AND teacher_id=?',z.uuid().parse(req.params.room),req.user.id);
  if(!r)fail(404,'Assigned classroom not found.');
  return r;
 };
 route('get','/public',safe(async(req,res)=>res.json(await service.roadmap(readLevel.parse(req.query.level),subject.optional().parse(req.query.subject)))));
 route('get','/lab/:id',safe(async(req,res)=>{
  const ids=Object.hasOwn(labFoundations,req.params.id)?labFoundations[req.params.id]:[];
  res.json({status:'Optional preparation, pending educator review',lessons:ids.map(id=>{const l=lessonById.get(id);return {id,title:l.title,level:l.level}})});
 }));
 route('get','/coverage',safe(async(req,res)=>res.json(await service.coverage())));
 route('get','/me',auth,safe(async(req,res)=>res.json(await service.roadmap(readLevel.parse(req.query.level||req.user.level),subject.optional().parse(req.query.subject),req.user.id))));
 route('get','/lesson/:id',auth,safe(async(req,res)=>res.json(await service.lessonState(lessonId.parse(req.params.id),req.user.id))));
 route('post','/start',auth,safe(async(req,res)=>{
  const {id}=z.object({id:lessonId}).strict().parse(req.body);
  const state=await service.assertLesson(id,req.user.id);
  await db.run('INSERT INTO learning_path_visits(user_id,lesson_id,opened_at) VALUES(?,?,?) ON CONFLICT(user_id,lesson_id) DO UPDATE SET opened_at=excluded.opened_at',req.user.id,id,timestamp());
  res.json(state);
 }));
 route('get','/diagnostics',auth,safe(async(req,res)=>{
  const used=new Set((await db.all('SELECT pack_id FROM learning_path_diagnostic_uses WHERE user_id=?',req.user.id)).map(r=>r.pack_id));
  res.json(diagnostics.map(p=>({...publicDiagnostic(p),level:lessonById.get(p.lessonId).level,subject:lessonById.get(p.lessonId).subject,used:used.has(p.id)})));
 }));
 route('post','/diagnostics/:id',auth,safe(async(req,res)=>{
  const pack=diagnostics.find(p=>p.id===req.params.id);if(!pack)fail(404,'Starting check unavailable.');
  const {answers}=z.object({answers:z.array(z.string().trim().min(1).max(80)).length(pack.questions.length)}).strict().parse(req.body);
  const value=await db.transaction(async tx=>{
   const inserted=await tx.run('INSERT INTO learning_path_diagnostic_uses(user_id,pack_id) VALUES(?,?) ON CONFLICT(user_id,pack_id) DO NOTHING',req.user.id,pack.id);
   if(Number(inserted.changes??inserted.rowCount)!==1)fail(409,'This starting check was already completed. Use guided practice to build more evidence.');
   const score=scoreDiagnostic(pack,answers);
   await service.record(req.user.id,req.user.id,pack.lessonId,'diagnostic',score,pack.id);
   return score;
  });
  const state=await service.lessonState(pack.lessonId,req.user.id);
  const foundation=lessonById.get(pack.foundationId||state.revision[0]?.id);
  const target=lessonById.get(pack.lessonId);
  const recommendation=value<60&&foundation
   ?{kind:'foundation',id:foundation.id,title:foundation.title,why:'Your starting check suggests that revisiting the underlying skill will help.'}
   :value>=90&&!state.understanding.practicalRequired&&!state.pending
    ?{kind:'challenge',id:target.id,title:target.title,why:'Your answers show a strong starting point. Try applying the idea in a new case.'}
    :{kind:'lesson',id:target.id,title:target.title,why:'Work through this lesson with its examples and guided practice.'};
  res.json({score:value,lessonId:pack.lessonId,recommendation,message:value>=90?'Your starting check supports moving ahead where practical evidence is not required.':'Open this lesson for a worked example and guided practice.'});
 }));
 route('get','/guardian/:student',auth,roles('guardian'),safe(async(req,res)=>{
  const id=z.uuid().parse(req.params.student);await safety.assertGuardian(req.user,id);
  const student=await db.get('SELECT level FROM users WHERE id=?',id);res.json(await service.roadmap(student.level,undefined,id));
 }));
 route('get','/class/:room',auth,teacher,safe(async(req,res)=>{
  const c=await room(req),p=await db.get('SELECT revision,body FROM learning_path_class_plans WHERE classroom_id=?',c.id);
  const learners=await db.all('SELECT u.id,u.name,u.level FROM safety_enrolments e JOIN users u ON u.id=e.student_id WHERE e.classroom_id=? ORDER BY u.name',c.id);
  const plan=p?{revision:p.revision,...JSON.parse(p.body)}:null;
  const path=plan?await service.roadmap(plan.level):null;
  const byId=new Map(path?.lessons.map(l=>[l.id,l])||[]);
  const lessonPlans=(plan?.weeks||[]).map(w=>({...w,periodLabel:plan.periods[w.period].label,lessons:w.lessonIds.map(id=>byId.get(id)).filter(Boolean).map(l=>({title:l.title,subject:l.subject,objective:l.objective,mapping:l.mapping,foundations:l.prerequisites.map(g=>g.options.map(o=>o.title).join(' or ')),independentPractice:l.homeActivity,assessment:'Use the catalogue formative assessment and record observation where practical competency is required.'}))}));
  const scheduled=new Set((plan?.weeks||[]).flatMap(w=>w.lessonIds));
  res.json({classroom:c,plan,lessonPlans,unscheduled:(path?.lessons||[]).filter(l=>!scheduled.has(l.id)).map(l=>({id:l.id,title:l.title,indicator:l.mapping?.indicatorCode||null})),learners:await Promise.all(learners.map(async l=>({...l,path:await service.roadmap(l.level,undefined,l.id)})))});
 }));
 route('put','/class/:room/plan',auth,teacher,safe(async(req,res)=>{
  const c=await room(req),{expectedRevision,...plan}=calendar.extend({expectedRevision:z.number().int().nonnegative()}).parse(req.body);validateCalendar(plan);
  await db.transaction(async tx=>{
   const inserted=expectedRevision===0?await tx.run('INSERT INTO learning_path_class_plans(classroom_id,body,updated_at) VALUES(?,?,?) ON CONFLICT(classroom_id) DO NOTHING',c.id,JSON.stringify(plan),timestamp()):await tx.run('UPDATE learning_path_class_plans SET body=?,revision=revision+1,updated_at=? WHERE classroom_id=? AND revision=?',JSON.stringify(plan),timestamp(),c.id,expectedRevision);
   if(Number(inserted.changes??inserted.rowCount)!==1)fail(409,'The teaching plan changed. Reload before saving.');
   await service.audit(req.user.id,'pathway.class-plan.updated');
  });res.json({ok:true});
 }));
 route('post','/class/:room/evidence',auth,teacher,safe(async(req,res)=>{
  const c=await room(req),d=z.object({studentId:z.uuid(),id:lessonId,kind:z.enum(['competency','override']),score:z.number().int().min(0).max(100),reason}).strict().parse(req.body);
  if(!await db.get('SELECT student_id FROM safety_enrolments WHERE classroom_id=? AND student_id=?',c.id,d.studentId))fail(404,'This learner is outside the assigned classroom.');
  await db.transaction(async()=>{await service.record(req.user.id,d.studentId,d.id,d.kind,d.score,d.reason);await service.audit(req.user.id,'pathway.teacher.'+d.kind);});res.status(201).json({ok:true});
 }));
 route('get','/versions',auth,review,safe(async(req,res)=>{
  const rows=await db.all('SELECT * FROM learning_path_versions ORDER BY updated_at DESC LIMIT 100');
  res.json(rows.map(row=>({...row,body:JSON.parse(row.body)})));
 }));
 route('post','/versions',auth,review,safe(async(req,res)=>{
  const body=await service.validateVersion(versionBody.parse(req.body)),id=randomUUID();
  await db.transaction(async tx=>{
   await tx.run('INSERT INTO learning_path_versions(id,title,status,scope,body,created_by,updated_at) VALUES(?,?,?,?,?,?,?)',id,body.title,'draft',scopeKey(body.scope),JSON.stringify(body),req.user.id,timestamp());
   await tx.run('INSERT INTO learning_path_version_events VALUES(?,?,?,?,?,?,?)',randomUUID(),id,req.user.id,1,'draft','Created curriculum draft.',timestamp());
  });res.status(201).json({id,status:'draft',revision:1});
 }));
 route('patch','/versions/:id',auth,review,safe(async(req,res)=>{
  const id=z.uuid().parse(req.params.id),d=z.object({revision,body:versionBody}).strict().parse(req.body),body=await service.validateVersion(d.body);
  await db.transaction(async tx=>{
   const updated=await tx.run("UPDATE learning_path_versions SET title=?,scope=?,body=?,revision=revision+1,updated_at=? WHERE id=? AND status='draft' AND revision=?",body.title,scopeKey(body.scope),JSON.stringify(body),timestamp(),id,d.revision);
   if(Number(updated.changes??updated.rowCount)!==1)fail(409,'Only the current draft may be edited.');
   await tx.run('INSERT INTO learning_path_version_events VALUES(?,?,?,?,?,?,?)',randomUUID(),id,req.user.id,d.revision+1,'draft','Updated curriculum draft.',timestamp());
  });res.json({ok:true});
 }));
 route('post','/versions/:id/transition',auth,review,safe(async(req,res)=>{
  const id=z.uuid().parse(req.params.id),d=z.object({revision,status:z.enum(['pending_verification','under_review','approved','published','archived']),reason}).strict().parse(req.body);
  await db.transaction(async tx=>{
   // Serialize publication across scopes before checking the composed graph.
   await tx.run('UPDATE learning_path_publish_lock SET lock_value=lock_value WHERE id=1');
   const row=await tx.get('SELECT * FROM learning_path_versions WHERE id=?',id);
   const next={draft:['pending_verification'],pending_verification:['under_review','archived'],under_review:['approved','archived'],approved:['published','archived'],published:['archived']};
   if(!row||row.revision!==d.revision||!next[row.status]?.includes(d.status))fail(409,'This version changed or the review transition is unavailable.');
   if(d.status==='approved'&&req.user.id===row.created_by)fail(403,'A second qualified reviewer must approve the draft.');
   const original=JSON.parse(row.body),{resolved,...body}=original;
   const validated=(d.status==='approved'||d.status==='published')?await service.validateVersion(body):original;
   if(d.status==='published'&&JSON.stringify(validated.resolved)!==JSON.stringify(resolved))fail(409,'Source evidence changed after approval. Create a new review version.');
   const mutation=await tx.run('UPDATE learning_path_versions SET status=?,body=?,reviewed_by=?,revision=revision+1,updated_at=? WHERE id=? AND revision=?',d.status,JSON.stringify(validated),d.status==='approved'?req.user.id:row.reviewed_by,timestamp(),id,d.revision);
   if(Number(mutation.changes??mutation.rowCount)!==1)fail(409,'This version changed.');
   if(d.status==='published'){
    const old=await tx.get('SELECT version_id FROM learning_path_active WHERE scope=?',row.scope);
    if(old&&old.version_id!==id){
     await tx.run("UPDATE learning_path_versions SET status='archived',revision=revision+1,updated_at=? WHERE id=?",timestamp(),old.version_id);
     await tx.run("INSERT INTO learning_path_version_events SELECT ?,id,?,revision,'archived',?,? FROM learning_path_versions WHERE id=?",randomUUID(),req.user.id,'Replaced by '+id,timestamp(),old.version_id);
    }
    await tx.run('INSERT INTO learning_path_active(scope,version_id) VALUES(?,?) ON CONFLICT(scope) DO UPDATE SET version_id=excluded.version_id',row.scope,id);
   }
   if(d.status==='archived')await tx.run('DELETE FROM learning_path_active WHERE version_id=?',id);
   await tx.run('INSERT INTO learning_path_version_events VALUES(?,?,?,?,?,?,?)',randomUUID(),id,req.user.id,d.revision+1,d.status,d.reason,timestamp());
   await service.audit(req.user.id,'pathway.version.'+d.status);
  });res.json({ok:true});
 }));
}
