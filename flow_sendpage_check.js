const { chromium } = require('playwright');
const os=require('os'),path=require('path'),fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S',CID='6b08dc16ed6ff5239f8693f6';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/location/${LOC}/emails/campaigns/create/${CID}/schedule`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(9000);
  await page.screenshot({path:path.join(SHOTS,'60-sendpage.png'),fullPage:true});
  const t=(await page.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(Boolean);
  console.log('send-page hits:', JSON.stringify(t.filter(l=>/send now|sender|domain|from|reply|subject|recipient|contacts|smart list|tags|preview/i.test(l)).slice(0,25)));
  // current sender values
  const inputs=await page.locator('input:visible').evaluateAll(els=>els.map(e=>({ph:e.placeholder||'',val:(e.value||'').slice(0,40)}))).catch(()=>[]);
  console.log('inputs:', JSON.stringify(inputs.slice(0,12)));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
