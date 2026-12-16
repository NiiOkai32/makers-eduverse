import {useEffect,useState} from 'react';
import type {Request} from './Roadmap';

type Update={id:string;kind:string;title:string;date:string;page:string};

export default function LearningUpdates({request,onNavigate}:{request:Request;onNavigate:(page:string)=>void}){
 const [items,setItems]=useState<Update[]|null>(null),[error,setError]=useState('');
 useEffect(()=>{
  let current=true;
  request('/workspace/updates').then(items=>{if(current)setItems(items)}).catch(failure=>{if(current)setError(failure.message)});
  return()=>{current=false};
 },[request]);
 return <section className="panel">
  <h2>Learning reminders</h2>
  {error&&<p role="alert">{error}</p>}
  {!items&&!error&&<p role="status">Loading reminders…</p>}
  {items?.length===0&&<p>No study goals, assignment deadlines or revisions are due this week.</p>}
  {items&&items.length>0&&<ul className="workspace-list">{items.map(item=><li key={item.id}>
   <strong>{item.title}</strong><small>{item.kind} · {item.date}</small>
   <button type="button" className="text-link" onClick={()=>onNavigate(item.page)}>Open {item.page.toLowerCase()}</button>
  </li>)}</ul>}
 </section>;
}
