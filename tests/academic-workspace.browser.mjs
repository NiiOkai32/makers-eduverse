import express from 'express';
import {chromium,expect} from '@playwright/test';
import {resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {totp} from '../apps/api/safety/crypto.mjs';
import {lessonById} from '../packages/curriculum/pathways.mjs';

const db=await openStore(':memory:');
const app=createApp(db);
app.use('/makers-eduverse',express.static(resolve('dist-pages')));
app.use(express.static(resolve('dist')));
app.get('/{*path}',(_req,res)=>res.sendFile(resolve('dist/index.html')));
const server=app.listen(0,'127.0.0.1');
await new Promise(done=>server.once('listening',done));
const origin='http://127.0.0.1:'+server.address().port;
process.env.APP_ORIGIN=origin;
const password='synthetic-browser-password';
const headers={'X-Eduverse-Client':'web'};
const title='Synthetic recall notebook';
const today=new Date().toISOString().slice(0,10);
const year=Number(today.slice(0,4));

async function register(page,account){
 const email=account+'@example.test';
 const response=await page.request.post(origin+'/api/auth/register',{headers,data:{
  name:'Synthetic '+account,email,password,level:'JHS 1',adultConsent:true
 }});
 expect(response.status()).toBe(201);
 return response.json();
}
async function navigateMobile(page,name){
 await page.getByRole('button',{name:'Open navigation'}).click();
 await page.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name,exact:true}).click();
}

let browser;
try{
 const installed=process.env.LOCALAPPDATA&&resolve(process.env.LOCALAPPDATA,'ms-playwright/chromium-1248/chrome-win64/chrome.exe');
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||installed,headless:true,args:['--disable-gpu']});
 const administrator=await browser.newPage();
 const admin=await register(administrator,'academic-admin');
 await db.run('UPDATE users SET role=? WHERE id=?','platform_admin',admin.id);
 const enrol=await administrator.request.post(origin+'/api/safety/mfa/enrol',{headers,data:{password}});
 expect(enrol.status()).toBe(200);
 const {secret}=await enrol.json();
 const verified=await administrator.request.post(origin+'/api/safety/mfa/verify',{headers,data:{code:totp(secret,Math.floor(Date.now()/30000))}});
 expect(verified.status()).toBe(200);
 const period=await administrator.request.post(origin+'/api/academic/periods',{headers,data:{
  academicYear:year+'/'+(year+1),segment:'Term 1',startsOn:today,endsOn:today
 }});
 expect(period.status()).toBe(201);

 const learner=await browser.newPage({viewport:{width:390,height:844}});
 const account=await register(learner,'academic-learner');
 await db.run('INSERT INTO studio_entries(id,user_id,kind,title,body,updated_at) VALUES(?,?,?,?,?,?)',
  randomUUID(),account.id,'note',title,JSON.stringify({text:'Synthetic reasoning for practice'}),new Date().toISOString());
 await learner.goto(origin);
 await navigateMobile(learner,'Academic history');
 const confirm=learner.getByRole('button',{name:'Confirm enrollment'});
 await expect(confirm).toBeDisabled();
 await learner.getByLabel('I confirm this period and class.').check();
 await confirm.click();
 await expect(learner.getByText(/JHS 1.*Term 1/)).toBeVisible();

 await navigateMobile(learner,'Educational search');
 const search=learner.getByLabel('Search terms');
 const fractions=lessonById.get('fractions').title;
 await search.fill(fractions);
 await learner.getByRole('listitem').filter({hasText:fractions}).getByRole('button',{name:'Open lesson',exact:true}).click();
 await expect(learner.getByRole('heading',{name:fractions,exact:true})).toBeVisible();
 await navigateMobile(learner,'Educational search');
 await search.fill(title);
 await learner.getByRole('button',{name:'Open your learning materials'}).click();
 await expect(learner.getByRole('heading',{name:'Edit saved work',exact:true})).toBeVisible();
 await expect(learner.getByRole('textbox',{name:'Page title',exact:true})).toHaveValue(title);

 await navigateMobile(learner,'Settings & help');
 await learner.getByLabel('Larger learning text').check();
 await learner.getByRole('button',{name:'Save reading preferences'}).click();
 await expect(learner.getByText('Preferences saved to your account.')).toBeVisible();
 const secondDevice=await browser.newPage();
 const signedIn=await secondDevice.request.post(origin+'/api/auth/login',{headers,data:{email:account.email,password}});
 expect(signedIn.status()).toBe(200);
 await secondDevice.goto(origin);
 await expect(secondDevice.locator('html')).toHaveAttribute('data-reading-size','large');

 const publicDemo=await browser.newPage();
 await publicDemo.goto(origin+'/makers-eduverse/#Educational%20search');
 await publicDemo.getByLabel('Search terms').fill(fractions);
 await expect(publicDemo.getByRole('listitem').filter({hasText:fractions}).getByRole('button',{name:'Open lesson',exact:true})).toBeVisible();
 await publicDemo.getByLabel('Search terms').fill(title);
 await expect(publicDemo.getByText('0 results',{exact:true})).toBeVisible();
 console.log('Chromium verified mobile enrollment, search navigation, cross-device reading settings and static demo search.');
}finally{
 await browser?.close();
 await new Promise(done=>server.close(done));
 await db.close();
}
