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
  const timeLoc=page.locator('input[placeholder*="HH" i]').first();
  const dateLoc=page.locator('input[placeholder*="DD" i]').first();
  const ampmSel=()=>page.locator('[class*="selection"]').filter({hasText:/^(AM|PM)$/}).first();
  // 1) retype time to dirty the form
  await timeLoc.click().catch(()=>{}); await page.keyboard.press('Control+A').catch(()=>{}); await page.keyboard.press('Delete').catch(()=>{}); await sleep(300);
  await timeLoc.fill('08:30').catch(()=>{}); await sleep(800);
  // 2) flip AM/PM to AM (last)
  for(let t=0;t<3;t++){
    const cur=(await ampmSel().innerText().catch(()=>'?')).trim();
    if(/^AM$/i.test(cur)) break;
    const b=await ampmSel().boundingBox().catch(()=>null); if(b){ await page.mouse.click(b.x+b.width/2,b.y+b.height/2); await sleep(900); }
    await page.getByText('AM',{exact:true}).last().click({timeout:7000}).catch(()=>{}); await sleep(900);
  }
  // 3) verify (retry read)
  let dVal='',tVal='',ap='?';
  for(let r=0;r<6;r++){ dVal=await dateLoc.inputValue().catch(()=>''); tVal=await timeLoc.inputValue().catch(()=>''); ap=(await ampmSel().innerText().catch(()=>'?')).trim(); if(dVal&&tVal&&/AM|PM/i.test(ap)) break; await sleep(1200); }
  const body=await page.locator('body').innerText().catch(()=>''); const tz=(body.match(/(US\/Eastern|Eastern|GMT-0?5:00|EST|EDT)/i)||['?'])[0];
  console.log('STATE date=',JSON.stringify(dVal),'time=',JSON.stringify(tVal),'ampm=',ap,'tz=',tz);
  await shot(page,'200-preschedule');
  const ok=dVal.replace(/\s/g,'')==='11/30/2026'&&/^0?8\s*:\s*30$/.test(tVal)&&/^AM$/i.test(ap)&&/Eastern|GMT-0?5:00|EST|EDT/i.test(tz);
  console.log('GUARD_OK=',ok); if(!ok){ console.log('ABORT'); await ctx.close(); process.exit(8); }
  if(!SEND){ console.log('DRY OK'); await ctx.close(); return; }
  await page.getByRole('button',{name:/Review and Schedule/i}).first().click({timeout:10000}).catch(()=>{});
  await sleep(3500); await shot(page,'201-afterreview');
  // handle any confirm modal
  for(const l of [/^Schedule$/i,/^Confirm$/i,/^Update$/i,/^Yes/i,/Schedule now/i]){ const bn=page.getByRole('button',{name:l}).last(); if(await bn.count().catch(()=>0)&&await bn.isVisible().catch(()=>false)){ await bn.click({timeout:7000}).catch(()=>{}); console.log('confirmed via',l); await sleep(2000); break; } }
  await sleep(6000); await shot(page,'202-done'); console.log('POST url:', page.url());
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
