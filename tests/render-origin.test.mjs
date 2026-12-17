import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';

const site='https://makers-eduverse.onrender.com';
for(const hosted of [true,false]){
 test('login origin checks on '+(hosted?'the pilot service':'other deployments'),async t=>{
  const configured='https://other.example';
  const keys=['APP_ORIGIN','RENDER_EXTERNAL_URL'];
  for(const key of keys){
   const old=process.env[key];
   t.after(()=>{if(old===undefined)delete process.env[key];else process.env[key]=old});
  }
  process.env.APP_ORIGIN=configured;
  process.env.RENDER_EXTERNAL_URL=hosted?site:'https://other.onrender.com';
  const db=await openStore(':memory:');
  const server=createApp(db).listen(0,'127.0.0.1');
  await new Promise(done=>server.once('listening',done));
  t.after(async()=>{await new Promise(done=>server.close(done));await db.close()});
  const endpoint='http://127.0.0.1:'+server.address().port+'/api/auth/login';
  const allowed=hosted?site:configured;
  async function post(origin,header=true){
   const response=await fetch(endpoint,{method:'POST',headers:{
    origin,'Content-Type':'application/json','X-Forwarded-Host':'other.example',
    ...(header?{'X-Eduverse-Client':'web'}:{})
   },body:'{}'});
   return response.status;
  }
  assert.equal(await post(allowed),400);
  assert.equal(await post(allowed,false),403);
  for(const bad of [hosted?configured:site,allowed+'.example',allowed.replace('https:', 'http:'),'null']){
   assert.equal(await post(bad),403);
  }
 });
}
