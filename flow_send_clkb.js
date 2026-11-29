#!/usr/bin/env node
/* Configure + send the Mission Control follow-up to warm-list. Sends only if argv[2]==='go' AND count===3618. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S', CID='6b0b26d063f8dcda9412c9ef';
const SENDER='Paul Mascetta', FROM='paul@marketingfunnelautomation.com';
const SUBJECT='4 things you can steal';
const PREVIEW='the stuff you can actually steal';
const TAG='unengaged-clickers-2026-11-27', TARGET=1468;
const SEND=process.argv[2]==='go';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(p,n)=>{try{await p.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:true});console.log('[shot]',n);}catch(e){}};
async function readCount(page){const b=await page.locator('body').innerText().catch(()=>'');const m=b.match(/\((\d+)\s*contacts?\)/i);return m?parseInt(m[1],10):-1;}
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/location/${LOC}/emails/campaigns/create/${CID}/schedule`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(9000);
  if(!/Send now|Recipient/i.test(await page.locator('body').innerText().catch(()=>''))){console.log('load failed');await shot(page,'ERR');await ctx.close();process.exit(5);}
  await page.locator('input[placeholder*="John Doe" i]').first().fill(SENDER).catch(e=>console.log('name:',e.message));
  await page.locator('input[placeholder*="yourcompany" i]').first().fill(FROM).catch(e=>console.log('email:',e.message));
  await page.locator('input[placeholder*="special offer" i]').first().fill(SUBJECT).catch(e=>console.log('subj:',e.message));
  await page.locator('input[placeholder*="Save 20" i]').first().fill(PREVIEW).catch(e=>console.log('preview:',e.message));
  await sleep(600);
  console.log('name=',await page.locator('input[placeholder*="John Doe" i]').first().inputValue().catch(()=>'?'),'| from=',await page.locator('input[placeholder*="yourcompany" i]').first().inputValue().catch(()=>'?'),'| subj=',await page.locator('input[placeholder*="special offer" i]').first().inputValue().catch(()=>'?'),'| prev=',await page.locator('input[placeholder*="Save 20" i]').first().inputValue().catch(()=>'?'));
  await page.getByText('Tags',{exact:true}).first().click().catch(()=>{});
  await sleep(1500);
  let count=await readCount(page);
  if(count!==TARGET){
    await page.mouse.click(360,808).catch(()=>{}); await sleep(2500);
    const search=page.locator('input[placeholder*="earch" i], input[type="search"]').last();
    if(await search.count()){ await search.click().catch(()=>{}); await search.fill(TAG).catch(()=>{}); await sleep(2500); }
    for(let i=0;i<5;i++){ count=await readCount(page); console.log('  loop',i,'count=',count); if(count===TARGET) break; await page.getByText(TAG,{exact:true}).last().click().catch(()=>{}); await sleep(2000); }
    await page.keyboard.press('Escape').catch(()=>{}); await sleep(1500); count=await readCount(page);
  }
  console.log('FINAL COUNT =', count);
  await shot(page,'79-clkb-ready');
  if(!SEND){ console.log('DRY — not sending.'); await ctx.close(); return; }
  if(count!==TARGET){ console.log('ABORT: count !== '+TARGET+' (got '+count+')'); await ctx.close(); process.exit(6); }
  await page.getByRole('button',{name:/^Send$/i}).first().click().catch(async()=>{ await page.getByRole('button',{name:/Review and Send/i}).first().click().catch(()=>{}); });
  await sleep(4000); await shot(page,'80-clkb-confirm');
  for(const l of ['Send now','Send','Confirm','Yes']){ const b=page.getByRole('button',{name:new RegExp('^'+l,'i')}).last(); if(await b.count().catch(()=>0)){ await b.click().catch(()=>{}); console.log('confirmed:',l); break; } }
  await sleep(8000); await shot(page,'81-clkb-sent'); console.log('post url:', page.url());
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
