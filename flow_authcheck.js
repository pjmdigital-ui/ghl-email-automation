const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(12000);
  const url=page.url(); const body=await page.locator('body').innerText().catch(()=>'');
  console.log('URL=',url);
  console.log('LOGGED_IN=', /Dashboard|Contacts|Conversations|Launchpad/i.test(body)?'YES':'NO');
  console.log('LOGIN_PAGE=', /Sign in|Log in|Password|Forgot/i.test(body)?'YES':'no');
  console.log('SNIPPET=', body.replace(/\s+/g,' ').slice(0,160));
  await page.screenshot({path:path.join(SHOTS,'98-authcheck.png'),fullPage:true});
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
