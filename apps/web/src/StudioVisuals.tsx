import {useState} from 'react';

export function speakLocal(text:string){
 if(!('speechSynthesis'in window))return false;
 const voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith('en'));
 if(!voice)return false;
 speechSynthesis.cancel();
 const spoken=new SpeechSynthesisUtterance(text);spoken.voice=voice;spoken.rate=.88;speechSynthesis.speak(spoken);return true;
}
function NumberControl({label,value,set,min,max}:{label:string;value:number;set:(v:number)=>void;min:number;max:number}){
 return <label className="studio-slider">{label}<input type="range" min={min} max={max} value={value} onChange={e=>set(Number(e.target.value))}/><output>{value}</output></label>;
}
export function ActivityModel({visual,program=[]}:{visual?:string;program?:string[]}){
 const [value,V]=useState(3),[angle,A]=useState(20),[sequenceStep,SS]=useState(0);
 if(visual==='fraction')return <div className="studio-model"><NumberControl label="Pieces shared" value={value} set={V} min={0} max={8}/><div className="studio-pieces" aria-hidden="true">{Array.from({length:8},(_,i)=><span key={i} className={i<value?'filled':''}/>)}</div><p>{value} of 8 equal pieces are selected.</p></div>;
 if(visual==='cell')return <svg className="studio-diagram" viewBox="0 0 350 180" role="img" aria-label="Simplified animal cell. 1 is the outside membrane. 2 is the dark central nucleus. 3 is a folded oval in the cytoplasm."><ellipse cx="175" cy="90" rx="143" ry="67" fill="#dbefde" stroke="#22553f" strokeWidth="4"/><circle cx="152" cy="86" r="29" fill="#5a588f"/><ellipse cx="228" cy="104" rx="35" ry="14" fill="#f6d187" stroke="#754b20" strokeWidth="2"/><path d="M200 105q10-22 18 0t17 0t19 0" fill="none" stroke="#754b20" strokeWidth="2"/><g fontSize="16" fontWeight="700"><text x="51" y="55">1</text><text x="146" y="92" fill="#fff">2</text><text x="225" y="132">3</text></g></svg>;
 if(visual==='map'){
  let x=1,y=1,off=false;
  for(const move of program){if(move==='North')y--;if(move==='South')y++;if(move==='East')x++;if(move==='West')x--;if(x<0||x>2||y<0||y>2){off=true;break}}
  const labels=['Empty','Library','Garden','Empty','Market','School','Empty','Park','Empty'];
  return <div className="studio-model"><p>North is at the top. Fictional map with a three-by-three grid.</p><div className="studio-map" aria-label="Fictional town map">{labels.map((name,i)=><span key={i}>{name}{!off&&program.length>0&&i===y*3+x?' · marker':''}</span>)}</div>{program.length>0&&<p role="status">{off?'The route leaves the map. Choose different instructions.':`The marker is in row ${y+1}, column ${x+1}.`}</p>}</div>;
 }
 if(visual==='graph')return <div className="studio-model"><NumberControl label="Speed in metres per second" value={value} set={V} min={0} max={5}/><svg className="studio-diagram" viewBox="0 0 340 150" role="img" aria-label={`Position against time at ${value} metres per second. The point at 4 seconds is ${4*value} metres.`}><path d="M30 14V122H315" fill="none" stroke="currentColor"/><path d={`M30 122L290 ${122-value*19}`} fill="none" stroke="currentColor" strokeWidth="3"/><g fill="currentColor" fontSize="13"><text x="32" y="20">20 m</text><text x="266" y="143">4 s</text><text x="10" y="124">0</text></g></svg><p>After 2 seconds: {value*2} m. After 4 seconds: {value*4} m.</p></div>;
 if(visual==='circuit')return <div className="studio-model"><NumberControl label="Virtual resistance in ohms" value={value} set={V} min={1} max={12}/><p>Virtual supply: 6 V. Model current: {(6/value).toFixed(2)} A.</p></div>;
 if(visual==='timeline')return <div className="studio-model"><NumberControl label="Preview timeline position" value={sequenceStep} set={SS} min={0} max={4}/><div className="studio-timeline" aria-hidden="true">{Array.from({length:5},(_,i)=><span key={i} className={i===sequenceStep?'selected':''}>{i}</span>)}</div><p>The marker is at position {sequenceStep}. Use the clues to fill the ordered positions below.</p></div>;
 if(visual==='cube'){
  const points=Array.from({length:8},(_,i)=>{
   const x=i&1?1:-1,y=i&2?1:-1,z=i&4?1:-1,t=angle*Math.PI/180;
   const u=x*Math.cos(t)+z*Math.sin(t),w=-x*Math.sin(t)+z*Math.cos(t);
   return [145+u*41,88+y*36+w*13];
  });
  return <div className="studio-model"><NumberControl label="Cube rotation angle" value={angle} set={A} min={0} max={360}/><svg className="studio-diagram" viewBox="0 0 290 175" role="img" aria-label="Rotatable wireframe cube. All twelve edges are equal and each face is a square."><g stroke="currentColor" strokeWidth={2} fill="none">{points.flatMap(([x,y],i)=>[1,2,4].filter(bit=>!(i&bit)).map(bit=><line key={i+':'+bit} x1={x} y1={y} x2={points[i|bit][0]} y2={points[i|bit][1]}/>))}</g></svg><p>Rotation only changes the view. Every edge is 3 cm in the model.</p></div>;
 }
 return null;
}
