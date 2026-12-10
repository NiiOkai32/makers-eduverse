import SafetyHelp from './SafetyHelp';
import './safety.css';
import {useEffect,useRef,useState} from 'react';
import {MessageCircle,X,Send,Trash2,Download,RefreshCw,BookOpen,Square} from 'lucide-react';
import {downloadFile} from './files';
import './chat.css';
export type ChatContext={kind:'lesson'|'lab';id:string;title:string};
type Message={id:string;role:'user'|'assistant';content:string;accepted:boolean;failed?:boolean;kind?:string;context?:ChatContext;references?:{title:string;url:string}[]};
type Eligibility={allowed:boolean;code:string;message:string;mode:{label:string};dailyMinutes:number;usedSeconds:number};
type Status={available:boolean;message:string;code:string};
type Props={user:{id:string;level:string}|null;open:boolean;onOpen:()=>void;onClose:()=>void;onAuth:()=>void;context:ChatContext|null;online:boolean};
export default function StudentChat({user,open,onOpen,onClose,onAuth,context,online}:Props){
 const [eligibility,EL]=useState<Eligibility|null>(null),[help,HELP]=useState(false),[report,REPORT]=useState('');
 const [status,S]=useState<Status|null>(null),[messages,M]=useState<Message[]>([]),[draft,D]=useState(''),[busy,B]=useState(false),[error,E]=useState(''),[useContext,C]=useState(true),[checking,K]=useState(false);
 const sequence=useRef(0),controller=useRef<AbortController|null>(null),input=useRef<HTMLTextAreaElement>(null),launcher=useRef<HTMLButtonElement>(null),closeButton=useRef<HTMLButtonElement>(null),log=useRef<HTMLDivElement>(null);
 const check=async(signal?:AbortSignal)=>{K(true);try{const r=await fetch('/api/tutor/status',{signal,cache:'no-store'});if(!r.ok)throw Error();S(await r.json());if(user){const response=await fetch('/api/safety/me',{signal,cache:'no-store'});if(response.ok)EL((await response.json()).eligibility);else EL(null)}}catch{if(!signal?.aborted)S({available:false,code:'unreachable',message:'The chat connection could not be checked. Please try again.'})}finally{if(!signal?.aborted)K(false)}};
 useEffect(()=>{const abort=new AbortController();void check(abort.signal);return()=>{abort.abort();sequence.current++;controller.current?.abort()}},[]);
 useEffect(()=>{if(open)(user?input.current:closeButton.current)?.focus()},[open,user?.id]);
 useEffect(()=>{log.current?.scrollTo({top:log.current.scrollHeight,behavior:'auto'})},[messages,busy,open]);
 useEffect(()=>{if(!online){sequence.current++;controller.current?.abort();B(false);M(old=>old.map(m=>m.accepted?m:{...m,failed:true}));E('You are offline. Reconnect before sending another question.')}},[online]);
 const close=()=>{onClose();launcher.current?.focus()};
 const cancel=()=>{sequence.current++;controller.current?.abort();B(false);M(old=>old.map(m=>m.accepted?m:{...m,failed:true}));E('Reply stopped. You can edit and send your question again.')};
 const clear=()=>{sequence.current++;controller.current?.abort();B(false);M([]);D('');E('');input.current?.focus()};
 const primary=eligibility?.code==='primary_unavailable',ready=!!user&&!primary&&online&&!!status?.available&&eligibility?.allowed===true;
 useEffect(()=>{if(!open||!ready)return;const abort=new AbortController();const beat=async()=>{try{const r=await fetch('/api/safety/usage/heartbeat',{method:'POST',headers:{'Content-Type':'application/json','X-Eduverse-Client':'web'},body:'{}',signal:abort.signal});const body=await r.json();if(!abort.signal.aborted)EL(r.ok?body:eligibility?{...eligibility,allowed:false,message:body.error}:null)}catch{if(!abort.signal.aborted)EL(old=>old?{...old,allowed:false,message:'The safety connection is unavailable. Use local learning materials.'}:null)}};void beat();const timer=window.setInterval(beat,20000);return()=>{abort.abort();clearInterval(timer)}},[open,ready,user?.id]);
 const send=async()=>{
  const question=draft.trim();if(!question||busy||!ready)return;
  if(/\bsk-[a-zA-Z0-9_-]{12,}/.test(question)){E('Remove API keys or other secrets. Never put a key into student chat.');return}
  const history=messages.filter(m=>m.accepted).slice(-10).map(m=>({role:m.role,content:m.content.slice(0,4000)}));
  while(history.reduce((n,m)=>n+m.content.length,question.length)>12000)history.splice(0,2);
  const id=crypto.randomUUID(),token=++sequence.current,selected=useContext?context:null;
  controller.current=new AbortController();const signal=controller.current.signal;
  M(old=>[...old,{id,role:'user',content:question,accepted:false,context:selected||undefined}]);D('');E('');B(true);
  try{
   const r=await fetch('/api/tutor',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Eduverse-Client':'web'},body:JSON.stringify({messages:[...history,{role:'user',content:question}],...(selected?{context:{kind:selected.kind,id:selected.id}}:{})}),signal});
   const data=await r.json();if(!r.ok)throw new Error((data.error||'The reply could not be prepared.')+(data.fallback?' '+data.fallback:''));
   if(token!==sequence.current)return;
   if(typeof data.answer!=='string')throw new Error('The reply could not be read. Please try again.');
   if(data.privacyRedacted)E('Some personal information was removed before processing.');
   M(old=>[...old.map(m=>m.id===id?{...m,accepted:data.historyAccepted===true}:m),{id:crypto.randomUUID(),role:'assistant',content:data.answer,accepted:data.historyAccepted===true,kind:data.kind,context:data.context||undefined,references:data.references||[]}]);
  }catch(e){if(token===sequence.current){M(old=>old.map(m=>m.id===id?{...m,failed:true}:m));E(signal.aborted?'Reply stopped. Please try again.':(e as Error).message);D(question)}}finally{if(token===sequence.current){B(false);input.current?.focus()}}
 };
 const notice=!online?'You are offline. AI replies need an internet connection.':primary?'AI chat for Basic 1-6 is awaiting verified age and guardian support. Worked lessons and activities remain available.':status?.available&&eligibility&&!eligibility.allowed?eligibility.message:status?.message||'Checking the chat connection...';
 return <><button ref={launcher} className="chat-launcher" aria-label="Open student chat" aria-expanded={open} aria-controls="student-chat" onClick={open?close:onOpen}><MessageCircle size={21}/><span>Ask a question</span></button>{open&&<section id="student-chat" className="student-chat" role="dialog" aria-label="Student study chat" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();close()}}}>
  <header className="chat-header"><span className="chat-mark"><MessageCircle size={22}/></span><div><h2>Let’s work it out.</h2><p>Makers EduVerse study chat</p></div><button ref={closeButton} className="icon-btn" aria-label="Close student chat" onClick={close}><X size={20}/></button></header>
  <div className={'chat-connection '+(ready?'connected':'')} role="status"><span/>{notice}<button className="icon-btn" disabled={checking||!online} aria-label="Check chat connection" onClick={()=>void check()}><RefreshCw size={15}/></button></div>
  <div className="chat-scroll" ref={log}>
   {!user&&<div className="chat-welcome"><BookOpen size={28}/><h3>A little help with a tricky idea.</h3><p>Sign in to ask about a lesson, revise a topic or work through a question.</p><button className="primary" onClick={onAuth}>Sign in for study chat</button></div>}
   {user&&!messages.length&&<div className="chat-welcome"><h3>Start with what you’re learning.</h3><p>Ask for an explanation, a hint or a practice question. AI answers become available when the connection is enabled.</p><div className="chat-suggestions">{['Explain this topic step by step.','Give me a hint to get started.','Ask me a practice question.'].map(s=><button key={s} disabled={primary} onClick={()=>{D(s);input.current?.focus()}}>{s}</button>)}</div></div>}
   <div className="chat-messages" role="log" aria-label="Study conversation" aria-live="polite" aria-relevant="additions text">{messages.map(m=><article className={'chat-message '+m.role} key={m.id}><strong>{m.role==='user'?'You':m.kind==='support'||m.kind==='fallback'?'Study support':'AI study assistant'}</strong>{m.context&&<small>{m.context.kind}: {m.context.title}</small>}<p>{m.content}</p>{m.failed&&<small className="chat-failed">No reply received. Edit your question below and send again.</small>}{!!m.references?.length&&<details><summary>Reference materials supplied</summary>{m.references.filter(r=>/^https:\/\//.test(r.url)).map((r,i)=><a href={r.url} key={i} target="_blank" rel="noreferrer">{r.title}</a>)}<small>These materials were provided as context; they do not verify every statement in this reply.</small></details>}{m.role==='assistant'&&<button className="chat-report" onClick={()=>{REPORT(m.content);HELP(true)}}>Report response</button>}</article>)}</div>
   {busy&&<p className="chat-thinking" role="status">Working through your question...</p>}
  </div>
  <div className="chat-compose">{eligibility&&<p className="chat-mode">{eligibility.mode?.label} ? Daily AI limit: {eligibility.dailyMinutes} minutes ? {Math.ceil((eligibility.usedSeconds||0)/60)} minutes reserved. Take regular breaks.</p>}{context&&<label className="chat-context"><input type="checkbox" checked={useContext} onChange={e=>C(e.target.checked)}/><span>Use this {context.kind}<strong>{context.title}</strong></span></label>}
   {error&&<p className="chat-error" role="alert">{error}</p>}
   <form onSubmit={e=>{e.preventDefault();void send()}}><label htmlFor="study-question" className="chat-input-label">Your question</label><textarea ref={input} id="study-question" value={draft} onChange={e=>D(e.target.value)} maxLength={1000} rows={3} disabled={!user||primary||busy} placeholder="What would you like to understand?" onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void send()}}}/><div className="chat-send-row"><small>{draft.length} / 1,000 · Shift + Enter for a new line</small>{busy?<button type="button" className="secondary" onClick={cancel}><Square size={14}/>Stop reply</button>:<button className="primary" disabled={!ready||!draft.trim()}><Send size={16}/>Send question</button>}</div></form>
   <div className="chat-tools"><button disabled={!messages.length&&!draft&&!busy} onClick={clear}><Trash2 size={14}/>Clear chat</button><button disabled={!messages.length} onClick={()=>downloadFile('makers-eduverse-study-chat.txt','Makers EduVerse study chat\nAI replies may contain mistakes.\n\n'+messages.map(m=>(m.role==='user'?'You':'Study assistant')+(m.context?' ('+m.context.title+')':'')+':\n'+m.content+(m.failed?'\n[No reply received]':'')).join('\n\n'),'text/plain')}><Download size={14}/>Download chat</button></div>
   <div className="chat-safety-tools"><button onClick={()=>{REPORT('');HELP(true)}}>Get help</button><span className="muted">AI is a study tool, not a person.</span></div><details className="chat-privacy"><summary>About your chat & privacy</summary><p>When connected, your messages, recent replies and selected public learning material are sent to OpenAI. Avoid personal details, passwords and keys. AI can make mistakes; check important work with a teacher.</p><p>This conversation stays in this open app’s memory. Refreshing, signing out or clearing removes it. Download a copy to keep it. OpenAI’s data controls apply separately. Live child AI and all production AI remain disabled pending independent approval. Local privacy screening reduces identifying information before provider processing, but it is not perfect.</p></details>
  </div>
 </section>}{help&&<SafetyHelp user={user} onClose={()=>HELP(false)} onAuth={onAuth} reportText={report}/>}</>;
}
