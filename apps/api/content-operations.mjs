import {randomUUID} from 'node:crypto';
import rateLimit from 'express-rate-limit';
import {z} from 'zod';
import {lessons} from '../../packages/learning/content.mjs';
import {experiments} from '../../packages/learning/labs.mjs';
import {screenPrivacy} from './safety/privacy.mjs';

const catalog=new Map(lessons.map(item=>[item.id,item]));
const labs=new Set(experiments.map(item=>item.id));
const flags=['ai_tutor','educator_word_export'];
const category=z.enum(['incorrect_answer','incorrect_explanation','spelling','missing_content','incorrect_diagram','broken_simulation','inappropriate_material','outdated_information','accessibility','technical']);
const state=z.enum(['open','in_review','resolved','dismissed']);
const severity=z.enum(['unrated','low','medium','high']);
const revision=z.number().int().positive();
const note=z.string().trim().max(600);
const title=z.string().trim().min(3).max(120);
const id=z.uuid();
const authorRoles=['teacher','curriculum_specialist','platform_admin'];
const staffRoles=['curriculum_specialist','platform_admin'];
const flow={draft:['pending_verification'],pending_verification:['under_review','corrections_required'],under_review:['corrections_required','approved'],corrections_required:['pending_verification'],approved:['published','archived'],published:['archived'],archived:['published']};
const now=()=>new Date().toISOString();
const changed=result=>Number(result.changes??result.rowCount)===1;
const strip=row=>({...row,body:JSON.parse(row.body)});
const recordDraft=(tx,draftId,revision,actor,status,note,title,body)=>tx.run(
 'INSERT INTO editorial_events(draft_id,revision,actor_id,status,note,created_at,snapshot) VALUES(?,?,?,?,?,?,?)',
 draftId,revision,actor,status,note,now(),JSON.stringify({title,body}));

function staffNote(value){
 const screened=screenPrivacy(value);
 return screened.blocked?'':screened.text;
}

export function createContentOperations(db,enabled){
 async function flag(key){
  if(!enabled)return true;
  return Number((await db.get('SELECT enabled FROM platform_feature_flags WHERE flag=?',key))?.enabled??1)===1;
 }
 async function published(lessonId){
  if(!enabled)return [];
  const prefix=('{"lessonId":'+JSON.stringify(lessonId)+',').replace(/[!%_]/g,'!$&');
  const rows=await db.all("SELECT id,title,body FROM lesson_drafts WHERE status='published' AND body LIKE ? ESCAPE '!' ORDER BY id",prefix+'%');
  return rows.map(strip).filter(row=>row.body.lessonId===lessonId).map(({id,title,body})=>({id,title,text:body.components.map(item=>item.text).join('\n\n')}));
 }
 return {enabled,flag,published};
}

