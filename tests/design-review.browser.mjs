import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import express from 'express';
import {chromium,expect} from '@playwright/test';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {totp} from '../apps/api/safety/crypto.mjs';

const before=process.argv.includes('--before');
const desktop={width:1440,height:960};
const mobile={width:390,height:844};
const root=resolve('test-results/design-review');
const output=resolve(root,before?'before':'after');
const build=before?resolve(root,'baseline-build'):resolve('dist');
await mkdir(output,{recursive:true});
const db=await openStore(':memory:');
const app=createApp(db,{teachingEnabled:true});
app.use(express.static(build));
app.get('/{*path}',(_req,res)=>res.sendFile(resolve(build,'index.html')));
const server=app.listen(0,'127.0.0.1');
await new Promise(done=>server.once('listening',done));
const origin='http://127.0.0.1:'+server.address().port;
process.env.APP_ORIGIN=origin;
const password='synthetic-design-desk';
const headers={'X-Eduverse-Client':'web'};
let browser;

async function account(page,email,name,role='student',level='JHS 1'){
 const res=await page.request.post(origin+'/api/auth/register',{headers,data:{email,name,password,level,adultConsent:true}});
 expect(res.status()).toBe(201);
 const user=await res.json();
 if(role!=='student')await db.run('UPDATE users SET role=? WHERE id=?',role,user.id);
 return user;
}
const heading=(page,name)=>page.getByRole('heading',{name,exact:true}).first();
const nav=(page,name)=>page.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name,exact:true});
async function capture(page,file,fullPage=false){
 await page.locator('body').evaluate(()=>document.fonts.ready);
 await page.screenshot({path:resolve(output,file+'.png'),animations:'disabled',fullPage});
}
async function fit(page,route){
 const layout=await page.evaluate(()=>({
  width:innerWidth,documentWidth:document.documentElement.scrollWidth,
  overflow:[...document.querySelectorAll('body *')].flatMap(node=>{
   const bounds=node.getBoundingClientRect();
   return bounds.right>innerWidth+1?[[node.tagName,String(node.className).slice(0,90),Math.round(bounds.right)]]:[];
  }).slice(0,10)
 }));
 assert.ok(layout.documentWidth<=layout.width,route+' must fit horizontally. '+JSON.stringify(layout));
}
async function checkPalette(page){
 const ratios=await page.evaluate(()=>{
  const tokens=getComputedStyle(document.documentElement);
  function luminance(token){
   const probe=document.createElement('span');
   probe.style.color='var('+token+')';
   document.body.append(probe);
   const rgb=getComputedStyle(probe).color.match(/\d+/g).slice(0,3).map(Number);
   probe.remove();
   return rgb.map(channel=>channel/255).map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4)
    .reduce((sum,value,index)=>sum+value*[.2126,.7152,.0722][index],0);
  }
  function ratio(left,right){
   const [dark,light]=[left,right].sort((a,b)=>a-b);
   return (light+.05)/(dark+.05);
  }
  if(!tokens.getPropertyValue('--navy'))throw new Error('Missing design tokens');
  return {
   body:ratio(luminance('--ink'),luminance('--surface')),
   secondary:ratio(luminance('--muted'),luminance('--surface')),
   link:ratio(luminance('--action'),luminance('--surface')),
   primary:ratio(1,luminance('--action-fill')),
   success:ratio(luminance('--positive'),luminance('--positive-bg'))
  };
 });
 for(const [label,value] of Object.entries(ratios))assert.ok(value>=4.5,label+' contrast '+value.toFixed(2)+' is below 4.5');
 return Object.fromEntries(Object.entries(ratios).map(([label,value])=>[label,Number(value.toFixed(2))]));
}

