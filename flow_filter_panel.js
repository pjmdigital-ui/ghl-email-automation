#!/usr/bin/env node
/* Open Contacts Filters panel, add a filter, capture the available filter FIELD categories. Read-only. */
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
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/contacts/smart_list/All`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(8000);
  await page.getByText(/^Filters$/i).first().click().catch(e=>console.log('Filters btn:',e.message));
  await sleep(2500);
  // click "Add filter" / "+ Add" inside the panel
  for(const l of [/Add filter/i,/\+ *Add/i,/Add condition/i]){
    const b=page.getByText(l).first();
    if(await b.count().catch(()=>0)){ await b.click().catch(()=>{}); break; }
  }
  await sleep(2000);
  await page.screenshot({path:path.join(SHOTS,'50-filter-fields.png'),fullPage:true});
  // type to search filter fields for engagement
  const si=page.locator('input:visible').last();
  if(await si.count()){ await si.fill('email').catch(()=>{}); await sleep(2000); }
  await page.screenshot({path:path.join(SHOTS,'50b-filter-email.png'),fullPage:true});
  const txt=(await page.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(Boolean);
  console.log('filter FIELD options:', JSON.stringify([...new Set(txt.filter(l=>/email|engag|activity|opened|clicked|campaign|event|delivered|bounce/i.test(l) && l.length<45))].slice(0,30)));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
