#!/usr/bin/env node
/* Build the Day-1 campaign end-to-end. Sends ONLY if SEND=go AND recipient count === 50.
 * Stages are screenshotted so the flow can be verified before enabling send. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots'; fs.mkdirSync(SHOTS,{recursive:true});
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const TAG='warmup-d1-2026-11-13';
const SEND = process.argv[2]==='go';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(page,n)=>{ try{await page.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:true});console.log('[shot]',n);}catch(e){console.log('[shot fail]',n,e.message);} };
async function dump(page,label){
  for(const f of page.frames()){
    const txt=(await f.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(Boolean);
    const hits=txt.filter(l=>l.length<80).slice(0,0); // placeholder
  }
}
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(5000);
  await page.getByText('Marketing',{exact:true}).first().click().catch(()=>{});
  await sleep(3000);
  await page.getByText('Emails',{exact:true}).first().click().catch(()=>{});
  await sleep(6000);
  // Create campaign -> Your Templates
  await page.getByRole('button',{name:/Create campaign/i}).first().click().catch(e=>console.log('create:',e.message));
  await sleep(2000);
  await page.getByText('Your Templates',{exact:false}).first().click().catch(e=>console.log('your templates:',e.message));
  await sleep(6000);
  await shot(page,'23-template-picker');
  // list templates visible
  for(const f of page.frames()){
    const names=await f.locator('*').evaluateAll(els=>els.filter(e=>e.children.length===0&&/happened|Todd|Blank/i.test(e.textContent||'')).map(e=>e.textContent.trim())).catch(()=>[]);
    const uniq=[...new Set(names)].slice(0,12);
    if(uniq.length) console.log('FRAME', (f.url()||'').slice(0,55), JSON.stringify(uniq));
  }
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
