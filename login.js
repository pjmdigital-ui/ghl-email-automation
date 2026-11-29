#!/usr/bin/env node
/* GHL persistent-profile login with human-in-the-loop 2FA.
 * Secrets are read from files in the profile dir, never hardcoded.
 *   ~/.ghl-profile/.host   -> e.g. app.gohighlevel.com
 *   ~/.ghl-profile/.email  -> seat email
 *   ~/.ghl-profile/.pw     -> seat password (deleted after login)
 *   ~/.ghl-profile/.2fa    -> 6-digit code (polled; deleted after login)
 */
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PROFILE = path.join(os.homedir(), '.ghl-profile');
const SHOTS = '/home/user/ghl/shots';
fs.mkdirSync(SHOTS, { recursive: true });

const rd = (f) => { try { return fs.readFileSync(path.join(PROFILE, f), 'utf8').trim(); } catch { return ''; } };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const shot = async (page, name) => {
  try { await page.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: false }); console.log('  [shot]', name); } catch (e) { console.log('  [shot fail]', name, e.message); }
};

const LAUNCH_ARGS = ['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-quic','--ssl-version-max=tls1.2','--disable-features=EncryptedClientHello','--no-first-run'];

(async () => {
  const host = rd('.host');
  const email = rd('.email');
  const pw = rd('.pw');
  if (!host || !email) { console.log('MISSING .host or .email'); process.exit(2); }
  console.log('host:', host, '| email:', email.replace(/(.).*(@.*)/, '$1***$2'), '| pw set:', !!pw);

  const ctx = await chromium.launchPersistentContext(PROFILE + '/chromium', {
    headless: true,
    args: LAUNCH_ARGS,
    proxy: { server: process.env.HTTPS_PROXY },
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
  });
  const page = ctx.pages()[0] || await ctx.newPage();

  console.log('navigating to https://' + host + '/ ...');
  await page.goto('https://' + host + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sleep(4000);
  await shot(page, '01-landing');
  console.log('  url:', page.url());
  console.log('  title:', await page.title());

  // Already logged in? (dashboard / location URL, no login form)
  if (/\/location\//.test(page.url())) {
    const pre = await page.locator('input[type="password"]').count().catch(()=>0);
    if (!pre) { console.log('ALREADY LOGGED IN'); await shot(page,'09-already-in'); await ctx.close(); return; }
  }

  // --- wait for the login form to actually render (SPA) ---
  const emailLoc = page.locator('input[type="email"], input[name="email"], input[placeholder*="email" i]').first();
  try {
    await emailLoc.waitFor({ state: 'visible', timeout: 45000 });
  } catch { console.log('email field never appeared'); await shot(page,'02-no-email'); }

  // --- fill email (with verify/retry) ---
  if (!pw) { console.log('NO PASSWORD in .pw yet — rerun once it is written.'); await ctx.close(); process.exit(3); }
  for (let i=0;i<3;i++){
    await emailLoc.click().catch(()=>{});
    await emailLoc.fill('').catch(()=>{});
    await emailLoc.fill(email).catch(()=>{});
    const v = await emailLoc.inputValue().catch(()=> '');
    if (v === email) { console.log('  filled email (verified)'); break; }
    console.log('  email fill retry', i, 'got:', JSON.stringify(v)); await sleep(800);
  }
  // some flows need a Continue before password appears
  let pwLoc = page.locator('input[type="password"]').first();
  if (!(await pwLoc.isVisible().catch(()=>false))) {
    const cont = page.getByRole('button', { name: /continue|next/i }).first();
    if (await cont.count().catch(()=>0)) { await cont.click().catch(()=>{}); await sleep(2500); }
  }
  await shot(page, '02-after-email');

  // --- fill password (with verify) ---
  await pwLoc.waitFor({ state:'visible', timeout: 15000 }).catch(()=>{});
  for (let i=0;i<3;i++){
    await pwLoc.click().catch(()=>{});
    await pwLoc.fill('').catch(()=>{});
    await pwLoc.fill(pw).catch(()=>{});
    const v = await pwLoc.inputValue().catch(()=> '');
    if (v && v.length === pw.length) { console.log('  filled password (verified len)'); break; }
    await sleep(600);
  }
  // re-verify email still populated right before submit
  const emailNow = await emailLoc.inputValue().catch(()=> '');
  if (emailNow !== email) { await emailLoc.fill(email).catch(()=>{}); console.log('  re-filled email before submit'); }
  await shot(page, '03-after-pw');

  const signin = page.getByRole('button', { name: /^sign in$|log in|^login$/i }).first();
  await signin.click().catch(async()=>{ await pwLoc.press('Enter'); });
  await sleep(6000);
  await shot(page, '04-after-signin');
  console.log('  url after signin:', page.url());
  const errTxt = await page.locator('text=/required|incorrect|invalid|not found|wrong/i').allInnerTexts().catch(()=>[]);
  if (errTxt.length) console.log('  form messages:', JSON.stringify(errTxt.slice(0,5)));

  // --- 2FA ---
  const bodyText = (await page.locator('body').innerText().catch(()=> '')).toLowerCase();
  const needs2fa = /security code|verification code|verify|2-step|two-step|otp/.test(bodyText);
  if (needs2fa) {
    console.log('2FA REQUIRED — page shows a security-code prompt.');
    // If there's a "send code" button, click it
    const sendBtn = page.getByRole('button', { name: /send.*code|send security|email.*code/i }).first();
    if (await sendBtn.count().catch(()=>0)) { await sendBtn.click().catch(()=>{}); console.log('  clicked send-code'); await sleep(3000); }
    await shot(page, '05-2fa-prompt');
    console.log('WAITING for 6-digit code in ~/.ghl-profile/.2fa (polling up to 10 min)...');
    let code = '';
    for (let i = 0; i < 200; i++) {
      code = rd('.2fa').replace(/\D/g,'');
      if (code.length === 6) break;
      await sleep(3000);
    }
    if (code.length !== 6) { console.log('TIMED OUT waiting for 2FA code'); await ctx.close(); process.exit(4); }
    console.log('  got code, entering...');
    // try multiple OTP input shapes
    const boxes = page.locator('input[autocomplete="one-time-code"], input[inputmode="numeric"], input[maxlength="1"]');
    const nBoxes = await boxes.count().catch(()=>0);
    if (nBoxes >= 6) {
      for (let i = 0; i < 6; i++) { await boxes.nth(i).fill(code[i]).catch(()=>{}); }
    } else if (nBoxes === 1) {
      await boxes.first().fill(code).catch(()=>{});
    } else {
      // fallback: focus body and type
      await page.keyboard.type(code, { delay: 120 });
    }
    await sleep(800);
    await shot(page, '06-2fa-entered');
    const verify = page.getByRole('button', { name: /verify|confirm|submit|continue/i }).first();
    await verify.click().catch(async()=>{ await page.keyboard.press('Enter'); });
    await sleep(6000);
    await shot(page, '07-after-2fa');
    console.log('  url after 2fa:', page.url());
  } else {
    console.log('No 2FA prompt detected.');
  }

  await sleep(2000);
  await shot(page, '08-final');
  console.log('FINAL url:', page.url());
  const loggedIn = /\/location\/|\/dashboard|\/v2\//.test(page.url());
  if (loggedIn) {
    // cleanup secrets only on confirmed success
    for (const f of ['.pw', '.2fa']) { try { fs.unlinkSync(path.join(PROFILE, f)); console.log('  deleted', f); } catch {} }
    console.log('LOGIN OK (persisted in profile)');
  } else {
    console.log('LOGIN UNCERTAIN — secrets kept for retry; check screenshots');
  }
  await ctx.close();
})().catch(e => { console.log('FATAL:', e.message); process.exit(1); });
