const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const readCount=async(page)=>{const b=await page.locator('body').innerText().catch(()=>'');const m=b.match(/([\d,]+)\s*Contacts/i);return m?m[1]:'?';};
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/contacts/smart_list/All`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(9000);
  await page.mouse.click(298,243); await sleep(3000);
  // Filter 1: Last email opened date
  const sf=page.getByPlaceholder(/Search field/i).first();
  if(await sf.count()){ await sf.fill('Last email opened').catch(()=>{}); await sleep(2000); }
  await page.screenshot({path:path.join(SHOTS,'220-openfield.png'),fullPage:true});
  const opts=await page.locator('[class*="option"], li, [role="option"]').allInnerTexts().catch(()=>[]);
  console.log('FIELD OPTIONS:', JSON.stringify([...new Set(opts.filter(Boolean))].filter(t=>/open/i.test(t)).slice(0,8)));
  await page.getByText(/Last email opened date/i).first().click().catch(e=>console.log('field:',e.message));
  await sleep(2500);
  await page.mouse.click(1437,104); await sleep(1500);
  await page.getByText('Is not empty',{exact:true}).last().click().catch(()=>{});
  await sleep(1200);
  await page.getByRole('button',{name:/^Apply$/i}).first().click().catch(()=>{});
  await sleep(6000);
  console.log('TOTAL OPENERS (opened any GHL email) =', await readCount(page));
  await page.screenshot({path:path.join(SHOTS,'221-openers.png'),fullPage:true});
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
