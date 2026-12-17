import {useEffect,useState} from 'react';
import type {FormEvent} from 'react';
import type {GuidedExercise,Lesson,LessonSummary} from './lessonTypes';
import type {Request} from './Roadmap';
import './teaching-workspace.css';

type User={id:string;role:string};
type Classroom={id:string;name:string};
type Assignment={id:string;lesson_id:string;title:string;due_date:string;kind:'lesson'|'practice'|'writing';instruction:string|null;genre:string|null;follow_up_to:string|null};
type Person={id:string;name:string;level?:string};
type LessonLink=(id:string)=>void;
type Rubric={content:number;organisation:number;evidence:number;language:number};
type Writing={id:string;name?:string;studentId:string;revision:number;draft:string;feedback:{rubric:Rubric;strength:string;nextStep:string}|null};
type Mistake={prompt:string;selected:string;answer:string;explanation:string;learners:number};
type AssignmentDetail={summary?:{assigned:number;attempted:number;mastered:number;mistakes:Mistake[]};writing?:Writing[];exercise?:GuidedExercise;solved?:boolean};
type ReviewData={flags:{id:string;lesson_id:string;kind:string;note:string;status:string}[];published:{lessonId:string;versionId:string;indicator:string;assessmentReviewed:boolean}[];reviewedIndicators:number|null};
const criteria=['content','organisation','evidence','language'] as const;
const labels={content:'Content',organisation:'Organisation',evidence:'Evidence and detail',language:'Language'};

function useResource<T>(path:string|null,request:Request,revision=0){
 const [data,setData]=useState<T|null>(null),[error,setError]=useState('');
 useEffect(()=>{
  setData(null);setError('');
  if(!path)return;
  let current=true;
  request(path).then(value=>{if(current)setData(value)}).catch(reason=>{if(current)setError(reason.message)});
  return ()=>{current=false};
 },[path,request,revision]);
 return {data,error};
}

function useAction(){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
 async function run(action:()=>Promise<unknown>,success:string|(()=>string),after?:()=>void){
  setBusy(true);setError('');setMessage('');
  try{await action();setMessage(typeof success==='string'?success:success());after?.();}
  catch(reason){setError((reason as Error).message);}
  finally{setBusy(false);}
 }
 return {busy,message,error,run};
}

function Feedback({error,message}:{error?:string;message?:string}){
 return <>{error&&<p className="error" role="alert">{error}</p>}{message&&<p role="status">{message}</p>}</>;
}
function Loading({error}:{error:string}){
 return error?<Feedback error={error}/>:<p role="status">Loading workspace…</p>;
}
const formData=(event:FormEvent<HTMLFormElement>)=>{event.preventDefault();return new FormData(event.currentTarget);};

