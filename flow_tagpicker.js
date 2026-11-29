#!/usr/bin/env node
/* Explore the Tags '+' picker: open it, select the warmup tag, read count. NO SEND. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots'; fs.mkdirSync(SHOTS,{recursive:true});
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const TAG='warmup-d1-2026-11-13';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(page,n)=>{try{await page.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:true});console.log('[shot]',n);}catch(e){}};
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/location/${LOC}/emails/campaigns/create/6af74a0b4536f36f36e50275/schedule`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(8000);
  // ensure Tags selected
  await page.getByText('Tags',{exact:true}).first().click().catch(()=>{});
  await sleep(1500);
  // click the + add button (circle with plus near 'Clear')
  let clicked=false;
  for(const loc of [page.locator('button:has-text("+")'), page.locator('.recipient, [class*="recipient"]').locator('button').first(), page.getByRole('button',{name:'+'})]){
    try{ if(await loc.first().count()){ await loc.first().click({timeout:5000}); clicked=true; break; } }catch(e){}
  }
  // fallback: click near the + icon by text 'Clear' sibling
  if(!clicked){
    const plus=page.locator('xpath=//*[contains(text(),"Clear")]/preceding::*[name()="svg" or name()="button"][1]');
    await plus.first().click({timeout:5000}).catch(e=>console.log('plus fallback:',e.message));
  }
  await sleep(3000);
  await shot(page,'30-tag-picker-open');
  // dump inputs and option texts in any modal/dropdown
  const inputs=await page.locator('input:visible').evaluateAll(els=>els.map(e=>({ph:e.placeholder||'',type:e.type}))).catch(()=>[]);
  console.log('visible inputs:', JSON.stringify(inputs.slice(0,15)));
  const opts=(await page.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(l=>/warmup|tag|select|search|apply|done|add/i.test(l)).slice(0,20);
  console.log('picker texts:', JSON.stringify(opts));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
