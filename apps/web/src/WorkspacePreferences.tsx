import {useEffect,useRef,useState} from 'react';
import {applyReadingPreferences,readReadingPreferences} from './ReadingPreferences';
import type {ReadingProfile} from './ReadingPreferences';
import {SubjectPreferences} from './SubjectDiscovery';
import type {Preferences} from './SubjectDiscovery';
import type {Subject} from '../../../packages/curriculum/subjects.mjs';
import type {Request} from './Roadmap';

type RecordValue<T>={revision:number;value:T};

export default function WorkspacePreferences({request,subjects,level,learning,onSaveLearning}:{request:Request;subjects:Subject[];level:string;learning:Preferences;onSaveLearning:(value:Preferences)=>void}){
 const [reader,setReader]=useState<RecordValue<ReadingProfile>|null>(null),[study,setStudy]=useState<RecordValue<Preferences>|null>(null);
 const [message,setMessage]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const mounted=useRef(false);
 async function load(){
  const [reading,preferences]=await Promise.all([request('/workspace/preferences/reading'),request('/workspace/preferences/learning')]);
  setReader(reading.revision===0?{revision:0,value:readReadingPreferences()}:reading);
  setStudy(preferences.revision===0?{revision:0,value:learning}:preferences);
 }
 useEffect(()=>{
  mounted.current=true;
  void load().catch(failure=>setError(failure.message));
  return ()=>{mounted.current=false};
 },[request]);
 async function save(kind:'reading'|'learning'){
  setBusy(true);setMessage('');setError('');
  try{
   if(kind==='reading'&&reader){
    const result=await request('/workspace/preferences/reading','PUT',reader);
    if(!mounted.current)return;
    setReader(result);applyReadingPreferences(result.value);
   }else if(kind==='learning'&&study){
    const result=await request('/workspace/preferences/learning','PUT',study);
    if(!mounted.current)return;
    setStudy(result);onSaveLearning(result.value);
   }
   setMessage('Preferences saved to your account.');
  }catch(failure){setError((failure as Error).message)}
  finally{setBusy(false)}
 }
 return <section className="reading-preferences" aria-label="Account workspace preferences">
  <h3>Preferences across devices</h3>
  {reader&&<>
   <fieldset disabled={busy}>
    <legend>Reading preferences</legend>
    {Object.entries({larger:'Larger learning text',contrast:'High contrast',reducedMotion:'Reduce motion'}).map(([key,label])=><label key={key}><input type="checkbox" checked={reader.value[key as keyof ReadingProfile]} onChange={event=>setReader({...reader,value:{...reader.value,[key]:event.target.checked}})}/> {label}</label>)}
   </fieldset>
   <button type="button" className="secondary" disabled={busy} onClick={()=>void save('reading')}>Save reading preferences</button>
  </>}
  {study&&subjects.length>0&&<>
   <fieldset disabled={busy}><legend>Learning preferences</legend><SubjectPreferences subjects={subjects} level={level} value={study.value} onChange={value=>setStudy({...study,value})} synced/></fieldset>
   <button type="button" className="secondary" disabled={busy} onClick={()=>void save('learning')}>Save learning preferences</button>
  </>}
  {message&&<p role="status">{message}</p>}
  {error&&<p role="alert">{error} <button type="button" className="text-link" onClick={()=>{setError('');void load().catch(failure=>setError(failure.message))}}>Reload account preferences</button></p>}
 </section>;
}
