import {randomBytes,randomUUID,scryptSync} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {openStore} from '../apps/api/store.mjs';

const port=process.env.LOCAL_TEACHING_DEMO_PORT||'4011';
if(!/^\d+$/.test(port)||Number(port)<1024||Number(port)>65535)throw new Error('Choose a local port between 1024 and 65535.');
const directory='data/teaching-demo';
const credentialsPath=directory+'/accounts.json';
await mkdir(directory,{recursive:true});
const accounts=await readFile(credentialsPath,'utf8').then(JSON.parse).catch(async error=>{
 if(error.code!=='ENOENT')throw error;
 const profiles=[['teacher','Demo Teacher','JHS 1'],['student','Demo Learner','JHS 1'],['curriculum_specialist','Demo Curriculum Reviewer','JHS 1'],['platform_admin','Demo Administrator','JHS 1'],['business','Demo Business Learner','SHS 1']];
 const created=profiles.map(([role,name,level])=>({id:randomUUID(),role:role==='business'?'student':role,name,level,email:role.replace('_','-')+'@example.test',password:randomBytes(18).toString('base64url')}));
 await writeFile(credentialsPath,JSON.stringify(created,null,2)+'\n',{flag:'wx',mode:0o600});
 return created;
});
for(const setting of ['DATABASE_URL','OPENAI_API_KEY','SAFETY_DATA_KEY','LOCAL_TEACHER_DEMO','TEACHER_DEMO_INVITE_HASH','TEACHER_DEMO_UNTIL'])delete process.env[setting];
Object.assign(process.env,{NODE_ENV:'development',HOST:'127.0.0.1',PORT:String(Number(port)),APP_ORIGIN:'http://127.0.0.1:'+Number(port),DATABASE_PATH:directory+'/classrooms.sqlite',TEACHING_WORKSPACE_ENABLED:'true',TUTOR_ENABLED:'false'});
const db=await openStore();
try{
 await db.transaction(async tx=>{
  for(const account of accounts){
   const salt=randomBytes(16).toString('hex');
   const key=scryptSync(account.password,salt,64).toString('hex');
   await tx.run('INSERT INTO users(id,email,password_hash,name,role,level,created_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(email) DO NOTHING',account.id,account.email,salt+':'+key,account.name,account.role,account.level,new Date().toISOString());
  }
  const teacher=accounts.find(account=>account.role==='teacher');
  const learner=accounts.find(account=>account.email==='student@example.test');
  const room='67a1686e-fe16-449a-b589-0c856a905952';
  await tx.run('INSERT INTO safety_classrooms(id,school_id,name,teacher_id,created_at) VALUES(?,?,?,?,?) ON CONFLICT(id) DO NOTHING',room,'sample-school','Sample JHS 1',teacher.id,Date.now());
  await tx.run('INSERT INTO safety_enrolments(classroom_id,student_id,teacher_id) VALUES(?,?,?) ON CONFLICT(classroom_id,student_id) DO NOTHING',room,learner.id,teacher.id);
 });
}finally{await db.close()}
console.log('Local synthetic demo account details are saved to '+credentialsPath);
console.log('Staff accounts require an authenticator. Set one up in Safety & family after signing in.');
await import('../apps/api/server.mjs');
