import {mountAcademicWorkspace} from './academic-workspace.mjs';
import {mountEducationalSearch} from './educational-search.mjs';
import {createContentOperations,mountContentOperations} from './content-operations.mjs';
import {exportStudio,mountStudio} from './student-studio.mjs';
import {mountExamPractice} from './exam-practice.mjs';
import {createPersonalReview,mountPersonalReview} from './personal-review.mjs';
import {createProgression,mountProgression} from './progression.mjs';
import {levels} from '../../packages/learning/levels.mjs';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import {randomBytes,randomUUID,scrypt as scryptCb,timingSafeEqual,createHash} from 'node:crypto';
import {promisify} from 'node:util';
import {z} from 'zod';
import {lessons,publicLesson} from '../../packages/learning/content.mjs';
import {mark} from '../../packages/learning/engine.mjs';
import {readFileSync} from 'node:fs';
import {curriculumCatalogue,reviewCandidate} from '../../packages/curriculum/repository.mjs';
import {experiments} from '../../packages/learning/labs.mjs';
import {subjectCatalogue} from '../../packages/curriculum/subjects.mjs';
import {snapshotLesson} from './public-lesson.mjs';
import {createTutorService,TutorError,TUTOR_LIMITS,containsTutorSecret} from './tutor.mjs';
import {createSafetyService,SafetyError,PRIVILEGED} from './safety/service.mjs';
import {mountSafetyRoutes} from './safety/routes.mjs';
import {screenPrivacy} from './safety/privacy.mjs';
import {localSafety,approvedFallback} from './safety/policy.mjs';
import {resolveTutorContext} from './tutor-context.mjs';
import {checkGuidedAnswer,maxAnswerLength} from '../../packages/learning/study-guide.mjs';
import {teacherDemoMethod} from './teacher-demo.mjs';
import {mountEducators,startEducatorApplication} from './educators.mjs';
import {exportWriting,mountTeaching} from './teaching-workspace.mjs';
import {createPilotInvitations,pilotAccountTypes,pilotInvitationInput} from './pilot-invitations.mjs';
const scrypt=promisify(scryptCb);const hashToken=t=>createHash('sha256').update(t).digest('hex');
const profile=u=>({id:u.id,name:u.name,email:u.email,role:u.role,level:u.level});
const credentials=z.object({email:z.email().max(254).transform(s=>s.toLowerCase()),password:z.string().min(12).max(128)});
const registration=credentials.extend({name:z.string().trim().min(2).max(80),level:z.enum(levels),adultConsent:z.literal(true),accountType:z.enum(['student','teacher','guardian']).default('student')});
const safe=f=>async(req,res,next)=>{try{await f(req,res,next)}catch(e){next(e)}};
export function createApp(db,{tutor=createTutorService(),safety=createSafetyService(db),legacySchoolFixtures=false,teacherDemo=null,pilotInvitations=createPilotInvitations(),operationsEnabled=process.env.CONTENT_OPERATIONS_ENABLED==='true'||(!process.env.DATABASE_URL&&process.env.NODE_ENV!=='production'),teachingEnabled=process.env.TEACHING_WORKSPACE_ENABLED==='true'||(process.env.NODE_ENV!=='production'&&!process.env.DATABASE_URL)}={}){
 if(pilotInvitations&&(!teachingEnabled||teacherDemo))throw new Error('Pilot invitations require the teaching workspace and a separate runtime from the local teacher demo.');
 const exposeLegacySchool=db.memory===true&&legacySchoolFixtures===true;
 const progression=createProgression(db,{exposeLegacySchool});
 const personalReview=createPersonalReview(db);
 let sourceDocuments=[];try{sourceDocuments=JSON.parse(readFileSync(new URL('../../curriculum/manifests/acquisition-summary.json',import.meta.url),'utf8')).documents||[]}catch(e){if(e.code!=='ENOENT')throw e;}
 const subjects=subjectCatalogue(lessons,sourceDocuments);
 const operations=createContentOperations(db,operationsEnabled);
 const app=express();app.disable('x-powered-by');app.use(helmet({contentSecurityPolicy:{directives:{'script-src':["'self'"],'style-src':["'self'","'unsafe-inline'"],'connect-src':["'self'"],'img-src':["'self'",'data:']}}}));app.use(express.json({limit:'32kb'}));
 app.use('/api',rateLimit({windowMs:60_000,limit:180,standardHeaders:'draft-8',legacyHeaders:false}));
 // Only the designated service may use this Render-provided origin.
 // Never infer a trusted origin from request headers.
 const renderOrigin='https://makers-eduverse.onrender.com';
 const trustedOrigin=()=>process.env.RENDER_EXTERNAL_URL===renderOrigin
  ?renderOrigin
  :(process.env.APP_ORIGIN||'http://127.0.0.1:5173');
 app.use('/api',(req,res,next)=>{
  res.set('Cache-Control','no-store');
  if(!['GET','HEAD','OPTIONS'].includes(req.method)){
   const origin=req.get('origin');
   if(origin&&origin!==trustedOrigin())return res.status(403).json({error:'Untrusted request origin.'});
   if(req.get('x-eduverse-client')!=='web')return res.status(403).json({error:'Missing request protection header.'});
  }
  next();
 });
 const auth=safe(async(req,res,next)=>{
  const raw=req.headers.cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith('me_session='))?.slice(11);req.sessionHash=raw&&hashToken(raw);
  const session=raw&&await db.get('SELECT user_id FROM sessions WHERE token=? AND expires_at>?',req.sessionHash,Date.now());if(!session)return res.status(401).json({error:'Please sign in to continue.'});
  req.user=await db.get('SELECT * FROM users WHERE id=?',session.user_id);if(!req.user)return res.status(401).json({error:'Account unavailable.'});
  return db.context(req.user.id,async()=>{
   const access=await db.get('SELECT disabled FROM safety_account_access WHERE user_id=?',req.user.id);if(access?.disabled)return res.status(401).json({error:'Account access is suspended. Contact the platform operator through a safe adult.'});
   const exempt=req.path.startsWith('/api/safety/mfa')||['/api/auth/me','/api/auth/logout','/api/safety/me'].includes(req.path);
   if(PRIVILEGED.includes(req.user.role)&&!exempt&&!(await safety.mfa(req.user.id,req.sessionHash)).verified)return res.status(403).json({error:'Use Safety & family to set up or verify your authenticator before accessing privileged functions.',code:'mfa_required'});
   next();
  });
 });
 const roles=(...allowed)=>(req,res,next)=>allowed.includes(req.user.role)?next():res.status(403).json({error:'You do not have permission.'});
 const audit=async(user,event)=>db.run('INSERT INTO audit_logs(id,user_id,event,created_at) VALUES(?,?,?,?)',randomUUID(),user,event,new Date().toISOString());
 const session=async(res,u)=>{const token=randomBytes(32).toString('hex');await db.run('DELETE FROM sessions WHERE expires_at<?',Date.now());await db.run('INSERT INTO sessions(token,user_id,expires_at) VALUES(?,?,?)',hashToken(token),u.id,Date.now()+7*86400000);res.cookie('me_session',token,{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',maxAge:7*86400000,path:'/'});};
 const authLimit=rateLimit({windowMs:15*60000,limit:20,standardHeaders:'draft-8',legacyHeaders:false});
 app.get('/api/health',safe(async(req,res)=>res.json({name:'Makers EduVerse',status:'ok',payments:false,ai:tutor.status().available&&await operations.flag('ai_tutor')})));
 const publicSignup=()=>!teacherDemo&&process.env.ALLOW_REGISTRATION==='true';
 // Adult applications can be submitted while classroom tools are paused.
 // A configured invitation pilot always takes precedence for adults.
 const publicApplications=()=>publicSignup()&&!pilotInvitations;
 app.get('/api/auth/registration',(req,res)=>{
  const publicStudents=publicSignup();
  const development=process.env.NODE_ENV!=='production'&&!teacherDemo&&!pilotInvitations;
  const accountTypes=pilotInvitations
   ?(publicStudents?['student',...pilotAccountTypes]:pilotAccountTypes)
   :publicApplications()||(development&&teachingEnabled)?['student',...pilotAccountTypes]:['student'];
  res.json({teacherDemo:teacherDemo?.active()===true,pilotInvitations:!!pilotInvitations,
   publicStudents,publicApplications:publicApplications(),primaryClosed:process.env.NODE_ENV==='production',
   open:publicStudents||!!pilotInvitations||teacherDemo?.active()===true||development,accountTypes});
 });
 if(pilotInvitations)app.post('/api/admin/pilot-invitations',auth,roles('platform_admin'),safe(async(req,res)=>{
  const input=pilotInvitationInput.parse(req.body);
  const invitation=pilotInvitations.issue(input);
  await audit(req.user.id,'pilot.invitation.issued.'+input.accountType);
  res.status(201).json(invitation);
 }));
 app.get('/api/tutor/status',safe(async(req,res)=>res.json(await operations.flag('ai_tutor')?tutor.status():{available:false,code:'feature_paused',message:'The AI tutor is paused.'})));
 app.post('/api/auth/register',authLimit,safe(async(req,res)=>{
  const demo=teacherDemo?.active()===true;
  const production=process.env.NODE_ENV==='production';
  if(demo){
   if(!teacherDemo.accepts(req.body?.inviteCode))return res.status(403).json({error:'Enter the invitation code shared by your demo organiser.'});
   if(req.body?.adultConsent!==true)return res.status(400).json({error:'Confirm that you are an adult educator testing with sample data.'});
  }else if(teacherDemo){
   return res.status(403).json({error:'The teacher demo invitation has expired.'});
  }else if(production&&!pilotInvitations&&!publicSignup()){
   return res.status(503).json({error:'Registration is closed. The pilot organiser can arrange access for eligible adults.'});
  }
  const data=registration.parse(req.body);
  const adultApplication=data.accountType!=='student';
  const direct=adultApplication?publicApplications():publicSignup();
  const invitation=direct?null:pilotInvitations?.verify(req.body?.inviteCode,data);
  if(!direct&&!demo&&(production||pilotInvitations)&&!invitation)
   return res.status(403).json({error:'Use a valid invitation for this email address and account type.'});
  if(adultApplication&&!direct&&(!teachingEnabled||teacherDemo))return res.status(403).json({error:'This account type is currently unavailable.'});
  if(!demo&&production&&data.accountType==='student'&&data.level.startsWith('Basic '))return res.status(503).json({error:'Primary registration requires a verified guardian workflow, which is not configured.'});
  const salt=randomBytes(16).toString('hex');
  const derived=await scrypt(data.password,salt,64);
  const u={id:randomUUID(),...data,role:{student:'student',teacher:'teacher_applicant',guardian:'guardian_applicant'}[data.accountType]};
  try{
   await db.context(u.id,()=>db.transaction(async()=>{
    if(invitation&&!pilotInvitations.verify(req.body?.inviteCode,data))throw new SafetyError('invitation_expired',403,'This invitation expired.');
    await db.run('INSERT INTO users(id,email,password_hash,name,role,level,created_at) VALUES(?,?,?,?,?,?,?)',u.id,u.email,`${salt}:${derived.toString('hex')}`,u.name,u.role,u.level,new Date().toISOString());
    if(invitation)await db.run('INSERT INTO pilot_invitation_redemptions(nonce_hash,expires_at) VALUES(?,?)',invitation.digest,invitation.expiresAt);
    await audit(u.id,demo?'account.created.teacher-demo':invitation?'account.created.pilot-invitation':'account.created.consent-attested');
    await safety.profile(u);
    if(u.role==='teacher_applicant'){await startEducatorApplication(db,u.id);await audit(u.id,'educator.application.pending');}
    if(u.role==='guardian_applicant'){await db.run('INSERT INTO guardian_verifications(user_id,created_at) VALUES(?,?)',u.id,Date.now());await audit(u.id,'guardian.application.pending');}
    if(demo){
     if(!teacherDemo.active())throw new SafetyError('demo_ended',403,'The teacher demo invitation has expired.');
     await db.run("UPDATE safety_profiles SET age_band='adult',assurance='verified',assured_until=?,method=?,evidence_hash=?,ai_paused=0 WHERE user_id=?",teacherDemo.expiresAt,teacherDemoMethod,teacherDemo.inviteHash,u.id);
    }
    await session(res,u);
   }));
  }catch(error){
   if(error.code==='23505'||/unique/i.test(error.message))return res.status(409).json({error:'Unable to create account with these details. If you already registered, sign in.'});
   throw error;
  }
  res.status(201).json(profile(u));
 }));
 app.post('/api/auth/login',authLimit,safe(async(req,res)=>{const data=credentials.parse(req.body);const u=await db.get('SELECT * FROM users WHERE email=?',data.email);const [salt,key]=(u?.password_hash||`${'0'.repeat(32)}:${'0'.repeat(128)}`).split(':');const derived=await scrypt(data.password,salt,64);if(!u||!timingSafeEqual(Buffer.from(key,'hex'),derived))return res.status(401).json({error:'Email or password is incorrect.'});if((await db.context(u.id,()=>db.get('SELECT disabled FROM safety_account_access WHERE user_id=?',u.id)))?.disabled)return res.status(401).json({error:'Account access is suspended.'});await session(res,u);await audit(u.id,'account.login');res.json(profile(u))}));
 app.get('/api/auth/me',auth,(req,res)=>res.json(profile(req.user)));
 app.patch('/api/account/profile',auth,safe(async(req,res)=>{const data=z.object({level:z.enum(levels)}).parse(req.body);await safety.profile(req.user);await db.transaction(async tx=>{await tx.run('UPDATE users SET level=? WHERE id=?',data.level,req.user.id);await tx.run('INSERT INTO audit_logs(id,user_id,event,created_at) VALUES(?,?,?,?)',randomUUID(),req.user.id,'profile.level.updated',new Date().toISOString());});res.json(profile({...req.user,level:data.level}));}));
 app.post('/api/auth/logout',auth,safe(async(req,res)=>{const raw=req.headers.cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith('me_session='))?.slice(11);await db.run('DELETE FROM sessions WHERE token=?',hashToken(raw));safety.cancelFor(req.user.id);res.clearCookie('me_session');res.json({ok:true})}));
 app.delete('/api/account',auth,safe(async(req,res)=>{const pass=z.string().min(12).max(128).parse(req.body.password);const [salt,key]=req.user.password_hash.split(':');if(!timingSafeEqual(Buffer.from(key,'hex'),await scrypt(pass,salt,64)))return res.status(401).json({error:'Password is incorrect.'});safety.cancelFor(req.user.id);await db.run('DELETE FROM users WHERE id=?',req.user.id);await db.run('DELETE FROM audit_logs WHERE user_id=?',req.user.id);res.clearCookie('me_session');res.json({ok:true})}));
 app.get('/api/subjects',(req,res)=>res.json(subjects));
 app.get('/api/lessons',(req,res)=>res.json(lessons.map(l=>publicLesson(l,{summary:req.query.summary==='true'}))));
 app.get('/api/lessons/:id',safe(async(req,res)=>{
  const lesson=lessons.find(item=>item.id===req.params.id);
  if(!lesson)return res.status(404).json({error:'Lesson not found.'});
  const supplements=await operations.published(lesson.id);
  return res.json({...snapshotLesson(lesson,sourceDocuments),...(supplements.length?{supplements}:{})});
 }));
 app.post('/api/lessons/:id/guided-practice',safe(async(req,res)=>{
  const lesson=lessons.find(item=>item.id===req.params.id);
  if(!lesson)return res.status(404).json({error:'Lesson not found.'});
  const {exerciseId,choice}=z.object({exerciseId:z.string().min(1).max(80),choice:z.number().int().min(0).max(8)}).strict().parse(req.body);
  const feedback=checkGuidedAnswer(lesson,exerciseId,choice);
  if(!feedback)return res.status(400).json({error:'Choose an available option for this exercise.'});
  return res.json(feedback);
 }));
 app.get('/api/curriculum',(req,res)=>res.json(JSON.parse(readFileSync(new URL('../../curriculum/manifests/sources.json',import.meta.url)))));
 app.get('/api/curriculum/catalogue',safe(async(req,res)=>{
  const [catalogue,coverage]=await Promise.all([curriculumCatalogue(db),progression.coverage()]);
  catalogue.summary.verifiedPublishedIndicators=coverage.verifiedPublishedIndicators;
  res.json(catalogue);
 }));
 app.get('/api/curriculum/review',auth,roles('curriculum_specialist','platform_admin'),safe(async(req,res)=>{
  const q=z.object({documentId:z.string().regex(/^[a-f0-9]{64}$/).optional(),status:z.enum(['pending','accepted','rejected','all']).default('pending'),kind:z.enum(['indicator','standard','assessment','all']).default('indicator'),q:z.string().max(100).default(''),page:z.coerce.number().int().min(1).max(10000).default(1)}).parse(req.query);
  const where=[],params=[];if(q.documentId){where.push('c.document_id=?');params.push(q.documentId)}if(q.status!=='all'){where.push('c.status=?');params.push(q.status)}if(q.kind!=='all'){where.push('c.kind=?');params.push(q.kind)}if(q.q){where.push('(c.code LIKE ? OR d.subject LIKE ?)');params.push('%'+q.q+'%','%'+q.q+'%')}
  const clause=where.length?' WHERE '+where.join(' AND '):'';const total=Number((await db.get('SELECT COUNT(*) AS n FROM curriculum_candidates c JOIN curriculum_documents d ON d.id=c.document_id'+clause,...params)).n);
  const rows=await db.all('SELECT c.*,d.title AS document_title,d.source_url,d.subject,d.stage FROM curriculum_candidates c JOIN curriculum_documents d ON d.id=c.document_id'+clause+' ORDER BY d.subject,c.code LIMIT 25 OFFSET ?',...params,(q.page-1)*25);
  res.json({items:rows.map(r=>({...r,occurrences:JSON.parse(r.occurrences).slice(0,8)})),page:q.page,total,pageSize:25});
 }));
 app.post('/api/curriculum/review/:id',auth,roles('curriculum_specialist','platform_admin'),safe(async(req,res)=>{
  const id=z.string().regex(/^[a-f0-9]{64}$/).parse(req.params.id);const result=await reviewCandidate(db,id,req.user.id,req.body);if(result.error)return res.status(result.status).json({error:result.error});res.json(result);
 }));
 app.post('/api/attempts',auth,safe(async(req,res)=>{
  const input=z.object({lessonId:z.string(),answers:z.record(z.string(),z.string().max(maxAnswerLength)),submissionId:z.uuid()}).parse(req.body);
  const lesson=lessons.find(l=>l.id===input.lessonId);
  if(!lesson)return res.status(404).json({error:'Lesson not found.'});
  if(lesson.questions.some(q=>!input.answers[q.id]))return res.status(400).json({error:'Answer every question before submitting.'});
  const submitted=JSON.stringify(input.answers),result=mark(lesson.questions,input.answers);
  await db.transaction(async tx=>{
   const prior=await tx.get('SELECT * FROM attempts WHERE id=?',input.submissionId);
   const confirm=row=>{
    if(!row||row.user_id!==req.user.id||row.lesson_id!==lesson.id||row.answers!==submitted)throw new SafetyError('submission_conflict',409,'Submission identifier already used.');
   };
   if(prior){confirm(prior);return}
   await progression.assertLesson(lesson.id,req.user.id);
   const inserted=await tx.run('INSERT INTO attempts(id,user_id,lesson_id,score,answers,created_at) VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING',input.submissionId,req.user.id,lesson.id,result.score,submitted,new Date().toISOString());
   if(Number(inserted.changes??inserted.rowCount)===1)await personalReview.recordAttempt(req.user.id,lesson.id,result);
   else confirm(await tx.get('SELECT * FROM attempts WHERE id=?',input.submissionId));
  });
  res.json(result);
 }));
 app.get('/api/progress',auth,safe(async(req,res)=>{const attempts=await db.all('SELECT id,lesson_id,score,created_at FROM attempts WHERE user_id=? ORDER BY created_at DESC',req.user.id);const completed=new Set(attempts.filter(a=>a.score>=80).map(a=>a.lesson_id));const path=await progression.roadmap(req.user.level,undefined,req.user.id);const recommendations=path.lessons.filter(l=>!l.pending).sort((a,b)=>Number(b.id===path.next?.id)-Number(a.id===path.next?.id)).map(l=>({lessonId:l.id,title:l.title,mastery:l.understanding.best??0,reason:l.understanding.band||'Available on your recommended learning path.'}));res.json({attempts,completed:[...completed],xp:completed.size*100,recommendations,bookmarks:(await db.all('SELECT lesson_id FROM bookmarks WHERE user_id=?',req.user.id)).map(b=>b.lesson_id)})}));
 app.post('/api/bookmarks/:id',auth,safe(async(req,res)=>{if(!lessons.some(l=>l.id===req.params.id))return res.status(404).json({error:'Lesson not found.'});const old=await db.get('SELECT lesson_id FROM bookmarks WHERE user_id=? AND lesson_id=?',req.user.id,req.params.id);if(old)await db.run('DELETE FROM bookmarks WHERE user_id=? AND lesson_id=?',req.user.id,req.params.id);else await db.run('INSERT INTO bookmarks(user_id,lesson_id) VALUES(?,?)',req.user.id,req.params.id);res.json({saved:!old})}));
 app.get('/api/plans',auth,safe(async(req,res)=>res.json(await db.all('SELECT * FROM plans WHERE user_id=? ORDER BY due_date',req.user.id))));
 app.get('/api/labs/coverage',(req,res)=>{try{res.json(JSON.parse(readFileSync(new URL('../../curriculum/manifests/lab-coverage.json',import.meta.url),'utf8')))}catch(e){if(e.code==='ENOENT')return res.status(503).json({error:'Lab source inventory is not generated.'});throw e;}});
 app.get('/api/labs/notebook',auth,safe(async(req,res)=>{
  const id=z.string().refine(s=>experiments.some(e=>e.id===s),'Unknown experiment.').parse(req.query.experiment);
  const notes=await db.all('SELECT id,experiment_id,controls,observation,created_at FROM lab_observations WHERE user_id=? AND experiment_id=? ORDER BY created_at DESC LIMIT 50',req.user.id,id);
  res.json(notes.map(n=>({...n,controls:JSON.parse(n.controls)})));
 }));
 app.post('/api/labs/notebook',auth,safe(async(req,res)=>{
  const d=z.object({experimentId:z.string().refine(s=>experiments.some(e=>e.id===s),'Unknown experiment.'),observation:z.string().trim().min(5).max(2000),controls:z.record(z.string().max(80),z.union([z.number().min(-1000000).max(1000000),z.string().max(100)])).refine(v=>Object.keys(v).length<=25,'Too many settings.')}).parse(req.body);
  const result=await db.transaction(async tx=>{if(Number((await tx.get('SELECT COUNT(*) AS n FROM lab_observations WHERE user_id=?',req.user.id)).n)>=500)return null;const id=randomUUID();await tx.run('INSERT INTO lab_observations(id,user_id,experiment_id,controls,observation,created_at) VALUES(?,?,?,?,?,?)',id,req.user.id,d.experimentId,JSON.stringify(d.controls),d.observation,new Date().toISOString());return id});
  if(!result)return res.status(409).json({error:'Notebook limit reached. Delete an older observation before saving another.'});res.status(201).json({id:result});
 }));
 app.delete('/api/labs/notebook/:id',auth,safe(async(req,res)=>{
  const id=z.uuid().parse(req.params.id);await db.run('DELETE FROM lab_observations WHERE id=? AND user_id=?',id,req.user.id);res.json({ok:true});
 }));
 app.post('/api/plans',auth,safe(async(req,res)=>{const d=z.object({title:z.string().trim().min(2).max(120),dueDate:z.iso.date()}).parse(req.body);const id=randomUUID();await db.run('INSERT INTO plans(id,user_id,title,due_date) VALUES(?,?,?,?)',id,req.user.id,d.title,d.dueDate);res.status(201).json({id})}));
 app.patch('/api/plans/:id',auth,safe(async(req,res)=>{const d=z.object({done:z.boolean()}).parse(req.body);await db.run('UPDATE plans SET done=? WHERE id=? AND user_id=?',Number(d.done),req.params.id,req.user.id);res.json({ok:true})}));
 app.get('/api/account/export',auth,safe(async(req,res)=>res.json({profile:profile(req.user),academicEnrollments:await db.all('SELECT * FROM academic_enrollments WHERE user_id=?',req.user.id),workspacePreferences:await db.all('SELECT kind,revision,body FROM workspace_preferences WHERE user_id=?',req.user.id),attempts:await db.all('SELECT * FROM attempts WHERE user_id=?',req.user.id),plans:await db.all('SELECT * FROM plans WHERE user_id=?',req.user.id),labObservations:await db.all('SELECT * FROM lab_observations WHERE user_id=?',req.user.id),studentStudio:await exportStudio(db,req.user.id),writing:await exportWriting(db,safety.vault,req.user.id),personalReview:await db.all('SELECT lesson_id,question_id,due_at,mistakes,reviews,origin FROM personal_review WHERE user_id=?',req.user.id),learningPathVisits:await db.all('SELECT lesson_id,opened_at FROM learning_path_visits WHERE user_id=?',req.user.id),learningPathEvidence:await db.all('SELECT lesson_id,kind,score,created_at FROM learning_path_evidence WHERE user_id=?',req.user.id)})));
 app.get('/api/admin/audit',auth,roles('platform_admin'),safe(async(req,res)=>res.json(await db.all('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 100'))));
 app.get('/api/author/drafts',auth,roles('teacher','curriculum_specialist','platform_admin'),safe(async(req,res)=>res.json(await db.all('SELECT * FROM lesson_drafts WHERE author_id=?',req.user.id))));
 app.post('/api/author/drafts',auth,roles('teacher','curriculum_specialist','platform_admin'),safe(async(req,res)=>{const d=z.object({title:z.string().min(3).max(120),components:z.array(z.object({type:z.enum(['text','fraction','circuit','quadratic']),text:z.string().max(5000).optional()})).min(1).max(30)}).parse(req.body);const id=randomUUID();await db.run('INSERT INTO lesson_drafts(id,author_id,title,body) VALUES(?,?,?,?)',id,req.user.id,d.title,JSON.stringify(d.components));await audit(req.user.id,'lesson.draft.created');res.status(201).json({id,status:'draft'})}));
 const tutorLimit=rateLimit({windowMs:60000,limit:12,keyGenerator:req=>req.user.id,standardHeaders:'draft-8',legacyHeaders:false,message:{error:'Please wait a minute before asking more questions.'}}),tutorActive=new Set();
 const tutorInput=z.object({messages:z.array(z.object({role:z.enum(['user','assistant']),content:z.string().trim().min(1).max(4000)}).strict()).min(1).max(TUTOR_LIMITS.historyMessages+1),context:z.object({kind:z.enum(['lesson','lab']),id:z.string().min(1).max(120)}).strict().optional()}).strict();
 // Existing institution code remains available to isolated regression fixtures only.
 if(!exposeLegacySchool){
  app.use(['/api/safety/teacher','/api/safety/assignments','/api/safety/admin/classrooms','/api/pathways/class'],(req,res)=>res.status(404).json({error:'Endpoint not found.'}));
 }
 mountSafetyRoutes(app,db,safety,{auth,safe,roles,tutor});
 mountProgression(app,db,progression,{auth,roles,safe,safety});
 const managed=process.env.NODE_ENV==='production'||!!process.env.DATABASE_URL;
 const classroomSetting=process.env.CLASSROOM_MANAGEMENT_ENABLED;
 const pilotService=process.env.RENDER_EXTERNAL_URL==='https://makers-eduverse.onrender.com';
 const classroomEnabled=teachingEnabled&&!teacherDemo&&safety.vault.available&&
  (managed
   ?!!process.env.DATABASE_URL&&(classroomSetting==='true'||(classroomSetting===undefined&&pilotService))
   :classroomSetting!=='false');
 mountTeaching(app,db,progression,{auth,roles,safe,safety,enabled:teachingEnabled,classroomEnabled});
 mountContentOperations(app,db,operations,{auth,roles,safe,audit});
 mountEducators(app,db,progression,{auth,roles,safe,audit,subjects,enabled:teachingEnabled,canExport:()=>operations.flag('educator_word_export')});
 mountPersonalReview(app,personalReview,{auth,safe});
 mountExamPractice(app,{auth,roles,safe});
 mountAcademicWorkspace(app,db,progression,{auth,roles,safe,safety,audit,subjects,classroomEnabled});
 mountEducationalSearch(app,db,progression,{auth,safe,subjects});
 mountStudio(app,db,progression,{auth,safe,roles});
 app.post('/api/tutor',auth,tutorLimit,safe(async(req,res)=>{
  const data=tutorInput.parse(req.body),messages=data.messages;
  if(messages.length%2!==1||messages.some((m,i)=>m.role!==(i%2?'assistant':'user'))||messages.at(-1).content.length>TUTOR_LIMITS.questionChars||messages.reduce((n,m)=>n+m.content.length,0)>TUTOR_LIMITS.conversationChars)return res.status(400).json({error:'Use alternating questions and replies, ending with a question of at most 1,000 characters.'});
  if(messages.some(m=>containsTutorSecret(m.content)))return res.status(400).json({error:'Remove API keys or secrets from your message.'});
  const context=resolveTutorContext(data.context,sourceDocuments);if(data.context&&!context)return res.status(400).json({error:'The selected learning material was not found.'});
  const disclosure=localSafety(messages.filter(m=>m.role==='user').map(m=>m.content).join('\n'));
  if(disclosure.action==='support'){
   const eligibility=await safety.evaluate(req.user,{provider:tutor.simulated?'simulation':'external'});let incidentId;
   try{incidentId=await safety.incident(req.user,{...disclosure,detail:messages.at(-1).content,source:'local_safety_signal'})}catch(error){if(!(error instanceof SafetyError))throw error}
   return res.json({...approvedFallback(disclosure.category,eligibility.mode),incidentSaved:!!incidentId,notice:'Restricted reports do not guarantee immediate human review. No guardian or emergency service is automatically notified.'});
  }
  if(disclosure.action==='redirect')return res.json(approvedFallback(disclosure.category));
  if(!await operations.flag('ai_tutor'))return res.status(503).json({error:'The AI tutor is paused.',code:'feature_paused',fallback:approvedFallback().answer});
  if(!tutor.status().available)return res.status(503).json({error:tutor.status().message,code:tutor.status().code,fallback:approvedFallback().answer});
  const screen=text=>screenPrivacy(text,[req.user.name,req.user.email]);
  const screenedMessages=messages.map(m=>({role:m.role,...screen(m.content)}));
  let material=context?.material;
  if(context?.kind==='lesson'){
   const learning=await progression.lessonState(context.id,req.user.id);
   const alignment=learning.mapping?{indicatorCode:learning.mapping.indicatorCode,standardCode:learning.mapping.standardCode,learningOutcome:learning.mapping.definition,frameworkEdition:learning.mapping.frameworkEdition,cohort:learning.mapping.cohort,page:learning.mapping.page}:null;
   const guidance={objective:learning.objective,classLevel:learning.level,subject:learning.subject,difficulty:learning.pending?'foundations':learning.understanding.mastered?'application':'guided practice',proficiency:learning.understanding.band||'Not yet demonstrated',prerequisites:learning.prerequisites.map(p=>({suggested:p.options.map(o=>o.title),met:p.met})),nextTopic:learning.next?.title||null,sequence:'Platform recommendation unless an applicable official teaching source has been verified.',alignment};
   const base=learning.pending?{instruction:'Explain only the foundation and offer a simple introduction. Guide the learner toward the prerequisite lessons before advanced work.'}:{learningNotes:material};
   material=JSON.stringify({...base,progression:guidance}).slice(0,11000);
  }
  const screenedContext=context&&screen(material);
  if(screenedMessages.some(m=>m.blocked)||screenedContext?.blocked)return res.json(approvedFallback('personal_information'));
  const provider=tutor.simulated?'simulation':'external';let policy;
  try{policy=await safety.assertAccess(req.user,{provider,consume:true,question:true,subject:context?.subject||context?.title||'General learning'})}catch(error){if(error instanceof SafetyError)return res.status(error.status).json({error:error.message,code:error.code,fallback:approvedFallback().answer});throw error}
  if(tutorActive.has(req.user.id))return res.status(409).json({error:'A reply is already being prepared for this account.'});
  tutorActive.add(req.user.id);const controller=new AbortController(),stop=()=>{if(!res.writableEnded)controller.abort()},unwatch=safety.watch(req.user,controller,provider);res.on('close',stop);
  const checkAccess=async()=>{controller.signal.throwIfAborted();if(!await operations.flag('ai_tutor'))throw new SafetyError('feature_paused',503,'The AI tutor is paused.');const session=await db.get('SELECT user_id FROM sessions WHERE token=? AND expires_at>?',req.sessionHash,Date.now());if(!session)throw new SafetyError('session_expired',401,'Please sign in again.');const current=await safety.assertAccess(req.user,{provider});if(current.profileRevision!==policy.profileRevision||current.model!==policy.model)throw new SafetyError('policy_changed',409,'Your learning controls changed. Start a new question.');controller.signal.throwIfAborted()};
  const recordConcern=decision=>safety.incident(req.user,{...decision,detail:messages.at(-1).content,source:'contextual_safety_signal'});
  try{
   const result=await tutor.answer({user:{id:req.user.id,level:req.user.level},messages:screenedMessages.map(({role,text})=>({role,content:text})),context:context?{...context,material:screenedContext.text}:null,policy,checkAccess,recordConcern,screen},controller.signal);
   await checkAccess();
   const screened=screenPrivacy(result.answer,[req.user.name,req.user.email]),decision=localSafety(screened.text,{output:true});
   if(screened.blocked||decision.action!=='continue'){await recordConcern({...decision,category:decision.category==='education'?'unsafe_ai':decision.category});if(!res.destroyed)res.json(approvedFallback());}
   else if(!res.destroyed)res.json({...result,answer:screened.text,privacyRedacted:!!result.privacyRedacted||screened.types.length>0||screenedMessages.some(m=>m.types.length>0)});
  }catch(error){if(!res.destroyed)res.status(error instanceof TutorError||error instanceof SafetyError?error.status:503).json({error:error instanceof TutorError||error instanceof SafetyError?error.message:'The study assistant is temporarily unavailable. Use local learning materials.',code:error instanceof TutorError||error instanceof SafetyError?error.code:'provider_unavailable',fallback:approvedFallback().answer})}finally{unwatch();tutorActive.delete(req.user.id);res.off('close',stop)}
 }));
 app.use('/api',(req,res)=>res.status(404).json({error:'Endpoint not found.'}));
 app.use((err,req,res,next)=>{if(err instanceof SafetyError)return res.status(err.status).json({error:err.message,code:err.code});if(err.type==='entity.too.large')return res.status(413).json({error:'Request is too large.'});if(err instanceof z.ZodError)return res.status(400).json({error:'Please check your input.',details:err.issues.map(i=>({field:i.path.join('.'),message:i.message}))});if(err.type==='entity.parse.failed')return res.status(400).json({error:'Invalid JSON.'});console.error('Makers EduVerse request failed',String(err.code||err.name||'InternalError').replace(/[^A-Za-z0-9_]/g,'').slice(0,40));res.status(500).json({error:'Something went wrong. Please try again.'})});return app;
}
