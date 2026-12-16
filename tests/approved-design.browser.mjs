import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import express from 'express';
import {chromium,expect} from '@playwright/test';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {totp} from '../apps/api/safety/crypto.mjs';

const root=resolve('test-results/approved-prototype');
await mkdir(resolve(root,'reference'),{recursive:true});
await mkdir(resolve(root,'application'),{recursive:true});
const db=await openStore(':memory:');
const app=createApp(db,{teachingEnabled:true});
app.use(express.static(resolve('dist')));
app.get('/{*path}',(_req,res)=>res.sendFile(resolve('dist/index.html')));
const server=app.listen(0,'127.0.0.1');
await new Promise(done=>server.once('listening',done));
const origin='http://127.0.0.1:'+server.address().port;
process.env.APP_ORIGIN=origin;
const headers={'X-Eduverse-Client':'web'};
const password='design-check-synthetic';
let browser;
const results=[];

async function account(page,email,name,role='student'){
 const response=await page.request.post(origin+'/api/auth/register',{headers,data:{email,name,password,level:'SHS 2',adultConsent:true}});
 expect(response.status()).toBe(201);
 const user=await response.json();
 if(role!=='student')await db.run('UPDATE users SET role=? WHERE id=?',role,user.id);
 return user;
}
async function mfa(page){
 const response=await page.request.post(origin+'/api/safety/mfa/enrol',{headers,data:{password}});
 expect(response.status()).toBe(200);
 const {secret}=await response.json();
 expect((await page.request.post(origin+'/api/safety/mfa/verify',{headers,data:{code:totp(secret,Math.floor(Date.now()/30000))}})).status()).toBe(200);
}
async function metrics(page,reference){
 return page.evaluate(reference=>{
  const classes=reference?
   {header:'.top',sidebar:'aside',active:'.nav.active',hero:'.hero',heading:'main h1',stats:'.stats',tiles:'.subjects',tile:'.tile',icon:'.tileicon',lower:'.lower',week:'.lower .panel:last-child',chart:'.chart',base:'#edu'}:
   {header:'.ref-header',sidebar:'.ref-sidebar',active:'.ref-nav-button[aria-current]',hero:'.ref-hero',heading:'main h1',stats:'.ref-stats',tiles:'.ref-tiles',tile:'.ref-tile',icon:'.ref-tile-icon',lower:'.ref-lower',week:'.ref-week',chart:'.ref-chart',base:'.prototype-app'};
  return Object.fromEntries(Object.entries(classes).map(([key,selector])=>{
   const element=document.querySelector(selector);
   if(!element)throw new Error('Missing comparison element '+selector+' at '+location.href);
   const bounds=element.getBoundingClientRect(),style=getComputedStyle(element);
   return [key,{x:bounds.x,y:bounds.y,width:bounds.width,height:bounds.height,background:style.backgroundColor,radius:style.borderTopLeftRadius,font:style.fontSize,columns:style.gridTemplateColumns}];
  }));
 },reference);
}
function compare(reference,rendered,sample){
 for(const key of ['base','header','sidebar','active','hero','tile','icon','chart']){
  assert.equal(rendered[key].background,reference[key].background,sample+' '+key+' background');
 }
 for(const key of ['hero','tile','icon'])assert.equal(rendered[key].radius,reference[key].radius,sample+' '+key+' radius');
 for(const key of ['heading','header','active'])assert.equal(rendered[key].font,reference[key].font,sample+' '+key+' font size');
 for(const key of ['sidebar','hero','stats','tiles','tile','icon','chart']){
  assert.ok(Math.abs(rendered[key].width-reference[key].width)<=2,sample+' '+key+' width '+rendered[key].width+' / '+reference[key].width);
 }
 for(const [key,limit] of [['header',3],['hero',4],['stats',6],['tiles',11],['tile',11],['lower',25]]){
  assert.ok(Math.abs(rendered[key].y-reference[key].y)<=limit,sample+' '+key+' y '+rendered[key].y+' / '+reference[key].y);
 }
 const sourceChartOffset=reference.chart.y-reference.week.y;
 const appChartOffset=rendered.chart.y-rendered.week.y;
 assert.ok(Math.abs(sourceChartOffset-appChartOffset)<=8,sample+' chart offset '+appChartOffset+' / '+sourceChartOffset);
 for(const [key,limit] of [['header',3],['hero',6],['icon',1],['chart',2]]){
  assert.ok(Math.abs(rendered[key].height-reference[key].height)<=limit,sample+' '+key+' height '+rendered[key].height+' / '+reference[key].height);
 }
}
const shot=(page,path)=>page.screenshot({path,fullPage:true,animations:'disabled'});
const workspace=(page,label)=>page.getByRole('navigation',{name:'Workspace navigation'}).getByRole('button',{name:label,exact:true});

