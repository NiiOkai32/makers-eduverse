import {useEffect,useState} from 'react';
import type {ReactNode} from 'react';
import {ReferenceIcon,ReferenceIllustration} from './ReferenceArtwork';
import type {ReferenceIconName} from './ReferenceArtwork';
import type {LessonSummary} from './lessonTypes';
import type {Subject} from '../../../packages/curriculum/subjects.mjs';

export type WorkspaceKind='student'|'teacher'|'parent';
type Attempt={lesson_id:string;score:number;created_at:string};
type Tool={label:string;description:string;icon:ReferenceIconName;colour:string;destination:string};
type Task={id:string;title:string;detail:string;destination:string};
type Stat={label:string;value:string;detail:string};
type Plan={id:string;title:string;due_date:string;done:number};
type Update={id:string;title:string;kind:string;date:string;page:string};
type TeacherDocument={kind:string;updatedAt:number};
type Assignment={id:string;title:string;due_date:string};
type GuardianChild={student:{id:string;name:string;level:string};attempts:Attempt[];learningWeek:{practiceCount:number;revisit:string|null}};
type Props={
 kind:WorkspaceKind;name?:string;level?:string;userId?:string;next?:LessonSummary;
 lessons:LessonSummary[];subjects:Subject[];attempts:Attempt[];completed:string[];preferredSubjects:string[];
 stage?:ReactNode;walkthrough?:ReactNode;onStart?:()=>void;
 request:(path:string)=>Promise<any>;open:(lesson:LessonSummary)=>void;
 openSubject:(id:string)=>void;navigate:(destination:string)=>void;classroomAvailable:boolean;
};

const blue='#2563eb',green='#098b6e',purple='#8753bc',gold='#c18a24',teal='#287a9d',clay='#c66646';
const teacherTools:Tool[]=[
 {label:'Lesson planner',description:'Create curriculum-aligned plans',icon:'book',colour:blue,destination:'Lesson planner'},
 {label:'Scheme of learning',description:'Plan your academic term',icon:'clock',colour:green,destination:'Scheme of learning'},
 {label:'Teaching slides',description:'Prepare classroom presentations',icon:'screen',colour:purple,destination:'Teaching slides'},
 {label:'Assessment builder',description:'Set lesson and writing assignments',icon:'file',colour:gold,destination:'Assessment builder'},
 {label:'Teaching labs',description:'Interactive demonstrations',icon:'lab',colour:green,destination:'Virtual labs'},
 {label:'Gradebook',description:'Review classroom assignment results',icon:'chart',colour:teal,destination:'Gradebook'}
];
const parentTools:Tool[]=[
 {label:'Learning progress',description:'Review subject performance',icon:'chart',colour:blue,destination:'Family learning'},
 {label:'Study schedule',description:'Plan learning at home',icon:'clock',colour:purple,destination:'Study schedule'},
 {label:'Home learning',description:'Suggested family activities',icon:'book',colour:green,destination:'Home learning'},
 {label:'Safety & consent',description:'Manage account permissions',icon:'check',colour:gold,destination:'Safety & family'}
];
const featured=['mathematics','english','general-science','science','economics','accounting','geography'];
const subjectStyles:Record<string,[ReferenceIconName,string]>={
 mathematics:['math',blue],english:['book',purple],science:['lab',green],'general-science':['lab',green],
 economics:['chart',gold],accounting:['money',teal],geography:['globe',clay],
 french:['chat',purple],history:['clock',gold],'business-management':['money',green],
 'additional-mathematics':['math',blue],computing:['code',purple],ict:['code',purple]
};
const categoryStyles:Record<string,[ReferenceIconName,string]>={Science:['lab',green],Languages:['book',purple],Technology:['code',purple],Business:['money',teal],Humanities:['globe',clay]};
const score=(attempts:Attempt[])=>attempts.length?Math.round(attempts.reduce((sum,item)=>sum+item.score,0)/attempts.length)+'%':'—';
const day=(date:Date)=>date.toISOString().slice(0,10);
const isUpcoming=(date:string)=>date>=day(new Date());
const dateLabel=(date:string)=>new Intl.DateTimeFormat('en-GH',{day:'numeric',month:'short',timeZone:'Africa/Accra'}).format(new Date(date+'T00:00:00Z'));

