#!/usr/bin/env node
/* Open Email Services -> Reply & Forward Settings (read-only). */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots'; fs.mkdirSync(SHOTS,{recursive:true});
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/settings/email_services`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(6000);
  await page.getByText(/Reply\s*&\s*Forward Settings/i).first().click().catch(e=>console.log('tab click:',e.message));
  await sleep(5000);
  await page.screenshot({path:path.join(SHOTS,'12-reply-forward.png'),fullPage:true});
  const txt=await page.locator('body').innerText().catch(()=>'');
  const lines=txt.split('\n').map(s=>s.trim()).filter(Boolean);
  const keep=lines.filter(l=>/reply|forward|@|from name|custom|address|header/i.test(l)).slice(0,40);
  console.log('--- reply/forward lines ---');
  console.log(keep.join('\n'));
  // also read any input values on the page
  const inputs=await page.locator('input:visible').evaluateAll(els=>els.map(e=>({ph:e.placeholder||'',val:e.value||''}))).catch(()=>[]);
  console.log('--- visible inputs ---');
  console.log(JSON.stringify(inputs.slice(0,20),null,0));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
