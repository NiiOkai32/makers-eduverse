import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {lessonById} from '../../packages/curriculum/pathways.mjs';
import {checkGuidedAnswer,lessonStudyGuide} from '../../packages/learning/study-guide.mjs';
import {mark} from '../../packages/learning/engine.mjs';
import {SafetyError} from './safety/service.mjs';
import {screenPrivacy} from './safety/privacy.mjs';

const id=z.uuid();
const lessonId=z.string().max(120).refine(value=>lessonById.has(value),'Choose a catalogue lesson.');
const text=(min,max)=>z.string().trim().min(min).max(max);
const genre=z.enum(['letter','story','literature']);
const kind=z.enum(['lesson','practice','writing']);
const score=z.number().int().min(1).max(4);
const rubric=z.object({content:score,organisation:score,evidence:score,language:score}).strict();
const assignmentFilters='SELECT a.id,a.classroom_id,a.lesson_id,a.title,a.due_date,a.created_at,COALESCE(d.kind,\'lesson\') AS kind,d.instruction,d.exercise_id,d.genre,d.follow_up_to FROM safety_assignments a LEFT JOIN teaching_assignment_details d ON d.assignment_id=a.id';
const count=result=>Number(result.changes??result.rowCount);
const fail=(code,status,message)=>{throw new SafetyError(code,status,message);};
const now=()=>Date.now();

async function lessonSummary(db,assignment,roster){
 const lesson=lessonById.get(assignment.lesson_id);
 const attempts=await db.all(`SELECT user_id,score,answers FROM (
  SELECT t.user_id,t.score,t.answers,ROW_NUMBER() OVER(PARTITION BY t.user_id ORDER BY t.created_at DESC,t.id DESC) AS position
  FROM attempts t JOIN safety_enrolments e ON e.student_id=t.user_id
  WHERE e.classroom_id=? AND t.lesson_id=? AND t.created_at>=?
 ) ranked WHERE position=1`,assignment.classroom_id,assignment.lesson_id,new Date(Number(assignment.created_at)).toISOString());
 const mistakes=new Map();
 if(lesson)for(const attempt of attempts){
  const answers=JSON.parse(attempt.answers);
  for(const item of mark(lesson.questions,answers).feedback.filter(result=>!result.correct)){
   const question=lesson.questions.find(q=>q.id===item.id);
   const selected=question?.options.find(option=>option===answers[item.id]);
   const key=JSON.stringify([item.id,selected]);
   const entry=mistakes.get(key)||{prompt:question.prompt,selected:selected||'No matching choice',answer:item.answer,explanation:item.explanation,learners:0};
   entry.learners++;
   mistakes.set(key,entry);
  }
 }
 return {assigned:roster.length,attempted:attempts.length,mastered:attempts.filter(a=>a.score>=80).length,
  mistakes:[...mistakes.values()].sort((a,b)=>b.learners-a.learners).slice(0,8)};
}

export async function exportWriting(db,vault,userId){
 let rows;
 try{rows=await db.all('SELECT id,assignment_id,revision,draft_cipher,feedback_cipher,created_at,reviewed_at FROM teaching_writing_versions WHERE student_id=? ORDER BY created_at,id',userId);}
 catch(error){if(error.code==='42P01')return [];throw error;}
 return rows.map(row=>({
  id:row.id,assignmentId:row.assignment_id,revision:row.revision,createdAt:Number(row.created_at),reviewedAt:row.reviewed_at==null?null:Number(row.reviewed_at),
  draft:vault.decrypt(row.draft_cipher,'writing-draft:'+row.id),
  feedback:row.feedback_cipher?JSON.parse(vault.decrypt(row.feedback_cipher,'writing-feedback:'+row.id)):null
 }));
}

