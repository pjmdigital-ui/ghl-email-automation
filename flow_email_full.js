#!/usr/bin/env node
/* Dashboard-first (loads SPA shell), then Email Services; read SMTP + Reply&Forward. Read-only. */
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
  // 1) load shell
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(6000);
  // 2) in-app nav to email services
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/settings/email_services`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(8000);
  const bodyText=()=> page.locator('body').innerText().catch(()=>'');
  let t=await bodyText();
  console.log('email_services rendered?', /SMTP Service|Email Services|Dedicated/i.test(t));
  // payment banner?
  console.log('payment banner present?', /payment method is missing|add your card/i.test(t));
  await page.screenshot({path:path.join(SHOTS,'13-email-svc.png'),fullPage:true});
  // SMTP default domain text
  const smtpLines=(t.split('\n').map(s=>s.trim()).filter(Boolean)).filter(l=>/lcmail|toddbrown|marketingfunnel|provider|default|dedicated/i.test(l)).slice(0,15);
  console.log('SMTP/domain lines:', JSON.stringify(smtpLines));
  // 3) click Reply & Forward Settings
  let clicked=false;
  for (const loc of [page.getByRole('tab',{name:/reply/i}), page.getByText('Reply & Forward Settings'), page.locator('text=Reply & Forward')]) {
    try { if(await loc.first().count()){ await loc.first().click({timeout:8000}); clicked=true; break; } } catch(e){}
  }
  console.log('reply tab clicked:', clicked);
  await sleep(6000);
  await page.screenshot({path:path.join(SHOTS,'14-reply-forward.png'),fullPage:true});
  const inputs=await page.locator('input:visible, textarea:visible').evaluateAll(els=>els.map(e=>({ph:e.placeholder||'',val:e.value||''}))).catch(()=>[]);
  console.log('reply inputs:', JSON.stringify(inputs.slice(0,20)));
  const t2=(await bodyText()).split('\n').map(s=>s.trim()).filter(Boolean);
  console.log('reply page lines:', JSON.stringify(t2.filter(l=>/reply|forward|@|custom|address|from/i.test(l)).slice(0,20)));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
