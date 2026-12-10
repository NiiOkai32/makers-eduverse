import {useRef,useState} from 'react';
import type {PointerEvent} from 'react';
export type Point=[number,number];
export type BoardShape={kind:'ink'|'line'|'rectangle'|'circle'|'axes';points:Point[]};
const W=600,H=360;
function Drawing({shape}:{shape:BoardShape}){
 const [[x,y]]=shape.points,[a,b]=shape.points.at(-1)!;
 if(shape.kind==='rectangle')return <rect x={Math.min(x,a)} y={Math.min(y,b)} width={Math.abs(a-x)} height={Math.abs(b-y)}/>;
 if(shape.kind==='circle')return <circle cx={x} cy={y} r={Math.hypot(a-x,b-y)}/>;
 if(shape.kind==='axes')return <g><path d={`M 15 ${y} H 585 M ${x} 15 V 345`}/>{Array.from({length:19},(_,i)=>i*30+30).map(v=><path key={v} d={`M ${v} ${y-4} v 8`}/>)}{Array.from({length:11},(_,i)=>i*30+30).map(v=><path key={v} d={`M ${x-4} ${v} h 8`}/>)}</g>;
 return <polyline points={shape.points.map(p=>p.join(',')).join(' ')}/>;
}
export default function StudyBoard({shapes,onChange}:{shapes:BoardShape[];onChange:(next:BoardShape[])=>void}){
 const [kind,K]=useState<BoardShape['kind']>('ink'),[scratch,S]=useState<BoardShape|null>(null),[history,HIS]=useState<BoardShape[][]>([]);
 const [eraseIndex,EI]=useState(0),[status,T]=useState('');
 const draft=useRef<BoardShape|null>(null),svg=useRef<SVGSVGElement>(null);
 const apply=(next:BoardShape[])=>{HIS(list=>[...list.slice(-29),shapes]);onChange(next)};
 const add=(shape:BoardShape)=>{
  if(shapes.length>=80||JSON.stringify([...shapes,shape]).length>14000){T('This page is full. Save it and start a new whiteboard.');return}
  apply([...shapes,shape]);T('Mark added.');
 };
 const position=(event:PointerEvent<SVGSVGElement>):Point=>{
  const matrix=svg.current?.getScreenCTM()?.inverse();
  const {x,y}=matrix?new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix):{x:0,y:0};
  return [Math.round(Math.max(0,Math.min(W,x))),Math.round(Math.max(0,Math.min(H,y)))];
 };
 return <div className="studio-board">
  <div className="studio-actions"><label>Whiteboard tool<select value={kind} onChange={e=>K(e.target.value as BoardShape['kind'])}><option value="ink">Freehand pen</option><option value="line">Line</option><option value="rectangle">Rectangle</option><option value="circle">Circle</option><option value="axes">Graph axes</option></select></label>
   <button type="button" className="secondary" disabled={!history.length} onClick={()=>{onChange(history.at(-1)!);HIS(history.slice(0,-1));T('Last change undone.')}}>Undo whiteboard change</button>
   <label>Mark to erase<select value={Math.min(eraseIndex,Math.max(0,shapes.length-1))} onChange={e=>EI(Number(e.target.value))} disabled={!shapes.length}>{shapes.length?shapes.map((v,i)=><option key={i} value={i}>{i+1}. {v.kind}</option>):<option value={0}>No marks</option>}</select></label>
   <button type="button" className="secondary" disabled={!shapes.length} onClick={()=>{apply(shapes.filter((_,i)=>i!==Math.min(eraseIndex,shapes.length-1)));T('Mark erased.')}}>Erase selected mark</button>
  </div>
  <svg ref={svg} viewBox="0 0 600 360" role="img" aria-label="Drawing surface. For keyboard input, use Add a mark using coordinates below." onPointerDown={e=>{
   if(draft.current||!e.isPrimary||e.button!==0)return;
   e.currentTarget.setPointerCapture(e.pointerId);
   const p=position(e);draft.current={kind,points:[p,p]};S(draft.current);
  }} onPointerMove={e=>{
   if(!draft.current||!e.isPrimary)return;
   const p=position(e),q=draft.current;
   draft.current={...q,points:q.kind==='ink'?[...q.points.slice(0,119),p]:[q.points[0],p]};S(draft.current);
  }} onPointerUp={e=>{
   if(!draft.current||!e.isPrimary)return;
   const q=draft.current;draft.current=null;S(null);add(q);
  }} onPointerCancel={()=>{draft.current=null;S(null)}}>
   <g fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">{shapes.map((s,i)=><Drawing key={i} shape={s}/>)}{scratch&&<Drawing shape={scratch}/>}</g>
  </svg>
  <details><summary>Add a mark using coordinates</summary>
   <p>Coordinates start at the top left. X increases to the right and Y increases downward. For circles, the first point is the centre. For axes, the first point is the origin.</p>
   <CoordinateTools kind={kind} onAdd={add}/>
  </details>
  <p role="status">{status} {shapes.length} of 80 marks on this board.</p>
 </div>;
}
function CoordinateTools({kind,onAdd}:{kind:BoardShape['kind'];onAdd:(shape:BoardShape)=>void}){
 const [values,V]=useState(['80','80','180','140']);
 const names=['Start x','Start y','End x','End y'];
 return <div className="studio-coordinates">{names.map((label,i)=><label key={label}>{label}<input type="number" min={0} max={i%2?H:W} value={values[i]} onChange={e=>V(values.map((v,j)=>i===j?e.target.value:v))}/></label>)}
  <button type="button" className="secondary" disabled={values.some((v,i)=>v.trim()===''||!Number.isFinite(Number(v))||Number(v)<0||Number(v)>(i%2?H:W))} onClick={()=>onAdd({kind:kind==='ink'?'line':kind,points:[[Number(values[0]),Number(values[1])],[Number(values[2]),Number(values[3])]]})}>Add coordinate mark</button>
 </div>;
}
