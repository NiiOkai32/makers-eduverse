import {useEffect,useState} from 'react';
import type {FormEvent} from 'react';
import type {LessonSummary} from './lessonTypes';

type Request=(path:string,method?:string,data?:unknown)=>Promise<any>;
type Question={id:string;prompt:string};
type Draft={id:string;author_id:string;title:string;status:string;version:number;body:{lessonId?:string;components?:{text?:string}[]}};
type Report={id:string;target_kind:string;target_id:string;category:string;status:string;severity:string;revision:number;reviewer_id:string|null;resolution:string};
type Flag={flag:string;enabled:number;revision:number};
type Overview={database:string;reports:Record<string,number>;drafts:Record<string,number>};
type HistoryEntry={status?:string;enabled?:number;revision:number;note?:string;resolution?:string;created_at:string;snapshot?:{title:string;body:Draft['body']}};

const categories=['incorrect_answer','incorrect_explanation','spelling','missing_content','incorrect_diagram','broken_simulation','inappropriate_material','outdated_information','accessibility','technical'];
const transitions:Record<string,string[]>={draft:['pending_verification'],pending_verification:['under_review','corrections_required'],under_review:['corrections_required','approved'],corrections_required:['pending_verification'],approved:['published','archived'],published:['archived'],archived:['published']};
const name=(value:string)=>value.replaceAll('_',' ');
const value=(form:FormData,key:string)=>String(form.get(key)??'');
const fieldStyle={display:'block',width:'100%',maxWidth:'42rem',minHeight:'5rem'} as const;

export function EducationalReport({request,target,kind,questions=[]}:{request:Request;target:string;kind:'lab'|'lesson';questions?:Question[]}){
 const [message,setMessage]=useState(''),[failed,setFailed]=useState(false),[busy,setBusy]=useState(false);
 return <details className="panel"><summary>Report an educational error</summary>
  <p>Choose the affected material and the type of error. Use Safety &amp; family to report a concern about someone’s safety.</p>
  <form onSubmit={async event=>{
   event.preventDefault();
   const form=new FormData(event.currentTarget),question=value(form,'question');
   setBusy(true);setMessage('');
   try{await request('/content/reports','POST',{kind:question?'question':kind,target,category:value(form,'category'),...(question?{question}:{})});setFailed(false);setMessage('Report sent for educational review.')}
   catch(error){setFailed(true);setMessage((error as Error).message)}
   finally{setBusy(false)}
  }}>
   {questions.length>0&&<label>Affected material<select name="question"><option value="">Entire lesson</option>{questions.map((question,index)=><option key={question.id} value={question.id}>Question {index+1} · {question.prompt.slice(0,80)}</option>)}</select></label>}
   <label>Type of error<select name="category" required defaultValue=""><option value="" disabled>Choose an error type</option>{categories.map(item=><option key={item} value={item}>{name(item)}</option>)}</select></label>
   <button type="submit" className="secondary" disabled={busy}>Send report</button>
   {message&&<p role={failed?'alert':'status'}>{message}</p>}
  </form>
 </details>;
}

