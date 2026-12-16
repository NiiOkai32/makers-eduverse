import assert from 'node:assert/strict';
import {Pool} from 'pg';
import {openStore} from '../apps/api/store.mjs';

const url=new URL(process.env.DATABASE_URL);
assert.ok(['localhost','127.0.0.1'].includes(url.hostname)&&url.pathname==='/makers_migration_ci',
 'The migration check requires the isolated local CI database.');
const store=await openStore();
await store.close();
const repeated=await openStore();
await repeated.close();

const pool=new Pool({connectionString:url.href,max:1});
const connection=await pool.connect();
try{
 await connection.query('BEGIN');
 await connection.query(`CREATE ROLE makers_ci_session NOLOGIN;
  GRANT USAGE ON SCHEMA public TO makers_ci_session;
  GRANT SELECT,INSERT,UPDATE ON users,educational_reports,platform_feature_flags TO makers_ci_session;
  GRANT SELECT ON safety_guardian_links,guardian_verifications TO makers_ci_session;
  GRANT SELECT,INSERT ON academic_periods,academic_enrollments TO makers_ci_session;
  GRANT SELECT,INSERT,UPDATE ON workspace_preferences TO makers_ci_session;
  GRANT INSERT ON pilot_invitation_redemptions TO makers_ci_session;
  INSERT INTO users(id,email,password_hash,name,role,level,created_at) VALUES
   ('ci-student','student@example.test','x','Synthetic Student','student','JHS 1','2027-01-01'),
   ('ci-reviewer','reviewer@example.test','x','Synthetic Reviewer','platform_admin','JHS 1','2027-01-01'),
   ('ci-applicant','applicant@example.test','x','Synthetic Applicant','teacher_applicant','JHS 1','2027-01-01');
  SET LOCAL ROLE makers_ci_session;
  SELECT set_config('makers.user_id','ci-student',true);
  INSERT INTO educational_reports(id,target_kind,target_id,category,created_at,updated_at)
   VALUES('report','lesson','fractions','spelling','2027-01-01','2027-01-01');`);
 assert.equal((await connection.query('SELECT * FROM educational_reports')).rowCount,0);
 await connection.query("SELECT set_config('makers.user_id','ci-reviewer',true)");
 assert.equal((await connection.query('SELECT * FROM educational_reports')).rowCount,1);
 await connection.query("INSERT INTO platform_feature_flags VALUES('ai_tutor',0,1)");
 await connection.query("INSERT INTO academic_periods VALUES('ci-period','2027/2028','Term 1','2027-09-01','2027-12-31','2027-01-01')");
 await connection.query("SELECT set_config('makers.user_id','ci-student',true)");
 assert.equal((await connection.query("UPDATE platform_feature_flags SET enabled=1 WHERE flag='ai_tutor'")).rowCount,0);
 await connection.query("INSERT INTO academic_enrollments VALUES('ci-enrollment','ci-student','ci-period',NULL,'JHS 1','[]','2027-09-01')");
 await connection.query("INSERT INTO workspace_preferences VALUES('ci-student','reading','{}',1)");
 assert.equal((await connection.query('SELECT * FROM academic_enrollments')).rowCount,1);
 assert.equal((await connection.query('SELECT * FROM workspace_preferences')).rowCount,1);
 await connection.query("SELECT set_config('makers.user_id','ci-reviewer',true)");
 assert.equal((await connection.query('SELECT * FROM academic_periods')).rowCount,1);
 assert.equal((await connection.query('SELECT * FROM academic_enrollments')).rowCount,0);
 assert.equal((await connection.query('SELECT * FROM workspace_preferences')).rowCount,0);
 await connection.query("SELECT set_config('makers.user_id','ci-applicant',true)");
 await connection.query('INSERT INTO pilot_invitation_redemptions VALUES(\'synthetic-nonce\',123)');
 await connection.query("SELECT set_config('makers.user_id','ci-student',true)");
 await connection.query('SAVEPOINT denied_redemption');
 await assert.rejects(connection.query("INSERT INTO pilot_invitation_redemptions VALUES('student-nonce',123)"),{code:'42501'});
 await connection.query('ROLLBACK TO SAVEPOINT denied_redemption');
 const setting=await connection.query("SELECT proconfig FROM pg_proc WHERE oid='makers_role()'::regprocedure");
 assert.ok(setting.rows[0].proconfig.includes('search_path=pg_catalog, public, pg_temp'));
 console.log('PostgreSQL migrations applied twice. Content, enrollment, preference and pilot invitation row policies verified.');
}finally{
 await connection.query('ROLLBACK').finally(()=>connection.release());
 await pool.end();
}
