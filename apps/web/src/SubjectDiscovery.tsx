import {useId,useState} from 'react';
import {normalizeSubject,programmeNames} from '../../../packages/curriculum/subjects.mjs';
import type {Subject} from '../../../packages/curriculum/subjects.mjs';
import './subjects.css';

const tokens=(value:string)=>normalizeSubject(value).split(' ').filter(Boolean);
export function matchesSearch(value:string,fields:string[]){
 const candidate=normalizeSubject(fields.join(' '));
 return tokens(value).every(word=>candidate.includes(word));
}
export type Preferences={programme:string;subjects:string[]};
export const emptyPreferences:Preferences={programme:'',subjects:[]};
export function readPreferences(userId:string):Preferences{
 try{
  const value=JSON.parse(localStorage.getItem('makers-subjects-'+userId)||'null');
  if(value&&Array.isArray(value.subjects))return {
   programme:programmeNames.includes(value.programme)?value.programme:'',
   subjects:value.subjects.filter((v:unknown):v is string=>typeof v==='string')
  };
 }catch{}
 return emptyPreferences;
}

export function SubjectPreferences({subjects,level,value,onChange,synced=false}:{synced?:boolean;subjects:Subject[];level:string;value:Preferences;onChange:(v:Preferences)=>void}){
 return <details className="subject-preferences"><summary>Choose learning subjects (optional)</summary>
  <p>{synced?'Save your choices to use them across your devices.':'Choices apply on this device.'} You can still browse other subjects. Your school confirms its offered subjects and combinations.</p>
  {level.startsWith('SHS ')&&<label>Programme of interest<select value={value.programme} onChange={e=>onChange({...value,programme:e.target.value})}><option value="">Any programme</option>{programmeNames.map(programme=><option key={programme}>{programme}</option>)}</select></label>}
  <div className="subject-filters">{subjects.filter(s=>s.levels.includes(level)).map(subject=><div key={subject.id}>
   <label><input type="checkbox" checked={value.subjects.includes(subject.id)}
    onChange={e=>onChange({...value,subjects:e.target.checked?[...value.subjects,subject.id]:value.subjects.filter(id=>id!==subject.id)})}/>{subject.name}</label>
  </div>)}</div>
 </details>;
}

export default function SubjectDiscovery({subjects,stage,year,query,selected,onSelect,onShowYear,preferences,lessonLevels}:{subjects:Subject[];stage:string;year:string;query:string;selected:string;onSelect:(id:string)=>void;onShowYear:(id:string,year:string)=>void;preferences:Preferences;lessonLevels:Record<string,string>}){
 const [programme,setProgramme]=useState(preferences.programme),[category,setCategory]=useState(''),[classification,setClassification]=useState(''),[picked,setPicked]=useState(false);
 const title=useId();
 const byLevel=subjects.filter(subject=>subject.offerings.some(o=>(stage==='all'||o.stage===stage)&&(year==='all'||o.levels.includes(year))));
 const matches=byLevel.filter(subject=>
  (!programme||subject.programmes.includes(programme)||subject.classification==='core')&&
  (!category||subject.category===category)&&(!classification||subject.classification===classification)&&
  (!picked||preferences.subjects.includes(subject.id))&&matchesSearch(query,[subject.name,...subject.aliases,subject.category]));
 const showCatalogue=!selected;
 const selectedSubject=subjects.find(s=>s.id===selected);
 const shown=showCatalogue?matches:selectedSubject?[selectedSubject]:[];
 return <section className="subject-directory" aria-labelledby={title}>
  <details className="panel subject-discovery" open={query.trim()?true:undefined}>
   <summary id={title}>Browse subjects and programmes</summary>
   <p>Programme filters suggest related subjects. Confirm your combination with your school and check your assessment cohort.</p>
   <div className="subject-filters">
    <label>Programme<select value={programme} onChange={e=>{setProgramme(e.target.value);onSelect('')}}><option value="">All programmes</option>{programmeNames.map(item=><option key={item}>{item}</option>)}</select></label>
    <label>Category<select value={category} onChange={e=>{setCategory(e.target.value);onSelect('')}}><option value="">All categories</option>{[...new Set(byLevel.map(s=>s.category))].sort().map(item=><option key={item}>{item}</option>)}</select></label>
    <label>Subject type<select value={classification} onChange={e=>{setClassification(e.target.value);onSelect('')}}><option value="">All subject types</option><option value="core">Core</option><option value="elective">Elective</option><option value="check guidance">See stage guidance</option></select></label>
    {preferences.subjects.length>0&&<label><span>Learning preferences</span><span><input type="checkbox" checked={picked} onChange={e=>{setPicked(e.target.checked);onSelect('')}}/> Show my chosen subjects</span></label>}
   </div>
   {selected&&<button className="secondary subject-action" onClick={()=>onSelect('')}>Clear subject filter</button>}
   <p>{shown.length} {shown.length===1?'subject':'subjects'} in this view</p>
   <div className="subject-grid">{shown.map(subject=>{
    const available=subject.lessonIds.filter(id=>lessonLevels[id]&&(stage==='all'||subject.offerings.some(o=>o.stage===stage&&o.levels.includes(lessonLevels[id]))));
    const ids=available.filter(id=>year==='all'||lessonLevels[id]===year);
    const alternateYear=!ids.length&&available.length?lessonLevels[available[0]]:null;
    return <article className="panel subject-card" key={subject.id}>
     <span className="tag">{subject.category}</span><h3>{subject.name}</h3>
     <p>{subject.offerings.filter(o=>stage==='all'||o.stage===stage).map(o=>o.stage==='Primary'?'Basic School':o.stage).join(' · ')}</p>
     {subject.aliases.length>0&&<p>Also search for {subject.aliases.slice(0,3).join(', ')}.</p>}
     <p>{ids.length?ids.length+' original '+(ids.length===1?'lesson':'lessons')+' available':'Learning material pending for this selection'}</p>
     <details><summary>Curriculum sources</summary><ul>{subject.offerings.filter(o=>stage==='all'||o.stage===stage).map(o=><li key={o.stage}><a href={o.documents[0]?.url||o.url} target="_blank" rel="noreferrer">{o.version}</a> · {o.stage}</li>)}</ul><p>Indicator mapping and cohort checks pending.</p></details>
     {ids.length>0&&<button className="secondary" type="button" aria-pressed={selected===subject.id} onClick={()=>onSelect(selected===subject.id?'':subject.id)}>Filter lessons for {subject.name}</button>}
     {alternateYear&&<button className="secondary" type="button" onClick={()=>onShowYear(subject.id,alternateYear)}>See {subject.name} lessons for {alternateYear}</button>}
    </article>;
   })}</div>
  </details>
  {selectedSubject&&<p className="subject-notice">Lesson filter · {selectedSubject.name} <button className="text-link" onClick={()=>onSelect('')}>Show all subjects</button></p>}
 </section>;
}
