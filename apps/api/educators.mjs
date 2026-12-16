import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {levels} from '../../packages/learning/levels.mjs';
import {lessonById,orderedLessons} from '../../packages/curriculum/pathways.mjs';
import {SafetyError} from './safety/service.mjs';
import {teachingDocx} from './educator-docx.mjs';
import {screenPrivacy} from './safety/privacy.mjs';

const id=z.uuid();
const lessonId=z.string().refine(value=>lessonById.has(value),'Choose an existing lesson.');
const title=z.string().trim().min(2).max(160);
const short=z.string().trim().max(180);
const kind=z.enum(['plan','scheme','resource','template']);
const content=z.string().trim().min(1).max(24000);
const documentSchema=z.object({kind,title,content,lessonId:lessonId.nullable().default(null)}).strict();
const selected=z.object({lessonId,term:short.default(''),week:z.number().int().min(1).max(60).default(1),duration:z.number().int().min(15).max(180),materials:short.default(''),approach:short.default(''),needs:short.default(''),templateId:id.optional()}).strict();
const scheme=z.object({level:z.enum(levels),subjectId:z.string().max(100),start:z.iso.date(),term:short,weekCount:z.number().int().min(1).max(30),revisionWeeks:z.array(z.number().int().min(1).max(30)).max(29)}).strict();
const resource=z.object({lessonId,format:z.enum(['worksheet','revision','activity','rubric','vocabulary']),audience:z.enum(['learner','teacher'])}).strict();
const profile=z.object({subjects:z.array(z.string().max(100)).max(20),levels:z.array(z.enum(levels)).max(12),specialisation:short,language:short,preferences:short,professional:short,calendar:short,timetable:z.string().trim().max(1000)}).strict();
const view=row=>({id:row.id,kind:row.kind,title:row.title,revision:row.revision,updatedAt:Number(row.updated_at),...JSON.parse(row.body)});
const fail=(status,error)=>{throw new SafetyError('educator_workspace',status,error)};
const mutations=result=>Number(result.changes??result.rowCount);
const mappingText=m=>m?'Published indicator '+m.indicatorCode+' · '+m.cohort+' · '+m.frameworkEdition:'Published indicator mapping pending';

export async function startEducatorApplication(db,userId){
 await db.run('INSERT INTO educator_applications(user_id,created_at) VALUES(?,?)',userId,Date.now());
}

function planDraft(lesson,options,mapping,graph){
 const prerequisiteIds=[...new Set((graph[lesson.id]||[]).flatMap(group=>group.anyOf))];
 const prior=prerequisiteIds.map(key=>lessonById.get(key)?.title).filter(Boolean).join(', ');
 const vocabulary=Object.keys(lesson.glossary||{}).join(', ');
 const starter=Math.max(3,Math.round(options.duration*.15));
 const practice=Math.max(5,Math.round(options.duration*.30));
 const close=Math.max(3,Math.round(options.duration*.10));
 const main=options.duration-starter-practice-close;
 return [
  ['Lesson identification',lesson.level+' · '+lesson.subject+' · '+(options.term||'Term to confirm')+' · Week '+options.week+' · '+options.duration+' minutes'],
  ['Curriculum alignment',mappingText(mapping)+(mapping?.standardCode?'\nContent standard '+mapping.standardCode:'')+(mapping?.strand?'\nStrand '+mapping.strand+'\nSub-strand '+mapping.subStrand:'')+(mapping?.exemplar?'\nExemplar '+mapping.exemplar:'')+'\nTopic '+(lesson.unit||lesson.title)],
  ['Learning objective',lesson.objective],
  ['Previous knowledge',prior||'Use the starter to check knowledge needed for this objective.'],
  ['Core competency to develop','Ask learners to communicate their reasoning and compare approaches.'],
  ['Materials and vocabulary',(options.materials||'Lesson notes, board and learner workbooks')+'\n'+(vocabulary||'Select terms from the lesson notes.')],
  ['Starter · '+starter+' min','Ask learners to predict or recall one idea needed for '+lesson.title+'. Ask for a reason before demonstrating.'],
  ['Main teaching · '+main+' min',(options.approach||'Model the first worked example and ask learners to explain each decision.')+'\n'+(lesson.workedExamples?.[0]?.problem||lesson.example)],
  ['Guided and independent practice · '+practice+' min','Solve a related example together, then set this independent task.\n'+(lesson.paperTask||lesson.practiceText||lesson.questions[0]?.prompt||lesson.objective)],
  ['Differentiation',(options.needs||'Offer a worked step or visual model as needed. Ask learners ready to extend the task to justify a second approach.')],
  ['Formative check and conclusion · '+close+' min',(lesson.questions[0]?.prompt||'Write a one-sentence explanation of the objective.')+'\nRead responses before selecting the next lesson.'],
  ['Homework','Use the practice questions attached to '+lesson.title+'. Ask learners to explain one answer in their own words.'],
  ['Teacher reflection','Record what learners demonstrated, a misconception to revisit and one adjustment for the next lesson.']
 ].map(([heading,value])=>heading+'\n'+value).join('\n\n');
}

