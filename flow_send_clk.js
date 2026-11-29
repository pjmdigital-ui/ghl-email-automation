#!/usr/bin/env node
/* Robust Day-1 send. Drives recipient count to exactly 50, then sends only if SEND && count===1468. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots'; fs.mkdirSync(SHOTS,{recursive:true});
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S', DRAFT='6b09bcc8f4bb43f66f4935d5';
const TAG='unengaged-clickers-2026-11-27', SUBJECT='What happened to Todd Brown?';
const SEND=process.argv[2]==='go';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(page,n)=>{try{await page.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:true});console.log('[shot]',n);}catch(e){}};
async function readCount(page){ const b=await page.locator('body').innerText().catch(()=>''); const m=b.match(/\((\d+)\s*contacts?\)/i); return m?parseInt(m[1],10):-1; }
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/location/${LOC}/emails/campaigns/create/${DRAFT}/schedule`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(9000);
  const bodyNow=await page.locator('body').innerText().catch(()=>'');
  if(!/Send now|Recipient/i.test(bodyNow)){ console.log('load failed'); await shot(page,'ERR'); await ctx.close(); process.exit(5); }

  // subject (idempotent)
  const subj=page.locator('input[placeholder*="special offer" i]').first();
  if((await subj.inputValue().catch(()=>'')) !== SUBJECT){ await subj.fill(SUBJECT).catch(()=>{}); }
  console.log('subject:', await subj.inputValue().catch(()=>'?'));

  // ensure Tags mode
  await page.getByText('Tags',{exact:true}).first().click().catch(()=>{});
  await sleep(2500);
  let count=await readCount(page);
  console.log('count after Tags mode:', count);

  if(count!==1468){
    // open picker
    await page.mouse.click(360,808).catch(()=>{});
    await sleep(2500);
    const search=page.locator('input[placeholder*="earch" i], input[type="search"]').last();
    if(await search.count()){ await search.click().catch(()=>{}); await search.fill(TAG).catch(()=>{}); await sleep(2500); }
    // self-correcting toggle loop to reach 50
    for(let i=0;i<5;i++){
      count=await readCount(page);
      console.log('  loop',i,'count=',count);
      if(count===1468) break;
      await page.getByText(TAG,{exact:true}).last().click().catch(e=>console.log('  toggle err',e.message));
      await sleep(2000);
    }
    // close dropdown
    await page.keyboard.press('Escape').catch(()=>{});
    await sleep(1500);
    count=await readCount(page);
  }
  console.log('FINAL COUNT =', count);
  await shot(page,'40-clk-ready');

  if(!SEND){ console.log('DRY — not sending.'); await ctx.close(); return; }
  if(count!==1468){ console.log('ABORT: count!==1468 ('+count+')'); await shot(page,'40-clk-abort'); await ctx.close(); process.exit(6); }

  // SEND: top-right button says 'Send'
  await page.getByRole('button',{name:/^Send$/i}).first().click().catch(e=>console.log('send btn:',e.message));
  await sleep(4000);
  await shot(page,'41-clk-confirm');
  // confirmation modal
  const b=await page.locator('body').innerText().catch(()=>'');
  console.log('confirm modal text:', JSON.stringify(b.split('\n').map(s=>s.trim()).filter(l=>/send|sure|confirm|recipient|50|cancel/i.test(l)).slice(0,12)));
  for(const label of ['Send now','Send','Confirm','Yes, send','Yes']){
    const btn=page.getByRole('button',{name:new RegExp('^'+label,'i')}).last();
    if(await btn.count()){ await btn.click().catch(()=>{}); console.log('confirmed via:',label); break; }
  }
  await sleep(8000);
  await shot(page,'42-clk-sent');
  console.log('post-send url:', page.url());
  console.log('post-send text:', JSON.stringify((await page.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(l=>/sent|sending|success|processing|scheduled/i.test(l)).slice(0,8)));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
