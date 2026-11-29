#!/usr/bin/env node
/* Create campaign -> Code editor -> inject broadcast HTML via Monaco API -> save. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const HTML=fs.readFileSync('/home/user/ghl/broadcast_1.html','utf8');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded'}).catch(()=>{});
  await sleep(5000);
  await page.getByText('Marketing',{exact:true}).first().click().catch(()=>{}); await sleep(2500);
  await page.getByText('Emails',{exact:true}).first().click().catch(()=>{}); await sleep(5000);
  await page.getByRole('button',{name:/Create campaign/i}).first().click().catch(()=>{}); await sleep(2000);
  await page.getByText('Blank',{exact:false}).first().click().catch(()=>{}); await sleep(5000);
  await page.getByText('Code editor',{exact:false}).first().click().catch(()=>{}); await sleep(9000);
  const url=page.url();
  const m=url.match(/vibe-editor\/([a-f0-9]+)/i);
  const campaignId=m?m[1]:'?';
  console.log('vibe-editor url:', url, '| campaignId:', campaignId);

  // inject via Monaco
  let res=await page.evaluate((html)=>{
    try{
      if(window.monaco&&window.monaco.editor){
        const models=window.monaco.editor.getModels();
        if(models&&models.length){
          // choose model whose language is html or the largest
          let target=models[0];
          for(const mm of models){ try{ if((mm.getLanguageId&&mm.getLanguageId()==='html')) target=mm; }catch(e){} }
          target.setValue(html);
          return 'monaco_set len='+target.getValue().length+' models='+models.length;
        }
        return 'monaco_no_models';
      }
      return 'no_monaco';
    }catch(e){return 'err:'+e.message;}
  }, HTML).catch(e=>'eval_err:'+e.message);
  console.log('inject result:', res);
  await sleep(2500);
  await page.screenshot({path:path.join(SHOTS,'56-injected.png'),fullPage:true});

  // Save: look for a Save/Save & Continue/Next button
  let saved=false;
  for(const n of [/Save and continue/i,/Save & continue/i,/^Save$/i,/Continue/i,/Next/i,/Done/i]){
    const b=page.getByRole('button',{name:n}).first();
    if(await b.count().catch(()=>0)){ await b.click().catch(()=>{}); console.log('clicked save:',n); saved=true; break; }
  }
  await sleep(6000);
  await page.screenshot({path:path.join(SHOTS,'57-after-save.png'),fullPage:true});
  console.log('after-save url:', page.url());
  console.log('CAMPAIGN_ID='+campaignId);
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
