import {randomUUID,createHash} from 'node:crypto';
import {lessons} from '../../../packages/learning/content.mjs';
import {dataVault} from './crypto.mjs';import {screenPrivacy} from './privacy.mjs';import {MODES,safetyMode,CONSENT_VERSION} from './policy.mjs';
export const PRIVILEGED=['platform_admin','curriculum_specialist','school_admin','teacher','verification_officer','safeguarding_officer','privacy_officer','guardian'];
export class SafetyError extends Error{constructor(code,status,message){super(message);this.code=code;this.status=status}}
export const hash=value=>createHash('sha256').update(value).digest('hex');
export function createSafetyService(db,{env=process.env,clock=()=>Date.now(),vault=dataVault({env,memory:db.memory}),teacherDemo=null}={}){
 const active=new Map();
 const audit=(actor,event)=>db.run('INSERT INTO audit_logs(id,user_id,event,created_at) VALUES(?,?,?,?)',randomUUID(),actor,event,new Date(clock()).toISOString());
 const profile=async user=>{await db.run('INSERT INTO safety_profiles(user_id,assured_level,updated_at) VALUES(?,?,?) ON CONFLICT(user_id) DO NOTHING',user.id,user.level,clock());return db.get('SELECT * FROM safety_profiles WHERE user_id=?',user.id)};
 const requireVault=()=>{if(!vault.available)throw new SafetyError('storage_unavailable',503,'Protected storage is unavailable. Please seek help from a safe adult; do not wait for this platform.');};
 const settings=()=>db.get("SELECT * FROM safety_settings WHERE id='platform'");
 const cancelFor=studentId=>{for(const c of active.get(studentId)||[])c.abort();active.delete(studentId)};
 const cancelAll=()=>{for(const id of active.keys())cancelFor(id)};
 const mfa=async(userId,token)=>{const credential=await db.get('SELECT enabled FROM safety_mfa WHERE user_id=?',userId),session=token&&await db.get('SELECT verified_until FROM safety_mfa_sessions WHERE session_token=? AND user_id=?',token,userId);return {enrolled:credential?.enabled===1,verified:credential?.enabled===1&&session?.verified_until>clock(),until:session?.verified_until||0}};
 const guardianLink=async(guardian,student)=>db.get("SELECT l.* FROM safety_guardian_links l JOIN guardian_verifications v ON v.user_id=l.guardian_id JOIN users u ON u.id=l.guardian_id WHERE l.guardian_id=? AND l.student_id=? AND l.status='verified' AND l.expires_at>? AND v.status='verified' AND v.expires_at>? AND u.role='guardian'",guardian,student,clock(),clock());
 const assertGuardian=async(user,student)=>{if(user.id===student||user.role!=='guardian')throw new SafetyError('guardian_required',403,'Only the independently verified linked guardian can use this control.');const link=await guardianLink(user.id,student);if(!link)throw new SafetyError('guardian_required',403,'A verified guardian relationship is required.');return link};
 const evaluate=async(user,{provider='external',consume=false,subject='General learning',question=false}={})=>{
  const now=clock(),p=await profile(user),mode=safetyMode(p,now),config=await settings();
  const demo=provider==='external'&&teacherDemo?.permits(p,now);
  const base={mode,consentVersion:CONSENT_VERSION,profileRevision:p.revision,assuredLevel:p.assured_level,model:demo?(env.OPENAI_MODEL||'gpt-5-mini'):config.model,dailyMinutes:mode.minutes,usedSeconds:0,teacherDemo:!!demo};
  const denied=(code,message)=>({...base,allowed:false,code,message});
  if(env.NODE_ENV==='production'&&!demo)return denied('production_unavailable','Live AI is available to invited adult teachers during the demo. Local lessons and worked examples remain available.');
  if(!['student'].includes(user.role))return denied('student_required','This account manages learning access. Use a verified learner profile for study chat.');
  if(config.ai_suspended&&!demo)return denied('platform_paused','AI is paused across Makers EduVerse. Local lessons and activities remain available.');
  if(p.assurance!=='verified'||p.assured_until<=now||p.age_band==='unknown')return denied('age_unverified','Age assurance is pending. The most restrictive learning settings apply; use local lessons while a trusted reviewer checks access.');
  if(p.ai_paused)return denied('guardian_paused','AI access is paused or new guardian consent is required. Local learning materials remain available.');
  // No local flag substitutes for approved child data processing or ZDR arrangements.
  if(provider==='external'&&!demo&&p.assured_level.startsWith('Basic '))return denied('primary_unavailable','Live AI for Basic 1-6 remains disabled. Local learning materials remain available.');
  if(provider==='external'&&p.age_band!=='adult')return denied('minor_provider_pending','Live AI for children is awaiting independent provider, privacy and safeguarding approval. Use the local learning materials.');
  let limit=mode.minutes;
  if(p.age_band!=='adult'){
   const links=await db.all("SELECT l.*,v.status AS guardian_status,v.expires_at AS guardian_expires_at,u.role AS guardian_role FROM safety_guardian_links l LEFT JOIN guardian_verifications v ON v.user_id=l.guardian_id LEFT JOIN users u ON u.id=l.guardian_id WHERE l.student_id=? AND l.status='verified'",user.id);
   if(!links.length)return denied('guardian_required','A verified guardian must approve AI learning first.');
   
   for(const l of links){
    if(l.guardian_role!=='guardian'||l.guardian_status!=='verified'||l.expires_at<=now||l.guardian_expires_at<=now)return denied('guardian_expired','Guardian verification needs review before AI can be used.');
    const c=await db.get("SELECT * FROM safety_consents WHERE link_id=? AND scope='ai' ORDER BY created_at DESC LIMIT 1",l.id);
    if(!c||c.decision!=='granted'||c.notice_version!==CONSENT_VERSION||c.profile_revision!==p.revision)return denied('consent_required','Current guardian consent is required for this learning profile.');
    const controls=await db.get('SELECT * FROM safety_controls WHERE link_id=?',l.id);if(!controls?.ai_enabled)return denied('guardian_paused','Your guardian has paused AI learning.');
    limit=Math.min(limit,controls.daily_minutes);
    const date=new Date(now),day=date.getUTCDay(),time=date.getUTCHours()*60+date.getUTCMinutes();
    let schedule;try{schedule=JSON.parse(controls.schedule)}catch{return denied('schedule_invalid','The learning schedule needs guardian review.')}
    const minute=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
    if(!schedule.some(s=>s.days.includes(day)&&time>=minute(s.start)&&time<minute(s.end)))return denied('outside_schedule','This is outside the learning times your guardian selected. Take a break or use a local worked example with a safe adult.');
   }
  }
  const classes=await db.all('SELECT c.ai_enabled FROM safety_classrooms c JOIN safety_enrolments e ON e.classroom_id=c.id WHERE e.student_id=?',user.id);
  if(classes.some(c=>!c.ai_enabled))return denied('classroom_paused','Your teacher has paused classroom AI access.');
  const day=new Date(now).toISOString().slice(0,10);base.dailyMinutes=limit;
  const getUsage=()=>db.get('SELECT * FROM safety_usage WHERE user_id=? AND day=?',user.id,day);
  if(consume){
   const reserved=await db.transaction(async tx=>{
    await tx.run('INSERT INTO safety_usage(user_id,day) VALUES(?,?) ON CONFLICT(user_id,day) DO NOTHING',user.id,day);await tx.run('UPDATE safety_usage SET active_seconds=active_seconds WHERE user_id=? AND day=?',user.id,day);const row=await getUsage();
    if(demo&&question&&row.questions>=20)return false;
    const extra=Math.max(0,Math.ceil((now+30000-Math.max(now,row.active_until))/1000));
    if(row.active_seconds+extra>limit*60)return false;
    const subjects=[...new Set([...JSON.parse(row.subjects),subject])].slice(0,30);
    await tx.run('UPDATE safety_usage SET active_seconds=active_seconds+?,active_until=?,questions=questions+?,subjects=? WHERE user_id=? AND day=?',extra,Math.max(row.active_until,now+30000),question?1:0,JSON.stringify(subjects),user.id,day);return true;
   });if(!reserved)return denied('daily_limit','Your daily AI learning time is finished. Take a break and return another day. Local learning materials remain available.');
  }
  const usage=await getUsage();base.usedSeconds=usage?.active_seconds||0;
  if(!consume&&base.usedSeconds>=limit*60&&usage.active_until<=now)return denied('daily_limit','Your daily AI learning time is finished. Take a break.');
  return {...base,allowed:true,code:'allowed',message:'Approved learning controls are active.',ageBand:p.age_band};
 };
 const assertAccess=async(user,options)=>{const policy=await evaluate(user,options);if(!policy.allowed)throw new SafetyError(policy.code,403,policy.message);return policy};
 const incident=async(user,{category='reported_concern',severity='moderate',source='student_report',detail=''})=>{
  requireVault();const config=await settings(),now=clock(),id=randomUUID();
  // Store only an encrypted, locally redacted excerpt; never a whole conversation.
  const screened=screenPrivacy(detail,[user.name,user.email]);
  await db.run('INSERT INTO safety_incidents(id,student_id,category,severity,source,detail_cipher,created_at,updated_at,retention_until) VALUES(?,?,?,?,?,?,?,?,?)',id,user.id,category,severity,source,vault.encrypt(screened.blocked?'[Encoded or media content not retained]':screened.text.slice(0,2000),'incident:'+id),now,now,now+config.incident_days*86400000);
  await audit(user.id,'safety.incident.created:'+severity);return id;
 };
 const summary=async(studentId,{academicOnly=false}={})=>{
  const u=await db.get('SELECT id,name,level FROM users WHERE id=?',studentId);if(!u)return null;
  const attempts=(await db.all('SELECT lesson_id,score,created_at FROM attempts WHERE user_id=? ORDER BY created_at DESC LIMIT 100',studentId)).map(a=>{
   const lesson=lessons.find(l=>l.id===a.lesson_id);
   return {...a,title:lesson?.title||a.lesson_id,subject:lesson?.subject||'Other learning'};
  });if(academicOnly)return {student:u,attempts};
  const p=await db.get('SELECT * FROM safety_profiles WHERE user_id=?',studentId),usage=await db.all('SELECT day,active_seconds,questions,subjects FROM safety_usage WHERE user_id=? ORDER BY day DESC LIMIT 7',studentId);
  const now=clock();
  const recent=attempts.filter(attempt=>{
   const time=Date.parse(attempt.created_at);
   return time>=now-7*86400000&&time<=now;
  });
  const latest=new Map();
  for(const item of recent)if(!latest.has(item.lesson_id))latest.set(item.lesson_id,item);
  const revisit=[...latest.values()].filter(item=>item.score<80).sort((a,b)=>a.score-b.score)[0];
  const learningWeek={practiceCount:recent.length,topics:latest.size,subjects:[...new Set(recent.map(item=>item.subject))],revisit:revisit?.title??null,capped:recent.length===100};
  return {student:u,mode:safetyMode(p,now),assurance:p?{status:p.assurance,ageBand:p.age_band,assuredLevel:p.assured_level,expiresAt:p.assured_until,revision:p.revision}:null,attempts,learningWeek,usage:usage.map(r=>({...r,subjects:JSON.parse(r.subjects)}))};
 };
 const watch=(user,controller,provider)=>{let running=false;const set=active.get(user.id)||new Set();set.add(controller);active.set(user.id,set);const timer=setInterval(async()=>{if(running)return;running=true;try{if(!(await evaluate(user,{provider})).allowed)controller.abort()}catch{controller.abort()}finally{running=false}},1000);timer.unref();return()=>{clearInterval(timer);set.delete(controller);if(!set.size&&active.get(user.id)===set)active.delete(user.id)}};
 const purge=async actor=>{const config=await settings(),now=clock();return db.transaction(async tx=>{
  const stale=await tx.all('SELECT id FROM safety_incidents WHERE retention_until<? AND legal_hold=0 AND status=?',now,'closed');
  for(const row of stale)await tx.run('DELETE FROM safety_incidents WHERE id=?',row.id);
  await tx.run('DELETE FROM safety_usage WHERE day<?',new Date(now-config.usage_days*86400000).toISOString().slice(0,10));
  await tx.run('DELETE FROM safety_link_invites WHERE expires_at<?',now);
  await tx.run('DELETE FROM safety_mfa_sessions WHERE verified_until<?',now);
  await tx.run('DELETE FROM audit_logs WHERE created_at<?',new Date(now-config.audit_days*86400000).toISOString());
  await audit(actor,'safety.retention.executed');return {closedIncidentsRemoved:stale.length,openCasesRetained:true};
 })};
 return {env,clock,vault,requireVault,profile,settings,audit,mfa,guardianLink,assertGuardian,evaluate,assertAccess,incident,summary,watch,cancelFor,cancelAll,purge};
}
