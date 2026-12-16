import {useEffect,useMemo,useState} from 'react';
import type {Request} from './Roadmap';

export type SearchResult={kind:string;id:string;title:string;description:string;levels:string[];keywords:string[];lessonId?:string;url?:string;entryKind?:string};
const labels:Record<string,string>={lesson:'Lesson',subject:'Subject',assessment:'Assessment',lab:'Virtual lab',simulation:'Simulation',revision:'Revision and activities',definition:'Definition',document:'Curriculum document',indicator:'Published indicator',personal:'Your learning materials',teaching:'Your teaching materials'};
const terms=(text:string):string[]=>text.normalize('NFKD').replace(/\p{Mark}/gu,'').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];
const synonyms=[['maths','math','mathematics'],['quiz','test','assessment'],['lab','laboratory','experiment'],['ict','computing','information technology'],['rme','religious and moral education']];
const queryWords=(query:string)=>terms(query).map(word=>synonyms.find(group=>group.includes(word))??[word]);

export default function EducationalSearch({request,userId,level,onOpen,externalQuery,onQuery}:{request:Request;userId?:string;level?:string;onOpen:(result:SearchResult)=>void;externalQuery?:string;onQuery?:(value:string)=>void}){
 const [catalogue,setCatalogue]=useState<SearchResult[]>([]),[privateRows,setPrivateRows]=useState<SearchResult[]>([]);
 const [localQuery,setLocalQuery]=useState(''),[kind,setKind]=useState(''),[onlyLevel,setOnlyLevel]=useState(false);
 const query=externalQuery??localQuery;
 const setQuery=onQuery??setLocalQuery;
 const [loaded,setLoaded]=useState(false),[issue,setIssue]=useState(''),[privateIssue,setPrivateIssue]=useState('');
 useEffect(()=>{
  let current=true;
  request('/search/catalogue').then((rows:SearchResult[])=>{if(current){setCatalogue(rows);setLoaded(true)}}).catch(error=>{if(current)setIssue(error.message)});
  return()=>{current=false};
 },[request]);
 useEffect(()=>{
  let current=true;
  setPrivateRows([]);
  setPrivateIssue('');
  if(userId)request('/search/personal').then((rows:SearchResult[])=>{if(current)setPrivateRows(rows)}).catch(()=>{if(current)setPrivateIssue('Personal search is temporarily unavailable.')});
  return()=>{current=false};
 },[request,userId]);
 const rows=useMemo(()=>[...catalogue,...privateRows].map(row=>({
  row,title:terms(row.title),content:terms([row.description,...row.keywords].join(' '))
 })),[catalogue,privateRows]);
 const matches=useMemo(()=>{
  const words=queryWords(query);
  return rows.flatMap(({row,title,content})=>{
   if(kind&&row.kind!==kind||onlyLevel&&row.levels.length&&!row.levels.includes(level??''))return [];
   let score=level&&row.levels.includes(level)?2:0;
   for(const alternatives of words){
    if(alternatives.some(word=>title.includes(word)))score+=10;
    else if(alternatives.some(word=>title.some(token=>token.startsWith(word))))score+=7;
    else if(alternatives.some(word=>word.includes(' ')?content.join(' ').includes(word):content.some(token=>token.startsWith(word))))score+=3;
    else return [];
   }
   return [{row,score}];
  }).sort((a,b)=>b.score-a.score||a.row.title.localeCompare(b.row.title));
 },[query,kind,onlyLevel,level,rows]);
 return <section className="panel" aria-label="Search learning materials">
  <h2>Find learning materials</h2>
  <div className="workspace-controls">
   <label>Search terms<input id="education-search-input" type="search" placeholder="Try fractions or voltmeter" value={query} onChange={event=>setQuery(event.target.value)} maxLength={120} list="learning-search-suggestions"/></label>
   <datalist id="learning-search-suggestions">{query.trim()&&matches.slice(0,5).map(({row})=><option key={row.kind+row.id} value={row.title}/>)}</datalist>
   <label>Material type<select value={kind} onChange={event=>setKind(event.target.value)}><option value="">All materials</option>
    {Object.entries(labels).filter(([key])=>catalogue.some(row=>row.kind===key)||privateRows.some(row=>row.kind===key)).map(([key,label])=><option value={key} key={key}>{label}</option>)}
   </select></label>
   {level&&<label><input type="checkbox" checked={onlyLevel} onChange={event=>setOnlyLevel(event.target.checked)}/> My year and general resources</label>}
  </div>
  {issue&&<p role="alert">{issue}</p>}
  {privateIssue&&<p role="status">{privateIssue}</p>}
  {loaded&&<p role="status">{matches.length} {matches.length===1?'result':'results'}{matches.length>30?' · First 30 shown':''}</p>}
  <ul className="workspace-list">{matches.slice(0,30).map(({row})=><li key={row.kind+':'+row.id}>
   <strong>{row.title}</strong><small>{labels[row.kind]}{row.levels.length===1?' · '+row.levels[0]:''}</small>
   {row.description&&<p>{row.description}</p>}
   {row.url?<a href={row.url} target="_blank" rel="noreferrer">Open source</a>:<button className="text-link" type="button" onClick={()=>onOpen(row)}>Open {labels[row.kind].toLowerCase()}</button>}
  </li>)}</ul>
 </section>;
}
