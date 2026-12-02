const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S', CID='6b0d6e6d7eef17dc5221e7af';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/location/${LOC}/emails/campaigns/create/${CID}/schedule`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(8000);
  await page.getByText('Schedule',{exact:true}).first().click().catch(()=>{});
  await sleep(2500);
  await page.screenshot({path:path.join(SHOTS,'190-fixinspect.png'),fullPage:true});
  const inputs=await page.locator('input').evaluateAll(els=>els.map(i=>({ph:i.placeholder||'',val:i.value||''}))).catch(()=>[]);
  console.log('TIME/DATE INPUTS:', JSON.stringify(inputs.filter(i=>/DD|HH/i.test(i.ph)).slice(0,4)));
  // read a "send at / scheduled for" summary if any
  const body=await page.locator('body').innerText().catch(()=>'');
  const sendAt=body.match(/(will be sent|scheduled for|send(s|ing)? (on|at)|Execution)[^\n]{0,60}/i);
  console.log('SUMMARY:', sendAt?sendAt[0]:'(none)');
  // the AM/PM combo near the time field
  const ampm=await page.locator('.n-base-selection, [class*="selection"]').filter({hasText:/^(AM|PM)$/}).allInnerTexts().catch(()=>[]);
  console.log('AMPM selection text:', JSON.stringify(ampm));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
