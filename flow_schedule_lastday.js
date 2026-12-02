const { chromium } = require('playwright');
const os=require('os'), path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S', CID='6b0d6e6d7eef17dc5221e7af';
const SENDER='Paul Mascetta', FROM='paul@marketingfunnelautomation.com';
const SUBJECT='[Last Day] E5 Mission Control';
const PREVIEW='your next home run campaign...';
const WANT_DATE='11 / 30 / 2026';   // today, ET
const WANT_TIME='08:30';            // 8:30 AM ET
const LO=480, HI=560;
const SEND = process.argv[2]==='go';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(p,n)=>{try{await p.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:true});}catch(e){}};
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/location/${LOC}/emails/campaigns/create/${CID}/schedule`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(6000);
  let ready=false; for(let w=0;w<20;w++){ if(await page.locator('input[placeholder*="special offer" i]').first().isVisible().catch(()=>false)){ready=true;break;} await sleep(3000);} 
  if(!ready){ console.log('FORM NOT READY'); await ctx.close(); process.exit(5); }
  await sleep(1500);
  const subjLoc=page.locator('input[placeholder*="special offer" i]').first();
  const prevLoc=page.locator('input[placeholder*="Save 20" i]').first();
  async function setFields(){
    const nIn=await page.locator('input').count();
    for(let i=0;i<nIn;i++){ const el=page.locator('input').nth(i); const v=await el.inputValue().catch(()=>'');
      if(/Todd Brown/i.test(v)||/^Paul Mascetta$/i.test(v)){ await el.fill(SENDER).catch(()=>{}); }
      else if(/@marketingfunnelautomation\.com$/i.test(v)){ await el.fill(FROM).catch(()=>{}); } }
    await subjLoc.fill(SUBJECT).catch(()=>{}); await prevLoc.fill(PREVIEW).catch(()=>{});
  }
  let fok=false;
  for(let a=0;a<4;a++){ await setFields(); await sleep(1200);
    const sj=await subjLoc.inputValue().catch(()=>''); const pv=await prevLoc.inputValue().catch(()=>'');
    const all=[]; const nn=await page.locator('input').count(); for(let i=0;i<nn;i++){const v=await page.locator('input').nth(i).inputValue().catch(()=>''); if(v) all.push(v);} 
    if(all.includes(SENDER)&&all.includes(FROM)&&sj===SUBJECT&&pv===PREVIEW){ fok=true; break; } await sleep(700); }
  console.log('FIELDS_OK=',fok); if(!fok){ await shot(page,'180-fieldfail'); await ctx.close(); process.exit(7); }
  // Recipient: Smart list -> MC Clickers
  await page.getByText('Smart list',{exact:true}).first().click().catch(()=>{}); await sleep(2000);
  await page.mouse.click(360,808); await sleep(2000);
  const search=page.locator('input[placeholder*="earch" i], input[type="search"]').last();
  if(await search.count().catch(()=>0)){ await search.click().catch(()=>{}); await search.fill('MC Clickers').catch(()=>{}); await sleep(2000); }
  await page.getByText('MC Clickers',{exact:false}).last().click().catch(()=>{}); await sleep(2000);
  await page.keyboard.press('Escape').catch(()=>{}); await sleep(1500);
  let recip=-1; for(let r=0;r<6;r++){ const b=await page.locator('body').innerText().catch(()=>''); const m=b.match(/\(\s*([\d,]+)\s*contacts?\s*\)/i); recip=m?parseInt(m[1].replace(/,/g,''),10):-1; if(recip>0) break; await sleep(2000); }
  console.log('RECIPIENT COUNT =', recip);
  if(recip<LO||recip>HI){ console.log('ABORT: recipient',recip,'outside',LO,'-',HI); await ctx.close(); process.exit(6); }
  // --- Schedule tab ---
  await page.getByText('Schedule',{exact:true}).first().click().catch(e=>console.log('sched tab:',e.message));
  await sleep(2500);
  const dateLoc=page.locator('input[placeholder*="DD" i]').first();
  const timeLoc=page.locator('input[placeholder*="HH" i]').first();
  // set time to 08:30 (field is plain text HH:MM, needs the colon)
  await timeLoc.click().catch(()=>{}); await page.keyboard.press('Control+A').catch(()=>{}); await page.keyboard.press('Delete').catch(()=>{}); await sleep(300);
  await timeLoc.fill('08:30').catch(()=>{}); await sleep(600);
  let tv=await timeLoc.inputValue().catch(()=>'');
  if(!/0?8\s*:\s*30/.test(tv)){ await timeLoc.click().catch(()=>{}); await page.keyboard.press('Control+A').catch(()=>{}); await page.keyboard.press('Delete').catch(()=>{}); await page.keyboard.type('08:30',{delay:140}); await sleep(600); }
  // ensure AM
  const amPm=page.getByText(/^(AM|PM)$/,{exact:true}).first();
  const ampmTxt=await amPm.innerText().catch(()=>'?');
  if(/PM/i.test(ampmTxt)){ await amPm.click().catch(()=>{}); await sleep(600); await page.getByText('AM',{exact:true}).last().click().catch(()=>{}); await sleep(600); }
  await sleep(800);
  const dVal=await dateLoc.inputValue().catch(()=>''); const tVal=await timeLoc.inputValue().catch(()=>''); const apVal=await amPm.innerText().catch(()=>'?');
  const body=await page.locator('body').innerText().catch(()=>'');
  const tz=(body.match(/(US\/Eastern|Eastern|GMT-0?5:00|EST|EDT)/i)||['?'])[0];
  console.log('SCHED date=',JSON.stringify(dVal),'time=',JSON.stringify(tVal),'ampm=',apVal,'tz=',tz);
  await shot(page,'181-scheduleset');
  // guards
  const dOk=dVal.replace(/\s/g,'')==='11/30/2026';
  const tOk=/^0?8\s*:\s*30$/.test(tVal);
  const apOk=/AM/i.test(apVal);
  const tzOk=/Eastern|GMT-0?5:00|EST|EDT/i.test(tz);
  console.log('GUARDS dOk=',dOk,'tOk=',tOk,'apOk=',apOk,'tzOk=',tzOk);
  if(!(dOk&&tOk&&apOk&&tzOk)){ console.log('ABORT: schedule fields not as expected'); await ctx.close(); process.exit(8); }
  if(!SEND){ console.log('DRY OK — count 513, 8:30 AM ET today set. Re-run with go to schedule.'); await ctx.close(); return; }
  // --- Schedule it ---
  await page.getByRole('button',{name:/Review and Schedule/i}).first().click().catch(()=>{});
  await sleep(4000); await shot(page,'182-review');
  for(const l of [/^Schedule$/i,/Confirm/i,/^Yes/i,/Schedule campaign/i]){ const b=page.getByRole('button',{name:l}).last(); if(await b.count().catch(()=>0)){ await b.click().catch(()=>{}); console.log('confirmed via',l); break; } }
  await sleep(8000); await shot(page,'183-scheduled');
  const body2=await page.locator('body').innerText().catch(()=>'');
  console.log('POST url:', page.url());
  console.log('RESULT:', (body2.match(/(scheduled|will be sent|queued)/i)||['(none)'])[0]);
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
