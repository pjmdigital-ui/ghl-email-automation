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
  await page.getByText('Schedule',{exact:true}).first().click().catch(()=>{});
  await sleep(2500);
  const timeLoc=page.locator('input[placeholder*="HH" i]').first();
  const dateLoc=page.locator('input[placeholder*="DD" i]').first();
  // AM/PM combo = the selection element showing AM or PM
  async function ampmText(){ return (await page.locator('[class*="selection"]').filter({hasText:/^(AM|PM)$/}).first().innerText().catch(()=>'?')).trim(); }
  let cur=await ampmText(); console.log('current ampm=',cur);
  if(/PM/i.test(cur)){
    const combo=page.locator('[class*="selection"]').filter({hasText:/^PM$/}).first();
    const b=await combo.boundingBox().catch(()=>null);
    if(b){ await page.mouse.click(b.x+b.width/2,b.y+b.height/2); await sleep(1200); }
    await shot(page,'191-ampmopen');
    await page.getByText('AM',{exact:true}).last().click().catch(e=>console.log('am pick:',e.message));
    await sleep(1200);
  }
  // re-assert time 08:30 and date
  let tv=await timeLoc.inputValue().catch(()=>'');
  if(!/0?8\s*:\s*30/.test(tv)){ await timeLoc.click().catch(()=>{}); await page.keyboard.press('Control+A').catch(()=>{}); await page.keyboard.press('Delete').catch(()=>{}); await timeLoc.fill('08:30').catch(()=>{}); await sleep(600); }
  await sleep(500);
  const dVal=await dateLoc.inputValue().catch(()=>''); tv=await timeLoc.inputValue().catch(()=>''); const ap=await ampmText();
  const body=await page.locator('body').innerText().catch(()=>'');
  const tz=(body.match(/(US\/Eastern|Eastern|GMT-0?5:00|EST|EDT)/i)||['?'])[0];
  console.log('AFTER FIX -> date=',JSON.stringify(dVal),'time=',JSON.stringify(tv),'ampm=',ap,'tz=',tz);
  await shot(page,'192-amset');
  const dOk=dVal.replace(/\s/g,'')==='11/30/2026', tOk=/^0?8\s*:\s*30$/.test(tv), apOk=/^AM$/i.test(ap), tzOk=/Eastern|GMT-0?5:00|EST|EDT/i.test(tz);
  console.log('GUARDS dOk=',dOk,'tOk=',tOk,'apOk=',apOk,'tzOk=',tzOk);
  if(!(dOk&&tOk&&apOk&&tzOk)){ console.log('ABORT: not AM/8:30/today'); await ctx.close(); process.exit(8); }
  if(!SEND){ console.log('DRY OK — AM set, ready to reschedule.'); await ctx.close(); return; }
  await page.getByRole('button',{name:/Review and Schedule/i}).first().click().catch(()=>{});
  await sleep(4000); await shot(page,'193-review');
  for(const l of [/^Schedule$/i,/^Update$/i,/Reschedule/i,/Confirm/i]){ const bn=page.getByRole('button',{name:l}).last(); if(await bn.count().catch(()=>0)){ await bn.click().catch(()=>{}); console.log('confirmed via',l); break; } }
  await sleep(8000); await shot(page,'194-done');
  console.log('POST url:', page.url());
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
