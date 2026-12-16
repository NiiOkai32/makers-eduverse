import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {AsyncLocalStorage} from 'node:async_hooks';
const schema=`CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,name TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'student',level TEXT NOT NULL,created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,expires_at BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS attempts(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,lesson_id TEXT NOT NULL,score INTEGER NOT NULL CHECK(score BETWEEN 0 AND 100),answers TEXT NOT NULL,created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS bookmarks(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,lesson_id TEXT NOT NULL,PRIMARY KEY(user_id,lesson_id));
CREATE TABLE IF NOT EXISTS plans(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,title TEXT NOT NULL,due_date TEXT NOT NULL,done INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS audit_logs(id TEXT PRIMARY KEY,user_id TEXT,event TEXT NOT NULL,created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS lesson_drafts(id TEXT PRIMARY KEY,author_id TEXT NOT NULL REFERENCES users(id),title TEXT NOT NULL,body TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'draft',version INTEGER NOT NULL DEFAULT 1);
CREATE INDEX IF NOT EXISTS attempts_user ON attempts(user_id,created_at);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);`;
const reviewSchema=readFileSync(new URL('../../database/migrations/003_curriculum_review.sql',import.meta.url),'utf8');
export async function openStore(path=process.env.DATABASE_PATH||'data/makers-eduverse.sqlite'){
 if(process.env.DATABASE_URL){
  const {Pool}=await import('pg');
  const max=process.env.DATABASE_POOL_MAX===undefined?10:Number(process.env.DATABASE_POOL_MAX);
  if(!Number.isSafeInteger(max)||max<1)throw new Error('DATABASE_POOL_MAX must be a positive integer.');
  const connectionString=process.env.DATABASE_URL;
  const ca=process.env.DATABASE_CA_PEM;
  if(process.env.NODE_ENV==='production'&&(process.env.DATABASE_AUTO_MIGRATE!=='false'||!ca)){
   throw new Error('Production requires approved migrations and a trusted PostgreSQL CA.');
  }
  const config={connectionString,max,connectionTimeoutMillis:15_000};
  if(ca){
   const url=new URL(connectionString);
   for(const key of ['sslmode','sslrootcert','sslcert','sslkey','ssl'])url.searchParams.delete(key);
   config.connectionString=url.toString();
   config.ssl={ca,rejectUnauthorized:true};
  }
  const pool=new Pool(config);
  try{
   if(process.env.NODE_ENV==='production'){
    const {rows:[role]}=await pool.query('SELECT rolsuper,rolbypassrls FROM pg_roles WHERE rolname=current_user');
    if(role.rolsuper||role.rolbypassrls)throw new Error('Production database role must not be superuser or BYPASSRLS.');
   }
   if(process.env.DATABASE_AUTO_MIGRATE==='false'){
    await pool.query('SELECT 1 FROM users LIMIT 0');
    await pool.query('SELECT origin FROM personal_review LIMIT 0');
    await pool.query('SELECT 1 FROM academic_enrollments LIMIT 0');
    await pool.query('SELECT 1 FROM workspace_preferences LIMIT 0');
    if(process.env.PILOT_INVITATIONS_ENABLED==='true'){
     const {rows:[permission]}=await pool.query("SELECT has_table_privilege(current_user,to_regclass('pilot_invitation_redemptions'),'INSERT') AS allowed");
     if(!permission.allowed)throw new Error('The pilot invitation migration and runtime INSERT grant are required.');
    }
    if(process.env.CONTENT_OPERATIONS_ENABLED==='true')for(const table of ['educational_reports','educational_report_events','editorial_events','platform_feature_flags','platform_feature_events'])await pool.query('SELECT 1 FROM '+table+' LIMIT 0');
    if(process.env.TEACHING_WORKSPACE_ENABLED==='true')for(const table of ['teaching_assignment_details','educator_applications','educator_documents'])await pool.query('SELECT 1 FROM '+table+' LIMIT 0');
   }else{
    await pool.query(schema);for(const name of ['001_curriculum.sql','002_policies.sql','003_curriculum_review.sql','004_lab_notebooks.sql','005_lab_policies.sql','006_safeguarding.sql','007_safeguarding_policies.sql','008_progression.sql','009_progression_policies.sql','010_personal_review.sql','011_personal_review_policies.sql','012_student_studio.sql','013_student_studio_policies.sql','014_teaching_workspace.sql','015_teaching_workspace_policies.sql','016_educators.sql','017_educators_policies.sql','018_content_operations.sql','019_content_operations_policies.sql','020_review_reinforcement.sql','021_academic_workspace.sql','022_academic_workspace_policies.sql','023_pilot_invitation_redemptions.sql','024_pilot_invitation_policies.sql'])await pool.query(readFileSync(new URL('../../database/migrations/'+name,import.meta.url),'utf8'));
   }
  }catch(error){await pool.end();throw error;}
  const identity=new AsyncLocalStorage(),transactions=new AsyncLocalStorage();const sql=s=>{let i=0;return s.replace(/\?/g,()=>`$${++i}`)};
  let store;
  const transaction=async f=>{if(transactions.getStore())return f(store);const client=await pool.connect();try{await client.query('BEGIN');await client.query("SELECT set_config('makers.user_id',$1,true)",[identity.getStore()||'']);const value=await transactions.run(client,()=>f(store));await client.query('COMMIT');return value;}catch(e){await client.query('ROLLBACK');throw e}finally{client.release()}};
  const query=async(s,p)=>{const client=transactions.getStore();return client?client.query(sql(s),p):transaction(()=>transactions.getStore().query(sql(s),p))};
  store={memory:false,context:(id,f)=>identity.run(id,f),transaction,all:async(s,...p)=>(await query(s,p)).rows,get:async(s,...p)=>(await query(s,p)).rows[0],run:async(s,...p)=>query(s,p),close:()=>pool.end()};return store;
 }
 if(process.env.NODE_ENV==='production')throw new Error('Production requires DATABASE_URL (PostgreSQL).');
 if(path!==':memory:')mkdirSync(dirname(resolve(path)),{recursive:true});const db=new DatabaseSync(path);db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;');db.exec(schema);db.exec(reviewSchema);db.exec(readFileSync(new URL('../../database/migrations/004_lab_notebooks.sql',import.meta.url),'utf8'));
 db.exec(readFileSync(new URL('../../database/migrations/006_safeguarding.sql',import.meta.url),'utf8'));
 if(!db.prepare('PRAGMA table_info(safety_enrolments)').all().some(c=>c.name==='teacher_id'))db.exec("ALTER TABLE safety_enrolments ADD COLUMN teacher_id TEXT NOT NULL DEFAULT ''");
 if(!db.prepare('PRAGMA table_info(safety_guardian_links)').all().some(c=>c.name==='expires_at'))db.exec('ALTER TABLE safety_guardian_links ADD COLUMN expires_at BIGINT NOT NULL DEFAULT 0');
 db.exec(readFileSync(new URL('../../database/migrations/008_progression.sql',import.meta.url),'utf8'));
 db.exec(readFileSync(new URL('../../database/migrations/010_personal_review.sql',import.meta.url),'utf8'));
 db.exec(readFileSync(new URL('../../database/migrations/012_student_studio.sql',import.meta.url),'utf8'));
 db.exec(readFileSync(new URL('../../database/migrations/014_teaching_workspace.sql',import.meta.url),'utf8'));
 db.exec(readFileSync(new URL('../../database/migrations/016_educators.sql',import.meta.url),'utf8'));
 db.exec(readFileSync(new URL('../../database/migrations/018_content_operations.sql',import.meta.url),'utf8'));
 db.exec(readFileSync(new URL('../../database/migrations/021_academic_workspace.sql',import.meta.url),'utf8'));
 db.exec(readFileSync(new URL('../../database/migrations/023_pilot_invitation_redemptions.sql',import.meta.url),'utf8'));
 const hasReviewOrigin=()=>db.prepare('PRAGMA table_info(personal_review)').all().some(column=>column.name==='origin');
 if(!hasReviewOrigin()){
  db.exec('PRAGMA busy_timeout=5000; BEGIN IMMEDIATE');
  try{
   if(!hasReviewOrigin())db.exec(readFileSync(new URL('../../database/sqlite/020_review_reinforcement.sql',import.meta.url),'utf8'));
   db.exec('COMMIT');
  }catch(error){db.exec('ROLLBACK');db.close();throw error}
 }
 const transactions=new AsyncLocalStorage();let tail=Promise.resolve();const schedule=f=>{if(transactions.getStore())return Promise.resolve().then(f);const result=tail.then(f);tail=result.catch(()=>{});return result};let store;
 store={memory:path===':memory:',context:(id,f)=>f(),transaction:f=>schedule(async()=>{db.exec('BEGIN IMMEDIATE');try{const value=await transactions.run(true,()=>f(store));db.exec('COMMIT');return value}catch(e){db.exec('ROLLBACK');throw e}}),all:(s,...p)=>schedule(()=>db.prepare(s).all(...p)),get:(s,...p)=>schedule(()=>db.prepare(s).get(...p)),run:(s,...p)=>schedule(()=>db.prepare(s).run(...p)),close:()=>schedule(()=>db.close())};return store;
}
