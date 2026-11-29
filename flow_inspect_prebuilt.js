const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S', CID='6b0c7a6c68e98c8bfaa244ab';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/location/${LOC}/emails/campaigns/create/${CID}/schedule`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(6000);
  for(let w=0;w<20;w++){ if(await page.locator('input[placeholder*="special offer" i]').first().isVisible().catch(()=>false)) break; await sleep(3000); }
  await page.getByText('Pre-built segments',{exact:true}).first().click().catch(e=>console.log('radio:',e.message));
  await sleep(2000);
  await page.screenshot({path:path.join(SHOTS,'130-prebuilt.png'),fullPage:true});
  // open the segment dropdown
  await page.getByText(/Select|Please select|segment/i).first().click().catch(()=>{});
  await sleep(1500);
  await page.screenshot({path:path.join(SHOTS,'131-prebuilt-dd.png'),fullPage:true});
  const opts=await page.locator('[role="option"], li, [class*="option"]').allInnerTexts().catch(()=>[]);
  console.log('PREBUILT OPTIONS:', JSON.stringify([...new Set(opts.filter(Boolean))].slice(0,25)));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
