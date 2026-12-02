#!/usr/bin/env node
/* Create a code-editor campaign and paste followup_mc.html via clipboard; save. Report campaign id. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const HTML=fs.readFileSync('/home/user/ghl/openers_4things.html','utf8');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  try{ await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:'https://app.marketingos.app'}); }catch(e){}
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded'}).catch(()=>{});
  await sleep(5000);
  await page.getByText('Marketing',{exact:true}).first().click().catch(()=>{}); await sleep(2500);
  await page.getByText('Emails',{exact:true}).first().click().catch(()=>{}); await sleep(5000);
  await page.getByRole('button',{name:/Create campaign/i}).first().click().catch(()=>{}); await sleep(2000);
  await page.getByText('Blank',{exact:false}).first().click().catch(()=>{}); await sleep(5000);
  await page.getByText('Code editor',{exact:false}).first().click().catch(()=>{}); await sleep(9000);
  const url=page.url(); const m=url.match(/vibe-editor\/([a-f0-9]+)/i); const CID=m?m[1]:'?';
  console.log('CAMPAIGN_ID='+CID);
  // clipboard write + paste
  const wrote=await page.evaluate(async(h)=>{try{await navigator.clipboard.writeText(h);return 'ok '+h.length;}catch(e){return 'clip_err:'+e.message;}}, HTML).catch(e=>'eval:'+e.message);
  console.log('clipboard:', wrote);
  const ed=page.locator('.monaco-editor').first();
  await ed.click().catch(()=>{}); await sleep(800);
  await page.keyboard.press('Control+A'); await sleep(300);
  await page.keyboard.press('Delete'); await sleep(500);
  await page.keyboard.press('Control+V'); await sleep(3000);
  await page.screenshot({path:path.join(SHOTS,'64-openers-pasted.png'),fullPage:true});
  // save
  for(const n of [/Save and continue/i,/^Save$/i,/Continue/i,/Next/i]){
    const b=page.getByRole('button',{name:n}).first();
    if(await b.count().catch(()=>0)){ await b.click().catch(()=>{}); console.log('saved via',n); break; }
  }
  await sleep(6000);
  await page.screenshot({path:path.join(SHOTS,'65-openers-postsave.png'),fullPage:true});
  console.log('CAMPAIGN_ID_FINAL='+CID);
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
