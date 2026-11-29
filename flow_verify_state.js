#!/usr/bin/env node
/* Read-only: open the draft schedule page and report saved subject + recipient count. No changes. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots'; fs.mkdirSync(SHOTS,{recursive:true});
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S', DRAFT='6af74a0b4536f36f36e50275';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/location/${LOC}/emails/campaigns/create/${DRAFT}/schedule`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(9000);
  await page.screenshot({path:path.join(SHOTS,'36-verify-state.png'),fullPage:true});
  const subj=await page.locator('input[placeholder*="special offer" i]').first().inputValue().catch(()=>'?');
  console.log('saved subject:', JSON.stringify(subj));
  const body=await page.locator('body').innerText().catch(()=>'');
  const m=body.match(/\((\d+)\s*contacts?\)/i);
  console.log('saved recipient count:', m?m[1]:'(not found)');
  const which=body.match(/Recipient[\s\S]{0,120}/i);
  console.log('recipient area:', which?which[0].replace(/\s+/g,' ').slice(0,160):'?');
  // which recipient radio is selected
  console.log('tags selected?', /Any contact with the selected tags/i.test(body));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
