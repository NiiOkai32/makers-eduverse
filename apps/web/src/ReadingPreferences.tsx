import {useEffect,useState} from 'react';
import './reading-preferences.css';

type Preferences={larger:boolean;contrast:boolean};
const base={larger:false,contrast:false};
function read():Preferences{
 try{
  const saved=JSON.parse(localStorage.getItem('makers-reading-preferences')||'null');
  return {larger:saved?.larger===true,contrast:saved?.contrast===true};
 }catch{return base}
}
function apply(preferences:Preferences){
 document.documentElement.dataset.readingSize=preferences.larger?'large':'regular';
 document.documentElement.dataset.readingContrast=preferences.contrast?'high':'regular';
}
export function restoreReadingPreferences(){apply(read())}
export default function ReadingPreferences(){
 const [preferences,setPreferences]=useState(read);
 useEffect(()=>{
  apply(preferences);
  try{localStorage.setItem('makers-reading-preferences',JSON.stringify(preferences))}catch{}
 },[preferences]);
 return <section className="reading-preferences" aria-labelledby="reading-preferences-title">
  <h3 id="reading-preferences-title">Reading preferences</h3>
  <p>These settings are saved on this device.</p>
  <label><input type="checkbox" checked={preferences.larger} onChange={e=>setPreferences({...preferences,larger:e.target.checked})}/> Larger learning text</label>
  <label><input type="checkbox" checked={preferences.contrast} onChange={e=>setPreferences({...preferences,contrast:e.target.checked})}/> High contrast</label>
 </section>;
}
