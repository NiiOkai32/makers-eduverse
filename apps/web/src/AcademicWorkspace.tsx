import {useEffect,useState} from 'react';
import type {Request} from './Roadmap';

type Period={id:string;academic_year:string;segment:string;starts_on:string;ends_on:string};
type Enrollment=Period&{previous_level:string|null;level:string;confirmed_at:string;curriculum_versions:string[]};
type Snapshot={active:Period[];history:Enrollment[];current:string;allowedLevels:string[];review:{practiceCount:number;lessonsPractised:number;lessonsAtThreshold:number}};
type Operations={database:string;accounts:Record<string,number>;periods:number};
const segments=['Term 1','Term 2','Term 3','Semester 1','Semester 2'];
const label=(period:Period)=>period.academic_year+' · '+period.segment;

function History({items}:{items:Enrollment[]}){
 if(!items.length)return <p>No academic periods have been confirmed.</p>;
 return <ol className="workspace-list">{items.map(item=><li key={item.id}>
  <strong>{item.level} · {label(item)}</strong>
  <p>{item.previous_level&&item.previous_level!==item.level?'Previous class '+item.previous_level+' · ':''}Confirmed {item.confirmed_at.slice(0,10)}</p>
  <p>{item.curriculum_versions.length?item.curriculum_versions.length+' published pathway versions recorded.':'Published pathway version assignment pending.'}</p>
 </li>)}</ol>;
}

export function GuardianAcademicHistory({request,studentId}:{request:Request;studentId:string}){
 const [items,setItems]=useState<Enrollment[]|null>(null),[error,setError]=useState('');
 return <details onToggle={event=>{
  if(!event.currentTarget.open)return;
  void request('/academic/guardian/'+encodeURIComponent(studentId)).then(data=>setItems(data.history)).catch(failure=>setError(failure.message));
 }}>
  <summary>Confirmed academic history</summary>
  {error&&<p role="alert">{error}</p>}
  {items&&<History items={items}/>}
 </details>;
}

export function AcademicPeriods({request}:{request:Request}){
 const [items,setItems]=useState<Period[]>([]),[message,setMessage]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const [operations,setOperations]=useState<Operations|null>(null);
 async function load(){
  const [periods,counts]=await Promise.all([request('/academic/periods'),request('/academic/admin')]);
  setItems(periods);setOperations(counts);
 }
 useEffect(()=>{void load().catch(failure=>setError(failure.message))},[request]);
 return <section className="panel">
  <h2>Academic periods</h2>
  {operations&&<p>Database {operations.database} · {operations.accounts.student||0} learner accounts · {operations.accounts.teacher||0} teacher accounts · {operations.accounts.guardian||0} guardian accounts · {operations.periods} configured academic periods</p>}
  <p>Define the terms or semesters that learners can confirm in Academic history.</p>
  <form className="workspace-controls" onSubmit={async event=>{
   event.preventDefault();const form=event.currentTarget,fields=new FormData(form);
   setBusy(true);setError('');setMessage('');
   try{
    await request('/academic/periods','POST',{academicYear:fields.get('year'),segment:fields.get('segment'),startsOn:fields.get('starts'),endsOn:fields.get('ends')});
    form.reset();await load();setMessage('Academic period added.');
   }catch(failure){setError((failure as Error).message)}finally{setBusy(false)}
  }}>
   <label>Academic year<input name="year" placeholder="2026/2027" pattern="20[0-9]{2}/20[0-9]{2}" required/></label>
   <label>Term or semester<select name="segment">{segments.map(item=><option key={item}>{item}</option>)}</select></label>
   <label>Start date<input type="date" name="starts" required/></label>
   <label>End date<input type="date" name="ends" required/></label>
   <button className="primary" disabled={busy}>Add academic period</button>
  </form>
  {error&&<p role="alert">{error}</p>}
  {message&&<p role="status">{message}</p>}
  <ul className="workspace-list">{items.map(item=><li key={item.id}>{label(item)} · {item.starts_on} to {item.ends_on}</li>)}</ul>
 </section>;
}

export default function AcademicWorkspace({request,onConfirmed,navigate}:{request:Request;onConfirmed:()=>Promise<void>;navigate:(page:string)=>void}){
 const [snapshot,setSnapshot]=useState<Snapshot|null>(null),[confirmed,setConfirmed]=useState(false);
 const [period,setPeriod]=useState(''),[level,setLevel]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');
 const load=()=>request('/academic/me').then(setSnapshot);
 useEffect(()=>{void load().catch(failure=>setError(failure.message))},[request]);
 const latest=snapshot?.history[0];
 const available=snapshot?.active.filter(item=>!latest||item.starts_on>latest.starts_on)??[];
 const chosenPeriod=available.some(item=>item.id===period)?period:available[0]?.id??'';
 const chosenLevel=snapshot?.allowedLevels.includes(level)?level:snapshot?.allowedLevels[0]??'';
 return <>
  <section className="panel">
   <h2>Confirm your academic period</h2>
   {snapshot&&<>
    <p>Current class for this review · {snapshot.current}</p>
    <p>{snapshot.review.practiceCount} recorded quizzes across {snapshot.review.lessonsPractised} topics. {snapshot.review.lessonsAtThreshold} topics have a recorded quiz score of at least 80%.</p>
    <button type="button" className="secondary" onClick={()=>navigate('Learning roadmap')}>Review prerequisites and starting checks</button>
    {available.length===0?<p>There are no new active academic periods to confirm.</p>:<form className="workspace-controls" onSubmit={async event=>{
     event.preventDefault();if(!confirmed||busy)return;
     setBusy(true);setError('');setMessage('');
     try{
      const response=await request('/academic/confirm','POST',{periodId:chosenPeriod,level:chosenLevel,previousEnrollment:latest?.id??null,confirmed});
      setConfirmed(false);await onConfirmed();await load();setMessage('Academic period confirmed for '+response.level+'.');
     }catch(failure){setError((failure as Error).message)}finally{setBusy(false)}
    }}>
     <label>Academic period<select value={chosenPeriod} onChange={event=>{setPeriod(event.target.value);setConfirmed(false)}}>{available.map(item=><option value={item.id} key={item.id}>{label(item)}</option>)}</select></label>
     <label>Class for this period<select value={chosenLevel} onChange={event=>{setLevel(event.target.value);setConfirmed(false)}}>{snapshot.allowedLevels.map(item=><option key={item}>{item}</option>)}</select></label>
     <label><input type="checkbox" checked={confirmed} onChange={event=>setConfirmed(event.target.checked)}/> I confirm this period and class.</label>
     <button className="primary" disabled={!confirmed||!chosenLevel||busy}>Confirm enrollment</button>
    </form>}
   </>}
   {error&&<p role="alert">{error} <button type="button" className="text-link" onClick={()=>{setError('');setConfirmed(false);void load().catch(failure=>setError(failure.message))}}>Reload academic history</button></p>}
   {message&&<p role="status">{message}</p>}
  </section>
  {snapshot&&<section className="panel"><h2>Academic history</h2><History items={snapshot.history}/></section>}
 </>;
}
