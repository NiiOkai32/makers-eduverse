import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {createTeacherDemo} from '../apps/api/teacher-demo.mjs';
import {createTutorService} from '../apps/api/tutor.mjs';
import {createSafetyService} from '../apps/api/safety/service.mjs';

let application;
function loadApplication(){
 if(!application){
  application=(async()=>{
   const host=process.env.VERCEL_URL;
   if(process.env.VERCEL_ENV!=='preview'||!host||!host.endsWith('.vercel.app')){
    throw new Error('A protected Vercel preview is required.');
   }
   process.env.NODE_ENV='production';
   process.env.ALLOW_REGISTRATION='false';
   process.env.DATABASE_AUTO_MIGRATE='false';
   process.env.DATABASE_POOL_MAX='1';
   process.env.APP_ORIGIN='https://'+host;
   const db=await openStore();
   const teacherDemo=createTeacherDemo(process.env);
   try{
    return createApp(db,{
     teacherDemo,
     tutor:createTutorService({teacherDemo,timeoutMs:42_000}),
     safety:createSafetyService(db,{teacherDemo})
    });
   }catch(error){await db.close();throw error;}
  })().catch(error=>{application=undefined;throw error;});
 }
 return application;
}

export default async function handler(req,res){
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/api/handler'){
  const route=url.searchParams.get('__makers_route');
  if(!route||!/^[-A-Za-z0-9_./]+$/.test(route)||route.split('/').some(part=>part==='.'||part==='..')){
   res.statusCode=404;
   res.setHeader('Content-Type','application/json');
   res.end(JSON.stringify({error:'Route not found.'}));
   return;
  }
  url.pathname='/api/'+route;
 }
 url.searchParams.delete('__makers_route');
 req.url=url.pathname+url.search;
 try{
  const app=await loadApplication();
  return app(req,res);
 }catch(error){
  console.error('Makers EduVerse preview initialization failed:',error.code||error.name);
  res.statusCode=503;
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Type','application/json');
  res.end(JSON.stringify({error:'Preview database is temporarily unavailable.'}));
 }
}
