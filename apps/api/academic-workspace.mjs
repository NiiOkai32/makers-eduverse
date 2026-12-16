import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {levels} from '../../packages/learning/levels.mjs';
import {lessonById} from '../../packages/curriculum/pathways.mjs';
import {programmeNames} from '../../packages/curriculum/subjects.mjs';

const id=z.uuid();
const periodInput=z.object({
 academicYear:z.string().regex(/^20\d{2}\/20\d{2}$/),
 segment:z.enum(['Term 1','Term 2','Term 3','Semester 1','Semester 2']),
 startsOn:z.iso.date(),endsOn:z.iso.date()
}).strict();
const preferenceKind=z.enum(['reading','learning']);
const revision=z.number().int().nonnegative();
const reading=z.object({larger:z.boolean(),contrast:z.boolean(),reducedMotion:z.boolean()}).strict();
const learning=z.object({programme:z.string().max(80),subjects:z.array(z.string().max(100)).max(64)}).strict();
const defaults={reading:{larger:false,contrast:false,reducedMotion:false},learning:{programme:'',subjects:[]}};
const count=result=>Number(result.changes??result.rowCount);
const date=()=>new Date().toISOString();
const historySql='SELECT e.id,e.previous_level,e.level,e.curriculum_versions,e.confirmed_at,p.id AS period_id,p.academic_year,p.segment,p.starts_on,p.ends_on FROM academic_enrollments e JOIN academic_periods p ON p.id=e.period_id WHERE e.user_id=? ORDER BY p.starts_on DESC,e.id DESC';
const historyView=rows=>rows.map(row=>({...row,curriculum_versions:JSON.parse(row.curriculum_versions)}));