function Setup({request}:{request:Request}){
 const {data,error}=useResource<{teachers:Person[];students:Person[]}>('/teaching/setup',request);
 const action=useAction();
 if(!data)return <Loading error={error}/>;
 return <section className="panel">
  <h2>Classroom setup</h2>
  <p>Choose a verified teacher and the learners approved for this classroom.</p>
  {!data.teachers.length&&<p role="status">No verified teachers yet. Review teacher applications in Administration before creating a classroom.</p>}
  {!data.students.length&&<p role="status">No student accounts are available for enrolment yet.</p>}
  <form className="teaching-form" onSubmit={e=>{
   const f=formData(e);
   void action.run(()=>request('/teaching/classrooms','POST',{name:f.get('name'),school:f.get('school'),teacherId:f.get('teacher'),studentIds:f.getAll('students')}),'Classroom created.');
  }}>
   <label>School<input name="school" required maxLength={100}/></label>
   <label>Classroom name<input name="name" required maxLength={100}/></label>
   <label>Assigned teacher<select name="teacher" required defaultValue=""><option value="" disabled>Choose a teacher</option>{data.teachers.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
   <label>Learners<select name="students" required multiple size={Math.max(2,Math.min(6,data.students.length))}>{data.students.map(s=><option key={s.id} value={s.id}>{s.name} · {s.level}</option>)}</select></label>
   <button className="primary" disabled={action.busy||!data.teachers.length||!data.students.length}>Create classroom</button>
  </form>
  <Feedback error={action.error} message={action.message}/>
 </section>;
}

function AssignmentComposer({room,lessons,request,followUp,onSaved,initialLesson}:{initialLesson?:string;room:Classroom;lessons:LessonSummary[];request:Request;followUp:Assignment|null;onSaved:()=>void}){
 const [lessonId,setLessonId]=useState(followUp?.lesson_id||initialLesson||'');
 const [kind,setKind]=useState<Assignment['kind']>(followUp?'practice':'lesson');
 const {data,error}=useResource<Lesson>(kind==='practice'&&lessonId?'/lessons/'+encodeURIComponent(lessonId):null,request);
 const action=useAction();
 return <section className="panel">
  <h3>{followUp?'Assign a follow-up exercise':'Create an assignment'}</h3>
  <form className="teaching-form" onSubmit={e=>{
   const f=formData(e);
   void action.run(()=>request('/teaching/classrooms/'+room.id+'/assignments','POST',{
    title:f.get('title'),lessonId,dueDate:f.get('due'),kind,instruction:f.get('instruction'),
    ...(kind==='practice'?{exerciseId:f.get('exercise')}:{}),
    ...(kind==='writing'?{genre:f.get('genre')}:{}),
    ...(followUp?{followUpTo:followUp.id}:{})
   }),'Assignment shared with the class.',onSaved);
  }}>
   <label>Assignment title<input name="title" required maxLength={120} defaultValue={followUp?'Follow-up: '+followUp.title.slice(0,105):initialLesson?(lessons.find(lesson=>lesson.id===initialLesson)?.title||'').slice(0,120):''}/></label>
   <label>Lesson<select value={lessonId} onChange={e=>setLessonId(e.target.value)} required><option value="" disabled>Choose a lesson</option>{lessons.map(l=><option key={l.id} value={l.id}>{l.title} · {l.level} · {l.subject}</option>)}</select></label>
   <label>Assignment type<select value={kind} onChange={e=>setKind(e.target.value as Assignment['kind'])}><option value="lesson">Lesson and quiz</option><option value="practice">Guided exercise</option><option value="writing">Writing with feedback</option></select></label>
   {kind==='practice'&&<label>Guided exercise<select key={lessonId} name="exercise" required defaultValue=""><option value="" disabled>Choose an exercise</option>{data?.studyGuide?.exercises.map(e=><option value={e.id} key={e.id}>{e.title}</option>)}</select></label>}
   {kind==='writing'&&<label>Genre<select name="genre"><option value="letter">Letter</option><option value="story">Story</option><option value="literature">Literature response</option></select></label>}
   <label>Due date<input type="date" name="due" required/></label>
   <label>{kind==='writing'?'Writing prompt':'Instructions'}<textarea name="instruction" rows={3} maxLength={1600} required={kind==='writing'}/></label>
   <button className="primary" disabled={action.busy||!lessonId||(kind==='practice'&&!data?.studyGuide?.exercises.length)}>Assign to class</button>
  </form>
  <Feedback error={action.error||error} message={action.message}/>
 </section>;
}

function RubricFeedback({writing}:{writing:Writing}){
 if(!writing.feedback)return <p>Awaiting teacher feedback.</p>;
 const {rubric,strength,nextStep}=writing.feedback;
 return <div className="teaching-feedback"><dl>{criteria.map(item=><div key={item}><dt>{labels[item]}</dt><dd>{rubric[item]} of 4</dd></div>)}</dl>
  <h4>What worked</h4><p className="lesson-text">{strength}</p><h4>What to revise</h4><p className="lesson-text">{nextStep}</p>
 </div>;
}

function ReviewWriting({writing,path,request,onSaved}:{writing:Writing;path:string;request:Request;onSaved:()=>void}){
 const action=useAction();
 return <article className="panel">
  <h4>{writing.name||'Learner'} · Version {writing.revision}</h4>
  <p className="lesson-text">{writing.draft}</p>
  {writing.feedback?<RubricFeedback writing={writing}/>:<form className="teaching-form" onSubmit={e=>{
   const f=formData(e);
   void action.run(()=>request(path+'/writing/'+writing.id+'/feedback','POST',{
    rubric:Object.fromEntries(criteria.map(item=>[item,Number(f.get(item))])),
    strength:f.get('strength'),nextStep:f.get('nextStep')
   }),'Feedback sent.',onSaved);
  }}>
   <p>1 = starting, 2 = developing, 3 = secure, 4 = strong.</p>
   <div className="teaching-rubric">{criteria.map(item=><label key={item}>{labels[item]}<select name={item} defaultValue="" required><option value="" disabled>Rate 1–4</option>{[1,2,3,4].map(n=><option key={n}>{n}</option>)}</select></label>)}</div>
   <label>What worked<textarea name="strength" minLength={3} maxLength={800} required/></label>
   <label>What to revise<textarea name="nextStep" minLength={3} maxLength={1000} required/></label>
   <button className="primary" disabled={action.busy}>Send writing feedback</button>
  </form>}
  <Feedback error={action.error} message={action.message}/>
 </article>;
}

function TeacherAssignment({room,assignment,request,onFollowUp}:{room:Classroom;assignment:Assignment;request:Request;onFollowUp:()=>void}){
 const [revision,setRevision]=useState(0);
 const path='/teaching/classrooms/'+room.id+'/assignments/'+assignment.id;
 const {data,error}=useResource<AssignmentDetail>(path,request,revision);
 if(!data)return <Loading error={error}/>;
 return <>
  {data.summary&&<section className="panel">
   <h3>Assignment results</h3>
   <p>{data.summary.attempted} of {data.summary.assigned} learners attempted · {data.summary.mastered} {assignment.kind==='practice'?'solved the exercise':'met the quiz threshold'}</p>
   {data.summary.mistakes.length>0&&<><h4>Common wrong answers</h4><ul className="teaching-mistakes">{data.summary.mistakes.map((m,i)=><li key={i}>
    <strong>{m.learners} {m.learners===1?'learner':'learners'} chose {m.selected}</strong><p>{m.prompt}</p><p>Correct answer {m.answer}</p><p>{m.explanation}</p>
   </li>)}</ul></>}
   <button className="secondary" onClick={onFollowUp}>Assign follow-up exercise</button>
  </section>}
  {data.writing&&<section><h3>Writing submissions</h3>{!data.writing.length&&<p>No submissions yet.</p>}
   {data.writing.map(entry=><ReviewWriting key={entry.id} writing={entry} path={path} request={request} onSaved={()=>setRevision(n=>n+1)}/>)}
  </section>}
 </>;
}

function ClassroomView({room,lessons,request,initialLesson}:{initialLesson?:string;room:Classroom;lessons:LessonSummary[];request:Request}){
 const [revision,setRevision]=useState(0),[chosen,setChosen]=useState(''),[followUp,setFollowUp]=useState<Assignment|null>(null);
 const {data,error}=useResource<{roster:Person[];assignments:Assignment[]}>('/teaching/classrooms/'+room.id,request,revision);
 const selected=data?.assignments.find(a=>a.id===chosen);
 if(!data)return <Loading error={error}/>;
 return <>
  <section className="panel"><h2>{room.name}</h2><p>{data.roster.length} enrolled learners</p>
   <label>Review assignment<select aria-label="Review assignment" value={chosen} onChange={e=>setChosen(e.target.value)}><option value="">Choose an assignment</option>{data.assignments.map(a=><option key={a.id} value={a.id}>{a.title} · {a.due_date}</option>)}</select></label>
  </section>
  {selected&&<TeacherAssignment key={selected.id} room={room} assignment={selected} request={request} onFollowUp={()=>setFollowUp(selected)}/>}
  <AssignmentComposer key={followUp?.id||'new'} room={room} lessons={lessons} request={request} followUp={followUp} initialLesson={initialLesson} onSaved={()=>{setFollowUp(null);setRevision(n=>n+1)}}/>
 </>;
}
function TeacherDashboard({lessons,request,initialLesson}:{initialLesson?:string;lessons:LessonSummary[];request:Request}){
 const {data,error}=useResource<Classroom[]>('/teaching/classrooms',request);
 const [roomId,setRoomId]=useState('');
 const room=data?.find(c=>c.id===roomId)||data?.[0];
 if(!data)return <Loading error={error}/>;
 return <><section className="panel"><h2>Teacher dashboard</h2>
  {data.length?<label>Classroom<select aria-label="Classroom" value={room?.id||''} onChange={e=>setRoomId(e.target.value)}>{data.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>:<p>An administrator can assign a classroom to your teacher account.</p>}
 </section>{room&&<ClassroomView key={room.id} initialLesson={initialLesson} room={room} lessons={lessons} request={request}/>}</>;
}

function StudentExercise({exercise,path,request,solved}:{exercise:GuidedExercise;path:string;request:Request;solved:boolean}){
 const [result,setResult]=useState<{correct:boolean;answer:string;explanation:string;misstep:string|null}|null>(null);
 const action=useAction();
 return <section className="panel">
  <h3>{exercise.title}</h3>{solved&&<p>You have solved this exercise.</p>}
  <form className="teaching-form" onSubmit={e=>{const f=formData(e);void action.run(async()=>setResult(await request(path+'/practice','POST',{choice:Number(f.get('choice'))})),()=> 'Answer checked.');}}>
   <fieldset><legend>{exercise.prompt}</legend>{exercise.options.map((option,i)=><label className="option" key={i}><input type="radio" name="choice" value={i} required/>{option}</label>)}</fieldset>
   <details><summary>Show a hint</summary><p>{exercise.hint}</p></details>
   <button className="primary" disabled={action.busy}>Check exercise</button>
  </form>
  <Feedback error={action.error}/>
  {result&&<div className="teaching-feedback" role="status"><strong>{result.correct?'Correct.':'Try the exercise again.'}</strong>{!result.correct&&<><p>{result.misstep}</p><p>Correct answer {result.answer}</p></>}<p className="lesson-text">{result.explanation}</p></div>}
 </section>;
}

function StudentAssignment({assignment,request,openLesson}:{assignment:Assignment;request:Request;openLesson:LessonLink}){
 const [refresh,setRefresh]=useState(0);
 const path='/teaching/assignments/'+assignment.id;
 const {data,error}=useResource<AssignmentDetail>(assignment.kind==='lesson'?null:path,request,refresh);
 const action=useAction();
 const latest=data?.writing?.[0];
 return <>
  <section className="panel"><h3>{assignment.title}</h3><p>Due {assignment.due_date}</p>{assignment.genre&&<p>Writing genre {assignment.genre}</p>}
   <p className="lesson-text">{assignment.instruction}</p><button className="secondary" onClick={()=>openLesson(assignment.lesson_id)}>Open linked lesson</button>
  </section>
  {assignment.kind!=='lesson'&&!data&&<Loading error={error}/>}
  {data?.exercise&&<StudentExercise exercise={data.exercise} path={path} request={request} solved={!!data.solved}/>}
  {data?.writing&&<section className="panel">
   <h3>{latest?'Writing history':'Write your response'}</h3>
   {data.writing.map(w=><details key={w.id} open={w.id===latest?.id}><summary>Version {w.revision}</summary><p className="lesson-text">{w.draft}</p><RubricFeedback writing={w}/></details>)}
   {(!latest||latest.feedback)&&<form key={latest?.id||'first'} className="teaching-form" onSubmit={e=>{
    const f=formData(e);
    void action.run(()=>request(path+'/writing','POST',{draft:f.get('draft'),previousRevision:latest?.revision||0}),latest?'Revision submitted.':'Writing submitted.',()=>setRefresh(n=>n+1));
   }}><label>{latest?'Revise your response':'Your response'}<textarea name="draft" rows={9} required maxLength={7500} defaultValue={latest?.draft}/></label>
    <button className="primary" disabled={action.busy}>{latest?'Submit revision':'Submit writing'}</button>
   </form>}
   <Feedback error={action.error} message={action.message}/>
  </section>}
 </>;
}
function StudentAssignments({request,openLesson}:{request:Request;openLesson:LessonLink}){
 const {data,error}=useResource<Assignment[]>('/teaching/assignments',request);
 const [chosen,setChosen]=useState('');
 const selected=data?.find(a=>a.id===chosen)||data?.[0];
 if(!data)return <Loading error={error}/>;
 return <><section className="panel"><h2>Class assignments</h2>
  {data.length?<label>Choose assignment<select aria-label="Choose assignment" value={selected?.id||''} onChange={e=>setChosen(e.target.value)}>{data.map(a=><option key={a.id} value={a.id}>{a.title} · {a.due_date}</option>)}</select></label>:<p>Your teacher’s assignments will appear here.</p>}
 </section>{selected&&<StudentAssignment key={selected.id} assignment={selected} request={request} openLesson={openLesson}/>}</>;
}

function CurriculumReview({user,lessons,request}:{user:User;lessons:LessonSummary[];request:Request}){
 const [revision,setRevision]=useState(0),[mappingId,setMappingId]=useState(''),[flagLessonId,setFlagLessonId]=useState('');
 const {data,error}=useResource<ReviewData>('/teaching/curriculum',request,revision);
 const {data:lesson,error:lessonError}=useResource<Lesson>(mappingId?'/lessons/'+encodeURIComponent(mappingId):null,request);
 const action=useAction(),reviewer=user.role!=='teacher';
 const saved=()=>setRevision(n=>n+1);
 const byId=new Map(lessons.map(l=>[l.id,l]));
 if(!data)return <Loading error={error}/>;
 const mapping=data.published.find(p=>p.lessonId===mappingId);
 return <section className="panel">
  <h2>Curriculum review</h2>
  <p>{data.reviewedIndicators===null?'Flag gaps in lesson depth, year placement or assessment.':data.reviewedIndicators+' distinct published indicators have both a mapped lesson and a reviewed assessment.'}</p>
  <form className="teaching-form" onSubmit={e=>{
   const f=formData(e);void action.run(()=>request('/teaching/curriculum/flags','POST',{lessonId:flagLessonId,kind:f.get('kind'),note:f.get('note')}),'Curriculum flag submitted.',saved);
  }}>
   <label>Lesson to flag<select required value={flagLessonId} onChange={e=>setFlagLessonId(e.target.value)}><option value="" disabled>Select lesson</option>{lessons.map(l=><option key={l.id} value={l.id}>{l.title} · {l.level}</option>)}</select></label>
   {flagLessonId&&<p>{data.published.find(p=>p.lessonId===flagLessonId)?.indicator||'Published indicator mapping pending.'}</p>}
   <label>Issue<select name="kind"><option value="depth">Needs more depth</option><option value="placement">Year placement</option><option value="assessment">Assessment quality</option></select></label>
   <label>Review note<textarea name="note" required minLength={8} maxLength={800}/></label>
   <button className="secondary" disabled={action.busy||!flagLessonId}>Flag lesson</button>
  </form>
  {reviewer&&<section><h3>Review a published indicator assessment</h3>
   {data.published.length===0?<p>Publish an accepted indicator mapping from Curriculum before verifying its assessment.</p>:<form className="teaching-form" onSubmit={e=>{
    const f=formData(e);if(mapping)void action.run(()=>request('/teaching/curriculum/verify','POST',{lessonId:mapping.lessonId,versionId:mapping.versionId,questionId:f.get('question'),note:f.get('note')}),'Assessment verification recorded.',saved);
   }}>
    <label>Published indicator<select value={mappingId} required onChange={e=>setMappingId(e.target.value)}><option value="" disabled>Choose a mapping</option>{data.published.map(p=><option value={p.lessonId} key={p.lessonId}>{p.indicator} · {byId.get(p.lessonId)?.title||p.lessonId}{p.assessmentReviewed?' · Assessment reviewed':''}</option>)}</select></label>
    <label>Assessment question<select name="question" key={mappingId} defaultValue="" required><option value="" disabled>Choose the question reviewed</option>{lesson?.id===mappingId&&lesson.questions.map(q=><option value={q.id} key={q.id}>{q.prompt}</option>)}</select></label>
    <label>How the question checks the indicator<textarea name="note" minLength={8} maxLength={800} required/></label>
    <button className="primary" disabled={action.busy||!mapping||lesson?.id!==mappingId}>Record assessment review</button>
   </form>}
  </section>}
  <Feedback error={action.error||lessonError} message={action.message}/>
  <h3>Lesson flags</h3>
  {data.flags.length===0?<p>No lesson flags yet.</p>:data.flags.map(flag=><article className="teaching-flag" key={flag.id}>
   <h4>{byId.get(flag.lesson_id)?.title||flag.lesson_id} · {flag.kind} · {flag.status}</h4><p className="lesson-text">{flag.note}</p>
   {reviewer&&flag.status==='open'&&<button className="secondary" disabled={action.busy} onClick={()=>void action.run(()=>request('/teaching/curriculum/flags/'+flag.id+'/resolve','POST',{}),'Flag resolved.',saved)}>Resolve flag</button>}
  </article>)}
 </section>;
}

export default function TeachingWorkspace({user,lessons,request,openLesson,classroomAvailable,initialLesson}:{initialLesson?:string;classroomAvailable:boolean;user:User;lessons:LessonSummary[];request:Request;openLesson:LessonLink}){
 return <div className="teaching-workspace">
  {classroomAvailable&&user.role==='student'&&<StudentAssignments request={request} openLesson={openLesson}/>}
  {classroomAvailable&&user.role==='teacher'&&<TeacherDashboard initialLesson={initialLesson} lessons={lessons} request={request}/>}
  {classroomAvailable&&user.role==='platform_admin'&&<Setup request={request}/>}
  {['teacher','curriculum_specialist','platform_admin'].includes(user.role)&&<CurriculumReview user={user} lessons={lessons} request={request}/>}
 </div>;
}
