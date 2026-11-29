#!/usr/bin/env node
/* Open the stuck campaign + scheduled view; look for any hold/error/warmup reason. Read-only. */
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
  // go to scheduled sends view (where Processing % shows)
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/marketing/emails/scheduled`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(7000);
  if(!/Processing|Scheduled|Campaign/i.test(await page.locator('body').innerText().catch(()=>''))){
    await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded'}).catch(()=>{});
    await sleep(4000);
    await page.getByText('Marketing',{exact:true}).first().click().catch(()=>{}); await sleep(2500);
    await page.getByText('Emails',{exact:true}).first().click().catch(()=>{}); await sleep(5000);
    await page.getByText('Campaigns',{exact:true}).first().click().catch(()=>{}); await sleep(5000);
  }
  await shot(page,'43-scheduled');
  // hover the Processing status to see tooltip, and open the row's 3-dot menu
  const proc=page.getByText(/Processing/i).first();
  if(await proc.count()){ await proc.hover().catch(()=>{}); await sleep(1500); await shot(page,'44-proc-hover'); }
  // open kebab on first row
  const kebab=page.locator('button:has(svg), [class*="menu"], [class*="dots"]').first();
  // click the first row's action menu (the ⋮ at far right)
  const rows=page.locator('tr, [role="row"]');
  console.log('rows:', await rows.count().catch(()=>0));
  // capture any banner/text mentioning pause/hold/limit/warmup/payment
  const body=await page.locator('body').innerText().catch(()=>'');
  console.log('reason-ish lines:', JSON.stringify(body.split('\n').map(s=>s.trim()).filter(l=>/pause|hold|limit|warm|payment|card|suspend|blocked|verify|disabled|resolve|processing|queued|retry/i.test(l)).slice(0,20)));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
