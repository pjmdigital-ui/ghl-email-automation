#!/usr/bin/env node
/* Open Settings -> Email Services and capture dedicated-domain state (read-only). */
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
  // Try direct deep-links first; fall back to clicking.
  const tryUrls=[
    `https://app.marketingos.app/v2/location/${LOC}/settings/email_services`,
    `https://app.marketingos.app/v2/location/${LOC}/settings/smtp_service`,
  ];
  let ok=false;
  for(const u of tryUrls){
    await page.goto(u,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
    await sleep(6000);
    const t=(await page.locator('body').innerText().catch(()=>'')).toLowerCase();
    console.log('tried', u, '-> url now:', page.url());
    if(/dedicated|sending domain|email service|dkim|spf|from email|reputation/.test(t)){ ok=true; break; }
  }
  if(!ok){
    // click path: Settings (sidebar) then Email Services
    await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
    await sleep(6000);
    await page.getByText(/^Settings$/).first().click().catch(e=>console.log('settings click:',e.message));
    await sleep(3000);
    await page.getByText(/Email Services/i).first().click().catch(e=>console.log('email svc click:',e.message));
    await sleep(5000);
    console.log('after click url:', page.url());
  }
  await sleep(3000);
  await page.screenshot({path:path.join(SHOTS,'11-email-services.png'),fullPage:true});
  // dump relevant text
  const txt=await page.locator('body').innerText().catch(()=>'');
  const lines=txt.split('\n').map(s=>s.trim()).filter(Boolean);
  const keep=lines.filter(l=>/domain|dkim|spf|dmarc|dedicated|verified|from|reputation|@|sending|mailgun|lcmail/i.test(l)).slice(0,40);
  console.log('--- relevant lines ---');
  console.log(keep.join('\n'));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
