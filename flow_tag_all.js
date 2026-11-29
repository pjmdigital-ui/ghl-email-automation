const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S'; const TAG='mc-clickers';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(p,n)=>{try{await p.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:true});}catch(e){}};
async function clickBox(page,loc){ try{const b=await loc.boundingBox(); if(!b) return false; await page.mouse.click(b.x+b.width/2,b.y+b.height/2); return true;}catch(e){return false;} }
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
  const body0=await page.locator('body').innerText().catch(()=>'');
  console.log('count:', (body0.match(/([\d,]+)\s*Contacts/i)||[])[1]);
  // --- select-all: click header checkbox (first checkbox cell in header row) ---
  const cb=page.locator('thead input[type="checkbox"]').first();
  let did=false;
  if(await cb.count().catch(()=>0)){ did=await clickBox(page,cb); if(!did){ await cb.check({force:true}).catch(()=>{}); } }
  if(!did){ // try the first checkbox on page (header)
    const anycb=page.locator('input[type="checkbox"]').first();
    await clickBox(page,anycb);
  }
  await sleep(2500);
  await shot(page,'151-afterheadercb');
  // click "Select all: 513" link if present
  const selAll=page.getByText(/Select all\s*:?\s*513/i).first();
  if(await selAll.count().catch(()=>0)){ await clickBox(page,selAll); console.log('clicked select-all-513'); }
  await sleep(2000);
  await shot(page,'152-selected');
  const body1=await page.locator('body').innerText().catch(()=>'');
  console.log('selected state:', (body1.match(/Selected\s*:?\s*[\d,]+/i)||['?'])[0]);
  // --- find Add Tag bulk control ---
  // look for a toolbar button/icon labeled Add tag / Tags
  let tagOpened=false;
  for(const t of [/Add tag/i,/^Tags?$/i,/Add to tag/i]){ const b=page.getByText(t,{exact:false}).last(); if(await b.count().catch(()=>0)&&await b.isVisible().catch(()=>false)){ await clickBox(page,b); console.log('clicked tag ctrl via',t); tagOpened=true; break; } }
  await sleep(2000);
  await shot(page,'153-tagui');
  const body2=await page.locator('body').innerText().catch(()=>'');
  console.log('tag ui markers:', ['Add Tags','Add tag','Apply','Select Tags'].filter(m=>body2.includes(m)).join(','));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
