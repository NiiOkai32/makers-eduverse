import {useEffect,useState} from 'react';
import {BookOpen,ChevronRight,Compass,LockKeyhole} from 'lucide-react';
import {levels} from '../../../packages/learning/levels.mjs';
import type {LessonSummary} from './lessonTypes';
import './pathways.css';

export type Request=(path:string,method?:string,data?:unknown)=>Promise<any>;
type Learner={id:string;role:string;level:string};
type Reference={id:string;title:string;level:string};
type Mapping={indicatorCode:string;standardCode:string;strand:string;subStrand:string;definition:string;frameworkEdition:string;cohort:string;page:number;sourceURL:string};
type Candidate={url:string;code:string;page:number;note:string;placementReview?:boolean};
type PathLesson=Reference&{subject:string;objective:string;status:string;pending:boolean;prerequisites:{kind:string;met:boolean;options:Reference[]}[];revision:Reference[];mapping:Mapping|null;candidate:Candidate|null;homeActivity:string|null;understanding:{band:string|null;best:number|null;practicalRequired:boolean;needsConfirmation:boolean;revisit:string[]}};
type Schedule={academicYear:string;level:string;periods:{label:string;start:string;end:string}[];weeks:{period:number;week:number;kind:string;lessonIds:string[]}[];thresholds:number[]};
type Path={level:string;sequenceStatus:string;lessons:PathLesson[];next:PathLesson|null;mastered:number;total:number;schedules:Schedule[]};
type Diagnostic={id:string;title:string;lessonId:string;level:string;subject:string;used:boolean;questions:{prompt:string;options?:string[]}[]};
const labels:Record<string,string>={available:'Available to learn',mastered:'Mastered',currently_learning:'Currently learning',revision_required:'Revision recommended',practice_recommended:'Practice recommended',completed:'Completed',prerequisites_pending:'Prerequisites pending'};
export async function openGuided(request:Request,user:Learner|null,lesson:LessonSummary,open:(l:LessonSummary)=>void){
 if(user)await request('/pathways/start','POST',{id:lesson.id});
 open(lesson);
}
export function LessonPathContext({lessonId,user,request,onOpen}:{lessonId:string;user:{id:string}|null;request:Request;onOpen?:(id:string)=>void}){
 const [state,S]=useState<(PathLesson&{next:PathLesson|null})|null>(null);
 useEffect(()=>{let current=true;if(user)request('/pathways/lesson/'+lessonId).then(r=>{if(current)S(r)}).catch(()=>{});return()=>{current=false}},[lessonId,user?.id]);
 if(!state)return null;
 return <aside className="path-lesson-context"><strong>{labels[state.status]||state.status}</strong>
 {state.understanding.band&&<p>{state.understanding.band} in the current roadmap.</p>}
 {state.understanding.needsConfirmation&&<p>Try a different starting check or ask your teacher to review how you solved a fresh example before advancing.</p>}
 {!!state.understanding.revisit.length&&<details><summary>Ideas to revisit in the worked examples</summary><ul>{state.understanding.revisit.map((prompt,i)=><li key={i}>{prompt}</li>)}</ul></details>}
 {state.understanding.practicalRequired&&<p>This lesson needs a teacher-reviewed practical demonstration to show mastery.</p>}
 {state.revision.length>0&&<><p>{state.pending?'Build these foundations before the guided assessment.':'Refresh these foundations if you need a reminder.'}</p><ul>{state.revision.map(l=><li key={l.id}>{onOpen?<button className="text-link" onClick={()=>onOpen(l.id)}>{l.title} ({l.level})</button>:l.title}</li>)}</ul></>}
 {state.candidate&&!state.mapping&&<p>Source comparison pending educator review. {state.candidate.note} <a href={state.candidate.url+'#page='+state.candidate.page} target="_blank" rel="noreferrer">{state.candidate.code}, page {state.candidate.page}</a></p>}
 {state.mapping&&<p>Reviewed mapping {state.mapping.indicatorCode} · {state.mapping.cohort}. <a href={state.mapping.sourceURL+'#page='+state.mapping.page} target="_blank" rel="noreferrer">Source page {state.mapping.page}</a></p>}
 {state.next&&onOpen&&<button className="text-link" onClick={()=>onOpen(state.next!.id)}>Next available topic: {state.next.title}<ChevronRight size={15}/></button>}
 </aside>;
}
type Recommendation={kind:'foundation'|'lesson'|'challenge';id:string;title:string;why:string};
export default function Roadmap({user,lessons,request,open,openChallenge}:{openChallenge?:(lesson:LessonSummary)=>void;user:Learner|null;lessons:LessonSummary[];request:Request;open:(l:LessonSummary)=>void}){
 const [level,L]=useState(user?.level||'JHS 1'),[subject,S]=useState(''),[path,P]=useState<Path|null>(null),[error,E]=useState(''),[busy,B]=useState(false),[checks,C]=useState<Diagnostic[]>([]),[diagnostic,D]=useState<Diagnostic|null>(null),[feedback,F]=useState(''),[refresh,R]=useState(0),[recommendation,setRecommendation]=useState<Recommendation|null>(null);
 const subjects=[...new Set(lessons.filter(l=>l.level===level).map(l=>l.subject))].sort();
 const start=async(id:string,guided=true)=>{const lesson=lessons.find(l=>l.id===id);if(!lesson||busy)return;E('');B(true);try{if(guided)await openGuided(request,user,lesson,open);else open(lesson)}catch(e){E((e as Error).message)}finally{B(false)}};
 useEffect(()=>{let current=true;P(null);E('');const url=(user?'/pathways/me':'/pathways/public')+'?level='+encodeURIComponent(level)+(subject?'&subject='+encodeURIComponent(subject):'');request(url).then(r=>{if(current)P(r)}).catch(e=>{if(current)E(e.message)});return()=>{current=false}},[level,subject,user?.id,refresh]);
 useEffect(()=>{let current=true;if(user)request('/pathways/diagnostics').then(r=>{if(current)C(r)}).catch(()=>{});return()=>{current=false}},[user?.id,refresh]);
 const pathIds=new Set(path?.lessons.flatMap(l=>[l.id,...l.revision.map(p=>p.id)])||[]);
 return <div className="pathway"><div className="path-banner"><div><Compass size={24}/><h2>Your learning roadmap</h2><p>Learn in a clear order, revisit a foundation, and pick up where you stopped.</p></div>{path?.next&&<button className="primary" disabled={busy} onClick={()=>void start(path.next!.id)}>Continue learning<ChevronRight size={18}/></button>}</div>
 <div className="path-filters"><label>Roadmap year<select value={level} onChange={e=>{L(e.target.value);S('');D(null);F('');setRecommendation(null)}}>{levels.map(l=><option key={l}>{l}</option>)}</select></label><label>Roadmap subject<select value={subject} onChange={e=>{S(e.target.value);D(null);F('');setRecommendation(null)}}><option value="">All available subjects</option>{subjects.map(s=><option key={s}>{s}</option>)}</select></label></div>
 {error&&<p role="alert" className="error">{error}</p>}
 {!path&&!error&&<p role="status">Loading your roadmap…</p>}
 {path&&<><p className="path-caption">{path.sequenceStatus}. {path.mastered} of {path.total} catalogue lessons mastered. National coverage awaits verified indicator totals.</p>
 {!!path.schedules.length&&<details className="panel"><summary>Class teaching weeks</summary>{path.schedules.map((p,i)=><section key={i}><h3>{p.academicYear}</h3>{p.periods.map((term,j)=><details key={j}><summary>{term.label} · {term.start} to {term.end}</summary><ul>{p.weeks.filter(w=>w.period===j).map(w=><li key={w.week}>Week {w.week} · {w.kind} · {w.lessonIds.map(id=>lessons.find(l=>l.id===id)?.title||id).join(', ')||'Classroom activity'}</li>)}</ul></details>)}</section>)}</details>}
 <ol className="path-steps">{path.lessons.map(l=><li className="path-step" key={l.id}><div className="path-step-icon">{l.pending?<LockKeyhole size={19}/>:<BookOpen size={19}/>}</div><div><span className="path-caption">{l.subject} · {l.level}</span><h3>{l.title}</h3><p>{l.objective}</p><span className={'path-status '+l.status}>{labels[l.status]||l.status}</span>
 {l.candidate?.placementReview&&<p>Year placement under review. This catalogue activity may be useful as extension or revision.</p>}
 {l.prerequisites.length>0&&<details><summary>{l.pending?'See what to learn first':'Review foundations'}</summary><ul>{l.prerequisites.map((g,i)=><li key={i}>{g.met?'Demonstrated':g.kind==='mandatory'?'Required':'Helpful review'}<ul>{g.options.map(p=><li key={p.id}><button className="text-link" disabled={busy} onClick={()=>void start(p.id,false)}>{p.title} ({p.level})</button></li>)}</ul></li>)}</ul></details>}
 <small>{l.mapping?'Reviewed mapping '+l.mapping.indicatorCode+' · '+l.mapping.cohort:'Makers EduVerse lesson · Indicator mapping pending'}</small></div><div><button className={l.pending?'secondary':'primary'} disabled={busy} onClick={()=>void start(l.id,!l.pending)}>{l.pending?'Preview lesson':l.status==='mastered'?'Revisit lesson':'Open lesson'}</button></div></li>)}</ol>
 {!path.lessons.length&&<p>No authored lessons for this class and subject yet.</p>}
 </>}
 {user&&<section className="panel"><h3>Check where to start</h3><p>Try a one-time starting check for an available foundational skill. You can continue with ordinary practice afterward.</p>
 <div className="path-checks">{checks.filter(c=>pathIds.has(c.lessonId)).map(c=><button className="secondary" key={c.id} disabled={c.used||busy} onClick={()=>{D(c);F('');setRecommendation(null)}}>{c.title}{c.used?' · completed':''}</button>)}</div>
 {diagnostic&&<form key={diagnostic.id} className="path-form" onSubmit={async e=>{e.preventDefault();const f=new FormData(e.currentTarget);B(true);try{const r=await request('/pathways/diagnostics/'+diagnostic.id,'POST',{answers:diagnostic.questions.map((_,i)=>f.get('answer-'+i))});F('Starting check score '+r.score+'%.');setRecommendation(r.recommendation||null);D(null);R(n=>n+1)}catch(e){E((e as Error).message)}finally{B(false)}}}><h4>{diagnostic.title}</h4>{diagnostic.questions.map((q,i)=><label key={q.prompt}>{q.prompt}{q.options?<select name={'answer-'+i} defaultValue="" required><option value="" disabled>Choose an answer</option>{q.options.map(o=><option key={o}>{o}</option>)}</select>:<input name={'answer-'+i} required maxLength={80} autoComplete="off"/>}</label>)}<button className="primary" disabled={busy}>Submit starting check</button></form>}
 {feedback&&<p role="status">{feedback}</p>}{recommendation&&<div className="recommendation"><div><strong>{recommendation.title}</strong><p>{recommendation.why}</p></div><button className="secondary" onClick={()=>{const lesson=lessons.find(item=>item.id===recommendation.id);if(recommendation.kind==='challenge'&&lesson&&openChallenge)openChallenge(lesson);else void start(recommendation.id,false)}}>{recommendation.kind==='foundation'?'Review foundation':recommendation.kind==='challenge'?'Open challenge':'Open guided lesson'}</button></div>}</section>}
 </div>;
}
export function GuardianRoadmap({studentId,request}:{studentId:string;request:Request}){
 const [path,P]=useState<Path|null>(null),[error,E]=useState('');
 return <details onToggle={e=>{if(e.currentTarget.open&&!path)request('/pathways/guardian/'+studentId).then(P).catch(e=>E(e.message))}}><summary>Learning roadmap and home practice</summary>{error&&<p role="alert">{error}</p>}{path&&<><p>{path.mastered} of {path.total} available catalogue lessons mastered in {path.level}.</p><ul>{path.lessons.map(l=><li key={l.id}>{l.title} · {labels[l.status]}</li>)}</ul>{path.next&&<p>Suggested next lesson: {path.next.title}. {path.next.homeActivity}</p>}</>}</details>;
}