export default function ContentOperations({request,lessons,role,navigate}:{request:Request;lessons:LessonSummary[];role:string;navigate:(page:string)=>void}){
 const reviewer=['curriculum_specialist','platform_admin'].includes(role),admin=role==='platform_admin';
 const [drafts,setDrafts]=useState<Draft[]>([]),[actor,setActor]=useState(''),[reports,setReports]=useState<Report[]>([]),[flags,setFlags]=useState<Flag[]>([]);
 const [view,setView]=useState(admin?'overview':'studio'),[message,setMessage]=useState(''),[failed,setFailed]=useState(false),[busy,setBusy]=useState(false);
 const [overview,setOverview]=useState<Overview|null>(null);
 const [history,setHistory]=useState<{key:string;entries:HistoryEntry[]}|null>(null);
 const lessonNames=new Map(lessons.map(lesson=>[lesson.id,lesson.title]));
 async function refresh(){
  if(view==='overview')setOverview(await request('/content/overview'));
  if(view==='studio'){const result=await request('/content/drafts');setDrafts(result.drafts);setActor(result.actor)}
  if(view==='reports'){const result=await request('/content/reports');setReports(result.reports)}
  if(view==='flags')setFlags(await request('/content/flags'));
 }
 useEffect(()=>{let current=true;setMessage('');setHistory(null);void refresh().catch(error=>{if(current){setFailed(true);setMessage(error.message)}});return()=>{current=false}},[view,request]);
 async function submit(event:FormEvent<HTMLFormElement>,operation:(form:FormData)=>Promise<unknown>){
  event.preventDefault();setBusy(true);setMessage('');
  try{await operation(new FormData(event.currentTarget));await refresh();setFailed(false);setMessage('Changes saved.');setHistory(null)}
  catch(error){setFailed(true);setMessage((error as Error).message)}
  finally{setBusy(false)}
 }
 async function showHistory(key:string,path:string){
  try{setHistory({key,entries:await request(path)})}catch(error){setFailed(true);setMessage((error as Error).message)}
 }
 const renderHistory=(key:string)=>history?.key===key&&<ul>{history.entries.map((event,i)=><li key={i}>Revision {event.revision} · {event.status??(event.enabled?'enabled':'paused')} · {new Date(event.created_at).toLocaleDateString('en-GH')}{(event.note||event.resolution)&&<p>{event.note||event.resolution}</p>}{event.snapshot&&<details><summary>{event.snapshot.title}</summary><p style={{whiteSpace:'pre-wrap'}}>{event.snapshot.body.components?.map(item=>item.text).join('\n\n')}</p></details>}</li>)}</ul>;
 return <section className="panel" aria-label="Content operations">
  <nav aria-label="Content operations sections">
   {admin&&<button type="button" className="secondary" aria-pressed={view==='overview'} onClick={()=>setView('overview')}>Overview</button>}
   <button type="button" className="secondary" aria-pressed={view==='studio'} onClick={()=>setView('studio')}>Content Studio</button>
   {reviewer&&<button type="button" className="secondary" aria-pressed={view==='reports'} onClick={()=>setView('reports')}>Error reports</button>}
   {admin&&<button type="button" className="secondary" aria-pressed={view==='flags'} onClick={()=>setView('flags')}>Feature flags</button>}
   {admin&&<button type="button" className="secondary" onClick={()=>navigate('Safety & family')}>Safety administration</button>}
  </nav>
  {message&&<p role={failed?'alert':'status'}>{message}</p>}
  {view==='overview'&&overview&&<>
   <h2>Content operations overview</h2>
   <dl>
    <dt>Database</dt><dd>{overview.database}</dd>
    <dt>Open or in-review reports</dt><dd>{(overview.reports.open||0)+(overview.reports.in_review||0)}</dd>
    <dt>Supplements awaiting review</dt><dd>{(overview.drafts.pending_verification||0)+(overview.drafts.under_review||0)}</dd>
    <dt>Published supplements</dt><dd>{overview.drafts.published||0}</dd>
   </dl>
  </>}
  {view==='studio'&&<>
   <h2>Lesson supplements</h2>
   <p>Create supplementary text for an existing lesson. Curriculum indicator management is available in Curriculum.</p>
   <form onSubmit={event=>void submit(event,form=>request('/content/drafts','POST',{lessonId:value(form,'lesson'),title:value(form,'title'),text:value(form,'text')}))}>
    <label>Lesson<select name="lesson" required defaultValue=""><option value="" disabled>Choose a lesson</option>{lessons.map(lesson=><option key={lesson.id} value={lesson.id}>{lesson.level} · {lesson.title}</option>)}</select></label>
    <label>Title<input name="title" minLength={3} maxLength={120} required/></label>
    <label>Supplement text<textarea name="text" style={fieldStyle} minLength={10} maxLength={5000} required/></label>
    <button className="primary" disabled={busy}>Save draft</button>
   </form>
   {drafts.map(draft=>{
    const own=draft.author_id===actor,editable=own&&['draft','corrections_required'].includes(draft.status)&&draft.body.lessonId;
    const choices=(transitions[draft.status]||[]).filter(status=>draft.body.lessonId&&(status==='pending_verification'?own:reviewer&&!own));
    const text=draft.body.components?.map(item=>item.text||'').join('\n\n')??'';
    return <details key={draft.id}><summary>{draft.title} · {name(draft.status)}</summary>
     <p>{lessonNames.get(draft.body.lessonId||'')||'Legacy draft'} · Revision {draft.version}</p>
     {editable?<form key={'edit'+draft.version} onSubmit={event=>void submit(event,form=>request('/content/drafts/'+draft.id,'PATCH',{revision:draft.version,title:value(form,'title'),text:value(form,'text')}))}>
      <label>Title<input name="title" minLength={3} maxLength={120} defaultValue={draft.title} required/></label>
      <label>Supplement text<textarea name="text" style={fieldStyle} defaultValue={text} minLength={10} maxLength={5000} required/></label>
      <button className="secondary" disabled={busy}>Save changes</button>
     </form>:<p style={{whiteSpace:'pre-wrap'}}>{text}</p>}
     {choices.length>0&&<form key={'review'+draft.version} onSubmit={event=>void submit(event,form=>request('/content/drafts/'+draft.id+'/transition','POST',{revision:draft.version,status:value(form,'status'),reason:value(form,'reason'),checked:form.has('checked')}))}>
      <label>Review action<select name="status">{choices.map(status=><option key={status} value={status}>{name(status)}</option>)}</select></label>
      <label>Review note<textarea name="reason" style={fieldStyle} maxLength={600}/></label>
      {choices.some(status=>['approved','published'].includes(status))&&<label><input type="checkbox" name="checked"/> I verified accuracy, curriculum alignment, copyright and age suitability.</label>}
      <button className="secondary" disabled={busy}>Apply review action</button>
     </form>}
     <button className="secondary" type="button" onClick={()=>void showHistory(draft.id,'/content/drafts/'+draft.id+'/history')}>View review history</button>
     {renderHistory(draft.id)}
    </details>;
   })}
  </>}
  {view==='reports'&&<>
   <h2>Educational error queue</h2>
   {reports.length===0&&<p>No reports are in the queue.</p>}
   {reports.map(report=><details key={report.id}><summary>{name(report.category)} · {report.target_id} · {name(report.status)}</summary>
    <form key={report.revision} onSubmit={event=>void submit(event,form=>request('/content/reports/'+report.id,'PATCH',{revision:report.revision,status:value(form,'status'),severity:value(form,'severity'),claim:form.has('claim'),resolution:value(form,'resolution')}))}>
     <label>Status<select name="status" defaultValue={report.status}>{['open','in_review','resolved','dismissed'].map(item=><option key={item} value={item}>{name(item)}</option>)}</select></label>
     <label>Severity<select name="severity" defaultValue={report.severity}>{['unrated','low','medium','high'].map(item=><option key={item}>{item}</option>)}</select></label>
     <label><input type="checkbox" name="claim"/> Assign to me {report.reviewer_id?'· Reviewer assigned':''}</label>
     <label>Correction or resolution<textarea name="resolution" style={fieldStyle} maxLength={600} defaultValue={report.resolution}/></label>
     <button className="secondary" disabled={busy}>Update report</button>
    </form>
    <button className="secondary" type="button" onClick={()=>void showHistory(report.id,'/content/reports/'+report.id+'/history')}>View resolution history</button>
    {renderHistory(report.id)}
   </details>)}
  </>}
  {view==='flags'&&<>
   <h2>Feature flags</h2>
   <p>The AI tutor also requires its existing provider and safeguarding checks.</p>
   {flags.map(flag=><form key={flag.flag} onSubmit={event=>void submit(event,()=>request('/content/flags/'+flag.flag,'PATCH',{revision:flag.revision,enabled:flag.enabled!==1}))}>
    <p>{flag.flag==='ai_tutor'?'AI tutor':'Educator Word export'} · {flag.enabled===1?'Allowed by flag':'Paused'}</p>
    <button className="secondary" disabled={busy}>{flag.enabled===1?'Pause':'Allow'}</button>
   </form>)}
   <button type="button" className="secondary" onClick={()=>void showHistory('flags','/content/flags/history')}>View feature history</button>
   {renderHistory('flags')}
  </>}
 </section>;
}
