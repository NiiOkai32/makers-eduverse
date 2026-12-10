import {createHash} from 'node:crypto';
import {z} from 'zod';
import {levels} from '../../packages/learning/levels.mjs';
import {studioActivities,studioProjects,studioGlossary,gradeStudio,publicActivity} from '../../packages/learning/studio.mjs';
import {lessonById} from '../../packages/curriculum/pathways.mjs';
import {SafetyError} from './safety/service.mjs';

const subjects=[...new Set([...lessonById.values()].map(l=>l.subject))];
const id=z.uuid(),revision=z.number().int().nonnegative();
const lessonId=z.string().refine(value=>lessonById.has(value),'Unknown catalogue lesson.');
const point=z.tuple([z.number().min(0).max(600),z.number().min(0).max(360)]);
const shape=z.object({kind:z.enum(['ink','line','rectangle','circle','axes']),points:z.array(point).min(2).max(120)}).strict();
const preferences=z.object({
 revision,level:z.enum(levels),subjects:z.array(z.enum(subjects)).max(6),
 goal:z.enum(['Build foundations','Catch up','Study for assessments','Explore a subject','Practise regularly']),
 minutes:z.number().int().min(5).max(120)
}).strict();
const entry=z.object({
 kind:z.enum(['note','highlight','explanation','flashcard','timetable','project','whiteboard']),
 title:z.string().trim().min(1).max(100),lessonId:lessonId.nullable(),revision,
 text:z.string().max(4000),back:z.string().max(2000).optional(),
 day:z.number().int().min(0).max(6).optional(),
 time:z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/).optional(),
 shapes:z.array(shape).max(80).optional()
}).strict().superRefine((value,ctx)=>{
 if(value.shapes!==undefined&&value.kind!=='whiteboard')ctx.addIssue({code:'custom',message:'Drawing geometry belongs to a whiteboard.'});
 if(value.kind==='highlight'&&!value.lessonId)ctx.addIssue({code:'custom',message:'Select a lesson for a highlight.'});
 if(value.kind==='flashcard'&&(!value.text.trim()||!value.back?.trim()))ctx.addIssue({code:'custom',message:'Use a question and an answer for a flashcard.'});
 if(value.kind==='timetable'&&(value.day===undefined||!value.time))ctx.addIssue({code:'custom',message:'Choose a day and time.'});
 if(JSON.stringify(value).length>19000)ctx.addIssue({code:'custom',message:'This page is full. Save this working and start a new page.'});
});
const n=r=>Number(r.changes??r.rowCount);
const unavailable=()=>new SafetyError('studio_missing',404,'Workspace item not found.');
const stale=()=>new SafetyError('studio_changed',409,'This item changed. Reload your workspace before editing it again.');
const now=()=>new Date().toISOString();
const publicEntry=r=>({id:r.id,kind:r.kind,title:r.title,lessonId:r.lesson_id,revision:r.revision,updatedAt:r.updated_at,...JSON.parse(r.body)});
const publicPrefs=r=>r?{...JSON.parse(r.body),revision:r.revision}:null;

export async function exportStudio(db,userId){
 const [prefs,entries,attempts]=await Promise.all([
  db.get('SELECT revision,body FROM studio_preferences WHERE user_id=?',userId),
  db.all('SELECT id,kind,title,lesson_id,revision,updated_at,body FROM studio_entries WHERE user_id=? ORDER BY updated_at DESC',userId),
  db.all('SELECT activity_id,points,max_points,created_at FROM studio_attempts WHERE user_id=? ORDER BY created_at DESC',userId)
 ]);
 return {preferences:publicPrefs(prefs),entries:entries.map(publicEntry),attempts};
}

