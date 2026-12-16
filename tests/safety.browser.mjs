import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import express from 'express';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {totp} from '../apps/api/safety/crypto.mjs';

const db=await openStore(':memory:'),app=createApp(db);
app.use(express.static(resolve('dist')));
const server=app.listen(0,'127.0.0.1');
await new Promise(r=>server.once('listening',r));
const base='http://127.0.0.1:'+server.address().port;
process.env.APP_ORIGIN=base;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||resolve(process.env.LOCALAPPDATA||'.','ms-playwright/chromium-1248/chrome-win64/chrome.exe'),headless:true,args:['--disable-gpu']});
const page=await browser.newPage({viewport:{width:390,height:844}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const password='synthetic-browser-password';
async function provision(label,role){
 const email=label+'@example.test';
 const r=await fetch(base+'/api/auth/register',{method:'POST',headers:{'Content-Type':'application/json','X-Eduverse-Client':'web'},body:JSON.stringify({name:'Synthetic '+label,email,password,level:'JHS 1',adultConsent:true})});
 assert.equal(r.status,201);
 const user=await r.json();
 await db.run('UPDATE users SET role=? WHERE id=?',role,user.id);
 return {...user,email};
}
const nav=async label=>{
 await page.getByRole('button',{name:'Open navigation',exact:true}).click();
 await page.getByRole('button',{name:label,exact:true}).click();
};
async function signIn(user){
 await page.getByRole('button',{name:'Sign in',exact:true}).click();
 const dialog=page.getByRole('dialog');
 await dialog.getByLabel('Email address').fill(user.email);
 await dialog.getByLabel('Password').fill(password);
 await dialog.getByRole('button',{name:'Sign in',exact:true}).click();
 await expect(dialog).toHaveCount(0);
}
try{
 const learner=await provision('learner','student');
 const guardian=await provision('guardian','guardian');
 await db.run("INSERT INTO guardian_verifications(user_id,status,expires_at,created_at) VALUES(?,'verified',?,?)",guardian.id,Date.now()+86400000,Date.now());
 await db.run("INSERT INTO safety_guardian_links(id,guardian_id,student_id,status,expires_at,created_at) VALUES(?,?,?,'verified',?,?)",crypto.randomUUID(),guardian.id,learner.id,Date.now()+86400000,Date.now());
 await page.goto(base);
 await nav('Safety & family');
 await expect(page.getByRole('heading',{name:'Safety, support and family learning'})).toBeVisible();
 const help=page.getByRole('button',{name:'Get help',exact:true});
 await help.focus();
 await page.keyboard.press('Enter');
 let dialog=page.getByRole('dialog',{name:'You deserve to feel safe.'});
 await expect(dialog.getByRole('button',{name:'Close safety help'})).toBeFocused();
 await page.keyboard.press('Shift+Tab');
 await expect(dialog.getByRole('button',{name:'Sign in to save a report'})).toBeFocused();
 await page.keyboard.press('Escape');
 await expect(help).toBeFocused();
 await signIn(learner);
 await expect(page.getByRole('heading',{name:'Highly Restricted Learning Mode'})).toBeVisible();
 await page.getByRole('button',{name:'Create a guardian link code'}).click();
 await expect(page.locator('.safety-secret')).toContainText('Private link code');
 await page.getByRole('button',{name:'Get help',exact:true}).click();
 dialog=page.getByRole('dialog',{name:'You deserve to feel safe.'});
 await dialog.getByLabel('Brief concern', {exact:false}).fill('Synthetic browser safety concern.');
 await dialog.getByRole('button',{name:'Save for restricted review'}).click();
 await expect(dialog.getByRole('status')).toContainText('does not guarantee');
 await dialog.getByRole('button',{name:'Close safety help'}).click();
 await nav('Settings & help');
 await page.getByRole('button',{name:'Sign out',exact:true}).click();
 await signIn(guardian);
 await nav('Safety & family');
 await page.getByLabel('Confirm your password',{exact:true}).fill(password);
 await page.getByRole('button',{name:'Set up authenticator',exact:true}).click();
 const secret=await page.locator('.safety-secret code').innerText();
 await page.getByLabel('Authenticator code',{exact:true}).fill(totp(secret,Math.floor(Date.now()/30000)));
 await page.getByRole('button',{name:'Verify authenticator',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Your family learning summaries'})).toBeVisible();
 await expect(page.getByRole('heading',{name:/Synthetic learner/})).toBeVisible();
 const week=page.getByRole('region',{name:'Family learning over the last seven days'});
 await expect(week.getByRole('heading',{name:'Learning over the last seven days'})).toBeVisible();
 await expect(week.getByText(/Home activity/)).toBeVisible();
 await page.getByLabel('Daily AI minutes').fill('15');
 await page.getByRole('button',{name:'Save learning limits'}).click();
 await expect(page.getByRole('status').filter({hasText:'stricter'})).toBeVisible();
 assert.equal((await db.get('SELECT daily_minutes FROM safety_controls')).daily_minutes,15);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.screenshot({path:'test-results/safety-guardian-mobile.png',fullPage:true,animations:'disabled'});
 assert.deepEqual(errors,[]);
 console.log('Safeguarding browser checks passed for student help, keyboard focus, private reports, guardian MFA and mobile controls.');
}finally{
 await browser.close();await new Promise(r=>server.close(r));await db.close();
}
