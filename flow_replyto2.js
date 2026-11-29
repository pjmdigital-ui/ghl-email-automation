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
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/settings/email_services`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(9000);
  // list the tab texts we can see
  const tabs=await page.locator('[role="tab"], .tab, a, button').allInnerTexts().catch(()=>[]);
  const tabHits=tabs.filter(t=>/reply|forward|smtp|analytics|postmaster/i.test(t)).slice(0,10);
  console.log('tab-ish texts:', JSON.stringify(tabHits));
  // click Reply tab robustly
  let clicked=false;
  for (const sel of [page.getByRole('tab',{name:/reply/i}), page.getByText('Reply & Forward Settings',{exact:false}), page.locator('text=Reply & Forward')]) {
    if (await sel.first().count().catch(()=>0)) { await sel.first().click().catch(()=>{}); clicked=true; break; }
  }
  console.log('clicked reply tab:', clicked);
  await sleep(6000);
  await page.screenshot({path:path.join(SHOTS,'12-reply-forward.png'),fullPage:true});
  const inputs=await page.locator('input:visible, textarea:visible').evaluateAll(els=>els.map(e=>({ph:e.placeholder||'',val:e.value||'',type:e.type||''}))).catch(()=>[]);
  console.log('inputs:', JSON.stringify(inputs.slice(0,25)));
  const txt=(await page.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(Boolean);
  console.log('reply lines:', JSON.stringify(txt.filter(l=>/reply|forward|@|custom|address|name/i.test(l)).slice(0,25)));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
