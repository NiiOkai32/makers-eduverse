import {lessons} from '../../packages/learning/content.mjs';
import {experiments} from '../../packages/learning/labs.mjs';
import {activities} from '../../packages/learning/subject-activities.mjs';
import {studioActivities,studioGlossary,studioProjects} from '../../packages/learning/studio.mjs';

const byId=new Map(lessons.map(item=>[item.id,item]));
const stages={P:['Basic 1','Basic 2','Basic 3','Basic 4','Basic 5','Basic 6'],J:['JHS 1','JHS 2','JHS 3'],S:['SHS 1','SHS 2','SHS 3']};
const unique=items=>[...new Set(items)];
const lessonResult=(kind,id,title,description,lesson,keywords=[])=>({kind,id,title,description,levels:lesson?[lesson.level]:[],keywords,lessonId:lesson?.id});
const safeLink=value=>typeof value==='string'&&value.startsWith('https://');

export function mountEducationalSearch(app,db,progression,{auth,safe,subjects}){
 const aliases=new Map(subjects.flatMap(subject=>subject.lessonIds.map(lessonId=>[lessonId,subject.aliases])));
 const catalogue=[
  ...subjects.map(subject=>({kind:'subject',id:subject.id,title:subject.name,description:subject.category,levels:subject.levels,keywords:subject.aliases})),
  ...lessons.flatMap(lesson=>[
   lessonResult('lesson',lesson.id,lesson.title,lesson.objective,lesson,[lesson.subject,lesson.unit??'',...(aliases.get(lesson.id)??[])]),
   ...(lesson.questions.length?[lessonResult('assessment',lesson.id,lesson.title,'Lesson practice questions',lesson,[lesson.subject,'quiz','revision'])]:[])
  ]),
  ...experiments.map(lab=>({
   kind:'lab',id:lab.id,title:lab.title,description:lab.description,levels:unique(lab.stages.flatMap(stage=>stage==='Primary'?stages.P:stage==='JHS'?stages.J:stage==='SHS'?stages.S:[])),
   keywords:[lab.subject,...lab.keywords,'experiment']
  })),
  ...activities.map(activity=>lessonResult('simulation',activity.id,activity.title,activity.focus,byId.get(activity.lessonId))),
  ...studioActivities.map(activity=>lessonResult('revision',activity.id,activity.title,activity.objective,byId.get(activity.lessonId),['student studio'])),
  ...studioProjects.map(project=>lessonResult('revision',project.id,project.title,project.objective,byId.get(project.lessonId),['student studio','project'])),
  ...studioGlossary.map(entry=>lessonResult('definition',entry.term,entry.term,entry.definition,byId.get(entry.lessonId),['glossary']))
 ];
 const seen=new Set();
 for(const subject of subjects)for(const offering of subject.offerings)for(const document of offering.documents){
  if(safeLink(document.url)&&!seen.has(document.url)){
   catalogue.push({kind:'document',id:document.url,title:document.title,description:'Public curriculum source',levels:offering.levels,keywords:[subject.name],url:document.url});
   seen.add(document.url);
  }
 }
 app.get('/api/search/catalogue',safe(async(_req,res)=>{
  const {mappings}=await progression.catalogue();
  const indicators=Object.entries(mappings).flatMap(([lessonId,mapping])=>{
   const lesson=byId.get(lessonId);
   if(!lesson||!mapping.indicatorCode)return [];
   return [lessonResult('indicator',lessonId,mapping.indicatorCode,mapping.definition||lesson.objective,lesson,[lesson.subject,mapping.standardCode??''])];
  });
  res.json([...catalogue,...indicators]);
 }));
 app.get('/api/search/personal',auth,safe(async(req,res)=>{
  const actor=req.user.id;
  const notes=req.user.role==='student'?await db.all('SELECT id,title,kind,lesson_id FROM studio_entries WHERE user_id=? ORDER BY updated_at DESC LIMIT 200',actor):[];
  const resources=['teacher','teacher_applicant'].includes(req.user.role)?await db.all("SELECT id,title,kind FROM educator_documents WHERE user_id=? AND kind<>'profile' ORDER BY updated_at DESC,id LIMIT 100",actor):[];
  res.json([
   ...notes.map(row=>({kind:'personal',id:row.id,title:row.title,description:'Your '+row.kind,levels:[],keywords:[],lessonId:row.lesson_id??undefined})),
   ...resources.map(row=>({kind:'teaching',id:row.id,title:row.title,description:'Your teaching '+row.kind,levels:[],keywords:[],entryKind:row.kind}))
  ]);
 }));
}
