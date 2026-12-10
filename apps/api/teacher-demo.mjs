import {createHash,timingSafeEqual} from 'node:crypto';

export const teacherDemoMethod='teacher-demo-invitation';

export function createTeacherDemo(env){
 const expiresAt=Date.parse(env.TEACHER_DEMO_UNTIL||'');
 const inviteHash=env.TEACHER_DEMO_INVITE_HASH||'';
 if(!Number.isFinite(expiresAt)||!/^[a-f0-9]{64}$/.test(inviteHash))return null;
 const active=(now=Date.now())=>now<expiresAt;
 return {
  expiresAt,
  inviteHash,
  active,
  accepts(code){
   if(!active()||typeof code!=='string'||code.length>100)return false;
   const supplied=createHash('sha256').update(code.trim()).digest();
   return timingSafeEqual(supplied,Buffer.from(inviteHash,'hex'));
  },
  permits(profile,now){
   return active(now)&&profile.method===teacherDemoMethod&&profile.evidence_hash===inviteHash;
  }
 };
}
