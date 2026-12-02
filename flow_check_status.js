const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/marketing/emails/campaigns`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(9000);
  const url=page.url(); const body=await page.locator('body').innerText().catch(()=>'');
  console.log('LOGGED_IN=', /logout=true|Sign in|Forgot/i.test(url+body)?'NO':'YES', '| url=', url.slice(0,80));
  await page.screenshot({path:path.join(SHOTS,'210-status.png'),fullPage:true});
  const rows=await page.locator('tr, [role="row"]').allInnerTexts().catch(()=>[]);
  const recent=rows.filter(r=>/Last Day|Scheduled|Sent/i.test(r)).slice(0,6);
  console.log('ROWS:', JSON.stringify(recent));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
