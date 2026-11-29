const { chromium } = require('playwright');
const os=require('os'), path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S', CID='6b0c7a6c68e98c8bfaa244ab';
const SENDER='Paul Mascetta', FROM='paul@marketingfunnelautomation.com';
const SUBJECT='Re: Your E5 Mission Control Access';
const PREVIEW='A quick heads-up before it’s gone';
const LO=480, HI=560;              // sane recipient-count window around 513
const SEND = process.argv[2]==='go';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(p,n)=>{try{await p.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:true});}catch(e){}};
function cnt(body){ const m=body.match(/\(?\s*([\d,]+)\s*contacts?\s*\)?/i); return m?parseInt(m[1].replace(/,/g,''),10):-1; }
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
  console.log('FIELDS_OK=',fok); if(!fok){ await shot(page,'110-fieldfail'); await ctx.close(); process.exit(7); }
  // --- Recipient: Smart list -> "MC Clickers" ---
  await page.getByText('Smart list',{exact:true}).first().click().catch(e=>console.log('sl radio:',e.message));
  await sleep(2000);
  await shot(page,'111-slradio');
  // open the smart-list picker ("+" add control)
  await page.mouse.click(360,808); await sleep(2000);
  await shot(page,'112-slpicker');
  const search=page.locator('input[placeholder*="earch" i], input[type="search"]').last();
  if(await search.count().catch(()=>0)){ await search.click().catch(()=>{}); await search.fill('MC Clickers').catch(()=>{}); await sleep(2000); }
  await page.getByText('MC Clickers',{exact:false}).last().click().catch(e=>console.log('pick:',e.message));
  await sleep(2000);
  await page.keyboard.press('Escape').catch(()=>{}); await sleep(1500);
  await shot(page,'113-slselected');
  // count "(N contacts)"
  let recip=-1;
  for(let r=0;r<6;r++){
    const body=await page.locator('body').innerText().catch(()=>'');
    const m=body.match(/\(\s*([\d,]+)\s*contacts?\s*\)/i);
    recip=m?parseInt(m[1].replace(/,/g,''),10):-1;
    if(recip>0) break; await sleep(2000);
  }
  console.log('RECIPIENT COUNT =', recip);
  if(recip<LO || recip>HI){ console.log('ABORT: recipient count',recip,'outside window',LO,'-',HI,'(not sending)'); await ctx.close(); process.exit(6); }
  if(!SEND){ console.log('DRY OK — count in range, not sending. Re-run with go to send.'); await ctx.close(); return; }
  // --- SEND ---
  await page.getByRole('button',{name:/Review and Send/i}).first().click().catch(async()=>{ await page.getByRole('button',{name:/^Send$/i}).first().click().catch(()=>{}); });
  await sleep(4000); await shot(page,'115-reviewsend');
  for(const l of [/^Send$/i,/Send now/i,/Confirm/i,/^Yes/i]){ const b=page.getByRole('button',{name:l}).last(); if(await b.count().catch(()=>0)){ await b.click().catch(()=>{}); console.log('confirmed via',l); break; } }
  await sleep(8000); await shot(page,'116-sent');
  const body2=await page.locator('body').innerText().catch(()=>'');
  console.log('POST-SEND url:', page.url());
  console.log('TOAST:', (body2.match(/(scheduled|sending|sent|success|queued)/i)||['(none)'])[0]);
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
