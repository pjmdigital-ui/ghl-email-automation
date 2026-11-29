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
  await page.getByText(/1 - Hot/i).first().click().catch(e=>console.log('tab:',e.message));
  await sleep(6000);
  const body=await page.locator('body').innerText().catch(()=>'');
  const m=body.match(/([\d,]+)\s*Contacts/i);
  console.log('HOT COUNT =', m?m[1]:'?');
  await page.screenshot({path:path.join(SHOTS,'86-hot-tab.png'),fullPage:true});
  // open its filter to read definition
  await page.mouse.click(298,243); await sleep(3500);
  await page.screenshot({path:path.join(SHOTS,'87-hot-filter.png'),fullPage:true});
  const combos=await page.locator('.n-base-selection, .hr-base-selection, [class*="selection"]').allInnerTexts().catch(()=>[]);
  console.log('HOT FILTER DEF:',JSON.stringify([...new Set(combos.filter(Boolean))].slice(0,20)));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
