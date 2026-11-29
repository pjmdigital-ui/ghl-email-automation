#!/usr/bin/env node
/* Open Contacts filter builder and dump ALL filter field categories. Read-only. */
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
  await sleep(9000);
  // click Filters button (try several strategies)
  let opened=false;
  for(const loc of [page.getByRole('button',{name:/filter/i}), page.locator('button:has-text("Filters")'), page.getByText('Filters',{exact:true})]){
    try{ if(await loc.first().count()){ await loc.first().click({timeout:6000}); opened=true; break; } }catch(e){}
  }
  console.log('filters opened:', opened);
  await sleep(3000);
  await page.screenshot({path:path.join(SHOTS,'51-filterbuilder.png'),fullPage:true});
  // within panel, click add/choose a field dropdown
  for(const l of [/Add filter/i,/Choose a filter/i,/Select.*field/i,/\+ *Add/i]){
    const b=page.getByText(l).first();
    if(await b.count().catch(()=>0)){ await b.click().catch(()=>{}); break; }
  }
  await sleep(2500);
  await page.screenshot({path:path.join(SHOTS,'51b-filter-fields.png'),fullPage:true});
  const txt=(await page.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(Boolean);
  // dump likely filter field names
  console.log('ALL short lines in panel area:', JSON.stringify([...new Set(txt.filter(l=>l.length<40))].slice(0,60)));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
