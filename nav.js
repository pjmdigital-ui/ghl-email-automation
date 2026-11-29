#!/usr/bin/env node
/* Reusable GHL navigator using the logged-in persistent profile.
 * Usage: node nav.js "<url>" "<shotName>"
 */
const { chromium } = require('playwright');
const os = require('os'); const path = require('path'); const fs = require('fs');
const PROFILE = path.join(os.homedir(), '.ghl-profile', 'chromium');
const SHOTS = '/home/user/ghl/shots'; fs.mkdirSync(SHOTS, { recursive: true });
const ARGS = ['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const url = process.argv[2];
const shotName = process.argv[3] || 'nav';
const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx = await chromium.launchPersistentContext(PROFILE, {
    headless:true, args:ARGS, proxy:{server:process.env.HTTPS_PROXY}, ignoreHTTPSErrors:true,
    viewport:{width:1600,height:1000},
  });
  const page = ctx.pages()[0] || await ctx.newPage();
  console.log('goto:', url);
  await page.goto(url, { waitUntil:'domcontentloaded', timeout:60000 }).catch(e=>console.log('goto warn:',e.message));
  await sleep(7000);
  console.log('url:', page.url());
  console.log('title:', await page.title().catch(()=>''));
  // try to read the current sub-account name (sidebar switcher)
  const nameGuess = await page.evaluate(()=>{
    const pick = (sel)=>{ const el=document.querySelector(sel); return el? el.textContent.trim():''; };
    const cands = ['.location-switcher','[class*="location"] [class*="name"]','.n-sidebar .company-name','#location-switcher-sidbar-v2','[id*="location-switcher"]'];
    for (const c of cands){ const t=pick(c); if(t) return t.slice(0,120); }
    return document.title;
  }).catch(()=>'');
  console.log('subaccount guess:', JSON.stringify(nameGuess));
  await page.screenshot({ path: path.join(SHOTS, shotName+'.png') });
  console.log('shot:', shotName);
  await ctx.close();
})().catch(e=>{ console.log('FATAL:', e.message); process.exit(1); });