function weekDraft(options,subject,graph,mappings){
 const {level,weekCount,start,term,revisionWeeks}=options;
 const blocked=new Set(revisionWeeks);
 if(revisionWeeks.some(value=>value>weekCount)||blocked.size>=weekCount)fail(400,'Leave at least one teaching week within the selected term.');
 const included=new Set(subject.lessonIds);
 const sequence=orderedLessons(graph).filter(item=>item.level===level&&included.has(item.id));
 if(!sequence.length)fail(400,'No lessons are available for this year and subject.');
 const sequenceIds=new Set(sequence.map(lesson=>lesson.id));
 const perWeek=Math.ceil(sequence.length/(weekCount-blocked.size));
 let cursor=0;
 const rows=Array.from({length:weekCount},(_,index)=>{
  const date=new Date(Date.parse(start)+index*7*86400000).toISOString().slice(0,10);
  const header='Week '+(index+1)+' · '+date;
  if(blocked.has(index+1))return header+'\nRevision, holiday, assessment or catch-up week. Adjust activities to the local calendar.';
  const next=sequence.slice(cursor,cursor+perWeek);
  cursor+=next.length;
  if(!next.length)return header+'\nConsolidate earlier topics or set a formative assessment.';
  return header+'\n'+next.map(lesson=>{
   const outside=(graph[lesson.id]||[]).filter(group=>group.kind==='mandatory'&&!group.anyOf.some(key=>sequenceIds.has(key))).flatMap(group=>group.anyOf.map(key=>lessonById.get(key)?.title)).filter(Boolean);
   return [lesson.title+' · '+mappingText(mappings[lesson.id]),'Objective '+lesson.objective,...(mappings[lesson.id]?.standardCode?['Standard '+mappings[lesson.id].standardCode+' · '+mappings[lesson.id].strand+' / '+mappings[lesson.id].subStrand]:[]),...(outside.length?['Before teaching, check '+outside.join(' / ')+'.']:[]),'Activities and materials Use the shared lesson notes and worked examples.','Assessment '+(lesson.questions[0]?.prompt||'Check the lesson objective.')].join('\n');
  }).join('\n\n');
 });
 return ['Term '+(term||'to confirm')+' · '+level+' · '+subject.name,'Makers EduVerse recommended schedule. Check local teaching dates and official cohort guidance.','Includes '+sequence.length+' catalogue lessons and '+sequence.filter(l=>mappings[l.id]).length+' with an active published mapping.',...rows].join('\n\n');
}

function resourceDraft(lesson,options,mapping){
 const intro=lesson.level+' · '+lesson.subject+'\n'+mappingText(mapping)+'\nObjective '+lesson.objective;
 const questions=lesson.questions.slice(0,8);
 const material={
  worksheet:()=>questions.map((q,i)=>(i+1)+'. '+q.prompt+'\n'+q.options.join(' · ')).join('\n\n'),
  revision:()=>lesson.sections?.slice(0,6).map(s=>s.heading+'\n'+s.text).join('\n\n')||lesson.explanation,
  activity:()=>[lesson.workedExamples?.[0]?.problem||lesson.example,lesson.paperTask||lesson.practiceText,'Record what happened and explain how it relates to the objective.'].filter(Boolean).join('\n\n'),
  rubric:()=>['Accuracy of the main idea','Reasoning and supporting evidence','Organisation and clarity','Use of subject vocabulary'].map(label=>label+' · 1 Starting / 2 Developing / 3 Secure / 4 Strong').join('\n'),
  vocabulary:()=>Object.entries(lesson.glossary||{}).map(([word,definition])=>word+' — '+definition).join('\n')||'Choose three terms from the lesson, write a definition and use each in an example.'
 };
 const key=options.audience==='teacher'&&options.format==='worksheet'?'\n\nTeacher answer key\n'+questions.map((q,i)=>(i+1)+'. '+q.answer+' — '+q.explanation).join('\n'):'';
 return intro+'\n\n'+material[options.format]()+key;
}

