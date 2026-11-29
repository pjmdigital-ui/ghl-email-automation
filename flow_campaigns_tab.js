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
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(5000);
  await page.getByText('Marketing',{exact:true}).first().click().catch(()=>{});
  await sleep(3000);
  await page.getByText('Emails',{exact:true}).first().click().catch(()=>{});
  await sleep(6000);
  // click the Campaigns sub-tab (under 'Email marketing')
  await page.getByText('Campaigns',{exact:true}).first().click().catch(e=>console.log('camp tab:',e.message));
  await sleep(6000);
  await shotAll();
  async function shotAll(){ await page.screenshot({path:path.join(SHOTS,'24-campaigns-tab.png'),fullPage:true}); }
  // dump table rows
  const txt=(await page.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(Boolean);
  const idx=txt.findIndex(l=>/^Campaigns$/i.test(l));
  console.log('rows:', JSON.stringify(txt.filter(l=>/happened|TB|Draft|Complete|Active|Scheduled|Sent|recipients|What/i.test(l)).slice(0,40)));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
