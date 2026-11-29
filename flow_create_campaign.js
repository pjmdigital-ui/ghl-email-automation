#!/usr/bin/env node
/* Start Create campaign wizard; capture the first step (template/email selection). */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots'; fs.mkdirSync(SHOTS,{recursive:true});
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(5000);
  await page.getByText('Marketing',{exact:true}).first().click().catch(()=>{});
  await sleep(3000);
  await page.getByText('Emails',{exact:true}).first().click().catch(()=>{});
  await sleep(6000);
  // click Create campaign
  await page.getByRole('button',{name:/Create campaign/i}).first().click().catch(e=>console.log('create click:',e.message));
  await sleep(8000);
  console.log('url:', page.url());
  console.log('frames:', JSON.stringify(page.frames().map(f=>(f.url()||'').slice(0,75))));
  await page.screenshot({path:path.join(SHOTS,'22-create-wizard.png'),fullPage:true});
  // dump visible headings/options across all frames
  for(const f of page.frames()){
    const txt=(await f.locator('body').innerText().catch(()=>'')).split('\n').map(s=>s.trim()).filter(Boolean);
    const hits=txt.filter(l=>/template|blank|happened|todd|start from|choose|select|campaign name|next|from scratch/i.test(l)).slice(0,20);
    if(hits.length) console.log('FRAME', (f.url()||'').slice(0,60), JSON.stringify(hits));
  }
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
