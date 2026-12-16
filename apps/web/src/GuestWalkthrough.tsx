import {useState} from 'react';

const sample={
 learners:[{alias:'Sample Learner A',finished:4,assigned:5},{alias:'Sample Learner B',finished:3,assigned:5}],
 revision:'Equivalent fractions',
 lesson:'Comparing fractions',
};
export default function GuestWalkthrough(){
 const [view,setView]=useState<'quiz'|'teacher'|'parent'>('quiz'),[choice,setChoice]=useState(''),[checked,setChecked]=useState(false);
 return <details className="panel">
  <summary>Explore a sample quiz, teacher view or family view</summary>
  <p>This walkthrough uses synthetic learning records.</p>
  <div className="stage-learning-links" role="group" aria-label="Sample views">
   {(['quiz','teacher','parent'] as const).map(role=><button type="button" key={role} className="secondary" aria-pressed={role===view} onClick={()=>setView(role)}>{role==='quiz'?'Sample quiz':role==='teacher'?'Sample teacher view':'Sample family view'}</button>)}
  </div>
  {view==='quiz'&&<form onSubmit={event=>{event.preventDefault();if(choice)setChecked(true)}}>
   <fieldset><legend>Which fraction is equivalent to 1/2?</legend>
    {['1/4','2/4','3/4'].map(item=><label key={item}><input type="radio" name="guest-fraction" value={item} checked={choice===item} onChange={()=>{setChoice(item);setChecked(false)}} required/>{item}</label>)}
   </fieldset>
   <button className="primary">Check answer</button>
   {checked&&<p role="status">{choice==='2/4'?'Correct. ':'Try 2/4. '}Multiply the numerator and the denominator of 1/2 by 2 to make 2/4.</p>}
  </form>}
  {view==='teacher'&&<section><h3>Sample class activity</h3><p>{sample.lesson}</p><ul>{sample.learners.map(learner=><li key={learner.alias}>{learner.alias} · {learner.finished} of {learner.assigned} tasks submitted</li>)}</ul><p>Follow-up lesson · {sample.revision}</p></section>}
  {view==='parent'&&<section><h3>Sample family learning summary</h3><p>{sample.learners[0].alias} completed {sample.learners[0].finished} of {sample.learners[0].assigned} tasks.</p><p>Home activity · Fold a strip of paper into halves, then into quarters. Ask your learner to compare two quarters with one half.</p></section>}
 </details>;
}
