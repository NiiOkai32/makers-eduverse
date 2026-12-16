import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createApp} from '../apps/api/app.mjs';
import {createProgression} from '../apps/api/progression.mjs';
import {openStore} from '../apps/api/store.mjs';
import {snapshotLesson} from '../apps/api/public-lesson.mjs';
import {lessons} from '../packages/learning/content.mjs';
import {experiments} from '../packages/learning/labs.mjs';
import {levels} from '../packages/learning/levels.mjs';
import {isCatalogueRoute} from '../supabase/functions/read-catalogue/serve.mjs';

const pages=process.argv.includes('--pages');
const edge=process.argv.includes('--edge');
if(!pages&&!edge)throw Error('Choose --pages or --edge.');
// Build exclusively from source and a clean in-memory database.
 for(const key of ['DATABASE_URL','DATABASE_PATH','SAFETY_DATA_KEY','OPENAI_API_KEY','TUTOR_ENABLED','PILOT_INVITATIONS_ENABLED','PILOT_INVITATION_KEY'])delete process.env[key];
process.env.NODE_ENV='development';
const db=await openStore(':memory:');
const app=createApp(db,{teachingEnabled:false});
const server=app.listen(0,'127.0.0.1');
await new Promise((done,fail)=>{server.once('listening',done);server.once('error',fail)});
const endpoint='http://127.0.0.1:'+server.address().port+'/api';
async function publicGet(path){
 const response=await fetch(endpoint+path);
 if(!response.ok)throw Error('Public snapshot failed for '+path+' ('+response.status+')');
 return response.json();
}
try{
 const catalogue={'/subjects':await publicGet('/subjects')};
 for(const experiment of experiments){
  const path='/pathways/lab/'+experiment.id;
  catalogue[path]=await publicGet(path);
 }
 if(edge){
  for(const path of ['/lessons?summary=true','/search/catalogue','/curriculum/catalogue'])catalogue[path]=await publicGet(path);
  if(!Object.keys(catalogue).every(isCatalogueRoute))throw Error('The Edge snapshot contains a route outside the public contract.');
  if(Buffer.byteLength(JSON.stringify(catalogue))>4_500_000)throw Error('The public Edge snapshot exceeds the deployment budget.');
  const folder='supabase/functions/read-catalogue';
  await mkdir(folder,{recursive:true});
  await writeFile(folder+'/snapshot.generated.ts','// Generated from the public Makers EduVerse API.\nexport const snapshot: Record<string, unknown> = '+JSON.stringify(catalogue)+';\n');
  console.log('Built the read-only Edge Function snapshot with '+Object.keys(catalogue).length+' routes.');
 }
 if(pages){
  const out=resolve('dist-pages');
  const index={};
  let serial=0;
  await mkdir(resolve(out,'public-data'),{recursive:true});
  const add=async(path,data)=>{
   const file='public-data/'+(serial++)+'.json';
   index[path]=file;
   await writeFile(resolve(out,file),JSON.stringify(data));
  };
  for(const [path,data] of Object.entries(catalogue))await add(path,data);
  for(const path of ['/lessons?summary=true','/labs/coverage','/curriculum','/curriculum/catalogue','/pathways/coverage','/studio/catalogue','/search/catalogue']){
   if(!Object.hasOwn(index,path))await add(path,await publicGet(path));
  }
  const documents=JSON.parse(await readFile('curriculum/manifests/acquisition-summary.json','utf8')).documents||[];
  for(const lesson of lessons)await add('/lessons/'+encodeURIComponent(lesson.id),snapshotLesson(lesson,documents));
  const progression=createProgression(db);
  for(const level of levels){
   const path='/pathways/public?level='+encodeURIComponent(level);
   await add(path,await progression.roadmap(level));
   const subjects=[...new Set(lessons.filter(lesson=>lesson.level===level).map(lesson=>lesson.subject))].sort();
   for(const subject of subjects)await add(path+'&subject='+encodeURIComponent(subject),await progression.roadmap(level,subject));
  }
  await writeFile(resolve(out,'public-data','index.json'),JSON.stringify(index));
  await copyFile(resolve(out,'index.html'),resolve(out,'404.html'));
  await writeFile(resolve(out,'.nojekyll'),'');
  console.log('Built '+serial+' public learning snapshots. No account or student data was read.');
 }
}finally{
 await new Promise(done=>server.close(done));
 await db.close();
}
