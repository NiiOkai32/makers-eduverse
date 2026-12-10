import {spawn} from 'node:child_process';
import {createHash,randomBytes} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';

const port=process.env.LOCAL_TEACHER_DEMO_PORT||'4010';
if(!/^\d{1,5}$/.test(port)||Number(port)<1024||Number(port)>65535){
 throw new Error('LOCAL_TEACHER_DEMO_PORT must be between 1024 and 65535.');
}
const host='127.0.0.1',origin=`http://${host}:${Number(port)}`;
const inviteFile='data/local-teacher-demo-invitation.json';
await mkdir('data',{recursive:true});
let invite;
try{
 invite=JSON.parse(await readFile(inviteFile,'utf8'));
}catch(error){
 if(error.code!=='ENOENT')throw error;
}
if(!invite||typeof invite.code!=='string'||!(Date.parse(invite.until)>Date.now())){
 invite={code:randomBytes(12).toString('base64url'),until:new Date(Date.now()+12*60*60*1000).toISOString()};
 await writeFile(inviteFile,JSON.stringify(invite)+'\n',{mode:0o600});
}
const env={
 ...process.env,NODE_ENV:'development',HOST:host,PORT:String(Number(port)),APP_ORIGIN:origin,
 LOCAL_TEACHER_DEMO:'true',DATABASE_PATH:'data/local-teacher-demo.sqlite',TUTOR_ENABLED:'true',
 OPENAI_MODEL:process.env.OPENAI_MODEL?.trim()||'gpt-5-mini',TEACHER_DEMO_UNTIL:invite.until,
 TEACHER_DEMO_INVITE_HASH:createHash('sha256').update(invite.code).digest('hex')
};
delete env.DATABASE_URL;
const child=spawn(process.execPath,['apps/api/server.mjs'],{env,stdio:'inherit'});
child.on('error',error=>{console.error(error.message);process.exitCode=1;});
child.on('exit',code=>{process.exitCode=code??0;});
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>child.kill(signal));
console.log(`Makers EduVerse teacher demo: ${origin}\nLocal invitation code: ${invite.code}`);
