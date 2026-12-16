import {useEffect,useState} from 'react';
import type {LessonSummary} from './lessonTypes';

type Request=(path:string,method?:string,data?:unknown)=>Promise<any>;
type Attempt={lesson_id:string;score:number;created_at:string};
type Question={id:string;lessonId:string;topic:string;prompt:string;options:string[]};
type Paper={level:string;subject:string;questions:Question[];minutes:number;version:string};
type Feedback={id:string;topic:string;chosen:string|null;correct:boolean;answer:string;explanation:string};
type Result={marks:number;total:number;feedback:Feedback[]};
const waec='https://waecgh.org/chief-examiners-report/';
const sources=[
 {exam:'BECE Mathematics',year:2023,summary:'Practise turning word problems into mathematical statements and identifying what the question asks before you calculate.',url:'https://waecgh.org/wp-content/uploads/2024/08/2023-Basic-Education-Certificate-Examination-Chief-Examiners-Report.pdf#page=81'},
 {exam:'WASSCE Government',year:2023,summary:'For application and analysis questions, connect your explanation to the particular case instead of relying on a memorised response.',url:'https://waecgh.org/wp-content/uploads/2025/05/CHIEF-EXAMINERS-REPORTS.-WASSCE-SC-2023.pdf#page=160'},
];
const commands=[
 ['State','Give the requested fact or result directly.'],
 ['Describe','Give the relevant features or what happens.'],
 ['Explain','Connect your idea to a reason, process or piece of evidence.'],
 ['Compare','Use the same point of comparison for both items.'],
 ['Calculate','Show a valid method and include units when needed.'],
];

