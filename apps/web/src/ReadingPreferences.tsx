import {useEffect,useState} from 'react';
import './reading-preferences.css';

export type ReadingProfile={larger:boolean;contrast:boolean;reducedMotion:boolean};
const base={larger:false,contrast:false,reducedMotion:false};
export function readReadingPreferences():ReadingProfile{
 try{
  const saved=JSON.parse(localStorage.getItem('makers-reading-preferences')||'null');
  return {larger:saved?.larger===true,contrast:saved?.contrast===true,reducedMotion:saved?.reducedMotion===true};
 }catch{return base}
}
export function applyReadingPreferences(preferences:ReadingProfile){
 document.documentElement.dataset.readingSize=preferences.larger?'large':'regular';
 document.documentElement.dataset.readingContrast=preferences.contrast?'high':'regular';
 document.documentElement.dataset.reduceMotion=String(preferences.reducedMotion);
}
export function restoreReadingPreferences(){applyReadingPreferences(readReadingPreferences())}
export default function ReadingPreferences(){
 const [preferences,setPreferences]=useState(readReadingPreferences);
 useEffect(()=>{
  applyReadingPreferences(preferences);
  try{localStorage.setItem('makers-reading-preferences',JSON.stringify(preferences))}catch{}
 },[preferences]);
 return <section className="reading-preferences" aria-labelledby="reading-preferences-title">
  <h3 id="reading-preferences-title">Reading preferences</h3>
  <p>These settings are saved on this device.</p>
  <label><input type="checkbox" checked={preferences.larger} onChange={e=>setPreferences({...preferences,larger:e.target.checked})}/> Larger learning text</label>
  <label><input type="checkbox" checked={preferences.contrast} onChange={e=>setPreferences({...preferences,contrast:e.target.checked})}/> High contrast</label>
  <label><input type="checkbox" checked={preferences.reducedMotion} onChange={e=>setPreferences({...preferences,reducedMotion:e.target.checked})}/> Reduce motion</label>
 </section>;
}