try{
 const executablePath=process.env.CHROME_PATH||(process.env.LOCALAPPDATA&&resolve(process.env.LOCALAPPDATA,'ms-playwright/chromium-1248/chrome-win64/chrome.exe'));
 browser=await chromium.launch({executablePath,headless:true,args:['--disable-gpu']});
 const student=await browser.newPage(),teacher=await browser.newPage(),parent=await browser.newPage(),reference=await browser.newPage();
 const learner=await account(student,'approved-student@example.test','Ama Demo');
 const educator=await account(teacher,'approved-teacher@example.test','Teacher Demo','teacher');
 const guardian=await account(parent,'approved-parent@example.test','Parent Demo','guardian');
 const now=Date.now(),date=value=>new Date(value).toISOString().slice(0,10);
 const lesson=await student.request.get(origin+'/api/lessons?summary=true').then(response=>response.json())
  .then(items=>items.find(item=>item.level==='SHS 2'&&item.subject==='Mathematics'));
 await db.run('INSERT INTO attempts VALUES(?,?,?,?,?,?)',randomUUID(),learner.id,lesson.id,85,'{}',new Date(now).toISOString());
 await db.run('INSERT INTO plans(id,user_id,title,due_date,done) VALUES(?,?,?,?,0)',randomUUID(),learner.id,'Practise algebra',date(now+86400000));
 await db.run('INSERT INTO educator_documents(id,user_id,kind,title,body,updated_at) VALUES(?,?,?,?,?,?)',randomUUID(),educator.id,'plan','Synthetic lesson plan','{}',now-1000);
 const room=randomUUID();
 await db.run('INSERT INTO safety_classrooms(id,school_id,name,teacher_id,created_at) VALUES(?,?,?,?,?)',room,'synthetic','Synthetic class',educator.id,now);
 await db.run('INSERT INTO safety_enrolments(classroom_id,student_id,teacher_id) VALUES(?,?,?)',room,learner.id,educator.id);
 await db.run('INSERT INTO safety_assignments(id,classroom_id,lesson_id,title,due_date,created_at) VALUES(?,?,?,?,?,?)',randomUUID(),room,lesson.id,'Practice assignment',date(now+2*86400000),now);
 await db.run("INSERT INTO guardian_verifications(user_id,status,expires_at,created_at) VALUES(?,'verified',?,?)",guardian.id,now+86400000,now);
 await db.run("INSERT INTO safety_guardian_links(id,guardian_id,student_id,status,expires_at,created_at) VALUES(?,?,?,'verified',?,?)",randomUUID(),guardian.id,learner.id,now+86400000,now);
 await mfa(teacher);
 await mfa(parent);
 const roles=[['Student',student],['Teacher',teacher],['Parent',parent]];
 const sizes=[['desktop',1440,960],['tablet',768,1024],['mobile',390,844]];
 for(const [role,page] of roles){
  await page.goto(origin);
  await expect(page.locator('.ref-dashboard h1')).toBeVisible();
  await expect(page.getByRole('combobox',{name:'Switch workspace'})).toHaveValue(role.toLowerCase());
  assert.equal(await page.getByRole('combobox',{name:'Switch workspace'}).locator('option').count(),2,'no self-selection into another role');
  const values=page.locator('.ref-number');
  await expect(values.first()).toHaveText('1');
  if(role==='Teacher')await expect(values.nth(1)).toHaveText('1');
  else await expect(values.nth(1)).toHaveText('85%');
  if(role!=='Parent')await expect(page.getByRole('button',{name:/^Open (Practise algebra|Practice assignment)$/}).first()).toBeVisible();
  await expect(page.locator('.ref-chart span')).toHaveCount(7);
  for(const [name,width,height] of sizes){
   await page.setViewportSize({width,height});
   await reference.setViewportSize({width,height});
   for(const theme of ['light','dark']){
    const sample=[name,role.toLowerCase(),theme].join('-');
    await reference.goto(pathToFileURL(resolve('eduverse-reference/prototype.html')).href+'?role='+role+'&theme='+theme);
    await expect(reference.locator('#edu .hero')).toBeVisible();
    const action=page.getByRole('button',{name:theme==='dark'?'Use dark theme':'Use light theme',exact:true});
    if(await action.count())await action.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
    await expect(page.locator('.ref-tile').first()).toBeVisible();
    const responsive=await page.evaluate(()=>({document:document.documentElement.scrollWidth,viewport:innerWidth}));
    assert.ok(responsive.document<=responsive.viewport,sample+' must fit: '+JSON.stringify(responsive));
    await shot(reference,resolve(root,'reference',sample+'.png'));
    await shot(page,resolve(root,'application',sample+'.png'));
    const source=await metrics(reference,true),actual=await metrics(page,false);
    results.push({sample,source,actual});
    compare(source,actual,sample);
   }
  }
 }
 await student.setViewportSize({width:1440,height:960});
 await student.getByRole('searchbox',{name:'Search resources'}).count().then(async count=>{
  const input=count?student.getByRole('searchbox',{name:'Search resources'}):student.getByLabel('Search resources');
  await input.fill(lesson.title);
 });
 await expect(student.getByRole('heading',{name:'Find learning materials'})).toBeVisible();
 await student.getByRole('listitem').filter({hasText:lesson.title}).getByRole('button',{name:'Open lesson',exact:true}).first().click();
 await expect(student.getByRole('heading',{name:lesson.title,exact:true}).first()).toBeVisible();
 await workspace(student,'Virtual labs').click();
 await expect(student.locator('.lab-workspace').getByRole('button',{name:'Animal cell'})).toBeVisible();
 await teacher.setViewportSize({width:1440,height:960});
 await workspace(teacher,'Lesson planner').click();
 await expect(teacher.getByRole('heading',{name:'Lesson planner',exact:true}).first()).toBeVisible();
 await parent.setViewportSize({width:1440,height:960});
 await workspace(parent,'Learning progress').click();
 await expect(parent.getByRole('heading',{name:'Your family learning summaries'})).toBeVisible();
 console.log('Compared 18 live dashboards directly against the approved prototype and verified existing role workflows.');
}finally{
 await writeFile(resolve(root,'layout-comparison.json'),JSON.stringify(results,null,2));
 await browser?.close();
 await new Promise(done=>server.close(done));
 await db.close();
}

