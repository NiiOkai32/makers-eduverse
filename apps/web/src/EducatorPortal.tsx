import {useEffect,useState} from 'react';
import type {FormEvent} from 'react';
import {BookOpen, CalendarDays, ClipboardList, FlaskConical, FolderOpen, GraduationCap, ShieldCheck} from 'lucide-react';
import type {LessonSummary} from './lessonTypes';
import type {Request} from './Roadmap';
import {downloadFile} from './files';
import ClassroomTools from './ClassroomTools';
import './educators.css';

type User={id:string;name:string;role:string;level:string};
type Subject={id:string;name:string;levels:string[];lessonIds:string[]};
type Kind='plan'|'scheme'|'resource'|'template';
type Document={id?:string;kind:Kind;title:string;content:string;lessonId:string|null;revision?:number};
type Mapping={indicatorCode:string;definition:string;standardCode:string;strand:string;subStrand:string;cohort:string;frameworkEdition:string;sourceURL:string;sourceTitle:string;page:number;exemplar?:string};
type TeachingProfile={subjects:string[];levels:string[];specialisation:string;language:string;preferences:string;professional:string;calendar:string;timetable:string};

const tabs=['Overview','Curriculum explorer','Lesson planner','Scheme of learning','Teaching resources','Classroom tools','Teaching profile'] as const;
type Tab=typeof tabs[number];
const kindFor={'Lesson planner':'plan','Scheme of learning':'scheme','Teaching resources':'resource'} as const;
const years=['Basic 1','Basic 2','Basic 3','Basic 4','Basic 5','Basic 6','JHS 1','JHS 2','JHS 3','SHS 1','SHS 2','SHS 3'];
const labels={plan:'Lesson plan',scheme:'Scheme of learning',resource:'Teaching resource',template:'Lesson plan template'};
const empty=(kind:Kind):Document=>({kind,title:'',content:'',lessonId:null});
const value=(form:FormData,key:string)=>String(form.get(key)||'');
const plain=(doc:Document)=>doc.title+'\nMakers EduVerse\n\n'+doc.content;
const blankProfile:TeachingProfile={subjects:[],levels:[],specialisation:'',language:'',preferences:'',professional:'',calendar:'',timetable:''};

