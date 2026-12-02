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
  // Filter 1: opened not empty
  let sf=page.getByPlaceholder(/Search field/i).first();
  if(await sf.count()){ await sf.fill('Last email opened').catch(()=>{}); await sleep(1800); }
  await page.getByText(/Last email opened date/i).first().click().catch(()=>{});
  await sleep(2200);
  await page.mouse.click(1437,104); await sleep(1300);
  await page.getByText('Is not empty',{exact:true}).last().click().catch(()=>{});
  await sleep(1500);
  // Add second filter: Tag is not warm-list
  await page.getByText(/Add Filter/i).first().click().catch(e=>console.log('addfilter:',e.message));
  await sleep(2000);
  await page.screenshot({path:path.join(SHOTS,'222-filter2.png'),fullPage:true});
  sf=page.getByPlaceholder(/Search field/i).last();
  if(await sf.count()){ await sf.fill('Tag').catch(()=>{}); await sleep(1500); }
  await page.getByText(/^Tags?$/i).last().click().catch(e=>console.log('tagfield:',e.message));
  await sleep(1800);
  await page.screenshot({path:path.join(SHOTS,'223-tagfilter.png'),fullPage:true});
  // set operator to "Is not" on the 2nd row, then value warm-list
  // operator combo of row 2 — click the "Is" near the tag row (approx y lower). Use text.
  const ops=await page.getByText(/^Is$/,{exact:true}).count().catch(()=>0);
  console.log('operator combos count=',ops);
  // try: set value warm-list by searching
  const valbox=page.getByText(/Select or Search a Tag|Please select/i).last();
  await valbox.click().catch(()=>{});
  await sleep(1200);
  await page.keyboard.type('warm-list',{delay:40}); await sleep(1500);
  await page.getByText('warm-list',{exact:true}).last().click().catch(e=>console.log('valpick:',e.message));
  await sleep(1200);
  await page.screenshot({path:path.join(SHOTS,'224-set.png'),fullPage:true});
  await page.getByRole('button',{name:/^Apply$/i}).first().click().catch(()=>{});
  await sleep(6000);
  console.log('COUNT (openers AND has warm-list OR excluded?) =', await readCount(page));
  await page.screenshot({path:path.join(SHOTS,'225-result.png'),fullPage:true});
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
