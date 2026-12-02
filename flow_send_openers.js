const { chromium } = require('playwright');
const os=require('os'), path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S', CID='6b1083f98a7cd47beb448748';
const SENDER='Paul Mascetta', FROM='paul@marketingfunnelautomation.com';
const SUBJECT='4 things you can steal';
const PREVIEW='What I’ve been building with AI';
const LO=3300, HI=4200;           // brackets the verified 3,632 unengaged-openers; excludes 2,796 (warm) and 6,428 (all)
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
  async function setFields(){ const nIn=await page.locator('input').count();
    for(let i=0;i<nIn;i++){ const el=page.locator('input').nth(i); const v=await el.inputValue().catch(()=>'');
      if(/Todd Brown/i.test(v)||/^Paul Mascetta$/i.test(v)) await el.fill(SENDER).catch(()=>{});
      else if(/@marketingfunnelautomation\.com$/i.test(v)) await el.fill(FROM).catch(()=>{}); }
    await subjLoc.fill(SUBJECT).catch(()=>{}); await prevLoc.fill(PREVIEW).catch(()=>{}); }
  let fok=false;
  for(let a=0;a<4;a++){ await setFields(); await sleep(1200);
    const sj=await subjLoc.inputValue().catch(()=>''); const pv=await prevLoc.inputValue().catch(()=>'');
    const all=[]; const nn=await page.locator('input').count(); for(let i=0;i<nn;i++){const v=await page.locator('input').nth(i).inputValue().catch(()=>''); if(v) all.push(v);} 
    if(all.includes(SENDER)&&all.includes(FROM)&&sj===SUBJECT&&pv===PREVIEW){ fok=true; break; } await sleep(700); }
  console.log('FIELDS_OK=',fok); if(!fok){ await shot(page,'270-fieldfail'); await ctx.close(); process.exit(7); }
  // --- Build segments: row1 SmartList Is "All Openers"  AND  row2 Tag Is-not "warm-list" ---
  await page.getByText('Build segments',{exact:true}).first().click().catch(()=>{}); await sleep(2500);
  await shot(page,'271-bs');
  function fieldCombo(i){ return page.locator('[class*="selection"]').filter({hasText:/^(Tag|Smart List|Contact|Pre-built Segment)$/}).nth(i); }
  function opCombo(i){ return page.locator('[class*="selection"]').filter({hasText:/^(Is|Is not)$/}).nth(i); }
  function valCombo(i){ return page.getByText(/Select or Search|Please select/i).nth(i); }
  async function clickBox(loc){ const b=await loc.boundingBox().catch(()=>null); if(b){ await page.mouse.click(b.x+b.width/2,b.y+b.height/2); return true;} return false; }
  // Row 0: field = Smart List
  await clickBox(fieldCombo(0)); await sleep(1000);
  await page.getByText('Smart List',{exact:true}).last().click({timeout:7000}).catch(e=>console.log('field0:',e.message));
  await sleep(800); await page.keyboard.press('Escape'); await sleep(900);
  // Row 0: value = All Openers (short dropdown -> click exact, no typing)
  await clickBox(valCombo(0)); await sleep(1200);
  await shot(page,'272a-val0open');
  await page.getByText('All Openers',{exact:true}).last().click({timeout:7000}).catch(e=>console.log('val0:',e.message));
  await sleep(1200); await page.keyboard.press('Escape'); await sleep(800);
  await shot(page,'272-row1');
  // Add row 2 (Tag Is-not warm-list) — target by screen position (row2 is ~y=933)
  await page.getByRole('button',{name:/Add more/i}).first().click().catch(e=>console.log('addmore:',e.message));
  await sleep(2000);
  // Row 2 operator -> "Is not"
  await page.mouse.click(653,933); await sleep(1200);
  await shot(page,'273a-op2open');
  await page.getByText(/^Is Not$/i).last().click({timeout:7000}).catch(e=>console.log('op1:',e.message));
  await sleep(1000);
  // Row 2 value -> warm-list
  await page.mouse.click(855,933); await sleep(1200);
  await page.keyboard.type('warm-list',{delay:50}); await sleep(2000);
  await shot(page,'273b-tagsearch');
  await page.getByText('warm-list',{exact:true}).last().click({timeout:7000}).catch(e=>console.log('val1:',e.message));
  await sleep(1200); await page.keyboard.press('Escape'); await sleep(900);
  await shot(page,'273-row2');
  // read count
  let recip=-1;
  for(let r=0;r<6;r++){ const b=await page.locator('body').innerText().catch(()=>''); const m=b.match(/\(\s*([\d,]+)\s*contacts?\s*(selected)?\s*\)/i); recip=m?parseInt(m[1].replace(/,/g,''),10):-1; if(recip>0) break; await sleep(2000); }
  console.log('RECIPIENT COUNT =', recip);
  await shot(page,'274-count');
  if(recip<LO||recip>HI){ console.log('ABORT: recipient',recip,'outside',LO,'-',HI); await ctx.close(); process.exit(6); }
  if(!SEND){ console.log('DRY OK — count in range, not sending.'); await ctx.close(); return; }
  await page.getByRole('button',{name:/Review and Send/i}).first().click().catch(async()=>{await page.getByRole('button',{name:/^Send$/i}).first().click().catch(()=>{});});
  await sleep(4000); await shot(page,'275-review');
  for(const l of [/^Send$/i,/Send now/i,/Confirm/i,/^Yes/i]){ const bn=page.getByRole('button',{name:l}).last(); if(await bn.count().catch(()=>0)){ await bn.click().catch(()=>{}); console.log('confirmed via',l); break; } }
  await sleep(8000); await shot(page,'276-sent'); console.log('POST url:', page.url());
  const b2=await page.locator('body').innerText().catch(()=>''); console.log('RESULT:', (b2.match(/(sent|sending|scheduled|queued|success)/i)||['(none)'])[0]);
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
