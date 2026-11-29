#!/usr/bin/env node
/* Configure the draft send: subject + reply-to + recipients=Tags(warmup tag); verify count. NO SEND. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots'; fs.mkdirSync(SHOTS,{recursive:true});
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const TAG='warmup-d1-2026-11-13';
const SUBJECT='What happened to Todd Brown?';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(page,n)=>{try{await page.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:true});console.log('[shot]',n);}catch(e){}};
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  // open draft send step directly
  await page.goto(`https://app.marketingos.app/location/${LOC}/emails/campaigns/create/6af74a0b4536f36f36e50275/schedule`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(8000);
  // if it didn't load straight, go through UI
  if(!/Send now|Recipient/i.test(await page.locator('body').innerText().catch(()=>''))){
    await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded'}).catch(()=>{});
    await sleep(4000);
    await page.getByText('Marketing',{exact:true}).first().click().catch(()=>{}); await sleep(2500);
    await page.getByText('Emails',{exact:true}).first().click().catch(()=>{}); await sleep(4000);
    await page.getByText('Campaigns',{exact:true}).first().click().catch(()=>{}); await sleep(5000);
    await page.getByText('What happened to TB? (clone)',{exact:true}).first().click().catch(()=>{}); await sleep(8000);
    await page.getByText(/Send or schedule/i).first().click().catch(()=>{}); await sleep(6000);
  }
  console.log('url:', page.url());

  // Subject line
  const subj=page.locator('input[placeholder*="special offer" i], input[placeholder*="subject" i]').first();
  if(await subj.count()){ await subj.fill(SUBJECT); console.log('subject set'); }
  else { // fallback: label-based
    const s2=page.locator('xpath=//*[contains(text(),"Subject line")]/following::input[1]');
    await s2.fill(SUBJECT).catch(()=>console.log('subject fallback failed'));
  }
  await sleep(600);

  // Recipient -> Tags
  await page.getByText('Tags',{exact:true}).first().click().catch(e=>console.log('tags radio:',e.message));
  await sleep(2500);
  await shot(page,'27-tags-selected');
  // find the tag input / dropdown and add the tag
  const tagInput=page.locator('input[placeholder*="tag" i], input[placeholder*="Select" i]').first();
  if(await tagInput.count()){
    await tagInput.click().catch(()=>{});
    await tagInput.fill(TAG).catch(()=>{});
    await sleep(2500);
    // pick the matching option
    await page.getByText(TAG,{exact:false}).last().click().catch(e=>console.log('pick tag option:',e.message));
    await sleep(2000);
  } else { console.log('tag input not found'); }
  await shot(page,'28-tag-added');

  // Check recipient count
  await page.getByText(/Check now/i).first().click().catch(()=>{});
  await sleep(4000);
  await shot(page,'29-count-check');
  const body=(await page.locator('body').innerText().catch(()=>''));
  const countHits=body.split('\n').map(s=>s.trim()).filter(l=>/contact(s)? selected|recipient|will receive|\b50\b|\bcontacts\b/i.test(l)).slice(0,15);
  console.log('count hits:', JSON.stringify(countHits));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