function useLoad<T>(path:string|null,request:Request){
 const [state,setState]=useState<{path:string|null;data:T|null;error:string}>({path:null,data:null,error:''});
 useEffect(()=>{
  if(!path)return;
  let active=true;
  request(path).then(data=>{if(active)setState({path,data,error:''})}).catch(error=>{if(active)setState({path,data:null,error:error.message})});
  return()=>{active=false};
 },[path,request]);
 return state.path===path?state:{data:null,error:''};
}
function Actions({request,navigate,role}:{request:Request;navigate:(page:string)=>void;role:string}){
 const {data,error}=useLoad<{application:{status:string}|null}>('/educators/access',request);
 return <section className="panel educator-status">
  <h2>Educator access</h2>
  {error?<p role="alert">{error}</p>:role==='teacher'?<p>Your teacher account can use verified classroom tools after authenticator verification.</p>:<p>{data?.application?.status==='declined'?'The application was declined. Contact the platform operator about a further review.':data?.application?.status==='revoked'?'Classroom access has been withdrawn. Your private materials remain available.':'Your application is pending independent educator verification. You can prepare private materials now.'}</p>}
  {role==='teacher'&&<div className="educator-actions"><button className="secondary" onClick={()=>navigate('Safety & family')}>Manage authenticator</button><button className="secondary" onClick={()=>navigate('Classroom workspace')}>Open classroom workspace</button></div>}
 </section>;
}
function Filters({level,setLevel,subject,setSubject,subjects}:{level:string;setLevel:(year:string)=>void;subject:string;setSubject:(id:string)=>void;subjects:Subject[]}){
 return <div className="educator-fields">
  <label>Teaching year<select aria-label="Teaching year" value={level} onChange={e=>{setLevel(e.target.value);setSubject('')}}>{years.map(year=><option key={year}>{year}</option>)}</select></label>
  <label>Subject<select aria-label="Subject" value={subject} onChange={e=>setSubject(e.target.value)}><option value="">All subjects</option>{subjects.filter(item=>item.levels.includes(level)).map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
 </div>;
}
function Explorer({lessons,request,openLesson,beginPlan}:{lessons:LessonSummary[];request:Request;openLesson:(id:string)=>void;beginPlan:(id:string)=>void}){
 const [id,select]=useState(''),[query,search]=useState('');
 const shown=lessons.filter(lesson=>(lesson.title+' '+lesson.unit+' '+lesson.subject).toLowerCase().includes(query.toLowerCase()));
 const current=shown.find(lesson=>lesson.id===id);
 const {data,error}=useLoad<{mapping:Mapping|null;prerequisites:{options:{title:string}[]}[]}>(current?'/pathways/lesson/'+encodeURIComponent(id):null,request);
 return <section className="panel educator-editor">
  <h2>Curriculum explorer</h2>
  <label>Search by topic or strand<input type="search" value={query} onChange={e=>search(e.target.value)}/></label>
  <label>Topic<select value={current?.id||''} onChange={e=>select(e.target.value)}><option value="">Choose a topic</option>{shown.map(lesson=><option key={lesson.id} value={lesson.id}>{lesson.title} · {lesson.subject}</option>)}</select></label>
  {!shown.length&&<p>No topics match these filters.</p>}
  {current&&<section className="educator-preview">
   <h3>{current.title}</h3><p>{current.objective}</p>
   {error&&<p role="alert">{error}</p>}
   {data?.mapping?<><dl className="educator-alignment">
    {Object.entries({Strand:data.mapping.strand,'Sub-strand':data.mapping.subStrand,'Content standard':data.mapping.standardCode,'Learning indicator':data.mapping.indicatorCode,Cohort:data.mapping.cohort,Edition:data.mapping.frameworkEdition}).map(([label,description])=><div key={label}><dt>{label}</dt><dd>{description}</dd></div>)}
   </dl><p>{data.mapping.definition}</p>{data.mapping.exemplar&&<p>{data.mapping.exemplar}</p>}<a className="text-link" href={data.mapping.sourceURL} target="_blank" rel="noreferrer">{data.mapping.sourceTitle}, p. {data.mapping.page}</a></>:data&&<p>Published indicator mapping pending for this topic.</p>}
   {!!data?.prerequisites.length&&<p>Preparation topics {data.prerequisites.map(group=>group.options.map(item=>item.title).join(' or ')).join(', ')}</p>}
   <div className="educator-actions"><button className="secondary" onClick={()=>openLesson(id)}>Open shared lesson</button><button className="primary" onClick={()=>beginPlan(id)}>Plan this lesson</button></div>
  </section>}
 </section>;
}

function DocumentEditor({kind,lessons,level,subject,request,documents,initialLesson,initialDocument,onSaved}:{initialDocument?:Document;kind:'plan'|'scheme'|'resource';lessons:LessonSummary[];level:string;subject:string;request:Request;documents:Document[];initialLesson:string;onSaved:(item:Document)=>void}){
 const [doc,edit]=useState<Document>(()=>initialDocument??({...empty(kind),lessonId:initialLesson||null}));
 const [busy,working]=useState(false),[message,notice]=useState(''),[error,fail]=useState(''),[showPrint,setPrint]=useState(false);
 const [topic,pick]=useState(initialLesson);
 useEffect(()=>{const cleanup=()=>setPrint(false);window.addEventListener('afterprint',cleanup);return()=>window.removeEventListener('afterprint',cleanup)},[]);
 const archive=documents.filter(item=>item.kind===kind||kind==='plan'&&item.kind==='template');
 const lessonId=lessons.some(lesson=>lesson.id===topic)?topic:'';
 const act=async(task:()=>Promise<void>)=>{
  working(true);notice('');fail('');
  try{await task()}catch(err){fail((err as Error).message)}finally{working(false)}
 };
 const generate=(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();
  const form=new FormData(event.currentTarget);
  const schedule=value(form,'revisionWeeks');
  if(kind==='scheme'&&schedule&&!/^\d+(\s*,\s*\d+)*$/.test(schedule)){fail('Enter whole week numbers separated by commas.');return}
  if(doc.content&&!window.confirm('Replace the current editor text with a new draft?'))return;
  void act(async()=>{
   const options=kind==='scheme'?{level,subjectId:subject,start:value(form,'start'),term:value(form,'term'),weekCount:Number(form.get('weeks')),revisionWeeks:schedule?schedule.split(',').map(Number):[]}:kind==='resource'?{lessonId,format:value(form,'format'),audience:value(form,'audience')}:{lessonId,term:value(form,'term'),week:Number(form.get('week')),duration:Number(form.get('duration')),materials:value(form,'materials'),approach:value(form,'approach'),needs:value(form,'needs'),...(form.get('template')?{templateId:form.get('template')}:{})};
   const generated=await request('/educators/drafts/'+kind,'POST',options);
   edit(generated);notice('Draft generated. Edit and save it below.');
  });
 };
 const save=(as:Kind)=>{
  void act(async()=>{
   const same=doc.kind===as&&doc.id;
   const body={kind:as,title:doc.title,content:doc.content,lessonId:doc.lessonId,...(same?{revision:doc.revision}:{})};
   const result=await request('/educators/documents'+(same?'/'+doc.id:''),same?'PUT':'POST',body);
   edit(current=>same&&current.id===doc.id&&(current.title!==doc.title||current.content!==doc.content)?{...current,revision:result.revision}:result);
   onSaved(result);notice('Saved to your private teaching library.');
  });
 };
 const lastSaved=documents.find(item=>item.id===doc.id);
 const unsavedEdit=doc.kind==='plan'&&!!doc.id&&lastSaved?.revision===doc.revision&&
  (doc.title!==lastSaved?.title||doc.content!==lastSaved?.content);
 useEffect(()=>{
  if(!unsavedEdit||busy||error||doc.title.trim().length<2||!doc.content.trim())return;
  const timer=window.setTimeout(()=>save('plan'),1500);
  return()=>window.clearTimeout(timer);
 },[doc,unsavedEdit,busy,error]);
 return <section className="panel educator-editor">
  <h2>{labels[kind]}</h2>
  <details open><summary>Generate from the shared curriculum</summary>
   <form onSubmit={generate} className="educator-form">
    {kind!=='scheme'&&<label>Lesson topic<select required value={lessonId} onChange={e=>pick(e.target.value)}><option value="" disabled>Choose a topic</option>{lessons.map(lesson=><option key={lesson.id} value={lesson.id}>{lesson.title}</option>)}</select></label>}
    {kind!=='resource'&&<label>Academic term<input name="term" maxLength={180} placeholder="Term 1"/></label>}
    {kind==='plan'&&<>
     <div className="educator-fields"><label>Teaching week<input type="number" min={1} max={60} name="week" defaultValue={1} required/></label><label>Duration in minutes<input type="number" min={15} max={180} name="duration" defaultValue={40} required/></label></div>
     <label>Teaching materials<input name="materials" maxLength={180}/></label><label>Teaching approach<input name="approach" maxLength={180}/></label><label>Learning accommodations<input name="needs" maxLength={180} placeholder="Describe class needs without learner names"/></label>
     <label>Reusable template<select name="template" defaultValue=""><option value="">Default lesson format</option>{archive.filter(item=>item.kind==='template').map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
    </>}
    {kind==='scheme'&&<>
     {!subject&&<p>Choose a subject above to generate a teaching schedule.</p>}
     <div className="educator-fields"><label>First teaching date<input type="date" name="start" required/></label><label>Weeks in term<input type="number" name="weeks" defaultValue={12} min={1} max={30} required/></label></div>
     <label>Revision, holiday or exam weeks<input name="revisionWeeks" maxLength={110} placeholder="6, 12"/></label>
    </>}
    {kind==='resource'&&<div className="educator-fields"><label>Resource type<select name="format"><option value="worksheet">Worksheet</option><option value="revision">Revision notes</option><option value="activity">Class activity</option><option value="rubric">Rubric</option><option value="vocabulary">Vocabulary</option></select></label><label>Audience<select name="audience"><option value="learner">Learner copy</option><option value="teacher">Teacher copy</option></select></label></div>}
    <button className="primary" disabled={busy||(kind==='scheme'?!subject:!lessonId)}>Generate draft</button>
   </form>
  </details>
  <label>Saved {kind==='plan'?'plans and templates':'documents'}<select value={doc.id||''} onChange={e=>{const chosen=archive.find(item=>item.id===e.target.value);if(chosen&&(!doc.content||window.confirm('Open the saved document and replace the editor text?'))){edit(chosen);notice('');fail('')}}}><option value="">Choose a saved document</option>{archive.map(item=><option key={item.id} value={item.id}>{item.title}{item.kind==='template'?' · Template':''}</option>)}</select></label>
  <form className="educator-form" onSubmit={event=>{event.preventDefault();save(doc.kind)}}>
   <label>Document title<input value={doc.title} onChange={e=>edit({...doc,title:e.target.value})} minLength={2} maxLength={160} required/></label>
   <label>Editable document<textarea value={doc.content} rows={15} maxLength={24000} required onChange={e=>edit({...doc,content:e.target.value})}/></label>
   {doc.kind==='plan'&&doc.id&&<p>{unsavedEdit?'Unsaved changes. Saving after you stop typing.':'Saved plans autosave as you edit.'}</p>}
   <div className="educator-actions">
    <button className="primary" disabled={busy}>Save {doc.kind==='template'?'template':'document'}</button>
    {doc.id&&<button type="button" className="secondary" disabled={busy} onClick={()=>{edit({...doc,id:undefined,revision:undefined,title:(doc.title+' copy').slice(0,160)});notice('Copy ready to edit and save.')}}>Duplicate</button>}
    {kind==='plan'&&doc.kind!=='template'&&<button type="button" className="secondary" disabled={busy||doc.title.trim().length<2||!doc.content.trim()} onClick={()=>save('template')}>Save as template</button>}
    {doc.content&&<button type="button" className="secondary" onClick={()=>{setPrint(true);requestAnimationFrame(()=>window.print())}}>Print / Save PDF</button>}
    {doc.content&&<button type="button" className="secondary" onClick={()=>downloadFile('makers-eduverse-'+doc.kind+'.txt',plain(doc),'text/plain')}>Download editable text</button>}
    {doc.id&&<a className="secondary" href={'/api/educators/documents/'+doc.id+'/word'}>Download saved Word copy</a>}
   </div>
  </form>
  {error&&<p className="error" role="alert">{error}</p>}{message&&<p role="status">{message}</p>}
  {showPrint&&<article className="educator-print"><h1>{doc.title}</h1><p>Makers EduVerse</p><p>{doc.content}</p></article>}
 </section>;
}

function ProfileForm({subjects,request}:{subjects:Subject[];request:Request}){
 const {data,error}=useLoad<TeachingProfile>('/educators/profile',request);
 const [saved,setSaved]=useState(''),[issue,setIssue]=useState(''),[busy,setBusy]=useState(false);
 const keys={specialisation:'Teaching specialisation',language:'Preferred teaching language',preferences:'Teaching preferences',professional:'Optional professional description',calendar:'Academic calendar',timetable:'Teaching timetable'};
 return <section className="panel educator-editor">
  <h2>Teaching profile</h2>
  <p>Use professional information you are comfortable saving. Keep learner names and personal details out of these fields.</p>
  {error?<p role="alert">{error}</p>:<form className="educator-form" key={data?'saved':'new'} onSubmit={async event=>{
   event.preventDefault();const form=new FormData(event.currentTarget);setBusy(true);setIssue('');setSaved('');
   try{await request('/educators/profile','PUT',{subjects:form.getAll('subjects'),levels:form.getAll('levels'),...Object.fromEntries(Object.keys(keys).map(key=>[key,value(form,key)]))});setSaved('Teaching profile saved.')}
   catch(err){setIssue((err as Error).message)}finally{setBusy(false)}
  }}>
   <div className="educator-fields"><label>Teaching subjects<select name="subjects" multiple size={5} defaultValue={(data||blankProfile).subjects}>{subjects.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label>Educational levels<select name="levels" multiple size={5} defaultValue={(data||blankProfile).levels}>{years.map(item=><option key={item}>{item}</option>)}</select></label></div>
   {Object.entries(keys).map(([key,label])=><label key={key}>{label}{key==='timetable'?<textarea name={key} maxLength={1000} defaultValue={data?.timetable}/>:<input name={key} maxLength={180} defaultValue={data?.[key as keyof typeof keys]}/>}</label>)}
   <button className="primary" disabled={busy}>Save teaching profile</button>{issue&&<p className="error" role="alert">{issue}</p>}{saved&&<p role="status">{saved}</p>}
  </form>}
 </section>;
}

export function EducatorReview({user,request,navigate}:{user:User;request:Request;navigate:(page:string)=>void}){
 const [queue,setQueue]=useState<{user_id:string;name:string;status:string;revision:number}[]>([]);
 const [notice,setNotice]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const load=()=>request('/educators/applications').then(setQueue).catch(e=>setError(e.message));
 useEffect(()=>{void load()},[request]);
 return <section className="panel educator-editor">
  <h2>Review educator applications</h2>
  <p>Verify adult educator status independently before recording a decision. Record the verification method and keep identity documents outside Makers EduVerse.</p>
  <div className="educator-actions"><button className="secondary" onClick={()=>navigate('Safety & family')}>Manage authenticator</button><button className="secondary" onClick={()=>navigate('Curriculum')}>Review curriculum</button>{user.role==='platform_admin'&&<button className="secondary" onClick={()=>navigate('Classroom workspace')}>Classroom setup</button>}</div>
  {!error&&!queue.length&&<p>No applications awaiting a decision.</p>}
  {queue.map(item=><form className="educator-form educator-preview" key={item.user_id+item.revision} onSubmit={async event=>{
   event.preventDefault();const form=new FormData(event.currentTarget);setBusy(true);setError('');setNotice('');
   try{const result=await request('/educators/applications/'+item.user_id,'PATCH',{revision:item.revision,method:form.get('method'),checked:form.get('confirmed')==='on'});setNotice('Application '+result.status+'.');await load()}
   catch(reason){setError((reason as Error).message)}finally{setBusy(false)}
  }}>
   <h3>{item.name} · {item.status}</h3>
   <label>Decision method<select name="method" required defaultValue=""><option value="" disabled>Choose a decision</option>{item.status==='pending'?<><option value="professional_reference">Verified with a professional reference</option><option value="professional_register">Verified against a professional register</option><option value="insufficient_evidence">Decline for insufficient evidence</option></>:<option value="access_revoked">Revoke classroom access</option>}</select></label>
   <label className="checkbox"><input type="checkbox" name="confirmed" required/>I independently checked the evidence for this decision.</label>
   <button className="primary" disabled={busy}>Record decision</button>
  </form>)}
  {error&&<p className="error" role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
 </section>;
}

export default function EducatorPortal({user,request,lessons,subjects,navigate,openLesson,initialDocumentId,initialDocumentKind,initialTab='Overview'}:{initialDocumentId?:string;initialDocumentKind?:string;initialTab?:Tab;user:User;request:Request;lessons:LessonSummary[];subjects:Subject[];navigate:(page:string)=>void;openLesson:(id:string)=>void}){
 const [tab,setTab]=useState<Tab>(initialDocumentKind==='scheme'?'Scheme of learning':initialDocumentKind==='resource'?'Teaching resources':initialDocumentId?'Lesson planner':initialTab),[level,setLevel]=useState(user.level),[subject,setSubject]=useState(''),[topic,setTopic]=useState(''),[changed,update]=useState<Document[]>([]);
 const {data,error}=useLoad<Document[]>('/educators/documents',request);
 const documents=[...changed,...(data||[]).filter(item=>!changed.some(saved=>item.id===saved.id))];
 const searchDocument=documents.find(item=>item.id===initialDocumentId);
 const visible=lessons.filter(lesson=>lesson.level===level&&(!subject||subjects.find(item=>item.id===subject)?.lessonIds.includes(lesson.id)));
 const planning=tab==='Lesson planner'||tab==='Scheme of learning'||tab==='Teaching resources';
 return <div className="educator-portal">
  <nav className="educator-nav" aria-label="Educator workspace">{tabs.map(item=><button key={item} className={item===tab?'primary':'secondary'} aria-current={item===tab?'page':undefined} onClick={()=>{setTopic('');setTab(item)}}>{item}</button>)}</nav>
  {tab==='Overview'&&<>
   <section className="panel educator-welcome"><GraduationCap aria-hidden="true"/><div><h2>Welcome, {user.name}</h2><p>Prepare lessons, explore curriculum and teach with the shared Makers EduVerse catalogue.</p><button className="primary" onClick={()=>setTab('Lesson planner')}>Open lesson planner</button></div></section>
   <div className="educator-cards">
    <button className="panel" onClick={()=>setTab('Lesson planner')}><ClipboardList aria-hidden="true"/><strong>Lesson plans</strong><span>{documents.filter(d=>d.kind==='plan').length} saved</span></button>
    <button className="panel" onClick={()=>setTab('Scheme of learning')}><CalendarDays aria-hidden="true"/><strong>Schemes of learning</strong><span>{documents.filter(d=>d.kind==='scheme').length} saved</span></button>
    <button className="panel" onClick={()=>setTab('Teaching resources')}><FolderOpen aria-hidden="true"/><strong>Teaching resources</strong><span>{documents.filter(d=>d.kind==='resource').length} saved</span></button>
    <button className="panel" onClick={()=>setTab('Curriculum explorer')}><BookOpen aria-hidden="true"/><strong>Curriculum explorer</strong><span>Shared learning indicators</span></button>
    <button className="panel" onClick={()=>navigate('Virtual labs')}><FlaskConical aria-hidden="true"/><strong>Virtual laboratories</strong><span>Shared simulations</span></button>
    <button className="panel" onClick={()=>navigate('Safety & family')}><ShieldCheck aria-hidden="true"/><strong>Safety & family</strong><span>Account and privacy controls</span></button>
   </div>
   <Actions role={user.role} request={request} navigate={navigate}/>
  </>}
  {error&&<p className="error" role="alert">{error}</p>}
  {tab==='Teaching profile'&&<ProfileForm subjects={subjects} request={request}/>}
  {tab==='Classroom tools'&&<ClassroomTools request={request} lessons={lessons}/>}
  {(planning||tab==='Curriculum explorer')&&<Filters level={level} setLevel={setLevel} subject={subject} setSubject={setSubject} subjects={subjects}/>}
  {tab==='Curriculum explorer'&&<Explorer lessons={visible} request={request} openLesson={openLesson} beginPlan={id=>{setTopic(id);setTab('Lesson planner')}}/>}
  {planning&&<DocumentEditor key={tab+':'+topic+':'+(searchDocument?.id||'')} initialDocument={searchDocument&&(searchDocument.kind===kindFor[tab]||tab==='Lesson planner'&&searchDocument.kind==='template')?searchDocument:undefined} kind={kindFor[tab]} lessons={visible} level={level} subject={subject} request={request} documents={documents} initialLesson={topic} onSaved={item=>update(existing=>[item,...existing.filter(doc=>doc.id!==item.id)])}/>}
 </div>;
}
