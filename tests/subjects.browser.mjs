import {chromium,expect} from '@playwright/test';
import express from 'express';
import {resolve} from 'node:path';
import {createApp} from '../apps/api/app.mjs';
import {openStore} from '../apps/api/store.mjs';
import {activities} from '../packages/learning/subject-activities.mjs';

const db=await openStore(':memory:'),app=createApp(db);
app.use(express.static(resolve('dist')));
const server=app.listen(0,'127.0.0.1');
await new Promise(done=>server.once('listening',done));
process.env.APP_ORIGIN='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||resolve(process.env.LOCALAPPDATA,'ms-playwright/chromium-1248/chrome-win64/chrome.exe'),headless:true,args:['--disable-gpu']});
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto('http://127.0.0.1:'+server.address().port);
 const navigate=async(name)=>{
  const menu=page.getByRole('button',{name:'Open navigation',exact:true});
  if(await menu.isVisible())await menu.click();
  await page.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name,exact:true}).click();
 };
 await navigate('My subjects');
 const search=page.getByRole('textbox',{name:'Search lessons'});
 await search.fill('E-Maths');
 await expect(page.getByRole('heading',{name:'Additional Mathematics',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Open Explore functions and their graphs',exact:true})).toBeVisible();
 await search.fill('Financial Accounting');
 await expect(page.getByRole('heading',{name:'Accounting',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Open Follow the money with double entry',exact:true})).toBeVisible();
 await search.fill('Robotics');
 await expect(page.getByRole('heading',{name:'Robotics',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Open Trace a simulated sensor rule',exact:true})).toBeVisible();
 await navigate('Virtual labs');
 await page.getByText('Explore Business, Humanities, Languages and Mathematics labs',{exact:true}).click();
 for(const activity of activities){
  const open=page.getByRole('button',{name:'Open '+activity.title,exact:true});
  if(!await open.isVisible())await page.getByText('Explore Business, Humanities, Languages and Mathematics labs',{exact:true}).click();
  await open.click();
  const lab=page.getByRole('region',{name:activity.title,exact:true});
  await expect(lab).toBeVisible();
  if(activity.id==='double-entry'){
   await lab.getByLabel('Debit account').selectOption('Capital');
   await lab.getByLabel('Credit account').selectOption('Cash');
   await lab.getByLabel('Amount (GH₵)').fill('500');
   await lab.getByRole('button',{name:'Check entry'}).click();
   await expect(lab.getByRole('status')).toContainText('Debit Cash');
   await lab.getByLabel('Debit account').selectOption('Cash');
   await lab.getByLabel('Credit account').selectOption('Capital');
   await lab.getByRole('button',{name:'Check entry'}).click();
   await expect(lab.getByRole('table',{name:'Trial balance'})).toContainText('GH₵500.00');
   for(const [debit,credit,amount] of [['Equipment','Cash','125.50'],['Rent expense','Cash','40'],['Cash','Sales','90']]){
    await lab.getByLabel('Debit account').selectOption(debit);
    await lab.getByLabel('Credit account').selectOption(credit);
    await lab.getByLabel('Amount (GH₵)').fill(amount);
    await lab.getByRole('button',{name:'Check entry'}).click();
   }
   await lab.getByText('Build the financial statements',{exact:true}).click();
   await lab.getByLabel('Income statement profit (GH₵)').fill('50');
   await lab.getByLabel('Statement of financial position total assets (GH₵)').fill('550');
   await lab.getByLabel('Statement of financial position closing equity (GH₵)').fill('550');
   await lab.getByRole('button',{name:'Check statements'}).click();
   await expect(lab.getByText(/All three figures agree with the posted ledgers/)).toBeVisible();
   await page.screenshot({path:'test-results/subjects-accounting-mobile.png'});
  }
  if(activity.id==='french-dialogue'){
   await lab.getByText('Read or listen to the model phrase',{exact:true}).click();
   await expect(lab.getByText('Good morning or hello, Madam.')).toBeVisible();
   await expect(lab.locator('input[type=file]')).toHaveCount(0);
  }
  if(activity.id==='map-distance'){
   await lab.getByLabel('Map scale').selectOption('100000');
   await expect(lab.getByText(/4 km straight-line distance/)).toBeVisible();
  }
  if(activity.id==='crs-reflection'){
   await lab.getByRole('combobox').selectOption('Return the overpayment');
   await expect(lab.getByRole('status')).toContainText('repairs the customer');
  }
  if(activity.id==='history-evidence'){
   for(const event of ['Disturbances in the Gold Coast','Ghana becomes independent','Ghana becomes a republic'])await lab.getByRole('button',{name:event,exact:true}).click();
   await expect(lab.getByRole('status')).toContainText('Correct sequence');
  }
  if(activity.id==='market-equilibrium')await expect(lab.getByText(/8 units of excess demand/)).toBeVisible();
  if(activity.id==='function-plot')await expect(lab.getByText(/= 5\.$/)).toBeVisible();
  if(activity.id==='business-planning')await expect(lab.getByText(/25.00 profit/)).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.getByRole('button',{name:'Back to learning space'}).click();
 }
 await page.setViewportSize({width:1280,height:900});
 await page.getByRole('button',{name:'Sign in',exact:true}).click();
 await page.getByRole('button',{name:'New here? Create an account'}).click();
 const signup=page.getByRole('dialog');
 await signup.getByLabel('Your name').fill('Subject Learner');
 await signup.getByLabel('Email address').fill('subjects-browser@example.test');
 await signup.getByLabel('Password').fill('subjects-browser-password');
 await signup.getByLabel('Your year').selectOption('SHS 1');
 await signup.getByText('Choose learning subjects (optional)',{exact:true}).click();
 await signup.getByLabel('Programme of interest').selectOption('Business');
 await signup.getByRole('checkbox',{name:'Accounting',exact:true}).check();
 await signup.getByRole('checkbox',{name:/I am 18 or older/}).check();
 await signup.getByRole('button',{name:'Create account',exact:true}).click();
 await expect(signup).toBeHidden();
 await navigate('My subjects');
 await page.getByText('Browse subjects and programmes',{exact:true}).click();
 await expect(page.getByRole('combobox',{name:'Programme',exact:true})).toHaveValue('Business');
 await page.getByRole('checkbox',{name:'Show my chosen subjects'}).check();
 await expect(page.getByRole('heading',{name:'Accounting',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Business Management',exact:true})).toBeHidden();
 await navigate('Settings & help');
 await page.getByText('Choose learning subjects (optional)',{exact:true}).click();
 await expect(page.getByRole('checkbox',{name:'Accounting',exact:true})).toBeChecked();
 await page.getByRole('checkbox',{name:'Economics',exact:true}).check();
 await page.reload();
 await expect(page.getByRole('button',{name:'Account settings'})).toBeVisible();
 await navigate('Settings & help');
 await page.getByText('Choose learning subjects (optional)',{exact:true}).click();
 await expect(page.getByRole('checkbox',{name:'Economics',exact:true})).toBeChecked();
 expect(errors).toEqual([]);
 console.log('Subject discovery and all eight practical activities pass on mobile.');
}finally{
 await browser?.close();
 await new Promise(done=>server.close(done));
 await db.close();
}
