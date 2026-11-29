#!/usr/bin/env node
/* Paste broadcast HTML into the Monaco code editor of an existing vibe-editor draft via clipboard. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const CID=process.argv[2]||'6b08dc16ed6ff5239f8693f6';
const HTML=fs.readFileSync('/home/user/ghl/broadcast_1.html','utf8');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  try{ await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:'https://app.marketingos.app'}); }catch(e){console.log('perm:',e.message);}
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/location/${LOC}/vibe-editor/${CID}?initialPane=code&type=campaign`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(9000);
  // write HTML to clipboard
  const wrote=await page.evaluate(async(h)=>{ try{ await navigator.clipboard.writeText(h); return 'ok '+h.length; }catch(e){ return 'clip_err:'+e.message; } }, HTML).catch(e=>'eval:'+e.message);
  console.log('clipboard write:', wrote);
  // click into the monaco editor
  const ed=page.locator('.monaco-editor').first();
  await ed.click().catch(e=>console.log('editor click:',e.message));
  await sleep(800);
  await page.keyboard.press('Control+A'); await sleep(300);
  await page.keyboard.press('Delete'); await sleep(500);
  await page.keyboard.press('Control+V'); await sleep(3000);
  await page.screenshot({path:path.join(SHOTS,'58-pasted.png'),fullPage:true});
  // verify: read the monaco hidden textarea / view-lines text length
  const check=await page.evaluate(()=>{
    const vl=document.querySelector('.view-lines');
    const ta=document.querySelector('textarea.inputarea');
    return {viewLen:(vl?vl.innerText.length:0), taLen:(ta?ta.value.length:0), firstLine:(vl?vl.innerText.slice(0,60):'')};
  }).catch(()=>({}));
  console.log('editor check:', JSON.stringify(check));
  // Save
  for(const n of [/Save and continue/i,/^Save$/i,/Continue/i,/Next/i]){
    const b=page.getByRole('button',{name:n}).first();
    if(await b.count().catch(()=>0)){ await b.click().catch(()=>{}); console.log('saved via',n); break; }
  }
  await sleep(6000);
  await page.screenshot({path:path.join(SHOTS,'59-postsave.png'),fullPage:true});
  console.log('url:', page.url());
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
