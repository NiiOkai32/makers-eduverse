import {useState} from 'react';
import {rayAngle,scientificOperation} from '../../../packages/learning/instruments.mjs';
import './stage-learning.css';

const operationNames={add:'Add',subtract:'Subtract',multiply:'Multiply',divide:'Divide',power:'Raise to a power',sqrt:'Square root',log:'Logarithm (base 10)',sin:'Sine (degrees)',cos:'Cosine (degrees)'};

export default function LabInstruments({onOpenLesson}:{onOpenLesson?:(id:string)=>void}){
 const [direction,setDirection]=useState(48),[guess,setGuess]=useState(''),[feedback,setFeedback]=useState('');
 const [operation,setOperation]=useState('add'),[result,setResult]=useState(''),[error,setError]=useState(false);
 const binary=['add','subtract','multiply','divide','power'].includes(operation);
 const angle=rayAngle(0,direction);
 return <details className="panel">
  <summary>Virtual measuring tools and calculator</summary>
  <div className="instruments-grid">
   <section>
    <h3>Angle measurer</h3>
    <p>Start at zero on the horizontal ray. Read the degree marks where the movable ray crosses the scale.</p>
    <figure className="angle-scale" aria-hidden="true">
     {Array.from({length:19},(_,index)=>index*10).map(number=>{
      const angle=number*Math.PI/180;
      return <span key={number} style={{left:(50+44*Math.cos(angle))+'%',top:(90-78*Math.sin(angle))+'%'}}>{number%30===0?number+'°':'·'}</span>;
     })}
     <i/><i className="moving-ray" style={{transform:'rotate(-'+direction+'deg)'}}/>
    </figure>
    <label>Move the ray <input type="range" min="0" max="180" step="1" value={direction} onChange={event=>{setDirection(Number(event.target.value));setFeedback('')}}/></label>
    <form onSubmit={event=>{event.preventDefault();const measured=Number(guess);setFeedback(Math.abs(measured-angle)<=2?'Within two degrees of the reading.':('The reading is '+angle+'°. Start at the zero end of the scale.'))}}>
     <label>Your reading in degrees <input type="number" min="0" max="180" step="1" required value={guess} onChange={event=>setGuess(event.target.value)}/></label>
     <button className="secondary">Check reading</button>
    </form>
    <details><summary>Read the angle as text</summary><p>The baseline is 0°. The movable ray is at {direction}°. The angle between them is {angle}°.</p></details>
    {feedback&&<p role="status">{feedback}</p>}
   </section>
   <section>
    <h3>Scientific calculator</h3>
    <form onSubmit={event=>{
     event.preventDefault();
     const form=new FormData(event.currentTarget);
     try{const value=scientificOperation(operation,Number(form.get('first')),binary?Number(form.get('second')):0);setError(false);setResult(Number(value.toPrecision(10)).toString())}
     catch(failure){setError(true);setResult((failure as Error).message)}
    }}>
     <label>Operation <select value={operation} onChange={event=>{setOperation(event.target.value);setResult('')}}>{Object.entries(operationNames).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
     <label>{binary?'First number':'Number'} <input name="first" type="number" required step="any"/></label>
     {binary&&<label>Second number <input name="second" type="number" required step="any"/></label>}
     <button className="secondary">Calculate</button>
    </form>
    {result&&<p role={error?'alert':'status'}>{error?result:'Result '+result}</p>}
    {onOpenLesson&&<button type="button" className="text-link" onClick={()=>onOpenLesson('shs-2-right-triangle-trigonometry')}>Open right triangle trigonometry</button>}
   </section>
  </div>
 </details>;
}
