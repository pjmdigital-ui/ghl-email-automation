#!/usr/bin/env node
/* Read Email Marketing -> Statistics (delivered/bounced/opened) over last 7 days. Read-only. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots'; fs.mkdirSync(SHOTS,{recursive:true});
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(page,n)=>{try{await page.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:true});console.log('[shot]',n);}catch(e){}};
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded'}).catch(()=>{});
  await sleep(5000);
  await page.getByText('Marketing',{exact:true}).first().click().catch(()=>{}); await sleep(2500);
  await page.getByText('Emails',{exact:true}).first().click().catch(()=>{}); await sleep(5000);
  await page.getByText('Statistics',{exact:true}).first().click().catch(()=>{}); await sleep(6000);
  await shot(page,'47-stats');
  const txt=(await page.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(Boolean);
  // grab the tiles: Email delivered / Bounced / Unsubscribed / Spam Complaints and nearby numbers
  const idxs=[];
  txt.forEach((l,i)=>{ if(/Email delivered|Bounced|Unsubscribed|Spam Complaints|Delivered|Opened|Clicked/i.test(l)) idxs.push(i); });
  const out=[];
  for(const i of idxs){ out.push(txt[i]+' => '+(txt[i+1]||'')+' '+(txt[i+2]||'')); }
  console.log(JSON.stringify(out.slice(0,20),null,0));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