export function mountStudio(app,db,progression,{auth,safe,roles}){
 const student=roles('student');
 const route=(method,path,...handlers)=>app[method]('/api/studio'+path,...handlers);
 route('get','/catalogue',safe(async(req,res)=>{
  const {mappings}=await progression.catalogue();
  const linked=record=>{
   const lesson=lessonById.get(record.lessonId),mapping=mappings[record.lessonId];
   return {...record,level:lesson?.level??null,subject:lesson?.subject??'Exploration',mapping:mapping?{
    indicatorCode:mapping.indicatorCode,cohort:mapping.cohort,page:mapping.page,sourceURL:mapping.sourceURL
   }:null,alignmentStatus:mapping?'Related lesson has a published mapping. Activity review is pending.':'Activity mapping pending educator review.'};
  };
  res.json({activities:studioActivities.map(a=>linked(publicActivity(a))),projects:studioProjects.map(linked),glossary:studioGlossary});
 }));
 route('get','/workspace',auth,student,safe(async(req,res)=>{
  const [prefRows,rows,bookmarks]=await Promise.all([
   db.get('SELECT body,revision FROM studio_preferences WHERE user_id=?',req.user.id),
   db.all('SELECT id,kind,title,lesson_id,revision,updated_at,body FROM studio_entries WHERE user_id=? ORDER BY updated_at DESC,id LIMIT 201',req.user.id),
   db.all('SELECT lesson_id FROM bookmarks WHERE user_id=?',req.user.id)
  ]);
  res.json({preferences:publicPrefs(prefRows),entries:rows.map(publicEntry),bookmarks:bookmarks.map(b=>b.lesson_id)});
 }));
 route('put','/preferences',auth,student,safe(async(req,res)=>{
  const {revision:rev,...body}=preferences.parse(req.body);
  body.subjects=[...new Set(body.subjects)];
  if(body.subjects.some(name=>![...lessonById.values()].some(l=>l.level===body.level&&l.subject===name)))throw new SafetyError('studio_subject',400,'Choose subjects available for this study year.');
  const r=rev===0
   ?await db.run('INSERT INTO studio_preferences(user_id,body,updated_at) VALUES(?,?,?) ON CONFLICT(user_id) DO NOTHING',req.user.id,JSON.stringify(body),now())
   :await db.run('UPDATE studio_preferences SET body=?,revision=revision+1,updated_at=? WHERE user_id=? AND revision=?',JSON.stringify(body),now(),req.user.id,rev);
  if(n(r)!==1)throw stale();
  res.json({...body,revision:rev+1});
 }));
 route('put','/entries/:id',auth,student,safe(async(req,res)=>{
  const entryId=id.parse(req.params.id),{kind,title,lessonId,revision:rev,...body}=entry.parse(req.body);
  const updatedAt=now(),encoded=JSON.stringify(body);
  await db.transaction(async tx=>{
   if(rev===0){
    // Lock the authenticated owner's profile row to serialize the personal workspace quota.
    await tx.run('UPDATE users SET id=id WHERE id=?',req.user.id);
    const count=await tx.get('SELECT COUNT(*) AS count FROM studio_entries WHERE user_id=?',req.user.id);
    if(Number(count.count)>=200)throw new SafetyError('studio_full',409,'Your workspace holds 200 items. Export or remove an item before adding another.');
    const inserted=await tx.run('INSERT INTO studio_entries(id,user_id,kind,title,lesson_id,body,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING',entryId,req.user.id,kind,title,lessonId,encoded,updatedAt);
    if(n(inserted)!==1)throw stale();
   }else{
    if(!await tx.get('SELECT id FROM studio_entries WHERE id=? AND user_id=?',entryId,req.user.id))throw unavailable();
    const update=await tx.run('UPDATE studio_entries SET kind=?,title=?,lesson_id=?,body=?,revision=revision+1,updated_at=? WHERE id=? AND user_id=? AND revision=?',kind,title,lessonId,encoded,updatedAt,entryId,req.user.id,rev);
    if(n(update)!==1)throw stale();
   }
  });
  res.json({id:entryId,kind,title,lessonId,...body,revision:rev+1,updatedAt});
 }));
 route('delete','/entries/:id',auth,student,safe(async(req,res)=>{
  const entryId=id.parse(req.params.id),{revision:rev}=z.object({revision}).strict().parse(req.body);
  if(!await db.get('SELECT id FROM studio_entries WHERE id=? AND user_id=?',entryId,req.user.id))throw unavailable();
  if(n(await db.run('DELETE FROM studio_entries WHERE id=? AND user_id=? AND revision=?',entryId,req.user.id,rev))!==1)throw stale();
  res.json({ok:true});
 }));
 route('post','/activities/:id',auth,student,safe(async(req,res)=>{
  const activity=studioActivities.find(a=>a.id===req.params.id);
  if(!activity||!activity.items.length)throw unavailable();
  const data=z.object({submissionId:id,answers:z.array(z.string().trim().min(1).max(120)).length(activity.items.length)}).strict().parse(req.body);
  const fingerprint=createHash('sha256').update(JSON.stringify(data.answers)).digest('hex');
  const result=await db.transaction(async tx=>{
   const repeat=row=>{
    if(!row||row.activity_id!==activity.id)throw stale();
    const saved=JSON.parse(row.result);
    if(saved.fingerprint!==fingerprint)throw stale();
    return saved.marked;
   };
   const existing=await tx.get('SELECT activity_id,result FROM studio_attempts WHERE id=? AND user_id=?',data.submissionId,req.user.id);
   if(existing)return repeat(existing);
   if(activity.lessonId)await progression.assertLesson(activity.lessonId,req.user.id);
   await tx.run('UPDATE users SET id=id WHERE id=?',req.user.id);
   const count=await tx.get('SELECT COUNT(*) AS count FROM studio_attempts WHERE user_id=? AND activity_id=?',req.user.id,activity.id);
   if(Number(count.count)>=100)throw new SafetyError('studio_attempt_limit',409,'This practice activity has reached its saved attempt limit. Try a different activity.');
   const marked=gradeStudio(activity,data.answers);
   const insert=await tx.run('INSERT INTO studio_attempts(id,user_id,activity_id,points,max_points,result,created_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING',data.submissionId,req.user.id,activity.id,marked.points,marked.maxPoints,JSON.stringify({fingerprint,marked}),now());
   if(n(insert)!==1)return repeat(await tx.get('SELECT activity_id,result FROM studio_attempts WHERE id=? AND user_id=?',data.submissionId,req.user.id));
   return marked;
  });
  res.json(result);
 }));
 route('get','/profile',auth,student,safe(async(req,res)=>{
  const pref=publicPrefs(await db.get('SELECT body,revision FROM studio_preferences WHERE user_id=?',req.user.id));
  const path=await progression.roadmap(pref?.level||req.user.level,undefined,req.user.id);
  const stats=await db.all('SELECT activity_id,COUNT(*) AS attempts,MAX(points) AS best,MIN(points) AS lowest,MAX(max_points) AS possible FROM studio_attempts WHERE user_id=? GROUP BY activity_id',req.user.id);
  const metrics=stats.map(s=>({id:s.activity_id,attempts:Number(s.attempts),best:Number(s.best),lowest:Number(s.lowest),possible:Number(s.possible)}));
  const concepts=path.lessons.map(l=>({
   id:l.id,title:l.title,subject:l.subject,objective:l.objective,status:l.status,
   evidence:l.understanding.mastered?'Demonstrated understanding':l.understanding.best!==null?'Quiz evidence recorded':'Insufficient roadmap evidence',
   quizBest:l.understanding.best,mistakes:l.understanding.revisit,prerequisites:l.prerequisites,
   practice:studioActivities.filter(a=>a.lessonId===l.id).flatMap(a=>metrics.filter(m=>m.id===a.id))
  }));
  const priorities=path.lessons.filter(l=>!l.pending&&l.status!=='mastered')
   .sort((a,b)=>Number(pref?.subjects.includes(b.subject)??false)-Number(pref?.subjects.includes(a.subject)??false));
  const next=priorities.find(l=>(lessonById.get(l.id).minutes??0)<=(pref?.minutes??120))||priorities[0]||null;
  const milestones=[];
  if(metrics.some(a=>a.best===a.possible))milestones.push({id:'checked-reasoning',title:'Studio practice completed',detail:'All marked steps correct in at least one practice activity.'});
  const history=metrics.some(m=>m.best>m.lowest)?await db.all('SELECT activity_id,points FROM studio_attempts WHERE user_id=? ORDER BY created_at,id',req.user.id):[];
  const earliest=new Map();
  const improved=history.some(attempt=>{
   if(!earliest.has(attempt.activity_id)){earliest.set(attempt.activity_id,attempt.points);return false}
   return attempt.points>earliest.get(attempt.activity_id);
  });
  if(improved)milestones.push({id:'improved',title:'Improved through practice',detail:'A later score improved on your first attempt at the same activity.'});
  if(path.mastered>0)milestones.push({id:'demonstrated',title:'Knowledge demonstrated',detail:path.mastered+' mastered lessons in the selected study year.'});
  res.json({preferences:pref,concepts,milestones,next:next?{id:next.id,title:next.title,subject:next.subject,minutes:lessonById.get(next.id).minutes}:null,level:path.level});
 }));
}
