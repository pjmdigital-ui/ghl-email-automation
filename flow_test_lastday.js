const { chromium } = require('playwright');
const os=require('os'),path=require('path');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');const SHOTS='/home/user/ghl/shots';
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S', CID='6b0d68247f3d65e5386668b3';
const SENDER='Paul Mascetta', FROM='paul@marketingfunnelautomation.com';
const SUBJECT="Today's the last day for E5 Mission Control";
const PREVIEW='It closes tonight at midnight';
const TEST='pjmdigital@gmail.com';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/location/${LOC}/emails/campaigns/create/${CID}/schedule`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(6000);
  // wait for the schedule form to be ready (subject field visible)
  let ready=false;
  for(let w=0;w<20;w++){
    if(await page.locator('input[placeholder*="special offer" i]').first().isVisible().catch(()=>false)){ ready=true; break; }
    await sleep(3000);
  }
  console.log('form ready=',ready,'after wait');
  if(!ready){ await page.reload({waitUntil:'domcontentloaded'}).catch(()=>{}); await sleep(8000);
    for(let w=0;w<15;w++){ if(await page.locator('input[placeholder*="special offer" i]').first().isVisible().catch(()=>false)){ ready=true; break; } await sleep(3000); } }
  console.log('form ready(2)=',ready);
  await sleep(1500); // settle so default values (Todd Brown / support@) are present before we overwrite
  const subjLoc=page.locator('input[placeholder*="special offer" i]').first();
  const prevLoc=page.locator('input[placeholder*="Save 20" i]').first();
  async function setFields(){
    const nIn=await page.locator('input').count();
    for(let i=0;i<nIn;i++){ const el=page.locator('input').nth(i); const v=await el.inputValue().catch(()=>'');
      if(/Todd Brown/i.test(v)||/^Paul Mascetta$/i.test(v)){ await el.fill(SENDER).catch(()=>{}); }
      else if(/@marketingfunnelautomation\.com$/i.test(v)){ await el.fill(FROM).catch(()=>{}); } }
    await subjLoc.fill(SUBJECT).catch(()=>{});
    await prevLoc.fill(PREVIEW).catch(()=>{});
  }
  let ok=false;
  for(let attempt=0;attempt<4;attempt++){
    await setFields(); await sleep(1200);
    const subjV=await subjLoc.inputValue().catch(()=>''); const prevV=await prevLoc.inputValue().catch(()=>'');
    const allV=[]; const nn=await page.locator('input').count(); for(let i=0;i<nn;i++){ const v=await page.locator('input').nth(i).inputValue().catch(()=>''); if(v) allV.push(v); }
    const senderOk=allV.some(v=>v===SENDER); const fromOk=allV.some(v=>v===FROM);
    console.log('attempt',attempt,'| sender=',senderOk,'from=',fromOk,'subj=',subjV===SUBJECT,'prev=',prevV===PREVIEW);
    if(senderOk && fromOk && subjV===SUBJECT && prevV===PREVIEW){ ok=true; break; }
    await sleep(800);
  }
  console.log('FIELDS_OK=',ok);
  if(!ok){ console.log('ABORT: fields did not stick — not sending test'); await page.screenshot({path:path.join(SHOTS,'95b-fieldfail.png'),fullPage:true}); await ctx.close(); process.exit(7); }
  // open Send test email
  await page.getByText('Send test email',{exact:false}).first().click().catch(e=>console.log('testbtn:',e.message));
  await sleep(2500);
  await page.screenshot({path:path.join(SHOTS,'95-testmodal.png'),fullPage:true});
  // The modal has: Sender email, Sender name, "Send test email to", Preview text, "Email subject".
  // Target the RECIPIENT field by its label, clear the default (toddbrowninc@gmail.com), set TEST.
  const sendTo=page.locator('xpath=(//*[contains(normalize-space(.),"Send test email to")])[last()]/following::input[1]').first();
  const modalSubj=page.locator('xpath=(//*[contains(normalize-space(.),"Email subject")])[last()]/following::textarea[1]').first();
  let modalOk=false;
  for(let a=0;a<4;a++){
    if(await sendTo.count()){ await sendTo.fill('').catch(()=>{}); await sendTo.fill(TEST).catch(()=>{}); }
    if(await modalSubj.count()){ await modalSubj.fill(SUBJECT).catch(()=>{}); }
    await sleep(700);
    const stV=await sendTo.inputValue().catch(()=>''); const sjV=await modalSubj.inputValue().catch(()=>'');
    console.log('modal attempt',a,'| sendTo=',JSON.stringify(stV),'| subj=',JSON.stringify(sjV));
    if(stV===TEST){ modalOk=true; break; }
    await sleep(600);
  }
  await page.screenshot({path:path.join(SHOTS,'96-testfilled.png'),fullPage:true});
  if(!modalOk){ console.log('ABORT: test recipient did not set to',TEST); await ctx.close(); process.exit(8); }
  // click the modal's Send test email button
  const sendBtn=page.getByRole('button',{name:/Send test email/i}).last();
  if(await sendBtn.count().catch(()=>0)){ await sendBtn.click().catch(()=>{}); console.log('clicked Send test email'); }
  else { for(const n of [/^Send$/i,/Send test/i]){ const b=page.getByRole('button',{name:n}).last(); if(await b.count().catch(()=>0)){ await b.click().catch(()=>{}); console.log('clicked',n); break; } } }
  await sleep(6000);
  await page.screenshot({path:path.join(SHOTS,'97-testsent.png'),fullPage:true});
  const body=await page.locator('body').innerText().catch(()=>'');
  console.log('SENT_TO=',TEST,'| TOAST:', (body.match(/(test.{0,40}sent|sent.{0,30}successfully|success)/i)||['(none)'])[0]);
  await ctx.close();
})().catch(e=>console.log('FATAL:',e.message));
