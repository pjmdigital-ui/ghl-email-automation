const { chromium } = require('playwright');
const os=require('os'),path=require('path'),fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const OUT='/tmp/claude-0/-home-user/74ea8957-e773-5b59-8a08-37dc9caa8133/scratchpad/mc_clicker_ids.txt';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ids=new Set();
function harvest(obj){
  if(!obj||typeof obj!=='object') return;
  if(Array.isArray(obj)){ obj.forEach(harvest); return; }
  // a contact record: has id + (email or contactName or firstName)
  if(obj.id && typeof obj.id==='string' && /^[A-Za-z0-9]{18,24}$/.test(obj.id) && ('email' in obj || 'contactName' in obj || 'firstNameLowerCase' in obj || 'firstName' in obj)){ ids.add(obj.id); }
  for(const k in obj){ const v=obj[k]; if(v&&typeof v==='object') harvest(v); }
}
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  page.on('response', async(resp)=>{ try{
    const u=resp.url(); if(!/contact/i.test(u)) return;
    const ct=resp.headers()['content-type']||''; if(!/json/i.test(ct)) return;
    const j=await resp.json().catch(()=>null); if(j) harvest(j);
  }catch(e){} });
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
  ids.clear(); // only count post-filter
  await page.getByRole('button',{name:/^Apply$/i}).first().click().catch(()=>{});
  await sleep(6000);
  console.log('after apply, ids so far=',ids.size);
  // set page size 100 (select that has option 100)
  const nSel=await page.locator('select').count();
  for(let i=0;i<nSel;i++){ const s=page.locator('select').nth(i); if(await s.locator('option',{hasText:'100'}).count().catch(()=>0)){ await s.selectOption('100').catch(()=>{}); break; } }
  await sleep(6000);
  console.log('after pagesize100, ids=',ids.size);
  // paginate Next until no growth (scroll into view + force click; Next may be a link)
  let stale=0;
  for(let p=0;p<20;p++){
    const before=ids.size;
    await page.mouse.wheel(0,4000); await sleep(1000);
    const next=page.getByText('Next',{exact:true}).last();
    if(!(await next.count().catch(()=>0))){ console.log('no next el'); break; }
    await next.scrollIntoViewIfNeeded().catch(()=>{});
    await next.click({force:true}).catch(e=>console.log('next click:',e.message));
    await sleep(5000);
    console.log('page',p+2,'ids=',ids.size);
    if(ids.size===before){ if(++stale>=2){console.log('stable');break;} } else stale=0;
  }
  fs.writeFileSync(OUT,[...ids].join('\n'));
  console.log('TOTAL IDS =', ids.size,'->',OUT);
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
