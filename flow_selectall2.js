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
  if(await sf.count()){ await sf.fill('Last email clicked').catch(()=>{}); await sleep(1800); }
  await page.getByText('Last email clicked date',{exact:false}).first().click().catch(()=>{});
  await sleep(2500);
  await page.mouse.click(1437,104); await sleep(1500);
  await page.getByText('Is not empty',{exact:true}).last().click().catch(()=>{});
  await sleep(1200);
  await page.getByRole('button',{name:/^Apply$/i}).first().click().catch(()=>{});
  await sleep(6000);
  // header checkbox - first checkbox in table header
  const cb=page.locator('table thead input[type="checkbox"], thead input[type="checkbox"]').first();
  if(await cb.count()){ await cb.check({force:true}).catch(async()=>{await cb.click({force:true}).catch(()=>{});}); }
  else { await page.locator('input[type="checkbox"]').first().click({force:true}).catch(()=>{}); }
  await sleep(2500);
  await page.screenshot({path:path.join(SHOTS,'92-checked.png'),fullPage:true});
  // click "Select all: 513"
  await page.getByText(/Select all:\s*513/i).first().click().catch(e=>console.log('selall:',e.message));
  await sleep(2500);
  await page.screenshot({path:path.join(SHOTS,'93-selall513.png'),fullPage:true});
  const txt=await page.getByText(/Selected|Select all/i).allInnerTexts().catch(()=>[]);
  console.log('SEL STATE:',JSON.stringify([...new Set(txt.filter(Boolean))].slice(0,6)));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
