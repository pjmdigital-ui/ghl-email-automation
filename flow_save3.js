const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S'; const NAME='MC Clickers';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(p,n)=>{try{await p.screenshot({path:path.join(SHOTS,n+'.png'),fullPage:true});}catch(e){}};
async function clickBox(page,loc){ const b=await loc.boundingBox().catch(()=>null); if(!b) return false; await page.mouse.click(b.x+b.width/2,b.y+b.height/2); return true; }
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
  // open "Unsaved changes" menu by clicking the button bounding box; retry until item visible
  let opened=false;
  for(let a=0;a<4 && !opened;a++){
    const btn=page.getByText('Unsaved changes',{exact:false}).first();
    await clickBox(page,btn); await sleep(1500);
    opened=await page.getByText(/Save as new smartlist/i).first().isVisible().catch(()=>false);
    console.log('menu attempt',a,'opened=',opened);
  }
  await shot(page,'140-menu');
  if(!opened){ console.log('MENU WONT OPEN'); await ctx.close(); process.exit(3); }
  // click the menu item by bounding box
  await clickBox(page, page.getByText(/Save as new smartlist/i).first()); await sleep(2500);
  await shot(page,'141-dialog');
  const nameIn=page.getByPlaceholder(/name/i).first();
  const up=await nameIn.isVisible().catch(()=>false); console.log('dialog up=',up);
  if(up){
    await nameIn.fill(NAME).catch(()=>{}); await sleep(700);
    console.log('name=',JSON.stringify(await nameIn.inputValue().catch(()=>'')));
    const saveBtn=page.getByRole('button',{name:/^Save$|^Create$|Save smartlist/i}).last();
    await clickBox(page,saveBtn); await sleep(5000);
  }
  await shot(page,'142-after');
  const tabs=await page.locator('a,[role="tab"],button,span').allInnerTexts().catch(()=>[]);
  console.log('SAVED? MC Clickers present=', tabs.some(t=>/MC Clickers/i.test(t)));
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
