import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import express from 'express';
import {resolve} from 'node:path';
import {mkdirSync,readFileSync} from 'node:fs';
import {openStore} from '../apps/api/store.mjs';
import {createApp} from '../apps/api/app.mjs';

const db=await openStore(':memory:'),app=createApp(db);app.use(express.static(resolve('dist')));
const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
const base='http://127.0.0.1:'+server.address().port;process.env.APP_ORIGIN=base;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||resolve(process.env.LOCALAPPDATA,'ms-playwright/chromium-1248/chrome-win64/chrome.exe'),headless:true,args:['--disable-gpu']});
const context=await browser.newContext({viewport:{width:1440,height:1050}}),page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));mkdirSync('test-results',{recursive:true});
try{
 await page.goto(base);await page.getByRole('button',{name:'My subjects',exact:true}).click();
 await expect(page.locator('.lesson-card')).toHaveCount(152);
 await expect(page.getByLabel('Available learning resources')).toContainText('223 worked samples');
 const skill=page.getByLabel('English skills',{exact:true});
 for(const option of ['Letter writing','Comprehension','Literature','Story writing']){
  await skill.selectOption(option);
  await expect(page.locator('.lesson-card')).toHaveCount(12);
 }
 await skill.selectOption('Letter writing');
 await page.getByRole('button',{name:'Open Write an informal letter about a school experience',exact:true}).click();
 const letter=page.locator('.lesson-text').filter({hasText:'15 Market Lane'});
 await expect(letter).toHaveCSS('white-space','pre-wrap');
 await expect(letter).toContainText('Dear Mariama');
 await page.getByRole('button',{name:'Back to learning space'}).click();
 await skill.selectOption('Comprehension');
 await page.getByRole('button',{name:'Open Distinguish literal and inferred answers',exact:true}).click();
 await page.getByRole('button',{name:'Practice',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Text for these questions'})).toBeVisible();
 await expect(page.getByText(/The library extended its opening time/)).toBeVisible();
 await page.getByRole('button',{name:'Back to learning space'}).click();
 await skill.selectOption('All lesson topics');
 await page.getByLabel('School stage',{exact:true}).selectOption('SHS');await page.getByLabel('Year group',{exact:true}).selectOption('SHS 2');
 await expect(page.locator('.lesson-card')).toHaveCount(10);
 await page.getByRole('button',{name:'Connect electrical energy and power',exact:true}).click();
 await expect(page.locator('.concept-section')).toHaveCount(2);
 await expect(page.getByRole('link',{name:'Open official source PDF'})).toHaveAttribute('href',/curriculumresources.edu.gh/);
 await page.getByRole('button',{name:'Worked example',exact:true}).click();
 await expect(page.locator('.worked-sample')).toHaveCount(2);
 const first=page.locator('.worked-sample').first();await expect(first.locator('.sample-answer')).toBeHidden();
 await first.getByRole('button',{name:'Reveal first step',exact:true}).click();
 await expect(first.locator('.solution-steps li:visible')).toHaveCount(1);
 await first.getByRole('button',{name:'Reveal next step',exact:true}).click();await expect(first.locator('.solution-steps li:visible')).toHaveCount(2);
 await first.getByRole('button',{name:'Show full solution'}).click();await expect(first.locator('.sample-answer')).toContainText('Power 12 W; energy 360 J.');
 await first.getByRole('button',{name:'Cover solution'}).click();await expect(first.locator('.sample-answer')).toBeHidden();
 await page.getByText('Show a hint',{exact:true}).click();await expect(page.locator('.paper-task')).toContainText('Convert minutes to seconds');
 await page.getByLabel('Optional working or draft').fill('P = 12 x 0.5 = 6 W; E = 6 x 120 = 720 J.');
 const ownDownload=page.waitForEvent('download');await page.getByRole('button',{name:'Download my work',exact:true}).click();
 const own=await ownDownload;assert.equal(own.suggestedFilename(),'makers-eduverse-shs-2-electrical-power-my-work.txt');await own.saveAs('test-results/learning-my-work.txt');assert.ok(readFileSync('test-results/learning-my-work.txt','utf8').includes('720 J'));
 await page.getByText('Compare with a model response',{exact:true}).click();await expect(page.locator('.paper-response')).toContainText('energy = 6 × 120 = 720 J');
 await page.getByRole('button',{name:'Explore',exact:true}).click();await page.getByRole('button',{name:'Worked example',exact:true}).click();await expect(page.getByLabel('Optional working or draft')).toHaveValue('P = 12 x 0.5 = 6 W; E = 6 x 120 = 720 J.');
 const lessonDownload=page.waitForEvent('download');await page.getByRole('button',{name:'Download lesson & samples',exact:true}).click();const lesson=await lessonDownload;await lesson.saveAs('test-results/learning-lesson.json');const saved=JSON.parse(readFileSync('test-results/learning-lesson.json','utf8'));assert.equal(saved.workedExamples.length,2);assert.equal('answer' in saved.questions[0],false);
 await first.getByRole('button',{name:'Show full solution'}).click();await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'test-results/learning-worked-desktop.png',fullPage:true,animations:'disabled'});
 await first.getByRole('button',{name:'Cover solution'}).click();await page.emulateMedia({media:'print'});
 await expect(page.locator('.solution-steps li:visible')).toHaveCount(6);await expect(page.locator('.sample-answer:visible')).toHaveCount(2);await expect(page.locator('.print-learning-notes')).toBeVisible();await expect(page.locator('.print-paper-answer')).toBeVisible();await expect(page.locator('.sidebar')).toBeHidden();await expect(page.locator('.draft-label')).toBeHidden();
 await page.screenshot({path:'test-results/learning-print-layout.png',fullPage:true,animations:'disabled'});await page.emulateMedia({media:'screen'});
 // Register through the same browser session, then mark the new lesson on the server.
 await page.getByRole('button',{name:'Practice',exact:true}).click();await page.getByRole('button',{name:'Sign in to save and check answers'}).click();
 // Native required radios intentionally prevent submitting an empty form.
 for(const [i,a] of ['15 W','200 J','Energy'].entries())await page.locator('fieldset.question').nth(i).getByRole('radio',{name:a,exact:true}).check();
 await page.getByRole('button',{name:'Sign in to save and check answers'}).click();
 await page.getByRole('button',{name:'New here? Create an account'}).click();await page.getByLabel('Your name').fill('TEST RESOURCE LEARNER');await page.getByLabel('Email address').fill('resources@example.test');await page.getByLabel('Password',{exact:false}).fill('resources-test-password');await page.getByLabel('Your year',{exact:true}).selectOption('SHS 2');await page.getByRole('checkbox').check();await page.getByRole('button',{name:'Create account',exact:true}).click();
 await page.getByRole('button',{name:'Check my answers'}).click();await page.getByText('3 / 3 correct · 100% · Progress saved',{exact:true}).waitFor();assert.equal((await db.get('SELECT score FROM attempts')).score,100);
 await page.getByRole('button',{name:'Worked example',exact:true}).click();await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'test-results/learning-worked-mobile.png',fullPage:true,animations:'disabled'});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Mobile reader has no horizontal overflow');
 // The lightweight catalogue and a visited full lesson must work after losing connectivity.
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await context.setOffline(true);await page.reload();await page.getByRole('heading',{name:'A world of possibility.',exact:true}).waitFor();
 await page.getByRole('button',{name:'Open navigation'}).click();await page.getByRole('button',{name:'My subjects',exact:true}).click();await page.getByLabel('School stage',{exact:true}).selectOption('SHS');await page.getByLabel('Year group',{exact:true}).selectOption('SHS 2');await page.getByRole('button',{name:'Connect electrical energy and power',exact:true}).click();await page.getByRole('button',{name:'Worked example',exact:true}).click();await expect(page.locator('.worked-sample')).toHaveCount(2);
 assert.deepEqual(errors,[]);console.log('Learning resource browser checks passed: catalogue, notes, step reveals, model responses, downloads, print, scoring, mobile and offline visited lesson.');
}catch(error){console.log('Reader failure:',await page.locator('body').innerText());console.log('Public cache entries:',await page.evaluate(async()=>{const keys=await caches.keys();return Promise.all(keys.map(async key=>({key,urls:(await (await caches.open(key)).keys()).map(r=>r.url)})))}));await page.screenshot({path:'test-results/learning-failure.png',fullPage:true,animations:'disabled'});throw error;}finally{await context.close();await browser.close();await new Promise(r=>server.close(r));await db.close();}
