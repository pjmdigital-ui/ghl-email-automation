#!/usr/bin/env node
/* Open campaigns, open the kebab menu on 'What happened to TB? (clone)' row, capture options. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots'; fs.mkdirSync(SHOTS,{recursive:true});
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(page,n)=>{try{await page.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:true});console.log('[shot]',n);}catch(e){}};
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded'}).catch(()=>{});
  await sleep(5000);
  await page.getByText('Marketing',{exact:true}).first().click().catch(()=>{}); await sleep(2500);
  await page.getByText('Emails',{exact:true}).first().click().catch(()=>{}); await sleep(5000);
  await page.getByText('Campaigns',{exact:true}).first().click().catch(()=>{}); await sleep(6000);
  // find the row with the draft/sent clone and click its kebab (last cell button)
  const row=page.locator('tr, [role="row"]').filter({hasText:'What happened to TB? (clone)'}).first();
  console.log('row found:', await row.count().catch(()=>0));
  // the kebab is the last button in the row
  const kebab=row.locator('button').last();
  await kebab.click({timeout:8000}).catch(e=>console.log('kebab click:',e.message));
  await sleep(2500);
  await shot(page,'45-kebab-menu');
  const menu=(await page.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(l=>/duplicate|clone|delete|edit|copy|report|view|cancel|archive|rename/i.test(l)).slice(0,15);
  console.log('menu options:', JSON.stringify([...new Set(menu)]));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
