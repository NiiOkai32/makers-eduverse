import express from 'express';
import {chromium,expect} from '@playwright/test';
import {resolve} from 'node:path';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {createPilotInvitations} from '../apps/api/pilot-invitations.mjs';
import {totp} from '../apps/api/safety/crypto.mjs';

const db=await openStore(':memory:');
const pilot=createPilotInvitations({PILOT_INVITATIONS_ENABLED:'true',PILOT_INVITATION_KEY:'1c'.repeat(32)});
const app=createApp(db,{pilotInvitations:pilot,teachingEnabled:true});
app.use(express.static(resolve('dist')));
const server=app.listen(0,'127.0.0.1');
await new Promise(done=>server.once('listening',done));
const origin='http://127.0.0.1:'+server.address().port;
process.env.APP_ORIGIN=origin;
const password='synthetic-browser-pilot-password';
const headers={'X-Eduverse-Client':'web'};
let browser;
try{
 const installed=process.env.LOCALAPPDATA&&resolve(process.env.LOCALAPPDATA,'ms-playwright/chromium-1248/chrome-win64/chrome.exe');
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||installed,headless:true,args:['--disable-gpu']});
 const staff=await browser.newPage();
 const email='pilot-admin-browser@example.test',accountType='teacher';
 const admin=await staff.request.post(origin+'/api/auth/register',{headers,data:{
  email,password,name:'Synthetic Administrator',adultConsent:true,level:'JHS 1',accountType,
  inviteCode:pilot.issue({email,accountType,hours:1}).code
 }});
 expect(admin.status()).toBe(201);
 const {id}=await admin.json();
 await db.run("UPDATE users SET role='platform_admin' WHERE id=?",id);
 const enrollment=await staff.request.post(origin+'/api/safety/mfa/enrol',{headers,data:{password}});
 expect(enrollment.status()).toBe(200);
 const {secret}=await enrollment.json();
 expect((await staff.request.post(origin+'/api/safety/mfa/verify',{headers,data:{code:totp(secret,Math.floor(Date.now()/30000))}})).status()).toBe(200);
 await staff.goto(origin);
 const invitationPanel=staff.locator('section').filter({has:staff.getByRole('heading',{name:'Pilot invitations',exact:true})}).last();
 await expect(invitationPanel).toBeVisible();
 const recipient='pilot-teacher-browser@example.test';
 await invitationPanel.getByLabel('Recipient email').fill(recipient);
 await invitationPanel.getByRole('button',{name:'Create invitation',exact:true}).click();
 const codeField=invitationPanel.getByLabel('Single-use invitation code');
 await expect(codeField).not.toHaveValue('');
 const code=await codeField.inputValue();

 const teacher=await browser.newPage({viewport:{width:390,height:844}});
 await teacher.goto(origin);
 await teacher.getByLabel('Switch workspace').selectOption('teacher');
 const dialog=teacher.getByRole('dialog');
 await dialog.getByLabel('Your name').fill('Synthetic Educator');
 await dialog.getByLabel('Email address').fill(recipient);
 await dialog.locator('input[name=password]').fill(password);
 await dialog.getByLabel('Pilot invitation code').fill(code);
 await dialog.getByRole('checkbox',{name:/at least 18/}).check();
 await dialog.getByRole('button',{name:'Create account',exact:true}).click();
 await expect(teacher.getByRole('heading',{name:'Welcome, Synthetic!',exact:true})).toBeVisible();
 const profile=await teacher.request.get(origin+'/api/auth/me').then(response=>response.json());
 expect(profile.role).toBe('teacher_applicant');
 await db.run('UPDATE sessions SET expires_at=0 WHERE user_id=?',profile.id);
 expect((await teacher.request.get(origin+'/api/auth/me')).status()).toBe(401);
 await teacher.reload();
 await expect(teacher.getByRole('button',{name:'Sign in',exact:true})).toBeVisible();
 console.log('Chromium verified administrator MFA, pilot invitation issuance, mobile adult registration and session expiration.');
}finally{
 await browser?.close();
 await new Promise(done=>server.close(done));
 await db.close();
}
