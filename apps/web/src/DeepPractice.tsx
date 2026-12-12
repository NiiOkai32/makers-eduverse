import {useId,useState} from 'react';
import {BookOpen,CheckCircle2,ChevronRight,Lightbulb} from 'lucide-react';
import type {GuidedExercise,Lesson,StudyGuide} from './lessonTypes';
import './deep-practice.css';

type Props={lesson:Lesson;guide:StudyGuide;request:(path:string,method?:string,data?:unknown)=>Promise<any>};
type Feedback={correct:boolean;selected:string;answer:string;explanation:string;misstep:string|null};

function Exercise({lessonId,exercise,request,onSolved,onNext}:{lessonId:string;exercise:GuidedExercise;request:Props['request'];onSolved:()=>void;onNext?:()=>void}){
 const [selected,setSelected]=useState<number|null>(null),[feedback,setFeedback]=useState<Feedback|null>(null);
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const name=useId(),resultId=useId();
 return <article className="panel deep-exercise">
  <h3>{exercise.title}</h3>
  <form onSubmit={async event=>{
   event.preventDefault();
   if(selected===null||busy||feedback)return;
   setBusy(true);setError('');
   try{
    const result=await request('/lessons/'+encodeURIComponent(lessonId)+'/guided-practice','POST',{exerciseId:exercise.id,choice:selected});
    setFeedback(result);
    if(result.correct)onSolved();
   }catch(error){setError((error as Error).message||'Could not check this choice. Try again.');}
   finally{setBusy(false);}
  }}>
   <fieldset disabled={busy||!!feedback} aria-describedby={feedback?resultId:undefined}>
    <legend className="lesson-text">{exercise.prompt}</legend>
    {exercise.options.map((option,index)=><label key={index} className={'option '+(selected===index?'checked':'')}>
     <input type="radio" name={name} checked={selected===index} onChange={()=>setSelected(index)}/>
     <span className="lesson-text">{option}</span>
    </label>)}
   </fieldset>
   <details className="deep-hint"><summary><Lightbulb size={16} aria-hidden="true"/> Show a hint</summary><p className="lesson-text">{exercise.hint}</p></details>
   {!feedback&&<button className="primary" disabled={busy||selected===null}>{busy?'Checking…':'Check this exercise'}</button>}
  </form>
  {error&&<p className="error" role="alert">{error}</p>}
  {feedback&&<>
   <div id={resultId} className={'deep-feedback '+(feedback.correct?'solved':'review-needed')} aria-live="polite">
    <strong>{feedback.correct?'Correct. Here is the reasoning.':'Let’s work through it.'}</strong>
    {!feedback.correct&&<>
     <p className="lesson-text"><strong>You chose </strong>{feedback.selected}</p>
     <p>{feedback.misstep}</p>
     <p className="lesson-text"><strong>A better answer </strong>{feedback.answer}</p>
    </>}
    <p className="lesson-text">{feedback.explanation}</p>
   </div>
   <div className="deep-actions">
    {!feedback.correct&&<button className="secondary" onClick={()=>{setSelected(null);setFeedback(null)}}>Try this exercise again</button>}
    {onNext&&<button className="primary" onClick={onNext}>Next exercise <ChevronRight size={16} aria-hidden="true"/></button>}
   </div>
  </>}
 </article>;
}

export default function DeepPractice({lesson,guide,request}:Props){
 const [index,setIndex]=useState(0),[solved,setSolved]=useState<string[]>([]);
 const [reasoning,setReasoning]=useState('');
 const {contrast,exercises}=guide,exercise=exercises[index];
 return <div className="deep-practice">
  <section className="panel deep-method">
   <BookOpen size={25} aria-hidden="true"/>
   <div>
    <h2>Go deeper</h2>
    <p>{lesson.objective}</p>
    <h3>How to reason through this topic</h3><p>{guide.method}</p>
    <h3>How to check your work</h3><p>{guide.check}</p>
    {guide.extension&&<><h3>{guide.extension.title}</h3><p>{guide.extension.text}</p></>}
    {lesson.curriculumSource&&<p><a href={lesson.curriculumSource.url} target="_blank" rel="noreferrer">Read the curriculum subject document</a>. Lesson-level mapping is pending educator review.</p>}
   </div>
  </section>
  {exercise&&<section aria-label="Guided practice exercises">
   <div className="panel deep-exercise-menu">
    <div><h2>Guided practice</h2><p>Use the hints and corrections to learn. These exercises do not change your saved quiz score.</p></div>
    <label>Choose exercise<select aria-label="Choose exercise" value={index} onChange={event=>setIndex(Number(event.target.value))}>
     {exercises.map((item,i)=><option key={item.id} value={i}>{item.title}</option>)}
    </select></label>
    <p className="deep-completion"><CheckCircle2 size={17} aria-hidden="true"/> {solved.length} of {exercises.length} solved</p>
   </div>
   <Exercise key={exercise.id} lessonId={lesson.id} exercise={exercise} request={request}
    onSolved={()=>setSolved(previous=>previous.includes(exercise.id)?previous:[...previous,exercise.id])}
    onNext={index+1<exercises.length?()=>setIndex(index+1):undefined}/>
  </section>}
  {contrast&&<section className="panel deep-investigation">
   <h2>Change the case</h2>
   <p className="lesson-text">{contrast.context}</p>
   <p>{contrast.prompt}</p>
   <label className="deep-draft">Your reasoning <textarea rows={4} value={reasoning} onChange={event=>setReasoning(event.target.value)} maxLength={4000}/></label>
   <details>
    <summary>Compare your reasoning</summary>
    <p>Use these steps from the original case to check which part of your changed case still follows the same method.</p>
    <ol>{contrast.steps.map((step,i)=><li key={i}>{step}</li>)}</ol>
    <p>{guide.check}</p>
   </details>
  </section>}
 </div>;
}
