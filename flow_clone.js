#!/usr/bin/env node
/* Clone 'What happened to TB? (clone)' into a fresh draft; report the new draft id/url. */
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
  const row=page.locator('tr, [role="row"]').filter({hasText:'What happened to TB? (clone)'}).first();
  await row.locator('button').last().click({timeout:8000}).catch(e=>console.log('kebab:',e.message));
  await sleep(2000);
  await page.getByText('Clone',{exact:true}).first().click().catch(e=>console.log('clone click:',e.message));
  await sleep(8000);
  console.log('url after clone:', page.url());
  await shot(page,'46-after-clone');
  // if it opened an editor, capture the draft id from url
  const m=page.url().match(/campaigns\/create\/([a-f0-9]+)/i);
  console.log('new draft id (if editor opened):', m?m[1]:'(not in url)');
  // otherwise list top rows
  const rows=(await page.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(l=>/happened|draft|clone/i.test(l)).slice(0,8);
  console.log('top rows:', JSON.stringify(rows));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