export function mountTeaching(app,db,progression,{auth,roles,safe,safety,enabled,classroomEnabled}){
 const route=(method,path,...handlers)=>{
  if(!classroomEnabled&&(/^\/(classrooms|assignments)(\/|$)/.test(path)||path==='/setup'))return;
  app[method]('/api/teaching'+path,...handlers);
 };
 route('get','/status',(_req,res)=>res.json({enabled,classroomEnabled}));
 if(!enabled)return;
 const teacher=roles('teacher'),student=roles('student'),admin=roles('platform_admin');
 const curriculumStaff=roles('teacher','curriculum_specialist','platform_admin'),reviewer=roles('curriculum_specialist','platform_admin');
 const assignedRoom=async(request)=>{
  const room=await db.get('SELECT id,name FROM safety_classrooms WHERE id=? AND teacher_id=?',id.parse(request.params.room),request.user.id);
  if(!room)fail('classroom_missing',404,'Assigned classroom was not found.');
  return room;
 };
 const learnerAssignment=async(request)=>{
  const row=await db.get(assignmentFilters+' JOIN safety_enrolments e ON e.classroom_id=a.classroom_id WHERE a.id=? AND e.student_id=?',id.parse(request.params.assignment),request.user.id);
  if(!row)fail('assignment_missing',404,'Assignment was not found.');
  return row;
 };
 const writerView=row=>({
  id:row.id,studentId:row.student_id,name:row.name,revision:row.revision,createdAt:Number(row.created_at),
  reviewedAt:row.reviewed_at==null?null:Number(row.reviewed_at),
  draft:safety.vault.decrypt(row.draft_cipher,'writing-draft:'+row.id),
  feedback:row.feedback_cipher?JSON.parse(safety.vault.decrypt(row.feedback_cipher,'writing-feedback:'+row.id)):null
 });
 const assignmentForTeacher=async(request)=>{
  const room=await assignedRoom(request);
  const row=await db.get(assignmentFilters+' WHERE a.classroom_id=? AND a.id=?',room.id,id.parse(request.params.assignment));
  if(!row)fail('assignment_missing',404,'Assignment was not found.');
  return row;
 };

 route('get','/setup',auth,admin,safe(async(_req,res)=>{
  const [teachers,students]=await Promise.all([
   db.all("SELECT id,name FROM users WHERE role='teacher' ORDER BY name LIMIT 200"),
   db.all("SELECT id,name,level FROM users WHERE role='student' ORDER BY name LIMIT 200")
  ]);
  res.json({teachers,students});
 }));
 route('post','/classrooms',auth,admin,safe(async(req,res)=>{
  const input=z.object({name:text(2,100),school:text(2,100),teacherId:id,studentIds:z.array(id).min(1).max(100)}).strict().parse(req.body);
  const roomId=randomUUID();
  await db.transaction(async tx=>{
   if(!await tx.get("SELECT id FROM users WHERE id=? AND role='teacher'",input.teacherId))fail('teacher_required',400,'Assign an existing teacher account.');
   for(const studentId of new Set(input.studentIds)){
    if(!await tx.get("SELECT id FROM users WHERE id=? AND role='student'",studentId))fail('student_required',400,'Enrol existing learner accounts.');
   }
   await tx.run('INSERT INTO safety_classrooms(id,school_id,name,teacher_id,created_at) VALUES(?,?,?,?,?)',roomId,input.school,input.name,input.teacherId,now());
   for(const studentId of new Set(input.studentIds))await tx.run('INSERT INTO safety_enrolments(classroom_id,student_id,teacher_id) VALUES(?,?,?)',roomId,studentId,input.teacherId);
   await progression.audit(req.user.id,'teaching.classroom.created');
  });
  res.status(201).json({id:roomId});
 }));

 route('get','/classrooms',auth,teacher,safe(async(req,res)=>{
  res.json(await db.all('SELECT id,name FROM safety_classrooms WHERE teacher_id=? ORDER BY name',req.user.id));
 }));
 route('get','/classrooms/overview',auth,teacher,safe(async(req,res)=>{
  const actor=req.user.id;
  const today=new Date(now()).toISOString().slice(0,10);
  const [groups,assignments,upcoming]=await Promise.all([
   db.get('SELECT COUNT(*) AS total FROM safety_classrooms WHERE teacher_id=?',actor),
   db.get('SELECT COUNT(*) AS total FROM safety_assignments a JOIN safety_classrooms c ON c.id=a.classroom_id WHERE c.teacher_id=?',actor),
   db.all('SELECT a.id,a.title,a.due_date FROM safety_assignments a JOIN safety_classrooms c ON c.id=a.classroom_id WHERE c.teacher_id=? AND a.due_date>=? ORDER BY a.due_date,a.id LIMIT 4',actor,today)
  ]);
  res.json({groups:Number(groups.total),assignmentCount:Number(assignments.total),upcoming});
 }));
 route('get','/classrooms/:room',auth,teacher,safe(async(req,res)=>{
  const room=await assignedRoom(req);
  const [roster,assignments]=await Promise.all([
   db.all('SELECT u.id,u.name,u.level FROM safety_enrolments e JOIN users u ON u.id=e.student_id WHERE e.classroom_id=? ORDER BY u.name,u.id',room.id),
   db.all(assignmentFilters+' WHERE a.classroom_id=? ORDER BY a.created_at DESC,a.id LIMIT 100',room.id)
  ]);
  res.json({room,roster,assignments});
 }));
 route('post','/classrooms/:room/assignments',auth,teacher,safe(async(req,res)=>{
  const room=await assignedRoom(req);
  const input=z.object({title:text(2,120),lessonId,dueDate:z.iso.date(),kind,
   instruction:text(0,1600).default(''),exerciseId:text(1,80).optional(),genre:genre.optional(),followUpTo:id.optional()}).strict().parse(req.body);
  const lesson=lessonById.get(input.lessonId);
  if(input.kind==='practice'&&!lessonStudyGuide(lesson).exercises.some(exercise=>exercise.id===input.exerciseId))fail('exercise_required',400,'Choose a guided exercise from this lesson.');
  if(input.kind==='writing'&&(!input.genre||!input.instruction))fail('prompt_required',400,'Choose a writing genre and give learners a prompt.');
  if(input.followUpTo&&!await db.get('SELECT id FROM safety_assignments WHERE id=? AND classroom_id=?',input.followUpTo,room.id))fail('assignment_missing',404,'The original assignment was not found in this classroom.');
  const assignmentId=randomUUID();
  await db.transaction(async tx=>{
   await tx.run('INSERT INTO safety_assignments(id,classroom_id,lesson_id,title,due_date,created_at) VALUES(?,?,?,?,?,?)',assignmentId,room.id,lesson.id,input.title,input.dueDate,now());
   await tx.run('INSERT INTO teaching_assignment_details(assignment_id,kind,instruction,exercise_id,genre,follow_up_to) VALUES(?,?,?,?,?,?)',assignmentId,input.kind,input.instruction,input.kind==='practice'?input.exerciseId:null,input.kind==='writing'?input.genre:null,input.followUpTo||null);
   await progression.audit(req.user.id,'teaching.assignment.created:'+input.kind);
  });
  res.status(201).json({id:assignmentId});
 }));
 route('get','/classrooms/:room/assignments/:assignment',auth,teacher,safe(async(req,res)=>{
  const assignment=await assignmentForTeacher(req);
  const roster=await db.all('SELECT student_id FROM safety_enrolments WHERE classroom_id=?',assignment.classroom_id);
  if(assignment.kind==='lesson')return res.json({summary:await lessonSummary(db,assignment,roster)});
  if(assignment.kind==='practice'){
   const counts=await db.get('SELECT COUNT(*) AS attempted,COUNT(solved_at) AS solved FROM teaching_practice_results r JOIN safety_enrolments e ON e.student_id=r.student_id AND e.classroom_id=? WHERE r.assignment_id=?',assignment.classroom_id,assignment.id);
   return res.json({summary:{assigned:roster.length,attempted:Number(counts.attempted),mastered:Number(counts.solved),mistakes:[]}});
  }
  safety.requireVault();
  const rows=await db.all(`SELECT v.*,u.name FROM teaching_writing_versions v JOIN users u ON u.id=v.student_id
   JOIN safety_enrolments e ON e.student_id=v.student_id AND e.classroom_id=? WHERE v.assignment_id=?
   ORDER BY u.name,v.student_id,v.revision DESC LIMIT 300`,assignment.classroom_id,assignment.id);
  return res.json({writing:rows.map(writerView)});
 }));

 route('get','/assignments',auth,student,safe(async(req,res)=>{
  res.json(await db.all(assignmentFilters+' JOIN safety_enrolments e ON e.classroom_id=a.classroom_id WHERE e.student_id=? ORDER BY a.due_date,a.id',req.user.id));
 }));
 route('get','/assignments/:assignment',auth,student,safe(async(req,res)=>{
  const assignment=await learnerAssignment(req),lesson=lessonById.get(assignment.lesson_id);
  if(assignment.kind==='practice'){
   const exercise=lesson&&lessonStudyGuide(lesson).exercises.find(item=>item.id===assignment.exercise_id);
   if(!exercise)fail('exercise_missing',404,'This guided exercise is unavailable.');
   const progress=await db.get('SELECT attempts,solved_at FROM teaching_practice_results WHERE assignment_id=? AND student_id=?',assignment.id,req.user.id);
   return res.json({exercise,solved:!!progress?.solved_at});
  }
  if(assignment.kind==='writing'){
   safety.requireVault();
   const writing=await db.all('SELECT * FROM teaching_writing_versions WHERE assignment_id=? AND student_id=? ORDER BY revision DESC',assignment.id,req.user.id);
   return res.json({writing:writing.map(writerView)});
  }
  res.json({});
 }));
 route('post','/assignments/:assignment/practice',auth,student,safe(async(req,res)=>{
  const assignment=await learnerAssignment(req),{choice}=z.object({choice:z.number().int().min(0).max(8)}).strict().parse(req.body);
  const lesson=lessonById.get(assignment.lesson_id);
  const result=assignment.kind==='practice'&&lesson&&checkGuidedAnswer(lesson,assignment.exercise_id,choice);
  if(!result)fail('exercise_missing',400,'Choose an available answer.');
  await db.run('INSERT INTO teaching_practice_results(assignment_id,student_id,attempts,solved_at) VALUES(?,?,1,?) ON CONFLICT(assignment_id,student_id) DO UPDATE SET attempts=CASE WHEN teaching_practice_results.attempts<1000000 THEN teaching_practice_results.attempts+1 ELSE teaching_practice_results.attempts END,solved_at=COALESCE(teaching_practice_results.solved_at,excluded.solved_at)',assignment.id,req.user.id,result.correct?now():null);
  res.json(result);
 }));
 route('post','/assignments/:assignment/writing',auth,student,safe(async(req,res)=>{
  const assignment=await learnerAssignment(req);
  const input=z.object({draft:text(1,7500),previousRevision:z.number().int().min(0).max(30)}).strict().parse(req.body);
  if(assignment.kind!=='writing')fail('writing_missing',404,'Writing assignment was not found.');
  safety.requireVault();
  const revision=await db.transaction(async tx=>{
   const previous=await tx.get('SELECT revision,feedback_cipher FROM teaching_writing_versions WHERE assignment_id=? AND student_id=? ORDER BY revision DESC LIMIT 1',assignment.id,req.user.id);
   if((previous?.revision||0)!==input.previousRevision||previous&&!previous.feedback_cipher)fail('writing_changed',409,'Refresh the assignment or wait for teacher feedback before revising.');
   if(input.previousRevision>=30)fail('writing_limit',409,'This assignment has reached its revision limit.');
   const rowId=randomUUID(),next=input.previousRevision+1;
   const inserted=await tx.run('INSERT INTO teaching_writing_versions(id,assignment_id,student_id,revision,draft_cipher,created_at) VALUES(?,?,?,?,?,?) ON CONFLICT(assignment_id,student_id,revision) DO NOTHING',rowId,assignment.id,req.user.id,next,safety.vault.encrypt(input.draft,'writing-draft:'+rowId),now());
   if(count(inserted)!==1)fail('writing_changed',409,'A newer writing version was already submitted.');
   return next;
  });
  res.status(201).json({revision});
 }));
 route('post','/classrooms/:room/assignments/:assignment/writing/:version/feedback',auth,teacher,safe(async(req,res)=>{
  const assignment=await assignmentForTeacher(req),version=id.parse(req.params.version);
  if(assignment.kind!=='writing')fail('writing_missing',404,'Writing assignment was not found.');
  const input=z.object({rubric,strength:text(3,800),nextStep:text(3,1000)}).strict().parse(req.body);
  safety.requireVault();
  const row=await db.get('SELECT v.id FROM teaching_writing_versions v JOIN safety_enrolments e ON e.student_id=v.student_id AND e.classroom_id=? WHERE v.id=? AND v.assignment_id=?',assignment.classroom_id,version,assignment.id);
  if(!row)fail('writing_missing',404,'Writing submission was not found.');
  await db.transaction(async tx=>{
   const result=await tx.run('UPDATE teaching_writing_versions SET feedback_cipher=?,reviewer_id=?,reviewed_at=? WHERE id=? AND feedback_cipher IS NULL',safety.vault.encrypt(JSON.stringify(input),'writing-feedback:'+version),req.user.id,now(),version);
   if(count(result)!==1)fail('writing_changed',409,'Feedback was already saved for this version.');
   await progression.audit(req.user.id,'teaching.writing.reviewed');
  });
  res.json({ok:true});
 }));

 route('get','/curriculum',auth,curriculumStaff,safe(async(req,res)=>{
  const rows=await db.all("SELECT r.id,r.lesson_id,r.kind,r.note,r.status,r.version_id,r.question_id,r.created_at FROM teaching_curriculum_reviews r WHERE r.status<>'verified' AND (?<> 'teacher' OR r.actor_id=?) ORDER BY r.created_at DESC,r.id LIMIT 100",req.user.role,req.user.id);
  const {mappings}=await progression.catalogue();
  const published=Object.entries(mappings).map(([lessonId,m])=>({lessonId,versionId:m.versionId,indicator:m.indicatorCode,candidateId:m.candidateId}));
  const verifications=req.user.role==='teacher'?[]:await db.all("SELECT lesson_id,version_id,question_id FROM teaching_curriculum_reviews WHERE kind='verified' AND status='verified'");
  const verified=new Set(verifications.filter(item=>mappings[item.lesson_id]?.versionId===item.version_id&&lessonById.get(item.lesson_id)?.questions.some(q=>q.id===item.question_id)).map(item=>item.lesson_id));
  res.json({flags:rows,published:published.map(item=>({...item,assessmentReviewed:verified.has(item.lessonId)})),
   reviewedIndicators:req.user.role==='teacher'?null:new Set(published.filter(item=>verified.has(item.lessonId)).map(item=>item.candidateId)).size});
 }));
 route('post','/curriculum/flags',auth,curriculumStaff,safe(async(req,res)=>{
  const input=z.object({lessonId,kind:z.enum(['depth','placement','assessment']),note:text(8,800)}).strict().parse(req.body);
  const note=screenPrivacy(input.note,[req.user.name,req.user.email]);
  if(note.blocked)fail('review_note_invalid',400,'Describe the lesson issue using plain text and without personal details.');
  const current=(await progression.catalogue()).mappings[input.lessonId];
  await db.run('INSERT INTO teaching_curriculum_reviews(id,lesson_id,actor_id,kind,note,version_id,status,created_at) VALUES(?,?,?,?,?,?,?,?)',randomUUID(),input.lessonId,req.user.id,input.kind,note.text,current?.versionId||null,'open',now());
  res.status(201).json({ok:true});
 }));
 route('post','/curriculum/verify',auth,reviewer,safe(async(req,res)=>{
  const input=z.object({lessonId,versionId:id,questionId:text(1,100),note:text(8,800)}).strict().parse(req.body);
  const note=screenPrivacy(input.note,[req.user.name,req.user.email]);
  if(note.blocked)fail('review_note_invalid',400,'Describe the assessment alignment without personal details.');
  await db.transaction(async tx=>{
   const current=(await progression.catalogue()).mappings[input.lessonId];
   if(!current||current.versionId!==input.versionId)fail('mapping_changed',409,'Use an active published indicator mapping.');
   if(!lessonById.get(input.lessonId).questions.some(q=>q.id===input.questionId))fail('assessment_missing',400,'Choose an assessed question from this lesson.');
   await tx.run('INSERT INTO teaching_curriculum_reviews(id,lesson_id,actor_id,kind,note,version_id,question_id,status,created_at) VALUES(?,?,?,?,?,?,?,?,?)',randomUUID(),input.lessonId,req.user.id,'verified',note.text,current.versionId,input.questionId,'verified',now());
   await progression.audit(req.user.id,'teaching.curriculum.assessment-reviewed');
  });
  res.status(201).json({ok:true});
 }));
 route('post','/curriculum/flags/:flag/resolve',auth,reviewer,safe(async(req,res)=>{
  const flag=id.parse(req.params.flag);
  const changed=await db.run("UPDATE teaching_curriculum_reviews SET status='resolved',resolved_at=?,resolved_by=? WHERE id=? AND status='open'",now(),req.user.id,flag);
  if(count(changed)!==1)fail('flag_missing',404,'An open curriculum flag was not found.');
  res.json({ok:true});
 }));
}
