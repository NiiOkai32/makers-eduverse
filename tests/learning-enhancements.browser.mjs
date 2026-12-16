import express from 'express';
import {chromium,expect} from '@playwright/test';
import {resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {lessonById} from '../packages/curriculum/pathways.mjs';

const db=await openStore(':memory:');
const app=createApp(db);
app.use(express.static(resolve('dist')));
app.get('/{*path}',(_req,res)=>res.sendFile(resolve('dist/index.html')));
const server=app.listen(0,'127.0.0.1');
await new Promise(done=>server.once('listening',done));
const origin='http://127.0.0.1:'+server.address().port;
process.env.APP_ORIGIN=origin;
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||resolve(process.env.LOCALAPPDATA,'ms-playwright/chromium-1248/chrome-win64/chrome.exe'),headless:true,args:['--disable-gpu']});
 const p=await browser.newPage({viewport:{width:390,height:844}});
 async function navigate(name){
  await p.getByRole('button',{name:'Open navigation'}).click();
  await p.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name,exact:true}).click();
 }
 await p.goto(origin);
 await p.getByRole('button',{name:'Basic 1–3',exact:true}).click();
 await expect(p.getByRole('heading',{name:'Pick an activity'})).toBeVisible();
 await p.getByRole('button',{name:'Basic 4–6',exact:true}).click();
 await expect(p.getByRole('heading',{name:'Learn by trying'})).toBeVisible();
 await p.getByRole('button',{name:'JHS',exact:true}).click();
 await expect(p.getByRole('button',{name:'BECE practice'})).toBeVisible();
 await p.getByRole('button',{name:'SHS',exact:true}).click();
 await expect(p.getByRole('button',{name:'WASSCE practice'})).toBeVisible();
 await p.getByText('Explore a sample quiz, teacher view or family view',{exact:true}).click();
 await p.getByRole('radio',{name:'2/4',exact:true}).check();
 await p.getByRole('button',{name:'Check answer',exact:true}).click();
 await expect(p.getByText(/Correct.*Multiply the numerator/)).toBeVisible();
 await p.getByRole('button',{name:'Sample teacher view'}).click();
 await expect(p.getByRole('heading',{name:'Sample class activity'})).toBeVisible();
 await p.getByRole('button',{name:'Sample family view'}).click();
 await expect(p.getByRole('heading',{name:'Sample family learning summary'})).toBeVisible();

 await navigate('Virtual labs');
 await p.getByText('Virtual measuring tools and calculator',{exact:true}).click();
 await p.getByLabel('Your reading in degrees').fill('48');
 await p.getByRole('button',{name:'Check reading'}).click();
 await expect(p.getByText('Within two degrees of the reading.')).toBeVisible();
 await p.getByLabel('First number').fill('9');
 await p.getByLabel('Second number').fill('8');
 await p.getByRole('button',{name:'Calculate',exact:true}).click();
 await expect(p.getByText('Result 17',{exact:true})).toBeVisible();

 const headers={'X-Eduverse-Client':'web'};
 const account=await p.request.post(origin+'/api/auth/register',{headers,data:{name:'Synthetic Exam Learner',email:'learning-browser@example.test',password:'browser-learning-fixture',level:'JHS 1',adultConsent:true}});
 expect(account.status()).toBe(201);
 const learner=await account.json();
 await p.goto(origin);
 await navigate('Practice & exams');
 await p.getByLabel('Practice subject').selectOption('Mathematics');
 await p.getByRole('button',{name:'Build practice paper'}).click();
 await p.getByRole('button',{name:'Start timed practice'}).click();
 await expect(p.getByText(/remaining$/).first()).toBeVisible();
 await p.locator('.exam-print-ready').getByRole('radio').first().check();
 await p.getByRole('button',{name:'Submit practice paper'}).click();
 await expect(p.getByRole('region',{name:'Practice results'})).toBeVisible();
 const lesson=lessonById.get('fractions');
 const result=await p.request.post(origin+'/api/attempts',{headers,data:{lessonId:lesson.id,submissionId:randomUUID(),answers:Object.fromEntries(lesson.questions.map(item=>[item.id,item.answer]))}});
 expect(result.status()).toBe(200);
 await db.run('UPDATE personal_review SET due_at=0 WHERE user_id=?',learner.id);
 await navigate('Revision notebook');
 await expect(p.getByText(/Reinforcement · Ready to review/)).toBeVisible();
 await p.getByRole('button',{name:'Start mixed review'}).click();
 await expect(p.getByRole('button',{name:'Check review answer'})).toBeVisible();

 const teacher=await browser.newPage();
 const registration=await teacher.request.post(origin+'/api/auth/register',{headers,data:{name:'Synthetic Teacher',email:'study-teacher@example.test',password:'browser-teacher-fixture',level:'JHS 1',adultConsent:true,accountType:'teacher'}});
 expect(registration.status()).toBe(201);
 await teacher.goto(origin);
 await teacher.getByRole('navigation',{name:'Workspace navigation'}).getByRole('button',{name:'Teaching slides',exact:true}).click();
 await teacher.getByLabel('Timer length').selectOption('1');
 await teacher.getByRole('button',{name:'Start timer'}).click();
 await teacher.getByRole('button',{name:'Pause timer'}).click();
 await expect(teacher.getByRole('button',{name:'Resume timer'})).toBeVisible();
 await teacher.getByLabel('Choose a lesson for class discussion').selectOption('fractions');
 await expect(teacher.getByLabel('Discussion question')).toBeVisible();
 await expect(teacher.getByLabel('Whiteboard tool')).toBeVisible();
 console.log('Chromium verified four learning views, the guest walkthrough, instruments, timed assessment, mixed revision and classroom tools.');
}finally{
 await browser?.close();
 await new Promise(done=>server.close(done));
 await db.close();
}