function useWorkspaceData(kind:WorkspaceKind,userId:string|undefined,request:Props['request'],classroomAvailable:boolean){
 const [data,setData]=useState<{plans:Plan[];updates:Update[];documents:TeacherDocument[]|null;children:GuardianChild[]|null;groups:number|null;assignmentCount:number|null;assignments:Assignment[]}>({plans:[],updates:[],documents:null,children:null,groups:null,assignmentCount:null,assignments:[]});
 useEffect(()=>{
  if(!userId)return;
  let active=true,expiry:number|undefined;
  const load=async()=>{
   if(kind==='student'){
    const [plans,updates]=await Promise.all([request('/plans').catch(()=>[]),request('/workspace/updates').catch(()=>[])]);
    if(active)setData(current=>({...current,plans,updates}));
   }else if(kind==='teacher'){
    const [documents,teaching,profile]=await Promise.all([request('/educators/documents').catch(()=>null),classroomAvailable?request('/teaching/classrooms/overview').catch(()=>null):null,request('/safety/me').catch(()=>null)]);
    if(!active)return;
    setData(current=>({...current,documents,groups:teaching?.groups??null,assignmentCount:teaching?.assignmentCount??null,assignments:teaching?.upcoming??[]}));
    if(profile?.mfa?.verified)expiry=window.setTimeout(()=>setData(current=>({...current,documents:null,groups:null,assignmentCount:null,assignments:[]})),Math.max(0,profile.mfa.until-Date.now()));
   }else{
    const [family,profile]=await Promise.all([request('/safety/guardian').catch(()=>null),request('/safety/me').catch(()=>null)]);
    if(!active)return;
    const verified=profile?.mfa?.verified;
    setData(current=>({...current,children:verified?family?.children??null:null}));
    if(verified)expiry=window.setTimeout(()=>setData(current=>({...current,children:null})),Math.max(0,profile.mfa.until-Date.now()));
   }
  };
  void load();
  return()=>{active=false;window.clearTimeout(expiry)};
 },[kind,userId,request,classroomAvailable]);
 return data;
}

function ReferenceTile({label,description,icon,colour,progress,onOpen}:{label:string;description:string;icon:ReferenceIconName;colour:string;progress?:number;onOpen:()=>void}){
 return <button type="button" className="ref-tile" onClick={onOpen}>
  <span className="ref-tile-icon" style={{color:colour,backgroundColor:colour+'18'}}><ReferenceIcon name={icon}/></span>
  <h3>{label}</h3><p>{description}</p>
  {progress!==undefined&&<><span className="ref-progress" role="progressbar" aria-label={label+' mastery'} aria-valuenow={progress}><span style={{width:progress+'%'}}/></span><p>{progress}% complete</p></>}
 </button>;
}

function WeekChart({dates,unit}:{dates:(string|number)[];unit:string}){
 const now=new Date();
 const start=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()-((now.getUTCDay()+6)%7)));
 const entries=Array.from({length:7},(_,index)=>{
  const date=day(new Date(start.getTime()+index*86400000));
  return {date,count:0};
 });
 dates.forEach(value=>{
  const date=new Date(value);
  if(!Number.isNaN(date.getTime())){
   const entry=entries.find(item=>item.date===day(date));
   if(entry)entry.count++;
  }
 });
 const peak=Math.max(1,...entries.map(item=>item.count));
 return <section className="ref-panel ref-week">
  <h3>Weekly activity</h3><p>{unit} this week</p>
  <div className="ref-chart" role="img" aria-label={entries.map(item=>dateLabel(item.date)+': '+item.count).join(', ')}>
   {entries.map(item=><span key={item.date} title={dateLabel(item.date)+': '+item.count} data-today={item.date===day(now)} style={{height:item.count?Math.max(8,100*item.count/peak)+'%':'2px'}}/>)}
  </div>
  <div className="ref-days" aria-hidden="true">{['M','T','W','T','F','S','S'].map((label,index)=><span key={index}>{label}</span>)}</div>
 </section>;
}

