const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S', CID='6b0d6e6d7eef17dc5221e7af';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/location/${LOC}/emails/campaigns/create/${CID}/schedule`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(6000);
  for(let w=0;w<20;w++){ if(await page.locator('input[placeholder*="special offer" i]').first().isVisible().catch(()=>false)) break; await sleep(3000); }
  await page.getByText('Schedule',{exact:true}).first().click().catch(e=>console.log('sched tab:',e.message));
  await sleep(2500);
  await page.screenshot({path:path.join(SHOTS,'170-scheduletab.png'),fullPage:true});
  const inputs=await page.locator('input').evaluateAll(els=>els.map(i=>({ph:i.placeholder||'',val:i.value||'',type:i.type}))).catch(()=>[]);
  console.log('INPUTS:', JSON.stringify(inputs.filter(i=>i.ph||i.val).slice(0,16)));
  const combos=await page.locator('.n-base-selection, [class*="selection"], select').allInnerTexts().catch(()=>[]);
  console.log('COMBOS:', JSON.stringify([...new Set(combos.filter(Boolean))].slice(0,12)));
  const btns=await page.getByRole('button').allInnerTexts().catch(()=>[]);
  console.log('BUTTONS:', JSON.stringify([...new Set(btns.filter(Boolean))].slice(0,20)));
  const tzmatch=(await page.locator('body').innerText().catch(()=>'')).match(/(UTC|GMT|Eastern|America\/[A-Za-z_]+|EST|EDT)[^\n]{0,20}/i);
  console.log('TZ hint:', tzmatch?tzmatch[0]:'(none)');
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
