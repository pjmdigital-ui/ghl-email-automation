#!/usr/bin/env node
/* Explore Contacts -> Filters: look for an email-engagement / "did not open" filter. Read-only. */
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
  console.log('url:', page.url());
  // click a Filters / More filters button
  for(const label of [/More Filters/i,/^Filters$/i,/Add filter/i]){
    const b=page.getByText(label).first();
    if(await b.count().catch(()=>0)){ await b.click().catch(()=>{}); break; }
  }
  await sleep(3000);
  await page.screenshot({path:path.join(SHOTS,'49-contacts-filter.png'),fullPage:true});
  // search within the filter panel for an email-activity option
  const si=page.locator('input[placeholder*="earch" i]').last();
  if(await si.count()){ await si.fill('open').catch(()=>{}); await sleep(2000); }
  await page.screenshot({path:path.join(SHOTS,'49b-filter-open-search.png'),fullPage:true});
  const txt=(await page.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(Boolean);
  console.log('filter-ish options:', JSON.stringify([...new Set(txt.filter(l=>/open|engag|email activity|campaign|clicked|delivered|bounce|last email/i.test(l) && l.length<50))].slice(0,25)));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
