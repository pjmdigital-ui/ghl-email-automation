#!/usr/bin/env node
/* Statistics filtered to a shorter date range to isolate unengaged-only opens. Read-only. */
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
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded'}).catch(()=>{});
  await sleep(5000);
  await page.getByText('Marketing',{exact:true}).first().click().catch(()=>{}); await sleep(2500);
  await page.getByText('Emails',{exact:true}).first().click().catch(()=>{}); await sleep(5000);
  await page.getByText('Statistics',{exact:true}).first().click().catch(()=>{}); await sleep(5000);
  // open the date-range dropdown (currently "Last 7 days")
  await page.getByText(/Last 7 days/i).first().click().catch(e=>console.log('date dd:',e.message));
  await sleep(2000);
  // capture options
  const opts=await page.locator('[role="option"], li, button, div').filter({hasText:/last|days|today|yesterday|custom|month|week/i}).allInnerTexts().catch(()=>[]);
  console.log('date options:', JSON.stringify([...new Set(opts.filter(o=>o.length<30))].slice(0,20)));
  // try to pick a short range that is unengaged-only: prefer 'Last 3 days' / 'Last 24 hours' / 'Today'
  let picked='';
  for(const label of ['Today','Yesterday','Last 7 days']){
    const o=page.getByText(new RegExp('^'+label+'$','i')).first();
    if(await o.count().catch(()=>0)){ await o.click().catch(()=>{}); picked=label; break; }
  }
  console.log('picked range:', picked);
  await sleep(11000);
  await page.screenshot({path:path.join(SHOTS,'48-unengaged-stats.png'),fullPage:true});
  const txt=(await page.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(Boolean);
  const idx=[]; txt.forEach((l,i)=>{if(/Email delivered|Bounced|Unsubscribed|Spam Complaints|Total opened|^Delivered$|^Opened$|^Clicked$/i.test(l))idx.push(i);});
  const out=idx.map(i=>txt[i]+' => '+(txt[i+1]||'')+' '+(txt[i+2]||'')+' '+(txt[i+3]||''));
  console.log(JSON.stringify(out.slice(0,16)));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
