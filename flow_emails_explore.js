#!/usr/bin/env node
/* Navigate to Marketing -> Emails; capture campaigns/templates UI. Read-only. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots'; fs.mkdirSync(SHOTS,{recursive:true});
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function isvFrame(page){ for(const f of page.frames()){ const u=f.url()||''; if(/leadconnectorhq\.com/i.test(u) && !/\/dashboard/.test(u)) return f; } return page.mainFrame(); }
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(6000);
  // click Marketing
  await page.getByText('Marketing',{exact:true}).first().click().catch(e=>console.log('marketing click:',e.message));
  await sleep(4000);
  console.log('url after Marketing:', page.url());
  // try to click Emails submenu
  await page.getByText('Emails',{exact:true}).first().click().catch(e=>console.log('emails click:',e.message));
  await sleep(7000);
  console.log('url after Emails:', page.url());
  console.log('frames:', JSON.stringify(page.frames().map(f=>(f.url()||'').slice(0,70))));
  await page.screenshot({path:path.join(SHOTS,'20-emails.png'),fullPage:true});
  const frame=isvFrame(page);
  const txt=(await frame.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(Boolean);
  console.log('page lines (first 40):', JSON.stringify(txt.slice(0,40)));
  // tabs/buttons
  const btns=await frame.locator('button:visible, [role=tab]:visible, a:visible').allInnerTexts().catch(()=>[]);
  console.log('buttons/tabs:', JSON.stringify([...new Set(btns.filter(Boolean))].slice(0,30)));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