export default function StudyDashboard({kind,name,level,userId,next,lessons,subjects,attempts,completed,preferredSubjects,stage,walkthrough,onStart,request,open,openSubject,navigate,classroomAvailable}:Props){
 const data=useWorkspaceData(kind,userId,request,classroomAvailable);
 const [childId,setChildId]=useState('');
 const child=data.children?.find(item=>item.student.id===childId)??data.children?.[0];
 const signedIn=!!userId;
 const firstName=name?.split(' ')[0];
 const hour=new Date().getUTCHours();
 const greeting=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
 const student=kind==='student';
 const teacher=kind==='teacher';
 const focusTitle=student?'My subjects':teacher?'Teaching tools':'Support your child';
 const title=student?(signedIn?greeting+', '+firstName+'!':'A world of possibility.'):teacher?'Welcome, '+firstName+'!':'Welcome, '+firstName+'!';
 const subtitle=student?(level?level+' · Your learning journey':'Ghana · Basic, JHS and SHS'):teacher?'Your professional teaching workspace':'Your family learning workspace';
 const hero=student?'Keep building your future.':teacher?'Great lessons start here.':'Support every step of learning.';
 const description=student?(next?next.title:'Choose a lesson and make a little progress today.'):teacher?'Plan, teach and assess with confidence.':'Follow progress and encourage understanding at home.';
 const cta=student?'Continue learning':teacher?'Create a lesson plan':'View learning progress';
 const openHero=()=>student?(next?open(next):navigate('My subjects')):navigate(teacher?'Lesson planner':'Family learning');
 const parentResults=child?.attempts??[];
 const stats:Stat[]=student?[
  {label:'Lessons completed',value:signedIn?String(completed.length):'—',detail:'Lessons mastered'},
  {label:'Average mastery',value:score(attempts),detail:'Saved practice scores'},
  {label:'Practice attempts',value:signedIn?String(attempts.length):'—',detail:'Submitted practice'}
 ]:teacher?[
  {label:'Lesson plans',value:data.documents?String(data.documents.filter(item=>item.kind==='plan').length):'—',detail:'Saved plans'},
  {label:'Teaching groups',value:data.groups===null?'—':String(data.groups),detail:'Your classes'},
  {label:'Assessments',value:data.assignmentCount===null?'—':String(data.assignmentCount),detail:'Set for class'}
 ]:[
  {label:'Lessons completed',value:child?String(new Set(parentResults.filter(item=>item.score>=80).map(item=>item.lesson_id)).size):'—',detail:'Recent mastery'},
  {label:'Average mastery',value:score(parentResults),detail:'Practice scores'},
  {label:'Weekly practice',value:child?String(child.learningWeek.practiceCount):'—',detail:'Last seven days'}
 ];
 const subjectOrder=[...preferredSubjects,...featured];
 const lessonMap=new Map(lessons.map(item=>[item.id,item]));
 const availableSubjects=subjects.filter(subject=>subject.lessonIds.some(id=>lessonMap.has(id))).sort((left,right)=>{
  const rank=(id:string)=>subjectOrder.includes(id)?subjectOrder.indexOf(id):subjectOrder.length;
  return rank(left.id)-rank(right.id);
 });
 const subjectTiles=availableSubjects.slice(0,6).map(subject=>{
  const topicIds=subject.lessonIds.filter(id=>lessonMap.has(id));
  const [icon,colour]=subjectStyles[subject.id]??categoryStyles[subject.category]??['book',blue];
  const progress=signedIn?Math.round(100*topicIds.filter(id=>completed.includes(id)).length/topicIds.length):undefined;
  return <ReferenceTile key={subject.id} label={subject.name} description={lessonMap.get(topicIds[0])?.unit||subject.category} icon={icon} colour={colour} progress={progress} onOpen={()=>openSubject(subject.id)}/>;
 });
 const tiles=student?subjectTiles:(teacher?teacherTools:parentTools).map(tool=><ReferenceTile key={tool.label} {...tool} onOpen={()=>navigate(tool.destination)}/>);
 const studentTasks:Task[]=[
  ...data.plans.filter(item=>!item.done&&isUpcoming(item.due_date)).map(item=>({id:item.id,title:item.title,detail:dateLabel(item.due_date),destination:'Study planner'})),
  ...data.updates.filter(item=>item.page!=='Study planner').map(item=>({id:item.id,title:item.title,detail:item.kind+' · '+dateLabel(item.date),destination:item.page}))
 ];
 const teacherTasks=data.assignments.filter(item=>isUpcoming(item.due_date)).map(item=>({id:item.id,title:item.title,detail:dateLabel(item.due_date),destination:'Classroom workspace'}));
 const parentTasks=child?.learningWeek.revisit?[{id:child.student.id,title:child.learningWeek.revisit,detail:'Suggested review',destination:'Family learning'}]:[];
 const tasks=(student?studentTasks:teacher?teacherTasks:parentTasks).slice(0,4);
 const activity=(student?attempts:parentResults).map(item=>item.created_at);
 return <div className="ref-dashboard">
  <h1>{title}</h1><p className="ref-subtitle">{subtitle}</p>
  <section className="ref-hero" aria-label={cta}>
   <div className="ref-hero-copy"><div className="ref-eyebrow">YOUR EDUVERSE</div><h2>{hero}</h2><p>{description}</p>
    <button type="button" className="ref-hero-action" onClick={openHero}>{cta} <span aria-hidden="true">→</span></button>
   </div>
   <ReferenceIllustration/>
  </section>
  <div className="ref-stats" aria-label="Workspace statistics">{stats.map(item=><section className="ref-stat" key={item.label}>
   <small>{item.label}</small><div className="ref-number">{item.value}</div><small>{item.detail}</small>
  </section>)}</div>
  {kind==='parent'&&data.children&&data.children.length>1&&<label className="ref-learner-picker">Choose a learner <select value={child?.student.id??''} onChange={event=>setChildId(event.target.value)}>{data.children.map(item=><option value={item.student.id} key={item.student.id}>{item.student.name} · {item.student.level}</option>)}</select></label>}
  <div className="ref-section"><h2>{focusTitle}</h2><button type="button" className="ref-link" onClick={()=>navigate(student?'My subjects':teacher?'Teaching tools':'Family learning')}>View all <span aria-hidden="true">→</span></button></div>
  <div className="ref-tiles">{tiles}</div>
  <div className="ref-lower">
   <section className="ref-panel"><h3>{teacher?'Upcoming teaching activities':'Upcoming activities'}</h3>
    {tasks.length?tasks.map(task=><div className="ref-task" key={task.id}><span className="ref-dot" aria-hidden="true"/><div><strong>{task.title}</strong><small>{task.detail}</small></div><button type="button" aria-label={'Open '+task.title} onClick={()=>navigate(task.destination)}>Open</button></div>):<p className="ref-empty">{kind==='parent'&&!child?'Open family learning to verify access and view a learner’s summary.':teacher&&data.groups===null?'Open your teaching groups to view available classroom activities.':'No upcoming activities.'}</p>}
   </section>
   <WeekChart dates={teacher?data.documents?.map(item=>item.updatedAt)??[]:activity} unit={teacher?'Teaching documents updated':'Practice submissions'}/>
  </div>
  {stage&&(signedIn?<details className="ref-additional"><summary>Change learning view</summary>{stage}</details>:<div className="ref-additional">{stage}</div>)}
  {walkthrough&&<div className="ref-additional">{walkthrough}</div>}
  {onStart&&<button type="button" className="secondary" onClick={onStart}>Create an account</button>}
 </div>;
}