export function mountContentOperations(app,db,ops,{auth,roles,safe,audit}){
 app.get('/api/content/status',(_req,res)=>res.json({enabled:ops.enabled}));
 if(!ops.enabled)return;
 const staff=roles(...staffRoles),author=roles(...authorRoles),admin=roles('platform_admin');
 const reportLimit=rateLimit({windowMs:60000,limit:8,keyGenerator:req=>req.user.id,standardHeaders:'draft-8',legacyHeaders:false,message:{error:'Please wait before submitting another report.'}});
 const conflict=res=>res.status(409).json({error:'This item changed or the requested action is unavailable. Reload the workspace.'});

 app.get('/api/content/overview',auth,admin,safe(async(_req,res)=>{
  const [reports,drafts]=await Promise.all([
   db.all('SELECT status,COUNT(*) AS total FROM educational_reports GROUP BY status'),
   db.all('SELECT status,COUNT(*) AS total FROM lesson_drafts GROUP BY status')
  ]);
  const totals=rows=>Object.fromEntries(rows.map(row=>[row.status,Number(row.total)]));
  res.json({database:'available',reports:totals(reports),drafts:totals(drafts)});
 }));

 app.post('/api/content/reports',auth,roles('student',...authorRoles),reportLimit,safe(async(req,res)=>{
  const data=z.object({kind:z.enum(['lesson','question','lab']),target:z.string().max(120),question:z.string().max(120).optional(),category}).strict().parse(req.body);
  const lesson=catalog.get(data.target);
  const valid=data.kind==='lab'?labs.has(data.target):lesson&&(data.kind==='lesson'||lesson.questions?.some(question=>question.id===data.question));
  if(!valid)return res.status(404).json({error:'The educational item could not be found.'});
  const key=randomUUID(),time=now(),target=data.kind==='question'?data.target+'/'+data.question:data.target;
  await db.run('INSERT INTO educational_reports(id,target_kind,target_id,category,created_at,updated_at) VALUES(?,?,?,?,?,?)',key,data.kind,target,data.category,time,time);
  res.status(201).json({id:key});
 }));
 app.get('/api/content/reports',auth,staff,safe(async(req,res)=>{
  const reports=await db.all("SELECT * FROM educational_reports ORDER BY CASE status WHEN 'open' THEN 0 WHEN 'in_review' THEN 1 ELSE 2 END,updated_at DESC LIMIT 100");
  res.json({reports,reviewer:req.user.id});
 }));
 app.get('/api/content/reports/:id/history',auth,staff,safe(async(req,res)=>{
  res.json(await db.all('SELECT * FROM educational_report_events WHERE report_id=? ORDER BY revision DESC LIMIT 100',id.parse(req.params.id)));
 }));
 app.patch('/api/content/reports/:id',auth,staff,safe(async(req,res)=>{
  const key=id.parse(req.params.id),data=z.object({revision,status:state,severity,claim:z.boolean(),resolution:note}).strict().parse(req.body);
  const correction=staffNote(data.resolution);
  if(data.status==='resolved'&&!correction)return res.status(400).json({error:'Describe the educational correction before resolving the report.'});
  const result=await db.transaction(async tx=>{
   const row=await tx.get('SELECT reviewer_id FROM educational_reports WHERE id=?',key);
   if(!row||row.reviewer_id&&row.reviewer_id!==req.user.id&&req.user.role!=='platform_admin')return false;
   const time=now(),reviewer=data.claim?req.user.id:row.reviewer_id;
   const updated=await tx.run('UPDATE educational_reports SET status=?,severity=?,reviewer_id=?,resolution=?,revision=revision+1,updated_at=? WHERE id=? AND revision=?',data.status,data.severity,reviewer,correction,time,key,data.revision);
   if(!changed(updated))return false;
   await tx.run('INSERT INTO educational_report_events VALUES(?,?,?,?,?,?,?)',key,data.revision+1,data.status,data.severity,req.user.id,correction,time);
   return true;
  });
  if(!result)return conflict(res);
  res.json({ok:true});
 }));

 app.get('/api/content/drafts',auth,author,safe(async(req,res)=>{
  const staff=staffRoles.includes(req.user.role);
  const rows=await db.all('SELECT * FROM lesson_drafts WHERE (author_id=? OR ?=1) ORDER BY id DESC LIMIT 100',req.user.id,staff?1:0);
  res.json({drafts:rows.map(strip),actor:req.user.id});
 }));
 app.post('/api/content/drafts',auth,author,safe(async(req,res)=>{
  const data=z.object({lessonId:z.string().max(120),title,text:z.string().trim().min(10).max(5000)}).strict().parse(req.body);
  if(!catalog.has(data.lessonId))return res.status(404).json({error:'Choose an existing lesson.'});
  const key=randomUUID();
  const body={lessonId:data.lessonId,components:[{type:'text',text:data.text}]};
  await db.transaction(async tx=>{
   await tx.run('INSERT INTO lesson_drafts(id,author_id,title,body,status,version) VALUES(?,?,?,?,?,?)',key,req.user.id,data.title,JSON.stringify(body),'draft',1);
   await recordDraft(tx,key,1,req.user.id,'draft','',data.title,body);
  });
  res.status(201).json({id:key});
 }));
 app.get('/api/content/drafts/:id/history',auth,author,safe(async(req,res)=>{
  const key=id.parse(req.params.id),row=await db.get('SELECT author_id FROM lesson_drafts WHERE id=?',key);
  if(!row||row.author_id!==req.user.id&&!staffRoles.includes(req.user.role))return res.sendStatus(404);
  const events=await db.all('SELECT * FROM editorial_events WHERE draft_id=? ORDER BY revision DESC LIMIT 100',key);
  res.json(events.map(event=>({...event,snapshot:JSON.parse(event.snapshot)})));
 }));
 app.patch('/api/content/drafts/:id',auth,author,safe(async(req,res)=>{
  const key=id.parse(req.params.id),data=z.object({revision,title,text:z.string().trim().min(10).max(5000)}).strict().parse(req.body);
  const didEdit=await db.transaction(async tx=>{
   const row=await tx.get('SELECT * FROM lesson_drafts WHERE id=? AND author_id=?',key,req.user.id);
   if(!row||row.version!==data.revision||!['draft','corrections_required'].includes(row.status)||!catalog.has(JSON.parse(row.body).lessonId))return false;
   const body={...JSON.parse(row.body),components:[{type:'text',text:data.text}]};
   if(!changed(await tx.run('UPDATE lesson_drafts SET title=?,body=?,version=version+1 WHERE id=? AND version=?',data.title,JSON.stringify(body),key,data.revision)))return false;
   await recordDraft(tx,key,data.revision+1,req.user.id,row.status,'Edited lesson supplement.',data.title,body);
   return true;
  });
  if(!didEdit)return conflict(res);
  res.json({ok:true});
 }));
 app.post('/api/content/drafts/:id/transition',auth,author,safe(async(req,res)=>{
  const key=id.parse(req.params.id);
  const data=z.object({revision,status:z.enum(['pending_verification','under_review','corrections_required','approved','published','archived']),reason:note,checked:z.boolean().default(false)}).strict().parse(req.body);
  const ok=await db.transaction(async tx=>{
   const row=await tx.get('SELECT * FROM lesson_drafts WHERE id=?',key);
   if(!row||row.version!==data.revision||!flow[row.status]?.includes(data.status)||!catalog.has(JSON.parse(row.body).lessonId))return false;
   if(data.status==='pending_verification'?row.author_id!==req.user.id:!staffRoles.includes(req.user.role)||row.author_id===req.user.id)return false;
   if(['approved','published'].includes(data.status)&&!data.checked)return false;
   if(row.status==='archived'&&!await tx.get("SELECT revision FROM editorial_events WHERE draft_id=? AND status='approved' LIMIT 1",key))return false;
   const reason=staffNote(data.reason);
   if(data.status==='corrections_required'&&!reason)return false;
   if(!changed(await tx.run('UPDATE lesson_drafts SET status=?,version=version+1 WHERE id=? AND version=?',data.status,key,data.revision)))return false;
   await recordDraft(tx,key,data.revision+1,req.user.id,data.status,reason,row.title,JSON.parse(row.body));
   await audit(req.user.id,'editorial.'+data.status);
   return true;
  });
  if(!ok)return conflict(res);
  res.json({ok:true});
 }));

 app.get('/api/content/flags',auth,admin,safe(async(_req,res)=>{
  const rows=await db.all('SELECT * FROM platform_feature_flags');
  res.json(flags.map(flag=>rows.find(row=>row.flag===flag)??{flag,enabled:1,revision:0}));
 }));
 app.get('/api/content/flags/history',auth,admin,safe(async(_req,res)=>{
  res.json(await db.all('SELECT * FROM platform_feature_events ORDER BY created_at DESC LIMIT 100'));
 }));
 app.patch('/api/content/flags/:flag',auth,admin,safe(async(req,res)=>{
  const flag=z.enum(flags).parse(req.params.flag),data=z.object({enabled:z.boolean(),revision:z.number().int().min(0)}).strict().parse(req.body);
  const enabled=Number(data.enabled);
  const updated=await db.transaction(async tx=>{
   const result=data.revision===0?await tx.run('INSERT INTO platform_feature_flags VALUES(?,?,1) ON CONFLICT(flag) DO NOTHING',flag,enabled):
    await tx.run('UPDATE platform_feature_flags SET enabled=?,revision=revision+1 WHERE flag=? AND revision=?',enabled,flag,data.revision);
   if(!changed(result))return false;
   await tx.run('INSERT INTO platform_feature_events VALUES(?,?,?,?,?)',flag,data.revision+1,enabled,req.user.id,now());
   await audit(req.user.id,'feature.'+flag+'.'+(enabled?'enabled':'disabled'));
   return true;
  });
  if(!updated)return conflict(res);
  res.json({ok:true});
 }));
}
