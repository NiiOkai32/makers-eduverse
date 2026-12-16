import {useEffect,useState} from 'react';
import type {RefObject} from 'react';
import {Maximize2,Minimize2} from 'lucide-react';

export default function FullscreenButton({target}:{target:RefObject<HTMLElement|null>}){
 const [active,setActive]=useState(false),[message,setMessage]=useState('');
 useEffect(()=>{
  const update=()=>setActive(document.fullscreenElement===target.current&&Boolean(target.current));
  document.addEventListener('fullscreenchange',update);
  return()=>document.removeEventListener('fullscreenchange',update);
 },[target]);
 if(!document.fullscreenEnabled)return null;
 async function toggle(){
  if(!target.current)return;
  setMessage('');
  try{
   if(active)await document.exitFullscreen();
   else await target.current.requestFullscreen();
  }catch{setMessage('Full-screen mode is unavailable. Continue using the lab here.')}
 }
 return <div>
  <button type="button" className="secondary" onClick={()=>void toggle()}>{active?<Minimize2 size={16} aria-hidden="true"/>:<Maximize2 size={16} aria-hidden="true"/>}{active?'Exit full screen':'Full screen'}</button>
  {message&&<p role="status">{message}</p>}
 </div>;
}