try{
 const installed=process.env.LOCALAPPDATA&&resolve(process.env.LOCALAPPDATA,'ms-playwright/chromium-1248/chrome-win64/chrome.exe');
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||installed,headless:true,args:['--disable-gpu']});
 const guest=await browser.newPage({viewport:desktop,colorScheme:'light'});
 await guest.goto(origin);
 await expect(heading(guest,'A world of possibility.')).toBeVisible();
 await capture(guest,'public-landing',true);
 await guest.getByRole('button',{name:'Sign in',exact:true}).click();
 const dialog=guest.getByRole('dialog');
 await expect(heading(guest,'Sign in')).toBeVisible();
 await capture(guest,'sign-in');
 if(!before){
  await dialog.getByLabel('Password',{exact:false}).fill(password);
  await dialog.getByRole('button',{name:'Reveal typed characters'}).click();
  await expect(dialog.locator('input[name=password]')).toHaveAttribute('type','text');
  await dialog.getByRole('button',{name:'Mask typed characters'}).click();
  await expect(dialog.locator('input[name=password]')).toHaveAttribute('type','password');
  await guest.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await guest.getByRole('button',{name:'Sign in',exact:true}).click();
 }
 await dialog.getByRole('button',{name:'New here? Create an account'}).click();
 await expect(heading(guest,'Create your account')).toBeVisible();
 await capture(guest,'registration');
 if(!before){
  await guest.setViewportSize({width:360,height:780});
  await expect(dialog.getByLabel('Email address')).toBeVisible();
  await capture(guest,'registration-mobile');
 }
 await guest.close();

 const learner=await browser.newPage({viewport:desktop,colorScheme:'light'});
 const user=await account(learner,'design-student@example.test','Ama Demo');
 await db.run('INSERT INTO attempts VALUES(?,?,?,?,?,?)',randomUUID(),user.id,'fractions',67,'{}',new Date().toISOString());
 await db.run('INSERT INTO plans(id,user_id,title,due_date,done) VALUES(?,?,?,?,0)',randomUUID(),user.id,'Revise equivalent fractions','2026-12-18');
 await learner.goto(origin);
 await expect(heading(learner,'A world of possibility, Ama.')).toBeVisible();
 await capture(learner,'student-dashboard');
 if(!before){
  console.log('Light contrast ratios',await checkPalette(learner));
  await learner.getByRole('button',{name:'Collapse sidebar'}).click();
  await expect(nav(learner,'My subjects')).toBeVisible();
  await learner.getByRole('button',{name:'Expand sidebar'}).click();
  await learner.getByRole('button',{name:'Search learning materials'}).click();
  await expect(learner.getByLabel('Search terms')).toBeFocused();
  await nav(learner,'Overview').click();
  await learner.getByRole('button',{name:'Use dark theme'}).click();
  await expect(learner.locator('html')).toHaveAttribute('data-theme','dark');
  console.log('Dark contrast ratios',await checkPalette(learner));
  await capture(learner,'student-dark');
  await learner.getByRole('button',{name:'Use light theme'}).click();
  for(const width of [360,390,430,768,1024,1440]){
   await learner.setViewportSize({width,height:880});
   await fit(learner,'Student dashboard at '+width);
  }
  await learner.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await learner.locator('.workspace').evaluate(node=>getComputedStyle(node).transitionDuration),'0s');
  await learner.emulateMedia({reducedMotion:'no-preference'});
 }
 await learner.setViewportSize(mobile);
 await capture(learner,'student-mobile');
 if(!before){
  for(const target of await learner.getByRole('navigation',{name:'Quick navigation'}).getByRole('button').all()){
   const bounds=await target.boundingBox();
   assert.ok(bounds.width>=44&&bounds.height>=44,'Mobile navigation targets are at least 44 CSS pixels');
  }
  await learner.getByRole('navigation',{name:'Quick navigation'}).getByRole('button',{name:'Labs'}).click();
  await expect(heading(learner,'Virtual labs')).toBeVisible();
  await fit(learner,'Laboratory at 390px');
  await learner.getByRole('navigation',{name:'Quick navigation'}).getByRole('button',{name:'Home'}).click();
 }
 await learner.setViewportSize(desktop);
 await nav(learner,'My subjects').click();
 await expect(heading(learner,'My subjects')).toBeVisible();
 await expect(learner.getByRole('button',{name:'Open Make sense of fractions',exact:true})).toBeVisible();
 await capture(learner,'subjects');
 await learner.getByRole('button',{name:'Open Make sense of fractions',exact:true}).click();
 await expect(heading(learner,'Make sense of fractions')).toBeVisible();
 await capture(learner,'lesson');
 if(!before)await expect(learner.getByRole('navigation',{name:'Related lessons in this subject'})).toBeVisible();
 await nav(learner,'Virtual labs').click();
 const bench=learner.locator('.lab-workspace');
 await expect(bench.getByRole('button',{name:'Animal cell',exact:true})).toBeVisible();
 await bench.getByRole('button',{name:'Animal cell',exact:true}).click();
 await bench.scrollIntoViewIfNeeded();
 await capture(learner,'lab');
 if(!before&&await learner.evaluate(()=>document.fullscreenEnabled)){
  await bench.getByRole('button',{name:'Full screen',exact:true}).click();
  await expect(bench.getByRole('button',{name:'Exit full screen',exact:true})).toBeVisible();
  await bench.getByRole('button',{name:'Exit full screen',exact:true}).click();
  await expect(bench.getByRole('button',{name:'Full screen',exact:true})).toBeVisible();
 }
 await nav(learner,'Practice & exams').click();
 await expect(learner.getByRole('button',{name:'Build practice paper'})).toBeVisible();
 await capture(learner,'examination-centre');

 const teacher=await browser.newPage({viewport:desktop,colorScheme:'light'});
 await account(teacher,'design-teacher@example.test','Kwame Demo','teacher');
 await teacher.goto(origin);
 await expect(heading(teacher,'Welcome, Kwame Demo')).toBeVisible();
 await capture(teacher,'teacher-dashboard');

 const guardian=await browser.newPage({viewport:desktop,colorScheme:'light'});
 const parent=await account(guardian,'design-guardian@example.test','Efua Demo','guardian');
 const future=Date.now()+86400000;
 await db.run("INSERT INTO guardian_verifications(user_id,status,expires_at,created_at) VALUES(?,'verified',?,?)",parent.id,future,Date.now());
 await db.run("INSERT INTO safety_guardian_links(id,guardian_id,student_id,status,expires_at,created_at) VALUES(?,?,?,'verified',?,?)",randomUUID(),parent.id,user.id,future,Date.now());
 const siblingPage=await browser.newPage();
 const sibling=await account(siblingPage,'design-sibling@example.test','Kojo Demo','student','Basic 4');
 await db.run("INSERT INTO safety_guardian_links(id,guardian_id,student_id,status,expires_at,created_at) VALUES(?,?,?,'verified',?,?)",randomUUID(),parent.id,sibling.id,future,Date.now());
 await siblingPage.close();
 const enrol=await guardian.request.post(origin+'/api/safety/mfa/enrol',{headers,data:{password}});
 expect(enrol.status()).toBe(200);
 const {secret}=await enrol.json();
 const verified=await guardian.request.post(origin+'/api/safety/mfa/verify',{headers,data:{code:totp(secret,Math.floor(Date.now()/30000))}});
 expect(verified.status()).toBe(200);
 await guardian.goto(origin);
 await expect(heading(guardian,'Your family learning summaries')).toBeVisible();
 if(!before){
  const picker=guardian.getByLabel('Choose a learner');
  await picker.selectOption(sibling.id);
  await expect(guardian.getByRole('heading',{name:/Kojo Demo/})).toBeVisible();
  await picker.selectOption(user.id);
  await expect(guardian.getByRole('heading',{name:/Ama Demo/})).toBeVisible();
 }
 await capture(guardian,'parent-dashboard');
 if(!before){
  for(const [page,role] of [[teacher,'teacher'],[guardian,'parent']]){
   await page.setViewportSize({width:360,height:800});
   await fit(page,role+' dashboard at 360px');
   await capture(page,role+'-mobile');
  }
 }
 console.log((before?'Baseline':'Updated')+' screenshots captured in '+output);
}finally{
 await browser?.close();
 await new Promise(done=>server.close(done));
 await db.close();
}
