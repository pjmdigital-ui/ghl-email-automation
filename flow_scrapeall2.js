const { chromium } = require('playwright');
const os=require('os'),path=require('path'),fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const OUT='/tmp/claude-0/-home-user/74ea8957-e773-5b59-8a08-37dc9caa8133/scratchpad/mc_clicker_ids.txt';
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
  // find the select that has a '100' option
  const selCount=await page.locator('select').count();
  for(let i=0;i<selCount;i++){
    const s=page.locator('select').nth(i);
    const hasHundred=await s.locator('option',{hasText:'100'}).count().catch(()=>0);
    if(hasHundred){ await s.selectOption('100').catch(()=>{}); console.log('set pagesize 100 on select',i); break; }
  }
  await sleep(6000);
  const ids=new Set(); let stale=0;
  for(let p=0;p<40;p++){
    await sleep(2200);
    const hrefs=await page.locator('a[href*="/contacts/detail/"]').evaluateAll(a=>a.map(x=>x.getAttribute('href'))).catch(()=>[]);
    const before=ids.size;
    hrefs.forEach(h=>{const m=h&&h.match(/detail\/([A-Za-z0-9]+)/);if(m)ids.add(m[1]);});
    console.log('iter',p+1,'this page hrefs=',hrefs.length,'cumulative=',ids.size);
    if(ids.size===before){ stale++; if(stale>=2){console.log('no growth x2, stop');break;} } else stale=0;
    const next=page.getByRole('button',{name:/^Next$/i}).first();
    if(!(await next.count())) break;
    const dis=await next.isDisabled().catch(()=>true);
    if(dis){ console.log('Next disabled'); break; }
    await next.click().catch(()=>{});
  }
  fs.writeFileSync(OUT,[...ids].join('\n'));
  console.log('TOTAL UNIQUE IDS =', ids.size);
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
