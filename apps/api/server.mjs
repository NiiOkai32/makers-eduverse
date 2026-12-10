import {createApp} from './app.mjs';
import {openStore} from './store.mjs';
import express from 'express';
import {resolve} from 'node:path';
const db=await openStore();const app=createApp(db);
app.use(express.static(resolve('dist')));app.get('/{*path}',(req,res)=>res.sendFile(resolve('dist/index.html')));
const server=app.listen(process.env.PORT||4000,process.env.HOST||'127.0.0.1',()=>console.log(`Makers EduVerse API: http://127.0.0.1:${process.env.PORT||4000}`));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(async()=>{await db.close();process.exit()}));
