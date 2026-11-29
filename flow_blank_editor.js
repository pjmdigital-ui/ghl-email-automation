#!/usr/bin/env node
/* Create campaign -> Blank -> inspect the code editor (textarea vs CodeMirror). */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded'}).catch(()=>{});
  await sleep(5000);
  await page.getByText('Marketing',{exact:true}).first().click().catch(()=>{}); await sleep(2500);
  await page.getByText('Emails',{exact:true}).first().click().catch(()=>{}); await sleep(5000);
  await page.getByRole('button',{name:/Create campaign/i}).first().click().catch(e=>console.log('create:',e.message));
  await sleep(2000);
  await page.getByText('Blank',{exact:false}).first().click().catch(e=>console.log('blank:',e.message));
  await sleep(8000);
  console.log('url:', page.url());
  await page.screenshot({path:path.join(SHOTS,'54-blank-editor.png'),fullPage:true});
  // inspect editors across frames
  for(const f of page.frames()){
    const info=await f.evaluate(()=>{
      const ta=document.querySelectorAll('textarea').length;
      const cm=document.querySelectorAll('.CodeMirror, .cm-editor, .monaco-editor').length;
      const ce=document.querySelectorAll('[contenteditable="true"]').length;
      return {ta,cm,ce,url:location.href.slice(0,70)};
    }).catch(()=>null);
    if(info && (info.ta||info.cm||info.ce)) console.log('FRAME editors:', JSON.stringify(info));
  }
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
