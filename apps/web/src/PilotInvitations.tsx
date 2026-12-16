import {useEffect,useState} from 'react';
import type {Request} from './Roadmap';

export default function PilotInvitations({request}:{request:Request}){
 const [enabled,setEnabled]=useState(false);
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const [invite,setInvite]=useState<{code:string;expiresAt:number}|null>(null);
 useEffect(()=>{
  let current=true;
  void request('/auth/registration').then(value=>{if(current)setEnabled(value.pilotInvitations===true)}).catch(()=>{});
  return()=>{current=false};
 },[request]);
 if(!enabled)return null;
 return <section className="panel">
  <h2>Pilot invitations</h2>
  <p>Send an invitation privately to an adult teacher or guardian. The invitation creates a pending account that still needs independent verification.</p>
  <form className="workspace-controls" onSubmit={async event=>{
   event.preventDefault();
   const fields=new FormData(event.currentTarget);
   setBusy(true);setError('');setInvite(null);
   try{setInvite(await request('/admin/pilot-invitations','POST',{
    email:fields.get('email'),accountType:fields.get('accountType'),hours:Number(fields.get('hours'))
   }));}catch(failure){setError((failure as Error).message)}finally{setBusy(false)}
  }}>
   <label>Recipient email<input name="email" type="email" maxLength={254} required/></label>
   <label>Account type<select name="accountType"><option value="teacher">Teacher</option><option value="guardian">Parent or guardian</option></select></label>
   <label>Expires after<select name="hours" defaultValue="24"><option value="1">1 hour</option><option value="24">24 hours</option><option value="72">72 hours</option></select></label>
   <button className="primary" disabled={busy}>{busy?'Creating invitation…':'Create invitation'}</button>
  </form>
  {error&&<p role="alert">{error}</p>}
  {invite&&<div>
   <label>Single-use invitation code<input readOnly value={invite.code} onFocus={event=>event.currentTarget.select()}/></label>
   <p role="status">Expires {new Intl.DateTimeFormat('en-GH',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Accra'}).format(invite.expiresAt)} Ghana time.</p>
   <button className="secondary" type="button" onClick={()=>setInvite(null)}>Hide invitation code</button>
  </div>}
 </section>;
}
