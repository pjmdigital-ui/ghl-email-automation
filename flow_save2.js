const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S'; const NAME='MC Clickers';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(p,n)=>{try{await p.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:true});}catch(e){}};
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
  console.log('count:', (body.match(/([\d,]+)\s*Contacts/i)||[])[1]);
  // open the save menu (click the button by coordinates; the text span is not actionable)
  await page.mouse.click(1065,243); await sleep(1800);
  await shot(page,'120-menu');
  const menuOpen=await page.getByText(/Save as new smartlist/i).first().isVisible().catch(()=>false);
  console.log('menu open / item visible=', menuOpen);
  // click the menu item by coordinates
  await page.mouse.click(1065,287); await sleep(1500);
  // fallback: force text click if dialog not up yet
  if(!(await page.getByPlaceholder(/name/i).first().isVisible().catch(()=>false))){
    await page.getByText(/Save as new smartlist/i).first().click({force:true,timeout:6000}).catch(e=>console.log('saveitem click:',e.message));
  }
  await sleep(2500);
  await shot(page,'121-dialog');
  // detect dialog: a name input appears
  const nameIn=page.getByPlaceholder(/name/i).first();
  const dialogUp=await nameIn.isVisible().catch(()=>false);
  console.log('dialog up / name input visible=', dialogUp);
  if(dialogUp){
    await nameIn.fill(NAME).catch(e=>console.log('name fill:',e.message));
    await sleep(800);
    await shot(page,'122-named');
    const v=await nameIn.inputValue().catch(()=>'');
    console.log('name value=', JSON.stringify(v));
    for(const n of [/^Save$/i,/^Create$/i,/Save smartlist/i,/^Confirm$/i]){ const b=page.getByRole('button',{name:n}).last(); if(await b.count().catch(()=>0)&&await b.isVisible().catch(()=>false)){ await b.click().catch(()=>{}); console.log('clicked save btn',n); break; } }
    await sleep(5000);
  }
  await shot(page,'123-after');
  const tabs=await page.locator('a, [role="tab"], button').allInnerTexts().catch(()=>[]);
  console.log('SAVED? MC Clickers tab present=', tabs.some(t=>/MC Clickers/i.test(t)));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
