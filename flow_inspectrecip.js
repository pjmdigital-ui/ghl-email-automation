const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S', CID='6b0c5da7d668206eb7914124';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/location/${LOC}/emails/campaigns/create/${CID}/schedule`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(9000);
  const body=await page.locator('body').innerText().catch(()=>'');
  console.log('PAGE HAS:', /Recipient|Send now|Send to/i.test(body)?'schedule-ui':'NOT schedule', '| url=',page.url());
  await page.screenshot({path:path.join(SHOTS,'94-recip.png'),fullPage:true});
  // Look for recipient type options
  const opts=await page.getByText(/Tags|Smart List|Lists|Bulk|Individual|Segment|Recipient/i).allInnerTexts().catch(()=>[]);
  console.log('RECIP TEXT:', JSON.stringify([...new Set(opts.filter(Boolean))].slice(0,20)));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
