#!/usr/bin/env node
/* Click-through: dashboard -> Settings -> Email Services; handle iframe; read SMTP + Reply&Forward. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots'; fs.mkdirSync(SHOTS,{recursive:true});
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function dumpFrames(page){
  const out=[];
  for(const f of page.frames()){ out.push({url:(f.url()||'').slice(0,80)}); }
  return out;
}
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(6000);
  // click Settings in sidebar
  await page.getByText('Settings',{exact:true}).last().click().catch(e=>console.log('settings click:',e.message));
  await sleep(4000);
  // click Email Services
  await page.getByText('Email Services',{exact:true}).first().click().catch(e=>console.log('emailsvc click:',e.message));
  await sleep(8000);
  console.log('url:', page.url());
  console.log('frames:', JSON.stringify(await dumpFrames(page)));
  await page.screenshot({path:path.join(SHOTS,'15-emailsvc-click.png'),fullPage:true});
  // find the ISV iframe holding the settings UI
  let frame=page.mainFrame();
  for(const f of page.frames()){
    if(/leadconnectorhq\.com\/location/i.test(f.url()||'')){ frame=f; break; }
  }
  console.log('settings frame url:', (frame.url()||'').slice(0,100));
  // SMTP default domain
  const ftext=await frame.locator('body').innerText().catch(()=>'');
  console.log('domain lines:', JSON.stringify(ftext.split('\n').map(s=>s.trim()).filter(l=>/lcmail|toddbrown|marketingfunnel|LeadConnector|Dedicated|payment|card/i.test(l)).slice(0,15)));
  // click Reply & Forward within frame
  let clicked=false;
  for(const loc of [frame.getByText('Reply & Forward Settings'), frame.getByRole('tab',{name:/reply/i})]){
    try{ if(await loc.first().count()){ await loc.first().click({timeout:8000}); clicked=true; break; } }catch(e){}
  }
  console.log('reply tab clicked:', clicked);
  await sleep(5000);
  await page.screenshot({path:path.join(SHOTS,'16-replyforward-click.png'),fullPage:true});
  const inputs=await frame.locator('input:visible, textarea:visible').evaluateAll(els=>els.map(e=>({ph:e.placeholder||'',val:e.value||''}))).catch(()=>[]);
  console.log('reply inputs:', JSON.stringify(inputs.slice(0,20)));
  const rtext=await frame.locator('body').innerText().catch(()=>'');
  console.log('reply lines:', JSON.stringify(rtext.split('\n').map(s=>s.trim()).filter(l=>/reply|forward|@|custom|address|from name/i.test(l)).slice(0,20)));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
