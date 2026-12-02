const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S', CID='6b0d6e6d7eef17dc5221e7af';
const SEND=process.argv[2]==='go';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(p,n)=>{try{await p.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:true});}catch(e){}};
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/location/${LOC}/emails/campaigns/create/${CID}/schedule`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(8000);
  await page.getByText('Schedule',{exact:true}).first().click({timeout:10000}).catch(()=>{});
  await sleep(2500);
  const ampmSel=()=>page.locator('[class*="selection"]').filter({hasText:/^(AM|PM)$/}).first();
  let cur=(await ampmSel().innerText().catch(()=>'?')).trim(); console.log('current ampm=',cur);
  if(/PM/i.test(cur)){
    const b=await ampmSel().boundingBox().catch(()=>null);
    if(b){ await page.mouse.click(b.x+b.width/2,b.y+b.height/2); await sleep(1000); }
    // click AM option in the opened dropdown
    await page.getByText('AM',{exact:true}).last().click({timeout:8000}).catch(e=>console.log('am pick:',e.message));
    await sleep(1000);
  }
  // re-read state with retries (fields re-render transiently after the AM click)
  let dVal='',tVal='',ap='?';
  for(let r=0;r<6;r++){
    dVal=await page.locator('input[placeholder*="DD" i]').first().inputValue().catch(()=>'');
    tVal=await page.locator('input[placeholder*="HH" i]').first().inputValue().catch(()=>'');
    ap=(await ampmSel().innerText().catch(()=>'?')).trim();
    if(dVal && tVal && /AM|PM/i.test(ap)) break;
    await sleep(1500);
  }
  const body=await page.locator('body').innerText().catch(()=>'');
  const tz=(body.match(/(US\/Eastern|Eastern|GMT-0?5:00|EST|EDT)/i)||['?'])[0];
  console.log('STATE date=',JSON.stringify(dVal),'time=',JSON.stringify(tVal),'ampm=',ap,'tz=',tz);
  await shot(page,'195-amfixed');
  const ok = dVal.replace(/\s/g,'')==='11/30/2026' && /^0?8\s*:\s*30$/.test(tVal) && /^AM$/i.test(ap) && /Eastern|GMT-0?5:00|EST|EDT/i.test(tz);
  console.log('GUARD_OK=',ok);
  if(!ok){ console.log('ABORT: state not AM/8:30/today/ET'); await ctx.close(); process.exit(8); }
  if(!SEND){ console.log('DRY OK'); await ctx.close(); return; }
  await page.getByRole('button',{name:/Review and Schedule/i}).first().click({timeout:10000}).catch(()=>{});
  await sleep(4000); await shot(page,'196-review');
  for(const l of [/^Schedule$/i,/^Update$/i,/Reschedule/i,/^Confirm$/i]){ const bn=page.getByRole('button',{name:l}).last(); if(await bn.count().catch(()=>0)){ await bn.click({timeout:8000}).catch(()=>{}); console.log('confirmed via',l); break; } }
  await sleep(7000); await shot(page,'197-done');
  console.log('POST url:', page.url());
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
