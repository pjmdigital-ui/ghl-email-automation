const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/contacts/smart_list/All`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(9000);
  await page.mouse.click(298,243); await sleep(3000);
  const sf=page.getByPlaceholder(/Search field/i).first();
  if(await sf.count()){ await sf.fill('Last email clicked').catch(()=>{}); await sleep(2000); }
  await page.getByText('Last email clicked date',{exact:false}).first().click().catch(()=>{});
  await sleep(2500);
  await page.screenshot({path:path.join(SHOTS,'85-filter-field.png'),fullPage:true});
  // Dump all select elements, their options, and visible dropdown triggers
  const sels=await page.locator('select').evaluateAll(els=>els.map(s=>({name:s.name||s.id||'',opts:[...s.options].map(o=>o.text)}))).catch(()=>[]);
  console.log('NATIVE SELECTS:',JSON.stringify(sels));
  // comboboxes / custom dropdown triggers inside drawer
  const combos=await page.locator('[role="combobox"], .n-base-selection, .hr-base-selection, [class*="selection"]').allInnerTexts().catch(()=>[]);
  console.log('COMBO TRIGGERS:',JSON.stringify([...new Set(combos.filter(Boolean))].slice(0,20)));
  // buttons in drawer
  const btns=await page.getByRole('button').allInnerTexts().catch(()=>[]);
  console.log('BUTTONS:',JSON.stringify([...new Set(btns.filter(Boolean))].slice(0,30)));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
