import {createHmac,randomBytes,timingSafeEqual,createHash} from 'node:crypto';
import {z} from 'zod';

export const pilotAccountTypes=['teacher','guardian'];
export const pilotInvitationInput=z.object({
 email:z.email().max(254).transform(value=>value.toLowerCase()),
 accountType:z.enum(pilotAccountTypes),
 hours:z.number().int().min(1).max(72)
}).strict();

export function createPilotInvitations(env=process.env,clock=()=>Date.now()){
 if(env.PILOT_INVITATIONS_ENABLED!=='true')return null;
 if(!/^[0-9a-f]{64}$/i.test(env.PILOT_INVITATION_KEY||'')){
  throw new Error('Pilot invitations require a dedicated 32-byte hexadecimal signing key.');
 }
 const key=Buffer.from(env.PILOT_INVITATION_KEY,'hex');
 const sign=(purpose,value)=>createHmac('sha256',key).update(purpose+'\0'+value).digest();
 const recipient=email=>sign('recipient',email.toLowerCase()).toString('hex');
 return {
  issue({email,accountType,hours}){
   const expiresAt=clock()+hours*3600000;
   const record={v:1,nonce:randomBytes(20).toString('hex'),recipient:recipient(email),accountType,expiresAt};
   const payload=Buffer.from(JSON.stringify(record)).toString('base64url');
   return {code:payload+'.'+sign('invitation',payload).toString('base64url'),expiresAt,accountType};
  },
  verify(code,{email,accountType}){
   if(typeof code!=='string'||code.length>512||!pilotAccountTypes.includes(accountType))return null;
   const parts=code.trim().match(/^([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{43})$/);
   if(!parts)return null;
   const [,payload,signature]=parts;
   const expected=sign('invitation',payload).toString('base64url');
   if(!timingSafeEqual(Buffer.from(signature),Buffer.from(expected)))return null;
   try{
    const record=JSON.parse(Buffer.from(payload,'base64url'));
    if(record.v!==1||record.accountType!==accountType||record.recipient!==recipient(email)||
       !Number.isSafeInteger(record.expiresAt)||record.expiresAt<=clock()||!/^[a-f0-9]{40}$/.test(record.nonce))return null;
    return {digest:createHash('sha256').update(record.nonce).digest('hex'),expiresAt:record.expiresAt};
   }catch{return null;}
  }
 };
}
