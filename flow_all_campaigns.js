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
  for(let w=0;w<20;w++){ const t=await page.locator('body').innerText().catch(()=>''); if(/Execution date/i.test(t)) break; await sleep(3000); }
  await sleep(2000);
  // set rows per page to 100
  const sel=page.locator('select').last();
  if(await sel.count()){ const has=await sel.locator('option',{hasText:'100'}).count().catch(()=>0); if(has){ await sel.selectOption('100').catch(()=>{}); await sleep(5000); } }
  const body=await page.locator('body').innerText().catch(()=>'');
  const lines=body.split('\n').map(s=>s.trim()).filter(Boolean);
  const idx=lines.findIndex(l=>/Execution date/i.test(l));
  console.log('ALL:'+JSON.stringify(lines.slice(idx, idx+260)));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
