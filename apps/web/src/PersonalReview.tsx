import {useEffect,useState} from 'react';
import {BookOpen,RotateCcw} from 'lucide-react';
import type {LessonSummary} from './lessonTypes';
import './personal-review.css';

type Request=(path:string,method?:string,data?:unknown)=>Promise<any>;
type ReviewItem={lessonId:string;lessonTitle:string;subject:string;level:string;questionId:string;prompt:string;options:string[];dueAt:number|null;due:boolean;revision:number;mistakes:number;reviews:number;origin:'missed'|'reinforcement'};
type Notebook={entries:ReviewItem[];dueCount:number;total:number;mixedOrder:string[]};
type Feedback={correct:boolean;correctAnswer:string;explanation:string;dueAt:number;days:number};
const date=(value:number)=>new Intl.DateTimeFormat('en-GH',{dateStyle:'medium',timeZone:'Africa/Accra'}).format(value);
const key=(entry:ReviewItem)=>JSON.stringify([entry.lessonId,entry.questionId]);

export default function PersonalReview({request,open,lessons,online}:{request:Request;open:(lesson:LessonSummary)=>void;lessons:LessonSummary[];online:boolean}){
 const [notebook,setNotebook]=useState<Notebook|null>(null);
 const [filter,setFilter]=useState<'due'|'all'>('due');
 const [active,setActive]=useState<ReviewItem|null>(null);
 const [answer,setAnswer]=useState('');
 const [feedback,setFeedback]=useState<Feedback|null>(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [sessionSize,setSessionSize]=useState(4),[remaining,setRemaining]=useState<string[]>([]);
 const load=()=>request('/personal-review').then((result:Notebook)=>setNotebook(result));
 useEffect(()=>{
  let active=true;
  if(online)request('/personal-review').then((result:Notebook)=>{if(active)setNotebook(result)}).catch((failure:Error)=>{if(active)setError(failure.message)});
  return()=>{active=false};
 },[online,request]);
 const entries=notebook?.entries.filter(item=>filter==='all'||item.due)||[];
 const dueByKey=new Map(notebook?.entries.filter(item=>item.due).map(item=>[key(item),item]));
 const queued=remaining.map(id=>dueByKey.get(id)).filter((item):item is ReviewItem=>!!item);
 function openQuestion(item:ReviewItem){
  setAnswer('');setFeedback(null);setActive(item);
  requestAnimationFrame(()=>document.querySelector<HTMLElement>('.review-question input')?.focus());
 }
 function closeQuestion(){setActive(null);setFeedback(null);setAnswer('');setRemaining([])}
 return <section className="personal-review">
  <div className="panel review-intro">
   <RotateCcw size={24}/><h2>Recall and reinforce</h2>
   <p>Review missed answers and revisit topics you previously answered well. Mixed sessions alternate subjects when enough reviews are due.</p>
   {notebook&&<p aria-live="polite"><strong>{notebook.dueCount} due</strong> · {notebook.total} in your notebook</p>}
   {notebook&&notebook.dueCount>0&&<div className="review-filters">
    <label>Questions in a mixed session<select value={sessionSize} onChange={event=>setSessionSize(Number(event.target.value))}>
     {[2,4,6].map(size=><option key={size} value={size}>Up to {size}</option>)}
    </select></label>
    <button type="button" className="primary" disabled={!online||busy||!!active} onClick={()=>{
     const items=notebook.mixedOrder.map(id=>dueByKey.get(id)).filter((item):item is ReviewItem=>!!item).slice(0,sessionSize);
     if(items[0]){setRemaining(items.slice(1).map(key));openQuestion(items[0])}
    }}>Start mixed review</button>
   </div>}
  </div>
  {!online&&<p role="status">Connect to save and schedule reviews. Visited lessons may still be available offline.</p>}
  {error&&<p role="alert" className="error">{error} <button className="text-link" onClick={()=>{setError('');void load().catch(e=>setError(e.message))}}>Refresh notebook</button></p>}
  {active&&<section className="panel review-question" aria-labelledby="review-question-title">
   <h3 id="review-question-title">{active.lessonTitle}</h3>
   <form onSubmit={async e=>{
    e.preventDefault();if(!answer||busy||!online)return;
    setBusy(true);setError('');
    try{
     const result:Feedback=await request('/personal-review','POST',{lessonId:active.lessonId,questionId:active.questionId,revision:active.revision,answer});
     setFeedback(result);
     await load();
    }catch(e){setError((e as Error).message)}finally{setBusy(false)}
   }}>
    <fieldset disabled={busy||!!feedback||!online}><legend>{active.prompt}</legend>
     {active.options.map(option=><label key={option} className="review-choice"><input type="radio" name="review-answer" value={option} checked={answer===option} onChange={()=>setAnswer(option)} required/>{option}</label>)}
    </fieldset>
    {!feedback&&<button className="primary" disabled={!answer||busy||!online}>Check review answer</button>}
   </form>
   {feedback&&<div className="review-feedback" role="status"><strong>{feedback.correct?'You remembered it.':'Try this approach.'}</strong>{!feedback.correct&&<p><strong>Correct answer </strong>{feedback.correctAnswer}</p>}<p>{feedback.explanation}</p><p>Next review {date(feedback.dueAt)}.</p></div>}
   {feedback&&queued.length>0&&<button type="button" className="primary" disabled={busy} onClick={()=>{setRemaining(queued.slice(1).map(key));openQuestion(queued[0])}}>Next in mixed review</button>}
   <button className="text-link" onClick={closeQuestion} disabled={busy}>{feedback?'Back to notebook':'Close question'}</button>
  </section>}
  <div role="group" aria-label="Filter revision notebook" className="review-filters">
   <button className="secondary" aria-pressed={filter==='due'} onClick={()=>setFilter('due')}>Due now</button>
   <button className="secondary" aria-pressed={filter==='all'} onClick={()=>setFilter('all')}>All questions</button>
  </div>
  {notebook&&entries.length===0&&<div className="panel"><p>{filter==='due'&&notebook.total?'You’re caught up for now. View all questions to see upcoming reviews.':'Missed answers appear here after a graded lesson quiz.'}</p></div>}
  <ul className="review-items">{entries.map(item=><li className="panel review-item" key={key(item)}>
   <div><small>{item.subject} · {item.level}</small><h3>{item.lessonTitle}</h3><p>{item.prompt}</p><small>{item.mistakes>0?'Mistake review':'Reinforcement'} · {item.due?'Ready to review':item.dueAt?'Due '+date(item.dueAt):'Ready to review'}</small></div>
   <div className="review-actions">
    <button className="primary" disabled={!item.due||busy||!online} onClick={()=>{setRemaining([]);openQuestion(item)}}>Review question</button>
    <button className="text-link" onClick={()=>{const lesson=lessons.find(l=>l.id===item.lessonId);if(lesson)open(lesson)}}><BookOpen size={15}/>Revisit lesson</button>
   </div>
  </li>)}</ul>
 </section>;
}
