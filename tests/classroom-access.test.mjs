import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';

test('production classroom routes require teaching, protected storage and an enabled deployment',async t=>{
 const db=await openStore(':memory:');
 t.after(()=>db.close());
 for(const k of ['NODE_ENV','DATABASE_URL','RENDER_EXTERNAL_URL','CLASSROOM_MANAGEMENT_ENABLED','SAFETY_DATA_KEY']){
  const old=process.env[k];
  t.after(()=>{if(old===undefined)delete process.env[k];else process.env[k]=old});
 }
 process.env.NODE_ENV='production';
 // Only the configuration is simulated. No external database connection is opened.
 process.env.DATABASE_URL='postgresql://example.invalid/test';
 const pilot='https://makers-eduverse.onrender.com';
 async function check(expected,{host=pilot,flag,teaching=true,key=true}={}){
  process.env.RENDER_EXTERNAL_URL=host;
  if(flag===undefined)delete process.env.CLASSROOM_MANAGEMENT_ENABLED;
  else process.env.CLASSROOM_MANAGEMENT_ENABLED=flag;
  if(key)process.env.SAFETY_DATA_KEY='ab'.repeat(32);
  else delete process.env.SAFETY_DATA_KEY;
  const server=createApp(db,{teachingEnabled:teaching,pilotInvitations:null}).listen(0,'127.0.0.1');
  await new Promise(done=>server.once('listening',done));
  try{
   const get=path=>fetch('http://127.0.0.1:'+server.address().port+'/api/'+path);
   const status=await (await get('teaching/status')).json();
   assert.equal(status.classroomEnabled,expected);
   for(const path of ['teaching/setup','teaching/classrooms','teaching/assignments'])
    assert.equal((await get(path)).status,expected?401:404);
   assert.equal((await get('safety/admin/classrooms')).status,404);
  }finally{await new Promise(done=>server.close(done))}
 }
 await check(true);
 await check(false,{flag:'false'});
 await check(false,{host:pilot+'.example'});
 await check(false,{key:false});
 await check(false,{teaching:false});
 await check(true,{host:'https://other.example',flag:'true'});
});
