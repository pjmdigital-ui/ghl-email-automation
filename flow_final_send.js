#!/usr/bin/env node
/* FINAL: configure + (optionally) send Day-1 campaign. Sends ONLY if argv[2]==='go' AND count===50. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots'; fs.mkdirSync(SHOTS,{recursive:true});
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const DRAFT='6af74a0b4536f36f36e50275';
const TAG='warmup-d1-2026-11-13';
const SUBJECT='What happened to Todd Brown?';
const REPLYTO='paulmascettaconsulting@gmail.com';
const SEND=process.argv[2]==='go';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(page,n)=>{try{await page.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:true});console.log('[shot]',n);}catch(e){}};
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/location/${LOC}/emails/campaigns/create/${DRAFT}/schedule`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(9000);
  if(!/Send now|Recipient/i.test(await page.locator('body').innerText().catch(()=>''))){ console.log('send step did not load'); await shot(page,'ERR-load'); await ctx.close(); process.exit(5); }

  // SUBJECT
  const subj=page.locator('input[placeholder*="special offer" i]').first();
  await subj.fill(SUBJECT).catch(e=>console.log('subject:',e.message));
  console.log('subject ->', await subj.inputValue().catch(()=>'?'));

  // CUSTOM REPLY-TO
  const rtChk=page.locator('xpath=//*[contains(text(),"custom reply-to")]/ancestor::*[self::label or self::div][1]//input[@type="checkbox"]').first();
  try{ if(await rtChk.count() && !(await rtChk.isChecked())){ await rtChk.check({force:true}); await sleep(1200); } }catch(e){ console.log('rt chk:',e.message); }
  const rtInput=page.locator('input[placeholder*="reply" i], input[type="email"]').last();
  // only fill if a reply-to field appeared
  try{ const ph=await rtInput.getAttribute('placeholder'); if(/reply/i.test(ph||'')){ await rtInput.fill(REPLYTO); console.log('reply-to set'); } }catch(e){}

  // RECIPIENT = TAGS
  await page.getByText('Tags',{exact:true}).first().click().catch(()=>{});
  await sleep(1500);
  // click the + add button via coordinates (dashed circle left of 'Clear')
  await page.mouse.click(360, 808).catch(()=>{});
  await sleep(2500);
  await shot(page,'31-picker');
  // picker: search + select
  const search=page.locator('input[placeholder*="earch" i], input[placeholder*="tag" i], input[type="search"]').last();
  if(await search.count()){
    await search.click().catch(()=>{});
    await search.fill(TAG).catch(()=>{});
    await sleep(2500);
    await shot(page,'32-picker-typed');
    // click the option row/checkbox matching the tag
    await page.getByText(TAG,{exact:true}).last().click().catch(e=>console.log('pick opt:',e.message));
    await sleep(1500);
    // Apply/Done/Add if present
    for(const b of ['Apply','Add','Done','Save','Confirm']){
      const btn=page.getByRole('button',{name:new RegExp('^'+b+'$','i')}).first();
      if(await btn.count()){ await btn.click().catch(()=>{}); break; }
    }
  } else { console.log('NO search input in picker'); }
  await sleep(2500);
  await shot(page,'33-after-tag');

  // READ COUNT
  const body=await page.locator('body').innerText().catch(()=>'');
  let m=body.match(/\((\d+)\s*contacts?\)/i) || body.match(/(\d+)\s*contacts?\s*selected/i) || body.match(/(\d+)\s*recipients?/i);
  const count=m?parseInt(m[1],10):-1;
  console.log('PARSED RECIPIENT COUNT =', count);
  const near=body.split('\n').map(s=>s.trim()).filter(l=>/contact|recipient|tag|warmup/i.test(l)).slice(0,15);
  console.log('context:', JSON.stringify(near));

  if(!SEND){ console.log('DRY RUN — not sending. Pass "go" to send (requires count===50).'); await ctx.close(); return; }
  if(count!==50){ console.log('ABORT: count !== 50 (got',count,') — NOT sending.'); await shot(page,'ABORT-count'); await ctx.close(); process.exit(6); }

  // SEND
  await page.getByRole('button',{name:/Review and Send/i}).first().click().catch(e=>console.log('review:',e.message));
  await sleep(5000);
  await shot(page,'34-review');
  // confirm modal -> final send
  for(const b of ['Send now','Send','Confirm','Yes']){
    const btn=page.getByRole('button',{name:new RegExp('^'+b,'i')}).last();
    if(await btn.count()){ await btn.click().catch(()=>{}); console.log('clicked final:',b); break; }
  }
  await sleep(7000);
  await shot(page,'35-sent');
  console.log('SEND flow completed. url:', page.url());
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
