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
  await page.mouse.click(298,243); await sleep(3000);
  const sf=page.getByPlaceholder(/Search field/i).first();
  if(await sf.count()){ await sf.fill('Last email clicked').catch(()=>{}); await sleep(2000); }
  await page.getByText('Last email clicked date',{exact:false}).first().click().catch(()=>{});
  await sleep(2500);
  // open the value "Please select" dropdown and capture options
  await page.getByText('Please select',{exact:false}).first().click().catch(e=>console.log('val dd:',e.message));
  await sleep(2000);
  await page.screenshot({path:path.join(SHOTS,'84-valuedd.png'),fullPage:true});
  const opts=await page.locator('[role="option"], li').allInnerTexts().catch(()=>[]);
  console.log('value options:', JSON.stringify([...new Set(opts.filter(Boolean))].slice(0,25)));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
