import {useEffect,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import './educators.css';

export default function LabPresentation({title,objective,children,onReset,onAssign,assignmentLabel='Assign this lesson activity'}:{title:string;objective?:string;children:ReactNode;onReset:()=>void;onAssign?:()=>void;assignmentLabel?:string}){
 const ref=useRef<HTMLElement>(null);
 const [present,P]=useState(false),[locked,L]=useState(false),[step,S]=useState(0),[annotation,A]=useState(''),[print,setPrint]=useState(false);
 useEffect(()=>{
  const sync=()=>{if(!document.fullscreenElement)P(false)};
  const keyboard=(event:KeyboardEvent)=>{if(event.key==='Escape'){P(false);L(false)}};
  document.addEventListener('fullscreenchange',sync);
  document.addEventListener('keydown',keyboard);
  const afterPrint=()=>setPrint(false);
  window.addEventListener('afterprint',afterPrint);
  return()=>{document.removeEventListener('fullscreenchange',sync);document.removeEventListener('keydown',keyboard);window.removeEventListener('afterprint',afterPrint)};
 },[]);
 const steps=['Ask learners to predict the result and explain their reasoning.','Change one input. Ask learners to describe what the model shows.','Compare the result with the prediction and explain a limitation of the model.'];
 async function toggle(){
  if(present){if(document.fullscreenElement===ref.current)await document.exitFullscreen();P(false);L(false);return}
  P(true);
  if(ref.current?.requestFullscreen)await ref.current.requestFullscreen().catch(()=>{});
 }
 return <section ref={ref} className={'lab-presentation'+(present?' projecting':'')}>
  <div className="lab-teacher-tools">
   <div className="educator-actions">
    <button className="primary" type="button" aria-pressed={present} onClick={()=>void toggle()}>{present?'Exit presentation':'Present lab to class'}</button>
    <button className="secondary" type="button" aria-pressed={locked} onClick={()=>L(value=>!value)}>{locked?'Unlock simulation controls':'Freeze simulation controls'}</button>
    <button className="secondary" type="button" onClick={()=>{onReset();L(false);S(0)}}>Reset demonstration</button>
    <button className="secondary" type="button" onClick={async()=>{if(document.fullscreenElement===ref.current)await document.exitFullscreen();setPrint(true);requestAnimationFrame(()=>window.print())}}>Print observation worksheet</button>
    {onAssign&&<button className="secondary" type="button" onClick={()=>{if(document.fullscreenElement===ref.current)void document.exitFullscreen();onAssign()}}>{assignmentLabel}</button>}
   </div>
   <h2>{title}</h2>{objective&&<p>{objective}</p>}
   <div className="educator-actions">
    <button className="secondary" type="button" disabled={step===0} onClick={()=>S(index=>index-1)}>Previous prompt</button>
    <button className="secondary" type="button" disabled={step===steps.length-1} onClick={()=>S(index=>index+1)}>Next prompt</button>
   </div>
   <p aria-live="polite">{steps[step]}</p>
   <label>Classroom annotation<textarea rows={2} maxLength={500} value={annotation} onChange={event=>A(event.target.value)}/></label>
  </div>
  <div inert={locked?true:undefined}>{children}</div>
  {print&&<article className="educator-print"><h1>{title}</h1><p>Makers EduVerse</p>{objective&&<p>{objective}</p>}<h2>Classroom observations</h2>{steps.map(prompt=><section key={prompt}><p>{prompt}</p><p aria-hidden="true">______________________________________________________</p></section>)}{annotation&&<p>{annotation}</p>}</article>}
 </section>;
}
