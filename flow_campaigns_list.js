#!/usr/bin/env node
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
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/marketing/emails/campaigns`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(7000);
  // if blank, go via dashboard then marketing
  let t=await page.locator('body').innerText().catch(()=>'');
  if(!/Campaign|Create campaign|Draft/i.test(t)){
    await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
    await sleep(5000);
    await page.getByText('Marketing',{exact:true}).first().click().catch(()=>{});
    await sleep(3000);
    await page.getByText('Emails',{exact:true}).first().click().catch(()=>{});
    await sleep(5000);
    await page.getByText('Campaigns',{exact:true}).first().click().catch(()=>{});
    await sleep(6000);
  }
  console.log('url:', page.url());
  await page.screenshot({path:path.join(SHOTS,'21-campaigns.png'),fullPage:true});
  // dump rows
  const rows=(await page.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(Boolean);
  console.log('rows mentioning TB/draft/happened:', JSON.stringify(rows.filter(l=>/happened|TB|draft|complete|What/i.test(l)).slice(0,30)));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
