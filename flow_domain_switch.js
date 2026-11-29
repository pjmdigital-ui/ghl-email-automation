#!/usr/bin/env node
/* Switch active sending domain to marketingfunnelautomation.com by checking its card. */
const { chromium } = require('playwright');
const os=require('os'), path=require('path'), fs=require('fs');
const PROFILE=path.join(os.homedir(),'.ghl-profile','chromium');
const SHOTS='/home/user/ghl/shots'; fs.mkdirSync(SHOTS,{recursive:true});
const ARGS=['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];
const LOC='CyKZoa8GEIYfIBRhbf2S';
const DO_CLICK = process.argv[2] === 'go';  // safety: only click when 'go' passed
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function isvFrame(page){ for(const f of page.frames()){ if(/leadconnectorhq\.com\/location/i.test(f.url()||'')) return f; } return page.mainFrame(); }
(async()=>{
  const ctx=await chromium.launchPersistentContext(PROFILE,{headless:true,args:ARGS,proxy:{server:process.env.HTTPS_PROXY},ignoreHTTPSErrors:true,viewport:{width:1600,height:1000}});
  const page=ctx.pages()[0]||await ctx.newPage();
  await page.goto(`https://app.marketingos.app/v2/location/${LOC}/dashboard`,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>{});
  await sleep(6000);
  await page.getByText('Settings',{exact:true}).last().click().catch(()=>{});
  await sleep(4000);
  await page.getByText('Email Services',{exact:true}).first().click().catch(()=>{});
  await sleep(8000);
  let frame=isvFrame(page);
  await frame.getByText(/Dedicated Domain And IP/i).first().click({timeout:8000}).catch(e=>console.log('open dedicated:',e.message));
  await sleep(6000);
  frame=isvFrame(page);

  // Identify checkbox state per card via DOM
  const state = await frame.evaluate(()=>{
    const cards=[...document.querySelectorAll('*')].filter(el=>/lcmail\./.test(el.textContent||'') && el.querySelector && el.textContent.length<4000);
    // find the two domain headings
    function cardInfo(matchText){
      const heads=[...document.querySelectorAll('*')].filter(el=>el.children.length===0 && (el.textContent||'').trim().startsWith('lcmail.'));
      return heads.map(h=>({t:h.textContent.trim()}));
    }
    // generic checkbox scan
    const cbs=[...document.querySelectorAll('input[type=checkbox], [role=checkbox], [aria-checked]')].map((c,i)=>{
      const r=c.getBoundingClientRect();
      let checked = c.getAttribute('aria-checked'); if(checked===null) checked = c.checked;
      // nearest card text
      let node=c, text='';
      for(let k=0;k<6 && node;k++){ node=node.parentElement; if(node){ const t=node.textContent||''; if(/lcmail\./.test(t)){ text=t.slice(0,120); break; } } }
      return {i, checked, x:Math.round(r.x), y:Math.round(r.y), near:text.replace(/\s+/g,' ').trim()};
    });
    return {cbs};
  }).catch(e=>({err:String(e)}));
  console.log('checkbox state:', JSON.stringify(state,null,0));

  if(!DO_CLICK){ console.log('PROBE ONLY (pass "go" to actually switch)'); await page.screenshot({path:path.join(SHOTS,'18-before-switch.png'),fullPage:true}); await ctx.close(); return; }

  // Click the checkbox whose nearby text contains marketingfunnel and is not checked
  const cbs = frame.locator('input[type=checkbox], [role=checkbox], [aria-checked]');
  const n = await cbs.count();
  let done=false;
  for(let i=0;i<n;i++){
    const el=cbs.nth(i);
    const near = await el.evaluate(c=>{ let node=c,text=''; for(let k=0;k<6&&node;k++){node=node.parentElement; if(node){const t=node.textContent||''; if(/lcmail\./.test(t)){text=t; break;}}} return text; }).catch(()=> '');
    if(/marketingfunnel/i.test(near)){
      await el.click({timeout:8000}).catch(async()=>{ await el.evaluate(c=>c.click()); });
      console.log('clicked marketingfunnel checkbox (idx',i,')');
      done=true; break;
    }
  }
  console.log('switch clicked:', done);
  await sleep(4000);
  // capture any confirmation modal
  await page.screenshot({path:path.join(SHOTS,'19-after-switch-click.png'),fullPage:true});
  frame=isvFrame(page);
  const modalText = await frame.locator('body').innerText().catch(()=>'');
  const confirmLines = modalText.split('\n').map(s=>s.trim()).filter(l=>/confirm|are you sure|set as|default|primary|switch|cancel|yes|save|apply/i.test(l)).slice(0,15);
  console.log('possible modal/confirm lines:', JSON.stringify(confirmLines));
  await ctx.close();
})().catch(e=>{console.log('FATAL:',e.message);process.exit(1);});