export function mountEducators(app,db,progression,{auth,roles,safe,audit,subjects,enabled,canExport=async()=>true}){
 if(!enabled)return;
 const route=(method,path,...handlers)=>app[method]('/api/educators'+path,...handlers);
 const educator=roles('teacher','teacher_applicant');
 const reviewers=roles('verification_officer','platform_admin');
 const enrolmentRoles=['student','teacher_applicant','teacher','guardian_applicant','guardian','platform_admin','verification_officer'];
 route('get','/access',auth,roles(...enrolmentRoles),safe(async(req,res)=>{
  const role=req.user.role;
  const application=role==='teacher'||role==='teacher_applicant'?await db.get('SELECT status,revision FROM educator_applications WHERE user_id=?',req.user.id):null;
  res.json({role,application,canDemonstrate:role==='teacher'});
 }));
 route('get','/applications',auth,reviewers,safe(async(_req,res)=>{
  res.json(await db.all("SELECT a.user_id,a.status,a.revision,a.created_at,u.name FROM educator_applications a JOIN users u ON u.id=a.user_id WHERE a.status IN ('pending','verified') ORDER BY a.created_at LIMIT 100"));
 }));
 route('patch','/applications/:user',auth,reviewers,safe(async(req,res)=>{
  const target=id.parse(req.params.user);
  const decision=z.object({revision:z.number().int().positive(),method:z.enum(['professional_reference','professional_register','insufficient_evidence','access_revoked']),checked:z.literal(true)}).strict().parse(req.body);
  const status={professional_reference:'verified',professional_register:'verified',insufficient_evidence:'declined',access_revoked:'revoked'}[decision.method];
  if(target===req.user.id)fail(403,'Independent educator review is required.');
  await db.transaction(async tx=>{
   const state=status==='revoked'?'verified':'pending';
   const from=status==='revoked'?'teacher':'teacher_applicant';
   const changed=await tx.run('UPDATE educator_applications SET status=?,revision=revision+1,reviewed_at=?,reviewed_by=?,decision_method=? WHERE user_id=? AND revision=? AND status=?',status,Date.now(),req.user.id,decision.method,target,decision.revision,state);
   if(mutations(changed)!==1)fail(409,'The application changed. Reload and check it again.');
   const updated=await tx.run('UPDATE users SET role=? WHERE id=? AND role=?',status==='verified'?'teacher':'teacher_applicant',target,from);
   if(mutations(updated)!==1)fail(409,'The applicant role changed. Reload and check it again.');
   await tx.run('DELETE FROM sessions WHERE user_id=?',target);
   await audit(req.user.id,'educator.application.'+status+':'+target);
  });
  res.json({status});
 }));
 route('get','/documents',auth,educator,safe(async(req,res)=>{
  const rows=await db.all("SELECT * FROM educator_documents WHERE user_id=? AND kind<>'profile' ORDER BY updated_at DESC,id LIMIT 100",req.user.id);
  res.json(rows.map(view));
 }));
 route('get','/documents/:id/word',auth,educator,safe(async(req,res)=>{
  if(!await canExport())return res.status(503).json({error:'Word export is paused.'});
  const row=await db.get("SELECT * FROM educator_documents WHERE id=? AND user_id=? AND kind<>'profile'",id.parse(req.params.id),req.user.id);
  if(!row)fail(404,'Document unavailable.');
  const document=view(row);
  res.attachment('makers-eduverse-'+document.kind+'.docx').send(teachingDocx(document.title,document.content));
 }));
 route('post','/documents',auth,educator,safe(async(req,res)=>{
  const input=documentSchema.parse(req.body);
  if(screenPrivacy(input.content).blocked)fail(400,'Remove credentials or encoded attachments.');
  const key=randomUUID(),updatedAt=Date.now();
  await db.run('INSERT INTO educator_documents(id,user_id,kind,title,body,updated_at) VALUES(?,?,?,?,?,?)',key,req.user.id,input.kind,input.title,JSON.stringify({content:input.content,lessonId:input.lessonId}),updatedAt);
  res.status(201).json({...input,id:key,revision:1,updatedAt});
 }));
 route('put','/documents/:id',auth,educator,safe(async(req,res)=>{
  const key=id.parse(req.params.id),input=documentSchema.extend({revision:z.number().int().positive()}).parse(req.body);
  if(screenPrivacy(input.content).blocked)fail(400,'Remove credentials or encoded attachments.');
  const updatedAt=Date.now();
  const changed=await db.run('UPDATE educator_documents SET title=?,body=?,revision=revision+1,updated_at=? WHERE id=? AND user_id=? AND kind=? AND revision=?',input.title,JSON.stringify({content:input.content,lessonId:input.lessonId}),updatedAt,key,req.user.id,input.kind,input.revision);
  if(mutations(changed)!==1)fail(409,'This document changed or is unavailable. Reload your saved documents.');
  res.json({...input,id:key,revision:input.revision+1,updatedAt});
 }));
 route('delete','/documents/:id',auth,educator,safe(async(req,res)=>{
  const removed=await db.run("DELETE FROM educator_documents WHERE id=? AND user_id=? AND kind<>'profile'",id.parse(req.params.id),req.user.id);
  if(mutations(removed)!==1)fail(404,'Document unavailable.');
  res.json({ok:true});
 }));
 route('get','/profile',auth,educator,safe(async(req,res)=>{
  const row=await db.get("SELECT body FROM educator_documents WHERE user_id=? AND kind='profile'",req.user.id);
  res.json(row?JSON.parse(row.body):null);
 }));
 route('put','/profile',auth,educator,safe(async(req,res)=>{
  const data=profile.parse(req.body);
  if(data.subjects.some(subjectId=>!subjects.some(item=>item.id===subjectId)))fail(400,'Choose subjects from the current catalogue.');
  const body=JSON.stringify(data);
  if(screenPrivacy(body).blocked)fail(400,'Remove credentials or encoded attachments.');
  await db.run("INSERT INTO educator_documents(id,user_id,kind,title,body,updated_at) VALUES(?,?,'profile','Teaching profile',?,?) ON CONFLICT(user_id) WHERE kind='profile' DO UPDATE SET body=excluded.body,revision=educator_documents.revision+1,updated_at=excluded.updated_at",randomUUID(),req.user.id,body,Date.now());
  res.json(data);
 }));
 route('post','/drafts/:kind',auth,educator,safe(async(req,res)=>{
  const type=z.enum(['plan','scheme','resource']).parse(req.params.kind);
  const {graph,mappings}=await progression.catalogue();
  if(type==='scheme'){
   const options=scheme.parse(req.body);
   const subject=subjects.find(item=>item.id===options.subjectId);
   if(!subject)fail(400,'Choose a subject from the current catalogue.');
   return res.json({kind:type,title:subject.name+' scheme of learning',content:weekDraft(options,subject,graph,mappings),lessonId:null});
  }
  const options=type==='plan'?selected.parse(req.body):resource.parse(req.body);
  const lesson=lessonById.get(options.lessonId),mapping=mappings[lesson.id];
  let draft=type==='plan'?planDraft(lesson,options,mapping,graph):resourceDraft(lesson,options,mapping);
  if(type==='plan'&&options.templateId){
   const template=await db.get("SELECT body FROM educator_documents WHERE id=? AND user_id=? AND kind='template'",options.templateId,req.user.id);
   if(!template)fail(404,'Template unavailable.');
   const templateText=JSON.parse(template.body).content;
   draft=templateText.includes('{{draft}}')?templateText.replace('{{draft}}',draft):templateText+'\n\n'+draft;
  }
  res.json({kind:type,title:lesson.title+(type==='plan'?' lesson plan':' '+options.format),content:draft,lessonId:lesson.id});
 }));
}
