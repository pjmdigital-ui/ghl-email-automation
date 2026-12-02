const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/contacts/smart_list/All`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(9000);
  const tabs=await page.locator('[role="tab"], .smart-list-tab, a, button, span').allInnerTexts().catch(()=>[]);
  const names=[...new Set(tabs.filter(t=>/All Openers|MC Clickers|Warm|Cold|Hot/i.test(t)).map(t=>t.trim()))].slice(0,10);
  console.log('SMART LIST TABS:', JSON.stringify(names));
  // click All Openers tab and read count
  await page.getByText('All Openers',{exact:false}).first().click().catch(e=>console.log('tab click:',e.message));
  await sleep(6000);
  const b=await page.locator('body').innerText().catch(()=>''); const m=b.match(/([\d,]+)\s*Contacts/i);
  console.log('All Openers COUNT =', m?m[1]:'?');
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