export function mountAcademicWorkspace(app,db,progression,{auth,roles,safe,audit,safety,subjects,classroomEnabled}){
 const student=roles('student'),admin=roles('platform_admin');
 const periods=()=>db.all('SELECT * FROM academic_periods ORDER BY starts_on DESC,segment LIMIT 50');

 app.get('/api/academic/admin',auth,admin,safe(async(_req,res)=>{
  const [accountCounts,periodCount]=await Promise.all([
   db.all("SELECT role,COUNT(*) AS total FROM users WHERE role IN ('student','teacher','guardian') GROUP BY role"),
   db.get('SELECT COUNT(*) AS total FROM academic_periods')
  ]);
  res.json({database:'available',accounts:Object.fromEntries(accountCounts.map(row=>[row.role,Number(row.total)])),periods:Number(periodCount.total)});
 }));
 app.get('/api/academic/periods',auth,admin,safe(async(_req,res)=>res.json(await periods())));
 app.post('/api/academic/periods',auth,admin,safe(async(req,res)=>{
  const input=periodInput.parse(req.body);
  const [from,to]=input.academicYear.split('/');
  if(Number(to)!==Number(from)+1||input.startsOn>input.endsOn||input.startsOn<from+'-01-01'||input.endsOn>to+'-12-31'){
   return res.status(400).json({error:'Choose two consecutive years and period dates within that academic year.'});
  }
  const periodId=randomUUID();
  const created=await db.transaction(async tx=>{
   const result=await tx.run('INSERT INTO academic_periods(id,academic_year,segment,starts_on,ends_on,created_at) VALUES(?,?,?,?,?,?) ON CONFLICT(academic_year,segment) DO NOTHING',periodId,input.academicYear,input.segment,input.startsOn,input.endsOn,date());
   if(count(result)===1)await audit(req.user.id,'academic.period.created');
   return count(result)===1;
  });
  if(!created)return res.status(409).json({error:'That academic period already exists.'});
  res.status(201).json({id:periodId});
 }));
 app.get('/api/academic/me',auth,student,safe(async(req,res)=>{
  const today=date().slice(0,10);
  const active=await db.all('SELECT * FROM academic_periods WHERE starts_on<=? AND ends_on>=? ORDER BY starts_on DESC,segment LIMIT 12',today,today);
  const history=historyView(await db.all(historySql,req.user.id));
  const current=history[0]?.level??req.user.level;
  const index=levels.indexOf(current);
  const allowedLevels=index<0?[]:levels.slice(index,index+(history.length?2:1));
  const attempts=await db.all('SELECT lesson_id,score FROM attempts WHERE user_id=?',req.user.id);
  const classAttempts=attempts.filter(attempt=>lessonById.get(attempt.lesson_id)?.level===current);
  res.json({active,history,current,allowedLevels,review:{practiceCount:classAttempts.length,lessonsPractised:new Set(classAttempts.map(a=>a.lesson_id)).size,lessonsAtThreshold:new Set(classAttempts.filter(a=>a.score>=80).map(a=>a.lesson_id)).size}});
 }));
 app.get('/api/academic/guardian/:student',auth,roles('guardian'),safe(async(req,res)=>{
  const learner=id.parse(req.params.student);
  await safety.assertGuardian(req.user,learner);
  res.json({history:historyView(await db.all(historySql,learner))});
 }));
 app.post('/api/academic/confirm',auth,student,safe(async(req,res)=>{
  const input=z.object({periodId:id,level:z.enum(levels),previousEnrollment:id.nullable(),confirmed:z.literal(true)}).strict().parse(req.body);
  const actor=req.user.id,confirmedAt=date(),today=confirmedAt.slice(0,10);
  const confirmed=await db.transaction(async tx=>{
   // Serialize confirmations for the same account before reading the last enrollment.
   await tx.run("UPDATE users SET level=level WHERE id=? AND role='student'",actor);
   const user=await tx.get("SELECT level FROM users WHERE id=? AND role='student'",actor);
   const previous=(await tx.get(historySql+' LIMIT 1',actor))??null;
   const period=await tx.get('SELECT id,starts_on FROM academic_periods WHERE id=? AND starts_on<=? AND ends_on>=?',input.periodId,today,today);
   if(!user||!period||(previous?.id??null)!==input.previousEnrollment||previous&&period.starts_on<=previous.starts_on)return null;
   const base=previous?.level??user.level;
   const next=levels[levels.indexOf(base)+1];
   if(input.level!==base&&(!previous||input.level!==next))return null;
   const {mappings}=await progression.catalogue();
   const versions=[...new Set(Object.entries(mappings).filter(([key])=>lessonById.get(key)?.level===input.level).map(([,value])=>value.versionId).filter(Boolean))].sort();
   const enrollment=randomUUID();
   const result=await tx.run('INSERT INTO academic_enrollments(id,user_id,period_id,previous_level,level,curriculum_versions,confirmed_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(user_id,period_id) DO NOTHING',enrollment,actor,period.id,previous?.level??null,input.level,JSON.stringify(versions),confirmedAt);
   if(count(result)!==1)return null;
   await tx.run("UPDATE users SET level=? WHERE id=? AND role='student'",input.level,actor);
   await audit(actor,previous&&previous.level!==input.level?'academic.promotion.confirmed':'academic.enrollment.confirmed');
   return {id:enrollment,level:input.level};
  });
  if(!confirmed)return res.status(409).json({error:'This transition is unavailable. Reload your academic history and choose an active period and an eligible class.'});
  res.status(201).json(confirmed);
 }));

 app.get('/api/workspace/preferences/:kind',auth,safe(async(req,res)=>{
  const kind=preferenceKind.parse(req.params.kind);
  const row=await db.get('SELECT body,revision FROM workspace_preferences WHERE user_id=? AND kind=?',req.user.id,kind);
  res.json({revision:row?.revision??0,value:row?JSON.parse(row.body):defaults[kind]});
 }));
 app.put('/api/workspace/preferences/:kind',auth,safe(async(req,res)=>{
  const kind=preferenceKind.parse(req.params.kind);
  const parsed=z.object({revision,value:kind==='reading'?reading:learning}).strict().parse(req.body);
  if('subjects' in parsed.value){
   const choices=parsed.value;
   if(choices.programme&&!programmeNames.includes(choices.programme)||choices.subjects.some(subject=>!subjects.some(item=>item.id===subject))){
    return res.status(400).json({error:'Choose a programme and subjects from the catalogue.'});
   }
   choices.subjects=[...new Set(choices.subjects)];
  }
  const value=JSON.stringify(parsed.value);
  const result=parsed.revision===0?
   await db.run('INSERT INTO workspace_preferences(user_id,kind,body,revision) VALUES(?,?,?,1) ON CONFLICT(user_id,kind) DO NOTHING',req.user.id,kind,value):
   await db.run('UPDATE workspace_preferences SET body=?,revision=revision+1 WHERE user_id=? AND kind=? AND revision=?',value,req.user.id,kind,parsed.revision);
  if(count(result)!==1)return res.status(409).json({error:'These preferences changed on another device. Reload before saving your changes.',code:'preferences_conflict'});
  res.json({revision:parsed.revision+1,value:parsed.value});
 }));

 app.get('/api/workspace/updates',auth,student,safe(async(req,res)=>{
  const actor=req.user.id,now=Date.now(),start=new Date(now).toISOString().slice(0,10),end=new Date(now+7*86400000).toISOString().slice(0,10);
  const [plans,reviews,assignments]=await Promise.all([
   db.all('SELECT id,title,due_date FROM plans WHERE user_id=? AND done=0 AND due_date<=? ORDER BY due_date,id LIMIT 12',actor,end),
   db.get('SELECT COUNT(*) AS total FROM personal_review WHERE user_id=? AND due_at<=?',actor,now),
   classroomEnabled?db.all('SELECT a.id,a.title,a.due_date FROM safety_assignments a JOIN safety_enrolments e ON e.classroom_id=a.classroom_id WHERE e.student_id=? AND a.due_date>=? AND a.due_date<=? ORDER BY a.due_date,a.id LIMIT 12',actor,start,end):[]
  ]);
  const items=[
   ...plans.map(row=>({id:'plan:'+row.id,kind:'Study goal',title:row.title,date:row.due_date,page:'Study planner'})),
   ...assignments.map(row=>({id:'assignment:'+row.id,kind:'Assignment deadline',title:row.title,date:row.due_date,page:'Classroom workspace'})),
   ...(Number(reviews.total)>0?[{id:'revision',kind:'Revision',title:Number(reviews.total)+' reviews due',date:start,page:'Revision notebook'}]:[])
  ].sort((a,b)=>a.date.localeCompare(b.date)||a.kind.localeCompare(b.kind));
  res.json(items);
 }));
}
