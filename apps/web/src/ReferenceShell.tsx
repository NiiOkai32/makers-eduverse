import {Menu} from 'lucide-react';
import {ReferenceIcon} from './ReferenceArtwork';
import type {ReferenceIconName} from './ReferenceArtwork';
import type {WorkspaceKind} from './StudyDashboard';

type Slot={label:string;icon:ReferenceIconName;destination:string};
const link=(label:string,icon:ReferenceIconName,destination=label):Slot=>({label,icon,destination});
const common=[link('Overview','home'),link('My subjects','book'),link('Virtual labs','lab'),link('Exam centre','file','Practice & exams')];
const roleLinks:Record<WorkspaceKind,Slot[]>={
 student:[...common,link('My study plan','clock','Study planner'),link('AI tutor','chat','Ask a question'),link('My progress','chart'),link('Digital library','book','Curriculum')],
 teacher:[link('Overview','home'),link('Lesson planner','book'),link('Scheme of learning','clock'),link('Teaching slides','screen'),link('Assessment builder','file'),link('Teaching labs','lab','Virtual labs'),link('My teaching groups','users','Classroom workspace'),link('Gradebook','chart')],
 parent:[link('Overview','home'),link('Learning progress','chart','Family learning'),link('Study schedule','clock'),link('Home learning','book'),link('Safety & consent','check','Safety & family')]
};
const extras=[
 link('Educational search','book'),link('Learning roadmap','chart'),link('Student studio','book'),
 link('Revision notebook','clock'),link('Saved lessons','book'),link('Study planner','clock'),link('Updates','clock'),
 link('How to use','book'),link('Learning support','chat'),link('Ask a question','chat'),link('Safety & family','check'),link('Curriculum','book')
];
const guestUnavailable=new Set(['Study planner','Ask a question','My progress','Saved lessons','Revision notebook','Updates','Safety & family','Learning support']);

export function ReferenceHeader({kind,signedIn,readOnly,dark,query,onQuery,onOpen,onRole,onToggle,onSignIn,onHome}:{
 kind:WorkspaceKind;signedIn:boolean;readOnly:boolean;dark:boolean;query:string;onQuery:(value:string)=>void;
 onOpen:()=>void;onRole:(value:WorkspaceKind|'account')=>void;onToggle:()=>void;onSignIn:()=>void;onHome:()=>void;
}){
 return <header className="ref-header">
  <button type="button" className="ref-brand" onClick={onHome} aria-label="Makers EduVerse home">
   <span className="ref-logo" aria-hidden="true">M <span>✦</span></span>
   <span>Makers EduVerse<small>LEARN • EXPLORE • CREATE</small></span>
  </button>
  <form className="ref-search" role="search" onSubmit={event=>{event.preventDefault();onOpen()}}>
   <span aria-hidden="true">⌕</span><input aria-label="Search resources" placeholder="Search lessons, subjects, resources" value={query} onChange={event=>onQuery(event.target.value)}/>
  </form>
  <select className="ref-role" aria-label="Switch workspace" value={kind} onChange={event=>onRole(event.target.value as WorkspaceKind|'account')}>
   {(['student','teacher','parent'] as const).filter(role=>signedIn||readOnly?role===kind:true).map(role=><option key={role} value={role}>{role[0].toUpperCase()+role.slice(1)}</option>)}
   {signedIn&&<option value="account">Account settings</option>}
  </select>
  <button type="button" className="ref-icon-button" aria-label={dark?'Use light theme':'Use dark theme'} onClick={onToggle}>{dark?'☀':'☾'}</button>
  {!signedIn&&!readOnly&&<button type="button" className="ref-sign-in" onClick={onSignIn}>Sign in</button>}
 </header>;
}

export function ReferenceNavigation({kind,page,home,activeLesson,readOnly,showAcademic,showTeaching,menuOpen,navigate,openMenu}:{
 kind:WorkspaceKind;page:string;home:string;activeLesson:boolean;readOnly:boolean;menuOpen:boolean;
 showAcademic:boolean;showTeaching:boolean;navigate:(destination:string)=>void;openMenu:()=>void;
}){
 const slots=roleLinks[kind].filter(({destination})=>!readOnly||!guestUnavailable.has(destination));
 const more=(kind==='student'?extras:[...extras,...common.slice(1),link('Teaching tools','book'),link('My progress','chart')])
  .filter(({destination})=>(!readOnly||!guestUnavailable.has(destination))&&(kind==='teacher'||destination!=='Teaching tools')&&!slots.some(item=>item.destination===destination));
 if(showAcademic)more.unshift(link('Academic history','file'));
 if(showTeaching&&kind!=='teacher')more.unshift(link('Classroom workspace','users'));
 const active=(destination:string)=>!activeLesson&&page===(destination==='Overview'?home:destination);
 const navButton=({label,icon,destination}:Slot)=> <button type="button" className="ref-nav-button" key={destination} title={label} aria-label={label} aria-current={active(destination)?'page':undefined} onClick={()=>navigate(destination==='Overview'?home:destination)}><ReferenceIcon name={icon}/><span>{label}</span></button>;
 return <aside className="ref-sidebar" aria-label="Workspace sidebar">
  <nav aria-label="Workspace navigation">
   <div className="ref-nav-label">WORKSPACE</div>{slots.map(navButton)}
   <details className="ref-more"><summary>More tools</summary>{more.map(navButton)}</details>
   <button id="open-app-navigation" type="button" className="ref-nav-button ref-mobile-menu" aria-label="Open navigation" aria-controls={menuOpen?'app-navigation':undefined} aria-expanded={menuOpen} onClick={openMenu}><Menu size={16} aria-hidden="true"/></button>
  </nav>
  <div className="ref-sidebar-bottom">
   {!readOnly&&navButton(link('Settings','settings'))}
   <p>Ghana curriculum<br/>Learning for everyone.</p>
  </div>
 </aside>;
}