export default function ExamPractice({request,lessons,attempts,initialLevel,canMark,onSignIn,open}:{request:Request;lessons:LessonSummary[];attempts:Attempt[];initialLevel?:string;canMark:boolean;onSignIn?:()=>void;open:(lesson:LessonSummary)=>void}){
 const levels=['JHS 1','JHS 2','JHS 3','SHS 1','SHS 2','SHS 3'];
 const [level,setLevel]=useState(initialLevel&&levels.includes(initialLevel)?initialLevel:'JHS 3');
 const [subject,setSubject]=useState('');
 const [paper,setPaper]=useState<Paper|null>(null),[answers,setAnswers]=useState<Record<string,number>>({}),[result,setResult]=useState<Result|null>(null);
 const [mode,setMode]=useState<'ready'|'timed'|'untimed'>('ready'),[deadline,setDeadline]=useState(0),[now,setNow]=useState(0);
 const [busy,setBusy]=useState(false),[failure,setFailure]=useState('');
 const subjects=[...new Set(lessons.filter(lesson=>lesson.level===level&&lesson.practiceCount>0).map(lesson=>lesson.subject))].sort();
 const selected=subjects.includes(subject)?subject:subjects[0]??'';
 const topics=lessons.filter(lesson=>lesson.level===level&&lesson.subject===selected&&lesson.practiceCount>0);
 const latest=new Map<string,Attempt>();
 for(const attempt of attempts){
  const previous=latest.get(attempt.lesson_id);
  if(!previous||attempt.created_at>previous.created_at)latest.set(attempt.lesson_id,attempt);
 }
 const seconds=Math.max(0,Math.ceil((deadline-now)/1000));
 const expired=mode==='timed'&&seconds===0;
 useEffect(()=>{
  if(mode!=='timed'||result||expired)return;
  const id=window.setInterval(()=>setNow(Date.now()),500);
  return()=>window.clearInterval(id);
 },[mode,result,expired]);
 const reset=()=>{setPaper(null);setMode('ready');setResult(null);setAnswers({});setFailure('')};
 async function load(){
  setBusy(true);
  try{const found=await request('/exam-practice/paper?'+new URLSearchParams({level,subject:selected}));reset();setPaper(found)}
  catch(error){setFailure((error as Error).message)}
  finally{setBusy(false)}
 }
 async function submit(){
  if(!paper||busy||mode==='ready')return;
  setBusy(true);setFailure('');
  try{setResult(await request('/exam-practice/mark','POST',{level:paper.level,subject:paper.subject,version:paper.version,answers}))}
  catch(error){setFailure((error as Error).message)}
  finally{setBusy(false)}
 }
 return <section className="panel exam-workspace">
  <h2>Examination practice</h2>
  <p>Choose a level and subject to see recent lesson evidence and build an original practice set.</p>
  <div className="exam-selection">
   <label>Examination study level<select value={level} disabled={busy} onChange={event=>{reset();setSubject('');setLevel(event.target.value)}}>{levels.map(item=><option key={item}>{item}</option>)}</select></label>
   <label>Practice subject<select value={selected} disabled={busy} onChange={event=>{reset();setSubject(event.target.value)}}>{subjects.map(item=><option key={item}>{item}</option>)}</select></label>
   {canMark?<button type="button" className="primary" disabled={busy||!selected} onClick={()=>void load()}>Build practice paper</button>:onSignIn&&<button type="button" className="secondary" onClick={onSignIn}>Sign in for timed practice</button>}
  </div>
  {failure&&<p role="alert">{failure}</p>}
  <details>
   <summary>Topic readiness from lesson practice</summary>
   <p>Use the latest scored lesson attempt as a study signal. Individual quiz scores cover the questions attempted.</p>
   <ul className="exam-evidence">{topics.map(lesson=>{
    const record=latest.get(lesson.id);
    return <li key={lesson.id}><button type="button" className="text-link" onClick={()=>open(lesson)}>{lesson.title}</button> · {record?record.score+'% on latest lesson quiz':'No scored lesson practice yet'}</li>;
   })}</ul>
  </details>
  <details>
   <summary>Command words and answer structure</summary>
   <dl>{commands.map(([word,hint])=><div key={word}><dt><strong>{word}</strong></dt><dd>{hint}</dd></div>)}</dl>
   <p>Budget your time across the available marks and keep a final minute for checking. For a multi-step calculation, show your method as well as the result.</p>
   <p>Example. Find 15% of 80 by multiplying 0.15 × 80, or add 10% of 80 and 5% of 80. Both methods give 12.</p>
  </details>
  <details>
   <summary>Historical examiner observations</summary>
   <ul>{sources.filter(source=>source.exam.startsWith(level.startsWith('JHS')?'BECE':'WASSCE')).map(source=><li key={source.exam}><strong>{source.exam} · {source.year}</strong><p>{source.summary} <a href={source.url} target="_blank" rel="noreferrer">Read WAEC’s report</a></p></li>)}</ul>
   <p>These observations describe the cited sittings. <a href={waec} target="_blank" rel="noreferrer">Browse WAEC chief examiner reports</a></p>
  </details>
  {paper&&<section>
   <div className="exam-print-ready">
    <h3>Makers EduVerse · {paper.level} {paper.subject}</h3>
    <p>Original mixed-topic practice · {paper.questions.length} marks · One mark per question · Suggested time {paper.minutes} minutes.</p>
    <form onSubmit={event=>{event.preventDefault();void submit()}}>
     {paper.questions.map(question=><fieldset key={question.id} disabled={mode==='ready'||expired||busy||!!result}>
      <legend>{question.id}. {question.prompt}</legend>
      <p>{question.topic}</p>
      {question.options.map((option,choice)=><label key={choice}><input type="radio" name={'exam-'+question.id} checked={answers[question.id]===choice} onChange={()=>setAnswers(current=>({...current,[question.id]:choice}))}/>{String.fromCharCode(65+choice)}. {option}</label>)}
     </fieldset>)}
     {mode!=='ready'&&!result&&<div className="exam-actions"><button className="primary" disabled={busy}>{busy?'Marking…':'Submit practice paper'}</button></div>}
    </form>
   </div>
   <div className="exam-actions">
    {mode==='ready'&&<><button type="button" className="primary" onClick={()=>{const start=Date.now();setNow(start);setDeadline(start+paper.minutes*60000);setMode('timed')}}>Start timed practice</button><button type="button" className="secondary" onClick={()=>setMode('untimed')}>Start untimed practice</button></>}
    <button type="button" className="secondary" onClick={()=>window.print()}>Print practice paper</button>
   </div>
   {mode==='timed'&&!result&&<p role={expired?'status':undefined}>{expired?'Time is up. Submit to review your answers.':Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' remaining'}</p>}
   {result&&<section aria-label="Practice results">
    <h3>{result.marks} of {result.total} marks</h3>
    <p>Practice feedback is shown for this session. Lesson mastery uses your existing coursework assessments.</p>
    <ol>{result.feedback.map(item=><li key={item.id}>
     <strong>{item.topic} · {item.correct?'Correct':item.chosen===null?'Unanswered':'Review this answer'}</strong>
     <p>{item.chosen!==null&&'You chose '+item.chosen+'. '}Correct answer {item.answer}.</p>
     <p>{item.explanation}</p>
    </li>)}</ol>
   </section>}
  </section>}
 </section>;
}
