#!/usr/bin/env node
/* Open Email Services (iframe) and the Dedicated Domain And IP panel; read domain options. Read-only. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots'; fs.mkdirSync(SHOTS,{recursive:true});
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function isvFrame(page){ for(const f of page.frames()){ if(/leadconnectorhq\.com\/location/i.test(f.url()||'')) return f; } return page.mainFrame(); }
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(6000);
  await page.getByText('Settings',{exact:true}).last().click().catch(e=>console.log('settings:',e.message));
  await sleep(4000);
  await page.getByText('Email Services',{exact:true}).first().click().catch(e=>console.log('emailsvc:',e.message));
  await sleep(8000);
  let frame=isvFrame(page);
  console.log('frame:', (frame.url()||'').slice(0,90));
  // Click "Dedicated Domain And IP"
  let opened=false;
  for(const loc of [frame.getByText(/Dedicated Domain And IP/i), frame.getByRole('button',{name:/dedicated domain/i})]){
    try{ if(await loc.first().count()){ await loc.first().click({timeout:8000}); opened=true; break; } }catch(e){}
  }
  console.log('dedicated panel opened:', opened);
  await sleep(6000);
  frame=isvFrame(page); // may change
  await page.screenshot({path:path.join(SHOTS,'17-dedicated-domain.png'),fullPage:true});
  const ftext=await frame.locator('body').innerText().catch(()=>'');
  const lines=ftext.split('\n').map(s=>s.trim()).filter(Boolean);
  console.log('--- domain panel lines ---');
  console.log(JSON.stringify(lines.filter(l=>/domain|toddbrown|marketingfunnel|lcmail|default|active|verified|dkim|spf|select|set as|ip/i.test(l)).slice(0,40),null,0));
  // any buttons
  const btns=await frame.locator('button:visible, [role="button"]:visible').allInnerTexts().catch(()=>[]);
  console.log('--- buttons ---', JSON.stringify(btns.filter(Boolean).slice(0,25)));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
