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
  // wait for the campaigns table to render
  for(let w=0;w<20;w++){ const t=await page.locator('body').innerText().catch(()=>''); if(/Execution date|Scheduled email|Regular email/i.test(t)) break; await sleep(3000); }
  await sleep(2000);
  await page.screenshot({path:path.join(SHOTS,'211-status.png'),fullPage:true});
  const body=await page.locator('body').innerText().catch(()=>'');
  // print the top ~12 non-empty lines around the table
  const lines=body.split('\n').map(s=>s.trim()).filter(Boolean);
  const idx=lines.findIndex(l=>/Execution date/i.test(l));
  console.log('TABLE SLICE:', JSON.stringify(lines.slice(idx, idx+40)));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
