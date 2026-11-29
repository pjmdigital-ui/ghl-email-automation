const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S'; const NAME='MC Clickers';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/contacts/smart_list/All`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(9000);
  await page.mouse.click(298,243); await sleep(3000);
  const sf=page.getByPlaceholder(/Search field/i).first();
  if(await sf.count()){ await sf.fill('Last email clicked').catch(()=>{}); await sleep(1800); }
  await page.getByText('Last email clicked date',{exact:false}).first().click().catch(()=>{});
  await sleep(2500);
  await page.mouse.click(1437,104); await sleep(1500);
  await page.getByText('Is not empty',{exact:true}).last().click().catch(()=>{});
  await sleep(1200);
  await page.getByRole('button',{name:/^Apply$/i}).first().click().catch(()=>{});
  await sleep(6000);
  const body=await page.locator('body').innerText().catch(()=>'');
  console.log('count after apply:', (body.match(/([\d,]+)\s*Contacts/i)||[])[1]);
  await page.getByText(/Unsaved changes/i).first().click().catch(()=>{});
  await sleep(1800);
  // menu item "Save as new smartlist" — click by position (getByText is not actionable here)
  await page.mouse.click(1076,286).catch(()=>{});
  await sleep(1200);
  // fallback: force-click text if dialog didn't appear
  if(!(await page.locator('input[placeholder*="name" i]').count().catch(()=>0))){
    await page.getByText(/Save as new smartlist/i).first().click({force:true}).catch(e=>console.log('savebtn:',e.message));
  }
  await sleep(2500);
  await page.screenshot({path:path.join(SHOTS,'100-savedialog.png'),fullPage:true});
  // name field in dialog
  const nameIn=page.locator('input[placeholder*="name" i], input[type="text"]').last();
  await nameIn.fill(NAME).catch(e=>console.log('name:',e.message));
  await sleep(800);
  await page.screenshot({path:path.join(SHOTS,'101-named.png'),fullPage:true});
  // confirm save
  for(const n of [/^Save$/i,/^Create$/i,/Save smartlist/i,/Confirm/i]){ const b=page.getByRole('button',{name:n}).last(); if(await b.count().catch(()=>0)){ await b.click().catch(()=>{}); console.log('clicked',n); break; } }
  await sleep(5000);
  await page.screenshot({path:path.join(SHOTS,'102-saved.png'),fullPage:true});
  const tabs=await page.locator('[role="tab"], .smart-list-tab, a').allInnerTexts().catch(()=>[]);
  console.log('SAVED? tabs include MC Clickers:', tabs.some(t=>/MC Clickers/i.test(t)));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
