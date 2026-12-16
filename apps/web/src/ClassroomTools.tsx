import {useEffect,useState} from 'react';
import StudyBoard from './StudyBoard';
import type {BoardShape} from './StudyBoard';
import type {Lesson,LessonSummary} from './lessonTypes';
import './studio.css';

type Request=(path:string,method?:string,data?:unknown)=>Promise<any>;
export default function ClassroomTools({request,lessons}:{request:Request;lessons:LessonSummary[]}){
 const [minutes,setMinutes]=useState(5),[remaining,setRemaining]=useState(300),[deadline,setDeadline]=useState<number|null>(null);
 const [started,setStarted]=useState(false);
 const [shapes,setShapes]=useState<BoardShape[]>([]);
 const [lessonId,selectLesson]=useState(''),[questionIndex,setQuestionIndex]=useState(0);
 const [loaded,setLoaded]=useState<Lesson|null>(null),[error,setError]=useState('');
 useEffect(()=>{
  if(deadline===null)return;
  const update=()=>{
   const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));
   setRemaining(seconds);
   if(seconds===0)setDeadline(null);
  };
  const timer=window.setInterval(update,200);
  return()=>window.clearInterval(timer);
 },[deadline]);
 useEffect(()=>{
  if(!lessonId)return;
  let current=true;
  request('/lessons/'+encodeURIComponent(lessonId)).then(lesson=>{if(current)setLoaded(lesson)}).catch(failure=>{if(current)setError((failure as Error).message)});
  return()=>{current=false};
 },[lessonId,request]);
 const question=loaded?.id===lessonId?loaded.questions[questionIndex]:null;
 const formatted=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
 return <section className="panel">
  <h2>Classroom tools</h2>
  <section aria-label="Classroom timer">
   <h3>Classroom timer</h3>
   <label>Timer length<select value={minutes} disabled={deadline!==null} onChange={event=>{const value=Number(event.target.value);setMinutes(value);setRemaining(value*60);setStarted(false)}}>{[1,3,5,10,15,20,30].map(value=><option key={value} value={value}>{value} minutes</option>)}</select></label>
   <p role="timer" aria-label="Time remaining">{formatted}</p>
   {remaining===0&&<p role="status">Time is up.</p>}
   <div className="educator-actions">
    {deadline===null
     ?<button type="button" className="primary" disabled={!remaining} onClick={()=>{setStarted(true);setDeadline(Date.now()+remaining*1000)}}>{started&&remaining>0?'Resume timer':'Start timer'}</button>
     :<button type="button" className="secondary" onClick={()=>{setRemaining(Math.max(0,Math.ceil((deadline-Date.now())/1000)));setDeadline(null)}}>Pause timer</button>}
    <button type="button" className="secondary" onClick={()=>{setDeadline(null);setRemaining(minutes*60);setStarted(false)}}>Reset timer</button>
   </div>
  </section>
  <section aria-label="Classroom question selection">
   <h3>Classroom question selection</h3>
   <label>Choose a lesson for class discussion<select value={lessonId} onChange={event=>{selectLesson(event.target.value);setQuestionIndex(0);setLoaded(null);setError('')}}>
    <option value="">Choose a lesson</option>
    {lessons.filter(lesson=>lesson.practiceCount>0).map(lesson=><option key={lesson.id} value={lesson.id}>{lesson.level} · {lesson.title}</option>)}
   </select></label>
   {error&&<p role="alert">{error}</p>}
   {question&&<>
    <label>Discussion question<select value={questionIndex} onChange={event=>setQuestionIndex(Number(event.target.value))}>
     {loaded?.questions.map((_,index)=><option key={index} value={index}>Question {index+1}</option>)}
    </select></label>
    <p><strong>{question.prompt}</strong></p>
    <ol type="A">{question.options.map((option,index)=><li key={index}>{option}</li>)}</ol>
   </>}
  </section>
  <section aria-label="Classroom whiteboard">
   <h3>Classroom whiteboard</h3>
   <p>Sketch diagrams and worked steps while this tab is open.</p>
   <StudyBoard shapes={shapes} onChange={setShapes}/>
  </section>
 </section>;
}
