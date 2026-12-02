const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/marketing/emails/scheduled?pageNumber=1`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(8000);
  await page.screenshot({path:path.join(SHOTS,'198-verifylist.png'),fullPage:true});
  // grab the first scheduled row's execution date text
  const rows=await page.locator('tr, [role="row"]').allInnerTexts().catch(()=>[]);
  const sched=rows.filter(r=>/Scheduled/i.test(r)).slice(0,3);
  console.log('SCHEDULED ROWS:', JSON.stringify(sched));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
