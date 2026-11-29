const { chromium } = require('playwright');
const fs=require('fs'); fs.mkdirSync('/home/user/ghl/shots',{recursive:true});
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
(async()=>{
  const b=await chromium.launch({args:ARGS, proxy:{server:process.env.HTTPS_PROXY}, ignoreHTTPSErrors:true});
  const p=await b.newPage({ignoreHTTPSErrors:true, viewport:{width:1440,height:900}});
  await p.goto('https://app.marketingos.app/',{waitUntil:'domcontentloaded',timeout:60000});
  await p.waitForTimeout(6000);
  console.log('url:',p.url());
  console.log('title:',await p.title());
  await p.screenshot({path:'/home/user/ghl/shots/login-page.png'});
  const emailN=await p.locator('input[type="email"], input[name="email"]').count().catch(()=>0);
  const pwN=await p.locator('input[type="password"]').count().catch(()=>0);
  const btns=await p.locator('button:visible').allInnerTexts().catch(()=>[]);
  console.log('email inputs:',emailN,'| password inputs:',pwN);
  console.log('visible buttons:',JSON.stringify(btns.slice(0,10)));
  await b.close();
})().catch(e=>console.log('ERR:',e.message));
