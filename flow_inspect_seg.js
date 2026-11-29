const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S', CID='6b0c7a6c68e98c8bfaa244ab';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/location/${LOC}/emails/campaigns/create/${CID}/schedule`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(6000);
  for(let w=0;w<20;w++){ if(await page.locator('input[placeholder*="special offer" i]').first().isVisible().catch(()=>false)) break; await sleep(3000); }
  // click Smart list radio first to see dropdown of existing lists
  await page.getByText('Smart list',{exact:true}).first().click().catch(e=>console.log('smartlist radio:',e.message));
  await sleep(1500);
  await page.screenshot({path:path.join(SHOTS,'103-smartlist-opt.png'),fullPage:true});
  // try to open the smart-list select
  await page.getByText(/Select a smart list|Select smart list|Please select/i).first().click().catch(()=>{});
  await sleep(1500);
  const lists=await page.locator('[role="option"], li').allInnerTexts().catch(()=>[]);
  console.log('SMARTLIST OPTIONS:', JSON.stringify([...new Set(lists.filter(Boolean))].slice(0,15)));
  await page.keyboard.press('Escape').catch(()=>{});
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
