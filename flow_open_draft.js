#!/usr/bin/env node
/* Open the 'What happened to TB? (clone)' DRAFT, inspect, reach the Send/recipients step. No send. */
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
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(5000);
  await page.getByText('Marketing',{exact:true}).first().click().catch(()=>{});
  await sleep(3000);
  await page.getByText('Emails',{exact:true}).first().click().catch(()=>{});
  await sleep(5000);
  await page.getByText('Campaigns',{exact:true}).first().click().catch(()=>{});
  await sleep(6000);
  // open first 'What happened to TB? (clone)' (top row = Nov13 Draft)
  await page.getByText('What happened to TB? (clone)',{exact:true}).first().click().catch(e=>console.log('open draft:',e.message));
  await sleep(9000);
  console.log('url:', page.url());
  await shot(page,'25-draft-editor');
  // read campaign name/subject if shown
  const t=(await page.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(Boolean);
  console.log('header hits:', JSON.stringify(t.filter(l=>/happened|subject|from|reply|send or schedule|recipients|preview/i.test(l)).slice(0,15)));
  // click Send or schedule
  await page.getByText(/Send or schedule/i).first().click().catch(e=>console.log('send/sched:',e.message));
  await sleep(7000);
  await shot(page,'26-send-step');
  console.log('url2:', page.url());
  const t2=(await page.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(Boolean);
  console.log('send-step hits:', JSON.stringify(t2.filter(l=>/recipient|from|reply|subject|send to|filter|contact|smart list|tag|schedule|now|@/i.test(l)).slice(0,30)));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
