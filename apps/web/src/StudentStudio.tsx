import {useEffect,useRef,useState} from 'react';
import type {FormEvent} from 'react';
import {Compass,BookOpen,Pencil,Rocket} from 'lucide-react';
import {levels} from '../../../packages/learning/levels.mjs';
import type {LessonSummary} from './lessonTypes';
import type {Request} from './Roadmap';
import StudyBoard from './StudyBoard';
import type {BoardShape} from './StudyBoard';
import {ActivityModel,speakLocal} from './StudioVisuals';
import {downloadFile} from './files';
import './studio.css';

type Link={lessonId:string|null;level:string|null;subject:string;alignmentStatus:string;mapping:{indicatorCode:string;cohort:string;page:number;sourceURL:string}|null};
type Activity=Link&{id:string;title:string;kind:string;objective:string;visual?:string;story:string;items:{prompt:string;options?:string[]}[];rubric?:string[]};
type Project=Link&{id:string;title:string;objective:string;materials:string;safety:string;steps:string[];reflection:string;rubric:string[]};
type Glossary={term:string;pronunciation:string;definition:string;example:string;lessonId:string};
type Catalogue={activities:Activity[];projects:Project[];glossary:Glossary[]};
type Preferences={revision:number;level:string;subjects:string[];goal:string;minutes:number};
type Kind='note'|'highlight'|'explanation'|'flashcard'|'timetable'|'project'|'whiteboard';
type Entry={id:string;kind:Kind;title:string;lessonId:string|null;text:string;back?:string;day?:number;time?:string;shapes?:BoardShape[];revision:number;updatedAt?:string};
type Workspace={preferences:Preferences|null;entries:Entry[];bookmarks:string[]};
type Profile={level:string;next:{id:string;title:string;subject:string;minutes:number}|null;concepts:{id:string;title:string;subject:string;objective:string;evidence:string;status:string;quizBest:number|null;mistakes:string[];prerequisites:{met:boolean;options:{id:string;title:string}[]}[];practice:{id:string;attempts:number;best:number;possible:number}[]}[];milestones:{id:string;title:string;detail:string}[]};
type Assessment={points:number;maxPoints:number;feedback:{prompt:string;correct:boolean;expected:string;feedback:string;points:number}[];source:string};
const kinds:Record<Kind,string>={note:'Notebook page',highlight:'Lesson highlight',explanation:'Saved explanation',flashcard:'Flashcard',timetable:'Study timetable block',project:'Project journal',whiteboard:'Whiteboard'};
const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const goals=['Build foundations','Catch up','Study for assessments','Explore a subject','Practise regularly'];
const fresh=(kind:Kind='note',lessonId:string|null=null,title=''):Entry=>({id:crypto.randomUUID(),kind,title,lessonId,text:'',revision:0,...(kind==='whiteboard'?{shapes:[]}:kind==='timetable'?{day:1,time:'16:00'}:kind==='flashcard'?{back:''}:{})});
const dateTime=(value:string)=>new Intl.DateTimeFormat('en-GH',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Accra'}).format(new Date(value));
const message=(error:unknown)=>error instanceof Error?error.message:'This action could not be completed.';

function Alignment({link}:{link:Link}){
 return <aside className="studio-alignment">{link.alignmentStatus}{link.mapping&&<> <a href={link.mapping.sourceURL+'#page='+link.mapping.page} target="_blank" rel="noreferrer">{link.mapping.indicatorCode}, page {link.mapping.page}</a> · {link.mapping.cohort}</>}</aside>;
}

export default function StudentStudio({request,lessons,open,user,online,onSignIn,onRoadmap,startingLesson,initialTab,initialEntry}:{initialEntry?:string;request:Request;lessons:LessonSummary[];open:(lesson:LessonSummary)=>void;user:{id:string;level:string;role:string}|null;online:boolean;onSignIn:()=>void;onRoadmap:()=>void;startingLesson?:string;initialTab?:string}){
 const [catalogue,C]=useState<Catalogue|null>(null),[workspace,W]=useState<Workspace|null>(null),[profile,P]=useState<Profile|null>(null),[error,E]=useState(''),[notice,N]=useState('');
 const [tab,T]=useState(startingLesson?'Workspace':initialTab||'Activities'),[current,A]=useState<Activity|null>(null),[edit,D]=useState<Entry|null>(startingLesson?fresh('highlight',startingLesson):null);
 const [query,Q]=useState(''),[year,Y]=useState('all'),[busy,B]=useState(false);
 const learner=user?.role==='student';
 const openedSearchEntry=useRef(false);
 useEffect(()=>{
  if(!initialEntry||!workspace||openedSearchEntry.current)return;
  openedSearchEntry.current=true;
  const item=workspace.entries.find(entry=>entry.id===initialEntry);
  if(item)D(item);
 },[initialEntry,workspace]);
 const load=()=>request('/studio/workspace').then(W);
 useEffect(()=>{
  let live=true;
  request('/studio/catalogue').then(data=>{if(live)C(data)}).catch(e=>{if(live&&online)E(message(e))});
  if(learner&&online)request('/studio/workspace').then(data=>{if(live)W(data)}).catch(e=>{if(live)E(message(e))});
  return()=>{live=false};
 },[online,learner,user?.id,request]);
 useEffect(()=>{
  if(tab!=='Knowledge profile'||!learner||!online)return;
  let live=true;
  request('/studio/profile').then(data=>{if(live)P(data)}).catch(e=>{if(live)E(message(e))});
  return()=>{live=false};
 },[tab,learner,user?.id,online,request]);
 const openLesson=(id:string|null)=>{const lesson=lessons.find(l=>l.id===id);if(lesson)open(lesson)};
 const selectTab=(name:string)=>{T(name);Q('');E('');N('')};
 const withSignIn=(action:()=>void)=>{if(learner)action();else if(!user)onSignIn();else E('Sign in with an individual learner account to save studio work.')};
 const save=async(next:Entry)=>{
  B(true);E('');N('');
  try{
   const {id,updatedAt,...body}=next;
   const saved:Entry=await request('/studio/entries/'+id,'PUT',body);
   W(old=>old?{...old,entries:[saved,...old.entries.filter(e=>e.id!==id)]}:old);
   D(saved);N('Saved to your private workspace.');
  }catch(e){E(message(e))}finally{B(false)}
 };
 const remove=async(target:Entry)=>{
  B(true);E('');N('');
  try{
   await request('/studio/entries/'+target.id,'DELETE',{revision:target.revision});
   W(old=>old?{...old,entries:old.entries.filter(e=>e.id!==target.id)}:old);D(null);N('Removed from your workspace.');
  }catch(e){E(message(e))}finally{B(false)}
 };
 const activities=catalogue?.activities.filter(a=>(year==='all'||a.level===year)&&[a.title,a.subject,a.objective].join(' ').toLowerCase().includes(query.toLowerCase()))||[];
 return <div className="student-studio">
  <section className="studio-hero"><div><Compass size={27}/><h2>Work it out. Make it yours.</h2><p>Explore a model, try a problem, and keep the working that helped you understand.</p></div><button className="primary" onClick={()=>selectTab('Study setup')}>{workspace?.preferences?'Update study preferences':'Set up your learning'}</button></section>
  <nav className="studio-nav" aria-label="Student studio sections">{['Activities','Workspace','Knowledge profile','Projects','Dictionary','Study setup'].map(name=><button key={name} className="secondary" aria-pressed={tab===name} onClick={()=>selectTab(name)}>{name}</button>)}</nav>
  {!online&&<p role="status">You are offline. Previously opened public activities and open drawings can still be used. Connect to mark answers or save work.</p>}
  {error&&<p role="alert" className="studio-error">{error} {tab==='Workspace'&&online&&learner&&<button className="text-link" onClick={()=>void load().then(()=>N('Workspace refreshed. Select the latest saved item before editing.')).catch(e=>E(message(e)))}>Refresh saved items</button>}</p>}
  {notice&&<p role="status" className="studio-notice">{notice}</p>}
  {tab==='Study setup'&&<section className="panel"><h2>Plan your learning</h2><p>Choose what to work on and how much time you want to spend today. Your choices do not change age checks, guardian permission or access limits.</p>{learner&&workspace?
   <StudySetup key={workspace.preferences?.revision||0} initial={workspace.preferences} defaultLevel={user!.level} lessons={lessons} disabled={!online} save={async data=>{
    const saved=await request('/studio/preferences','PUT',data);W({...workspace,preferences:saved});N('Study preferences saved. Try a starting check on the learning roadmap.');T('Knowledge profile');
   }}/>:<button className="primary" onClick={()=>withSignIn(()=>{})} disabled={!!user}>Sign in as a learner to save preferences</button>}
   <button className="text-link" onClick={onRoadmap}>Open the roadmap and starting checks</button></section>}
  {tab==='Activities'&&(current?<ActivityView key={current.id} activity={current} request={request} learner={learner} online={online} onExit={()=>A(null)} onSignIn={()=>withSignIn(()=>{})} onLesson={()=>openLesson(current.lessonId)} saveWork={text=>withSignIn(()=>{D({...fresh(current.kind==='rubric'?'project':'whiteboard',current.lessonId,current.title+' working'),text});selectTab('Workspace')})}/>:<>
   <div className="studio-filters"><label>Find an activity<input type="search" value={query} onChange={e=>Q(e.target.value)}/></label><label>Activity year<select value={year} onChange={e=>Y(e.target.value)}><option value="all">All available years</option>{levels.map(l=><option key={l}>{l}</option>)}</select></label></div>
   <div className="studio-grid">{activities.map(activity=><article className="panel studio-card" key={activity.id}><p className="studio-meta">{activity.subject}{activity.level?' · '+activity.level:''}</p><h3>{activity.title}</h3><p>{activity.objective}</p><button className="text-link" onClick={()=>A(activity)}>Open activity</button></article>)}</div>
   {catalogue&&!activities.length&&<p>No activities match these filters.</p>}{!catalogue&&online&&!error&&<p role="status">Loading activities...</p>}</>)}
  {tab==='Workspace'&&(!learner?<section className="panel"><h2>Your private workspace</h2><button className="primary" onClick={()=>withSignIn(()=>{})}>Sign in as a learner</button></section>:<div className="studio-workspace">
   <section className="panel"><h2>Saved work</h2><p>Save to your account to open it on another authorized device. Keep contact details and passwords out of learning notes.</p>
    <div className="studio-actions"><button className="primary" onClick={()=>D(fresh())}>New workspace item</button><button className="secondary" onClick={()=>D(fresh('whiteboard'))}><Pencil size={16}/>New whiteboard</button></div>
    <label>Find saved work<input type="search" value={query} onChange={e=>Q(e.target.value)}/></label>
    <ul className="studio-saved">{(workspace?.entries||[]).filter(e=>(e.title+' '+kinds[e.kind]).toLowerCase().includes(query.toLowerCase())).map(e=><li key={e.id}><button className="text-link" onClick={()=>D(e)}>{e.title}</button><small>{kinds[e.kind]}{e.kind==='timetable'?' · '+days[e.day??0]+' '+e.time:''}</small></li>)}</ul>
    <details><summary>Bookmarked lessons</summary><ul>{(workspace?.bookmarks||[]).map(id=><li key={id}><button className="text-link" onClick={()=>openLesson(id)}>{lessons.find(l=>l.id===id)?.title||id}</button></li>)}</ul></details>
    <button className="text-link" onClick={onRoadmap}>Open learning progress and roadmap</button>
   </section>
   {edit&&<WorkspaceEditor key={edit.id+':'+edit.revision} entry={edit} lessons={lessons} busy={busy||!online} onSave={save} onRemove={remove} openLesson={openLesson}/>}
  </div>)}
  {tab==='Knowledge profile'&&<section className="panel"><h2>Your learning evidence</h2><p>This profile describes evidence from activities and quizzes. Missing evidence means a concept still needs a check.</p>
   {!learner?<button className="primary" onClick={()=>withSignIn(()=>{})}>Sign in as a learner</button>:!profile?<p role="status">Connect to load your profile.</p>:<>
   <p>Study year: {profile.level}. Studio practice is separate from roadmap mastery and accredited results.</p>
   {profile.next&&<button className="primary" onClick={()=>openLesson(profile.next!.id)}>Suggested lesson: {profile.next.title} ({profile.next.minutes} min)</button>}
   <div className="studio-grid">{profile.concepts.map(c=><article className="studio-card panel" key={c.id}><small>{c.subject}</small><h3>{c.title}</h3><p>{c.objective}</p><strong>{c.evidence}</strong>{c.quizBest!==null&&<p>Best existing quiz: {c.quizBest}%</p>}
    {c.practice.map(m=><p key={m.id}>Studio practice: best {m.best}/{m.possible} over {m.attempts} attempts.</p>)}
    {!!c.mistakes.length&&<details><summary>Ideas to revisit</summary><ul>{c.mistakes.map(m=><li key={m}>{m}</li>)}</ul></details>}
    {c.prerequisites.some(p=>!p.met)&&<details><summary>Review foundations</summary><ul>{c.prerequisites.filter(p=>!p.met).map((p,i)=><li key={i}>{p.options.map(o=>o.title).join(' or ')}</li>)}</ul></details>}
    <button className="text-link" onClick={()=>openLesson(c.id)}>Revisit lesson</button></article>)}</div>
   <h3>Personal milestones</h3>{profile.milestones.length?profile.milestones.map(m=><article className="studio-milestone" key={m.id}><strong>{m.title}</strong><p>{m.detail}</p><button className="text-link" onClick={()=>downloadFile('makers-eduverse-'+m.id+'.txt','Makers EduVerse personal learning record\n'+m.title+'\n'+m.detail+'\nPlatform learning record. It is not an accredited qualification.','text/plain')}>Download milestone record</button></article>):<p>Milestones appear as you collect learning evidence.</p>}
   </>}
  </section>}
  {tab==='Projects'&&<div className="studio-grid">{catalogue?.projects.map(project=><article className="panel" key={project.id}><Rocket size={22}/><h3>{project.title}</h3><p>{project.objective}</p><Alignment link={project}/><p><strong>Materials</strong> {project.materials}</p><p><strong>Safety</strong> {project.safety}</p><ol>{project.steps.map(step=><li key={step}>{step}</li>)}</ol><p>{project.reflection}</p><details><summary>Self-review rubric</summary><ul>{project.rubric.map(r=><li key={r}>{r}</li>)}</ul></details><button className="secondary" onClick={()=>withSignIn(()=>{D(fresh('project',project.lessonId,project.title));selectTab('Workspace')})}>Start project journal</button></article>)}</div>}
  {tab==='Dictionary'&&<section className="panel"><h2>Learning dictionary</h2><p>Original English study definitions. Reviewed Ghanaian-language entries are pending.</p><label>Search definitions<input type="search" value={query} onChange={e=>Q(e.target.value)}/></label><dl className="studio-glossary">{catalogue?.glossary.filter(g=>(g.term+' '+g.definition).toLowerCase().includes(query.toLowerCase())).map(term=><div key={term.term}><dt>{term.term} <small>{term.pronunciation}</small></dt><dd>{term.definition}<p>{term.example}</p><button className="text-link" onClick={()=>openLesson(term.lessonId)}>Open related lesson</button></dd></div>)}</dl></section>}
 </div>;
}

function StudySetup({initial,defaultLevel,lessons,disabled,save}:{initial:Preferences|null;defaultLevel:string;lessons:LessonSummary[];disabled:boolean;save:(data:Preferences)=>Promise<void>}){
 const [level,L]=useState(initial?.level||defaultLevel),[subjects,S]=useState(initial?.subjects||[]),[error,E]=useState(''),[busy,B]=useState(false);
 const available=[...new Set(lessons.filter(l=>l.level===level).map(l=>l.subject))].sort();
 return <form className="studio-form" onSubmit={async e=>{
  e.preventDefault();const f=new FormData(e.currentTarget);B(true);E('');
  try{await save({level,subjects,goal:String(f.get('goal')),minutes:Number(f.get('minutes')),revision:initial?.revision||0})}catch(e){E(message(e))}finally{B(false)}
 }}>
  <label>Study year<select value={level} onChange={e=>{L(e.target.value);S([])}}>{levels.map(l=><option key={l}>{l}</option>)}</select></label>
  <label>My learning goal<select name="goal" defaultValue={initial?.goal||goals[0]}>{goals.map(g=><option key={g}>{g}</option>)}</select></label>
  <label>Minutes available<input name="minutes" type="number" required min={5} max={120} defaultValue={initial?.minutes||20}/></label>
  <fieldset><legend>Subjects I want to focus on</legend>{available.map(s=><label className="studio-check" key={s}><input type="checkbox" checked={subjects.includes(s)} disabled={!subjects.includes(s)&&subjects.length>=6} onChange={e=>S(e.target.checked?[...subjects,s]:subjects.filter(v=>v!==s))}/>{s}</label>)}</fieldset>
  {error&&<p role="alert">{error}</p>}<button className="primary" disabled={disabled||busy}>Save study preferences</button>
 </form>;
}
function ActivityView({activity,request,learner,online,onExit,onSignIn,onLesson,saveWork}:{activity:Activity;request:Request;learner:boolean;online:boolean;onExit:()=>void;onSignIn:()=>void;onLesson:()=>void;saveWork:(text:string)=>void}){
 const [answers,A]=useState<string[]>(activity.items.map(()=>'')),[marked,M]=useState<Assessment|null>(null),[error,E]=useState(''),[busy,B]=useState(false),[notes,N]=useState(''),[voice,V]=useState(''),[run,R]=useState<string[]>([]);
 const update=(i:number,value:string)=>{A(old=>old.map((v,j)=>i===j?value:v));M(null)};
 const submit=async(e:FormEvent)=>{
  e.preventDefault();if(!learner||busy||!online||answers.some(a=>!a.trim()))return;
  B(true);E('');
  try{M(await request('/studio/activities/'+activity.id,'POST',{submissionId:crypto.randomUUID(),answers}))}catch(e){E(message(e))}finally{B(false)}
 };
 return <article className="panel studio-activity"><button className="text-link" onClick={onExit}>Back to activities</button><h2>{activity.title}</h2><p>{activity.objective}</p><Alignment link={activity}/><p>{activity.story}</p>
  {activity.visual==='story'&&<><button className="secondary" onClick={()=>V(speakLocal(activity.story)?'Playing with an on-device voice.':'No on-device English voice is available. The text remains above.')}>Read aloud on this device</button><p role="status">{voice}</p></>}
  <ActivityModel visual={activity.visual} program={run}/>
  {activity.kind==='rubric'?<div className="studio-form"><label>Draft your response<textarea value={notes} maxLength={4000} onChange={e=>N(e.target.value)} rows={5}/></label><fieldset><legend>Check your own draft</legend>{activity.rubric?.map(r=><label className="studio-check" key={r}><input type="checkbox"/>{r}</label>)}</fieldset><p>Self-review only. Open a workspace page to keep your draft.</p></div>:<form className="studio-form" onSubmit={submit}>
   {['sequence','program','matching'].includes(activity.kind)&&<div className="studio-tokens" aria-label="Optional draggable choices">{[...new Set(activity.items.flatMap(i=>i.options||[]))].map(option=><span draggable={!busy} key={option} onDragStart={e=>e.dataTransfer.setData('text/plain',option)}>{option}</span>)}<small>Drag a choice to a field or use the select menus.</small></div>}
   {activity.items.map((q,i)=><label key={q.prompt} onDragOver={e=>{if(q.options&&!busy)e.preventDefault()}} onDrop={e=>{e.preventDefault();const value=e.dataTransfer.getData('text/plain');if(!busy&&q.options?.includes(value))update(i,value)}}>
    {q.prompt}{q.options?<select value={answers[i]} onChange={e=>update(i,e.target.value)} disabled={busy} required><option value="">Choose an answer</option>{q.options.map(option=><option key={option}>{option}</option>)}</select>:<input value={answers[i]} onChange={e=>update(i,e.target.value)} disabled={busy} required maxLength={120}/>}
   </label>)}
   {activity.kind==='program'&&<button type="button" className="secondary" disabled={answers.some(a=>!a)} onClick={()=>R(answers)}>Run movement blocks</button>}
   {learner?<button className="primary" disabled={busy||!online||answers.some(a=>!a.trim())}>Check my working steps</button>:<button type="button" className="secondary" onClick={onSignIn}>Sign in as a learner for feedback</button>}
  </form>}
  {error&&<p role="alert" className="studio-error">{error}</p>}{marked&&<section className="studio-notice" aria-live="polite"><h3>{marked.points} / {marked.maxPoints} steps correct</h3><p>{marked.source}. These points are separate from lesson mastery.</p><ul>{marked.feedback.map(f=><li key={f.prompt}>{f.correct?'Correct. ':'Try again. Expected: '+f.expected+'. '}{f.feedback}</li>)}</ul></section>}
  <div className="studio-actions"><button className="secondary" onClick={()=>saveWork(notes)}><Pencil size={16}/>Open a workspace page for this activity</button>{activity.lessonId&&<button className="text-link" onClick={onLesson}><BookOpen size={16}/>Open related lesson</button>}</div>
 </article>;
}
function WorkspaceEditor({entry,lessons,onSave,onRemove,busy,openLesson}:{entry:Entry;lessons:LessonSummary[];onSave:(entry:Entry)=>void;onRemove:(entry:Entry)=>void;busy:boolean;openLesson:(id:string|null)=>void}){
 const [draft,D]=useState(entry),[reveal,R]=useState(false),[confirm,C]=useState(false);
 const change=(data:Partial<Entry>)=>D(old=>({...old,...data}));
 return <section className="panel studio-editor"><h2>{draft.revision?'Edit saved work':'New workspace item'}</h2><form className="studio-form" onSubmit={e=>{
  e.preventDefault();
  const {kind,title,lessonId,text,revision,id}=draft;
  onSave({kind,title,lessonId,text,revision,id,...(kind==='flashcard'?{back:draft.back}:kind==='whiteboard'?{shapes:draft.shapes||[]}:kind==='timetable'?{day:draft.day??1,time:draft.time||'16:00'}:{})});
 }}>
  <label>Workspace item type<select value={draft.kind} onChange={e=>change({kind:e.target.value as Kind})}>{Object.entries(kinds).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
  <label>Page title<input required maxLength={100} value={draft.title} onChange={e=>change({title:e.target.value})}/></label>
  <label>Linked lesson<select required={draft.kind==='highlight'} value={draft.lessonId||''} onChange={e=>change({lessonId:e.target.value||null})}><option value="">No lesson link</option>{lessons.map(l=><option value={l.id} key={l.id}>{l.level} · {l.title}</option>)}</select></label>
  {draft.kind==='whiteboard'&&<StudyBoard shapes={draft.shapes||[]} onChange={shapes=>change({shapes})}/>}
  {draft.kind==='timetable'&&<div className="studio-filters"><label>Day<select value={draft.day??1} onChange={e=>change({day:Number(e.target.value)})}>{days.map((name,i)=><option value={i} key={name}>{name}</option>)}</select></label><label>Study time (Ghana time)<input type="time" required value={draft.time||'16:00'} onChange={e=>change({time:e.target.value})}/></label></div>}
  <label>{draft.kind==='flashcard'?'Flashcard question':draft.kind==='highlight'?'Short passage and what you noticed':'Working, explanation or reflection'}<textarea required={draft.kind==='flashcard'||draft.kind==='highlight'} value={draft.text} rows={4} maxLength={4000} onChange={e=>change({text:e.target.value})}/></label>
  {draft.kind==='flashcard'&&<><label>Flashcard answer<textarea required value={draft.back||''} maxLength={2000} onChange={e=>change({back:e.target.value})}/></label>{draft.revision>0&&<details onToggle={e=>{if(!e.currentTarget.open)R(false)}}><summary>Practise this card</summary><p>{entry.text}</p>{reveal?<p>{entry.back}</p>:<button type="button" className="secondary" onClick={()=>R(true)}>Reveal saved answer</button>}</details>}</>}
  <button className="primary" disabled={busy}>Save private workspace item</button>
 </form>
 {!!draft.lessonId&&<button className="text-link" onClick={()=>openLesson(draft.lessonId)}>Open linked lesson</button>}
 {entry.revision>0&&(!confirm?<button className="text-link" onClick={()=>C(true)}>Remove workspace item</button>:<div className="studio-actions"><button className="danger" disabled={busy} onClick={()=>onRemove(entry)}>Confirm removal</button><button className="secondary" onClick={()=>C(false)}>Keep item</button></div>)}
 </section>;
}
