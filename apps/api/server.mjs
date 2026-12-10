import {createApp} from './app.mjs';
import {openStore} from './store.mjs';
import {createTeacherDemo} from './teacher-demo.mjs';
import {createTutorService} from './tutor.mjs';
import {createSafetyService} from './safety/service.mjs';
import express from 'express';
import {resolve} from 'node:path';
const teacherDemo=process.env.LOCAL_TEACHER_DEMO==='true'&&process.env.HOST==='127.0.0.1'
 &&process.env.NODE_ENV!=='production'?createTeacherDemo(process.env):null;
const db=await openStore();
const app=createApp(db,teacherDemo?{
 teacherDemo,
 tutor:createTutorService({teacherDemo}),
 safety:createSafetyService(db,{teacherDemo})
}:undefined);
app.use(express.static(resolve('dist')));app.get('/{*path}',(req,res)=>res.sendFile(resolve('dist/index.html')));
const server=app.listen(process.env.PORT||4000,process.env.HOST||'127.0.0.1',()=>console.log(`Makers EduVerse API: http://127.0.0.1:${process.env.PORT||4000}`));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(async()=>{await db.close();process.exit()}));
