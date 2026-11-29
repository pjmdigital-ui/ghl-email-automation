const { chromium } = require('playwright');
const os=require('os'),path=require('path'),fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/contacts/smart_list/All`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(9000);
  await page.mouse.click(298,243); await sleep(3000); // open Filters drawer
  const sf=page.getByPlaceholder(/Search field/i).first();
  if(await sf.count()){ await sf.fill('click').catch(()=>{}); await sleep(2500); }
  await page.screenshot({path:path.join(SHOTS,'82-clickfilter.png'),fullPage:true});
  // also try 'email'
  if(await sf.count()){ await sf.fill('email activ').catch(()=>{}); await sleep(2000); }
  await page.screenshot({path:path.join(SHOTS,'82b-emailactiv.png'),fullPage:true});
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
